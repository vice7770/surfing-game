# Codex (gpt-6.3-astra, effort high) on `claude/wall-once` 7e8a6b3fb, 31 December 2026, 10:29 to 10:34 UTC

The order: `orders/once-look.md`. Below, its answer word for word. What became of each point (Claude, the M1):

| Point | Checked | What was done |
|---|---|---|
| 1 another water pushes the same sea | true | mended in 0bd2614f4: nothing that hangs on the water is kept between two questions. (Within a hold of the heights `main` itself keeps its own rise, `riseOf`, until the asking water pushes: not touched; the game has one such water per sea.) |
| 2 the heights set within a hold | true | mended by the same change. What is left in such a case is `main`'s own: its starts for the search are worked out once a step, 6e-15 at most in 120 states |
| 3 NaN survives in a touch | true | mended: a touch without a share says a flow of 0 |
| 4 the angle changed within a step, 5 lanes written over by hand | true, no way there in the game | said in the comments; a wall's answers are kept for one step |
| 6 two equal ranks | can't be: `SteepOrder` counts them out after every step, and a restored sea has no wall before its first one | said in the comment |

---

**The claim is false.** I found six counterexamples. None has a demonstrated route through an ordinary ride.

All numbers below are `57175ec82 → 7e8a6b3fb`. Scripts are in `a throw-away folder on the M1`, run with `node --import ./load.mjs`.

1. **Another water pushes the same solver.** `PhysicalSurfWater.ts:1209`, `SteepPatch.ts:509,810`. `checks.mjs`, `steepState(1,{slant:0})`. Call `exact.sampleAt(0,0,-96)`, `water.applyRemoteReaction(0,-96,300,900)`, repeat the first sample. `flowY` **−0.10651437054985402 → −0.029946275517685084 m/s**. Only the pushing water forgets `stood`. The runner routes both players through one water (`SurfZoneRunner.ts:640,821`).

2. **Explicit invalidation misses the wall.** `PhysicalSurfWater.ts:396`, `SteepPatch.ts:810`. `edges.mjs:6–13`, same seed. Inside `withSurfaceNodeCache`, sample `(0,0,-96)`, raise every solver depth by 0.125 m, call `invalidateSurfaceNodeCache()`, repeat. `surfaceY` **0.32870180005793637 → 0.20370180005793642 m**. The documented invalidation permits this. Ordinary board pushes leave heights fixed.

3. **NaN survives into a good answer.** `SteepPatch.ts:868,993–995`. `edges.mjs:14–24`. Reuse one touch with `here=true`, offset zero, calling `touch` then `apply` at `(0,0,-96)`, `(0,NaN,-89)`, `(0,0,-96)`. Final flow **(0,0,0) → (NaN,NaN,NaN)**. Zero share skips writing flow but still multiplies it by zero. `checks.mjs` also reproduces this through `sampleAt` after catching both versions’ exception. Requires a bad input.

4. **Changed angle.** `SteepPatch.ts:399–441`, `steepMap.ts:47`. `checks.mjs`, same seed. `surfaceAt(0,-82)`, `setSteepTop([45,50])`, repeat. **0.35805167570536134 → 0.18790113509123565 m**. Configuration normally stays fixed.

5. **Direct lane mutation.** `SteepPatch.ts:399`. `edges.mjs:25–29`. `heightAt(0,-87)`, change every `patch.map.data` lane top from 2 to 3, repeat. **1.213127265063291 → 0.4819774162625318 m**. Tracker updates and restores advance the step.

6. **Equal ranks.** `SteepPatch.ts:744–756`. `edges.mjs:30–35`. Set two overlapping rank-zero slots, second share zero, ask `heightAt(0,-87)`. **0.4819774162625318 → NaN**. `steepOrder.ts:50–54` guarantees distinct live ranks.

`mixed.mjs` matched 25,920 samples across 120 states. Checked `had`, `over`, `last`, `sections`, offsets, partial-step disappearance, both pace modes, three-wave recursion, outside queries, breaking, height, source and forecast readers. Cell touches stay private and are consumed synchronously. Picture readers have separate patches.

Repair shared invalidation and zero-share flow first. Make mutable configuration and rank assumptions explicit.

**Into the game after these repairs.**