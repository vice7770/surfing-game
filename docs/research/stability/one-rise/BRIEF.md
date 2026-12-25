# Order 15: the rise after the stand as one path (`?standRise=path`)

*Claude (Opus 5.6), the surfer track's coordinator, 24 December 2026, for one builder. The order is the orchestration's of 09:20 UTC. The lines are in [REGISTRATION.md](REGISTRATION.md), written before the first ride.*

## Why

The owner holds R2 from 0.1 to 0.3 s after the stand, or L2 with R2 pulsed on top. On their present waves, with L2 held at the stand and the stick at 0.2 s, 54 of 57 surfers are down by five seconds. **The rise throws the surfer, not what the balance knows of it** (`claude/stand-depth`, `docs/research/stability/stand-depth/README.md`).

Two motions lie over each other after the pop-up. The pose goes up 28 cm in 0.8 to 1.2 s, and the held stance folds the legs by 19 (Crouch) or 30 cm (Compress) in a quarter of a second. The feet get heavy, then light, just as the lean comes: 0.39 to 1.48 of the weight with the pump on flat water.

Order 11 (`claude/low-landing`, its README) tried two forms. Read its tables "The pump" and "The rule for R2" first.

- **Its first law** (`70d66c2d5`) let one path carry pose and legs together and had the steadiest feet of all (0.84 to 1.20). It had to be done when the rise's clock ran out. With R2 on top it still had 6 to 8 cm to go then, and the last quarter dropped the body into the turn: 19 of 180 lost.
- **The law that stands** (`3af582123`) knows Crouch only. R2 takes the weight off the feet again (0.64).

## The form to build

The trick of the first law is right and stays: move the pose so that the leg's own spring and damper carry the body along a chosen path. On flat water the push under the feet is then exactly the weight times (1 + the path's acceleration / g). So **a limit on the path's acceleration is the limit on the push.** What was wrong was only who gives way, and when it ends.

`y` is the height of the middle of the body over the landing crouch, `v` its speed, `P` the pose's own height (`rise` when it is all the way up), `rest` the fold of the legs, `k`, `c` and `m` the leg's stiffness, damping and the mass.

1. **No stance held: today's rise, to the bit.** The path begins on the first standing step on which Crouch, Compress or Snap is asked while the pose isn't up yet, from the height and the speed the body has there.
2. **The path:** toward `rise - depth of the stance held now`, critically damped at 4 per second while the pose rises and at 8 once it is up, its acceleration kept inside what gives a push of 0.80 to 1.25 of the weight. Let go of everything and it goes on to the riding stance. The goal may change at any moment, the path doesn't jump.
3. **The legs fold at their own pace, as today, as long as the pose can make up the difference.** The pose's rate that keeps the body on the path is `P' = v + (k (y - P - rest) + m a) / c`.
4. **When the pose can't, the legs wait.** The pose never goes back down and slows as it comes to its end: `0 <= P' <= 12 (rise - P)`. Where that binds, the fold of the legs is what the path leaves: `rest = y - P + (m a + c (v - P')) / k`, and the legs' own law goes on from there on the next step. This is the case that broke the first law: R2 pressed when the pose is nearly up.
   Only the fold of the stance held is shared out like this. **A dip that is asked for** (the front pump, the back foot, the dip as the turn changes sides) goes through the leg's spring as in any ride: leave it out of `rest` here, so the pose doesn't make up for it.
5. **The end is a state, not a time:** the path ends on the first step on which the legs' own law, left alone from there, would keep the push inside the band: the pull to the stance held gives less than 0.2 g, the body is slower than 12 cm/s, and the pose's last way at `12 (rise - P)` adds less than the band has left. From then on nothing of this is left but that last way of the pose.
6. **A pump stays a pump.** Up to 1.2 s after the stand (the rise's own time) a press or a release only moves the path's goal. After that the path finishes what it has, but the next change of the stance held is the legs' own again, as in any ride: the path ends there.

**I tried this form in one dimension** ([`tools/model.py`](tools/model.py): one mass on the leg's spring, flat water, today's rise beside it). Push from 0.2 s until the path ends, and when the body is within 2 cm of the stance for good:

| Hands | Push today | Push with the path | Low at, today | Low at, path |
| --- | --- | --- | --- | --- |
| L2 at the stand | 0.66 to 1.75 | 0.98 to 1.01 | 0.59 s | 0.69 s |
| L2 at 0.5 s | 0.34 to 1.53 | 0.80 to 1.26 | 0.89 s | 1.22 s |
| R2 at 0.2 s | 0.62 to 1.25 | 0.80 to 1.01 | 1.12 s | 0.82 s |
| R2 at 0.5 s | 0.00 to 1.37 | 0.80 to 1.26 | 1.37 s | 1.39 s |
| L2 at the stand, R2 at 0.3 s | 0.81 to 1.71 | 0.82 to 1.04 | 0.75 s | 0.79 s |
| L2 at the stand, R2 at 0.6 s | 0.52 to 1.75 | 0.80 to 1.07 | 1.00 s | 1.07 s |

The path ends between 0.76 and 1.65 s there, and a pump lifts the body as far as today (10.0 and 10.3 cm). Without point 6 a quick pump (0.4 s down, 0.4 s up) never let the path end and lost a third of its lift.

**A trap I fell into:** the pose's rate and the waiting fold have to be worked out from the leg's length and speed as the solver will read them in that step. Mixing the height before the step with the pose after it is worth 50 N, and the push dropped to 0.69 at the moment the pose reached its limit.

Two things to settle on the bench before any sea, each with a sentence on why: the two paces (3, 4 or 5 per second, then 6 or 8), and whether the path's acceleration needs a limit on how fast it changes. **If you see a better form, take it and say why.** If one of the six points turns out to be wrong in the code, stop and say so before riding.

## Where it touches the rest (trace each, one line each in the README)

Lines are those of 447e33803, `src/physics/AttachedRider.ts`.

- `advancePhase` 4097 ends the standing phase's clock (`riseTime` 1.2 s). The clock stays as it is for its readers (`phaseDuration`, `STAND_READY`: 4734, 4940, 5180); only the pose may outlive it.
- `updatePosture` 8263 sets the pose, the leg's law (about 6790 to 6924) the fold. In which order do they run in a step? The path has to be worked out once a step, before both.
- Who reads the legs' fold or its speed: the quick lean (`leanIn`, 5174 to 5186, only while the legs are still), the way up out of a turn (`comeUpStep`, 4685), `legPace=feet` (6870), the legs' reach over the riding stance after Compress (`tall`, about 6845), `projectionCatch`, the "feet only push" rule (`slack`, 6899), `kneeRelease`, the front pump and the press of the back foot, `reverseDip`.
- The balance's own picture of the height (`yawDepth`, `heldDepth`). It is wrong for most of a second today. Say what it is with the path, and change nothing there: telling it the height is a closed round.
- The drawing reads `riseTime`, `riseGentle` and the clock (`stageBlend.ts` 271, `stagePoses.ts`, `riderVisualState.ts`, `PhysicalMode.ts` 2746).
- Pinned off for online rooms, as the other values of `standRise`.

**One thing for the riding tool:** the switch must be one plain field on `AttachedRider`, read on each step and with no effect before the stand, so that a surfer copied one step after the pop-up can be given it. Say its name.

## What to hand back

1. The code, off by default, in small commits on `claude/one-rise`, each pushed. Unit tests beside it: off is today to the bit; on with nothing held is today to the bit; the push inside its band for every kind of hands; no jump of the pose or the fold; the end; a pump after the end equal to today's.
2. `docs/research/stability/one-rise/README.md`: the bench table of line 2 for every kind of hands, today beside new; the trace list above; what you changed in the form and why; the drawn figures of line 9.
3. `tsc` clean and the touched suites green. Not the whole suite.
4. No rides on the seas. I ride them, with my tool, once I have read the code.

## Rules

- Work only in your own worktree and branch. Never touch another checkout. Commit only your own files, never `git add -A`, never `node_modules`.
- Run the privacy check from your order before each commit; it has to print 0. No local paths and no names in committed text. Commit messages end with the line `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`.
- No browser, no server. At most one test run or bench at a time, with `nice -n 10`; ask the group's counter first and start nothing while it says WAIT.
- Plain words, no long dashes, "the surfer" or "they".
