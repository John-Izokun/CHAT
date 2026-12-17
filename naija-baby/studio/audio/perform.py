#!/usr/bin/env python3
"""The 'performer': re-voices a flat TTS line so it sounds acted.

A neural TTS line read in a neutral tone is analysed with the WORLD vocoder (pitch, spectral
envelope, aperiodicity) and resynthesised with:
  * exaggerated natural pitch movement (k x the original semitone deviations)
  * pitch + loudness accents on the words the script marks with *stars*
  * a big rise through the last word of a question, a high-then-crash fall on an exclamation
  * a punchy pitch attack on the first word
  * optional child voice: pitch moved to `target_hz`, formants warped up by `formant`
  * a brighter, shoutier spectral tilt, squeezed pauses and a small tempo lift

Used directly for some characters, and to make the energetic voice prompt that kidvoice.py
(Chatterbox) clones for the kids.

CLI: perform.py jobs.json, where each job is
  {"src": mp3/wav, "words": [{t0,t1,w}] json path, "text": script line with *stars*,
   "preset": name or {overrides}, "out": wav path, "outWords": json path}
"""
import json, re, subprocess, sys, wave
import numpy as np
import pyworld as pw

PRESETS = {
    # Junior: loud, bossy Lagos toddler
    'kid': dict(k=1.8, emph_st=5.0, emph_db=4.0, emph_tilt=2.0, tilt=1.5, q_st=7.0, x_st=5.0, attack_st=3.0,
                clip_lo=9, clip_hi=12, target_hz=250, formant=1.22, max_pause_ms=110, tempo=1.08),
    # Wesley: posh, slow, careful toddler
    'poshkid': dict(k=1.35, emph_st=3.0, emph_db=2.5, emph_tilt=1.0, tilt=0.5, q_st=6.0, x_st=3.0, attack_st=1.0,
                    clip_lo=8, clip_hi=10, target_hz=245, formant=1.2, max_pause_ms=5000, tempo=1.0),
    # grown-ups: same voice, more life
    'lively': dict(k=1.45, emph_st=3.0, emph_db=3.0, emph_tilt=1.5, tilt=0.8, q_st=5.0, x_st=3.0, attack_st=2.0,
                   clip_lo=9, clip_hi=12, target_hz=None, formant=1.0, max_pause_ms=160, tempo=1.04),
}
FP = 5.0  # WORLD frame period, ms


def load(path, sr):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)


def save(path, y, sr):
    with wave.open(path, 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(sr)
        f.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())


def emphasis_tokens(text):
    """Split a script line into words, flagging those inside *stars*."""
    out, on = [], False
    for tok in text.split():
        emph = False
        word = ''
        for ch in tok:
            if ch == '*':
                on = not on
            elif re.match(r"[A-Za-z0-9'-]", ch):
                word += ch
                emph = emph or on
        if word:
            out.append({'tok': word, 'emph': emph})
    return out


def align(toks, words):
    norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
    wi = 0
    for t in toks:
        t['t0'] = t['t1'] = None
        n = norm(t['tok'])
        for k in range(wi, min(len(words), wi + 3)):
            w = norm(words[k]['w'])
            if w and (n.startswith(w) or w.startswith(n)):
                t['t0'], t['t1'] = words[k]['t0'], words[k]['t1']
                wi = k + 1
                break
    return toks


def hat(n, peak=0.3):
    x = np.linspace(0, 1, n)
    return np.where(x < peak, np.sin(np.pi / 2 * x / peak), np.cos(np.pi / 2 * (x - peak) / (1 - peak))) ** 1.5


def perform(x, fs, words, text, P):
    """Returns (audio, time_map) where time_map(t_in_seconds) -> t_out_seconds."""
    f0, t = pw.harvest(x, fs, f0_floor=60, f0_ceil=450, frame_period=FP)
    sp = pw.cheaptrick(x, f0, t, fs)
    ap = pw.d4c(x, f0, t, fs)
    N, K = sp.shape
    fr = lambda sec: int(np.clip(round(sec * 1000 / FP), 0, N - 1))
    voiced = f0 > 0
    med = float(np.median(f0[voiced])) if voiced.any() else 120.0
    semi = np.zeros(N)
    semi[voiced] = 12 * np.log2(f0[voiced] / med) * P['k']
    acc, gain, tilt = np.zeros(N), np.zeros(N), np.full(N, float(P['tilt']))

    toks = align(emphasis_tokens(text), words)
    timed = [tk for tk in toks if tk['t0'] is not None]
    ending = re.sub(r'[*)"\s]+$', '', text)
    end_q, end_x = ending.endswith('?'), ending.endswith('!')
    emph_share = sum(tk['emph'] for tk in timed) / max(1, len(timed))
    emph_st = P['emph_st'] * (0.5 if emph_share > 0.6 else 1.0)  # an all-caps shout is one big accent, not many

    def add(arr, a, curve):
        seg = arr[a:a + len(curve)]
        seg += curve[:len(seg)]

    for j, tk in enumerate(timed):
        a = fr(tk['t0'])
        n = max(2, fr(tk['t1'] + 0.04) - a)
        last = j == len(timed) - 1
        if tk['emph']:
            add(acc, a, emph_st * hat(n, 0.3))
            add(gain, a, P['emph_db'] * hat(n, 0.25))
            add(tilt, a, P['emph_tilt'] * hat(n, 0.3))
        if last and end_q:
            add(acc, a, P['q_st'] * np.linspace(0, 1, n) ** 1.6)
        if last and end_x:
            add(acc, a, P['x_st'] * np.linspace(1, -0.5, n))
            add(gain, a, np.full(n, 2.0))
    if timed:
        a = fr(timed[0]['t0'])
        n = max(2, fr(timed[0]['t1']) - a + 1)
        add(acc, a, P['attack_st'] * np.linspace(1, 0, n))

    ker = np.hanning(7); ker /= ker.sum()
    acc, gain, tilt = (np.convolve(v, ker, 'same') for v in (acc, gain, tilt))
    semi = np.clip(semi + acc, -P['clip_lo'], P['clip_hi'])
    base = P['target_hz'] or med
    f0n = np.where(voiced, base * 2 ** (semi / 12), 0.0)

    # spectral envelope: formant warp (child), shouty tilt, accent gain
    spn, apn = sp, ap
    if P['formant'] != 1.0:
        idx = np.arange(K) / P['formant']
        i0 = np.floor(idx).astype(int); w = idx - i0; i1 = np.minimum(i0 + 1, K - 1)
        spn = sp[:, i0] * (1 - w) + sp[:, i1] * w
        apn = ap[:, i0] * (1 - w) + ap[:, i1] * w
    freqs = np.arange(K) * fs / ((K - 1) * 2)
    octs = np.log2(np.maximum(freqs, 1000) / 1000)
    spn = spn * 10 ** ((tilt[:, None] * octs[None, :] + gain[:, None]) / 10)

    # squeeze long pauses, then lift the tempo
    energy = 10 * np.log10(sp.sum(1) + 1e-12)
    quiet = energy < np.percentile(energy, 30) + 3
    keep = np.ones(N, bool); run = 0
    for i in range(N):
        run = run + 1 if quiet[i] else 0
        if run > P['max_pause_ms'] / FP:
            keep[i] = False
    sel = np.where(keep)[0]
    pick = sel[np.round(np.arange(0, len(sel) - 1, P['tempo'])).astype(int)]
    y = pw.synthesize(np.ascontiguousarray(f0n[pick]), np.ascontiguousarray(spn[pick]),
                      np.ascontiguousarray(apn[pick]), fs, frame_period=FP)
    y = y / (np.max(np.abs(y)) + 1e-9) * 0.9

    def time_map(sec):
        return float(np.searchsorted(pick, fr(sec))) * FP / 1000
    return y, time_map


def run_job(job, fs=24000):
    P = dict(PRESETS['kid'])
    pr = job.get('preset', 'kid')
    P.update(PRESETS[pr] if isinstance(pr, str) else pr)
    words = json.load(open(job['words']))
    y, tm = perform(load(job['src'], fs), fs, words, job['text'], P)
    save(job['out'], y, fs)
    json.dump([{'t0': tm(w['t0']), 't1': tm(w['t1']), 'w': w['w']} for w in words], open(job['outWords'], 'w'))


if __name__ == '__main__':
    for job in json.load(open(sys.argv[1])):
        run_job(job)
        print('perform', job['out'].split('/')[-1], job.get('preset', 'kid'), flush=True)
