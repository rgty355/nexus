/**
 * TikTok Web Searcher - Enrichissement des outils et détection de funnel
 * Utilisé par l'analyseur NEXUS pour enrichir les outils détectés
 */

const axios = require('axios');

class TikTokWebSearcher {
  /**
   * Enrichit l'analyse de vidéo avec les infos GitHub
   * @param {Object} video - Metadata vidéo
   * @param {Array} tools - Liste des outils détectés
   * @param {string} description - Description de la vidéo
   * @returns {Promise<Array>} enrichedTools
   */
  async enrichVideoAnalysis(video, tools, description) {
    if (!tools || tools.length === 0) {
      return [];
    }

    const enrichedTools = [];
    for (const tool of tools) {
      const enriched = await this.enrichTool(tool, description);
      enrichedTools.push(enriched);
    }

    return enrichedTools;
  }

  /**
   * Enrichit un outil avec les informations de provenance
   * @param {Object} tool - Outil détecté (name, category, confidence)
   * @param {string} description - Contexte de la vidéo
   * @returns {Object} enrichedTool
   */
  async enrichTool(tool, description) {
    const enriched = {
      toolName: tool.name,
      category: tool.category || 'INCONNU',
      confidence: tool.confidence || 0,
      origin: 'Non identifié',
      githubRepo: null,
      installCommand: null,
      realWorldUse: 'Non documenté',
      notes: []
    };

    // Heuristiques par catégorie
    if (tool.category === 'AI_TOOLS') {
      enriched.origin = 'Outil IA - cherche sur GitHub';
      enriched.realWorldUse = 'Utilisé dans les workflows IA modernes';
    } else if (tool.category === 'DEVELOPMENT') {
      enriched.origin = 'Outil de développement';
      enriched.realWorldUse = 'Utilisé pour le développement logiciel';
    } else if (tool.category === 'DESIGN') {
      enriched.origin = 'Outil de design';
      enriched.realWorldUse = 'Utilisé pour la création graphique';
    }

    // Chercher le GitHub repo (best-effort, sans bloquer)
    try {
      enriched.githubRepo = await this.searchGitHub(tool.name);
      if (enriched.githubRepo) {
        enriched.origin = enriched.githubRepo;
        enriched.installCommand = this.guessInstallCommand(tool.name, enriched.githubRepo);
      }
    } catch (e) {
      enriched.notes.push('Recherche GitHub échouée');
    }

    return enriched;
  }

  /**
   * Recherche un outil sur GitHub (API publique, rate-limited)
   * @param {string} name - Nom de l'outil
   * @returns {Promise<string|null>} URL du repo GitHub
   */
  async searchGitHub(name) {
    if (!name || name.length < 3) return null;

    const GITHUB_API = 'https://api.github.com/search/repositories';
    try {
      const response = await axios.get(`${GITHUB_API}?q=${encodeURIComponent(name)}&per_page=1`, {
        timeout: 5000,
        headers: {
          'User-Agent': 'NexusIntelligence',
          'Accept': 'application/vnd.github.v3+json'
        }
      });
      const topResult = response.data?.items?.[0];
      if (topResult) {
        return topResult.full_name;
      }
      return null;
    } catch (e) {
      return null; // Ne pas bloquer le pipeline
    }
  }

  /**
   * Devine la commande d'installation à partir du repo
   * @param {string} name - Nom de l'outil
   * @param {string} repo - Repo GitHub
   * @returns {string} Commande d'installation
   */
  guessInstallCommand(name, repo) {
    const lowerName = name.toLowerCase();

    if (lowerName.includes('python') || repo?.endsWith('.py') || lowerName.includes('py')) {
      return `pip install ${lowerName.replace(/\s+/g, '-')}`;
    }
    if (lowerName.includes('node') || lowerName.includes('npm') || lowerName.includes('js')) {
      return `npm install ${lowerName.replace(/\s+/g, '-')}`;
    }
    if (lowerName.includes('rust') || lowerName.includes('cargo')) {
      return `cargo install ${lowerName.replace(/\s+/g, '-')}`;
    }
    if (lowerName.includes('go') || lowerName.includes('golang')) {
      return `go install ${lowerName.replace(/\s+/g, '-')}`;
    }
    return `npx ${lowerName.replace(/\s+/g, '-')} # ou installer manuellement`;
  }

  /**
   * Détecte le funnel/mécanisme caché d'un créateur
   * @param {Object} video - Metadata vidéo
   * @param {string} description - Description de la vidéo
   * @returns {Object} funnel
   */
  detectFunnel(video, description) {
    const text = (description || '').toLowerCase();
    const funnel = {
      detected: false,
      ctaKeywords: [],
      targetSite: null,
      businessModel: null
    };

    // Mots-clés CTA classiques
    const ctaPatterns = [
      'link in bio',
      'lien dans la bio',
      'ma liste',
      'newsletter',
      'abonne-toi',
      'subscribe',
      'follow',
      'DM',
      'discord',
      'site',
      'boutique',
      'shop',
      'cinq',
      'pack',
      'template',
      'ressource'
    ];

    // Détecter les CTA dans le texte
    ctaPatterns.forEach(pattern => {
      if (text.includes(pattern.toLowerCase())) {
        funnel.ctaKeywords.push(pattern);
      }
    });

    // Détecter les sites cibles
    const sitePattern = /(?:https?:\/\/|www\.)?([a-z0-9\-]+\.[a-z0-9\.\-]{2,})/i;
    const sites = text.match(sitePattern);
    if (sites && sites.length > 0) {
      funnel.targetSite = sites[0];
    }

    // Modèle de business déduit
    if (funnel.ctaKeywords.length > 0) {
      funnel.detected = true;
      if (funnel.ctaKeywords.some(k => k.includes('liste') || k.includes('newsletter'))) {
        funnel.businessModel = 'Lead generation via liste email';
      } else if (funnel.ctaKeywords.some(k => k.includes('boutique') || k.includes('shop'))) {
        funnel.businessModel = 'Vente directe (e-commerce)';
      } else if (funnel.ctaKeywords.some(k => k.includes('discord'))) {
        funnel.businessModel = 'Communauté Discord (monétisation via membres)';
      } else {
        funnel.businessModel = 'Lead generation vers site externe';
      }
    }

    return funnel;
  }

  /**
   * Détecte les outils dans le contenu (fallback si detectToolsInContent n'est pas dispo)
   * @param {string} content - Texte à analyser
   * @returns {Array} Outils détectés
   */
  detectToolsInContent(content) {
    if (!content) return [];

    const TOOL_PATTERNS = [
      { name: 'claude', regex: /claude(?:\s+code)?/i, category: 'AI_TOOLS', confidence: 0.95 },
      { name: 'claude code', regex: /claude\s+code/i, category: 'AI_TOOLS', confidence: 0.95 },
      { name: 'ponytail', regex: /ponytail/i, category: 'AI_TOOLS', confidence: 0.8 },
      { name: 'hallmark', regex: /hallmark/i, category: 'WORKFLOW', confidence: 0.75 },
      { name: 'anatomy', regex: /anatomy/i, category: 'DOCUMENTATION', confidence: 0.7 },
      { name: 'impeccable', regex: /impeccable/i, category: 'CODE_QUALITY', confidence: 0.7 },
      { name: 'cloudflare', regex: /cloudflare/i, category: 'SECURITY', confidence: 0.9 },
      { name: 'whisper', regex: /whisper/i, category: 'AI_TOOLS', confidence: 0.85 },
      { name: 'yt-dlp', regex: /yt[-_]?dlp/i, category: 'DEVELOPMENT', confidence: 0.9 },
      { name: 'puppeteer', regex: /puppeteer/i, category: 'DEVELOPMENT', confidence: 0.9 },
      { name: 'notion', regex: /notion/i, category: 'PRODUCTIVITY', confidence: 0.85 },
      { name: 'figma', regex: /figma/i, category: 'DESIGN', confidence: 0.9 },
      { name: 'github', regex: /github/i, category: 'DEVELOPMENT', confidence: 0.95 },
      { name: 'docker', regex: /docker/i, category: 'DEVELOPMENT', confidence: 0.95 },
      { name: 'kubernetes', regex: /kubernetes|k8s/i, category: 'DEVELOPMENT', confidence: 0.9 },
      { name: 'security audit', regex: /security\s+audit/i, category: 'SECURITY', confidence: 0.7 }
    ];

    const found = [];
    TOOL_PATTERNS.forEach(tool => {
      const match = content.match(tool.regex);
      if (match) {
        found.push({
          name: tool.name,
          category: tool.category,
          confidence: tool.confidence
        });
      }
    });

    return found;
  }
}

module.exports = new TikTokWebSearcher();
module.exports.TikTokWebSearcher = TikTokWebSearcher;
