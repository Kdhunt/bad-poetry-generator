#!/usr/bin/env python3
"""Build the Bad Poetry Generator lexicon.

Merges three openly licensed sources into WordsAPI-style word entries:
  * Open English WordNet (CC BY 4.0): definitions, parts of speech, synonyms,
    antonyms, examples, type-of / part-of relations, IPA pronunciations
  * CMU Pronouncing Dictionary (BSD-2-Clause): pronunciations, syllables, rhymes
  * wordfreq (data CC BY-SA 4.0): word frequency on the Zipf scale

Usage:
  pip install wordfreq pyphen pyyaml
  git clone --depth 1 https://github.com/globalwordnet/english-wordnet
  git clone --depth 1 https://github.com/cmusphinx/cmudict
  python3 scripts/build_lexicon.py --oewn english-wordnet --cmudict cmudict --out public/lexicon
"""

import argparse
import glob
import gzip
import json
import os
import re
import sys
from collections import defaultdict

import pyphen
import yaml
from wordfreq import zipf_frequency

sys.path.insert(0, os.path.dirname(__file__))
from lexicon_themes import THEMES  # noqa: E402

POS_NAMES = {'n': 'noun', 'v': 'verb', 'a': 'adjective', 's': 'adjective', 'r': 'adverb', 'e': 'noun'}

# Synset relations, mapped to WordsAPI-style field names. Inverses are added.
SYNSET_RELATIONS = {
    'hypernym': 'typeOf',
    'instance_hypernym': 'instanceOf',
    'mero_part': 'hasParts',
    'mero_member': 'hasMembers',
    'mero_substance': 'hasSubstances',
    'similar': 'similarTo',
    'also': 'also',
    'entails': 'entails',
    'causes': 'causes',
    'attribute': 'attribute',
    'domain_topic': 'inCategory',
    'domain_region': 'inRegion',
}
INVERSES = {
    'typeOf': 'hasTypes',
    'instanceOf': 'hasInstances',
    'hasParts': 'partOf',
    'hasMembers': 'memberOf',
    'hasSubstances': 'substanceOf',
    'inCategory': 'hasCategories',
    'inRegion': 'regionOf',
}
LIST_CAP = 40  # very broad terms ("person") have thousands of subtypes

# Words never used to build poems (they stay in the dictionary itself).
FLAGGED = re.compile(
    r'\b(?:offensive|vulgar|obscene|derogatory|disparaging|contemptuous|pejorative|abusive)\s+'
    r'(?:term|terms|name|names|word|words|slang|expression|way)\b'
    r'|\bethnic slur\b|\b(?:a |an )?slur\b|\bvulgar slang\b|^\(vulgar\)|^\(obscene\)',
    re.I,
)
BLOCKLIST = set('''
fuck fucker fucking shit shitty piss pissed cunt cock cocks dick dicks prick twat wank wanker bollocks
bastard bitch bitches whore slut tits tit boob boobs ass arse asshole arsehole fag faggot dyke
nigger nigga coon chink gook spic kike wop jap paki raghead wetback retard retarded tranny
negro negroes cripple spastic midget rape raped rapist porn porno anal anus penis vagina semen
sperm orgasm masturbate masturbation dildo nazi nazis hitler cum jizz homo queer
'''.split())

# Everyday words whose WordNet entry also lists a slang sense. Poems never show
# definitions, so the everyday meaning is the one a reader sees.
ALLOW = set('name boy queen tool tie bull dirt curse oath shrimp taco fairy shaft swearing snake'.split())

# Fine in a dictionary, but they read wrong in a randomly assembled poem.
POEM_AVOID = set('''
gay sexy naughty potty rum hardcore nationalistic patriotic sore violent severe knockout blaster shooter
fuller boxer packer gig brit britt cox tar ben amazon charlotte veronica composite mum swift easter
inversion thermal herbal wine tank down man dying swollen junk sub special western stock beat drawn
engaged spent removed prima starring star major leading err fin salt dog chow pin steady display
solicit chase paw pat worship long time book page minister slave slot clerk hire server jack chief
spider wanderer supervisor android net binary bus configuration found establish reel flick wink
glare utopian visionary impractical lowering cutting threatening arch mocking teasing whiff shy
quest clip streak deliver tail trail hound dog spring run tick factor budget approximate gauge
cry pity sustain collapse die suffer void stripped blank glazed passenger commuter scooter launch pilot
nut corn yer lam cam lux corps settle hire weave surrey stray dairy mud oink
'''.split())

ARPA_TO_IPA = {
    'AA': 'ɑ', 'AE': 'æ', 'AH': 'ʌ', 'AO': 'ɔ', 'AW': 'aʊ', 'AY': 'aɪ', 'EH': 'ɛ', 'ER': 'ɝ', 'EY': 'eɪ',
    'IH': 'ɪ', 'IY': 'i', 'OW': 'oʊ', 'OY': 'ɔɪ', 'UH': 'ʊ', 'UW': 'u', 'B': 'b', 'CH': 'tʃ', 'D': 'd',
    'DH': 'ð', 'F': 'f', 'G': 'ɡ', 'HH': 'h', 'JH': 'dʒ', 'K': 'k', 'L': 'l', 'M': 'm', 'N': 'n', 'NG': 'ŋ',
    'P': 'p', 'R': 'ɹ', 'S': 's', 'SH': 'ʃ', 'T': 't', 'TH': 'θ', 'V': 'v', 'W': 'w', 'Y': 'j', 'Z': 'z', 'ZH': 'ʒ',
}

hyphenator = pyphen.Pyphen(lang='en_US')


def zipf(word):
    return round(zipf_frequency(word, 'en'), 2)


# ---------------------------------------------------------------------------
# Sources

def load_cmudict(path):
    pron = {}
    with open(os.path.join(path, 'cmudict.dict'), encoding='utf-8') as f:
        for line in f:
            line = line.split('#')[0].strip()
            if not line:
                continue
            word, *phones = line.split()
            word = re.sub(r'\(\d+\)$', '', word)
            pron.setdefault(word, []).append(phones)
    return pron


def arpa_to_ipa(phones):
    out = []
    for p in phones:
        base, stress = re.match(r'([A-Z]+)(\d?)', p).groups()
        if stress == '1':
            out.append('ˈ')
        elif stress == '2':
            out.append('ˌ')
        sym = ARPA_TO_IPA.get(base, '')
        if base == 'AH' and stress == '0':
            sym = 'ə'
        if base == 'ER' and stress == '0':
            sym = 'ɚ'
        out.append(sym)
    return ''.join(out)


def rhyme_key(phones):
    """Phones from the last stressed vowel to the end (a perfect rhyme)."""
    vowels = [i for i, p in enumerate(phones) if p[-1].isdigit()]
    if not vowels:
        return None
    stressed = [i for i in vowels if phones[i][-1] in '12']
    start = (stressed or vowels)[-1]
    primary = [i for i in vowels if phones[i][-1] == '1']
    if primary and primary[-1] >= len(phones) - 4:
        start = primary[-1]
    return ' '.join(re.sub(r'\d', '', p) for p in phones[start:])


def syllable_count(phones):
    return sum(1 for p in phones if p[-1].isdigit())


def load_oewn(path):
    yaml_dir = os.path.join(path, 'src', 'yaml')
    synsets = {}
    for file in sorted(glob.glob(os.path.join(yaml_dir, '*.yaml'))):
        name = os.path.basename(file)[:-5]
        if name.startswith('entries-') or name.startswith('frames'):
            continue
        with open(file, encoding='utf-8') as f:
            data = yaml.load(f, Loader=yaml.CSafeLoader)
        for sid, s in (data or {}).items():
            s['lexfile'] = name
            synsets[sid] = s

    entries = {}
    for file in sorted(glob.glob(os.path.join(yaml_dir, 'entries-*.yaml'))):
        with open(file, encoding='utf-8') as f:
            data = yaml.load(f, Loader=yaml.CSafeLoader)
        for lemma, by_pos in (data or {}).items():
            lemma = str(lemma)
            slot = entries.setdefault(lemma, {})
            for pos, e in by_pos.items():
                slot[pos] = e
    return synsets, entries


# ---------------------------------------------------------------------------
# Build

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--oewn', required=True)
    ap.add_argument('--cmudict', required=True)
    ap.add_argument('--out', required=True)
    args = ap.parse_args()

    print('Loading CMUdict…', file=sys.stderr)
    cmu = load_cmudict(args.cmudict)
    print('Loading Open English WordNet…', file=sys.stderr)
    synsets, entries = load_oewn(args.oewn)
    print(f'  {len(synsets):,} synsets, {len(entries):,} lemmas; {len(cmu):,} CMU words', file=sys.stderr)

    # Synset relations plus their inverses.
    rel = defaultdict(lambda: defaultdict(list))
    for sid, s in synsets.items():
        for key, field in SYNSET_RELATIONS.items():
            for target in s.get(key, []) or []:
                if target not in synsets:
                    continue
                rel[sid][field].append(target)
                inv = INVERSES.get(field)
                if inv:
                    rel[target][inv].append(sid)
                elif field in ('similarTo', 'also'):
                    rel[target][field].append(sid)

    # Sense id -> lemma, and sense-level relations.
    sense_lemma = {}
    for lemma, by_pos in entries.items():
        for pos, e in by_pos.items():
            for sense in e.get('sense', []) or []:
                sense_lemma[sense['id']] = lemma

    def members(sid):
        return [str(m) for m in synsets[sid].get('members', [])]

    def related_words(sids, exclude):
        seen, out = set(), []
        for sid in sids:
            for m in members(sid):
                if m != exclude and m not in seen:
                    seen.add(m)
                    out.append(m)
        return out[:LIST_CAP]

    words = {}
    offensive = set(BLOCKLIST)

    for lemma, by_pos in entries.items():
        results = []
        ipa = None
        for pos, e in by_pos.items():
            for p in e.get('pronunciation', []) or []:
                ipa = ipa or p.get('value')
            for sense in e.get('sense', []) or []:
                sid = sense['synset']
                s = synsets.get(sid)
                if not s:
                    continue
                definition = (s.get('definition') or [''])[0]
                if FLAGGED.search(definition) and lemma.lower() not in ALLOW:
                    offensive.add(lemma.lower())
                r = {'definition': definition, 'partOfSpeech': POS_NAMES.get(pos, pos)}
                syns = [m for m in members(sid) if m != lemma]
                if syns:
                    r['synonyms'] = syns
                for field, targets in rel[sid].items():
                    vals = related_words(targets, lemma)
                    if vals:
                        r[field] = vals
                for key, field in (('antonym', 'antonyms'), ('derivation', 'derivation'), ('pertainym', 'pertainsTo'), ('also', 'also'), ('similar', 'similarTo')):
                    vals = [sense_lemma[t] for t in sense.get(key, []) or [] if t in sense_lemma]
                    if vals:
                        merged = list(dict.fromkeys(r.get(field, []) + vals))
                        r[field] = merged[:LIST_CAP]
                ex = [re.sub(r'^"|"(--.*)?$', '', x) for x in (s.get('example') or []) if isinstance(x, str)]
                if ex:
                    r['examples'] = ex[:5]
                if pos == 'e':
                    r['proper'] = True
                results.append(r)
        if not results:
            continue
        words[lemma] = make_entry(lemma, results, ipa, cmu)

    # Pronounceable, reasonably common words WordNet lacks (inflections, function words).
    added = 0
    for w, prons in cmu.items():
        if w in words or not re.fullmatch(r"[a-z][a-z'-]*", w):
            continue
        if zipf(w) >= 3.0:
            words[w] = make_entry(w, [], None, cmu)
            added += 1
    print(f'  {len(words):,} entries ({added:,} pronunciation-only words added from CMUdict)', file=sys.stderr)

    write_shards(words, args.out)
    write_search_index(words, args.out)
    write_rhyme_table(words, args.out)
    write_engine_index(words, entries, synsets, rel, cmu, offensive, args.out)


def make_entry(lemma, results, ipa, cmu):
    entry = {'word': lemma}
    if results:
        entry['results'] = results
    key = lemma.lower()
    phones = cmu.get(key)
    if phones:
        entry['pronunciation'] = {'all': ipa or arpa_to_ipa(phones[0])}
        count = syllable_count(phones[0])
        rk = rhyme_key(phones[0])
        if rk:
            entry['rhymeKey'] = rk
    else:
        if ipa:
            entry['pronunciation'] = {'all': ipa}
        count = None
    parts = []
    for token in lemma.split():
        parts.extend(hyphenator.inserted(token).split('-'))
    parts = [p for p in parts if p]
    if count is None:
        count = sum(estimate_syllables(t) for t in lemma.split()) if ' ' in lemma else estimate_syllables(lemma)
    entry['syllables'] = {'count': count, 'list': parts if len(parts) == count else parts}
    f = zipf(lemma)
    if f > 0:
        entry['frequency'] = f
    return entry


def estimate_syllables(word):
    w = re.sub(r'[^a-z]', '', word.lower())
    if not w:
        return 0
    if len(w) <= 3:
        return 1
    if re.search(r'[^aeiouy]le$', w):
        return len(re.findall(r'[aeiouy]+', w[:-2])) + 1
    w = re.sub(r'(?:[^aeiouy]e|[^aeiouy]es|[^tdaeiouy]ed)$', lambda m: m.group(0)[0], w)
    return max(1, len(re.findall(r'[aeiouy]+', w)))


def shard_key(word):
    w = word.lower()
    a = w[0] if w and w[0].isalpha() and w[0].isascii() else '_'
    b = w[1] if len(w) > 1 and w[1].isalpha() and w[1].isascii() else '_'
    return a + b


def write_shards(words, out):
    shard_dir = os.path.join(out, 'words')
    os.makedirs(shard_dir, exist_ok=True)
    shards = defaultdict(dict)
    for w, e in words.items():
        shards[shard_key(w)][w] = e
    for key, data in shards.items():
        with open(os.path.join(shard_dir, f'{key}.json'), 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
    print(f'  wrote {len(shards)} word shards', file=sys.stderr)


POS_BITS = {'noun': 1, 'verb': 2, 'adjective': 4, 'adverb': 8}


def write_rhyme_table(words, out):
    """Rhyme sound -> words, most common first, for the rhymes() lookup."""
    table = defaultdict(list)
    for w, e in words.items():
        rk = e.get('rhymeKey')
        if rk and re.fullmatch(r"[a-z][a-z'-]*", w) and e.get('frequency', 0) >= 1.5:
            table[rk].append((w, e.get('frequency', 0)))
    data = {k: [w for w, _ in sorted(v, key=lambda x: -x[1])] for k, v in table.items() if len(v) > 1}
    with open(os.path.join(out, 'rhymes.json'), 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
    print(f'  wrote rhyme table ({len(data):,} rhyme sounds, {sum(len(v) for v in data.values()):,} words)', file=sys.stderr)


def write_search_index(words, out):
    """Compact list for search(): word, part-of-speech bits, syllables, frequency x100."""
    rows = []
    for w, e in words.items():
        bits = 0
        for r in e.get('results', []):
            bits |= POS_BITS.get(r['partOfSpeech'], 0)
        rows.append([w, bits, e['syllables']['count'], int(round(e.get('frequency', 0) * 100))])
    rows.sort(key=lambda r: -r[3])
    with open(os.path.join(out, 'search.json'), 'w', encoding='utf-8') as f:
        json.dump(rows, f, ensure_ascii=False, separators=(',', ':'))
    print(f'  wrote search index ({len(rows):,} rows)', file=sys.stderr)


# ---------------------------------------------------------------------------
# Engine index: what the poem generator loads up front

IRREGULAR_PAST = {
    'weep': 'wept', 'sweep': 'swept', 'sleep': 'slept', 'keep': 'kept', 'dig': 'dug', 'freeze': 'froze',
    'grow': 'grew', 'ring': 'rang', 'swing': 'swung', 'sting': 'stung', 'spin': 'spun', 'sink': 'sank',
    'drink': 'drank', 'fly': 'flew', 'sit': 'sat', 'grind': 'ground', 'eat': 'ate', 'bite': 'bit',
    'blow': 'blew', 'throw': 'threw', 'fall': 'fell', 'see': 'saw', 'buy': 'bought', 'hold': 'held',
    'shake': 'shook', 'break': 'broke', 'sing': 'sang', 'wear': 'wore', 'steal': 'stole', 'shine': 'shone',
    'feel': 'felt', 'leave': 'left', 'run': 'ran', 'swim': 'swam', 'write': 'wrote', 'ride': 'rode',
    'take': 'took', 'hide': 'hid', 'go': 'went', 'begin': 'began', 'forget': 'forgot', 'wake': 'woke',
    'bring': 'brought', 'think': 'thought', 'seek': 'sought', 'catch': 'caught', 'teach': 'taught',
    'fight': 'fought', 'find': 'found', 'lose': 'lost', 'tell': 'told', 'sell': 'sold', 'dream': 'dreamt',
    'burn': 'burned', 'light': 'lit', 'slide': 'slid', 'cling': 'clung', 'fling': 'flung', 'spring': 'sprang',
    'weave': 'wove', 'tear': 'tore', 'lie': 'lay', 'come': 'came', 'give': 'gave', 'know': 'knew',
    'make': 'made', 'say': 'said', 'get': 'got', 'stand': 'stood', 'understand': 'understood', 'speak': 'spoke',
    'drive': 'drove', 'draw': 'drew', 'fly': 'flew', 'build': 'built', 'send': 'sent', 'spend': 'spent',
    'bend': 'bent', 'lend': 'lent', 'meet': 'met', 'feed': 'fed', 'lead': 'led', 'bleed': 'bled',
    'flee': 'fled', 'shoot': 'shot', 'hang': 'hung', 'strike': 'struck', 'stick': 'stuck', 'swear': 'swore',
    'bear': 'bore', 'forgive': 'forgave', 'rise': 'rose', 'arise': 'arose', 'awake': 'awoke', 'choose': 'chose',
    'creep': 'crept', 'kneel': 'knelt', 'leap': 'leapt', 'mean': 'meant', 'deal': 'dealt', 'win': 'won',
    'hit': 'hit', 'cut': 'cut', 'put': 'put', 'set': 'set', 'shut': 'shut', 'hurt': 'hurt', 'cost': 'cost',
    'let': 'let', 'quit': 'quit', 'spread': 'spread', 'split': 'split', 'burst': 'burst', 'cast': 'cast',
    'broadcast': 'broadcast', 'forecast': 'forecast', 'read': 'read', 'shed': 'shed', 'bet': 'bet',
}
IRREGULAR_PLURAL = {
    'mouse': 'mice', 'leaf': 'leaves', 'wolf': 'wolves', 'knife': 'knives', 'shelf': 'shelves', 'loaf': 'loaves',
    'child': 'children', 'person': 'people', 'foot': 'feet', 'tooth': 'teeth', 'goose': 'geese', 'man': 'men',
    'woman': 'women', 'fish': 'fish', 'sheep': 'sheep', 'deer': 'deer', 'moose': 'moose', 'cactus': 'cacti',
    'potato': 'potatoes', 'tomato': 'tomatoes', 'echo': 'echoes', 'hero': 'heroes', 'volcano': 'volcanoes',
    'life': 'lives', 'wife': 'wives', 'half': 'halves', 'calf': 'calves', 'thief': 'thieves', 'ox': 'oxen',
}


def doubles(v):
    return bool(re.fullmatch(r'[^aeiou]*[aeiou][bdfgklmnprtvz]', v)) and not re.search(r'[aeiou]{2}', v)


def plural(n):
    *head, last = n.split(' ')
    if last in IRREGULAR_PLURAL:
        p = IRREGULAR_PLURAL[last]
    elif re.search(r'(s|x|z|ch|sh)$', last):
        p = last + 'es'
    elif re.search(r'[^aeiou]y$', last):
        p = last[:-1] + 'ies'
    else:
        p = last + 's'
    return ' '.join(head + [p])


def verb_forms(v):
    head, *rest = v.split(' ')
    tail = (' ' + ' '.join(rest)) if rest else ''
    if re.search(r'(s|x|z|ch|sh)$', head) or re.search(r'[^aeiou]o$', head):
        s = head + 'es'
    elif re.search(r'[^aeiou]y$', head):
        s = head[:-1] + 'ies'
    else:
        s = head + 's'
    if head in IRREGULAR_PAST:
        ed = IRREGULAR_PAST[head]
    elif head.endswith('e'):
        ed = head + 'd'
    elif re.search(r'[^aeiou]y$', head):
        ed = head[:-1] + 'ied'
    elif doubles(head):
        ed = head + head[-1] + 'ed'
    elif head.endswith('ic'):
        ed = head + 'ked'  # frolic -> frolicked
    else:
        ed = head + 'ed'
    if head.endswith('ie'):
        ing = head[:-2] + 'ying'
    elif re.search(r'[^e]e$', head) and head != 'be':
        ing = head[:-1] + 'ing'
    elif doubles(head):
        ing = head + head[-1] + 'ing'
    elif head.endswith('ic'):
        ing = head + 'king'
    else:
        ing = head + 'ing'
    return [s + tail, ed + tail, ing + tail]


def write_engine_index(words, entries, synsets, rel, cmu, offensive, out):
    lower_index = {}
    for w in words:
        lower_index.setdefault(w.lower(), w)

    def is_clean(w):
        lw = w.lower()
        return lw not in offensive and not any(t in offensive for t in re.split(r'[\s-]+', lw))

    def senses_of(lemma, pos):
        e = entries.get(lemma, {})
        out = []
        for p in ([pos, 's'] if pos == 'a' else [pos]):
            out.extend(s['synset'] for s in (e.get(p, {}).get('sense', []) or []))
        return out

    def known(form):
        """A generated inflection only counts if it is a real, known word."""
        return all(t in cmu or zipf(t) >= 1.5 for t in form.split())

    syl = {}

    def syllables_of(text):
        total = 0
        for t in text.lower().split():
            if t in cmu:
                total += syllable_count(cmu[t][0])
            else:
                total += estimate_syllables(t)
        return total

    def note(*forms):
        for f in forms:
            for t in f.lower().split():
                if t not in syl and t in cmu:
                    syl[t] = syllable_count(cmu[t][0])

    themes_out = {}
    fancy = {}
    for theme_id, spec in THEMES.items():
        pools = {'nouns': {}, 'adjs': {}, 'verbs': {}}

        pos_code = {'nouns': 'n', 'adjs': 'a', 'verbs': 'v'}

        def add(pool, word, weight, via=None):
            if not word or not is_clean(word) or not re.fullmatch(r"[A-Za-z][A-Za-z' -]*", word):
                return
            if weight < 3 and word in POEM_AVOID:
                return
            if weight < 3:
                # Expansions must be everyday, single, unhyphenated, lower-case words...
                if not re.fullmatch(r'[a-z]+', word) or zipf(word) < 3.0:
                    return
                # ...reached through one of their two main meanings, not an obscure one.
                if via and via not in senses_of(word, pos_code[pool])[:2]:
                    return
            cur = pools[pool].get(word)
            pools[pool][word] = max(cur or 0, weight)

        for w in spec['nouns']:
            add('nouns', w, 3)
        for w in spec['adjs']:
            add('adjs', w, 3)
        for w in spec['verbs']:
            add('verbs', w, 3)

        # Expand nouns through WordNet: subtypes of the theme's root senses.
        for root in spec.get('noun_roots', []):
            lemma, _, sense_no = root.partition('#')
            lemma = lemma.replace('_', ' ')
            sids = senses_of(lemma, 'n')
            picks = [sids[int(sense_no) - 1]] if sense_no and len(sids) >= int(sense_no) else sids[:1]
            frontier = list(picks)
            for depth in range(3):
                nxt = []
                for sid in frontier:
                    for m in synsets.get(sid, {}).get('members', []):
                        add('nouns', str(m), 1, sid)
                    nxt.extend(rel[sid].get('hasTypes', []))
                    nxt.extend(rel[sid].get('hasCategories', []))
                frontier = nxt
        # Adjectives: seeds plus their "similar to" neighbours and pertainyms of theme nouns.
        for root in spec.get('adj_roots', []):
            for sid in senses_of(root, 'a')[:2]:
                for m in synsets.get(sid, {}).get('members', []):
                    add('adjs', str(m), 1, sid)
                for t in rel[sid].get('similarTo', []):
                    for m in synsets[t].get('members', []):
                        add('adjs', str(m), 1, t)
        # Verbs: seeds plus their more specific kinds (troponyms).
        for root in spec.get('verb_roots', []):
            for sid in senses_of(root, 'v')[:2]:
                for m in synsets.get(sid, {}).get('members', []):
                    add('verbs', str(m), 1, sid)
                for t in rel[sid].get('hasTypes', [])[:60]:
                    for m in synsets[t].get('members', []):
                        add('verbs', str(m), 1, t)

        result = {'label': spec['label'], 'seedNouns': [w for w in spec['nouns'] if w in pools['nouns']]}
        for pool, items in pools.items():
            ranked = sorted(items.items(), key=lambda kv: (-kv[1], -zipf(kv[0])))
            limit = {'nouns': 260, 'adjs': 160, 'verbs': 140}[pool]
            rows = []
            for w, weight in ranked[:limit]:
                f = zipf(w)
                if pool == 'nouns':
                    p = plural(w)
                    if not known(p) and weight < 3:
                        continue
                    rows.append([w, f, weight, p])
                    note(w, p)
                elif pool == 'verbs':
                    forms = verb_forms(w)
                    if not all(known(x) for x in forms) and weight < 3:
                        continue
                    rows.append([w, f, weight, *forms])
                    note(w, *forms)
                else:
                    rows.append([w, f, weight])
                    note(w)
                # A thesaurus for the poet who has had one too many: rarer synonyms.
                key = w.lower()
                if key not in fancy:
                    alts = set()
                    for sid in senses_of(lower_index.get(key, w), {'nouns': 'n', 'adjs': 'a', 'verbs': 'v'}[pool])[:2]:
                        for m in synsets[sid].get('members', []):
                            m = str(m)
                            if m.lower() != key and ' ' not in m and is_clean(m) and m not in POEM_AVOID and 1.2 <= zipf(m) < max(f - 0.8, 1.3) and m.islower():
                                alts.add(m)
                    if alts:
                        fancy[key] = sorted(alts)[:4]
                        note(*fancy[key])
            result[pool] = rows
        themes_out[theme_id] = result
        print(f"  theme {theme_id}: {len(result['nouns'])} nouns, {len(result['adjs'])} adjs, {len(result['verbs'])} verbs", file=sys.stderr)

    # Rhyme groups: common, clean, single-word nouns grouped by their rhyme sound.
    groups = defaultdict(list)
    for w, e in words.items():
        if not re.fullmatch(r'[a-z]{3,}', w) or not is_clean(w) or w in POEM_AVOID:
            continue
        if len(w) <= 3 and e.get('frequency', 0) < 4.0:
            continue
        if 'our' in w and w.replace('our', 'or') in words:
            continue
        results = e.get('results', [])
        if not results or results[0]['partOfSpeech'] != 'noun' or results[0].get('proper'):
            continue
        f = e.get('frequency', 0)
        rk = e.get('rhymeKey')
        if not rk or f < 2.2:
            continue
        groups[rk].append([w, f])
        note(w)
    rhymes = {}
    for rk, items in groups.items():
        if len(items) < 3:
            continue
        items.sort(key=lambda x: -x[1])
        rhymes[rk] = items[:80]
    print(f'  {len(rhymes):,} rhyme groups, {sum(len(v) for v in rhymes.values()):,} rhyming nouns', file=sys.stderr)

    # Syllable counts for everyday words (template words, fillers, subjects people type).
    for w, prons in cmu.items():
        if w not in syl and re.fullmatch(r"[a-z']+", w) and zipf(w) >= 3.0:
            syl[w] = syllable_count(prons[0])

    rhyme_of = {}
    for rk, items in rhymes.items():
        for w, _ in items:
            rhyme_of[w] = rk
    for t in themes_out.values():
        for row in t['nouns']:
            w = row[0].lower()
            if w in cmu and w not in rhyme_of:
                rk = rhyme_key(cmu[w][0])
                if rk in rhymes:
                    rhyme_of[w] = rk

    # Acrostic helpers: everyday adjectives (and a few nouns) for each starting letter.
    letters = {}
    for ch in 'abcdefghijklmnopqrstuvwxyz':
        picks = []
        for w, e in words.items():
            if not re.fullmatch(r'[a-z]{3,}', w) or w[0] != ch or not is_clean(w) or w in POEM_AVOID:
                continue
            results = e.get('results', [])
            if results and results[0]['partOfSpeech'] == 'adjective' and e.get('frequency', 0) >= 3.6:
                picks.append((w, e['frequency']))
        picks.sort(key=lambda x: -x[1])
        letters[ch] = [w for w, _ in picks[:40]]
        note(*letters[ch])

    index = {
        'version': 2,
        'letters': letters,
        'themes': themes_out,
        'rhymes': rhymes,
        'fancy': fancy,
        'syllables': syl,
        'offensive': sorted(w for w in offensive if ' ' not in w and len(w) > 2),
    }
    path = os.path.join(out, 'engine.json')
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(index, f, ensure_ascii=False, separators=(',', ':'))
    raw = os.path.getsize(path)
    gz = len(gzip.compress(open(path, 'rb').read()))
    print(f'  wrote engine index: {raw/1e6:.2f} MB ({gz/1e6:.2f} MB gzipped), {len(syl):,} syllable counts', file=sys.stderr)


if __name__ == '__main__':
    main()
