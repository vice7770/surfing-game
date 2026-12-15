# Review of the new stability baseline

*Surfer-track coordinator, Claude (Opus 5.5), max effort, 2026-12-15, 23:25 UTC. The builder's report is [../README.md](../README.md) §13, the work order [BRIEF.md](BRIEF.md).*

## Verdict: accepted

Vicente chose the move ("Yes, move it", 2026-12-15, about 19:15 UTC). The stability report now rides Vicente's game of today, and `baseline-full.json` and `baseline-quick.json` on this branch are the baseline from now on. The
old one is kept as `baseline-*-2026-12-02`.

## What I checked myself

- **All 254 rides of the full run and the 26 of the quick run, from the raw rows:** each ride's end, its time and its cause are the baseline's. The lowest reserve, recomputed from the frames of the 228 wave rides, differs by at most 0.00005, which
  is the rounding. The counts are the builder's: 112 of 254 last 5 s; 95 balance falls, 38 wave falls and 9 whitewater falls.
- **The address** is Vicente's, switch by switch, all 36.
- **Vicente's build has moved since** (b4a0dd21 to 6d5a163c, about 22:55 UTC, Codex's Canyon lip drawn again). The three `src` files it changes are the drawn curl and its test (`SpillingCurlMesh.ts`, `canyonLip.ts`). No physics file moved, so the
  baseline stands for that build too.

## The test wave hardly breaks any more

The builder found it and it matters: with the wave Vicente rides now (`barBreak=vb`), the quick run's small test wave gives 25 breaking cells 5 s after the start, against 219 before, and no foam. **I leave it as it is.** The quick run is there to
catch balance faults in a few minutes, and 23 of its 26 rides still end in a balance fall, so it is still hard enough to show one. But:
- **it can't show a whitewater fault.** A change to the water, the foam or the wipe-out has to run the full report, whose Big rides have 9 whitewater falls;
- making the test wave break again would need a new start, new gates and a new baseline. I would do that only if a round needs it.

## For the next rounds

- A branch from a build without `fastRail` or `bothHeld` runs with `--extra '&fastRail=&bothHeld='`, or the tool refuses it. Such a run is not comparable with this baseline.
- **A round with a new rider switch adds its name to `RIDER_KEYS`** in `scripts/stability-ride.ts`. Otherwise the report stops with exit 2, as it should. Not there yet: `feltLean`, `lateDip`.
- The gain lock covers the balance without `fastRail`. The round that next changes `predictiveBalance.ts` should add the `fastRail` rows to it.
- Nothing here is merged into Vicente's build. Its `src` is b4a0dd21's unchanged, so merging it adds the tool and the baseline and moves nothing in the game.
