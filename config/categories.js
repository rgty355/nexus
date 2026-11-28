/**
 * Catégories de classification pour NEXUS INTELLIGENCE
 * Définition des types de découvertes et catégories d'outils
 */

export const CATEGORIES = {
  AI_MODELS: {
    id: 'AI_MODELS',
    name: 'AI_MODELS',
    description: 'Modèles d\'intelligence artificielle',
    color: '#4F46E5',
    icon: '🧠'
  },
  AI_TOOLS: {
    id: 'AI_TOOLS',
    name: 'AI_TOOLS',
    description: 'Outils d\'IA',
    color: '#7C3AED',
    icon: '🤖'
  },
  AUTOMATION: {
    id: 'AUTOMATION',
    name: 'AUTOMATION',
    description: 'Automatisation et workflows',
    color: '#059669',
    icon: '⚙️'
  },
  DEVELOPMENT: {
    id: 'DEVELOPMENT',
    name: 'DEVELOPMENT',
    description: 'Développement logiciel',
    color: '#DC2626',
    icon: '💻'
  },
  PRODUCTIVITY: {
    id: 'PRODUCTIVITY',
    name: 'PRODUCTIVITY',
    description: 'Outils de productivité',
    color: '#DB2777',
    icon: '📈'
  },
  CONTENT_CREATION: {
    id: 'CONTENT_CREATION',
    name: 'CONTENT_CREATION',
    description: 'Création de contenu',
    color: '#EA580C',
    icon: '🎬'
  },
  DESIGN: {
    id: 'DESIGN',
    name: 'DESIGN',
    description: 'Design et graphisme',
    color: '#CA8A04',
    icon: '🎨'
  },
  VIDEO_EDITING: {
    id: 'VIDEO_EDITING',
    name: 'VIDEO_EDITING',
    description: 'Montage vidéo',
    color: '#2563EB',
    icon: '✂️'
  },
  RESEARCH: {
    id: 'RESEARCH',
    name: 'RESEARCH',
    description: 'Recherche et analyse',
    color: '#0D9488',
    icon: '🔍'
  },
  WORKFLOWS: {
    id: 'WORKFLOWS',
    name: 'WORKFLOWS',
    description: 'Workflows et processus',
    color: '#7E22CE',
    icon: '🔄'
  },
  TECHNIQUES: {
    id: 'TECHNIQUES',
    name: 'TECHNIQUES',
    description: 'Techniques et méthodes',
    color: '#991B1B',
    icon: '📚'
  },
  RESOURCES: {
    id: 'RESOURCES',
    name: 'RESOURCES',
    description: 'Ressources utiles',
    color: '#1F2937',
    icon: '🔗'
  }
};

export const DISCOVERY_TYPES = {
  NEW_TOOL: {
    id: 'NEW_TOOL',
    name: 'Nouvel outil',
    description: 'Un outil ou logiciel jamais vu',
    icon: '🆕'
  },
  NEW_AI_MODEL: {
    id: 'NEW_AI_MODEL',
    name: 'Nouveau modèle IA',
    description: 'Un modèle d\'IA récemment publié',
    icon: '🤖'
  },
  NEW_WORKFLOW: {
    id: 'NEW_WORKFLOW',
    name: 'Nouveau workflow',
    description: 'Une séquence d\'outils inédite',
    icon: '⚙️'
  },
  NEW_TECHNIQUE: {
    id: 'NEW_TECHNIQUE',
    name: 'Nouvelle technique',
    description: 'Une méthode ou astuce apprise',
    icon: '💡'
  },
  NEW_RESOURCE: {
    id: 'NEW_RESOURCE',
    name: 'Nouvelle ressource',
    description: 'Un template, script ou documentation',
    icon: '📄'
  },
  TUTORIAL: {
    id: 'TUTORIAL',
    name: 'Tutoriel',
    description: 'Contenu pédagogique',
    icon: '📖'
  },
  COMPARISON: {
    id: 'COMPARISON',
    name: 'Comparaison',
    description: 'Analyse comparative d\'outils',
    icon: '⚖️'
  },
  NEWS: {
    id: 'NEWS',
    name: 'Actualité',
    description: 'Information récente',
    icon: '📰'
  },
  OPINION: {
    id: 'OPINION',
    name: 'Opinion',
    description: 'Contenu subjectif',
    icon: '🗣️'
  },
  SKILL_IDEA: {
    id: 'SKILL_IDEA',
    name: 'Idée de skill',
    description: 'Proposition pour une nouvelle skill',
    icon: '🛠️'
  }
};

export function getAllCategories() {
  return Object.values(CATEGORIES);
}

export function getCategoryById(id) {
  return CATEGORIES[id];
}

export function getAllDiscoveryTypes() {
  return Object.values(DISCOVERY_TYPES);
}

export function getDiscoveryTypeById(id) {
  return DISCOVERY_TYPES[id];
}

export function isValidCategory(id) {
  return id in CATEGORIES;
}

export function isValidDiscoveryType(id) {
  return id in DISCOVERY_TYPES;
}