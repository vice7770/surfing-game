# What a surfer costs the sea's worker, and the same ride for less

*M1 session (Claude Opus 5.6), 26 December 2026. Branch `claude/standing-cost` (from faaf6ebe8); joined onto bc83f96ae as `claude/standing-cost-next2`. No switch: no digit of the sea, the board or the surfer changes.*

## In short
- In the game the board and the body cost 3.4 ms of a step while somebody stands (after his first 100 standing steps); now 2.3 ms. Table below.
- His first steps on the board were dear because the browser's engine compiled his code again and again. That is cured.
- The same ride now costs less, bit for bit:

| The bodies' part of a step, on a wall, in node | before | after | of before |
|---|---|---|---|
| the first 50 standing steps | 12.2 ms | 8.4 ms | 0.69 (four runs: 0.61, 0.61, 0.69, 0.89) |
| standing steps 50 to 300 | 7.2 | 5.1 | 0.71 (0.71, 0.75, 0.76, 0.79) |
| standing, warm | 4.0 | 3.4 | 0.84 (0.78, 0.81, 0.84) |
| fallen, warm | 1.4 | 1.3 | 0.93 (0.82, 0.83, 0.93) |

The milliseconds are those of a quiet run; both trees took turns in one program, so the ratios hold on a busy machine too.

## In the game
Chrome on the M1, Medium, one ride of each build, on a quiet machine. The worker's own clock around the board and the body, mean ms a step (the ride's gauge, some 0.5 ms in node, is not in it):

| | faaf6ebe8 | seven commits | with `settleNumbers` |
|---|---|---|---|
| his first 50 standing steps | 6.3 | 5.2 | 4.4 |
| 50 to 100 | 6.0 | 4.4 | 4.4 |
| after 100 | 3.4 | 2.4 | 2.3 |
| after 100, slowest tenth from | 4.3 | 2.9 | 3.3 |
| fallen or lying | 0.8 | 0.7 | 0.7 |

Does the engine forget? After a minute in which nobody stood, his first 20 steps cost 6.7, 4.0 and 3.8 ms, then they are warm again within 50.

These are single rides, and he falls and stands up at slightly different times in each. The step ratios in node above are the firmer numbers.

## Why the first steps were dear
The engine keeps whole numbers and fractions in different ways. Some 350 of the surfer's fields were made with a whole number (0, 1) and got their first fraction one after another in the first steps of a ride. Each time, the engine threw away all the code it had compiled for that object: some 130 times in the first 800 steps, now about 10 (`node --trace-deopt`).

`settleNumbers` (`src/physics/settleNumbers.ts`) tells each number once that it is a fraction, when the surfer, the ride's gauge and the wall are made, and writes its value back.

## What else costs less
Nobody asks the water twice at one place: a standing surfer's step takes some 1,340 full samples (most of them the hull's 770, the rails' and fins' 433 and the body's 112), and only about one of them is a repeat. The saving is inside each question.
1. **The wall** (`SteepPatch`, `steepMap`): one lane lookup instead of up to three where two waves meet; a place that isn't carried on leaves out what only a carried one needs; the two starting sections only for a place that is searched for.
2. **The sea at a point** (`PhysicalSurfWater`, `ShallowWaterSolver`): height, slopes and rise at one place are worked out once in a step; no new arrays.
3. **The board and the body** (`BoardBody`, `AttachedRider`): their sums without new lists.
4. **`SurfWater.feltAt`**: a board's own places leave out what a board never reads (turbulence, the bed's tilt more than a metre above it, the flow for a rail out of the water).
5. **The balance's designs** (`predictiveBalance`): 1.1 ms each instead of 2.3, the same bits on 256 designs.
6. **The ride's gauge** (`waveFrame`): the water ahead only as far as it is read.

## The same bytes
| What was held against faaf6ebe8 | How much | Differs |
|---|---|---|
| two walls, one 7 to 40 m behind the other, made by hand: heights, samples, breaking, pushes | 799,432 answers, 142,698 with a second wave below | 0 |
| the bodies on the walls of a still sea (s178), standing, fallen, lying | 2,520 steps with seven commits; another 2,160 with seven and again with eight | 0 |
| the whole step, every array of every picture (s178, s200) | 370 steps before the gauge's commit; 270 with all eight (s178, and a big sea) | 0 |
| the quick stability run | 27 rides in each, 5,777 rows; new side: 9 rides with seven commits, 18 with all eight | 0 |

On `claude/standing-cost-next2` against bc83f96ae: the walls 799,432 answers; the bodies on a still sea, 5,040 steps with seven commits and 2,520 with eight; the whole step with the next water sent early, 165 steps with seven and 125 with eight. 0 differ in all of them.

Tests: on `claude/standing-cost-next2`, the touched files (the wall, the water, the board, the rider, the ride, the balance, the gauge, the solver, the steep map): 463 passed, 8 that are expected to fail. The whole suite was not run. Not held against each other either: the long ride on Medium's own sea (`MODE=organic SCRIPTS=hisway`).

## What was wrong before
- **"A standing surfer costs 14 ms a step" (this session's first table) is not so.** It was read under the profiler, in a ride that other work disturbed. On a quiet machine and with the worker's own clock it is what stands above.
- Rides measured from sea second 171 to 197 begin when the surfer first stands, so they show his dearest steps.

## Not built: a rehearsal of the surfer while loading
It could give at most some 3 ms a step over the first 100 steps he stands. With the cure above it is some 2 ms (4.4 against 2.3 ms when warm). After a minute without standing the first steps are dearer again, so a rehearsal while loading would not last anyway. The worker is also asked for its first step soon after the sea is ready: 0.9 s and 1.3 s later in two loads, 11.8 s in a slow one.

The sea has cold code of its own: the first 10 steps with breaking water cost 52 ms each in node, the next 10 22, later ones 15 to 17. That is a third of a second, once after loading.
