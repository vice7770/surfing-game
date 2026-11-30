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
