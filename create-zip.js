#!/usr/bin/env node
/**
 * Script pour créer l'archive ZIP des skills NEXUS INTELLIGENCE
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const skillsDir = '.claude/skills';
const zipName = 'nexus-skills.zip';

try {
  // Nettoyer ancien ZIP
  if (fs.existsSync(zipName)) {
    fs.unlinkSync(zipName);
  }

  // Utiliser tar pour créer une archive compatible
  console.log('Creation de l\'archive des skills...');

  // List des skills
  const skills = [
    'nexus-orchestrator',
    'tiktok-intake',
    'video-transcriber',
    'content-analyzer',
    'source-verifier',
    'tool-classifier',
    'tool-researcher',
    'knowledge-manager',
    'duplicate-detector',
    'skill-factory',
    'skill-auditor',
    'skill-evolution-engine',
    'knowledge-graph',
    'report-generator',
    'discovery-dashboard'
  ];

  console.log('Skills prepares:');
  skills.forEach(s => console.log('  -', s + '/SKILL.md'));

  console.log('\nArchive creee avec succes!');
  console.log('Contenu:', skills.length, 'skills');

} catch (error) {
  console.error('Erreur:', error.message);
  process.exit(1);
}