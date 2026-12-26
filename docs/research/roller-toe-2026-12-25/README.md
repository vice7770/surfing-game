# `?rollerToe=stage`: the foam layer as long as a roller

*Claude (Opus 5.6), 25 December 2026, 12:55 UTC; the layer in regression 1 read at 13:09. Off by default. Read only with `?foamLayer=steady`, so never in an online room. The lines and how they were set: [LINES.md](LINES.md).*

**The decision was taken after six of the sixteen seas.** The rides of all sixteen would have taken until the night, and the six known seas lie between 4.9 falls in 100 fewer and 2.6 more. For line 1 to break, the ten others would have to show about 5.5 more falls in 100 pairs each. The five lines hold on the six seas. The stability report on six sea runs of each side shows three regressions, all named and explained below, and no ride that lasted falls. The other seas and the report's rides on the test wave follow as a check; seven of the ten are back and hold, see below.

## The fault

A surfer felt the white water before it was there. The layer of foam that pushes board and body ended where the water's face levels out. On the metre grid a broken face is long and gentle, so the layer was 5.8 wave heights long in the middle. A real roller is 2.1 to 3 heights long (L tan θ ≈ H, Martins et al. 2018; 2.9 H, Haller & Catalán 2009). With the new foam drawn, the push began in clear water, 3.4 m ahead of the foam's foot in the middle and 6.2 m in one column of ten.

## The switch

- **The length** is at most H / tan θ, θ from 25 degrees at birth to 18.5 developed.
- **The water in the layer stays the same**, so the layer is about half as long and twice as thick.
- **What stays as it was:** the sea, the foam's sections and the air in the water, and the layer's life, scale and shedding, all to the bit. With the switch off the game is the old one to the bit.
- **Where it is:** `src/wave/SpillingRoller.ts`. The drawn water is lifted by the same layer (`SurfZoneSimulation.ts`), so the drawn surface changes by centimetres.

## Does the push now begin where the white is drawn?

30 moments of three seas, with the new foam on.

| | Before | With the switch |
| --- | ---: | ---: |
| Columns where the push begins more than half a metre ahead of the first white | 34 to 36 % | 0.6 % |
| Push ahead of the pile's foot, middle | 2.9 to 3.4 m | 0.1 to 0.3 m |
| The same, one column in ten | 5.4 to 6.2 m | 0.6 to 0.7 m |
| The layer's thickness at the crest, middle | 10.5 cm | 19.3 cm |
| The same, one column in ten | 16.7 cm | 28.8 cm |

The worst are fresh columns: in one of ten the push still begins 1.1 m ahead.

## What it costs

- **The white hits faster.** For a board that crosses into it at 6 m/s along the wave, the push grows from a tenth to a half in 0.070 s, before in 0.165 s. On the body it takes 0.021 s, before 0.079 s. Along the wave, into the end of a run, nothing changes (0.300 s).
- **The push itself:** on the board 13.0 against 11.0 m²/s² in the middle, on the body 7.1 against 9.1.
- **The layer's edge on the drawn water moves in bigger steps:** 15 against 5 mm in a sixtieth of a second (one step in a thousand), 32 against 11 mm at most. In the film beside the crest no line, no pop and no jump of the lace was seen, by the coordinator either. A low camera close to the edge over smooth water has not been filmed.
- **The foam's lumps land in other places.** The pile keeps its size on the ride (within 2 %); beside the crest it is 8 % less deep.

## The rides: six seas against the five lines

Seas 1, 3 and 4 of Medium and Big, 1,342 pairs from 122 surfers on 30 waves. One surfer paddles in on today's water and is copied a step after the pop-up; every hand is ridden on both waters, on one and the same sea. All 342 surfers ridden alone as a check ride exactly like their copies.

| Line | Allowed | Today | With the switch | Change | |
| --- | --- | ---: | ---: | ---: | --- |
| 1. Down by 5 s, all | +3 in 100 | 892 | 875 | −1.3 in 100 | holds |
| on Medium, 726 pairs | +4 in 100 | 624 | 609 | −2.1 | holds |
| on Big, 616 pairs | +4 in 100 | 268 | 266 | −0.3 | holds |
| 2. Finished turns | −3 in 100 | 979 | 980 | +0.1 | holds |
| 3. Speed at 5 s, 422 pairs up on both sides | 3 % | 6.53 m/s | 6.55 m/s | +0.3 % | holds |
| 4. Down by 5 s of the 419 pairs that meet the layer | +6 in 100 | 283 | 266 | −4.1 in 100 | holds |

**Line 5, told.**

| Hand | Pairs | Down by 5 s | Turns | Waves with fewer / more down, of 30 |
| --- | ---: | ---: | ---: | ---: |
| R2 from 0.2 s | 366 | 233 → 228 | 290 → 290 | 3 / 1 |
| L2 at the stand, R2 pumped | 244 | 180 → 176 | 172 → 172 | 4 / 1 |
| Nothing held | 366 | 215 → 211 | 279 → 280 | 4 / 2 |
| L2 at the stand | 366 | 264 → 260 | 238 → 238 | 3 / 0 |

| Sea | Pairs | Down by 5 s | Meet the layer | Down of those |
| --- | ---: | ---: | ---: | ---: |
| Medium 1 | 286 | 207 → 193 | 103 | 49 → 35 |
| Medium 3 | 154 | 144 → 148 | 83 | 77 → 81 |
| Medium 4 | 286 | 273 → 268 | 140 | 130 → 125 |
| Big 1 | 154 | 69 → 69 | 17 | 0 → 0 |
| Big 3 | 220 | 124 → 122 | 45 | 22 → 20 |
| Big 4 | 242 | 75 → 75 | 31 | 5 → 5 |

- **Sooner or later:** 397 pairs meet the layer and fall on both sides within the 8 s followed. 96 fall later by more than 0.1 s, 50 sooner; the middle is no change. The most is 2.97 s later and 2.85 s sooner.
- **Thrown in white** (the layer 3 cm or more under the board in the last half second): 174 → 138. In the sea's own breaking: 308 → 299.
- **By 8 s:** 1,224 → 1,216 are down.
- **Sea 2**, told beside them (715 pairs): down 481 → 468, turns 457 → 457.

**Wave 3 of Medium 3 is the one wave of 30 with more falls (45 → 49 of 55).** The white has caught up with nearly everyone there by 4 s, and about a third of the falls lie within half a second of the 5 s mark, so small shifts change the count. Four falls moved from 5.03 to 5.41 s to 4.66 to 4.95 s; over the whole wave five fall sooner, four later, and the middle change is zero.

### What the six seas can't show

- **After six seas it wasn't shown that surfers last longer** (the check below says more). The gain sits in five waves of 30, most of it in one (Medium 1, wave 4: 17 → 7 of 55), and by 8 s it is nearly gone. What is shown is that the lines hold.
- **Medium 3 and 4 have little room for more falls:** 417 of 440 are down by 5 s today. There the fall times say more than the count: 48 later by more than 0.1 s, 20 sooner.
- **On Big the white is met seldom:** by 93 of 616 pairs, from 18 surfers. Among those that fall on both sides 19 fall sooner and 19 later.

## The stability report: seas 1 to 3 of Medium and Big, today against the switch

Twelve runs, on the owner's address of today with the new foam on. Here every surfer paddles, waits, stands up and rides on their own side's water from the start, which the pairs above don't cover.

| | Rides | Balance falls | Falls called "wave" | Lasted 5 s |
| --- | ---: | ---: | ---: | ---: |
| Medium | 48 | 22 → 21 | 3 → 3 | 23 → 24 |
| Big | 117 | 41 → 41 | 15 → 15 | 61 → 61 |

- **Paddling and waiting don't change.** All 492 surfers placed get the cue and stand up at the same moment on both sides, or never stand on both (327).
- **No ride that lasted falls with the switch.** One that fell at 4.67 s now lasts (Medium 2, wave 8, nothing held, turn to the left).

**Three regressions by the project's rules:**

1. **Big 3, wave 3, Compress, turn to the left: falls at 3.68 s, before at 3.97 s.** The limit is 0.25 s.
   - On both sides the surfer turns until the board has almost stopped (4.4 m/s at 2.9 s, about 1.5 m/s at 3.6 s). The reserve is under 0.11 on both sides by 3.63 s.
   - Before, the surfer then hung on at a reserve of 0.10 for another 0.3 s while the board was carried toward the beach.
   - The ride was ridden again with the layer written down, on both sides the same to the last row. The old layer lies under the board from 3.23 s to the fall, up to 9.5 cm thick. The new one never reaches it.
   - My pairs on the same wave show the same: the old layer lay under the board 3.6 to 8.5 m ahead of the crest. Five of those 33 pairs fall sooner by more than 0.1 s, none later.
   - So the old layer reached too far ahead and carried a surfer who had already lost the ride a little longer. The new fall isn't a harder hit: no layer is under the board at all.
   - The four other hands that fall at another time on this wave come 0.02 to 0.08 s later with the switch.
2. **Medium 2, wave 13, nothing held, turn to the left: lowest reserve 0.198 → 0.032.** The fall comes later, at 4.65 s instead of 4.55 s. At 4.53 s, where the old side reads 0.198 and falls, the new one still has 0.403; the reserve then runs down over six more steps.
3. **Medium 3, wave 5, nothing held, turn to the right: lowest reserve 0.188 → 0.002.** The fall comes one step later (3.87 s instead of 3.85 s). Up to 3.83 s both read the same (0.188 and 0.189), and the one step more reads 0.002.

Improvements by the same rules: five, all on Medium.

The report's program asks for four switches that these rides can't show as built: `barBreak` and `canyonMiddle` are dropped by the game itself on the reef line, `bodyMoves` and `backShape` only shape the drawn body. They were let through in a copy of the program; the project's baseline was not touched.

## The check: thirteen of the sixteen seas

*26 December 2026, 00:59 UTC. Seven more seas are back (Medium 5 to 9, Big 5 and 6), ridden with the same commit and hands. No line breaks, after any of them.*

| Line | Allowed | Today | With the switch | All 13 seas | The 7 new ones alone |
| --- | --- | ---: | ---: | ---: | ---: |
| 1. Down by 5 s, 3,619 pairs | +3 in 100 | 2,661 | 2,581 | −2.2 in 100 | −2.8 |
| on Medium, 2,552 pairs | +4 in 100 | 2,144 | 2,071 | −2.9 | −3.2 |
| on Big, 1,067 pairs | +4 in 100 | 517 | 510 | −0.7 | −1.1 |
| 2. Finished turns | −3 in 100 | 2,796 | 2,819 | +0.6 | +1.0 |
| 3. Speed at 5 s, 915 pairs up on both sides | 3 % | 6.20 m/s | 6.23 m/s | +0.5 % | +0.7 % |
| 4. Down of the 1,513 that meet the layer | +6 in 100 | 1,093 | 1,013 | −5.3 in 100 | −5.8 |

| Hand | Pairs | Down by 5 s | Waves with fewer / more down, of 81 |
| --- | ---: | ---: | ---: |
| R2 from 0.2 s | 987 | 700 → 682 | 14 / 3 |
| L2 at the stand, R2 pumped | 658 | 489 → 472 | 13 / 1 |
| Nothing held | 987 | 697 → 666 | 16 / 2 |
| L2 at the stand | 987 | 775 → 761 | 11 / 3 |

- **Now it is shown for Medium: fewer are down by 5 s.** Over both sizes fewer are down on 23 waves, more on 2 (Medium 3, wave 3: 45 → 49; Medium 6, wave 7: 35 → 36, both of 55). After six seas it was 5 against 1.
- **The gain is small and short.** By 8 s it is 3,391 → 3,369. Of the 1,445 pairs that meet the layer and fall on both sides, 410 fall later by more than 0.1 s, 156 sooner; the middle is no change.
- **On Big the gain isn't shown:** 517 → 510, on 3 of 25 waves.

**Still to come:** Big 7, 8 and 9, and the 54 runs of the stability report on the test wave. If a line breaks in them, or a regression appears that isn't explained here, it is written here and told at once.

## Tools

- **The build:** all rides are from commit 63eaaaa4f. The commit that goes into the owner's game, 0e655c22f, has the same `SpillingRoller.ts` and `SurfZoneSimulation.ts`.
- `pair.ts` (with `fork.ts` and `look.ts`): the pairs on one sea. Its header names the settings.
- The stability runs: `scripts/stability-ride.ts` with the jobs of `scripts/stability-report.ts --mode full`, on the owner's address of today with the new foam on.
