---
name: report-generator
description: Skill report-generator pour NEXUS INTELLIGENCE
category: AUTOMATION
---

# Report Generator

## Description
Génération de rapports d'analyse et synthèses. Crée des exports PDF, CSV et résumés exécutifs.

## Catégorie
AUTOMATION

## Objectif
Cette skill permet de :
- Générer des rapports d'analyse vidéo
- Créer des synthèses automatisées
- Exporter au format PDF/CSV
- Ajouter des graphiques

## Installation
```bash
# Skill embarquée dans Claude Desktop
```

## Utilisation
```
/report-generator create <video_id>
/report-generator summary <video_id>
```

## Paramètres
- `--create` : Génère le rapport complet
- `--summary` : Résumé rapide
- `--format` : pdf, csv, json, markdown

## Exemples
```bash
# Rapport complet PDF
/report-generator create --video_id "abc123" --format pdf

# Synthèse markdown
/report-generator summary --video_id "abc123" --format markdown
```

## Instructions détaillées
1. **Collecte données** : Vidéo, outils, découvertes
2. **Structure rapport** : Introduction, Analyse, Conclusion
3. **Ajout graphiques** : Barres, camembert, timeline
4. **Mise en forme** : Markdown → PDF (via weasyprint)
5. **Export** : Fichier téléchargeable

## Critères de réussite
- [ ] Toutes les données réunies
- [ ] Format choisi généré
- [ ] Graphiques intégrés
- [ ] Export téléchargeable

## Sécurité
- Sanitiser les données
- Pas de données sensibles
- Taille fichier limitée (<5MB)
- Compression si nécessaire

## Dépendances
- `knowledge-manager` - Données base
- `pandoc` (système) - Conversion PDF

## Version
1.0.0

## Auteur
Claude Opus 4.5 - NEXUS INTELLIGENCE