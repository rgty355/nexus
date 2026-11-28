#!/usr/bin/env node
/**
 * Serveur MCP pour NEXUS INTELLIGENCE
 * Expose la base de connaissances aux assistants Claude
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  ListResourcesToolRequestSchema,
  ListResourcesResultSchema,
  ListResourceTemplatesRequestSchema,
  ReadResourceRequestSchema,
  ReadResourceResultSchema,
} from '@modelcontextprotocol/sdk/types.js';

import { getDb, VideoQueries, ToolQueries, DiscoveryQueries, CATEGORIES } from './database.js';

const server = new Server(
  {
    name: 'nexus-knowledge',
    version: '1.0.0',
  },
  {
    capabilities: {
      resources: {},
      tools: {},
    },
  }
);

// Gérer les requêtes de liste de ressources
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  const db = getDb();

  const videos = VideoQueries.getAll.run(100, 0);
  const tools = ToolQueries.getAll.run();

  return {
    resources: [
      {
        uri: 'nexus://videos',
        name: 'Vidéos analysées',
        mimeType: 'application/json',
        description: `Liste de ${videos.length} vidéos analysées`,
      },
      {
        uri: 'nexus://tools',
        name: 'Outils découverts',
        mimeType: 'application/json',
        description: `Liste de ${tools.length} outils découverts`,
      },
      {
        uri: 'nexus://dashboard',
        name: 'Tableau de bord',
        mimeType: 'application/json',
        description: 'Statistiques et résumés du knowledge base',
      },
    ],
  };
});

// Gérer les templates de ressources
server.setRequestHandler(ListResourceTemplatesRequestSchema, async () => {
  return {
    resourceTemplates: [
      {
        uriTemplate: 'nexus://video/{id}',
        name: 'Vidéo par ID',
        mimeType: 'application/json',
        description: 'Détails d\'une vidéo spécifique',
      },
      {
        uriTemplate: 'nexus://tool/{name}',
        name: 'Outil par nom',
        mimeType: 'application/json',
        description: 'Détails d\'un outil spécifique',
      },
    ],
  };
});

// Lire une ressource
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const { uri } = request.params;

  if (uri === 'nexus://videos') {
    const videos = VideoQueries.getAll.run(1000, 0);
    return { contents: [{ uri, mimeType: 'application/json', text: JSON.stringify(videos) }] };
  }

  if (uri === 'nexus://tools') {
    const tools = ToolQueries.getAll.run();
    return { contents: [{ uri, mimeType: 'application/json', text: JSON.stringify(tools) }] };
  }

  if (uri === 'nexus://dashboard') {
    const db = getDb();
    const videoCount = db.prepare('SELECT COUNT(*) as count FROM videos').get().count;
    const toolCount = db.prepare('SELECT COUNT(*) as count FROM tools').get().count;
    const discoveryCount = db.prepare('SELECT COUNT(*) as count FROM discoveries WHERE status = "verified"').get().count;

    const categoryStats = db.prepare('SELECT category, COUNT(*) as count FROM tools GROUP BY category').all();

    return {
      contents: [
        {
          uri,
          mimeType: 'application/json',
          text: JSON.stringify({
            totalVideos: videoCount,
            totalTools: toolCount,
            totalDiscoveries: discoveryCount,
            categories: categoryStats,
          }),
        },
      ],
    };
  }

  if (uri.startsWith('nexus://video/')) {
    const id = uri.replace('nexus://video/', '');
    const video = VideoQueries.findById.run(id);
    if (!video) {
      throw new Error(`Vidéo non trouvée: ${id}`);
    }
    return {
      contents: [{ uri, mimeType: 'application/json', text: JSON.stringify(video) }],
    };
  }

  throw new Error(`URI non supportée: ${uri}`);
});

// Démarrer le serveur
const transport = new StdioServerTransport();
server.connect(transport).catch(console.error);

export default server;