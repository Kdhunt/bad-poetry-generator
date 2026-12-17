import { createRng, newSeed } from './rng.js';
import { countSyllables, useSyllableDictionary } from './syllables.js';
import { fixArticles } from './inflect.js';
import { FILLERS, INTERJECTIONS } from './words.js';
import { LINE_TEMPLATES, SUBJECT_TEMPLATES, SHORT_TEMPLATES, MICRO_TEMPLATES, PEOPLE, PEOPLE_TEMPLATES, FORM_TEMPLATES } from './templates.js';
import { FORMS, FORM_IDS, layoutFor } from './forms.js';
import { TITLE_TEMPLATES, TITLE_SUFFIXES, byline, review, toRoman, titleCase } from './flourish.js';
import { pimpPoem, VOICE_IDS, EXTRA_IDS } from './pimp.js';
import { isProfane } from './profanity.js';
import { coinWord } from './nonsense.js';
import { worsenStanzas, polishStanzas } from './worsen.js';

// Badness tuning, indexed by level 1-5.
const RHYME_CRIME = [0, 0, 0.04, 0.08, 0.2, 0.33]; // chance a later rhyme gets "creative"
const WORD_MIN_ZIPF = [0, 4.0, 3.7, 3.4, 3.1, 3.0]; // how common theme words must be
const RHYME_MIN_ZIPF = [0, 3.6, 3.3, 3.0, 2.7, 2.3]; // how common rhyme words must be
const SEED_WEIGHT = [0, 5, 4, 2.5, 1.5, 1]; // hand-picked words vs. dictionary words
const THESAURUS = [0, 0, 0, 0.08, 0.15, 0.25]; // chance of swapping in a showy synonym
const NONSENSE = [0, 0, 0, 0, 0.05, 0.1]; // chance a word slot gets an invented word
const CANDIDATES = 40;
const SHOWY = '\u2060'; // invisible marker for thesaurus swaps, removed before output
const COINED = '\u2061'; // invisible marker for invented words, removed before output
const MARKS = /[\u2060\u2061]/g;
const clean = (text) => text.replace(MARKS, '');

/** Badness runs 1-5 on the slider; "Make it worse" can push a poem on to 10. */
export const MAX_LEVEL = 10;

// Invented rhymes must never accidentally spell something unkind.
const BLOCKED = /coon|chink|nig|fag|whore|slut|cunt|dick|cock|porn|rape|spic|kike|twat|tit|shit|fuck|piss|ass|gook|dyke|tranny|retard|jap|wop|homo|cum|anal|sex|nazi|xxx/;

const LETTER_FALLBACK = {
  j: ['jolly', 'jaunty', 'jittery', 'juicy'], k: ['kind', 'keen', 'kooky', 'knobbly'], q: ['quiet', 'quick', 'quaint', 'queasy'],
  x: ['xenial', 'xylophonic', 'x-ray'], y: ['young', 'yellow', 'yearning', 'yawning'], z: ['zany', 'zealous', 'zesty', 'zippy'],
};
const NAME_FALLBACK = ['Sir Reginald Bottomley', 'Aunt Mildred', 'Captain Wobblesworth', 'Dame Prudence Pickle', 'Professor Puddingham', 'Lord Snugglebottom'];

/** Turn the lexicon's engine index into lookup structures. Call once after loading. */
export function prepareLexicon(index) {
  useSyllableDictionary(index.syllables);
  // The lexicon's own list misses some swear words, so every word also goes through the filter.
  const offensive = new Set(index.offensive);
  const allowed = (w) => !offensive.has(String(w).toLowerCase()) && !isProfane(w);
  const groups = Object.entries(index.rhymes)
    .map(([key, items]) => ({
      key,
      items: items.filter(([w]) => allowed(w)).map(([w, f]) => [w, f, countSyllables(w)]),
    }))
    .filter((g) => g.items.length);
  const themes = Object.fromEntries(
    Object.entries(index.themes).map(([id, t]) => [
      id,
      { ...t, nouns: t.nouns.filter((r) => allowed(r[0])), adjs: t.adjs.filter((r) => allowed(r[0])), verbs: t.verbs.filter((r) => allowed(r[0])) },
    ]),
  );
  const fancy = Object.fromEntries(
    Object.entries(index.fancy)
      .map(([w, alts]) => [w, alts.filter(allowed)])
      .filter(([w, alts]) => alts.length && allowed(w)),
  );
  const letters = Object.fromEntries(Object.entries(index.letters ?? {}).map(([k, words]) => [k, words.filter(allowed)]));
  const rhymeOf = new Map();
  const zipf = new Map();
  for (const g of groups) {
    for (const [w, f] of g.items) {
      rhymeOf.set(w, g.key);
      zipf.set(w, f);
    }
  }
  for (const theme of Object.values(themes)) {
    for (const pool of ['nouns', 'adjs', 'verbs']) for (const row of theme[pool]) zipf.set(row[0].toLowerCase(), row[1]);
  }
  const longWords = Object.entries(index.syllables)
    .filter(([w, n]) => n === 6 && /^[a-z]{10,}$/.test(w) && allowed(w))
    .map(([w]) => w);
  const known = new Set([...Object.keys(index.syllables), ...zipf.keys()]);
  return {
    themes,
    themeIds: Object.keys(themes),
    groups,
    groupByKey: new Map(groups.map((g) => [g.key, g])),
    rhymeOf,
    zipf,
    fancy,
    letters,
    offensive,
    /** Is this a real dictionary word? Invented words must not be. */
    isReal: (w) => known.has(w),
    longWords: longWords.length ? longWords : ['hypothetically', 'irresponsibility', 'incomprehensibly'],
  };
}

export function parseRerolls(value) {
  const out = {};
  if (!value) return out;
  if (typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) if (/^\d+$/.test(k) && Number(v) > 0) out[k] = Math.min(99, Number(v));
    return out;
  }
  for (const part of String(value).split(',')) {
    const [i, n] = part.split('.').map(Number);
    if (Number.isInteger(i) && i >= 0 && i < 60 && n > 0) out[i] = Math.min(99, n);
  }
  return out;
}

export function rerollsToString(rerolls) {
  return Object.entries(rerolls ?? {})
    .filter(([, n]) => n > 0)
    .map(([i, n]) => `${i}.${n}`)
    .join(',');
}

export function normalizeOptions(opts = {}) {
  const form = FORM_IDS.includes(opts.form) ? opts.form : 'haiku';
  const theme = /^[a-z]{2,20}$/.test(String(opts.theme ?? '')) ? String(opts.theme) : 'random';
  const b = Number.parseInt(opts.badness, 10);
  const badness = Number.isFinite(b) ? Math.min(5, Math.max(1, b)) : 3;
  const about = String(opts.about ?? '')
    .replace(/[{}<>\u0000-\u001f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 40);
  const seed = /^[a-z0-9]{1,16}$/i.test(String(opts.seed ?? '')) ? String(opts.seed) : newSeed();
  const voice = VOICE_IDS.includes(opts.voice) ? opts.voice : 'none';
  const rawExtras = Array.isArray(opts.extras) ? opts.extras : String(opts.extras ?? '').split(/[,\s]+/);
  const extras = EXTRA_IDS.filter((x) => rawExtras.includes(x));
  const scheme = String(opts.scheme ?? 'ABAB CDCD').toUpperCase().replace(/[^A-Z\s-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60) || 'ABAB';
  const s = Number.parseInt(opts.syllables, 10);
  const syllables = Number.isFinite(s) ? Math.min(14, Math.max(2, s)) : 8;
  const rerolls = parseRerolls(opts.rerolls);
  // Presses of "Make it worse" (positive) or "Make it better" (negative) on this poem.
  const w = Number.parseInt(opts.worse, 10);
  const worse = Number.isFinite(w) ? Math.min(MAX_LEVEL - badness, Math.max(1 - badness, w)) : 0;
  return { form, theme, badness, about, seed, voice, extras, scheme, syllables, rerolls, worse };
}

export function generatePoem(rawOptions, lex) {
  if (!lex) throw new Error('generatePoem needs the lexicon: call prepareLexicon() on engine.json first.');
  const options = normalizeOptions(rawOptions);
  const { form: formId, badness, about, seed, extras } = options;
  const base = [seed, formId, options.theme, badness, about.toLowerCase()].join('|');
  const rng = createRng(base);
  const themeId = lex.themes[options.theme] ? options.theme : rng.pick(lex.themeIds);
  const form = FORMS[formId];
  const theme = lex.themes[themeId];
  const pen = byline(rng, badness);
  const layout = layoutFor(form, options, rng, about || theme.label);

  const ctx = {
    rng,
    lex,
    vocab: themeVocab(theme, badness),
    formId,
    form,
    about,
    badness,
    poet: pen.split(' ')[0],
    thesaurus: extras.includes('thesaurus') ? 0.6 : THESAURUS[badness],
    // A swap only shows if the line that holds it wins, so give swaps a head start.
    swapBonus: extras.includes('thesaurus') ? 1.5 : badness >= 4 ? 0.4 : 0,
    nonsense: NONSENSE[badness],
    coinBonus: badness >= 5 ? 1.2 : badness >= 4 ? 0.6 : 0,
    coined: [],
    alliteration: null,
    usedNouns: new Set(),
    usedTemplates: new Set(),
    usedWords: new Set(),
    swaps: 0,
    notes: [],
    formNotes: [],
  };
  if (extras.includes('alliteration')) ctx.alliteration = pickAlliterationLetter(ctx);

  // Fixed end words: six for a sestina, one repeated word for a ghazal.
  const singles = ctx.vocab.nouns.filter((n) => /^[a-z]+$/.test(n.word));
  ctx.sestina = rng.shuffle(singles.length >= 6 ? singles : ctx.vocab.nouns).slice(0, 6).map((n) => n.word);
  ctx.radif = rng.weighted(singles.map((n) => ({ value: n.word, weight: n.weight })));
  ctx.name = about || rng.pick(NAME_FALLBACK);

  const rhymeWords = assignRhymes(ctx, layout.lines);

  // Write each original line with its own random stream, so that rewriting one
  // line later (a "reroll") can't change any of the others.
  const isEcho = (spec, i) => spec.copy !== undefined || spec.echo || spec.name || (spec.refrain && layout.lines.findIndex((s) => s.refrain === spec.refrain) !== i);
  const writeLine = (i, salt) => {
    const spec = layout.lines[i];
    ctx.rng = createRng(`${base}|line${i}|${salt}`);
    let body = composeLine(ctx, spec, rhymeWords[i]);
    if (badness >= 2 && !spec.pool && !spec.letter && !form.style && ctx.rng.chance(0.03 * badness)) {
      body = `${ctx.rng.pick(INTERJECTIONS)}, ${lowerFirst(body, ctx)}`;
    }
    return body;
  };
  const sources = layout.lines.map((spec, i) => (isEcho(spec, i) ? null : writeLine(i, 0)));
  for (const [i, n] of Object.entries(options.rerolls)) {
    if (sources[i] !== null && sources[i] !== undefined) sources[i] = writeLine(Number(i), n);
  }

  const bodies = [];
  const refrains = {};
  layout.lines.forEach((spec, i) => {
    if (spec.refrain && refrains[spec.refrain]) return bodies.push(refrains[spec.refrain]);
    if (spec.copy !== undefined) return bodies.push(bodies[spec.copy]);
    if (spec.echo) return bodies.push(openingWords(bodies[0], spec.syl));
    if (spec.name) return bodies.push(ctx.name);
    if (spec.refrain) refrains[spec.refrain] = sources[i];
    bodies.push(sources[i]);
  });
  ctx.rng = rng;

  shout(ctx, bodies, rhymeWords);
  let stanzas = punctuate(ctx, bodies, layout.stanzas);
  if (ctx.swaps > 0 && !extras.includes('thesaurus')) ctx.notes.push('The poet has recently discovered the thesaurus.');
  if (ctx.coined.length) {
    ctx.notes.unshift(`“${ctx.coined[0]}” is not in any dictionary. The poet considers this the dictionary’s problem.`);
  }

  // "Make it worse" and "Make it better" change these lines rather than writing new ones.
  const level = badness + options.worse;
  const worseNotes = [];
  let titleTail = '';
  if (options.worse > 0) {
    const swapCount = { n: 0 };
    const grand = Math.min(1, 0.4 + 0.07 * level);
    const coin = (r, pos) => coinWord(r, pos, { isReal: lex.isReal, grand });
    const result = worsenStanzas(stanzas, options.worse, base, { coin, fancy: lex.fancy, swaps: swapCount });
    stanzas = result.stanzas;
    ctx.swaps += swapCount.n;
    ctx.coined.push(...result.coined);
    worseNotes.push(...worseFootnotes(level, new Set(ctx.coined).size));
    if (options.worse >= 3) {
      const tr = createRng(`${base}|worse-title`);
      const a = coin(tr, 'adj').word;
      titleTail = `: A ${titleCase(a)} ${tr.pick(['Lament', 'Rhapsody', 'Ululation', 'Proclamation', 'Effusion'])} in ${tr.pick(['Several', 'Too Many', 'Forty-Two', 'Countless'])} Parts`;
    }
  } else if (options.worse < 0) {
    stanzas = polishStanzas(stanzas, -options.worse);
  }

  const poem = {
    options,
    themeId,
    themeLabel: theme.label,
    formName: form.name,
    style: form.style ?? 'default',
    title: makeTitle(ctx) + titleTail,
    stanzas,
    byline: pen,
    review: review(rng, badness),
    level,
    notes: options.worse <= -4 ? ctx.formNotes : [...ctx.formNotes, ...(badness >= 3 || options.worse > 0 ? ctx.notes.slice(0, 2) : []), ...worseNotes],
    // Which lines can be rewritten on their own (repeats follow their source line).
    editable: layout.lines.map((spec, i) => !isEcho(spec, i)),
  };
  poem.report = reportCard(ctx, layout, poem.stanzas, rhymeWords);

  const pimpRng = createRng(`${base}|pimp|${options.voice}|${extras.join(',')}`);
  const ethForms = ctx.vocab.verbs.map((v) => [v.s, v.word.replace(/e$/, '') + 'eth']).filter(([s]) => /^[a-z]+$/.test(s));
  const fillFn = (t) => clean(fill({ ...ctx, rng: pimpRng, thesaurus: 0, nonsense: 0 }, t.replace(/\{S\}/g, about || 'my {N}'), ''));
  return pimpPoem(poem, options, pimpRng, fillFn, { ethForms });
}

/** Plain-text version for copying and reading aloud. */
export function poemToText(poem, { includeExtras = true } = {}) {
  const parts = [poem.title, ''];
  for (const f of poem.front ?? []) parts.push(f.cite ? `${f.text}\n${f.cite}` : f.text, '');
  parts.push(poem.stanzas.map((s) => s.join('\n')).join('\n\n'));
  for (const b of poem.back ?? []) parts.push('', b.text);
  if (includeExtras) {
    parts.push('', `by ${poem.byline}`);
    if (poem.award) parts.push(`(${poem.award})`);
    for (const note of poem.notes) parts.push('', `* ${note}`);
  }
  return parts.join('\n');
}

// ---------------------------------------------------------------------------
// Vocabulary

function themeVocab(theme, badness) {
  const ok = (row) => row[2] >= 3 || row[1] >= WORD_MIN_ZIPF[badness];
  const weight = (row) => (row[2] >= 3 ? SEED_WEIGHT[badness] : 1);
  return {
    nouns: theme.nouns.filter(ok).map((r) => ({ word: r[0], plural: r[3], weight: weight(r) })),
    adjs: theme.adjs.filter(ok).map((r) => ({ word: r[0], weight: weight(r) })),
    verbs: theme.verbs.filter(ok).map((r) => ({ word: r[0], s: r[3], ed: r[4], ing: r[5], weight: weight(r) })),
  };
}

function pickAlliterationLetter(ctx) {
  if (ctx.about && /^[a-z]/i.test(ctx.about.replace(/^(my|the|a|an)\s+/i, ''))) {
    return ctx.about.replace(/^(my|the|a|an)\s+/i, '')[0].toLowerCase();
  }
  const counts = {};
  for (const pool of [ctx.vocab.nouns, ctx.vocab.adjs, ctx.vocab.verbs]) {
    for (const e of pool) counts[e.word[0].toLowerCase()] = (counts[e.word[0].toLowerCase()] ?? 0) + 1;
  }
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
}

// ---------------------------------------------------------------------------
// Rhymes

function assignRhymes(ctx, lines) {
  const { rng, badness, form, lex, vocab } = ctx;
  const words = new Array(lines.length).fill(null);
  const groups = new Map();
  const seenRefrains = new Set();

  lines.forEach((spec, i) => {
    if (!spec.rhyme || spec.copy !== undefined || spec.echo || spec.name) return;
    if (spec.refrain) {
      if (seenRefrains.has(spec.refrain)) return;
      seenRefrains.add(spec.refrain);
    }
    if (spec.fixedEnd) return;
    if (!groups.has(spec.rhyme)) groups.set(spec.rhyme, []);
    groups.get(spec.rhyme).push(i);
  });

  const themeNouns = new Set(vocab.nouns.map((n) => n.word.toLowerCase()));
  const minZipf = RHYME_MIN_ZIPF[badness];
  const maxSyl = badness <= 2 ? 3 : 9; // long rhyme words wreck the meter of a careful poet
  const eligible = (g) =>
    g.items
      .filter(([w, f, syl]) => (f >= minZipf || themeNouns.has(w)) && syl <= maxSyl && !lex.offensive.has(w))
      .map(([w]) => w);
  const usedGroups = new Set();

  for (const [letter, positions] of groups) {
    let forced = form.family?.[letter];
    // A clerihew rhymes with the subject's name, when the dictionary knows how it sounds.
    if (form.nameRhyme === letter) {
      const last = ctx.name.toLowerCase().split(/\s+/).pop().replace(/[^a-z]/g, '');
      forced = lex.rhymeOf.get(last) ?? null;
      if (!forced) ctx.formNotes.push(`Nothing rhymes with ${ctx.name}. The poet is choosing to believe otherwise.`);
    }
    let group;
    let pool;
    if (forced && lex.groupByKey.has(forced)) {
      group = lex.groupByKey.get(forced);
      pool = eligible(group);
      if (!pool.length) pool = group.items.map(([w]) => w);
    } else {
      const options = [];
      for (const g of lex.groups) {
        if (usedGroups.has(g.key)) continue;
        const candidates = eligible(g);
        if (candidates.length < Math.max(2, Math.min(positions.length, 8))) continue;
        const themed = candidates.some((w) => themeNouns.has(w));
        options.push({ value: { g, candidates }, weight: (themed ? 6 : 1) * Math.min(4, Math.sqrt(candidates.length)) });
      }
      ({ g: group, candidates: pool } = rng.weighted(options));
    }
    usedGroups.add(group.key);

    // Theme words that happen to rhyme go first; the rest are shuffled.
    const shuffled = rng.shuffle(pool);
    let ordered = [...shuffled.filter((w) => themeNouns.has(w)), ...shuffled.filter((w) => !themeNouns.has(w))];
    if (rng.chance(0.4)) ordered = shuffled;
    // Below "greeting-card grade", "moon" may not rhyme with "honeymoon".
    if (badness <= 2) {
      const picked = [];
      for (const w of ordered) if (!picked.some((p) => p.endsWith(w) || w.endsWith(p))) picked.push(w);
      if (picked.length >= Math.min(positions.length, ordered.length)) ordered = picked;
    }

    positions.forEach((pos, k) => {
      let word = ordered[k % ordered.length];
      if (k > 0 && rng.chance(RHYME_CRIME[badness])) word = rhymeCrime(ctx, group, ordered[0]) ?? word;
      words[pos] = word;
    });
  }
  return words;
}

function rhymeCrime(ctx, group, firstWord) {
  const { rng, badness, vocab, notes, lex } = ctx;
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
    const tail = (firstWord.match(/[aeiouy]+[^aeiouy]*e?$/) ?? [firstWord.slice(-3)])[0];
    for (const { word: noun } of rng.shuffle(vocab.nouns.filter((n) => /^[a-z]+$/.test(n.word)))) {
      const stem = noun.replace(/[aeiouy]+[^aeiouy]*$/, '');
      if (stem.length < 3 || !/[aeiouy]/.test(stem)) continue;
      const word = stem + tail;
      if (BLOCKED.test(word) || lex.offensive.has(word) || isProfane(word) || word === noun) continue;
      notes.push(`${/^[aeiou]/.test(word) ? 'An' : 'A'} "${word}" is, according to the poet, a real thing.`);
      return word;
    }
    return null;
  }
  // 'wrong': a word that does not rhyme at all.
  const other = rng.pick(lex.groups.filter((g) => g.key !== group.key && g.items[0][1] >= 3.5));
  if (!notes.some((n) => n.includes('accent'))) notes.push('Some rhymes only work in the poet’s accent.');
  return other.items[0][0];
}

// ---------------------------------------------------------------------------
// Lines

function templatePool(ctx, spec) {
  const pools = basePools(ctx, spec);
  if (!(spec.rhyme || spec.end) || spec.fixedEnd) return pools;
  const endsOnRhyme = (t) => /\{R\}["!?.]*$/.test(t.t);
  const [general, subject] = pools.map((p) => p.filter(endsOnRhyme));
  return [general.length ? general : LINE_TEMPLATES.filter(endsOnRhyme), subject];
}

function basePools(ctx, spec) {
  const { badness, form, about } = ctx;
  const ok = (t) => t.min <= badness && (t.maxBadness === undefined || badness <= t.maxBadness);
  if (spec.pool) return [FORM_TEMPLATES[spec.pool].filter(ok), []];
  if (form.people) return [[...PEOPLE_TEMPLATES, ...SHORT_TEMPLATES.slice(0, 6)].filter(ok), []];
  if (spec.syl <= 3) return [MICRO_TEMPLATES.filter(ok), []];
  if (spec.letter) return [SHORT_TEMPLATES.filter(ok), about ? SUBJECT_TEMPLATES.filter(ok) : []];
  if (spec.syl <= 7 || form.style === 'haiku') return [SHORT_TEMPLATES.filter(ok), about ? SUBJECT_TEMPLATES.filter(ok) : []];
  return [LINE_TEMPLATES.filter(ok), SUBJECT_TEMPLATES.filter(ok)];
}

function composeLine(ctx, spec, rhymeWord) {
  const { badness, about, usedTemplates, lex } = ctx;
  const rng = ctx.rng;
  const [general, subject] = templatePool(ctx, spec);
  const subjectShare = subject.length ? (about ? 0.3 : 0.08) : 0;
  const fixedEnd = spec.end ? (spec.end === 'radif' ? ctx.radif : ctx.sestina[Number(spec.end.split(':')[1])]) : null;
  const letter = spec.letter?.toLowerCase();

  const candidates = [];
  for (let i = 0; i < CANDIDATES; i++) {
    const template = rng.chance(subjectShare) ? rng.pick(subject) : rng.pick(general);
    const endWord = rhymeWord ?? fixedEnd ?? pickNoun(ctx);
    let text = fill(ctx, template.t, endWord);
    // Acrostic: the line must start with its letter. A bad poet simply bolts a word on the front.
    if (letter && !text.toLowerCase().startsWith(letter)) {
      const words = [...(lex.letters[letter] ?? []), ...(LETTER_FALLBACK[letter] ?? [])];
      const lead = words.length ? rng.pick(words) : letter;
      text = `${lead}, ${lowerFirst(text, ctx)}`;
    }
    const syl = countSyllables(clean(text));
    let score = Math.abs(syl - spec.syl);
    if (usedTemplates.has(template.t)) score += 4;
    score -= ctx.swapBonus * countMarks(text, SHOWY) + ctx.coinBonus * countMarks(text, COINED);
    candidates.push({ template, text, syl, score, endWord });
  }
  candidates.sort((x, y) => x.score - y.score);

  const topK = badness <= 3 ? 1 : badness === 4 ? 3 : 6;
  const choice = candidates[rng.int(0, Math.min(topK, candidates.length) - 1)];
  usedTemplates.add(choice.template.t);
  ctx.usedNouns.add(choice.endWord);
  ctx.swaps += countMarks(choice.text, SHOWY);
  for (const [, word] of choice.text.matchAll(/([A-Za-z]+)\u2061/g)) if (!ctx.coined.includes(word)) ctx.coined.push(word);

  let text = clean(choice.text);
  for (const w of text.toLowerCase().match(/[a-z'-]+/g) ?? []) ctx.usedWords.add(w);
  const padOk = badness >= 3 && ctx.form.style !== 'free' && ctx.form.style !== 'center' && !letter;
  if (padOk && choice.syl < spec.syl) text = pad(ctx, text, spec.syl - choice.syl);
  else if (badness >= 4 && choice.syl - spec.syl >= 3 && ctx.form.style !== 'free' && !ctx.notes.some((n) => n.includes('jazz'))) {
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

function openingWords(line, syl) {
  const words = line.replace(/[.,!?;:]+/g, '').split(' ');
  const out = [];
  for (const w of words) {
    out.push(w);
    if (countSyllables(out.join(' ')) >= syl) break;
  }
  return out.join(' ');
}

function pickNoun(ctx) {
  const { vocab, usedNouns } = ctx;
  const fresh = vocab.nouns.filter((n) => !usedNouns.has(n.word));
  return ctx.rng.weighted((fresh.length ? fresh : vocab.nouns).map((n) => ({ value: n.word, weight: allit(ctx, n) })));
}

const allit = (ctx, e) => e.weight * (ctx.alliteration && e.word[0].toLowerCase() === ctx.alliteration ? 8 : 1);

function fill(ctx, template, endWord) {
  const { vocab, about, badness, lex } = ctx;
  const rng = ctx.rng;
  const local = new Set([endWord]);
  const fresh = (list) => {
    const unused = list.filter((e) => !local.has(e.word) && !ctx.usedWords.has(e.word.toLowerCase()));
    const options = unused.length ? unused : list.filter((e) => !local.has(e.word));
    const entry = rng.weighted((options.length ? options : list).map((e) => ({ value: e, weight: allit(ctx, e) })));
    local.add(entry.word);
    return entry;
  };
  // At "Open-mic night" and worse, some words are the poet's own inventions.
  const invent = (list, pos) => {
    if (ctx.nonsense > 0 && rng.chance(ctx.nonsense)) {
      const entry = coinWord(rng, pos, { isReal: lex.isReal, grand: badness >= 5 ? 0.7 : 0.4 });
      local.add(entry.word);
      const mark = (w) => `${w}${COINED}`;
      return { ...entry, word: mark(entry.word), plural: entry.plural && mark(entry.plural), s: entry.s && mark(entry.s), ed: entry.ed && mark(entry.ed), ing: entry.ing && mark(entry.ing) };
    }
    return fresh(list);
  };
  // At higher badness the poet reaches for a thesaurus.
  const showy = (word) => {
    if (word.endsWith(COINED)) return word;
    const alts = lex.fancy[word.toLowerCase()];
    if (alts && rng.chance(ctx.thesaurus)) return `${rng.pick(alts)}${SHOWY}`;
    return word;
  };

  const text = template.replace(/\{(\w+)\}/g, (_, slot) => {
    switch (slot) {
      case 'N': case 'N2': case 'N3': case 'N4': return showy(invent(vocab.nouns, 'noun').word);
      case 'n': return invent(vocab.nouns, 'noun').word.toLowerCase();
      case 'Ns': case 'Ns2': return invent(vocab.nouns, 'noun').plural;
      case 'A': case 'A2': case 'A3': return showy(invent(vocab.adjs, 'adj').word);
      case 'V': case 'V2': return invent(vocab.verbs, 'verb').word;
      case 'Vs': return invent(vocab.verbs, 'verb').s;
      case 'Ved': case 'Ved2': return invent(vocab.verbs, 'verb').ed;
      case 'Ving': case 'Ving2': case 'Ving3': return invent(vocab.verbs, 'verb').ing;
      case 'S': return about || `${rng.pick(['my', 'the'])} ${fresh(vocab.nouns).word}`;
      case 'P': return rng.pick(PEOPLE);
      case 'Poet': return ctx.poet;
      case 'Long': return rng.pick(lex.longWords);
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

      if (form.style === 'free') {
        line = line.toLowerCase().replace(/[.,;]$/, '');
        if (lastInPoem && badness >= 2) line += rng.pick(['.', '...', '?']);
      } else if (form.style === 'haiku') {
        line = index === 0 ? capitalize(line) : lowerFirst(line, ctx);
        if (lastInPoem && !/[.!?]$/.test(line)) line += badness >= 4 ? '!' : '.';
      } else if (form.style === 'center') {
        line = capitalize(line);
        if (lastInPoem && !/[.!?]$/.test(line)) line += '.';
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
  let title = clean(fill({ ...ctx, rng }, template, ''));
  if (formId === 'freeverse') title = title.toLowerCase();
  else title = titleCase(title);
  if (badness >= 3 && formId !== 'freeverse' && rng.chance(0.15 * (badness - 2))) title += rng.pick(TITLE_SUFFIXES);
  return title;
}

// ---------------------------------------------------------------------------
// The report card: how the poem measured up, for anyone who wants to know.

const GRADE_COMMENTS = {
  A: 'Suspiciously competent. Are you sure this is bad poetry?',
  B: 'Solid work. Somewhere, a greeting card company is interested.',
  C: 'Average in every way, which is its own kind of achievement.',
  D: 'Ambitious. Misguided. Brave.',
  F: 'A masterpiece of failure. The poet should be very proud.',
};

function reportCard(ctx, layout, stanzas, rhymeWords) {
  const lines = stanzas.flat();
  let onMeter = 0;
  let measured = 0;
  layout.lines.forEach((spec, i) => {
    if (spec.name || spec.echo || ctx.form.style === 'free') return;
    measured++;
    if (Math.abs(countSyllables(lines[i]) - spec.syl) <= 1) onMeter++;
  });

  const groups = {};
  layout.lines.forEach((spec, i) => {
    if (spec.rhyme && rhymeWords[i]) (groups[spec.rhyme] ??= []).push(rhymeWords[i]);
  });
  let rhymes = 0;
  let rhymeTotal = 0;
  for (const words of Object.values(groups)) {
    const keys = words.map((w) => ctx.lex.rhymeOf.get(w.toLowerCase()) ?? `?${w}`);
    const main = keys[0];
    for (let k = 1; k < words.length; k++) {
      rhymeTotal++;
      if (keys[k] === main && words[k] !== words[0]) rhymes++;
    }
  }

  const words = (lines.join(' ').toLowerCase().match(/[a-z]+/g) ?? []);
  const known = words.filter((w) => ctx.lex.zipf.has(w) && w.length > 3);
  const rarest = known.sort((a, b) => ctx.lex.zipf.get(a) - ctx.lex.zipf.get(b))[0] ?? null;

  const meter = measured ? Math.round((onMeter / measured) * 100) : null;
  const rhyme = rhymeTotal ? Math.round((rhymes / rhymeTotal) * 100) : null;
  const scores = [meter, rhyme].filter((v) => v !== null);
  const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 50;
  const grade = avg >= 90 ? 'A' : avg >= 75 ? 'B' : avg >= 60 ? 'C' : avg >= 40 ? 'D' : 'F';

  return {
    grade,
    comment: GRADE_COMMENTS[grade],
    meter,
    rhyme,
    lines: lines.length,
    words: words.length,
    uniqueWords: new Set(words).size,
    rarest,
    thesaurusSwaps: ctx.swaps,
  };
}

const countMarks = (text, mark) => text.split(mark).length - 1;

const WORSE_NOTES = [
  [6, (n) => `The poet invented ${n} new word${n === 1 ? '' : 's'} for this poem alone. The dictionary has not been consulted.`],
  [7, () => 'Several lines have escaped the meter entirely and are now living wild.'],
  [8, () => 'Reading this aloud is not recommended within earshot of houseplants.'],
  [9, () => 'A committee was formed to review this poem. The committee has not been seen since.'],
  [10, () => 'This poem has been officially classified as a hazard to passing ships.'],
];

function worseFootnotes(level, coinedCount) {
  return WORSE_NOTES.filter(([min]) => level >= min).map(([, note]) => note(coinedCount)).slice(-2);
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
  if (ctx?.name && s.startsWith(ctx.name)) return s;
  return s.charAt(0).toLowerCase() + s.slice(1);
}
