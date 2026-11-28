/**
 * Analyseur TikTok - Extraction et analyse complete d une video
 */

const TikTokScraper = require('./scraper/tiktok.js');
const { getDb, VideoQueries } = require('./database.js');
const { CATEGORIES } = require('../config/categories.js');

async function analyzeTikTokVideo(videoUrl) {
  console.log('Analyse de video TikTok:', videoUrl);

  const db = getDb();

  // Etape 1: Validation URL
  if (!TikTokScraper.isValidUrl(videoUrl)) {
    throw new Error('URL TikTok invalide');
  }

  const videoId = TikTokScraper.extractVideoId(videoUrl);
  const author = TikTokScraper.extractAuthor(videoUrl);

  console.log('ID video:', videoId);

  // Etape 2: Extraction metadata
  console.log('Extraction des metadonnees...');
  const extraction = await TikTokScraper.extractMetadata(videoUrl);

  // Etape 3: Enregistrement video
  const videoData = {
    id: videoId,
    url: videoUrl,
    title: extraction.title || videoId,
    author: author,
    duration: extraction.duration || 60,
    publish_date: extraction.publish_date || new Date().toISOString(),
    view_count: extraction.view_count || 0,
    like_count: extraction.like_count || 0,
    thumbnail_url: extraction.thumbnail_url || '',
    status: 'processing'
  };

  // Verifier si la video existe deja
  const existing = VideoQueries.findById.run(videoId);
  if (existing) {
    console.log('Video deja existe dans la base');
  } else {
    await VideoQueries.create.run(videoData);
    console.log('Video enregistree');
  }

  // Etape 4: Detection d outils (extraction simple par mots-cles)
  const tools = detectToolsInVideo(extraction.rawHtml || '');
  console.log('Outils detectes:', tools.length);

  // Etape 5: Creation decouvertes et relations
  const processedTools = [];
  for (const tool of tools) {
    const toolResult = await createToolAndDiscovery(db, tool, videoId);
    processedTools.push(toolResult);
  }

  // Etape 6: Mise a jour statut
  VideoQueries.updateStatus.run({ status: 'completed', id: videoId });

  console.log('Analyse terminee');
  return {
    videoId,
    toolsCount: processedTools.length,
    tools: processedTools
  };
}

function detectToolsInVideo(content) {
  if (!content) return [];

  // Mots-cles pour detecter les outils
  const toolKeywords = [
    { name: 'midjourney', category: 'AI_TOOLS' },
    { name: 'dall-e', category: 'AI_TOOLS' },
    { name: 'chatgpt', category: 'AI_TOOLS' },
    { name: 'claude', category: 'AI_TOOLS' },
    { name: 'notion', category: 'PRODUCTIVITY' },
    { name: 'figma', category: 'DESIGN' },
    { name: 'whisper', category: 'AI_TOOLS' },
    { name: 'youtube', category: 'RESOURCES' }
  ];

  const found = [];
  const lowerContent = content.toLowerCase();

  for (const kw of toolKeywords) {
    if (lowerContent.includes(kw.name)) {
      found.push({
        name: kw.name,
        category: kw.category,
        confidence: 0.8
      });
    }
  }

  return found;
}

async function createToolAndDiscovery(db, tool, videoId) {
  // Verifier si loutil existe deja
  const findToolStmt = db.prepare('SELECT * FROM tools WHERE name = ?');
  const existingTool = findToolStmt.get(tool.name);

  let toolId;
  if (existingTool) {
    toolId = existingTool.id;
    console.log('Outil deja existe:', tool.name);
  } else {
    // Creer un nouvel outil
    const insertTool = db.prepare(`
      INSERT INTO tools (name, official_site, category, description, features, price_model)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const result = insertTool.run(
      tool.name,
      'https://' + tool.name + '.com',
      tool.category,
      'Outil ' + tool.name,
      JSON.stringify([tool.name]),
      'freemium'
    );
    toolId = result.lastInsertRowid;
    console.log('Nouvel outil cree:', tool.name);
  }

  // Creer la decouverte
  const insertDiscovery = db.prepare(`
    INSERT INTO discoveries (type, title, summary, content, video_id, tool_id, confidence, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const discoveryResult = insertDiscovery.run(
    'NEW_TOOL',
    'Nouvel outil detecte: ' + tool.name,
    'Loutil ' + tool.name + ' a ete mentionne dans la video',
    JSON.stringify({ toolName: tool.name, videoId: videoId }),
    videoId,
    toolId,
    tool.confidence,
    'verified'
  );

  // Creer la relation
  const insertRelation = db.prepare(`
    INSERT INTO relationships (source_type, source_id, target_type, target_id, relationship_type, strength)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  insertRelation.run('video', videoId, 'tool', toolId, 'mentions', 1.0);

  return {
    name: tool.name,
    id: toolId,
    confidence: tool.confidence,
    discoveryId: discoveryResult.lastInsertRowid
  };
}

module.exports = {
  analyzeTikTokVideo,
  detectToolsInVideo
};