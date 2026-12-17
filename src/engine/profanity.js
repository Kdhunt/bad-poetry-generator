// A swear filter for everything the poet is allowed to say.
//
// The lexicon ships its own `offensive` list, but it misses things (a 2026 ode to
// outer space rhymed "motherfucker" with "sucker"). This filter runs over every word
// the engine loads, and over every word it invents, so nothing rude reaches a poem.
//
// Two kinds of entries:
// - ROOTS are caught anywhere inside a word ("bullshitter", "motherfucking").
//   Only roots that never appear inside innocent English words belong here.
// - EXACT words are caught only as whole words (with simple endings), because
//   they hide inside innocent ones: "ass" in "class", "cock" in "peacock",
//   "twat" in "saltwater", "tit" in "title", "shag" in "shaggy".

const ROOTS = [
  'fuck', 'shit', 'cunt', 'bitch', 'whore', 'slut', 'nigger', 'nigga', 'fagg',
  'wank', 'jizz', 'bollock', 'asshole', 'arsehole', 'dickhead', 'cocksuck', 'motherf',
  'bastard', 'porn', 'piss', 'goddam', 'dildo', 'blowjob', 'handjob', 'rimjob', 'clit',
  'skank', 'pussies', 'titty', 'titties', 'boobies', 'nazi',
  'retard', 'tranny', 'felch', 'queef', 'smegma', 'buttplug', 'buttsex',
];

const EXACT = [
  'ass', 'arse', 'butt', 'horny', 'rapist', 'rapists', 'cock', 'cocks', 'dick', 'dicks', 'tit', 'tits',
  'twat', 'twats', 'crap', 'crappy', 'crapper', 'damn', 'damnit', 'boob', 'boobs', 'pussy',
  'cum', 'cums', 'anal', 'anus', 'rape', 'raped', 'rapes', 'raping', 'sex', 'sexy', 'sexual',
  'nude', 'nudes', 'naked', 'bugger', 'git', 'coon', 'chink', 'kike', 'gook', 'dyke',
  'homo', 'jap', 'wop', 'dago', 'turd', 'turds', 'bum', 'bums', 'erection', 'orgasm', 'orgy',
  'shag', 'shagged', 'shagging', 'spunk', 'suicide',
];

const EXACT_SET = new Set(EXACT);
const ROOT_RE = new RegExp(ROOTS.join('|'));

/** Is this word, or a simple inflection of it, something the poet must never say? */
export function isProfane(word) {
  const w = String(word).toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return false;
  if (ROOT_RE.test(w)) return true;
  if (EXACT_SET.has(w)) return true;
  // Simple endings on the exact words: "dickish", "craps". Not "-er": "butter" is fine.
  for (const end of ['s', 'es', 'ish', 'ed', 'ing']) {
    if (w.endsWith(end) && EXACT_SET.has(w.slice(0, -end.length))) return true;
  }
  return false;
}

/** Does any word in this text trip the filter? */
export function hasProfanity(text) {
  return (String(text).match(/[A-Za-z]+/g) ?? []).some(isProfane);
}
