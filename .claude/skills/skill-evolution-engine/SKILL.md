---
name: skill-evolution-engine
description: Skill skill-evolution-engine pour NEXUS INTELLIGENCE
category: AUTOMATION
---

# Skill Evolution Engine

## Description
Moteur d'évolution des skills existantes. Détecte les améliorations possibles et génère les mises à jour.

## Catégorie
AUTOMATION

## Objectif
Cette skill permet de :
- Analyser l'efficacité des skills
- Détecter les limitations
- Générer les versions améliorées
- Gérer les mises à jour

## Installation
```bash
# Skill embarquée dans Claude Desktop
```

## Utilisation
```
/skill-evolution-engine analyze <skill_name>
/skill-evolution-engine improve <skill_name>
```

## Paramètres
- `--analyze` : Analyse l'efficacité
- `--improve` : Génère les améliorations
- `--compare` : Compare versions

## Exemples
```bash
# Analyse d'une skill
/skill-evolution-engine analyze --skill_name "tiktok-intake"

# Améliorations proposées
/skill-evolution-engine improve --skill_name "content-analyzer"
```

## Instructions détaillées
1. **Analyse logs** : Taux de succès, erreurs
2. **Feedback utilisateur** : Notes, suggestions
3. **Détection limitations** : Cas non couverts
4. **Proposition améliorations** : Liste actionable
5. **Estimation ROI** : Gain de productivité

## Critères de réussite
- [ ] Analyse complète des logs
- [ ] Améliorations identifiées
- [ ] Impact estimé calculé
- [ ] Plan de mise à jour

## Sécurité
- Ne pas modifier sans backup
- Tester les évolutions
- Documenter les breaking changes
- Notifier les utilisateurs

## Dépendances
- `knowledge-manager` - Statistiques d'utilisation

## Version
1.0.0

## Auteur
Claude Opus 4.5 - NEXUS INTELLIGENCE