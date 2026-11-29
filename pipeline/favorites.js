/**
 * Ingestion des liens favoris.
 *
 * Deux sources (pipeline/config.js -> favorites.source) :
 *  - 'file'   : lit pipeline/favorites.json (liste de liens, source fiable,
 *               que tu remplis manuellement ou avec un export).
 *  - 'scrape' : ouvre tiktok.com/@<user>/favorite via puppeteer + cookies.txt
 *               (ton compte), et extrait les URL de videos de la page.
 *
 * Retourne un tableau normalise de { url, id, title? }.
 */

const fs = require('fs');
const path = require('path');

function extractVideoId(url) {
  const m = url.match(/\/video\/(\d+)/) || url.match(/[?&]v=(\d+)/);
  return m ? m[1] : null;
}

function normalize(entry) {
  // accepte une string OU un objet { url, title }
  const url = typeof entry === 'string' ? entry : entry.url;
  if (!url) return null;
  const clean = String(url).trim();
  const id = extractVideoId(clean);
  if (!id) return null; // pas une vraie URL de video
  return { url: clean, id, title: typeof entry === 'object' && entry.title ? entry.title : '' };
}

/** Source fiable : pipeline/favorites.json */
function loadFromFile(file) {
  if (!fs.existsSync(file)) {
    // pas de fichier -> on ne crash pas, on renvoie vide avec un avertissement
    console.log('[FAVORITES] Fichier introuvable : ' + file);
    return [];
  }
  let raw;
  try {
    raw = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    throw new Error('favorites.json invalide (JSON) : ' + e.message);
  }
  const list = Array.isArray(raw) ? raw : raw.videos || raw.urls || [];
  return list.map(normalize).filter(Boolean);
}

/** Source optionnelle : scraping de la page /favorite de ton profil (compte connecte). */
async function loadByScraping(favoritesConfig) {
  const puppeteer = require('puppeteer');
  const cookiesFile = path.resolve(favoritesConfig.cookiesFile);
  if (!fs.existsSync(cookiesFile)) {
    throw new Error(
      'Scraping impossible : cookies.txt introuvable a ' + cookiesFile +
      '\n- genere-le d\'abord (node src/... ou export manuel), OU' +
      '\n- utilise favorites.source: "file" avec favorites.json.'
    );
  }

  const username = (favoritesConfig.username || '').replace(/^@/, '');
  if (!username) throw new Error('scrape : donne ton pseudo dans pipeline/config.js (favorites.username).');

  const profileUrl = `https://www.tiktok.com/@${username}/favorite`;
  console.log('[FAVORITES] Scraping de ' + profileUrl + ' (cookies.txt requis, puppeteer)');

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-blink-features=AutomationControlled'],
  });

  // importer le format cookies.txt (Netscape) -> cookies puppeteer
  const lines = fs.readFileSync(cookiesFile, 'utf8').split('\n');
  const browserCookies = [];
  for (const line of lines) {
    if (!line.trim() || line.startsWith('#')) continue;
    const cols = line.trim().split(/\t/);
    if (cols.length < 7) continue;
    const [domain, , , secure, , name, value] = cols;
    browserCookies.push({
      name,
      value,
      domain: domain || '.tiktok.com',
      path: '/',
      secure: secure === 'TRUE',
      httpOnly: true,
      url: 'https://www.tiktok.com',
    });
  }

  const page = await browser.newPage();
  if (browserCookies.length) await page.setCookie(...browserCookies);

  await page.goto(profileUrl, { waitUntil: 'networkidle2', timeout: 60000 });
  // laisse le temps a la liste de s'afficher
  await new Promise((r) => setTimeout(r, 5000));

  const urls = await page.evaluate((max) => {
    const out = new Set();
    document.querySelectorAll('a[href*="/video/"]').forEach((a) => {
      const href = a.href;
      if (href && href.match(/\/video\/\d+/)) out.add(href);
      if (out.size >= max) return;
    });
    return [...out];
  }, favoritesConfig.maxVideos || 60);

  await browser.close();

  return urls.map(normalize).filter(Boolean);
}

async function getFavorites(config) {
  if (config.favorites.source === 'scrape') {
    return loadByScraping(config.favorites);
  }
  return loadFromFile(config.favorites.file);
}

module.exports = { getFavorites, loadFromFile, loadByScraping, normalize, extractVideoId };
