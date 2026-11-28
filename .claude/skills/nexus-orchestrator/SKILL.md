---
name: nexus-orchestrator
description: Skill nexus-orchestrator pour NEXUS INTELLIGENCE
category: AUTOMATION
---

# NEXUS Orchestrator

## Description
Orchestrateur principal du système NEXUS INTELLIGENCE. Coordonne l'analyse des vidéos TikTok, la classification des découvertes et la mise à jour de la base de connaissances.

## Catégorie
AUTOMATION

## Objectif
Cette skill permet de :
- Recevoir un lien TikTok
- Lancer la chaîne d'analyse complète
- Gérer les workflows entre skills
- Rédiger les résultats dans la base de connaissances

## Installation
```bash
# Skill embarquée dans Claude Desktop
# Aucune installation supplémentaire requise
```

## Utilisation
```
/nexus-orchestrator analyze <tiktok_url>
/nexus-orchestrator status
/nexus-orchestrator dashboard
```

## Paramètres
- `--analyze` : Lance l'analyse d'une vidéo
- `--status` : Affiche le statut des analyses en cours
- `--dashboard` : Affiche le tableau de bord synthétique
- `--url` : URL de la vidéo TikTok à analyser

## Exemples
```bash
# Analyser une vidéo
/nexus-orchestrator analyze --url "https://www.tiktok.com/@user/video/123456789"

# Vérifier le statut
/nexus-orchestrator status

# Voir le dashboard
/nexus-orchestrator dashboard
```

## Instructions détaillées
1. **Validation de l'URL** - Vérifie que c'est un lien TikTok valide
2. **Enregistrement vidéo** - Sauvegarde les métadonnées initiales
3. **Délégation au intake** - Transmet à tiktok-intake pour extraction
4. **Analyse du contenu** - Transmet au content-analyzer pour synthèse
5. **Vérification des sources** - Transmet au source-verifier
6. **Classification des outils** - Transmet au tool-classifier
7. **Enregistrement final** - Met à jour la base SQLite

## Critères de réussite
- [x] URL TikTok valide acceptée
- [x] Métadonnées vidéo récupérées
- [x] Workflow complet exécuté sans erreur
- [x] Résultats enregistrés en base
- [x] Dashboard mis à jour

## Sécurité
- Ne jamais stocker de clés API en dur
- Respecter les conditions d'utilisation de TikTok
- Demander confirmation avant actions externes
- Ne pas exposer d'informations privées

## Dépendances
- `tiktok-intake` - Extraction des données vidéo
- `video-transcriber` - Transcription (si disponible)
- `content-analyzer` - Analyse du contenu
- `source-verifier` - Vérification des sources
- `tool-classifier` - Classification des outils
- `knowledge-manager` - Enregistrement dans la base

## Version
1.0.0

## Auteur
Claude Opus 4.5 - NEXUS INTELLIGENCE