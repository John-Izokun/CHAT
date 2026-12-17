#!/usr/bin/env python3
"""Expressive kid voices with Chatterbox (open-source TTS that clones a voice prompt).

For each line it generates several takes from the character's prompt (audio/prompts/<who>.wav,
made by make_prompts.py), tightens each take (trim, squeeze pauses, tempo lift, pitch held near the
character's target), then scores the takes without a human ear:
  * clarity: faster-whisper transcript vs the script line (and vs what whisper hears in the plain
    TTS read of the same Pidgin line, so Pidgin spellings aren't punished)
  * energy: pitch range in semitones (the reference kid voices swing 12-25 st)
  * pace: duration vs the plain read, and no robotic word-by-word breaks
The best take wins. If no take is clear enough, the job is marked failed so the caller can fall
back to the performer (perform.py). Whisper and Pidgin don't always agree, so an editor can read
the report and force a take with "pick". Word timings come from whisper on the final audio.

CLI: kidvoice.py jobs.json, each job:
  {"text", "say"?, "prompt", "ex", "cfg", "temp", "takes", "seed", "target_hz", "squeeze_ms", "tempo",
   "plain": mp3 of the plain TTS read (for scoring), "pick"?: take index,
   "from_word"?: drop the first N words of the chosen take (carrier phrase for a short shout),
   "out": wav, "outWords": json, "report": json}
"""
import difflib, json, os, re, subprocess, sys, tempfile, time, wave
import numpy as np

SR = 24000


def save(path, y, sr=SR):
    with wave.open(path, 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(sr)
        f.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())


def load(path, sr=SR):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)


def f0_track(x, sr, fmin=70, fmax=600, hop=0.01, win=0.04):
    n, h = int(win * sr), int(hop * sr)
    lo, hi = int(sr / fmax), int(sr / fmin)
    f0, en = [], []
    for i in range(0, len(x) - n, h):
        fr = x[i:i + n] * np.hanning(n)
        e = np.sqrt(np.mean(fr ** 2)); en.append(e)
        if e < 0.01:
            f0.append(0); continue
        ac = np.correlate(fr, fr, 'full')[n - 1:]
        ac /= ac[0] + 1e-9
        k = lo + np.argmax(ac[lo:hi])
        f0.append(sr / k if ac[k] > 0.45 else 0)
    return np.array(f0), np.array(en)


def pitch_stats(x, sr=SR):
    x16 = np.interp(np.arange(int(len(x) * 16000 / sr)) * sr / 16000, np.arange(len(x)), x)
    f0, _ = f0_track(x16, 16000)
    v = f0[f0 > 0]
    if len(v) < 10:
        return 0.0, 0.0
    st = 12 * np.log2(v / np.median(v))
    return float(np.median(v)), float(np.percentile(st, 90) - np.percentile(st, 10))


def trim_and_squeeze(y, squeeze_ms, sr=SR):
    """Trim silence and shorten long internal pauses to squeeze_ms (abrupt, punchy delivery)."""
    hop = int(0.01 * sr)
    rms = np.array([np.sqrt(np.mean(y[i:i + hop] ** 2)) for i in range(0, len(y) - hop, hop)])
    thr = rms.max() * 10 ** (-32 / 20)
    loud = np.where(rms > thr)[0]
    if not len(loud):
        return y
    y = y[max(0, loud[0] * hop - int(0.02 * sr)):min(len(y), (loud[-1] + 1) * hop + int(0.12 * sr))]
    if not squeeze_ms:
        return y
    rms = np.array([np.sqrt(np.mean(y[i:i + hop] ** 2)) for i in range(0, len(y) - hop, hop)])
    quiet = rms < thr
    keep_fr = int(squeeze_ms / 10)
    out, i, fade = [], 0, int(0.005 * sr)
    cuts = []
    while i < len(quiet):
        if quiet[i]:
            j = i
            while j < len(quiet) and quiet[j]:
                j += 1
            if j - i > keep_fr and j < len(quiet):
                cuts.append((i + keep_fr // 2, j - keep_fr // 2))
            i = j
        else:
            i += 1
    pos = 0
    for a, b in cuts:
        seg = y[pos:a * hop].copy()
        if out and len(seg) > fade:
            seg[:fade] *= np.linspace(0, 1, fade)
        if len(seg) > fade:
            seg[-fade:] *= np.linspace(1, 0, fade)
        out.append(seg)
        pos = b * hop
    tail = y[pos:].copy()
    if out and len(tail) > fade:
        tail[:fade] *= np.linspace(0, 1, fade)
    out.append(tail)
    return np.concatenate(out)


def rubberband(y, tempo, pitch_ratio):
    if abs(tempo - 1) < 1e-3 and abs(pitch_ratio - 1) < 1e-3:
        return y
    with tempfile.TemporaryDirectory() as d:
        save(f'{d}/in.wav', y)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{d}/in.wav', '-af',
                        f'rubberband=tempo={tempo:.4f}:pitch={pitch_ratio:.4f}:formant=preserved', f'{d}/out.wav'], check=True)
        return load(f'{d}/out.wav')


def words_of(s):
    s = s.lower().replace('-', ' ')
    s = re.sub(r"[^a-z0-9' ]", ' ', s).replace("'", '')
    return s.split()


def similarity(a, b):
    return difflib.SequenceMatcher(None, words_of(a), words_of(b)).ratio()


def main():
    jobs = json.load(open(sys.argv[1]))
    import torch
    torch.set_num_threads(os.cpu_count() or 4)
    from chatterbox.tts import ChatterboxTTS
    from faster_whisper import WhisperModel
    tts = ChatterboxTTS.from_pretrained(device='cpu')
    asr = WhisperModel('small', device='cpu', compute_type='int8')

    def hear(y, sr=SR, words=False):
        x16 = np.interp(np.arange(int(len(y) * 16000 / sr)) * sr / 16000, np.arange(len(y)), y).astype(np.float32)
        segs, _ = asr.transcribe(x16, language='en', beam_size=3, word_timestamps=words)
        segs = list(segs)
        text = ' '.join(s.text.strip() for s in segs)
        ws = [{'t0': w.start, 't1': w.end, 'w': w.word.strip()} for s in segs for w in (s.words or [])] if words else []
        return text, ws

    for job in jobs:
        t_job = time.time()
        plain = load(job['plain']) if job.get('plain') else None
        plain_heard = hear(plain)[0] if plain is not None else ''
        plain_dur = len(trim_and_squeeze(plain, 0)) / SR if plain is not None else None
        target = re.sub(r'[*()"]', '', job['text'])
        say = re.sub(r'[*()"]', '', job.get('say') or job['text'])
        takes = []
        for k in range(job.get('takes', 3)):
            torch.manual_seed(job.get('seed', 7) + 101 * k)
            wav = tts.generate(say, audio_prompt_path=job['prompt'], exaggeration=job.get('ex', 0.7),
                               cfg_weight=job.get('cfg', 0.4), temperature=job.get('temp', 0.8))
            y = wav.squeeze().cpu().numpy().astype(np.float64)
            y = trim_and_squeeze(y, job.get('squeeze_ms', 120))
            med, _ = pitch_stats(y)
            ratio = 1.0
            if job.get('target_hz') and med:
                ratio = float(np.clip(job['target_hz'] / med, 2 ** (-3 / 12), 2 ** (3 / 12)))
            y = rubberband(y, job.get('tempo', 1.1), ratio)
            y = y / (np.max(np.abs(y)) + 1e-9) * 0.9
            heard, ws = hear(y, words=True)
            sim = max(similarity(heard, target), similarity(heard, plain_heard) if plain_heard else 0)
            med2, rng = pitch_stats(y)
            dur = len(y) / SR
            pace = abs(np.log2(dur / (plain_dur / job.get('pace_ref', 1.1)))) if plain_dur else 0
            # word-by-word delivery ("Una. See this? Life.") reads as robotic: punish extra breaks
            breaks = lambda s: len(re.findall(r'[.?!,]+', s))
            choppy = max(0, breaks(heard) - breaks(target) - 1) * 0.15
            score = 2 * sim + min(rng, 24) / 20 - pace - choppy
            takes.append(dict(k=k, y=y, words=ws, heard=heard, sim=round(sim, 2), f0=round(med2), range=round(rng, 1),
                              dur=round(dur, 2), choppy=round(choppy, 2), score=round(score, 3)))
        clear = [t for t in takes if t['sim'] >= job.get('min_sim', 0.7)]
        best = max(clear or takes, key=lambda t: t['score'])
        ok = bool(clear)
        if job.get('pick') is not None:  # an editor's choice after reading the report
            best, ok = takes[job['pick']], True
        for t in takes:  # keep every take, so a different one can be picked later
            save(job['out'].replace('.wav', f"_t{t['k']}.wav"), t['y'])
        if job.get('from_word') and len(best['words']) > job['from_word']:
            # a short shout said inside a carrier phrase ("Ehn! Nawa o!"): keep it from word N on,
            # cutting at the quietest point of the gap before that word
            ws, i, hop = best['words'], job['from_word'], int(0.005 * SR)
            a, b = int(ws[i - 1]['t1'] * SR), int(ws[i]['t0'] * SR)
            y = best['y']
            if b - a > 2 * hop:
                rms = [np.sqrt(np.mean(y[j:j + hop] ** 2)) for j in range(a, b - hop, hop)]
                cut = a + int(np.argmin(rms)) * hop
            else:
                cut = b
            y = y[cut:].copy()
            y[:int(0.004 * SR)] *= np.linspace(0, 1, int(0.004 * SR))
            best = dict(best, y=y / (np.max(np.abs(y)) + 1e-9) * 0.9,
                        words=[dict(w, t0=max(0.0, w['t0'] - cut / SR), t1=w['t1'] - cut / SR) for w in ws[i:]])
        save(job['out'], best['y'])
        json.dump(best['words'], open(job['outWords'], 'w'))
        rep = dict(text=target, plain_heard=plain_heard, chosen=best['k'], ok=ok,
                   takes=[{k: v for k, v in t.items() if k not in ('y', 'words')} for t in takes])
        json.dump(rep, open(job['report'], 'w'), indent=1)
        print(f"kidvoice {os.path.basename(job['out'])} {'OK ' if ok else 'LOW'} take {best['k']} sim {best['sim']} "
              f"f0 {best['f0']} range {best['range']} | {best['heard']} ({time.time() - t_job:.0f}s)", flush=True)


if __name__ == '__main__':
    main()
