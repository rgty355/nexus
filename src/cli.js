#!/usr/bin/env node
/**
 * CLI pour NEXUS INTELLIGENCE
 * Analyse de vidéos TikTok
 */

const program = require('commander');
const { getDb, VideoQueries } = require('./database.js');
const axios = require('axios');

program
  .name('nexus')
  .description('Système d\'analyse des vidéos TikTok')
  .version('1.0.0');

program
  .command('analyze')
  .description('Analyser une vidéo TikTok')
  .requiredOption('--url <url>', 'URL de la vidéo TikTok')
  .option('--output <format>', 'Format de sortie (json, csv)', 'json')
  .action((options) => {
    console.log('NEXUS INTELLIGENCE - Analysis Initiée');
    console.log('URL:', options.url);

    try {
      // Validation URL - utilisation de RegExp avec string
      const tiktokPattern = String.raw`^https://(?:www\.)?tiktok\.com/@[\w.]+/video/\d+`;
      const urlRegex = new RegExp(tiktokPattern);

      if (!urlRegex.test(options.url)) {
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
      console.log('Extraction des metadonnees...');

      // Mock pour test
      const mockResult = {
        id: videoId,
        url: options.url,
        title: 'Titre de la vidéo',
        author: 'createur_tiktok',
        duration: 60,
        view_count: 1000000,
        like_count: 50000,
        status: 'pending'
      };

      // Enregistrer dans la base
      const db = getDb();
      VideoQueries.create.run(mockResult);

      console.log('Video enregistree avec succes!');
      console.log('Resultats:', JSON.stringify(mockResult, null, 2));

    } catch (error) {
      console.error('Erreur:', error.message);
      process.exit(1);
    }
  });

program
  .command('status')
  .description('Afficher le statut du traitement')
  .option('--recent', 'Afficher les vidéos récentes')
  .action((options) => {
    console.log('\nSTATUT NEXUS INTELLIGENCE');
    console.log('=============================');

    const db = getDb();
    const count = db.prepare('SELECT COUNT(*) as count FROM videos').get().count;
    const pending = db.prepare('SELECT COUNT(*) as count FROM videos WHERE status = "pending"').get().count;

    console.log('Videos en base:', count);
    console.log('En attente:', pending);

    if (options.recent) {
      const recent = VideoQueries.getAll.run(5, 0);
      console.log('\nVideos recentes:');
      recent.forEach(v => {
        const title = v.title ? v.title.substring(0, 50) : 'N/A';
        console.log('  -', v.author, ':', title, '[', v.status, ']');
      });
    }
  });

program
  .command('dashboard')
  .description('Afficher le tableau de bord synthétique')
  .action(() => {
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
  });

program.parse();