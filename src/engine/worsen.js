// "Make it worse" and "Make it better", applied to the poem that is already on screen.
//
// Changing the badness used to write a whole new poem. Now the poem keeps its lines and
// each press works on them: worse steps pile invented words, apostrophes and run-on
// clauses onto the existing lines, and better steps take the excesses back out. Steps are
// cumulative and seeded, so a share link with `w=3` rebuilds the same three steps.

import { createRng } from './rng.js';
import { FILLERS, INTERJECTIONS } from './words.js';
import { fixArticles } from './inflect.js';

const DETERMINERS = new Set(['the', 'a', 'an', 'my', 'thy', 'your', 'his', 'her', 'our', 'their', 'its', 'this', 'that', 'each', 'every', 'thine', 'o']);
const SPLIT_PUNCT = /^(.*?)([.,!?;:—…"”)]*)$/;

const isWord = (t) => /^[A-Za-z][A-Za-z'-]*[.,!?;:—…"”)]*$/.test(t);
const bare = (t) => t.replace(/[^A-Za-z'-]/g, '');

function matchCase(from, to) {
  if (from.length > 1 && from === from.toUpperCase()) return to.toUpperCase();
  if (/^[A-Z]/.test(from)) return to[0].toUpperCase() + to.slice(1);
  return to;
}

function lowerStart(s) {
  if (/^(?:I\b|I'|O\b)/.test(s)) return s;
  if (/^[A-Z]{2,}/.test(s)) return s;
  return s.charAt(0).toLowerCase() + s.slice(1);
}

const capStart = (s) => s.replace(/[A-Za-z]/, (c) => c.toUpperCase());

// ---------------------------------------------------------------------------
// Worse

const RUN_ONS = [
  (c) => `in the ${c.adj()} ${c.noun()} of my ${c.adj()} ${c.noun()}`,
  (c) => `whereupon the ${c.nouns()} did ${c.verb()} most ${c.adj()}ly`,
  (c) => `as ${c.adj()} as a ${c.noun()} that ${c.verbs()} beside the ${c.noun()}`,
  (c) => `${c.verbing()} and ${c.verbing()} among the ${c.adj()} ${c.nouns()}`,
  (c) => `O ${c.noun()}! O ${c.noun()}! O ${c.adj()} ${c.noun()}`,
  (c) => `yea, even unto the ${c.noun()} of ${c.adj()} ${c.nouns()}`,
  (c) => `for lo, the ${c.noun()} hath ${c.verbed()} my ${c.noun()}`,
  (c) => `which is to say, ${c.adj()}, ${c.adj()}, and frankly ${c.adj()}`,
  (c) => `notwithstanding the ${c.adj()} ${c.noun()} thereof`,
  (c) => `and the ${c.nouns()} wept ${c.adj()} tears of ${c.noun()}`,
];

const APOSTROPHES = [
  (c) => `O ${c.adj()} ${c.noun()},`,
  (c) => `Hark, ye ${c.adj()} ${c.nouns()},`,
  (c) => `Behold, thou ${c.noun()},`,
  (c) => `Lo, a ${c.noun()}!`,
  (c) => `Alas, ${c.adj()} ${c.noun()},`,
];

function worsenLine(line, k, c) {
  const { rng } = c;
  let tokens = line.split(' ');
  const ops = 1 + (rng.chance(0.12 * k) ? 1 : 0) + (k >= 5 ? 1 : 0) + (k >= 8 ? 1 : 0);
  const longLine = () => tokens.join(' ').split(',').length > 6;
  for (let n = 0; n < ops; n++) {
    const op = rng.weighted([
      { value: 'adj', weight: 3 },
      { value: 'noun', weight: 2 },
      { value: 'apostrophe', weight: k >= 2 && !/^(O|Hark|Behold|Lo|Alas)\b/.test(tokens[0]) ? 1.5 : 0 },
      { value: 'runon', weight: k >= 3 && !longLine() ? 1 + 0.3 * k : 0 },
      { value: 'shout', weight: 1 },
      { value: 'thesaurus', weight: 1 },
      { value: 'exclaim', weight: 0.5 },
    ]);
    const last = tokens.length - 1;
    if (op === 'adj' || op === 'noun') {
      // Slots after "the", "my", "thy"... are nearly always nouns. Keep the last word: it carries the rhyme.
      const slots = [];
      for (let i = 1; i < last; i++) if (DETERMINERS.has(bare(tokens[i - 1]).toLowerCase()) && isWord(tokens[i])) slots.push(i);
      if (op === 'adj') {
        const at = slots.length ? rng.pick(slots) : Math.max(1, last);
        tokens.splice(at, 0, c.adj());
      } else if (slots.length) {
        const at = rng.pick(slots);
        const [, word, punct] = tokens[at].match(SPLIT_PUNCT);
        tokens[at] = matchCase(word, c.noun()) + punct;
      } else {
        tokens.splice(Math.max(1, last), 0, c.adj());
      }
    } else if (op === 'apostrophe') {
      const opener = rng.pick(APOSTROPHES)(c);
      tokens = [...opener.split(' '), ...lowerStart(tokens.join(' ')).split(' ')];
    } else if (op === 'runon') {
      const body = tokens.join(' ').replace(/[,;]$/, '');
      tokens = `${body}, ${rng.pick(RUN_ONS)(c)}`.split(' ');
    } else if (op === 'shout') {
      const options = tokens.map((t, i) => i).filter((i) => i < last && /^[a-z]{4,}/.test(tokens[i]));
      if (options.length) {
        const i = rng.pick(options);
        tokens[i] = tokens[i].toUpperCase();
      }
    } else if (op === 'thesaurus') {
      const options = tokens.map((t, i) => i).filter((i) => i < last && c.fancy[bare(tokens[i]).toLowerCase()]);
      if (options.length) {
        const i = rng.pick(options);
        const [, word, punct] = tokens[i].match(SPLIT_PUNCT);
        tokens[i] = matchCase(word, rng.pick(c.fancy[word.toLowerCase()])) + punct;
        c.swaps.n++;
      }
    } else if (op === 'exclaim') {
      c.exclaim = true;
    }
  }
  return keepStartCase(line, fixArticles(tokens.join(' ').replace(/\s+/g, ' ').trim()));
}

// Haiku and free verse keep their lowercase lines; everything else starts with a capital.
function keepStartCase(original, line) {
  return /^[^A-Za-z]*[a-z]/.test(original) ? lowerStart(line) : capStart(line);
}

/**
 * Make the poem worse, step by step.
 * @param stanzas  the finished stanzas
 * @param steps    how many presses of "Make it worse"
 * @param base     the poem's seed string, so the steps are repeatable
 * @param tools    { coin(rng, pos), fancy, swaps: { n } }
 * @returns { stanzas, coined: string[] }
 */
export function worsenStanzas(stanzas, steps, base, tools) {
  const coined = [];
  let current = stanzas.map((s) => s.slice());
  for (let k = 1; k <= steps; k++) {
    const memo = new Map(); // refrains and repeated lines stay identical
    current = current.map((stanza) =>
      stanza.map((line) => {
        // Work on the words without the end punctuation, so a refrain that ends in
        // "," in one stanza and "!" in another still gets exactly the same treatment.
        const [, rawCore, punct] = line.match(SPLIT_PUNCT);
        const core = rawCore.trim();
        const end = (r) => r.text + (r.exclaim ? '!!!' : (punct.startsWith('—') ? ' ' : '') + punct);
        if (memo.has(core)) return end(memo.get(core));
        const rng = createRng(`${base}|worse|${k}|${core}`);
        let out = core;
        let exclaim = false;
        if (rng.chance(Math.min(1, 0.55 + 0.08 * k))) {
          const word = (pos, form = 'word') => {
            const entry = tools.coin(rng, pos);
            coined.push(entry.word);
            return entry[form] ?? entry.word;
          };
          const c = {
            rng,
            fancy: tools.fancy,
            swaps: tools.swaps,
            adj: () => word('adj'),
            noun: () => word('noun'),
            nouns: () => word('noun', 'plural'),
            verb: () => word('verb'),
            verbs: () => word('verb', 's'),
            verbed: () => word('verb', 'ed'),
            verbing: () => word('verb', 'ing'),
          };
          out = worsenLine(core, k, c);
          exclaim = Boolean(c.exclaim);
        }
        const result = { text: out, exclaim };
        memo.set(core, result);
        return end(result);
      }),
    );
  }
  return { stanzas: current, coined: [...new Set(coined)] };
}

// ---------------------------------------------------------------------------
// Better

const ARCHAIC = { thy: 'your', thine: 'your', thou: 'you', thee: 'you', doth: 'does', hath: 'has', "'tis": "it's", ere: 'before', "o'er": 'over', nay: 'no', aye: 'yes', art: 'are', forsooth: 'truly', verily: 'truly' };
const LEADERS = new RegExp(`^(?:${[...INTERJECTIONS, 'Yea', 'Indeed', 'Verily', 'Truly', 'Forsooth', 'Lo'].join('|')})(?:[,!]+\\s*|\\s+(?=[a-z]))`, 'i');
const INNER = new RegExp(`,\\s*(?:${FILLERS.join('|')})\\s*,`, 'gi');

/** Calm down one line: step 1 stops the shouting, 2 drops the padding, 3 drops the archaisms. */
export function polishLine(line, steps) {
  let out = line;
  if (steps >= 1) {
    out = out.replace(/\b[A-Z]{2,}\b/g, (w) => w.toLowerCase());
    out = out.replace(/!{2,}/g, '!').replace(/\s—$/, ',').replace(/\.\.\.$/, '.').replace(/!$/, '.');
  }
  if (steps >= 2) {
    out = out.replace(INNER, ',');
    for (let i = 0; i < 3 && LEADERS.test(out); i++) out = out.replace(LEADERS, '');
    out = out.replace(/\s+/g, ' ').trim();
  }
  if (steps >= 3) {
    out = out.replace(/\b[A-Za-z']+\b/g, (w) => {
      const to = ARCHAIC[w.toLowerCase()];
      return to ? matchCase(w, to) : w;
    });
  }
  return keepStartCase(line, out);
}

export function polishStanzas(stanzas, steps) {
  return stanzas.map((s) => s.map((line) => polishLine(line, steps)));
}
