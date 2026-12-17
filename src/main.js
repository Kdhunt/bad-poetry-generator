import '@fontsource/libre-caslon-text/400.css';
import '@fontsource/libre-caslon-text/400-italic.css';
import '@fontsource/libre-caslon-text/700.css';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource/special-elite/400.css';
import '@fontsource/caveat/400.css';
import '@fontsource/unifrakturmaguntia/400.css';
import '@fontsource/monoton/400.css';
import './styles.css';

import { generatePoem, normalizeOptions, poemToText, prepareLexicon, rerollsToString, parseRerolls, MAX_LEVEL } from './engine/generate.js';
import { FORMS, FORM_IDS, FORM_GROUPS, SCHEME_PRESETS } from './engine/forms.js';
import { BADNESS_LEVELS } from './engine/flourish.js';
import { VOICES, VOICE_IDS, EXTRAS, EXTRA_IDS } from './engine/pimp.js';
import { hashString, newSeed } from './engine/rng.js';
import { createLexicon } from './lexicon.js';

const lexicon = createLexicon('./lexicon');
let lex = null;
let current = null;

const SKINS = {
  fridge: 'Fridge magnets',
  ransom: 'Ransom note',
  notebook: 'Notebook',
  typewriter: 'Typewriter',
  card: 'Greeting card',
  neon: 'Neon sign',
  manuscript: 'Illuminated manuscript',
};
const READING = {
  normal: { label: 'Normal', rate: 0.95, pitch: 1 },
  dramatic: { label: 'Dramatic', rate: 0.72, pitch: 0.8 },
  chipmunk: { label: 'Chipmunk', rate: 1.25, pitch: 2 },
  robot: { label: 'Robot', rate: 0.85, pitch: 0.1 },
  auctioneer: { label: 'Auctioneer', rate: 2, pitch: 1.1 },
};
let skin = 'fridge';
let reading = 'normal';

const $ = (id) => document.getElementById(id);
const els = {
  form: $('controls'),
  formSelect: $('form'),
  formBlurb: $('form-blurb'),
  theme: $('theme'),
  about: $('about'),
  badness: $('badness'),
  badnessName: $('badness-name'),
  badnessHint: $('badness-hint'),
  customFields: $('custom-fields'),
  syllableField: $('syllable-field'),
  scheme: $('scheme'),
  syllables: $('syllables'),
  generate: $('generate'),
  poem: $('poem'),
  front: $('front'),
  back: $('back'),
  review: $('review'),
  status: $('status'),
  voices: $('voices'),
  extras: $('extras'),
  skins: $('skins'),
  readingChips: $('reading'),
  report: $('report'),
  savedList: $('saved-list'),
  savedEmpty: $('saved-empty'),
  wordCard: $('word-card'),
  wordBody: $('word-body'),
  wordSearch: $('word-search'),
  wordQuery: $('word-query'),
};

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// ---------------------------------------------------------------------------
// Controls

function chip(name, value, label, type = 'radio', checked = false) {
  const wrap = document.createElement('label');
  wrap.className = 'chip';
  const input = document.createElement('input');
  input.type = type;
  input.name = name;
  input.value = value;
  input.checked = checked;
  const text = document.createElement('span');
  text.textContent = label;
  wrap.append(input, text);
  return wrap;
}

function buildControls() {
  els.formSelect.append(new Option('Surprise me', 'random'));
  for (const group of FORM_GROUPS) {
    const og = document.createElement('optgroup');
    og.label = group.label;
    for (const id of FORM_IDS) if (FORMS[id].group === group.id) og.append(new Option(FORMS[id].name, id));
    els.formSelect.append(og);
  }

  els.theme.append(new Option('Surprise me', 'random'));
  const themes = lex.themeIds.map((id) => [id, lex.themes[id].label]).sort((a, b) => a[1].localeCompare(b[1]));
  for (const [id, label] of themes) els.theme.append(new Option(label, id));

  for (const [scheme, label] of Object.entries(SCHEME_PRESETS)) {
    const o = document.createElement('option');
    o.value = scheme;
    o.label = label;
    $('scheme-presets').append(o);
  }

  for (const id of VOICE_IDS) els.voices.append(chip('voice', id, VOICES[id].label, 'radio', id === 'none'));
  for (const id of EXTRA_IDS) els.extras.append(chip('extra', id, EXTRAS[id].label, 'checkbox'));
  for (const [id, label] of Object.entries(SKINS)) els.skins.append(chip('skin', id, label, 'radio', id === 'fridge'));
  for (const [id, r] of Object.entries(READING)) els.readingChips.append(chip('reading', id, r.label, 'radio', id === 'normal'));

  els.formSelect.addEventListener('change', updateHints);
  els.badness.addEventListener('input', updateHints);
  els.voices.addEventListener('change', () => rewrite());
  els.extras.addEventListener('change', () => rewrite());
  els.skins.addEventListener('change', () => {
    skin = els.skins.querySelector('input:checked').value;
    rewrite({ animate: true });
  });
  els.readingChips.addEventListener('change', () => {
    reading = els.readingChips.querySelector('input:checked').value;
  });
}

function readControls() {
  let form = els.formSelect.value;
  if (form === 'random') form = FORM_IDS[Math.floor(Math.random() * FORM_IDS.length)];
  return {
    form,
    theme: els.theme.value,
    about: els.about.value,
    badness: els.badness.value,
    scheme: els.scheme.value,
    syllables: els.syllables.value,
    voice: els.voices.querySelector('input:checked')?.value ?? 'none',
    extras: [...els.extras.querySelectorAll('input:checked')].map((i) => i.value),
  };
}

function writeControls(o) {
  els.formSelect.value = o.form;
  els.theme.value = lex.themes[o.theme] ? o.theme : 'random';
  els.about.value = o.about;
  const level = o.badness + (o.worse ?? 0);
  els.badness.value = Math.min(5, Math.max(1, level));
  els.scheme.value = o.scheme;
  els.syllables.value = o.syllables;
  for (const input of els.voices.querySelectorAll('input')) input.checked = input.value === o.voice;
  for (const input of els.extras.querySelectorAll('input')) input.checked = o.extras.includes(input.value);
  for (const input of els.skins.querySelectorAll('input')) input.checked = input.value === skin;
  updateHints();
  showLevel(level);
}

function updateHints() {
  const formId = els.formSelect.value;
  els.formBlurb.textContent = formId === 'random' ? 'A different form every time.' : FORMS[formId].blurb;
  const custom = formId === 'custom';
  els.customFields.hidden = !custom;
  els.syllableField.hidden = !custom;
  showLevel(Number(els.badness.value));
}

/** Show a badness level by name. Levels past 5 are only reachable with "Make it worse". */
function showLevel(n) {
  const level = BADNESS_LEVELS[Math.min(MAX_LEVEL, Math.max(1, n)) - 1];
  els.badnessName.textContent = level.name;
  els.badnessHint.textContent = level.hint;
  els.badness.setAttribute('aria-valuetext', `${level.level}: ${level.name}`);
}

// ---------------------------------------------------------------------------
// Rendering

const tilt = (seed, i) => ((hashString(`${seed}:${i}`) % 9) - 4) * 0.45;

function tilesInto(el, text, counter, seed) {
  text.split(' ').forEach((word, i) => {
    if (i > 0) el.append(' ');
    const span = document.createElement('span');
    span.className = 'tile';
    span.textContent = word;
    span.style.setProperty('--tilt', `${tilt(seed, counter.n)}deg`);
    span.style.setProperty('--i', String(counter.n));
    span.dataset.r = String(hashString(`${seed}:r${counter.n}`) % 6);
    counter.n++;
    el.append(span);
  });
}

function renderPoem(poem, { animate = true, flashLine = null } = {}) {
  current = poem;
  const seed = poem.options.seed;
  const counter = { n: 0 };
  const frag = document.createDocumentFragment();

  const heading = document.createElement('h2');
  heading.className = 'poem-title';
  tilesInto(heading, poem.title, counter, seed);
  frag.append(heading);

  let index = 0;
  for (const stanza of poem.stanzas) {
    const div = document.createElement('div');
    div.className = 'stanza';
    for (const line of stanza) {
      const p = document.createElement('p');
      p.className = 'line';
      tilesInto(p, line, counter, seed);
      if (poem.editable?.[index]) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'reroll';
        btn.dataset.line = String(index);
        btn.setAttribute('aria-label', `Rewrite line ${index + 1}`);
        btn.title = 'Rewrite this line';
        btn.textContent = '↻';
        p.append(' ', btn);
      }
      if (flashLine === index) p.classList.add('is-new');
      div.append(p);
      index++;
    }
    frag.append(div);
  }

  const by = document.createElement('p');
  by.className = 'line byline';
  tilesInto(by, `by ${poem.byline}`, counter, seed);
  frag.append(by);

  if (poem.notes.length) {
    const notes = document.createElement('ul');
    notes.className = 'notes';
    for (const note of poem.notes) {
      const li = document.createElement('li');
      li.textContent = note;
      notes.append(li);
    }
    frag.append(notes);
  }

  els.poem.className = `poem skin-${skin} style-${poem.style}`;
  els.poem.classList.toggle('is-dropping', animate && !reduceMotion.matches);
  els.poem.replaceChildren(frag);
  els.poem.setAttribute('aria-busy', 'false');

  renderBlocks(els.front, poem.front);
  renderBlocks(els.back, poem.back);
  renderReview(poem);
  renderReport(poem.report);
  els.save.textContent = isSaved(poem) ? 'Saved' : 'Save';
  $('worse').disabled = poem.level >= MAX_LEVEL;
  $('better').disabled = poem.level <= 1;
  stopSpeaking();
}

function renderBlocks(container, blocks = []) {
  container.replaceChildren(
    ...blocks.map((b) => {
      const p = document.createElement('p');
      p.className = `block block--${b.kind}`;
      p.textContent = b.text;
      if (b.cite) {
        const cite = document.createElement('span');
        cite.className = 'block__cite';
        cite.textContent = b.cite;
        p.append(cite);
      }
      return p;
    }),
  );
}

function renderReview(poem) {
  const { stars, quote, source } = poem.review;
  const rating = document.createElement('p');
  rating.className = 'stars';
  rating.textContent = '★'.repeat(stars) + '☆'.repeat(5 - stars);
  rating.setAttribute('aria-label', `${stars} out of 5 stars`);
  const q = document.createElement('blockquote');
  q.textContent = `“${quote}”`;
  const cite = document.createElement('p');
  cite.className = 'critic';
  cite.textContent = `— ${source}`;
  const parts = [rating, q, cite];
  if (poem.award) {
    const award = document.createElement('p');
    award.className = 'award';
    award.textContent = `🏅 ${poem.award}`;
    parts.push(award);
  }
  els.review.replaceChildren(...parts);
}

function renderReport(r) {
  const row = (label, value) => {
    const dt = document.createElement('dt');
    dt.textContent = label;
    const dd = document.createElement('dd');
    dd.textContent = value;
    return [dt, dd];
  };
  const grade = document.createElement('p');
  grade.className = 'grade';
  const letter = document.createElement('span');
  letter.className = 'grade__letter';
  letter.textContent = r.grade;
  const comment = document.createElement('span');
  comment.textContent = r.comment;
  grade.append(letter, comment);
  const dl = document.createElement('dl');
  dl.append(
    ...row('Lines on the beat', r.meter === null ? 'Not applicable (free verse)' : `${r.meter}%`),
    ...row('Rhymes that actually rhyme', r.rhyme === null ? 'No rhymes required' : `${r.rhyme}%`),
    ...row('Words', `${r.words} (${r.uniqueWords} different)`),
    ...row('Rarest word', r.rarest ?? 'None worth mentioning'),
    ...row('Thesaurus swaps', String(r.thesaurusSwaps)),
  );
  els.report.replaceChildren(grade, dl);
}

// ---------------------------------------------------------------------------
// Generating and sharing

function optionsToHash(o) {
  const p = new URLSearchParams({ f: o.form, t: o.theme, b: String(o.badness), s: o.seed });
  if (o.about) p.set('a', o.about);
  if (o.voice !== 'none') p.set('v', o.voice);
  if (o.extras.length) p.set('x', o.extras.join(','));
  if (skin !== 'fridge') p.set('k', skin);
  if (o.form === 'custom') {
    p.set('c', o.scheme);
    p.set('y', String(o.syllables));
  }
  const r = rerollsToString(o.rerolls);
  if (r) p.set('r', r);
  if (o.worse) p.set('w', String(o.worse));
  return `#${p}`;
}

function hashToOptions(hash) {
  const p = new URLSearchParams(hash.replace(/^#/, ''));
  if (!p.get('s')) return null;
  if (SKINS[p.get('k')]) skin = p.get('k');
  return normalizeOptions({
    form: p.get('f'), theme: p.get('t'), badness: p.get('b'), seed: p.get('s'), about: p.get('a') ?? '',
    voice: p.get('v') ?? 'none', extras: p.get('x') ?? '', scheme: p.get('c') ?? undefined,
    syllables: p.get('y') ?? undefined, rerolls: parseRerolls(p.get('r')), worse: p.get('w') ?? 0,
  });
}

function write(options, view) {
  const poem = generatePoem(options, lex);
  history.replaceState(null, '', optionsToHash(poem.options));
  renderPoem(poem, view);
  return poem;
}

/** Regenerate the current poem with new pimp settings, keeping its seed and rewritten lines. */
function rewrite(view = { animate: false }) {
  if (!current) return;
  const c = readControls();
  write({ ...current.options, voice: c.voice, extras: c.extras }, view);
}

els.form.addEventListener('submit', (event) => {
  event.preventDefault();
  write({ ...readControls(), seed: newSeed(), rerolls: {}, worse: 0 });
  els.generate.textContent = 'Write another';
  announce('New poem written.');
});

// Worse and better change the poem on screen, one step at a time, instead of writing a new one.
function nudgeBadness(delta) {
  if (!current) return;
  const poem = write({ ...current.options, worse: current.options.worse + delta }, { animate: false });
  els.badness.value = Math.min(5, Math.max(1, poem.level));
  showLevel(poem.level);
  announce(`Badness is now “${BADNESS_LEVELS[poem.level - 1].name}”.`);
}
$('worse').addEventListener('click', () => nudgeBadness(1));
$('better').addEventListener('click', () => nudgeBadness(-1));

window.addEventListener('hashchange', () => {
  const options = hashToOptions(location.hash);
  if (lex && options && (!current || optionsToHash(options) !== optionsToHash(current.options))) {
    writeControls(options);
    write(options);
  }
});

// ---------------------------------------------------------------------------
// The poem: rewrite a line, look up a word, push magnets around

els.poem.addEventListener('click', (event) => {
  const btn = event.target.closest('.reroll');
  if (!btn || !current) return;
  const i = Number(btn.dataset.line);
  const rerolls = { ...current.options.rerolls, [i]: (current.options.rerolls[i] ?? 0) + 1 };
  write({ ...current.options, rerolls }, { animate: false, flashLine: i });
  els.poem.querySelector(`.reroll[data-line="${i}"]`)?.focus();
  announce(`Line ${i + 1} rewritten.`);
});

let drag = null;
els.poem.addEventListener('pointerdown', (event) => {
  const tile = event.target.closest('.tile');
  if (!tile || event.button !== 0) return;
  drag = { tile, x: event.clientX, y: event.clientY, dx: Number(tile.dataset.dx ?? 0), dy: Number(tile.dataset.dy ?? 0), moved: false, mouse: event.pointerType === 'mouse' };
});
window.addEventListener('pointermove', (event) => {
  if (!drag || !drag.mouse || skin !== 'fridge') return;
  const mx = event.clientX - drag.x;
  const my = event.clientY - drag.y;
  if (!drag.moved && Math.hypot(mx, my) < 5) return;
  if (!drag.moved) {
    drag.moved = true;
    drag.tile.classList.add('is-dragging');
  }
  drag.tile.dataset.dx = String(drag.dx + mx);
  drag.tile.dataset.dy = String(drag.dy + my);
  drag.tile.style.setProperty('--dx', `${drag.dx + mx}px`);
  drag.tile.style.setProperty('--dy', `${drag.dy + my}px`);
});
window.addEventListener('pointerup', () => {
  if (!drag) return;
  const { tile, moved } = drag;
  tile.classList.remove('is-dragging');
  drag = null;
  if (!moved) lookUp(tile.textContent);
});

// ---------------------------------------------------------------------------
// The dictionary card

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function wordButtons(words) {
  const wrap = el('p', 'word-links');
  words.forEach((w, i) => {
    if (i > 0) wrap.append(', ');
    const b = el('button', 'word-link', w);
    b.type = 'button';
    b.addEventListener('click', () => lookUp(w));
    wrap.append(b);
  });
  return wrap;
}

async function lookUp(raw) {
  const word = String(raw).replace(/[^A-Za-z' -]/g, '').replace(/^'+|'+$/g, '').trim();
  if (!word) return;
  els.wordBody.replaceChildren(el('p', 'word-loading', `Looking up “${word}”…`));
  if (!els.wordCard.open) els.wordCard.showModal();
  let entry = await lexicon.getWord(word);
  // Try the base form: "kittens" -> "kitten", "purred" -> "purr".
  for (const base of [word.replace(/s$/, ''), word.replace(/es$/, ''), word.replace(/ed$/, ''), word.replace(/ing$/, ''), word.replace(/ies$/, 'y')]) {
    if (entry) break;
    if (base !== word && base.length > 1) entry = await lexicon.getWord(base);
  }
  if (!entry) {
    els.wordBody.replaceChildren(
      el('h2', 'word-title', word),
      el('p', 'word-missing', 'Not in the dictionary. The poet may have invented it.'),
    );
    els.wordBody.querySelector('h2').id = 'word-title';
    return;
  }

  const title = el('h2', 'word-title', entry.word);
  title.id = 'word-title';
  const meta = el('p', 'word-meta');
  const bits = [];
  if (entry.pronunciation?.all) bits.push(`/${entry.pronunciation.all}/`);
  if (entry.syllables) bits.push(`${entry.syllables.count} syllable${entry.syllables.count === 1 ? '' : 's'}${entry.syllables.list?.length > 1 ? ` (${entry.syllables.list.join('·')})` : ''}`);
  if (entry.frequency) bits.push(entry.frequency >= 5 ? 'very common' : entry.frequency >= 3.5 ? 'common' : entry.frequency >= 2 ? 'uncommon' : 'rare');
  meta.textContent = bits.join(' · ');
  const parts = [title, meta];

  const results = entry.results ?? [];
  if (results.length) {
    const list = el('ol', 'word-defs');
    for (const r of results.slice(0, 4)) {
      const li = el('li');
      li.append(el('span', 'word-pos', r.partOfSpeech), ' ', r.definition);
      if (r.examples?.[0]) li.append(el('span', 'word-example', `“${r.examples[0]}”`));
      list.append(li);
    }
    parts.push(list);
    if (results.length > 4) parts.push(el('p', 'word-more', `…and ${results.length - 4} more meaning${results.length - 4 === 1 ? '' : 's'}.`));
  } else {
    parts.push(el('p', 'word-missing', 'No definition on file, but the dictionary knows how to say it.'));
  }

  const syns = [...new Set(results.flatMap((r) => r.synonyms ?? []))].filter((w) => !/\s/.test(w)).slice(0, 10);
  if (syns.length) parts.push(el('h3', 'word-sub', 'Synonyms'), wordButtons(syns));
  const ants = [...new Set(results.flatMap((r) => r.antonyms ?? []))].slice(0, 6);
  if (ants.length) parts.push(el('h3', 'word-sub', 'Opposites'), wordButtons(ants));
  els.wordBody.replaceChildren(...parts);

  const { rhymes } = await lexicon.rhymes(entry.word);
  if (rhymes.all.length) els.wordBody.append(el('h3', 'word-sub', 'Rhymes'), wordButtons(rhymes.all.slice(0, 14)));
}

els.wordSearch.addEventListener('submit', (event) => {
  event.preventDefault();
  lookUp(els.wordQuery.value);
  els.wordQuery.value = '';
});
els.wordCard.addEventListener('click', (event) => {
  if (event.target === els.wordCard) els.wordCard.close(); // click on the backdrop
});

// ---------------------------------------------------------------------------
// Actions

let statusTimer;
function announce(message) {
  els.status.textContent = message;
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => (els.status.textContent = ''), 3500);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}

$('copy').addEventListener('click', async () => {
  if (!current) return;
  announce((await copyText(poemToText(current))) ? 'Poem copied.' : 'Copying failed. Select the poem and copy it by hand.');
});

$('share').addEventListener('click', async () => {
  if (!current) return;
  const url = `${location.origin}${location.pathname}${optionsToHash(current.options)}`;
  announce((await copyText(url)) ? 'Share link copied. Anyone who opens it sees this exact poem.' : `Copying failed. The link is: ${url}`);
});

$('print').addEventListener('click', () => window.print());

// Read aloud, in a choice of voices.
const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
if (synth) $('speak').hidden = false;
else $('reading-group').hidden = true;

function stopSpeaking() {
  if (synth?.speaking) synth.cancel();
  $('speak').textContent = 'Read aloud';
}

$('speak').addEventListener('click', () => {
  if (!synth || !current) return;
  if (synth.speaking) return stopSpeaking();
  const utterance = new SpeechSynthesisUtterance(poemToText(current).replace(/\*/g, '').replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu, ''));
  utterance.rate = READING[reading].rate;
  utterance.pitch = READING[reading].pitch;
  // Prefer a voice that runs on this device, so the poem stays on this device.
  const local = synth.getVoices().find((v) => v.localService && v.lang.startsWith('en'));
  if (local) utterance.voice = local;
  utterance.onend = () => ($('speak').textContent = 'Read aloud');
  $('speak').textContent = 'Stop reading';
  synth.speak(utterance);
});

// Save as image: draw the poem onto a canvas in the current skin.
const SKIN_DRAW = {
  fridge: { bg: '#5d6a2b', ink: '#1d1c17', tile: '#fffdf6', font: '"Libre Caslon Text"', meta: '#e9e4c9' },
  ransom: { bg: '#2f2a24', ink: '#1d1c17', tile: 'mixed', font: '"Libre Caslon Text"', meta: '#e9e4c9' },
  notebook: { bg: '#fbfaf3', ink: '#1f3a8a', font: 'Caveat', meta: '#5b6b8c', size: 1.35 },
  typewriter: { bg: '#f3eee0', ink: '#222', font: '"Special Elite"', meta: '#555' },
  card: { bg: '#fde7ec', ink: '#7a1f3d', font: '"Libre Caslon Text"', italic: true, meta: '#9c4a64' },
  neon: { bg: '#141018', ink: '#ff5fd2', font: '"Bricolage Grotesque Variable"', glow: true, meta: '#7df9ff' },
  manuscript: { bg: '#f1e3c3', ink: '#3b2412', font: 'UnifrakturMaguntia', meta: '#6b4a2b' },
};
const RANSOM_COLORS = ['#fffdf6', '#f7e37c', '#ffd1dc', '#c8e6ff', '#d8f5c4', '#1d1c17'];

async function poemImage(poem) {
  await document.fonts.ready;
  const d = SKIN_DRAW[skin];
  const W = 1080;
  const pad = 90;
  const scale = d.size ?? 1;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const titleFont = `700 ${Math.round(50 * scale)}px ${d.font}`;
  const lineFont = `${d.italic ? 'italic ' : ''}${Math.round(34 * scale)}px ${d.font}`;
  const lineH = Math.round(54 * scale);

  const tiled = skin === 'fridge' || skin === 'ransom';
  // Measure a line the way it will be drawn: as tiles with padding, or as plain text.
  const widthOf = (text, isTiles) =>
    isTiles
      ? text.trim().split(' ').reduce((w, word) => w + ctx.measureText(word).width + 30, 0)
      : ctx.measureText(text).width;
  const wrap = (text, font, width, isTiles) => {
    ctx.font = font;
    const out = [];
    let line = '';
    for (const word of text.split(' ')) {
      const test = line ? `${line} ${word}` : word;
      if (widthOf(test, isTiles) > width && line) {
        out.push(line);
        line = `   ${word}`;
      } else line = test;
    }
    if (line) out.push(line);
    return out;
  };

  const rows = [];
  rows.push({ text: poem.title, font: titleFont, gap: 30 });
  for (const b of poem.front ?? []) rows.push({ text: b.text, font: `italic 26px ${d.font}`, gap: 18, meta: true });
  poem.stanzas.forEach((stanza, s) => {
    stanza.forEach((line, i) => rows.push({ text: line, font: lineFont, gap: i === stanza.length - 1 && s < poem.stanzas.length - 1 ? 28 : 0 }));
  });
  for (const b of poem.back ?? []) rows.push({ text: b.text, font: `italic 28px ${d.font}`, gap: 0, meta: true, before: 24 });
  rows.push({ text: `by ${poem.byline}`, font: `italic 26px ${d.font}`, gap: 0, meta: true, before: 30 });

  const laid = [];
  for (const row of rows) {
    const parts = wrap(row.text, row.font, W - pad * 2, tiled && !row.meta);
    parts.forEach((text, k) => laid.push({ ...row, text, gap: k === parts.length - 1 ? row.gap : 0, before: k === 0 ? row.before ?? 0 : 0 }));
  }
  const H = pad * 2 + laid.reduce((h, r) => h + lineH + r.gap + r.before, 0) + 60;
  canvas.width = W;
  canvas.height = H;

  ctx.fillStyle = d.bg;
  ctx.fillRect(0, 0, W, H);
  if (skin === 'notebook') {
    ctx.fillStyle = '#c9d6f2';
    for (let y = pad + lineH; y < H; y += lineH) ctx.fillRect(0, y, W, 2);
    ctx.fillStyle = '#f2b8b8';
    ctx.fillRect(70, 0, 3, H);
  }

  let y = pad;
  let tileIndex = 0;
  for (const row of laid) {
    y += row.before;
    ctx.font = row.font;
    ctx.textBaseline = 'middle';
    const isTiles = tiled && !row.meta;
    if (isTiles) {
      let x = pad + (row.text.startsWith('   ') ? 40 : 0);
      for (const word of row.text.trim().split(' ')) {
        const w = ctx.measureText(word).width + 22;
        const angle = (((hashString(`${poem.options.seed}:${tileIndex}`) % 9) - 4) * 0.45 * Math.PI) / 180;
        const fill = d.tile === 'mixed' ? RANSOM_COLORS[hashString(`${poem.options.seed}:r${tileIndex}`) % RANSOM_COLORS.length] : d.tile;
        ctx.save();
        ctx.translate(x + w / 2, y + lineH / 2);
        ctx.rotate(angle);
        ctx.shadowColor = 'rgba(0,0,0,0.35)';
        ctx.shadowBlur = 4;
        ctx.shadowOffsetY = 2;
        ctx.fillStyle = fill;
        ctx.fillRect(-w / 2, -lineH / 2 + 5, w, lineH - 10);
        ctx.shadowColor = 'transparent';
        ctx.fillStyle = fill === '#1d1c17' ? '#fffdf6' : d.ink;
        ctx.fillText(word, -w / 2 + 11, 2);
        ctx.restore();
        x += w + 8;
        tileIndex++;
      }
    } else {
      ctx.fillStyle = row.meta ? d.meta : d.ink;
      if (d.glow) {
        ctx.shadowColor = d.ink;
        ctx.shadowBlur = 18;
      }
      ctx.fillText(row.text, pad, y + lineH / 2);
      ctx.shadowBlur = 0;
    }
    y += lineH + row.gap;
  }
  ctx.font = '20px "Bricolage Grotesque Variable"';
  ctx.fillStyle = d.meta;
  ctx.fillText('Bad Poetry Generator · kdhunt.github.io/bad-poetry-generator', pad, H - 50);
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

$('image').addEventListener('click', async () => {
  if (!current) return;
  const blob = await poemImage(current);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${current.title.replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, ' ').slice(0, 60) || 'bad poem'}.png`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  announce('Image saved to your downloads.');
});

// ---------------------------------------------------------------------------
// Saved poems (this browser only)

const STORE_KEY = 'bad-poetry:saved';

function loadSaved() {
  try {
    const list = JSON.parse(localStorage.getItem(STORE_KEY) ?? '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function storeSaved(list) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

const keyOf = (o) => optionsToHash(normalizeOptions(o));
const isSaved = (poem) => loadSaved().some((s) => s.key === keyOf(poem.options));

function renderSaved() {
  const list = loadSaved();
  els.savedList.replaceChildren(
    ...list.map((item) => {
      const li = document.createElement('li');
      const open = el('a', 'saved-open', item.title);
      open.href = item.key;
      const options = normalizeOptions(item.options);
      const meta = el('span', 'saved-meta', `${FORMS[options.form]?.name ?? 'Poem'}, ${BADNESS_LEVELS[Math.min(MAX_LEVEL, Math.max(1, options.badness + (options.worse ?? 0))) - 1].name.toLowerCase()}`);
      const remove = el('button', 'saved-remove', 'Remove');
      remove.type = 'button';
      remove.setAttribute('aria-label', `Remove “${item.title}”`);
      remove.addEventListener('click', () => {
        storeSaved(loadSaved().filter((s) => s.key !== item.key));
        renderSaved();
        if (current) els.save.textContent = isSaved(current) ? 'Saved' : 'Save';
        announce(`Removed “${item.title}”.`);
      });
      li.append(open, meta, remove);
      return li;
    }),
  );
  els.savedEmpty.hidden = list.length > 0;
}

els.save = $('save');
els.save.addEventListener('click', () => {
  if (!current) return;
  const key = keyOf(current.options);
  const list = loadSaved();
  if (list.some((s) => s.key === key)) return announce('This poem is already saved.');
  list.unshift({ key, title: current.title, options: current.options, savedAt: Date.now() });
  if (!storeSaved(list.slice(0, 100))) return announce('This browser blocked saving. Use Copy share link to keep the poem instead.');
  els.save.textContent = 'Saved';
  renderSaved();
  announce(`Saved “${current.title}”.`);
});

// ---------------------------------------------------------------------------
// Start

async function start() {
  try {
    lex = prepareLexicon(await lexicon.loadEngineIndex());
  } catch {
    els.poem.replaceChildren(el('p', 'loading', 'The dictionary did not load. Check your connection and reload the page.'));
    return;
  }
  buildControls();
  const fromLink = hashToOptions(location.hash);
  const startOptions = fromLink ?? normalizeOptions({ form: 'limerick', theme: 'random', badness: 3, seed: newSeed() });
  writeControls(startOptions);
  write(startOptions, { animate: !fromLink });
  els.generate.disabled = false;
  renderSaved();
}

start();
