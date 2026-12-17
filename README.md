# Bad Poetry Generator

Deliberately, lovingly terrible poems, assembled one fridge magnet at a time.

**Live site:** https://kdhunt.github.io/bad-poetry-generator/

Pick a form, a theme and how bad you want it, optionally tell it what the poem is about, and it writes you a poem. Every poem comes with a pen name, a critic's review and, at higher badness, the poet's own footnotes.

## What it does

- **Nine forms:** haiku, limerick, "roses are red", ballad, Shakespearean sonnet, Petrarchan sonnet, villanelle (with real refrains), ode and free verse. Each form follows its line count, syllable targets and rhyme scheme.
- **Twelve themes**, plus "Surprise me".
- **"Make it about":** type a subject ("my cat Steve") and it works its way into the poem and the title.
- **A badness dial** from *Mildly mediocre* to *Structurally unsound*. Higher settings add clichés, padding words to fix the meter, "doth" and "thy", rhymes that only work in the poet's accent, invented words, shouting and footnotes.
- **Share links:** every poem is generated from a seed, so a link rebuilds the exact same poem for anyone who opens it.
- **Save** poems in your browser, **copy** them, or have them **read aloud**.

Everything runs in the browser. There is no server and no API key, and nothing you type leaves your device.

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
| `src/engine/forms.js` | Each form's lines, syllable targets, rhyme letters and refrains |
| `src/engine/templates.js` | Line templates with slots for nouns, verbs, adjectives and the rhyme word |
| `src/engine/words.js` | Theme vocabularies and rhyme families |
| `src/engine/generate.js` | Picks rhymes, fills templates, fits syllables, applies the badness |
| `src/engine/syllables.js` | A heuristic syllable counter |
| `src/engine/inflect.js` | Plurals, verb forms and "a"/"an" |
| `src/main.js` | The interface |

For each line the engine tries 40 candidate fillings and keeps the one closest to the syllable target. At low badness that gives real 5-7-5 haiku and ten-syllable sonnet lines. At high badness it deliberately keeps worse fits, then pads them with "O" and "verily".

## History

This started as my CSE 340 final at BYU-Idaho in spring 2024, built on the WDD 330 "SleepOutside" boilerplate and a paid word API. In 2026 it was rebuilt from scratch to run entirely in the browser and deploy to GitHub Pages. The original version is preserved on the [`cse340-final-2024`](https://github.com/Kdhunt/bad-poetry-generator/tree/cse340-final-2024) branch.

The idea is older than that: a "Random Bad Poetry Generator" was first sketched out in 2010, and became a PHP version, ErPoGen, a year or two later.
