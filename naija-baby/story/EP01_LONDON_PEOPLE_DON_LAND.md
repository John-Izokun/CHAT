# OGA PIKIN · Episode 1 — "London People Don Land"

**Runtime:** 1:59 (118.6 s) · vertical 1080×1920 · Nigerian Pidgin with British English for the London side of the family
**Video:** [`art/video/ep01_london_people_don_land.mp4`](../art/video/ep01_london_people_don_land.mp4)
**Source of truth:** `studio/episodes/ep01_junior.cjs`. The lines, staging, cameras and sound cues all live there. The timecodes below come from the voice timeline the build produced.

## Logline
Junior's family is broke but proud. Then Mama's rich sister lands from London in a G-Wagon with her "gifted" son Wesley. Aunty turns a visit into a maths battle, so Junior, a real Lagos boy, cheats with his phone. He wins, until the phone spells "necessary" out loud. Then Aunty's own big lie is exposed.

## Cast & voices
| Character | Who they are | Voice (default build) |
|---|---|---|
| **Junior** | Main character. Loud, commanding Lagos baby in a green-and-white knit tam and gold chain. Poor, but never says so. Cheats with no shame. | Kid voice: Chatterbox cloning an energetic Nigerian kid prompt (made from en-NG Abeo by the performer), best of 3 takes per line, ~280 Hz with big pitch swings. Short shouts use the performer (`kid` preset) |
| **Papa** | Bald, big belly, Man U jersey. Twenty years of Man U pain. Owns a grey 2004 Corolla. | en-NG Abeo, slower and pitched down ("deep" fx), performer `lively` |
| **Mama** | Head tie and ankara wrapper. Cooks, runs the house, wields the red slipper. | en-NG Ezinne (female, Nigerian), performer `lively` |
| **Aunty Bisi** | Mama's sister. Spent two years in London and now "dey form British". Sunglasses, gele, handbag. | en-GB Hollie (British), then en-NG Ezinne once her accent drops; both performer `lively` |
| **Wesley** | The London cousin: blazer, tie, round glasses, Union Jack nappy. Actually good at maths, just slow. | Kid voice: Chatterbox cloning a posh British kid prompt (made from en-GB Oliver), best of 2 takes; short words use the performer (`poshkid`) |
| **Emeka** | Car-hire man, heard on speakerphone | en-NG Abeo, high and "phone" fx |
| **TV / Phone** | Football commentator; Junior's voice assistant | en-IE Connor ("tv" fx); en-US Aria ("robot" fx) |

> **Fish Audio swap:** every voice is defined in `VOICES` at the top of the episode file. Add `fish: '<your Fish Audio model id>'` to any entry, set `FISH_API_KEY`, then rerun `node build-audio.cjs …`, `node render-episode.cjs … --cues`, `python3 audio/mix.py …` and the render. Your own cloned voices replace the free ones, and the lip-sync follows the new audio.

## Beat outline
1. **Cold open:** "NAWA O!" Junior introduces himself.
2. **The home front:** Papa's Man U are losing 4-0. Mama gets the phone call: Aunty Bisi and Wesley are coming *today*.
3. **Operation Five-Star Hotel:** a panic clean-up against the clock. The jerrycan gets hidden and the generator becomes a "side table".
4. **The flex:** a G-Wagon pulls up. Cut to Papa's Corolla, whose bumper falls off.
5. **The shade:** "It's so… cosy." "No air con?" Junior answers every jab.
6. **The maths battle:**
   - Wesley wins rounds 1 and 2, slowly but surely, while Junior guesses.
   - "Time to show them who be real Lagos boy": **LAGOS MODE ON**, and the phone comes out.
   - Junior wins rounds 3 and 4 off the calculator and Google.
7. **Busted:** the voice assistant spells N-E-C-E-S-S-A-R-Y at full volume. Out comes the slipper.
8. **Twist:** Emeka Car Hire calls. The G-Wagon was a 3-hour rental. Aunty's British accent disappears on the spot. Wesley: "Mummy, you said the car was ours."
9. **Button:** "Hired G-Wagon, and na ME she dey call cheat?" Man U concede a fifth. "Lagos boy one, London zero."

## Timed script

### 0:00.0 · open
_INT. JUNIOR'S PARLOUR – DAY. Junior (knit tam, gold chain, ankara nappy) faces camera, arms up. Behind him Papa is on the sofa watching football, Mama is stirring soup._

`0:00.1` **JUNIOR:** NAWA O!  
`0:00.8` **JUNIOR:** Una see this life? I be Junior, Lagos boy, no dulling!  
`0:04.0` **JUNIOR:** Make I tell una how my London cousin visit take end.  

### 0:07.1 · match
_Papa's-eye view of the box TV: MUN 0-3… then 0-4. Cut to Papa, arms in the air._

`0:07.2` **TV:** Manchester United concede again! Four-nil!  

### 0:09.9 · papa-rage
_Papa on the sofa in his red jersey, losing his mind. Tears on the V.O._

`0:10.0` **PAPA:** MAN U! Una wan give me hypertension?!  
`0:11.5` **JUNIOR (V.O.):** Twenty years of Man U. Pain!  
`0:13.4` **PAPA:** Even me with this belle, I fit score that goal!  

### 0:14.7 · call
_Mama at the stove. Phone rings. Big smile… which dies on "With Wesley?" Punch-in on "God why?!" Record scratch, music cuts._

`0:15.4` **MAMA:** Hello? Sister Bisi! How body?  
`0:17.5` **MAMA:** Today? With Wesley? No wahala o!  
`0:20.5` **MAMA:** God why?!  

### 0:21.3 · clean-up
_Mama turns on the house, pointing._

`0:21.4` **MAMA:** Two years for London, now she dey form British!  
`0:23.8` **MAMA:** Clean this house, NOW!  

### 0:25.3 · match-not-finish
_Papa pleads from the sofa. Mama raises a red slipper._

`0:25.4` **PAPA:** Woman, the match never finish!  
`0:26.4` **MAMA:** Your Man U don finish since. Stand up!  

### 0:29.0 · montage-1
_CLEAN-UP MONTAGE. Timer 4:59. Junior shoves the jerrycan out of sight._

`0:29.1` **JUNIOR (V.O.):** Operation Five-Star Hotel!  

### 0:30.5 · montage-2
_Timer 2:41. Papa throws a cloth over the generator and presents it like furniture._

`0:31.1` **PAPA:** Generator? Na side table now.  

### 0:32.3 · g-wagon
_EXT. COMPOUND. A horn. A white Mercedes G-Wagon (plate: HIRE 247) rolls up. "G-WAGON" slams on screen with a boom and flex music._

`0:33.0` **JUNIOR (V.O.):** Then we hear am...  
`0:35.1` **JUNIOR (V.O.):** G-WAGON!  

### 0:36.3 · corolla
_The flex music cuts dead. Papa wipes the family's grey 2004 Corolla with a rag. The rear bumper falls off. Clank._

`0:36.4` **JUNIOR (V.O.):** Our own na grey Corolla, two thousand and four.  
`0:39.2` **JUNIOR (V.O.):** E dey start when e feel like.  
`0:41.6` **PAPA:** Ah-ah!  

### 0:42.1 · aunty-arrives
_Aunty Bisi (sunglasses, gele, handbag) and Wesley (blazer, tie, glasses, Union Jack nappy) walk up from the G-Wagon._

`0:42.6` **AUNTY BISI:** Hello darlings! Oh my goodness, it's so... cosy.  

### 0:45.9 · cosy
_Junior, deadpan, to camera._

`0:46.0` **JUNIOR:** Cosy. Na so rich people dey talk "small".  

### 0:48.5 · aircon
_Wesley fans himself. Junior shrugs at the open window._

`0:48.6` **WESLEY:** Mummy, it's so hot! No air con?  
`0:52.1` **JUNIOR:** Air con dey. Na the window.  

### 0:53.9 · gifted
_INT. PARLOUR. Everyone squeezed in. Aunty brags._

`0:54.1` **AUNTY BISI:** Wesley's in the gifted programme. Brilliant at maths.  

### 0:57.1 · genius
_Mama will not be outdone._

`0:57.2` **MAMA:** Junior na genius! E sabi maths pass am!  

### 0:59.8 · count-money
_Junior sweats. V.O. to the audience._

`0:59.9` **JUNIOR (V.O.):** I no sabi maths. I sabi count money.  

### 1:02.6 · round-1
_Scoreboard WESLEY vs JUNIOR. Wesley thinks, slowly, then answers. Ding. Junior guesses. Buzzer._

`1:02.7` **AUNTY BISI:** Prove it. Seven plus eight?  
`1:05.4` **WESLEY:** Fifteen.  
`1:06.3` **JUNIOR:** Seventy-eight!  

### 1:07.6 · round-2
_Wesley again, slowly, correct. Junior shrugs._

`1:07.7` **AUNTY BISI:** Twelve times twelve?  
`1:09.6` **WESLEY:** One hundred and... forty-four.  
`1:11.6` **JUNIOR:** Abeg, wetin be "times"?  

### 1:13.2 · lagos-mode
_Junior pulls out his phone. Whoosh + boom: "LAGOS MODE: ON". Hype beat drops._

`1:13.3` **JUNIOR:** Enough! Time to show them who be real Lagos boy.  

### 1:16.4 · round-3
_Wesley is stuck. Junior, phone hidden at his side, fires the answer. Phone screen shows the calculator. Aunty is shocked._

`1:16.5` **AUNTY BISI:** Three hundred and forty-five times twenty-seven?  
`1:18.9` **WESLEY:** Three hundred and... ummm...  
`1:21.9` **JUNIOR:** Nine thousand three hundred and fifteen!  

### 1:24.1 · round-4
_Wesley guesses wrong. Junior reads "Canberra" off Google. Mama dances._

`1:24.3` **AUNTY BISI:** Capital of Australia?  
`1:25.8` **WESLEY:** Sydney?  
`1:26.3` **JUNIOR:** Canberra! You no dey read?  

### 1:28.2 · final
_FINAL ROUND. Junior whispers to his phone… and the voice assistant spells it out LOUD. Record scratch._

`1:28.3` **AUNTY BISI:** Last one: spell "necessary".  
`1:30.4` **JUNIOR (whispering):** (Spell necessary...)  
`1:31.5` **JUNIOR'S PHONE (full volume):** N, E, C, E, S, S, A, R, Y.  

### 1:35.6 · busted
_Everyone stares at Junior's nappy. Mama raises the slipper._

`1:36.0` **WESLEY:** Mummy, his nappy is talking.  
`1:38.2` **AUNTY BISI:** Cheating! This is what happens in these places!  
`1:41.1` **MAMA:** JUNIOR!!!  

### 1:42.2 · rental
_Aunty's phone rings on speaker: Emeka Car Hire._

`1:42.9` **EMEKA (car hire, on speaker):** Madam! Your three hours don finish o!  
`1:45.3` **EMEKA (car hire, on speaker):** Bring my G-Wagon back NOW!  

### 1:46.7 · accent-drop
_Aunty's British accent disappears instantly. Wesley lets the cat out of the bag._

`1:47.1` **AUNTY BISI (British accent gone):** Emeka, I dey come! Abeg no shout!  
`1:49.8` **WESLEY:** Mummy, you said the car was ours.  

### 1:52.6 · ending
_Junior to camera. On the TV, Man U concede a fifth. Papa explodes. Junior seals it. "FOLLOW FOR PART 2"._

`1:52.7` **JUNIOR:** Hired G-Wagon, and na ME she dey call cheat?  
`1:55.4` **TV:** FIVE-nil!  
`1:56.0` **PAPA:** MAN U!!!  
`1:56.3` **JUNIOR:** Lagos boy one, London zero.  

## Pidgin glossary (for captions / translators)
| Pidgin | Meaning |
|---|---|
| Nawa o! | Wow / what is this! (exasperation) |
| no dulling | stay sharp, don't slack |
| take end | how it ended |
| Una wan give me hypertension? | Do you all want to give me high blood pressure? |
| belle | belly |
| How body? | How are you? |
| No wahala | No problem |
| dey form British | is pretending to be British |
| Na side table now | It's a side table now |
| E dey start when e feel like | It starts when it feels like it |
| Na so rich people dey talk "small" | That's how rich people say "small" |
| E sabi maths pass am | He knows maths better than him |
| Abeg, wetin be "times"? | Please, what is "times"? |
| You no dey read? | Don't you read? |
| Your three hours don finish o | Your three hours are up |
| I dey come! Abeg no shout! | I'm coming! Please don't shout! |
| na ME she dey call cheat? | and she calls ME a cheat? |
