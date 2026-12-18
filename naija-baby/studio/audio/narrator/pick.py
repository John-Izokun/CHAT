#!/usr/bin/env python3
"""Score every narrator take and build the voice set an episode reads (<set>/<id>.wav + <id>.json word times).

    python3 pick.py --takes build/voice-sets/A/takes --out build/voice-sets/A

Per take: heard words (faster-whisper) vs the script, same-voice score against the centre of all takes (Chatterbox's speaker
encoder), pitch range (drama), pace, and a length check that catches the model rambling. Best take wins;
--force id=k,id=k overrides by ear. Writes report.json with every take's numbers.
"""
import argparse, difflib, glob, json, os, re, shutil, subprocess, sys
import numpy as np

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))


def load(p, sr=16000):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)


def f0_track(x, sr=16000, fmin=80, fmax=700, hop=0.01, win=0.04):
    n, h = int(win * sr), int(hop * sr); lo, hi = int(sr / fmax), int(sr / fmin); out = []
    for i in range(0, len(x) - n, h):
        fr = x[i:i + n] * np.hanning(n)
        if np.sqrt(np.mean(fr ** 2)) < 0.01: out.append(0); continue
        ac = np.correlate(fr, fr, 'full')[n - 1:]; ac /= ac[0] + 1e-9
        k = lo + np.argmax(ac[lo:hi]); out.append(sr / k if ac[k] > 0.45 else 0)
    return np.array(out)


def squeeze(y, max_pause, thr=0.02, hop=0.01):
    """Keep-segments [(start, end, out_offset)] in samples, with every quiet run longer than max_pause cut to max_pause."""
    h = int(hop * SR); n = len(y) // h
    if n == 0: return []
    pk = np.abs(y).max() + 1e-9
    quiet = np.array([np.sqrt(np.mean((y[i * h:(i + 1) * h] / pk) ** 2)) < thr for i in range(n)])
    keep, i, cur, o = [], 0, 0, 0
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]: j += 1
            if j - i > max_pause / hop and i > 0 and j < n:  # interior pause only
                half = int(max_pause / hop / 2)
                keep.append((cur, (i + half) * h)); cur = (j - half) * h
            i = j
        else: i += 1
    keep.append((cur, len(y)))
    out = []
    for s0, s1 in keep: out.append((s0, s1, o)); o += s1 - s0
    return out


ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()


def say_num(n):  # 9315 -> nine thousand three hundred and fifteen (how the script spells numbers)
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('' if n % 10 == 0 else ' ' + ONES[n % 10])
    if n < 1000: return ONES[n // 100] + ' hundred' + ('' if n % 100 == 0 else ' and ' + say_num(n % 100))
    return say_num(n // 1000) + ' thousand' + ('' if n % 1000 == 0 else (' and ' if n % 1000 < 100 else ' ') + say_num(n % 1000))


def norm(s):
    s = re.sub(r'(\d),(\d{3})', r'\1\2', s.lower())
    s = re.sub(r'\d+', lambda m: ' ' + say_num(int(m.group())) + ' ', s)
    return re.sub(r'[^a-z0-9 ]', '', s.replace('-', ' ')).split()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--takes', required=True); ap.add_argument('--out', required=True); ap.add_argument('--anchor', help='reference voice; default: the centre of all takes (keeps the most typical timbre)')
    ap.add_argument('--lines', default=os.path.join(HERE, 'ep01_lines.json'))
    ap.add_argument('--raw', action='store_true', help='keep each take exactly as generated: no tempo change, no pause squeezing, no resampling; pick whole scenes')
    ap.add_argument('--force', default=''); ap.add_argument('--max-wps', type=float, default=3.6); ap.add_argument('--min-wps', type=float, default=3.0); ap.add_argument('--max-pause', type=float, default=0.28)
    a = ap.parse_args()
    from faster_whisper import WhisperModel
    from chatterbox.models.voice_encoder import VoiceEncoder
    from safetensors.torch import load_file
    from huggingface_hub import hf_hub_download
    _m = {}
    def model(k):  # loaded only when a take is not in the analysis cache yet
        if k not in _m:
            if k == 've':
                ve = VoiceEncoder(); ve.load_state_dict(load_file(hf_hub_download('ResembleAI/chatterbox', 've.safetensors'))); ve.eval(); _m[k] = ve
            else: _m[k] = WhisperModel('small', device='cpu', compute_type='int8')
        return _m[k]
    def emb(x):
        e = model('ve').embeds_from_wavs([x.astype(np.float32)], sample_rate=16000)[0]; return e / np.linalg.norm(e)
    L = json.load(open(a.lines)); lines = L['lines']
    cache = {p: load(p) for p in sorted(glob.glob(os.path.join(a.takes, '*_t*.wav')))}
    cf = os.path.join(a.takes, '_analysis.json')  # per-take embedding + transcript, keyed by file and mtime
    A = json.load(open(cf)) if os.path.exists(cf) else {}
    sig = lambda p: f'{os.path.basename(p)}:{os.path.getmtime(p):.0f}'
    for p, x in cache.items():
        if sig(p) not in A:
            segs, _ = model('asr').transcribe(x.astype(np.float32), language='en', beam_size=3, word_timestamps=True)
            A[sig(p)] = dict(emb=emb(x).tolist(), words=[(w.word.strip(), w.start, w.end) for s_ in segs for w in (s_.words or [])])
    json.dump(A, open(cf, 'w'))
    E = {p: np.array(A[sig(p)]['emb']) for p in cache}
    if a.anchor: anchor = emb(load(a.anchor))
    else:  # centroid of the longer takes (short shouts have unstable embeddings)
        long = [E[p] for p, x in cache.items() if len(x) > 16000 * 2.0] or list(E.values())
        anchor = np.mean(long, 0); anchor /= np.linalg.norm(anchor)
    force = dict(kv.split('=') for kv in a.force.split(',') if kv)
    os.makedirs(a.out, exist_ok=True)
    report = {}; all_takes = {}
    for lid, text, direction in lines:
        takes = []
        for p in sorted(glob.glob(os.path.join(a.takes, f'{lid}_t*.wav'))):
            k = int(re.search(r'_t(\d+)\.wav$', p).group(1)); x = cache[p]
            words = A[sig(p)]['words']
            heard = ' '.join(w[0] for w in words)
            want, got = norm(text[k % len(text)] if isinstance(text, list) else text), norm(heard)
            acc = difflib.SequenceMatcher(None, ' '.join(want), ' '.join(got)).ratio()
            f = f0_track(x); v = f[f > 0]
            rng = float(np.percentile(12 * np.log2(v / np.median(v)), 95) - np.percentile(12 * np.log2(v / np.median(v)), 5)) if len(v) > 10 else 0
            act = np.abs(x) > 0.02
            speech = (words[-1][2] - words[0][1]) if words else len(x) / 16000
            wps = len(want) / max(speech, 0.3)
            dur = len(x) / 16000
            ramble = max(0, dur - (1.2 + 0.75 * len(want)))  # far longer than the words need: babbling or long dead air
            sim = float(E[p] @ anchor)
            score = 2.0 * acc + 2.5 * sim + 0.025 * min(rng, 20) - 0.6 * ramble - 0.5 * max(0, wps - 4.2) - 0.35 * max(0, 2.3 - wps)
            takes.append(dict(k=k, path=p, heard=heard, acc=round(acc, 2), sim=round(sim, 3), f0=round(float(np.median(v)) if len(v) else 0),
                              range=round(rng, 1), wps=round(wps, 2), dur=round(dur, 2), ramble=round(ramble, 2), score=round(score, 3),
                              words=words))
        if not takes: print('MISSING', lid); continue
        all_takes[lid] = takes
    # raw mode: a scene was generated as one passage, so keep one take for the whole scene (the delivery flows);
    # a line is swapped for another take only when it was clearly misheard and the other take was not
    scene_pick = {}
    if a.raw:
        for name, ids in (L.get('scenes') or {}).items():
            ks = set.intersection(*[{t['k'] for t in all_takes.get(i, [])} for i in ids]) if ids else set()
            if not ks: continue
            sc = {k: float(np.mean([next(t['score'] for t in all_takes[i] if t['k'] == k) for i in ids])) for k in ks}
            kb = max(sc, key=sc.get)
            for i in ids:
                cur = next(t for t in all_takes[i] if t['k'] == kb); alt = max(all_takes[i], key=lambda t: t['acc'])
                scene_pick[i] = alt['k'] if (cur['acc'] < 0.6 and alt['acc'] >= cur['acc'] + 0.25) else kb
    for lid, text, direction in lines:
        takes = all_takes.get(lid)
        if not takes: continue
        want_k = force.get(lid, str(scene_pick[lid]) if lid in scene_pick else None)
        best = next((t for t in takes if str(t['k']) == want_k), None) or max(takes, key=lambda t: t['score'])
        if a.raw:  # the generated audio, byte for byte, with ElevenLabs' own word times when the take has them
            out = os.path.join(a.out, f'{lid}.wav'); shutil.copyfile(best['path'], out)
            wj = best['path'][:-4] + '.json'
            words = json.load(open(wj)) if os.path.exists(wj) else [{'w': w, 't0': round(s, 3), 't1': round(e, 3)} for w, s, e in best['words']]
            json.dump(words, open(os.path.join(a.out, f'{lid}.json'), 'w'))
            best['out_dur'] = best['dur']
            report[lid] = dict(text=text, pick=best['k'], tempo=1.0, takes=[{k: v for k, v in t.items() if k not in ('words', 'path')} for t in takes])
            print(f"{lid:4s} take {best['k']} score {best['score']:.2f} acc {best['acc']:.2f} sim {best['sim']:.2f} range {best['range']:4.1f} wps {best['wps']:.1f} raw | {best['heard']}", flush=True)
            continue
        # pace: slow a rushed take down (formants kept); the reference POV videos sit around 2.5-3.5 words a second
        tempo = 1.0
        script = text if isinstance(text, str) else text[0]
        if len(norm(script)) >= 3:
            if best['wps'] > a.max_wps: tempo = max(0.86, a.max_wps / best['wps'])
            elif best['wps'] < a.min_wps: tempo = min(1.25, a.min_wps / best['wps'])  # dragging: tighten
        else: tempo = 1.0
        af = f'rubberband=tempo={tempo:.3f}:formant=preserved' if abs(tempo - 1) > 0.001 else 'anull'
        out = os.path.join(a.out, f'{lid}.wav')
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', best['path'], '-af', af, '-ac', '1', '-ar', str(SR), out], check=True)
        # dead air inside the line: squeeze pauses down (a written '...' keeps a longer, dramatic one)
        y = load(out, SR); tmap = squeeze(y, a.max_pause if '...' not in script else 0.6)
        y = np.concatenate([y[s0:s1] for s0, s1, _ in tmap]) if tmap else y
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f64le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'pcm_s16le', out], input=y.tobytes(), check=True)
        def remap(t):
            t = t / tempo; i = int(t * SR)
            for s0, s1, o in tmap:
                if i < s1: return round((max(i, s0) - s0 + o) / SR, 3)
            return round(len(y) / SR, 3)
        json.dump([{'w': w, 't0': remap(s), 't1': remap(e)} for w, s, e in best['words']], open(os.path.join(a.out, f'{lid}.json'), 'w'))
        best['out_dur'] = round(len(y) / SR, 2)
        report[lid] = dict(text=text, pick=best['k'], tempo=round(tempo, 3), takes=[{k: v for k, v in t.items() if k not in ('words', 'path')} for t in takes])
        print(f"{lid:4s} take {best['k']} score {best['score']:.2f} acc {best['acc']:.2f} sim {best['sim']:.2f} range {best['range']:4.1f} "
              f"wps {best['wps']:.1f}{' tempo %.2f' % tempo if tempo != 1 else ''} | {best['heard']}", flush=True)
    json.dump(report, open(os.path.join(a.out, 'report.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
