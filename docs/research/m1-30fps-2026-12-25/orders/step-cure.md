# Order: one part a step only where the step really bears it, and a copied sea that goes on as its original (the second speed repair, cured)

*31 December 2026, from the coordinator on the M1. Builder: Claude, effort xhigh: the limit of an explicit step decides whether a sea can blow up. Branch `claude/one-part-safe`, from c67a515b1.*

## Why

With `?waterSteps=one` a step of the sea that today is taken in two parts is taken in one where every white cell bears it (`ONE-WATER.md` in this folder's parent). It takes a whole working-out of the sea away in the heavy seconds of Big waves. Codex read the code: `review-repairs-astra.md`, findings 4 and 5. I ran its probes again and got its numbers.

**The goal: no cell passes the limit of the explicit friction inside a step that was let through in one part, on the processor and on the card. And a sea set back to a copy goes on exactly as the sea it was copied from.**

## What I know, to check and not to believe

1. **The rule looks at yesterday's friction** (`ripple.js`). `stepParts` takes the viscosity of the part before; `breakingTerms` then works out a new one from this step's rise. In the example the viscosity goes from 7.6 to 20.1 m²/s within the step, and the cell's sum stands at 1.0005 where the rule wants 0.85 at most.
2. **Today's rule looks at yesterday's friction, too.** So first find out what is new in this fault: how often, on real Big seas, does a cell pass 0.85 and 1.0 *inside* the step it was let through, with today's rule and with `one`? Without that count nobody can say whether `one` is less safe than the game is now.
3. **A copy has no friction** (`reload.js`). `stateArrays` leaves out the viscosity, and an imported sea begins with a peak of nothing. So the first step after `importState` can take another number of parts than the original's. That is so in `main` as well, with either rule. Everybody who rides from a copied sea stands on it: the Wave Lab's restarts, a room's late joiner, and the benches of both computers.
4. Codex also says: the pull of the sponge at the tank's edge is 50 % in one part and 75 % in two. Find out whether that is felt where surfers are; don't change it.

## What to do

1. **Count first** (point 2): Big 1, 2 and 3 at the address of the owner's game, whole seas, on the processor; how many steps, how many cells, how far over. Say what the sea's largest ripple does in the steps that pass 1.0.
2. **Tests, red on c67a515b1:** the limit inside the step; a copied sea against its original, digit for digit, over 60 steps, with `one` and without, in a second in which the original takes two parts; an old copy without the new numbers must still load, and be as safe as today.
3. **The cure of the rule.** The card can't look into its own step, so decide with what is known before it on both: for instance, by how much the friction of a cell can grow in one step from the rise it already has, and two parts wherever that can't be ruled out. If the count says that `one` is no worse than today's rule, a smaller cure may be the right one: say so and why.
4. **How much is left of the gain:** the table "How often two parts are left" again for three Big seas on Medium's and Low's water, before and after; and what the choice costs, ms a step.
5. **The copy:** what it needs to go on exactly, and by how many bytes a sea in the game's own packing grows by it.

## What must not change

Without the word `waterSteps` a running sea keeps every digit (a copied one may only become the same as its original). Nothing in `src/physics/SteepPatch.ts`, `src/physics/PhysicalSurfWater.ts`, `src/wave/steepMap.ts`: another builder works there now (`orders/wall-cure.md`). The breaking itself: onset, strength, viscosity.

## What comes back

One commit a finding, on the branch, not pushed. `ONE-WATER.md` brought up to date. In your answer, at most 400 words: the count of point 1; each finding cured or not and by which test; what is left of the gain; the bytes; what is still not guarded; the last commit.
