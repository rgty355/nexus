/**
 * Scraper TikTok - Extraction PRIORITAIRE TikWM API
 * Fallback: yt-dlp avec impersonate chrome
 * Support cookies.txt optionnel
 */

const axios = require('axios');
const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const { CONFIG } = require('../config.js');

class TikTokScraper {
  constructor() {
    this.userAgent = CONFIG.tiktok.headers['User-Agent'];
    this.tikwmApiUrl = 'https://www.tikwm.com/api/';
    this.cookiesTxtPath = path.join(process.cwd(), 'cookies.txt');
  }

  async getVideoInfoTikWM(videoUrl) {
    console.log('[TIKWM] Extraction PRIORIAIRE via TikWM API...');

    const payload = { url: videoUrl };
    const headers = {
      'User-Agent': this.userAgent,
      'Content-Type': 'application/json'
    };

    try {
      const response = await axios.post(this.tikwmApiUrl, payload, {
        headers,
        timeout: 30000
      });

      const data = response.data;

      if (data.code === 0 && data.data) {
        console.log('[TIKWM] Infos recuperees avec succes');

        const videoData = data.data;
        let videoUrl = null;
        let musicUrl = null;

        // Prioriser hdplay pour la vidéo sans filigrane
        if (videoData.video && typeof videoData.video === 'object') {
          videoUrl = videoData.video.hdplay || videoData.video.play || videoData.video.download;
          // Extraire les stats vidéo
          const stats = videoData.video.stats || {};
          const views = stats.plays || stats.views || videoData.video.plays || videoData.video.views || 0;
          const likes = stats.digg || stats.likes || videoData.video.digg || videoData.video.likes || 0;
          const comments = stats.comment || stats.comments || videoData.video.comment || videoData.video.comments || 0;

          // Prioriser le flux audio direct si disponible
          if (videoData.music && typeof videoData.music === 'object' && videoData.music.play) {
            musicUrl = videoData.music.play;
          }

          return {
            success: true,
            data: videoData,
            videoUrl: videoUrl,
            musicUrl: musicUrl,
            metadata: {
              title: videoData.title || '',
              author: videoData.author?.uniqueId || '',
              duration: videoData.duration || 0,
              views: parseInt(views) || 0,
              likes: parseInt(likes) || 0,
              comments: parseInt(comments) || 0,
              description: videoData.desc || videoData.title || '',
              hashtags: (videoData.challenges || []).map(c => '#' + (c.title || '')),
              thumbnail: videoData.video?.thumb || ''
            }
          };
        }
      } else {
        console.log('[TIKWM] Erreur API:', data.message || 'Code: ' + data.code);
        return { success: false, error: data.message || 'Echec API TikWM' };
      }
    } catch (error) {
      console.log('[TIKWM] Erreur:', error.message);
      return { success: false, error: error.message };
    }
  }

  async downloadAudioFromTikWM(musicUrl, outputPath) {
    if (!musicUrl) {
      return { success: false, error: 'Pas d\'URL musique disponible' };
    }

    try {
      console.log('[TIKWM] Telechargement audio direct:', musicUrl.substring(0, 80) + '...');
      const writer = fs.createWriteStream(outputPath);
      const response = await axios.get(musicUrl, {
        responseType: 'stream',
        timeout: 60000
      });

      response.data.pipe(writer);

      return new Promise((resolve, reject) => {
        writer.on('finish', () => {
          console.log('[TIKWM] Audio telecharge:', outputPath);
          resolve({ success: true, path: outputPath });
        });
        writer.on('error', (err) => {
          reject({ success: false, error: err.message });
        });
      });
    } catch (error) {
      console.log('[TIKWM] Erreur audio:', error.message);
      return { success: false, error: error.message };
    }
  }

  async extractMetadata(videoUrl) {
    if (!this.isValidUrl(videoUrl)) {
      throw new Error('URL TikTok invalide');
    }

    const videoId = this.extractVideoId(videoUrl);
    const author = this.extractAuthor(videoUrl);

    // Méthode 1: TikWM API (PRIORIAIRE - bypass anti-bot)
    try {
      const tikwmResult = await this.getVideoInfoTikWM(videoUrl);
      console.log('[TIKTOK] TikWM result:', tikwmResult.success ? 'SUCCESS' : 'FAILED');
      if (tikwmResult.success) {
        const meta = tikwmResult.metadata;
        return {
          id: videoId,
          url: videoUrl,
          title: meta.title || '',
          author: (meta.author || author).startsWith('@') ? meta.author : '@' + meta.author,
          description: meta.description || '',
          duration: Math.floor(meta.duration || 0),
          view_count: parseInt(meta.views || 0),
          like_count: parseInt(meta.likes || 0),
          comment_count: parseInt(meta.comments || 0),
          hashtags: meta.hashtags || [],
          music: meta.music || '',
          publish_date: new Date().toISOString(),
          thumbnail_url: meta.thumbnail || '',
          status: 'extracted',
          tikwmData: meta,
          videoUrl: tikwmResult.videoUrl
        };
      }
    } catch (e) {
      console.log('[TIKTOK] TikWM API échoué:', e.message.substring(0, 100));
    }

    // Méthode 2: yt-dlp JSON output (fallback)
    try {
      console.log('[TIKTOK] Extraction via yt-dlp JSON fallback...');
      const jsonOutput = execSync(
        `python -m yt_dlp --print json --no-warnings "${videoUrl}"`,
        { encoding: 'utf8', timeout: 30000, stdio: ['pipe', 'pipe', 'pipe'] }
      );

      if (jsonOutput && jsonOutput.trim()) {
        const cleanJson = jsonOutput.trim();
        if (cleanJson.startsWith('{') && cleanJson.endsWith('}')) {
          const data = JSON.parse(cleanJson);
          const parsed = this.parseYtDlpData(data, videoId, author);
          if (parsed.title || parsed.description) {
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
              status: 'extracted',
              ytDlpData: data
            };
          }
        }
      }
    } catch (e) {
      console.log('[TIKTOK] yt-dlp JSON échoué:', e.message.substring(0, 100));
    }

    // Méthode 3: Essayer axios direct (fallback dernier recours)
    try {
      const response = await axios.get(videoUrl, {
        timeout: CONFIG.tiktok.timeout,
        headers: {
          'User-Agent': this.userAgent,
          'Accept': 'text/html,application/xhtml+xml'
        }
      });

      const html = response.data;
      const parsed = this.parseVideoData(html, videoUrl, videoId, author);

      if (parsed.title || parsed.description || parsed.view_count > 0) {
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
      }
    } catch (e) { /* Continue */ }

    return {
      id: videoId,
      url: videoUrl,
      author: author,
      status: 'error',
      error: 'Impossible d\'extraire les donnees TikTok'
    };
  }

  parseYtDlpData(data, videoId, author) {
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

    if (data.title) result.title = data.title;
    if (data.description) result.description = data.description;
    if (data.duration) result.duration = data.duration;
    if (data.view_count || data.statistics?.view_count) result.view_count = Math.floor(data.view_count || data.statistics.view_count || 0);
    if (data.like_count || data.statistics?.like_count) result.like_count = Math.floor(data.like_count || data.statistics.like_count || 0);
    if (data.comment_count || data.statistics?.comment_count) result.comment_count = Math.floor(data.comment_count || data.statistics.comment_count || 0);

    if (data.uploader) result.author = '@' + data.uploader;
    else if (data.channel) result.author = '@' + data.channel;

    if (data.thumbnail) result.thumbnail_url = data.thumbnail;
    if (data.music) result.music = data.music;
    if (data.timestamp) result.publish_date = new Date(data.timestamp * 1000).toISOString();

    if (data.tags) result.hashtags = data.tags.map(t => '#' + t);
    if (data.chapters && data.chapters.length > 0) {
      result.hashtags = data.chapters.map(c => '#' + (c.title || ''));
    }

    return result;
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

    // Méthode 1: Chercher itemInfo/VideoData (format TikTok classique)
    let itemInfoStart = html.indexOf('itemInfo');
    if (itemInfoStart === -1) itemInfoStart = html.indexOf('"VideoData"');
    if (itemInfoStart === -1) itemInfoStart = html.indexOf('__NEXT_DATA__');

    if (itemInfoStart > -1) {
      const snippet = html.substring(itemInfoStart, itemInfoStart + 10000);

      // Description
      const descMatch = snippet.match(/"desc"\s*:\s*"([^"]+)"/) ||
                        snippet.match(/"description"\s*:\s*"([^"]+)"/);
      if (descMatch) {
        result.description = descMatch[1].replace(/\\u002F/g, '/').replace(/\\"/g, '"');
        result.title = result.description.substring(0, 100) || result.description;
      }

      // Méta-données
      if (!result.duration || result.duration === 0) {
        const viewMatch = snippet.match(/(\d+(?:\.\d+)?)\s*M?\s*views?/i);
        if (viewMatch) result.view_count = Math.floor(parseFloat(viewMatch[1]) * (viewMatch[0].includes('M') ? 1000000 : 1000));
      }
    }

    // Auto-extraction des stats globaux
    const statsMatch = html.match(/"stats"\s*:\s*\{[^}]*"playCount"\s*:\s*(\d+)/);
    if (statsMatch) result.view_count = parseInt(statsMatch[1]);

    const likeMatch = html.match(/"diggCount"\s*:\s*(\d+)/);
    if (likeMatch) result.like_count = parseInt(likeMatch[1]);

    const commentMatch = html.match(/"commentCount"\s*:\s*(\d+)/);
    if (commentMatch) result.comment_count = parseInt(commentMatch[1]);

    // Durée
    if (!result.duration) {
      const durMatch = html.match(/"duration"\s*:\s*(\d+)/) ||
                       html.match(/duration["']?\s*:\s*["']?(\d+)/);
      if (durMatch) result.duration = parseInt(durMatch[1]);
    }

    // Thumbnail
    if (!result.thumbnail_url) {
      const thumbMatch = html.match(/"cover"\s*:\s*"([^"]+)"/) ||
                         html.match(/"thumbnail"\s*:\s*"([^"]+)"/);
      if (thumbMatch) result.thumbnail_url = thumbMatch[1].replace(/\\u002F/g, '/');
    }

    // Musique
    if (!result.music) {
      const musicMatch = html.match(/"music"\s*:\s*\{[^}]*?"title"\s*:\s*"([^"]+)"/);
      if (musicMatch) result.music = musicMatch[1];
    }

    // Auteur
    if (!result.author || result.author === author) {
      const authorMatch = html.match(/"uniqueId"\s*:\s*"([^"]+)"/);
      if (authorMatch) result.author = '@' + authorMatch[1];
    }

    // Hashtags
    let hashtags = html.match(/"challenges"\s*:\s*\[(.*?)(?=\])/s);
    if (hashtags) {
      const hashMatches = hashtags[1].matchAll(/"title"\s*:\s*"([^"]+)"/g);
      result.hashtags = [...hashMatches].map(m => '#' + m[1]);
    } else if (result.hashtags.length === 0 && result.description) {
      const hashTags = result.description.match(/#[\w]+/g);
      if (hashTags) result.hashtags = hashTags;
    }

    // Stats fallback
    if (result.view_count === 0) {
      const viewPatterns = [
        /(\d+(?:\.\d+)?)\s*K?\s*views?/i,
        /views?\s*[:\-]?\s*(\d+(?:\.\d+)?)/i,
        /(\d+(?:\.\d+)?)\s*([KkMm])\s*([Vv]iews?)/i
      ];
      for (const p of viewPatterns) {
        const m = html.match(p);
        if (m) {
          const num = parseFloat(m[1]);
          const mult = m[2] === 'K' || m[2] === 'k' ? 1000 : m[2] === 'M' || m[2] === 'm' ? 1000000 : 1;
          result.view_count = Math.floor(num * mult);
          break;
        }
      }
    }

    // S'assurer que les counts sont des entiers
    result.view_count = Math.floor(result.view_count || 0);
    result.like_count = Math.floor(result.like_count || 0);
    result.comment_count = Math.floor(result.comment_count || 0);

    if (!result.description && result.title) result.description = result.title;
    if (!result.title && result.description) result.title = result.description.substring(0, 100);

    return result;
  }

  isValidUrl(url) {
    return url.includes('tiktok.com') && url.includes('/video/');
  }

  findChromeCookies() {
    /*
     * Trouve le fichier cookies Chrome SQLite.
     * Retourne: chemin vers le fichier ou null si non trouve
     */
    const possiblePaths = [
      'C:\\Users\\utilisateur\\AppData\\Local\\Google\\Chrome\\User Data\\Default\\Network\\Cookies',
      'C:\\Users\\utilisateur\\AppData\\Local\\Google\\Chrome\\User Data\\Profile 1\\Network\\Cookies',
      'C:\\Users\\utilisateur\\AppData\\Local\\Google\\Chrome\\User Data\\Default\\Network\\Cookies',
      path.join(process.env.HOME || process.env.USERPROFILE || 'C:\\', 'Users', 'utilisateur', 'AppData', 'Local', 'Google', 'Chrome', 'User Data', 'Default', 'Network', 'Cookies')
    ];

    for (const p of possiblePaths) {
      if (fs.existsSync(p)) {
        console.log('[CHROME] Cookies Chrome trouves a:', p);
        return p;
      }
    }

    console.log('[CHROME] Aucun fichier cookies Chrome trouve');
    return null;
  }

  async generateCookiesTxt(tikwmScriptPath = path.join(process.cwd(), 'src', 'tikwm_download.py')) {
    /*
     * Genere un fichier cookies.txt compatible yt-dlp depuis les cookies Chrome.
     * Utilise le script Python tikwm_download.py pour l'extraction.
     * Retourne: chemin vers cookies.txt ou null si echec
     */
    const cookiesTxtPath = path.join(process.cwd(), 'cookies.txt');

    try {
      if (!fs.existsSync(tikwmScriptPath)) {
        console.log('[CHROME] Script tikwm_download.py non trouve');
        return null;
      }

      console.log('[CHROME] Generation cookies.txt pour yt-dlp...');
      const cmd = `${this.pythonCmd || 'python'} "${tikwmScriptPath}" --export-cookies ${cookiesTxtPath}`;

      const output = execSync(cmd, { encoding: 'utf8', stdio: 'pipe', timeout: 30000 });
      console.log('[CHROME] cookies.txt genere');

      if (fs.existsSync(cookiesTxtPath)) {
        console.log('[CHROME] Cookies.txt a:', cookiesTxtPath);
        return cookiesTxtPath;
      }

      return null;
    } catch (e) {
      console.log('[CHROME] Erreur generation cookies.txt:', e.message.split('\n')[0] || 'Unknown error');
      return null;
    }
  }

  async downloadAudioFromTikWM(videoData, outputPath) {
    /*
     * Télécharge l'audio DIRECTEMENT depuis les donnees TikWM (music.play).
     * Evite l'usage de FFmpeg quand l'audio est disponible directement.
     */
    if (!videoData || !videoData.music) {
      return { success: false, error: 'Pas de donnees musique TikWM' };
    }

    const musicUrl = videoData.music.play || videoData.music.download || videoData.music.url;
    if (!musicUrl) {
      return { success: false, error: 'Pas d\'URL musique disponible' };
    }

    try {
      console.log('[TIKWM] Telechargement audio direct:', musicUrl.substring(0, 80) + '...');
      const writer = fs.createWriteStream(outputPath);
      const response = await axios.get(musicUrl, {
        responseType: 'stream',
        timeout: 60000
      });

      response.data.pipe(writer);

      return new Promise((resolve, reject) => {
        writer.on('finish', () => {
          console.log('[TIKWM] Audio telecharge:', outputPath);
          resolve({ success: true, path: outputPath });
        });
        writer.on('error', (err) => {
          reject({ success: false, error: err.message });
        });
      });
    } catch (error) {
      console.log('[TIKWM] Erreur audio:', error.message);
      return { success: false, error: error.message };
    }
  }

  async downloadVideo(videoUrl, outputPath) {
    const videoId = this.extractVideoId(videoUrl);

    // Méthode 1: TikWM API (PRIORIAIRE - bypass anti-bot)
    try {
      console.log('[TIKTOK] Tentative TikWM API...');
      const tikwmResult = await this.getVideoInfoTikWM(videoUrl);
      if (tikwmResult.success && tikwmResult.videoUrl) {
        const response = await axios({
          method: 'GET',
          url: tikwmResult.videoUrl,
          responseType: 'stream',
          timeout: 60000
        });

        const writer = fs.createWriteStream(outputPath);
        response.data.pipe(writer);

        await new Promise((resolve, reject) => {
          writer.on('finish', resolve);
          writer.on('error', reject);
        });

        console.log('[TIKTOK] Download via TikWM API: SUCCESS');
        return { success: true, path: outputPath, method: 'tikwm-api', metadata: tikwmResult };
      }
    } catch (e) {
      console.log('[TIKTOK] TikWM API echec:', e.message.substring(0, 100));
    }

    // Méthode 2: yt-dlp avec impersonate chrome (bypass anti-bot)
    try {
      console.log('[TIKTOK] Tentative yt-dlp avec impersonate chrome...');
      let cmd = `python -m yt_dlp --impersonate chrome -f "best[ext=mp4]/best" -o "${outputPath}" "${videoUrl}"`;

      // Ajouter cookies.txt si disponible
      if (fs.existsSync(this.cookiesTxtPath)) {
        console.log('[TIKTOK] Cookies.txt trouve, utilisation...');
        cmd = `python -m yt_dlp --cookies "${this.cookiesTxtPath}" --impersonate chrome -f "best[ext=mp4]/best" -o "${outputPath}" "${videoUrl}"`;
      }

      execSync(cmd, { encoding: 'utf8', timeout: 120000, stdio: 'pipe' });

      if (fs.existsSync(outputPath)) {
        console.log('[TIKTOK] Download via yt-dlp chrome: SUCCESS');
        return { success: true, path: outputPath, method: 'yt-dlp-chrome' };
      }
    } catch (e) {
      console.log('[TIKTOK] yt-dlp chrome echec:', e.message.substring(0, 100));
    }

    // Méthode 3: yt-dlp standard fallback
    try {
      console.log('[TIKTOK] Tentative yt-dlp standard fallback...');
      const cmd = `python -m yt_dlp -f "best[ext=mp4]/best" -o "${outputPath}" "${videoUrl}"`;
      execSync(cmd, { encoding: 'utf8', timeout: 120000, stdio: 'pipe' });

      if (fs.existsSync(outputPath)) {
        console.log('[TIKTOK] Download via yt-dlp: SUCCESS');
        return { success: true, path: outputPath, method: 'yt-dlp' };
      }
    } catch (e) {
      console.log('[TIKTOK] yt-dlp echec:', e.message.substring(0, 100));
    }

    return { success: false, error: 'Echec telechargement video' };
  }

  async downloadAudio(videoUrl, outputPath) {
    const audioPath = outputPath.replace(/\.[^/.]+$/, '.mp3');

    try {
      const cmd = `python -m yt_dlp --extract-audio --audio-format mp3 -f "best[ext=mp3]/best" -o "${audioPath}" "${videoUrl}"`;
      execSync(cmd, { encoding: 'utf8', timeout: 120000, stdio: 'pipe' });

      if (fs.existsSync(audioPath)) {
        return { success: true, path: audioPath };
      }
    } catch (e) {
      console.log('[TIKTOK] Audio download echec:', e.message.substring(0, 100));
    }

    return { success: false, error: 'Echec extraction audio' };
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
      'cloudflare': 'DEVELOPMENT',
      'security audit': 'TECHNIQUES',
      'ponytail': 'TECHNIQUES',
      'hallmark': 'DESIGN',
      'anatomy': 'DESIGN',
      'impeccable': 'AI_TOOLS',
      'everything claude code': 'AI_TOOLS',
      'vercel': 'DEVELOPMENT',
      'raycast': 'PRODUCTIVITY',
      'canva': 'DESIGN',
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