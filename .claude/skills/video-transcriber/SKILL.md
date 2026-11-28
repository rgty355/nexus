---
name: video-transcriber
description: Skill video-transcriber pour NEXUS INTELLIGENCE
category: AUTOMATION
---

# Video Transcriber

## Description
Transcription automatisée du contenu audio des vidéos TikTok analysées.

## Catégorie
RECHERCHE

## Objectif
Cette skill permet de :
- Transcrire les sous-titres automatiques
- Extraire les mots-clés et thèmes
- Structurer la transcription par sections
- Aligner avec la timeline vidéo

## Installation
```bash
# Skill embarquée dans Claude Desktop
# Fonctionnalité disponible si l'audio est accessible
```

## Utilisation
```
/video-transcriber transcribe <video_id>
/video-transcriber keywords <video_id>
```

## Paramètres
- `--transcribe` : Génère la transcription complète
- `--keywords` : Extrait les mots-clés
- `--summary` : Résumé de la transcription

## Exemples
```bash
# Transcription complète
/video-transcriber transcribe --video_id "abc123"

# Mots-clés extraits
/video-transcriber keywords --video_id "abc123"
```

## Instructions détaillées
1. **Récupération audio** - Extraction piste audio disponible
2. **Transcription** : Utilise modèle Whisper local ou API
3. **Nettoyage** - Suppression des bruitages, normalisation
4. **Segmentation** - Par phrase/paragraph
5. **Enrichissement** : mots-clés, thèmes, timestamps

## Critères de réussite
- [ ] Audio extrait sans perte de qualité
- [ ] Transcription lisible et précise
- [ ] Mots-clés pertinents identifiés
- [ ] Données synchronisées avec vidéo

## Sécurité
- Ne pas stocker les fichiers audio en clair
- Respecter les droits d'auteur
- Anonymiser les transcriptions sensibles
- Timeout sur les traitements long (>60s)

## Dépendances
- `ffmpeg` (système) - Extraction audio
- `whisper` - Modèle de transcription
- `tiktok-intake` - Accès à la vidéo source

## Version
1.0.0

## Auteur
Claude Opus 4.5 - NEXUS INTELLIGENCE