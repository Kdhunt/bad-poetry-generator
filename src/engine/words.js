// Curated vocabulary. Themes supply the body of each line;
// rhyme families supply the word at the end of rhyming lines.

export const THEMES = {
  love: {
    label: 'Love',
    nouns: ['heart', 'kiss', 'rose', 'valentine', 'sweetheart', 'romance', 'letter', 'promise', 'candle', 'sonnet', 'embrace', 'longing', 'bouquet', 'honey', 'darling', 'sigh', 'wedding', 'locket'],
    adjs: ['tender', 'sweet', 'passionate', 'lovesick', 'golden', 'eternal', 'burning', 'gentle', 'swooning', 'radiant', 'starry-eyed', 'devoted', 'moist', 'velvet'],
    verbs: ['yearn', 'swoon', 'sigh', 'pine', 'ache', 'kiss', 'blush', 'linger', 'whisper', 'cherish', 'adore', 'tremble'],
  },
  heartbreak: {
    label: 'Heartbreak',
    nouns: ['tear', 'sorrow', 'goodbye', 'regret', 'ghost', 'voicemail', 'ash', 'wound', 'rain', 'silence', 'ex', 'playlist', 'memory', 'pint of ice cream', 'tissue', 'shadow', 'ache', 'winter'],
    adjs: ['broken', 'hollow', 'bitter', 'lonely', 'shattered', 'gray', 'soggy', 'forsaken', 'weeping', 'haunted', 'cold', 'melancholy', 'unread'],
    verbs: ['weep', 'mourn', 'sob', 'wither', 'wallow', 'crumble', 'fade', 'ache', 'wander', 'unfollow', 'brood', 'shatter'],
  },
  nature: {
    label: 'Nature',
    nouns: ['tree', 'leaf', 'river', 'meadow', 'mountain', 'flower', 'breeze', 'moss', 'pinecone', 'squirrel', 'willow', 'petal', 'brook', 'fern', 'acorn', 'blossom', 'boulder', 'butterfly'],
    adjs: ['verdant', 'dewy', 'wild', 'leafy', 'mossy', 'sun-kissed', 'babbling', 'ancient', 'lush', 'crisp', 'earthy', 'fragrant', 'pastoral'],
    verbs: ['bloom', 'rustle', 'sway', 'grow', 'blossom', 'wander', 'flutter', 'dance', 'sprout', 'murmur', 'glisten', 'photosynthesize'],
  },
  sea: {
    label: 'The sea',
    nouns: ['wave', 'tide', 'shell', 'sailor', 'anchor', 'gull', 'whale', 'lighthouse', 'seaweed', 'harbor', 'crab', 'octopus', 'mermaid', 'current', 'ocean', 'barnacle', 'buoy', 'horizon'],
    adjs: ['briny', 'salty', 'endless', 'foamy', 'turquoise', 'stormy', 'sandy', 'nautical', 'deep', 'glistening', 'seasick', 'vast'],
    verbs: ['crash', 'drift', 'sail', 'roll', 'splash', 'surge', 'ebb', 'float', 'foam', 'beckon', 'swirl', 'capsize'],
  },
  space: {
    label: 'Outer space',
    nouns: ['star', 'planet', 'comet', 'galaxy', 'nebula', 'rocket', 'astronaut', 'moon', 'asteroid', 'orbit', 'void', 'cosmos', 'alien', 'meteor', 'telescope', 'satellite', 'black hole', 'sun'],
    adjs: ['cosmic', 'infinite', 'celestial', 'stellar', 'interstellar', 'lunar', 'gravitational', 'astral', 'boundless', 'twinkling', 'weightless', 'distant'],
    verbs: ['orbit', 'twinkle', 'drift', 'launch', 'spin', 'explode', 'float', 'gleam', 'collide', 'wander', 'hurtle', 'beam'],
  },
  food: {
    label: 'Food',
    nouns: ['pizza', 'taco', 'noodle', 'waffle', 'pickle', 'cheese', 'burrito', 'donut', 'sandwich', 'casserole', 'spaghetti', 'meatball', 'pancake', 'nugget', 'soup', 'muffin', 'potato', 'gravy'],
    adjs: ['crispy', 'cheesy', 'savory', 'buttery', 'greasy', 'delicious', 'spicy', 'soggy', 'crunchy', 'scrumptious', 'saucy', 'leftover', 'glazed'],
    verbs: ['munch', 'nibble', 'devour', 'simmer', 'sizzle', 'crave', 'gobble', 'savor', 'chew', 'bake', 'slurp', 'marinate'],
  },
  cats: {
    label: 'Cats',
    nouns: ['cat', 'kitten', 'whisker', 'paw', 'purr', 'yarn', 'tail', 'litter box', 'catnip', 'mouse', 'hairball', 'windowsill', 'sunbeam', 'claw', 'meow', 'tuna', 'cardboard box', 'nap'],
    adjs: ['fluffy', 'aloof', 'majestic', 'sleepy', 'feline', 'mischievous', 'velvety', 'smug', 'judgmental', 'purring', 'round', 'regal'],
    verbs: ['purr', 'pounce', 'nap', 'knead', 'stretch', 'prowl', 'hiss', 'ignore', 'scratch', 'stare', 'lounge', 'judge'],
  },
  dogs: {
    label: 'Dogs',
    nouns: ['dog', 'puppy', 'bone', 'leash', 'tail', 'bark', 'stick', 'ball', 'doghouse', 'squirrel', 'collar', 'belly rub', 'treat', 'paw', 'mailman', 'slipper', 'sniff', 'walk'],
    adjs: ['loyal', 'slobbery', 'fluffy', 'bouncy', 'good', 'muddy', 'eager', 'waggly', 'scruffy', 'faithful', 'drooling', 'joyful'],
    verbs: ['wag', 'bark', 'fetch', 'sniff', 'chase', 'howl', 'dig', 'drool', 'bound', 'nuzzle', 'frolic', 'roll'],
  },
  work: {
    label: 'Mondays',
    nouns: ['meeting', 'deadline', 'spreadsheet', 'stapler', 'cubicle', 'email', 'inbox', 'coffee', 'manager', 'printer', 'memo', 'calendar', 'commute', 'lanyard', 'synergy', 'Monday', 'agenda', 'paperclip'],
    adjs: ['urgent', 'corporate', 'mandatory', 'quarterly', 'beige', 'endless', 'synergistic', 'fluorescent', 'overdue', 'weary', 'caffeinated', 'dull'],
    verbs: ['schedule', 'delegate', 'toil', 'commute', 'sigh', 'reply', 'circle back', 'leverage', 'print', 'file', 'staple', 'endure'],
  },
  tech: {
    label: 'Technology',
    nouns: ['phone', 'laptop', 'password', 'cloud', 'algorithm', 'wifi', 'pixel', 'keyboard', 'robot', 'charger', 'update', 'server', 'app', 'cursor', 'firewall', 'emoji', 'router', 'bug'],
    adjs: ['digital', 'wireless', 'buffering', 'glitchy', 'smart', 'virtual', 'outdated', 'encrypted', 'binary', 'pixelated', 'frozen', 'bluetooth'],
    verbs: ['scroll', 'swipe', 'reboot', 'download', 'glitch', 'buffer', 'crash', 'upload', 'compute', 'refresh', 'stream', 'update'],
  },
  weather: {
    label: 'Weather',
    nouns: ['rain', 'cloud', 'thunder', 'storm', 'drizzle', 'puddle', 'umbrella', 'snowflake', 'lightning', 'fog', 'breeze', 'hail', 'rainbow', 'forecast', 'blizzard', 'sunshine', 'gale', 'mist'],
    adjs: ['drizzly', 'humid', 'overcast', 'stormy', 'frosty', 'balmy', 'gloomy', 'misty', 'windswept', 'muggy', 'sunny', 'chilly'],
    verbs: ['pour', 'thunder', 'drizzle', 'howl', 'freeze', 'gust', 'sprinkle', 'flood', 'swirl', 'shiver', 'glimmer', 'melt'],
  },
  coffee: {
    label: 'Coffee',
    nouns: ['mug', 'latte', 'espresso', 'bean', 'barista', 'cappuccino', 'foam', 'steam', 'caffeine', 'kettle', 'croissant', 'cream', 'sugar', 'roast', 'saucer', 'grinder', 'cafe', 'filter'],
    adjs: ['bitter', 'frothy', 'steaming', 'caffeinated', 'jittery', 'bold', 'roasted', 'decaf', 'lukewarm', 'aromatic', 'velvety', 'artisanal'],
    verbs: ['brew', 'sip', 'steep', 'stir', 'percolate', 'grind', 'pour', 'jitter', 'awaken', 'linger', 'froth', 'crave'],
  },
};

export const THEME_IDS = Object.keys(THEMES);

// Each family is a set of nouns that rhyme with each other.
// `tail` is the spelling used to invent a fake rhyme at high badness.
export const RHYME_FAMILIES = [
  { id: 'oon', tail: 'oon', words: ['moon', 'spoon', 'June', 'tune', 'balloon', 'raccoon', 'harpoon', 'noon', 'cartoon', 'lagoon', 'bassoon', 'monsoon', 'cocoon', 'typhoon', 'macaroon', 'saloon', 'baboon', 'dune', 'prune'] },
  { id: 'art', tail: 'art', words: ['heart', 'art', 'cart', 'part', 'dart', 'tart', 'chart', 'start', 'counterpart', 'rampart', 'sweetheart', 'go-cart'] },
  { id: 'ight', tail: 'ight', words: ['night', 'light', 'sight', 'flight', 'fight', 'kite', 'bite', 'height', 'knight', 'delight', 'byte', 'satellite', 'termite', 'dynamite', 'appetite', 'parasite', 'stalagmite'] },
  { id: 'ove', tail: 'ove', words: ['love', 'dove', 'glove', 'shove', 'foxglove'] },
  { id: 'ire', tail: 'ire', words: ['fire', 'desire', 'choir', 'tire', 'wire', 'spire', 'empire', 'squire', 'attire', 'campfire', 'bonfire', 'quagmire', 'liar'] },
  { id: 'ain', tail: 'ain', words: ['rain', 'pain', 'train', 'brain', 'chain', 'lane', 'plane', 'cane', 'crane', 'drain', 'grain', 'mane', 'vein', 'champagne', 'hurricane', 'airplane', 'weathervane', 'domain', 'terrain', 'migraine'] },
  { id: 'ay', tail: 'ay', words: ['day', 'May', 'hay', 'clay', 'tray', 'bay', 'ray', 'spray', 'ballet', 'buffet', 'bouquet', 'display', 'decay', 'delay', 'highway', 'holiday', 'Monday', 'Tuesday', 'birthday'] },
  { id: 'ee', tail: 'ee', words: ['tree', 'sea', 'bee', 'knee', 'key', 'tea', 'flea', 'glee', 'debris', 'chimpanzee', 'jamboree', 'referee', 'bumblebee', 'guarantee', 'pedigree', 'potpourri', 'apogee'] },
  { id: 'oo', tail: 'oo', words: ['shoe', 'glue', 'stew', 'zoo', 'canoe', 'kangaroo', 'igloo', 'tattoo', 'shampoo', 'bamboo', 'taboo', 'cockatoo', 'view', 'crew', 'flu', 'dew', 'queue', 'barbecue', 'emu', 'kazoo', 'menu', 'statue', 'avenue', 'curfew'] },
  { id: 'oh', tail: 'o', words: ['snow', 'crow', 'toe', 'bow', 'glow', 'show', 'row', 'doe', 'tomato', 'potato', 'burrito', 'avocado', 'piano', 'volcano', 'flamingo', 'buffalo', 'studio', 'radio', 'video', 'cello', 'Romeo', 'plateau', 'chateau', 'tableau', 'rodeo'] },
  { id: 'ear', tail: 'eer', words: ['tear', 'deer', 'beer', 'ear', 'year', 'spear', 'pier', 'gear', 'career', 'frontier', 'pioneer', 'engineer', 'chandelier', 'souvenir', 'reindeer', 'cashmere', 'atmosphere', 'sphere'] },
  { id: 'ell', tail: 'ell', words: ['bell', 'shell', 'well', 'spell', 'smell', 'hotel', 'caramel', 'gazelle', 'carousel', 'motel', 'citadel', 'farewell'] },
  { id: 'ing', tail: 'ing', words: ['thing', 'ring', 'king', 'spring', 'wing', 'string', 'swing', 'sting', 'sling', 'offspring'] },
  { id: 'ace', tail: 'ace', words: ['face', 'space', 'place', 'lace', 'race', 'grace', 'case', 'vase', 'base', 'ace', 'embrace', 'fireplace', 'pillowcase', 'briefcase', 'staircase', 'suitcase'] },
  { id: 'ound', tail: 'ound', words: ['sound', 'ground', 'hound', 'pound', 'mound', 'round', 'playground', 'foxhound', 'greyhound', 'background', 'merry-go-round', 'compound'] },
  { id: 'at', tail: 'at', words: ['cat', 'hat', 'bat', 'mat', 'rat', 'gnat', 'spat', 'vat', 'acrobat', 'thermostat', 'aristocrat', 'diplomat', 'habitat', 'laundromat', 'cravat'] },
  { id: 'og', tail: 'og', words: ['dog', 'log', 'fog', 'frog', 'hog', 'bog', 'cog', 'jog', 'smog', 'blog', 'eggnog', 'warthog', 'hedgehog', 'catalog', 'dialogue', 'monologue'] },
  { id: 'ake', tail: 'ake', words: ['cake', 'lake', 'snake', 'rake', 'drake', 'flake', 'steak', 'earthquake', 'cupcake', 'pancake', 'heartache', 'milkshake', 'snowflake', 'mistake', 'keepsake', 'handshake'] },
  { id: 'ed', tail: 'ed', words: ['bed', 'head', 'bread', 'thread', 'sled', 'shed', 'spread', 'gingerbread', 'flatbread', 'forehead', 'homestead', 'figurehead'] },
  { id: 'ar', tail: 'ar', words: ['star', 'car', 'jar', 'bar', 'guitar', 'cigar', 'caviar', 'avatar', 'seminar', 'jaguar', 'superstar', 'radar'] },
  { id: 'ox', tail: 'ox', words: ['box', 'fox', 'socks', 'rocks', 'locks', 'clocks', 'docks', 'paradox', 'chickenpox', 'mailbox', 'lunchbox', 'jukebox', 'equinox', 'ox'] },
  { id: 'ish', tail: 'ish', words: ['fish', 'dish', 'wish', 'swish', 'goldfish', 'catfish', 'jellyfish', 'starfish', 'radish'] },
  { id: 'ime', tail: 'ime', words: ['time', 'lime', 'rhyme', 'crime', 'chime', 'slime', 'dime', 'thyme', 'mime', 'climb', 'pantomime', 'overtime', 'paradigm'] },
  { id: 'eam', tail: 'eam', words: ['dream', 'cream', 'stream', 'team', 'beam', 'steam', 'scheme', 'theme', 'seam', 'ice cream', 'regime'] },
  { id: 'ug', tail: 'ug', words: ['bug', 'mug', 'rug', 'hug', 'slug', 'plug', 'jug', 'pug', 'ladybug', 'earplug', 'doodlebug'] },
  { id: 'orn', tail: 'orn', words: ['corn', 'horn', 'thorn', 'unicorn', 'popcorn', 'acorn', 'peppercorn', 'foghorn', 'shoehorn'] },
  { id: 'ock', tail: 'ock', words: ['rock', 'sock', 'clock', 'lock', 'dock', 'flock', 'shock', 'wok', 'padlock', 'peacock', 'shamrock'] },
  { id: 'one', tail: 'one', words: ['bone', 'stone', 'phone', 'throne', 'cone', 'cologne', 'ozone', 'trombone', 'xylophone', 'saxophone', 'microphone', 'smartphone', 'ringtone', 'headstone', 'cyclone'] },
  { id: 'ip', tail: 'ip', words: ['ship', 'lip', 'chip', 'dip', 'trip', 'whip', 'hip', 'tulip', 'spaceship', 'friendship', 'paperclip', 'microchip', 'battleship', 'fingertip'] },
  { id: 'ole', tail: 'ole', words: ['soul', 'hole', 'bowl', 'coal', 'goal', 'mole', 'pole', 'roll', 'toll', 'troll', 'scroll', 'casserole', 'rigmarole', 'sinkhole', 'porthole', 'buttonhole'] },
  { id: 'ice', tail: 'ice', words: ['ice', 'rice', 'mice', 'dice', 'spice', 'price', 'slice', 'advice', 'device', 'paradise', 'sacrifice'] },
  { id: 'ash', tail: 'ash', words: ['cash', 'rash', 'splash', 'crash', 'trash', 'mustache', 'eyelash', 'whiplash', 'succotash', 'calabash'] },
  { id: 'ust', tail: 'ust', words: ['dust', 'rust', 'crust', 'trust', 'gust', 'stardust', 'piecrust', 'sawdust', 'wanderlust'] },
  { id: 'ink', tail: 'ink', words: ['ink', 'sink', 'mink', 'link', 'drink', 'wink', 'brink', 'rink', 'shrink'] },
  { id: 'ile', tail: 'ile', words: ['smile', 'mile', 'pile', 'tile', 'aisle', 'file', 'isle', 'crocodile', 'reptile', 'turnstile'] },
  { id: 'ess', tail: 'ess', words: ['dress', 'mess', 'chess', 'guess', 'stress', 'princess', 'success', 'address', 'recess', 'excess', 'finesse', 'caress'] },
  { id: 'ack', tail: 'ack', words: ['back', 'snack', 'track', 'sack', 'shack', 'crack', 'yak', 'plaque', 'almanac', 'cul-de-sac', 'haystack', 'backpack', 'lumberjack', 'maniac', 'zodiac', 'kayak'] },
  { id: 'eet', tail: 'eet', words: ['feet', 'street', 'sheet', 'wheat', 'beet', 'treat', 'suite', 'receipt', 'parakeet', 'concrete', 'athlete', 'spreadsheet'] },
  { id: 'oat', tail: 'oat', words: ['boat', 'coat', 'goat', 'throat', 'moat', 'note', 'vote', 'quote', 'anecdote', 'overcoat', 'petticoat', 'antidote', 'lifeboat', 'sailboat', 'scapegoat'] },
  { id: 'ore', tail: 'ore', words: ['door', 'floor', 'shore', 'store', 'war', 'oar', 'core', 'roar', 'boar', 'chore', 'dinosaur', 'sycamore', 'carnivore', 'folklore', 'matador', 'encore', 'metaphor', 'troubadour', 'semaphore'] },
  { id: 'all', tail: 'all', words: ['ball', 'wall', 'hall', 'fall', 'mall', 'shawl', 'squall', 'stall', 'waterfall', 'cannonball', 'basketball', 'snowball', 'nightfall'] },
  { id: 'ow', tail: 'ow', words: ['cow', 'bough', 'brow', 'plow', 'sow', 'vow', 'chow', 'eyebrow', 'powwow'] },
  { id: 'ail', tail: 'ail', words: ['mail', 'tail', 'snail', 'whale', 'sail', 'pail', 'nail', 'trail', 'gale', 'scale', 'veil', 'ale', 'hail', 'fairy tale', 'ponytail', 'nightingale'] },
  { id: 'ird', tail: 'urd', words: ['bird', 'word', 'herd', 'nerd', 'curd', 'blackbird', 'hummingbird', 'mockingbird', 'password'] },
];

export const RHYME_INDEX = new Map();
for (const family of RHYME_FAMILIES) {
  for (const w of family.words) RHYME_INDEX.set(w.toLowerCase(), family.id);
}

export const INTERJECTIONS = ['O', 'Alas', 'Lo', 'Behold', 'Ah', 'Hark', 'Oh', 'Egads'];
export const FILLERS = ['O', 'oh', 'yea', 'so', 'indeed', 'verily', 'alas', 'yes', 'truly', 'quite', 'most', 'ah'];
