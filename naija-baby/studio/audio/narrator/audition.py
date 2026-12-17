#!/usr/bin/env python3
"""Stitch the same lines from each voice set into one audition file: set name card (beep count), then the lines.
    python3 audition.py out.mp3 build/voice-sets/A build/voice-sets/B ...  [--ids o1,o2,...]"""
import subprocess, sys, os, numpy as np
SR = 48000
args = [a for a in sys.argv[1:] if not a.startswith('--ids')]
ids = next((a.split('=')[1] for a in sys.argv[1:] if a.startswith('--ids=')), 'o1,o2,o3,p2,p1,a2,ac2,g2,l1,r3b,b4,rn2,e1,e2').split(',')
out, sets = args[0], args[1:]
load = lambda p: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
gap = lambda s: np.zeros(int(s * SR), np.float32)
beep = lambda n: np.concatenate([np.concatenate([0.25 * np.sin(2 * np.pi * 880 * np.arange(int(0.12 * SR)) / SR).astype(np.float32), gap(0.1)]) for _ in range(n)])
parts = []
for i, d in enumerate(sets):
    parts += [beep(i + 1), gap(0.5)]
    for lid in ids:
        p = os.path.join(d, lid + '.wav')
        if os.path.exists(p): x = load(p); parts += [0.89 * x / (np.abs(x).max() + 1e-9), gap(0.45)]
    parts.append(gap(0.8))
y = np.concatenate(parts)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'loudnorm=I=-14:TP=-1.5', '-b:a', '160k', out], input=y.tobytes(), check=True)
print(out, f'{len(y) / SR:.1f}s')
