# Poses: the surfers of the owner's clips, as poses of our own surfer

23 December 2026. Claude (Opus 5.6). Eight movements; standing up (45), losing the balance (40, 260 s) and 35 at 68 s follow.

**What is here.** One table a movement (`<movement>-clip<n>.json`): at every picture the measures of the design, how far off each can be, how sure each part is, and the turn of every bone. One sheet a movement (`.jpg`): the clip's surfer as a stick figure over ours in the same pose. All are regular (43 is goofy and mirrored). Seconds are the clip's own. **The Snap's are not:** its video is slowed and stopped, so one picture is taken as 1/30 s (inferred).

**How it was made.** People put points on the joints. A solver (`tools/pose-solve.ts`) looks for the poses of our skeleton, on our board, that explain all points of a window at once, with the feet on the deck, the joints in their limits, no part through another, and the movement smooth.

## Key poses

"Out" is how far the hips sit outside the heels' rail, level with the water (minus: inside). Places are % of body height, from the middle of the feet; joints: 180 is straight. "Turned": 0 faces the nose, 90 the toes' rail. Roll: + toward the toes. `?` is a guess, `sure` 0 in the table.

| Clip | Second | Hips height / out | Knees front / rear | Trunk from upright, toward | Turned: chest / head | Hand height front / rear | Board roll |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 43 | 3.62 tall | 43 / -17 | 116 / 118 | 26 toes | 56 / -1 | 49 / 61 | 13 |
| 43 | 4.28 low | 28 / -10 | 68 / 53 | 58 toes+nose | 98 / 26 | 12 / 30 | 12 |
| 43 | 4.62 tall again | 45 / -24 | 134 / 124 | 43 toes+nose | 74 / 19 | 37 / 49 | 20? |
| 43 | 5.15 lowest | 16 / 10 | 57? / 59 | 35 toes+nose | 92 / 35 | 8 / 21? | -28 |
| 42 | 13.85 tall | 40 / -9 | 120 / 104 | 35 toes+nose | 33 / 34 | 40 / 42 | 1 |
| 42 | 14.19 going down | 34 / -2 | 80 / 98 | 55 toes+nose | 36 / 49 | 29 / 21 | 9 |
| 42 | 14.52 deepest | 30 / -19 | 62? / 89? | 87 toes+nose | - / 19 | 19? / 12? | 48 |
| 42 | 14.92 coming out | 40 / -6 | 131 / 91? | 52 toes+nose | 12 / -15 | 42 / 36 | 20 |
| 35 | 70.30 low | 32 / 11 | 133 / 92 | 35 toes | 53 / 67 | 33 / 28 | -12 |
| 35 | 70.70 deepest | 38 / -22 | 126 / 97 | 60 toes | 37 / 53 | 47 / 28 | 36 |
| 35 | 70.97 coming out | 43 / -18 | 120 / 135 | 43 toes+nose | 51 / 41 | 45? / 73 | 16 |
| 39 | 300.11 before | 43 / -5 | 121 / 111 | 31 toes+nose | 69 / 47? | 40 / 54? | 25 |
| 39 | 300.57 deepest | 39 / -22 | 99 / 118 | 61 toes+tail | 66 / 61 | 36 / 69 | 42 |
| 39 | 301.11 nose at the lip | 11 / 12 | 70 / 74 | 11 toes | 15 / -4 | 16 / 35 | -15 |
| 39 | 301.31 round | 15 / 14 | 74? / 84 | 20 toes | 40 / 9 | 50 / 44 | -18 |
| 40 | 253.31 starting | 33 / 22 | 139 / 141 | 21 nose | 12 / 19 | 36? / 59? | -6 |
| 40 | 253.56 deepest | 29 / 23 | 143 / 121 | 19 toes | 19 / 43 | 65 / 53 | -22 |
| 40 | 253.81 board round | 39 / -1 | 106 / 112 | 39 toes | 89 / 89 | 52? / 45? | 8? |
| 40 | 254.06 thrown back | 43 / -24 | 119 / 133 | 47 toes+nose | 130 / 75 | 40 / 69 | 38 |
| 40 | 254.31 tall | 47 / -13 | 159 / 162 | 31 nose | 53 / 15 | 51 / 70 | 6 |
| 38 | 24.94 before | 39 / -14 | 125? / 93 | 50 toes+tail | 56 / 38 | 49 / 48 | 17 |
| 38 | 25.34 low | 5 / 35 | 158 / 98 | 14 heels | 49 / 10 | 0 / 60 | -61? |
| 38 | 25.48 deepest | 4 / 40 | 151 / 114 | 27 heels | 42 / 5 | -5 / 54 | -70? |
| 38 | 25.74 coming up | 20 / 32 | 140? / 136 | 45 heels+nose | 37 / 16 | 6 / 66 | -54 |
| 41 | 16.19 before | 36 / -8 | 113? / 73 | 45 toes+nose | 50 / 6 | 49 / 45 | 20 |
| 41 | 16.77 deepest | 1 / 42 | 153? / 120? | 12 heels | 82 / 54 | 19 / 15 | -75? |
| 41 | 17.10 round | 8 / 39 | 153? / 125 | 15 heels | 54 / 43 | 16 / 15? | -61? |
| 49 | 0.00 nose at the lip | 13 / 25 | 170? / 173? | 9 - | 42 / 6 | 30 / 45 | -26 |
| 49 | 0.13 lowest | 8 / 29 | 118 / 102? | 10 - | 51 / 18 | 16 / 46 | -46 |
| 49 | 0.27 round | 13 / 19 | 76 / 85? | 16 nose | 73 / 41 | 24 / 47 | -35 |
| 49 | 0.60 landing | 38 / 1 | 115? / 100? | 36 toes+nose | 52 / 33 | 34 / 37? | 3 |

43 down, up, down. 42, 35 and 39 (300 s) turns toward the toes. 39 (301 s) top turn. 40, 38 and 41 turns toward the heels: quick, deep, and nearly sitting. 49 the Snap.

## Turns toward the heels

- **The hips go out and down, the trunk stays up.** At the deepest the hips are 23 % (40) to 42 % (41) outside the rail. The trunk leans only 12 to 27 degrees toward the heels in 38 and 41, and 19 toward the toes in 40. The board rolls 22 degrees in 40, about 70 in 38 and 41.
- **The front leg is the long one:** 143 to 153 degrees, against 114 to 121 for the rear one.
- **Hands.** 38: front one down to the water, rear one straight up. 41: both low and wide. 40: both at chest height.
- **Who turns first** (half-way times). 40: the chest 0.18 s before the board going in, 0.20 s before it coming back. 38: the head 0.15 s before the board, the chest with it. 41 and the Snap: the board 0.15 s before the chest; it swings round under the body.

## Turns toward the toes

- **The rear arm is not decided by the lean or the hips.** 35 hangs it to the water (hand at 23 to 28 %), 39 throws it up (69 %), with the same trunk (60 and 61 degrees) and hips (38 and 39 %). What differs is the chest: turned 37 degrees from the nose in 35, 66 in 39. One clip each, so a hint and no rule.
- 42 folds deepest (trunk 87 degrees, hips 30 %); its rear hand swings out behind.
- 42: hips and front knee are half way down 0.1 s before the board's roll.

## Down, up, down (43)

- First down: knees, hips and front hand go together (half way 0.20 to 0.28 s, done at 0.5 s). The trunk's fold and the chest's turn to the toes end 0.1 s later. Up: all together, in about 0.2 s.
- Second down: a squat. The hips drop twice as deep and the trunk folds no further. The rear arm shoots out behind at the very end.
- Tall is never straight: knees 116 to 134 degrees.
- A smooth fit blurs a start. Take starts from TIMING.md, sizes and half-ways from here.

## How good

| Test | Result |
| --- | --- |
| The clips' own poses with 1.5 % error put on the points, fitted again (8 clips, 4 rounds each) | half the angles within 2 to 4 degrees, 9 in 10 within 7 to 14; places: half within 1 to 2.3 % of height |
| Three of today's drawn rides (90 pictures; an earlier state of the solver, running again now), whose trunk bends sideways as no person's does | half within 4 to 8 degrees, 9 in 10 within 19 to 25 |
| Clip 43 against the first two readers: hips, trunk, head, front hand | same curve, match 0.91 to 0.98 |

The first test can't show a fault in the solver's own rules.

**What one view can't tell**
- **43: how far the trunk leans over the toes.** Seen from behind. Without two aids (what the pictures show, and "hips fold as knees bend") the fit leaned it up to 23 degrees back. Its board's heading was chosen by the wave.
- **Where the chest and head face** was helped by the reader's notes in every clip.
- **Parts nobody could see:** 42's legs from 14.4 to 14.85 s and hips after 15.05 s; 38's board from 25.2 to 25.55 s; 41's board from 16.8 to 17.1 s; the Snap's rear leg nearly throughout, and its legs and board from 0.6 s; 39's legs after 301.6 s.
- **A flat trunk has no turn.** Above about 70 degrees from upright leave out "chest from nose" and "trunk to nose".
- Fingers, palms and wrists are not measured.

## Use

`turns` are the bones against their parents, as `Bone.quaternion` takes them; `hips` is the hips bone in the board's levelled heading frame. Don't copy a part whose `sure` is 0. Take the body against the board and the times, not the board's heading: that is their wave's. `stickFigure` in `tools/pose-stick.ts` draws the clip's surfer for the film; `tools/pose-lead.mjs` and `tools/pose-timing.mjs` print the leads and times above.
