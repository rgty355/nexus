# Publication GitHub - Plugin Nexus Intelligence

Ce document explique comment publier et utiliser le plugin `/nexus-intelligence` sur GitHub.

## Installation par les utilisateurs

### Méthode 1: Claude Desktop (recommandé)

Les fichiers SKILL.md dans `.claude/skills/` sont auto-détectés par Claude Desktop.

### Méthode 2: Serveur MCP manuel

1. Clonez le dépôt :
```bash
git clone https://github.com/rgty355/nexus.git
cd nexus
npm install
```

2. Configuration MCP :

Dans Claude Desktop → Settings → MCP Servers, ajoutez :

```json
{
  "nexus-intelligence": {
    "command": "node",
    "args": ["sdk/plugins/nexus-intelligence.plugin.js"],
    "env": {
      "NEXUS_DB_PATH": "./db/knowledge.db"
    },
    "workingDirectory": "./"
  }
}
```

## Utilisation

Une fois installé, utilisez dans n'importe quel chat Claude :

```
/nexus-intelligence analyze https://www.tiktok.com/@creator/video/123456789
```

## Commandes disponibles

| Commande | Description |
|----------|-------------|
| `analyze <url>` | Analyser une vidéo TikTok |
| `dashboard` | Voir les statistiques |
| `status` | Lister les vidéos analysées |

## Publication GitHub

### Étapes à suivre pour publier :

```bash
# 1. Vérifiez que le remote pointe vers le bon dépôt
git remote -v

# 2. Ajoutez les fichiers de publication
git add GITHUB_PUBLISH.md
git add .gitignore  # Si nécessaire

# 3. Commit et push
git commit -m "docs: add publication guide"
git push origin main
```

## Fichiers importants

- `sdk/plugins/nexus-intelligence.plugin.js` - Serveur MCP principal
- `.claude/skills/nexus-intelligence/` - Skill pour Claude Desktop
- `README.md` - Documentation principale
- `CLAUDE.md` - Documentation technique