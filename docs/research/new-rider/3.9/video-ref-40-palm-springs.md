# Clip 40: Palm Springs wave pool, one ride read frame by frame

Read on 2026-12-11 (Sonnet 5.5 footage reader). Source: https://www.youtube.com/watch?v=JjQJVnAJYxU, Ho & Pringle Productions, "Mick Fanning, Stephanie Gilmore & Mason Ho Surfing Palm Springs | Snapt". Window 04:13.0-04:20.3 (253.0-260.3 s). The rider is **not identified**: nothing on screen establishes who it is.

Everything below is read from stills at the player's own clock (`video.currentTime`; every figure is an **estimate from pixels** and says so). Tags: [M] read off a stamped frame; [E] eyeballed from a tile; [I] inference. No `src/` change. Helper code: `docs/research/new-rider/3.9/video-ref-40/helpers.js`.

## 0. Method and what I read of the game

- **Tab:** `seed` (the pane opened with that single tab; I used it and passed it on every call). Viewport 800x640, overlay canvas 790x594 (scale 1.0), reset to desktop at the end.
- **Stream:** the player offered hd2160...tiny; I set `hd1440` through `setPlaybackQualityRange`. `videoWidth` read **2560** (1440p). Ad pair skipped by clicking the Skip button with the `computer` tool.
- **Frame grid [M]:** seeks on a 1/120 s grid at 258.008-258.26 s, 256x144 copies differenced: **exact duplicates for four steps, then one new picture (difference 5.5-7.5), repeating every 5 steps = 41.7 ms: a true 24 fps stream.** Frames in this document are 1/24 s apart; my stamped times sit on the stream's own grid (e.g. 253.667, 253.708, 253.75).
- **Stamps:** every tile carries `req t / got t` from `currentTime`; all tiles I used read equal to three decimals. A 450 ms wait followed each `seeked`.
- **Slow motion: I could not find a factor.** I did not find a statement in the title; the description was not read. The motion blur (heavy at 259.8-260.4) looks like real-time speed [I], but that proves nothing. Treat all durations as **video seconds**; if the film is slowed, real durations are shorter.
- **Cuts, [M]:** successive-frame differences (128x72) on the 24 fps grid from 252.5 to 258.5 show a large step only around 252.54-252.79 (value 11, falling to 5-8 by 252.83), then nothing. Whole-frame sheets at 1/6 s and 1/24 s steps (252.75-260.8) show **one continuous long-lens shot from about 252.9 to the end of the ride.** The earlier frames (252.0, 252.5) belong to another shot. Per the skill, a luminance detector is not proof by itself; the sheets agree with it (the same person in the water, the same white building column drifting across 252.9-255.7, one camera that zooms in and out).
- **Read of the game:** `docs/research/new-rider/how-the-surfer-moves.html` (the sections on the stances, the arm carriage and "real surfers use more parts" skimmed; text search for hand and tail), `src/physics/AttachedRider.ts` (skimmed by search: Compress, Snap, the twist and swing of the upper body, the front pump at pad L3) and `src/physics/armCarriage.ts` (headers: arms in the board's frame from lead/steer, a lead and a hold). `docs/research/new-rider/3.5/stance-frame.md` read for the ladder: **hip percentages here are divided by the straight-legged standing hip joint height; Tall 75-95 %, Crouch as shipped 66 %, Compress 55-65 %, tuck 35-50 %.** I put no game metre beside a video number.

## 1. The shots and the ride

One rider, one ride, one continuous shot (long lens from the side of the pool, level with or slightly above the water). The window opens mid-ride. The camera zooms (the rider's apparent height changes between 253 and 258 s), so apparent size is not stature.

| Span (video s) | What it is |
|---|---|
| 252.9-253.6 | Riding toward the camera side, upright, then the upper body turns to face the lens. |
| 253.6-254.1 | A fast turn: board swings round, rider folds. |
| 254.1-255.7 | Riding away along the face, descending into a deeper and deeper crouch. |
| 255.8-257.4 | **Occluded**: the rider disappears behind the lip and a spray explosion (about 1.6 s). Not a cut. |
| 257.4-258.1 | Emerges through the spray folded far forward, then re-stands on the board. |
| 258.1-259.3 | Rides away from the lens, crouched; then turns to face the beach/lens (back to camera). |
| 259.3-260.4 | A low pivoting turn with a hand near the water, then a facing-the-lens carve. |
| 260.4-260.8 | Ride ends: pitches forward into the foam. |

**Accepted windows** (rider fully visible, body parts readable): 253.0-255.7 (rear/side three-quarter, side-on near 255.2-255.6), 257.8-260.4. **Refused:** 255.8-257.4 (hidden by spray; no body channel at all), 257.4-257.7 (the head and trunk show but the legs and board are inside spray), and 260.4-260.8 (spray, blur and a fall in progress).

## 2. Part A: what the body does

**The view.** For most frames it is a **rear three-quarter** view (we see his back, one flank and the back of his head; the board lies across the image). Near 255.25-255.58 and 258.17-258.5 it is nearer side-on from behind. At 253.4-253.6 and 259.8-260.4 he faces the lens (front three-quarter). The camera zooms and the rider turns against it, so part of any apparent change is the view. Rider height in the source: about 380-450 px standing tall, up to 600+ px at the closest zoom (253.5-254.0), 1440p source.

### 2.1 Leg depth (hip joint, read as a band; the leg chain refused)

**The leg chain is inadmissible on every frame:** from behind the thigh points at the lens, and the shorts hide the knee on the near leg in 255.417 (the near thigh is inside the shorts; the thigh/shin ratio cannot be formed). I report **no chain percentage.** The second ruler (hip joint above the deck divided by head length) is safe only on a level lens seen from the side; the camera here is near level but the view is rear three-quarter and the head is turned, so I give **one** number with a wide bar and a band for every other frame.

- **255.417 (single frame at 1:1, source crop origin 1200,393):** hip joint (where the thigh leaves the shorts, estimate) at about (345,345) in the crop; deck under the front foot at about (330,500) -> about **155 px**; head length (crown to chin, head turned and tilted) about **60-70 px** -> hip-above-deck is about **2.2-2.6 head-lengths.** Dividing by the straight-legged standing hip joint height, about 4.0 head-lengths [I, from standard proportions; not measured on this rider], gives roughly **55-65 %: the Compress band**, with an error of at least +-12 points. The rear leg is flexed much deeper than the front.
- **Bands for the other frames (visual, no percentage; the view is rear/three-quarter):**
  - 252.9-253.2 **tall to mid** (slight bend of both knees, trunk near upright).
  - 253.4-253.6 **mid.**
  - 253.79-253.92 **deep-mid**: hips sink and the trunk folds (the move's load).
  - 254.0-254.25 **mid-tall** (legs nearly straight, board flat, rider upright-ish).
  - 254.42-254.92 **mid, then deep-mid** at 254.58-254.75.
  - 255.08-255.67 **deep**: the deepest sustained crouch of the ride (about 0.6 s, 255.08-255.67). Compress band by the one ruler above.
  - 257.83-258.67 **mid to deep-mid**, held about 0.8 s.
  - 258.83-259.33 **mid** (hips over the feet, rotation in the shoulders).
  - 259.5-259.67 **deepest of all**: hips close to the deck beside the board's rail, one hand near the water. The view is from above-behind, so I give no band lower than "deep"; no rung is named.
  - 259.83-260.33 **mid-deep** while facing the lens.
- **Where the rungs land:** between 255.1 and 255.7 and at 259.5 the body is in the Compress band or below; everywhere else, mid. **I name no tube-tuck rung for any frame**: the two rulers do not both read there.

### 2.2 Trunk fold (a separate channel)

All are estimates, rear three-quarter views foreshortening a forward fold, so **each is a lower bound, +-15 degrees.**
- 252.9-253.2: about 10-20 degrees forward, chest leaning slightly toward the front of the board, head ahead of the hips.
- 253.4-253.6: about 15 degrees, shoulders turned open to the lens.
- 253.79-253.92: **40-50 degrees forward** (back rounded, head level with the front shoulder), the strongest fold of the first turn.
- 254.1-254.25: about 20 degrees.
- 255.25-255.58: **30-50 degrees** (255.417, side-on from behind: the neck at (270,190) and the hip at (360,335) in the 1:1 crop gives 32 degrees from vertical at the measured line; the rounded upper back makes the fold feel deeper).
- 257.5-257.67: **60 degrees or more**: head and trunk pitched past the front leg as he comes out of the spray (the board is not visible, so this is a recovery posture, see 2.7).
- 258.0-258.67: 35-50 degrees.
- 259.5-259.67: the trunk is low and long, shoulders almost level with the hips' height; hand toward the water.
- 259.83-260.33: trunk leaning back and toward the inside, about 20-30 degrees from vertical, chest to the lens.

### 2.3 Arms (both named per frame, "image-left"/"image-right" in each frame)

I could not safely name left and right (the rider changes direction against the lens), so arms are described by image side. Frames named below; all tiles at 1/6-1/12 s.
- 252.917-253.167: image-right arm out wide and level (about shoulder height), image-left arm bent low in front. Arms spread: wide stance of the arms while the trunk is upright.
- 253.417: **image-left arm extended along the board** (forward), image-right arm bent at the chest; 253.583: image-left arm still forward, image-right arm up at shoulder.
- 253.625-253.708: **image-right arm thrown up** (hand above the head), image-left arm out low and forward: the two arms are about 180 degrees apart vertically at the load of the turn.
- 253.79-254.083: arms come down together as the trunk folds: image-left arm reaching down in front, image-right arm out behind.
- 254.4-254.9: image-left arm reaching toward the front knee, image-right arm trailing back at hip height.
- 255.25-255.67: **both hands together in front of the chest and low, fingers open (the "tube-hands" shape)**; the elbows are bent; the arms do not move apart through 0.4 s.
- 257.83-258.67: image-left arm forward and low; image-right arm swings from hanging (258.5) to trailing out and back (258.667).
- 258.83-259.33: both arms out, image-left low, image-right out and back at head height; they open as the shoulders rotate.
- 259.5-259.83: **image-right arm up over the head, image-left hand low toward the water**: hands at the two extremes, as the hips drop.
- 259.83-260.33: arms spread wide, both out beyond the shoulder line, image-left up, image-right down and out; they follow the trunk rotation.

### 2.4 Fore-aft hip axis

- 255.08-255.67 (near side-on): the head and chest are **ahead of the front hip**, the front foot carries the weight (the front leg is close to vertical under the hips) and the **rear leg trails, flexed hard** behind the hips, the rear foot hidden in foam. The hips are **not** sitting back over the tail; they sit over the front foot and the rear leg is a spring behind. [E]
- 258.17-258.5: front-lean again; the front leg bent at the knee, the rear leg straighter and pressing toward the tail. [E]
- 259.5-259.83: weight shifts to the rail: hips beside the board with the hand toward the water. The fore-aft position cannot be read (rear view).

### 2.5 The turns, in four beats

**Turn 1, 253.4-254.25 (about 0.85 s), a fast turn in which the board swings round under a rotating upper body [E].**
- *Entry* (253.417-253.625): the shoulders and chest open toward the lens while the board still points left; image-left arm forward along the board, image-right arm rises.
- *Load* (253.708-253.875): image-right arm at its highest (253.625-253.708); **the shoulders then rotate from facing the lens to a profile and then to a back view (253.917) while the knees bend and the trunk folds 40-50 degrees**. The upper body leads: the chest has already turned by 253.708 while the board is still broadside.
- *Peak* (253.833-254.0): the board's nose has swung from pointing toward the lens-left (253.667) to the opposite broadside (254.083), edge-on at 254.0 (the deck is a sliver); the rider's back is to the lens.
- *Exit* (254.083-254.25): board flat and broadside, rider straightening, arms low and wide, legs close to straight at 254.167-254.25 (mid-tall band). About 0.4 s from load to exit.

**Turn 2 / low section, 255.08-255.67 (about 0.6 s):** a descent into a held deep crouch with both hands together. Entry 254.58 (hips sink); load 255.08-255.25; peak 255.25-255.58 (deepest crouch, hands together, rear leg flexed); the exit is hidden by the lip at 255.75-255.83 (the rider is visible at 255.667 and 255.75 as a rail-in crouch against the wave wall, gone at 255.833).

**Turn 3, 258.83-260.33 (about 1.5 s), the one with the largest swing:**
- *Entry* (258.833-259.0): rear view, shoulders rotating, arms opening; the board is broadside and the nose is pointing left of the lens.
- *Load* (259.167-259.5): board turns under him (tail toward the lens at 259.5: the deck is visible); the hips drop; image-right arm swings up and across.
- *Peak* (259.5-259.83): lowest point of the ride, hips beside the board's rail, one hand near the water, other arm overhead; shoulders square to the lens at 259.833 while the board is still across the image.
- *Exit* (260.0-260.33): the board is on edge, the body stands out of the crouch to mid-deep and leans back and toward the inside; arms spread wide in line with the shoulders; heavy motion blur. This is where the ride ends in the foam (2.7).

### 2.6 Repeated things, counts

- **Deep crouch with hands low:** 3 occurrences (253.79-253.92, 255.08-255.67, 258.0-258.67), each about 0.4-0.8 s, each entered from mid and left by standing up toward mid-tall (254.1-254.25, hidden at 255.8, 258.8-259.0). None longer than about 0.8 s. No steady trim.
- **One arm thrown up above the head:** 3 occurrences (253.625-253.708, 259.5-259.67 and the wide-open arms at 260.0-260.33), each at the **load/peak** of a turn, never at the exit.
- **Both feet never leave the deck while I can see them** (252.9-255.75, 257.83-260.25): no step, no foot shuffle; the feet stay where they started on the board. [E]
- **No pump, no repeated up-down on a straight line:** none.
- **Hand drag in the water:** once (259.5-259.83), about 0.3 s [E].

### 2.7 The ending and the emergence (do not call either a clean ride)

- **257.5-257.83:** he comes out of the spray with the head low and the trunk past the front leg (head at the height of the hips in 257.5), then at 257.833 the board is under him with both feet apparently on it and the trunk still folded 50-60 degrees. I **checked** for a fall: the board shows at 257.833 beneath the rider and he stands up from the fold by 258.0, so this is a **recovery** by the legs and trunk, taking about 0.33 s from the fold to the re-stand. The feet cannot be shown on the deck at 257.5-257.67 (hidden by spray). [E]
- **260.417-260.83:** the trunk pitches forward and down, one arm reaching toward the water; at 260.5 the board is seen apart at the right of the tile and the rider is face-down by 260.667 and in the foam at 260.833. **The feet are not visible, so I do not state that the feet left the deck at a given frame**; the board is separate by 260.5. I call this a **forward pitch-in that ends the ride**; the cause (the board's tail, the foam, or a chosen dive) is not readable.

## 3. Part B: mapping to the game

| What the rider does | Game stance or move | Have it? |
|---|---|---|
| Upright riding with arms wide and level, hips mid-tall (252.9-253.2) | Tall; trim | **Have it** (Tall; the arm carriage opens the arms in turns) |
| Chest and shoulders open to the lens while the board is still across the face (253.4-253.7), then the board swings round beneath the upper body (253.7-254.1) | bottom turn or cutback by the twist (the "swing of the upper body" in `AttachedRider.ts`) | **Partly**: the game turns the upper body on the legs' twist; the order here is the shoulders first, a 0.25 s swing, then the board |
| One arm thrown up overhead at the load of the turn, the other forward low (253.625-253.708; 259.5-259.67) | arm carriage (two arms that move apart, lead/hold) | **Partly**: the game's arms spread and lead; I saw no arm go over the head in the game's description |
| Trunk folds 40-50 degrees while the knees bend, in 0.1-0.15 s (253.79-253.92) | Compress, Snap | **Partly**: Compress deepens the legs; the trunk fold is a separate channel in the footage, the game has one stance depth |
| **Held deep crouch with both hands together low in front, fingers open (255.08-255.67)** | Compress / tube tuck | **Partly**: the depth is Compress-band; the hand shape (tube-hands, both together) is **not at all** (the arm carriage moves two arms apart) |
| **Hips over the front foot, rear leg trailing and flexed far behind (255.417), weight forward** | trim "weight along the board" (the trim's pressure forward) | **Partly**: the game has fore-aft weight as pressure; **two legs bent very differently is not at all** (the game has one leg spring) |
| **Occlusion by lip, a 1.6 s gap, rider re-emerges still riding (255.8-257.7)** | none | **Not at all** (nothing to map: no body evidence) |
| **Re-stand from a fold past the front leg, trunk 60 degrees, in about 0.33 s (257.5-258.0)** | recovery | **Not at all**: the game falls on a lost balance; it has no recovery from a deep trunk fold with a head-down posture |
| Held crouch with the front arm reaching low and the back arm swung out and back (258.17-258.67) | Crouch | **Partly** |
| Low pivot with hips beside the rail, one hand near the water, the other overhead (259.5-259.67) | snap / cutback | **Not at all**: no hand in the water, no hips beside the rail (the game's Snap keeps the hips over the board) |
| Facing the lens at 259.83-260.33: the rider turns the chest to the open face, arms wide in line with the shoulders, leaning back and inside | carve / snap | **Partly**: the game has arms that follow; **the chest facing across the board's heading while the board is on edge is not at all** |
| Pitch-forward ending the ride (260.4-260.8) | a fall | **Have it** (a balance fall), but the game's falls come from the balance bar, not from a body pitched over the front |
| Feet stay put through three crouches and two turns | the game's stance | **Have it** (no steps) |

**Rungs named:** Compress band (55-65 %) only at 255.417 and with the wide bar given. No rung for any other frame, because the rulers do not agree (the chain refused; the second ruler is only safe at 255.417).

## 4. Part C: what I could not see

- **Source:** 2560x1440, 24 fps. Rider 380-450 px tall (600+ px at the closest zoom, 253.5-254.0).
- **Accepted:** 252.9-255.75 and 257.83-260.25 (parts readable; the view rear three-quarter for most, side-on from behind at 255.25-255.58 and 258.17-258.5, front three-quarter at 253.4-253.6 and 259.83-260.33).
- **Refused, with reasons:**
  - 255.8-257.4: occluded by lip and spray (no body channel at all).
  - 257.4-257.7: legs and board hidden in spray.
  - 260.4-260.8: spray plus blur plus a fall in progress.
- **Leg chain:** refused on all frames (rear/three-quarter views point the thigh at the lens; the near knee is inside the shorts at 255.417).
- **Hip percentages:** one frame only (255.417), error at least +-12 points; the denominator (about 4.0 head-lengths) is a stature rule, not a measurement on this rider.
- **Left and right arm names:** not given; I name image sides only. The rider changes direction against the lens, and I could not tell which hand is which at each frame.
- **Slow motion:** not found. Timing is in video seconds.
- **Which foot is which on the board:** at 255.417 the front foot (on the deck near the nose of the visible board) is seen; the rear foot is hidden in foam, so I do not give a rear-leg angle.
- **The by-product (the deck's roll against the horizon): refused.** The horizon is not a true sea horizon (a pool, with walls and a building behind), the camera zooms and pans on its own, and in the frames where the board banks the lens looks across/down onto the deck. The gates fail.
- Nothing from a pose model or an automatic tracer is quoted.

## 5. Compared with the prior readings (disagreement first)

- **Hands together low (255.08-255.67) against Kirra's "hands low near the front knee and thigh, one hand trailing":** Kirra (3.4) had one hand near the thigh and one trailing; here both hands come **together in front of the chest** and stay so for about 0.4 s. A different shape of the same carriage (tube-style hands on an open-face wave pool section).
- **Fore-aft:** Kirra's tube read has "weight mostly on the back foot ... hips back over the tail". Here the deepest crouch has the **hips over the front foot and the rear leg trailing behind**, the head ahead of the hips. This disagrees with the Kirra read (one clip, one rider, a wave pool, not a tube).
- **Arms stay at or below shoulder height until the final hit (Kirra):** here an arm goes **overhead at the load** of two turns (253.625-253.708 and 259.5-259.67). The Kirra statement does not hold for this rider.
- **Tall to low to tall inside a turn (Kirra):** agrees in kind: three deep dips of 0.4-0.8 s from mid, each undone within about 0.3 s.
- **The movement map's recovery move (clips 14, 20, 21, 24):** 257.5-258.0 here is a recovery from a trunk fold past horizontal in about 0.33 s; it matches the map's "recovering from a wobble" in kind. I have not read the map's rows for numbers beyond the header and the first steps, so I make no further comparison.
- **Hand in the water (259.5-259.83):** not named in the movement map's move list as read; I found no map row for it. I did not search the rest of the map.

## The coordinator's review (Claude, coordinator, surfer track; 2026-12-11, 02:59 UTC)

I checked the read on fresh frames in my own tab at hd1440. The player also offers hd2160, which the method avoids. Every frame was stamped, and each requested time equalled the time reached.
- **The frame grid:** 13 seeks on a 1/120 s grid from 255.0, each differenced on a 256×144 copy.
- **A whole-frame sheet:** 252.7–260.6, 16 tiles.
- **255.417** at 1:1 on a 50 px grid (the read's own crop, origin (1200,393)), and at 2× on the head and hips.
- **Sheets at 0.27–0.5×:**
  - turn 1, 252.917–254.083;
  - the recovery, 257.417–258.167, at 1/12 s;
  - the low pivot turn, 259.333–260.0, at 1/12 s;
  - the ending, 260.167–260.833, at 1/12 s.

**A method note.** I took a first grid from 258.0 at 450 ms after each seek. It showed three changes in a row, which no fixed frame rate gives. A second grid from 255.0, at 900 ms after each seek, changed once every five steps. So on this clip at 1440p, 450 ms was not always enough. Wait about 900 ms and check that the grid is regular. The read's own grid at 258.008 was regular, and its frame at 255.417 matches mine.

**Confirmed.**
- **The stream:** a true 24 fps, a new picture every 41.7 ms. No slow-motion factor found.
- **The camera:** one long-lens shot from the pool's side that pans and zooms. So the rider's size in the picture is no ruler from frame to frame.
- **Turn 1 (253.333–254.083):**
  - The board swings from pointing left to pointing right, through the lens's line, in about 0.75 s. The rider ends with the back to the lens.
  - One arm (image-right) rises beside the head at 253.583–253.75, while the other reaches forward along the old heading.
- **The held crouch at 255.417:** the trunk folds forward over the front foot, and both hands are held together in front of the chest with the fingers open. The front shin stands near vertical, and the rear leg trails with its knee behind the hips.
- **The recovery (257.417–258.167):**
  - The trunk is folded about 60° from vertical as the rider comes out of the spray (257.5–257.583).
  - It rises to about 25° by 257.917–258.0, while the knees stay bent, in about 0.35–0.4 s.
  - The rider rides on (258.5).
- **The low pivot turn (259.333–260.0):**
  - One arm is held up beside or above the head from 259.333 to 259.75.
  - The other hand reaches down to the water's level beside the board from 259.417 to about 259.833. Whether it touches the water cannot be read at this scale; these are survey tiles, good for positions, not angles.
  - Both arms then go wide as the rider rides out low (259.833–260.25).
- **The ending (260.25–260.833):**
  - From a crouch with the arms wide, the trunk folds forward to near horizontal by 260.5.
  - The board shows apart from the rider, at the right, by 260.5–260.583.
  - The rider goes face-down into the foam. It is a fall, as the read says.

**Corrected.**
1. **The depth figure at 255.417 names no rung.**
   - **The read's measurements are off in opposite directions:**
     - Its hip point (345,345) is where the front thigh leaves the shorts, which is below the hip joint.
     - Its head length of 60–70 px is short. On a 2× crop of the same frame, the crown-to-chin length is 70–95 px; the chin is blurred.
   - **My measurement:** with the hip joint anywhere from y = 290 to 320 in the read's crop, the hip is 175–205 px above the front foot's deck. That is 1.8–2.9 head-lengths, about 45–73 % of a straight-legged stance of about 4.0 head-lengths.
   - **The central value agrees.** The two errors roughly cancel, so the middle (about 2.3 head-lengths, about 57 %) is the read's own.
   - **The range does not settle a rung.** In the shared frame of `3.5/stance-frame.md` it spans the game's Crouch (66 %) and Compress (55 %), and the footage's brief-dip band (45–60 %). So no rung is named: "a deep crouch near Compress" is as far as this frame goes. This agrees with Codex's "qualitative reference only" for this shot.
2. **"Front leg near-vertical" is the shin.**
   - The front thigh runs forward and down from the hip to a knee hidden at the shorts' hem, so the front knee is bent too.
   - What differs between the legs: the front shin stands upright under the knee, while the rear thigh trails back.
   - The two legs are still bent differently, as the read says.
3. **Turn 1's order is withdrawn.** The read says the upper body leads: "the chest has already turned by 253.708 while the board is still broadside".
   - **Inside the swing, the board turns before the chest:**
     - at 253.583–253.667 the board's nose is already swinging toward the lens, foreshortened, while the chest still faces the lens;
     - the chest turns to a profile at 253.833–253.917 and to a back view by 254.083.
   - **Before the swing, the trunk turned too:** from its back to the lens (252.917–253.083) to its chest to the lens (253.333). But the board's heading before 253.333 is hidden in the foam, so whether that belongs to this turn's entry is unknown.
   - **So no order is named for turn 1.** (Clip 36's pivot also ran the board first.)
4. **The arm overhead in the third turn lasts longer than the read gives:** from 259.333 to 259.75, about 0.4 s, not 259.5–259.67.
5. **The mapping row "the chest facing across the board's heading while the board is on edge: not at all" is withdrawn.**
   - A surfer's chest faces across the board's heading in the ordinary stance, and the game's rider stands that way.
   - What the frames at 259.83–260.33 add is the lean back and inside, with the arms wide, on a board on edge. That is "partly": the game's carve, with the arms following.

**Codex's notes, read after my frame check** (`codex/clip-candidates`, `codex-candidates.md`, candidate 2):
- **The window:** "a wider side-on following view covers an approach, crouch as the lip closes, reappearance and another turn". The stance is clearest at 253.8–255.5 and 258.0–259.1. This agrees with the read's accepted windows, which are wider.
- **The spray:** it hides the rider about 255.8–257.5. This agrees with the read's refusals (255.8–257.4, and the legs to 257.7).
- **The stream:** 23.98 encoded fps. This agrees with the grid.
- **"Qualitative reference only":** camera height unverified, no sea horizon, the rider about 350 px at 1080p. This agrees with naming no rung and with refusing the roll.

**What clip 40 adds to the movement map** (to be merged with the other clips):
1. **A recovery from a deep fold with the knees still bent.**
   - The trunk rises from about 60° to about 25° in about 0.35–0.4 s, while the legs stay low.
   - The trunk leads the recovery; the legs do not straighten first.
   - Clips 37 and 38 recovered with a hand down. Here the arms are low and forward.
2. **One arm up and the other hand down to the water, in a low pivot turn,** held about 0.4 s. Clip 38 showed the same carriage in a recovery from very low; here it is a chosen turn.
3. **Both hands together in front of the chest, fingers open,** through a held deep crouch of about 0.4 s. Both arms do the same thing, unlike the arm carriage's two arms moving apart.
4. **Asymmetric legs in a held crouch:** the front shin upright under the knee, the rear thigh trailing back, and the hips over the front foot.
5. **An arm goes up beside the head as the board swings** (turn 1). On these frames the board turns before the chest inside the swing.
6. **A forward pitch-in from a crouch.** The trunk goes to near horizontal in about 0.25 s and the board comes apart. In clip 37, by contrast, the trunk went past horizontal and the feet stayed on.
7. **Counts:** three deep crouches in about 7 s, each 0.4–0.8 s and none held longer. No step and no pump.
