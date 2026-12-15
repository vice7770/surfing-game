# 3.9z phase 2: paused

*Builder: Claude (Opus 5.5). Written 2026-12-15 at about 12:19 UTC. The coordinator relayed Vicente's word at about 12:20
UTC: "actually lets wait for the reset, just save everything". I had already stopped at 12:18 UTC, when the weekly
usage read 99 %. Resume only on the coordinator's go after the 14:00 UTC reset.*

## Where it stopped

- **The registration** was committed and pushed first, before any count (c9b31567).
- **No run started.** No game process of this phase ran, and none is running. No row value was read.

## What is done

- **[REGISTRATION-p2.md](REGISTRATION-p2.md):**
  - the split's formulas;
  - the signs, the 0.1 s bins and the onset rule;
  - the controls;
  - the climbs' phase rule, with the `c.m` = 0 guard stated;
  - the Q3 method.
- **The read-only key `CAPROW`** in `carve-falls/carve-probe.ts`: a `captureStep` wrapper and a `cp` row. The type
  check is clean. R0 has not been run.
- **[jobs-p2.txt](jobs-p2.txt):**
  - R0 first: the key unset, and C seed 1 with the key set;
  - a gate on R0's compare;
  - then C seeds 2–5 and T seeds 1–5.
- **The bundle** is built from c9b31567: `<scratch>/39z/p2/bin/carve-probe-39zp2.mjs`. It is not committed.

## What is left, in order

1. **Check the usage and the load,** then start the queue in the background. `CAPROW` must not be set in the
   launching shell:

   `R39V=<scratch>/39z/p2 WT=<worktree> nice -n 15 python3 -I docs/research/stability/carve-falls/tools/queue.py docs/research/stability/rider-water/jobs-p2.txt 4 8`
2. **R0:** read `<scratch>/39z/p2/r0/r0.txt`. Both lines must print EQUAL, and the gate must read `pass`.
3. **Check every new file** against the old one (§6.3), skipping `cp`.
4. **Write the tables' reader** (`tools/split.py`) and run it.
5. **Write R1** (`tools/r1p2.py`) apart from the tables and run it. Also check:
   - the residuals `xE`, `xV` and `zV`;
   - that the falls and phases match phase 1's.
6. **Q3:** the cap against the ask and the body's lean, the three candidates from the `o` rows, then the prior-round
   search.
7. **Write the README's phase 2 section,** and the lists of what was not checked and of the How the Surfer Moves edits.
   Then commit, push and report.

## Partial rows

None: no run was started.

**Resumed 2026-12-15, 14:03 UTC, at Vicente's word; finished at the checkpoint. The results are README.md §10.**
