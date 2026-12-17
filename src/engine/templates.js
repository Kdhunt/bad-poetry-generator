// Line templates. Every template ends on {R}, the line's final word:
// a rhyme word on rhyming lines, or a theme noun otherwise.
//
// Slots:
//   {N} {N2}        theme nouns          {Ns} {Ns2}   plural theme nouns
//   {A} {A2}        theme adjectives      {V} {V2}     verbs (base form)
//   {Vs}            verb, "he/she/it" form            {Ved} {Ved2} past tense
//   {Ving}          verb + "ing"          {S}          the subject ("my cat Steve")
//   {a}             "a" or "an", fixed up afterwards
//   {your}          "your", or "thy" when the poet is feeling Elizabethan
//   {P}             a person from everyday life ("my landlord")
//   {Poet}          the poet's own first name
//
// `min` is the lowest badness level at which a template can appear.

const pool = (min, list) => list.map((t) => ({ t, min }));

export const LINE_TEMPLATES = [
  ...pool(1, [
    'The {N} {Vs} beneath the {R}',
    'I {Ved} {your} {N} beside the {R}',
    'And still the {Ns} {V} upon the {R}',
    '{A} as {a} {N}, {A2} as {a} {R}',
    'I lie awake, {Ving}, like {a} {R}',
    '{Your} {N} is like {a} {A} {R}',
    'Upon the {A} {N} there sat {a} {R}',
    'We {Ved} together near the {R}',
    'The {A} {N} that {Ved} my {R}',
    'Oh, how the {N} {Vs} at the {R}',
    'I {Ved} the {N}, I {Ved2} the {R}',
    'Beneath {a} {A} and {A2} {R}',
    '{a} {N}, {a} {N2}, and then {a} {R}',
    'My {N} {Vs} for want of {a} {R}',
    'Across the {Ns} and through the {R}',
    'Like {Ns} {Ving} in the {R}',
    'And all the {A} {Ns} {Ved} the {R}',
    'Forever {A}, like {a} {R}',
    'The {N} remembers every {R}',
    'I gave my {N} to {a} {R}',
    'We {V} until we see the {R}',
    'Within {your} {A} {N} lives {a} {R}',
    'There is no {N} without {a} {R}',
    'The {Ns} {V} and dream of the {R}',
    'And {Ving}, {Ving2}, comes the {R}',
    'How {A} the {N}, how {A2} the {R}',
    'A {A} {N} is all I ask of the {R}',
  ]),
  ...pool(2, [
    'My love is like {a} {A} {R}',
    'You are the {N} to my {R}',
    'My heart is {a} {N} upon {a} {R}',
    'Your eyes are {Ns}, your soul {a} {R}',
    'I wandered lonely as {a} {R}',
    'Tears fall like {Ns} upon the {R}',
    'When all is {A}, I hold my {R}',
    'The {N} of life is but {a} {R}',
    'You {Ved} my heart like {a} {R}',
    'My {N} is {A}, and so is the {R}',
  ]),
  ...pool(3, [
    'My soul doth {V} like {a} {A} {R}',
    'Thy {A} {N} doth {V} the {R}',
    'I weep, I weep, I weep for the {R}',
    'How {A}! How {A2}! How very {R}',
    'Ensorcelled by the {N} of the {R}',
    '{A} the {N} was, upon the {R}',
    'O {N}! O {N2}! O {R}',
    'The {N} so {A} it {Ved} the {R}',
    'Behold, the {N} hath {Ved} the {R}',
  ]),
  ...pool(4, [
    'Is {N} {a} {N2}? Is love {a} {R}',
    'I am but {a} {N} that {Vs} {a} {R}',
    'In conclusion, the {R}',
    'Which brings me to the {R}',
    '(This line is about the {R})',
    'Also, there was {a} {R}',
    'Anyway, I bought {a} {R}',
    'And lo, {a} {N}, or perhaps {a} {R}',
    'The {N}? {A}. The {N2}? {A2}. The {R}',
    'I forgot what rhymes, so: {R}',
  ]),
];

// Lines built around the subject the reader typed in ("my cat Steve").
export const SUBJECT_TEMPLATES = [
  ...pool(1, [
    'O {S}, you {A} {R}',
    '{S} {Vs} like {a} {R}',
    'I {Ved} {S} beneath the {R}',
    'For {S} I would {V} {a} {R}',
    '{S}, my {A} {R}',
    'And {S} is {A}, just like the {R}',
    'Without {S}, I am {a} {R}',
    'I think of {S} and the {R}',
  ]),
  ...pool(3, [
    '{S}, {S}, my {A} {R}',
    'Thou art, {S}, a most {A} {R}',
  ]),
];

// Short lines for haiku and free verse. Most land between 2 and 7 syllables.
export const SHORT_TEMPLATES = [
  ...pool(1, [
    '{A} {R}',
    'the {N} {Vs}',
    '{Ving} {R}',
    '{a} {A} {R}',
    '{Ns} in the {R}',
    'my {N}, {A}',
    '{A} {Ns} {V}',
    'silent {R}',
    '{N} of {R}',
    '{Ving} in the {R}',
    'the {A} {N} {Vs}',
    '{a} {N} {Vs} {a} {R}',
    'a {A}, {A2} {R}',
    'the {R} {Vs}',
    'beneath the {A} {R}',
    'only the {R}',
    '{S}',
    '{S}, {A}',
    '{S} and the {R}',
  ]),
  ...pool(3, [
    'O {R}',
    '{R}? {R}.',
    'why, {R}, why',
    'ow',
  ]),
];

// Very short lines (one to three syllables) for fibs, etherees and cinquains.
export const MICRO_TEMPLATES = [
  ...pool(1, ['{R}', 'O {R}', '{A}', '{Ving}', 'the {R}', '{A} {R}', 'my {R}', '{Ns}', 'why?', 'and yet', 'still', 'oh {R}']),
  ...pool(3, ['ow', 'hmm', 'yes!', 'no.', 'help']),
];

// Lines about people, for senryu.
export const PEOPLE = ['my boss', 'my neighbor', 'my ex', 'my mother-in-law', 'the guy at the gym', 'my dentist', 'the mailman', 'my roommate', 'my landlord', 'grandma', 'the barista', 'my coworker', 'my cousin', 'the substitute teacher', 'my uncle', 'the cashier'];

export const PEOPLE_TEMPLATES = pool(1, [
  '{P} {Vs} the {R}',
  '{P} and the {A} {R}',
  'why does {P} {V}',
  '{P}, {A} again',
  '{P} never {Vs}',
  'I {Ved} {P}',
  '{P} steals my {R}',
  '{P} is a {R}',
  'even {P} {Vs}',
  '{P} brought a {R}',
]);

// Form-specific pools. Lines here are used in fixed positions of a form.
export const FORM_TEMPLATES = {
  d1: pool(1, ['{R}']),
  d2: pool(1, ['{A}, {A2}']),
  d3: pool(1, ['{Ving}, {Ving2}, {Ving3}']),
  d4: pool(1, ['{N}, {N2}, {N3}, {N4}']),
  ddOpen: pool(1, ['Higgledy-piggledy', 'Jiggery-pokery', 'Pocketa-pocketa', 'Rumpledy-tumpledy', 'Hickory-dickory']),
  ddLong: pool(1, ['{Long}']),
  epitaphOpen: pool(1, ['Here lies {S}, who {Ved} the {R}', 'Beneath this stone, {a} {A} {R}', 'Here rests the {N}, a {A} {R}']),
  epitaphClose: pool(1, ['And now {S} is pushing up the {R}', 'Do not disturb the {A} {R}', 'Please do not feed the {R}', 'Rest in pieces, {R}']),
  elegyOpen: pool(1, ['Farewell, {S}, farewell, my {A} {R}', 'We gather here to mourn the {A} {R}', 'O {S}, gone too soon, like a {R}']),
  elegyClose: pool(1, ['Rest well, {S}, beneath the {R}', 'And so we weep for you, O {R}', 'Goodbye, {S}. Goodbye, {R}']),
  nursery: pool(1, [
    'Hey diddle diddle, the {N} and the {R}',
    'The {N} jumped over the {R}',
    'Little {A} {N}, where is your {R}',
    'Ring around the {A} {R}',
    'Rock-a-bye {N} in the {R}',
    'Twinkle, twinkle, little {R}',
    "All the king's {Ns} and the {R}",
    'One, two, buckle my {R}',
    '{N} and {N2} went up the {R}',
    'Pat-a-cake, pat-a-cake, {A} {R}',
  ]),
  rapOpen: pool(1, ["Yo, yo, yo, it's the {A} {R}", "Listen up, it's {S} and the {R}", 'Mic check, one two, here comes the {R}']),
  rap: pool(1, [
    'Yo, I {Ved} the {N} like a {R}',
    'Check it, my {N} is {A}, call me {R}',
    'I got {Ns} in my pocket and a {R}',
    'They call me the {A} {N} of the {R}',
    'Drop the beat, I {V} like a {R}',
    'No cap, my {N} is {a} {R}',
    'Haters gonna {V}, I just {V2} the {R}',
    'Straight outta the {N}, I bring the {R}',
  ]),
  epicOpen: pool(1, ['Sing, O Muse, of {S} and the {R}', 'Of {Ns} and {S} I sing, and of the {R}', 'Attend, O Muse, the tale of the {R}']),
  epicClose: pool(1, ['And that, in short, is the whole {R}', 'Thus ends the epic of the {R}', 'The end. Please clap for the {R}']),
  envoi: pool(1, ['Prince, {S} remains a {A} {R}', 'Dear reader, the {N} is a {R}', 'In short, my friend: the {R}']),
  ghazalSignoff: pool(1, ['So {Poet} admits, at last, the {R}', '{Poet} has nothing left to say but {R}', 'Even {Poet}, the {A} poet, fears the {R}']),
  limerickOpen: pool(1, [
    'There once was {a} {N} with {a} {R}',
    'There once was {a} {A} {R}',
    'A {N} who was fond of {a} {R}',
    'There lived {a} {A} {N} by the {R}',
    'There once was {S} and {a} {R}',
  ]),
  limerickTwo: pool(1, [
    'Who {Ved} every day with the {R}',
    'Who {Ved} all night in the {R}',
    'Whose {N} was {a} {A} {R}',
    'Who thought {S} was {a} {R}',
    'Who {Ved} with {a} {A} {R}',
  ]),
  limerickShort: pool(1, [
    'It {Ved} {a} {R}',
    'One {A} {R}',
    'With {a} {A} {R}',
    'Then came {a} {R}',
    'Through the {A} {R}',
    'In {a} {R}',
    'Like {a} {R}',
    'Said the {N}, "{R}!"',
  ]),
  limerickClose: pool(1, [
    'And that was the end of the {R}',
    'So now they just live in {a} {R}',
    "And that's why I don't trust {a} {R}",
    'Now {S} is {a} {R}',
    'And the moral? Avoid the {R}',
  ]),
  rosesOpen: [{ t: 'Roses are red', min: 1, maxBadness: 3 }, ...pool(4, ['Roses are {A}', 'Roses are {Ved}'])],
  rosesTwo: [{ t: 'Violets are blue', min: 1 }],
  rosesClose: pool(1, [
    'And so is {a} {R}',
    'I {Ved} {a} {R}',
    '{S} is {a} {R}',
    'Just like {a} {A} {R}',
    'But mostly {a} {R}',
    'And I {V} you, my {R}',
  ]),
  odeOpen: pool(1, [
    'O {S}! Thou {A} {R}',
    'O {A} {S}, my {R}',
    'Hail, {S}, thou {A} {R}',
    'O {S}, I sing of thee and of the {R}',
  ]),
  sonnetTurn: pool(1, [
    'And so, dear {S}, until the {R}',
    'So long as {Ns} still {V} upon the {R}',
    'Thus ends my {A} ode to the {R}',
  ]),
};
