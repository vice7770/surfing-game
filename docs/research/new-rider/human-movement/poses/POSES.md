# Poses: the surfers of the owner's clips, as poses of our own surfer

23 December 2026. Claude (Opus 5.6). Sixteen movements of twelve clips, and what can be read of standing up (45).

**Files.** `<movement>-clip<n>.json`: at every picture the measures of the design, how far off each can be, how sure each part is (2, 1, or 0: a guess), and the turn of every bone. The `.jpg` beside it: the clip's surfer as a stick figure over ours in the same pose. All are regular (43 is goofy, mirrored). Seconds are the clip's; the Snap's video is slowed and stopped, so there one picture is taken as 1/30 s (inferred).

**How.** People put points on the joints. `tools/pose-solve.ts` looks for the poses of our skeleton on our board that explain all points of a window at once: feet on the deck, joints in their limits, no part through another, smooth.

## Key poses

"Out": how far the hips sit outside the heels' rail, level with the water (minus: inside). Places are % of body height from the middle of the feet. Joints: 180 is straight. "Turned": 0 faces the nose, 90 the toes' rail. Roll: + toward the toes. `?`: a guess.

| Clip | Second | Hips height / out | Knees front / rear | Trunk from upright, toward | Turned: chest / head | Hand height front / rear | Board roll |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 43 | 3.62 tall | 43 / -17 | 116 / 118 | 26 toes | 56 / -1 | 49 / 61 | 13 |
| 43 | 4.28 low | 28 / -10 | 68 / 53 | 58 toes+nose | 98 / 26 | 12 / 30 | 12 |
| 43 | 5.15 lowest | 16 / 10 | 57? / 59 | 35 toes+nose | 92 / 35 | 8 / 21? | -28 |
| 42 | 13.85 tall | 40 / -9 | 120 / 104 | 35 toes+nose | 33 / 34 | 40 / 42 | 1 |
| 42 | 14.52 deepest | 30 / -19 | 62? / 89? | 87 toes+nose | - / 19 | 19? / 12? | 48 |
| 35 | 69.40 low | 21 / 1 | 48 / 81 | 45 toes+nose | 79 / 43 | 9 / 22? | -4 |
| 35 | 70.30 low | 32 / 11 | 133 / 92 | 35 toes | 53 / 67 | 33 / 28 | -12 |
| 35 | 70.70 deepest | 38 / -22 | 126 / 97 | 60 toes | 37 / 53 | 47 / 28 | 36 |
| 39 | 300.57 deepest | 39 / -22 | 99 / 118 | 61 toes+tail | 66 / 61 | 36 / 69 | 42 |
| 39 | 301.11 nose at the lip | 11 / 12 | 70 / 74 | 11 toes | 15 / -4 | 16 / 35 | -15 |
| 39 | 301.31 round | 15 / 14 | 74? / 84 | 20 toes | 40 / 9 | 50 / 44 | -18 |
| 40 | 253.56 deepest | 29 / 23 | 143 / 121 | 19 toes | 19 / 43 | 65 / 53 | -22 |
| 40 | 253.81 board round | 39 / -1 | 106 / 112 | 39 toes | 89 / 89 | 52? / 45? | 8? |
| 40 | 254.06 thrown back | 43 / -24 | 119 / 133 | 47 toes+nose | 130 / 75 | 40 / 69 | 38 |
| 40 | 259.57 deepest | 12 / 37 | 149 / 123? | 21 heels+nose | 66 / 30? | 6? / 53 | -58? |
| 40 | 259.82 round | 11 / 34 | 127 / 112 | 30 heels+nose | 43 / -14 | 3 / 50 | -57? |
| 38 | 25.34 low | 5 / 35 | 158 / 98 | 14 heels | 49 / 10 | 0 / 60 | -61? |
| 38 | 25.48 deepest | 4 / 40 | 151 / 114 | 27 heels | 42 / 5 | -5 / 54 | -70? |
| 38 | 25.74 coming up | 20 / 32 | 140? / 136 | 45 heels+nose | 37 / 16 | 6 / 66 | -54 |
| 41 | 16.77 deepest | 1 / 42 | 153? / 120? | 12 heels | 82 / 54 | 19 / 15 | -75? |
| 49 | 0.00 nose at the lip | 13 / 25 | 170? / 173? | 9 - | 42 / 6 | 30 / 45 | -26 |
| 49 | 0.13 lowest | 8 / 29 | 118 / 102? | 10 - | 51 / 18 | 16 / 46 | -46 |
| 49 | 0.60 landing | 38 / 1 | 115? / 100? | 36 toes+nose | 52 / 33 | 34 / 37? | 3 |
| 51 | 4.28 deepest | 5 / 27 | 87 / 96 | 23 nose | 66 / 21 | 0 / 45 | -53 |
| 51 | 4.76 running back | 13 / 28 | 109 / 96 | 24 nose | 49 / 9 | 7 / 58 | -47 |
| 51 | 5.04 at the foam | 24 / 19 | 125 / 88? | 17 nose | 3 / -10 | 34? / 58 | -34 |
| 51 | 5.40 arm thrown up | 35 / 3 | 109 / 98? | 37 toes+tail | 21 / 27 | 71 / 31 | 3 |
| 51 | 5.56 board on end | 27 / -11 | 69? / 83 | 79 toes+tail | - / 26 | 36 / 10 | 19 |
| 51 | 5.68 round | 26 / -21 | 70? / 83 | 101 toes+tail | - / -52? | 6 / 35 | 31 |
| 51 | 6.20 low | 32 / -8 | 52 / 123? | 54 toes+nose | 100 / 41 | 25 / 36 | 19? |
| 52b | 28.50 low | 34 / -8 | 87 / 82 | 67 toes+nose | 42 / 33 | 27 / 16? | 37 |
| 52a | 4.08 coming up | 32 / 4 | 99 / 63? | 69 toes | 46 / 27 | 35 / 22 | 21 |
| 52a | 4.25 long legs, arms out | 35 / 24 | 122 / 110 | 26 toes | 85 / 42 | 53 / 55 | -7 |
| 52a | 4.42 nose climbing | 16 / 43 | 119 / 140 | 11 heels | 81 / 41 | 44 / 38 | -41 |
| 52a | 4.58 front leg long | -6 / 46 | 156 / 133 | 27 heels | 78 / 51 | 36 / 9? | -68 |
| 52a | 4.75 arm straight up | -4 / 44 | 128 / 136 | 31 heels+tail | 88 / 68 | 52 / -7 | -77 |
| 52a | 5.00 folding | 16 / 31 | 85 / 84 | 8 | 111 / 98 | 49 / 20? | -28 |
| 52a | 5.17 low again | 28 / 21 | 91 / 73 | 35 toes+nose | 115 / 99 | 35 / 38? | -2 |
| 52b | 29.33 top, the flatter one | 2 / 45 | 138 / 125? | 20 heels | 57 / 25 | 21 / 13? | -54 |
| 53a | 0.14 up the wave | 40 / 0 | 135 / 124 | 42 toes | 19 / -3 | 63 / 32 | -2 |
| 53a | 0.32 nose highest | 14 / 24 | 91 / 76 | 23 toes+tail | 16 / -22 | 29 / 45 | -24 |
| 53a | 0.53 board on edge | -10 / 31 | 90 / 68 | 32 heels+nose | 53 / 13 | -4 / 33 | -69 |
| 53a | 0.82 going down | 11 / 28 | 74 / 76 | 40 nose | 94 / 41 | 15 / 44 | -34 |

## Turns toward the heels (40 at 253 s quick, 40 at 259 s lost, 38 deep, 41 nearly sitting; 49 the Snap)

- **The hips go out and down, the trunk stays up:** hips 23 to 42 % outside the rail, trunk 12 to 27 degrees toward the heels (in the quick one 19 toward the toes).
- **The front leg is the long one:** 143 to 153 degrees, the rear one 114 to 123.
- **Hands.** 38 and 40 (259 s): front one down to the water, rear one over the head. 41: both low and wide. 40 (253 s): both at chest height.
- **Who turns first** (half-way times). 40: the chest before the board, by 0.18 s in and 0.20 s back (253 s), 0.1 s (259 s). 38: the head by 0.15 s, the chest with the board. 41 and the Snap: the board 0.15 s before the chest.
- **How 40 loses it:** the head turns back from 260.03 s, the chest from 260.2 s, and the board turns on. The trunk falls from 22 to 58 degrees in the last 0.2 s.

## The roundhouse cutback (51: `cutback` 3.52 to 5.12 s, `cutback-top-turn` 5.24 to 6.72 s of the ride)

**The surfer is regular, facing the wave.** At 5.40 s the board points up the face with its deck in sight, and the toes point to its right rail; at 3.72 s the front heel is on the lens' side while the nose goes left. The reader had them goofy and named the arms by that: the tables have the arms changed over. Seconds are counted from new pictures (25 a second, assumed).

- **Wide turn, on the heels' rail:** hips 24 to 29 % outside the rail from 3.8 to 4.9 s, down to 5 %; the trunk stays within 27 degrees of upright. Unlike 38, 40 and 41 both knees stay bent (front 87, rear 96). The front hand goes to the water, the rear one stays at 45 % of body height or higher.
- **The shoulders come after:** they face 66 degrees off the nose while the board turns, and swing to the nose only from 4.6 to 5.05 s, the rear arm coming forward past the head. Half way 0.2 s after the board.
- **At the lip the shoulders go first:** front arm thrown up (5.40 s), then the shoulders turn 110 degrees against the board in 0.28 s, over the toes' rail, the trunk folded level or lower. The board stands on end till about 5.6 s and follows; half way 0.25 s after the shoulders.
- **Down:** front knee 52 at 6.20 s, front hand low ahead, still folded 43 degrees at 6.6 s.
- **Weak:** the board from 5.85 s on (foam; seen once, 6.04 s; its heading there still differs by 30 degrees from what the picture shows); the legs from 5.8 to 6.3 s. Which leg shows from 6.0 s is my choice (front: it is on the lens' side); the other one fits the points slightly better. The hips' marks are guesses. The heading at 3.52 s (-44) may be up to 45 degrees short.

## The low turn into the turn at the top (52: `top-turn` 3.50 to 5.25 s, `low-turn-and-top-turn` 28.20 to 29.77 s)

Read by one person off two readers' still pictures (8 to 15 a second), not off the film: the points are good to about 2 % of the body's height, the largest error is not measured. The pictures are cut close: legs out of sight before 3.9 s, crown and rear arm after 28.8 s.

- **The hand at the water is the rear one,** both times (3.50 to 3.75 s, 28.2 to 28.4 s): it reaches past the chest on the far side. The front hand hangs beside the front knee, then swings forward and up while the rear arm sweeps behind the back. The two reads (`video-ref-52`) name them the other way round.
- **Coming up:** trunk 69 to 26 from upright in 0.17 s, arms level fore and aft (front 68, rear 81 from hanging), shoulders along the board, head on the nose.
- **The climb:** the hips go 24 to 46 % outside the heels' rail and from 35 % of body height to level with the feet in 0.33 s; the front knee opens to 156; the trunk leans back 27.
- **The top:** the FRONT arm straight up as the board swings from -51 to 1 in 0.33 s, the rear hand low behind.
- **Down:** knees 85, the front arm still pointing where the ride goes, not where the nose does; head and chest too (about 98 and 111 toward the toes).
- 52b's top is flatter: front arm bent before the chest, never over the shoulder; the front knee 138, then 95.

## The turn at the top folded over the board (53: `folded-top-turn` 5.42 to 11.70 s)

Read by one person off a reader's still pictures. The video is slowed; its falling drops give 3.5 to 5 times, 4.5 is used, so every speed can be off by a fifth. Seconds here are the ride's.

- **The body stays, the board turns under it.** From 0.32 to 0.68 s the nose swings 133 degrees round and from 47 up to 25 down. In the world the front arm keeps pointing along the wave (within 12 degrees), the rear arm into it (within 25), and the shoulders come round by 60.
- **The rear arm goes up as the nose does:** 27 degrees from hanging with the nose 21 up, 76 at 39, 109 at 47; 125 is the most. It stays above the shoulder for 0.9 s, till the board has been lying down for 0.4.
- **The front hand is low and leads:** from 82 degrees down to 50 as the nose goes over, then across before the front shin.
- **The head goes first,** 20 degrees into the turn ahead of the board, and ends 40 behind it. The shoulders face 15 to 20 off the nose till the board has come round by 40, then 53, 73, 87 and 94 as it goes on: they open after it.
- **The legs fold:** 135 and 124 to 60 and 75. The hips stay within a third of the body's height of the feet.
- **Against 52's two:** those are laid out, the hips further out than here and the legs long, and there the front arm goes up and the rear hand low. 53's second turn (21 to 23 s, not traced) is laid out too, and has its arms so.
- **Weak:** the tail is behind white water or the body in most pictures, so the nose's height is from the front half of the board; the chest's facing is helped by the notes in every picture.

## The turn at the top toward the toes, the back to the wave (54: `top-turn-toes` 3.15 to 8.40 s)

Read by one person off a reader's still pictures, the video slowed 4 to 5 times (4.5 is used). Seconds here are the ride's, from 0.41 s before the nose is highest.

- **The front arm goes first.** It is level (83 degrees from hanging) at 0.15 s with the nose only 14 up, and at its highest, 117, at 0.26 s with the nose 35 up: up into the wave, out over the heel side.
- **The body falls out over the drop and folds.** From 0.33 to 0.48 s the hips go from over the feet to 63 degrees out over the toe side; the trunk goes from 67 degrees from upright (the nose 55 up) to 125 by 0.59 s, 132 at most. The head hangs below the hips.
- **The rear arm swings through** under the shoulder at 0.33 s and out behind, into the wave, level at 0.52 to 0.59 s. The front one comes down beside the face, 60 from hanging.
- **The board comes round under it:** from 79 degrees off the beach at 0.44 s to 45 past it at 1.17 s, the nose from 67 up to 43 down. In the world the trunk goes round by about half of that.
- **It comes up again** once the hips are back over the feet: 119 at 0.94 s, 101 at 1.06, 82 at 1.17.
- **Weak:** the shoulders' facing while the trunk hangs, and the front arm behind the head, are helped by notes in every picture.

## Turns toward the toes (42, 35, 39 at 300 s; 39 at 301 s is the top turn)

- **Lean and hips don't decide the rear arm.** 35 hangs it to the water (28 %), 39 throws it up (69 %), with the same trunk (60, 61 degrees) and hips (38, 39 %). The chest differs: 37 degrees from the nose in 35, 66 in 39. One clip each: a hint, no rule.
- 42 folds deepest; its hips and front knee are half way down 0.1 s before the board's roll.

## Down and up (43, 35 at 68 s)

- First down: knees, hips and front hand together (half way at 0.20 to 0.28 s, done at 0.5 s); the trunk's fold and the chest's turn end 0.1 s later. Up: all together, in 0.2 s. Second down: a squat, the trunk folds no further.
- Tall is never straight: knees 104 to 134 degrees.
- A smooth fit blurs a start: take starts from TIMING.md, sizes and half-ways from here.

## Hands

`hands-<movement>-clip<n>.json`, `hands.jpg` (pale: the wrist is a guess; black mark: the palm's way). In each table the hand against its forearm: `twist` (0 thumb up, + palm down), `bend` (+ toward the palm), `side` (+ toward the thumb), and new `turns` for the forearm and hand bones, better than the movement's own.

- **Seen:** where wrist and finger tips are, so the hand's direction in the picture. Forearm and hand are 11 to 12 degrees apart there in the middle, under 28 (front) and 35 (rear) in 9 of 10 (316 hands).
- **Not seen: the twist.** Every twist from -80 to 80 fits the marks as well, in all but one of the 363 hands marked. In the first tables it is the solver's rule (thumb up), and the side turn too. Here it follows the palm, which I read by eye in 68 pictures (one reading, not blind), and is `sure` 1 only near those, 0 elsewhere, never 2.
- **The bend** is half seen: 2 in 125 of 484 hands, 1 in 260. It is pulled toward 0, so a large one comes out too small. Between -13 and 7 in 8 of 10; the hand flat on the board (43 from 5.0 s) is bent 42 back.
- With a straight arm the shoulder turns the palm as easily: the twist holds both.
- The counts here are of the first ten movements; 51's hands are made the same way.
- **Made-up hands found again** (10 windows): bend half within 9 degrees, 9 in 10 within 21; twist near a palm read 17 and 49, elsewhere 22 and 58.
- **The hand's lag can't be told.** 14 swings of 40 degrees or more: the hand's half-way time is 0.12 s before to 0.08 s after the forearm's, middle 0.02 s after, each about 0.07 s uncertain; pictures are 0.03 to 0.08 s apart. The hand turns with the forearm: no lag of 0.1 s or more is the rule.
- **Fingers** (by eye): together and a little curled while the hand hangs, spread when it reaches or takes weight. Our figure's are always spread.

## Standing up (45): no pose

The hips, front knee and rear foot are never in the picture. From the points (25 pictures): the rear hand stays down throughout, the front one at least to 16.6 s. The rear forearm goes from leaning 27 degrees back (15.50 s) to 6 forward (16.50 s): shoulders over the hands first. The front foot comes through from about 16.46 to 16.65 s, at the end of the push.

## How good

| Test | Half within | 9 in 10 within |
| --- | --- | --- |
| The clips' own poses, 1.5 % error put on the points (12 windows, 4 rounds each) | 2 to 4 degrees | 7 to 14 |
| Five of today's drawn rides (150 pictures), whose trunk bends as no person's does | 5 to 11 degrees | 20 to 30 |

Clip 43 also follows the first two readers' curves (hips, trunk, head, front hand: match 0.91 to 0.98). The first test can't show a fault in the solver's own rules; in the second the head's turn was off by 35 degrees in the middle.

**What one view can't tell**
- 43: how far the trunk leans over the toes. Without two aids (the pictures, and "hips fold as knees bend") the fit leaned it up to 23 degrees back. Its board's heading was chosen by the wave.
- Where chest and head face was helped by the readers' notes in every clip.
- Not seen: 42's legs 14.4 to 14.85 s, hips after 15.05 s; the board in 38 25.2 to 25.55 s, 41 16.8 to 17.1 s, 40 259.9 to 260.15 s; the Snap's rear leg, and its legs and board from 0.6 s; 39's legs after 301.6 s.
- A trunk more than 70 degrees from upright has no turn: leave out "chest from nose" and "trunk to nose" there.

## Use

`turns` are the bones against their parents (`Bone.quaternion`); `hips` is the hips bone in the board's levelled heading frame. Don't copy a part whose `sure` is 0. Hands: from the `hands-` tables. Take the body against the board, not the board's heading. `stickFigure` in `tools/pose-stick.ts` draws the clip's surfer for the film; `tools/pose-lead.mjs` and `tools/pose-timing.mjs` print the leads and times.
