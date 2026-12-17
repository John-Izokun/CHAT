#!/usr/bin/env python3
"""One-narrator voice: Junior tells the whole story and does everybody's voice (like the POV baby videos).

Generates N takes per line with Qwen3-TTS (local, Apache-2.0, CPU is fine):
  design : VoiceDesign model, the voice description + a per-line acting direction (emotion, who he imitates)
  clone  : Base model, in-context clone of an anchor take (keeps one timbre; emotion comes from the text)

    python3 narrator.py --set A --mode design --takes 3 --out ../../build/voice-sets/A/takes
    python3 pick.py ...   (scores the takes and builds the set the episode reads)

Needs: pip install qwen-tts (own venv: it pins transformers 4.57). Models download from Hugging Face on first run.
"""
import argparse, json, os, sys, time, wave, zlib
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
# Three narrators, three versions of the episode. All are invented voices (described, not cloned from anyone).
ACCENT = ("Unmistakably Nigerian: Yoruba-influenced Lagos English with a sing-song, syllable-timed rhythm, every syllable clear, "
          "open vowels, tapped r, 'th' said as 't' or 'd', and Pidgin words said the Lagos way. ")
PACE = ("Punchy, quick-witted comic timing at a natural kid's pace, crisp and clear, never rushed and never dragging; "
        "a real pause only where the script has '...'. ")
VOICES = {
 'A': ("A six-year-old Nigerian boy from Lagos telling a story in Nigerian Pidgin. " + ACCENT +
       "Bright, high child's voice with a husky, raspy edge, loud and projecting. Bossy, cheeky and dramatic, full of attitude, "
       "like a child star in a Nollywood comedy. " + PACE),
 'B': ("A four-year-old Nigerian toddler boy from Lagos telling a story in Nigerian Pidgin. " + ACCENT +
       "Tiny, squeaky, very high baby voice, but extremely expressive and over-the-top dramatic, like a cartoon baby, "
       "loud and clear with big emotional swings. " + PACE),
 'C': ("A nine-year-old Nigerian boy from Lagos narrating in Nigerian Pidgin. " + ACCENT +
       "Warm, raspy voice, a little deep for his age, narrating like a cinematic movie trailer: powerful, intense and suspenseful, "
       "then exploding into loud excitement. " + PACE),
}


def save(p, y, sr):
    y = np.asarray(y, dtype=np.float32); y = y / (np.abs(y).max() + 1e-9) * 0.9
    with wave.open(p, 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(sr); f.writeframes((y * 32767).astype(np.int16).tobytes())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--set', required=True)
    ap.add_argument('--mode', default='design', choices=['design', 'clone'])
    ap.add_argument('--takes', type=int, default=3)
    ap.add_argument('--out', required=True)
    ap.add_argument('--lines', default=os.path.join(HERE, 'ep01_lines.json'))
    ap.add_argument('--only', default='')
    ap.add_argument('--anchor', help='clone mode: anchor wav (its transcript in --anchor-text)')
    ap.add_argument('--anchor-text')
    ap.add_argument('--voice', help='override the voice description')
    ap.add_argument('--threads', type=int, default=4)
    a = ap.parse_args()
    import torch
    torch.set_num_threads(a.threads)
    from qwen_tts import Qwen3TTSModel
    os.makedirs(a.out, exist_ok=True)
    lines = json.load(open(a.lines))['lines']
    if a.only: lines = [l for l in lines if l[0] in a.only.split(',')]
    voice = a.voice or VOICES[a.set]
    t = time.time()
    if a.mode == 'design':
        m = Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign', device_map='cpu', dtype=torch.float32)
    else:
        m = Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-Base', device_map='cpu', dtype=torch.float32)
        prompt = m.create_voice_clone_prompt(ref_audio=a.anchor, ref_text=a.anchor_text)
    print(f'narrator {a.set}/{a.mode}: model ready in {time.time() - t:.0f}s, {len(lines)} lines x {a.takes}', flush=True)
    for k in range(a.takes):  # take-major: one full pass first, so a usable set exists early
        for lid, text, direction in lines:
            p = os.path.join(a.out, f'{lid}_t{k}.wav')
            if os.path.exists(p): continue
            torch.manual_seed(zlib.crc32(f'{a.set}{lid}{k}'.encode()))
            t = time.time()
            say = text[k % len(text)] if isinstance(text, list) else text  # a list = alternative spellings, one per take
            # cap the length (12 codec frames a second): a stretched word ("whyyy") can otherwise ramble for minutes
            cap = int(12 * (2.5 + 0.9 * len(say.split())))
            if a.mode == 'design':
                w, sr = m.generate_voice_design(text=say, instruct=voice + ' ' + direction, language='English', max_new_tokens=cap)
            else:
                w, sr = m.generate_voice_clone(text=say, language='English', voice_clone_prompt=prompt, max_new_tokens=cap)
            save(p, w[0], sr)
            print(f'  {lid}_t{k} {len(w[0]) / sr:.1f}s in {time.time() - t:.0f}s', flush=True)


if __name__ == '__main__':
    main()
