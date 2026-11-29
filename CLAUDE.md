# NEXUS INTELLIGENCE - Architecture et Guide

## Vision
Système d'analyse automatisée des vidéos TikTok avec base de connaissances persistante adaptée à Claude Desktop.

## Architecture

### Structure du projet
```
nexus-inteligence/
├── .claude/
│   ├── settings.local.json      # Permissions auto-approbées
│   ├── mcp.json                 # Configuration MCP servers
│   └── skills/                  # Skills auto-générées
│       ├── nexus-orchestrator/
│       ├── tiktok-intake/
│       └── ... (13 autres skills)
├── db/
│   └── knowledge.db             # Base SQLite principale
├── src/
│   ├── database.js              # ORM SQLite
│   ├── scraper/
│   │   └── tiktok.js           # Extraction TikTok
│   └── lib/
├── scripts/
│   └── init-db.js               # Initialisation base
├── skills/                      # Skills utilisateurs
│   └── README.md
├── config/
│   └── categories.js           # Classification des découvertes
├── sdk/
│   └── plugins/               # Plugins Claude Code
│       ├── browser-automation.plugin.js
│       ├── knowledge-graph.plugin.js
│       └── README.md
└── package.json
```

### Technologies
- **Base de données** : SQLite (better-sqlite3)
- **Scraper** : Puppeteer + Axios
- **Type System** : TypeScript pour la sécurité
- **MCP Servers** : Connecteurs personnalisés
- **Plugins** : Plugins Node.js pour Claude Code

## Usage

### Point d'entrée principal
`npm run analyze <tiktok_url>` - Analyser une vidéo TikTok

### Skills disponibles
Chaque skill est autonome avec son SKILL.md détaillant son utilisation.

### Plugins Claude Code
Les plugins dans `sdk/plugins/` permettent d'étendre les capacités de Claude Code:

#### Browser Automation Plugin
- Ouvre des pages web via les outils `preview_*`
- Interagit avec le DOM sans coûts API
- Prend des captures d'écran
- Exécute du JavaScript dans le navigateur

**Usage:**
```bash
# Ouvrir une page pour inspection
node sdk/plugins/browser-automation.plugin.js preview-page --url "https://example.com"

# Ouvrir le knowledge graph visuel
node sdk/plugins/knowledge-graph.plugin.js html > graph.html
```

## Règles d'analyse (mode détective)

### Règle absolue : jamais résumer les éléments essentiels
Lors de toute analyse de vidéo, il est **interdit** de n'en extraire qu'une partie.
- Si la vidéo présente N éléments (N skills, N outils, N outils d'un classement), les **N doivent tous être cités** avec leur fiche complète (origine, repo, commande d'installation, usage réel).
- Un classement = tous les items, pas seulement le n°1.
- Le résumé concis s'applique au **texte**, jamais à la **couverture** : la liste est exhaustive, l'écriture reste courte.

### Format du rapport détective
1. 🎬 Contexte vidéo (stats brutes)
2. 🔍 Scénario décortiqué (hook → contenu → CTA)
3. 🎯 Funnel/mécanisme caché (business model du créateur)
4. 🛠️ TOUS les outils cités dans la vidéo, avec fiche provenance (GitHub, install, usage réel)
5. 💎 Bonus détective (découverte non-évidente)

## Sécurité
- Aucun partage de données sans autorisation
- Clés API stockées en variable d'environnement
- Respect des ToS de TikTok

## État actuel
- [x] Environnement initialisé (Git, npm)
- [x] Dépendances SQLite installées
- [x] Base de données créée (db/knowledge.db)
- [x] Schéma de tables défini (videos, tools, discoveries, relationships, frames, sources)
- [x] Scripts d'initialisation prêts
- [x] Pipeline TikWM API + Chrome cookies fonctionnel
- [x] Whisper transcription intégrée
- [x] Plugins Claude Code créés dans sdk/plugins/