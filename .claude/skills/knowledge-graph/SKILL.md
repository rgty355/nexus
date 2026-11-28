---
name: knowledge-graph
description: Skill knowledge-graph pour NEXUS INTELLIGENCE
category: AUTOMATION
---

# Knowledge Graph

## Description
Gestion et visualisation du graphe des connaissances. Visualise les relations entre vidéos, outils, techniques et skills.

## Catégorie
VISUALISATION

## Objectif
Cette skill permet de :
- Requêter les relations dans le graphe
- Visualiser les connexions (Mermaid/JSON)
- Détecter les clusters
- Export graphique

## Installation
```bash
# Skill embarquée dans Claude Desktop
```

## Utilisation
```
/knowledge-graph visualize <entity_type> <entity_id>
/knowledge-graph query <question>
```

## Paramètres
- `--visualize` : Génère le graphique
- `--query` : Requête Cypher-like
- `--export` : Export format Graphviz

## Exemples
```bash
# Visualiser les relations d'une vidéo
/knowledge-graph visualize --entity_type "video" --entity_id "abc123"

# Requête arborescente
/knowledge-graph query --question "Quels outils sont liés à Notion?"
```

## Instructions détaillées
1. **Requête graphe** - Traversée relations
2. **Filtrage** : Types, force, date
3. **Layout** : Organise les nœuds
4. **Export** : Mermaid, JSON, GraphML
5. **Statistiques** : Degré, densité

## Critères de réussite
- [ ] Relations correctement tracées
- [ ] Format de visualisation choisi
- [ ] Export fonctionnel
- [ ] Stats calculées

## Sécurité
- Ne pas exposer les IDs internes
- Limiter la profondeur des requêtes
- Cache les résultats coûteux
- Timeout sur les graphes grands

## Dépendances
- `src/database.js` - Relations table
- `mermaid` - Rendu graphique

## Version
1.0.0

## Auteur
Claude Opus 4.5 - NEXUS INTELLIGENCE