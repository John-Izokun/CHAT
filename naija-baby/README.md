# OGA PIKIN: a Naija baby sitcom kit

A low-poly 3D baby sitcom in the style of the reference TikToks: faceted toy characters, warm lighting, a cheap-house set, captions that pop one phrase at a time and a countdown timer. The characters, world and jokes are our own. The baby, **Junior**, talks loud Lagos Pidgin.

## ▶ Episode 1, one-narrator cut (v2): five versions

**Junior tells the whole story himself**, in first person, and does everybody's voice: Papa raging at Man U, Mama on the phone, posh Aunty Bisi and Wesley in a fake British accent, and Emeka shouting down the phone. That's how the reference POV videos work. One voice, and the mouths of whoever he's imitating move.

| Version | Narrator | Video |
|---|---|---|
| **E · Nigerian Voice 2, raw** (newest) | Your own ElevenLabs voice, "NIGERIAN VOICE 2", exactly as ElevenLabs generates it: whole scenes on the Eleven v4 model, no speed change, EQ or compression. Opens with "ABEG SHIFT!" and signs off with "NA WA!". No background music, only the sound effects. 2:27 | [`art/video/ep01_v2_E_nigerian_voice_2_raw.mp4`](art/video/ep01_v2_E_nigerian_voice_2_raw.mp4) |
| **D · Nigerian Voice 2, processed** (superseded by E) | The same voice on the older v3 model, one line per request, then sped up and compressed by the studio. It no longer sounded like the voice. 2:18 | [`art/video/ep01_v2_D_nigerian_voice_2.mp4`](art/video/ep01_v2_D_nigerian_voice_2.mp4) |
| **A · Oga Junior** | Six-year-old Lagos boy: high, husky, bossy, full of attitude | [`art/video/ep01_v2_A_oga_junior.mp4`](art/video/ep01_v2_A_oga_junior.mp4) |
| **B · Small Pikin** | Four-year-old toddler: tiny, squeaky, over-the-top dramatic | [`art/video/ep01_v2_B_small_pikin.mp4`](art/video/ep01_v2_B_small_pikin.mp4) |
| **C · Trailer Boy** | Nine-year-old with a raspy, cinematic movie-trailer delivery | [`art/video/ep01_v2_C_trailer_boy.mp4`](art/video/ep01_v2_C_trailer_boy.mp4) |

Hear A, B and C side by side in [`art/audio/ep01_v2_narrator_audition.mp3`](art/audio/ep01_v2_narrator_audition.mp3). One beep marks voice A, two beeps B, three beeps C. The same 14 lines play in each.

What changed from v1, which you found too fast, too quiet and not Pidgin enough:
- **One narrator, real acting.** Every line carries a direction such as *"imitating his mother wailing to the heavens"*, *"fake posh British accent, sweet but disgusted"* or *"whispering, suspenseful"*. A, B and C use voices designed from a text description with [Qwen3-TTS VoiceDesign](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign) (Apache-2.0, runs locally). D and E use the voice you designed on ElevenLabs, with the directions written as audio tags (`[whispers]`, `[shouting]`, `[posh British accent]`). No one's real voice is cloned.
- **Slower.** v1 ran about 3.1 words a second, crammed together. v2 runs about 2.4 words a second with breathing room between lines (`gap` 0.22 s), close to the reference's phrasing.
- **Louder.** Under the dialogue the voice now sits about 28 dB over the music, up from about 20 dB in v1. The voice also gets a harder compressor and presence chain (`hero` fx). The mix is still -14 LUFS for phones.
- **More Pidgin.** The script is rewritten in Lagos Pidgin, and the voice description asks for a Yoruba-influenced Lagos accent.
- **Cinematic sound.** Trailer stings on the big moments: a *braam* on the G-Wagon and the twist, a riser into the final question, and impact hits on the opening shout and "JUNIOR!!!".
- **Shorter story.** Two weaker scenes are cut ("match never finish" and quiz round 4). It runs about 2:25.

## Episode 1, original cast-of-voices cut (v1)

**[`art/video/ep01_london_people_don_land.mp4`](art/video/ep01_london_people_don_land.mp4)**: "London People Don Land". It runs 1:59, is vertical 1080×1920, fully animated and voiced, with captions, SFX and music. Each character has their own voice.

The kids have expressive voices. Junior is a loud, high, punchy Lagos toddler at about 280 Hz, with pitch swings of about 17 semitones per line; the first flat read was about 115 Hz with about 6 semitones. To hear the difference, play [`art/audio/junior_wesley_voice_before_after.mp3`](art/audio/junior_wesley_voice_before_after.mp3).

Mama's rich sister arrives from London in a G-Wagon with her "gifted" son Wesley. A maths battle breaks out, and Junior cheats with his phone, until the phone spells "necessary" out loud. Then it turns out the G-Wagon was hired. The script with timecodes is in [`story/EP01_LONDON_PEOPLE_DON_LAND.md`](story/EP01_LONDON_PEOPLE_DON_LAND.md).

## What's here

| Folder | Contents |
|---|---|
| `STYLE_GUIDE.md` | Breakdown of the reference style: format, geometry, face recipe, lighting, camera, captions/timer, story formula. |
| `story/SERIES_BIBLE.md` | Show logline, worlds (poor house, mansion, juju cave, street), cast bios and catchphrases, running arcs, 7 episode ideas, Pidgin glossary. |
| `story/EP01_LONDON_PEOPLE_DON_LAND.md` | **Episode 1** (the video): logline, cast and voices, beats, timed Pidgin script, glossary. |
| `art/video/` | The rendered Episode 1 MP4s: five one-narrator versions (v2) and the original cast-of-voices cut (v1). |
| `art/audio/` | v2 narrator audition (A, B and C side by side), and v1's before/after clip of the kid voices. |
| `studio/episodes/ep01_v2.cjs` | Episode 1 v2 as data: every line, actor placement, camera move, gesture, overlay and sound cue. `ep01_v2_A/B/C.cjs` pick the narrator, and `ep01_junior.cjs` is v1. |
| `studio/audio/narrator/` | The one-narrator voice: script with acting directions, generator, take picker, version builder. |
| `story/EP01_WHO_CHOP_MAMA_MEAT.md` | An earlier pilot script ("Who Chop Mama Meat", baby then called Chidi), with its storyboard and silent animatic. |
| `art/characters/` | Cast lineup, 8 character cards, Chidi expression sheet, poor family, rich family, spirit world. |
| `art/environments/` | Poor parlour, kitchen corner, mansion parlour, red juju cave, Lagos street. |
| `art/storyboard/` | 44 Episode 1 frames at 1080×1920 with captions burned in, a contact sheet, and a **silent** 62 s animatic. |
| `art/models/` | `.glb` models of all 8 characters for Blender, Unity or three.js. |
| `studio/` | The renderer that made all of the above. |

### Cast

| Poor side | Rich side | Spirit side |
|---|---|---|
| **Junior** (was Chidi) – the baby. Knit tam, gold chain, loud "NAWA O!". A real Lagos boy who schemes and cheats in Pidgin. | **Wesley** – the London cousin. Blazer, tie, glasses, Union Jack nappy. Good at maths, just slow. **Tobi** – the Lagos rich baby in a mini agbada and gold diaper. | **Baba Juju** – native doctor in the red cave. Takes ₦50 and a sweet. |
| **Papa** – bald, big belly, Man U jersey (or a singlet with holes). Drives a grey 2004 Corolla. | **Chief** – agbada, coral beads, horsetail whisk. | **Mama Jazz** – the village witch. Glowing red eyes, owl, broom. |
| **Mama** – big belly, Ankara wrapper and head tie, slipper always in hand. | **Aunty Bisi / Madam** – Mama's sister. Gele, shades, designer bag. Two years in London and now "British". | |

## Making the animated episode (voices → mix → video)

Requirements: Node 18+, ffmpeg (with rubberband), Python 3 with `numpy`, `edge-tts` and `pyworld`, and Playwright with Chromium. The expressive kid voices also need CPU PyTorch, Chatterbox and faster-whisper:

```bash
pip install edge-tts numpy pyworld faster-whisper
pip install torch torchaudio --index-url https://download.pytorch.org/whl/cpu
pip install --no-deps chatterbox-tts
pip install librosa s3tokenizer transformers diffusers resemble-perth conformer safetensors pyloudnorm omegaconf
```

Without the kid-voice extras, run `node build-audio.cjs episodes/ep01_junior.cjs --no-kid`. The kids then use the performer alone (see below).

```bash
cd studio
npm install
npm run prompts         # (once) rebuild the kids' voice prompts -> audio/prompts/*.wav
npm run voices          # every line voiced + scored -> build/ep01_junior/timeline.json, voice-report.json
npm run mix             # cue sheet + synthesized SFX + afrobeat bed + voices -> build/ep01_junior/mix.wav
npm run video:preview   # quick check: one half-size still per line -> build/ep01_junior/preview/
npm run video           # every frame at 1080x1920 + mux -> build/ep01_junior/ep01_junior.mp4
```

A full render is about 2,850 frames and takes roughly half an hour on 4 CPU cores with no GPU.

### The one-narrator cut (v2)

```bash
python3 -m venv ~/venv-qwen && ~/venv-qwen/bin/pip install qwen-tts torch torchaudio   # own venv: qwen-tts pins transformers 4.57
cd studio
# 1) takes: each line of audio/narrator/ep01_lines.json, acted per its direction (about 5x real time on 4 CPU cores)
~/venv-qwen/bin/python audio/narrator/narrator.py --set A --takes 2 --out build/voice-sets/A/takes
# 2) pick, mix and render one version (scores the takes, squeezes dead air, builds timeline + mix + mp4)
audio/narrator/make-version.sh A          # FORCE=o1=1,g2=0 to overrule a pick by ear; AUDIO_ONLY=1 to skip the video
python3 audio/narrator/audition.py out.mp3 build/voice-sets/A build/voice-sets/B build/voice-sets/C
```

Version E uses your ElevenLabs voice raw:

```bash
python3 audio/narrator/eleven.py --set E --takes 3      # every scene as one passage, 3 takes (about 7,500 credits)
RAW=1 FORCE=cl2=0,o1=20,e5=20 MIX=1,0.34,0,0.28 audio/narrator/make-version.sh E     # MIX's third number is the music level: 0 = no music
REUSE=1 RAW=1 FORCE=cl2=0,o1=20,e5=20 MIX=1,0.34,0,0.28 audio/narrator/make-version.sh E   # after swapping one line: about 5 minutes
```

- **Whole scenes, newest model.** `eleven.py` sends each scene of `ep01_lines.json` (`scenes`) as one passage to the Eleven v4 model. Measured with a speaker encoder against the voice's own ElevenLabs preview, scenes score 0.93 on average (0.88–0.97). Version D's single lines on v3 scored 0.85, and one-word lines drifted most.
- **Cut by ElevenLabs' own timings.** The API returns the time of every character. The passage is cut into lines at the silence between them, and the same timings drive the captions and lip-sync.
- **Nothing done to the voice.** `RAW=1` picks whole-scene takes (`pick.py --raw`), copies the audio byte for byte, and builds with no tempo change, EQ, compression, clipping or per-line effects (`raw: true` on the voice in the episode file). Each line only gets a level change of at most 6 dB. The master is one fixed gain to -14 LUFS plus a limiter that leaves 84% of the speech untouched (`MASTER=clean` in `mix.py`).
- **Acting.** The words are exactly the script's. `TAGGED` adds the direction as audio tags, which v4 follows: whispers come out quiet, shouts reach 350–430 Hz and deadpan lines drop to about 120 Hz. Avoid tags that name a sound: "[barking orders]" made the voice bark.
- **Opening and sign-off.** The episode opens with "ABEG SHIFT!" and ends on "NA WA!". Both use the direction `[very thick Yoruba Nigerian accent] [shouting, shocked and excited]`. The "Na wa" is the first half of a "Na waa, OHHHH!" take the user picked by ear from several rounds of options (`art/audio/na_wa*_options/`); the clip stops in the pause before the "oh". The two recordings in the video are kept in `art/audio/ep01_E_fixed_takes/`. To rebuild in a fresh checkout, copy them to `studio/build/voice-sets/E/takes/` as `o1_t20` and `e5_t20` (wav and json).
- **Fast changes.** `REUSE=1` rebuilds the timeline so a changed shot grows or shrinks by whole frames (`build-audio.cjs --keep-phase`). The renderer then copies the frames of every unchanged shot from the last render and renders only the shots that changed (`render-episode.cjs --reuse`).
- **Key.** The API key is not in the repo. In a Claude cloud session it is saved on the environment, and the network proxy adds it to requests to api.elevenlabs.io. Anywhere else, set `ELEVENLABS_API_KEY`. `ELEVEN_VOICE` and `ELEVEN_MODEL` pick another voice or model.

- `narrator.py` gives the model the narrator's description (the `VOICES` entry: age, timbre, attitude, Lagos accent, pace) plus the line's acting direction. A line's text can be a list of alternative spellings, one per take (`["Nawa o!", "Nawaa o!", "Na-wa o!"]`).
- `pick.py` scores every take with no human ear:
  - **Clarity:** a faster-whisper transcript checked against the script.
  - **Same narrator:** Chatterbox's speaker encoder, compared with the centre of all takes, keeps the timbre steady from line to line.
  - **Drama:** pitch swing.
  - **Pace and rambling:** lines that drag, or run longer than their words need, lose points.

  It then slows rushed lines, tightens dragging ones (rubberband, formants kept) and squeezes pauses inside a line to 0.28 s, except where the script writes "...". Every take's numbers are in `build/voice-sets/<V>/report.json`.
- A clip line in the episode file names its clip and whose mouth moves: `J('c4', 'God *whyyy?!*', 'mama')`. No actor means voice-over.

- **Voices:** every line starts as a free Microsoft neural read (Nigerian Abeo and Ezinne, British Hollie and Oliver, and others), then it gets acted:
  - **Kids (Junior, Wesley):** `audio/kidvoice.py` uses Chatterbox, an open-source voice-cloning TTS. It clones an energetic kid prompt from `audio/prompts/` and generates 2–3 takes per line. Each take is tightened (trimmed, long pauses squeezed, tempo lifted, pitch held near the character's target) and then scored with no human ear: a faster-whisper transcript checks clarity, plus pitch swing (the reference kid voice swings 12–25 semitones) and pace. Robotic, word-by-word takes lose points. The best take wins. Very short shouts ("NAWA O!", "G-WAGON!") make Chatterbox invent words, so they use the performer instead. `build/<ep>/voice-report.json` lists what each take was heard as and why it won.
  - **The performer (`audio/perform.py`):** re-voices a flat read with the WORLD vocoder. It exaggerates the pitch movement and adds pitch and loudness hits on the words the script marks with `*stars*`. Questions get a rise and exclamations a high-then-crash fall. It can also shift the voice to child pitch and formants. The grown-ups use its mild `lively` preset. The kids' prompts are performer output (`audio/make_prompts.py`), which is how the kid timbre and energy get into Chatterbox.
  - Each character's engine, speed, pitch and effect (`kid`, `posh`, `deep`, `tv`, `phone`, `robot`) is set in `VOICES` at the top of the episode file. A line can carry `say: '…'` to respell a word for the voice while the caption keeps `text`.
- **Fish Audio voices:** to use your own Fish Audio voices or clones, set `FISH_API_KEY` in the environment and add `fish: '<model id>'` to the matching `VOICES` entry. Then rerun `voices`, `mix` and `video`. Lip-sync and timing follow the new audio automatically, and captions are spread evenly across each line because Fish does not return word timings.
- **The episode file** (`episodes/ep01_junior.cjs`) is plain data. Each shot has a `set`, `actors` (who, where, opts, held props), `lines`, and camera keys `[time, pos, look, fov, 'cut'|'move']`. It also has `acts` (pose, expression or turn at a time), `tracks` (walks, car drives, bumper falls), `overlays` (big titles, timer, scoreboard, phone screen, notification, pills, emoji), `sfx` and `music` (`groove`, `tense`, `hype`, `flex` or `off`). Times can refer to lines: `'L1'` is when line 1 starts, `'L1e+0.2'` is 0.2 s after it ends, and `'E'` is the end of the shot.
- **Engine:** `src/anim.js` drives the animation. It blends poses, lip-syncs from the audio level, and adds talking head-nods, blinks, breathing and walk bobs. It also moves the camera with automatic cuts, shakes and handheld drift, and makes the captions pop.

## Rendering the stills

Requirements: Node 18+, ffmpeg, and Playwright with Chromium (`npm i -g playwright && npx playwright install chromium` if you don't have them).

```bash
cd studio
npm install
npm run art                      # all character cards, family shots, environments, GLB models
node render.cjs jobs/art.cjs 04_ # only outputs whose path matches the regex
npm run ep01                     # 44 storyboard frames → art/storyboard/ep01/
npm run animatic                 # stitches frames → art/storyboard/ep01_animatic.mp4
```

A 1080×1920 frame takes about 2 s on CPU (SwiftShader). It is faster on a GPU machine.

The stills pipeline (`render.cjs` and `jobs/*.cjs`) still uses the earlier names: the baby is `chidi` and the aunty is `madam`. `CAST` also has `junior`, `wesley` and `aunty`, which the video episode uses.

### How it's built

- `src/kit.js`: the faceted "blob" geometry and the face painter (eyes, brows, mouths, tears, chalk, glow), with faces projected onto the head as decals. It also has the Ankara pattern generator.
- `src/characters.js`: every character, their accessories, `pose()` and `face()`.
- `src/props.js` / `src/sets.js`: furniture, food, juju items and animals, and the 4 sets. Each set has named **marks** (`pot`, `door`, `shrine` and so on) so actors can be placed by name.
- `src/shots.js`: shot types (`set`, `lineup`, `portrait`, `expressions`).
- `src/main.js` + `src/overlay.css`: the TikTok overlay layer: captions (`*word*` turns yellow), big titles, timer pill (red variant), phone notification, pills, emoji FX.
- `src/stage.js`: lights presets (`warm`, `mansion`, `cave`, `studio`, `outdoor`) and post-processing (ambient occlusion, bloom, depth of field).

### Making Episode 2

1. Copy `jobs/ep01.cjs` to `jobs/ep02.cjs`.
2. Change `OUT` to `../art/storyboard/ep02` and edit the `beats` list. Each beat has a set, actors (who, where, pose, expression, held prop), camera, captions, and extras (timer, big title, notification, FX).
3. Run `node render.cjs jobs/ep02.cjs`, then `node make-animatic.cjs jobs/ep02.cjs ../art/storyboard/ep02_animatic.mp4`.

## Finishing a real episode

The animatic is **silent**. To post it:

1. Record the Pidgin VO from the script. Voice notes are in the script.
2. In CapCut or Premiere, lay the frames or animatic under the VO. Retime each beat to the audio and add the SFX listed in the script plus a light background beat.
3. For real motion, import `art/models/*.glb` into Blender. Each model has named `head`, `armL` and `armR` nodes, so waving, slipper swings and head turns are simple rotations. Render the shots with the same camera angles as the storyboard.

## A note on originality

This kit copies the **style** of the reference videos: the low-poly toy look, caption and timer overlays, editing rhythm and joke structure. It does not copy their characters, names, voices or branding. Every character, set and joke here is original and Nigerian. Keep it that way when you post, so the show is yours.

The second reference video was an ad for an AI "sitcom maker" tool (script, voices, scene/cast, captions). This kit gives you the same pipeline, under your own control.
