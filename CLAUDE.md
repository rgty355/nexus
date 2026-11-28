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
└── package.json
```

### Technologies
- **Base de données** : SQLite (better-sqlite3)
- **Scraper** : Puppeteer + Axios
- **Type System** : TypeScript pour la sécurité
- **MCP Servers** : Connecteurs personnalisés

## Usage

### Point d'entrée principal
`npm run analyze <tiktok_url>` - Analyser une vidéo TikTok

### Skills disponibles
Chaque skill est autonome avec son SKILL.md détaillant son utilisation.

## Sécurité
- Aucun partage de données sans autorisation
- Clés API stockées en variable d'environnement
- Respect des ToS de TikTok

## État actuel
- [x] Environnement initialisé (Git, npm)
- [x] Dépendances SQLite installées
- [ ] Base de données créée
- [ ] Schéma de tables défini
- [ ] Scripts d'initialisation prêts