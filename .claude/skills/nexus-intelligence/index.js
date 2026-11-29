#!/usr/bin/env node
/**
 * Plugin Nexus Intelligence pour Claude Code
 * Permet d'analyser des vidéos TikTok depuis n'importe quel chat Claude
 *
 * Usage: /nexus-intelligence analyze <url>
 */

const path = require('path');
const { getDb, VideoQueries } = require(path.join(__dirname, '..', '..', '..', 'src', 'database.js'));
const { analyzeTikTokVideo } = require(path.join(__dirname, '..', '..', '..', 'src', 'analyzer.js'));

async function handleNexusIntelligence(input) {
  const { command, url } = input;

  switch (command) {
    case 'analyze':
      return await analyzeVideo(url);
    case 'dashboard':
      return await showDashboard();
    case 'status':
      return await showStatus();
    case 'preview':
      return await previewAnalysis(url);
    default:
      return { success: false, message: `Commande inconnue: ${command}. Essayez: analyze, dashboard, status` };
  }
}

async function analyzeVideo(url) {
  if (!url || !isValidTikTokUrl(url)) {
    return { success: false, message: 'URL TikTok invalide' };
  }

  const videoId = extractVideoId(url);
  if (!videoId) {
    return { success: false, message: "Impossible d'extraire l'ID vidéo" };
  }

  const db = getDb();
  const existing = VideoQueries.findById.run(videoId);
  if (existing) {
    return { success: true, message: 'Vidéo déjà analysée', data: existing, alreadyExists: true };
  }

  const analysis = await analyzeTikTokVideo(url);
  const report = formatDetectiveReport(analysis, url, videoId);

  VideoQueries.create.run(videoId, url, report.video.title || 'N/A', report.video.author || 'Inconnu', JSON.stringify({ report }), 'completed');

  return { success: true, message: 'Analyse complète', data: report, videoId };
}

async function showDashboard() {
  const db = getDb();
  const videoCount = db.prepare('SELECT COUNT(*) as count FROM videos').get().count;
  const toolCount = db.prepare('SELECT COUNT(*) as count FROM tools').get().count;
  const discoveryCount = db.prepare('SELECT COUNT(*) as count FROM discoveries WHERE status = "verified"').get().count;
  const categories = db.prepare('SELECT category, COUNT(*) as count FROM tools GROUP BY category').all();
  return { success: true, type: 'dashboard', data: { totalVideos: Number(videoCount), totalTools: Number(toolCount), totalDiscoveries: Number(discoveryCount), categories } };
}

async function showStatus() {
  const db = getDb();
  const totalVideos = db.prepare('SELECT COUNT(*) as count FROM videos').get().count;
  const pending = db.prepare("SELECT COUNT(*) as count FROM videos WHERE status = 'pending'").get().count;
  const completed = db.prepare("SELECT COUNT(*) as count FROM videos WHERE status = 'completed'").get().count;
  const recent = db.prepare('SELECT id, title, author, status, created_at FROM videos ORDER BY created_at DESC LIMIT 10').all();
  return { success: true, type: 'status', data: { totalVideos: Number(totalVideos), pending: Number(pending), completed: Number(completed), recent } };
}

async function previewAnalysis(url) {
  return { success: true, type: 'preview', data: { url, estimatedTime: '15-30s', steps: ['Extraction', 'Détection outils', 'Recherche GitHub', 'Enrichissement', 'Rapport'] } };
}

function formatDetectiveReport(analysis, url, videoId) {
  const video = analysis.video || {};
  const funnel = analysis.funnel || {};
  const tools = analysis.enrichedTools || [];
  const lines = [];
  lines.push("# RAPPORT D'ENQUÊTE NEXUS DETECTIVE DEEP");
  lines.push(`\n## 🎬 CONTEXTE VIDÉO`);
  lines.push(`- **Auteur** : ${video.author || 'Inconnu'}`);
  lines.push(`- **Durée** : ${video.duration || 'N/A'}`);
  lines.push(`- **Vues** : ${video.views ? Number(video.views).toLocaleString() : 'N/A'}`);
  lines.push(`- **Likes** : ${video.likes ? Number(video.likes).toLocaleString() : 'N/A'}`);
  lines.push(`\n## 🔍 SCÉNARIO`);
  lines.push(video.title || 'N/A');
  lines.push(`\n## 🎯 FUNNEL/MÉCANISME CACHÉ`);
  lines.push(funnel.detected ? `- CTA: ${(funnel.ctaKeywords || []).join(', ')}\n- Target: ${funnel.targetSite}\n- Business: ${funnel.businessModel}` : 'Non détecté');
  lines.push(`\n## 🛠️ OUTILS (${tools.length})`);
  tools.forEach((t, i) => lines.push(`${i + 1}. **${t.toolName}** [${t.category || 'N/A'}] - ${t.origin || ''} ${t.githubRepo || ''}`));
  lines.push(`\n## 💎 BONUS`);
  lines.push(analysis.bonus?.description || 'Aucun bonus détecté');
  return { video, url, videoId, tools, funnel, report: lines.join('\n') };
}

function isValidTikTokUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.hostname.includes('tiktok.com') && parsed.pathname.includes('/video/');
  } catch { return false; }
}

function extractVideoId(url) {
  const m = url.match(/\/video\/(\d+)/);
  return m ? m[1] : null;
}

module.exports = { handleNexusIntelligence, analyzeVideo, showDashboard, showStatus, previewAnalysis };

if (require.main === module) {
  const args = process.argv.slice(2);
  if (!args.length) {
    console.log(`Usage: node index.js <commande> [url]\n\nCommandes:\n  analyze <url> - Analyser une vidéo TikTok\n  dashboard - Afficher les stats\n  status - Voir le statut`);
    process.exit(0);
  }
  handleNexusIntelligence({ command: args[0], url: args[1] }).then(r => console.log(JSON.stringify(r, null, 2)));
}