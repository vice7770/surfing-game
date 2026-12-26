# The sea's own step in broken water, made cheaper: the clean branch

*M1 session (Claude Opus 5.6), 26 December 2026. Branch `claude/sea-step-clean`: the owner's build a553098f2 and four commits, no switch. Nothing here changes the sea, the board or the rider: every byte is the same.*

These are the commits 7f4d1742c, 27b8c5448, 6c377f880 and aa64c5792 of `claude/sea-step-30`, without its trial switch (`?snapshotPace=picture`, off, not better yet). One test file was joined by hand: the test of that switch is left out. The full page, with every ride and what was
tried and not kept, is `docs/research/m1-30fps-2026-12-25/SEA-STEP.md` on `claude/sea-step-30`.

## What changes
1. **Less work, the same bits.** Whole-sea loops now go through the breaking cells only (front, starts of breaks, the drawn white's wander, the peak of the viscosity). The roller works its sample places, slopes and lens tops out once.
2. **The next water goes to the card first.** After the water has come back, a step does what the ride and the next water read (breaking, front, roller, steep wall, air, boards, rider), sends the next water, and does the rest while the card works: lip, drawn white, foam, bubbles, spray, groove, splash, sounds,
   snapshot. The foam reads the current from before the boards pushed it: the few pushed cells are written down, put back for the foam and pushed again, bit for bit (`withKeptCurrents`). It holds for a sea with a spilling front whose next water goes ahead (the Canyon); the Pool, the swept barrel, the library's
   zone and rooms keep their old order.

One line lies outside `src/wave` and `src/game`: `src/physics/PhysicalSurfWater.ts`, `solver.beforePush(i)` before a push.

## What it gives, on the M1 (7 graphics cores, 8 GB)
Medium at 30 pictures, riding, sea seconds 171 to 224 of wave 7232, on `claude/m1-30fps` (its Medium water is cheaper than the owner's): the sea ran at 0.642, 0.677, 0.681 and 0.686 of real time before, at 0.768, 0.759 and 0.769 after; a fourth ride after, 0.673, ran beside a backup. The pictures stayed at 29.6 to 29.7
a second. The processor's own work fell from 15.1 to 14.2 ms a step, so nearly all of the gain is the order. **Not measured:** this clean branch by itself, the M4 Pro, High.

## The same bytes
`scripts/m1-cpu-ab.ts` holds two trees against each other step by step: every array of every snapshot, and the whole state at the end. Medium's sea (`--sea standard`, wave 7232), before and after, on the line of `claude/m1-30fps`:

| Sea second | Rider | Steps | Snapshots that differ | State at the end |
|---|---|---|---|---|
| 178 | none | 65 (part 1), 65 (part 2) | 0 | same |
| 200 | none | 45 (part 1) | 0 | same |
| 178 | placed on the wave | 65 (part 1) | 0 | same |
| 178 | standing 68 of 70 steps | 70 (all) | 0 | same |
| 200 | standing 48 of 50 steps | 50 (all) | 0 | same |

In the last two the water sent ahead was noted when it was sent and looked at again at the next step: nothing had changed it (0 of 118). Beach, point and reef: a new test holds the new order against the ordinary one, 40 steps each. **Not held against the old tree this way:** Big, Small, the other spots.

## Whole test rides, a553098f2 against this branch
`scripts/stability-ride.ts` bundled from both trees, the address of `docs/research/stability/address.txt`, no card. Every row held against its twin to the last digit (the wall clock left out):

| Ride | Rows | Frames ridden | Rows that differ |
|---|---|---|---|
| test wave, straight ahead (`TW=ride none:straight`), falls after 2.48 s in both | 153 | 147 | 0 |
| test wave, a snap to the right, falls in both | 95 | 89 | 0 |
| test wave, a catch and a turn to the left, falls in both | 217 | 211 | 0 |
| Medium's own sea, `hisway`, stands twice, no fall | 619 | 604 | 0 |

All four are through (12:48 UTC): 1,084 rows, none differs.

## Tests on this branch
- Types: clean.
- The five test files this branch changes (water sent ahead, solver, front, roller, drawn edges): 112 of 112 pass, on this branch, 26 December 10:25 UTC.
- On `claude/sea-step-30` (the same code): 122 tests of the runner, the host, the saved sea and the foam engine, 121 pass; the one reads a file that is not on disk in our sparse folders. 20 of the long sea tests pass; one ran out of time beside the night rides (1774 s of 900), no comparison in it failed.
- **Not run: the whole suite.** Here one long sea test takes half an hour beside the rides. Please run it on the M4 Pro, above all `SurfZoneSimulation.test.ts`.
