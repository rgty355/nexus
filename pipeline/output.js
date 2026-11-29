/**
 * Ecrivain de sortie du pipeline.
 *
 * - writeReport(video, analysisResult, classification) -> chemin du .md ecrit
 * - writeIndex(rows) -> output/INDEX.md (resume de la course)
 * - reportExists(id) -> permet de sauter les videos deja analysees
 */

const fs = require('fs');
const path = require('path');

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function buildReport(video, result, classification) {
  const v = result.video || {};
  const tools = result.enrichedTools || [];
  const funnel = result.funnel || {};

  const lines = [
    `# ${v.title || 'Video ' + video.id}`,
    ``,
    `- **URL** : ${video.url}`,
    `- **Auteur** : ${v.author || 'Inconnu'}`,
    `- **Durée** : ${v.duration || 'N/A'}`,
    `- **Vues** : ${v.view_count ? Number(v.view_count).toLocaleString('fr-FR') : (v.views ? Number(v.views).toLocaleString('fr-FR') : 'N/A')}`,
    `- **Likes** : ${v.like_count ? Number(v.like_count).toLocaleString('fr-FR') : (v.likes ? Number(v.likes).toLocaleString('fr-FR') : 'N/A')}`,
    ``,
    `## Classification`,
    `- **Score** : ${classification.score}`,
    `- **Mots IA** : ${classification.reasons.aiKeywords.join(', ') || 'aucun'}`,
    `- **Mots dev** : ${classification.reasons.devKeywords.join(', ') || 'aucun'}`,
    `- **Hashtags IA** : ${classification.reasons.aiHashtags.join(', ') || 'aucun'}`,
    `- **Signaux junk** : ${classification.reasons.junk.join(', ') || 'aucun'}`,
    ``,
    `## 🎯 FUNNEL/MÉCANISME CACHÉ`,
    funnel.detected
      ? `- CTA: ${(funnel.ctaKeywords || []).join(', ')}\n- Target: ${funnel.targetSite}\n- Business: ${funnel.businessModel}`
      : 'Non détecté',
    ``,
    `## 🛠️ OUTILS DETECTES (${tools.length})`,
  ];

  if (tools.length) {
    tools.forEach((t, i) => {
      lines.push(`${i + 1}. **${t.toolName}** [${t.category || 'N/A'}]`);
      lines.push(`   - Origine : ${t.origin || 'N/A'}`);
      lines.push(`   - GitHub : ${t.githubRepo || 'N/A'}`);
      lines.push(`   - Installation : ${t.installCommand || 'N/A'}`);
      lines.push(`   - Usage reel : ${t.realWorldUse || 'Non documenté'}`);
    });
  } else {
    lines.push('Aucun outil detecte.');
  }

  lines.push(``, `---`, `_Genere par le pipeline d'automatisation NEXUS._`);
  return lines.join('\n');
}

function writeReport(outputDir, video, result, classification) {
  const dir = ensureDir(outputDir);
  const file = path.join(dir, video.id + '.md');
  fs.writeFileSync(file, buildReport(video, result, classification), 'utf8');
  return file;
}

function writeJsonReport(outputDir, video, result, classification) {
  const dir = ensureDir(outputDir);
  const file = path.join(dir, video.id + '.json');
  const payload = {
    url: video.url,
    id: video.id,
    classification,
    video: result.video || {},
    tools: result.enrichedTools || [],
    funnel: result.funnel || {},
  };
  fs.writeFileSync(file, JSON.stringify(payload, null, 2), 'utf8');
  return file;
}

function reportExists(outputDir, id) {
  return fs.existsSync(path.join(outputDir, id + '.md'));
}

function writeIndex(outputDir, rows, stats) {
  const dir = ensureDir(outputDir);
  const file = path.join(dir, 'INDEX.md');
  const lines = [
    `# Pipeline NEXUS — Récapitulatif`,
    ``,
    `- **Total favoris** : ${stats.total}`,
    `- **Gardes (IA/utile)** : ${stats.kept}`,
    `- **Rejetes (bullshit)** : ${stats.rejected}`,
    `- **Analysees** : ${stats.analyzed}`,
    `- **Sautees (deja faites)** : ${stats.skipped}`,
    `- **Erreurs** : ${stats.errors}`,
    ``,
    `## Videos retenues`,
    ``,
    `| # | Video | Score | Outils | Statut |`,
    `|---|-------|-------|--------|--------|`,
  ];
  rows.forEach((r, i) => {
    const title = r.video.title || r.video.id;
    lines.push(`| ${i + 1} | ${title} | ${r.classification.score} | ${r.toolsCount} | ${r.status} |`);
  });
  lines.push(``, `## Videos rejetees (bullshit)`);
  stats.rejectedRows.forEach((r) => {
    lines.push(`- ~~${r.video.title || r.video.id}~~ — score ${r.classification.score} (junk: ${r.classification.reasons.junk.join(', ') || '-'})`);
  });
  fs.writeFileSync(file, lines.join('\n'), 'utf8');
  return file;
}

module.exports = { writeReport, writeJsonReport, reportExists, writeIndex, ensureDir };
