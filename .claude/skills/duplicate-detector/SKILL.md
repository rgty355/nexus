---
name: duplicate-detector
description: Skill duplicate-detector pour NEXUS INTELLIGENCE
category: AUTOMATION
---

# Duplicate Detector

## Description
Détection et fusion des doublons dans la base de connaissances. Évite les redondances et maintient la qualité des données.

## Catégorie
CLASSEMENT

## Objectif
Cette skill permet de :
- Détecter les doublons par nom
- Identifier les doublons par site officiel
- Fusionner les fiches existantes
- Maintenir la cohérence des données

## Installation
```bash
# Skill embarquée dans Claude Desktop
```

## Utilisation
```
/duplicate-detector check <entity_type>
/duplicate-detector merge <id1> <id2>
/duplicate-detector report
```

## Paramètres
- `--check` : Vérification des doublons
- `--merge` : Fusion de deux entités
- `--report` : Rapport de doublons

## Exemples
```bash
# Vérification table outils
/duplicate-detector check --entity_type "tools"

# Fusion de doublons
/duplicate-detector merge --id1 123 --id2 456
```

## Instructions détaillées
1. **Analyse noms** : Similarité textuelle (>80%)
2. **Vérification sites** : Même domaine officiel
3. **Comparaison features** : Même fonctionnalités
4. **Score de similarité** : Algorithme Jaccard/Levenshtein
5. **Suggestion fusion** : Conserver plus récent

## Critères de réussite
- [ ] Tous les doublons détectés
- [ ] Fusion correctement effectuée
- [ ] Lien source conservé
- [ ] Score de similarité calculé

## Sécurité
- Faire une sauvegarde avant fusion
- Conserver les données historiques
- Loguer les suppressions
- Vérifier les relations

## Dépendances
- `knowledge-manager` - Accès base

## Version
1.0.0

## Auteur
Claude Opus 4.5 - NEXUS INTELLIGENCE