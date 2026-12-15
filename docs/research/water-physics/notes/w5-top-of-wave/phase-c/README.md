# W5 phase C: a real-shaped top behind `?crestShape` (checkpoint 2)

The builder, Claude Opus 5.5, 2026-12-14 to 15 (UTC). Registered in `../REGISTRATION.md` (09962a93) before any run.

Tags: [M] measured here, [C] from code or arithmetic, [S] from a source, [I] my inference.

## 0. The answer

**The switch works as one water, but it fails the headline and the take-off.**
- [M] **One water holds.**
  - The off arm is byte-identical to the parent.
  - Felt equals drawn at the nodes.
  - The CPU-stepping device equals the CPU tier byte for byte.
  - The stability quick run with the switch off has 0 regressions.
- [M] **The shape mostly passes the like-with-like line.**
  - The chords and the steepest point pass on unbroken faces through the board.
  - The crest radius is 2.12 m, just over the 2 m line.
  - The sample is small: 76 sections from 9 rides.
- [M] **The headline fails.** Angled boards hardly reach the top with `ref`: 4 steps at 0–1 m and none at 1–2 m.
  - The pointing-down boards there slow harder than today: −9.8 against −3.9 km/h each second at 0–1 m.
  - The steeper top's drive rises, from +2.2 to +8.5 km/h each second.
  - The losses rise more: the rider's body and legs in the water, from −0.8 to −10.8, and the hull's pressure drag, to −11.1 at 1–2 m.
- [M] **The take-off fails on both arms.**
  - Stands: 30 off, 25 `ref`, 23 `half`.
  - Boards lost in the pop-up: 2 off, 5 `ref`, 10 `half`.
  - With `ref`, the climb rides fall at the turn: a median of 1.1–1.7 s after the stand, against 3.5–4.0 s off.
- [M] **The shape switches on and off within a step.**
  - On seed 1, 946 crests lost more than 0.3 of their weight in a single step over 400 steps. 386 of those were a roller lens arriving; the switch's lens test is a hard zero.
  - 446 crests gained it the same way.
  - The shape at 2 m ahead is 0.13 m (p50) and 0.38 m (p90).
  - [I] Those jumps are kicks of tenths of a metre within 1/60 s, at the crest where the catch happens. They are a likely cause of part of the take-off and turn losses. This bench can't separate them from the steeper top itself.
- [M] **Keeping the volume costs face height.** The lift that returns the narrower top's water raises the trough. The face through the board measures H/d 0.68 with `ref`, against 0.76 off. The lift reached 0.16–0.30 m a step on seed 1, and 3 crests hit the 0.3 m cap once.

## 1. What was built

`src/wave/CrestShape.ts`, `src/wave/crestShapeTable.ts` (phase B's table) and the switch in `src/game/PhysicalMode.ts`. It is wired at:
- `SurfZoneSimulation.afterWater`: the update, after the lenses;
- `heightAt`, `writeUniformSnapshot`, `writeLensTops` and `writeUniformFields`: the drawn side;
- `PhysicalSurfWater.nodeHeight` and the face contact's plain surface: the felt side.

The design is as registered (§1).

Tests are in `src/wave/CrestShape.test.ts` (5) and cover:
- the switch;
- the reference geometry and the water kept, on a test bell;
- the half arm and the breaking fade;
- felt against drawn at 1 m and 2 m on a Canyon sea;
- CPU against the CPU-stepping device.

The existing tests of the touched files pass: PhysicalSurfWater, SurfZoneSimulation, SurfZoneRunner.device and PhysicalMode, 285 tests.

## 2. One water [M]

- **The off arm** (`out/hash/`, `sea-hash.ts`):
  - Input: his address, Big, seed 1.
  - Hashed every 100 steps over 600 steps at the solver's stable step (sea time 30.4–46.4 s): h, qx and qz, the drawn snapshot at 1 m and the felt surface on a 2.5 m lattice.
  - Result: bundles from the parent (09962a93) and from d122fe57 give all 30 hashes equal.
  - With `ref`, h, qx and qz still equal the off arm's. Only the drawn and felt surface moves: 956–1221 crests shaped each sampled step.
- **The bench rows:**
  - R1's off climb rows (b, f and o) equal 3.9w's on rows byte for byte on seeds 1–5.
  - The quick stability run with the switch off: 0 regressions, 0 improvements (`out/stability/quick-off.md`).
- **The tiers.** The device tier reads its water back before `afterWater`, so the shape is CPU code on both tiers. There is no shader or WGSL side.
  - The CPU-stepping device test equals the CPU tier byte for byte.
  - No real GPU ran here.

## 3. The headline and beside it [M]

- **Input:** R1, `hisway:climb` and `hisway:climb1`, seeds 1–5, Big, his full address.
- **Steps:** phase A's filter (standing and attached, tS ≥ 0.5 s, dt ≤ 0.02 s).
- **Frame:** the wave frame's distance ahead of the crest, and ψ, the heading from the fall line −∇η.
- **The rate:** HUD km/h each second.

All tables are in `out/headline.txt`; the full budgets are in `out/a2-budget-*.txt`.

**Angled boards, ψ ≥ 30° (step median, n steps / ride median, n rides):**

| bin | off | ref | half |
|---|---|---|---|
| 0–1 m | −1.8 (42) / −0.2 (4) | −7.4 (4) / −7.4 (4) | +1.2 (2) / +1.2 (2) |
| 1–2 m | −1.5 (41) / −3.8 (2) | none | none |

**Pointing-down boards, ψ < 30°, at 0–1 m** (rate: step median; the terms: step means; km/h each second):

| | off | ref | half |
|---|---|---|---|
| rate | −3.9 (205 steps, 6 rides) | −9.8 (179, 10) | −9.5 (83, 4) |
| slope at the board | 4.1° | 16.9° | 9.1° |
| drive | +2.2 | +8.5 | +4.5 |
| rider's water (body + legs) | −0.8 | −10.8 (−6.9 / −3.9) | −9.1 (−3.3 / −5.7) |
| hull | −6.1 | −5.6 | −7.2 |
| speed (median) | 20.5 km/h | 14.0 km/h | 16.2 km/h |

At 1–2 m, the pointing-down boards go from +3.2 off to −6.0 with `ref` (hull pressure −10.6, rider's water −7.9).

**The static what-if,** with the reference top's drive in place of the measured drive, on each arm's own rows:
- **The angled boards** at 0–1 m: off −1.8 becomes +1.8; `ref` −7.4 becomes −7.2.
- **The pointing-down boards** at 0–1 m: off −3.9 becomes +2.8; `ref` −9.8 becomes −10.5.

[I] With the switch on, the drive is already about the reference's, so the what-if adds nothing. The losses are what changed.

**Rides back at the top after the turn** (0–2 m ahead, tS ≥ 2.0 s):
- off: 4 of 56;
- `ref`: 2 of 50;
- `half`: 0 of 46.

**The legs in the water** are surfer-track work and aren't chased here.
- With `ref`, the legs' share at the top grows from −0.6 to −3.9 km/h each second, and the body's from −0.1 to −6.9, for the pointing-down boards at 0–1 m.
- [I] Two things probably explain this: the boards there are slower (14 against 20 km/h), and the surface is steeper under a rider standing on a flatter board.

## 4. The shape, like with like [M]

`out/shape.txt`, `shape.py`. Sections through the board, tS 2–6 s, faces not breaking (b ≤ 0.05 within 12 m). The reference is taken at each section's own d and H/d at T 14, sampled at the same points from the same crest.

| arm | sections (rides) | chord 0–1 m: game / ref | chord 1–2 m: game / ref | crest radius | steepest | H/d |
|---|---|---|---|---|---|---|
| off | 469 (22) | 3.8 / 21.8 | 11.8 / 24.4 | 8.08 m | 18.7° at 3.75 m | 0.76 |
| ref | 76 (9) | 13.1 / 12.5 (+0.6) | 22.8 / 21.1 (+1.7) | 2.12 m (ref 2.26) | 23.9° at 1.50 m | 0.68 |
| half | 301 (16) | 9.2 / 14.7 | 18.3 / 22.5 | 3.09 m | 19.7° at 2.00 m | 0.70 |

**`ref` against the lines:**
- chords within ±2°: pass;
- steepest point 0.8–2 m: pass;
- crest radius ≤ 2 m: fails, at 2.12 m.

The reference at the same sections has a radius of 2.26 m, because these sections' lower H/d (0.68) gives a rounder reference. Breaking faces are in the file. Off's line shows the gap the round set out to close.

## 5. The take-off and both aims [M]

`out/takeoff.txt`, `takeoff.py`. R1 summary rows, seeds 1–5.

| `hisway` | off | ref | half |
|---|---|---|---|
| waves | 71 | 69 | 70 |
| catches | 32 | 30 | 33 |
| stands | 30 | 25 | 23 |
| falls ≤ 2 s after the stand | 7 | 8 | 4 |
| boards lost in the pop-up | 2 | 5 | 10 |
| held 8 s | 5 | 3 | 2 |

`none:straight` and `compress:straight` read the same, within a ride or two. The registered fail is three rides out of about 30:
- `ref` fails on stands (−5) and on boards lost in the pop-up (+3);
- `half` fails on stands (−7) and on boards lost in the pop-up (+8);
- `half` has fewer falls within 2 s (−3).

**The climb drives' falls after the stand** (p25 / median / p75, s):

| drive | off | ref | half |
|---|---|---|---|
| `hisway:climb` | 2.30 / 3.47 / 4.12 | 1.03 / 1.13 / 1.48 | 2.72 / 3.35 / 4.28 |
| `hisway:climb1` | 2.35 / 3.95 / 4.63 | 1.50 / 1.67 / 1.98 | 2.98 / 3.98 / 4.58 |
| `hisway` | 1.82 / 6.33 / 6.92 | 1.22 / 5.63 / 6.62 | 4.92 / 6.37 / 6.62 |

**Both aims:**
- **`ref` loses both.** Stability: more falls, and sooner. Agility: fewer rides come back to the top.
- **`half` keeps the standing riders up as long or longer,** but loses more boards in the pop-up, and no climb ride comes back to the top.

## 6. The falls (stability report)

`npm run report:stability`. Reports are in `out/stability/`; the baseline is the braced legs, 2026-12-02.

- **[M] Switch off:**
  - quick (2026-12-14 23:36 to 2026-12-15 00:15 UTC, 1 process): 0 regressions, 0 improvements;
  - full (2026-12-15, 01:09–01:42 UTC): 0 regressions, 0 improvements.
- **[M] Switch on** (`--extra '&cueLater=on&plantFloor=6&legTwist=braced&crestShape=ref'`, full, 01:42–02:15 UTC): 141 regressions and 33 improvements. Exit 1, as a switch-on run against the off baseline must.

| group | balance falls (on / baseline) | wave | whitewater | lasted 5 s |
|---|---|---|---|---|
| tw-catch | 13 / 11 | 0 / 0 | 0 / 0 | 0 / 2 |
| tw-ride | 5 / 13 | 0 / 0 | 0 / 0 | 8 / 0 |
| med | 27 / 16 | 3 / 14 | 0 / 3 | 0 / 6 |
| big | 95 / 52 | 45 / 54 | 0 / 3 | 13 / 53 |

**The 141 regressions, by kind** (every line is in `out/stability/full-ref.md`):

| group | falls sooner | lasted 5 s, now falls | no stand | lowest reserve down > 0.10 |
|---|---|---|---|---|
| big | 34 | 22 | 25 | 26 |
| med | 11 | 3 | 3 | 1 |
| tw-catch | 11 | 2 | 0 | 0 |
| tw-ride | 2 | 0 | 0 | 1 |

**The 33 improvements:**
- tw-ride: 8 rides that fell now last 5 s, and 8 reserves are higher;
- big: 6 now last 5 s, 4 fall later and 6 reserves are higher;
- med: 1 falls later and 1 reserve is higher.

**My explanation** [I]. The regressions are the same two things R1 shows, on the stability rides:
- **No stand** (28 on the Canyon) is the boards lost in the pop-up (§5).
- **Falls sooner,** mostly at +1.0 to +1.8 s, is the steer and the early ride on the new top. On the Canyon (big and med), almost every early fall comes sooner.
- **The one place the switch helps is the test wave's placed rides** (tw-ride: 8 now last 5 s). That wave is one clean wave with no roller lens arriving on its crest. It fits the on-off jumps (§0) being part of the cause on the Canyon, but this run doesn't show it.

No regression is explained ride by ride beyond this grouping.

## 7. The crest-keyed parts [C], with one measure [M]

- **Roller lens and foam band.** The roller lens is placed by the spilling front from the solver's water, which the switch doesn't touch. Where a lens reaches a crest's top, the shape is off, so the lens and the foam band sit on the solver's crest as before. The band is drawn from the lenses.
- **The lip.** The spilling lip's curls read `heightAt`, which carries the shape, but they live on breaking columns, where the shape has faded.
- **The tube carve.** It applies after the shape. The Canyon draws no tube by default.
- **The crest itself** is not moved: the shape keeps each crest's height and place.
- **The lift is the exception.** It raises the water around a shaped crest, out to 40 m beyond its window, by up to 0.3 m [M]. That can lift the broken water ahead of an unbroken crest, and the lens tops on it, by the same amount, drawn and felt alike. The lens's own water profile inside its column was not checked against the lift.
- **Every water look shows the new top with the switch on,** Classic included: the shape is in the sea's surface, not in any look.

## 8. Not checked

- No real GPU; no fps or GPU timing (the orchestration's).
- No stills. I didn't try the still tools headless, to keep the round lean.
- No ride with the shape's on-off jumps removed. A time ramp on each crest's weight (matching crests between steps) is the evident next arm. It would separate the jumps from the steeper top itself.
- The felt surface between steps (`surfaceMotion`) moves the shaped surface back by the solver's own rise rate, not the shape's. [C] That is an error of at most a few centimetres within a step on the steep part. Not measured.
- The 1 m felt and drawn nodes' Catmull-Rom rounding at a crest of 0.6–1.5 m radius was measured only through the shape line.
- The legs in the water (surfer track).

## 9. Where everything is

- **Scripts:** `run.sh` (tracks, profiles, a2, headline, shape, takeoff), `jobs-r1.txt` (R1 by `carve-falls/tools/queue.py`), `sea-hash.ts` and `shape-jumps.ts` (probes), `headline.py`, `shape.py` and `takeoff.py`.
- **Results:** `out/`.
- **Rows and profiles:** in the scratch folder only, not committed.

## Review by the orchestration (Claude Opus 5.5, 2026-12-15, about 02:20 UTC)

**Checkpoint 2 is accepted as a measured result: the switch is not accepted.** `?crestShape=ref|half` stays off by default, and nothing goes into the owner's build.

**What I checked**

- The commits are on the remote (b4b099ba). The code since phase A touches only the switch's files (`CrestShape.ts`, `crestShapeTable.ts`, `PhysicalMode.ts`, `PhysicalSurfWater.ts`, `SurfZoneSimulation.ts`, and the test). `crestShapeSwitch` returns `{}` unless `?crestShape` is `ref` or `half`. The privacy grep is clean.
- **The take-off table, recounted with my own reader** from the raw `summary` rows in the scratch runs (hisway, seeds 1–5). It matches the table above exactly.

  | | off | ref | half |
  |---|---|---|---|
  | catches | 32 | 30 | 33 |
  | stands | 30 | 25 | 23 |
  | boards lost in the pop-up | 2 | 5 | 10 |
  | falls ≤ 2 s after the stand | 7 | 8 | 4 |

  The climb drives' median fall after the stand is 1.13 / 1.67 s with `ref`, against 3.47 / 3.95 s off. With `ref`, 21 and 19 of 25 climb stands fall within 2 s.
- **The stability reports' own summary lines**:
  - off: big group 53 of 162 rides last 5 s, 73 fall within 3 s;
  - `ref`: 13 of 153 last 5 s, 124 within 3 s;
  - the medium group goes from 6 of 39 lasting to 0 of 30.
- **Not re-run by me:** the one-water hashes, the shape sections, the headline's step rows and the jump diagnostic. I read them as reported.

**My reading**

- The real-shaped top raises the drive at the top as intended. But in the game, a board on the steeper top loses more than it gains: the rider's body and legs in the water, and the hull's pressure drag.
- So the shape alone does not give speed at the top. The same legs-in-the-water loss is already a surfer-track lead, from checkpoint 1.
- The builder's point stands: the shape switches on and off within a single step (946 crests lost most of their weight in one step on seed 1). These runs cannot separate that kick from the steeper top.
- A next arm that ramps each crest's weight over time is the clean test. Whether to run it is the owner's call, after the weekly reset. Nothing is started.
