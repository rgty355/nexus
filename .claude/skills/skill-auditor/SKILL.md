---
name: skill-auditor
description: Skill skill-auditor pour NEXUS INTELLIGENCE
category: AUTOMATION
---

# Skill Auditor

## Description
Audit et revue des skills générées. Validation de la sécurité, cohérence et conformité.

## Catégorie
AUTOMATION

## Objectif
Cette skill permet de :
- Auditer la qualité du code
- Vérifier la sécurité des skills
- Générer les rapports d'audit
- Approuver ou rejeter les skills

## Installation
```bash
# Skill embarquée dans Claude Desktop
```

## Utilisation
```
/skill-auditor audit <skill_name>
/skill-auditor review <skill_name>
```

## Paramètres
- `--audit` : Audit complet
- `--review` : Revue rapide
- `--report` : Génère le rapport PDF

## Exemples
```bash
# Audit complet
/skill-auditor audit --skill_name "midjourney-analyst"

# Revue rapide
/skill-auditor review --skill_name "notion-helper"
```

## Instructions détaillées
1. **Analyse sécurité** : Pas de risques
2. **Vérification syntaxe** - Code valide
3. **Tests unitaires** - Couvrent 80%+
4. **Documentation** : SKILL.md complet
5. **Score global** : Note sur 20

## Critères de réussite
- [ ] Code sécurisé
- [ ] Tests présents
- [ ] Documentation complète
- [ ] Score ≥ 15/20

## Sécurité
- Scanner les vulnérabilités
- Vérifier les dépendances
- Tester les edge cases
- Valider les permissions

## Dépendances
- `skill-factory` - Code à auditer
- `jest` - Tests unitaires

## Version
1.0.0

## Auteur
Claude Opus 4.5 - NEXUS INTELLIGENCE