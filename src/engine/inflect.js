// Small, rule-based English inflection for the curated word lists.

const IRREGULAR_PLURALS = {
  mouse: 'mice', leaf: 'leaves', wolf: 'wolves', knife: 'knives', shelf: 'shelves',
  loaf: 'loaves', child: 'children', person: 'people', foot: 'feet', tooth: 'teeth',
  goose: 'geese', man: 'men', woman: 'women', fish: 'fish', sheep: 'sheep',
  deer: 'deer', moose: 'moose', octopus: 'octopuses', cactus: 'cacti',
  potato: 'potatoes', tomato: 'tomatoes', echo: 'echoes', hero: 'heroes',
  volcano: 'volcanoes', mailman: 'mailmen', alumnus: 'alumni', ex: 'exes',
  wifi: 'wifi', caffeine: 'caffeine', sunshine: 'sunshine', synergy: 'synergy',
};

export function pluralize(noun) {
  const parts = noun.split(' ');
  const last = parts.pop();
  const lower = last.toLowerCase();
  let plural;
  if (IRREGULAR_PLURALS[lower]) plural = IRREGULAR_PLURALS[lower];
  else if (/(?:s|x|z|ch|sh)$/.test(lower)) plural = last + 'es';
  else if (/[^aeiou]y$/.test(lower)) plural = last.slice(0, -1) + 'ies';
  else plural = last + 's';
  return [...parts, plural].join(' ');
}

// [past, -ing] for verbs that don't follow the rules.
const IRREGULAR_VERBS = {
  weep: ['wept'], sweep: ['swept'], sleep: ['slept'], keep: ['kept'], dig: ['dug', 'digging'],
  freeze: ['froze'], grow: ['grew'], ring: ['rang'], swing: ['swung'], sting: ['stung'],
  spin: ['spun', 'spinning'], sink: ['sank'], drink: ['drank'], fly: ['flew'], sit: ['sat', 'sitting'],
  grind: ['ground'], eat: ['ate'], bite: ['bit'], blow: ['blew'], throw: ['threw'],
  fall: ['fell'], see: ['saw'], buy: ['bought'], hold: ['held'], shake: ['shook'],
  break: ['broke'], sing: ['sang'], wear: ['wore'], steal: ['stole'], shine: ['shone'],
  feel: ['felt'], leave: ['left'], run: ['ran', 'running'], swim: ['swam', 'swimming'],
  write: ['wrote'], ride: ['rode'], take: ['took'], hide: ['hid'], go: ['went'],
  begin: ['began', 'beginning'], forget: ['forgot', 'forgetting'], wake: ['woke'],
  bring: ['brought'], think: ['thought'], seek: ['sought'], catch: ['caught'],
  teach: ['taught'], fight: ['fought'], find: ['found'], lose: ['lost'], tell: ['told'],
  sell: ['sold'], dream: ['dreamt'], burn: ['burnt'], light: ['lit'], shatter: ['shattered'],
  outshine: ['outshone'], undo: ['undid'], awake: ['awoke'], arise: ['arose'],
  slide: ['slid'], cling: ['clung'], fling: ['flung'], sling: ['slung'], spring: ['sprang'],
  stride: ['strode'], strive: ['strove'], weave: ['wove'], wring: ['wrung'], tear: ['tore'],
  lie: ['lay', 'lying'], die: ['died', 'dying'], tie: ['tied', 'tying'],
  forecast: ['forecast'], broadcast: ['broadcast'], upload: ['uploaded'],
};

// Short verbs ending consonant-vowel-consonant double the final letter: nap -> napped.
function doubles(verb) {
  return /^[^aeiou]*[aeiou][bdfgklmnprtvz]$/.test(verb) && !/[aeiou]{2}/.test(verb);
}

export function thirdPerson(verb) {
  const [head, ...rest] = verb.split(' ');
  let out;
  if (head === 'be') out = 'is';
  else if (head === 'have') out = 'has';
  else if (head === 'do') out = 'does';
  else if (head === 'go') out = 'goes';
  else if (/(?:s|x|z|ch|sh|o)$/.test(head)) out = head + 'es';
  else if (/[^aeiou]y$/.test(head)) out = head.slice(0, -1) + 'ies';
  else out = head + 's';
  return [out, ...rest].join(' ');
}

export function pastTense(verb) {
  const [head, ...rest] = verb.split(' ');
  let out;
  if (IRREGULAR_VERBS[head]) out = IRREGULAR_VERBS[head][0];
  else if (head.endsWith('e')) out = head + 'd';
  else if (/[^aeiou]y$/.test(head)) out = head.slice(0, -1) + 'ied';
  else if (doubles(head)) out = head + head.slice(-1) + 'ed';
  else out = head + 'ed';
  return [out, ...rest].join(' ');
}

export function presentParticiple(verb) {
  const [head, ...rest] = verb.split(' ');
  let out;
  if (IRREGULAR_VERBS[head] && IRREGULAR_VERBS[head][1]) out = IRREGULAR_VERBS[head][1];
  else if (head.endsWith('ie')) out = head.slice(0, -2) + 'ying';
  else if (/[^e]e$/.test(head) && head !== 'be') out = head.slice(0, -1) + 'ing';
  else if (doubles(head)) out = head + head.slice(-1) + 'ing';
  else out = head + 'ing';
  return [out, ...rest].join(' ');
}

const AN_EXCEPTIONS = /^(?:hour|honest|honou?r|heir|herb)/i;
const A_EXCEPTIONS = /^(?:uni|use|usu|uto|eu|one|once|ewe|u[bcfhjkqrstn][aeiou])/i;

/** Fix "a"/"an" before each following word. */
export function fixArticles(line) {
  return line.replace(/\b([Aa])n?\s+([A-Za-z])(\S*)/g, (match, a, first, rest) => {
    const word = first + rest;
    const vowelSound = (/^[aeiou]/i.test(word) && !A_EXCEPTIONS.test(word)) || AN_EXCEPTIONS.test(word);
    const article = vowelSound ? (a === 'A' ? 'An' : 'an') : a;
    return `${article} ${word}`;
  });
}
