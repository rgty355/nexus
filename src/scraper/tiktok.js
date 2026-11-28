/**
 * Scraper TikTok - Extraction des données vidéo
 */

const axios = require('axios');
const { CONFIG } = require('../config.js');

/**
 * Scraper pour les données publiques TikTok
 * Notes: Pour une utilisation complete, necessite puppeteer pour JavaScript dynamique
 */
class TikTokScraper {
  constructor() {
    this.userAgent = CONFIG.tiktok.headers['User-Agent'];
  }

  async extractMetadata(videoUrl) {
    if (!this.isValidUrl(videoUrl)) {
      throw new Error('URL TikTok invalide');
    }

    const videoId = this.extractVideoId(videoUrl);

    try {
      // API publique approximative (ajuster selon realite)
      const response = await axios.get(videoUrl, {
        headers: { 'User-Agent': this.userAgent },
        timeout: CONFIG.tiktok.timeout
      });

      return {
        id: videoId,
        url: videoUrl,
        status: 'extracted',
        rawHtml: response.data.substring(0, 1000)
      };
    } catch (error) {
      console.error('Erreur extraction:', error.message);
      return {
        id: videoId,
        url: videoUrl,
        status: 'error',
        error: error.message
      };
    }
  }

  isValidUrl(url) {
    const pattern = /^https:\/\/(?:www\.)?tiktok\.com\/@[\w.]+\/video\/\d+/;
    return pattern.test(url);
  }

  extractVideoId(url) {
    const match = url.match(/\/video\/(\d+)/);
    return match ? match[1] : null;
  }

  extractAuthor(url) {
    const match = url.match(/@([\w.]+)/);
    return match ? match[1] : null;
  }
}

module.exports = new TikTokScraper();