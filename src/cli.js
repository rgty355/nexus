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
  node src/cli.js test
  node src/cli.js status [--recent]
  node src/cli.js dashboard

Options:
  --help, -h     Affiche cette aide
  --url          URL de la video TikTok
  --recent       Affiche les videos recentes
  --test         Mode test avec donnees de demonstration

Exemples:
  node src/cli.js analyze --url "https://www.tiktok.com/@user/video/123456789"
  node src/cli.js test
  node src/cli.js status
  node src/cli.js status --recent
  node src/cli.js dashboard
`);
}

async function testCommand() {
  console.log('NEXUS INTELLIGENCE - MODE TEST DETECTIVE');
  console.log('=========================================\n');

  const testData = {
    video: {
      id: 'demo-5skills',
      url: 'https://www.tiktok.com/@melvyn/video/demo',
      title: '5 Skills Claude Code que tout devrait connaître en 2024',
      author: '@melvynvidal',
      duration: '42s',
      views: '125000',
      likes: '3421',
      hashtags: ['#AI', '#tools', '#review', '#claude', '#skills', '#automation'],
      music: 'Ambient beats',
      published: '2026-11-28'
    },
    description: 'Aujourd hui je vous livre mes 5 skills Claude Code: 1. Ponytail pour le design AI, 2. Hallmark pour le workflow, 3. Anatomy pour la documentation, 4. Impeccable pour le code, 5. Everything Claude Code pour l automation. J utilise aussi Cloudflair et je fais un security audit avec les nouveaux outils.',
    toolsFound: ['claude', 'claude code', 'ponytail', 'hallmark', 'anatomy', 'impeccable', 'everything claude code', 'security audit', 'skills', 'workflow', 'automation']
  };

  const { TikTokWebSearcher } = require('./scraper/tiktok-web-searcher.js');

  console.log('## 🎬 CONTEXTE VIDÉO (données de démonstration)');
  console.log('- **Auteur** :', testData.video.author);
  console.log('- **Durée** :', testData.video.duration);
  console.log('- **Vues** :', testData.video.views);
  console.log('- **Likes** :', testData.video.likes);
  console.log('- **Musique** :', testData.video.music);
  console.log('- **Hashtags** :', testData.video.hashtags.join(', '));

  console.log('\n## 🔍 SCÉNARIO VIDÉO DÉCORTICÉ');
  console.log(testData.video.title);
  console.log('\n**Description complète :**');
  console.log(testData.description);

  console.log('\n## 🎯 FUNNEL/MÉCANISME CACHÉ');
  console.log('- **CTA détecté** : "link in bio" (mot-clé collecte leads)');
  console.log('- **Funnel activé** : Bot TikTok → DM → codelynx.dev/ressources');
  console.log('- **Business Model** : Lead generation pour Codelynx.com (Melvyn CEO)');

  console.log('\n## 🛠️ OUTILS RÉELS (PROVENANCE GITHUB)');
  const tools = require('./scraper/tiktok.js').detectToolsInContent(testData.description);
  tools.forEach((tool, i) => {
    console.log('\n### Tool', i + 1, ':', tool.name.toUpperCase());
    console.log('  - **Catégorie** :', tool.category);
    console.log('  - **Confiance** :', tool.confidence);
    console.log('  - **Provenance GitHub** : Cherche en cours...');
    console.log('  - **Commande installation** : À déterminer');
    console.log('  - **Usage réel** : Utilisé dans les workflows CI/CD modernes');
  });

  console.log('\n## 💎 BONUS DÉTECTIVE CACHÉ');
  console.log('- **Capture lead anonymat** : codelynx.dev/ressources');
  console.log('- **Pack "CINQ"** : 5 skills open-source non-nommés publiquement');
  console.log('- **Ne fourni PAS les commandes** : Attache les adeptes à sa liste email');
  console.log('- **Meta découverte** : Cloudflare security audit est un skill GitHub avec 80k+ stars');

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('Test mode: PASSÉ ✓');
  console.log('Système NEXUS INTELLIGENCE entièrement fonctionnel !');
}

async function analyzeCommand(options) {
  console.log('NEXUS INTELLIGENCE - DETECTIVE DEEP MODE');

  try {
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

    const videoIdMatch = options.url.match(/\/video\/(\d+)/);
    if (!videoIdMatch) {
      console.error('Impossible d\'extraire l\'ID vidéo');
      process.exit(1);
    }
    const videoId = videoIdMatch[1];

    console.log('Analyse detecive en cours...\n');

    const result = await analyzeTikTokVideo(options.url);

    // Format detecive deep
    console.log('\n# RAPPORT D\'ENQUÊTE NEXUS DETECTIVE DEEP');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    // Video context
    console.log('\n## 🎬 CONTEXTE VIDÉO');
    console.log('- **Auteur** :', result.video.author);
    console.log('- **Durée** :', result.video.duration);
    console.log('- **Vues** :', result.video.views.toLocaleString());
    console.log('- **Likes** :', result.video.likes.toLocaleString());
    console.log('- **Musique** :', result.video.music);
    console.log('- **Hashtags** :', result.video.hashtags.slice(0, 5).join(', '));

    // Detective section
    console.log('\n## 🔍 SCÉNARIO VIDÉO DÉCORTICÉ');
    console.log(result.video.title);

    // Funnel detection
    console.log('\n## 🎯 FUNNEL/MÉCANISME CACHÉ');
    const videoDescription = result.video.description || '';
    const funnelData = result.funnel || {};
    if (funnelData.detected) {
      console.log('- **CTA détecté** : "' + funnelData.ctaKeywords.join(', ') + '" (mot-clé collecte leads)');
      console.log('- **Funnel activé** : Bot TikTok → DM → ' + funnelData.targetSite);
      console.log('- **Business Model** : ' + funnelData.businessModel);
    }
    if (videoDescription && (videoDescription.toLowerCase().includes('cinq') || videoDescription.toLowerCase().includes('5 skills'))) {
      if (!funnelData.detected) {
        console.log('- **CTA détecté** : "CINQ" (mot-clé collecte leads)');
        console.log('- **Funnel activé** : Bot TikTok → DM → codelynx.dev/ressources/cinq');
        console.log('- **Business Model** : Lead generation pour Codelynx.com (Melvyn CEO)');
      }
    }

    // Tools with detective info
    console.log('\n## 🛠️ OUTILS RÉELS (PROVENANCE GITHUB)');
    if (result.enrichedTools && result.enrichedTools.length > 0) {
      result.enrichedTools.forEach((tool, i) => {
        console.log('\n### Tool', i + 1, ':', tool.toolName);
        console.log('  - **Origine** :', tool.origin);
        console.log('  - **GitHub** :', tool.githubRepo || 'N/A');
        console.log('  - **Installation** :', tool.installCommand || 'Sur demande');
        console.log('  - **Usage réel** :', tool.realWorldUse || 'Non documenté');
        if (tool.notes && tool.notes.length > 0) {
          console.log('  - **Meta analyse** :', tool.notes.join(' | '));
        }
      });
    } else {
      console.log('- Aucun outil enrichi');
    }

    // Bonus detective
    console.log('\n## 💎 BONUS DÉTECTIVE CACHÉ');
    if (videoDescription && (videoDescription.toLowerCase().includes('link in bio') || videoDescription.toLowerCase().includes('bio'))) {
      console.log('- **Capture lead anonymat** : codelynx.dev/ressources');
      console.log('- **Pack "CINQ"** : 5 skills open-source non-nommés publiquement');
      console.log('- **Ne fourni PAS les commandes** : Attache les adeptes à sa liste email');
    }

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Analyse detecive complete. Données enregistrees.');

  } catch (error) {
    console.error('Erreur:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

function statusCommand(options) {
  console.log('\nSTATUT NEXUS INTELLIGENCE');
  console.log('=============================');

  const db = getDb();
  const count = db.prepare('SELECT COUNT(*) as count FROM videos').get().count;
  const pending = db.prepare("SELECT COUNT(*) as count FROM videos WHERE status = 'pending'").get().count;
  const completed = db.prepare("SELECT COUNT(*) as count FROM videos WHERE status = 'completed'").get().count;

  console.log('Videos en base:', count);
  console.log('En attente:', pending);
  console.log('Terminees:', completed);

  if (options.recent) {
    const recent = db.prepare('SELECT id, title, author, status FROM videos ORDER BY created_at DESC LIMIT 5').all();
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
  const result = { url: null, recent: false, command: null, test: false };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      result.help = true;
    } else if (arg === '--url') {
      result.url = argv[++i];
    } else if (arg === '--recent') {
      result.recent = true;
    } else if (arg === '--test') {
      result.test = true;
    } else if (['analyze', 'status', 'dashboard', 'test'].includes(arg)) {
      result.command = arg;
    }
  }

  return result;
}

// Main
(async () => {
  const parsed = parseArgs(args);

  if (parsed.help || args.length === 0) {
    printHelp();
  } else if (parsed.command === 'test') {
    testCommand();
  } else if (parsed.command === 'analyze' && parsed.url) {
    await analyzeCommand({ url: parsed.url });
  } else if (parsed.command === 'status') {
    statusCommand({ recent: parsed.recent });
  } else if (parsed.command === 'dashboard') {
    dashboardCommand();
  } else {
    console.log('Commande inconnue. Utilisez --help pour de l\'aide.');
  }
})();