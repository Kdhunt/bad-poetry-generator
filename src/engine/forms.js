// Poem forms.
//
// Each line spec has a syllable target and may also have:
//   rhyme    letter; lines sharing a letter rhyme
//   refrain  id; the line is repeated word for word wherever the id appears
//   copy     index of an earlier line to repeat verbatim (pantoum)
//   echo     'opening': repeat the first few words of line 1 (rondeau)
//   end      'sestina:N' or 'radif': a fixed end word chosen for the poem
//   pool     a named template pool from templates.js for that position
//   letter   the letter an acrostic line must start with
//   name     the line is the subject's name (clerihew, double dactyl)
//   fixedEnd the rhyme word is already in the template (roses are red)

const L = (syl, rhyme = null, extra = {}) => ({ syl, rhyme, ...extra });

function stanzas(count, build) {
  const lines = [];
  const sizes = [];
  for (let i = 0; i < count; i++) {
    const stanza = build(i);
    lines.push(...stanza);
    sizes.push(stanza.length);
  }
  return { lines, stanzas: sizes };
}

/** Turn a scheme like "ABAB CDCD" into lines. Case is ignored; X or - means unrhymed. */
export function schemeLayout(scheme, syl = 8) {
  const groups = String(scheme || 'ABAB').toUpperCase().replace(/[^A-Z\s-]/g, '').trim().split(/\s+/).filter(Boolean);
  const lines = [];
  const sizes = [];
  for (const group of groups.slice(0, 8)) {
    const letters = group.slice(0, 12).split('');
    for (const letter of letters) lines.push(L(syl, letter === 'X' || letter === '-' ? null : letter));
    sizes.push(letters.length);
  }
  if (!lines.length) return schemeLayout('ABAB', syl);
  return { lines, stanzas: sizes };
}

export const SCHEME_PRESETS = {
  ABAB: 'Alternate rhyme',
  AABB: 'Couplets',
  ABBA: 'Enclosed rhyme',
  ABCB: 'Ballad rhyme',
  AAAA: 'Monorhyme',
  AABBA: 'Limerick rhyme',
  'ABA BCB': 'Linked tercets',
  'ABAB CDCD': 'Two alternating quatrains',
  'AAXA BBXB': 'Rubaiyat',
  'XAXA XBXB': 'Hymn',
};

export const FORM_GROUPS = [
  { id: 'short', label: 'Short and sweet' },
  { id: 'rhyming', label: 'Rhyming classics' },
  { id: 'stanzas', label: 'Sonnets and stanzas' },
  { id: 'refrains', label: 'Refrains and repeats' },
  { id: 'free', label: 'No rules' },
];

const ballad = stanzas(3, (i) => {
  const r = ['B', 'E', 'H'][i];
  return [L(8), L(6, r), L(8), L(6, r)];
});

const ode = stanzas(3, (i) => {
  const [a, b, c] = [['A', 'B', 'C'], ['D', 'E', 'F'], ['G', 'H', 'I']][i];
  return [L(10, a, i === 0 ? { pool: 'odeOpen' } : {}), L(10, b), L(10, a), L(10, b), L(10, c), L(10, c)];
});

const elegy = stanzas(3, (i) => {
  const [a, b] = [['A', 'B'], ['C', 'D'], ['E', 'F']][i];
  return [L(10, a, i === 0 ? { pool: 'elegyOpen' } : {}), L(10, b), L(10, a), L(10, b, i === 2 ? { pool: 'elegyClose' } : {})];
});

const couplets = stanzas(4, (i) => {
  const r = 'ABCD'[i];
  return [L(10, r), L(10, r)];
});

const quatrains = stanzas(3, (i) => {
  const [a, b] = [['A', 'B'], ['C', 'D'], ['E', 'F']][i];
  return [L(8, a), L(8, b), L(8, a), L(8, b)];
});

const nursery = stanzas(2, (i) => {
  const [a, b] = [['A', 'B'], ['C', 'D']][i];
  return [L(7, a, { pool: 'nursery' }), L(7, a, { pool: 'nursery' }), L(7, b, { pool: 'nursery' }), L(7, b, { pool: 'nursery' })];
});

const rap = stanzas(2, (i) => {
  const [a, b] = [['A', 'B'], ['C', 'D']][i];
  return [L(10, a, { pool: i === 0 ? 'rapOpen' : 'rap' }), L(10, a, { pool: 'rap' }), L(10, b, { pool: 'rap' }), L(10, b, { pool: 'rap' })];
});

const epic = stanzas(5, (i) => {
  const r = 'ABCDE'[i];
  if (i === 0) return [L(10, r, { pool: 'epicOpen' }), L(10, r)];
  if (i === 4) return [L(10, r), L(10, r, { pool: 'epicClose' })];
  return [L(10, r), L(10, r)];
});

const terzaRima = (() => {
  const lines = [];
  const sizes = [];
  const letters = 'ABCDE';
  for (let i = 0; i < 4; i++) {
    lines.push(L(10, letters[i]), L(10, letters[i + 1]), L(10, letters[i]));
    sizes.push(3);
  }
  lines.push(L(10, 'E'), L(10, 'E'));
  sizes.push(2);
  return { lines, stanzas: sizes };
})();

const kyrielle = stanzas(3, (i) => {
  const a = ['A', 'C', 'D'][i];
  return [L(8, a), L(8, a), L(8, 'B'), L(8, 'B', { refrain: 1 })];
});

const ballade = (() => {
  const stanza = () => [L(8, 'A'), L(8, 'B'), L(8, 'A'), L(8, 'B'), L(8, 'B'), L(8, 'C'), L(8, 'B'), L(8, 'C', { refrain: 1 })];
  const lines = [...stanza(), ...stanza(), ...stanza(), L(8, 'B', { pool: 'envoi' }), L(8, 'C'), L(8, 'B'), L(8, 'C', { refrain: 1 })];
  return { lines, stanzas: [8, 8, 8, 4] };
})();

// Pantoum: lines 2 and 4 of each stanza return as lines 1 and 3 of the next;
// the last stanza closes with lines 3 and 1 of the first.
const pantoum = (() => {
  const lines = [];
  const count = 4;
  for (let s = 0; s < count; s++) {
    const base = s * 4;
    const [a, b] = s % 2 === 0 ? ['A', 'B'] : ['B', 'A'];
    if (s === 0) {
      lines.push(L(8, a), L(8, b), L(8, a), L(8, b));
    } else if (s === count - 1) {
      lines.push(L(8, a, { copy: base - 3 }), L(8, b, { copy: 2 }), L(8, a, { copy: base - 1 }), L(8, b, { copy: 0 }));
    } else {
      lines.push(L(8, a, { copy: base - 3 }), L(8, b), L(8, a, { copy: base - 1 }), L(8, b));
    }
  }
  return { lines, stanzas: [4, 4, 4, 4] };
})();

// Sestina: six end words rotate through six stanzas, then a three-line envoi.
const sestina = (() => {
  const order = [[0, 1, 2, 3, 4, 5]];
  for (let s = 1; s < 6; s++) {
    const p = order[s - 1];
    order.push([p[5], p[0], p[4], p[1], p[3], p[2]]);
  }
  const lines = [];
  for (const stanza of order) for (const k of stanza) lines.push(L(10, null, { end: `sestina:${k}` }));
  lines.push(L(10, null, { end: 'sestina:1', pool: 'envoi' }), L(10, null, { end: 'sestina:3' }), L(10, null, { end: 'sestina:5' }));
  return { lines, stanzas: [6, 6, 6, 6, 6, 6, 3] };
})();

// Ghazal: couplets that all end on the same word, the poet signing off in the last.
const ghazal = stanzas(5, (i) => {
  if (i === 0) return [L(10, null, { end: 'radif' }), L(10, null, { end: 'radif' })];
  return [L(10), L(10, null, i === 4 ? { end: 'radif', pool: 'ghazalSignoff' } : { end: 'radif' })];
});

export const FORMS = {
  // Short and sweet
  haiku: { name: 'Haiku', group: 'short', style: 'haiku', blurb: 'Three lines, 5-7-5 syllables, deeply serious about a pickle.', lines: [L(5), L(7), L(5)], stanzas: [3] },
  senryu: { name: 'Senryu', group: 'short', style: 'haiku', people: true, blurb: 'A haiku about people instead of nature. Mostly about you.', lines: [L(5), L(7), L(5)], stanzas: [3] },
  tanka: { name: 'Tanka', group: 'short', style: 'haiku', blurb: 'Five lines, 5-7-5-7-7. A haiku that kept talking.', lines: [L(5), L(7), L(5), L(7), L(7)], stanzas: [5] },
  cinquain: { name: 'Cinquain', group: 'short', style: 'center', blurb: 'Five lines of 2-4-6-8-2 syllables. A tiny diamond of feelings.', lines: [L(2), L(4), L(6), L(8), L(2)], stanzas: [5] },
  fib: { name: 'Fib', group: 'short', style: 'center', blurb: 'Syllables follow the Fibonacci sequence: 1, 1, 2, 3, 5, 8. Math, but sadder.', lines: [L(1), L(1), L(2), L(3), L(5), L(8)], stanzas: [6] },
  etheree: { name: 'Etheree', group: 'short', style: 'center', blurb: 'Ten lines growing from one syllable to ten. A poem that will not stop expanding.', lines: Array.from({ length: 10 }, (_, i) => L(i + 1)), stanzas: [10] },
  diamante: {
    name: 'Diamante', group: 'short', style: 'center',
    blurb: 'Seven lines in a diamond: noun, adjectives, -ing words, nouns, and back again.',
    lines: [L(2, null, { pool: 'd1' }), L(4, null, { pool: 'd2' }), L(6, null, { pool: 'd3' }), L(8, null, { pool: 'd4' }), L(6, null, { pool: 'd3' }), L(4, null, { pool: 'd2' }), L(2, null, { pool: 'd1' })],
    stanzas: [7],
  },
  acrostic: { name: 'Acrostic', group: 'short', blurb: 'The first letters spell your subject, or the theme. The rest is left to fate.', build: 'acrostic' },
  roses: {
    name: 'Roses are red', group: 'short', blurb: 'The greeting-card classic. Four lines. Somehow still wrong.',
    lines: [L(4, null, { pool: 'rosesOpen' }), L(4, 'B', { pool: 'rosesTwo', fixedEnd: 'blue' }), L(7), L(6, 'B', { pool: 'rosesClose' })],
    stanzas: [4], family: { B: 'UW' },
  },
  clerihew: { name: 'Clerihew', group: 'short', blurb: 'Four wobbly lines, AABB, about a person. The first line is just their name.', lines: [L(4, 'A', { name: true }), L(9, 'A'), L(8, 'B'), L(10, 'B')], stanzas: [4], nameRhyme: 'A' },
  doubleDactyl: {
    name: 'Double dactyl', group: 'short', blurb: 'Higgledy-piggledy: two bouncy stanzas and one ridiculously long word.',
    lines: [L(6, null, { pool: 'ddOpen' }), L(6, null, { name: true }), L(6), L(4, 'A'), L(6), L(6, null, { pool: 'ddLong' }), L(6), L(4, 'A')],
    stanzas: [4, 4],
  },
  epitaph: { name: 'Epitaph', group: 'short', blurb: 'A short verse for a tombstone. Here lies good taste.', lines: [L(9, 'A', { pool: 'epitaphOpen' }), L(9, 'A'), L(8, 'B'), L(8, 'B', { pool: 'epitaphClose' })], stanzas: [4] },

  // Rhyming classics
  limerick: {
    name: 'Limerick', group: 'rhyming', blurb: 'Five bouncy lines, AABBA, usually about someone from somewhere.',
    lines: [L(8, 'A', { pool: 'limerickOpen' }), L(8, 'A', { pool: 'limerickTwo' }), L(5, 'B', { pool: 'limerickShort' }), L(5, 'B', { pool: 'limerickShort' }), L(8, 'A', { pool: 'limerickClose' })],
    stanzas: [5],
  },
  couplets: { name: 'Heroic couplets', group: 'rhyming', blurb: 'Pairs of ten-syllable rhyming lines, AABBCCDD. Heroic in name only.', lines: couplets.lines, stanzas: couplets.stanzas },
  quatrains: { name: 'Quatrains', group: 'rhyming', blurb: 'Three four-line stanzas rhyming ABAB. Sturdy. Dependable. Bad.', lines: quatrains.lines, stanzas: quatrains.stanzas },
  ballad: { name: 'Ballad', group: 'rhyming', blurb: 'Three folk-song quatrains, ABCB, for singing badly at a campfire.', lines: ballad.lines, stanzas: ballad.stanzas },
  nursery: { name: 'Nursery rhyme', group: 'rhyming', blurb: 'Sing-song couplets for children who deserve better.', lines: nursery.lines, stanzas: nursery.stanzas },
  rap: { name: 'Rap verse', group: 'rhyming', blurb: 'Eight bars of couplets. The poet would like you to drop a beat.', lines: rap.lines, stanzas: rap.stanzas },
  monorhyme: { name: 'Monorhyme', group: 'rhyming', blurb: 'Every line rhymes with every other line. Every. Single. One.', lines: Array.from({ length: 8 }, () => L(8, 'A')), stanzas: [4, 4] },
  epic: { name: 'Epic (abridged)', group: 'rhyming', blurb: 'An invocation of the Muse and ten lines of heroic nonsense. The director’s cut was longer.', lines: epic.lines, stanzas: epic.stanzas },

  // Sonnets and stanzas
  sonnet: {
    name: 'Shakespearean sonnet', group: 'stanzas', blurb: 'Fourteen lines, ABAB CDCD EFEF GG. The Bard is not consulted.',
    lines: [L(10, 'A'), L(10, 'B'), L(10, 'A'), L(10, 'B'), L(10, 'C'), L(10, 'D'), L(10, 'C'), L(10, 'D'), L(10, 'E'), L(10, 'F'), L(10, 'E'), L(10, 'F'), L(10, 'G', { pool: 'sonnetTurn' }), L(10, 'G')],
    stanzas: [4, 4, 4, 2],
  },
  petrarchan: {
    name: 'Petrarchan sonnet', group: 'stanzas', blurb: 'Fourteen lines, ABBAABBA CDECDE, with a dramatic turn toward nothing.',
    lines: [L(10, 'A'), L(10, 'B'), L(10, 'B'), L(10, 'A'), L(10, 'A'), L(10, 'B'), L(10, 'B'), L(10, 'A'), L(10, 'C'), L(10, 'D'), L(10, 'E'), L(10, 'C'), L(10, 'D'), L(10, 'E')],
    stanzas: [4, 4, 3, 3],
  },
  spenserianSonnet: {
    name: 'Spenserian sonnet', group: 'stanzas', blurb: 'Fourteen interlocking lines, ABAB BCBC CDCD EE. The rhymes hold hands.',
    lines: [L(10, 'A'), L(10, 'B'), L(10, 'A'), L(10, 'B'), L(10, 'B'), L(10, 'C'), L(10, 'B'), L(10, 'C'), L(10, 'C'), L(10, 'D'), L(10, 'C'), L(10, 'D'), L(10, 'E', { pool: 'sonnetTurn' }), L(10, 'E')],
    stanzas: [4, 4, 4, 2],
  },
  terzaRima: { name: 'Terza rima', group: 'stanzas', blurb: 'Linked tercets, ABA BCB CDC DED EE, as used by Dante on a much better day.', lines: terzaRima.lines, stanzas: terzaRima.stanzas },
  ottavaRima: { name: 'Ottava rima', group: 'stanzas', blurb: 'Eight lines, ABABABCC, building to a couplet that lands with a thud.', lines: [L(10, 'A'), L(10, 'B'), L(10, 'A'), L(10, 'B'), L(10, 'A'), L(10, 'B'), L(10, 'C'), L(10, 'C')], stanzas: [8] },
  rhymeRoyal: { name: 'Rhyme royal', group: 'stanzas', blurb: 'Seven stately lines, ABABBCC. Royal, as in a royal mess.', lines: [L(10, 'A'), L(10, 'B'), L(10, 'A'), L(10, 'B'), L(10, 'B'), L(10, 'C'), L(10, 'C')], stanzas: [7] },
  spenserian: {
    name: 'Spenserian stanza', group: 'stanzas', blurb: 'Nine lines, ABABBCBCC, ending on one extra-long line for no reason.',
    lines: [L(10, 'A'), L(10, 'B'), L(10, 'A'), L(10, 'B'), L(10, 'B'), L(10, 'C'), L(10, 'B'), L(10, 'C'), L(12, 'C')],
    stanzas: [9],
  },
  ode: { name: 'Ode', group: 'stanzas', blurb: 'Three stanzas of breathless praise for something that did not ask for it.', lines: ode.lines, stanzas: ode.stanzas },
  elegy: { name: 'Elegy', group: 'stanzas', blurb: 'A mournful farewell in three quatrains. Tissues not included.', lines: elegy.lines, stanzas: elegy.stanzas },

  // Refrains and repeats
  villanelle: {
    name: 'Villanelle', group: 'refrains', blurb: 'Nineteen lines and two refrains that will not leave you alone.',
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
  triolet: {
    name: 'Triolet', group: 'refrains', blurb: 'Eight lines, with the first two repeated between them. Catchy, like a cold.',
    lines: [L(8, 'A', { refrain: 1 }), L(8, 'B', { refrain: 2 }), L(8, 'A'), L(8, 'A', { refrain: 1 }), L(8, 'A'), L(8, 'B'), L(8, 'A', { refrain: 1 }), L(8, 'B', { refrain: 2 })],
    stanzas: [8],
  },
  rondeau: {
    name: 'Rondeau', group: 'refrains', blurb: 'Fifteen lines on two rhymes, with the opening words returning as a refrain.',
    lines: [
      L(8, 'A'), L(8, 'A'), L(8, 'B'), L(8, 'B'), L(8, 'A'),
      L(8, 'A'), L(8, 'A'), L(8, 'B'), L(4, null, { echo: 'opening' }),
      L(8, 'A'), L(8, 'A'), L(8, 'B'), L(8, 'B'), L(8, 'A'), L(4, null, { echo: 'opening' }),
    ],
    stanzas: [5, 4, 6],
  },
  pantoum: { name: 'Pantoum', group: 'refrains', blurb: 'Lines two and four of each stanza come back as lines one and three of the next. Déjà vu, rhymed.', lines: pantoum.lines, stanzas: pantoum.stanzas },
  kyrielle: { name: 'Kyrielle', group: 'refrains', blurb: 'Rhyming quatrains that all end on the same refrain, like a chant at a very small parade.', lines: kyrielle.lines, stanzas: kyrielle.stanzas },
  ballade: { name: 'Ballade', group: 'refrains', blurb: 'Three eight-line stanzas and a short envoi, all ending on one refrain. Not a ballad.', lines: ballade.lines, stanzas: ballade.stanzas },
  ghazal: { name: 'Ghazal', group: 'refrains', blurb: 'Couplets that all end on the same word, with the poet naming themself at the end.', lines: ghazal.lines, stanzas: ghazal.stanzas },
  sestina: { name: 'Sestina', group: 'refrains', blurb: 'Six end words shuffled through six stanzas and an envoi. Thirty-nine lines of obsession.', lines: sestina.lines, stanzas: sestina.stanzas },

  // No rules
  freeverse: { name: 'Free verse', group: 'free', style: 'free', blurb: 'No rules. No rhyme. No capital letters. Many feelings.', build: 'free' },
  custom: { name: 'Custom rhyme scheme', group: 'free', blurb: 'Pick your own rhyme scheme and line length.', build: 'custom' },
};

export const FORM_IDS = Object.keys(FORMS);

/** Lay out a poem's lines. Some forms are built fresh for each poem. */
export function layoutFor(form, options, rng, acrosticWord) {
  if (form.build === 'free') return freeVerseLayout(rng);
  if (form.build === 'custom') return schemeLayout(options.scheme, options.syllables);
  if (form.build === 'acrostic') {
    const letters = (acrosticWord || 'POEM').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 14).split('');
    return { lines: letters.map((letter) => L(9, null, { letter })), stanzas: [letters.length] };
  }
  return { lines: form.lines, stanzas: form.stanzas };
}

/** Free verse is laid out fresh each time. */
export function freeVerseLayout(rng) {
  const lines = [];
  const sizes = [];
  const stanzaCount = rng.int(2, 3);
  for (let s = 0; s < stanzaCount; s++) {
    const n = rng.int(3, 5);
    sizes.push(n);
    for (let i = 0; i < n; i++) lines.push(L(rng.pick([2, 3, 4, 5, 6, 7, 9, 12])));
  }
  return { lines, stanzas: sizes };
}
