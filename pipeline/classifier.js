/**
 * Classificateur de pertinence du pipeline.
 *
 * Pour chaque video, calcule un score :
 *   +1 par mot-cle IA present
 *   +1 par mot-cle dev present
 *   +1 par hashtag IA present
 *   -1 par mot-cle junk present
 *
 * keep = score >= keepThreshold
 */

const path = require('path');

function norm(text) {
  return (text || '').toLowerCase();
}

function textOf(video) {
  const parts = [
    video.title,
    video.description,
    (video.hashtags || []).join(' '),
  ];
  return norm(parts.filter(Boolean).join(' '));
}

function countHits(text, keywords) {
  let hits = 0;
  const found = [];
  for (const kw of keywords) {
    // Mot-cle complet : boundary pour éviter que "ai" matche "hair", "brain"
    const re = new RegExp('\\b' + kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s+') + '\\b', 'i');
    if (re.test(text)) {
      hits++;
      found.push(kw);
    }
  }
  return { hits, found };
}

function classify(video, filterConfig) {
  const text = textOf(video);
  const ai = countHits(text, filterConfig.aiKeywords);
  const dev = countHits(text, filterConfig.devKeywords);
  const junk = countHits(text, filterConfig.junkKeywords);

  // Hashtags IA : on regarde le champ hashtags si present, sinon on parse #mot du texte
  const hashtags = (video.hashtags && video.hashtags.length ? video.hashtags : (text.match(/#\w+/g) || [])).map(norm);
  let aiHashtagHits = 0;
  const foundHashtags = [];
  for (const h of filterConfig.aiHashtags) {
    if (hashtags.some((t) => t.includes(norm(h)))) {
      aiHashtagHits++;
      foundHashtags.push(h);
    }
  }

  const score = ai.hits + dev.hits + aiHashtagHits - junk.hits;
  const keep = score >= filterConfig.keepThreshold;

  return {
    keep,
    score,
    reasons: {
      aiKeywords: ai.found,
      devKeywords: dev.found,
      aiHashtags: foundHashtags,
      junk: junk.found,
    },
  };
}

module.exports = { classify, textOf };
