/**
 * Scraper TikTok - Extraction HTML des donnees video
 */

const axios = require('axios');
const { CONFIG } = require('../config.js');

class TikTokScraper {
  constructor() {
    this.userAgent = CONFIG.tiktok.headers['User-Agent'];
  }

  async extractMetadata(videoUrl) {
    if (!this.isValidUrl(videoUrl)) {
      throw new Error('URL TikTok invalide');
    }

    const videoId = this.extractVideoId(videoUrl);
    const author = this.extractAuthor(videoUrl);

    try {
      const response = await axios.get(videoUrl, {
        timeout: CONFIG.tiktok.timeout,
        headers: {
          'User-Agent': this.userAgent,
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9,fr;q=0.8'
        }
      });

      const html = response.data;
      const parsed = this.parseVideoData(html, videoUrl, videoId, author);

      return {
        id: videoId,
        url: videoUrl,
        title: parsed.title,
        author: parsed.author || author,
        description: parsed.description,
        duration: parsed.duration,
        view_count: parsed.view_count,
        like_count: parsed.like_count,
        comment_count: parsed.comment_count,
        hashtags: parsed.hashtags,
        music: parsed.music,
        publish_date: parsed.publish_date,
        thumbnail_url: parsed.thumbnail_url,
        status: 'extracted'
      };
    } catch (error) {
      console.error('Erreur extraction:', error.message);
      return {
        id: videoId,
        url: videoUrl,
        author: author,
        status: 'error',
        error: error.message
      };
    }
  }

  parseVideoData(html, url, videoId, author) {
    const result = {
      title: '',
      author: author,
      description: '',
      duration: null,
      view_count: 0,
      like_count: 0,
      comment_count: 0,
      hashtags: [],
      music: '',
      publish_date: null,
      thumbnail_url: ''
    };

    // Extraire le bloc itemInfo
    const itemInfoStart = html.indexOf('itemInfo');
    if (itemInfoStart > -1) {
      const snippet = html.substring(itemInfoStart, itemInfoStart + 5000);

      // Description
      const descMatch = snippet.match(/"desc":"([^"]*)"/);
      if (descMatch) {
        result.description = descMatch[1];
        result.title = descMatch[1].substring(0, 100);
      }

      // Durée
      const durMatch = snippet.match(/"duration":(\d+)/);
      if (durMatch) result.duration = parseInt(durMatch[1]);

      // Date de creation
      const timeMatch = snippet.match(/"createTime":"?(\d+)"?/);
      if (timeMatch) result.publish_date = new Date(parseInt(timeMatch[1]) * 1000).toISOString();

      // Thumbnail
      const thumbMatch = snippet.match(/"cover":"(.*?)",/);
      if (thumbMatch) result.thumbnail_url = thumbMatch[1].replace(/\\u002F/g, '/');
    }

    // Extraire les stats
    const statsBlock = html.match(/"stats":\{([^}]+)\}/);
    if (statsBlock) {
      const statsStr = statsBlock[1];
      const playMatch = statsStr.match(/"playCount":(\d+)/);
      if (playMatch) result.view_count = parseInt(playMatch[1]);

      const diggMatch = statsStr.match(/"diggCount":(\d+)/);
      if (diggMatch) result.like_count = parseInt(diggMatch[1]);

      const commentMatch = statsStr.match(/"commentCount":(\d+)/);
      if (commentMatch) result.comment_count = parseInt(commentMatch[1]);
    }

    // Hashtags
    const hashtags = html.match(/"challenges":\[(.*?)\]/);
    if (hashtags) {
      const hashMatches = hashtags[1].matchAll(/"title":"([^\"]+)"/g);
      result.hashtags = [...hashMatches].map(m => m[1]);
    }

    // Si pas de hashtags, chercher dans la description
    if (result.hashtags.length === 0 && result.description) {
      const hashTags = result.description.match(/#[\w]+/g);
      if (hashTags) result.hashtags = hashTags;
    }

    // Auteur
    const authorMatch = html.match(/"uniqueId":"([^\"]+)"/);
    if (authorMatch) result.author = '@' + authorMatch[1];

    // Musique
    const musicMatch = html.match(/"music":\{[^}]*"title":"([^\"]*)"/);
    if (musicMatch) result.music = musicMatch[1];

    return result;
  }

  isValidUrl(url) {
    return url.includes('tiktok.com') && url.includes('/video/');
  }

  extractVideoId(url) {
    const match = url.match(/\/video\/(\d+)/);
    return match ? match[1] : null;
  }

  extractAuthor(url) {
    const match = url.match(/@([\w.]+)/);
    return match ? match[1] : null;
  }

  detectToolsInContent(text) {
    if (!text) return [];

    const toolKeywords = {
      'chatgpt': 'AI_TOOLS',
      'gpt': 'AI_MODELS',
      'claude': 'AI_TOOLS',
      'claude code': 'AI_TOOLS',
      'claude code': 'AI_TOOLS',
      'anthropic': 'AI_TOOLS',
      'midjourney': 'AI_TOOLS',
      'dall-e': 'AI_TOOLS',
      'dalle': 'AI_TOOLS',
      'gemini': 'AI_MODELS',
      'whisper': 'AI_TOOLS',
      'notion': 'PRODUCTIVITY',
      'figma': 'DESIGN',
      'apple design': 'DESIGN',
      'humanizer': 'AI_TOOLS',
      'matt pocock': 'TECHNIQUES',
      'corey haines': 'TECHNIQUES',
      'cursor': 'DEVELOPMENT',
      'github': 'DEVELOPMENT',
      'vscode': 'DEVELOPMENT',
      'replit': 'DEVELOPMENT',
      'suno': 'AI_TOOLS',
      'elevenlabs': 'AI_TOOLS',
      'sora': 'AI_TOOLS',
      'runway': 'AI_TOOLS',
      'stable diffusion': 'AI_TOOLS',
      'skills': 'AI_TOOLS',
      'workflow': 'WORKFLOWS',
      'automation': 'AUTOMATION'
    };

    const textLower = text.toLowerCase();
    const found = [];

    for (const [keyword, category] of Object.entries(toolKeywords)) {
      if (textLower.includes(keyword)) {
        found.push({ name: keyword, category: category, confidence: 0.9 });
      }
    }

    return found;
  }
}

module.exports = new TikTokScraper();
module.exports.TikTokScraper = TikTokScraper;