# NEXUS INTELLIGENCE

Système d'analyse automatisée des vidéos TikTok avec base de connaissances persistante adapté à Claude Desktop.

## Phase 1 : Configuration initiale - ✅ TERMINÉE

### Architecture du projet
```
nexus-inteligence/
├── .claude/
│   ├── settings.local.json      # Permissions auto-approbées
│   ├── mcp.json                 # Configuration MCP servers
│   └── skills/                  # Skills auto-générées (à créer)
├── db/
│   ├── knowledge.db            # Base SQLite principale
│   └── .gitkeep
├── src/
│   ├── database.js             # ORM SQLite
│   ├── mcp-server.js           # Serveur MCP
│   ├── scraper/                # Extraction (à créer)
│   └── lib/                    # Bibliothèques (à créer)
├── scripts/
│   └── init-db.js              # Initialisation base
├── config/
│   └── categories.js           # Classification des découvertes
├── skills/                     # Skills utilisateurs
├── generated-skills/          # Skills validés
├── .env.example               # Template variables d'environnement
├── package.json
├── CLAUDE.md                  # Documentation projet
└── README.md
```

### Installation

```bash
npm install
cp .env.example .env
npm run init-db
```

### Base de données

Tables créées :
- **videos** - Vidéos analysées
- **tools** - Outils découverts
- **categories** - Catégories de classification
- **discoveries** - Découvertes (nouveaux outils, techniques, etc.)
- **relationships** - Graph des connaissances
- **analysis_history** - Historique des analyses
- **skills** - Skills créées
- **sources** - Sources de données

### Utilisation
```bash
npm run analyze <tiktok_url>
```

## Phase 2 : À venir
- Intégration TikTok scraper
- Serveur MCP fonctionnel
- Premier skill (nexus-orchestrator)