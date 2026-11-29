# Exemple d'utilisation des Plugins Claude Code

## Plugin Browser Automation

Ce plugin permet d'utiliser les outils `preview_*` de Claude Desktop sans consommer d'usage API.

### Méthode 1: Utilisation directe des outils preview

```javascript
// Dans votre prompt Claude Code, utilisez directement ces outils

// 1. Démarrer un serveur de preview
preview_start({ name: "nexus-analysis" }) → serverId

// 2. Naviguer vers une page
preview_eval({ serverId, expression: "window.location.href = 'https://tiktok.com/@creator/video/123456'" })

// 3. Cliquer sur un bouton
preview_click({ serverId, selector: ".video-actions button[data-e2e='like-button']" })

// 4. Inspecter les métadonnées
preview_inspect({ serverId, selector: "h1.video-title", styles: ["color", "font-size"] })

// 5. Prendre une capture
preview_screenshot({ serverId, scale: 0.8 })

// 6. Exécuter du JavaScript pour extraire des données
preview_eval({ serverId, expression: "Array.from(document.querySelectorAll('.username')).map(e => e.textContent)" })

// 7. Fermer le serveur
preview_stop({ serverId })
```

### Méthode 2: Utilisation via le plugin CLI

```bash
# Ouvrir une page pour inspection
node sdk/plugins/browser-automation.plugin.js preview-page --url "https://stats.nesteen.com/claude-code-plugin-guide/"

# Remplir un formulaire automatiquement
node sdk/plugins/browser-automation.plugin.js preview-fill --selector "#email" --value "test@example.com"

# Prendre une capture d'écran
node sdk/plugins/browser-automation.plugin.js preview-screenshot --scale 0.8
```

## Plugin Knowledge Graph

Ce plugin visualise le graphe de connaissances dans un navigateur.

### Méthode 1: Générer un fichier HTML interactif

```bash
# Générer le graphe visuel
node sdk/plugins/knowledge-graph.plugin.js html > knowledge-graph.html

# Ouvrir dans le navigateur
start knowledge-graph.html
```

### Méthode 2: Exporter les données JSON

```bash
# Exporter pour analyse
node sdk/plugins/knowledge-graph.plugin.js export knowledge.json

# Utiliser les données programmatiquement
const graph = require('./knowledge.json');
console.log(graph.nodes);
console.log(graph.edges);
```

### Méthode 3: Analyser via Claude Code

```javascript
// Dans Claude Code, analysez les données JSON
preview_eval({ serverId, expression: `
  const data = JSON.parse(document.body.textContent);
  return {
    videoCount: data.nodes.filter(n => n.type === 'video').length,
    toolCount: data.nodes.filter(n => n.type === 'tool').length,
    connections: data.edges.length
  };
` })
```

## Exemple complet d'analyse

Voici comment utiliser les deux plugins ensemble pour analyser une vidéo TikTok:

```javascript
// Étape 1: Démarrer le serveur
const server = await preview_start({ name: "tiktok-analysis" });

// Étape 2: Charger la vidéo
await preview_eval({ serverId: server.serverId, expression: "window.location = 'https://www.tiktok.com/@melvyn/video/7711052038783749408'" });

// Étape 3: Attendre le chargement
await preview_eval({ serverId: server.serverId, expression: "document.readyState === 'complete'" });

// Étape 4: Extraire les titres des outils mentionnés
const tools = await preview_eval({ 
  serverId: server.serverId, 
  expression: `
    // Extraction des noms d'outils depuis la description
    const desc = document.querySelector('.video-description')?.textContent || '';
    const matches = desc.match(/(?:skill|tool|plugin) ?\\d+[:\s]+([A-Za-z0-9_\s]+)/gi);
    return matches ? matches.map(m => m.trim()) : [];
  `
});

// Étape 5: Prendre une capture pour le rapport
const screenshot = await preview_screenshot({ serverId: server.serverId });

// Étape 6: Fermer
await preview_stop({ serverId: server.serverId });
```

## Intégration avec le MCP Server

Ces plugins s'intègrent avec le serveur MCP `nexus-knowledge` pour enrichir les données:

```javascript
// Utiliser le MCP pour récupérer les vidéos analysées
resources/read({ uri: 'nexus://videos' })

// Utiliser le plugin pour visualiser
node sdk/plugins/knowledge-graph.plugin.js html > dashboard.html
```

## Avantages

1. **Aucun coût API** : Les outils `preview_*` sont intégrés à Claude Desktop
2. **Automatisation complète** : Cliques, remplissage de formulaires, extraction de données
3. **Visualisation interactive** : Graphiques, tableaux de bord, captures d'écran
4. **Réutilisable** : Scripts modulaires pour des workflows répétables