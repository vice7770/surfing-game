# 3.8b registration: the designs, the levers, the lines and the predictions

*Builder: Claude Opus 5.5, high effort, 2026-12-01, about 14:25 UTC. Branch `claude/agile-compress`, from
`claude/lower-stance` `aab0c5a6` (brief `81e29a44`). Written and committed before any ride of a design below is run or
read. Read before this registration: 3.8a's README and rows (`<scratch>/38a/`), and the model probe's output
(`model-probe.ts`, `<scratch>/38b/out/model-l0.jsonl`), which is a design-level reading, not a ride.*

## What was read before registering (and why it shapes the levers)

1. **The steady turn's aim does not change with the picture in a plain steer.** The steady turn (`steadyTurn`) holds the
   twist asked, which is 0 for the stick's steer, so the twist's spring and damper carry no torque in the equilibrium:
   on the model probe the aim's yaw rate, slip, ankle and twist torque are the same to 2e-10 on today's picture and on
   the legs' twist (4 speeds × 4 depths × 3 rails, lean 20°). The aim changes only where a twist is asked (Snap, and the
   test wave's placed start if its balance asks one). So in the bench's turns the picture acts through the filter, the
   prediction and the gains.
2. **The gains move most in the deep stances.** At 6.5 m/s, rail 15°, the twist command's gain on the body's bank goes
   −338.8 → −279.7 (Compress) and −307.7 → −197.2 (the tuck), on the board's yaw rate 29.0 → 23.8 and 27.1 → 17.8, on
   the twist's angle +12.6 → +28.1 and +13.2 → +36.1; standing tall moves least (−348.5 → −324.6 on the bank).
3. **The model's closed loop on the braced plant.** Today's design on the braced plant has a least damping of 0.13–0.48
   (at 0.43–0.65 Hz with no rail), against 0.59–0.68 for today's design on today's plant; the design on the legs'
   picture gives 0.60–0.68 back at every point read (48 points, 5.5–8.5 m/s) (`model-l0.jsonl`). This is the model's mismatch, not a prediction of
   the rides (the model does not show 3.8a's 2.5–3 Hz swing as least damped).
4. **The aim is not what holds the turn back.** In 3.8a's `braced` rows (Canyon Big seeds 1–3, the 36 turns per stance,
   o rows, tS 1.5–2.0, signs toward the steer, medians) the reference's yaw rate is 38–42 deg/s while the predicted
   board's is 15.5 (tall), 3.2 (Compress) and 0.5 deg/s (Crouch) (today: 19.2, 9.8, 7.1); the rail 17.3 / 12.8 / 10.1°
   (today 18.6 / 16.3 / 13.1); the twist command 18.1 / 18.2 / 15.2 N·m toward the steer (today 12.4 / 6.7 / 0.2).
   So raising the aim's turn for the asked lean (its yaw rate) would ask more of an aim already 3–80 times the board's
   rate; it is registered below as not ridden, with this reason.

## The switches (off by default, pinned off online)

- `?twistPicture=on`: only with `?legTwist=chain|braced`. The balance's picture (`DesignWeights.twistLegs`) gives the
  twist the legs' stiffness and damping at each schedule knot's depth, `legTwistAt(depth)`: 20 + 800 (0.085 / (0.705 −
  depth))² N·m/rad and 3 + τ × that N·m·s/rad (τ 0.3 s for `braced`). The filter, the prediction, the gains and the aim
  follow; weights, senses, delay, bounds and commands are unchanged.
- `?legTwistDamp=0.5|1`: only with `?legTwist=braced`, a sensitivity: the twist's whole damping moved from `braced`'s
  toward 3.8a's CF8 (12 N·m·s/rad) by that share λ, the legs' stiffness kept; with `twistPicture` the picture moves too.
  Body and picture at λ = 1: 12 N·m·s/rad at every depth; λ = 0.5: tall 9.2, Compress 12.8, the tuck 20.9.

## The designs and runs (Canyon Big seeds 1–3, `PERIODS=12`, the bench's full stick from tS 1.0 for 1.0 s)

Every run: the twist probe (`twist-probe.ts`, 3.8a's stance probe with the two keys added), his address
`&cueLater=on&plantFloor=6&flows=three` plus the switches, the scripts tall / Compress / Crouch left and right, the
three straight rides and the twin. Labels by the report's own cause rule.

| id | address added | role |
| --- | --- | --- |
| `ctl-braced` | `&legTwist=braced` | this branch's bundle reproducing 3.8a's `fix-braced` rows (control: every f, o and w field equal on the shared rides) |
| **D1 `pic`** | `&legTwist=braced&twistPicture=on` | **the design**: the balance designed for the braced twist |
| S1 `pic-l05` | `&legTwist=braced&twistPicture=on&legTwistDamp=0.5` | the damping sensitivity, λ = 0.5 |
| S2 `pic-l1` | `&legTwist=braced&twistPicture=on&legTwistDamp=1` | the damping sensitivity, λ = 1 (CF8's damping with the legs' stiffness) |

**Lever A (the aim's turn for the asked lean): registered, not ridden.** Item 4 above: the aim already asks 38–42 deg/s
against a board at 0.5–15.5; the picture leaves the aim unchanged in a plain steer (item 1). Nothing is built for it.

## The lines (rule 9), on each design and stance, paired with today

Today is 3.6j's off physics with 3.6j's labels, ridden as 3.6z's switch-on rows (`<scratch>/38a/runs/today36z`, 144 of
144 rides equal to 3.8a's knobs-off control); `braced` is 3.8a's `fix-braced`. On the 36 Big turns of each stance:

1. **Falls:** balance falls ≤ 9.
2. **Turn:** the paired heading change toward the steer from tS 1.0 to 2.5 (the o row's `hdg`, world frame), on the rides
   up at tS 2.5 in both, has a median ≥ 0 against today. Reported beside: the same against `braced`, against standing
   tall's under the same design, and the medians over every ride up at tS 2.5.
3. **No lost rides:** no ride that lasts 5 s today falls.
4. **The report:** the full stability report (`--mode full --jobs 3`) with the design's switches on has no group with
   more balance falls than `baseline-full.json`. Run for D1; and for S1 or S2 if one meets lines 1–3 in Compress where D1
   does not.

**A design passes** when Compress meets all four lines. Crouch and tall are reported the same way, with the straight
rides and the test wave beside. A design that keeps the falls down by turning less does not pass (line 2).

## The regressions (the 16 of 3.8a §5.1)

Each of the 16 is read from D1's full report against the baseline (`braced`'s 16 against D1's). A ride still regressing
is traced on its frames (the test wave's placed start re-ridden with the twist probe, `braced` and D1, as 3.8a's
`twprobe/`): whether the twist reaches its stop, the twist command against the aim, and which margin ends it. A
physical fix is built only where the trace names one, behind its own switch, and registered in an addendum before its
rides.

## Predictions (before any ride of these designs)

- `ctl-braced`: equal to 3.8a's `fix-braced` on every shared ride's f, o and w fields (only drawing changed since).
- D1: Compress balance falls 6–10, paired H against today −1° to +2° (median); Crouch 4–8, −3° to +1°; tall 11–15,
  −2° to +1°; lasting rides lost 0–1 (tall's s3 w6 left). The test wave's placed-start regressions: at most half fixed
  (the start's twist is not at its stop under `braced`, and the picture does not change the stiffness); the Snap ones
  fixed (Snap asks a twist, so its aim's torque is now right).
- S1 / S2: Compress within ±2 falls of D1; the deep turn by tS 2.5 up 0–2° from D1 as the tuck's damping falls; tall's
  turn down 0–2° as its damping rises (CF8: −2.05°).

## Addendum 1 (14:42 UTC, after reading D1 and the braced control; before S1, S2 or the halves are read)

**What was read.** `ctl-braced` reproduces 3.8a's `fix-braced` on 162 of 162 rides (every f, o and w row, 106,189 rows).
D1 (`pic`): balance falls tall / Compress / Crouch 14 / 11 / 10 (inside the steer 1 / 4 / 1); paired H against today
−4.33 / −0.22 / −2.89°, against `braced` +5.71 / +5.05 / −0.83°; lasting rides lost against today 1 / 0 / 0; the swing
over the steer 0.89 / 0.58 / 0.38 of today's (`braced` 0.62 / 0.39 / 0.28). So the whole picture turns the deep board
faster than `braced` and gives back part of the swing; it misses lines 1 and 2 in Compress.

**The halves (a diagnostic, not a design choice).** Which half of the picture costs the stability and which buys the
turn: `?twistPicture=estimate` (the filter's, the prediction's and the aim's model from the legs' picture, the LQR gains
today's) and `?twistPicture=gains` (the gains from the legs' picture, the rest today's), each with `&legTwist=braced`,
on the same Big rides (runs `half-est`, `half-gains`), judged and reported by the same lines.

**Predictions.** `half-est`: Compress balance falls 7–10, Crouch 5–8, paired H against `braced` within ±2° (the estimate's
correction alone does not move the turn much). `half-gains`: Compress 10–13, Crouch 8–11, paired H against `braced`
+2 to +6° in Compress (the gains carry both D1's swing and D1's turn).

## Addendum 2 (15:13 UTC, after reading S1, S2 and both halves; before any full report is read)

**What was read** (Canyon Big seeds 1–3, the 36 turns per stance; balance falls tall / Compress / Crouch; paired H by
tS 2.5 against today, then against `braced`):
- S1 (λ 0.5): 14 / 12 / 11; −5.37 / −0.40 / −1.22°; +5.47 / +3.58 / −0.68°.
- S2 (λ 1): 14 / 13 / 17; −5.92 / −0.39 / −2.66°; +3.54 / +5.03 / −0.51°.
- `half-est` (the picture's model in the filter, prediction and aim; today's gains): 10 / **7** / 5; −8.48 / **+0.55** /
  −6.46°; +0.25 / −0.75 / −1.02°; lasting rides lost against today 1 (tall's s3 w6 left) / **0** / 0.
- `half-gains` (the picture's gains; today's model): 16 / 12 / 10; −3.60 / +1.42 / −1.34°; +7.20 / +6.35 / +0.80°;
  lost 1 / 1 / 1 (s3 w3 left, Compress and Crouch).

**So `half-est` meets lines 1–3 in Compress** (D1 does not), and its full report is run beside D1's for line 4, with
the same address plus `&twistPicture=estimate`. It is a diagnostic half by registration: its gains are today's, not the
picture's, so it is reported as the half that carries the stability, not as the brief's design.
