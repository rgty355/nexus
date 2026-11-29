/**
 * Configuration du pipeline d'automatisation NEXUS.
 *
 * Le pipeline :
 *   1. recupere tes liens favoris (favorites.json, ou scraping de ton profil)
 *   2. les filtre : on garde les videos IA / utiles, on jette le bullshit
 *   3. lance l'analyseur sur chaque video retenue
 *   4. ecrit les resultats dans output/
 */

const path = require('path');

const CONFIG = {
  // Source des liens. 'file' = pipeline/favorites.json (recommande, fiable).
  // 'scrape' = puppeteer sur tiktok.com/@<user>/favorite avec cookies.txt.
  favorites: {
    source: 'file',
    file: path.join(__dirname, 'favorites.json'),
    // Pour source: 'scrape'
    username: '',            // ton pseudo TikTok SANS le @ (ex: 'melvynvidal')
    cookiesFile: path.join(__dirname, '..', 'cookies.txt'),
    maxVideos: 60,           // plafond de videos a extraire de la page
  },

  // Le tri : un favori est "garde" si son score IA >= keepThreshold.
  filter: {
    keepThreshold: 2,        // 2 signaux minimum pour conserver une video
    // Mots-cle IA / outillage / tech. Un hit = 1 point par mot-cle present
    // (titre + description + hashtags + transcription si dispo).
    aiKeywords: [
      'ai', 'ia', 'gpt', 'chatgpt', 'claude', 'llm', 'anthropic', 'openai',
      'midjourney', 'stable diffusion', 'sora', 'copilot', 'prompt', 'bot',
      'machine learning', 'deep learning', 'neural', 'diffusion', 'gemini',
      'n8n', 'zapier', 'make', 'automation', 'workflow', 'agent', 'rag',
      'fine-tune', 'embedding', 'vector', 'mcp', 'langchain',
    ],
    devKeywords: [
      'code', 'coding', 'developer', 'dev', 'python', 'javascript', 'typescript',
      'react', 'node', 'api', 'cli', 'script', 'terminal', 'github', 'git',
      'software', 'app', 'saa s', 'tool', 'tools', 'sdk', 'librar', 'backend',
      'frontend', 'fullstack', 'server', 'database', 'sql',
    ],
    // Hashtags IA/tech qui comptent aussi comme signal.
    aiHashtags: [
      'ai', 'artificialintelligence', 'chatgpt', 'gpt4', 'gpt5', 'claude',
      'machinelearning', 'developer', 'coding', 'tech', 'automation', 'nocode',
      'n8n', 'programming', 'code', 'software',
    ],
    // Mots qui penchent vers "bullshit" (comportement, drague, trend, danse...).
    // 1 penalty par mot. Reduit le score avant comparaison au seuil.
    junkKeywords: [
      'dance', 'duet', 'trending', 'viral', 'prank', 'challenge', 'fyp',
      'fypage', 'foryou', 'love', 'relationship', 'gym', 'fitness', 'gymrat',
      'makeup', 'outfit', 'ootd', 'food', 'recipe', 'travel', 'vlog', 'cute',
      'aesthetic', 'gamer', 'minecraft', 'roblox', 'comedy', 'meme', 'relatable',
    ],
  },

  // L'analyse : ne re-analyser que les videos qui n'ont pas deja un rapport.
  analysis: {
    skipAlreadyAnalyzed: true,   // si output/<videoId>.md existe, on saute
    maxVideosPerRun: 0,          // 0 = pas de plafond ; sinon N par execution
    delayMs: 1500,              // pause entre deux analyses (rate-limit)
    timeoutMs: 120000,          // temps max par video
  },

  // Sortie.
  output: {
    dir: path.join(__dirname, '..', 'output'),
    writeMarkdown: true,        // un .md par video retenue
    writeIndex: true,           // output/INDEX.md resume toute la course
  },
};

module.exports = { CONFIG };
