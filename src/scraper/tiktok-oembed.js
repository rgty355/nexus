/**
 * Scraper TikTok via OEmbed API
 * Alternative fiable sans blocage
 */

const axios = require('axios');

async function scrapeTikTokOEmbed(url) {
  console.log('Extraction via OEmbed:', url);

  const oembedUrl = `https://www.tiktok.com/oembed?url=${encodeURIComponent(url)}`;

  try {
    const response = await axios.get(oembedUrl, {
      timeout: 15000,
      headers: {
        'Accept': 'application/json'
      }
    });

    const data = response.data;

    // Extraire les donnees utiles
    const result = {
      id: extractVideoId(url),
      url: url,
      title: data.title || 'TikTok Video',
      author: extractAuthor(data.author_name) || '@melvynx.dev',
      description: data.html ? extractTextFromText(htmlToText(data.html)) : '',
      thumbnail_url: data.thumbnail_image,
      provider_name: data.provider_name,
      provider_url: data.provider_url,
      width: data.width,
      height: data.height,
      status: 'extracted'
    };

    console.log('Donnees recuperees:', result.title);
    return result;

  } catch (error) {
    console.error('Erreur OEmbed:', error.message);
    // Retourner des donnees de base
    return {
      id: extractVideoId(url),
      url: url,
      title: 'TikTok Video',
      author: '@melvynx.dev',
      description: '',
      status: 'partial',
      rawHtml: url
    };
  }
}

function extractVideoId(url) {
  const match = url.match(/\/video\/(\d+)/);
  return match ? match[1] : null;
}

function extractAuthor(authorName) {
  return authorName ? authorName.replace(/[^a-zA-Z0-9@._-]/g, '') : null;
}

function htmlToText(html) {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTextFromText(text) {
  // Mots-cles d outils et IA
  const toolKeywords = [
    'chatgpt', 'claude', 'midjourney', 'dall-e', 'gemini',
    'notion', 'figma', 'whisper', 'runway', 'stable diffusion',
    'github', 'cursor', 'windsurf', 'tabnine', 'replit'
  ];

  const textLower = text.toLowerCase();
  const found = [];

  for (const kw of toolKeywords) {
    if (textLower.includes(kw)) {
      found.push(kw);
    }
  }

  return {
    tools: found,
    description: text
  };
}

module.exports = { scrapeTikTokOEmbed };