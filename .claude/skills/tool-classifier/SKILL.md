---
name: tool-classifier
description: Skill tool-classifier pour NEXUS INTELLIGENCE
category: AUTOMATION
---

# Tool Classifier

## Description
Classification automatique des outils, logiciels et services mentionnés dans les vidéos TikTok.

## Catégorie
CLASSEMENT

## Objectif
Cette skill permet de :
- Identifier les catégories d'outils
- Normaliser les noms d'outils
- Extraire les fonctionnalités mentionnées
- Classer selon les métadonnées disponibles

## Installation
```bash
# Skill embarquée dans Claude Desktop
```

## Utilisation
```
/tool-classifier classify <tool_name>
/tool-classifier category <tool_name>
```

## Paramètres
- `--classify` : Classification complète
- `--category` : Catégorie principale
- `--features` : Liste fonctionnalités

## Exemples
```bash
# Classification
/tool-classifier classify --tool_name "Midjourney"

# Catégorie seulement
/tool-classifier category --tool_name "Notion"
```

## Instructions détaillées
1. **Normalisation nom** - Standardisation orthographique
2. **Recherche catégorie** - Matching avec categories.js
3. **Extraction caractéristiques** - Parse texte description
4. **Score de similarité** : Comparaison avec outils existants
5. **Suggestion classification** : Catégorie + tags

## Critères de réussite
- [ ] Nom normalisé sans ambiguïté
- [ ] Catégorie assignée
- [ ] Fonctionnalités listées
- [ ] Similarité calculée

## Sécurité
- Ne pas modifier les catégories sans validation
- Signaler les incohérences
- Loguer les classifications douteuses

## Dépendances
- `knowledge-manager` - Base outils
- `categories.js` - Classification

## Version
1.0.0

## Auteur
Claude Opus 4.5 - NEXUS INTELLIGENCE