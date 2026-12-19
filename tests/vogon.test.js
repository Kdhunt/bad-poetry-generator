import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { generatePoem as generate, normalizeOptions, poemToText, prepareLexicon, MAX_LEVEL } from '../src/engine/generate.js';
import { isProfane, hasProfanity } from '../src/engine/profanity.js';
import { coinWord, librarySize, FAMILIES, CURATED } from '../src/engine/nonsense.js';
import { polishLine } from '../src/engine/worsen.js';
import { createRng } from '../src/engine/rng.js';
import { FORM_IDS } from '../src/engine/forms.js';
import { VOICE_IDS } from '../src/engine/pimp.js';

const lex = prepareLexicon(JSON.parse(readFileSync(new URL('../public/lexicon/engine.json', import.meta.url), 'utf8')));
const generatePoem = (options) => generate(options, lex);
const SEEDS = Array.from({ length: 6 }, (_, i) => `vogon${i}`);
const words = (text) => text.toLowerCase().match(/[a-z]+/g) ?? [];
const lastWord = (line) => (line.toLowerCase().match(/[a-z]+/g) ?? []).pop();
const invented = (poem) => words(poem.stanzas.flat().join(' ')).filter((w) => w.length > 3 && !lex.isReal(w)).length;

// The ode that rhymed a swear word with "sucker" on the live site in December 2026.
const ODE = { form: 'ode', theme: 'space', badness: 5, seed: 'j9jx3uc' };

describe('swear filter', () => {
  it.each(['motherfucker', 'fucking', 'bullshit', 'shitty', 'cunt', 'bitch', 'asshole', 'dick', 'cock', 'tits', 'twat', 'damn', 'pissed', 'slut', 'whore', 'porn'])(
    'catches %s',
    (w) => expect(isProfane(w)).toBe(true),
  );

  it.each(['class', 'grass', 'assess', 'peacock', 'cocktail', 'saltwater', 'title', 'shaggy', 'butter', 'spiced', 'spices', 'therapist', 'thorny', 'niggle', 'sucker', 'hello', 'scrap', 'dickens'])(
    'lets %s through',
    (w) => expect(isProfane(w)).toBe(false),
  );

  it('takes swear words out of everything the engine loaded', () => {
    for (const g of lex.groups) for (const [w] of g.items) expect(isProfane(w), w).toBe(false);
    for (const t of Object.values(lex.themes)) {
      for (const pool of ['nouns', 'adjs', 'verbs']) for (const row of t[pool]) expect(isProfane(row[0]), row[0]).toBe(false);
    }
    for (const [w, alts] of Object.entries(lex.fancy)) expect(hasProfanity([w, ...alts].join(' ')), w).toBe(false);
  });

  it('keeps the ode that swore on the live site clean, at every level and in every voice', () => {
    for (let worse = -4; worse <= 5; worse++) {
      for (const voice of VOICE_IDS) expect(hasProfanity(poemToText(generatePoem({ ...ODE, worse, voice })))).toBe(false);
    }
  });

  it('keeps every form clean at the very worst', () => {
    for (const form of FORM_IDS) {
      for (const seed of SEEDS.slice(0, 3)) {
        const text = poemToText(generatePoem({ form, badness: 5, worse: 5, seed, theme: 'random' }));
        expect(hasProfanity(text), `${form} ${seed}`).toBe(false);
      }
    }
  });
});

describe('nonsense words', () => {
  it('can make hundreds of thousands of words', () => {
    const size = librarySize();
    expect(size.total).toBeGreaterThan(400000);
    expect(size.curated).toBeGreaterThan(200);
  });

  it.each(FAMILIES)('the %s family makes clean, made-up words in every part of speech', (family) => {
    const rng = createRng(`family-${family}`);
    for (let i = 0; i < 200; i++) {
      for (const pos of ['noun', 'adj', 'verb']) {
        const entry = coinWord(rng, pos, { family, isReal: lex.isReal });
        expect(entry.word).toMatch(/^[a-z]{4,22}$/);
        expect(isProfane(entry.word)).toBe(false);
        if (family !== 'curated') expect(lex.isReal(entry.word), entry.word).toBe(false);
        if (pos === 'noun') expect(entry.plural).toBeTruthy();
        if (pos === 'verb') expect([entry.s, entry.ed, entry.ing].every(Boolean)).toBe(true);
      }
    }
  });

  it('rarely repeats itself', () => {
    const rng = createRng('variety');
    const seen = new Set();
    for (let i = 0; i < 3000; i++) seen.add(coinWord(rng, 'adj', { isReal: lex.isReal }).word);
    expect(seen.size).toBeGreaterThan(2000);
  });

  it('has no swear words among the curated coinages', () => {
    for (const list of Object.values(CURATED)) for (const w of list) expect(isProfane(w), w).toBe(false);
  });

  it('turns up in poems at the highest slider setting', () => {
    let total = 0;
    for (const seed of SEEDS) total += invented(generatePoem({ form: 'sonnet', theme: 'love', badness: 5, seed }));
    expect(total).toBeGreaterThan(0);
  });
});

describe('Make it worse', () => {
  it('goes past the slider, up to level 10', () => {
    expect(normalizeOptions({ badness: 5, worse: 9 }).worse).toBe(MAX_LEVEL - 5);
    expect(normalizeOptions({ badness: 2, worse: -5 }).worse).toBe(-1);
    expect(normalizeOptions({ badness: 3 }).worse).toBe(0);
    expect(generatePoem({ ...ODE, worse: 5 }).level).toBe(10);
  });

  it('changes the poem on screen instead of writing a new one', () => {
    for (const form of ['sonnet', 'limerick', 'ode', 'haiku', 'quatrains']) {
      for (const seed of SEEDS.slice(0, 3)) {
        const opts = { form, theme: 'cats', badness: 3, seed };
        const before = generatePoem(opts);
        const after = generatePoem({ ...opts, worse: 1 });
        expect(after.title).toBe(before.title);
        expect(after.byline).toBe(before.byline);
        expect(after.stanzas.map((s) => s.length)).toEqual(before.stanzas.map((s) => s.length));
        before.stanzas.flat().forEach((line, i) => {
          const next = after.stanzas.flat()[i];
          expect(lastWord(next), `${form}: ${line} -> ${next}`).toBe(lastWord(line));
          const kept = words(line).filter((w) => words(next).includes(w)).length;
          expect(kept / words(line).length).toBeGreaterThan(0.5);
        });
      }
    }
  });

  it('gets steadily worse', () => {
    let low = 0;
    let high = 0;
    for (const seed of SEEDS) {
      const opts = { form: 'ode', theme: 'sea', badness: 5, seed };
      const counts = [0, 2, 5].map((worse) => invented(generatePoem({ ...opts, worse })));
      expect(counts[1]).toBeGreaterThan(counts[0]);
      expect(counts[2]).toBeGreaterThan(counts[1]);
      low += words(generatePoem(opts).stanzas.flat().join(' ')).length;
      high += words(generatePoem({ ...opts, worse: 5 }).stanzas.flat().join(' ')).length;
    }
    expect(high).toBeGreaterThan(low * 2);
  });

  it('keeps refrains word for word', () => {
    for (const seed of SEEDS.slice(0, 3)) {
      // Refrains differ only in their end punctuation, as they always have.
      const lines = generatePoem({ form: 'villanelle', theme: 'heartbreak', badness: 5, seed, worse: 4 }).stanzas.flat().map((l) => l.replace(/[.,!?;:—…\s]+$/, ''));
      expect(lines[5]).toBe(lines[0]);
      expect(lines[11]).toBe(lines[0]);
      expect(lines[8]).toBe(lines[2]);
      expect(lines[18]).toBe(lines[2]);
    }
  });

  it('is repeatable, so a share link rebuilds the same poem', () => {
    expect(generatePoem({ ...ODE, worse: 4 })).toEqual(generatePoem({ ...ODE, worse: 4 }));
  });

  it('adds footnotes about the damage', () => {
    const notes = generatePoem({ ...ODE, worse: 5 }).notes.join(' ');
    expect(notes).toMatch(/hazard to passing ships/);
  });
});

describe('Make it better', () => {
  it('stops the shouting first', () => {
    expect(polishLine('I GAVE my rocket to a salesperson!!!', 1)).toBe('I gave my rocket to a salesperson.');
  });

  it('then drops the padding', () => {
    expect(polishLine('Egads, there is no winter, verily, without a canal.', 2)).toBe('There is no winter, without a canal.');
  });

  it('then drops the thees and thous', () => {
    expect(polishLine('Thy distant orbit doth wander the pong,', 3)).toBe('Your distant orbit does wander the pong,');
  });

  it('keeps the poem and its rhymes while it improves it', () => {
    const before = generatePoem(ODE);
    const after = generatePoem({ ...ODE, worse: -4 });
    expect(after.level).toBe(1);
    expect(after.title).toBe(before.title);
    before.stanzas.flat().forEach((line, i) => expect(lastWord(after.stanzas.flat()[i])).toBe(lastWord(line)));
    const text = after.stanzas.flat().join(' ');
    expect(text).not.toMatch(/\b[A-Z]{3,}\b|!!!|\bthy\b|\bdoth\b/);
    expect(after.notes).toEqual([]);
  });
});

describe('thesaurus overdose', () => {
  it('shows up in a ten-syllable ode, and the report card counts it', () => {
    expect(generatePoem({ ...ODE, extras: ['thesaurus'] }).report.thesaurusSwaps).toBeGreaterThan(0);
  });

  it('swaps more words than leaving it off', () => {
    let on = 0;
    let off = 0;
    for (const seed of SEEDS) {
      on += generatePoem({ form: 'sonnet', theme: 'nature', badness: 3, seed, extras: ['thesaurus'] }).report.thesaurusSwaps;
      off += generatePoem({ form: 'sonnet', theme: 'nature', badness: 3, seed }).report.thesaurusSwaps;
    }
    expect(on).toBeGreaterThan(off + SEEDS.length);
  });
});
