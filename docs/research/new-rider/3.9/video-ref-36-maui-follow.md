# Clip 36: Maui follow cam (uploader's title "Surfing Follow Cams with Maui Pros", Ridge Lenny)

Read 2026-12-11 by a Sonnet footage reader on branch `claude/video-ref-36`, cut from `claude/the-record` fb8c5b98. Source: https://www.youtube.com/watch?v=1t-CGLUCFKk, window 04:20.0-04:21.25 (260.0-261.25 s), the whole ride around it read. **Evidence only: no `src/` change.** Written blind: no Codex note on this clip was opened before this document was pushed. The rider's identity in any shot is unverified and not used.

Every figure from pixels is an **estimate**. Every time is `video.currentTime` stamped into the frame (req t = got t on every frame quoted). Helper code: `docs/research/new-rider/3.9/video-ref-36/helpers.js`.

## Method and the frame grid

- Browser tab: the pane's own first tab (`tabId "seed"`, the only tab; passed on every call). Consent gate: none appeared. Two pre-roll ads, skipped.
- Stream: the player offers `hd1080` at best (1920x1080); no 1440p. The ride was read at 1080p, in an 800x640 viewport so a 760x560 source crop draws 1:1 (scale 1.0).
- **Frame grid (method: seek on a 1/120 s grid from 260.0, difference a 256x144 copy against the previous seek).** The steps alternate exactly: 0 (duplicate), ~1300-1480 (new frame), 0, ... over 24 steps. Pairs of 1/60 s steps do not repeat, so the stream is a **true 60 fps** (new picture every 1/60 s). Frame times quoted are multiples of 1/120 s that land on the grid.
- **Slow-motion factor: could not be measured.** Nothing on the page says slow motion; the uploader calls it "RAW POV". Spray and a 0.7 s air look like real time, but I have no independent clock, so the factor is **assumed 1 and unverified**.
- Frame budget: 1:1 single frames at 260.000, .125, .250, .375, .500, .625, .750, .875, 261.000, .125, .250 (the whole window at 0.125 s), plus 259.450, 259.950, 265.000, 265.750; survey tiles (never measured) at 0.1-0.4 s over 257.1-266.6.

## The ride and the camera

- **Shot boundary:** at 257.0 the picture shows the camera operator's own feet in whitewater; at 257.2 the rider is already in a turn. So the shot starts 257.0-257.2. The ride is read **257.2 to about 266.6 s (about 9.4 s)**, where he falls (266.6 sheet: rider horizontal in the lip foam, 267.4 swimming). At 268.6 a different rider (long sleeves, maroon trunks) appears: not this ride. The window 260.0-261.25 sits in the middle of this ride, not at a ride start. Between 257.2 and 266.6 the cuts check was a 0.2 s survey over 257-262 and 0.25-0.4 s over 261-267: one continuous shot, not a montage.
- **Camera (named honestly):** a handheld or pole follow cam on a wide GoPro-type lens, in the water 1-3 m **behind and slightly to one side of the rider, at about his shoulder height** (the sea horizon sits near his shoulders in 261.25). It rolls and pans freely (the horizon slants), and it crowds in from 262.75 to 264.25 until the rider overfills a 760x560 crop. **The view is rear three-quarter, not side-on.**
- Consequences: the fore-aft fold of the knees and of the trunk points away from the lens, so **leg-chain angles and trunk angles are not measurable** (inadmissible, below). What is visible: shoulder-line and hip-line orientation, arm carriage, stance width and knee abduction, which foot carries weight, the head's direction, the board's tilt.
- Rider: about 470-520 px tall at 1:1 in 261.25 and 260.000 (head top to the lowest visible foot, 260.000 with the feet cut by the crop's lower edge), about 360 px at 265.750. Head about 55-75 px (hair top to nape).

## Part A: what the body does

### The ride in order (survey tiles, 1/10-1/4 s; timing from the stamp)

| time (s) | what is on screen |
|---|---|
| 257.1-257.45 | A turn already under way. Crouched, hips behind, trunk folded toward the board, arms low and swinging: the right arm reaches out and down at 257.2, trails behind by 257.4 while the shoulders turn. Board flat, bottom left of frame. |
| 257.55-257.95 | Rises and turns side-on; board on its rail climbing the lip (257.7); at 257.9-258.0 the right arm is raised, fist high, legs compressing. |
| 258.1-258.7 | **Airborne.** The board leaves the water on the right at 258.1, goes through the vertical at about 258.4 (nose over to the left at 258.2), and is under the rider again by 258.5-258.6, left arm straight overhead at 258.6-258.7. About **0.7 s in the air** (258.1 to about 258.8). |
| 258.8-259.1 | **Landing in foam.** Crouches at 258.8, trunk goes from folded to near horizontal by 259.0-259.1 (head and chest down over the foam), board under the foam at the left. |
| 259.2-259.95 | Recovery in the whitewater: crouched with arms wide (259.45: both legs bent, hips low, right arm out and bent, left hand tucked), then wide-stance, arms out by 259.95. |
| 260.0-260.9 | **Board-tipped pivot (the window).** See below. |
| 261.0-262.5 | Stands up and trims: legs straighter, trunk near upright, arms spread; 261.5-262.25 small adjustments. |
| 262.75-264.25 | Rides the foam, camera close, rider upright with trunk turned; the board is mostly hidden in foam (263.0-263.25 no board visible). |
| 264.5-265.25 | Steps into a low hunch (265.0), then an arm-out turn (265.25, right arm horizontal). |
| 265.5-266.25 | Wide crouch with arms out (265.75), then a spin of the upper body (266.0, 266.25), then the fall (about 266.6). |

### The window, 260.000-261.250, frame by frame (1:1, estimates)

Hip percentages below are **hip-above-deck / head-length, divided by 4.0**, where 4.0 head-lengths is the STRAIGHT-LEGGED standing hip-joint height (0.53 of stature at 7.5 head-lengths per stature). The landmark is the **hip joint, which I place about one third of the way down the shorts from the waistband**: the black shorts hide the joint, so every figure carries about **+-15 points** from the landmark alone. The lens is near shoulder height and the horizon is visible, so the second ruler is not forbidden here, but it was read on a wide lens off-centre, which adds error. **The leg chain is not offered: the camera is behind, the thighs point away from it, and the projected thigh/shin ratio is not near 1.0 in 260.375-260.5 (the near thigh is foreshortened).**

| t (s) | legs | trunk | arms | weight and board |
|---|---|---|---|---|
| 260.000 | wide stance, both knees bent and apart; hip about 70-75 % (+-15) | upright-to-slightly folded, back lit, shoulders about level | left arm out and low (about 45 degrees below horizontal, hand at hip height), right arm bent in front of the belly | board below left, nose to the left; front foot on the deck, rear foot on the tail with the leash |
| 260.125 | same, hips a little higher | slightly more folded | left arm still low and out, right hand tucked at the belly | same |
| 260.250 | left leg longer, right shorter | folded further, back arched, shoulders about 10 degrees off level (visual) | left arm out and low, right elbow out with the hand on the hip | board beginning to tip |
| **260.375** | **left leg nearly straight and reaching out to the board's rail, right leg bent under the hips**: the two legs are at clearly different extensions | folded strongly forward, long back toward the water | both arms hang behind and to the sides, left lower | board **on its rail**, deck turned toward the camera at the left edge; hips over or beyond the rear foot (about 1.0-1.2 of the way from front foot to rear foot, +-0.2) |
| 260.500 | same, left leg straight | folded, head forward of the hips | left arm behind, right arm hangs about vertical at the side | board on edge, rail in the foam |
| 260.625 | right leg bent, left straight and abducted | folded about as far as it gets (back near horizontal on the lens) | **right arm hangs straight down toward the water**, left arm behind | board still tipped at the left edge |
| 260.750 | left foot on the deck near the logo, right foot on the tail; the board has come back toward flat, nose away from the lens | still folded but the shoulders are rotating to the right, head turned to the right | right arm hangs vertical in front of the thigh, left arm at the hip | board nearly flat; weight on the rear foot |
| 260.875 | hip about 85-90 % (+-15), legs straighter | trunk rising | same | same |
| 261.000 | same | rising, head and shoulders turned right | same | board flat, nose away |
| 261.125 | hip about 90 % | near upright | arms begin to open | trim |
| **261.250** | **legs nearly straight, hip about 92-97 % (+-15), feet in line pointing away** | **upright** | **both arms spread out and a little low, roughly symmetric** | board flat; both feet on it |

Reading the window:
- **Leg depth** goes from about 70-75 % at 260.0 down to maybe 65-70 % at 260.375-260.625 (the legs are asymmetric and the hip is hard to place) and up to about 95 % at 261.25. That is one low-to-tall rise in 1.25 s.
- **Trunk fold** moves on its **own clock**: it is at its deepest at 260.375-260.625 (the back long and toward horizontal) while the legs, one straight one bent, are not at their lowest. It is still folded at 260.75-261.0 and reaches upright only at 261.25. So the trunk peaks about 0.25 s after the legs were last bent at 260.0 and unfolds about 0.5 s after it peaks. (No fold angle is given: the camera is behind. Presence and order only.)
- **Arm carriage** is a third channel: arms out and low at 260.0-260.25 (stance wide), trailing behind at the fold peak 260.375, then a **right arm hanging straight down** through 260.625-261.125, then **both arms out** at 261.25 as he stands. Arms hang while the trunk is folded and open when it is upright; they do not track the legs.
- **Fore-aft hip axis**: at 260.375 the hips sit over or behind the rear foot, with the board tipped and the front leg reaching forward; by 260.75 the board is flat and the weight is on the rear foot. Because the camera is behind, this is read from the image, not from the board's axis, and is the weakest of the four channels.
- **What leads:** in the pivot the **board and the front leg go first** (rail tip at 260.375), the trunk folds next, the **shoulders and head rotate toward the new heading** at 260.75-261.0 while the hips still face away, and the arms open last (261.25).

### The four beats, for the one pivot in the window (the ride's turns after the air are too fast to fully resolve)

- **Entry (about 260.0-260.25):** wide stance, board tipping, arms low and out; legs still bent about 70-75 %.
- **Load (260.375-260.5):** board on its rail, front leg extended to the rail, rear leg bent, trunk folded, hips back over the rear foot.
- **Peak (260.625):** trunk as folded as it gets, right hand hanging toward the water.
- **Exit (260.75-261.25):** board flat, shoulders and head rotate first, legs lengthen, trunk comes up, arms open. About 0.5 s from the peak to upright.

### Timing

At 60 fps, the pivot takes about 1.0 s (260.0 to 261.0) and the whole recovery from the air landing (258.8) to upright trim (261.25) about 2.4 s, at an assumed factor of 1. The air is about 0.7 s (258.1-258.8, survey-tile steps of 0.1 s, +-0.1 s).

### What repeats (counts)

- **Low phases** (crouch or hunch with the trunk folded): 257.1-257.45, 258.8-259.45 (landing), 260.375-260.75, 264.75-265.0, 265.5-265.75, so **five in about 9.4 s**, each separated by an upright or arms-out phase (257.55-257.95, about 260.9-262.5, 263.5-264.25, 266.0).
- **A hanging right arm** while the trunk is folded: 260.625-261.125 and 265.0 (left arm hangs, right arm horizontal), 2 times; not enough to call a rule.
- **Arms high** at the turn peaks: right arm up at 257.9-258.0, left arm overhead at 258.6-258.7 (air), right arm horizontal at 265.25: three raised-arm moments, all in turns or the air.
- **Feet:** the feet look planted on the board in every frame where both can be seen. At 260.500 the left foot is on the rail's edge and at 261.0 it is on the deck near the logo; I cannot tell whether the foot slid or the board rolled under it, so **no foot step is claimed or excluded** in 260.375-260.875.

## Part B: mapping

Game stances: Tall, Crouch, Compress, Snap. Moves: trim, drop-in, bottom turn, carve, cutback, snap, pump, tube ride. I checked `src/physics` only far enough to see that "airborne" exists as a contact state in `AttachedRider.ts` (line 1834 comment: contact "false while tipping, slipping or airborne") and that the leg is one spring with one depth; I did not read the whole code. Depth rungs use the ladder in the skill (Tall 75-95 %, Crouch 66 %, Compress 55-65 %, tuck 35-50 %) and the one ruler I have, so **no rung is named** where the two bands overlap.

| What the rider does | Game stance or move | Have it? |
|---|---|---|
| Upright, near-straight legs, arms spread, board flat (261.25, 262.0-262.5) | Tall, trim | **Have it** (hip about 92-97 %, +-15, inside or above the Tall band) |
| Wide-stance crouch with arms wide on foam after landing (259.45 about 52 %, 265.75 about 66 %, +-15) | Compress / Crouch | **Partly**: depth is there, but the ruler cannot separate Compress from the tuck at 259.45, and 265.75 sits in the empty gap near Crouch's 66 % (no rung named) |
| **A hunch: trunk folded hard with the legs fairly straight** (265.0: hips 67-90 % depending on which foot is the deck, trunk folded) | none | **Not at all**: the game has one leg-depth channel; here depth is in the trunk, not the legs |
| **Legs at different extensions in one frame**: left straight and reaching to the rail, right bent (260.375-260.625) | single leg spring | **Not at all** (one spring; two legs doing different jobs) |
| **Board tipped on its rail with the front leg extended to it and the hips behind the rear foot** (260.375-260.5) | carve / bottom turn | **Partly**: a rail carve exists; the front-leg extension and the hips beyond the rear foot are not modelled |
| Right arm hanging straight down toward the water through the pivot (260.625-261.125) | none | **Not at all** (arm channel is not driven; the arms are not a posture channel) |
| Arms open from hanging to spread as the trunk comes up (261.0-261.25) | none | **Not at all** (arm timing follows the trunk, not the legs) |
| Shoulders and head turn toward the new heading before the hips (260.75-261.0), visual | snap-stance twist only | **Partly** (twist exists under Snap only; not as a lead of the upper body in a pivot) |
| **Launch off the lip, about 0.7 s airborne with the board through the vertical, arms overhead** (258.1-258.8) | none | **Not at all** (airborne is a contact state, not a move; no air, no launch, no arm-up) |
| **Landing in foam: crouch at 258.8, trunk to near horizontal at 259.0-259.1, then recover** | none (a drop-in lands, an air landing does not exist) | **Not at all** |
| Riding the foam after the landing and for 262.75-264.25, board mostly hidden | none named | **Not at all** (no whitewater-ride move; not checked in the wave code, which I did not read) |
| Spin of the upper body (266.0-266.25) ending in the fall | none | **Not at all** |
| Low, high, low, ... five times in 9.4 s with arms moving independently | pump (partly) | **Partly**: these are not a pump on a straight line; they are turn and landing dips |
| The rider falls from a spin at about 266.6 | fall | Have it (as a fall, not as this move) |

## Part C: what I could not see

- **Source:** 1920x1080 (the player's best; no 1440p), a true 60 fps stream. Rider 470-520 px tall at 1:1 close up, about 360 px at 265.75.
- **Accepted windows:** 260.000-261.250 at 0.125 s, 1:1 (camera behind, rider large, shorts hide the hip joint); 259.45, 259.95, 265.0, 265.75 at 1:1; the survey tiles for ordering and timing, never for numbers.
- **Refused:**
  - **Leg chain, everywhere:** camera behind, thighs point away from the lens, near thigh foreshortened (260.375-260.5); shorts hide the hip.
  - **Trunk angle, everywhere:** the fold is along the lens axis; presence and order only.
  - **Hip fraction as a rung:** one ruler, a wide off-centre lens, hip joint hidden by shorts, about +-15 points; at 265.0 the board is tilted so the deck height is ambiguous (67-90 %).
  - **Fore-aft hip axis as a number** except the one rough 260.375 figure.
  - **262.75-264.25:** the rider overfills a 760x560 crop and the board is in foam; no stance read.
  - **258.1-258.8:** the rider is in the air and in spray; ordering only, no angles.
  - **Foot slides:** not resolved (above).
- **Slow motion:** factor not found; assumed 1.
- **By-product, deck roll against the horizon: refused.** The camera rolls on its own (the horizon slants in every frame), the lens looks at the deck from behind and above, and the board is mostly hidden in foam, so the two gates (a stable horizon and a clearly visible deck) both fail.

## Against the earlier readings (leading with disagreement)

- **Kirra reference (`3.4/kirra-reference.md`):** it records "arms stay at or below shoulder height until the final vertical hit" and "arms track the trunk rotation". Here the arms go **above the head three times** (258.0, 258.6, 265.25-266.0), and in the pivot the **right arm hangs straight down while the left goes behind**, so the arms do not track the shoulder line. Both facts disagree with that reading; Kirra's footage was a side-on slowed-down clip at 40-90 px, mine is a rear follow cam at 470 px, so the difference may be the clip, not surfing.
- **Kirra's "tall, low, tall in a turn" cycle** agrees in order and in the 70-95 % band; here it repeats five times in 9.4 s.
- **Movement map "the feet never move while standing", "no pose rule", "arms follow trunk"** (`3.5/movement-map/movement-map.md`, "True in every move"): "no pose rule" is consistent; "feet never move" is **not contradicted** but not confirmed either (260.375-260.875 unresolved); the map's overhead-arm-is-a-turn's-gesture agrees with three overhead arms in turns and the air.
- **Movement map's "Recovering a wobble" and "Top turn and re-entry (landing)" rows:** the landing here (crouch, trunk to horizontal, then recover) matches the re-entry landing "met folded", but the **air itself** (launch, board through the vertical, 0.7 s airborne) is a move the map and the game do not have as a named move.
- **Trunk and leg channels:** the window shows the trunk fold peaking about 0.25 s after the legs' lowest frame and unfolding about 0.5 s later, supporting the skill's rule that leg depth and trunk fold are separate channels; 265.0 gives the cleanest case (trunk deep, legs long).

## The coordinator's review (Claude, coordinator, surfer track; 2026-12-11, 01:55 UTC)

I checked the read on fresh frames in my own tab at hd1080, the player's best (its levels are hd1080, hd720, medium and tiny, so there is no 1440p, as the read says). Every frame was stamped, and each requested time equalled the time reached. Pre-roll ads were skipped before any frame was taken.
- **At 1:1, on a 25 px grid:** 260.0 and 261.25.
- **The frame grid:** 12 seeks on a 1/120 s grid from 260.0, each differenced on a 256×144 copy.
- **On survey tiles** (used only to find moments):
  - the pivot, 260.0–261.5 at 0.125 s;
  - the air and the end: 257.95, 258.2, 258.45, 258.65, 258.85, 265.0, 265.25, 266.25 and 266.6.

**Confirmed.**
- **The frame grid.** Steps of 1/120 s alternate between exact duplicates and differences of 11.5–12.2 of 255, so the stream is a true 60 fps.
- **The camera:** a close follow cam behind the rider (rear three-quarter), at about head height, on a wide lens that rolls on its own.
- **The air:**
  - an arm up at the lip (257.95);
  - airborne at 258.2–258.65, with an arm straight overhead at 258.65;
  - a landing in the foam with the trunk folded forward (258.85).
- **The pivot's order:**
  1. The board and the front leg go first: the front leg reaches toward the nose (260.25–260.5).
  2. The trunk folds (260.375–260.625).
  3. The shoulders and the head turn to the new heading (260.75–261.0).
  4. The arms open last (261.25).

  One arm hangs straight down through 260.5–260.875.
- **The two legs at different extensions** in the pivot: one long toward the nose, the other bent.
- **The hunch at 265.0:** the trunk folded hard over long legs.

**Corrected: the leg-depth percentages are not quotable as numbers.**
- **On the same frame the ruler gives very different answers.** At 261.25, with the head measured from the crown to where the chin must be (about 70 px from behind), I read the hip about 200 px above the deck, about 70–75 %. The read gives 92–97 %. The legs there are plainly near straight.
- **Two things break the ruler on this clip:**
  - from behind, the head has no chin to measure to;
  - the lens is close and wide, so the head, which is nearest the lens, is drawn larger than the legs and feet.
- **At 260.0** my reading, about 67–75 %, matches the read's 70–75 %, but by the same uncertain method.
- **Codex reached the same refusal independently:** "the rear view also prevents a valid two-leg depth reading".
- **Keep the visual bands only:**
  - deep at 259.45, 260.375–260.625 and 265.75;
  - tall at 261.25.

  These place no rung, and no percentage from this clip should be quoted.

**Softened.** The hand-back's "arms went overhead three times" overstates the document's own list:
- overhead at 257.9–258.0 and 258.6–258.7, around the air;
- at 265.25 an arm is raised to about shoulder height or a little above.

**Codex's notes, read after this document was pushed** (`codex/clip-candidates`, `codex-candidates.md`, "Additional conditional deck/horizon comparison — Ridge Lenny"):
- **Codex proposed this window as a roll comparison, not a body read.** Codex also wrote that the camera "looks down on the crouched rider" and that its roll re-levels. The read refused the roll for the same reasons, so the two agree: there is no roll rate.
- **Codex decoded 104 distinct frames of 104** in 1.75 s at 720p, which agrees with the 60 fps grid.
- **Codex describes lowering, redirection and recovery,** which agrees with the pivot's order above.
- **The video's description** calls it a GoPro follow cam shared between riders, at Lahaina, Maui. The wave is in the ocean, and the rider's identity is unverified.

**What clip 36 adds to the movement map** (to be merged with the other clips):
1. **An air.** The rider leaves the lip, is airborne about 0.7 s with an arm overhead, and lands in the foam with the trunk folded forward. The game has no air move.
2. **A pivot whose parts go in order:** the board and the front leg first, then the trunk's fold, then the shoulders and the head, and the arms last, in about 1 s.
3. **Two legs at different extensions in one frame,** as in clip 34.
4. **A hunch:** the trunk folded over long legs (265.0), the hip hinge also seen in clip 35.
5. **One arm hanging straight down through a turn,** carrying no balance role at that moment.
6. **Five low phases in 9.4 s,** with no tall rest between them, as in clips 34 and 35.

**Still open:**
- the slow-motion factor;
- every knee angle and leg depth (refused);
- whether the front foot slides at 260.375–260.875, which the read leaves unresolved.
