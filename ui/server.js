// Serveur UI local pour NEXUS INTELLIGENCE.
// Expose les 3 outils du plugin (analyze_video / show_dashboard / show_status)
// via une petite API HTTP, pour l'interface cliquable du pane Preview.
// Lancement : node ui/server.js   (port par defaut 3100)

const http = require('http');
const fs = require('fs');
const path = require('path');

// Ancrer la base au dossier du projet, meme si on demarre depuis ailleurs.
process.env.NEXUS_DB_PATH = process.env.NEXUS_DB_PATH || path.join(__dirname, '..', 'db', 'knowledge.db');

const { getDb } = require(path.join(__dirname, '..', 'src', 'database.js'));
const { analyzeTikTokVideo } = require(path.join(__dirname, '..', 'src', 'analyzer.js'));

const PORT = Number(process.env.PORT) || 3100;
const INDEX_HTML = path.join(__dirname, 'index.html');

function json(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
  res.end(JSON.stringify(obj));
}

function handleDashboard() {
  const db = getDb();
  const videoCount = db.prepare('SELECT COUNT(*) as count FROM videos').get().count;
  const toolCount = db.prepare('SELECT COUNT(*) as count FROM tools').get().count;
  const discoveryCount = db.prepare("SELECT COUNT(*) as count FROM discoveries WHERE status = ?").get('verified').count;
  const recent = db.prepare('SELECT id, url, title, author, status, created_at FROM videos ORDER BY created_at DESC LIMIT 5').all();
  return { videoCount: Number(videoCount), toolCount: Number(toolCount), discoveryCount: Number(discoveryCount), recent };
}

function handleStatus() {
  const db = getDb();
  const total = db.prepare('SELECT COUNT(*) as count FROM videos').get().count;
  const pending = db.prepare("SELECT COUNT(*) as count FROM videos WHERE status = ?").get('pending').count;
  const completed = db.prepare("SELECT COUNT(*) as count FROM videos WHERE status = ?").get('completed').count;
  return { total: Number(total), pending: Number(pending), completed: Number(completed) };
}

function buildReport(result) {
  const video = result.video || {};
  const tools = result.enrichedTools || [];
  const funnel = result.funnel || {};
  return [
    `# RAPPORT D'ENQUÊTE NEXUS`,
    ``,
    `## 🎬 CONTEXTE VIDÉO`,
    `- **Auteur** : ${video.author || 'Inconnu'}`,
    `- **Durée** : ${video.duration || 'N/A'}`,
    `- **Vues** : ${video.views ? Number(video.views).toLocaleString() : 'N/A'}`,
    `- **Likes** : ${video.likes ? Number(video.likes).toLocaleString() : 'N/A'}`,
    ``,
    `## 🔍 SCÉNARIO`,
    video.title || 'N/A',
    ``,
    `## 🎯 FUNNEL/MÉCANISME CACHÉ`,
    funnel.detected
      ? `- CTA: ${(funnel.ctaKeywords || []).join(', ')}\n- Target: ${funnel.targetSite}\n- Business: ${funnel.businessModel}`
      : 'Non détecté',
    ``,
    `## 🛠️ OUTILS (${tools.length})`,
    ...tools.map((t, i) => `${i + 1}. **${t.toolName}** [${t.category || 'N/A'}] - ${t.origin || ''} ${t.githubRepo || ''}`),
    ``,
    `✅ ANALYSE COMPLÈTE - Données enregistrées dans la base`,
  ].join('\n');
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);

  // CORS pour l'outil preview
  if (req.method === 'OPTIONS') {
    res.writeHead(204, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' });
    return res.end();
  }

  try {
    if (url.pathname === '/' || url.pathname === '/index.html') {
      const html = fs.readFileSync(INDEX_HTML, 'utf8');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(html);
    }

    if (url.pathname === '/api/dashboard' && (req.method === 'GET' || req.method === 'POST')) {
      return json(res, 200, handleDashboard());
    }
    if (url.pathname === '/api/status' && (req.method === 'GET' || req.method === 'POST')) {
      return json(res, 200, handleStatus());
    }

    if (url.pathname === '/api/analyze' && req.method === 'POST') {
      let body = '';
      req.on('data', (c) => (body += c));
      req.on('end', async () => {
        let input;
        try { input = JSON.parse(body || '{}'); } catch { input = {}; }
        const urlTikTok = (input.url || '').trim();
        if (!urlTikTok) return json(res, 400, { error: 'URL requise : champ "url" vide.' });
        try {
          const result = await analyzeTikTokVideo(urlTikTok);
          return json(res, 200, { report: buildReport(result), video: result.video || {}, tools: (result.enrichedTools || []).length });
        } catch (e) {
          return json(res, 500, { error: `Erreur d'analyse : ${e.message}` });
        }
      });
      return;
    }

    json(res, 404, { error: 'Route inconnue : ' + url.pathname });
  } catch (err) {
    json(res, 500, { error: 'Erreur serveur : ' + err.message });
  }
});

server.listen(PORT, () => {
  console.log(`NEXUS UI : http://localhost:${PORT}`);
});
