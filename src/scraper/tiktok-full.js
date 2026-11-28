/**
 * Scraper TikTok complet avec Puppeteer
 * Extraction des donnees de la page, sous-titres et outils
 */

const puppeteer = require('puppeteer');
const { CONFIG } = require('../config.js');

async function scrapeTikTokFull(url) {
  console.log('Scraping complet de:', url);

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  try {
    const page = await browser.newPage();
    await page.setUserAgent(CONFIG.tiktok.headers['User-Agent']);
    await page.setViewport(CONFIG.scraper.viewport);

    console.log('Chargement de la page...');
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });

    // Attendre le chargement du contenu
    await page.waitForTimeout(3000);

    // Extraire les donnees
    const data = await page.evaluate(() => {
      // Données disponibles dans la page
      const videoData = {
        id: window.location.pathname.match(/video\/(\d+)/)?.[1] || null,
        title: document.querySelector('h1')?.textContent || '',
        author: document.querySelector('a[href^="/@"]')?.textContent || '',
        description: document.querySelector('meta[name="description"]')?.getAttribute('content') || '',
        // Essayer d'extraire depuis les balises données
        videoData: window.__NEXT_DATA__ ? extractFromNextData(window.__NEXT_DATA__) : {}
      };
      return videoData;
    });

    return {
      id: data.id,
      url,
      title: data.title || 'TikTok Video',
      author: data.author || '@melvynx.dev',
      description: data.description || '',
      status: 'extracted',
      rawHtml: document.body.innerText.substring(0, 5000)
    };

  } catch (error) {
    console.error('Erreur scraping:', error.message);
    return {
      id: url.match(/\/video\/(\d+)/)?.[1],
      url,
      status: 'error',
      error: error.message
    };
  } finally {
    await browser.close();
  }
}

function extractFromNextData(nextData) {
  try {
    const parsed = JSON.parse(nextData);
    // Extraction des donnees structurees
    return parsed?.props?.pageProps?.videoData || {};
  } catch (e) {
    return {};
  }
}

module.exports = { scrapeTikTokFull };