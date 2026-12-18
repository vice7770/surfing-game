# Canyon edge change

## Decision · 18 December 2026

**Keep the current game setting.** The opt-in `faceBounded` trial gets one steep ride through two seconds but loses one ordinary ride. It does not meet the climb or repeatability criteria for a playtest. Keep the top turn, back-foot work and Snap on hold.

| Same S drives, two seconds from the fork | Current face model | Bounded sample |
|---|---:|---:|
| Steep pocket on four waves | 0/12 | 1/12 |
| Paired plain water | 11/12 | 10/12 |
| Steep, back-foot switch omitted, Big 4 wave 1 | 0/4 | 1/4 |
| Plain, back-foot switch omitted, Big 4 wave 1 | 3/4 | 3/4 |

**Measured.** All 12 candidate orders still reached at least 35° with reserve above 0.25. Only Big 4 wave 1 tick 884 survived. Rider course advanced 30.31° in two seconds, with horizontal speed falling from 5.752 to 3.331 m/s. Mean turning force over the first 0.60 s fell from 0.025 to 0.010 body weights on that start. Tick 917 fell at 0.933 s instead of 1.133 s. On Big 1 wave 9 the plain tick 653 fell at 1.950 s instead of staying up. Big 4 waves 8 and 11 produced no additional steep survivors. [Paired results](edge-check.csv) include early failures. The four settings on wave 1 are a switch check on the same starts. They add no independent waves.

## Where the change of edge breaks down

**Measured.** The diagnostic replays matched all 30 archived press records checked, including the additional rearward posture controls. The [summary](edge.csv) retains the 24 S records and both sides of the 926 posture comparison. From the first reversal input through +0.20 s or separation, the pressure brake withheld **zero degrees** on all 12 steep starts. Nine hit an ankle rest bound. The actual rail narrowed the allowed command on eight. Eight had at least one substep where the feet could not provide the requested coupled motion. Those counts can overlap. They do not prove that loosening an ankle limit would keep the board under the rider.

- **917, loaded.** At +0.20 s the held reference was +2.27° and the actual rail was −24.78°. The ankle had not clipped. The first infeasible substep ended at +0.3615 s and the first light one at +0.4052 s. Capture separated at +1.1292 s with 0.303 body weights normal load. The rider was loaded again when the test fired.
- **671, early loss of support.** The first infeasible contact was at +0.0615 s, ahead of the previously reported zero capture margin at the +0.217 s frame. The first light substep was +0.2958 s. The posture test fired at +0.5458 s with 0.2516 m error, zero normal load and the flight limit active. The flight timer itself did not trigger the fall.
- **926, posture control.** The rearward body target delayed the first infeasible substep from +0.2375 s to +0.2667 s. First light came at +0.6427 and +0.6479 s respectively. The original rider separated on capture at +0.7635 s. The control recovered. Losing contact for a moment does not by itself decide the outcome.

See the [controller, ankle and board timeline](edge-focus.csv) and [substep transitions](edge-contacts.csv). Substep times are more precise than the frame-stamped scores used for survival.

**Same incoming state.** At the start of the order frame on the 917 pocket history, substituting plain water raised the surface at board position by 8.96 cm and changed newly entrained mass from 0.042 to 70.29 kg. At the start of frame +12 the same swap took bottom wet area from 0.296 m² to zero. On the plain history at the order, substituting pocket water dropped the surface 19.61 cm. The two histories see very different support. A full water swap cannot isolate a slope effect.

**Interpretation and next test.** The initial shortfall reaches the physical support under the feet while the planner is still advancing. An earlier planner release cannot recover degrees the brake never took. The bounded trial tested whether a smaller slope input to the empirical prediction would help. Its result varies by wave and sacrifices speed. In exploratory wave 1 checks, biasing ankle rest toward the face or damping deck rotation also failed to produce a repeatable turn. Next compare required and delivered foot impulses and the contact constraint that binds first, starting on the neutral climb before 671 and contrasting 917. Keep the existing rail safety, force limits, wave, fins and fall rules. Require speed and course retention as well as survival on several waves, then a separate holdout before play. No builder acknowledgement or human feel verdict yet.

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

Use `waterPicture=faceBounded` in place of `waterPicture=face` on the same local game address. This tests bounding just the empirical balance model's cross-slope input to ±0.35 rad (about 20°), before its existing delay and forecast. Actual water samples, rail angle, planing, fins, contact and falls are unchanged. The forecast itself can exceed the sample bound. The existing switch and defaults remain available. The paired evaluation below rules it out for general use.

Run `python3 -B "$T/edge_check.py"` after recording with the new build. For incremental work run that command with seed and wave as separate arguments for each of 4 1, 4 8, 4 11 and 1 9, then use `--reuse` alone to export. The first wave adds both modes without the optional back-foot switch. `same` compares the full press record with the base for the bounded trial, or with the corresponding bench setting for a Play row. The entry and two-second ground speeds are m/s. Course is signed rider bearing change until separation or two seconds. Turn is mean signed turning force across the rider's path over the first 0.60 s in body weights, blank on earlier falls. Missed orders count as failures.
