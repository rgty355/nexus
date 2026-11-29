#!/usr/bin/env node
/**
 * Nexus Intelligence MCP Server (ESM)
 * Compatible avec @modelcontextprotocol/sdk v0.4.0+
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { createRequire } from 'module';
import path from 'path';
import { fileURLToPath } from 'url';

// Les modules src/ sont en CommonJS, on utilise createRequire pour les charger
const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..', '..');

// Charger les modules CommonJS de src/
const { getDb, VideoQueries } = require(path.join(projectRoot, 'src', 'database.js'));
const { analyzeTikTokVideo } = require(path.join(projectRoot, 'src', 'analyzer.js'));

// Server avec le nom et la version (API 0.4.0)
const server = new Server({
  name: 'nexus-intelligence',
  version: '1.0.0',
});

// Outils
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'analyze_video',
        description: "Analyser une vidéo TikTok : métadonnées, outils détectés, rapport détecteur complet",
        inputSchema: {
          type: 'object',
          properties: {
            url: { type: 'string', description: 'URL de la vidéo TikTok à analyser' },
          },
          required: ['url'],
        },
      },
      {
        name: 'show_dashboard',
        description: 'Afficher les statistiques du système de connaissances',
        inputSchema: { type: 'object', properties: {}, required: [] },
      },
      {
        name: 'show_status',
        description: 'Voir le statut des analyses récentes',
        inputSchema: { type: 'object', properties: {}, required: [] },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === 'analyze_video') {
    if (!args?.url) {
      return { content: [{ type: 'text', text: 'URL requise pour analyze_video' }] };
    }
    try {
      const result = await analyzeTikTokVideo(args.url);
      const video = result.video || {};
      const tools = result.enrichedTools || [];
      const funnel = result.funnel || {};

      const report = [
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

      return { content: [{ type: 'text', text: report }] };
    } catch (error) {
      return {
        content: [{ type: 'text', text: `Erreur d'analyse : ${error.message}` }],
        isError: true,
      };
    }
  }

  if (name === 'show_dashboard') {
    const db = getDb();
    const videoCount = db.prepare('SELECT COUNT(*) as count FROM videos').get().count;
    const toolCount = db.prepare('SELECT COUNT(*) as count FROM tools').get().count;
    const discoveryCount = db.prepare('SELECT COUNT(*) as count FROM discoveries WHERE status = ?').get('verified').count;
    return {
      content: [{
        type: 'text',
        text: `📊 DASHBOARD NEXUS\n\nVidéos analysées : ${videoCount}\nOutils identifiés : ${toolCount}\nDécouvertes vérifiées : ${discoveryCount}`,
      }],
    };
  }

  if (name === 'show_status') {
    const db = getDb();
    const total = db.prepare('SELECT COUNT(*) as count FROM videos').get().count;
    const pending = db.prepare("SELECT COUNT(*) as count FROM videos WHERE status = ?").get('pending').count;
    const completed = db.prepare("SELECT COUNT(*) as count FROM videos WHERE status = ?").get('completed').count;
    return {
      content: [{
        type: 'text',
        text: `📈 STATUT\n\nTotal vidéos : ${total}\nEn attente : ${pending}\nTerminées : ${completed}`,
      }],
    };
  }

  return { content: [{ type: 'text', text: `Outil inconnu : ${name}` }], isError: true };
});

// Ressources
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  return {
    resources: [
      {
        uri: 'nexus://dashboard',
        name: 'Dashboard NEXUS',
        mimeType: 'application/json',
        description: 'Statistiques du système',
      },
      {
        uri: 'nexus://videos',
        name: 'Vidéos analysées',
        mimeType: 'application/json',
        description: 'Liste des vidéos en base',
      },
    ],
  };
});

server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const { uri } = request.params;
  const db = getDb();

  if (uri === 'nexus://dashboard') {
    const videoCount = db.prepare('SELECT COUNT(*) as count FROM videos').get().count;
    const toolCount = db.prepare('SELECT COUNT(*) as count FROM tools').get().count;
    const discoveryCount = db.prepare('SELECT COUNT(*) as count FROM discoveries WHERE status = ?').get('verified').count;
    return {
      contents: [{
        uri,
        mimeType: 'application/json',
        text: JSON.stringify({ totalVideos: Number(videoCount), totalTools: Number(toolCount), totalDiscoveries: Number(discoveryCount) }),
      }],
    };
  }

  if (uri === 'nexus://videos') {
    const videos = VideoQueries.getAll.run(100, 0);
    return {
      contents: [{
        uri,
        mimeType: 'application/json',
        text: JSON.stringify(videos),
      }],
    };
  }

  throw new Error(`URI non supportée : ${uri}`);
});

// Démarrage
const transport = new StdioServerTransport();
server.connect(transport).catch((err) => {
  console.error('Erreur serveur MCP :', err);
  process.exit(1);
});
