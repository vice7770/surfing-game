# Surfers walking on a beach with a board under one arm

A footage read for the beach walk. It records what is on screen. It does not judge the game and changes no code.

Every number here is an estimate read from pixels by eye (or by a simple template tracker where said), with its ±.
"H" is the walker's standing body height, top of hair to sole. Frame numbers count from 0; video time = (frame + 0.5) / frame rate.

## Clips

| id | source page | view | frame rate, length | size | walker height in source | time scale |
|---|---|---|---|---|---|---|
| 1045 | https://mixkit.co/free-stock-video/surfer-walking-on-the-beach-with-the-sun-on-the-1045/ | side (his left), whole body, static camera, silhouette | 24 fps, 26.7 s | 1280x720 | 392 ±5 px | **slowed, about 2.5x (2 to 3)** |
| 1002 | mixkit.co video 1002 (file `assets.mixkit.co/videos/1002/1002-720.mp4`) | behind, walking to the sea, then stands the board up | 24 fps, 26.4 s | 1280x720 | about 600 px, falling as he recedes | probably slowed like 1045 |
| 1100 | mixkit.co video 1100 (`.../1100/1100-720.mp4`) | front, thighs up, camera moving | 23.976 fps, 12.0 s | 1280x720 | about 1050 ±150 px (estimated from head size) | taken as real time |
| 1016 | mixkit.co video 1016 (`.../1016/1016-720.mp4`) | behind, upper body, camera moving | 24 fps, 20.0 s | 1280x720 | not measured | unknown |
| 7445 | mixkit.co video 7445 (`.../7445/7445-720.mp4`) | front, lower legs and feet, wet sand, no board | 29.97 fps, 30.0 s | 1280x720 | legs only | **heavily slowed, about 5x (4 to 6)** |

Frame rates come from each mp4's own timing table. No video was saved and no frame is in the repository.

## Time

| quantity | value | clip | how many read |
|---|---|---|---|
| Heel contacts (frames) | 144, 185, 227, 271, 317, 362, 406, each ±2 | 1045 | 7 contacts, 6 steps, 3 strides |
| Step time, video | 41, 42, 44, 46, 45, 44 frames; mean 43.7 (1.82 s) | 1045 | 6 |
| Cadence, video | 33 steps a minute | 1045 | |
| **Cadence, real (inferred)** | **82 steps a minute (66 to 99)** | 1045 | |
| **Cadence, real time** | **90 ±5 steps a minute** (15.9 frames a step) | 1100 | 14 steps, from the body's rise and fall |
| Step length | 123, 114, 133, 126, 109, 114 px (±8 each); mean **0.31 H ±0.03** | 1045 | 6 |
| Stride length | 0.61 H ±0.05 | 1045 | 3 |
| Speed, video | 0.17 H/s | 1045 | |
| **Speed, real (inferred)** | **0.42 H/s (0.34 to 0.50)**, about 0.75 m/s for a 1.75 m man | 1045 | |
| Stance / swing | **73 ±4 % / 27 ±4 %** of a stride | 1045 | 3 strides |
| Both feet down | 24 ±4 % of a stride, twice a stride | 1045 | |

**How the slow motion is known.** In 1045 a swing takes 24 to 27 frames, which is 1.0 to 1.1 s of video. A walking leg swings in about 0.4 s. A 60 fps shot played at 24 fps (2.5x) gives a 0.4 s swing and 82 steps a minute, close to the 90 seen in 1100. The factor is an inference, not a measurement, and 1100 being real time is itself taken from its natural-looking cadence.

The walk in 1045 is slightly oblique (he recedes about 10 % in size), which may add up to 5 % to step length and speed.

## One stride, side view (1045, frames 185 to 271)

0 % = heel contact of the **far (right, board-side) foot**. 100 % = the next one. Angles from vertical, positive = forward. Upper arm ±5°, forearm ±8°. Board ±2°.

| % | frame | free arm: upper / forearm | board nose down | head height |
|---|---|---|---|---|
| 0 | 185 | 18 / 33 | 15 | low |
| 10 | 194 | 13 / 20 | 17 | |
| 20 | 202 | 9 / 8 | 15 | rising |
| 30 | 211 | 8 / 0 | 10 | high |
| 40 | 219 | 5 / 0 | 6 | |
| 50 | 228 | 3 / 3 | 2 | low (other heel lands) |
| 60 | 237 | 6 / 4 | 3 | |
| 70 | 245 | 10 / 7 | 6 | rising |
| 80 | 254 | 11 / 9 | 10 | high |
| 90 | 262 | 20 / 31 | 11 | |
| 100 | 271 | 23 / 40 | 13 | low |

Board values at frames not measured directly (194, 202, 211, 219, 245, 254, 262) are interpolated from the neighbouring measured frames (196, 206, 217, 239, 249, 260).

## One stride, the near (left) leg (1045, frames 227 to 317)

0 % = this leg's heel contact. Thigh from vertical ±5°, positive = knee ahead of hip. Knee bend ±7°.

| % | frame | thigh | knee bend | foot |
|---|---|---|---|---|
| 0 | 227 | +27 | 3 | heel on sand, toes up about 20 |
| 10 | 236 | +22 | 13 | flat, taking weight |
| 20 | 245 | +5 | 6 | flat |
| 30 | 254 | -5 | 8 | flat |
| 40 | 263 | -13 | 5 | flat |
| 50 | 272 | -23 | 8 | heel just starting up (other heel lands) |
| 60 | 281 | -25 | 5 | heel up about 30, toes flat on sand |
| 70 | 290 | -20 | 30 | on the toes, sole about 60 to 70 from flat; leaves about 73 % |
| 80 | 299 | +22 | **62 ±10** | swinging low |
| 90 | 308 | +24 | 15 | toes up, skimming |
| 100 | 317 | +27 | 3 | heel contact |

## The free arm and hand

| item | value | clip |
|---|---|---|
| Upper arm, forward end | **16 to 25°** ahead of vertical (18, 25, 16 on three strides, ±4) | 1045, f182, 266, 355 |
| Upper arm, back end | **0 ±5°** (3, 5, -2); it does not pass behind the trunk | 1045, f228, 314, 402 |
| Elbow bend | 10 to 20° forward, 0 to 5° back (±5) | 1045 |
| Timing | forward peak just before the opposite (board-side) heel lands (3, 5 and 7 frames early, ±4) | 1045 |
| Shape of the swing | not a sine. It sits near vertical for about 40 % of the stride and goes forward and back quickly | 1045, f206 to 250 |
| Hand height (fingertips above ground) | about 0.38 H hanging, 0.43 H at the front (±0.02) | 1045 |
| Held off the body, seen from the front | upper arm 8 to 17° out, with a clear gap at the elbow | 1100, f0 to 208 |
| Held off the body, seen from behind | about 10 ±5° out; the hand does not brush the thigh | 1002, f240 to 310 |
| **Palm, front of swing** | toward the body and a little back; thumb forward | 1100 f8 to 12; 1045 f266 |
| **Palm, middle** | toward the thigh | 1100 f20; 1002 f292 |
| **Palm, back** | toward the thigh and back (±30°). It never turns forward | 1045 f228, 314 |
| Fingers | loosely curled, each a bit different; thumb and index make an open C. Never flat, never a fist | 1100 f8, 12 |
| Does the hand lag the forearm? | weakly: trails by 0 to 20° as the arm starts forward, in line or ahead at the end. **Low confidence** | 1045 |

## The carrying arm and the board

| item | value | clip |
|---|---|---|
| Which side | under one arm, on the side away from the camera in 1045 (right). Right in 1002 and 1016, left in 1100 | |
| Grip | board up in the armpit; the arm goes over its outer face; elbow slightly bent (about 20 ±10°); fingers hooked under the lower rail at about hip height | 1002 f240 to 308; 1016 f160 |
| Extras in the hand or hanging | the leash is looped by the hand and tail and swings on its own | 1002 |
| **Nose up/down** | nose **always level or down, never up**. 13 to 17° down when the board-side heel lands (15, 13, 17), 0 to 3° when the other lands (2, 0, 0) | 1045, 3 strides |
| Size of the rock | **about 15° peak to peak, once a stride** (not once a step) | 1045 |
| Board's middle, up and down | 0.02 H or less | 1045 |
| Where it sits | middle about 0.57 H above the ground, top edge about 0.69 H (±0.02); length in image 1.12 H | 1045 |
| Turning (nose in and out) | about 8° peak to peak (4 to 14); see "The board's sideways turn" below | 1100 |
| Shoulder on the board side | level to slightly higher, **0 to 6° higher** | 1100, 1016; level ±3° in 1002 |

## The trunk and hips

| item | value | clip |
|---|---|---|
| Forward lean | **3 ±3°**, nearly upright, steady through the stride; head carried a little ahead of the neck | 1045 |
| Side lean | **0 to 4° away from the board (±3)**. No big counter-lean | 1002 (about 3), 1100 and 1016 (0 ±3) |
| Shoulders turning against hips | **not seen well enough to give a number**. The chest stays quiet; no large counter-turn in any clip | |
| Side sway (head and chest) | **0.03 ±0.015 H peak to peak, one cycle a stride** | 1100 (tracked, camera motion only partly removed); 0.03 to 0.06 H in 1002, confounded by his path |
| Up and down | **0.015 ±0.005 H**, lowest at each heel contact, highest mid-stance | 1045; 0.014 ±0.007 in 1100 |
| Hip drop on the swing side | not seen (no clip shows the pelvis clearly enough) | |

## The head

| clip | what it does | how long | turn |
|---|---|---|---|
| 1045 | faces where he is going, then turns to the sea (away from camera, his right) at f170 to 200 (7 to 8 s) and keeps it there to at least f448 | 11 s of video, about 4.5 s real | turn takes about 1 s of video |
| 1100 | forward, chin slightly up; looks to the board side f28 to about f95; then forward again, eyes on the horizon | about 2.8 s real | about 50 ±15° |
| 1016 | forward; looks right (board side) from f244 to about f340; back by f356 | about 4 s of video | about 80 ±15° |

The head holds level: no nod that shows above the body's own rise and fall. The looks are long, not quick glances, and the chest hardly follows.

## The legs and feet

| item | value | clip |
|---|---|---|
| First touch | **heel first, toes up**, on all 7 contacts read (15 to 25° side view) | 1045; also 7445 f390 to 399 (sole shows to camera) |
| To flat | about 4 to 5 frames of 1045 video (about 0.08 s real) | 1045 |
| Heel lift | starts as the other heel lands; toes stay on the sand while the heel rises; foot near 60 to 70° at toe-off | 1045 |
| Swing foot clearance | toes **0.01 to 0.03 H** off the sand mid-swing; the heel trails up to about 0.1 H just after leaving | 1045 |
| Trailing foot in the air | hangs relaxed, toes down and slightly curled | 7445 f423 to 446 |
| Side spacing | heels about one foot width apart or less (about 0.05 H); legs cross on screen from behind | 7445, 1002 |
| Toes out | small, 10° or less | 7445 |

## Step to step

| what varies | numbers | clip |
|---|---|---|
| Step time | 41 to 46 frames over 6 steps (reading error ±2) | 1045 |
| Step length | 109 to 133 px over 6 steps (±10 %, reading error ±8) | 1045 |
| Arm forward peak | upper arm 16, 18, 25° over 3 strides | 1045 |
| Board nose-down peak | 13, 15, 17° | 1045 |
| Step time | 15 to 18 frames over 14 steps (3-frame sampling) | 1100 |
| Head | one long look; no per-step pattern | 1045, 1100, 1016 |

No clear left/right limp in the step times.

## Five things that make these walks look like people

1. **The board rocks with the stride.** Its nose dips about 15° each time the carrying-side heel lands and comes level on the other one. 1045, watch 7.7 s (f185), 9.5 s (f228), 11.3 s (f271).
2. **The free arm is lazy and lopsided.** It goes about 20° forward, comes back only to vertical, waits there, and barely bends. 1045, 8.5 to 11.3 s.
3. **The hand is soft.** Fingers curled unevenly, palm to the thigh, held a little off the body. 1100, 0 to 1 s.
4. **The head has its own business.** He looks at the sea and keeps looking for seconds while the legs carry on. 1045, 7 to 8 s; 1100, 1.2 to 3.8 s; 1016, 10 to 14 s.
5. **Short, low, heel-first steps with a long time on both feet.** 0.31 H a step, the swing foot skimming, the toes up at landing. 1045 throughout; 7445 at 12.8 to 13.7 s.

## What I could not see

- Shoulder turn against hip turn, pelvis turn and hip drop: no view gives them.
- The carrying arm and hand in 1045: hidden behind the body and board.
- Legs in 1100 and 1016: out of frame.
- Up-and-down bob in 1002 and 1016: camera perspective and movement swamp it.
- A cadence for 7445 (only two contacts were clear, and the slow factor is rough) and a time scale for 1016.
- Toe joint bending as a number; finger joints in the silhouette and backlit clips.
- How the chest moves around the board: the board hides the far side.
- All walkers are barefoot on firm or wet sand, walking gently, for a camera. None of these is a tired walk up soft dry sand or a hurried one.
- 1045 is one man for 3 strides. Treat its numbers as one walker, not as surfers in general.

Signed: footage reader, Claude Sonnet 5.6 (`claude-sonnet-5-6`), 2026-12-26. Browser tab `tab-2`; every frame was drawn to a canvas with its frame number and reached time stamped on it.

## Where this disagrees

Compared with `2026-12-13-smooth-walk-reference.md`, read only after the numbers above were written. That read used walkers without a board, so most differences are about what a board and a stroll on sand do.

| point | 2026-12-13 | this read | note |
|---|---|---|---|
| Free-arm swing with a board | "swing the free arm only, a little wider" (not observed) | **narrower**: about 20° total, against its 50 to 65° for free arms | 1045, one man, 3 strides |
| Arm behind the body | 30 to 35° back | 0 ±5°, never behind | |
| Arm shape | opposite-leg swing, smooth | same timing, but lopsided with a wait at the back, not a sine | |
| Carrying shoulder | "let it drop slightly" (not observed) | level to **slightly higher** (0 to 6°) | 1100, 1016, 1002 |
| Cadence | about 115 spm everyday; 85 a stroll | 82 (inferred, 1045) and 90 (1100): the stroll band | do not take 115 for a beach carry |
| Both feet down | about 12 % of a stride each time (toe-off 63 to 64 %) | **24 ±4 %** (toe-off about 73 %) | agrees better with its first reader's slow man (38 %) than with the normative figure |
| Head bob | 3 to 4 % H | **1.5 ±0.5 % H** | short slow steps; do not copy the larger figure here |
| Head | facing forward and level | level, but turns for long looks at the sea or to one side | |
| Board | not covered | rocks about 15° nose down once a stride | |

Agrees: step length 0.29 to 0.31 H for a slow man; heel first with toes up; near-straight knee at contact and 5 to 15° under load; swing knee about 60°; very low foot clearance; upright trunk; about 3 % H side sway; narrow tracks; loose curled hand.

## The board's sideways turn

Added later the same day (tab `tab-3`). sw = shoulder width (about 325 px in 1100, 135 to 200 px in 1002). Distances are sideways in the image from the midline (navel or shorts middle), ±0.08 sw. **In 1100 the feet are out of frame**: contacts are timed from the chest's fall (f168, 183, 199, 216, 231, 249, 264) and which foot from the chest's sway, so the left/right naming is inferred. The nose tip is out of frame there too: the "front edge" is the board's inner edge low in the picture; the tail is its visible outer edge behind the arm.

**1100 (front, board on his left, 3 strides)**

| moment | front edge from midline | tail edge from midline |
|---|---|---|
| board-side heel lands (f168, 199, 231, 264) | 0.31 sw (0.28 to 0.34) | 0.73 sw |
| half way, standing on the free-side foot (f191, 223) | **0.15 sw**, nose most in | **0.85 sw**, tail most out |
| other heel lands (f183, 216, 249) | 0.23 sw | 0.83 sw |
| half way, standing on the board-side foot (f175, 208, 240) | 0.34 sw, nose most out | 0.66 sw |

- **Angle: about 8° peak to peak (4 to 14)**, once a stride. The wide range is the unknown camera distance and lens (perspective scales the two ends differently).
- **It moves with the chest's expected turn**, not fixed straight ahead: nose in as the free-side shoulder goes back. The chest's own turn could not be measured, so **"less than the chest" or "equal to it" cannot be told apart**.
- **Midline:** in f168 to 264 the front of the board never reaches it in frame. At f0 to 24 the nose tip shows at the midline or just past it (up to about 0.15 sw), but he is turned about 15 to 25° to the camera then, so **crossing in his own frame cannot be claimed**.

**1002 (behind, board on his right)**: tail tip 0.3 to 0.45 sw outside the midline at f216, 235, 254, 273, 292, 310, 328 (heel timing from foot lifts, ±6 frames). No stride-locked swing above about 0.1 sw, so **under about 10°**; it cannot confirm or refute the 8°. The nose is hidden by the shoulder for much of it. The tail never comes near the midline.

**1016 (behind)**: **cannot show it.** The camera circles him (more of the board's face appears from f96 to f184), which swamps any turn of the board.

Signed: footage reader, Claude Sonnet 5.6, 2026-12-26.
