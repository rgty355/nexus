#!/usr/bin/env node
/**
 * Point d'entrée principal de NEXUS INTELLIGENCE
 */

const { getDb, closeDb } = require('./database.js');

// Point d'entrée
console.log('NEXUS INTELLIGENCE - Initialisation');

try {
  getDb();
  console.log('Base de données connectée');

  // Gestion fermeture propre
  process.on('SIGINT', () => {
    console.log('\nFermeture propre...');
    closeDb();
    process.exit(0);
  });

} catch (error) {
  console.error('Erreur de connexion DB:', error.message);
  process.exit(1);
}