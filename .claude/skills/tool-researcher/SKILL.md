---
name: tool-researcher
description: Skill tool-researcher pour NEXUS INTELLIGENCE
category: AUTOMATION
---

# Tool Researcher

## Description
Recherche approfondie sur les outils identifiés. Collecte spécifications, alternatives, coûts et documentation.

## Catégorie
RECHERCHE

## Objectif
Cette skill permet de :
- Faire une recherche Google/Web sur les outils
- Collecter les spécifications techniques
- Identifier les alternatives et concurrents
- Calculer le coût total de possession

## Installation
```bash
# Skill embarquée dans Claude Desktop
# Peut utiliser WebSearch MCP si disponible
```

## Utilisation
```
/tool-researcher research <tool_name>
/tool-researcher compare <tool1> <tool2>
```

## Paramètres
- `--research` : Recherche complète
- `--compare` : Comparaison entre outils
- `--pricing` : Analyse coûts

## Exemples
```bash
# Recherche approfondie
/tool-researcher research --tool_name "Midjourney"

# Comparaison
/tool-researcher compare --tool1 "Midjourney" --tool2 "DALL-E"
```

## Instructions détaillées
1. **Recherche web** - Querys Google, GitHub, docs officielles
2. **Collecte specs** : Version, plateformes, limitations
3. **Analyse prix** : Freemium, abonnement, one-time
4. **Liste alternatives** : Outils similaires
5. **Synthèse comparatives** : Table comparaison

## Critères de réussite
- [ ] Recherche web complétée
- [ ] Spécifications collectées
- [ ] Prix vérifiés
- [ ] Alternatives listées

## Sécurité
- Utiliser des requêtes sécurisées
- Ne pas crawler massivement
- Respecter les ToS des sites
- Timeout sur les requêtes web

## Dépendances
- `tool-classifier` - Catégorie outil
- `knowledge-manager` - Enregistrement résultats

## Version
1.0.0

## Auteur
Claude Opus 4.5 - NEXUS INTELLIGENCE