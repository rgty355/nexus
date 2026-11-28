---
name: discovery-dashboard
description: Skill discovery-dashboard pour NEXUS INTELLIGENCE
category: AUTOMATION
---

# Discovery Dashboard

## Description
Tableau de bord interactif des découvertes NEXUS. Affiche les statistiques, nouvelles découvertes et tendances.

## Catégorie
VISUALISATION

## Objectif
Cette skill permet de :
- Afficher les statistiques globales
- Lister les nouvelles découvertes
- Montrer les catégories dominantes
- Suivre l'activité

## Installation
```bash
# Skill embarquée dans Claude Desktop
```

## Utilisation
```
/discovery-dashboard view
/discovery-dashboard stats
/discovery-dashboard trends
```

## Paramètres
- `--view` : Vue principale du dashboard
- `--stats` : Statistiques détaillées
- `--trends` : Tendances des découvertes

## Exemples
```bash
# Vue principale
/discovery-dashboard view

# Statistiques
/discovery-dashboard stats

# Tendances
/discovery-dashboard trends --days 30
```

## Instructions détaillées
1. **Récupération stats** : Comptes, taux, durées
2. **Calcul tendances** : Croissance, pics, patterns
3. **Génération affichage** : Markdown, tableaux
4. **Mise à jour** : Données en temps réel
5. **Export** : CSV pour analysis ultérieure

## Critères de réussite
- [ ] Stats calculées
- [ ] Nouvelles découvertes listées
- [ ] Tendances visibles
- [ ] Export possible

## Sécurité
- Cache les résultats intermédiaires
- Timeout sur les grosses requêtes
- Pagination des listes
- Pas de données sensibles

## Dépendances
- `knowledge-manager` - Statistiques base

## Version
1.0.0

## Auteur
Claude Opus 4.5 - NEXUS INTELLIGENCE