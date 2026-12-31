# Order: no answer of the steep wall may be far off (the first speed repair, cured)

*31 December 2026, from the coordinator on the M1. Builder: Claude, effort xhigh: the code is subtle geometry, a wrong answer lies under every board in the game, and it shows itself rarely. Branch `claude/big-waves-now`, from c67a515b1.*

## Why

A standing surfer's board asks the steep wall at about 1,400 places in a step. `carryTouch` carries most of them on from a cell, and `touchTop` keeps the wall's top for a step. That takes the slow seconds out of Big waves: 14 ms a step down to 1.5 where two waves lie over each other (`TWO-WAVES.md` in this folder's parent). Codex read the code and found states in which these cheap answers are not a little off but wildly: `review-repairs-astra.md`, findings 1, 2, 3 and 6. I ran its probes again: the numbers are right, and every place worked out for itself gives the right answer in each.

**The goal: whatever the state of the sea and whoever asks, in whatever order, a cheap answer is close to the exact one, or the place is worked out for itself. And it stays cheap.**

## What I know, to check and not to believe

1. **The jump of 31 m** (`hit.js`). In `carryTouch` the way up the wall of the water straight above a place is `far * above + above * nz * out0 / upZ`. `carryRear` has the same quantity as `above * (dx * ez - inZ * ex) / ny`. By my sum the second is the right one everywhere (up, along and normal stand square to each other, so moving along the shore's level by (dx, dz) goes up the wall by that much) and the first agrees with it only where the crest runs along the shore; where the way up the wall has almost no part across the shore it divides by nothing. Today's `main` has the first form too, for a single wave: say what it does there on slanted crests.
2. **The wrong side of the crest** (`crest.js`). Whether a cell may carry is decided at its first place alone. In a cell of 10 cm that stands in the water while the wave runs through it at 6 m/s, a place can lie 20 cm from there as the wave sees it, for the front wave and for the one behind.
3. **The strip writes over the pace** (`orderHalf.js`). `strip()` calls `map.laneAt` with `this.rates` and `this.rate`, and `laneAt`'s own memory (`had`) goes on believing that they belong to its lane. Look for every other shared sheet that is lent out like this, not only for these two.
4. **The kept top and the pushes** (`push.js`): it keeps the water's flow, and a body that pushes the water in the middle of a step changes it.

Beyond the four: Codex looked for a few hours' worth of states, not for all. Assume there are more.

## What to do

1. **Tests first, red on c67a515b1.** One for each of the four in the repository's own style. Then one that searches by itself: many states drawn by a seeded generator (one, two and three waves over each other; crests slanted up to 1; shares from nothing to whole; every shape `steepMap` can hold; cells of 7 and 10 cm; a body that goes with the water, against it, or stands; moments from a sixtieth of a second back to now; pushes; another asker in between; the same places in another order), each cheap answer against the exact one. It must bind the **worst** answer, not a share of them, and it must name the state when it fails. Take the bound from what `main`'s cells do on one plain wave, measured in the same way; write the number and where it comes from into the test. (The exact answer has jumps of its own, where two pieces of the surface are equally near. There either of the two is right: let the test ask the exact one a millimetre to each side and take the nearer. Don't let that become a way round a real fault: count how often it is used.)
2. **The cure.** The right sum where the sum is wrong, not a clamp over it. And beside it a guard that costs next to nothing (no search, no square root for each place): a cell that is asked for a place further off than it can answer for says so, and that place is worked out for itself.
3. **On real waves** (long runs in the background, one at a time). Let `scripts/steep-cost.ts` name the worst places with their state (which wave or waves, share, slant, how far carried, standing or fallen), and count over whole seas, not chosen windows: Big 1, 2, 3 and 7232, Medium 1 and 7232, with c67a515b1 and with the cure. I want: how many places and steps were asked; how many cheap answers were off by more than 1 cm, 5 degrees or 0.5 m/s; the worst ten. If c67a515b1 has none of these in all those seas, say so just as plainly: then the four faults are real in the code and were not met in play.
4. **The price again**, the table of `TWO-WAVES.md` ("What it costs"), three versions: `main`, c67a515b1, the cure. If the cure gives back more than a third of what was won on two waves, tell me before you go on.
5. **The rides again**: the table "The rides" for the cure.

## What must not change

The exact answers: with `steepCell = 0` every hash of the bench stays the one of c67a515b1. The size of the cells. Nothing in `src/wave/BoussinesqSolver.ts` and its like: another builder works there now (`orders/step-cure.md`). No new switch.

## What comes back

One commit a finding, on the branch, not pushed. `TWO-WAVES.md` brought up to date: what was wrong, what the cure is, the counts on real waves, the price. In your answer, at most 500 words: each finding cured or not and by which test; anything you found beyond the four; the counts and prices with how many steps and places they stand on; what is still not guarded; the last commit.
