# Where the speed of the low turn goes, and what would keep it

Claude (Opus 5.6), 2026-12-30, branch `claude/low-turn-speed` first on top of the turning rule (`claude/turn-force`, 8eb8c7b65), since the trial of `?letGo=up` on the joined code (`claude/top-turn`, 3eca570e2).

The owner asked: "What about the compress into the bottom turn losing speed and causing to fall into the wave is this or will this be addressed", and the evening before: "the surfer compesses turns and loses his speed and almost bumps into the wave intead of gliding to the top of the wave. Is it because is still in compress? Is it because it loses speed and momentum?"

Everything here is ridden on recorded seas, on the bench: Big waves (sea 1 wave 5, sea 2 wave 6) and Medium (sea 1 wave 4, sea 2 wave 6); the trial of `?letGo=up` on four more. The surfer paddles in once for each set of switches and every hand goes on from a copy at the pop-up. "Today" is the owner's game. "Rule" is the turning rule, which is not in their game; in parts A, A2 and B and for the sole it is the rule as it stands on this branch (8eb8c7b65). This branch doesn't know `comeUp=across`, so there the rule rides without the quick way up out of a lean. That changes nothing for the hands that keep the stance held (36 of the 55); the ones that let it go first (16) or throw the stick (3) are not the version the owner has open (4a01d59ab). Speeds are km/h; each number says whether it is over the ground or through the water.

## The answers

1. **It is lost speed, not the crouch itself.** From the stick to the wall the board loses 4 to 7 km/h through the water on Medium and 12 to 23 on Big. No part of the body brakes in Crouch or Mid. In Low the hand in the water takes 2 km/h on Medium and about 1 on Big.
2. **The brake is the water's pressure under the bottom.** It takes 15 to 24 km/h over the turn; skin friction takes 4 to 9 and the fins 1 to 4. In the last second before the wall it takes 7 to 11. It grows with the load on the feet and with how far the nose stands up.
3. **The board lies on the water as real boards do.** At each of four phases our nose-up angle is inside what the owner's clips show. So a board lying wrong is not the cause.
4. **The turn is too weak while the board is fast.** At 11 to 13.5 m/s the lean stands at 25 to 34 degrees where 37 to 50 is asked, and the pull is 0.3 to 0.7 g. So the board goes far out in front (13 to 15 m on Big), comes back slowly, and is slow by the time the wall is there.
5. **On paper a turn of 1.0 g would bring 10 to 11 km/h more at the wall on Big and 2 to 3 on Medium** (over the ground, 3 m from the crest). No other lever inside the turn comes near on Big.
6. **Nothing that was ridden reaches the passing line** (4 km/h more over the ground at 3 m from the crest, no more falls). The nearest is the quick way up on every let-go of the stick (`?letGo=up`, off): 1 km/h more, fewer falls after it, but about 5 degrees less turn after the let-go. The owner ruled on 2 December 2026 that this turn counts, so the switch stays off until they say otherwise.

## A. The energy book

The book follows the speed through the water step by step and names each force's share (`tools/book.py`). Its rest is 0.0 km/h.

### From the stick until 3 m from the crest, or the nearest place reached

km/h through the water, middle over the different rides (`tools/parts.py`). C is Crouch, L Low, M Mid (much like C, so only one row of it is shown).

| wave | game | stance | rides | slope of the water | flow | pressure | skin | fins | hand | shins | legs | in all |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Big 1 | today | C | 21 | +0.7 | +10.1 | -17.7 | -7.1 | -3.5 | 0 | 0 | +0.2 | -17.2 |
| Big 1 | today | L | 16 | +7.8 | +11.3 | -17.0 | -7.1 | -3.5 | -1.2 | 0 | +0.3 | -11.8 |
| Big 1 | today | M | 13 | -0.5 | +9.9 | -19.0 | -7.8 | -3.7 | 0 | -0.7 | -0.6 | -18.5 |
| Big 1 | rule | C | 17 | +4.8 | +9.8 | -20.1 | -7.3 | -3.5 | 0 | -1.0 | -1.1 | -18.1 |
| Big 1 | rule | L | 21 | +1.3 | +10.7 | -19.8 | -7.3 | -3.4 | -0.7 | -2.6 | -0.9 | -22.5 |
| Big 2 | today | C | 21 | +7.4 | +14.2 | -21.3 | -8.0 | -4.1 | 0 | 0 | +0.6 | -15.3 |
| Big 2 | today | L | 12 | +8.2 | +13.9 | -21.5 | -8.0 | -4.0 | -0.5 | 0 | -0.2 | -14.1 |
| Big 2 | rule | C | 15 | +8.4 | +14.2 | -22.2 | -7.9 | -4.0 | 0 | 0 | -1.3 | -13.1 |
| Big 2 | rule | L | 21 | +5.3 | +14.9 | -24.3 | -7.7 | -3.8 | -0.7 | -1.8 | -1.2 | -16.9 |
| Medium 1 | today | C | 21 | +9.2 | +9.0 | -17.3 | -5.5 | -2.1 | 0 | 0 | +2.5 | -3.6 |
| Medium 1 | today | L | 21 | +9.4 | +9.2 | -17.3 | -5.7 | -2.1 | -1.8 | -0.1 | +1.7 | -7.1 |
| Medium 1 | rule | C | 21 | +8.0 | +8.3 | -16.8 | -4.7 | -1.7 | 0 | 0 | +0.6 | -5.0 |
| Medium 1 | rule | L | 21 | +9.7 | +8.4 | -17.4 | -4.6 | -1.8 | -2.5 | 0 | +0.5 | -6.8 |
| Medium 2 | today | C | 21 | +9.7 | +5.9 | -16.0 | -4.9 | -1.7 | 0 | 0 | +1.6 | -4.3 |
| Medium 2 | today | L | 21 | +10.6 | +5.6 | -16.0 | -5.0 | -1.8 | -2.4 | 0 | +1.1 | -6.1 |
| Medium 2 | rule | C | 21 | +8.8 | +5.3 | -15.4 | -4.0 | -1.3 | 0 | 0 | +1.1 | -5.4 |
| Medium 2 | rule | L | 21 | +10.7 | +5.0 | -15.7 | -3.7 | -1.2 | -2.2 | 0 | -0.5 | -5.6 |

Arms, trunk and rails take 0.1 at most. The shins count where the board is already slow and deep at the wall.

### The last second before the wall

Through the water (`tools/arrival.py`); the wave's own frame shows whether the climb is the brake.

| wave | game | speed | slope | flow | pressure | skin | fins | legs | climb, J/kg | water on the hull, wave's frame, J/kg |
|---|---|---|---|---|---|---|---|---|---|---|
| Big 1 | today | 31 to 18 | -3.0 | +2.6 | -9.1 | -1.6 | -0.5 | -0.5 | 8 | +31 |
| Big 1 | rule | 30 to 12 | -3.1 | +3.6 | -10.7 | -1.5 | -0.5 | -1.0 | 8 | +19 |
| Big 2 | today | 31 to 20 | -2.8 | +3.9 | -9.3 | -1.7 | -0.5 | +0.1 | 12 | +29 |
| Big 2 | rule | 31 to 14 | -3.7 | +5.1 | -10.3 | -1.6 | -0.5 | -1.2 | 13 | +16 |
| Medium 1 | today | 30 to 21 | -1.2 | +2.0 | -8.1 | -1.6 | -0.5 | +0.5 | 12 | +33 |
| Medium 1 | rule | 31 to 21 | -1.1 | +1.9 | -8.6 | -1.7 | -0.5 | -0.6 | 12 | +36 |
| Medium 2 | today | 28 to 19 | 0.0 | +0.6 | -7.2 | -1.5 | -0.4 | +0.4 | 10 | +28 |
| Medium 2 | rule | 29 to 18 | -0.1 | +0.5 | -7.8 | -1.4 | -0.4 | -1.3 | 9 | +29 |

The climb is not the brake: in the wave's own frame what the water does on the hull is 1.2 to 3.7 times what the climb costs.

### What the pressure's share goes with

Over 988 different rides on the four waves the loss in the last second goes with the load on the feet and with the nose-up angle, not with how far the nose swings. The pressure's drag as a share of its lift follows the tangent of the nose-up angle (slope 0.85, correlation 0.89). A flat plate glides best at about 4 degrees nose-up.

### How the board lies, beside the owner's clips

The clips were read blind, by eye, with errors of about 5 degrees: 27 frames of four low turns in three of the owner's clips. Ours is `tools/lies.py`, the middles over the four waves, both games.

| phase | nose up on the water, clips | ours, Big | ours, Medium | ours, speed through the water |
|---|---|---|---|---|
| going in | 2 to 10 | 5 to 6 | 5 | 39 to 44 Big, 28 to 32 Medium |
| deepest lean | 1 to 11 | 7 to 9 | 7 | 31 to 35, 31 to 34 |
| nose coming up | 7 to 18 | 9 to 11 | 8 to 9 | 25 to 28, 24 to 27 |
| leaving for the wall | 10 to 14 | 10 to 15 | 8 to 10 | 21 to 24, 21 to 25 |

How far from the tail the bottom is wet, as a share of the board's length, from the middle line to the low rail (`tools/lies.py`, Big 1 and 2 and Medium 1, both games):

| phase | clips | ours, Big | ours, Medium 1 |
|---|---|---|---|
| going in | 0.45 to 0.60 | 0.45 to 0.62 | 0.50 to 0.63 |
| deepest lean | 0.65 to 0.73 | 0.41 to 0.66 | 0.51 to 0.70 |
| nose coming up | 0.65 to 0.75 | 0.54 to 0.65 | 0.62 to 0.80 |
| leaving for the wall | 0.55 to 0.70 | 0.70 to 0.79 | 0.79 to 0.89 |

On the way to the wall the board lies longer in the water than in the clips, because it is slower there (13 to 16 km/h through the water on Big) and stands on the face. In the deepest lean on Big it lies a little shorter.

### What holds the lean while the board is fast

Steps with the stick out (`tools/binds.py`), 11 to 13.5 m/s through the water: the lean stands at 25 to 34 degrees, asked are 37 to 50. The feet press 100 to 110 mm from the middle line toward the wave; over 100 mm in 47 to 78 % of the steps, over 125 mm in 0 to 9 %, at the sole's edge (130 mm) in 0 to 5 %. So the plan's own margin (`PRESS_FREE` 100 mm, `PRESS_FULL` 125 mm in `waterPicture.ts`) stops the lean before the sole does. The ankle is not at its range.

The press grows from 64 mm at 7 to 8 m/s to 108 at 12 to 13.5 at the same roll of the board, while the wet part of the bottom shrinks from 0.28 to 0.20 m². The likely reason (reckoned, not proved): a fast board rides on a strip near its low rail, so the water's push lies further out, and the feet must follow it there.

## A2. Why they fall into the wave

`tools/face.py`: the moment the face arrives (the water under the board rises 12 degrees toward the wave, after the furthest place), 55 hands, every different ride.

| wave | game | rides that meet the face | metres to the crest | km/h through the water | lean into the turn then | down within 0.8 s | of them toward the wave | reach 3 m |
|---|---|---|---|---|---|---|---|---|
| Big 1 | today | 49 | 7.5 | 26 | 37 | 48 | 47 | 2 |
| Big 1 | rule | 46 | 7.4 | 23 | 29 | 44 | 44 | 1 |
| Big 2 | today | 38 | 7.4 | 26 | 34 | 36 | 36 | 4 |
| Big 2 | rule | 39 | 7.4 | 26 | 28 | 38 | 38 | 1 |
| Medium 1 | today | 50 | 5.9 | 25 | 35 | 44 | 44 | 34 |
| Medium 1 | rule | 51 | 6.1 | 27 | 36 | 44 | 44 | 33 |
| Medium 2 | today | 52 | 5.4 | 24 | 35 | 48 | 48 | 34 |
| Medium 2 | rule | 53 | 5.5 | 24 | 33 | 43 | 43 | 39 |

345 of 378 rides are down within 0.8 s of the face, 344 of them toward the wave. The surfer still leans about 30 degrees into the turn when the face arrives. The face tilts the board back under them, so its push no longer holds the lean, and they fall into the wave.

The lean at that moment decides a good part of it. Today's game, reaching 3 m: on Big 6 of 21 with a lean under 15 degrees and 0 of 66 with more; on Medium all 16 under 25 degrees, 79 % at 25 to 35 and 49 % above.

**The lean stays in after the stick is let go.** One ride followed step by step (Big 1, today, Crouch, three quarters of the stick, let go with the nose 10 degrees below along the wave): the stick is back at 3.38 s, the lean is 40 degrees then and still 27 at 3.78 s when the face comes; the nose runs on by 70 degrees, the load rises to 2.2 and the speed falls from 28 to 10 km/h.

**So the moment of letting go counts.** The same hands by where the nose is as the stick goes back (from above, minus is toward the beach), highest share of the wave, middle of 24 rides each:

| let go at | Big today | Big rule | Medium today | Medium rule | lean when the face arrives, today, Big / Medium |
|---|---|---|---|---|---|
| -30 degrees | 0.53 | 0.49 | 0.92 | 0.94 | 7 / 23 |
| -10 degrees | 0.40 | 0.37 | 0.70 | 0.75 | 35 / 38 |
| +10 degrees | 0.29 | 0.33 | 0.54 | 0.71 | 41 / 39 |

This is no tip for the player yet: four waves, and none of them fresh.

## The trial: a stick let go ends the turn (`?letGo=up`, off by default)

Today the surfer comes up out of a lean the quick way only when stick and stance are let go together (`comeUp=quick`), or when the stick is thrown over (`across`). With this switch the stick alone does it, whatever stance is held (`src/physics/stickHome.ts`): home from 0.4 within 0.1 s, held there for 0.03 s, the body leaning more than 20 degrees; it ends at 12. A stick that is eased home changes nothing. Without the switch no object is made; online rooms never get it. Off, the rides are those of 3eca570e2 bit by bit (64 of 64: 16 hands in both games on Big 2 wave 6 and Medium 1 wave 4).

Ridden on eight recorded waves: Big 1 wave 5, Big 2 waves 6 and 8, Big 3 wave 2, Medium 1 wave 4, Medium 2 waves 6 and 8, Medium 3 wave 3. Four of them were fresh: Big 2 wave 8, Big 3 wave 2, Medium 2 wave 8 and Medium 3 wave 3. Stick out 0.5 s after the stand, full or three quarters, let go alone with the nose 65, 55, 40, 30 or 20 degrees below along the wave, the stance kept (Crouch, Low, Mid). The same ride with and without the switch; every different pair once (`tools/letgo.py`).

| | today's game, 186 pairs | with the turning rule, 181 pairs |
|---|---|---|
| nose 0.5 s after the let-go | -10 to -14 degrees (5.3 less round) | -9 to -14 (5.3 less) |
| lean 0.5 s after the let-go | 23 to 8 degrees | 23 to 10 |
| rides back at 6 m from the crest | 163 to 160 | 155 to 152 |
| speed there, in the same pairs, over the ground / through the water | -0.6 / -0.8 km/h | -0.3 / -0.5 |
| rides that reach 3 m | 93 to 88 | 97 to 95 |
| speed there | +1.0 / -0.1 km/h | +0.9 / +0.2 |
| rides that reach 1 m | 43 to 44 | 47 to 48 |
| speed there | +1.5 / -0.2 km/h | +2.1 / 0.0 |
| highest share of the wave, middle of the changes | 0.00 | 0.00 |
| down within 0.8 s after the face arrives | 95 to 84 | 84 to 69 |
| down by 4 s after the stand | 54 to 44 | 83 to 61 |
| down by 5 s, Big | 45 to 40 of 86 | 45 to 41 of 83 |
| down by 5 s, Medium | 62 to 49 of 100 | 64 to 55 of 98 |

By the angle of the let-go, both games together count 80 pairs each:

| let go at | less round after 0.5 s, today / rule | reach 3 m | reach 1 m | down by 5 s | share, today / rule |
|---|---|---|---|---|---|
| -65 | 5.4 / 5.3 | 26 to 20 | 11 to 5 | 24 to 21 | -0.02 / -0.02 |
| -55 | 5.6 / 5.5 | 37 to 23 | 25 to 10 | 31 to 25 | -0.09 / -0.05 |
| -40 | 5.4 / 5.3 | 49 to 52 | 29 to 38 | 54 to 42 | 0.00 / 0.00 |
| -30 | 5.6 / 5.2 | 45 to 47 | 17 to 28 | 65 to 58 | 0.00 / 0.00 |
| -20 | 4.3 / 3.7 | 37 to 44 | 11 to 14 | 71 to 68 | +0.03 / 0.00 |

- **Let go early (65 or 55 below) it costs height, let go later it helps.** A player who holds the stick a little longer gets the same line back: at the same direction 0.5 s after the let-go (`tools/heading.py`) the rides on Medium last longer in today's game between 30 and 0 degrees below, and on Big there is no clear difference. With the rule the gain at the same direction is smaller.
- **A turn held with the same stick is the same ride**, bit for bit up to the let-go.
- **Stick eased home:** 32 of 32 pairs the same bit by bit. **Stick thrown over:** the same until the stick goes home from the other side, which then is a let-go too (42 of 64 the same to the end). **Stick and stance together:** has the quick way today already, nothing changes.
- **Why it is no more than that** (a reading, not proved): the speed is lost before the let-go, in the turn itself, and nothing here brings it back. And with a let-go at 30 or 20 below the face comes so soon that the body still leans 9 to 24 degrees into the turn, where it leaned 15 to 30.

**It cuts what the owner counts as turn.** Their ruling of 2 December 2026 in the consult log: the turn after the stick is let go counts ("Yes, it counts"), and a way out that cuts it to save falls fails, however many falls it saves. An earlier try (3.8k) was dropped for 1.9 degrees. The turning rule of 29 December 2026 ("the stick sets the turn") may say something else. That is a question for the owner.

## B. On paper

A point on the wave with the measured shape, the board's measured drag and a given pull (`tools/paper.py`, `tools/levers.py`). The start is matched to the ridden path: 0.5 g reached in 0.8 s on Big, 0.75 g in 0.8 s on Medium. Speed over the ground 3 m from the crest, middle over seven ways to leave the turn.

| lever | Big 1 | Big 2 | Medium 1 | Medium 2 |
|---|---|---|---|---|
| today | 14 | 14 | 18 | 17 |
| stick at 0.1 s, not 0.5 s | +3 | +3 | +3 | +2 |
| way into the turn 0.4 s, not 0.8 s | +1 | +1 | +1 | +1 |
| pull +0.2 g | +4 | +6 | +2 | +1 |
| pull 1.0 g | +11 | +11 | +3 | +2 |
| pull 1.4 g | +13 | +15 | +6 | +3 |
| stand 15 degrees off straight down | +5 | +3 | +3 | +2 |
| stand 30 degrees off straight down | +11 | +9 | +6 | +5 |
| pressure drag 20 % less when slow | +2 | +3 | +1 | +1 |
| pressure drag 30 % less when slow | +3 | +5 | +2 | +1 |
| 0.1 s and +0.2 g | +8 | +8 | +4 | +2 |
| a real surfer's turn: 1.41 g in 0.3 s | +18 | +17 | +3 | +3 |

So the wave itself doesn't forbid it: on Big a real turn would reach the wall with 31 to 32 km/h instead of 14. The take-off and the start stay as they are; the two rows about them are only there to compare.

## What was closed on the way

- **The stick earlier (0.1 s after the stand).** At 6 m from the crest +4 to +8 km/h over the ground on Big and +1 on Medium, but more falls on Big (today, down before the stick comes back, of 13 pairs: Big 1 three quarters of the stick 3 by 4 s with the stick at 0.5 s, 8 at 0.1 s; Big 2 full stick 5 and 8). No tip.
- **The weight forward once the board is flat and slow.** The one arm that moved the weight (57 mm) lowered the nose by 1.6 degrees and gave 0.8 km/h. Scaled to the best angle that is about 2.5 km/h.
- **The sole's reach, and our own margin before it** (`tools/reach.py`, 8 hands each on Big 1 and Medium 1, against the same hand without the change). With the rule, 150 mm instead of 130 on the inside and 1.1 g allowed at speed: on Big 10 degrees more lean and 0.27 g more pull 1.5 s after the stick, but only 1.7 km/h more over the ground at 6 m, and rides that fall before they are back at 6 m go from 1 to 3 of 8. On Medium 0.0 km/h at 6 m and 0.7 at 3 m. 170 mm: 2.1 and 0.0. The shorter side (150 inside, 110 outside) rides like 150 / 130 to the last printed digit. The margin 5 mm further out alone, or 1.1 g alone: 0 to 0.2 km/h. In today's game none of it changes anything. The extra falls are to the inside: the lean runs on past 45 degrees while the board's roll stays near 30 and the load drops.
- **The weight forward while the stick is out and the board is fast** (10 and 20 cm): -0.6 to +1.1 km/h at 6 m, no gain in height, one to two more falls by 4 s on Medium today.
- **The weight forward as a cure at all.** The board already lies as in the clips.

## How to repeat it

`tools/ride.ts` is bundled with the project's `rolldown` and run with `SEA` (a folder of a recorded sea), `PLANS` (a list of hands), `ARMS`, `WAVES` and `OUT`. The readers take `BOOK_RUNS`, the folder with the runs.

## What was not checked

- No ride by hand, and no film: everything is the bench's own hands, stick out 0.5 s after the stand.
- The turn of 1.0 g and the real surfer's turn are on paper only. Nothing in the game reaches them yet.
- The frame price of `?letGo=up` was not measured; it is a few comparisons for each step and no search.

## Lines of "How the Surfer Moves" that a change would make untrue

None while the switch is off. If the owner takes it: the item "Standing up out of a turn" (`comeUpStep()`: "Let go of the stick and of Compress or Crouch together") gets "or of the stick alone", and the line about the turn after letting go (version 36, 3.8k) gets the owner's new answer. The joined code (3eca570e2) moved the line numbers of `AttachedRider.ts`; the Snap's round lists those.
