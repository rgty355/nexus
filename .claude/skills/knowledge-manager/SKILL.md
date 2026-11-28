---
name: knowledge-manager
description: Skill knowledge-manager pour NEXUS INTELLIGENCE
category: AUTOMATION
---

# Knowledge Manager

## Description
Gestion centrale de la base de connaissances persistante SQLite. Écriture, lecture et maintenance des données.

## Catégorie
AUTOMATION

## Objectif
Cette skill permet de :
- Enregistrer les découvertes en base
- Requêter les connaissances existantes
- Mettre à jour les fiches outils
- Générer les exports

## Installation
```bash
# Skill embarquée dans Claude Desktop
# Base de données locale SQLite
```

## Utilisation
```
/knowledge-manager save <entity_type> <data_json>
/knowledge-manager query <table> <condition>
/knowledge-manager update <table> <id> <fields>
```

## Paramètres
- `--save` : Sauvegarde une entité
- `--query` : Requête personnalisée
- `--update` : Met à jour une entrée
- `--export` : Export CSV/JSON

## Exemples
```bash
# Sauvegarde d'une découverte
/knowledge-manager save --entity_type "discovery" \
  --data '{"type":"NEW_TOOL","title":"Midjourney","confidence":0.95}'

# Requête outils
/knowledge-manager query --table "tools" --condition "category='AI_TOOLS'"
```

## Instructions détaillées
1. **Validation schéma** - Vérifie les champs requis
2. **Détection doublon** : Par nom ou site officiel
3. **Enregistrement** : Insère ou met à jour
4. **Mise à jour relations** : Knowledge graph
5. **Audit trail** : Historique modifications

## Critères de réussite
- [ ] Schéma validé
- [ ] Doublons détectés
- [ ] Entité enregistrée
- [ ] Relations mises à jour

## Sécurité
- Utiliser transactions SQL
- Valider les entrées JSON
- Sauvegarde avant modifications
- Pas de données sensibles en clair

## Dépendances
- `src/database.js` - ORM SQLite
- `duplicate-detector` - Vérification doublons

## Version
1.0.0

## Auteur
Claude Opus 4.5 - NEXUS INTELLIGENCE