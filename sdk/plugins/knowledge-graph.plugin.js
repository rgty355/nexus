#!/usr/bin/env node
/**
 * Knowledge Graph Plugin pour NEXUS INTELLIGENCE
 *
 * Ce plugin permet de visualiser et d'explorer le graphe de connaissances
 * dans un navigateur, en utilisant les outils preview_* de Claude Desktop.
 *
 * @claude/plugin
 * @name knowledge-graph
 * @version 1.0.0
 * @description Plugin de visualisation du graphe de connaissances
 */

const { getDb } = require('../../src/database.js');

const CONFIG = {
  name: 'knowledge-graph',
  version: '1.0.0',
  description: 'Visualise le graphe de connaissances NEXUS INTELLIGENCE',
  author: 'Claude Opus 4.5 - NEXUS INTELLIGENCE',
};

/**
 * Classe principale du plugin
 */
class KnowledgeGraphPlugin {
  constructor() {
    this.name = CONFIG.name;
    this.version = CONFIG.version;
    this.db = null;
  }

  /**
   * Initialise le plugin
   */
  init() {
    try {
      this.db = getDb();
      console.log(`[NEXUS PLUGIN] ${this.name} v${this.version} chargé`);
    } catch (error) {
      console.error('[NEXUS PLUGIN] Erreur d\'accès à la base:', error.message);
    }
    return this;
  }

  /**
   * Récupère les données du graphe de connaissances
   */
  getGraphData(options = {}) {
    if (!this.db) {
      throw new Error('Base de données non initialisée');
    }

    const { limit = 100, entityType = 'all' } = options;

    // Récupérer les vidéos
    const videos = this.db.prepare('SELECT * FROM videos LIMIT ?').all(limit);

    // Récupérer les outils
    const tools = this.db.prepare('SELECT * FROM tools LIMIT ?').all(limit);

    // Récupérer les découvertes
    const discoveries = this.db.prepare('SELECT * FROM discoveries WHERE status = "verified" LIMIT ?').all(limit);

    // Récupérer les relations
    const relationships = this.db.prepare('SELECT * FROM relationships LIMIT ?').all(limit);

    // Construire le graphe
    const nodes = [];
    const edges = [];
    const nodeMap = new Map();

    // Ajouter les vidéos comme nœuds
    videos.forEach((video) => {
      const nodeId = `video_${video.id}`;
      nodes.push({
        id: nodeId,
        type: 'video',
        label: video.title || video.url,
        data: video,
      });
      nodeMap.set(nodeId, video.id);
    });

    // Ajouter les outils comme nœuds
    tools.forEach((tool) => {
      const nodeId = `tool_${tool.id}`;
      nodes.push({
        id: nodeId,
        type: 'tool',
        label: tool.name || 'Outil',
        data: tool,
      });
      nodeMap.set(nodeId, tool.id);
    });

    // Ajouter les découvertes comme nœuds
    discoveries.forEach((discovery) => {
      const nodeId = `discovery_${discovery.id}`;
      nodes.push({
        id: nodeId,
        type: 'discovery',
        label: discovery.title || discovery.description,
        data: discovery,
      });
      nodeMap.set(nodeId, discovery.id);
    });

    // Créer les arêtes depuis les relations
    relationships.forEach((rel) => {
      const sourceId = this.getNodeId(rel.source_id, rel.source_type);
      const targetId = this.getNodeId(rel.target_id, rel.target_type);

      if (sourceId && targetId) {
        edges.push({
          id: `edge_${rel.id}`,
          source: sourceId,
          target: targetId,
          type: rel.relationship_type,
          label: rel.description || '',
          data: rel,
        });
      }
    });

    return {
      nodes,
      edges,
      stats: {
        videoCount: videos.length,
        toolCount: tools.length,
        discoveryCount: discoveries.length,
        relationshipCount: relationships.length,
      },
    };
  }

  /**
   * Génère le code HTML pour la visualisation
   */
  generateVisualizationHtml(graphData) {
    return `
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>NEXUS INTELLIGENCE - Knowledge Graph</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
            color: #eee;
            min-height: 100vh;
            padding: 20px;
        }
        .container { max-width: 1400px; margin: 0 auto; }
        h1 {
            text-align: center;
            margin-bottom: 30px;
            color: #00d9ff;
            font-size: 2.5em;
        }
        .stats {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }
        .stat-card {
            background: rgba(255,255,255,0.1);
            border-radius: 12px;
            padding: 20px;
            text-align: center;
            backdrop-filter: blur(10px);
        }
        .stat-value {
            font-size: 2.5em;
            font-weight: bold;
            color: #00d9ff;
        }
        .stat-label {
            color: #888;
            font-size: 0.9em;
            margin-top: 5px;
        }
        .graph-container {
            background: rgba(0,0,0,0.3);
            border-radius: 12px;
            padding: 20px;
            height: 500px;
            position: relative;
            overflow: hidden;
        }
        .node {
            position: absolute;
            background: #00d9ff;
            border-radius: 50%;
            width: 60px;
            height: 60px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 12px;
            text-align: center;
            cursor: pointer;
            transition: all 0.3s ease;
            box-shadow: 0 4px 15px rgba(0,217,255,0.3);
        }
        .node:hover {
            transform: scale(1.2);
            box-shadow: 0 8px 25px rgba(0,217,255,0.5);
        }
        .node.video { background: #ff6b6b; }
        .node.tool { background: #4ecdc4; }
        .node.discovery { background: #95e1d3; color: #333; }
        .edge {
            position: absolute;
            background: #00d9ff;
            height: 2px;
            transform-origin: 0 0;
            opacity: 0.6;
        }
        .legend {
            display: flex;
            gap: 30px;
            margin-top: 20px;
            justify-content: center;
        }
        .legend-item { display: flex; align-items: center; gap: 8px; }
        .legend-color { width: 20px; height: 20px; border-radius: 4px; }
        .legend-color.video { background: #ff6b6b; }
        .legend-color.tool { background: #4ecdc4; }
        .legend-color.discovery { background: #95e1d3; }
    </style>
</head>
<body>
    <div class="container">
        <h1>🧠 Knowledge Graph NEXUS INTELLIGENCE</h1>
        <div class="stats">
            <div class="stat-card">
                <div class="stat-value">${graphData.stats.videoCount}</div>
                <div class="stat-label">Vidéos analysées</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${graphData.stats.toolCount}</div>
                <div class="stat-label">Outils découverts</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${graphData.stats.discoveryCount}</div>
                <div class="stat-label">Découvertes vérifiées</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${graphData.stats.relationshipCount}</div>
                <div class="stat-label">Relations</div>
            </div>
        </div>
        <div class="graph-container" id="graph">
            <div style="position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); color:#666;">
                Graphe interactif - Développement en cours
                <br><small>Cliquez sur un nœud pour voir les détails</small>
            </div>
        </div>
        <div class="legend">
            <div class="legend-item">
                <div class="legend-color video"></div>
                <span>Vidéo TikTok</span>
            </div>
            <div class="legend-item">
                <div class="legend-color tool"></div>
                <span>Outil découvert</span>
            </div>
            <div class="legend-item">
                <div class="legend-color discovery"></div>
                <span>Découverte</span>
            </div>
        </div>
    </div>
    <script>
        // Les données du graphe
        const data = ${JSON.stringify(graphData)};

        // Mini-visualisation statique
        const container = document.getElementById('graph');
        const centerX = container.clientWidth / 2;
        const centerY = container.clientHeight / 2;

        // Placer les nœuds en cercle pour la démonstration
        const nodes = data.nodes;
        const edges = data.edges;

        // Afficher les nœuds
        nodes.forEach((node, index) => {
            const circle = document.createElement('div');
            circle.className = \`node \${node.type}\`;
            circle.style.left = centerX + (Math.cos(index * 2 * Math.PI / Math.max(1, nodes.length)) * 200) + 'px';
            circle.style.top = centerY + (Math.sin(index * 2 * Math.PI / Math.max(1, nodes.length)) * 200) + 'px';
            circle.textContent = node.type === 'video' ? '🎬' : node.type === 'tool' ? '🛠️' : '💎';
            circle.title = node.label;
            circle.onclick = () => alert('Détails: ' + node.label + '\\n' + JSON.stringify(node.data, null, 2));
            container.appendChild(circle);
        });
    </script>
</body>
</html>`;
  }

  /**
   * Récupère l'ID du nœud
   */
  getNodeId(id, type) {
    if (!id) return null;
    if (type === 'video' || type === 'Video') return `video_${id}`;
    if (type === 'tool' || type === 'Tool') return `tool_${id}`;
    if (type === 'discovery' || type === 'Discovery') return `discovery_${id}`;
    return `#${id}`;
  }

  /**
   * Affiche l'aide du plugin
   */
  printHelp() {
    console.log(`
${this.name} v${this.version}
${this.description}

Usage:
  node sdk/plugins/knowledge-graph.plugin.js <commande> [options]

Commandes disponibles:
  graph           Récupère le graphe de connaissances (JSON)
  html            Génère le code HTML de visualisation
  export <file>   Export le graphe vers un fichier JSON

Exemples:
  node sdk/plugins/knowledge-graph.plugin.js graph
  node sdk/plugins/knowledge-graph.plugin.js html > graph.html
  node sdk/plugins/knowledge-graph.plugin.js export knowledge.json

Ressources:
  - Documentation Claude Code: https://docs.anthropic.com
  - Outils preview_: intégrés à Claude Desktop
`);
  }
}

/**
 * Point d'entrée du plugin
 */
async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0 || args[0] === '--help' || args[0] === '-h') {
    const plugin = new KnowledgeGraphPlugin();
    plugin.printHelp();
    process.exit(0);
  }

  const command = args[0];

  try {
    const plugin = new KnowledgeGraphPlugin();
    plugin.init();

    switch (command) {
      case 'graph':
        const graphData = plugin.getGraphData();
        console.log(JSON.stringify(graphData, null, 2));
        break;

      case 'html':
        const data = plugin.getGraphData();
        console.log(plugin.generateVisualizationHtml(data));
        break;

      case 'export':
        const outputFile = args[1] || 'knowledge-graph.json';
        const outputDir = require('path').dirname(outputFile);
        const fs = require('fs');
        if (outputDir !== '.' && !fs.existsSync(outputDir)) {
          fs.mkdirSync(outputDir, { recursive: true });
        }
        fs.writeFileSync(outputFile, JSON.stringify(plugin.getGraphData(), null, 2));
        console.log([`Exporté vers: ${outputFile}`]);
        break;

      default:
        console.error(`Commande inconnue: ${command}`);
        plugin.printHelp();
        process.exit(1);
    }
  } catch (error) {
    console.error(`[ERREUR PLUGIN] ${error.message}`);
    process.exit(1);
  }
}

// Export pour utilisation en tant que module
if (require.main === module) {
  main();
} else {
  module.exports = KnowledgeGraphPlugin;
}

module.exports = KnowledgeGraphPlugin;