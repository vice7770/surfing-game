# 3.8a registration: the counterfactuals' lines and the fix test's lines

*Builder: Claude Opus 5.5, 2026-11-30. Branch `claude/lower-stance` (from `claude/three-flow` `d77a7256`). Written and
committed before any counterfactual or fix ride is read. Q2's diagnosis so far was read from saved rows only (3.6z's
switch-on Big rows, physics identical to 3.6j's off rows), and is summarised here because it chose the counterfactuals.*

## What Q2's saved rows already show (read before this registration)

Canyon Big Hs 2.4 m Tp 14 s, organic seeds 1–3, his address with `&cueLater=on&plantFloor=6` (`&flows=three` for the
bar's fields; physics identical), the full stick ±1 from tS 1.0 for 1.0 s; 3.6j's labels. The 12 wave-thrown turns per
stance are the same waves in every stance; the 24 others:

| | tall | Compress | Crouch (the tuck, 0.45 m) |
| --- | --- | --- | --- |
| balance falls (of 36) | 15 | 19 | 20 |
| … inside the steer (fell by tS 2.0) / after | 1 / 14 | 12 / 7 | 12 / 8 |
| yaw swing over the steer, median (deg/s, high-passed board yaw rate) | 11.7 | 27.4 | 22.4 |
| … paired against tall on the same wave | — | 1.72×, larger on 23 of 24 | 1.75×, larger on 20 of 24 |
| achieved depth's rise over the steer (the balance's knee drop), median | 0.27 m | 0.03 m | 0.00 m |

So the stance difference is mostly **when** he falls: the deep stances fall inside the steer, through a yaw–roll swing
that grows (3.6c's delay-set loop oscillation); standing tall, the balance drops the knees about 0.27 m during every
turn and falls after the release instead.

## The counterfactuals (Q3)

Probe-only knobs in `src/physics/wobbleKnobs.ts` (identity by default, every use guarded; read by no address), ridden
with 3.6z's probe (`three-flow/flow-probe.ts`, unchanged) bundled from this branch. One factor each. Every run: Canyon
Big seeds 1–3, `PERIODS=12`, his address `&cueLater=on&plantFloor=6&flows=three`, `HOLD=5 TURN_AT=1 TURN_FOR=1`,
scripts `none:left,none:right,compress:left,compress:right,crouch:left,crouch:right,none:straight,compress:straight,
crouch:straight,twin`. Labels by the report's own cause rule (`stability-report.mjs --mode full --only big --reuse`).

| id | knob | the factor |
| --- | --- | --- |
| CF1 depth | `depthCap=0.25` | Compress and Crouch held at 0.25 m, the middle of the reference's sustained crouch (hips 60 % of the straight leg) |
| CF2 knees | `kneeAt=0.705` | the knees as strong at every depth as standing tall (3.0 body weights) |
| CF3 delay | `designDelay=4,captureDelay=4` | 3.6h's quicker rider (67 ms). 3.6h's rows reused (`36h/scr/R`; its off rows equal today's, checked: 144 of 144 rides' f-row physics fields) |
| CF4 legs | `knee=0.5` | the legs' axial spring 20 → 10 kN/m, the damping at the same ratio (softer, more absorbing legs) |
| CF5 split | `splitDepth=0` | the deep body's yaw inertia split read at tall's (board-rigid 1.37, twist 1.44 kg·m²) |
| CF6 stroke | `travelTo=0.45` | every stance's knee drop may reach the tuck's depth: tall 0.45 m, Compress 0.15 m, Crouch 0 |
| CF7 no drop | `travelTo=0` | no stance has a knee drop (tall loses its 0.30 m; Compress its 0.05 m) |

Optional, registered now and run only if the evidence points at zero-delay impedance: CF8 `twistDamp=4` (the twist's
passive damping 3 → 12 N·m·s/rad, in the body only) and CF9 `ankleDamp=2` (80 → 160 N·m·s/rad, the body only).

### What each counterfactual reports

For tall, Compress and Crouch (36 turns each) and the three straight rides:
- balance falls by the report's cause rule, split into inside the steer (tS ≤ 2.0) and after; rides that last 5 s;
- the turn: H, the heading change toward the steer from tS 1.0 to 2.5 (the `o` row's `hdg`), paired with today's on the
  rides up at tS 2.5 in both: its median, and up/down counts;
- the yaw swing over the steer (as above), paired with today's.

### Its line (the brief's question: does this factor make lower more stable than tall, as in real surfing?)

- **"Reverses the order"** if, under the factor, Compress's and Crouch's balance falls on the 36 turns are each at most
  tall's balance falls under the same factor.
- **"Carries the deep excess"** if it does not reverse the order but takes Compress's and Crouch's balance falls inside
  the steer to at most half of today's (12 → ≤ 6 each).
- **"Partly"** if it takes either stance's balance falls down by 4 or more without the above.
- **"Does not carry"** otherwise. Each is also reported against rule 9's first three lines, for information.

### Predictions (before any number)

- CF1 depth: Compress 19 → 15–18, Crouch 20 → 15–18 (both near Compress at 0.25 m); does not reverse.
- CF2 knees: within ±2 falls of today in every stance; does not carry (the knees keep about 0.4 of their strength at the
  steer's least, and the feet unload as he goes).
- CF3 delay (known): Compress 6, Crouch 13, tall 13; reverses for Compress only.
- CF4 legs: within ±3; does not carry (3.6c: the leg's axial mode does not set the swing).
- CF5 split: deep falls down by 3–6 each, tall within ±2; partly.
- CF6 stroke: Compress falls inside the steer down to ≤ 8; tall within ±3; Crouch unchanged; partly for Compress.
- CF7 no drop: tall's falls inside the steer rise from 1 to 6 or more, its balance falls to 18 or more; Compress and
  Crouch within ±2. If so, tall's knee drop is what keeps tall up in the steer.

## The fix test (Q5), registered now; the fix itself is named in an addendum before its rides

A physics fix behind a switch that is off by default, on the same Big rides (seeds 1–3, the same scripts), judged for
**each of Compress and Crouch** on the 36 turns by rule 9's first three lines:
1. balance falls ≤ 9;
2. the paired heading change by tS 2.5 (as above, against today's rows) has a median ≥ 0;
3. no ride that lasts today (3.6j's labels) falls.

Reported beside, not as lines: tall's 36 turns and the three straight rides (falls, lasting rides, H), the swing, and
the stability report (quick, then full) against the baselines with its regressions listed and explained. The fix must
not trade agility for stability: a fix that passes line 1 and misses line 2 is reported as a trade, not a pass.

## Controls (Q6)

- `./node_modules/.bin/tsc -b` clean; the gain lock (`npx vitest run src/physics/stabilityGains`) 5 of 5 with its file
  unchanged.
- The quick report with every knob and switch off: 26 of 26 ride lines identical to `baseline-quick.json`; the Canyon
  byte check at the reference (`a367d938f15fa934` / `9e5831f80e38abd9`).
- The knobs are inert at identity: one Big seed ridden with this branch's bundle and no knob, its rows equal to 3.6z's.
- Before the hand-back: the full report with the fix's switch off (and on, for its regressions).

## Addendum 1 (2026-11-30, about 20:33 UTC): the fix tested, named before any of its rides

*Written after CF3 (reused) and CF7 were read, and before CF5, CF6, CF8 or any fix ride was read.*

**What I had read:** CF3 (the 67 ms rider) takes the deep falls inside the steer from 12 to 0 (Compress) and 12 to 1
(Crouch); CF7 (no knee drop anywhere) leaves tall's falls inside the steer at 3 (from 1), so **tall's knee drop is not
what keeps tall up in the steer** (my CF7 prediction is refuted). With Q2 (the deep board yaws 21–30 % more per unit of
twist torque, and its swing is 1.7× tall's), that points at the twist channel's coupling to the board.

**The fix: `?legTwist=chain`** (code `50099e2c`, off by default, pinned off online). The hips' twist turns the pelvis
about the leg's line; the hip joints sit 0.085 m either side of it along the board, so a twist ψ carries each hip
0.085·ψ across the board while its foot stays planted, and each leg must tilt across by that over its hip-to-ankle length
D. The ankles' own passive spring and damper (800 N·m/rad, 80 N·m·s/rad, the two feet together, unchanged) resist that
tilt, so the twist meets a further passive stiffness and damping of the ankle's × (0.085 / D)²: 11.6 and 1.2 standing
tall, 35 and 3.5 in Compress, 89 and 8.9 in the tuck, on top of the twist's own 20 and 3. It is a passive joint in the
same implicit solve (every torque with its reaction), with no motor, reference, gain or sense changed; the balance's
picture keeps today's twist. Its only number not already in the game is the hip half-width, 0.085 m, which is the
posture's own (`3.2/inertia.probe.ts`, `hipHalf`).

**Its rides:** as the counterfactuals' (Canyon Big seeds 1–3, the same ten scripts), with
`&cueLater=on&plantFloor=6&flows=three&legTwist=chain`, the stance probe (`stance-probe.ts`, 3.6z's with `legTwist` in
`RIDER_KEYS`). **Its lines:** the registration's rule 9 lines 1–3 for each of Compress and Crouch, with tall and the
straight rides beside; then the stability report (quick and full) with the switch on, its regressions listed.

**My prediction:** Compress 19 → 13–17 and Crouch 20 → 12–16 balance falls (more in the tuck, since the added impedance
grows as 1/D²), tall within ±2; the paired heading change by tS 2.5 a little negative (−1 to −3°), since the twist's
reaction steers the board less. So I expect it to miss line 1 in both stances.

## Addendum 2 (2026-11-30, about 21:15 UTC): one second variant, named before its rides

*Written after reading CF5, CF6, CF7, CF8 and the fix `?legTwist=chain`; before CF1, CF2, CF4, CF9 or this variant.*

**What I had read:** `?legTwist=chain` takes Compress 19 → 14 and Crouch 20 → 11 balance falls (the falls inside the steer
12 → 4 and 12 → 1), so the order reverses (tall 14), but it misses rule 9's line 1 in both, line 2 in Crouch (−1.9°) and
line 3 in Crouch (one lasting ride, a whitewater fall), and it slows standing tall's turn (paired median −9.0°, 15 of 20
down). CF8 (the twist's damping 3 → 12 with no added stiffness) passes all three lines in Compress (7 falls, +1.72°) and
misses Crouch narrowly (10, −0.15°), with tall −2.05°. So the damping carries the deep stances, and the chain's added
stiffness costs the turn.

**The variant: `?legTwist=braced`.** The same physical chain and the same stiffness, with the legs' damping taken at the
braced stance's damping time, `PITCH_DAMPING_TIME` = 0.3 s (the game's own ratio for co-contracted muscles, from Weiss,
Hunter & Kearney 1988 and Kearney & Hunter 1990, already used by the pitch ankle) instead of the across ankle's 0.1 s:
+3.5, +10.6 and +26.7 N·m·s/rad standing tall, in Compress and in the tuck. The `chain` path is unchanged. This is the
last fix variant this round rides; whatever it gives is reported against the same lines.

**Its rides and lines:** as addendum 1, with `&legTwist=braced`.

**My prediction:** Compress 19 → 8–11 and Crouch 20 → 7–10 balance falls; tall's turn still slowed (−5 to −9°, the same
stiffness); Compress's paired H ≥ 0, Crouch's −2 to +1°. So it may meet line 1 in one or both deep stances, and the turn
cost standing tall stays.
