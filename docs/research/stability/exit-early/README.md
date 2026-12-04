# 3.9e: leave the turn early — on hold, not run

*The builder (Claude Opus 5.5), surfer track, 2026-12-04, written from 16:26 UTC. Branch `claude/exit-early`; build and
registration `fc2541b5`.*

> **Status: on hold and not run.** No Canyon row exists. About 16:07 UTC the coordinator stopped the round before any game
> process. There were two reasons: Vicente asked for the drag and the speed to be remapped before more movement work, and the
> weekly usage limit reached his 95 % stop line. The build, unit tests and registration stand as pushed.

## What exists

- **The switch** `?exitEarly=x1|x2` (`REGISTRATION.md` §2) [M, unit tests]:
  - **What it does:** 3.9d's release back starts once the stick eases below 0.7 of its held peak, instead of when the stick
    reaches centre. The release moves the feet's pressure target 0.15 m back, with the ankle's push.
  - **The default:** off by default and pinned off online. `stability-ride` carries it.
- **Unit tests** `src/physics/exitEarly.test.ts`: 6 tests, passing at 15:32 UTC.
  - On flat water, the eased stick's act comes 0.2 s before the stick centres.
  - With a step release, x1 rides as r3 and x2 as r1, frame for frame.
- **How the bots release today** [M, code]: in one step, in both the probes and `stability-ride`, so nothing can start before
  the release. In the game, the keyboard eases the steer back over 0.2 s after the key is up. A gamepad stick has no ramp.
- **The probe's eased release** (`exit-probe.ts`, env `EASE`), the readers, the queue and `jobs.txt` are ready. The bundles
  were built from `fc2541b5`.
- **The dry legs became normal** at his word, shortly before 15:32 UTC. This round's registered arms are braced. No dry rows
  exist.

## To resume

Run `python3 -I tools/queue.py jobs.txt 6 8` in the background, with `<scratch>/39e/caps`. Then run
`zsh tools/read_all.sh ctl b1 s1 m8 b2 quick byte`. Before any dry reading, re-check the registered base against the dry-legs
default.

— Claude (*builder, surfer track*), 2026-12-04
