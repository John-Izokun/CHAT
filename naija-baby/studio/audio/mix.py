#!/usr/bin/env python3
"""Mix an episode: dialogue lines + synthesized SFX + a procedural afrobeat bed, ducked under the voices.

    python3 audio/mix.py build/ep01_junior          -> build/ep01_junior/mix.wav

Reads build/<ep>/cues.json (written by render-episode.cjs: dialogue placement, sfx cues, music sections).
Everything is generated here with numpy, so there are no sample files or licences to worry about.
Music styles: groove (light afrobeats), tense (quiz clock), hype (four-on-the-floor), flex (amapiano log drum), off.
"""
import json, os, re, subprocess, sys, wave
import numpy as np

SR = 48000
rng = np.random.default_rng(7)
# voice / sfx / music gains and how far music ducks under a line. MIX="1,0.34,0.22,0.3" for a voice-forward mix.
LEVELS = dict(zip(('voice', 'fx', 'music', 'duck'), map(float, os.environ.get('MIX', '0.9,0.42,0.3,0.42').split(','))))


# ---------------------------------------------------------------- helpers
def t_axis(dur):
    return np.arange(int(dur * SR)) / SR


def expdec(dur, tau, attack=0.002):
    t = t_axis(dur)
    a = np.minimum(1, t / max(attack, 1e-4))
    return a * np.exp(-t / tau)


def sine(f, dur, phase=0.0):
    t = t_axis(dur)
    if callable(f):
        ph = 2 * np.pi * np.cumsum(f(t)) / SR
    else:
        ph = 2 * np.pi * f * t
    return np.sin(ph + phase)


def saw(f, dur):
    t = t_axis(dur)
    x = (f * t) % 1.0
    return 2 * x - 1


def noise(dur):
    return rng.standard_normal(int(dur * SR))


def fft_filter(x, lo=None, hi=None, tilt=0.0):
    """Brick-ish band filter with soft edges, done in the frequency domain (no scipy needed)."""
    n = len(x)
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(n, 1 / SR)
    g = np.ones_like(f)
    if lo:
        g *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4)
    if hi:
        g *= 1 / (1 + (f / hi) ** 4)
    if tilt:
        g *= (np.maximum(f, 20) / 1000) ** tilt
    return np.fft.irfft(X * g, n)


def norm(x, peak=1.0):
    m = np.max(np.abs(x)) if len(x) else 0
    return x * (peak / m) if m > 0 else x


def place(buf, x, at, gain=1.0):
    i = int(round(at * SR))
    if i >= len(buf) or i + len(x) <= 0:
        return
    j0 = max(0, -i)
    i = max(i, 0)
    n = min(len(x) - j0, len(buf) - i)
    buf[i:i + n] += gain * x[j0:j0 + n]


def read_wav(path):
    with wave.open(path, 'rb') as w:
        sr, ch, sw, n = w.getframerate(), w.getnchannels(), w.getsampwidth(), w.getnframes()
        raw = w.readframes(n)
    a = np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768.0
    if ch > 1:
        a = a.reshape(-1, ch).mean(axis=1)
    if sr != SR:  # linear resample (voices are already 48k; this is a fallback)
        idx = np.arange(int(len(a) * SR / sr)) * sr / SR
        a = np.interp(idx, np.arange(len(a)), a)
    return a


def write_wav(path, x):
    x = np.clip(x, -1, 1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def one_pole(x, coef_up, coef_down):
    """Envelope smoother at control rate (python loop, used on short arrays only)."""
    y = np.empty_like(x)
    v = x[0]
    for i, s in enumerate(x):
        c = coef_up if s > v else coef_down
        v += (s - v) * c
        y[i] = v
    return y


# ---------------------------------------------------------------- SFX
def sfx_ring():
    # marimba-style ringtone, two phrases
    notes = [1318.5, 987.8, 1318.5, 1174.7, 987.8, 0, 1318.5, 987.8, 1318.5, 1174.7, 987.8]
    out = np.zeros(int(1.3 * SR))
    for k, f in enumerate(notes):
        if not f:
            continue
        n = sine(f, 0.25) + 0.3 * sine(f * 4, 0.25) * expdec(0.25, 0.02)
        place(out, n * expdec(0.25, 0.07), k * 0.105)
    return norm(out, 0.8)


def sfx_crowd():
    d = 2.6
    x = fft_filter(noise(d), 250, 2500)
    swell = np.sin(np.pi * np.minimum(1, t_axis(d) / d)) ** 0.6
    roar = 0.0
    for f in (220, 330, 410):  # a vowel-ish "ohhh" formant hum in the crowd
        roar = roar + fft_filter(noise(d), f * 0.8, f * 1.25)
    return norm(x * swell + 0.6 * roar * swell, 0.7)


def sfx_whoosh():
    d = 0.55
    t = t_axis(d)
    x = noise(d)
    out = np.zeros_like(x)
    bands = [(300, 700), (600, 1400), (1200, 2800), (2400, 5600)]
    for k, (lo, hi) in enumerate(bands):
        c = (k + 0.5) / len(bands)
        w = np.exp(-((t / d - c) ** 2) / 0.03)
        out += fft_filter(x, lo, hi) * w
    return norm(out * np.sin(np.pi * t / d), 0.7)


def sfx_horn():
    out = np.zeros(int(0.65 * SR))
    for at in (0.0, 0.28):
        b = 0.18
        tone = np.tanh(2.5 * (sine(415, b) + sine(523, b)))
        tone = fft_filter(tone, 200, 3000)
        env = np.minimum(1, t_axis(b) / 0.01) * np.minimum(1, (b - t_axis(b)) / 0.02)
        place(out, tone * env, at)
    return norm(out, 0.8)


def sfx_engine():
    d = 2.6
    t = t_axis(d)
    rpm = 38 + 22 * (t / d)
    x = np.tanh(1.8 * (saw_f(rpm, d) + 0.5 * saw_f(rpm * 2.01, d))) + 0.4 * fft_filter(noise(d), 60, 400)
    x = fft_filter(x, 30, 900)
    env = np.minimum(1, t / 0.4) * (0.35 + 0.65 * t / d) * np.minimum(1, (d - t) / 0.3)
    return norm(x * env, 0.7)


def saw_f(fr, d):
    ph = np.cumsum(fr) / SR
    return 2 * (ph % 1.0) - 1


def sfx_boom():
    d = 1.4
    f = lambda t: 32 + 70 * np.exp(-t / 0.08)
    x = sine(f, d) * expdec(d, 0.45, 0.003)
    hit = fft_filter(noise(0.35), 40, 600) * expdec(0.35, 0.07)
    out = x.copy()
    place(out, 0.5 * norm(hit), 0)
    return norm(np.tanh(1.5 * out), 0.9)


def sfx_clank():
    out = np.zeros(int(0.9 * SR))
    parts = [523, 1187, 1840, 2660, 3510]
    for at, g in ((0.0, 1.0), (0.17, 0.45), (0.3, 0.2)):
        d = 0.5
        hit = sum(sine(p * (1 + 0.01 * k), d) * expdec(d, 0.12 / (1 + k * 0.4)) for k, p in enumerate(parts))
        place(hit, 1.5 * fft_filter(noise(0.03), 1500, None) * expdec(0.03, 0.006), 0)
        place(out, g * hit, at)
    return norm(out, 0.8)


def sfx_door():
    d = 0.35
    thump = sine(lambda t: 70 + 60 * np.exp(-t / 0.02), d) * expdec(d, 0.06)
    click = fft_filter(noise(0.04), 1000, 6000) * expdec(0.04, 0.008)
    out = thump.copy()
    place(out, 0.4 * norm(click), 0.005)
    return norm(out, 0.8)


def sfx_buzzer():
    d = 0.6
    x = saw(110, d) + saw(116.5, d) + 0.5 * saw(220, d)
    x = fft_filter(np.tanh(1.4 * x), 80, 2200)
    env = np.minimum(1, t_axis(d) / 0.01) * np.minimum(1, (d - t_axis(d)) / 0.04)
    return norm(x * env, 0.75)


def sfx_ding():
    out = np.zeros(int(1.3 * SR))
    for at, f in ((0.0, 1318.5), (0.12, 1760.0)):
        d = 1.1
        bell = sine(f, d) + 0.45 * sine(f * 2.76, d) * expdec(d, 0.15) + 0.25 * sine(f * 5.4, d) * expdec(d, 0.05)
        place(out, bell * expdec(d, 0.4), at)
    return norm(out, 0.7)


def sfx_scratch():
    d = 0.5
    t = t_axis(d)
    # vinyl scratch: noise through a fast-moving resonant band (two back-and-forth strokes)
    sweep = 600 + 2600 * np.abs(np.sin(2 * np.pi * 4.2 * t)) ** 1.5
    x = noise(d)
    out = np.zeros_like(x)
    seg = int(0.01 * SR)
    for i in range(0, len(x), seg):
        f0 = sweep[i]
        chunk = fft_filter(x[max(0, i - seg):i + 2 * seg], f0 * 0.7, f0 * 1.4)
        out[i:i + seg] = chunk[min(i, seg):min(i, seg) + len(out[i:i + seg])]
    env = np.minimum(1, t / 0.01) * np.exp(-t / 0.35)
    return norm(out * env, 0.8)


def sfx_pop():
    d = 0.08
    x = sine(lambda t: 380 + 900 * t / d, d) * expdec(d, 0.025, 0.001)
    return norm(x, 0.7)


def sfx_blip():
    out = np.zeros(int(0.2 * SR))
    for at in (0, 0.09):
        place(out, sine(1480, 0.07) * expdec(0.07, 0.025), at)
    return norm(out, 0.6)


def sfx_spray():
    d = 0.7
    return norm(fft_filter(noise(d), 3000, 12000) * np.minimum(1, t_axis(d) / 0.03) * np.minimum(1, (d - t_axis(d)) / 0.1), 0.5)


def tail_reverb(x, secs=1.6, wet=0.35):
    """Cheap hall: convolve with a decaying, darkened noise burst."""
    ir = fft_filter(noise(secs), 120, 5000) * expdec(secs, secs / 4.5, 0.004)
    ir /= np.sqrt(np.sum(ir ** 2)) + 1e-9
    n = len(x) + len(ir)
    y = np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(ir, n), n)
    return np.concatenate([x, np.zeros(len(ir))]) + wet * norm(y, np.max(np.abs(x)))


# cinematic stings (trailer-style): braam = huge low brass hit, riser = tension sweep into a cut, hit = impact + hall
def sfx_braam():
    d = 2.6
    t = t_axis(d)
    x = sum(g * saw(f, d) for f, g in ((55, 1.0), (55.6, 0.9), (82.4, 0.6), (110, 0.5), (110.9, 0.35)))
    x = fft_filter(np.tanh(1.8 * x), 30, 700)
    env = np.minimum(1, t / 0.06) * np.exp(-np.maximum(0, t - 0.25) / 0.9)
    sub = sine(lambda tt: 41 + 20 * np.exp(-tt / 0.1), d) * expdec(d, 0.9, 0.01)
    return norm(tail_reverb(x * env + 0.8 * sub, 2.0, 0.3), 0.95)


def sfx_riser():
    d = 1.6
    t = t_axis(d)
    x = noise(d)
    out = np.zeros_like(x)
    seg = int(0.02 * SR)
    for i in range(0, len(x), seg):  # band of noise sliding up
        f0 = 300 * (12 ** (i / len(x)))
        out[i:i + seg] = fft_filter(x[i:i + seg], f0 * 0.6, f0 * 1.8)
    tone = sine(lambda tt: 180 * (8 ** (tt / d)), d)
    env = (t / d) ** 2.2
    return norm((out + 0.25 * tone) * env, 0.75)


def sfx_hit():
    out = sfx_boom() * 0.9
    burst = fft_filter(noise(0.5), 60, 4000) * expdec(0.5, 0.09, 0.001)
    place(out, 0.55 * norm(burst), 0)
    return norm(tail_reverb(out, 1.8, 0.4), 0.95)


SFX = {k[4:]: v for k, v in globals().items() if k.startswith('sfx_')}


# ---------------------------------------------------------------- music
BPM = 108
STEP = 60 / BPM / 4
BAR = 16 * STEP
LOOP = 4 * BAR
# A minor afro-pop progression: Am - F - C - G
ROOTS = [55.0, 43.65, 65.41, 49.0]
CHORDS = [[440.0, 523.25, 659.25], [349.23, 440.0, 523.25], [392.0, 523.25, 659.25], [392.0, 493.88, 587.33]]


def i_kick(g=1.0):
    d = 0.35
    x = sine(lambda t: 46 + 80 * np.exp(-t / 0.03), d) * expdec(d, 0.16)
    return g * x


def i_rim(g=1.0):
    d = 0.08
    x = 0.6 * sine(1750, d) * expdec(d, 0.012) + 0.5 * fft_filter(noise(d), 1200, 8000) * expdec(d, 0.01)
    return g * x


def i_clap(g=1.0):
    d = 0.25
    x = np.zeros(int(d * SR))
    for at in (0, 0.012, 0.024):
        place(x, fft_filter(noise(0.2), 900, 6000) * expdec(0.2, 0.045), at)
    return g * norm(x, 0.8)


def i_shaker(g=1.0):
    d = 0.07
    return g * fft_filter(noise(d), 5000, 14000) * expdec(d, 0.022, 0.006)


def i_bell(f=820, g=1.0):
    d = 0.25
    x = sine(f, d) + 0.5 * sine(f * 1.5, d) + 0.25 * sine(f * 2.4, d)
    return g * x * expdec(d, 0.06) / 1.75


def i_bass(f, g=1.0, d=0.32):
    x = np.tanh(1.6 * (sine(f, d) + 0.35 * sine(2 * f, d)))
    env = np.minimum(1, t_axis(d) / 0.006) * np.exp(-t_axis(d) / 0.22) * np.minimum(1, (d - t_axis(d)) / 0.02)
    return g * x * env


def i_marimba(f, g=1.0):
    d = 0.4
    x = sine(f, d) + 0.22 * sine(f * 4, d) * expdec(d, 0.03)
    return g * x * expdec(d, 0.18)


def i_log(f, g=1.0):
    d = 0.42
    x = np.tanh(2.2 * sine(lambda t: f * (1 + 0.6 * np.exp(-t / 0.025)), d))
    return g * x * expdec(d, 0.2, 0.004)


def i_tick(hi=True, g=1.0):
    d = 0.05
    return g * sine(2600 if hi else 1900, d) * expdec(d, 0.008, 0.0005)


def make_loop(style):
    out = np.zeros(int(LOOP * SR) + SR)  # one second of tail, wrapped around afterwards
    for bar in range(4):
        b0 = bar * BAR
        root, chord = ROOTS[bar], CHORDS[bar]
        at = lambda s: b0 + s * STEP
        if style in ('groove', 'hype'):
            kicks = [0, 4, 8, 12] if style == 'hype' else [0, 7, 8]
            for s in kicks:
                place(out, i_kick(0.9 if style == 'hype' else 0.8), at(s))
            for s in (3, 6, 11, 14):
                place(out, i_rim(0.45), at(s))
            if style == 'hype':
                for s in (4, 12):
                    place(out, i_clap(0.5), at(s))
            for s in range(16):
                place(out, i_shaker(0.22 if s % 4 == 2 else 0.11), at(s))
            for s in (0, 3, 6, 10, 12):
                place(out, i_bell(820 if s != 6 else 615, 0.18), at(s))
            for s, mult in ((0, 1), (3, 1), (6, 1.5), (10, 2), (12, 1.5)):
                place(out, i_bass(root * mult, 0.55), at(s))
            for k, s in enumerate((2, 5, 8, 11, 14)):
                place(out, i_marimba(chord[k % 3] * (2 if k == 4 else 1), 0.2), at(s))
        elif style == 'flex':
            for s in (0, 4, 8, 12):
                place(out, i_kick(0.6), at(s))
            for s in range(16):
                place(out, i_shaker(0.2 if s % 2 else 0.1), at(s))
            for s in (4, 12):
                place(out, i_rim(0.35), at(s))
            for s, mult in ((0, 2), (3, 2), (6, 3), (10, 2), (13, 2.67), (14, 2)):
                place(out, i_log(root * mult, 0.6), at(s))
            for s in (2, 10):
                for f in chord:
                    place(out, i_marimba(f / 2, 0.13), at(s))
        elif style == 'tense':
            for s in (0, 4, 8, 12):
                place(out, i_tick(s % 8 == 0, 0.35), at(s))
            for s in range(0, 16, 2):
                place(out, i_bass(55.0 if bar % 2 == 0 else 58.27, 0.35, 0.12), at(s))
            for s in (0, 8):
                place(out, i_kick(0.5), at(s))
            for s in range(16):
                place(out, i_shaker(0.06), at(s))
    n = int(LOOP * SR)
    loop = out[:n].copy()
    loop[:len(out) - n] += out[n:]
    return loop


def build_music(cues, dur, dialog):
    n = int(dur * SR)
    loops = {s: make_loop(s) for s in ('groove', 'tense', 'hype', 'flex')}
    idx = np.arange(n) % len(loops['groove'])
    mus = np.zeros(n)
    secs = cues + [{'t': dur, 'style': 'end', 'gain': 0}]
    for a, b in zip(secs, secs[1:]):
        if a['style'] in loops:
            i0, i1 = int(a['t'] * SR), int(b['t'] * SR)
            seg = loops[a['style']][idx[i0:i1]] * a.get('gain', 1)
            k = len(seg)
            fi = min(k, int(0.04 * SR))
            fo = min(k, int(0.05 * SR))
            seg[:fi] *= np.linspace(0, 1, fi)
            seg[k - fo:] *= np.linspace(1, 0, fo)
            mus[i0:i1] += seg
    # duck under dialogue (control rate 1 kHz, then interpolated)
    cr = 1000
    m = int(dur * cr) + 1
    target = np.ones(m)
    for d in dialog:
        target[int(d['t0'] * cr):int(d['t1'] * cr)] = LEVELS['duck']
    env = one_pole(target, 1 - np.exp(-1 / (0.35 * cr)), 1 - np.exp(-1 / (0.05 * cr)))
    duck = np.interp(np.arange(n) / SR, np.arange(m) / cr, env)
    # gentle fade-out over the last 1.5 s
    tail = int(1.5 * SR)
    duck[-tail:] *= np.linspace(1, 0, tail)
    return norm(mus, 1.0) * duck


# ---------------------------------------------------------------- main
def main():
    bdir = sys.argv[1] if len(sys.argv) > 1 else 'build/ep01_junior'
    cues = json.load(open(os.path.join(bdir, 'cues.json')))
    dur = cues['duration'] + 0.4
    n = int(dur * SR)
    voice = np.zeros(n)
    for d in cues['dialog']:
        place(voice, read_wav(d['wav']), d['t0'])
    fx = np.zeros(n)
    cache = {}
    for c in cues['sfx']:
        name = c['name']
        if name not in SFX:
            print('  (no sfx named', name, '- skipped)')
            continue
        if name not in cache:
            cache[name] = SFX[name]()
        place(fx, cache[name], c['t'], c.get('gain', 1))
    music = build_music(cues['music'], dur, cues['dialog'])
    L = LEVELS
    mix = L['voice'] * voice + L['fx'] * fx + L['music'] * music
    clean = os.environ.get('MASTER') == 'clean'  # for a raw voice: no soft clip, no dynamic loudness processing
    if not clean: mix = np.tanh(mix * 1.1) / np.tanh(1.1)  # soft clip any stacked peaks
    raw = os.path.join(bdir, 'mix_raw.wav')
    write_wav(raw, mix * (0.5 if clean else 0.95))
    for name, x in (('stem_voice.wav', voice), ('stem_fx.wav', fx * L['fx']), ('stem_music.wav', music * L['music'])):
        write_wav(os.path.join(bdir, name), x)
    out = os.path.join(bdir, 'mix.wav')
    # loudness for phones / TikTok
    if clean:
        # one fixed gain to reach -14 LUFS, then a look-ahead limiter that only touches the few peaks above -1.5 dBTP
        m = subprocess.run(['ffmpeg', '-v', 'info', '-i', raw, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], capture_output=True, text=True).stderr
        lufs = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', m)[-1])
        gain = -14 - lufs
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', f'volume={gain:.2f}dB,alimiter=limit=0.84:attack=4:release=60:level=false', '-ar', str(SR), out], check=True)
        print(f'  clean master: {lufs:.1f} LUFS, fixed gain {gain:+.1f} dB')
    else:
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), out], check=True)
    print(f'wrote {out}  ({dur:.1f}s, {len(cues["dialog"])} lines, {len(cues["sfx"])} sfx, {len(cues["music"])} music cues)')


if __name__ == '__main__':
    main()
