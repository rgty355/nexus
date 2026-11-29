/**
 * Module de base de données NEXUS INTELLIGENCE
 * Gestion SQLite via better-sqlite3
 */

const Database = require('better-sqlite3');
const { resolve, join } = require('path');

// Chemin ancré au fichier (indépendant du dossier de lancement).
// Override possible via NEXUS_DB_PATH pour les usages hors projet.
const DB_PATH = process.env.NEXUS_DB_PATH
  ? resolve(process.env.NEXUS_DB_PATH)
  : join(__dirname, '..', 'db', 'knowledge.db');

let db;

function getDb() {
  if (!db) {
    db = new Database(DB_PATH, { verbose: console.log });
  }
  return db;
}

function closeDb() {
  if (db) {
    db.close();
    db = null;
  }
}

// Requêtes préparées pour les vidéos
const VideoQueries = {
  create: getDb().prepare(`
    INSERT INTO videos (id, url, title, author, duration, publish_date, thumbnail_url)
    VALUES (@id, @url, @title, @author, @duration, @publish_date, @thumbnail_url)
  `),

  findByUrl: getDb().prepare(`SELECT * FROM videos WHERE url = ?`),

  findById: getDb().prepare(`SELECT * FROM videos WHERE id = ?`),

  updateStatus: getDb().prepare(`
    UPDATE videos SET status = @status, updated_at = CURRENT_TIMESTAMP WHERE id = @id
  `),

  getAll: getDb().prepare(`SELECT * FROM videos ORDER BY created_at DESC LIMIT ? OFFSET ?`),

  count: getDb().prepare(`SELECT COUNT(*) as count FROM videos`)
};

// Requêtes préparées pour les outils
const ToolQueries = {
  create: getDb().prepare(`
    INSERT INTO tools (name, official_site, category, description, features, price_model)
    VALUES (@name, @official_site, @category, @description, @features, @price_model)
  `),

  findByName: getDb().prepare(`SELECT * FROM tools WHERE name = ?`),

  findByCategory: getDb().prepare(`SELECT * FROM tools WHERE category = ? ORDER BY created_at DESC`),

  getAll: getDb().prepare(`SELECT * FROM tools ORDER BY category, name`),

  search: getDb().prepare(`
    SELECT * FROM tools
    WHERE name LIKE ? OR description LIKE ? OR features LIKE ?
    ORDER BY created_at DESC
    LIMIT ?
  `)
};

// Requêtes pour les découvertes
const DiscoveryQueries = {
  create: getDb().prepare(`
    INSERT INTO discoveries (type, title, summary, content, video_id, tool_id, confidence, status)
    VALUES (@type, @title, @summary, @content, @video_id, @tool_id, @confidence, @status)
  `),

  findByVideo: getDb().prepare(`SELECT * FROM discoveries WHERE video_id = ? ORDER BY created_at DESC`),

  findByType: getDb().prepare(`SELECT * FROM discoveries WHERE type = ? AND status = 'verified' ORDER BY created_at DESC`),

  findUnverified: getDb().prepare(`SELECT * FROM discoveries WHERE status = 'pending' ORDER BY created_at ASC`),

  updateStatus: getDb().prepare(`
    UPDATE discoveries SET verified = @verified, status = @status, updated_at = CURRENT_TIMESTAMP WHERE id = @id
  `)
};

// Relations
const RelationshipQueries = {
  create: getDb().prepare(`
    INSERT INTO relationships (source_type, source_id, target_type, target_id, relationship_type, strength)
    VALUES (@source_type, @source_id, @target_type, @target_id, @relationship_type, @strength)
  `),

  findBySource: getDb().prepare(`
    SELECT r.*, t.name as target_name, t.category as target_category
    FROM relationships r
    LEFT JOIN tools t ON r.target_type = 'tool' AND r.target_id = t.id
    WHERE r.source_type = ? AND r.source_id = ?
  `),

  findRelatedTools: getDb().prepare(`
    SELECT DISTINCT t.*, r.relationship_type, r.strength
    FROM relationships r
    JOIN tools t ON r.target_type = 'tool' AND r.target_id = t.id
    WHERE r.source_type = 'video' AND r.source_id = ?
  `)
};

module.exports = {
  getDb,
  closeDb,
  VideoQueries,
  ToolQueries,
  DiscoveryQueries,
  RelationshipQueries
};