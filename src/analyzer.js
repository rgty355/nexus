/**
 * Analyseur TikTok - Extraction et analyse detecive deep
 * Format: Enquete, Scénario vidéo, Funnel caché, Outils originaux, Bonus
 */

const path = require('path');
const TikTokScraper = require('./scraper/tiktok.js');
const TikTokWebSearcher = require('./scraper/tiktok-web-searcher.js');
const RegardeEngine = require('./lib/regarde.js');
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
    parseInt(video.view_count || 0),
    parseInt(video.like_count || 0),
    parseInt(video.comment_count || 0),
    video.thumbnail_url
  );

  // Etape 4: Regarde (audio + frames) pour videos courtes
  console.log('[3/4] Analyse Regarde (audio + frames)...');
  let transcriptPath = null;
  let tilePlanche = null;
  let observations = null;

  const videoDuration = typeof video.duration === 'number' ? Math.floor(video.duration) : null;

  if (videoDuration && videoDuration < 120) {
    try {
      console.log('[REGADE] Vidéo courte (< 120s) - activation pipeline Regarde...');
      const regardeResult = await RegardeEngine.processVideo(video.url, video.id);
      if (regardeResult.success) {
        transcriptPath = regardeResult.transcript;
        tilePlanche = regardeResult.tilePlanche;
        if (transcriptPath) {
          observations = await RegardeEngine.analyzeFrames(transcriptPath, path.join(regardeResult.outputDir, 'frames'));
          console.log('[REGADE] Transcription et frames extraits avec succes');
        }
        if (tilePlanche) {
          console.log('[REGADE] Planche 5x4 creee:', tilePlanche);
        }
      }
    } catch (e) {
      console.log('[REGADE] Erreur pipeline Regarde:', e.message, '- on continue sur description uniquement');
    }
  }

  const fs = require('fs');

  // Etape 5: Detection des outils (sur description + transcription si dispo)
  console.log('[4/4] Detection des outils...');
  let fullText = (video.description || '') + ' ' + (video.hashtags || []).join(' ');
  if (transcriptPath && fs.existsSync(transcriptPath)) {
    const transcriptText = fs.readFileSync(transcriptPath, 'utf8');
    fullText = fullText + ' ' + transcriptText;
    console.log('[REGADE] Texte de base: ~' + (video.description || '').length + ' car, ' + transcriptText.length + ' car depuis transcription');
  }
  const tools = TikTokScraper.detectToolsInContent(fullText);
  console.log('Outils detectes:', tools.map(t => t.name));

  // Etape 6: Enrichissement detecive (recherche web)
  console.log('[4/4] Enrichissement detecive...');
  const enrichedTools = await TikTokWebSearcher.enrichVideoAnalysis(video, tools, video.description);
  console.log('Outils enrichis:', enrichedTools.map(t => t.origin || 'N/A'));

  // Detecer le funnel marketing
  const funnel = TikTokWebSearcher.detectFunnel(video, video.description);

  // Etape 6: Enregistrement dans la base
  console.log('[5/5] Enregistrement dans la base...');
  for (let i = 0; i < tools.length; i++) {
    const tool = tools[i];
    const enriched = enrichedTools[i];

    const existing = db.prepare('SELECT id FROM tools WHERE name = ?').get(tool.name);

    let toolId;
    if (existing) {
      toolId = parseInt(existing.id);  // S'assurer que c'est un entier
    } else {
      const insertTool = db.prepare(`
        INSERT INTO tools (name, official_site, category, description, features, price_model, verified)
        VALUES (?, ?, ?, ?, ?, ?, 1)
      `);
      const result = insertTool.run(
        tool.name,
        'https://' + tool.name.replace(/\s+/g, '') + '.com',
        tool.category,
        enriched.origin || 'Detecte dans la video ' + videoId,
        JSON.stringify(enriched.realWorldUse ? [enriched.realWorldUse] : [tool.name]),
        'inconnu'
      );
      toolId = parseInt(result.lastInsertRowid);  // S'assurer que c'est un entier
    }

    const insertDiscovery = db.prepare(`
      INSERT INTO discoveries (type, title, summary, content, video_id, tool_id, confidence, verified, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1, 'verified')
    `);
    insertDiscovery.run(
      'NEW_TOOL',
      tool.name + ' mentionne dans la video',
      enriched.origin || ('Detecte dans: ' + (video.description || '').substring(0, 100)),
      JSON.stringify({
        tool: tool.name,
        origin: enriched.origin,
        githubRepo: enriched.githubRepo,
        installCommand: enriched.installCommand,
        videoId: video.id,
        hasTranscript: !!transcriptPath,
        hasFrameObservations: !!observations
      }),
      video.id,
      toolId,
      tool.confidence
    );

    const insertRel = db.prepare(`
      INSERT INTO relationships (source_type, source_id, target_type, target_id, relationship_type, strength)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    insertRel.run('video', video.id, 'tool', toolId, 'mentions', parseFloat(tool.confidence));

    const insertHist = db.prepare(`
      INSERT INTO analysis_history (video_id, tools_found, discoveries_found, processing_time_ms, status)
      VALUES (?, 1, 1, 0, 'completed')
    `);
    insertHist.run(video.id);
  }

  // Enregistrer les frames/tiles dans la base
  if (tilePlanche) {
    const insertFrame = db.prepare(`
      INSERT OR IGNORE INTO frames (video_id, tile_path, frame_count, has_transcript)
      VALUES (?, ?, ?, ?)
    `);
    insertFrame.run(video.id, tilePlanche, observations ? observations.timestamps.length : 0, !!transcriptPath);
  }

  // Note: transcript_path ajoute à la base avec ALTER TABLE
  try {
    const checkCol = db.prepare("SELECT transcript_path FROM videos LIMIT 1").get();
    if (checkCol !== undefined) {
      if (transcriptPath) {
        const updateVideo = db.prepare(`UPDATE videos SET transcript_path = ?, has_transcript = 1 WHERE id = ?`);
        updateVideo.run(transcriptPath, video.id);
      }
    }
  } catch (e) {
    // Colonne n'existe pas, on continue sans
  }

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
    toolsCount: tools.length,
    enrichedTools: enrichedTools,
    funnel: funnel,
    regarde: {
      hasTranscript: !!transcriptPath,
      transcriptPath: transcriptPath,
      hasTile: !!tilePlanche,
      tilePath: tilePlanche,
      hasObservations: !!observations,
      observations: observations
    }
  };

  return summary;
}

module.exports = { analyzeTikTokVideo };