#!/usr/bin/env python3
"""Junior's narrator takes from ElevenLabs, kept raw: the user's own designed voice, a whole scene per request.

  python3 audio/narrator/eleven.py --set E --takes 3                 every scene, 3 takes
  python3 audio/narrator/eleven.py --set E --only open,quiz --takes 2 --first-take 3   more takes of two scenes
  python3 audio/narrator/eleven.py --set E --plain                   the script's words only, no acting tags

Each scene of ep01_lines.json ("scenes") goes to the voice as one passage, so the delivery flows like the
voice's own preview and the timbre holds (isolated one-word lines drift). ElevenLabs returns the time of every
character; the passage is cut into its lines at the silences between them. The audio is not resampled, sped up,
equalised or compressed: takes/<id>_t<k>.wav is the PCM ElevenLabs sent, and <id>_t<k>.json the word times.
`pick.py --raw` then chooses takes and `make-version.sh` builds the episode.

Also writes <set>/anchor.mp3, the voice's preview from ElevenLabs, which pick.py uses as the reference timbre.

The API key is never in this file. In a cloud session the network proxy adds it to requests to
api.elevenlabs.io; elsewhere set ELEVENLABS_API_KEY. ELEVEN_VOICE / ELEVEN_MODEL pick another voice or model.
"""
import argparse, base64, json, os, re, subprocess, sys, wave, zlib
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
STUDIO = os.path.dirname(os.path.dirname(HERE))
VOICE = os.environ.get('ELEVEN_VOICE', 'gFZUC5XdbUokPra3FbrL')  # "NIGERIAN VOICE 2", designed by the user
KEY = os.environ.get('ELEVENLABS_API_KEY', 'proxy-injected')
MODEL = os.environ.get('ELEVEN_MODEL', 'eleven_v4')  # closest to the voice's own preview (0.96-0.98 speaker similarity)
API = 'https://api.elevenlabs.io/v1'
SR = 24000
UK = '[posh British accent]'

# The script's words, unchanged, with audio tags for the acting. Tags are not spoken.
TAGGED = {
    'o1': '[very thick Yoruba Nigerian accent] [shouting, shocked and excited] ABEG SHIFT!',
    'o2': '[proudly] My name na Junior. Lagos boy. I no dey dull.',
    'o3': '[excited, telling gist] Make I tell una wetin happen the day my London cousin land.',
    'm1': '[unimpressed] This one na my papa. Twenty years Man U fan.',
    'p2': '[shouting angrily] Una wan give me hypertension?!',
    'p1': '[mock sad] Twenty years... of PAIN.',
    'c2': '[sweet, fake-polite] Sister Bisi! How body?',
    'c3': '[storytelling] Mama smile... [ominous] until she hear say Wesley dey come too.',
    'c4': '[wailing] God whyyy?!',
    'cl1': '[sarcastic] Aunty Bisi. Two years for London, now she dey form British.',
    'cl2': '[commanding] Clean this house... [shouting] NOW!',
    'mo1': '[excited] Operation Five-Star Hotel!',
    'mo2': '[deadpan] Generator? Na side table now.',
    'g1': '[whispers] Then we hear am...',
    'g2': '[shouting in shock] G-WAGON!',
    'co1': '[embarrassed] Our own na grey Corolla. Two thousand and four.',
    'co2': '[deadpan] E dey start when e feel like.',
    'co3': '[sighs] Chai.',
    'a2': f'{UK} [sweet but disgusted] Hello darlings! Oh my goodness, it\'s so... cosy.',
    'cz1': '[unimpressed] Cosy. Na so rich people dey talk small.',
    'ac1': f'{UK} [whiny] Mummy, it\'s so hot! No air con?',
    'ac2': '[deadpan] Air con dey. Na the window.',
    'gi1': f'{UK} [bragging] Wesley\'s in the gifted programme. Brilliant at maths.',
    'ge1': '[loud, boastful] Junior na genius! E sabi maths pass am!',
    'cm1': '[panicked] Genius? Me? I no sabi maths o. [mischievously] I sabi count money.',
    'r1a': '[dramatic] Round one. Seven plus eight.',
    'r1b': f'{UK} [smug] Fifteen.',
    'r1c': '[shouting confidently] Seventy-eight!',
    'r2a': '[tense] Twelve times twelve.',
    'r2b': f'{UK} [thinking slowly] One hundred and... forty-four.',
    'r2c': '[confused] Abeg... wetin be times?',
    'l1': '[serious] Enough. [determined] Time to show them who be real Lagos boy.',
    'r3a': '[tense] Three hundred and forty-five times twenty-seven. [mocking] Wesley still dey count...',
    'r3b': '[triumphant shouting] Nine thousand, three hundred and fifteen!',
    'f1': '[dramatic] Last one. Spell necessary.',
    'f2': '[whispers] I whisper to my phone...',
    'f3': '[loud, flat, one letter at a time] N. E. C. E. S. S. A. R. Y.',
    'b2': f'{UK} [horrified] Mummy, his nappy is talking.',
    'b3': f'{UK} [outraged] Cheating! This is what happens in these places!',
    'b4': '[screaming] JUNIOR!',
    'rn1': '[suspenseful] Then Aunty phone ring. On speaker.',
    'rn2': '[shouting angrily] Madam! Your three hours don finish o! Bring my G-Wagon back NOW!',
    'ad2': '[panicking] Emeka, I dey come! Abeg no shout!',
    'ad3': f'{UK} [small, betrayed] Mummy, you said the car was ours.',
    'e1': '[laughing in disbelief] Hired G-Wagon... and na ME she dey call cheat?',
    'e4': '[furious shout] MAN U!!!',
    'e2': '[proudly] Lagos boy one. London zero.',
    'e5': '[very thick Yoruba Nigerian accent] [shouting, shocked and excited] Na waa!',
}
TAG = re.compile(r'\[[^\]]*\]\s*')
# where a line is respelled for the voice, the caption's words and how many spoken words each one covers
CAPTION = {}  # e.g. {'o1': [('NAWA', 2), ('O!', 1)]} for a line spelled 'Nah waaa o?!'


def curl(args, data=None):
    r = subprocess.run(['curl', '-s', '-H', f'xi-api-key: {KEY}', *args], input=data, capture_output=True)
    return r.stdout


def passage(text, seed):
    """One request -> (int16 PCM at SR, per-character (start, end) seconds for `text`)."""
    body = json.dumps({'text': text, 'model_id': MODEL, 'seed': seed}).encode()
    out = curl(['-X', 'POST', f'{API}/text-to-speech/{VOICE}/with-timestamps?output_format=pcm_{SR}',
                '-H', 'Content-Type: application/json', '--data-binary', '@-'], body)
    try: d = json.loads(out)
    except ValueError: raise RuntimeError(f'bad response: {out[:200]!r}')
    if 'audio_base64' not in d: raise RuntimeError(json.dumps(d)[:300])
    al = d['alignment']
    if ''.join(al['characters']) != text: raise RuntimeError('alignment does not match the text sent')
    pcm = np.frombuffer(base64.b64decode(d['audio_base64']), dtype=np.int16)
    return pcm, list(zip(al['character_start_times_seconds'], al['character_end_times_seconds']))


def quiet_cut(pcm, lo, hi):
    """Sample index of the first clear silence in [lo, hi] seconds, else the quietest point."""
    h = int(0.01 * SR); a, b = max(0, int(lo * SR)), min(len(pcm), int(hi * SR))
    if b - a < 2 * h: return (a + b) // 2
    x = pcm[a:b].astype(np.float64) / 32768
    e = np.array([np.sqrt(np.mean(x[i:i + h] ** 2)) for i in range(0, len(x) - h + 1, h)])
    low = e < 0.012
    i = 0
    while i < len(low):  # first run of >= 60 ms of silence: cut in its middle
        if low[i]:
            j = i
            while j < len(low) and low[j]: j += 1
            if j - i >= 6: return a + ((i + j) // 2) * h
            i = j
        else: i += 1
    return a + int(np.argmin(e)) * h + h // 2


def split(pcm, times, texts):
    """Cut a passage into its lines. Returns [(pcm, words)] with words = [{w, t0, t1}] relative to each clip."""
    spans, pos = [], 0
    for t in texts:
        spans.append((pos, pos + len(t))); pos += len(t) + 2  # joined with '\n\n'
    spoken = []  # per line: indices of the characters that are said (outside [tags])
    for (a, b), t in zip(spans, texts):
        tagged = set()
        for m in TAG.finditer(t): tagged.update(range(a + m.start(), a + m.end()))
        spoken.append([i for i in range(a, b) if i not in tagged and not t[i - a].isspace()])
    cuts = [0]
    for k in range(len(texts) - 1):
        end_k = times[spoken[k][-1]][1]; start_n = times[spoken[k + 1][0]][0]
        cuts.append(quiet_cut(pcm, end_k - 0.02, max(start_n, end_k + 0.15) + 0.02))
    cuts.append(len(pcm))
    out = []
    for k, t in enumerate(texts):
        c0, c1 = cuts[k], cuts[k + 1]; a = spans[k][0]; words = []
        for m in re.finditer(r'\S+', TAG.sub(lambda m: ' ' * len(m.group()), t)):
            i0, i1 = a + m.start(), a + m.end() - 1
            words.append({'w': m.group(), 't0': round(max(0, times[i0][0] - c0 / SR), 3), 't1': round(max(0, times[i1][1] - c0 / SR), 3)})
        out.append((pcm[c0:c1], words))
    return out


def save(path, pcm):
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.astype(np.int16).tobytes())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--set', default='E'); ap.add_argument('--takes', type=int, default=3)
    ap.add_argument('--first-take', type=int, default=0, help='number new takes from here')
    ap.add_argument('--only', default='', help='scene names, comma-separated (default: all)')
    ap.add_argument('--plain', action='store_true', help='send the words only, without acting tags')
    a = ap.parse_args()
    L = json.load(open(os.path.join(HERE, 'ep01_lines.json')))
    scenes = L['scenes']; ids = [l[0] for l in L['lines']]
    missing = [i for i in ids if i not in TAGGED or not any(i in s for s in scenes.values())]
    if missing: sys.exit(f'no tagged text or scene for {missing}')
    setdir = os.path.join(STUDIO, 'build', 'voice-sets', a.set); out = os.path.join(setdir, 'takes'); os.makedirs(out, exist_ok=True)
    anchor = os.path.join(setdir, 'anchor.mp3')
    if not os.path.exists(anchor):  # the voice's own preview: what it sounds like "raw"
        v = json.loads(curl([f'{API}/voices/{VOICE}']))
        if v.get('preview_url'): open(anchor, 'wb').write(curl([v['preview_url'].replace('api.us.elevenlabs.io', 'api.elevenlabs.io')]))
    only = a.only.split(',') if a.only else list(scenes)
    chars = 0
    for k in range(a.first_take, a.first_take + a.takes):
        for name in only:
            lids = scenes[name]
            if all(os.path.exists(os.path.join(out, f'{i}_t{k}.wav')) for i in lids): continue
            texts = [TAG.sub('', TAGGED[i]).strip() if a.plain else TAGGED[i] for i in lids]
            text = '\n\n'.join(texts)
            for attempt in range(3):
                try:
                    pcm, times = passage(text, zlib.crc32(f'{a.set}{name}{k}{attempt}'.encode()) % 4294967295)
                    parts = split(pcm, times, texts); break
                except RuntimeError as e:
                    print(f'{name} t{k}: {e}', file=sys.stderr)
                    if 'quota' in str(e) or 'unauthorized' in str(e).lower(): sys.exit(1)
            else: continue
            chars += len(text)
            os.makedirs(os.path.join(setdir, 'scenes'), exist_ok=True); save(os.path.join(setdir, 'scenes', f'{name}_t{k}.wav'), pcm)
            for i, (clip, words) in zip(lids, parts):
                if i in CAPTION and sum(n for _, n in CAPTION[i]) == len(words):
                    j, merged = 0, []
                    for w, n in CAPTION[i]: merged.append({'w': w, 't0': words[j]['t0'], 't1': words[j + n - 1]['t1']}); j += n
                    words = merged
                save(os.path.join(out, f'{i}_t{k}.wav'), clip)
                json.dump(words, open(os.path.join(out, f'{i}_t{k}.json'), 'w'))
            print(f'{name} t{k}: {len(pcm) / SR:.1f}s, {len(lids)} lines', flush=True)
    print(f'sent about {chars} characters')


if __name__ == '__main__':
    main()
