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
  today's; it is a diagnostic half, not the brief's design. Both D1 and it miss line 4 by one Medium his-way ride (§5).
- **The aim is not the lever.** In a plain steer the steady turn is the same on either picture (the twist asked is 0),
  and it already asks 38–42 deg/s of a board that turns 0.5–15.5.
- **The deep turn's gap is not in the twist.** In every design the Compress turn by tS 2.5 is 11–15° behind standing
  tall's on the same wave: with the same lean asked, the deep body banks less (20–28° against 27–36°) and buys less rail
  (16–22° against 25–35°) over tS 1.75–2.25.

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
  frame. The physics reads the leg's achieved hip-to-ankle length, whose sum with the posture's depth measured 0.698–0.741 m against the picture's 0.705 m; it lags the posture while the leg moves.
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
| D1 | ✗ 11 | ✗ −0.22 | ✓ | ✗ Medium 15 / 14 | no |
| S1, S2 | ✗ 12, 13 | ✗ −0.40, −0.39 | ✓ | not run | no |
| `half-est` | ✓ 7 | ✓ +0.55 | ✓ | ✗ Medium 15 / 14 | no |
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
  against 0). On the test wave's catch in Compress (§5.3) the swing shows in the twist command: with the picture's gains
  it rings between its ±100 N·m bounds at about 2.5 Hz, as today's does, where `braced` keeps it within 10–68 N·m. Why
  those gains ring is not traced; the sign change of the upper body's yaw-rate gain (§2.2) is where I would look first.
- **The picture's model alone steadies every stance.** With today's gains, `half-est` has 10 / 7 / 5 balance falls (tall /
  Compress / Crouch) and no fall inside the steer. Its straight rides are unchanged. Its cost is the turn: tall −8.5° and
  Crouch −6.5° against today.

## 5. The full report (line 4) and the 16 regressions

*`npm run report:stability`'s two bundles built from `e4b7345b` (whose `src` is the final code's), `--mode full --jobs 3`,
his address plus `&legTwist=braced&twistPicture=on` (D1) and `&legTwist=braced&twistPicture=estimate` (`half-est`), run at
once, 15:13–15:55 UTC, 41.3 min each. Every one of the 33 processes in each printed the switches built as asked; the
predictor's weights carried `twistLegs: 'braced'` (and `twistLegsPart: 'estimate'`). Against `baseline-full.json`.
`braced` is 3.8a's switch-on full report (`<scratch>/38a/full-on/`). Reader: `tools/report_on.py`; ride rows:
`tools/ftrace.py`, `tools/twtrace.py`.*

### 5.1 Line 4: balance falls by group (now / baseline)

| group | `braced` | D1 | `half-est` |
| --- | --- | --- | --- |
| tw-catch | 11 / 11 | 11 / 11 | 10 / 11 |
| tw-ride | 13 / 13 | 11 / 13 | 13 / 13 |
| **med** | **16 / 14** | **15 / 14** | **15 / 14** |
| big | 52 / 77 | 58 / 77 | 45 / 77 |
| … of which med his way | 2 / 0 | 1 / 0 | 2 / 0 |
| … of which Big Snap | 23 / 22 | 22 / 22 | 22 / 22 |
| regressions / improvements | 16 / 112 | 15 / 84 | 17 lines (16 rides) / 119 |

**Line 4 misses for both, on Medium, by one his-way ride.** D1's med his-way fall is `med:s1:w6:hisway` at +5.02 s, a
ride whose lowest reserve is 0.000 today. `half-est` adds `med:s3:w12:hisway`, which falls at +5.00 s.

### 5.2 `braced`'s 16 regressions under D1 (and `half-est`)

| ride (`braced`'s regression) | today | `braced` | D1 | `half-est` | why |
| --- | --- | --- | --- | --- | --- |
| `tw-ride:compress:straight` | +4.82 | +2.57 | **lasts** | +3.60 | **Fixed by D1.** The placed start: today the twist rides at its 0.87 rad stop; with the legs it cannot reach it, and the balance designed for the soft twist drives it to its 100 N·m bound and spins the board (3.8a). Designed for the braced twist, D1's command stays at 25–40 N·m, the twist at 20–40°, and the ride lasts (`twprobe/ride_compress_straight_pic`, tS 1.0–3.0). With today's gains (`half-est`) it still falls: **the gains fix it** |
| `tw-ride:hisway` | +4.82 | +2.57 | **lasts** | +3.60 | the same ride as above (his way is Compress held, steer centred) |
| `tw-ride:crouch:straight` | +4.50 | +1.53 | **+4.90** (later than today) | +1.68 | the same start in the tuck; fixed by the gains |
| `tw-ride:none:right` | +4.57 | +2.42 | +2.52 | +2.20 | **Stays.** Tall steering right from the placed start. In every run the twist leaves its stop in the steer (off 52° → 14° by tS 1.7). Today the twist command swings ±30 N·m there; with the legs it swings −79 → +91 N·m (`braced`) and −77 → +100 N·m (D1, its bound, tS 1.5–1.7), the board's yaw rate reaches −155 to −310 deg/s by tS 1.8–2.1, and the capture point ends it (`twprobe/ride_none_right_{off,braced,pic}`). The swing in the twist channel, larger with the legs, at the steer |
| `big:s1:w8:snap:right` | low 0.112 | low 0 | **fixed** | low 0 | Snap aims with the twist (`snapAim`). The picture's aim holds that twist with the braced stiffness's torque |
| `big:s3:w6:snap:right` | — | fall 0.32 s sooner | **fixed** | fixed | as above |
| `tw-catch:snap:right` | low 0.192 | low 0 | **fixed** (low 0.305) | low 0 | as above; with today's model in the aim (`half-est`) it stays |
| `big:s3:w6:none:left` | lasts, low 0.038 | +2.82 | +2.65 | +2.68 | **Stays.** The ride on the edge today, tipped by every body change (3.8a: every variant and five counterfactuals) |
| `big:s1:w9:none:right` | +3.48 | +2.30 | +2.20 | **lasts** | **Stays under D1.** Tall's turn; D1's tall swing is 0.89 of today's against `braced`'s 0.62 (§3), the picture's gains. `half-est` fixes it |
| `med:s3:w6:none:left` | +3.90 | +3.15 | +3.45 | +3.53 | **Stays** (0.45 s sooner). A tall steer on Medium that falls today too; the yaw peak 163 against 153 deg/s. The tall swing as above; not traced further |
| `med:s1:w6:hisway` | lasts, low 0.000 | +4.63 | +5.02 | +4.50 | **Stays.** A ride with no reserve left today; D1 holds it to +5.02 s, past the 5 s hold, and the report counts it. It is line 4's miss |
| `med:s2:w11:hisway` | lasts | +4.77 | **lasts** | **lasts** | fixed by both |
| `med:s1:w10:hisway` | low 0.38 | low 0.13 | **fixed** | **fixed** | fixed by both |
| `med:s2:w2:hisway` | low 0.15 | low 0.03 | **fixed** | **fixed** | fixed by both |
| `big:s2:w12:crouch:left` | wave, low 0.128 | wave, low 0 | wave, low 0 | **fixed** (0.129) | **Stays under D1.** The wave throws these rides in every run (cause `wave`); the reserve reaches 0 just before the wave's fall (D1 +3.05 and +3.73 s) |
| `big:s2:w16:crouch:left` | wave, low 0.160 | wave, low 0 | wave, low 0 | **fixed** (0.216) | as above |

**D1 fixes 9 of the 16:** the test wave's placed start in Compress, his way and Crouch, the three Snap rides, and three of the
four Medium his-way rides. **7 stay:** tall's steer from the placed start, three tall turns (one on the edge today), one
Medium his-way ride with no reserve today, and two wave-thrown Crouch rides.

### 5.3 D1's own new regressions (8)

| ride | today | D1 | why |
| --- | --- | --- | --- |
| `big:s1:w6:snap:left`, `big:s1:w9:snap:right`, `big:s3:w9:snap:left` | +2.25, +2.95, +3.68 | +1.97, +2.15, +2.48 | **Snap is driven harder.** The picture's aim holds Snap's asked twist with the legs' stiffness. **(inference)** In the steady turn the twist torque is about k ψ, 55–109 N·m/rad × ψ against 20 × ψ. With it the board's yaw rate swings ±105 deg/s over tS 1.5–2.0 (`braced`: at most ±78), and the margin ends the ride; on s3 w9 the grip does (its least term at +2.47 s). Big Snap's balance falls stay 22 / 22 |
| `med:s3:w6:none:right`, `tw-catch:none:right` | +4.27, +3.78 | +3.87, +3.48 | tall's turn; tall's swing returns with the picture's gains (0.89 of today's) |
| `tw-catch:compress:left` | +3.65 | +3.12 | **traced** (`twprobe/catch_compress_left_{off,braced,pic}`): after the steer, D1's twist command rings between its ±100 N·m bounds at about 2.5 Hz (−100, +100, −100 at tS 2.2, 2.4, 2.6), as today's does from tS 2.2; under `braced` it stays within 10–68 N·m. The board's yaw rate follows (D1 −78 to +155 deg/s over tS 2.0–2.2; `braced` within ±40) and the margin ends the ride |
| `tw-ride:crouch:left`, `tw-ride:crouch:right` | +1.67, +1.92 | +1.40, +1.52 | the tuck steering from the placed start, which falls inside 2 s in every run; not traced further |

### 5.4 `half-est`'s regressions (17 lines, 16 rides)

`half-est` keeps 9 of `braced`'s 16: the placed start (4 rides), two Snap rides, the edge ride, Medium s3 w6 left and
Medium s1 w6 his way. It adds 8 ride-lines: five Big Snap rides (falls 0.41–1.16 s sooner), tall's s3 w6 right, and
`med:s3:w12:hisway` (lasted, now falls at +5.00 s). **So the placed start and Snap are fixed by the picture's gains, not
by its model.**


## 6. Controls (Q5)

| control | result |
| --- | --- |
| `./node_modules/.bin/tsc -b` | clean (the final code) |
| The shipped gain lock, `vitest run src/physics/stabilityGains` | 5 of 5; `git diff aab0c5a6 -- src/physics/stabilityGains.test.ts docs/research/stability/gains.json` empty |
| The new design's own lock (`twistPicture.test.ts`, fixture `gains-twist.json`) | the braced picture's K and delay at every schedule knot (17 speeds × 4 depths, rail 0) and its weights, from the game's own `RideSession`; the delay check (stable wherever today's design is, 5–8 m/s, 5–7 ticks, the four depths) |
| The switches inert when off (`twistPicture.test.ts`, 8 of 8) | no switch, `twistPicture` without `legTwist`, `legTwistDamp` without `braced`: flat-water rides frame-identical; the weights route returns the shipped weights; only `on`, `estimate`, `gains`, `0.5` and `1` are read |
| The touched suites (`PhysicalMode`, `PhysicalMode.barrel`, `RideSession`, `threeFlow`, `threeFlow.timing`, `lowerStance`, `SurfZoneRunner`, `twistPicture`) | 8 files, 224 of 224 |
| The deletions against the base (`git diff aab0c5a6 HEAD -- src scripts`) | 10, each a line replaced in place (the plumbing's lists, the weights' spread, the braced damping line and the two `plantAt` calls that now take `...twist`) |
| This branch's bundle with `&legTwist=braced` against 3.8a's `fix-braced` rows | 162 of 162 rides equal in every f, o and w field (106,189 rows) |
| The Canyon byte check (`scripts/m1-cpu-bench.ts`, prelude `?canyonWaves=true`, `--spot canyon --steps 3600`, a fresh state, the final code) | snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`: **at the reference** (15:55–15:59 UTC; `byte-check.txt`) |
| The switches off: the full report (`--mode full --jobs 3`, bundles from `e4b7345b`) | exit 0, 0 regressions, 0 improvements; **227 of 227 ride lines identical to `baseline-full.json` in every field** (`tools/same.py`); 15:54–16:34 UTC, 39.1 min |
| … its test-wave rides against `baseline-quick.json` | **26 of 26 identical to `baseline-quick.json`** in every field |

## 7. For Vicente

- **What I tried.** The braced legs changed the body, but the balance still thought the hips twisted as loosely as before.
  I taught the balance the braced twist. It should then plan its moves for the body it really has.
- **What happened.** The board turns faster than with the braced legs alone, about 5° more by 2.5 s in Compress. But the
  wobble comes partly back: Compress falls 11 times out of 36 (braced: 9), Crouch 10 (braced: 6). So it is not better
  overall.
- **Why.** The balance has two parts: what it thinks the body is doing, and how hard it pushes back. The right picture of
  the body makes it steadier: Compress 7 falls, Crouch 5, standing tall 10, the fewest of any version. The pushing
  designed for the stiff legs makes it turn faster, but it wobbles more. Together they mostly cancel.
- **The steady version** (the right picture, the old pushing) passes three of your four tests in Compress. But standing
  tall it turns about 8° less by 2.5 s, and Crouch about 6° less. It also makes one more of your-way Medium rides fall
  right at the end (5.0 s). I would not serve it as the answer to "more agile".
- **The surprise.** Compress turns about 13° less than standing tall on the same wave, in every version, today included.
  You ask the same lean; the low body leans less and gets less rail in the same time. The braced twist does not cause
  that, and fixing the twist will not fix it. That is where "more agile" is.
- **Snap and the test wave's standing start, broken by the braced legs, come back** with the new pushing. Snap now
  turns harder, and three other Snap rides fall sooner.
- **Your decisions.** (1) Ride D1 (`?legTwist=braced&twistPicture=on`) or the steady half (`…&twistPicture=estimate`)
  for feel. Neither passes your four tests. (2) Whether the next round goes after the deep stance's lean and rail, the
  13° gap. (3) The damping: lowering it toward 12 everywhere (the λ test) made Crouch much worse (17 falls), so the
  braced legs' stronger damping in the tuck is doing real work.

## 8. Findings

1. **The picture of the braced twist matches the physics** at the posture's depth (within 5 % settled; 20 % on every
   frame). In a plain steer it does not change the steady-turn aim (the twist asked is 0), so it acts through the filter,
   the prediction and the gains.
2. **The balance designed for the braced twist trades stability for turn.** D1 has 14 / 11 / 10 balance falls (tall /
   Compress / Crouch) against `braced`'s 13 / 9 / 6. Its turn is faster than `braced`'s (paired by tS 2.5: tall +5.71°,
   Compress +5.05°, Crouch −0.83°). Against today it is −4.33° / −0.22° / −2.89°.
3. **Its halves pull apart.** The picture's model with today's gains (`half-est`) has 10 / 7 / 5 falls, no fall inside the
   steer, and the swing at 0.67 / 0.37 / 0.24 of today's. Its turn is today's in Compress (+0.55°) and slower standing
   tall (−8.48°) and in Crouch (−6.46°). The picture's gains with today's model (`half-gains`) turn Compress +6.35° beyond
   `braced` (median 23.7° against 17.4° by tS 2.5), with 16 / 12 / 10 falls and the swing at 0.80 / 0.66 / 0.39.
4. **The picture's gains are what fix the test wave's placed start and Snap.** With them the twist command stays within
   25–40 N·m on the placed start, which lasts (Compress) or falls later than today (Crouch). They do the same for the
   three Snap rides `braced` broke. They also drive three other Snap rides harder (yaw ±105 deg/s, falls 0.28–1.20 s
   sooner).
5. **The aim is not the lever.** The reference asks 38–42 deg/s while the board turns 0.5–15.5 deg/s over tS 1.5–2.0
   (3.8a's `braced` rows).
6. **The twist's damping does real work in the tuck.** Moving it toward CF8's 12 N·m·s/rad at every depth (λ = 1, the
   tuck 29.7 → 12) takes Crouch from 10 to 17 balance falls under the picture. Compress moves 11 → 12 → 13 (λ 0, 0.5, 1).
   The damping's size stays his ruling.
7. **The deep turn's gap to tall is not the twist.** On the same wave, Compress turns 11–15° less than tall by tS 2.5 in
   every run (today −14.0°, `braced` −13.2°, D1 −13.5°, S1 −12.0°, S2 −11.5°, `half-est` −12.0°, `half-gains` −14.6°,
   paired on 14–22 rides). Over tS 1.75–2.25, with the same lean asked (50°, then 33–38°), tall banks 27–36° with
   25–35° of rail; Compress banks 20–28° with 16–22°; the tuck 20–28° with 13–22° (o rows, medians, toward the steer; `out/gap.out`). Standing tall reaches its turn with
   0.19–0.26 m of knee drop.
8. **The linear model's least damping does not predict the rides here.** Today's design on the braced plant is the least
   damped in the model (0.13–0.48) and the steadiest in the game. The braced design is well damped in the model
   (0.60–0.68) and swings more in the game.

## 9. Predictions against results (registered before each run was read)

| run | predicted | result | |
| --- | --- | --- | --- |
| `ctl-braced` | equal to 3.8a's `fix-braced` | 162 of 162 rides, every f, o and w field | held |
| D1, Compress | 6–10 falls, H vs today −1 to +2° | 11, −0.22° | falls missed by 1; turn held |
| D1, Crouch | 4–8, −3 to +1° | 10, −2.89° | falls missed; turn held |
| D1, tall | 11–15, −2 to +1° | 14, −4.33° | falls held; **turn worse than predicted** |
| D1, lost | 0–1 (tall's s3 w6 left) | 1 (that ride) / 0 / 0 | held |
| D1, test wave's placed start | at most half fixed | 3 of 4 fixed (Compress and Crouch straight, his way); tall's steer stays | **better than predicted** |
| D1, Snap | fixed | `braced`'s 3 Snap regressions fixed; 3 other Snap rides fall sooner | half held |
| S1 / S2, Compress | within ±2 of D1; deep turn +0–2° from D1 | 12 / 13 (D1 11); −0.40 / −0.39 (D1 −0.22) | falls held; turn slightly worse, not better |
| S1 / S2, tall | turn −0–2° from D1 | −5.37 / −5.92 (D1 −4.33) | held |
| `half-est` | Compress 7–10, Crouch 5–8, H vs `braced` within ±2° | 7, 5, −0.75 / −1.02° | held |
| `half-gains` | Compress 10–13, Crouch 8–11, H vs `braced` +2 to +6° (Compress) | 12, 10, +6.35° | held (at the edge) |

The registration's λ = 0.5 tuck damping reads 20.9 N·m·s/rad; it is 20.8 (29.67 + 0.5 × (12 − 29.67)). The runs used the
code's value.

## 10. The edits How the Surfer Moves needs (for the coordinator; the page lives on `claude/ride-everything`)

1. **Beside 8 (body and board solved together, `coupleYaw`), under 3.8a's `?legTwist` switch note:** "`?twistPicture=on`
   (3.8b, with `?legTwist=braced`, off by default): the balance's picture of the body gets the same legs' twist (55 / 13.6
   N·m/rad and N·m·s/rad in Compress, 109 / 29.7 in the tuck), so its filter, prediction and gains are built for it. The
   bots' Big turns then fall 14 / 11 / 10 (tall / Compress / Crouch) against `braced`'s 13 / 9 / 6, and the deep board
   turns faster than `braced` (Compress +5° by 2.5 s). Its two halves pull apart: the picture's model alone
   (`=estimate`) gives 10 / 7 / 5 falls with today's turn in Compress, and tall 8.5° and Crouch 6.5° slower; its gains
   alone (`=gains`) turn Compress 6° further than `braced`, with 12 falls." Described as a switch.
2. **The balance's chain, the steady turn (the aim):** add that in a plain steer the aim does not depend on the twist's
   spring (the twist asked is 0), and that in a full-stick turn it asks 38–42 deg/s while the board turns 0.5–15.5 deg/s
   over tS 1.5–2.0 (3.8a's `braced` rows), so the aim is not what holds the deep turn back.
3. **"What goes wrong in Compress and Crouch (measured)":** add the stance gap: today, under `braced` and in every 3.8b design the
   Compress turn by tS 2.5 is 11–15° behind standing tall's on the same wave; with the same lean asked the deep body
   banks less (20–28° against 27–36° over tS 1.75–2.25) and buys less rail (16–22° against 25–35°). Standing tall reaches
   its turn at 0.19–0.26 m of knee drop.
4. **"What to change", option E (3.8a):** add 3.8b's result — the balance designed for the braced twist trades the
   stability for the turn; the picture's model is what steadies, its gains what turn.

## 11. What is not done

- **No design passes.** D1 misses lines 1 and 2 in Compress (11 falls, −0.22°) and line 4 (Medium +1). `half-est` meets
  lines 1–3 in Compress and misses line 4 (Medium +1). Its tall and Crouch turns are slower than today's, and its gains
  are not the picture's.
- **A combined design was not built.** Examples: the picture's model with gains between today's and the picture's, or the
  picture's gains with more cost on the twist's rate. Each would need a new registration, and the choice is the
  coordinator's.
- **Why the picture's gains ring is not traced.** The ringing is seen (the twist command between its ±100 N·m bounds at
  about 2.5 Hz, §5.3); the sign change of the upper body's yaw-rate gain is the first place to look (§2.2).
- **The deep turn's gap to tall** (finding 7) is measured, not explained: why the low body banks less and buys less rail
  for the same lean asked.
- **Some regressions are explained by mechanism class only.** Not traced substep by substep: the Medium tall turns,
  `tw-catch:compress:left` and the placed-start Crouch steers. The Snap torque is an inference from the steady turn's
  equilibrium.
- **Lever A** (the aim's turn) was registered and not built, with its reason (§2.3).
- **Not served, not ridden.** Nothing was served for his ride. How the Surfer Moves is not edited (§10 lists the edits).
- **The water-physics advisor was not consulted:** no question about the water came up.
- **The quick report was not run on its own** after each change. Its 26 test-wave lines were read from each full report
  (they are the quick report's processes), as in 3.8a. The Big bench runs stood in for the quick run between changes.

## 12. Where everything is

- **This folder** (`docs/research/stability/agile-compress/`): `BRIEF.md`, `REGISTRATION.md` (with addenda 1 and 2),
  this README, `model-probe.ts` (the design-level probe), `twist-probe.ts` (3.8a's stance probe with the two keys),
  `gains-twist.json` (the new design's lock), `byte-check.txt`, and `tools/` (the readers: `lines.py`, `compare.py`,
  `load.py`, `eq.py`, `turnstate.py`, `gap.py`, `twtrace.py`, `ftrace.py`, `report_on.py`, `same.py`, `queue.py`; 3.8a's
  `diag*.py`, `trace.py` and `cftable.py` came along).
- **The code:** `src/physics/predictiveBalance.ts` (`legTwistAt`, `LEG_TWIST_*`, `DesignWeights.twistLegs`,
  `twistLegDamp`, `twistLegsPart`, `scheduledDesign`), `src/physics/AttachedRider.ts` (`twistPicture`, `legTwistDamp`,
  `legDampShare`), the plumbing (`RideSession.ts`, `SurfZoneSimulation.ts`, `SurfZoneRunner.ts`,
  `PhysicalMode.twistPictureSwitch`, `main.ts`'s online pin, `scripts/stability-ride.ts`'s `RIDER_KEYS`), and
  `src/physics/twistPicture.test.ts`.
- **The raw rows** (`<scratch>/38b/`, `<scratch>` =
  `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad`):
  - `runs/<run>/big_s{1,2,3}.jsonl` (+ `.log`, and `rides.jsonl`/`report.md` from the labeller) for `pic`, `pic-l05`,
    `pic-l1`, `half-est`, `half-gains` and `ctl-braced`; `runs/today36z`, `runs/braced38a` and `runs/ctl38a` link 3.8a's;
  - `full-pic/`, `full-est/` and `full-off/`: the full reports' rides, `rides.jsonl` and `report.md`;
  - `twprobe/`: the test wave's rides with the twist probe (`ride_{compress,crouch}_straight_pic`,
    `ride_none_right_{off,braced,pic}`, `catch_snap_right_{off,braced,pic}`, `catch_compress_left_{off,braced,pic}`);
  - `out/` (`lines-*.out`, `gap.out`, `model-l0.jsonl`);
  - `bin/` (`probe.mjs` from `207fdafe`, `probe2.mjs` from `e4b7345b`, `model.mjs`); `rep/` (the report's bundles, from
    `e4b7345b`); `byte.txt`.
- **Recompute:** `EXTRA='<the run's address>' python3 -I tools/lines.py runs/<run>` (labels by
  `bin/stability-report.mjs --mode full --only big --reuse`), and
  `python3 -I tools/report_on.py full-<run> <baseline-full.json>`.

## 13. The coordinator's review (Claude Opus 5.5, 2026-12-01, about 16:40 UTC)

*Signed by the Claude coordinator. My readers are in `review/` (`p7.py`, `p8.py`, `p9.py`), written apart from the
builder's tools. They take labels from each run's `rides.jsonl`, and H from the o rows' `hdg` (world frame, tS 1.0 → 2.5,
toward the steer by the ride's own ask), paired with 3.6j's off rows and labels.*

### 13.1 Reproduced

Big seeds 1–3, the 36 full-stick turns per stance. Each cell reads: balance falls; lasting; lost against today; H against today / against `braced` (median, pairs in brackets).

| run | tall | Compress | Crouch |
| --- | --- | --- | --- |
| `braced` | 13; 9; 1; −0.68 (19) | 9; 15; 0; −0.78 (15) | 6; 18; 0; −5.37 (10) |
| D1 `pic` | 14; 8; 1; −4.33 / +5.71 | 11; 13; 0; −0.22 / +5.05 | 10; 14; 0; −2.89 / −0.83 |
| S1 λ 0.5 | 14; 8; 1; −5.37 / +5.47 | 12; 12; 0; −0.40 / +3.58 | 11; 13; 0; −1.22 / −0.68 |
| S2 λ 1 | 14; 8; 1; −5.92 / +3.54 | 13; 11; 0; −0.39 / +5.03 | 17; 7; 0; −2.66 / −0.51 |
| `half-est` | 10; 12; 1; −8.48 / +0.25 | 7; 17; 0; +0.55 / −0.75 | 5; 19; 0; −6.46 / −1.02 |
| `half-gains` | 16; 6; 1; −3.60 / +7.20 | 12; 11; 1; +1.42 / +6.35 | 10; 13; 1; −1.34 / +0.80 |

- **Every number in §3 reproduces,** including the pair counts, the medians of the rides up at 2.5 and the deep-minus-tall
  turns.
- **One split differs, and it is not material.** My reader splits D1's Compress falls 3 inside the steer and 8 after; §3.1
  says 4 / 7. The ride is `big:s1:w9:compress:left`, which falls at tS 2.000, the steer's last frame.
- **The control.** `ctl-braced` and 3.8a's `fix-braced` have 106,192 f, o and w lines byte-identical and in the same
  order. §6 counts 106,189; the identity holds.
- **Line 4,** read by my own reader from `full-pic`, `full-est`, 3.8a's `full-on` and `baseline-full.json`:
  - **Medium balance falls:** 15 / 14 (D1), 15 / 14 (`half-est`) and 16 / 14 (`braced`). The other groups match §5.1.
  - **The switch-off full report:** 227 of 227 rides identical to `baseline-full.json` in every field, and 26 of 26 to
    `baseline-quick.json`.

### 13.2 The controls I ran

- `tsc -b` is clean.
- `vitest run src/physics/stabilityGains src/physics/twistPicture` passes 13 of 13.
- `git diff aab0c5a6 HEAD -- src/physics/stabilityGains.test.ts docs/research/stability/gains.json` is empty.
- The online pin in `main.ts` carries `twistPicture: undefined, legTwistDamp: undefined`.
- The byte check's hashes are the reference's, `a367d938f15fa934` / `9e5831f80e38abd9`, the same as 3.8a's.

### 13.3 A note on the report's own rule (no change made)

- **The two counts differ.** My regression reader counts 17 for D1 where the report counts 15.
- **The two extra rides fall exactly 0.25 s sooner,** which is 15 frames:
  - `big:s3:w6:none:right`, 2.833 → 2.583 s;
  - `big:s3:w6:snap:left`, 2.367 → 2.117 s.
- **The code and the rule's wording disagree.** `stability-report.ts` counts a fall as sooner only when it comes strictly
  more than 0.25 s sooner (`c.fellAt < b.fellAt − LATER`). `CLAUDE.md` and the code's own comment say "0.25 s or more".
- **It changes no verdict here.** Changing either side changes the agreed system, so that is Vicente's. I record it.

### 13.4 The two findings that steer the next round, checked per ride

*Method: o rows; for each ride, the median over the window, then the median over the rides; only rides still up at the
window's end; values toward the steer.*

- **Finding 7, the stance gap, holds per ride** (tS 1.75–2.25):
  - **The balance asks the same lean in every stance and run.** The aim's bank (`rBank`) is 49.9°, with a paired
    difference of 0.0.
  - **The achieved bank, deep against tall on the same wave and side** (Compress / Crouch): −10.5 / −8.9° today,
    −5.8 / −6.5° with `braced`, −9.4 / −8.8° with D1.
  - **The rail, the same way:** −13.1 / −13.3°, −8.2 / −9.7° and −11.6 / −13.3°.
  - **The ankle command toward the steer** sits 2.7–5.8° further outward in the deep stances than standing tall
    (paired).
  - **So the deep body is asked for the same lean and gets less of it.** The gap is in the body's reach, not in the aim.
- **Finding 5, the aim far ahead of the board, holds** (tS 1.5–2.0):
  - **The aim's yaw rate (`rYaw`)** is 40–46 deg/s in every run and stance.
  - **The predicted board's (`pYaw`)** is 9.7 / 1.2 / −0.8 deg/s under `braced` (tall / Compress / Crouch), and
    16.0 / 7.7 / 3.9 under D1.
  - **These per-ride numbers sit a little off §2.3's pooled ones** (38–42 deg/s; 15.5 / 3.2 / 0.5). The claim stands.

### 13.5 Verdict

- **I accept the round's evidence. No design passes rule 9.**
  - **D1** misses lines 1, 2 and 4.
  - **`half-est`** meets lines 1–3 in Compress and misses line 4. It slows standing tall by 8.5° and Crouch by 6.5°, so it
    is not "more agile".
- **The round answers its question in the negative.** A balance designed for the braced twist trades the stance's
  stability for the turn: the picture's model steadies, its gains turn, and together they mostly cancel.
- **The deep turn's gap to tall is not in the twist.** It is 11–15° by tS 2.5 in every design, today's included. Asked
  for the same lean, the deep body gets 6–10° less bank and 8–13° less rail.

### 13.6 For his ride, and his rulings

- **For his ride:** I offer D1 for feel, labelled as not passing. In the bots' Big test it turns Compress about 5° further
  than the braced legs alone by tS 2.5, with 11 balance falls of 36 against 9.
- **The other two halves:**
  - `half-gains` turns Compress further (+6.35° against `braced`), but it loses a lasting ride;
  - `half-est` is the steadiest, but it is not more agile.
- **His rulings, unchanged:**
  - the braced legs as a default;
  - the damping's size. Finding 6 bears on it: lowering the tuck's damping to 12 takes Crouch from 10 to 17 falls under
    the picture.
- **The edits for How the Surfer Moves (§10)** are applied on `claude/ride-everything` in the page's next version.

### 13.7 Next (rule 8)

- **3.8c is a physics root-cause round on the deep stance's lean and rail.** Its question: why does the deep body, asked
  for the same lean, bank 6–10° less and get 8–13° less rail, with the ankle pushing outward?
- **The don't-retry list grows by this round's designs:**
  - the picture of the braced twist;
  - its two halves;
  - the damping sensitivity.
