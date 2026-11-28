#!/usr/bin/env node
/**
 * Test et demonstration du systeme NEXUS INTELLIGENCE
 */

const { getDb, VideoQueries } = require('./src/database.js');

function testDb() {
  console.log('Test base de donnees...');
  const count = getDb().prepare('SELECT COUNT(*) as count FROM videos').get().count;
  console.log('Videos en base:', count);
  console.log('OK - Base fonctionnelle');
}

function testAnalysis() {
  console.log('\nTest analyse video...');
  const videoId = 'demo_' + Date.now();
  const mockResult = {
    id: videoId,
    url: 'https://www.tiktok.com/@demo/video/' + Date.now(),
    title: 'Video Demo NEXUS',
    author: 'demo_user',
    duration: 45,
    publish_date: new Date().toISOString(),
    thumbnail_url: 'https://example.com/thumb.jpg',
    view_count: 1500,
    like_count: 75,
    status: 'pending'
  };

  const db = getDb();
  VideoQueries.create.run(mockResult);
  console.log('Video enregistree avec succes!');
  console.log('Resultats:', JSON.stringify(mockResult, null, 2));
}

function showDashboard() {
  console.log('\n\nTABLEAU DE BORD NEXUS INTELLIGENCE');
  console.log('====================================');

  const db = getDb();
  const videoCount = db.prepare('SELECT COUNT(*) as count FROM videos').get().count;
  const toolCount = db.prepare('SELECT COUNT(*) as count FROM tools').get().count;
  const discoveryCount = db.prepare('SELECT COUNT(*) as count FROM discoveries WHERE status = "verified"').get().count;

  console.log('Videos analysees:', videoCount);
  console.log('Outils identifies:', toolCount);
  console.log('Decouvertes vérifiées:', discoveryCount);
}

// Execution
testDb();
testAnalysis();
showDashboard();

console.log('\n=== Systeme fonctionnel ===');