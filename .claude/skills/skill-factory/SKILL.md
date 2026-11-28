---
name: skill-factory
description: Skill skill-factory pour NEXUS INTELLIGENCE
category: AUTOMATION
---

# Skill Factory

## Description
Fabrique de nouvelles skills à partir des découvertes pertinentes. Génération automatique de fichiers SKILL.md validés.

## Catégorie
AUTOMATION

## Objectif
Cette skill permet de :
- Détecter les patterns réutilisables
- Générer les squelettes de skills
- Valider les dépendances
- Organiser dans generated-skills/

## Installation
```bash
# Skill embarquée dans Claude Desktop
```

## Utilisation
```
/skill-factory propose <discovery_id>
/skill-factory build <proposal_id>
```

## Paramètres
- `--propose` : Propose une nouvelle skill à partir d'une découverte
- `--build` : Construit la skill
- `--validate` : Validation du code généré

## Exemples
```bash
# Proposition d'une skill
/skill-factory propose --discovery_id 42

# Construction
/skill-factory build --proposal_id 1
```

## Instructions détaillées
1. **Analyse découverte** - Pattern réutilisable détecté
2. **Vérification similarité** - Skill existante ?
3. **Évaluation intérêt** - Score 1-10
4. **Préparation squelette** : SKILL.md template
5. **Tests automatisés** : Jest unit tests

## Critères de réussite
- [ ] Pattern identifié
- [ ] Similarité vérifiée
- [ ] Squelette généré
- [ ] Tests présents

## Sécurité
- Valider le code généré
- Ne pas écraser de skills validées
- Tester dans un environnement isolé
- Documenter les limites

## Dépendances
- `knowledge-manager` - Lire les découvertes
- `skill-auditor` - Validation finale

## Version
1.0.0

## Auteur
Claude Opus 4.5 - NEXUS INTELLIGENCE