#!/usr/bin/env python3
"""Junior's narrator takes from ElevenLabs: the user's own designed voice on eleven_v3, acted with audio tags.

  python3 audio/narrator/eleven.py --set D --takes 3              all 47 lines, 3 takes each
  python3 audio/narrator/eleven.py --set D --only o1,g2 --takes 5  more takes for a few lines

Writes build/voice-sets/<set>/takes/<id>_t<k>.wav (the same layout as narrator.py), so pick.py and
make-version.sh work unchanged. Existing takes are skipped.

The API key is never in this file. In a cloud session the network proxy adds it to requests to
api.elevenlabs.io; elsewhere set ELEVENLABS_API_KEY. ELEVEN_VOICE picks another voice id.
"""
import argparse, json, os, subprocess, sys, zlib

HERE = os.path.dirname(os.path.abspath(__file__))
STUDIO = os.path.dirname(os.path.dirname(HERE))
VOICE = os.environ.get('ELEVEN_VOICE', 'gFZUC5XdbUokPra3FbrL')  # "NIGERIAN VOICE 2", designed by the user
KEY = os.environ.get('ELEVENLABS_API_KEY', 'proxy-injected')
MODEL = 'eleven_v3'
UK = '[strong posh British accent]'

# The script's words, unchanged, with v3 audio tags for the acting. Tags are not spoken.
TAGGED = {
    'o1': '[shouting] NAWA O!',
    'o2': '[proudly] My name na Junior. Lagos boy. [confident] I no dey dull.',
    'o3': '[conspiratorial] Make I tell una wetin happen the day my London cousin land.',
    'm1': '[deadpan] This one na my papa. [sighs] Twenty years Man U fan.',
    'p2': '[shouting angrily, deep voice] Una wan give me hypertension?!',
    'p1': '[sorrowful] Twenty years... of PAIN.',
    'c2': '[sweet, high-pitched, fake-polite] Sister Bisi! How body?',
    'c3': '[storytelling] Mama smile... [ominous] until she hear say Wesley dey come too.',
    'c4': '[wailing] God whyyy?!',
    'cl1': '[sarcastic] Aunty Bisi. Two years for London, now she dey form British.',
    'cl2': '[barking orders] Clean this house... [shouting] NOW!',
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
    'r1a': '[dramatic game-show host] Round one. Seven plus eight.',
    'r1b': f'{UK} [smug] Fifteen.',
    'r1c': '[shouting confidently] Seventy-eight!',
    'r2a': '[tense] Twelve times twelve.',
    'r2b': f'{UK} [thinking slowly] One hundred and... forty-four.',
    'r2c': '[confused] Abeg... wetin be times?',
    'l1': '[serious, low] Enough. [determined] Time to show them who be real Lagos boy.',
    'r3a': '[tense] Three hundred and forty-five times twenty-seven. [mocking] Wesley still dey count...',
    'r3b': '[triumphant shouting] Nine thousand, three hundred and fifteen!',
    'f1': '[dramatic] Last one. Spell necessary.',
    'f2': '[whispers] I whisper to my phone...',
    'f3': '[flat robotic voice] N. E. C. E. S. S. A. R. Y.',
    'b2': f'{UK} [horrified] Mummy, his nappy is talking.',
    'b3': f'{UK} [outraged] Cheating! This is what happens in these places!',
    'b4': '[screaming] JUNIOR!',
    'rn1': '[suspenseful] Then Aunty phone ring. On speaker.',
    'rn2': '[shouting angrily] Madam! Your three hours don finish o! Bring my G-Wagon back NOW!',
    'ad2': '[panicking] Emeka, I dey come! Abeg no shout!',
    'ad3': f'{UK} [small, betrayed] Mummy, you said the car was ours.',
    'e1': '[laughs] Hired G-Wagon... and na ME she dey call cheat?',
    'e4': '[screaming in agony] MAN U!',
    'e2': '[proudly] Lagos boy one. London zero.',
}


def tts(text, seed, stability, out_wav):
    body = json.dumps({'text': text, 'model_id': MODEL, 'seed': seed,
                       'voice_settings': {'stability': stability, 'similarity_boost': 0.8, 'use_speaker_boost': True}})
    raw = out_wav[:-4] + '.pcm'
    r = subprocess.run(['curl', '-s', '-o', raw, '-w', '%{http_code}', '-X', 'POST',
                        f'https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=pcm_24000',
                        '-H', f'xi-api-key: {KEY}', '-H', 'Content-Type: application/json', '--data-binary', '@-'],
                       input=body.encode(), capture_output=True)
    code = r.stdout.decode().strip()
    if code != '200':
        err = open(raw, 'rb').read()[:300].decode('utf8', 'replace') if os.path.exists(raw) else ''
        if os.path.exists(raw): os.remove(raw)
        raise RuntimeError(f'HTTP {code}: {err}')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', '24000', '-ac', '1', '-i', raw, out_wav], check=True)
    os.remove(raw)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--set', default='D'); ap.add_argument('--takes', type=int, default=3)
    ap.add_argument('--only', default=''); ap.add_argument('--stability', type=float, default=0.5)
    ap.add_argument('--first-take', type=int, default=0, help='number new takes from here')
    ap.add_argument('--text', help='other tagged text for the one line in --only (e.g. a different direction)')
    a = ap.parse_args()
    lines = [l[0] for l in json.load(open(os.path.join(HERE, 'ep01_lines.json')))['lines']]
    missing = [l for l in lines if l not in TAGGED]
    if missing: sys.exit(f'no tagged text for {missing}')
    only = a.only.split(',') if a.only else lines
    if a.text:
        if len(only) != 1: sys.exit('--text needs exactly one line in --only')
        TAGGED[only[0]] = a.text
    out = os.path.join(STUDIO, 'build', 'voice-sets', a.set, 'takes'); os.makedirs(out, exist_ok=True)
    chars = 0
    for k in range(a.first_take, a.first_take + a.takes):
        for lid in only:
            p = os.path.join(out, f'{lid}_t{k}.wav')
            if os.path.exists(p): continue
            seed = zlib.crc32(f'{a.set}{lid}{k}'.encode()) % 4294967295
            for attempt in range(3):
                try: tts(TAGGED[lid], seed, a.stability, p); break
                except RuntimeError as e:
                    print(f'{lid} t{k}: {e}', file=sys.stderr)
                    if '401' in str(e) or 'quota' in str(e): sys.exit(1)
            chars += len(TAGGED[lid])
            print(f'{lid}_t{k}', flush=True)
    print(f'sent about {chars} characters')


if __name__ == '__main__':
    main()
