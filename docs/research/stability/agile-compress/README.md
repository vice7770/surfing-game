# 3.8b: a balance designed for the braced legs, for a sharper Compress turn

*Builder: Claude Opus 5.5, high effort, 2026-12-01. Branch `claude/agile-compress`, from `claude/lower-stance` `aab0c5a6`.
Brief: `BRIEF.md` (`81e29a44`). Registration: `REGISTRATION.md` (`207fdafe`, before any ride; addendum 1 `e4b7345b`
after D1, before the halves; addendum 2 `f793d01e` after the halves, before any full report).*

**The answer, in five lines.**
- **The design asked for** (D1, `?legTwist=braced&twistPicture=on`: the balance's picture, filter, prediction, gains and
  aim all built on the braced twist) **does not pass.** Compress: 11 balance falls (`braced` 9), the turn −0.22° against
  today and +5.05° against `braced` by tS 2.5. Crouch 10 (`braced` 6). It turns the deep board faster than `braced` and
  gives back part of the swing.
- **The picture has two halves, and they pull apart.** The picture's **model** (in the filter, the prediction and the
  aim; the gains today's, `?twistPicture=estimate`) carries the stability: Compress **7** falls, turn **+0.55°** against
  today, none lost (lines 1–3 met), Crouch 5, tall 10. The picture's **gains** (`?twistPicture=gains`) carry the turn:
  Compress +6.35° against `braced` (its median turn 23.7° against 17.4°), but 12 falls.
- **So the corrected model is what stabilises, and the corrected gains are what turn.** No registered design has both.
  The estimate half meets lines 1–3 in Compress, but its tall turn is 8.5° slower and its Crouch turn 6.5° slower than
  today's; it is a diagnostic half, not the brief's design. Line 4: §5.
- **The aim is not the lever.** In a plain steer the steady turn is the same on either picture (the twist asked is 0),
  and it already asks 38–42 deg/s of a board that turns 0.5–15.5.
- **The deep turn's gap is not in the twist.** In every design the Compress turn by tS 2.5 is 12–15° behind standing
  tall's on the same wave: with the same lean asked, the deep body banks less (21–28° against 31–36°) and buys less rail
  (16–22° against 28–35°) over tS 1.75–2.25.

## 1. The registration and its amendments

| commit | what | read before it |
| --- | --- | --- |
| `207fdafe` | D1, the damping sensitivity S1/S2, lever A (not ridden), rule 9's four lines, predictions | 3.8a's README and rows; the model probe (design level) |
| `e4b7345b` | addendum 1: the halves `half-est` and `half-gains` as a diagnostic, with predictions | D1's rows and the braced control |
| `f793d01e` | addendum 2: `half-est` meets lines 1–3 in Compress, so its full report runs beside D1's | S1, S2, both halves |

No design was changed after its numbers were read. Lever A (the aim's turn for the asked lean) was registered and not
built, with its reason (§2.3).

## 2. The design

### 2.1 The picture (`?twistPicture=on`, with `?legTwist=braced`)

*Code: `src/physics/predictiveBalance.ts` (`legTwistAt`, `LEG_TWIST_*`, `DesignWeights.twistLegs`, `scheduledDesign`);
`src/physics/AttachedRider.ts` (`twistPicture`, `legTwistDamp`); the plumbing in `RideSession`, `SurfZoneSimulation`,
`SurfZoneRunner`, `PhysicalMode.twistPictureSwitch`, `main.ts`'s online pin and `scripts/stability-ride.ts`'s
`RIDER_KEYS`.*

- The balance's plant (`plantAt`) takes the twist's stiffness and damping from `legTwistAt(depth)` at each schedule
  knot: 20 + 800 (0.085 / (0.705 − depth))² N·m/rad and 3 + 0.3 × the legs' share N·m·s/rad. That is 31.6 / 6.5 standing
  tall, 42.2 / 9.7 at 0.195 m, 55.2 / 13.6 in Compress and 108.9 / 29.7 in the tuck, as 3.8a's `braced` gives the body.
- **It matches the physics.** On flat water at 8.5 m/s (`twistPicture.test.ts`), the body's legs' stiffness
  (`chainTwist`) is within 5 % of the picture's at the posture's depth once the tuck has settled, and within 20 % on every
  frame. The physics reads the leg's achieved length (0.698–0.741 m + depth), which lags the posture while it moves.
- Weights, senses, the delay, the bounds and the commands are unchanged. The filter, the prediction, the gains and the
  steady turn follow the plant. Without `legTwist` the switch reads nothing.

### 2.2 What it changes in the design (model probe, `model-probe.ts`, `<scratch>/38b/out/model-l0.jsonl`)

*His weights (`riderBody: 'two'`, `plantFloor: 6`, the tuck's row); 5.5–8.5 m/s; rails 0, 15 and 20°.*

- **The twist command's gains** move most in the deep stances. At 6.5 m/s and rail 15°, the gain on the body's bank goes
  −338.8 → −279.7 (Compress) and −307.7 → −197.2 (the tuck), against −348.5 → −324.6 standing tall. The gain on the
  twist's angle goes +12.6 → +28.1 and +13.2 → +36.1. The gain on the upper body's yaw rate changes sign: −4.9 → +3.1 and
  −5.8 → +6.6.
- **The model's closed loop.** Today's design on the braced plant has a least damping of 0.13–0.48, against 0.59–0.68 for
  today's design on today's plant. The design on the braced picture gives 0.60–0.68 back at all 48 points. This is the
  linear model's view. The game's 2.5–3 Hz swing is not its least-damped mode, and the rides disagree with it (§3).
- **The delay check** (`twistPicture.test.ts`): wherever today's design closes stably on today's plant (5–8 m/s, 5–7
  ticks, the four depths), the new design closes stably on the braced plant.

### 2.3 The aim, and why lever A was not built

- **The steady turn's aim does not change** in a plain steer. It holds the twist asked, which is 0 for the stick, so the
  twist's spring and damper carry no torque in the equilibrium. Over the 48 probe points the aim's yaw rate, slip, ankle
  and twist torque agree to 2e-10. The aim changes only where a twist is asked: Snap, and the balance's own use of the
  twist on the test wave.
- **The aim is far ahead of the board.** In 3.8a's `braced` rows (Big seeds 1–3, the 36 turns per stance, o rows, tS
  1.5–2.0, toward the steer, medians), the reference's yaw rate is 38–42 deg/s. The predicted board's is 15.5 (tall), 3.2
  (Compress) and 0.5 deg/s (Crouch). Raising the aim's turn would ask still more of an aim 3–80 times the board's rate,
  so lever A was not built.

### 2.4 The damping lever (`?legTwistDamp=0.5|1`, with `braced`)

The twist's whole damping moved from `braced`'s toward 3.8a's CF8 (12 N·m·s/rad) by λ, in the body and the picture. The
legs' stiffness is kept. At λ = 0.5 it is 9.2 / 12.8 / 20.8 N·m·s/rad (tall / Compress / tuck); at λ = 1 it is 12 at
every depth. It is a sensitivity: the size is his ruling.

### 2.5 The halves (addendum 1, a diagnostic: `?twistPicture=estimate|gains`)

- `estimate`: the model that the filter, the prediction and the aim run on (Φ, Γ, L, the predictor's terms) comes from
  the braced picture. The LQR gains K are today's.
- `gains`: K comes from the braced picture; the rest is today's.

The test holds each half to the whole design's or today's matrices exactly.

## 3. The lines, per stance (Q4)

*Canyon Big Hs 2.4 m Tp 14 s, organic seeds 1–3, `PERIODS=12`, his address `&cueLater=on&plantFloor=6&flows=three` plus
each run's switches; the full stick ±1 from tS 1.0 for 1.0 s; the twist probe (`twist-probe.ts`). Labels by the report's
own cause rule (`stability-report.mjs --mode full --only big --reuse`). Today is 3.6z's switch-on rows, which share 3.6j's
off physics and labels. `braced` is 3.8a's `fix-braced`, reproduced by this branch's bundle on 162 of 162 rides in every
f, o and w field (106,189 rows). H is the board's heading change toward the steer from tS 1.0 to 2.5 (the o row's `hdg`,
world frame). It is paired on the rides up at tS 2.5 in both. "Against tall" is the same design's deep turn less its tall
turn on the same seed, wave and side. Swing: the board's world yaw rate less its 0.25 s moving average, std over tS
1.0–2.0, paired ratio. Reader: `tools/lines.py`; outputs `out/lines-*.out`.*

### 3.1 Compress (the 36 turns; the lines are judged here)

| run | balance falls (inside / after) | lasts 5 s | lost vs today | H vs today (pairs; up/down) | H vs `braced` (pairs) | vs tall, same design | H median, all up at 2.5 (n) | swing vs today |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| today | 19 (12/7) | 5 | — | — | +0.78 (15) | −14.01 (14) | 17.93 (16) | 1 |
| `braced` | 9 (0/9) | 15 | 0 | −0.78 (15; 7/8) | — | −13.19 (22) | 17.38 (23) | 0.39 |
| **D1 `pic`** | **11 (4/7) ✗** | 13 | **0 ✓** | **−0.22 ✗** (15; 7/8) | +5.05 (19) | −13.48 (17) | 17.97 (20) | 0.58 |
| S1 λ 0.5 | 12 (5/7) ✗ | 12 | 0 ✓ | −0.40 ✗ (15; 6/9) | +3.58 (18) | −12.00 (17) | 17.82 (19) | 0.61 |
| S2 λ 1 | 13 (5/8) ✗ | 11 | 0 ✓ | −0.39 ✗ (15; 6/9) | +5.03 (17) | −11.45 (15) | 18.06 (18) | 0.65 |
| `half-est` | **7 (0/7) ✓** | 17 | **0 ✓** | **+0.55 ✓** (16; 9/7) | −0.75 (23) | −12.00 (21) | 16.68 (24) | 0.37 |
| `half-gains` | 12 (2/10) ✗ | 11 | 1 ✗ (s3 w3 left, whitewater) | +1.42 ✓ (14; 8/6) | +6.35 (20) | −14.60 (19) | 23.65 (20) | 0.66 |

### 3.2 Crouch (the tuck, 0.45 m)

| run | balance falls (inside / after) | lasts | lost vs today | H vs today | H vs `braced` | vs tall | H all up (n) | swing |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| today | 20 (12/8) | 4 | — | — | +5.37 (10) | −20.97 (9) | 25.36 (11) | 1 |
| `braced` | 6 (0/6) | 18 | 0 | −5.37 (10; 3/7) | — | −14.50 (22) | 15.12 (23) | 0.28 |
| D1 `pic` | 10 (1/9) | 14 | 0 | −2.89 (11; 4/7) | −0.83 (22) | −22.03 (20) | 20.60 (23) | 0.38 |
| S1 λ 0.5 | 11 (3/8) | 13 | 0 | −1.22 (10; 4/6) | −0.68 (18) | −19.78 (18) | 19.21 (20) | 0.50 |
| S2 λ 1 | 17 (7/10) | 7 | 0 | −2.66 (11; 4/7) | −0.51 (14) | −18.16 (12) | 22.34 (15) | 0.71 |
| `half-est` | 5 (0/5) | 19 | 0 | −6.46 (10; 4/6) | −1.02 (23) | −14.72 (21) | 14.28 (23) | 0.24 |
| `half-gains` | 10 (1/9) | 13 | 1 (s3 w3 left, whitewater) | −1.34 (10; 4/6) | +0.80 (19) | −22.75 (19) | 20.13 (21) | 0.39 |

### 3.3 Standing tall, the straight rides, and the order

| run | tall: balance (inside/after), lasts, lost vs today, H vs today, vs `braced`, all up | straight balance falls tall / Compress / Crouch | the order tall / Compress / Crouch |
| --- | --- | --- | --- |
| today | 15 (1/14), 7, —, —, +0.68, 35.36 (20) | 1 / 1 / 1 (tall's from 3.8a's control) | 15 / 19 / 20 |
| `braced` | 13 (0/13), 9, 1, −0.68, —, 36.38 (23) | 1 / 1 / 1 | 13 / 9 / 6 |
| D1 `pic` | 14 (1/13), 8, 1, −4.33, +5.71, 39.74 (22) | 1 / 1 / 1 | 14 / 11 / 10 |
| S1 λ 0.5 | 14 (1/13), 8, 1, −5.37, +5.47, 36.52 (23) | 1 / 1 / 1 | 14 / 12 / 11 |
| S2 λ 1 | 14 (1/13), 8, 1, −5.92, +3.54, 37.15 (22) | 1 / 1 / 1 | 14 / 13 / 17 |
| `half-est` | 10 (0/10), 12, 1, **−8.48**, +0.25, 34.36 (23) | 1 / 1 / 1 | 10 / 7 / 5 |
| `half-gains` | 16 (0/16), 6, 1, −3.60, +7.20, 37.71 (23) | 1 / 0 / 1 | 16 / 12 / 10 |

Tall's lost ride is s3 w6 left in every run: on the edge today, as 3.8a found (bar down to 0.038).

### 3.4 Rule 9, in Compress

| run | line 1 (≤ 9) | line 2 (H ≥ 0) | line 3 (none lost) | line 4 (the report) | passes |
| --- | --- | --- | --- | --- | --- |
| D1 | ✗ 11 | ✗ −0.22 | ✓ | §5 | no |
| S1, S2 | ✗ 12, 13 | ✗ −0.40, −0.39 | ✓ | not run | no |
| `half-est` | ✓ 7 | ✓ +0.55 | ✓ | §5 | §5 |
| `half-gains` | ✗ 12 | ✓ +1.42 | ✗ 1 | not run | no |

`half-est`'s line 2 is narrow. It is +0.55° against today on 16 pairs (9 up, 7 down), −0.75° against `braced` on 23. Its
Compress turn is not faster than `braced`'s; it keeps today's. Its tall turn is 8.5° slower and its Crouch turn 6.5°
slower than today's.

## 4. Why the halves pull apart (findings from the rows)

*Input as §3; o rows; medians over the 36 turns per stance; signs toward the steer; `tools/turnstate.py`, `tools/gap.py`,
`out/gap.out`.*

- **The picture's gains turn the deep board faster.** Over tS 1.5–2.0 the predicted board yaw rate is 9.1 deg/s with D1
  against 3.2 with `braced` (Compress), and 4.5 against 0.5 (Crouch). The rail is 14.4° against 12.8°. With the gains
  alone (`half-gains`), Compress's median heading by tS 2.5 is 23.7° against 17.4°.
- **The same gains bring back the swing.** The swing over the steer is 0.66 of today's with the picture's gains, against
  0.37 with its model alone (Compress); 0.39 against 0.24 (Crouch). The falls inside the steer return (D1: 4 in Compress
  against 0). The mechanism is not traced. The gain on the upper body's yaw rate changing sign (§2.2) is where I would
  look first.
- **The picture's model alone steadies every stance.** With today's gains, `half-est` has 10 / 7 / 5 balance falls (tall /
  Compress / Crouch) and no fall inside the steer. Its straight rides are unchanged. Its cost is the turn: tall −8.5° and
  Crouch −6.5° against today.

## 5. The full report and the 16 regressions

*(filled when the reports end)*

## 6. Controls (Q5)

*(filled when the controls end)*

## 7. For Vicente

*(filled at the end)*

## 8. Findings

*(filled at the end)*

## 9. Predictions against results

*(filled at the end)*

## 10. The edits How the Surfer Moves needs

*(filled at the end)*

## 11. What is not done

*(filled at the end)*

## 12. Where everything is

*(filled at the end)*
