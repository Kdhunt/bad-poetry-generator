// Poem forms. Each line has a syllable target, an optional rhyme letter
// (lines sharing a letter rhyme), an optional refrain (repeated verbatim)
// and an optional template pool for fixed positions.

const L = (syl, rhyme = null, extra = {}) => ({ syl, rhyme, ...extra });

function repeatStanzas(count, build) {
  const lines = [];
  const stanzas = [];
  for (let i = 0; i < count; i++) {
    const stanza = build(i);
    lines.push(...stanza);
    stanzas.push(stanza.length);
  }
  return { lines, stanzas };
}

const ballad = repeatStanzas(3, (i) => {
  const r = ['B', 'E', 'H'][i];
  return [L(8), L(6, r), L(8), L(6, r)];
});

const ode = repeatStanzas(3, (i) => {
  const [a, b, c] = [['A', 'B', 'C'], ['D', 'E', 'F'], ['G', 'H', 'I']][i];
  return [L(10, a, i === 0 ? { pool: 'odeOpen' } : {}), L(10, b), L(10, a), L(10, b), L(10, c), L(10, c)];
});

export const FORMS = {
  haiku: {
    name: 'Haiku',
    blurb: 'Three lines, 5-7-5 syllables, deeply serious about a pickle.',
    lines: [L(5), L(7), L(5)],
    stanzas: [3],
    short: true,
  },
  limerick: {
    name: 'Limerick',
    blurb: 'Five bouncy lines, AABBA, usually about someone from somewhere.',
    lines: [
      L(8, 'A', { pool: 'limerickOpen' }),
      L(8, 'A', { pool: 'limerickTwo' }),
      L(5, 'B', { pool: 'limerickShort' }),
      L(5, 'B', { pool: 'limerickShort' }),
      L(8, 'A', { pool: 'limerickClose' }),
    ],
    stanzas: [5],
  },
  roses: {
    name: 'Roses are red',
    blurb: 'The greeting-card classic. Four lines. Somehow still wrong.',
    lines: [
      L(4, null, { pool: 'rosesOpen' }),
      L(4, 'B', { pool: 'rosesTwo', fixedEnd: 'blue' }),
      L(7),
      L(6, 'B', { pool: 'rosesClose' }),
    ],
    stanzas: [4],
    family: { B: 'oo' },
  },
  ballad: {
    name: 'Ballad',
    blurb: 'Three folk-song quatrains, ABCB, for singing badly at a campfire.',
    lines: ballad.lines,
    stanzas: ballad.stanzas,
  },
  sonnet: {
    name: 'Shakespearean sonnet',
    blurb: 'Fourteen lines, ABAB CDCD EFEF GG. The Bard is not consulted.',
    lines: [
      L(10, 'A'), L(10, 'B'), L(10, 'A'), L(10, 'B'),
      L(10, 'C'), L(10, 'D'), L(10, 'C'), L(10, 'D'),
      L(10, 'E'), L(10, 'F'), L(10, 'E'), L(10, 'F'),
      L(10, 'G', { pool: 'sonnetTurn' }), L(10, 'G'),
    ],
    stanzas: [4, 4, 4, 2],
  },
  petrarchan: {
    name: 'Petrarchan sonnet',
    blurb: 'Fourteen lines, ABBAABBA CDECDE, with a dramatic turn toward nothing.',
    lines: [
      L(10, 'A'), L(10, 'B'), L(10, 'B'), L(10, 'A'),
      L(10, 'A'), L(10, 'B'), L(10, 'B'), L(10, 'A'),
      L(10, 'C'), L(10, 'D'), L(10, 'E'),
      L(10, 'C'), L(10, 'D'), L(10, 'E'),
    ],
    stanzas: [4, 4, 3, 3],
  },
  villanelle: {
    name: 'Villanelle',
    blurb: 'Nineteen lines and two refrains that will not leave you alone.',
    lines: [
      L(10, 'A', { refrain: 1 }), L(10, 'B'), L(10, 'A', { refrain: 2 }),
      L(10, 'A'), L(10, 'B'), L(10, 'A', { refrain: 1 }),
      L(10, 'A'), L(10, 'B'), L(10, 'A', { refrain: 2 }),
      L(10, 'A'), L(10, 'B'), L(10, 'A', { refrain: 1 }),
      L(10, 'A'), L(10, 'B'), L(10, 'A', { refrain: 2 }),
      L(10, 'A'), L(10, 'B'), L(10, 'A', { refrain: 1 }), L(10, 'A', { refrain: 2 }),
    ],
    stanzas: [3, 3, 3, 3, 3, 4],
  },
  ode: {
    name: 'Ode',
    blurb: 'Three stanzas of breathless praise for something that did not ask for it.',
    lines: ode.lines,
    stanzas: ode.stanzas,
  },
  freeverse: {
    name: 'Free verse',
    blurb: 'No rules. No rhyme. No capital letters. Many feelings.',
    free: true,
  },
};

export const FORM_IDS = Object.keys(FORMS);

/** Free verse is laid out fresh each time. */
export function freeVerseLayout(rng) {
  const lines = [];
  const stanzas = [];
  const stanzaCount = rng.int(2, 3);
  for (let s = 0; s < stanzaCount; s++) {
    const n = rng.int(3, 5);
    stanzas.push(n);
    for (let i = 0; i < n; i++) lines.push(L(rng.pick([2, 3, 4, 5, 6, 7, 9, 12])));
  }
  return { lines, stanzas };
}
