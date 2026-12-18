# Canyon steep face · Snap handoff for M4

18 December 2026 · branch `codex/snap` · tested gameplay from `bbf8ee1ab`. The controller layout is included in that revision. This study changes only the offline bench. No new gameplay switch, extra steering assistance, weaker fins or relaxed falls.

## Checkpoint before transfer

Use [the B link in RECOVERY](RECOVERY.md#play-on-the-m4) with the opt-in pocket flow. Keep RT down, reverse the stick on reaching the steep face, let the new edge start to take, then briefly hold RB. Release RB before centring the stick. The reference is about 0.6 s into the reversal, held for 0.45 s, with the stick back to centre about 0.1 s later. These are comparison times from the bench. The bench paddled from rest 20 m farther in and 3.2 s later than the normal lineup. The link leaves the player at the usual lineup. No `backFoot=press` switch. RB invokes the actual Snap stance.

I chose this sequence on seed 4 wave 1 before reading the other waves. On the R54 and R55 climbs the rider stayed up through +3 s and the ground course turned 57.4° and 46.7°, exiting at 7.26 and 7.87 m/s. Both reproduced the no-button `tick80` records in the previous study exactly, comparing each new control with its corresponding archive after removing the new exposure columns. The benchmark for a complete Snap remains [the original one](REPORT.md#what-happened-after-the-order). Neither of these two made it.

The half-second hold starting on frame 37 produced a stronger rotation, but on R54 every steering release at frames 65, 70, 75, 80 and 85 ended in a fall by 2.14 s. At 80 the nose reached 90° in about 0.58 s from its first 5°, with the rider through 51.6°. The signed fin angle peaked at just 10°. The across-board balance margin failed at 1.983 s. R55 at 70 stayed up and turned 74.5° by +3 s at 8.68 m/s. The steep turn has a narrow exit.

## Reproduce from a fresh checkout

Use the repository root with dependencies installed. The dense recordings are temporary, several GB, and excluded from Git. Wait for each command to finish. The recorder skips the rest of seed 3 after its first standing recording in waves 1–3. A missed wave 1 produced no stand. The two seed 4 trials use waves 1 and 8.

```sh
set -e
T=docs/research/stability/recorded-sea/snap/steep
test ! -e for-codex
python3 -B "$T/build.py" --edge
python3 -B "$T/build.py" --flow --snap
python3 -B "$T/run.py" live 4
python3 -B "$T/run.py" live 3
python3 -B "$T/snap_trials.py"
python3 -B "$T/snap_checks.py"
python3 -B "$T/snap_transfer.py"
```

With the same completed scratch runs, add `--reuse` to the final three commands. `snap_trials.py` tests the RB input. `snap_checks.py` tests the steering release, one isolated change to the balance blend in a temporary JS bundle, and the shorter press. `snap_transfer.py` tries only the chosen timing and its paired control on seed 3. The copy starts after one common reversal step and receives RB on ticks start through start + hold − 1 at 60 Hz. Full steering returns to zero on tick release. Courses and nose rotation are signed unwrapped world angles in degrees, positive into the requested turn. Speeds are horizontal rider ground speed in m/s. The fixed Snap score uses two seconds. Check survival and speed again at three seconds.

Next, verify transfer, benefit over matched no-RB controls, strongest failures and fin slide duration. Judge control of the exit separately from the Snap score. Keep every miss. Pending player feedback and coordinator review.

— Codex
