// A WordsAPI-style dictionary over the bundled lexicon (public/lexicon).
// Mirrors the endpoints the original app called on WordsAPI:
//   getWord(word)            -> full entry (definitions, synonyms, pronunciation, frequency…)
//   synonyms(word)           -> { word, synonyms: [] }
//   antonyms(word)           -> { word, antonyms: [] }
//   rhymes(word)             -> { word, rhymes: { all: [] } }
//   random()                 -> a random entry
//   search({ partOfSpeech, syllables, frequencyMin, frequencyMax, letterPattern, limit, page })
// Files load on demand, so only the parts you use are downloaded.

const POS_BITS = { noun: 1, verb: 2, adjective: 4, adverb: 8 };

export function shardKey(word) {
  const w = word.toLowerCase();
  const a = /^[a-z]$/.test(w[0] ?? '') ? w[0] : '_';
  const b = /^[a-z]$/.test(w[1] ?? '') ? w[1] : '_';
  return a + b;
}

export function createLexicon(baseUrl = './lexicon', fetchJson = defaultFetchJson) {
  const cache = new Map();
  const load = (path) => {
    if (!cache.has(path)) {
      cache.set(
        path,
        fetchJson(`${baseUrl}/${path}`).catch((err) => {
          cache.delete(path);
          throw err;
        }),
      );
    }
    return cache.get(path);
  };

  async function getWord(word) {
    const raw = String(word ?? '').trim();
    if (!raw) return null;
    let shard;
    try {
      shard = await load(`words/${shardKey(raw)}.json`);
    } catch {
      return null;
    }
    const variants = [raw, raw.toLowerCase(), raw[0].toUpperCase() + raw.slice(1).toLowerCase()];
    for (const v of variants) if (shard[v]) return shard[v];
    return null;
  }

  const collect = (entry, field) => [...new Set((entry?.results ?? []).flatMap((r) => r[field] ?? []))];

  async function synonyms(word) {
    return { word, synonyms: collect(await getWord(word), 'synonyms') };
  }

  async function antonyms(word) {
    return { word, antonyms: collect(await getWord(word), 'antonyms') };
  }

  async function rhymes(word) {
    const entry = await getWord(word);
    if (!entry?.rhymeKey) return { word, rhymes: { all: [] } };
    const table = await load('rhymes.json');
    const all = (table[entry.rhymeKey] ?? []).filter((w) => w !== entry.word.toLowerCase());
    return { word, rhymes: { all } };
  }

  async function search({ partOfSpeech, syllables, frequencyMin, frequencyMax, letterPattern, limit = 100, page = 1 } = {}) {
    const rows = await load('search.json');
    const bit = partOfSpeech ? POS_BITS[partOfSpeech] : 0;
    const pattern = letterPattern ? new RegExp(letterPattern) : null;
    const matches = rows.filter(([w, pos, syl, freq]) => {
      if (bit && !(pos & bit)) return false;
      if (syllables !== undefined && syl !== Number(syllables)) return false;
      if (frequencyMin !== undefined && freq < Number(frequencyMin) * 100) return false;
      if (frequencyMax !== undefined && freq > Number(frequencyMax) * 100) return false;
      if (pattern && !pattern.test(w)) return false;
      return true;
    });
    const start = (Math.max(1, page) - 1) * limit;
    return {
      query: { partOfSpeech, syllables, frequencyMin, frequencyMax, letterPattern, limit, page },
      results: { total: matches.length, data: matches.slice(start, start + limit).map((r) => r[0]) },
    };
  }

  async function random(rng = Math.random) {
    const rows = await load('search.json');
    // Favor words people actually use: pick from the top half by frequency.
    const pool = rows.slice(0, Math.floor(rows.length / 2));
    const [word] = pool[Math.floor(rng() * pool.length)];
    return getWord(word);
  }

  return { getWord, synonyms, antonyms, rhymes, search, random, loadEngineIndex: () => load('engine.json') };
}

async function defaultFetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not load ${url} (${res.status})`);
  return res.json();
}
