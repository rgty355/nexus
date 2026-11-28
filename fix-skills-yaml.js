#!/usr/bin/env node
/**
 * Script pour ajouter le frontmatter YAML aux SKILL.md
 */

const fs = require('fs');
const path = require('path');

const skills = [
  { slug: 'nexus-orchestrator', name: 'NEXUS Orchestrator', category: 'AUTOMATION', desc: 'Orchestrateur principal du système NEXUS INTELLIGENCE' },
  { slug: 'tiktok-intake', name: 'TikTok Intake', category: 'RESEARCH', desc: 'Capture et extraction des donnees depuis les videos TikTok' },
  { slug: 'video-transcriber', name: 'Video Transcriber', category: 'RESEARCH', desc: 'Transcription automatisee du contenu audio des videos' },
  { slug: 'content-analyzer', name: 'Content Analyzer', category: 'RESEARCH', desc: 'Analyse approfondie du contenu d une video TikTok' },
  { slug: 'source-verifier', name: 'Source Verifier', category: 'RESEARCH', desc: 'Verification et validation des sources citees' },
  { slug: 'tool-classifier', name: 'Tool Classifier', category: 'CLASSEMENT', desc: 'Classification automatique des outils et logiciels' },
  { slug: 'tool-researcher', name: 'Tool Researcher', category: 'RESEARCH', desc: 'Recherche approfondie sur les outils identifiés' },
  { slug: 'knowledge-manager', name: 'Knowledge Manager', category: 'AUTOMATION', desc: 'Gestion centrale de la base de connaissances' },
  { slug: 'duplicate-detector', name: 'Duplicate Detector', category: 'CLASSEMENT', desc: 'Detection et fusion des doublons dans la base' },
  { slug: 'skill-factory', name: 'Skill Factory', category: 'AUTOMATION', desc: 'Fabrique de nouvelles skills à partir des decouvertes' },
  { slug: 'skill-auditor', name: 'Skill Auditor', category: 'AUTOMATION', desc: 'Audit et revue des skills generés' },
  { slug: 'skill-evolution-engine', name: 'Skill Evolution Engine', category: 'AUTOMATION', desc: 'Moteur d evolution des skills existants' },
  { slug: 'knowledge-graph', name: 'Knowledge Graph', category: 'VISUALISATION', desc: 'Gestion et visualisation du graphe des connaissances' },
  { slug: 'report-generator', name: 'Report Generator', category: 'AUTOMATION', desc: 'Generation de rapports d analyse et syntheses' },
  { slug: 'discovery-dashboard', name: 'Discovery Dashboard', category: 'VISUALISATION', desc: 'Tableau de bord interactif des decouvertes' }
];

const frontMatter = `---
name: {name}
description: {desc}
category: {category}
---

# {name}

`;

let updated = 0;

for (const skill of skills) {
  const filePath = path.join('.claude/skills', skill.slug, 'SKILL.md');

  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');

    // Vérifier si le frontmatter existe déjà
    if (!content.startsWith('---')) {
      // Ajouter le frontmatter
      const withFrontmatter = content.replace(
        `# ${skill.name.replace(/ /g, '')} `,
        frontMatter.replace('{name}', skill.name).replace('{desc}', skill.desc).replace('{category}', skill.category) + '# ' + skill.name + '\n\n'
      );

      // Si le regex ne marche pas, ajouter au début
      if (withFrontmatter === content.replace('# ' + skill.name, '')) {
        const newName = skill.name.replace(/ /g, '');
        content = frontMatter.replace('{name}', skill.name).replace('{desc}', skill.desc).replace('{category}', skill.category).replace('# ' + skill.name, '') + '# ' + skill.name + '\n\n' + content;
      } else {
        content = withFrontmatter;
      }

      fs.writeFileSync(filePath, content);
      updated++;
      console.log('Mis à jour:', skill.slug);
    }
  }
}

console.log('\nSkills mis à jour:', updated);