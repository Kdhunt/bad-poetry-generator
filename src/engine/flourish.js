// Titles, pen names, critics and footnotes.

export const BADNESS_LEVELS = [
  { level: 1, name: 'Mildly mediocre', hint: 'Follows the rules. Means well.' },
  { level: 2, name: 'Earnestly awful', hint: 'Clichés arrive. Hearts become things.' },
  { level: 3, name: 'Greeting-card grade', hint: 'Padding words, forced rhymes, a "doth" or two.' },
  { level: 4, name: 'Open-mic night', hint: 'Invented words, shouting, footnotes.' },
  { level: 5, name: 'Structurally unsound', hint: 'The poet has lost control of the poem.' },
  // Past the slider: only "Make it worse" goes this far.
  { level: 6, name: 'Galactically unsound', hint: 'Words the dictionary has never met.' },
  { level: 7, name: 'Interplanetary incident', hint: 'The neighbours have complained to the council.' },
  { level: 8, name: 'Hazard to passing ships', hint: 'Read aloud only in an emergency.' },
  { level: 9, name: 'Composed by committee', hint: 'Written on a planet where nobody has ears.' },
  { level: 10, name: 'The end of all poetry', hint: 'Nothing more can be done. Try “Make it better”.' },
];

export const TITLE_TEMPLATES = {
  any: [
    'The {A} {N}',
    '{N} (A Lament)',
    'Untitled ({A})',
    'Thoughts on {S} at 3 a.m.',
    '{S}, Probably',
    'On the {A} Nature of {Ns}',
    'Ode to My {N}, Who Never Wrote Back',
    'A {N} for {S}',
    'What the {N} Knew',
    'Reflections on a {A} {N}',
  ],
  haiku: ['{A} {N}', 'Haiku for {S}', '{N}, in Seventeen Syllables', 'Zen and the {A} {N}'],
  limerick: ['A Limerick Concerning {S}', 'The {N} from Nowhere', 'The Ballad of the {A} {N} (Abridged)'],
  roses: ['A Card for {S}', 'To {S}, With Love (Sort Of)', 'Roses Are Red: A Remix'],
  ballad: ['The Ballad of {S}', 'The Ballad of the {A} {N}', 'A Song of {Ns}'],
  sonnet: ['Sonnet {roman}: To {S}', 'Sonnet {roman}', 'Shall I Compare Thee to a {N}?'],
  petrarchan: ['Sonnet {roman}, After a Long Lunch', 'To {S}, in Fourteen Lines', 'A Petrarchan Sonnet About {Ns}'],
  villanelle: ['Do Not Go {A} into That {N}', 'Villanelle for {S}', 'The {N} Keeps Coming Back'],
  ode: ['Ode to {S}', 'Ode to a {A} {N}', 'An Ode, Unrequested, to {S}'],
  freeverse: ['{n}', 'untitled #{num}', 'the {N} is a metaphor', 'i am the {N}'],
  senryu: ['Things {P} Said', 'A Senryu About {P}', 'Office Haiku #{num}'],
  tanka: ['{A} {N}, Continued', 'Tanka for {S}'],
  cinquain: ['{N}', 'Five Lines on {S}'],
  fib: ['A Fibonacci {N}', '1, 1, 2, 3, {N}'],
  etheree: ['The Growing {N}', 'An Etheree, Expanding'],
  diamante: ['{N} and {N2}', 'A Diamond of {Ns}'],
  acrostic: ['An Acrostic for {S}', 'Read It Sideways'],
  clerihew: ['On {S}', 'A Clerihew Concerning {S}'],
  doubleDactyl: ['Higgledy {N}', 'A Double Dactyl for {S}'],
  epitaph: ['Epitaph for {S}', 'Here Lies a {N}'],
  couplets: ['Couplets Concerning {Ns}', 'An Essay on {N}, in Couplets'],
  quatrains: ['Quatrains for {S}', 'Three Verses About {Ns}'],
  nursery: ['Hey Diddle {N}', 'A Nursery Rhyme About {Ns}'],
  rap: ['{A} {N} Freestyle', 'Straight Outta {N}', 'The {N} Remix (feat. {S})'],
  monorhyme: ['One Rhyme for {S}', 'Monotony in {N}'],
  epic: ['The {N}iad', 'The Epic of {S}', 'Paradise {Ved}'],
  spenserianSonnet: ['Amoretti for {S}', 'Sonnet {roman}, Spenser Would Not Approve'],
  terzaRima: ['The {A} Comedy', 'Inferno, but {Ns}'],
  ottavaRima: ['Don {N}', 'An Octave of {Ns}'],
  rhymeRoyal: ['The {N} Royal', 'A Courtly {N}'],
  spenserian: ['The Faerie {N}', 'A Stanza Fit for {S}'],
  elegy: ['Elegy for {S}', 'Elegy Written in a {A} {N}'],
  triolet: ['Triolet for {S}', 'Eight Lines, Mostly the Same'],
  rondeau: ['Rondeau for {S}', 'In {A} {Ns}'],
  pantoum: ['Pantoum of the {N}', 'The {N}, Again'],
  kyrielle: ['A Kyrielle for {S}', 'The {N} Chant'],
  ballade: ['Ballade of the {A} {N}', 'Ballade for {S}'],
  ghazal: ['Ghazal of the {N}', 'Couplets for {S}'],
  sestina: ['Sestina of the {A} {N}', 'Six Words About {S}'],
  custom: ['A Poem in My Own Scheme', 'Freestyle {N}'],
};

export const TITLE_SUFFIXES = [
  ' (Revised 14 Times)',
  ' (Do Not Read Aloud)',
  ' (A Work in Progress)',
  ' (Part 1 of 9)',
  ': The Director’s Cut',
  ' (Explicit Feelings)',
];

const FIRST = ['Gerald', 'Prudence', 'Thaddeus', 'Mildred', 'Bartholomew', 'Esmerelda', 'Clive', 'Gwendolyn', 'Reginald', 'Dorcas', 'Percival', 'Winifred', 'Barnaby', 'Ophelia', 'Desmond', 'Hortense'];
const LAST = ['Quillfeather', 'Inkwell', 'Pennyworth', 'Lamplight', 'Moonsworth', 'Sonnetsby', 'Versewright', 'Rhymington', 'Bardsley', 'Stanzafield', 'Pentameter', 'Lyreworth'];
const CREDENTIALS = [
  'age 14¾',
  'self-published',
  'Poet Laureate of their group chat',
  'MFA (incomplete)',
  'award-adjacent',
  'twice rejected by a fortune cookie company',
  'writing under a pseudonym for legal reasons',
  'has read about half of a poem by Keats',
  'composed in the shower, transcribed from memory',
];

export function byline(rng, badness) {
  const name = `${rng.pick(FIRST)} ${String.fromCharCode(65 + rng.int(0, 25))}. ${rng.pick(LAST)}`;
  if (badness >= 2 && rng.chance(0.35 + badness * 0.1)) return `${name}, ${rng.pick(CREDENTIALS)}`;
  return name;
}

const QUOTES = [
  'I wept, though not for the reasons the poet intended.',
  'Bold. Brave. Please stop.',
  'The rhymes arrive like uninvited relatives.',
  'Technically, these are words.',
  'I have read it four times and I am still not okay.',
  'It made my cat leave the room.',
  'A triumph of confidence over ability.',
  'Somewhere, a thesaurus is filing a restraining order.',
  'Five stars for effort. None for anything else.',
  'The meter is less a rhythm than a suggestion.',
  'Every line is a choice. Most of them are the wrong one.',
  'Reading it felt like stepping on a Lego made of feelings.',
  'I can hear the poet nodding at their own reflection.',
  'This poem has the structural integrity of a wet napkin.',
  'Moving, in the sense that I moved away from it.',
  'It rhymes when it shouldn’t and doesn’t when it should.',
  'The poet clearly owns a beret.',
  'Not since the invention of the kazoo has art been so confidently loud.',
  'I would recite this at a funeral, specifically my own.',
  'It has everything: a beginning, a middle and regret.',
];

const CRITICS = [
  'The Quarterly Review of Regret',
  'a very tired English teacher',
  "the poet's mother (supportive)",
  'an anonymous open-mic attendee',
  'The Refrigerator Gazette',
  'a passing pigeon',
  'Literary Disasters Monthly',
  "the poet's former writing group",
  'someone who just wanted to buy coffee',
];

export function review(rng, badness) {
  const stars = Math.max(1, Math.min(5, 6 - badness + rng.int(-1, 0)));
  return { stars, quote: rng.pick(QUOTES), source: rng.pick(CRITICS) };
}

export function toRoman(n) {
  const map = [[50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let out = '';
  for (const [v, s] of map) while (n >= v) { out += s; n -= v; }
  return out;
}

const SMALL_WORDS = new Set(['a', 'an', 'the', 'and', 'or', 'of', 'to', 'in', 'on', 'at', 'for', 'by', 'with', 'into', 'from', 'but', 'is']);

export function titleCase(text) {
  const words = text.split(' ');
  return words
    .map((word, i) => {
      if (word.includes('.')) return word;
      const afterColon = i > 0 && /:$/.test(words[i - 1]);
      if (i > 0 && !afterColon && SMALL_WORDS.has(word.toLowerCase())) return word.toLowerCase();
      if (/^[a-z]/.test(word)) return word[0].toUpperCase() + word.slice(1);
      if (/^\(([a-z])/.test(word)) return '(' + word[1].toUpperCase() + word.slice(2);
      return word;
    })
    .join(' ');
}
