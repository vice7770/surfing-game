# Order: the next water starts on the card as soon as this one is in

> **Outcome, 28 December, 07:20 UTC: parked, off.** The form below was wrong for the breaking: told a step late, the lip of one Big wave stood on another crest for about 30 s (the builder's check). With only the bodies' pushes a step late it gains 2.4 real FPS in Big waves (4 pairs) and 2.0 in Medium waves (2 pairs) at half the M1's speed, less than the 3 asked for in step 2. The page is `WATER-AHEAD.md` on `claude/water-ahead`.

*Coordinator on the M1, 28 December 2026. Branch `claude/water-ahead`, from `claude/fast-list` b5103116a (= the owner's game cd0bf562d and one small commit). Switch `?waterAhead=one`, off by itself.*

## Why

The owner's goal: 30 real FPS on Low and Medium "so every person can play". The M1 is there. A computer half as fast isn't: on Low at 30 it draws 29.9 pictures a second, but the sea runs at 0.72 to 0.89 of its speed (real FPS 21.9 in Big waves, 26.3 in Medium waves; [night-28.txt](../results/watch/night-28.txt), `as2x2`).

A step of the sea on Low, on the M1 (recorded 28 December, 05:10 UTC, `m6-low30`): the processor works 6.9 ms (Medium waves) to 8.7 ms (Big), then waits about 4.5 to 4.8 ms for the card's water. One after the other: 11.5 to 13 ms of 16.7. At half the speed that is 23 to 26 of 16.7. No function stands out in the 6.9 ms any more; the dearest is 0.85. So the waiting is what can go.

What can go on beside the card with the same digits does so already (`SurfZoneRunner.advanceAsync`: "The bodies' pushes are the last to change this water: the next goes to the card now, and the rest is worked out beside it"). What is left in the chain is the water, then `afterWater` (breaking, front, roller), then the bodies, then the next water.

## The idea

Water N comes in. Water N+1 goes to the card at once, with what `afterWater` and the bodies gave it on water N-1. While the card works, the processor does `afterWater` and the bodies on water N. What they give goes into water N+2. So the breaking and the pushes of board and surfer reach the water one step (1/60 s) later than today, always exactly one: the same input gives the same sea, whatever the clock does.

The body itself rides the newest water with the newest stick, as today. Nothing is guessed.

## In this order, and stop where it says stop

1. **List every way in which the processor changes what the next water reads** (fields sent to the card, heights and currents written straight into the water, the plunge, the wave's edges, the drying cells, the number of parts a step). For each: does it bear being one step late, and how does it reach water N+2 without being lost or counted twice? A push must arrive whole: the sum of momentum given to the water stays the sum the bodies lost.
2. **A quick trial behind the switch, before anything is polished.** Ride Low at 30 with `--as=2x2`, Big 7232 and 3000, Medium 7232, with and without. **Stop and report if Big waves don't gain at least 3 real FPS.** Ride Medium at 30 on the M1 as it is, too (Big 7232, 3000).
3. **Is it the same wave?** The bar of [ONE-WATER.md](https://github.com/vice7770/surfing-game/blob/claude/one-water/docs/research/m1-30fps-2026-12-25/ONE-WATER.md) with its tools (`scripts/browser/water-parts-card.mjs --apart`, branch `claude/one-water`): beside today's sea it may differ no more than *always two* does. No blow-up in the seas of its table. No zigzag in white water: friction one step late is the thing to look at.
4. **The surfer:** does the board feel its own push the same? A board at rest on flat water must come to rest as deep as today, and not rock. Then `npm run report:stability` quick on the report's address and with the switch, against the baseline; each regression with its cause. Our report's surfers almost never reach the steep wall on a real sea, so it says nothing there.

## What must stay

- Off: every digit as today. Online rooms, the Wave Pool and a sea on the processor alone: as today, whatever the address says.
- A restart, a restore, a pause, a change of the limit in the middle of a ride: no push lost, none twice.
- No motion that comes from nowhere: every push has its other side (the owner's rule).
- `main`, `claude/next-build` and the other branches aren't touched. It joins later with `claude/one-water`, which changes the number of parts a step (`BoussinesqSolver.stepParts`).

## Back to me

A page `WATER-AHEAD.md` beside this folder's others, plain and short, with how many rides or seas each number stands on. A report of at most 250 words. Heavy commands through `quiet.mjs`; one measured ride at a time (`long.mjs`, `night-table.py`). Commit early, push the branch, verify with `git ls-remote`.
