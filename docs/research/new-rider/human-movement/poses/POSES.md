# Poses: the surfers of the owner's clips, as poses of our own surfer

23 December 2026. Claude (Opus 5.6). Clips 43 and 42 so far; 35, 40, 39, 49 and 41 follow. Seconds are the clip's own.

**What is here.** One table a movement (`<movement>-clip<n>.json`): at every picture the measures of the design, how far off each can be, how sure each part is, and the turn of every bone. One sheet a movement (`.jpg`): the clip's surfer as a stick figure, and ours in the same pose. All are regular; clip 43's surfer is goofy and is mirrored.

**How it was made.** People put points on the joints (about every 0.07 s). A solver (`tools/pose-solve.ts`) looks for the poses of our skeleton, on our board, that explain all points of a window at once. It keeps the feet on the deck, the joints in their limits, no part through another, and the movement smooth.

## How good

| Test | Result |
| --- | --- |
| A known pose back: the clip's own poses with 1.5 % error put on the points and the same points hidden (4 rounds each, 29 and 30 pictures) | angles: half within 3 degrees, 9 in 10 within 8 to 10; places: half within 1.4 to 2.2 % of body height |
| The same with three of today's drawn rides (90 pictures), whose trunk bends sideways as no person's does | half within 4 to 8 degrees, 9 in 10 within 19 to 25 |
| Clip 43 against the first two readers, who measured other marks: hips, trunk, head, front hand | same curve, match 0.91 to 0.98 (1 is perfect) |

**What one view can't tell**
- **Clip 43 is seen from behind, so how far the trunk leans over the toes is not measured by the points.** Without the two aids below they gave a trunk leaning up to 23 degrees back. The forward lean rests on the pictures (the back is seen from above) and on a rule: hips fold as knees bend. The errors in the table hold only for that choice. Its lean toward the nose is measured.
- **Clip 43's board heading** (toward or away from the lens) fits both ways. Taken: away going up the face, toward the lens going down.
- **Clip 42, 14.4 to 14.85 s:** board and spray hide the legs. Those legs are a bridge from both sides. After 15.05 the hips are guessed too low.
- **A flat trunk has no turn.** Above about 70 degrees from upright, use "trunk from upright"; "chest from nose" and "trunk to nose" jump there.
- Fingers, palms and a bent wrist are not measured.

## Clip 43: down, up, down

"Hand height" is in % of body height over the feet.

| Time, s | Hips height, % | Knees front / rear | Trunk from upright | Trunk to nose / to toes | Chest from nose | Hand height front / rear |
| --- | --- | --- | --- | --- | --- | --- |
| 3.62 tall | 43 | 116 / 118 | 26 | 3 / 26 | 56 | 49 / 61 |
| 4.02 going down | 32 | 79 / 74 | 44 | 33 / 36 | 73 | 22 / 38 |
| 4.28 low | 28 | 68 / 52 | 58 | 40 / 53 | 98 | 12 / 30 |
| 4.62 tall again | 44 | 134 / 124 | 43 | 23 / 40 | 74 | 37 / 48 |
| 5.15 lowest | 16 | 57 / 59 | 34 | 27 / 24 | 92 | 8 / 21 |
| 5.28 rear arm out | 14 | 55 / 64 | 36 | 28 / 27 | 102 | 6 / 35 |

Seconds at 10 / 50 / 90 % of the way:

| Part | Down 1 (from 3.61) | Up (from 4.21) | Down 2 (from 4.61) |
| --- | --- | --- | --- |
| Hips | .07 / .28 / .49 | .14 / .25 / .35 | .15 / .30 / .49 |
| Front knee | .04 / .20 / .50 | .15 / .27 / .37 | .09 / .21 / .34 |
| Trunk from upright | .07 / .35 / .60 | .18 / .29 / .39 | hardly moves |
| Chest turns (to the toes going down) | .24 / .43 / .62 | .18 / .29 / .42 | .23 / .39 / .64 |
| Front hand height | .06 / .25 / .53 | .15 / .26 / .36 | .13 / .29 / .49 |
| Rear hand out behind | - | - | .48 / .57 / .65 |

- **Going down is two things.** Knees, hips and front hand go together. The trunk's fold and the chest's turn end 0.1 s later.
- **Coming up everything goes together** in about 0.2 s, and never to straight legs: the knees reach 124 to 134 degrees.
- **The second down is a squat, not a fold.** The hips drop twice as deep, the trunk stays at 35 to 45 degrees.
- **In the first low the rear knee bends further than the front one** (52 against 68). The reader saw it turn in toward the front foot. In the second low they are alike, but there both are guessed.

## Clip 42: up, down, and into the turn

| Time, s | Hips height, % | Knees front / rear | Trunk from upright | Hand height front / rear | Board roll to toes |
| --- | --- | --- | --- | --- | --- |
| 13.32 low | 30 | 84 / 79 | 52 | 19 / 19 | 0 |
| 13.85 tall | 40 | 120 / 104 | 35 | 40 / 42 | 1 |
| 14.12 going down | 36 | 93 / 109 | 47 | 32 / 27 | 0 |
| 14.32 low | 30 | 57 / 90 | 73 | 24 / 9 | 29 |
| 14.52 bottom of the turn | 30 | 62 / 89 | 87 | 19 / 12 | 48 |
| 14.92 coming out | 40 | 131 / 91 | 52 | 42 / 36 | 20 |

- From 13.85 s, at 10 / 50 / 90 %: hips .13 / .31 / .47, front knee .12 / .30 / .43, both hands .12 / .32 / .5, trunk .18 / .38 / .55, **board .25 / .41 / .58**. So the body starts about 0.12 s before the board rolls. The readers' own call was 0.3 s (TIMING.md). A smooth fit blurs a start, so take starts from TIMING.md and sizes and half-ways from here.
- **The front knee closes more than the rear one:** 80 against 98 at 14.19 s, where both were seen. The rear knee after that is a guess.
- Coming out, from 14.51 s: rear arm first (.04 / .15 / .23), then hips (.05 / .18 / .32), then front knee and trunk (half way at .28 and .34), the board's roll with the trunk.
- Both hands hang in front of the front knee until the turn; the rear one then swings out behind, to shoulder height.

## Use

- `turns` are the bones against their parents, as `Bone.quaternion` takes them; `hips` is the hips bone in the board's levelled heading frame.
- `sure`: 2 seen, 1 less, 0 a guess. Don't copy a part where it is 0.
- The board in the clips is their wave's, not ours. Take the body against the board and the times, not the heading.
- `stickFigure` in `tools/pose-stick.ts` draws the clip's surfer for the film, from the same view as ours.
