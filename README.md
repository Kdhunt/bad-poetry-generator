# Bad Poetry Generator

Deliberately, lovingly terrible poems, assembled one fridge magnet at a time.

**Live site:** https://kdhunt.github.io/bad-poetry-generator/

Pick a form, a theme and how bad you want it, optionally tell it what the poem is about, and it writes you a poem, with a pen name, a critic's review and, at higher badness, the poet's own footnotes. Then pimp it.

## What it does

### 39 forms

| Group | Forms |
| --- | --- |
| Short and sweet | Haiku, senryu, tanka, cinquain, Fib (Fibonacci), etheree, diamante, acrostic, Roses are red, clerihew, double dactyl, epitaph |
| Rhyming classics | Limerick, heroic couplets, quatrains, ballad, nursery rhyme, rap verse, monorhyme, epic (abridged) |
| Sonnets and stanzas | Shakespearean, Petrarchan and Spenserian sonnets, terza rima, ottava rima, rhyme royal, Spenserian stanza, ode, elegy |
| Refrains and repeats | Villanelle, triolet, rondeau, pantoum, kyrielle, ballade, ghazal, sestina |
| No rules | Free verse, and a custom form where you type your own rhyme scheme (`ABAB CDCD`, `AAXA`, …) and line length |

Each form follows its real structure: syllable counts, rhyme schemes, refrains that repeat word for word, pantoum lines that return, sestina end words that rotate, a ghazal's repeated end word and signature, an acrostic that spells your subject.

### 45 themes

Love, heartbreak, nature, the sea, outer space, food, cats, dogs, Mondays, technology, weather, coffee, the four seasons, Halloween, the holidays, birthdays, pirates, dinosaurs, dragons, knights, wizards, the Wild West, zombies, robots, superheroes, the garden, school, sports, music, road trips, camping, the city, the farm, the jungle, bugs, birds, sleep, the gym, social media, chores, taxes and fishing.

### The badness dial

From *Mildly mediocre* to *Structurally unsound*. Higher settings bring clichés, rarer words, "doth" and "thy", padding words to fix the meter, showy thesaurus swaps, rhymes that only work in the poet's accent, invented words, shouting and footnotes.

**Make it worse** keeps going after the slider runs out, up to level 10, *The end of all poetry*: *Galactically unsound*, *Interplanetary incident*, *Hazard to passing ships*, *Composed by committee*. Each press works on the poem on screen rather than writing a new one, piling invented words, grand apostrophes ("Hark, ye borboratory groumpettes") and runaway clauses onto the lines you already have. **Make it better** works the same way in reverse: it stops the shouting, then drops the padding, then the thees and thous, then the footnotes. Refrains stay word for word, and rhyme words stay put until the run-on clauses take over.

### Nonsense words

At *Open-mic night* and above, and with every press of Make it worse, the poet uses words of their own invention. `src/engine/nonsense.js` can make about half a million of them, in five families:

| Family | Example |
| --- | --- |
| Curated | glorbulation, sorrowsodden, snorgle |
| Pompous Latinate | perambulaginous, sesquimagnificence, grandiloquate |
| Gurgly | sploispling, gwoompsome, thrulbington |
| Overwrought compounds | velvetquagmire, custardstruck, gloomwhistle |
| Whimsy | frizzous, zoddocks, fleemble |

Each comes with its plural or verb endings, so it slots into any line. None of them is a real dictionary word, and none spells anything rude.

### Keeping it clean

`src/engine/profanity.js` checks every word the engine loads and every word it invents, on top of the dictionary's own list of offensive words, so no swear word reaches a poem at any badness, in any voice.

### Pimp my poem

- **Voices:** The Bard, Pirate, Backwards sage, Cowboy, Robot, Corporate, Gen Z, Goth, Like totally.
- **Extras:** emoji sprinkles, alliteration attack, thesaurus overdose, autocorrect fails, dramatic pauses, SHOUT IT, a pretentious epigraph, a dedication, a moral of the story, a fake award.
- **Displays:** fridge magnets, ransom note, notebook, typewriter, greeting card, neon sign, illuminated manuscript.
- **Reading voices** for read-aloud: normal, dramatic, chipmunk, robot, auctioneer.
- **Tools:** make it worse or better (past the slider, up to level 10), rewrite any single line, tap any word to look it up, drag the magnets around, save as an image, print, and a report card grading meter and rhyme.

Every poem comes from a seed, so a share link rebuilds the exact poem, voice, extras, display and rewritten lines for anyone who opens it. Saved poems stay in your browser.

## The dictionary

The app ships its own 166,748-word dictionary, modelled on the WordsAPI data the 2024 version paid for. Each entry has definitions, parts of speech, synonyms, antonyms, examples, "type of" / "has types" / "part of" relations, pronunciation, syllables, rhyme sound and frequency (Zipf scale, like WordsAPI). `src/lexicon.js` mirrors the endpoints the old code used: `getWord`, `synonyms`, `antonyms`, `rhymes`, `random` and `search({ partOfSpeech, syllables, frequencyMin, frequencyMax, limit, page })`. Files load on demand, so the page only downloads what it uses.

It is built from:

- [Open English WordNet](https://en-word.net/) (CC BY 4.0, from Princeton WordNet)
- the [CMU Pronouncing Dictionary](https://github.com/cmusphinx/cmudict) (BSD 2-Clause)
- [wordfreq](https://github.com/rspeer/wordfreq) (data CC BY-SA 4.0)

so the generated data in `public/lexicon/` is shared under CC BY-SA 4.0. See [`public/lexicon/README.md`](public/lexicon/README.md).

To rebuild it:

```bash
pip install wordfreq pyphen pyyaml
git clone --depth 1 https://github.com/globalwordnet/english-wordnet
git clone --depth 1 https://github.com/cmusphinx/cmudict
python3 scripts/build_lexicon.py --oewn english-wordnet --cmudict cmudict --out public/lexicon
```

Themes are defined in `scripts/lexicon_themes.py`: hand-picked seed words plus WordNet roots that are expanded into related everyday words.

## Run it locally

```bash
npm install
npm run dev      # local dev server
npm test         # engine tests
npm run build    # production build in dist/
```

## How it works

| File | Job |
| --- | --- |
| `src/engine/forms.js` | Every form's lines, syllable targets, rhyme letters, refrains and repeats |
| `src/engine/templates.js` | Line templates with slots for nouns, verbs, adjectives and the rhyme word |
| `src/engine/generate.js` | Picks rhymes, fills templates, fits syllables, applies the badness, grades the result |
| `src/engine/pimp.js` | Voices and extras |
| `src/engine/worsen.js` | Make it worse and Make it better, applied to the poem on screen |
| `src/engine/nonsense.js` | The nonsense-word library |
| `src/engine/profanity.js` | The swear filter |
| `src/engine/syllables.js` | Syllable counts from CMUdict, with a fallback heuristic |
| `src/lexicon.js` | The WordsAPI-style dictionary |
| `src/main.js` | The interface |

For each line the engine tries 40 candidate fillings and keeps the one closest to the syllable target. At low badness that gives real 5-7-5 haiku and ten-syllable sonnet lines; at high badness it deliberately keeps worse fits and pads them with "O" and "verily". Each line has its own random stream, so a single line can be rewritten without touching the rest.

## History

This started as my CSE 340 final at BYU-Idaho in spring 2024, built on the WDD 330 "SleepOutside" boilerplate and a paid word API. In 2026 it was rebuilt from scratch to run entirely in the browser and deploy to GitHub Pages. The original version is preserved on the [`cse340-final-2024`](https://github.com/Kdhunt/bad-poetry-generator/tree/cse340-final-2024) branch.

The idea is older than that: a "Random Bad Poetry Generator" was first sketched out in 2010, and became a PHP version, ErPoGen, a year or two later.
