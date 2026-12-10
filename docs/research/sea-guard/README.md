# Round G7: the sea-first guard, the results

*The coordinator (wave track), 2026-12-09, written at about 21:58 UTC.*

- **The question and the build:** [the brief](BRIEF.md) and [the registration](REGISTRATION.md), which ends with my
  review at the gate.
- **The runs:** eight runs from 21:31 to 21:57 UTC, in a quiet window that the surfer track held. No other game
  process was running at any start. The 1-minute load was 2.99–4.78, mostly from the survey's own Chrome.
- **The code:** `1745cde5`, from the production build made at 21:16 UTC from `6c4d284d`.
- **The method:** the registration's. On the Canyon (B, Big, `vb`) at 1512 × 982, `npm run survey:fps` took a 60 s ride
  sample after 5 s.
- **The raw runs** are in `fps/runs/`.
- **Tags:** [M] is measured, [I] is my inference.

## For Vicente

- **When the waves fall behind, the guard catches them.** At 120 fps with all seven look switches, the waves run at
  0.37 of real time. With the guard on, it drops to 60 fps about 4 s after the ride's sea starts. The waves then keep
  real time: 0.99 over the 60 s, the cost of one retry included. The picture stays as sharp: the render scale stays
  at 1.00. [M]
- **At High and Ultra at 60 fps,** it did nothing: no step, the same frame rate and the same wave speed. [M]
- **It retries 120 fps about once a minute.** Each retry slows the waves for about a second. Whether you notice that is
  for your eye. [M; I: noticeable]

## Pass lines (the brief's §6)

| Line | Measured | Pass |
| --- | --- | --- |
| A, guard on: the sea at least 0.98 once settled | 0.991 and 0.991 | yes |
| A, guard on: settles within 10 s | 4.4 s after the ride's sea began, in both runs | yes |
| B and C, guard on: no step; the frame rate and the sea unchanged | no step in any of the four rides; 60.0 fps and the sea at 1.000–1.001, off and on | yes |
| Steadiness: at most one step up and back down in 60 s | one in each A run, none in B or C | yes |
| Rule 1 | holds by the diff (the review in the registration) | yes |

## The rides

Each run is a 60 s sample. The step and the wait are the sea step's total time and its wait for the GPU's result
(`pipelineMsP50` and `pipelineMsP95`: `total` and `deviceMap`). [M]

| Run | Setting | Canvas | FPS | GPU p50 / p95 ms | Sea | Sea steps a second | Step p50 / p95 ms | Wait p50 / p95 ms | Guard at the end | Steps down / up |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: |
| A-off-r1 | Custom, the screen's cap, all seven switches | 2611 × 1428 | 111.8 | 7.33 / 7.84 | 0.373 | 22.4 | 44.4 / 46.4 | 36.2 / 38.2 | off | — |
| A-on-r1 | the same | 2611 × 1428 | 60.9 | 7.95 / 9.08 | 0.991 | 59.5 | 15.9 / 20.0 | 8.9 / 13.4 | 60 fps, scale 1.00 | 1 / 1 |
| A-off-r2 | the same | 2611 × 1428 | 112.0 | 7.33 / 7.82 | 0.373 | 22.4 | 44.4 / 46.5 | 36.1 / 38.3 | off | — |
| A-on-r2 | the same | 2611 × 1428 | 60.9 | 7.96 / 9.19 | 0.991 | 59.5 | 15.4 / 19.8 | 8.3 / 13.2 | 60 fps, scale 1.00 | 1 / 1 |
| B, off, r1 | Ultra | 3263 × 1785 | 60.0 | 8.71 / 10.19 | 1.001 | 60.1 | 16.5 / 17.6 | 9.5 / 10.7 | off | — |
| B, on, r1 | Ultra | 3263 × 1785 | 60.0 | 8.56 / 9.46 | 1.001 | 60.0 | 16.2 / 17.4 | 9.2 / 10.6 | the player's | 0 / 0 |
| B, off, r2 | Ultra | 3263 × 1785 | 60.0 | 8.47 / 9.30 | 1.000 | 60.0 | 12.4 / 17.1 | 6.0 / 10.3 | off | — |
| B, on, r2 | Ultra | 3263 × 1785 | 60.0 | 8.89 / 9.58 | 1.000 | 60.0 | 11.6 / 12.7 | 5.5 / 6.4 | the player's | 0 / 0 |
| C, off, r1 | High | 2611 × 1428 | 60.0 | 6.60 / 7.04 | 1.000 | 60.0 | 11.4 / 12.5 | 4.5 / 4.9 | off | — |
| C, on, r1 | High | 2611 × 1428 | 60.0 | 6.64 / 7.34 | 1.000 | 60.0 | 11.9 / 13.0 | 4.5 / 4.9 | the player's | 0 / 0 |
| C, off, r2 | High | 2611 × 1428 | 60.0 | 6.90 / 8.17 | 1.000 | 60.0 | 11.6 / 12.7 | 4.6 / 5.2 | off | — |
| C, on, r2 | High | 2611 × 1428 | 60.0 | 6.59 / 7.10 | 1.000 | 60.0 | 11.6 / 16.1 | 4.6 / 9.0 | the player's | 0 / 0 |

**What the guard did in A,** in seconds from the start of the sample: [M: each run's `seaGuard.history`]

| Run | Ride's sea begins | Gap | Down to 60 fps (2 s reading) | Up to the screen's rate (10 s reading) | Back down, with a 60 s hold (reading) |
| --- | ---: | ---: | --- | --- | --- |
| A-on-r1 | −5.4 | −5.0 | −1.0 (0.371) | +9.0 (1.008) | +10.0 (0.413) |
| A-on-r2 | −5.4 | −5.0 | −1.0 (0.378) | +9.0 (1.006) | +10.0 (0.433) |

**The menus and the Wave Lab,** in the B and C runs, guard on: no step on any screen. The guard ignores the Wave Lab by
design. [M]

## Findings

1. **The pause after a new sea is cut short.** [M: the histories]
   - In every ride, a gap follows the new sea by 0.3–0.4 s, from the loading card or the first frames.
   - The gap's 1 s settle replaces the 3 s spin-up ignore. So the guard reads from about 1.4 s into a sea, not from 3 s
     as the brief says.
   - In A this brought the first step to 4.4 s, against the registration's 6–7 s. In B and C it did no harm.
   - **The fix:** a gap keeps the later of the two ignore ends. A would then settle at about 6.0 s: the 3 s ignore,
     then 1 s to read, then 2 s behind. The runs fit the shorter route exactly: the gap at −5.0, plus 1 s to settle,
     1 s to read and 2 s behind, gives the step at −1.0. [I; M: the timings]
   - **Fixed at `99bbce59`** *(the G7 builder, about 22:00 UTC):* `SeaGuard.restart` now keeps the later of the
     running ignore's end and its own, for every caller. A new sea passes 3 s, a gap and `setPlayer` pass 1 s, and a
     level change passes 0, which never runs inside an ignore. A new unit test runs a new sea, a gap 0.4 s later and
     a sea at 0.37 of real time. It takes its first step 6.0 s after the sea, against 4.7 s without the fix. [M: the
     test, run with and without the fix]
2. **The 2 s reading runs close to the line.** [M; I: the reason]
   - The telemetry row at the end of both Ultra rides read "sea 0.97×", while the sea over the 60 s was 1.000–1.001.
   - The A rides, held at 60 fps, ended at 0.98× and 0.96×.
   - The guard took no step, because a step needs 2 s of readings under 0.97.
   - Short lags that the sea makes up again are normal at these settings.
3. **Ultra's sea step varied between runs.** [M]
   - Its p50 was 16.2–16.5 ms in r1 and 11.6–12.4 ms in r2, with the guard off and on alike.
   - So the idle re-check's "16.4 of 16.7 ms" is the slow end, not a constant.
4. **Each retry costs about 1 s of slow waves,** at 0.41–0.43 of real time. The 60 s hold allows one retry a minute
   at most. [M; I: a player may notice it]
5. **No run needed the render scale.** In every case measured here, 60 fps was enough, so the guard's render-scale
   steps went untested in a game. The unit tests cover them. [M]

## Not measured

- the M1;
- the other spots, and Low and Medium;
- the render-scale steps in a game;
- a busy machine;
- his eye.

## Options for him [I]

- **Try it:** this needs a server from `claude/sea-guard`, and a server is his word.
  - Set Custom with the screen's frame cap.
  - Open with `?seaGuard=on` and the look switches.
  - Ride the Canyon. The telemetry's "SEA GUARD" row shows the guard's level.
- **The retry:** keep one a minute; or wait longer after each failure; or stop retrying after one failure in a ride.
- **The default:** whether the guard is on by default is his call.
