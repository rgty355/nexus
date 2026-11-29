---
name: nexus-skills
description: Skill nexus-skills pour NEXUS INTELLIGENCE - Plugin d'analyse vidéos TikTok
metadata:
  type: project
---

# NEXUS INTELLIGENCE - Plugin Unique

Ce plugin unique remplace les 15 skills précédents. Il contient **une seule commande** : `/nexus-intelligence`

## Commande principale

**/nexus-intelligence analyze <url>**

Analyse n'importe quelle vidéo TikTok depuis n'importe quel chat Claude.

### Exemple
```
/nexus-intelligence analyze https://www.tiktok.com/@creator/video/123456789
```

### Format du rapport
1. 🎬 Contexte vidéo (stats brutes)
2. 🔍 Scénario décortiqué (hook → contenu → CTA)
3. 🎯 Funnel/mécanisme caché (business model)
4. 🛠️ TOUS les outils avec fiche provenance
5. 💎 Bonus détective (découverte non-évidente)

## Installation

Importez ce skill dans Claude Desktop :
1. Ouvrir les paramètres de Claude Desktop
2. Aller dans "Skills"
3. Cliquer sur "Importer un skill"
4. Sélectionner le fichier SKILL.md

## Publication GitHub

Ce projet est disponible sur GitHub pour être utilisé comme MCP Server.

Pour les utilisateurs :
1. Ajouter ce serveur MCP dans les paramètres
2. Utiliser `/nexus-intelligence` dans n'importe quel chat

## Statut

- Plugin prêt pour déploiement GitHub
- Base de données locale SQLite
- Aucun coût API pour l'analyse