---
name: tiktok-intake
description: Skill tiktok-intake pour NEXUS INTELLIGENCE
category: AUTOMATION
---

# TikTok Intake

## Description
Capture et extraction des données depuis les vidéos TikTok. Récupère métadonnées, transcription et contenu accessible.

## Catégorie
RECHERCHE

## Objectif
Cette skill permet de :
- Valider les URLs TikTok
- Extraire les métadonnées vidéo (titre, auteur, durée, stats)
- Récupérer le contenu textuel accessible
- Télécharger les métadonnées vers la base locale

## Installation
```bash
# Skill embarquée dans Claude Desktop
# Nécessite : axios, DOMParser (intégré)
```

## Utilisation
```
/tiktok-intake extract <url>
/tiktok-intake validate <url>
```

## Paramètres
- `--extract` : Extraction complète des données
- `--validate` : Validation uniquement de l'URL
- `--metadata` : Récupère uniquement les métadonnées
- `--headers` : Affiche les en-têtes obtenus

## Exemples
```bash
# Extraction complète
/tiktok-intake extract --url "https://www.tiktok.com/@creator/video/123456789"

# Validation d'URL
/tiktok-intake validate --url "https://www.tiktok.com/@user/video/123"
```

## Instructions détaillées
1. **Validation URL** - Vérifie le format et l'accessibilité
2. **Requête API** - Interroge l'endpoint TikTok
3. **Extraction métadonnées** - Titre, description, auteur, stats
4. **Analyse du contenu** - Texte, hashtags, mentions
5. **Enregistrement temporaire** - Prépare pour knowledge-manager

## Critères de réussite
- [ ] URL formatée correctement
- [ ] Accès à la page vérifié
- [ ] Métadonnées extraites sans erreur
- [ ] Données formatées pour stockage

## Sécurité
- Utiliser des User-Agent valides
- Respecter les rate limits TikTok
- Ne pas télécharger de contenu protégé
- Timeout sur les requêtes (>30s)

## Dépendances
- `axios` - Requêtes HTTP
- `nexus-orchestrator` - Coordination

## Version
1.0.0

## Auteur
Claude Opus 4.5 - NEXUS INTELLIGENCE