#!/usr/bin/env node
/**
 * Script d'initialisation de la base de connaissances NEXUS INTELLIGENCE
 * Cr�� le sch�ma SQLite complet avec toutes les tables
 */

const Database = require('better-sqlite3');
const { mkdir, writeFile } = require('fs/promises');
const { dirname } = require('path');

const DB_PATH = './db/knowledge.db';

async function initDatabase() {
  console.log('Initialisation de la base de connaissances NEXUS INTELLIGENCE...');

  await mkdir(dirname(DB_PATH), { recursive: true });

  const db = new Database(DB_PATH);

  db.exec(`
    -- Table des vidéos traitées
    CREATE TABLE IF NOT EXISTS videos (
      id TEXT PRIMARY KEY,
      url TEXT NOT NULL UNIQUE,
      title TEXT,
      description TEXT,
      author TEXT,
      duration INTEGER,
      publish_date TEXT,
      view_count INTEGER,
      like_count INTEGER,
      comment_count INTEGER,
      share_count INTEGER,
      thumbnail_url TEXT,
      transcript_path TEXT,
      has_transcript INTEGER DEFAULT 0,
      status TEXT DEFAULT 'pending',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    -- Table des outils découverts
    CREATE TABLE IF NOT EXISTS tools (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      official_site TEXT,
      category TEXT NOT NULL,
      description TEXT,
      features TEXT, -- JSON array
      price_model TEXT,
      verified INTEGER DEFAULT 0,
      last_seen_video TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(name, official_site)
    );

    -- Table des catégories
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL,
      description TEXT,
      color TEXT
    );

    -- Table des découvertes
    CREATE TABLE IF NOT EXISTS discoveries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL, -- NEW_TOOL, NEW_AI_MODEL, NEW_WORKFLOW, etc.
      title TEXT NOT NULL,
      summary TEXT,
      content TEXT, -- JSON object
      video_id TEXT,
      tool_id INTEGER,
      confidence REAL,
      verified INTEGER DEFAULT 0,
      status TEXT DEFAULT 'pending',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (video_id) REFERENCES videos(id),
      FOREIGN KEY (tool_id) REFERENCES tools(id)
    );

    -- Table des relations (knowledge graph)
    CREATE TABLE IF NOT EXISTS relationships (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      source_type TEXT NOT NULL, -- video, tool, discovery
      source_id TEXT NOT NULL,
      target_type TEXT NOT NULL,
      target_id TEXT NOT NULL,
      relationship_type TEXT NOT NULL,
      strength REAL DEFAULT 1.0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    -- Table de l'historique des analyses
    CREATE TABLE IF NOT EXISTS analysis_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      video_id TEXT NOT NULL,
      tools_found INTEGER DEFAULT 0,
      discoveries_found INTEGER DEFAULT 0,
      processing_time_ms INTEGER,
      status TEXT,
      error TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (video_id) REFERENCES videos(id)
    );

    -- Table des frames / images extraites
    CREATE TABLE IF NOT EXISTS frames (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      video_id TEXT NOT NULL,
      tile_path TEXT,
      frame_count INTEGER DEFAULT 0,
      has_transcript INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (video_id) REFERENCES videos(id)
    );

    -- Table des skills créés
    CREATE TABLE IF NOT EXISTS skills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      description TEXT,
      folder_name TEXT,
      version TEXT,
      status TEXT DEFAULT 'pending', -- pending, validated, rejected
      created_from_discovery INTEGER,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (created_from_discovery) REFERENCES discoveries(id)
    );

    -- Table des sources
    CREATE TABLE IF NOT EXISTS sources (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      url TEXT NOT NULL UNIQUE,
      source_type TEXT NOT NULL, -- tiktok, youtube, website, etc.
      title TEXT,
      fetched_at TEXT DEFAULT CURRENT_TIMESTAMP,
      status TEXT DEFAULT 'new'
    );
  `);

  // Insérer les catégories par défaut
  const categories = [
    { name: 'AI_MODELS', description: 'Modeèles d\'intelligence artificielle', color: '#4F46E5' },
    { name: 'AI_TOOLS', description: 'Outils d\'IA', color: '#7C3AED' },
    { name: 'AUTOMATION', description: 'Automatisation et workflows', color: '#059669' },
    { name: 'DEVELOPMENT', description: 'Développement logiciel', color: '#DC2626' },
    { name: 'PRODUCTIVITY', description: 'Products et productivité', color: '#DB2777' },
    { name: 'CONTENT_CREATION', description: 'Création de contenu', color: '#EA580C' },
    { name: 'DESIGN', description: 'Design et graphisme', color: '#CA8A04' },
    { name: 'VIDEO_EDITING', description: 'Montage vidéo', color: '#2563EB' },
    { name: 'RESEARCH', description: 'Recherche et analyse', color: '#0D9488' },
    { name: 'WORKFLOWS', description: 'Workflows et processus', color: '#7E22CE' },
    { name: 'TECHNIQUES', description: 'Techniques et méthodes', color: '#991B1B' },
    { name: 'RESOURCES', description: 'Ressources utiles', color: '#1F2937' }
  ];

  const insertCategory = db.prepare('INSERT OR IGNORE INTO categories (name, description, color) VALUES (?, ?, ?)');
  const insertMany = db.transaction((cats) => {
    for (const cat of cats) {
      insertCategory.run(cat.name, cat.description, cat.color);
    }
  });
  insertMany(categories);

  // Créer les indices
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_videos_status ON videos(status);
    CREATE INDEX IF NOT EXISTS idx_videos_url ON videos(url);
    CREATE INDEX IF NOT EXISTS idx_videos_duration ON videos(duration);
    CREATE INDEX IF NOT EXISTS idx_tools_name ON tools(name);
    CREATE INDEX IF NOT EXISTS idx_tools_category ON tools(category);
    CREATE INDEX IF NOT EXISTS idx_discoveries_type ON discoveries(type);
    CREATE INDEX IF NOT EXISTS idx_discoveries_status ON discoveries(status);
    CREATE INDEX IF NOT EXISTS idx_relationships_source ON relationships(source_type, source_id);
    CREATE INDEX IF NOT EXISTS idx_relationships_target ON relationships(target_type, target_id);
    CREATE INDEX IF NOT EXISTS idx_frames_video ON frames(video_id);
  `);

  db.close();

  console.log('✅ Base de données initialisée avec succès!');
  console.log(`   Emplacement: ${DB_PATH}`);
  console.log(`   Tables créées: videos, tools, categories, discoveries, relationships, frames, analysis_history, skills, sources`);

  // Créer fichier .env.example
  const envExample = `# Variables d'environnement pour NEXUS INTELLIGENCE
# Copiez ce fichier en .env et remplissez les valeurs

# TikTok API (si disponible)
TIKTOK_API_KEY=

# Options de scraping
HEADLESS_BROWSER=true
MAX_RETRY=3

# Validation
AUTO_VERIFY=false

# Logs
LOG_LEVEL=info
`;
  await writeFile('.env.example', envExample);
  console.log('✅ Fichier .env.example créé');

  console.log('\n🚀 Prochaines étapes:');
  console.log('   1. npm install (pour installer axios, puppeteer)');
  console.log('   2. Renommez .env.example en .env');
  console.log('   3. Commencez l\'analyse avec: npm run analyze <url_tiktok>');
}

initDatabase().catch(err => {
  console.error('❌ Erreur:', err.message);
  process.exit(1);
});