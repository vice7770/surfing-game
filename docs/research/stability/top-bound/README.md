# The turn at the top, searched on today's board

Order "top-bound", 30 December 2026, by a Claude builder (Opus 5.6). Branch `claude/top-bound`, from `claude/wall-glide`. Nothing in `src/` changes and nothing goes into the game.

**The question.** Can a surfer on today's board, who comes to the steep wall the way today's rides already do, make the top turn of the owner's videos when the body's movement is found by a computer within the body's own limits? And which few things of that movement make it?

**A pass.** The nose, as the beach sees it, 45 degrees up or more (55 is the goal) at 0.6 of the wave's height or higher, with at least 0.35 of the body's weight on the feet; then 45 below level in both views, from the beach and from above, within half a second. Landing is no condition.

## Step 0: the bench and the arrivals

- Two rides of F3 and one of F4b (`../wall-glide/`, sections 23 and 24) ridden again: the same to the last digit. A turn of the new program (`tools/top.ts`) ridden by `flat.ts`: 234 steps, no number different. The same turn alone, among others, and ridden whole from the pop-up: the same ride.
- The new count (`tools/judge.ts`) beside the coordinator's `both-views.py` on 1,140 stored rides of four runs: 18 whole turns, no ride told differently.
- By the hand alone, no button, 9 of the 10 low turns come to the wall with the deck within 15 degrees. The tenth wave's came at 16: the same place with the stance let go after 1.4 s instead of 2.3 took its place. The usual start on Big 1, wave 1 (`climb1-d`) was found with the switches of the afternoon; with today's (`turnHold=free`) that hand comes to another part of the wave 4.9 s after the stand, where no wall stands: its place in step 2 took `climb5-b` on Big 2, wave 5.

## Step 1: the rule's own numbers, one arrival at a time

14,844 rides on the bench over recorded waves. No pass: no nose of 45 on loaded feet that also comes round. But **a turn that comes round in both views was found from every arrival with a wall**, where 1,052 rides of the day before had 16 in all.

| | arrival | stand to crest 4.5 m behind, s; closing, m/s | rides | whole | highest nose of a whole turn, deg at height | to 45 below, beach / both views, s | least load till level | neighbours of the best that are whole |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | b1-1 a45z175 b0.4 Low 1.4 | 2.67, 4.9 | 1500 | 88 | 27 at 0.62 | 0.25 / 0.25 | 0.87 | 3 of 20 |
| 2 | b1-1 a45z175 b0.8 Crouch 1.1 | 2.82, 4.9 | 1500 | 300 | 44 at 0.89 | 0.433 / 0.433 | 0.69 | 8 of 20 |
| 3 | b1-3 a45z175 b0.1 Crouch 2.0 | 3.40, 5.1 | 1344 | 48 | 28 at 0.45 | 0.283 / 0.283 | 0.87 | 5 of 11 |
| 4 | m1-3 a55z179 b1.2 Low 1.4 | 3.42, 2.5 | 1500 | 18 | 29 at 0.64 | 0.283 / 0.283 | 0.58 | 1 of 20 |
| 5 | m1-4 a50z170 b0.1 Crouch 1.4 | 2.32, 2.7 | 1500 | 221 | 38 at 0.62 | 0.35 / 0.35 | 0.45 | 0 of 20 |
| 6 | m1-4 a45z170 b0.1 Crouch 1.4 | 2.15, 3.9 | 1500 | 162 | 33 at 0.81 | 0.433 / 0.433 | 0.40 | 10 of 20 |
| 7 | m2-6 a50z179 b0.1 Low 1.4 | 2.43, 4.5 | 1500 | 152 | 29 at 0.66 | 0.333 / 0.333 | 0.44 | 5 of 20 |
| 8 | m2-10 a55z170 b0.4 Low 1.4 | 2.40, 4.3 | 1500 | 89 | 35 at 0.61 | 0.4 / 0.4 | 0.38 | 6 of 20 |
| 9 | SE5 climb5-a | 10.30, 5.2 | 1500 | 369 | 40 at 0.70 | 0.283 / 0.283 | 0.39 | 9 of 17 |
| 10 | GD climb1-d | 4.92, 3.1 | 1500 | 659 | 3 at 0.82 | 0.533 / 0.533 | 0.76 | 10 of 17 |

## Step 2: the free body, one arrival at a time

Every part of the body a number of its own each 0.075 s (shoulders, trunk, feet across and along, legs, a push of the hips; 97 numbers), begun from step 1's best turns and from December's four found ones, 3,970 rides an arrival. **The turn passes on 5 arrivals and 4 waves**: Big 1 wave 1 (two arrivals), Medium 1 wave 4, Medium 2 wave 10, Big 2 wave 5. The gate was 4 arrivals on 3 waves.

| | arrival | rides | whole | pass | the best pass: nose at height | 45 below in both views, s | least load till level | hips up, quickest, m/s | of 13 close rides whole / pass |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | b1-1 a45z175 b0.4 Low 1.4 | 3966 | 681 | 22 | 47 at 0.64 | 0.28 | 0.80 | 2.7 | 3 / 3 |
| 2 | b1-1 a45z175 b0.8 Crouch 1.1 | 3968 | 1937 | 544 | 48 at 0.96 | 0.35 | 0.39 | 1.7 | 4 / 4 |
| 5 | m1-4 a50z170 b0.1 Crouch 1.4 | 3967 | 652 | 8 | 47 at 0.69 | 0.32 | 0.39 | | 6 / 4 |
| 8 | m2-10 a55z170 b0.4 Low 1.4 | 3968 | 742 | 79 | 50 at 0.81 | 0.35 | 0.38 | 1.8 | 5 / 3 |
| 9 | SE5 climb5-a | 3968 | 1169 | 103 | 50 at 0.80 | 0.30 | 0.38 | 2.7 | 5 / 2 |

Arrival 6 (nose 34, 384 rides) and `climb5-b` (nose 39 at 0.74, 96 rides) were only begun, 3, 4 and 7 not ridden: the gate was decided.

**These are single rides and not a skill yet.** The last column rides each turn thirteen times: as found, from a start 3 cm and 25 cm off along and across with the same keys, and with button and throw together 0.03 and 0.07 s sooner and later (whole ticks of 1/60 s). Three to eight of the thirteen stay whole. What breaks them: 0.03 s later, always; 25 cm, nearly always; 3 cm in one direction and not in the other. So from here on a turn is ranked by that share, and a search's last part is paid by the worst of three such rides.

## J: the balance judged later while the turn is on (the coordinator's test; written down 30 December, 23:32 UTC, before its rides)

The capture test ends a ride as soon as the capture point is past what the feet can still catch: a forecast. In the coordinator's ride in the running game one of these turns came round when that forecast had to stand for 0.3 s before it counted. So here, on the bench only (`tools/late.ts`; `tools/flat-late.diff` puts it into the wall test's own ride tool; nothing in `src/`): J0 as the game; J1 it counts after 0.15 s without a break; J2 after 0.3 s; J3 never while the wall's turn is on. All other tests stay, and once the turn is over the game's rule holds at once. One ride tells all four, since a verdict changes nothing of the ride before its end.

**Expected.** (1) The thirteen close rides of the best turns: whole in 4 of 13 under J0, 6 under J1, 7 under J2, 7 under J3: under the 8 that would take it further. The ends after the nose is level are the posture test's and stay. (2) The wall test's high throws: 3 of 100 under J2, because two thirds of them end by the capture test but most are pressed off sideways and do not come back. (3) Where the turn does not come round the surfer is held on for 0.15 to 0.2 s longer, in one ride of four with the hips or the chest under water. (4) The ordinary Snap has no wall's turn, so nothing can change.

**What came out (31 December, 01:18 UTC): a later verdict does not make the turn.** Not taken into step 3.

| | J0, as the game | J1, 0.15 s | J2, 0.3 s | J3, never while the turn is on |
| --- | --- | --- | --- | --- |
| free body, 9 turns, 13 close rides each: whole in both views, of 117 | 39 | 40 | 40 | 40 |
| three acts (step 1), 10 turns: whole, of 130 | 40 | 41 | 41 | 41 |
| the wall test's high throws, 299: whole in both views | 0 | 0 | 0 | 0 |
| of these the nose level again on loaded feet | 0 | 0 | 0 | 0 |

- Every turn stays far from 8 of 13; the best have 6. One more ride of the 247 comes round, from arrival 2, whose forecast stood for two ticks only.
- The capture test falls first in 101 of the 168 close rides that fail, but the posture test ends the same rides 0.15 to 0.3 s later (`balance posture`, `lost board posture`). Of the 299 high throws the nose comes level in 18 before a physical end, 0.67 s after its highest, with no weight on the feet. So there the forecast was right.
- What it costs: of the close rides that do not come round 89 are held on, 0.30 s in the middle under J2, 15 of them with hips or chest 5 cm or more under water. Of the high throws 180 are held on, 106 of them in the water.
- The high throws were drawn at random from 2,790 that ended before the nose was level (F1 to F5 have 2,869 different throws that went up 35 or more; 79 came level). 298 of the 299 end at the same moment as the stored rides. One of the 300 was lost with its trunk.
- The ordinary Snap has no `wallTurn` at all (`AttachedRider` makes it only for `snapMove=wall`), so the rule has nothing to act on; its 168 hands were therefore not ridden again.
- **Step by step.** Arrival 2, 3 cm to the side (comes round only under J1 to J3): 0.20 s after the highest nose the capture point is 22 cm past the edge with 18 cm to catch it. Two ticks later the test lets go, not because the point came back (it runs on to 1.3 m) but because the body's weight is over the feet again: the body has swung from 66 degrees back to 14. Arrival 1, 3 cm in (does not): at the same moment the point is 92 cm past with 26 to catch it, the body has swung from 71 degrees to one side to 36 on the other in 0.2 s, the hips are down to 20 cm over the water, and 0.15 s later the posture test ends it.
- So what ends the good turns is one movement: **the body whips over to the other side faster than the board comes round under it.** In the turns that hold, the body comes back to upright and stops there.

## Step 3b: steering back onto the found turn (the coordinator's idea; written down 31 December, 01:25 UTC, before its rides)

A found turn is a plan in time: an arrival 3 cm or 0.03 s off runs away from it. Here the body steers back onto it, on arrivals 1 and 8. `tools/steer.ts` rides, `tools/steer.py` learns:

1. 260 rides with a small random miss: the start up to 5 cm off along and in, button and throw up to 0.05 s, every part of the plan up to 3 degrees off for the whole turn, and a random correction every 0.05 s on top, so that the rides tell what a correction does.
2. For every 0.05 s of the turn a rule is fitted: what is off now (32 things: the board's lie, place, speed and spin, where the hips are over it and how they move, trunk, twist, legs, ankles, fold, the felt force) and the last three corrections give what is off 0.05 s later. A fifth of the rides at a time is held back to see how good the rule foretells.
3. From the moment the board is 45 below backwards a linear quadratic regulator makes the answers, with what was felt 0.1 s ago carried on to now by the same rules. The corrections go into the same six told numbers as before, so the body's paces and limits are the game's. Then 160 rides more under those answers, and again, three times; the best table is chosen on 60 rides like the training ones, not on the counted ones.
4. Counted strictly, both views: the 13 close rides of before, and 40 fresh ones up to 10 cm, 0.1 s and 5 degrees off.

**The coordinator's lines:** worth going on from 9 of 13 on both turns and 16 of 40; not worth it under 6 of 13 or 6 of 40.

**Expected:** 7 of 13 on arrival 1 and 8 on arrival 8, 8 of 40 fresh ones on each: between the lines. After the board has gone up on its edge a miss doubles in 0.1 s and a third of it cannot be foretold.

**What came out (31 December, 02:40 UTC): it helps near the found turn and not further off.** Whole in both views, as it stands and steered:

| | arrival 1 | arrival 8 |
| --- | --- | --- |
| the 13 close rides | 3, steered 6 (all 6 pass) | 5, steered 6 (all 6 pass) |
| 40 fresh ones, up to 10 cm, 0.1 s, 5 degrees | 4, steered 4 | 6, steered 8 |
| 60 like the training ones (the table was chosen on these) | 4, steered 18 | 17, steered 31 |
| not foretold of what is off 0.1 s later | 13 to 30 % | 12 to 28 % |
| a miss grows by itself in 0.1 s, on average over all directions | 1.0 to 2.1 times | 1.1 to 1.5 times |

So the upper lines are missed on both, and arrival 1 is under the lower one.

**What it can and cannot do.** It helps with misses up to 5 cm at the start, 0.05 s in the moments and 3 degrees in the plan together: 18 and 31 of 60 such rides stay whole, 4 and 17 without it. With misses up to 10 cm, 0.1 s and 5 degrees together it does nothing: 4 and 8 of 40, 4 and 6 without it. The rules foretell well enough, so this does not say that no body can do it.

**Two small runs to close it** (31 December, 04:31 UTC), both with senses that are not late, a thing no body has:

- Late senses are not what stops it. Arrival 1: 8 of the 13 close rides (6 with late senses), 1 of 40 fresh ones. Arrival 8: 4 of 13 and 2 of 40, worse than with late senses and worse than not steered: the table that looked best on the training rides (24 of 60) did not hold on others.
- One kind of miss at a time, at the large size, 40 rides each, as it stands and steered. The start alone: 4 and 28 on arrival 1, 18 and 4 on arrival 8. The moments alone: 3 and 15, 8 and 8. The plan alone: 4 and 7, 8 and 11. So on arrival 1 a wrong place is what steering mends best, and nothing holds on both arrivals.

The matter is closed here (the coordinator, 31 December).

**December's tries of this kind** (`../wall-turn/answers.ts`, `foresight.ts`, on the old hull and a test wall): a table made by moving everything a little to both sides held 21 of 30 arrivals that nobody held without it, but knew all without delay. New here: today's board and the real wall, the senses 0.1 s late, rules fitted from whole rides with ordinary misses instead of tiny pushes (no blow to be hidden from the body's memory), the misses in the player's moments, and the corrections given only through what the turn's rule can already tell the body.

## Step 3: one setting for many low turns (expectation written down 31 December, 02:56 UTC, before the count on fresh low turns)

The search: 12 low turns at once, 3 on each of 4 waves, the nose no more than 35 below the crest's line as the crest is 4.5 m behind the body, each with the button as told and one of three moments 0.03 s apart. It never saw the fresh ones: 100 other low turns, on six waves.

**Expected of 100 fresh low turns, button and throw as told:** the best rule 15 whole and 2 good, the free body 8 whole and 3 good, no pass or one. With the button 0.1 s sooner or later half of that. The coordinator's lines: 15 expected, under 5 not worth building.

**What came out (31 December, 04:53 UTC): 9 of 100, none of them good.** On the bench, 6 waves, every count in both views. Of 100 low turns: whole / good / pass, and the noses of the whole ones as told.

| setting, all found on the 12 low turns | as told | 0.1 s sooner | 0.1 s later | noses of the whole ones, deg at height |
| --- | --- | --- | --- | --- |
| best rule in three acts | 9 / 0 / 0 | 13 / 0 / 0 | 7 / 0 / 0 | 22 at 0.45, 18 at 0.31, 18 at 0.51, 15 at 0.21, 14 at 0.18, 13 at 0.34, 12 at 0.39, 11 at 0.30, 4 at 0.27 |
| the middle of that search | 9 / 0 / 0 | 11 / 0 / 0 | 7 / 0 / 0 | 20 at 0.43, 18 at 0.30, 17 at 0.49, 17 at 0.48, 15 at 0.20 and lower |
| best rule that waits for the wall | 7 / 0 / 0 | 2 / 0 / 0 | 4 / 0 / 0 | 29 at 0.48, 25 at 0.65, 25 at 0.50, 21 at 0.49, 18 at 0.60, 18 at 0.44, 0 at 0.18 |
| free body, most whole | 8 / 0 / 0 | 14 / 0 / 0 | 8 / 0 / 0 | 28 at 0.53, 27 at 0.28, 24 at 0.56, 21 at 0.17, 20 at 0.39, 20 at 0.33, 19 at 0.34, 11 at 0.47 |
| free body, most good | 7 / 1 / 0 | 4 / 0 / 0 | 2 / 1 / 0 | 38 at 0.58, 30 at 0.47, 25 at 0.46, 23 at 0.40, 23 at 0.45, 20 at 0.15, 13 at 0.47 |
| free body, middle | 7 / 0 / 0 | 4 / 0 / 0 | 3 / 0 / 0 | 34 at 0.67, 31 at 0.48, 29 at 0.47, 29 at 0.45, 28 at 0.28, 28 at 0.51, 23 at 0.22 |

- Fewer than expected (15 and 8), above the line of 5 for whole turns and at nothing for good ones: **one setting gives low, round turns and no top turns.** The search on the 12 had the same picture: 1.4 to 3.4 of 12 whole on average, 5 or 6 in the best single tries, good 0 to 2.
- The rule's best by wave: 1 of 12, 2 of 12, 2 of 22, 4 of 24, 0 of 15, 0 of 15. Of the 79 that point no more than 35 below the line: 8.
- Falls: with the best rule 97 of the 100 fall within 0.7 s of their highest nose (the bench stops a ride there), half of them within 0.23 s; the free body 90, the rule that waits 92. That is what ends the turn: 90 of the 100 never come level on loaded feet.
- 46 of the 100 come round under at least one of the 33 tries (11 settings, three moments each). So half of them can be turned, each by another movement.
- The first search of this step (another 12 low turns) was stopped: 4 of its 12 pointed 38 to 53 below the line and hardly ever came up.

## The found turns in the game's own running sea (written down 31 December, 02:56 UTC, before the first ride)

Seven files in `found/turns/` (`tools/turns.py` writes them): the sea, the start, the hand of the low turn, the moments of button and throw and the body's plan over time, in plain units. `tools/running.sh <address file> <out folder> [names]` rides them in the sea that the game runs itself, where the surfer pushes the water. The clock is the search's: the crest 4.5 m behind the body, read there from the low turn ridden alone.

**Expected:** the crest within 0.05 s of the bench's moment. As told, 2 of the 7 whole in both views; with the button and the throw also 0.03 and 0.07 s sooner or later, 4 of the 7 whole at one of the five moments. In the bench 3 to 8 of 13 close rides hold, and the running sea is a miss of its own.

**What came out (31 December, 04:05 UTC): two of the seven come round there, one of them good.** Three of 25 rides are whole, one is good, none is a pass. The two `climb5` turns on Big 2, wave 5 cannot be ridden there with these keys: after 8.7 s of riding the surfer falls, before the wall.

| turn, moment | highest nose, at height (bench) | ended by | s after the highest nose | nose then, beach / above | body from upright, + to the beach | light feet, s | 45 below in both views |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1, 0.07 s sooner | 45 at 0.57 (47) | posture | 0.25 | 13 / -12 | 151 | 0.25 | neither |
| 1, 0.03 s sooner | 48 at 0.62 (47) | posture | 0.23 | 18 / -8 | 148 | 0.23 | neither |
| 1, as told | 51 at 0.70 (47) | posture | 0.27 | 13 / 1 | 143 | 0.27 | neither |
| 1, 0.03 s later | 43 at 0.65 (47) | capture | 0.17 | 12 / -40 | -25 | 0.00 | neither |
| 1, 0.07 s later | 54 at 0.86 (47) | capture | 0.17 | 36 / -24 | -38 | 0.00 | neither |
| 2, 0.07 s sooner | 44 at 0.88 (47) | capture | 0.12 | 32 / -23 | 75 | 0.00 | neither |
| 2, 0.03 s sooner | 48 at 0.96 (47) | capture | 0.15 | 27 / -25 | 30 | 0.00 | neither |
| 2, as told | 31 at 0.56 (47) | capture | 0.02 | 34 / 12 | 46 | 0.00 | neither |
| 2, 0.03 s later | 45 at 0.99 (47) | capture | 0.00 | 45 / 5 | 35 | 0.00 | neither |
| 2, 0.07 s later | 41 at 0.84 (47) | capture | 0.00 | 41 / 11 | 28 | 0.00 | neither |
| 5, 0.07 s sooner | 29 at 0.40 (46) | posture | 0.32 | -78 / -79 | -42 | 0.17 | down in both views after 0.25 s, but only 0.29 on the feet on the way |
| 5, 0.03 s sooner | 42 at 0.60 (46) | posture | 0.30 | -60 / -60 | -29 | 0.13 | down in both views after 0.27 s, but only 0.24 on the feet on the way |
| 5, as told | 53 at 0.85 (46) | capture | 0.57 | -33 / -65 | 0 | 0.28 | round from above, not down for the beach |
| 5, 0.03 s later | 62 at 0.99 (46) | capture | 0.33 | -8 / -14 | 24 | 0.08 | neither |
| 5, 0.07 s later | 58 at 0.99 (46) | posture | 0.63 | -2 / -21 | -15 | 0.45 | neither |
| 6, 0.07 s sooner | 18 at 0.28 (33) | capture | 0.20 | -17 / -59 | -13 | 0.00 | round from above, not down for the beach |
| 6, 0.03 s sooner | 20 at 0.33 (33) | capture | 0.23 | -18 / -59 | -25 | 0.00 | round from above, not down for the beach |
| 6, as told | 24 at 0.47 (33) | posture | 0.38 | -164 / -122 | -44 | 0.15 | **whole**, 0.28 s |
| 6, 0.03 s later | 30 at 0.59 (33) | posture | 0.38 | -163 / -117 | -47 | 0.15 | **whole**, 0.30 s |
| 6, 0.07 s later | 35 at 0.78 (33) | posture | 0.47 | 143 / -105 | -75 | 0.25 | round from above, not down for the beach |
| 8, 0.07 s sooner | 51 at 0.85 (50) | posture | 0.22 | 15 / -9 | 136 | 0.23 | neither |
| 8, 0.03 s sooner | 41 at 0.73 (50) | posture | 0.60 | 152 / -126 | -160 | 0.32 | **whole and good**, 0.30 s |
| 8, as told | 42 at 0.84 (50) | capture | 0.38 | 131 / -97 | -66 | 0.17 | round from above, not down for the beach |
| 8, 0.03 s later | 45 at 0.96 (50) | posture | 0.47 | 111 / -104 | -91 | 0.30 | round from above, not down for the beach |
| 8, 0.07 s later | 44 at 0.95 (50) | capture | 0.00 | 44 / 16 | 40 | 0.00 | neither |

- **The height is there, the coming round is not.** 8 of the 25 reach 45 or more, 9 go higher than the same turn on the bench.
- How the 22 that are not whole end:
  - 8 fall by the balance (`capture`) 0 to 0.17 s after the highest nose, with loaded feet, the nose still 12 to 45 up: all five of turn 2, two of turn 1, one of turn 8.
  - 4 lose the feet at the highest nose (turn 1 as told and sooner, turn 8 at 0.07 s sooner): the body goes over toward the beach, 136 to 151 degrees from upright within a quarter of a second, the nose still 13 to 18 up.
  - 8 come round further, 6 of them to 59 or more below the crest's line from above, but not down for the beach.
  - 2 are 45 below in both views after 0.25 and 0.27 s (turn 5, sooner), but the feet carry only 0.24 and 0.29 of the weight on the way; the count asks for 0.35.
- **Why it differs from the bench.** The same hand stands up within 0.03 s of the bench's moment. Then the surfer pushes the water, which a recorded sea cannot know. At the button the board lies 16, 26, 12 and 38 cm from its bench place (turns 1, 2, 5, 8; `tools/apart.py`) and the crest comes 0.02 to 0.05 s sooner. On the bench 25 cm breaks nearly every found turn too.

## Why ordinary low turns do not come to where the found turns began (written down 31 December, 02:56 UTC, before the count)

Every upright low turn with a wall in front (313 on six waves) and the nine arrivals of the list above, all ridden by the hand alone. Read at the first tick at which the water under the board stands at 35 degrees.

**Expected:** the nose below the line separates best (the nine within 25, the middle one of the others at 26), the closing speed square to the wall next; the speed over the water, the height on the wave and the deck's roll little.

**What came out (31 December, 04:55 UTC). Two reads separate best, and the nose is not one of them: how steep the water in front stands, and how fast the board runs over the water.** `tools/why.py`, `tools/tells.py`; the nine on 7 waves, the others on 6.

1. **For most ordinary low turns the wall never comes under the board.** Water of 35 degrees under it: all of the nine, 9 of the search's twelve, 54 of the 100 fresh, 135 of all 305 others. The rest never stand on more than 26 (their middle). Of those 170, 103 fall within a second of the crest being 4.5 m behind, 67 go on and the steep part is not where they are.
2. As the wall comes, middle and in brackets the range of eight in ten:

| | the nine | the twelve | fresh | all others |
| --- | --- | --- | --- | --- |
| nose below the crest's line, deg | 7 (1 to 9) | 1 (-5 to 9) | 4 (-9 to 13) | 3 (-9 to 15) |
| speed over the water, m/s | 6.0 (4.7 to 7.0) | 4.8 (3.9 to 5.3) | 4.9 (3.4 to 6.4) | 4.8 (3.3 to 6.3) |
| crest closing square to the wall, m/s | 4.8 (3.6 to 6.0) | 4.9 (3.0 to 5.7) | 4.5 (3.2 to 6.2) | 4.4 (2.8 to 6.2) |
| height on the wave, 1 the crest | 0.32 (0.28 to 0.40) | 0.36 (0.30 to 0.46) | 0.35 (0.24 to 0.56) | 0.38 (0.27 to 0.55) |
| deck laid over to the wave against the wall, deg | 64 (51 to 76) | 61 (52 to 72) | 68 (50 to 81) | 67 (50 to 81) |

3. No single read of these shuts the others out: the range of the nine holds 73 (nose), 91 (speed), 78 (closing), 83 (height) and 120 (roll) of the 135. 26 of them, on 5 waves, stand inside all five ranges at once. Of all pairs of one of the nine and one other, the nine is the faster in 77 of 100; the other four reads give 34 to 62.
4. **Checked on the 100 fresh ones, where the outcome is known** (46 were brought round by at least one try). The steepest water in front within 0.7 s of the crest being 4.5 m behind: middle 68 degrees for those that turn, 58 for the others, the higher one is the turned one in 79 of 100 pairs. The speed over the water at that moment: 5.5 against 4.8 m/s, 67 of 100. The nose below the line, the closing speed, the deck and the load say little (38, 48, 43, 49). Both together, split at their middles:

| 100 fresh low turns | faster than 5.1 m/s | slower |
| --- | --- | --- |
| water in front steeper than 62 degrees | 22 of 28 can be turned, 134 of 924 rides whole | 13 of 22, 47 of 726 |
| less steep | 9 of 22, 25 of 726 | 2 of 28, 8 of 924 |

Of the nine, 4 stand in the first field, 5 in the two beside it, none in the last. Of all 305 others 78 stand in the first. My expectation was wrong: I had named the nose.

What this cannot say: the nine were picked by hand from rides that had looked good, and "can be turned" means by one of 33 tries, not by the best movement for that low turn.

## On paper: a search that is paid for the share of the near starts (nothing ridden; the coordinator asked, 31 December)

The found turns were searched for one start each; 3 to 8 of 13 close rides hold. The idea: each candidate rides all 13, the score is the share, and beside the plan stand constant gains on what the surfer feels.

**Price.** A ride of a turn costs 0.55 to 0.65 s on one place (3,968 rides in 2,200 to 2,700 s, four or five side by side). A generation of 20 candidates on 13 starts is 260 rides: about 2.7 minutes on one place, 40 s on four. 100 generations are 26,000 rides, about 4.5 hours on one place or 1.2 hours on four, for one arrival. With about 130 free numbers 100 generations only mend a turn that is there; a search from nothing would take several times that.

**What I expect:** 8 to 10 of the 13 it is paid for, 5 to 7 of 13 new ones as close, 2 or 3 of 10 in the running sea.

**What I would do differently:**

1. **New small misses in every generation, the same for all its candidates, and 40 others at the end that no search saw.** In 3b the table that was best on 60 training rides (24 whole) held 2 of 40 others. Thirteen fixed starts would be learned by heart.
2. **Paid by the mean of the capped cost and only then by the share.** From 3 of 13 the count alone is too coarse to climb.
3. **The misses of the running sea and not mine:** 12 to 38 cm in place, 0.35 m/s, the crest 0.02 to 0.05 s sooner, all together, as `tools/apart.py` measured them. 3 cm is not what breaks the turn there.
4. **Fewer numbers.** The plan stays as found and moves by three wide bumps for each of the six parts and the two moments (20 numbers); the gains are constant within each act, on five things the surfer feels: where the crest is, the deck's pitch and how fast it turns, the body's lean, the load. That is about 60 more, begun from 3b's own answers, which held 28 of 40 wrong starts on arrival 1.
5. **Moments told by the wave and not by a clock.** 0.03 s later breaks every turn. The throw would come when the deck has reached a pitch, the third part when the nose has come back so far: two numbers, and most of the misses in time are gone before any gain acts. I would ride this alone first; it costs one generation.
6. **A gate after 40 generations** (about half an hour on four places): 7 of 13 new close rides, or stop.

## Written down before the first ride of the search (30 December, 21:14 UTC)

### What I expect

1. By the hand alone 9 of the 10 low turns come to the wall with the deck within 15 degrees of level, as the coordinator's list says. The list was read from rides that had pressed the button already.
2. The rule's own numbers, searched one arrival at a time, find a pass in 3 of the 10 arrivals, all with the crest closing at 4 m/s or more. A turn of 35 degrees at half the height comes out in 7 of the 10. So the gate of step 1 (4 arrivals on 3 waves) is missed by a little, and the free body has to be tried.
3. What is missing will be the nose and not the coming round: the best tries will come down 45 below in 0.3 to 0.4 s from a nose of 35 to 45.
4. The free body adds passes on 2 to 3 more arrivals. What it does that three acts cannot: the weight goes along the board back, forward and back again within 0.5 s.
5. One setting for many low turns gives a good turn (35 at half the height, 45 below) in about 10 of 100 fresh ones.

### What the search pays for

Every ride costs the sum of its misses; one unit is about one miss that matters. `judge.ts` holds it, tick by tick (60 a second). The highest nose T is the highest the beach sees while at least 0.35 of the board's length shows to the beach and the board, from above, does not yet point more than 30 degrees below the crest's line, before the game would let the surfer fall. Then of every moment k from T to 0.7 s after it the cheapest one ends the turn:

| Wish, in the order that was asked for | Cost |
| --- | --- |
| The nose 55 up at T | (55 - nose) / 8 deg |
| at 0.62 of the height or higher | (0.62 - height) / 0.06 |
| 47 below for the beach at k | (nose at k + 47) / 15 deg |
| 47 below from above at k | (heading at k + 47) / 20 deg |
| within 0.35 s | (k - T - 0.35 s) / 0.1 s |
| 0.38 body weights on the feet until the nose is level | the share missing, summed, 1 for each 0.04 s without any |
| hips and chest out of the water, from 0.2 s before T | the deepest / 0.05 m |
| the tail in the water until the nose is level | the highest / 0.1 m |
| the crest behind the board's middle | the furthest past / 0.25 m |
| 2.2 m/s through the water | the least / 0.5 m/s |
| the body no more than 80 degrees from plumb | the furthest / 8 deg |
| k before the game's own fall | the time after it / 0.04 s |

The search's rides go on past the moment at which the game's fall test would let the surfer go, so that a turn that falls 0.05 s too soon is told apart from one that falls half a second too soon. Up to that moment they are the game's rides to the last digit, and only what happens before it is counted.

Three counts are kept beside the cost: **whole** (the coordinator's count `both-views.py`: level again on loaded feet, then 45 below for the beach and 10 below from above), **good** (whole, from a nose of 35 or more at half the height or higher) and **pass** (above).

### The search

One low turn, ridden by the hand alone; 0.35 s before the crest is 4.5 m behind the body the surfer is copied, and every try goes on from such a copy over the same recorded water. 26 numbers: the button's moment (against that same moment of the crest), the time to the throw, and `WALL_TURN`'s shoulders, trunk, feet, along and legs in three acts, `first`, `over`, `share`, `lead`, `after`, `drops`, `longest`, `last`, `deep`. First 72 rides: six forms (today's order, the shoulders leading, the shoulders still, and three of December's found turns said in three acts) at 12 moments. Then from the three best forms a search of 320 rides each (`cma.ts`), then 156 tries from the best one, each on three starts half a metre apart. About 1,540 rides an arrival. Last, twenty neighbours of the best: button and throw 0.03 s sooner and later, and four other starts at three moments each.
