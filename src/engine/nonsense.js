// The nonsense-word library: made-up words that sound like they could be English.
//
// Five families, so the gibberish has range:
//   curated   hand-made coinages, the poet's personal favourites
//   latinate  pompous pseudo-Latin: prefix + root + suffix ("magniflummiferous")
//   gurgle    wet, gurgly sound words ("splorbling", "glumpet")
//   compound  overwrought English mash-ups ("gloomtrumpet", "custard-sodden")
//   whimsy    bouncy invented syllables ("frabbledy", "wizzocks")
//
// The builders combine tens of thousands of words, every one checked so it is not a
// real dictionary word and never spells anything rude. Words come back in the same
// shape as the lexicon's theme vocabulary, so the engine can drop them into any slot.

import { pluralize, thirdPerson, pastTense, presentParticiple } from './inflect.js';
import { isProfane } from './profanity.js';

// ---------------------------------------------------------------------------
// Curated coinages

export const CURATED = {
  nouns: [
    'glorbulation', 'squelchington', 'mumbleflap', 'frumplehorn', 'blistercrump', 'wobblesquonk',
    'gravelmuffin', 'splurdinance', 'thrumbleplatz', 'crumpetude', 'boggledash', 'twiddlesnout',
    'snorfleguck', 'dribbleshanks', 'quagmirth', 'gromplenook', 'blathersnoot', 'marmalurch',
    'puddlethrob', 'grizzlewump', 'sporkulence', 'wafflegrist', 'kerplunderment', 'flummoxity',
    'splendiferance', 'grumptitude', 'quibblesnatch', 'drizzlewick', 'fumblequenk', 'glumpet',
    'wheezlebottom', 'snarglepot', 'trumpelwhist', 'frogglemarsh', 'blunderquill', 'gobbleworth',
    'scrumbleton', 'plonkery', 'squibbledom', 'mopplewhisk', 'brumplegate', 'hurblenook',
    'gloopatorium', 'thwackle', 'skronkulus', 'flapdoodlery', 'wumpus', 'snickerwind',
    'clatterbunk', 'gurglewort', 'snoozlepuff', 'quonkerton', 'bramblegrot', 'fizzlemonger',
    'grubbleskein', 'whimpergrove', 'dolorosity', 'lugubrance', 'morosium', 'woebeggary',
    'plinkerwhorl', 'drabblemoss', 'crinklewaft', 'mufflegrunt', 'scrofflenip', 'blorbington',
    'gargletoft', 'squashbuckle', 'frizzlebeard', 'tumblecrust', 'wimblewick', 'glumbridge',
    'splotchkin', 'dunderwhelk', 'frothingale', 'grimbleshaw', 'mudgekin', 'pumpernoodle',
    'sloshery', 'wobblethorpe', 'crumbsnark', 'nobblewhit', 'plumpkinade', 'snickerwold',
    'thundermumble', 'yawnderlust', 'zibberwhack', 'quizzlenook', 'bumblefrost', 'sorrowpoof',
    'gloamwhistle', 'crepusculade', 'perambulance', 'flibbertude', 'grandiloquay', 'bombastery',
    'vociferama', 'pontificle', 'convolutia', 'magnifrumption', 'splendorama', 'turgidity-pie',
  ].filter((w) => /^[a-z]+$/.test(w) && !isProfane(w)),
  adjs: [
    'glumptious', 'sprockulent', 'flibberous', 'squonkish', 'gurgulous', 'brindlesome',
    'plumpsodden', 'thrumptuous', 'blorbulent', 'wimbly', 'frothsome', 'grumbulous',
    'snivelific', 'quagulent', 'splurdish', 'wobblish', 'crumpetous', 'glimmerous',
    'dolorific', 'moroseful', 'lugubrish', 'mournsome', 'gloomacious', 'woebrious',
    'fizzlesome', 'squelchy', 'grumplish', 'snortiferous', 'blunderous', 'snozzled',
    'frumptuous', 'garglish', 'quibbulous', 'drizzlous', 'thwumpy', 'splendulous',
    'magnificulent', 'bombastical', 'grandiferous', 'pontifical', 'flapdoodled', 'wumpish',
    'kerflummoxed', 'skronky', 'globulous', 'mudgeful', 'puddlish', 'wheezular',
    'gloopy', 'trundlesome', 'muffled-up', 'crinkulous', 'snickerish', 'glumbersome',
    'blithersome', 'snorgulous', 'fumbletastic', 'whimperous', 'gristulent', 'sorrowsodden',
    'tremblicious', 'clatterous', 'boggled', 'scrumptulous', 'sploshy', 'frizzled',
    'plonkish', 'squibbly', 'thunderish', 'yawnful', 'zibberous', 'quizzical-ish',
    'nobbled', 'drabulous', 'frothingly', 'grimbly', 'brumptious', 'hurbly',
    'flabbergustic', 'gargantulous', 'perambulous', 'crepuscular-ish', 'vociferant', 'ululous',
  ].filter((w) => /^[a-z]+$/.test(w) && !isProfane(w)),
  verbs: [
    'squelchify', 'gromble', 'fribbulate', 'splorch', 'thwumble', 'quorble', 'snizzle',
    'grandiloquate', 'flump', 'perambumble', 'wobbulate', 'glomph', 'skronch', 'frizzicate',
    'bloviculate', 'plomp', 'trumplify', 'sploddle', 'crumplificate', 'snorgle', 'blunderate',
    'glorbify', 'mumblify', 'drizzle-dance', 'quibbulate', 'gurgitate', 'wheezle', 'flapdoodle',
    'kerplunk', 'splurdle', 'grumptify', 'snortle', 'fumblicate', 'gloopify', 'thrummle',
    'clatterbash', 'boggle-hop', 'whimpify', 'dolorate', 'lugubrate', 'magnificate', 'bombasticate',
    'pontificate-ish', 'vociferize', 'ululate-ish', 'crinklify', 'frothulate', 'scrumble',
    'plonkify', 'squibble', 'gargle-weep', 'snickerate', 'zibber', 'nobble', 'hurble', 'brumple',
  ].filter((w) => /^[a-z]+$/.test(w) && !isProfane(w)),
};

// ---------------------------------------------------------------------------
// Builders

const LATIN = {
  prefixes: [
    'circum', 'trans', 'hyper', 'super', 'sub', 'magni', 'omni', 'grandi', 'splendi', 'quadri',
    'ultra', 'pseudo', 'proto', 'archi', 'flori', 'lugubri', 'sesqui', 'pulchri', 'vermi', 'verbo',
    'maxi', 'glori', 'multi', 'pan', 'peri', 'retro', 'infra', 'inter', 'contra', 'pre', 'pro',
    'per', 'meso', 'mega', 'pluri', 'semi', 'quasi', 'extra', 'obli', 'ambi',
  ],
  roots: [
    'flumm', 'frag', 'glor', 'splend', 'lumin', 'crepusc', 'perambul', 'obfusc', 'galumph', 'tremend',
    'magnific', 'bombast', 'vocifer', 'pontific', 'convol', 'discomb', 'flabberg', 'scrumpt', 'rapscall', 'persnick',
    'cantank', 'kerfuff', 'quint', 'lugubr', 'turg', 'pellucid', 'fulmin', 'tintinnab', 'susurr', 'mellifl',
    'crepit', 'vermicul', 'obstreper', 'flagit', 'sesquiped', 'borbor', 'grandil', 'ebull', 'effulg', 'oscul',
    'cachinn', 'defenestr', 'floccin', 'gargant', 'tergivers', 'snorgl', 'blund', 'gromp', 'frump', 'quagm',
    'splurd', 'glomb', 'wobbl', 'thrumb', 'crumpl', 'drizzl', 'mumbl', 'fizzl', 'squelch', 'blath',
  ],
  adj: ['ificent', 'iferous', 'escent', 'ulous', 'aceous', 'acious', 'orious', 'itudinous', 'iloquent', 'ulent', 'inous', 'aginous', 'iform', 'acular', 'ific', 'ious', 'istic', 'iginous', 'atory', 'ivorous'],
  noun: ['escence', 'iferation', 'osity', 'ulation', 'itude', 'ence', 'ancy', 'arium', 'orium', 'ation', 'ology', 'ificence', 'acity', 'eity', 'itudinarium', 'imony', 'ulence', 'ectomy', 'iasis', 'ometry'],
  verb: ['ificate', 'ulate', 'esce', 'ify', 'icate', 'iferate', 'orize', 'ate', 'iculate', 'inate'],
};

const GURGLE = {
  onsets: ['gl', 'gr', 'bl', 'br', 'fl', 'fr', 'sn', 'squ', 'spl', 'scr', 'thr', 'shl', 'gn', 'pl', 'sl', 'wh', 'zw', 'qu', 'dr', 'sk', 'bw', 'gw', 'fw', 'sm', 'schl', 'pr', 'tw', 'kl', 'chr', 'sp'],
  vowels: ['u', 'o', 'a', 'i', 'e', 'oo', 'ee', 'ou', 'au', 'oi', 'oa'],
  codas: ['b', 'g', 'm', 'mp', 'nk', 'rg', 'lp', 'rb', 'dd', 'zz', 'ff', 'gg', 'bb', 'rk', 'sh', 'tch', 'nch', 'lch', 'mb', 'rp', 'ng', 'sp', 'nd', 'rd', 'lb', 'mph'],
  noun: ['le', 'let', 'ling', 'kin', 'ock', 'et', 'ery', 'ington', 'ums', 'wort', 'swaddle', 'muffin', 'oon', 'ette', 'ster', 'nik'],
  adj: ['ly', 'y', 'ous', 'ish', 'ulous', 'some', 'ful', 'ular', 'erous', 'tastic', 'ent'],
  verb: ['le', 'er', 'en', 'ify', 'inate', 'ulate', 'erize'],
};

const COMPOUND = {
  first: [
    'moon', 'gloom', 'sorrow', 'thunder', 'velvet', 'puddle', 'pickle', 'grumble', 'whisker', 'custard',
    'tremble', 'crumpet', 'marble', 'doom', 'feather', 'wobble', 'splendor', 'gravy', 'turnip', 'lament',
    'blister', 'trumpet', 'soggy', 'biscuit', 'pudding', 'weasel', 'drizzle', 'lantern', 'mildew', 'kettle',
    'gristle', 'cabbage', 'nebula', 'woe', 'tangle', 'quiver', 'pumpkin', 'bramble', 'oyster', 'sponge',
  ],
  noun: [
    'whistle', 'muffin', 'wallop', 'splatter', 'fumble', 'trousers', 'monger', 'wort', 'nugget', 'swaddle',
    'plop', 'bucket', 'thimble', 'clatter', 'sludge', 'flagon', 'wimple', 'noodle', 'twaddle', 'gurgle',
    'blunder', 'crumble', 'dumpling', 'fiddle', 'goblet', 'hiccup', 'jostle', 'kerfuffle', 'lozenge', 'mangle',
    'nostril', 'parsnip', 'quagmire', 'rumble', 'snorkel', 'tankard', 'umbrage', 'waffle', 'yodel', 'zither',
  ],
  adj: ['sodden', 'struck', 'ridden', 'bound', 'ish', 'ful', 'some', 'wise', 'proof', 'laden', 'drenched', 'addled', 'besotted', 'flavoured'],
  verb: ['wallop', 'fumble', 'splatter', 'trundle', 'gargle', 'hobble', 'mangle', 'jostle', 'yodel', 'snorkel', 'waffle', 'dribble', 'tumble', 'wheedle'],
};

const WHIMSY = {
  heads: ['fr', 'gl', 'sn', 'bl', 'wh', 'z', 'qu', 'sk', 'pl', 'tw', 'cr', 'dr', 'fl', 'gr', 'sm', 'sp', 'br', 'j', 'k', 'v', 'w', 'b', 'p', 'm', 'h'],
  vowels: ['a', 'e', 'i', 'o', 'u', 'oo', 'ee', 'ai', 'ow'],
  middles: ['bb', 'zz', 'dd', 'gg', 'pp', 'mbl', 'ndl', 'ckl', 'ffl', 'ttl', 'rb', 'rl', 'nk', 'mp', 'sp', 'lp'],
  noun: ['ock', 'ocks', 'et', 'kin', 'oo', 'um', 'ery', 'icus', 'ottle', 'ifer'],
  adj: ['y', 'edy', 'ous', 'ish', 'ly', 'some', 'erous', 'ant'],
  verb: ['le', 'er', 'ate', 'ize', 'en'],
};

/** How many distinct words the library can make, before the dictionary and swear checks. */
export function librarySize() {
  const latin = LATIN.prefixes.length * LATIN.roots.length * (LATIN.adj.length + LATIN.noun.length + LATIN.verb.length)
    + LATIN.roots.length * (LATIN.adj.length + LATIN.noun.length + LATIN.verb.length);
  const gurgle = GURGLE.onsets.length * GURGLE.vowels.length * GURGLE.codas.length * (GURGLE.noun.length + GURGLE.adj.length + GURGLE.verb.length);
  const compound = COMPOUND.first.length * (COMPOUND.noun.length + COMPOUND.adj.length + COMPOUND.verb.length);
  const whimsy = WHIMSY.heads.length * WHIMSY.vowels.length * WHIMSY.middles.length * (WHIMSY.noun.length + WHIMSY.adj.length + WHIMSY.verb.length);
  const curated = CURATED.nouns.length + CURATED.adjs.length + CURATED.verbs.length;
  return { curated, latinate: latin, gurgle, compound, whimsy, total: curated + latin + gurgle + compound + whimsy };
}

const POS_KEY = { noun: 'nouns', adj: 'adjs', verb: 'verbs' };

// Glue two pieces together without tripping over doubled or clashing letters.
function join(a, b) {
  if (/[bdkfpt]l$/.test(a) && b.startsWith('l')) return a + b.slice(1);
  if (/[aeiou]$/.test(a) && /^[aeiou]/.test(b)) return a.slice(0, -1) + b;
  if (/(.)\1$/.test(a) && b[0] === a.slice(-1)) return a + b.slice(1);
  if (a.endsWith('e') && /^[aeiouy]/.test(b)) return a.slice(0, -1) + b;
  return a + b;
}

// A doubled consonant reads oddly after a long vowel ("gloozzle") or before another
// consonant ("glubbmuffin"), so keep just one of the pair there.
function tidyCoda(coda, vowel, ending) {
  if (!/^(.)\1$/.test(coda)) return coda;
  if (vowel.length > 1 || !/^[aeiouy]/.test(ending)) return coda[0];
  return coda;
}

const BUILDERS = {
  curated: (rng, pos) => rng.pick(CURATED[POS_KEY[pos]]),
  latinate: (rng, pos) => {
    const root = rng.pick(LATIN.roots);
    const stem = rng.chance(0.7) ? join(rng.pick(LATIN.prefixes), root) : root;
    return join(stem, rng.pick(LATIN[pos]));
  },
  gurgle: (rng, pos) => {
    const vowel = rng.pick(GURGLE.vowels);
    const end = rng.pick(GURGLE[pos]);
    return join(rng.pick(GURGLE.onsets) + vowel + tidyCoda(rng.pick(GURGLE.codas), vowel, end), end);
  },
  compound: (rng, pos) => {
    const first = rng.pick(COMPOUND.first);
    if (pos === 'noun') return first + rng.pick(COMPOUND.noun);
    if (pos === 'verb') return first + rng.pick(COMPOUND.verb);
    return join(first, rng.pick(COMPOUND.adj));
  },
  whimsy: (rng, pos) => {
    const vowel = rng.pick(WHIMSY.vowels);
    const end = rng.pick(WHIMSY[pos]);
    return join(rng.pick(WHIMSY.heads) + vowel + tidyCoda(rng.pick(WHIMSY.middles), vowel, end), end);
  },
};

export const FAMILIES = Object.keys(BUILDERS);

/**
 * Coin one nonsense word.
 * @param rng      a seeded rng from rng.js
 * @param pos      'noun' | 'adj' | 'verb'
 * @param options  isReal(word) to reject real dictionary words; family to force a family;
 *                 grand (0-1) to lean towards the pompous families.
 * @returns an entry shaped like the theme vocabulary: { word, plural } for nouns,
 *          { word } for adjectives, { word, s, ed, ing } for verbs. Plus family.
 */
export function coinWord(rng, pos = 'noun', { isReal = () => false, family = null, grand = 0.5 } = {}) {
  const weights = [
    { value: 'curated', weight: 3 },
    { value: 'latinate', weight: 2 + 4 * grand },
    { value: 'gurgle', weight: 3 },
    { value: 'compound', weight: 2 },
    { value: 'whimsy', weight: 3 - 2 * grand },
  ];
  let word = null;
  let fam = family;
  for (let tries = 0; tries < 30 && !word; tries++) {
    fam = family ?? rng.weighted(weights);
    const w = BUILDERS[fam](rng, pos);
    if (!/^[a-z]{4,22}$/.test(w) || isProfane(w) || (fam !== 'curated' && isReal(w))) continue;
    word = w;
  }
  if (!word) {
    fam = 'curated';
    word = rng.pick(CURATED[POS_KEY[pos]]);
  }
  if (pos === 'noun') return { word, plural: pluralize(word), family: fam };
  if (pos === 'verb') return { word, s: thirdPerson(word), ed: pastTense(word), ing: presentParticiple(word), family: fam };
  return { word, family: fam };
}
