---
name: source-verifier
description: Skill source-verifier pour NEXUS INTELLIGENCE
category: AUTOMATION
---

# Source Verifier

## Description
Vérification et validation des sources citées dans les vidéos TikTok. Cross-check des liens, outils et assertions.

## Catégorie
RECHERCHE

## Objectif
Cette skill permet de :
- Vérifier l'authenticité des liens partagés
- Confirmer l'existence des outils mentionnés
- Détecter les fausses informations
- Évaluer la fiabilité des sources

## Installation
```bash
# Skill embarquée dans Claude Desktop
# Nécessite : axios pour requêtes HTTP
```

## Utilisation
```
/source-verifier verify <content>
/source-verifier status <tool_name>
```

## Paramètres
- `--verify` : Vérifie les liens et sources
- `--status` : Vérifie l'existence d'un outil
- `--reputation` : Score de fiabilité

## Exemples
```bash
# Vérification complète
/source-verifier verify --content "Téléchargez sur https://example.com"

# Vérification d'un outil
/source-verifier status --tool_name "Midjourney"
```

## Instructions détaillées
1. **Analyse des liens** - Extraction URLs dans le texte
2. **Requête HTTP** - Vérification statut 200
3. **Contenu site** : Titre, description, mots-clés
4. **Cross-reference** : Comparaison avec base connaissances
5. **Score de véracité** : Note sur 10

## Critères de réussite
- [ ] Tous les liens vérifiés
- [ ] Statut HTTP validé
- [ ] Fiabilité assignée
- [ ] Incohérences détectées

## Sécurité
- Timeout sur les requêtes web
- Ne pas suivre les redirections externes
- Respéter robots.txt
- Rate limiting respectueux

## Dépendances
- `axios` - Requêtes HTTP
- `knowledge-manager` - Base locales

## Version
1.0.0

## Auteur
Claude Opus 4.5 - NEXUS INTELLIGENCE