#!/usr/bin/env python3
"""Builds the voice prompts that kidvoice.py (Chatterbox) clones for the kids.

Each prompt is ~10-15 s of the character's own lines: read by a Microsoft neural voice (edge-tts),
then 'performed' (perform.py) into an excited child voice. Chatterbox picks up both the timbre and
the energy of the prompt, so the generated lines come out as a lively kid instead of a flat adult.
Usage: python3 audio/make_prompts.py   -> audio/prompts/<who>.wav
"""
import asyncio, json, os, sys, tempfile
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from perform import PRESETS, perform, load, save

CA = '/root/.ccr/ca-bundle.crt'
if os.path.exists(CA):
    import certifi
    certifi.where = lambda: CA
import edge_tts

PROMPTS = {
    'junior': dict(voice='en-NG-AbeoNeural', rate='+15%', preset='kid', lines=[
        'Una see this *life?* I be *Junior,* Lagos boy, no *dulling!*',
        '*Enough!* Time to show them who be *real Lagos boy.*',
        '*Hired G-Wagon,* and na *ME* she dey call cheat?',
        '*Canberra!* You no dey *read?*',
        'Abeg, wetin be *"times"?*']),
    'wesley': dict(voice='en-GB-OliverNeural', rate='+0%', preset='poshkid', lines=[
        'Mummy, it\'s so *hot!* No *air con?*',
        'Actually, I am *rather* good at sums, thank you *very* much.',
        'Mummy, you said the car was *ours.*',
        'Goodness. Is that a *chicken?*']),
}
FS = 24000


async def tts(text, voice, rate, mp3, wj):
    c = edge_tts.Communicate(text.replace('*', ''), voice, rate=rate, boundary='WordBoundary',
                             proxy=os.environ.get('HTTPS_PROXY'))
    words, audio = [], bytearray()
    async for ch in c.stream():
        if ch['type'] == 'audio':
            audio += ch['data']
        elif ch['type'] == 'WordBoundary':
            t0 = ch['offset'] / 1e7
            words.append({'t0': t0, 't1': t0 + ch['duration'] / 1e7, 'w': ch['text']})
    open(mp3, 'wb').write(audio)
    json.dump(words, open(wj, 'w'))


async def main():
    out_dir = os.path.join(os.path.dirname(__file__), 'prompts')
    tmp = tempfile.mkdtemp()
    for who, cfg in PROMPTS.items():
        parts = []
        for i, line in enumerate(cfg['lines']):
            mp3, wj = f'{tmp}/{who}{i}.mp3', f'{tmp}/{who}{i}.json'
            await tts(line, cfg['voice'], cfg['rate'], mp3, wj)
            y, _ = perform(load(mp3, FS), FS, json.load(open(wj)), line, PRESETS[cfg['preset']])
            parts += [y, np.zeros(int(0.25 * FS))]
        save(f'{out_dir}/{who}.wav', np.concatenate(parts), FS)
        print('prompt', who, f'{sum(map(len, parts)) / FS:.1f}s')

asyncio.run(main())
