# NEXUS INTELLIGENCE - Plugin Claude Code

> Plugin d'analyse automatisée des vidéos TikTok pour Claude Code

## 🚀 Utilisation

### Dans Claude Desktop ou Claude Code
Tapez directement :
```
/nexus-intelligence analyze https://www.tiktok.com/@creator/video/123456789
```

### Dans claude.ai (site web)
1. Copiez le chemin vers ce dépôt
2. Dans les paramètres de claude.ai → "MCP Servers"
3. Ajoutez ce serveur MCP

## 📦 Installation

### Claude Desktop (automatique)
Les skills dans `.claude/skills/` sont chargés automatiquement.

### MCP Server (pour claude.ai)
```json
{
  "mcpServers": {
    "nexus-intelligence": {
      "command": "node",
      "args": ["./sdk/plugins/nexus-intelligence.plugin.js"],
      "env": {
        "NEXUS_DB_PATH": "./db/knowledge.db"
      }
    }
  }
}
```

## 🔧 Technologies

- **Base de données** : SQLite (knowledge.db)
- **Scraper** : TikWM API + Chrome cookies
- **Transcription** : Whisper
- **Vidéo/Audio** : FFmpeg, yt-dlp
- **Node.js** : 22+

## 📊 Format du rapport

```
🎬 CONTEXTE VIDÉO (stats brutes)
🔍 SCÉNARIO DÉCORTICÉ (hook → contenu → CTA)
🎯 FUNNEL/MÉCANISME CACHÉ (business model)
🛠️ TOUS les outils avec fiche provenance
💎 BONUS DÉTECTIVE (découverte non-évidente)
```

## 📁 Structure du projet

```
nexus-inteligence/
├── .claude/
│   └── skills/
│       └── nexus-intelligence/     # Plugin principal
├── sdk/
│   └── plugins/
│       └── nexus-intelligence.plugin.js  # Serveur MCP
├── src/
│   ├── cli.js                       # Interface ligne de commande
│   ├── database.js                  # ORM SQLite
│   ├── analyzer.js                  # Analyseur TikTok
│   └── scraper/
│       └── tiktok.js                # Scraper
├── db/
│   └── knowledge.db                 # Base de connaissances
└── README.md
```

## 🛠️ Commandes CLI

```bash
npm install                    # Installer les dépendances
npm run init-db               # Initialiser la base de données
npm run analyze <url>         # Analyser une vidéo
npm run status                # Voir le statut
npm run dashboard             # Afficher le dashboard
```

## 🔒 Sécurité

- Aucuns clés API en clair
- Respect des ToS TikTok
- Permissions contrôlées
- Variables d'environnement utilisées

## 📈 Statistiques

```
Vidéos analysées: 10
Outils identifiés: 16
Catégories: AI_TOOLS (7), DESIGN (3), DEVELOPMENT (2), TECHNIQUES (4)
```

## 🤝 Contribuer

Forknez le dépôt et créez une Pull Request pour améliorer le plugin.

## 📄 License

ISC - NEXUS INTELLIGENCE