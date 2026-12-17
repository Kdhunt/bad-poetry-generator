import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { generatePoem as generate, normalizeOptions, poemToText, prepareLexicon } from '../src/engine/generate.js';
import { countSyllables } from '../src/engine/syllables.js';
import { pluralize, thirdPerson, pastTense, presentParticiple, fixArticles } from '../src/engine/inflect.js';
import { FORMS, FORM_IDS } from '../src/engine/forms.js';
import { VOICE_IDS, EXTRA_IDS } from '../src/engine/pimp.js';

const lex = prepareLexicon(JSON.parse(readFileSync(new URL('../public/lexicon/engine.json', import.meta.url), 'utf8')));
const generatePoem = (options) => generate(options, lex);
const THEME_IDS = lex.themeIds;
const FAMILY_OF = new Map(lex.rhymeOf);
FAMILY_OF.set('blue', 'UW');

const SEEDS = Array.from({ length: 25 }, (_, i) => `seed${i}`);
const FEW_SEEDS = SEEDS.slice(0, 8);
const lastWord = (line) => line.replace(/[^A-Za-z\s'-]/g, ' ').trim().split(/\s+/).pop().toLowerCase();

describe('syllables', () => {
  it.each([
    ['cat', 1], ['moon', 1], ['table', 2], ['smile', 1], ['cakes', 1], ['faces', 2],
    ['kissed', 1], ['wanted', 2], ['played', 1], ['piano', 3], ['lion', 2], ['nation', 2],
    ['beautiful', 3], ['butterfly', 3], ['the old pine tree', 4], ['sun-kissed', 2],
    ['caterpillar', 4], ['whispering', 3], ['the moon rises slowly', 6],
  ])('%s has %i', (word, n) => {
    expect(countSyllables(word)).toBe(n);
  });
});

describe('inflection', () => {
  it('pluralizes', () => {
    expect(pluralize('kiss')).toBe('kisses');
    expect(pluralize('puppy')).toBe('puppies');
    expect(pluralize('leaf')).toBe('leaves');
    expect(pluralize('black hole')).toBe('black holes');
  });
  it('conjugates', () => {
    expect(thirdPerson('crash')).toBe('crashes');
    expect(thirdPerson('reply')).toBe('replies');
    expect(pastTense('weep')).toBe('wept');
    expect(pastTense('nap')).toBe('napped');
    expect(pastTense('bake')).toBe('baked');
    expect(pastTense('circle back')).toBe('circled back');
    expect(presentParticiple('bake')).toBe('baking');
    expect(presentParticiple('swim')).toBe('swimming');
    expect(presentParticiple('see')).toBe('seeing');
  });
  it('fixes articles', () => {
    expect(fixArticles('a apple and a hour and an cat')).toBe('an apple and an hour and a cat');
    expect(fixArticles('a unicorn')).toBe('a unicorn');
  });
});

describe('generatePoem', () => {
  it('is deterministic for the same options', () => {
    const opts = { form: 'sonnet', theme: 'cats', badness: 3, about: 'Steve', seed: 'abc123' };
    expect(generatePoem(opts)).toEqual(generatePoem(opts));
  });

  it('changes with the seed', () => {
    const a = generatePoem({ form: 'sonnet', theme: 'cats', seed: 'one' });
    const b = generatePoem({ form: 'sonnet', theme: 'cats', seed: 'two' });
    expect(poemToText(a)).not.toEqual(poemToText(b));
  });

  for (const form of FORM_IDS) {
    for (let badness = 1; badness <= 5; badness++) {
      it(`builds a clean ${form} at badness ${badness}`, () => {
        FEW_SEEDS.forEach((seed, i) => {
          const theme = THEME_IDS[(i * 7 + badness * 3 + form.length) % THEME_IDS.length];
          const poem = generatePoem({ form, theme, badness, seed });
          const text = poemToText(poem);
          expect(text).not.toMatch(/[{}\u2060]|undefined|null|NaN/);
          expect(text).not.toMatch(/ {2}|\s[,.!?]/);
          expect(poem.title.length).toBeGreaterThan(0);
          if (!FORMS[form].build) {
            expect(poem.stanzas.map((s) => s.length)).toEqual(FORMS[form].stanzas);
          }
        });
      });
    }
  }

  it('writes real 5-7-5 haiku when barely bad', () => {
    let exact = 0;
    for (const seed of SEEDS) {
      const poem = generatePoem({ form: 'haiku', badness: 1, seed });
      const counts = poem.stanzas[0].map(countSyllables);
      if (counts.join() === '5,7,5') exact++;
    }
    expect(exact / SEEDS.length).toBeGreaterThan(0.85);
  });

  it('keeps sonnet lines near ten syllables when barely bad', () => {
    for (const seed of SEEDS) {
      const poem = generatePoem({ form: 'sonnet', badness: 1, seed });
      for (const line of poem.stanzas.flat()) expect(Math.abs(countSyllables(line) - 10)).toBeLessThanOrEqual(1);
    }
  });

  it('rhymes properly at the lowest badness', () => {
    const rhyming = FORM_IDS.filter((id) => FORMS[id].lines?.some((l) => l.rhyme));
    expect(rhyming.length).toBeGreaterThan(25);
    for (const form of rhyming) {
      for (const seed of FEW_SEEDS) {
        const poem = generatePoem({ form, badness: 1, seed });
        const lines = poem.stanzas.flat();
        const groups = {};
        FORMS[form].lines.forEach((spec, i) => {
          if (!spec.rhyme || spec.name) return;
          const w = lastWord(lines[i]);
          (groups[spec.rhyme] ??= new Set()).add(FAMILY_OF.get(w));
        });
        for (const [letter, families] of Object.entries(groups)) expect(families.size, `${form} ${seed} ${letter}`).toBe(1);
      }
    }
  });

  it('repeats villanelle refrains word for word', () => {
    for (const seed of SEEDS) {
      const lines = generatePoem({ form: 'villanelle', badness: 4, seed }).stanzas.flat();
      const strip = (l) => l.replace(/[\s.,!;:—…]+$/, '');
      expect(strip(lines[5])).toBe(strip(lines[0]));
      expect(strip(lines[17])).toBe(strip(lines[0]));
      expect(strip(lines[8])).toBe(strip(lines[2]));
      expect(strip(lines[18])).toBe(strip(lines[2]));
    }
  });

  it('uses the subject when one is given', () => {
    let hits = 0;
    for (const seed of SEEDS) {
      if (poemToText(generatePoem({ form: 'ode', about: 'my cat Steve', seed })).includes('my cat Steve')) hits++;
    }
    expect(hits).toBeGreaterThan(SEEDS.length * 0.8);
  });

  it('cleans up options', () => {
    const o = normalizeOptions({ form: 'nope', theme: 'NOPE!', badness: 99, about: '  {R} <b>hi</b>  ', seed: 'bad seed!', voice: 'nope', extras: ['emoji', 'hax'], scheme: 'ab ab!', syllables: 99, rerolls: '2.1,x.y,3.4' });
    expect(o.form).toBe('haiku');
    expect(o.theme).toBe('random');
    expect(o.badness).toBe(5);
    expect(o.about).toBe('R bhi/b');
    expect(o.seed).toMatch(/^[a-z0-9]+$/);
    expect(o.voice).toBe('none');
    expect(o.extras).toEqual(['emoji']);
    expect(o.scheme).toBe('AB AB');
    expect(o.syllables).toBe(14);
    expect(o.rerolls).toEqual({ 2: 1, 3: 4 });
  });

  it('rewrites only the requested line', () => {
    const a = generatePoem({ form: 'sonnet', theme: 'cats', badness: 2, seed: 'reroll' }).stanzas.flat();
    const b = generatePoem({ form: 'sonnet', theme: 'cats', badness: 2, seed: 'reroll', rerolls: { 5: 1 } }).stanzas.flat();
    expect(b[5]).not.toEqual(a[5]);
    a.forEach((line, i) => {
      if (i !== 5) expect(b[i].replace(/[.,!;]$/, '')).toEqual(line.replace(/[.,!;]$/, ''));
    });
  });

  it('keeps short forms on their syllable counts when barely bad', () => {
    for (const form of ['cinquain', 'fib', 'etheree', 'tanka']) {
      let exact = 0;
      for (const seed of SEEDS) {
        const poem = generatePoem({ form, badness: 1, seed });
        const counts = poem.stanzas.flat().map((l) => countSyllables(l));
        if (counts.every((c, i) => Math.abs(c - FORMS[form].lines[i].syl) <= 1)) exact++;
      }
      expect(exact / SEEDS.length, form).toBeGreaterThan(0.7);
    }
  });

  it('spells the subject down the side of an acrostic', () => {
    const poem = generatePoem({ form: 'acrostic', about: 'Steve', seed: 'acro' });
    expect(poem.stanzas.flat().map((l) => l[0]).join('')).toBe('STEVE');
  });

  it('rotates sestina end words and repeats pantoum lines', () => {
    const s = generatePoem({ form: 'sestina', badness: 1, seed: 'ses' }).stanzas.flat().map(lastWord);
    expect(new Set(s.slice(0, 6)).size).toBe(6);
    expect(s[6]).toBe(s[5]);
    expect(s[7]).toBe(s[0]);
    const p = generatePoem({ form: 'pantoum', badness: 1, seed: 'pan' }).stanzas.flat().map((l) => l.replace(/[.,!;]$/, ''));
    expect(p[4]).toBe(p[1]);
    expect(p[6]).toBe(p[3]);
    expect(p[15]).toBe(p[0]);
  });

  it('applies every voice and extra without breaking the poem', () => {
    for (const voice of VOICE_IDS) {
      const poem = generatePoem({ form: 'quatrains', theme: 'pirates', seed: 'v', voice, extras: EXTRA_IDS });
      const text = poemToText(poem);
      expect(text).not.toMatch(/undefined|null|NaN|[{}]/);
      expect(text).not.toMatch(/[;:,—]\s*[,.!]/);
      expect(poem.stanzas.flat().length).toBe(12);
      expect(poem.front.length).toBe(2);
      expect(poem.back.length).toBe(1);
      expect(poem.award).toBeTruthy();
    }
  });

  it('grades every poem', () => {
    const poem = generatePoem({ form: 'sonnet', badness: 1, seed: 'grade' });
    expect(['A', 'B', 'C', 'D', 'F']).toContain(poem.report.grade);
    expect(poem.report.meter).toBeGreaterThan(80);
    expect(poem.report.lines).toBe(14);
  });

  it('never uses an offensive word', () => {
    const rude = /\b(coons?|chinks?|whores?|cocks?|porn)\b/i;
    for (const form of FORM_IDS) {
      for (const theme of THEME_IDS) {
        for (let i = 0; i < 3; i++) {
          const text = poemToText(generatePoem({ form, theme, badness: 5, seed: `r${i}` }));
          expect(text).not.toMatch(rude);
          for (const w of text.toLowerCase().match(/[a-z]+/g)) expect(lex.offensive.has(w), w).toBe(false);
        }
      }
    }
  }, 180000);
});
