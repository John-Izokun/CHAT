# Style Guide: how the reference videos are made

This is a breakdown of the two reference TikToks (a 72 s "baby breaks Daddy's new TV" story and a 39 s talking-baby ad). It covers what the look is built from and how this kit reproduces it with **original Naija characters**. We copy the *style* (low-poly toy look, caption system, editing rhythm). We do not copy their characters, names or branding.

---

## 1. Format

| | Reference | Our kit |
|---|---|---|
| Aspect | 9:16 vertical | 9:16 (1080×1920) |
| Length | 40–75 s | ~60 s per episode |
| Frame rate | 30 fps | 30 fps |
| Shot length | 1–2.5 s | 1–2.2 s per caption |
| Caption change | every 0.5–1.2 s | one caption per frame |

---

## 2. The art style: "low-poly toy sitcom"

**Geometry**
- Everything is **faceted low-poly 3D**: rounded boxes with visible flat facets and no smooth shading. It reads like a vinyl toy or a polished Roblox-style render.
- **Baby proportions:** the head is about 45% of body height and wider than the torso. Short stubby arms end in mitten hands. The feet are big paws with 3 toe bumps.
- **Adults are blocky:** big box heads, rectangular torsos, plank arms and legs. Some characters (Dad) are almost pure boxes.
- No outlines and no toon ink. The shape is carried entirely by facets and lighting.

**Face recipe (this is the signature, so get it exactly right):**
1. **Eyes = flat black slabs.** The default is half-lidded, a wide short rounded rectangle that gives the "unbothered" baby look.
   Shock = big round black eyes with one white catchlight. Crying = thin slabs with **light-blue tear streams** running to the chin.
2. **Brows do the acting.** Thick, dark and angular, with a small horn-like point at the outer end. Tilt them inward for anger and outward for worry.
3. A **white shine streak on the forehead** (a white ellipse plus a tiny dot). It is on every character and is the single most recognisable detail.
4. **Pink blush ovals** under the eyes.
5. A small faceted **nose bump** (real geometry) and a **tiny mouth**.

**Lighting and rendering**
- Warm interior daylight: soft key light from a window, warm bounce from the floor, soft shadows.
- **Ambient occlusion** in corners and under characters. It gives that "baked" toy-photo feel.
- Neutral tone mapping with saturated but not neon colours.
- Fast moves use motion blur, and some shots have slight depth of field.

**Set dressing (reference home):** cream walls with white crown moulding and wainscoting, orange wood floor, a red/white striped oval rug with a blue centre, a pink floral couch with a plastic cover, a coffee table with a crochet doily and fruit bowl, and a big flat TV.

**Our Naija translation:**
- Poor house: two-tone mint/teal painted walls with water stains, a cement floor with patterned vinyl "carpet", white plastic chairs, a CRT TV with rabbit ears, a standing fan, a kerosene stove with an enamel pot, a yellow jerrycan, a single bulb, a "GOD'S TIME IS THE BEST" plaque, and a 2027 calendar.
- Rich mansion: marble floor, gold trim, pillars, a chandelier, a giant portrait of Chief, a split AC unit, a cream sofa with gold legs, a glass table and vases.
- Juju cave: red cloth everywhere, a chalk-sun banner, skulls, calabashes, clay pots, cowries, red candles, a fire pit, a white fowl, and red/orange firelight with bloom.

---

## 3. Camera language

- The camera sits **at baby eye level** most of the time (low and intimate). Adults are seen from below, which makes them loom.
- **Direct address:** the baby looks into the lens and talks to the viewer.
- Slow **push-ins** while talking, then **snap cuts** to close-ups on punchlines.
- **Object cutaways** for story beats: the TV, the phone on the couch, the broken screen. Ours are the pot, the empty pot, the phone and the goat.
- Occasional **POV / over-the-shoulder** shots (looking up at Dad, looking at the TV).
- An outdoor establishing shot (car on the road) shows the parent travelling home. Ours is Mama on a Lagos street with a market basket.

---

## 4. On-screen graphics (all rebuilt in `studio/src/overlay.css`)

| Element | Reference | Our version |
|---|---|---|
| **Caption** | Centre of frame (about 55–60% down), 1–4 words, heavy white rounded sans with dark stroke and soft shadow, key word in **yellow** | `.cap`: Nunito Black. Write `*word*` to make it yellow |
| **Big title** | Chunky yellow display text with a dark outline and 3D drop, tilted about 2°: "YESTERDAY", "PLAN A", "WALL MODE ✓" | `.big` (Lilita One), with `green` / `red` variants |
| **Countdown pill** | Black rounded pill at the top, "DADDY HOME IN" in small yellow plus a big white "9:44". **Turns red under 30 s** | `.timer` / `.timer.red`: "MAMA DEY COME IN" |
| **Phone notification** | iOS-style card at the top: "Daddy 🚗 Reach home inna 10 min…" | `.notif`: "Mummy 🛒 I don reach junction…" |
| **Reaction stickers** | Sweat drop, red anger vein, sparkles, fire, tears | Emoji `fx` layer (💦 ✨ 🔥 ⚡ 👀 💤) |
| **CTA pill** | Yellow rounded pill with an arrow: "LINK IN BIO", "CHECK MY PROFILE" | `.pill`: "FOLLOW FOR PART 2" |

---

## 5. Story formula (from the 72 s reference)

```
0:00  HOOK       Baby confesses the crime to camera ("brand new TV… mi kill it")
0:04  FLASHBACK  Big yellow "YESTERDAY" → show what was at stake (Dad loves the TV)
0:10  CRIME      Baby does the thing (ball → TV)
0:16  REACTION   Close-up: "mi dead."
0:18  DEADLINE   Phone notification: parent coming home in 10 minutes
0:20  TIMER      Countdown pill starts (9:44)
0:24  PLAN A     fails → PLAN B fails → PLAN C (each with a big title + timer jump)
0:50  RED TIMER  Under 0:30 the pill turns red; "act normal", "innocent baby" ✨
0:58  ARRIVAL    0:00, parent walks in ("Where's my baby?!")
1:02  TWIST      Baby gaslights the parent / second parent shouts the full name ("JUNIOR!")
1:10  BUTTON     Final joke + CTA / outro
```

Rules that make it work:
- **Spoil the ending in the first 2 seconds.** The hook is the confession.
- **One ticking clock.** Every plan costs time, and the pill shows it.
- **Three plans, escalating absurdity.** The third plan is the craziest (we go to a native doctor).
- **The parent's arrival lands exactly at 0:00.**
- Captions mirror the voice-over **word for word**, so the video works on mute.

The second reference is a **talking-baby monologue** (baby sitting on a play mat, talking straight to camera for about 30 s, ending in a CTA). It is the cheapest format to make: one set, one character, expression swaps only.

---

## 6. Voice

- The references use a voiced baby in Jamaican patois. **Ours speaks Nigerian Pidgin.**
- Keep lines short and punchy. Each caption chunk is one breath.
- Parents shout the full name when angry: "CHIDIEBERE!!!" (our "JUNIOR!").
- Record VO first, then time caption frames to it (see README → workflow).
