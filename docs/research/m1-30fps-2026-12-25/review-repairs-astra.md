# Codex (Astra, effort xhigh) on the two speed repairs for Big waves, 31 December 2026, 00:38 UTC

On `claude/big-waves-now` c67a515b1 against 72e86d935. Its words, unchanged; the coordinator on the M1 ran its probes again and got the same numbers.

## Wrong water

**1. A 31.29 m jump under the board.** `src/physics/SteepPatch.ts:207–209,223–232,266–289`, `PhysicalSurfWater.ts:815–820`.

Two 2 m waves, crests 8.1 m apart, running at 6 m/s, slanted across shore by 0.75 and 0.35 m/m. The front wave has 8% of its shape. At the first part of the board's step, ask at `(0.01, 1.5001, −94.2542)` m, then 2 cm further offshore. Both points occupy one riding cell.

`hit.js` returned **32.797 m** for the second contact height. Exact calculation and `72e86d935` both returned **1.509 m**. Vertical flow went from +0.97 to −7.20 m/s.

The direction up the wall has a z component of −0.000158. Line 223 divides by it. The rear wave inherits the resulting enormous displacement. The hull uses both corrupted quantities (`BoardBody.ts:1489,1569`).

Confirmed on synthetic lanes with `steepPace=half`. I haven't established its frequency in played waves. Restore exact stacked contacts immediately. Replace the singular projection and reject ill-conditioned carries before enabling them again.

**2. A fallen surfer can find the wrong side of the crest.** `SteepPatch.ts:207–209`, `PhysicalSurfWater.ts:815–820`.

`crest.js` used parallel 2 m waves 9 m apart, front share 0.08. At x 0, y 1.5 m, ask at z −95.525 m at −1/60 s, then −95.585 m at zero, in one stationary 10 cm cell.

The carried contact was **400 mm lower and 67° steeper** than exact. Asking the second point first gives the exact answer. The old revision also gives it. The eligibility check examines the starting contact alone. The rear contact reaches the shoulder during the step. Require clearance for the entire displacement, including the rear wave's movement, or use exact contact.

**3. Another point changes the wall's speed.** `SteepPatch.ts:555–569,1257–1265`.

The strip's midpoint calculation overwrites `this.rate` while leaving the exact lane marked reusable. `orderHalf.js` warmed the crest, sampled the face at x 0, sampled the crest at x 8 m, then returned to x 0 at the same moment in another cell. The wave's pace varies from 6 to 8 m/s between those places.

With that intervening question, upward flow changed from **3.29 to 5.65 m/s** and buoyancy from 1.16 to 2.44 times weight. Confirmed. Give the strip a separate rate object.

**4. The one-part limit can fail during the very step it admits.** `src/wave/BoussinesqSolver.ts:606–620,479–485,675–711`, `gpu/boussinesqWgsl.ts:439–510`.

The choice uses the preceding part's viscosity and current discharge. The solver subsequently computes new viscosity from the predicted rise. Neighbouring cells also share viscosity across faces.

`ripple.js`, an 8 × 20 tank with 1 m cells, a 7.6 m moving column running into 3.9 m water, onset 0.65, fourth 1/60 s step. The largest estimated sum was 0.784. Row 8's viscosity rose from 7.61 to 20.12 m²/s. Its actual sum reached **1.0005**, with dispersion off. The old rule chose two parts. One step produced differences up to 7.56 mm and 0.024 m/s.

Confirmed limit violation. No runaway demonstrated. Check the candidate step's new viscosity before committing, or retain two parts wherever a conservative bound cannot certify one. Apply the same decision on both devices.

**5. Restoring a sea can choose the previous sea's step count.** `SurfZoneSimulation.ts:2659–2681,2703–2750`, `BoussinesqSolver.ts:606–620`.

The saved arrays omit viscosity and its peak. Layout invalidation restores neither. `reload.js` copied the exported solver fields after the preceding experiment. The donor took two parts, the fresh recipient one. After 1/60 s their heights differed by **7.06 mm**, speeds by 0.017 m/s. The peak omission predates this branch. The new rule also needs its spatial distribution. Save viscosity and rebuild the peak on import. The steep tracker separately resets its history on restore.

**6. The top remembers flow from before a push.** `PhysicalSurfWater.ts:1196–1216`, `SteepPatch.ts:1194–1197,1416–1422`.

`push.js` warmed the shoulder, applied 100 N·s at the foot and asked again at the same moment. Shoreward flow stayed 4.830 m/s. Exact and old code returned 4.727. Board reactions precede detached-body sampling (`RideSession.ts:719–750`). Include the existing push counter in flow-cache invalidation.

## Other checks and evidence gaps

- `slots.js` gave identical answers after permuting three overlapping waves at 16 points and replacing a wave in its slot. Tracker steps advance on reset.
- Falling changes cell size at the next body step. Board, paddler, hands, feet and swimmer share the sampler. Rooms clear both switches. Slow play retains fixed steps. Offline pause takes none.
- CPU and GPU call the same chooser. Off preserves the old arithmetic. Dry-depth guards, row spacing, tide and wind inputs agree by inspection. Sponge weight 0.5 pulls 50% once versus 75% twice (`ShallowWaterSolver.ts:494,658–670`). That changes boundary forcing.
- `ea8279bb3` adds drawn-body height queries through the separate snapshot sampler and recorder scene selection. No new physics conflict found.
- `SteepPatch.test.ts:600–646` misses strip interleaving and permits extreme outliers beyond its percentiles. `BoussinesqSolver.test.ts:965–1029` injects old viscosity or checks the final ripple. `GpuBoussinesq.test.ts:289` replaces the chooser. `PhysicalMode.test.ts:297` supplies the room override itself. All can pass with the corresponding faults above. Restore, reactions and three-wave carry lack regression coverage.

Its probe runner uses the game's transpiled modules. No checkout changes, rides or browser runs. macOS denied `nice -n 12` priority changes, so I used background QoS for the probes, serially.

**Not yet — reconsider after the stacked-contact fallback, cache and step-limit repairs, with these counterexamples passing on the repaired code.**