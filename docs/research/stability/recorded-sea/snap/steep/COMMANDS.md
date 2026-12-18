# Reproduce the steep Snap test

Run from the root of this branch. The bench and game inputs come from `4aff587db`. The two compressed files contain sampled gradients and numerical press measurements. No solver, lens, footage or replay binaries are in this directory.

## Recount in seconds

```sh
D=docs/research/stability/recorded-sea
T=$D/snap/steep
python3 -B "$T/readers.py"
python3 -B "$T/distances.py"
python3 -B "$T/figure.py"
```

This rechecks the repeat, unit-fin and neighbour identities. It runs the original `score.check`, `score.calc` and `recount.summary`, an independent continuous-time crossing and dwell check, then both `check_count.py` and `check_push.py`. The latter runs in a temporary directory with the two current run names and a guard for empty or constant series. `crosscheck.txt` keeps those historical outputs, including their original wave-relative, coarse timing conventions. Its tenths and nose-by-1.2 counts are descriptive. The fixed rule uses the full trace. No packages beyond Python's standard library are needed for this step.

## Regenerate from water

Use a fresh scratch directory named `for-codex`. The recorder consumes several GB per open window. The commands below serialize the seeds to keep the disk requirement down. The measurement run overlapped the seeds and used a 5.4 GB free-space pause threshold for the second writer. A writer pauses below its reserve and resumes when the replay consumer has released space. The consumer deletes only the completed wave's bench-generated dense window when `RETIRE=yes`. Omit that setting to keep all windows with sufficient free space. Retain the headers through export.

```sh
set -e
D=docs/research/stability/recorded-sea
T=$D/snap/steep
B=for-codex
test ! -e "$B"
mkdir -p "$B/bin" "$B/logs" "$B/sea" "$B/lens" "$B/runs/tap"
cp "$D/snap/arms.json" "$B/arms.json"
npm ci
./node_modules/.bin/rolldown "$D/sea-probe.ts" --platform node -f esm -o "$B/bin/probe.mjs"
python3 -B "$T/build.py"
for seed in 4 1
do
  nice -n 15 python3 -B "$T/run.py" live "$seed" & live=$!
  nice -n 19 python3 -B "$T/run.py" direct "$seed" & direct=$!
  nice -n 10 python3 -B "$T/monitor.py" "$seed" & replay=$!
  RETIRE=yes nice -n 10 python3 -B "$T/finish.py" "$seed" & scoring=$!
  wait "$live"
  wait "$replay"
  wait "$scoring"
  wait "$direct"
done
python3 -B "$T/export.py"
python3 -B "$T/readers.py"
python3 -B "$T/distances.py"
python3 -B "$T/figure.py"
```

The independent `direct` check uses the unmodified probe with the switch omitted. Only the first complete standing window per seed is used from this extra run. It can stop after both comparison riders finish that window. The commands above let it finish. The main live runs, direct-placement replay and pressure forks use the same fixed 60 Hz simulation.

## What each step does

* `build.py` and `drive.inc.py` build a temporary instrumented probe beside the upstream probe for relative imports and remove its source. `run.py` takes the Big job from `../tools/jobs-p1.txt`, with straight Canyon B, held break, steady foam, 12 peak periods and 16 s holds. A single solver snapshot carries the raw sea, foam table and optional pocket map. The two physical water samplers use the same solver, with the pocket included or omitted. Both live riders use the original no-reaction adapter. Placement history is checked at every trigger sample. The live lens log is written in the same step. The held configuration selects the same foam pacing in both settings (`SurfZoneSimulation.ts` around 2456), and the pocket reads the already updated state around 2774.
* `monitor.py` calls `wave.py` as each window closes. Replay rebuilds the lens table from the log with `LENS_CHECK=on`, compares the full unrounded half-second slope grid in bounds on the starting arm, and compares all emitted wave-tagged ride rows byte for byte except the final run summaries. The reference rides are straight Compress and the 0.2 s, 70° L climb with the press policy. Digests cover those ordered rows joined by LF without a trailing LF.
* `normal` keeps the standard half-second release delay. `lip34` and `lip24` add the old crest proximity gates. All use 60°, 70°, 80° L and R, steering from 0.2 s. `seek` holds off both the automatic down turn and the reversal for up to 9 s standing. It keeps the original climb and release. On seed 4 waves 1 and 3 the grid spans 0.2, 0.5 and 0.8 s, both sides and 60° through 100° in 10° steps. Wave 1 also tests `late` and `gentle` in `screen.py`. The remaining waves use the six R drives in `focused`, including three delayed turns. R heads toward decreasing world X on this arm.
* `forward` starts the same organic paddle from rest 20 m closer in (+Z) at placement tick 192, 3.2 s later. Its R targets are 55°, 65°, 75°, 85° and 95°. `aligned` adds 3 m in +X and uses 55°, 65° and 75°. The one trial called `inside` tested +26 m at tick 240 and hit the replay boundary immediately. The consumer repeats that diagnostic before retiring seed 4 wave 1. Its isolated command is below. It supplies no measurements to the comparison.
* `press_run.py` freezes the first wet in-bounds point on the downsloping face with a valid nonnegative gauge distance and at least 35° whole slope, climbing or released, heading at least 45° toward the selected side. This avoids counting a straight takeoff as a top turn. For an existing trigger that already orders on a steep face, it keeps that drive’s automatic down turn and the actual order tick. It removes exact duplicate states within each search and repeats each drive with the cut at that placement tick on both waters. The recorded pre-input location, time, speed, slope and reserve must reproduce exactly on the pocket side. The same organic commands can lead to different states. The matrix runs even on low-reserve entries. Score only after the drives are frozen. `finish.py` validates the copies before retiring a window. An out-of-bounds matrix ride fails validation.
* `atlas.py` and `export.py` join the live front metadata and measurements to the immutable placement clock. `map.ts` samples the live physical water every 30 ticks. The retained map follows the recorded wave's starting arm. It identifies the front using the smallest median discrepancy from the first stand's estimated crest advanced at 6.6 m/s over the first 10 s, requiring less than 18 m discrepancy. That speed only selects a run ID. It does not determine the mapped crest, slopes or the reach trigger.

```sh
PYTHONPATH="$T" python3 -B -c "from screen import grade,inside; grade(4,1,'inside','pocket',inside,SCAN='seek',PLACE_TICK='240',EXTRA_Z='26')"
```
