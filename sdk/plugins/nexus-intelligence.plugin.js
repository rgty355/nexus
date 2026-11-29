#!/usr/bin/env node
/**
 * Serveur MCP Nexus Intelligence
 * Plugin d'analyse de vidéos TikTok pour Claude Code
 *
 * Usage:
 * /nexus-intelligence analyze <tiktok_url>
 * /nexus-intelligence dashboard
 * /nexus-intelligence status
 */

const { Server } = require('@modelcontextprotocol/sdk/server/index.js');
const { StdioServerTransport } = require('@modelcontextprotocol/sdk/server/stdio.js');

const { getDb, VideoQueries } = require('../../src/database.js');
const { analyzeTikTokVideo } = require('../../src/analyzer.js');

const server = new Server(
  {
    name: 'nexus-intelligence',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
      resources: {},
    },
  }
);

// Outil: Analyser une vidéo TikTok
server.setRequestHandler('tools/call', async (request) => {
  const { name, arguments: args } = request.params;

  if (name === 'analyze_video') {
    const url = args.url;
    if (!url) {
      throw new Error('URL TikTok requise');
    }

    try {
      const result = await analyzeTikTokVideo(url);
      const report = formatDetectiveReport(result, url);

      // Sauvegarder en base
      const videoId = extractVideoId(url);
      if (videoId) {
        VideoQueries.create.run(
          videoId,
          url,
          report.video.title || 'N/A',
          report.video.author || 'Inconnu',
          JSON.stringify({ report }),
          'completed'
        );
      }

      return {
        content: [{
          type: 'text',
          text: report.formattedReport
        }]
      };
    } catch (error) {
      return {
        content: [{
          type: 'text',
          text: `Erreur d'analyse: ${error.message}`
        }]
      };
    }
  }

  throw new Error(`Outil inconnu: ${name}`);
});

// Lister les outils disponibles
server.setRequestHandler('tools/list', async () => {
  return {
    tools: [
      {
        name: 'analyze_video',
        description: 'Analyser une vidéo TikTok et générer un rapport de détective',
        inputSchema: {
          type: 'object',
          properties: {
            url: {
              type: 'string',
              description: 'URL de la vidéo TikTok à analyser'
            }
          },
          required: ['url']
        }
      }
    ]
  };
});

// Liste des ressources
server.setRequestHandler('resources/list', async () => {
  return {
    resources: [
      {
        uri: 'nexus://dashboard',
        name: 'Dashboard NEXUS',
        mimeType: 'application/json',
        description: 'Statistiques du système de connaissances'
      },
      {
        uri: 'nexus://videos',
        name: 'Vidéos analysées',
        mimeType: 'application/json',
        description: 'Liste des vidéos analysées'
      }
    ]
  };
});

// Lire les ressources
server.setRequestHandler('resources/read', async (request) => {
  const { uri } = request.params;

  if (uri === 'nexus://dashboard') {
    const db = getDb();
    const videoCount = db.prepare('SELECT COUNT(*) as count FROM videos').get().count;
    const toolCount = db.prepare('SELECT COUNT(*) as count FROM tools').get().count;
    const discoveryCount = db.prepare('SELECT COUNT(*) as count FROM discoveries WHERE status = "verified"').get().count;

    return {
      contents: [{
        uri,
        mimeType: 'application/json',
        text: JSON.stringify({
          totalVideos: videoCount,
          totalTools: toolCount,
          totalDiscoveries: discoveryCount
        })
      }]
    };
  }

  if (uri === 'nexus://videos') {
    const videos = VideoQueries.getAll.run(100, 0);
    return {
      contents: [{
        uri,
        mimeType: 'application/json',
        text: JSON.stringify(videos)
      }]
    };
  }

  throw new Error(`URI non supportée: ${uri}`);
});

// Formater le rapport détectif
function formatDetectiveReport(analysis, url) {
  const video = analysis.video || {};
  const funnel = analysis.funnel || {};

  const formattedReport = `
📊 RAPPORT D'ENQUÊTE NEXUS DETECTIVE

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎬 CONTEXTE VIDÉO
- Auteur: ${video.author || 'Inconnu'}
- Durée: ${video.duration || 'N/A'}
- Vues: ${video.views ? video.views.toLocaleString() : 'N/A'}
- Likes: ${video.likes ? video.likes.toLocaleString() : 'N/A'}
- Music: ${video.music || 'N/A'}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🔍 SCÉNARIO DÉCORTICÉ
${video.title || 'N/A'}

📝 Description:
${analysis.video?.description || 'N/A'}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎯 FUNNEL/MÉCANISME CACHÉ
${funnel.detected ? `
CTA: ${(funnel.ctaKeywords || []).join(', ')}
Funnel: ${funnel.targetSite}
Modèle: ${funnel.businessModel}
` : 'Non détecté'}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🛠️ OUTILS DÉCOUERTS
${(analysis.enrichedTools || []).map((t, i) =>
  `${i + 1}. ${t.toolName} (${t.category || 'N/A'})`
).join('\n') || 'Aucun outil identifié'}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ ANALYSE COMPLÈTE
`;

  return {
    video: video,
    tools: analysis.enrichedTools || [],
    formattedReport,
    data: analysis
  };
}

// Extraire l'ID vidéo
function extractVideoId(url) {
  const match = url.match(/\/video\/(\d+)/);
  return match ? match[1] : null;
}

// Démarrer le serveur
const transport = new StdioServerTransport();
server.connect(transport).catch(console.error);

module.exports = server;