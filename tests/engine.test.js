import { describe, it, expect } from 'vitest';
import { generatePoem, normalizeOptions, poemToText } from '../src/engine/generate.js';
import { countSyllables } from '../src/engine/syllables.js';
import { pluralize, thirdPerson, pastTense, presentParticiple, fixArticles } from '../src/engine/inflect.js';
import { FORMS, FORM_IDS } from '../src/engine/forms.js';
import { THEME_IDS, RHYME_FAMILIES } from '../src/engine/words.js';

// Index rhyme families by each word's final word ("fairy tale" -> "tale").
const FAMILY_OF = new Map();
for (const f of RHYME_FAMILIES) for (const w of f.words) FAMILY_OF.set(w.toLowerCase().split(' ').pop(), f.id);
FAMILY_OF.set('blue', 'oo');

const SEEDS = Array.from({ length: 25 }, (_, i) => `seed${i}`);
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
        for (const seed of SEEDS) {
          const theme = THEME_IDS[(seed.length + badness) % THEME_IDS.length];
          const poem = generatePoem({ form, theme, badness, seed });
          const text = poemToText(poem);
          expect(text).not.toMatch(/[{}]|undefined|null|NaN/);
          expect(text).not.toMatch(/ {2}|\s[,.!?]/);
          expect(poem.title.length).toBeGreaterThan(0);
          if (!FORMS[form].free) {
            expect(poem.stanzas.map((s) => s.length)).toEqual(FORMS[form].stanzas);
          }
        }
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
    for (const form of ['limerick', 'sonnet', 'petrarchan', 'villanelle', 'ode', 'ballad', 'roses']) {
      for (const seed of SEEDS) {
        const poem = generatePoem({ form, badness: 1, seed });
        const lines = poem.stanzas.flat();
        const groups = {};
        FORMS[form].lines.forEach((spec, i) => {
          if (!spec.rhyme) return;
          const w = lastWord(lines[i]);
          (groups[spec.rhyme] ??= new Set()).add(FAMILY_OF.get(w));
        });
        for (const families of Object.values(groups)) expect(families.size).toBe(1);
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
    const o = normalizeOptions({ form: 'nope', theme: 'nope', badness: 99, about: '  {R} <b>hi</b>  ', seed: 'bad seed!' });
    expect(o.form).toBe('haiku');
    expect(o.theme).toBe('random');
    expect(o.badness).toBe(5);
    expect(o.about).toBe('R bhi/b');
    expect(o.seed).toMatch(/^[a-z0-9]+$/);
  });

  it('never invents a rude word', () => {
    const rude = /\b(coons?|chinks?|whores?|cocks?|porn)\b/i;
    for (const form of FORM_IDS) {
      for (const theme of THEME_IDS) {
        for (let i = 0; i < 12; i++) {
          const text = poemToText(generatePoem({ form, theme, badness: 5, seed: `r${i}` }));
          expect(text).not.toMatch(rude);
        }
      }
    }
  });
});
