# Claude Code Plugins - NEXUS INTELLIGENCE

Ce répertoire contient les plugins Claude Code pour le système NEXUS INTELLIGENCE.

## Plugins disponibles

### 1. browser-automation.plugin.js
**Description** : Plugin d'automatisation du navigateur pour contrôler votre navigateur sans consommer d'usage API.

Utilise les outils intégrés `preview_*` de Claude Desktop pour :
- Ouvrir des pages web et interagir avec le contenu
- Remplir des formulaires et cliquer sur des boutons
- Inspecter les éléments DOM et les styles CSS
- Prendre des captures d'écran
- Exécuter du JavaScript dans le contexte de la page

### 2. knowledge-graph.plugin.js
**Description** : Plugin pour visualiser et explorer le graphe de connaissances dans le navigateur.

### 3. video-analysis.plugin.js
**Description** : Plugin pour l'analyse vidéo avec transcription et détection d'outils.

## Installation

Les plugins sont chargés automatiquement par Claude Desktop. Aucune installation manuelle requise.

## Utilisation

```javascript
// Dans votre prompt, utilisez les outils preview_* directement
preview_eval: "document.title"
preview_click: ".some-button"
preview_fill: { selectors: [{ selector: "#email", value: "test@example.com" }] }
```

## API des outils

### preview_eval(serverId, expression)
Exécute du JavaScript dans le contexte de la page.

### preview_click(serverId, selector)
Clique sur un élément par sélecteur CSS.

### preview_fill(serverId, selector, value)
Remplit un champ de formulaire.

### preview_screenshot(serverId, options)
Prend une capture d'écran de la page.

### preview_inspect(serverId, selector, styles)
Inspecte un élément DOM.

### preview_resize(serverId, preset/options)
Redimensionne la fenêtre pour tester les réponses.

### preview_snapshot(serverId)
Prend un snapshot de l'arbre d'accessibilité.