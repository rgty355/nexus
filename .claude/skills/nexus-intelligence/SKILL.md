---
name: nexus-intelligence
description: Plugin d'analyse de vidéos TikTok pour Claude Code - Utilisable dans n'importe quel chat Claude
category: AUTOMATION
metadata:
  type: skill
  mcpServer: true
---

# `/nexus-intelligence`

## Description
Plugin unique pour l'analyse automatisée des vidéos TikTok. Compatible avec Claude Desktop, Claude Code, et claude.ai.

## Installation

### Option 1 : Claude Desktop (recommandé)
1. Clonez le dépôt : `git clone https://github.com/votre-utilisateur/nexus-inteligence.git`
2. Dans Claude Desktop → Settings → Skills → Import
3. Sélectionnez ce fichier SKILL.md
4. Redémarrez Claude Desktop

### Option 2 : Server MCP (pour tous les utilisateurs)
Configurez ce serveur MCP dans les paramètres de Claude :
```json
{
  "mcpServers": {
    "nexus-intelligence": {
      "command": "node",
      "args": ["/chemin/vers/nexus-inteligence/.claude/skills/nexus-intelligence/index.js"],
      "env": {
        "NEXUS_DB_PATH": "/chemin/vers/nexus-inteligence/db/knowledge.db"
      }
    }
  }
}
```

## Utilisation

```
/nexus-intelligence analyze <tiktok_url>
```

### Commandes disponibles
- `analyze` - Analyser une vidéo TikTok (rapport détectif complet)
- `dashboard` - Afficher les statistiques du système
- `status` - Voir les vidéos analysées récemment

## Exemples

### Analyser une vidéo
```
/nexus-intelligence analyze https://www.tiktok.com/@melvynx.dev/video/7709837456446737686
```

### Voir le dashboard
```
/nexus-intelligence dashboard
```

### Voir le statut
```
/nexus-intelligence status
```

## Format du rapport

Le plugin génère un rapport de **détective deep** avec :

1. 🎬 **Contexte vidéo** - Stats brutes (auteur, durée, vues, likes, music, hashtags)
2. 🔍 **Scénario décortiqué** - Hook → contenu → CTA
3. 🎯 **Funnel/mécanisme caché** - Business model du créateur
4. 🛠️ **TOUS les outils** - Avec fiche provenance complète (GitHub, install, usage réel)
5. 💎 **Bonus détective** - Découverte non-évidente

## Paramètres

| Paramètre | Type | Description |
|-----------|------|-------------|
| `url` | string | URL de la vidéo TikTok |

## Sécurité
- Respection des ToS TikTok
- Aucun partage de données sans autorisation
- Clés API stockées localement

## Version
1.0.0

## Auteur
Claude Opus 4.5 - NEXUS INTELLIGENCE