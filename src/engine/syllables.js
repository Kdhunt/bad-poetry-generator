// A heuristic English syllable counter. It doesn't need to be perfect;
// the poems are supposed to be bad. It does need to be close enough that
// a haiku at the lowest badness setting usually lands on 5-7-5.

const OVERRIDES = {
  a: 1, an: 1, the: 1, i: 1, o: 1, oh: 1, yea: 1, eye: 1, eyes: 1, fire: 1,
  fires: 1, desire: 2, choir: 1, tire: 1, wire: 1, spire: 1, empire: 2,
  squire: 1, attire: 2, campfire: 2, bonfire: 2, quagmire: 2, liar: 2,
  hour: 1, our: 1, flower: 2, flowers: 2, power: 2, every: 2, evening: 2,
  heaven: 2, poem: 2, poet: 2, poems: 2, poetry: 3, quiet: 2, science: 2,
  piano: 3, radio: 3, video: 3, studio: 3, romeo: 3, rodeo: 3, oreo: 3,
  area: 3, idea: 3, ideas: 3, cafe: 2, cafes: 2, ballet: 2, buffet: 2,
  bouquet: 2, bouquets: 2, debris: 2, potpourri: 3, queue: 1, queues: 1,
  suite: 1, receipt: 2, chateau: 2, plateau: 2, tableau: 2, cologne: 2,
  sacrifice: 3, paradise: 3, finesse: 2, caress: 2, recess: 2, eyelash: 2,
  mustache: 2, crocodile: 3, reptile: 2, turnstile: 2, juvenile: 3,
  aisle: 1, isle: 1, casserole: 3, rigmarole: 3, anecdote: 3, antidote: 3,
  overcoat: 3, petticoat: 3, lifeboat: 2, sailboat: 2, scapegoat: 2,
  dinosaur: 3, sycamore: 3, carnivore: 3, troubadour: 3, matador: 3,
  semaphore: 3, metaphor: 3, encore: 2, folklore: 2, chandelier: 3,
  atmosphere: 3, souvenir: 3, reindeer: 2, cashmere: 2, pioneer: 3,
  engineer: 3, career: 2, frontier: 2, everything: 3, beautiful: 3,
  orange: 2, violets: 3, violet: 3, lion: 2, diamond: 2,
  lightning: 2, really: 2, being: 2, seeing: 2, create: 2, created: 3,
  ocean: 2, oceans: 2, someone: 2, somewhere: 2, sometimes: 2, alone: 2,
  serene: 2, done: 1, gone: 1, one: 1, none: 1, once: 1, come: 1, some: 1,
  love: 1, dove: 1, glove: 1, shove: 1, above: 2, have: 1, give: 1, live: 1,
  are: 1, were: 1, where: 1, there: 1, here: 1, more: 1, before: 2,
  smile: 1, while: 1, mile: 1, file: 1, pile: 1, tile: 1, wise: 1,
  cereal: 3, real: 1, meal: 1, galaxy: 3, nebula: 3, asteroid: 3,
  meteor: 3, meteors: 3, satellite: 3, telescope: 3, astronaut: 3,
  infinite: 3, celestial: 4, interstellar: 4, gravitational: 5,
  photosynthesize: 5, photosynthesizes: 6, photosynthesized: 5, photosynthesizing: 6,
  dialogue: 3, monologue: 3, travelogue: 3, catalog: 3, synergy: 3,
  synergistic: 4, burrito: 3, burritos: 3, tomato: 3, potato: 3,
  potatoes: 3, tomatoes: 3, avocado: 4, volcano: 3, flamingo: 3,
  buffalo: 3, hello: 2, cello: 2, kangaroo: 3, cockatoo: 3, barbecue: 3,
  avenue: 3, statue: 2, rescue: 2, menu: 2, emu: 2, tattoo: 2, igloo: 2,
  canoe: 2, shampoo: 2, bamboo: 2, taboo: 2, kazoo: 2, curfew: 2,
  courage: 2, fluorescent: 3, quarterly: 3, caffeinated: 4, caffeine: 2,
  barista: 3, espresso: 3, cappuccino: 4, latte: 2, croissant: 2,
  barnacle: 3, octopus: 3, mermaid: 2, horizon: 3, seasick: 2, buoy: 2,
  turquoise: 2, nautical: 3, glistening: 3, glisten: 2, glistens: 2,
  glistened: 2, whisper: 2, whispered: 2, mischievous: 3, judgmental: 3,
  aloof: 2, regal: 2, feline: 2, wifi: 2, emoji: 3, algorithm: 4,
  pixelated: 4, encrypted: 3, bluetooth: 2, buffering: 3, glitchy: 2,
  virtual: 3, digital: 3, binary: 3, router: 2, server: 2, update: 2,
  updates: 2, updated: 3, umbrella: 3, rainbow: 2, forecast: 2,
  blizzard: 2, sunshine: 2, overcast: 3, frosty: 2, balmy: 2, muggy: 2,
  windswept: 2, drizzly: 2, humid: 2, tender: 2, eternal: 3, radiant: 3,
  devoted: 3, swooning: 2, valentine: 3, sweetheart: 2, romance: 2,
  embrace: 2, longing: 2, locket: 2, wedding: 2, darling: 2, honey: 2,
  goodbye: 2, voicemail: 2, playlist: 2, memory: 3, tissue: 2,
  melancholy: 4, forsaken: 3, shattered: 2, hollow: 2, unread: 2,
  verdant: 2, dewy: 2, mossy: 2, pinecone: 2, willow: 2, butterfly: 3,
  babbling: 2, pastoral: 3, fragrant: 2, earthy: 2, ancient: 2,
  spaghetti: 3, casseroles: 3, meatball: 2, pancake: 2, nugget: 2,
  scrumptious: 2, savory: 3, delicious: 3, leftover: 3, marinate: 3,
  slobbery: 3, waggly: 2, drooling: 2, joyful: 2, faithful: 2,
  frolic: 2, nuzzle: 2, mailman: 2, slipper: 2, cubicle: 3,
  spreadsheet: 2, stapler: 2, lanyard: 2, agenda: 3, manager: 3,
  mandatory: 4, corporate: 3, calendar: 3, deadline: 2, inbox: 2,
  paperclip: 3, beige: 1, overdue: 3, leverage: 3, delegate: 3,
  percolate: 3, aromatic: 4, artisanal: 4, lukewarm: 2, decaf: 2,
  jittery: 3, frothy: 2, kettle: 2, saucer: 2, grinder: 2,
  rhyme: 1, rhymes: 1, thyme: 1, climb: 1, paradigm: 3, pantomime: 3,
  overtime: 3, chimpanzee: 3, jamboree: 3, referee: 3, bumblebee: 3,
  guarantee: 3, pedigree: 3, apogee: 3, sesame: 3, unicorn: 3,
  peppercorn: 3, acorn: 2, popcorn: 2, foghorn: 2, shoehorn: 2,
  xylophone: 3, saxophone: 3, microphone: 3, smartphone: 2, trombone: 2,
  ringtone: 2, headstone: 2, cyclone: 2, ozone: 2, testosterone: 4,
  ladybug: 3, doodlebug: 3, earplug: 2, gingerbread: 3, figurehead: 3,
  homestead: 2, forehead: 2, flatbread: 2, cupcake: 2, heartache: 2,
  milkshake: 2, snowflake: 2, mistake: 2, keepsake: 2, handshake: 2,
  earthquake: 2, dynamite: 3, appetite: 3, parasite: 3, stalagmite: 3,
  termite: 2, delight: 2, hurricane: 3, weathervane: 3, champagne: 2,
  migraine: 2, airplane: 2, domain: 2, terrain: 2, holiday: 3,
  display: 2, decay: 2, delay: 2, highway: 2, monday: 2, tuesday: 2,
  sunday: 2, birthday: 2, everyday: 3, parakeet: 3, athlete: 2,
  concrete: 2, citadel: 3, carousel: 3, caramel: 3, gazelle: 2,
  farewell: 2, motel: 2, hotel: 2, nightfall: 2, snowball: 2,
  waterfall: 3, cannonball: 3, basketball: 3, overall: 3, aristocrat: 4,
  acrobat: 3, thermostat: 3, diplomat: 3, habitat: 3, laundromat: 3,
  cravat: 2, warthog: 2, hedgehog: 2, eggnog: 2, chickenpox: 3,
  equinox: 3, paradox: 3, jukebox: 2, mailbox: 2, lunchbox: 2,
  goldfish: 2, catfish: 2, jellyfish: 3, starfish: 2, radish: 2,
  stardust: 2, piecrust: 2, sawdust: 2, wanderlust: 3, almanac: 3,
  zodiac: 3, maniac: 3, kayak: 2, haystack: 2, backpack: 2,
  lumberjack: 3, 'cul-de-sac': 3, succotash: 3, calabash: 3,
  whiplash: 2, princess: 2, success: 2, address: 2, excess: 2,
  dinosaurs: 3, cocoon: 2, balloon: 2, raccoon: 2, harpoon: 2,
  cartoon: 2, lagoon: 2, bassoon: 2, monsoon: 2, typhoon: 2,
  macaroon: 3, platoon: 2, saloon: 2, baboon: 2, counterpart: 3,
  rampart: 2, pirouette: 3, silhouette: 3, roulette: 2, cigarette: 3,
  fireplace: 2, pillowcase: 3, briefcase: 2, staircase: 2, suitcase: 2,
  playground: 2, foxhound: 2, greyhound: 2, background: 2, compound: 2,
  spaceship: 2, friendship: 2, microchip: 3, battleship: 3, fingertip: 3,
  tulip: 2, sinkhole: 2, porthole: 2, buttonhole: 3, parasol: 3,
  device: 2, advice: 2, crocodiles: 3, superstar: 3, caviar: 3,
  avatar: 3, seminar: 3, jaguar: 3, guitar: 2, cigar: 2, radar: 2,
  shamrock: 2, padlock: 2, peacock: 2, offspring: 2,
};

// Syllable counts from the CMU Pronouncing Dictionary, supplied by the lexicon.
let dictionary = null;

export function useSyllableDictionary(map) {
  dictionary = map;
}

function countWord(raw) {
  const plain = raw.toLowerCase().replace(/[^a-z']/g, '');
  if (dictionary && plain && dictionary[plain] !== undefined) return dictionary[plain];
  let w = plain.replace(/'/g, '');
  if (!w) return 0;
  if (dictionary && dictionary[w] !== undefined) return dictionary[w];
  if (OVERRIDES[w] !== undefined) return OVERRIDES[w];
  if (w.length <= 3) return 1;

  let extra = 0;
  // A consonant + "le" ending is its own syllable (table, bubble, purple).
  if (/[^aeiouy]les?$/.test(w)) {
    extra += 1;
    w = w.replace(/les?$/, '');
  } else if (/[^aeiouy]e$/.test(w)) {
    w = w.slice(0, -1); // silent final e: smile, cake
  } else if (/es$/.test(w) && !/(?:[cgsxz]|ch|sh)es$/.test(w) && /[^aeiouy]es$/.test(w)) {
    w = w.slice(0, -2); // cakes, tunes
  } else if (/ed$/.test(w) && !/[td]ed$/.test(w)) {
    w = w.slice(0, -2); // kissed, played
  }

  const groups = w.match(/[aeiouy]+/g) || [];
  let count = groups.length;

  // Vowel pairs that are usually two syllables: piano, lion, video, usual.
  const hiatus = w.match(/ia|io|iu|eo|ua|uo|ii/g) || [];
  for (const h of hiatus) {
    if (h === 'io' && /[stc]io(?:n|us)/.test(w)) continue; // nation, precious
    if (h === 'ia' && /[stc]ia[ln]/.test(w)) continue; // special, Martian
    if (h === 'ua' && /[qg]ua/.test(w)) continue; // quart, guard
    if (h === 'eo' && /eop/.test(w)) continue; // people
    count += 1;
  }
  if (/ism$/.test(w)) count += 1;

  return Math.max(1, count + extra);
}

/** Count syllables in a word, phrase or whole line. */
export function countSyllables(text) {
  return String(text)
    .split(/[\s\-–—/]+/)
    .filter(Boolean)
    .reduce((sum, word) => sum + countWord(word), 0);
}
