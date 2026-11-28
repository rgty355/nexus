/**
 * Configuration NEXUS INTELLIGENCE
 */

const CONFIG = {
  database: {
    path: './db/knowledge.db',
    verbose: false
  },
  tiktok: {
    baseUrl: 'https://www.tiktok.com',
    apiUrl: 'https://api.tiktok.com',
    timeout: 30000,
    maxRetries: 3,
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    }
  },
  scraper: {
    headless: true,
    viewport: { width: 1280, height: 720 },
    waitTimeout: 10000,
    navigationTimeout: 30000
  },
  processing: {
    maxConcurrentVideos: 3,
    batchSize: 10,
    qualityThreshold: 0.8
  },
  knowledge: {
    autoVerify: false,
    minConfidenceForDiscovery: 0.7,
    duplicateThreshold: 0.85
  },
  mcp: {
    name: 'nexus-knowledge',
    version: '1.0.0',
    capabilities: ['resources', 'tools']
  }
};

module.exports = { CONFIG };