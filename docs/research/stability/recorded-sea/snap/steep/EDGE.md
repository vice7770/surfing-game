# Canyon edge change

## How to repeat the measurement

Start from an empty `for-codex` at the repository root with Node 22, npm dependencies installed and Python 3.11 or newer. Allow disk space for four windows and the two lens logs (about 10 GB plus the recorder's reserve). The [existing bench](COMMANDS.md) defines the water and input settings. No raw water belongs in git.

```sh
set -e
T=docs/research/stability/recorded-sea/snap/steep
test ! -e for-codex
python3 -B "$T/build.py" --edge
python3 -B "$T/run.py" live 4
python3 -B "$T/run.py" live 1
python3 -B "$T/edge_run.py"
python3 -B "$T/edge_reduce.py"
python3 -B "$T/edge_pair.py"
```

The two live jobs can overlap. A replay can start as soon as its window closes, for example `python3 -B "$T/edge_run.py" 4 1`. Each replay must stay in bounds, reproduce every foam lens table value, and exactly match its original full press record in [the archive](rows.jsonl.gz). The seeds, waves, drives, order ticks and entry cutoff are frozen in [starts.csv](starts.csv). The replay also runs the saved 0.30 m body-target control on the adjacent lineup. The contact table retains this control only at tick 926.

## Reading the numbers

- Time zero is the end of the first frame with the reversal input. The first changed input spans −1/60 s to 0. Positive bank and roll mean toward the new turn, the board's +x side down. These selected turns all use the same sign. The controller reads the incoming board during the indicated zero-based substep of each 60 Hz frame. The first substep can still use the previous command.
- `ref` is the plan used now. `proposal` is next tick's lean before the pressure brake. `accepted` is the stored result. `age` counts queued control ticks after the previous frame's pressure sample. `cop` is signed metres across the deck and `push` is the magnitude of that earlier mean force in body weights. `share` is the contribution of the water controller. Angles including ankle rest are in degrees, angular rates in degrees/s, torques in N·m.
- `raw` drives the ankle after blending and sign conversion. `sent` is the bounded controller output. `target` applies the actual substep's range and face-relative rail limit, then the motor follows with `rest`. `sched` is the planner's scheduled angle. The measured `rail` subtracts the local water tilt from board roll during preparation. The summary counts clipping, extra restriction by the rail (`bite`) and sole torque limiting over all substeps from the first input to +0.20 s or separation.
- End-of-frame `ground` is horizontal rider speed in m/s, `course` the rider velocity bearing, `nose` the board bearing and `pitch` positive nose up. `turn` is foot force across the rider's ground velocity and `force` its magnitude, each in body weights. `wet` is bottom area in m². Roll impulses (`J_*`) are N·m·s about board +z, positive lifting +x. The rider term is a residual. `apart` counts substeps where the coupled contact solution could not be applied. Its bank acceleration attribution cannot be used there.
- Contact events give the exact substep end relative to the fork. Normal load is in body weights. Below 0.20 the capture test freezes. Blank capture readings mark that hold. On a loaded substep, across position is `point + drift / omega` in metres. The across limit is `half + rx`, the fore and aft limits are `front + rz` and `back + rz`. Capture requires both `beyond` and `weightPast`. Posture requires more than 0.25 m error with an active limit. Flight time is in seconds.
- [Same-state pairs](edge-pair.csv) take the **first** substep of every third frame around 917. Each history supplies the native incoming board, added mass history, prepared rider, controller and body water forces. Only the board's water sampler changes. A fresh copy of the native solve must repeat exactly, including motion, foot impulse and wetting. The alternate result is discarded after one substep. `level` is surface height minus board position y in metres, `mass` and `entrained` are total and newly entrained added mass in kg. This comparison includes the change in immersion.

## First opt-in candidate

Use `waterPicture=faceBounded` in place of `waterPicture=face` on the same local game address. This tests bounding just the empirical balance model's cross-slope input to ±0.35 rad (about 20°), before its existing delay and forecast. Actual water samples, rail angle, planing, fins, contact and falls are unchanged. The forecast itself can exceed the sample bound. The existing switch and defaults remain available. This is a trial pending paired evaluation.

Run `python3 -B "$T/edge_check.py"` after recording with the new build. For incremental work run that command with seed and wave as separate arguments for each of 4 1, 4 8, 4 11 and 1 9, then use `--reuse` alone to export. The first wave adds both modes without the optional back-foot switch. `same` compares the full press record with the base for the bounded trial, or with the corresponding bench setting for a Play row. The entry and two-second ground speeds are m/s. Course is signed rider bearing change until separation or two seconds. Turn is mean signed turning force across the rider's path over the first 0.60 s in body weights, blank on earlier falls. Missed orders count as failures.
