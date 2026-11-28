---
name: content-analyzer
description: Skill content-analyzer pour NEXUS INTELLIGENCE
category: AUTOMATION
---

# Content Analyzer

## Description
Analyse approfondie du contenu d'une vidéo TikTok pour extraire les insights, objectifs et valeurs business.

## Catégorie
RECHERCHE

## Objectif
Cette skill permet de :
- Déterminer l'objectif réel de la vidéo
- Identifier les opportunités business
- Détecter les hooks publicitaires
- Analyser le ton et le public cible

## Installation
```bash
# Skill embarquée dans Claude Desktop
```

## Utilisation
```
/content-analyzer analyze <video_id>
/content-analyzer objective <video_id>
```

## Paramètres
- `--analyze` : Analyse complète
- `--objective` : Objectif de la vidéo
- `--opportunities` : Opportunités détectées
- `--audience` : Profil audience estimé

## Exemples
```bash
# Analyse complète
/content-analyzer analyze --video_id "abc123"

# Objectif spécifique
/content-analyzer objective --video_id "abc123"
```

## Instructions détaillées
1. **Analyse du hook** - Première seconde impactante
2. **Détection objectif** : Vendre, éduquer, divertir, informer
3. **Analyse du call-to-action** - Instructions données
4. **Évaluation storytelling** : Structure narrative
5. **Estimation ROI potentiel** : Pour les business

## Critères de réussite
- [ ] Hook identifié en <3 secondes
- [ ] Objectif principal déterminé
- [ ] Call-to-action clairement identifié
- [ ] Score d'efficacité calculé

## Sécurité
- Ne pas divulguer de stratégies de l'entreprise
- Anonymiser les résultats
- Vérifier la nature du contenu

## Dépendances
- `tiktok-intake` - Données vidéo
- `nexus-orchestrator` - Coordination

## Version
1.0.0

## Auteur
Claude Opus 4.5 - NEXUS INTELLIGENCE