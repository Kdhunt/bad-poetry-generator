import { createRng, newSeed } from './rng.js';
import { countSyllables } from './syllables.js';
import { pluralize, thirdPerson, pastTense, presentParticiple, fixArticles } from './inflect.js';
import { THEMES, THEME_IDS, RHYME_FAMILIES, FILLERS, INTERJECTIONS } from './words.js';
import { LINE_TEMPLATES, SUBJECT_TEMPLATES, SHORT_TEMPLATES, FORM_TEMPLATES } from './templates.js';
import { FORMS, FORM_IDS, freeVerseLayout } from './forms.js';
import { TITLE_TEMPLATES, TITLE_SUFFIXES, byline, review, toRoman, titleCase } from './flourish.js';

// Chance that a later rhyme in a group gets "creative", by badness level.
const RHYME_CRIME = [0, 0, 0.04, 0.08, 0.2, 0.33];
const CANDIDATES = 40;

// Invented rhymes must never accidentally spell something unkind.
const BLOCKED = /coon|chink|nig|fag|whore|slut|cunt|dick|cock|porn|rape|spic|kike|twat|tit|shit|fuck|piss|ass|gook|dyke|tranny|retard|jap|wop|homo|cum|anal|sex|nazi/;

export function normalizeOptions(opts = {}) {
  const form = FORM_IDS.includes(opts.form) ? opts.form : 'haiku';
  const theme = THEME_IDS.includes(opts.theme) ? opts.theme : 'random';
  const b = Number.parseInt(opts.badness, 10);
  const badness = Number.isFinite(b) ? Math.min(5, Math.max(1, b)) : 3;
  const about = String(opts.about ?? '')
    .replace(/[{}<>\u0000-\u001f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 40);
  const seed = /^[a-z0-9]{1,16}$/i.test(String(opts.seed ?? '')) ? String(opts.seed) : newSeed();
  return { form, theme, badness, about, seed };
}

export function generatePoem(rawOptions) {
  const options = normalizeOptions(rawOptions);
  const { form: formId, badness, about, seed } = options;
  const rng = createRng([seed, formId, options.theme, badness, about.toLowerCase()].join('|'));
  const themeId = options.theme === 'random' ? rng.pick(THEME_IDS) : options.theme;
  const form = FORMS[formId];
  const layout = form.free ? freeVerseLayout(rng) : { lines: form.lines, stanzas: form.stanzas };

  const ctx = {
    rng,
    theme: THEMES[themeId],
    formId,
    form,
    about,
    badness,
    usedNouns: new Set(),
    usedTemplates: new Set(),
    usedWords: new Set(),
    notes: [],
  };

  const rhymeWords = assignRhymes(ctx, layout.lines);

  const bodies = [];
  const refrains = {};
  layout.lines.forEach((spec, i) => {
    if (spec.refrain && refrains[spec.refrain]) {
      bodies.push(refrains[spec.refrain]);
      return;
    }
    let body = composeLine(ctx, spec, rhymeWords[i], i);
    if (badness >= 2 && !spec.pool && !form.short && rng.chance(0.03 * badness)) {
      body = `${rng.pick(INTERJECTIONS)}, ${lowerFirst(body, ctx)}`;
    }
    if (spec.refrain) refrains[spec.refrain] = body;
    bodies.push(body);
  });

  shout(ctx, bodies, rhymeWords);
  const stanzas = punctuate(ctx, bodies, layout.stanzas);

  return {
    options,
    themeId,
    themeLabel: THEMES[themeId].label,
    formName: form.name,
    title: makeTitle(ctx),
    stanzas,
    byline: byline(rng, badness),
    review: review(rng, badness),
    notes: badness >= 3 ? ctx.notes.slice(0, 2) : [],
  };
}

/** Plain-text version for copying and reading aloud. */
export function poemToText(poem, { includeExtras = true } = {}) {
  const parts = [poem.title, '', poem.stanzas.map((s) => s.join('\n')).join('\n\n')];
  if (includeExtras) {
    parts.push('', `by ${poem.byline}`);
    for (const note of poem.notes) parts.push('', `* ${note}`);
  }
  return parts.join('\n');
}

// ---------------------------------------------------------------------------
// Rhymes

function assignRhymes(ctx, lines) {
  const { rng, badness, theme, form } = ctx;
  const words = new Array(lines.length).fill(null);
  const groups = new Map();
  const seenRefrains = new Set();

  lines.forEach((spec, i) => {
    if (!spec.rhyme) return;
    if (spec.refrain) {
      if (seenRefrains.has(spec.refrain)) return;
      seenRefrains.add(spec.refrain);
    }
    if (spec.fixedEnd) return;
    if (!groups.has(spec.rhyme)) groups.set(spec.rhyme, []);
    groups.get(spec.rhyme).push(i);
  });

  const themeNouns = new Set(theme.nouns.map((n) => n.toLowerCase()));
  const usedFamilies = new Set();

  for (const [letter, positions] of groups) {
    const forced = form.family?.[letter];
    let family;
    if (forced) {
      family = RHYME_FAMILIES.find((f) => f.id === forced);
    } else {
      const fits = RHYME_FAMILIES.filter((f) => !usedFamilies.has(f.id) && f.words.length >= positions.length);
      const pool = fits.length ? fits : RHYME_FAMILIES.filter((f) => !usedFamilies.has(f.id));
      family = rng.weighted(
        pool.map((f) => ({ value: f, weight: f.words.some((w) => themeNouns.has(w.toLowerCase())) ? 3 : 1 })),
      );
    }
    usedFamilies.add(family.id);

    // Theme words that happen to rhyme go first; the rest are shuffled.
    const shuffled = rng.shuffle(family.words);
    const ordered = [...shuffled.filter((w) => themeNouns.has(w.toLowerCase())), ...shuffled.filter((w) => !themeNouns.has(w.toLowerCase()))];
    const lead = rng.chance(0.5) ? ordered : shuffled;

    positions.forEach((pos, k) => {
      let word = lead[k % lead.length];
      if (k > 0 && rng.chance(RHYME_CRIME[badness])) word = rhymeCrime(ctx, family, lead[0]) ?? word;
      words[pos] = word;
    });
  }
  return words;
}

function rhymeCrime(ctx, family, firstWord) {
  const { rng, badness, theme, notes } = ctx;
  const kind = rng.weighted([
    { value: 'repeat', weight: 3 },
    { value: 'orange', weight: badness >= 4 ? 1 : 0 },
    { value: 'fake', weight: badness >= 4 ? 3 : 0 },
    { value: 'wrong', weight: 2 },
  ]);

  if (kind === 'repeat') {
    if (!notes.some((n) => n.includes('rhymes with itself'))) {
      notes.push(`The poet would like you to know that "${firstWord}" rhymes with itself.`);
    }
    return firstWord;
  }
  if (kind === 'orange' && !notes.some((n) => n.includes('orange'))) {
    notes.push('Nothing rhymes with orange. The poet tried anyway.');
    return 'orange';
  }
  if (kind === 'fake') {
    for (const noun of rng.shuffle(theme.nouns.filter((n) => !n.includes(' ')))) {
      const stem = noun.toLowerCase().replace(/[aeiouy]+[^aeiouy]*$/, '');
      if (stem.length < 3 || !/[aeiouy]/.test(stem)) continue;
      const word = stem + family.tail;
      if (BLOCKED.test(word) || word === noun) continue;
      notes.push(`A "${word}" is, according to the poet, a real thing.`);
      return word;
    }
    return null;
  }
  // 'wrong': a word that does not rhyme at all.
  const other = rng.pick(RHYME_FAMILIES.filter((f) => f.id !== family.id));
  if (!notes.some((n) => n.includes('accent'))) notes.push('Some rhymes only work in the poet’s accent.');
  return rng.pick(other.words);
}

// ---------------------------------------------------------------------------
// Lines

function templatePool(ctx, spec) {
  const { badness, form, about } = ctx;
  const ok = (t) => t.min <= badness && (t.maxBadness === undefined || badness <= t.maxBadness);
  if (spec.pool) return [FORM_TEMPLATES[spec.pool].filter(ok), []];
  if (form.short) return [SHORT_TEMPLATES.filter(ok), []];
  if (form.free) {
    const general = spec.syl >= 7 ? LINE_TEMPLATES : SHORT_TEMPLATES;
    return [general.filter(ok), about ? SUBJECT_TEMPLATES.filter(ok) : []];
  }
  return [LINE_TEMPLATES.filter(ok), SUBJECT_TEMPLATES.filter(ok)];
}

function composeLine(ctx, spec, rhymeWord) {
  const { rng, badness, about, usedTemplates } = ctx;
  const [general, subject] = templatePool(ctx, spec);
  const subjectShare = subject.length ? (about ? 0.3 : 0.08) : 0;

  const candidates = [];
  for (let i = 0; i < CANDIDATES; i++) {
    const template = rng.chance(subjectShare) ? rng.pick(subject) : rng.pick(general);
    const endWord = rhymeWord ?? pickNoun(ctx);
    const text = fill(ctx, template.t, endWord);
    const syl = countSyllables(text);
    let score = Math.abs(syl - spec.syl);
    if (usedTemplates.has(template.t)) score += 4;
    candidates.push({ template, text, syl, score, endWord });
  }
  candidates.sort((x, y) => x.score - y.score);

  const topK = badness <= 3 ? 1 : badness === 4 ? 3 : 6;
  const choice = candidates[rng.int(0, Math.min(topK, candidates.length) - 1)];
  usedTemplates.add(choice.template.t);
  ctx.usedNouns.add(choice.endWord);
  for (const w of choice.text.toLowerCase().match(/[a-z'-]+/g) ?? []) ctx.usedWords.add(w);

  let text = choice.text;
  if (badness >= 3 && !ctx.form.free && choice.syl < spec.syl) text = pad(ctx, text, spec.syl - choice.syl);
  else if (badness >= 4 && choice.syl - spec.syl >= 3 && !ctx.form.free && !ctx.notes.some((n) => n.includes('jazz'))) {
    ctx.notes.push(`One line runs ${choice.syl - spec.syl} syllables long. The poet calls this “jazz.”`);
  }
  return text;
}

function pad(ctx, text, missing) {
  const { rng } = ctx;
  let out = text;
  let guard = 0;
  while (countSyllables(out) < countSyllables(text) + missing && guard++ < 3) {
    const words = out.split(' ');
    const filler = rng.pick(FILLERS);
    if (words.length > 3 && rng.chance(0.6)) {
      const at = rng.int(1, words.length - 2);
      words[at - 1] = words[at - 1].replace(/,$/, '');
      words.splice(at, 0, `${filler},`);
      words[at - 1] += ',';
      out = words.join(' ');
    } else {
      out = `${capitalize(filler)}, ${lowerFirst(out, ctx)}`;
    }
  }
  if (out !== text && !ctx.notes.some((n) => n.includes('padded'))) {
    ctx.notes.push('Some lines have been padded to fit the meter. The poet sees nothing wrong with this.');
  }
  return out;
}

function pickNoun(ctx) {
  const { rng, theme, usedNouns } = ctx;
  const fresh = theme.nouns.filter((n) => !usedNouns.has(n));
  return rng.pick(fresh.length ? fresh : theme.nouns);
}

function fill(ctx, template, endWord) {
  const { rng, theme, about, badness } = ctx;
  const local = new Set([endWord]);
  const fresh = (list) => {
    const unused = list.filter((w) => !local.has(w) && !ctx.usedWords.has(w.toLowerCase()));
    const options = unused.length ? unused : list.filter((w) => !local.has(w));
    const w = rng.pick(options.length ? options : list);
    local.add(w);
    return w;
  };

  const text = template.replace(/\{(\w+)\}/g, (_, slot) => {
    switch (slot) {
      case 'N': case 'N2': case 'N3': return fresh(theme.nouns);
      case 'n': return fresh(theme.nouns).toLowerCase();
      case 'Ns': case 'Ns2': return pluralize(fresh(theme.nouns));
      case 'A': case 'A2': return fresh(theme.adjs);
      case 'V': case 'V2': return fresh(theme.verbs);
      case 'Vs': return thirdPerson(fresh(theme.verbs));
      case 'Ved': case 'Ved2': return pastTense(fresh(theme.verbs));
      case 'Ving': case 'Ving2': return presentParticiple(fresh(theme.verbs));
      case 'S': return about || `${rng.pick(['my', 'the'])} ${fresh(theme.nouns)}`;
      case 'R': return endWord;
      case 'a': return 'a';
      case 'your': return badness >= 3 && rng.chance(0.4) ? 'thy' : 'your';
      case 'Your': return badness >= 3 && rng.chance(0.4) ? 'Thy' : 'Your';
      case 'num': return String(rng.int(2, 99));
      case 'roman': return toRoman(rng.int(1, 154));
      default: return '';
    }
  });
  return fixArticles(text.replace(/\s+/g, ' ').trim());
}

// ---------------------------------------------------------------------------
// Finishing

function shout(ctx, bodies, rhymeWords) {
  const { rng, badness } = ctx;
  if (badness < 4 || !rng.chance(badness === 5 ? 0.9 : 0.5)) return;
  const i = rng.int(0, bodies.length - 1);
  const words = bodies[i].split(' ');
  const choices = words
    .map((w, k) => ({ w, k }))
    .filter(({ w }) => /^[a-z]{4,}[,.!?]?$/i.test(w) && w.toLowerCase() !== String(rhymeWords[i]).toLowerCase());
  if (!choices.length) return;
  const { k } = rng.pick(choices);
  words[k] = words[k].toUpperCase();
  const shouted = words.join(' ');
  // Keep refrains identical everywhere they repeat.
  const original = bodies[i];
  for (let j = 0; j < bodies.length; j++) if (bodies[j] === original) bodies[j] = shouted;
}

function punctuate(ctx, bodies, stanzaSizes) {
  const { rng, badness, form } = ctx;
  const stanzas = [];
  let index = 0;
  stanzaSizes.forEach((size, s) => {
    const stanza = [];
    for (let k = 0; k < size; k++, index++) {
      let line = bodies[index];
      const lastInStanza = k === size - 1;
      const lastInPoem = lastInStanza && s === stanzaSizes.length - 1;

      if (form.free) {
        line = line.toLowerCase().replace(/[.,;]$/, '');
        if (lastInPoem && badness >= 2) line += rng.pick(['.', '...', '?']);
      } else if (form.short) {
        line = index === 0 ? capitalize(line) : lowerFirst(line, ctx);
        if (lastInPoem && !/[.!?]$/.test(line)) line += badness >= 4 ? '!' : '.';
      } else {
        line = capitalize(line);
        if (!/[.!?,;:"”)]$/.test(line)) {
          if (lastInPoem) line += badness >= 5 ? '!!!' : badness >= 3 && rng.chance(0.5) ? '!' : '.';
          else if (lastInStanza) line += badness >= 3 && rng.chance(0.3) ? '!' : '.';
          else if (badness >= 4 && rng.chance(0.12)) line += rng.pick([';', ' —', '...']);
          else if (rng.chance(0.7)) line += ',';
        }
      }
      stanza.push(line);
    }
    stanzas.push(stanza);
  });
  return stanzas;
}

function makeTitle(ctx) {
  const { rng, formId, badness } = ctx;
  const own = TITLE_TEMPLATES[formId] ?? [];
  const template = rng.chance(own.length ? 0.6 : 0) ? rng.pick(own) : rng.pick(formId === 'freeverse' ? own : TITLE_TEMPLATES.any);
  let title = fill(ctx, template, '');
  if (formId === 'freeverse') title = title.toLowerCase();
  else title = titleCase(title);
  if (badness >= 3 && formId !== 'freeverse' && rng.chance(0.15 * (badness - 2))) title += rng.pick(TITLE_SUFFIXES);
  return title;
}

function capitalize(s) {
  const i = s.search(/[a-z]/i);
  if (i < 0) return s;
  return s.slice(0, i) + s[i].toUpperCase() + s.slice(i + 1);
}

const PROPER = new Set(['June', 'May', 'Monday', 'Tuesday', 'Romeo']);

function lowerFirst(s, ctx) {
  if (/^(?:I\b|I'|O\b)/.test(s)) return s;
  const first = s.split(/[\s,.!?;:]/)[0];
  if (PROPER.has(first)) return s;
  if (ctx?.about && /^[A-Z]/.test(ctx.about) && s.startsWith(ctx.about.split(' ')[0])) return s;
  return s.charAt(0).toLowerCase() + s.slice(1);
}
