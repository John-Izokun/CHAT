#!/usr/bin/env python3
"""Batch text-to-speech for episode lines.

Reads a JSON list of jobs from argv[1]:
  {"text", "voice", "rate", "pitch", "volume", "mp3", "words", "fish"?}
Writes each job's mp3 and a words JSON ([{"t0","t1","w"}] in seconds).

Providers:
  * Fish Audio (if FISH_API_KEY is set and the job has a "fish" model id) -> no word timings
  * Microsoft neural voices via edge-tts (default, free)
"""
import asyncio, json, os, sys

# the sandbox proxy re-signs TLS; trust its CA when present
CA = '/root/.ccr/ca-bundle.crt'
if os.path.exists(CA):
    import certifi
    certifi.where = lambda: CA
PROXY = os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')

import edge_tts


def fish(job):
    import urllib.request
    body = json.dumps({'text': job['text'], 'reference_id': job['fish'], 'format': 'mp3', 'latency': 'normal'}).encode()
    req = urllib.request.Request('https://api.fish.audio/v1/tts', data=body, method='POST', headers={
        'Authorization': 'Bearer ' + os.environ['FISH_API_KEY'], 'Content-Type': 'application/json', 'model': os.environ.get('FISH_MODEL', 's1')})
    with urllib.request.urlopen(req, timeout=120) as r, open(job['mp3'], 'wb') as f:
        f.write(r.read())
    json.dump([], open(job['words'], 'w'))


async def edge(job, sem):
    async with sem:
        for attempt in range(4):
            try:
                c = edge_tts.Communicate(job['text'], job['voice'], rate=job.get('rate', '+0%'), pitch=job.get('pitch', '+0Hz'),
                                         volume=job.get('volume', '+0%'), boundary='WordBoundary', proxy=PROXY)
                words, audio = [], bytearray()
                async for ch in c.stream():
                    if ch['type'] == 'audio':
                        audio += ch['data']
                    elif ch['type'] == 'WordBoundary':
                        t0 = ch['offset'] / 1e7
                        words.append({'t0': t0, 't1': t0 + ch['duration'] / 1e7, 'w': ch['text']})
                open(job['mp3'], 'wb').write(audio)
                json.dump(words, open(job['words'], 'w'))
                print('tts', os.path.basename(job['mp3']), job['voice'], len(words), 'words', flush=True)
                return
            except Exception as e:  # network hiccups: retry with backoff
                print('retry', attempt, e, file=sys.stderr, flush=True)
                await asyncio.sleep(2 ** attempt)
        raise RuntimeError('tts failed: ' + job['text'])


async def main():
    jobs = json.load(open(sys.argv[1]))
    sem = asyncio.Semaphore(4)
    tasks = []
    for j in jobs:
        if j.get('fish') and os.environ.get('FISH_API_KEY'):
            fish(j)
        else:
            tasks.append(edge(j, sem))
    await asyncio.gather(*tasks)

asyncio.run(main())
