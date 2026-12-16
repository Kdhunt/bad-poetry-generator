import '@fontsource/libre-caslon-text/400.css';
import '@fontsource/libre-caslon-text/400-italic.css';
import '@fontsource/libre-caslon-text/700.css';
import '@fontsource-variable/bricolage-grotesque';
import './styles.css';

import { generatePoem, normalizeOptions, poemToText } from './engine/generate.js';
import { FORMS, FORM_IDS } from './engine/forms.js';
import { THEMES, THEME_IDS } from './engine/words.js';
import { BADNESS_LEVELS } from './engine/flourish.js';
import { hashString, newSeed } from './engine/rng.js';

const $ = (id) => document.getElementById(id);
const els = {
  form: $('controls'),
  formOptions: $('form-options'),
  formBlurb: $('form-blurb'),
  theme: $('theme'),
  about: $('about'),
  badness: $('badness'),
  badnessName: $('badness-name'),
  badnessHint: $('badness-hint'),
  generate: $('generate'),
  poem: $('poem'),
  review: $('review'),
  copy: $('copy'),
  share: $('share'),
  save: $('save'),
  speak: $('speak'),
  status: $('status'),
  savedList: $('saved-list'),
  savedEmpty: $('saved-empty'),
};

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let current = null;

// ---------------------------------------------------------------------------
// Controls

function buildControls() {
  FORM_IDS.forEach((id, i) => {
    const label = document.createElement('label');
    label.className = 'chip';
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'form';
    input.value = id;
    if (i === 0) input.checked = true;
    const text = document.createElement('span');
    text.textContent = FORMS[id].name;
    label.append(input, text);
    els.formOptions.append(label);
  });

  const surprise = new Option('Surprise me', 'random');
  els.theme.append(surprise);
  for (const id of THEME_IDS) els.theme.append(new Option(THEMES[id].label, id));

  els.formOptions.addEventListener('change', updateHints);
  els.badness.addEventListener('input', updateHints);
}

function readControls() {
  return {
    form: els.form.elements.form.value,
    theme: els.theme.value,
    about: els.about.value,
    badness: els.badness.value,
  };
}

function writeControls(options) {
  for (const input of els.form.elements.form) input.checked = input.value === options.form;
  els.theme.value = options.theme;
  els.about.value = options.about;
  els.badness.value = options.badness;
  updateHints();
}

function updateHints() {
  const formId = els.form.elements.form.value;
  els.formBlurb.textContent = FORMS[formId].blurb;
  const level = BADNESS_LEVELS[Number(els.badness.value) - 1];
  els.badnessName.textContent = level.name;
  els.badnessHint.textContent = level.hint;
  els.badness.setAttribute('aria-valuetext', `${level.level}: ${level.name}`);
}

// ---------------------------------------------------------------------------
// Rendering

function tileTilt(seed, i) {
  const h = hashString(`${seed}:${i}`);
  return ((h % 9) - 4) * 0.45; // -1.8deg .. 1.8deg
}

function renderPoem(poem, { animate = true } = {}) {
  current = poem;
  const seed = poem.options.seed;
  const frag = document.createDocumentFragment();
  let n = 0;

  const tiles = (text, className) => {
    const p = document.createElement('p');
    p.className = className;
    text.split(' ').forEach((word, i) => {
      if (i > 0) p.append(' ');
      const span = document.createElement('span');
      span.className = 'tile';
      span.textContent = word;
      span.style.setProperty('--tilt', `${tileTilt(seed, n)}deg`);
      span.style.setProperty('--i', String(n));
      n++;
      p.append(span);
    });
    return p;
  };

  const heading = document.createElement('h2');
  heading.className = 'poem-title';
  heading.append(...tiles(poem.title, 'line').childNodes);
  frag.append(heading);

  for (const stanza of poem.stanzas) {
    const div = document.createElement('div');
    div.className = 'stanza';
    for (const line of stanza) div.append(tiles(line, 'line'));
    frag.append(div);
  }

  const by = tiles(`by ${poem.byline}`, 'line byline');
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

  els.poem.classList.toggle('is-dropping', animate && !reduceMotion.matches);
  els.poem.replaceChildren(frag);
  els.poem.dataset.form = poem.options.form;

  renderReview(poem.review);
  els.save.textContent = isSaved(poem) ? 'Saved' : 'Save';
  els.save.setAttribute('aria-pressed', String(isSaved(poem)));
  stopSpeaking();
}

function renderReview({ stars, quote, source }) {
  const rating = document.createElement('p');
  rating.className = 'stars';
  rating.textContent = '★'.repeat(stars) + '☆'.repeat(5 - stars);
  rating.setAttribute('aria-label', `${stars} out of 5 stars`);
  const q = document.createElement('blockquote');
  q.textContent = `“${quote}”`;
  const cite = document.createElement('p');
  cite.className = 'critic';
  cite.textContent = `— ${source}`;
  els.review.replaceChildren(rating, q, cite);
}

// ---------------------------------------------------------------------------
// Generating and sharing

function optionsToHash(o) {
  const p = new URLSearchParams({ f: o.form, t: o.theme, b: String(o.badness), s: o.seed });
  if (o.about) p.set('a', o.about);
  return `#${p}`;
}

function hashToOptions(hash) {
  const p = new URLSearchParams(hash.replace(/^#/, ''));
  if (!p.get('s')) return null;
  return normalizeOptions({ form: p.get('f'), theme: p.get('t'), badness: p.get('b'), seed: p.get('s'), about: p.get('a') ?? '' });
}

function write(options, { animate = true } = {}) {
  const poem = generatePoem(options);
  history.replaceState(null, '', optionsToHash(poem.options));
  renderPoem(poem, { animate });
  return poem;
}

els.form.addEventListener('submit', (event) => {
  event.preventDefault();
  write({ ...readControls(), seed: newSeed() });
  els.generate.textContent = 'Write another';
  announce('New poem written.');
});

window.addEventListener('hashchange', () => {
  const options = hashToOptions(location.hash);
  if (options && (!current || optionsToHash(options) !== optionsToHash(current.options))) {
    writeControls(options);
    write(options);
  }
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

els.copy.addEventListener('click', async () => {
  if (!current) return;
  announce((await copyText(poemToText(current))) ? 'Poem copied.' : 'Copying failed. Select the poem and copy it by hand.');
});

els.share.addEventListener('click', async () => {
  if (!current) return;
  const url = `${location.origin}${location.pathname}${optionsToHash(current.options)}`;
  announce((await copyText(url)) ? 'Share link copied. Anyone who opens it sees this exact poem.' : `Copying failed. The link is: ${url}`);
});

// Read aloud, for people who would rather listen than squint.
const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
if (synth) els.speak.hidden = false;

function stopSpeaking() {
  if (synth?.speaking) synth.cancel();
  els.speak.textContent = 'Read aloud';
}

els.speak.addEventListener('click', () => {
  if (!synth || !current) return;
  if (synth.speaking) {
    stopSpeaking();
    return;
  }
  const utterance = new SpeechSynthesisUtterance(poemToText(current).replace(/\*/g, ''));
  utterance.rate = 0.92;
  utterance.pitch = 1.05;
  utterance.onend = () => (els.speak.textContent = 'Read aloud');
  els.speak.textContent = 'Stop reading';
  synth.speak(utterance);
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

const keyOf = (o) => optionsToHash(o);
const isSaved = (poem) => loadSaved().some((s) => s.key === keyOf(poem.options));

function renderSaved() {
  const list = loadSaved();
  els.savedList.replaceChildren(
    ...list.map((item) => {
      const li = document.createElement('li');
      const open = document.createElement('a');
      open.href = item.key;
      open.className = 'saved-open';
      open.textContent = item.title;
      const meta = document.createElement('span');
      meta.className = 'saved-meta';
      meta.textContent = `${FORMS[item.options.form]?.name ?? 'Poem'}, ${BADNESS_LEVELS[item.options.badness - 1]?.name.toLowerCase() ?? ''}`;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'saved-remove';
      remove.textContent = 'Remove';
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

els.save.addEventListener('click', () => {
  if (!current) return;
  const key = keyOf(current.options);
  const list = loadSaved();
  if (list.some((s) => s.key === key)) {
    announce('This poem is already saved.');
    return;
  }
  list.unshift({ key, title: current.title, options: current.options, savedAt: Date.now() });
  if (!storeSaved(list.slice(0, 50))) {
    announce('This browser blocked saving. Use Copy share link to keep the poem instead.');
    return;
  }
  els.save.textContent = 'Saved';
  els.save.setAttribute('aria-pressed', 'true');
  renderSaved();
  announce(`Saved “${current.title}”.`);
});

// ---------------------------------------------------------------------------
// Start

buildControls();
const fromLink = hashToOptions(location.hash);
const start = fromLink ?? { form: 'limerick', theme: 'random', badness: 3, about: '', seed: newSeed() };
writeControls(normalizeOptions(start));
write(start, { animate: !fromLink });
renderSaved();
