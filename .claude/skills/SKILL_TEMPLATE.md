---
name: nexus-intelligence
description: Plugin d'analyse de vidéos TikTok pour Claude Code
metadata:
  type: skill
  category: AUTOMATION
---

# Nexus Intelligence

## Description
Plugin unique pour l'analyse automatisée des vidéos TikTok. Compatible avec Claude Desktop et Claude Code.

## Installation
```bash
# Clonez le dépôt
git clone https://github.com/votre-utilisateur/nexus-inteligence.git

# Installez les dépendances
npm install
cd sdk/plugins
npm install

# Configurez le serveur MCP dans Claude Desktop
```

## Utilisation
```
/nexus-intelligence analyze <tiktok_url>
```

## Paramètres
- `--url` : URL de la vidéo TikTok (paramètre positionnel)

## Exemple
```
/nexus-intelligence analyze https://www.tiktok.com/@creator/video/123456789
```

## Version
1.0.0