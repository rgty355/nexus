#!/usr/bin/env node
/**
 * BOUCLE D'AUTOMATISATION NEXUS
 *
 * favoris -> filtre (IA/utile vs bullshit) -> analyse -> output/
 *
 * Usage :
 *   node pipeline/run.js                  # passe complete
 *   node pipeline/run.js --limit 5       # max 5 videos analysees
 *   node pipeline/run.js --dry-run        # filtre seulement, aucune analyse
 *   node pipeline/run.js --scrape         # force scraping profil au lieu de file
 *
 * L'analyseur ecrit dans la base SQLite ; le pipeline ecrit les rapports dans
 * output/ (un .md par video retenue + INDEX.md).
 */

const path = require('path');
const fs = require('fs');
const { CONFIG } = require('./config.js');
const { getFavorites } = require('./favorites.js');
const { classify } = require('./classifier.js');
const out = require('./output.js');

function parseArgs() {
  const args = process.argv.slice(2);
  const opts = { limit: CONFIG.analysis.maxVideosPerRun, dryRun: false, scrape: false };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--limit') opts.limit = Number(args[++i]) || 0;
    else if (a === '--dry-run') opts.dryRun = true;
    else if (a === '--scrape') opts.scrape = true;
    else if (a === '--username') CONFIG.favorites.username = args[++i];
  }
  return opts;
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function main() {
  const opts = parseArgs();
  if (opts.scrape) CONFIG.favorites.source = 'scrape';

  console.log('============================================');
  console.log(' NEXUS PIPELINE - boucle d\'automatisation');
  console.log('============================================');

  // --- 1. Recuperer les liens ---
  let favorites;
  try {
    favorites = await getFavorites(CONFIG);
  } catch (e) {
    console.error('\nERREUR ingestion : ' + e.message);
    process.exit(1);
  }
  console.log('\n[1] Favoris : ' + favorites.length + ' lien(s) recuperes');
  if (!favorites.length) {
    console.log('Aucun favori a traiter. Termine.');
    process.exit(0);
  }

  // --- 2. Filtrer : garde IA/utile, rejette le bullshit ---
  const kept = [];
  const rejected = [];
  for (const video of favorites) {
    // Le classify a besoin de titre/description. En source 'file' on n'a que
    // l'URL ; on laisse le vide, le score sera fait sur la page si possible.
    const c = classify(video, CONFIG.filter);
    video._classification = c;
    (c.keep ? kept : rejected).push(video);
  }
  console.log('[2] Filtre : ' + kept.length + ' garde(s), ' + rejected.length + ' rejetes (bullshit)');

  // --- 3. Analyser les videos retenues ---
  const { analyzeTikTokVideo } = require(path.join(__dirname, '..', 'src', 'analyzer.js'));
  const outputDir = CONFIG.output.dir;
  out.ensureDir(outputDir);

  const rows = [];
  const stats = {
    total: favorites.length,
    kept: kept.length,
    rejected: rejected.length,
    analyzed: 0,
    skipped: 0,
    errors: 0,
    rejectedRows: [],
  };

  rejected.forEach((r) => stats.rejectedRows.push({ video: r, classification: r._classification }));

  let analyzedThisRun = 0;
  for (const video of kept) {
    if (opts.limit > 0 && analyzedThisRun >= opts.limit) {
      console.log('[3] Plafond de ' + opts.limit + ' analyse(s) atteint.');
      break;
    }

    const c = video._classification;
    const row = {
      video,
      classification: c,
      toolsCount: 0,
      status: 'en attente',
    };
    rows.push(row);

    if (opts.dryRun) {
      row.status = 'dry-run (non analyse)';
      console.log(`    [dry] ${video.id} — score ${c.score} (${c.reasons.aiKeywords.join(',') || '-'})`);
      continue;
    }

    // Saute si deja analyse
    if (CONFIG.analysis.skipAlreadyAnalyzed && out.reportExists(outputDir, video.id)) {
      row.status = 'saute (rapport existe)';
      stats.skipped++;
      console.log(`    [skip] ${video.id} — deja analyse`);
      continue;
    }

    console.log(`    [analyze] ${video.id} — score ${c.score} (${c.reasons.aiKeywords.join(',') || '-'})`);
    try {
      const result = await analyzeTikTokVideo(video.url);
      if (CONFIG.output.writeMarkdown) {
        out.writeReport(outputDir, video, result, c);
      }
      out.writeJsonReport(outputDir, video, result, c);
      row.toolsCount = (result.enrichedTools || []).length;
      row.status = 'analyse OK';
      stats.analyzed++;
      analyzedThisRun++;
    } catch (e) {
      row.status = 'erreur : ' + e.message;
      stats.errors++;
      console.error('      erreur : ' + e.message);
    }

    if (opts.limit > 0 && analyzedThisRun < opts.limit) {
      await sleep(CONFIG.analysis.delayMs);
    }
  }

  // --- 4. Indicateur du rapport ---
  let indexFile = null;
  if (CONFIG.output.writeIndex && rows.length) {
    indexFile = out.writeIndex(outputDir, rows, stats);
  }

  console.log('\n============================================');
  console.log(' TERMINE');
  console.log('============================================');
  console.log('Analysees      : ' + stats.analyzed);
  console.log('Sautees        : ' + stats.skipped);
  console.log('Erreurs        : ' + stats.errors);
  console.log('Rapports dans  : ' + outputDir);
  if (indexFile) console.log('Indiceur : ' + indexFile);
}

main().catch((e) => {
  console.error('Crash du pipeline : ' + e.message);
  process.exit(1);
});
