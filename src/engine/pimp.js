// "Pimp my poem": voices that rewrite a finished poem, and extras that decorate it.
// Everything here is seeded, so a share link reproduces the same decorations.

export const VOICES = {
  none: { label: 'Plain (as written)' },
  bard: { label: 'The Bard', blurb: 'Thee, thou, doth and forsooth.' },
  pirate: { label: 'Pirate', blurb: 'Arr. Ye be warned.' },
  yoda: { label: 'Backwards sage', blurb: 'Inverted, the lines are. Hmm.' },
  cowboy: { label: 'Cowboy', blurb: 'Yonder, partner. I reckon.' },
  robot: { label: 'Robot', blurb: 'BEEP. FEELINGS.EXE HAS STOPPED.' },
  corporate: { label: 'Corporate', blurb: 'Per my last email, let us circle back.' },
  genz: { label: 'Gen Z', blurb: 'No cap, this poem is giving poem.' },
  goth: { label: 'Goth', blurb: 'everything is dark. even this.' },
  totally: { label: 'Like, totally', blurb: 'Literally the most poem ever.' },
};

export const EXTRAS = {
  emoji: { label: 'Emoji sprinkles' },
  alliteration: { label: 'Alliteration attack', engine: true },
  thesaurus: { label: 'Thesaurus overdose', engine: true },
  autocorrect: { label: 'Autocorrect fails' },
  dramatic: { label: 'Dramatic pauses' },
  shout: { label: 'SHOUT IT' },
  epigraph: { label: 'Pretentious epigraph' },
  dedication: { label: 'Dedication' },
  moral: { label: 'Moral of the story' },
  award: { label: 'Fake award' },
};

export const EXTRA_IDS = Object.keys(EXTRAS);
export const VOICE_IDS = Object.keys(VOICES);

// ---------------------------------------------------------------------------
// Word-level helpers

const keepCase = (from, to) => {
  if (from === from.toUpperCase() && from.length > 1) return to.toUpperCase();
  if (from[0] === from[0].toUpperCase()) return to[0].toUpperCase() + to.slice(1);
  return to;
};

function swapWords(line, table) {
  return line.replace(/\b[A-Za-z']+\b/g, (w) => {
    const to = table[w.toLowerCase()];
    return to === undefined ? w : keepCase(w, to);
  });
}

const ing = (line) => line.replace(/\b([A-Za-z]{3,})ing\b/g, "$1in'");

// ---------------------------------------------------------------------------
// Voices

const BARD = { you: 'thou', your: 'thy', yours: 'thine', are: 'art', has: 'hath', does: 'doth', "it's": "'tis", before: 'ere', often: 'oft', maybe: 'perchance', yes: 'aye', no: 'nay', over: "o'er", never: "ne'er", even: "e'en" };
const PIRATE = { you: 'ye', your: 'yer', my: 'me', is: 'be', are: 'be', the: "th'", yes: 'aye', hello: 'ahoy', friend: 'matey', friends: 'hearties', money: 'doubloons', stop: 'avast', of: "o'" };
const COWBOY = { you: 'ya', your: 'yer', yes: 'yep', no: 'nope', friend: 'partner', going: "fixin'", them: "'em", "isn't": "ain't" };
const CORPORATE_PREFIX = ['Per my last email,', 'Going forward,', 'Quick sync:', 'Just looping in:', 'As discussed,', 'At the end of the day,'];
const CORPORATE_SUFFIX = ["let's circle back", '(action item)', 'moving the needle', 'per the roadmap', 'low-hanging fruit', 'let’s take this offline'];
const GENZ = ['fr', 'no cap', 'lowkey', "it's giving", 'slay', 'bestie', 'ate', 'and I oop', 'the vibes', 'deadass'];
const GOTH = ['in the darkness', 'like my soul', 'into the void', 'forever', 'and no one understands', 'beneath the black moon'];
const TOTALLY = ['like,', 'totally', 'literally', 'so', 'actually', 'basically'];

function voiceLine(voice, line, i, rng, ctx) {
  switch (voice) {
    case 'bard': {
      let out = swapWords(line, BARD);
      for (const [s, eth] of ctx.ethForms) out = out.replace(new RegExp(`\\b${s}\\b`, 'g'), eth);
      if (i === 0 && rng.chance(0.6)) out = `Forsooth, ${lower(out)}`;
      return out;
    }
    case 'pirate': {
      let out = ing(swapWords(line, PIRATE));
      if (rng.chance(0.35)) out = out.replace(/[.,!?;:—\s]*$/, (p) => `, arr${p.trim().replace(/[,;:—]/g, '') || '!'}`);
      if (rng.chance(0.15)) out = `Yo-ho, ${lower(out)}`;
      return out;
    }
    case 'cowboy': {
      let out = ing(swapWords(line, COWBOY));
      if (rng.chance(0.3) && !/^(who|whose|and|or|but|in|with|like)\b/i.test(out)) out = `I reckon ${lower(out)}`;
      out = out.replace(/\bover there\b/gi, 'over yonder');
      if (rng.chance(0.25)) out = out.replace(/[.,!?;:—\s]*$/, (p) => `, partner${p.trim().replace(/[,;:—]/g, '')}`);
      return out;
    }
    case 'yoda': {
      const words = line.replace(/[.,!?;:—\s]+$/, '').split(' ');
      if (words.length < 4 || i % 2 === 1) return line;
      const cut = Math.ceil(words.length / 2);
      const front = words.slice(cut).join(' ');
      const back = words.slice(0, cut).join(' ').replace(/[,;:—]+$/, '');
      return `${cap(front)}, ${lower(back)}${rng.pick([' it is', ', hmm', ' they do', ', yes'])}.`;
    }
    case 'robot': {
      let out = line.toUpperCase();
      if (rng.chance(0.4)) out += ` ${rng.pick(['[BEEP]', '[BOOP]', '[PROCESSING]', '[ERROR 404: FEELING NOT FOUND]', '[WHIRR]'])}`;
      return out;
    }
    case 'corporate': {
      let out = line;
      if (rng.chance(0.3)) out = `${rng.pick(CORPORATE_PREFIX)} ${lower(out)}`;
      if (rng.chance(0.3)) out = out.replace(/[.,!?;:—\s]*$/, (p) => `, ${rng.pick(CORPORATE_SUFFIX)}${p.trim().replace(/[,;:—]/g, '')}`);
      return out.replace(/\blove\b/gi, 'synergy').replace(/\bheart\b/gi, 'core competency');
    }
    case 'genz': {
      let out = line.toLowerCase().replace(/[.!;:—\s]+$/, '');
      if (rng.chance(0.5)) out += ` ${rng.pick(GENZ)}`;
      if (rng.chance(0.15)) out += ' 💀';
      return out;
    }
    case 'goth': {
      let out = line.toLowerCase().replace(/[.!,;:—\s]*$/, '');
      if (rng.chance(0.35)) out += ` ${rng.pick(GOTH)}`;
      return `${out}...`;
    }
    case 'totally': {
      const words = line.split(' ');
      if (words.length > 3 && rng.chance(0.6)) words.splice(rng.int(1, words.length - 2), 0, rng.pick(TOTALLY));
      let out = words.join(' ');
      if (rng.chance(0.25)) out = out.replace(/[.,!?;:—\s]*$/, ', or whatever.');
      return out;
    }
    default:
      return line;
  }
}

function voiceTitle(voice, title) {
  switch (voice) {
    case 'bard': return `${title}: A Most Excellent Verse`;
    case 'pirate': return `Arr! ${title}`;
    case 'robot': return `${title.toUpperCase().replace(/\s+/g, '_')}.TXT`;
    case 'corporate': return `${title} (Q3 Deliverable)`;
    case 'genz': return `${title.toLowerCase()} (real)`;
    case 'goth': return title.toLowerCase();
    case 'totally': return `${title}, Literally`;
    case 'cowboy': return `${title}, Partner`;
    case 'yoda': return `${title}, This Is`;
    default: return title;
  }
}

// ---------------------------------------------------------------------------
// Extras

const EMOJI = {
  heart: '❤️', love: '💘', kiss: '💋', rose: '🌹', moon: '🌙', sun: '☀️', star: '⭐', stars: '✨', cat: '🐈', kitten: '🐱',
  dog: '🐕', puppy: '🐶', bone: '🦴', fish: '🐟', whale: '🐋', octopus: '🐙', crab: '🦀', wave: '🌊', ocean: '🌊', sea: '🌊',
  ship: '🚢', boat: '⛵', anchor: '⚓', tree: '🌳', leaf: '🍃', flower: '🌸', tulip: '🌷', sunflower: '🌻', mushroom: '🍄',
  rain: '🌧️', snow: '❄️', snowflake: '❄️', snowman: '☃️', storm: '⛈️', thunder: '⚡', lightning: '⚡', cloud: '☁️', rainbow: '🌈',
  fire: '🔥', flame: '🔥', pizza: '🍕', taco: '🌮', burrito: '🌯', donut: '🍩', cake: '🍰', cupcake: '🧁', cookie: '🍪',
  coffee: '☕', tea: '🍵', latte: '☕', mug: '☕', cheese: '🧀', bread: '🍞', apple: '🍎', banana: '🍌', pumpkin: '🎃',
  ghost: '👻', skeleton: '💀', bat: '🦇', witch: '🧙', zombie: '🧟', brain: '🧠', dragon: '🐉', castle: '🏰', sword: '⚔️',
  crown: '👑', wizard: '🧙', robot: '🤖', rocket: '🚀', planet: '🪐', alien: '👽', comet: '☄️', computer: '💻', laptop: '💻',
  phone: '📱', email: '📧', calendar: '📅', money: '💰', treasure: '💰', pirate: '🏴‍☠️', parrot: '🦜', dinosaur: '🦖', egg: '🥚',
  bird: '🐦', owl: '🦉', bee: '🐝', butterfly: '🦋', ant: '🐜', spider: '🕷️', bug: '🐛', snake: '🐍', frog: '🐸', monkey: '🐒',
  tiger: '🐅', lion: '🦁', cow: '🐄', pig: '🐖', chicken: '🐔', horse: '🐎', cactus: '🌵', guitar: '🎸', drum: '🥁', song: '🎵',
  music: '🎶', ball: '⚽', trophy: '🏆', present: '🎁', gift: '🎁', balloon: '🎈', party: '🎉', candle: '🕯️', tear: '😢', tears: '😭',
  ghosted: '👻', sleep: '😴', pillow: '🛌', bed: '🛏️', car: '🚗', train: '🚆', bus: '🚌', city: '🏙️', tent: '⛺', mountain: '⛰️',
  school: '🏫', book: '📚', pencil: '✏️', sock: '🧦', socks: '🧦', soap: '🧼', taxes: '🧾', receipt: '🧾', muscle: '💪', selfie: '🤳',
};

const EPIGRAPHS = [
  ['Not all who {V} are {A}.', 'a fortune cookie'],
  ['The {N} is mightier than the {N2}.', 'Socrates, probably'],
  ['To {V}, or not to {V}.', 'someone in a play, I think'],
  ['Live, laugh, {V}.', 'a decorative pillow'],
  ['Be the {N} you wish to see in the world.', 'a motivational poster'],
  ['I came, I saw, I {Ved}.', 'Julius Caesar (unconfirmed)'],
  ['Every {N} has a {A} lining.', 'my horoscope'],
  ['When life gives you {Ns}, {V}.', 'the back of a cereal box'],
  ['All you need is {N}.', 'a refrigerator magnet'],
];

const MORALS = [
  'The moral: never {V} a {A} {N}.',
  'The moral of the story is: {Ns} are {A}.',
  'And the lesson here is simple: {V}.',
  'Moral: always bring a {N}.',
  'In conclusion, {Ns}.',
];

const DEDICATIONS = ['For {S}, who will never read this.', 'Dedicated to {S}. You know what you did.', 'For {S}, with love and mild confusion.', 'To {S}: this is your fault.'];

const AWARDS = [
  'Third Place, {Place} County Fair Poetry Contest',
  'Honorable Mention, the Refrigerator Poetry Society',
  'Winner: Most Improved (Least)',
  'As featured on a coffee mug',
  'Shortlisted for the Golden Quill (Participation)',
  'Official Poem of the {Place} Laundromat',
  'Nominated: Best Use of the Word “Moist”',
  'Read aloud at a wedding. Once.',
];
const PLACES = ['Greater Pickleton', 'Lower Muddington', 'North Sockbury', 'East Yawnfield', 'Puddleby', 'Grumbleton'];

const TYPOS = [
  [/\blove\b/i, 'lice'], [/\bheart\b/i, 'hearth'], [/\bsoul\b/i, 'soup'], [/\bmoon\b/i, 'moose'],
  [/\bkiss\b/i, 'kids'], [/\bstar\b/i, 'stair'], [/\bdream\b/i, 'dram'],
  [/\bthere\b/i, 'their'], [/\byour\b/i, "you're"], [/\bits\b/i, "it's"], [/\bsea\b/i, 'see'],
];

function autocorrect(line, rng) {
  for (const [re, to] of rng.shuffle(TYPOS)) {
    if (re.test(line)) return line.replace(re, (m) => keepCase(m, to));
  }
  const words = line.split(' ');
  const i = rng.int(0, words.length - 1);
  const w = words[i];
  if (w.length > 4) {
    const k = rng.int(1, w.length - 3);
    words[i] = w.slice(0, k) + w[k + 1] + w[k] + w.slice(k + 2);
  } else {
    words.splice(i, 0, w); // the the
  }
  return words.join(' ');
}

function dramatic(line, rng) {
  const words = line.split(' ');
  if (words.length > 3 && rng.chance(0.5)) {
    const i = rng.int(1, words.length - 2);
    words[i] = `${words[i].replace(/[,;:]$/, '')}...`;
    return words.join(' ');
  }
  if (rng.chance(0.4)) return line.replace(/[.,!?]*$/, ' —');
  return line;
}

/**
 * Apply a voice and extras to a generated poem. `fill` fills a template using
 * the poem's own vocabulary so epigraphs and morals stay on theme.
 */
export function pimpPoem(poem, { voice = 'none', extras = [] }, rng, fill, ctx) {
  const has = (x) => extras.includes(x);
  let stanzas = poem.stanzas.map((s) => s.slice());
  let title = poem.title;
  const front = [];
  const back = [];
  let index = 0;

  stanzas = stanzas.map((stanza) =>
    stanza.map((line) => {
      let out = line;
      const i = index++;
      if (voice !== 'none') out = voiceLine(voice, out, i, rng, ctx);
      if (has('dramatic') && rng.chance(0.4)) out = dramatic(out, rng);
      if (has('autocorrect') && rng.chance(0.3)) out = autocorrect(out, rng);
      if (has('emoji')) {
        out = out.replace(/\b([A-Za-z]+)\b/g, (w) => {
          const e = EMOJI[w.toLowerCase()];
          return e && rng.chance(0.7) ? `${w} ${e}` : w;
        });
      }
      if (has('shout')) out = out.toUpperCase().replace(/[.,;:—\s]*$/, '!');
      return out;
    }),
  );

  if (voice !== 'none') title = voiceTitle(voice, title);
  if (has('shout')) title = `${title.toUpperCase()}!!!`;
  if (has('epigraph')) {
    const [q, who] = rng.pick(EPIGRAPHS);
    front.push({ kind: 'epigraph', text: `“${fill(q)}”`, cite: `— ${who}` });
  }
  if (has('dedication')) front.push({ kind: 'dedication', text: fill(rng.pick(DEDICATIONS)) });
  if (has('moral')) back.push({ kind: 'moral', text: fill(rng.pick(MORALS)) });
  const award = has('award') ? rng.pick(AWARDS).replace('{Place}', rng.pick(PLACES)) : null;

  return { ...poem, title, stanzas, front, back, award };
}

const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const lower = (s) => (/^(I\b|O\b)/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));
