#!/usr/bin/env node
/**
 * CLI pour NEXUS INTELLIGENCE
 * Analyse de vidéos TikTok
 */

const { getDb, VideoQueries } = require('./database.js');
const { analyzeTikTokVideo } = require('./analyzer.js');

const args = process.argv.slice(2);

function printHelp() {
  console.log(`
NEXUS INTELLIGENCE CLI

Usage:
  node src/cli.js analyze --url "<URL_TIKTOK>"
  node src/cli.js status [--recent]
  node src/cli.js dashboard

Options:
  --help, -h     Affiche cette aide
  --url          URL de la video TikTok
  --recent       Affiche les videos recentes

Exemples:
  node src/cli.js analyze --url "https://www.tiktok.com/@user/video/123456789"
  node src/cli.js status
  node src/cli.js status --recent
  node src/cli.js dashboard
`);
}

async function analyzeCommand(options) {
  console.log('NEXUS INTELLIGENCE - Analysis Initiée');
  console.log('URL:', options.url);

  try {
    // Validation URL
    if (!options.url || typeof options.url !== 'string') {
      console.error('URL requise: --url <url>');
      process.exit(1);
    }

    const tiktokDomains = ['tiktok.com', 'www.tiktok.com'];
    const isTikTok = tiktokDomains.some(d => options.url.includes(d)) && options.url.includes('/video/');
    if (!isTikTok) {
      console.error('URL TikTok invalide');
      process.exit(1);
    }

    // Extraction ID vidéo
    const videoIdMatch = options.url.match(/\/video\/(\d+)/);
    if (!videoIdMatch) {
      console.error('Impossible d\'extraire l\'ID vidéo');
      process.exit(1);
    }
    const videoId = videoIdMatch[1];

    console.log('ID vidéo:', videoId);

    // Lancer l'analyse
    const result = await analyzeTikTokVideo(options.url);

    console.log('Video enregistree avec succes!');
    console.log('Resultats:', JSON.stringify(result, null, 2));

  } catch (error) {
    console.error('Erreur:', error.message);
    process.exit(1);
  }
}

function statusCommand(options) {
  console.log('\nSTATUT NEXUS INTELLIGENCE');
  console.log('=============================');

  const db = getDb();
  const count = db.prepare('SELECT COUNT(*) as count FROM videos').get().count;
  const pending = db.prepare('SELECT COUNT(*) as count FROM videos WHERE status = "pending"').get().count;
  const completed = db.prepare('SELECT COUNT(*) as count FROM videos WHERE status = "completed"').get().count;

  console.log('Videos en base:', count);
  console.log('En attente:', pending);
  console.log('Terminees:', completed);

  if (options.recent) {
    const recent = VideoQueries.getAll.run(5, 0);
    console.log('\nVideos recentes:');
    recent.forEach(v => {
      const title = v.title ? v.title.substring(0, 50) : 'N/A';
      console.log('  -', v.author, ':', title, '[', v.status, ']');
    });
  }
}

function dashboardCommand() {
  const db = getDb();

  const videoCount = db.prepare('SELECT COUNT(*) as count FROM videos').get().count;
  const toolCount = db.prepare('SELECT COUNT(*) as count FROM tools').get().count;
  const discoveryCount = db.prepare('SELECT COUNT(*) as count FROM discoveries WHERE status = "verified"').get().count;

  console.log('\nTABLEAU DE BORD NEXUS INTELLIGENCE');
  console.log('====================================');
  console.log('Videos analysees:', videoCount);
  console.log('Outils identifies:', toolCount);
  console.log('Decouvertes vérifiées:', discoveryCount);

  // Catégories
  const categories = db.prepare('SELECT category, COUNT(*) as count FROM tools GROUP BY category').all();
  if (categories.length) {
    console.log('\nCategories:');
    categories.forEach(c => {
      const bar = '='.repeat(Math.floor(c.count / 2));
      console.log(' ', c.category, ':', c.count, bar);
    });
  }
}

// Parser simple des arguments
function parseArgs(argv) {
  const result = { url: null, recent: false, command: null };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      result.help = true;
    } else if (arg === '--url') {
      result.url = argv[++i];
    } else if (arg === '--recent') {
      result.recent = true;
    } else if (['analyze', 'status', 'dashboard'].includes(arg)) {
      result.command = arg;
    }
  }

  return result;
}

// Main
const parsed = parseArgs(args);

if (parsed.help || args.length === 0) {
  printHelp();
} else if (parsed.command === 'analyze' && parsed.url) {
  analyzeCommand({ url: parsed.url });
} else if (parsed.command === 'status') {
  statusCommand({ recent: parsed.recent });
} else if (parsed.command === 'dashboard') {
  dashboardCommand();
} else {
  console.log('Commande inconnue. Utilisez --help pour de l\'aide.');
}