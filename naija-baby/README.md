# OGA PIKIN: a Naija baby sitcom kit

A low-poly 3D baby sitcom in the style of the reference TikToks: faceted toy characters, warm lighting, a cheap-house set, captions that pop one phrase at a time and a countdown timer. The characters, world and jokes are our own. The baby, **Chidi**, talks Nigerian Pidgin.

## What's here

| Folder | Contents |
|---|---|
| `STYLE_GUIDE.md` | Breakdown of the reference style: format, geometry, face recipe, lighting, camera, captions/timer, story formula. |
| `story/SERIES_BIBLE.md` | Show logline, worlds (poor house, mansion, juju cave, street), cast bios and catchphrases, running arcs, 7 episode ideas, Pidgin glossary. |
| `story/EP01_WHO_CHOP_MAMA_MEAT.md` | Full Episode 1 script with timecodes, voice direction and SFX. |
| `art/characters/` | Cast lineup, 8 character cards, Chidi expression sheet, poor family, rich family, spirit world. |
| `art/environments/` | Poor parlour, kitchen corner, mansion parlour, red juju cave, Lagos street. |
| `art/storyboard/` | 44 Episode 1 frames at 1080×1920 with captions burned in, a contact sheet, and a **silent** 62 s animatic. |
| `art/models/` | `.glb` models of all 8 characters for Blender, Unity or three.js. |
| `studio/` | The renderer that made all of the above. |

### Cast

| Poor side | Rich side | Spirit side |
|---|---|---|
| **Chidi** – the baby. Unbothered, schemes in Pidgin. | **Tobi** – rich baby in a mini agbada, gold diaper and shades. | **Baba Juju** – native doctor in the red cave. Takes ₦50 and a sweet. |
| **Papa** – bald, big belly, singlet with holes, rubber slippers. | **Chief** – agbada, coral beads, horsetail whisk. | **Mama Jazz** – the village witch. Glowing red eyes, owl, broom. |
| **Mama** – big belly, Ankara wrapper and head tie, slipper always in hand. | **Madam** – gold gele, aso-oke, designer bag. | |

## Rendering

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
