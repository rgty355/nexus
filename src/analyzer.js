/**
 * Analyseur TikTok - Extraction et analyse complete
 */

const TikTokScraper = require('./scraper/tiktok.js');
const { getDb, VideoQueries } = require('./database.js');

async function analyzeTikTokVideo(videoUrl) {
  console.log('\n=== NEXUS INTELLIGENCE - ANALYSE COMPLETE ===');
  console.log('URL:', videoUrl, '\n');

  const db = getDb();

  // Etape 1: Validation
  if (!TikTokScraper.isValidUrl(videoUrl)) {
    throw new Error('URL TikTok invalide');
  }

  const videoId = TikTokScraper.extractVideoId(videoUrl);
  const author = TikTokScraper.extractAuthor(videoUrl);

  // Etape 2: Extraction des metadonnees
  console.log('[1/4] Extraction des metadonnees...');
  const video = await TikTokScraper.extractMetadata(videoUrl);

  if (video.status === 'error') {
    throw new Error('Echec extraction: ' + video.error);
  }

  // Etape 3: Enregistrement video
  console.log('[2/4] Enregistrement dans la base...');
  const insertVideo = db.prepare(`
    INSERT INTO videos (id, url, title, description, author, duration, publish_date,
      view_count, like_count, comment_count, thumbnail_url, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'completed')
    ON CONFLICT(id) DO UPDATE SET
      title=excluded.title,
      description=excluded.description,
      author=excluded.author,
      duration=excluded.duration,
      view_count=excluded.view_count,
      like_count=excluded.like_count,
      comment_count=excluded.comment_count,
      thumbnail_url=excluded.thumbnail_url,
      status=excluded.status,
      updated_at=CURRENT_TIMESTAMP
  `);

  insertVideo.run(
    video.id,
    video.url,
    video.title,
    video.description,
    video.author,
    video.duration,
    video.publish_date,
    video.view_count,
    video.like_count,
    video.comment_count,
    video.thumbnail_url
  );

  // Etape 4: Detection des outils
  console.log('[3/4] Detection des outils...');
  const fullText = (video.description || '') + ' ' + (video.hashtags || []).join(' ');
  const tools = TikTokScraper.detectToolsInContent(fullText);
  console.log('Outils detectes:', tools.map(t => t.name));

  // Etape 5: Enregistrement des decouvertes
  console.log('[4/4] Enregistrement des decouvertes...');
  for (const tool of tools) {
    // Verifier si l'outil existe deja
    const existing = db.prepare('SELECT id FROM tools WHERE name = ?').get(tool.name);

    let toolId;
    if (existing) {
      toolId = existing.id;
    } else {
      const insertTool = db.prepare(`
        INSERT INTO tools (name, official_site, category, description, features, price_model, verified)
        VALUES (?, ?, ?, ?, ?, ?, 1)
      `);
      const result = insertTool.run(
        tool.name,
        'https://' + tool.name.replace(/\s+/g, '') + '.com',
        tool.category,
        'Detecte dans la video ' + videoId,
        JSON.stringify([tool.name]),
        'inconnu'
      );
      toolId = result.lastInsertRowid;
    }

    // Creer la decouverte
    const insertDiscovery = db.prepare(`
      INSERT INTO discoveries (type, title, summary, content, video_id, tool_id, confidence, verified, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1, 'verified')
    `);
    insertDiscovery.run(
      'NEW_TOOL',
      tool.name + ' mentionne dans la video',
      'Detecte dans: ' + (video.description || '').substring(0, 100),
      JSON.stringify({ tool: tool.name, videoId: video.id }),
      video.id,
      toolId,
      tool.confidence
    );

    // Creer la relation video -> outil
    const insertRel = db.prepare(`
      INSERT INTO relationships (source_type, source_id, target_type, target_id, relationship_type, strength)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    insertRel.run('video', video.id, 'tool', toolId, 'mentions', tool.confidence);

    // Historique
    const insertHist = db.prepare(`
      INSERT INTO analysis_history (video_id, tools_found, discoveries_found, processing_time_ms, status)
      VALUES (?, 1, 1, 0, 'completed')
    `);
    insertHist.run(video.id);
  }

  // Enregistrement source
  const insertSource = db.prepare(`
    INSERT OR IGNORE INTO sources (url, source_type, title)
    VALUES (?, 'tiktok', ?)
  `);
  insertSource.run(video.url, video.title);

  const summary = {
    video: {
      id: video.id,
      url: video.url,
      title: video.title,
      author: video.author,
      duration: video.duration ? video.duration + 's' : 'n/a',
      views: video.view_count,
      likes: video.like_count,
      comments: video.comment_count,
      hashtags: video.hashtags || [],
      music: video.music || 'n/a',
      published: video.publish_date
    },
    toolsFound: tools.map(t => t.name),
    toolsCount: tools.length
  };

  return summary;
}

module.exports = { analyzeTikTokVideo };