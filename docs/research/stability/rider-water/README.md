# 3.9z phase 1: the balance with Compress, the turn at full stick, and the rider's water

*Builder: Claude (Opus 5.5), high effort. Written 2026-12-15, from about 11:43 UTC, on `claude/rider-water`. The work
order is [BRIEF.md](BRIEF.md) (cab804a8). The rules were fixed before any count in [REGISTRATION.md](REGISTRATION.md)
(ee19a6be, 11:34 UTC). Its §0 lists what I had seen before writing them. Phase 1 measures only: nothing under `src`
changed. Nothing goes to Vicente's build or address.*

*Phase 2 (what moves the body across the feet in the hard turns, the surviving turns, and the lean lag at full stick) is
§10, added 2026-12-15 by a fresh builder.*

## 0. The answers

**Q1, the balance with Compress [M].** On Vicente's way, most falls are not the balance giving out.
- **Straight drives (3.9x, 109 stands each):** none of the 3 drives has a fall of class (iii), except one on
  `none:straight`.
  - Every other fall is the take-off (22–23, before 2 s) or the run-out stall (72–74).
  - Compress held or not changes neither count.
- **Climb drives (3.9w, 30 stands each):** 12 of 30 falls are the balance itself, on both `hisway:climb` and
  `:climb1`.
  - They come in the up turn (5 and 6), the turn down (4 and 4), and once each in the first turn, the line and the
    run-out.
  - The rest are 6 take-off falls and 11–12 stalls.
- **Full-lock turns (3.9v phase 2, `?fastRail=on`):**
  - T1 (1 s): 0–2 balance falls per drive.
  - T2 (2 s): 11 left and 7 right of 30, nearly all after the first 1.5 s.
- **The margin that goes** is the capture point (`margin`) on almost every balance fall, as 3.9v found.
  - The knees are least at the last step on 3 climb falls; posture on 2.
  - The bar goes red (under 0.3) a median 0.1–0.3 s before the fall.
- **What moves the capture point out** over the last second is mostly the body's speed across the feet.
  - Median +0.12 and +0.33 m on the climbs, +0.28–0.53 m on the full-lock turns.
  - That is against −0.05 to +0.26 m for the body's lean and −0.03 to +0.09 m for the felt vertical (the turn's demand).
- **The water on the body is not what drains it.** By the bank ledger, the water's push on the body's lean is under
  0.5 % of the outward pushes on every class and phase but one fall, at 3 %.

**Q2, the turn at full stick [M].** In the 1.5 s after full lock, with Compress held:
- **The heading:** the board turns a median 14–22° (T1/T2) and 13–15° (the climbs' first turns). The heading rate is
  a median 11–15°/s, peaking at 38–57°/s.
- **No full-lock turn reaches 45° within 1.5 s.**
- **The order of the delay:**
  - the lean asked ramps to its 50° in 0.58 s (`LEAN_IN_RATE`);
  - the body's lean lags it: about 22–26° at +1.0 s against 47–50° asked;
  - the rail lags the body: 16–19° at +1.0 s.
- **The board's yaw moment:** the rider's yaw moment (+17 to +22 N·m) is almost cancelled by the hull's pressure
  (−13 to −20 N·m) and the fins (−0.4 to −6 N·m). The net is about 0 N·m.
- **The rider's water** makes under 0.1 % of the deck's roll acceleration in the window.
  - Its yaw moment (one run, §3.3) is zero on every step of the first turn's own phase.
  - Over the whole lock window it averages +3.8 N·m with the turn, against the rider's +19.0. It helps the turn
    rather than holds it back.
- **The speed is kept:**
  - through the water, 8.6 → 9.6–9.9 m/s;
  - over the ground, 10.2 → 9.7–10.1 m/s.

**Q3, the rider's water [M].**
- **(1) A push on the balance:** about none (Q1).
- **(2) A torque against the turn:** none in roll; in yaw, zero in the first turn and +3.8 N·m with the turn over the
  lock window (§3.3).
- **(3) Drag on speed:** small where the turn and the balance happen. The legs are wet on:
  - 4–5 % of the first turn's steps and of the full-lock windows, and 1 % of the up turn's;
  - the turn down (33–38 %), the climbs' line (44–66 %, few steps) and the run-out (7–14 %).

  In the turn down the rider's water is 42–45 % of all the losses (−5.8 to −6.8 km/h each second, the legs −4.4 to
  −4.6), beside the hull's −7.5 (pressure −6.6).
- **Compress wets the legs more** on the straight drives' run-out: 14 % of steps against 5 % without, paired on the same
  waves, at about twice the force when wet (82 N against 42–43 N).
  - It costs 0.3 km/h each second more there.
  - The run-out stalls are the same in number (72–74 against 74), and the run-out's net rate is the same (−7.1 against
    −7.0 km/h each second).

The sections below give the sample, time and frame of each number. Every table is in [out/tables.md](out/tables.md).

## 1. What was read

- **The rows:** [REGISTRATION.md](REGISTRATION.md) §1. Set C is 3.9w's `on` rows, and set S is 3.9x's. T1 and T2 are
  3.9v phase 2's `on` rows: `?fastRail=on`, his address of that day, bundle from 68872c77.
  - Between those builds and today's c885add4, `src/physics` changed only by Codex's pool commits.
  - R0 (§4) checks the 3.9w bench on one seed.
- **The tools** ([tools/](tools/)):
  - `tables.py` extracts one record per standing step and one per ride (`<scratch>/39z/out/`, not committed: 182k
    lines);
  - `report.py` prints [out/tables.md](out/tables.md);
  - `r1.py` is R1;
  - `r2.py` is R2;
  - `r0.py` compares rows for R0;
  - `wr.py` reads the one `WETROW` run.
  - 3.9x's `stand-falls/tools/stand.py` ran unchanged for the W/B/D class.
- **The frame:**
  - speeds `f.vW` (through the water) and `f.vG` (over the ground), m/s;
  - rates in km/h each second along the HUD speed (W5's A2 split, its step logic copied);
  - angles in degrees, in the turn's sense;
  - times in s after the stand (tS) or after the lock.
- **The run:** the bench ran once, 11:35:56–11:47:52 UTC, under `nice -n 15`, two processes side by side: R0's unset
  run and the `WETROW` run. Both were `hisway:climb`, seed 1, `on`. The rows are in `<scratch>/39z/runs/r0{u,s}/on/`. No
  other run was made.

## 2. Q1: the balance with Compress

### 2.1 The falls by class, phase and drive [M]

Classes and phases are by REGISTRATION.md §3 and §2.

| set | drive | stood | (i) take-off | (ii) stall | (iii) balance | lasting |
| --- | --- | --- | --- | --- | --- | --- |
| C | `hisway` | 30 | 7 | 18 | 0 | 5 |
| C | `hisway:climb` | 30 | 6 | 11 | 12 | 1 |
| C | `hisway:climb1` | 30 | 6 | 12 | 12 | 0 |
| S | `hisway` | 109 | 22 | 74 | 0 | 13 |
| S | `compress:straight` | 109 | 23 | 72 | 0 | 14 |
| S | `none:straight` | 109 | 22 | 74 | 1 | 12 |
| T1 | `hisway:left` / `:right` / `:rev` / `:revR` | 30 each | 8 / 6 / 8 / 6 | 18 / 20 / 18 / 20 | 1 / 0 / 2 / 1 | 3 / 4 / 2 / 3 |
| T2 | `hisway:left` / `:right` | 30 each | 8 / 6 | 11 / 14 | 11 / 7 | 0 / 3 |

**The class (iii) falls by phase (climbs):**

| drive | first turn | line | up turn | turn down | run-out |
| --- | --- | --- | --- | --- | --- |
| `hisway:climb` | 1 | 1 | 5 | 4 | 1 |
| `hisway:climb1` | 1 | 1 | 6 | 4 | 0 |

- **The full-lock turns:**
  - T1's 4 balance falls: 2 in the lock window, 2 after.
  - T2's 18: 4 in the window, 14 after it (T2's stick stays at full lock to 2.0 s).
- **The take-off falls** come in the stand (tS < 1 s) or on the line before 2 s. On set S, the W/B/D/X classes at
  3.6 m/s are 3.9x's to the fall:
  - `hisway`: W 16, D 1, X 5;
  - `compress:straight`: W 17, D 1, X 5;
  - `none:straight`: W 15, B 1, D 1, X 5.
- **The stalls** come in the run-out or late on the line (§2 rules: aoc ≥ 9 m or no frame is the run-out).
- [I] **So on Vicente's way the balance gives out only where the drive turns hard:**
  - the up turn and the turn down of the climbs;
  - the full lock held 2 s.

  Held straight with Compress, the balance never gives out by itself in 109 stands per drive.

### 2.2 The margin that goes, and what drains it [M]/[C]

For each class (iii) fall, the last 1.0 s of standing steps (REGISTRATION.md §4). These are medians over the falls; the
full table is in [out/tables.md](out/tables.md).

| set | drive | n | least at the last step | red (< 0.3) before the fall | reserve's fall, /s (last 1 s; last 0.3 s) | capture point's outward growth, m: lean / demand / speed |
| --- | --- | --- | --- | --- | --- | --- |
| C | `hisway:climb` | 12 | margin 9, knee 2, posture 1 | 0.27 s | 0.43; 0.75 | +0.017 / +0.061 / +0.115 |
| C | `hisway:climb1` | 12 | margin 10, knee 1, posture 1 | 0.17 s | 0.48; 1.03 | +0.058 / +0.058 / +0.330 |
| T1 | all four (4 falls) | 4 | margin 4 | 0.03–0.15 s | 0.45–0.58 | lean +0.13–0.26, speed +0.31–0.53 |
| T2 | `hisway:left` | 11 | margin 11 | 0.10 s | 0.37; 1.03 | +0.016 / +0.034 / +0.277 |
| T2 | `hisway:right` | 7 | margin 7 | 0.17 s | 0.50; 1.70 | −0.045 / +0.063 / +0.340 |

- **The lasting rides' same windows** (same drive, windows ending at the falls' times): the reserve ends at 0.41–0.66
  and falls at about 0 per second. The capture point moves under 0.04 m, except T1's at up to +0.19 m.
- **The capture point.** A = `cOA` − `cH`·`cFA` + `cSA`/`cW`; the margin across is 1 − |A| / (half-width + reach). The
  split is exact up to the logged rounding.
- [I] **The growth that ends the ride is mostly the body's speed across the feet** (`cSA`/`cW`). The body leans past
  the stance and keeps moving, rather than the turn's demand swinging the vertical away.

**What pushes the body's lean, by the bank ledger** (`r.own`, the body's own lean acceleration by source, integrated
outward over the window, rad/s, medians):

| set | drive | lean/body | board roll+yaw | ankle+twist | knees (leg) | water | gravity | water's share of the outward pushes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| C | `hisway:climb` | −5.5 | −149.8 | −12.3 | +173.0 | +0.01 | +14.2 | 0.000 |
| C | `hisway:climb1` | +3.6 | −75.1 | −16.6 | +103.0 | +0.09 | +7.9 | 0.000 |
| T2 | `hisway:left` | −2.9 | −102.5 | −24.4 | +124.3 | +0.00 | +8.9 | 0.000 |
| T2 | `hisway:right` | −2.7 | −91.7 | −17.4 | +104.1 | +0.00 | +9.6 | 0.000 |

- **What the table shows:**
  - the leg row (+) and the board's terms (−) are large and nearly cancel;
  - their net, with gravity, is the outward lean of about +20 rad/s;
  - the water's term is 0.00–0.09 rad/s, under 0.5 % of the outward pushes.
- **The largest single water share** is one T1 `:rev` fall at 0.032. On one `:climb1` line fall the water pushed
  inward, −12 % of the net.
- **Not split by term:** the grip and the knees' margins. The rows carry them only as totals (`gr`, `kn`).
- [I] **The ledger's leg and board rows are a partition of a constrained solve, not separate physical causes.** Read the
  sign and the water's size. Do not read the leg row as "the knees push the rider over".

## 3. Q2: the turn at full stick

### 3.1 The heading, the lean and the rail [M]

The 1.5 s after full lock (REGISTRATION.md §5). These are medians over the turns with a lock. The full table is in
[out/tables.md](out/tables.md).

| set | drive | turns | heading at +1.5 s | yaw rate median / peak, °/s | ask / body / rail at +0.5 s | at +1.0 s | vW lock → +1.5 | vG lock → +1.5 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T1 | `hisway:left` | 27 | 21.9° | 14.3 / 44.7 | 41.4 / 11.1 / 6.1 | 48.7 / 25.6 / 19.1 | 8.64 → 9.85 | 10.15 → 9.86 |
| T1 | `hisway:right` | 27 | 16.7° | 12.8 / 45.2 | 41.4 / 10.7 / 5.7 | 48.7 / 23.8 / 18.4 | 8.64 → 9.83 | 10.15 → 9.91 |
| T2 | `hisway:left` | 27 | 20.7° | 14.6 / 38.4 | 41.4 / 11.1 / 6.1 | 50.0 / 25.6 / 19.1 | 8.64 → 9.87 | 10.15 → 10.12 |
| T2 | `hisway:right` | 27 | 16.4° | 13.7 / 41.7 | 41.4 / 10.7 / 5.7 | 50.0 / 23.8 / 18.4 | 8.64 → 9.67 | 10.15 → 10.12 |
| C | `hisway:climb` first turn | 27 | 14.5° | 13.1 / 50.7 | 41.4 / 9.8 / 5.5 | 50.0 / 21.7 / 16.1 | 6.49 → 10.21 | 8.46 → 10.11 |
| C | `hisway:climb1` first turn | 23 | 13.0° | 11.5 / 43.3 | 41.4 / 10.3 / 5.4 | 50.0 / 23.2 / 18.3 | 8.22 → 10.14 | 9.77 → 10.24 |

- **The stick** is at full lock (median 1.00) through T2's window and the first turns'. T1 releases at +1.0 s, and
  `:rev`/`:revR` reverse there, so their last 0.5 s is not at full lock. The registration's window keeps those 0.5 s.
- **The delay split (3.9h's parts):**
  - the ramp is 0.58 s on every turn;
  - the body reaching 90 % of the ask comes within the window on T1's turns (0.53–0.70 s after the ramp), but only
    because the ask falls at the release;
  - with the stick held (T2, the first turns), the body reaches 90 % of the 50° ask within the window in 9 of 104
    turns;
  - the board's 45° mark: on no T turn within 1.5 s; on the first turns, the 40° mark from the fall line in 4 and 3 at
    1.15 and 1.05 s.
- [I] **At full stick the chain is slow at each link.** The ask is full at 0.6 s, the body is at half the ask at 1.0 s,
  and the rail is at 0.4 of it. The board's heading follows the rail and has turned about 20° by 1.5 s.
  - This is 3.9h's measured chain (0.30 + 0.57 + 1.28 s) seen at full lock.
  - It is the first turn Vicente closed with "Stop here" (3.9s, 2026-12-12). It is reported as a finding only.

### 3.2 The board's yaw moment by term [M]

Window means, in the turn's sense, N·m. These are medians over the turns.

| set | drive | fins | rails | pressure | added mass | friction | rider | rest | total |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T1 | `hisway:left` | −1.7 | −0.1 | −17.3 | −0.0 | +1.3 | +18.6 | −0.4 | +0.1 |
| T1 | `hisway:right` | −1.3 | −0.1 | −15.1 | −0.1 | +1.3 | +16.7 | −0.4 | +0.1 |
| T2 | `hisway:left` | −1.0 | −0.0 | −17.6 | −0.0 | +1.4 | +19.3 | −0.4 | +0.1 |
| T2 | `hisway:right` | −0.7 | −0.0 | −15.9 | −0.1 | +1.4 | +18.3 | −0.4 | +0.1 |
| C | `hisway:climb` first turn | −2.3 | −0.0 | −19.5 | −0.2 | +1.5 | +22.0 | −0.9 | +0.1 |
| C | `hisway:climb1` first turn | −0.4 | −0.0 | −16.2 | −0.0 | +1.4 | +18.8 | −0.5 | +0.1 |

- [M] **The rider's yaw moment turns the board, and the hull's pressure holds it back by nearly as much.** The fins
  add little resistance. The net is about +0.1 N·m.
- **The water's share of the deck's roll acceleration** in the window (bank ledger `r.dk`): median 0.000–0.001 on every
  set.

### 3.3 The water's yaw moment (the one `WETROW` run) [C]

**The sample:** `hisway:climb`, seed 1, `on` (his address + `&fastRail=on`), Big, the Canyon with `vb`. That is 13 rides
and 892 standing steps with `wr` rows ([out/wetrow.md](out/wetrow.md)).

**The measure:** each body sphere's mean water force over the step, with its moment about the board's centre of mass
along the world up, summed over the seven spheres. The hands are not in it: their yaw is booked apart, as the ledger's
`hand`.
- The force acts on the body and reaches the board through the stance. So this moment is the water's lever about the
  board, [C], not a ledger term.

**In the turn's sense, over the first turns' lock windows** ([lock, lock + 1.5 s], 451 steps):
- **the water's yaw:** mean +3.8 N·m, median 0;
- **the rider's yaw** (`o.yRider`): mean +19.0 N·m;
- **when it acts:** a sphere is wet on 66 of the 451 steps. On the other 385 the water's moment is exactly 0.

**In the first turn's own phase** (130 steps), no sphere but one leg is wet, on 2 % of the steps. The water's yaw is 0.

[C] **By phase, in the world's sign** (the means are set by the few wet steps):

| phase | steps | water's yaw (mean) | rider's yaw (mean) |
| --- | --- | --- | --- |
| up turn | 381 | −12.3 | −65.6 |
| turn down | 52 | −12.9 | −6.9 |
| line | 41 | −57.1 | −11.7 |
| top | 143 | −0.7 | −12.7 |

[I] **So the water does not hold the first turn back.** In the first turn the body and legs are dry. Over the lock
window the water's lever, where it acts, is with the turn.
- In the turn down and the climbs' line, its lever is as large as the rider's own, or larger. That is where the legs
  and body are wet (§4).

## 4. Q3: the rider's water

### 4.1 Where the legs and body are wet [M]

These are shares of standing steps (REGISTRATION.md §6). "Legs" is either leg's `applyWater` share > 0.01, with the
surface line's share in brackets. The depth w is the leg sphere's height under water [C] (r = 0.1235 m), the median
over the wet steps.

| set | drive | phase | steps | legs | body | hands | hollow open | w (m) | Fleg when wet (N) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| C | `hisway:climb` | stand | 860 | 0.07 (0.07) | 0.00 | 0.01 | 0.69 | 0.10 | 21 |
| C | `hisway:climb` | first turn | 1508 | 0.04 (0.04) | 0.01 | 0.06 | 0.75 | 0.16 | 42 |
| C | `hisway:climb` | line | 361 | 0.44 (0.52) | 0.11 | 0.54 | 0.95 | 0.10 | 105 |
| C | `hisway:climb` | up turn | 2293 | 0.01 (0.07) | 0.01 | 0.31 | 1.00 | 0.22 | 268 |
| C | `hisway:climb` | turn down | 583 | 0.33 (0.61) | 0.11 | 0.35 | 0.99 | 0.15 | 246 |
| C | `hisway:climb` | top | 246 | 0.13 (0.13) | 0.01 | 0.24 | 1.00 | 0.04 | 19 |
| C | `hisway:climb` | run-out | 105 | 0.12 (0.72) | 0.13 | 0.94 | 1.00 | 0.21 | 1470 |
| C | `hisway:climb1` | first turn | 959 | 0.05 (0.05) | 0.01 | 0.08 | 0.86 | 0.11 | 10 |
| C | `hisway:climb1` | up turn | 2616 | 0.01 (0.04) | 0.00 | 0.21 | 1.00 | 0.05 | 36 |
| C | `hisway:climb1` | turn down | 606 | 0.38 (0.66) | 0.22 | 0.32 | 1.00 | 0.19 | 261 |
| T1, T2 | all | lock | 2152–2246 each | 0.04–0.05 (0.04–0.05) | 0.00–0.01 | 0.01–0.10 | 0.94 | 0.08–0.09 | 23–31 |
| S | `hisway` | line | 5811 | 0.13 (0.13) | 0.08 | 0.09 | 0.78 | 0.25 | 136 |
| S | `hisway` | run-out | 24207 | 0.14 (0.16) | 0.01 | 0.04 | 1.00 | 0.10 | 85 |
| S | `none:straight` | run-out | 23796 | 0.06 (0.06) | 0.00 | 0.00 | 1.00 | 0.10 | 54 |

- **Which leg.** In the stand, the first turn, the up turn, the top and the run-out, the wet leg is mostly the right one
  (slot 6) alone. In the line and the turn down, both legs are wet on about two thirds of the wet steps.
- [C] **The depth:** in the first turn and the full-lock window, the wet leg sphere is 0.08–0.16 m under, a third to
  two thirds of its 0.25 m height. In the turn down it is 0.15–0.19 m under.
- **The open hollow dries the up turn:** 1 % wet by `applyWater` against 4–7 % by the surface line. It does not dry the
  turn down: 33–38 % against 61–66 %.
- **The straight line's 12–13 %:** the median wet leg there is fully under (w = 0.25 m). [I] It probably sits at the
  take-off falls, which end on the line before 2 s; I did not check this.

### 4.2 The cost on speed: W5's A2 split [M]/[C]

The HUD speed over the ground, km/h each second, as step means. The water's share is the rider's water over the sum of
the negative groups.

| set | drive | phase | steps | drive | hull (Fp) | fins | rider's water (legs/body/hands) | water's share | measured |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| C | `hisway:climb` | first turn | 1505 | +9.3 | −3.1 (−1.7) | −0.8 | −0.4 (−0.0/−0.3/−0.1) | 0.08 | +6.3 |
| C | `hisway:climb` | up turn | 2287 | +2.1 | −6.7 (−4.8) | −0.9 | −1.1 (−0.5/−0.3/−0.3) | 0.13 | −6.2 |
| C | `hisway:climb` | turn down | 572 | +0.9 | −7.5 (−6.6) | −0.6 | −5.8 (−4.4/−1.2/−0.2) | 0.42 | −12.6 |
| C | `hisway:climb` | top | 245 | +5.6 | −5.7 (−4.4) | −0.1 | −0.4 (−0.3/−0.0/−0.1) | 0.06 | +1.1 |
| C | `hisway:climb1` | turn down | 594 | +0.9 | −7.7 (−6.7) | −0.4 | −6.8 (−4.6/−2.1/−0.2) | 0.45 | −11.8 |
| T1 | `hisway:right` | lock | 2242 | +5.1 | −5.0 (−2.8) | −0.9 | −0.3 (−0.1/−0.2/−0.0) | 0.04 | −1.1 |
| T2 | `hisway:left` | lock | 2144 | +5.2 | −5.1 (−2.9) | −0.9 | −0.2 (−0.0/−0.2/−0.0) | 0.03 | −0.6 |
| S | `hisway` | run-out | 24108 | −0.0 | −6.1 (−4.4) | −0.6 | −0.4 (−0.4/−0.0/−0.0) | 0.06 | −7.1 |
| S | `none:straight` | run-out | 23750 | +0.0 | −6.5 (−4.9) | −0.6 | −0.1 (−0.1/+0.0/+0.0) | 0.01 | −7.0 |

- [M] **Where the turn and the balance happen,** the rider's water costs 0.2–1.1 km/h each second, 3–13 % of the
  losses:
  - the first turn;
  - the full-lock windows;
  - the up turn.
- **In the turn down** it is the largest single loss after the hull: 42–45 %, mostly the legs.
- **In the climbs' run-out** (104 steps) it is −10.5 against the hull's −14.1, on a board already stalling.

### 4.3 Compress against without [M]

Set S, `hisway` and `compress:straight` against `none:straight`, paired by seed, wave and tS, with both standing.

| pair | phase | steps | legs wet, Compress / none | depth w, m | Fleg when wet, N |
| --- | --- | --- | --- | --- | --- |
| `hisway` vs `none` | stand | 6346 | 0.08 / 0.06 | 0.144 / 0.138 | 54 / 44 |
| `hisway` vs `none` | line | 5502 | 0.09 / 0.06 | 0.228 / 0.206 | 133 / 117 |
| `hisway` vs `none` | run-out | 23494 | 0.14 / 0.05 | 0.098 / 0.088 | 82 / 42 |
| `compress:straight` vs `none` | run-out | 23498 | 0.14 / 0.05 | 0.098 / 0.088 | 82 / 43 |

- [M] **Compress wets the legs about 3 times as often in the run-out,** with about twice the force when wet.
- **It costs 0.3 km/h each second more water drag there** (−0.4 against −0.1). Yet the run-out's measured rate is the
  same: −7.1 against −7.0, because the hull's drag is 0.4 lower with Compress.
- **The stalls are the same in number:** 74 and 72 against 74.
- [I] **So the lower body wets the legs more, but on these rows that neither adds stalls nor slows the run-out.**

### 4.4 Why the legs are wet, and which body sphere (the one `WETROW` run) [M]

**The sample** is §3.3's: 13 rides, `hisway:climb`, seed 1. The radii the run logged match the registration: the
legs 0.1235 m, the pelvis 0.171 m, the torso 0.180 m, the head and arms 0.108 m.

**Each sphere's share of standing steps wet** (`applyWater` share > 0.01):

| phase | steps | pelvis | torso | head | arms (L/R) | legs (L/R) |
| --- | --- | --- | --- | --- | --- | --- |
| stand | 145 | 0.00 | 0.00 | 0.00 | 0.00 / 0.00 | 0.00 / 0.00 |
| first turn | 130 | 0.00 | 0.00 | 0.00 | 0.00 / 0.00 | 0.00 / 0.02 |
| line | 41 | 0.46 | 0.32 | 0.17 | 0.20 / 0.12 | 0.76 / 0.88 |
| up turn | 381 | 0.03 | 0.03 | 0.00 | 0.01 / 0.02 | 0.01 / 0.02 |
| turn down | 52 | 0.19 | 0.10 | 0.02 | 0.10 / 0.08 | 0.13 / 0.12 |
| top | 143 | 0.01 | 0.00 | 0.00 | 0.00 / 0.00 | 0.01 / 0.22 |

The body wet in the turn down and the line is the pelvis first, then the torso and the arms.

**Why each wet leg-step is wet** (the registered ordered split, 125 wet leg-steps):

| phase | wet leg-steps | (a) deck under, middle sunk, hollow open | (a) the same, hollow shut | (b) below a dry deck plane | (c) outside the planform | (c) face over a dry deck |
| --- | --- | --- | --- | --- | --- | --- |
| first turn | 2 | 2 | | | | |
| line | 67 | 59 | | | 8 | |
| up turn | 10 | 4 | | | 4 | 2 |
| turn down | 13 | 7 | 4 | 2 | | |
| top | 33 | 33 (5 of them on a rail under 10°) | | | | |

All the (a) steps are (a-sink): the board's own deck is under water at its middle (`cg` > 0), not just at the leg's
station by pitch. All but the top's 5 are on a rail of 10° or more.
- [I] **So when a leg is wet, it is nearly always because the whole board has sunk to its deck on a railed turn.** The
  leg sphere is then under the surface over a deck that is itself under. Most of these steps have the hollow open:
  - the dry-legs hollow dries only the part of the sphere above the deck plane, by its share;
  - the part of the sphere below the deck plane stays wet by `applyWater`'s rule. That part is inside the board's
    volume.

  This is a reading of the code (`applyWater`), not a separate count.
- **(b), the leg's radius against its height,** is 2 of 125. **(c), face water over a dry deck,** is 2. **(c), the leg
  outside the planform** (off the rail), is 12, on the line and in the up turn.
- **(d), the surface's resolution:** not tested (§7).

## 5. Real surfers (the movement map v5, the-record fd01175b)

**Do the legs or body touch the water in a Compress-style (bottom) turn?** The map shows the legs out of the water.
- **Move 5, bottom turn:** "The legs extend through the load, not collapse into it. The board flattens and comes round."
  - Clips 6, 8 and 12 [M]: hips about 85–87 % of standing at the peak (clip 6).
  - The entry is low: hips 40–55 % of standing (clip 5) [M].
- **Only a hand goes to the water:** "A hand goes down to the water on the wave side, beside the board, through the load"
  (clip 37, 190.3–190.85 s, [I]).
  - The lead hand reaches "forward and down past the rail, toward the face" (clips 8, 9, 5 and 6) [M].
  - Clip 4 has it near the front knee or the rail at the deepest points [M].
- **No clip** in the map shows a leg or the body in the water during a turn.
- **The limit:** the map notes white water hiding the legs in some clips.

**How fast does a real board come round at the start of a bottom turn?**
- "A whole bottom turn takes 0.4–1.4 s" (clips 6, 8, 12 [M]).
- At the pop-up, "the board swings from down the face to along the wave", about 0.4 s (clip 30a) [M].
- The map gives no heading rate in degrees per second.

[I] Against the game's 14–22° in 1.5 s at full lock, a real bottom turn is complete in 0.4–1.4 s.

## 6. Controls

| control | result |
| --- | --- |
| R1: `tools/r1.py`, its own loader and phase code, recounts the classes, the class (iii) least margin and water share, the turns' median yaw rate and 45° time, and the leg-wet steps by phase | **Match:** 120 cells, 0 differ ([out/r1.txt](out/r1.txt)). The first R1 had a window bug of its own: it took 18 steps where the rule's inclusive 0.3 s takes 19, and so moved two rides at the 6 m/s border. Fixed in R1 to the registered rule. The tables were not changed |
| R2: a leg is wet (share > 0) exactly when `Fleg` ≠ 0 | **647 exceptions in 181,506 steps (0.36 %)** ([out/r2.txt](out/r2.txt)). There are 602 steps with force and no share at the step's end: all under 17 N but one of 102 N (T1 `:left` s5 w15 at 4.77 s). There are 45 steps with a share and no force, all shares ≤ 0.095. [I] The share is the step's end and `Fleg` is the step's mean over its substeps, so a leg entering or leaving the water within a step reads as one of these. The lip's branch, which forces without a share, may be the 102 N step; the rows cannot say. |
| R0: the `WETROW` key unset, `hisway:climb` seed 1 `on`, against 3.9w's rows; then set | **Equal.** Unset: 9,826 lines of the script, 0 differ, byte for byte in file order. Set: the same 9,826 non-`wr` lines, 0 differ ([out/r0.txt](out/r0.txt)). So the 3.9w bench rows are today's on this seed, on this branch's `src` (c885add4) |
| R2 on the `WETROW` run, per sphere (share > 0 exactly when its force ≠ 0) | 61 exceptions in 6,244 sphere-steps: 58 with force and no share, 3 with a share and no force ([out/wetrow.md](out/wetrow.md)). 46 are under 0.1 N. The large ones are on the last steps before a fall, with the share 0 and no lip at the step's end: a leg at 754 N (wave 9, 3.40 s), a leg at 740 N (wave 6, 3.22 s, a fall at 3.27 s) and a leg at 548 N (wave 11, 4.08 s, a fall at 4.12 s). [I] The force is the step's mean over its substeps, and the share is the step's end, so a sphere torn out of the water within the step reads this way. These steps are falls, not riding |
| R3: the counts by drive against 3.9x and 3.9y | **Match.** Set S's take-off falls are 22, 23 and 22, with W/B/D/X as 3.9x's table. The 2–8 s falls are 74, 72 and 75 (`none:straight`: 74 stalls and the one 7.7 m/s balance fall, s2w9, that 3.9y names), as 3.9y's `stalls.txt` A0 lines |

## 7. What I did not check

- **The `off` arm of 3.9v phase 2,** beside T1/T2. Not read.
- **The phases' rules against a hand read of the rides.** They are mechanical (§2) and were not checked frame by frame.
- **3.9v phase 2's build (68872c77) against today's.** R0 covers only the 3.9w bench.
- **(d), the surface's resolution:** not tested. The run that could test it samples each sphere's surface at the
  solver's grid and at a finer re-sample of the same field. That needs a probe that re-samples the solver's fields at
  sub-cell points: one seed, one drive, about 15 min.
- **The grip and knees' margins** are not split by term.

## 8. The edits How the Surfer Moves will need (listed, not made)

- **"What goes wrong":**
  - the balance gives out only in the climbs' up turn and turn down and in a 2 s full lock, not on a straight ride
    with Compress (§2.1);
  - the capture point is carried out by the body's speed across (§2.2).
- **The turn:** at full lock the board turns about 14–22° in 1.5 s, and the hull's pressure yaw moment nearly cancels
  the rider's (§3).
- **The rider's water:** where the legs are wet by phase and what that costs (§4), replacing any line that puts the leg
  drag in the turn. It is in the turn down and the run-out, not the first turn.

## 9. Questions the findings raise (no design)

- **The body's speed across.** It carries the capture point out in every balance fall. Is it the lean's own pace (the
  ramp and `leanPace`), or the board moving under the feet (`carry`)?
  - This touches the ankle's closure (his ruling of 2026-12-11) and 3.9w's closure of the first turn's timing.
- **The hull's pressure yaw moment.** It nearly cancels the rider's at full lock. Is that the right size for a board on
  a 6–19° rail at 9–10 m/s?
  - This touches 3.9s's finding (a carve's push is carried by the banked hull) and 3.9q's rail-lags-lean phases.
- **The turn down.** It wets the legs on a third of its steps and loses 42–45 % of its speed to the rider's water.
  Should the water reach a standing rider's legs there at all?
  - This touches 3.8j's `deckHollow=dry` (in his address) and rule 12.

## 10. Phase 2: what moves the body across the feet in the hard turns

*Builder: Claude (Opus 5.5), high effort, a fresh builder. Written 2026-12-15, from about 14:58 UTC, on
`claude/rider-water`. The rules were fixed before any count in [REGISTRATION-p2.md](REGISTRATION-p2.md) (c9b31567, with
A1 before any Q3 count and A2). Measuring only: nothing under `src`, nothing in Vicente's build or address. No limit
below is named as a fix, and none was probed.*

### 10.0 The answers

1. **In the hard turns the body gains speed against the board, into the turn. Whether the board "slides out" depends on
   the frame and the window, and the two readings disagree.**
   - **The registered five-part split** (the board's own axes) gives the board's slide (b1) as the largest growth over
     the last 1.5 s on 12 of 18 T2 falls and 5 of 8 turn-down falls. On the up turn it is the body (a), 11 of 11.
   - On the 46 balance falls (climbs 24, full lock 22), the capture point leaves the feet toward the inside of the turn
     on 38. The yaw swing, roll swing and pitch swing of the board at the feet are small beside the body's speed
     against the board's centre (a′).
   - In the last 0.5 s, in world terms (an unregistered check, §10.4), the body accelerates toward the fall side by a
     median +1.9 to +2.7 m/s on the up turn, turn down and T2 falls. The board accelerates toward the same side, by 0.5
     to 3.1 m/s, so over that window it does not slide away in world terms.
   - **Against that reading:** from the onset (a median 0.20 s before the fall), the turn down is split evenly. The board
     moves away by a median +0.298 m/s and is the larger term on 4 of 8. At full lock it is the larger on 5 of 18.
   - On full lock (T2) the speed term does not grow until a median 0.55 s before the fall.
2. **The surviving turns:** in the up turn, from 0.8 s in, the turns that will fall yaw 8–14°/s slower than the ones
   that last. Their body moves into the turn against the board, where a surviving body holds still against it. At full
   lock, falling and surviving turns look alike until about 1.4 s after the lock.
3. **The lean lag at full stick** is not the cap (59–68° at these speeds) and not the body's own limits (the ankle at a
   quarter of its range, the hip's swing unused). The balance's reference follows the ask to 50°. The body's lean is
   the deck's roll plus about 8°, so it grows only as fast as the board rolls.
   - The turn's own lean, atan(v·ω/g), is 12.6° over the first 1.5 s at full lock (window median, T2) and peaks at
     35.7° [C].
   - Of the chain's ten limits, only the stick's 50° and the schedule's 12° rail bind through the held stick (§10.5).

### 10.1 The input, the falls and the controls

The control outputs are [out/r0-p2.txt](out/r0-p2.txt) (R0 and every old row) and [out/r1-p2.txt](out/r1-p2.txt) (R1 and
the falls against phase 1). The tools are `tools/split.py`, `r1p2.py`, `p1check.py`, `accel.py` and `q3.py`.

- **The rows:** 10 new runs of the bench with the read-only key `CAPROW=on` (the `cp` row: the inputs the capture point
  read at the step's last substep, and their split). The climbs are 3.9w's job line (seeds 1–5, both climb drives);
  full lock is 3.9v phase 2's (`on/T1`, `on/T2`, seeds 1–5). 14:03–14:56 UTC, at most 4 at once, `nice -n 15`.
  - They are today's game: every old row of every drive equals the old file, line for line (40 of 40 comparisons).
- **R0 (the key), before any other run:** 3.9w seed 1's `hisway:climb`, 9,826 rows: equal with the key unset, and equal
  with it set once the `cp` rows are skipped.
- **The split's residual:** 62,792 `cp` steps, 654 of them frozen (light feet). On the 62,138 unfrozen steps, the five
  parts add up to the logged `cSA` exactly (largest error 0 at 1e-9 m/s). The projected velocity given to `capture`
  equals their sum on every step, frozen or not.
- **R1,** a second reader that shares no code with the tables and rebuilds the parts from the raw vectors: the same 46
  falls, every part's window mean within 8.8e-7 m/s, and the same onset bin on every fall.
- **The falls and phases match phase 1's:** the same 46 class (iii) falls, the same times and the same phases.
  - By phase 1's code (the `c.m` = 0 guard, stated in the registration): `hisway:climb` up turn 5, turn down 4, first
    turn 1, line 1, run-out 1; `:climb1` 6, 4, 1, 1, 0.
  - By the registration's literal order: up turn 14, turn down 6, first turn 2, line 2 (both drives together). The
    coordinator's literal count had turn down 7 and line 1; one fall is labelled differently. Either way, 19–21 of 24
    come in the up turn or the turn down.
- **The turn rate beside the falls** (median of the board's own yaw rate over the last 1.5 s of each fall) [M]: up turn
  29.4°/s, turn down 42.2°/s, full lock T2 32.5°/s, T1 24.6°/s.
- **The turn direction** (τ) is the sign of the board's yaw rate over the last 1.5 s. Its steps agree with it on a median
  0.91 (up turn), 0.79 (turn down) and 0.87 (T2). On T1's four falls (two in reversals) it is only 0.62, so their side
  is unreliable.

### 10.2 The split on the climbs' falls

**The fall's side [M]:** the capture point leaves the feet **toward the inside of the turn** on 9 of 11 up-turn falls
and on 8 of 8 turn-down falls. The rider falls into the turn, not out of it.

**What grows outward over the 1.5 s** (median Δσ over the falls, m/s of the speed term; the share is the largest
part's share of Δ`cSA`) [M]/[C]:

| phase (falls) | Δ (a) body | Δ (b1) slide | Δ (a′) body less board centre | Δ (b2) yaw swing | Δ (b3) roll swing | Δ (b4) pitch swing | Δ cSA | largest of (a′), the swings | largest of the five |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| up turn (11) | +0.791 | −0.093 | +0.711 | +0.118 | −0.015 | +0.040 | +0.962 | (a′) 11 of 11 (share 0.75) | (a) 11 of 11 |
| turn down (8) | −0.124 | +0.501 | +0.730 | +0.023 | −0.037 | +0.154 | +0.732 | (a′) 8 of 8 (share 0.89) | (b1) 5, (a) 3 |

**By period** (onset rule of the registration, §3; medians):
- **The up turn:** the onset is a median 0.40 s before the fall.
  - Before it, the body's own motion (a) is the largest growth on 10 of 11 falls.
  - In the last 0.5 s, (a′) is the largest on 9 of 11, and the five-part split gives (a) 7, (b1) 3, (b2) 1.
- **The turn down:** the onset is a median 0.20 s before the fall.
  - Before it, (a) and (b1) are each the largest on 4 of 8.
  - In the last 0.5 s, (b1), the board's across velocity, is the largest of the five on 6 of 8 (+1.018 m/s outward,
    against −0.646 for the body's). But the two are in the board's own axes, which turn with it. When both travel at
    about 10 m/s, a yaw of the board moves them by the same amount with opposite signs. §10.4 takes that out: in world
    terms the board there also accelerates toward the fall side.
- **The swings at the feet** (yaw, roll, pitch) are small beside (a′). The yaw swing is +0.02 to +0.12 m/s of growth,
  and pitch +0.04 to +0.15. No swing is the largest of (a′) and the swings over the whole window on any of the 19
  falls.
- **From when:** (a′) alone exceeds the sum of the swings from bin 12 (0.3 s before the fall) on the up turn, and bin
  14 on the turn down, to the fall. No swing ever does.

**The control: the up turns that do not fall** (episodes aligned on the turn's start, median of τ·part, m/s,
+ inside) [M]:

| time since the up turn began | yaw rate, °/s: falling / surviving | (a′) body less board centre: falling / surviving | cSA: falling / surviving | n falling / surviving |
| --- | --- | --- | --- | --- |
| 0.0 s | +9.7 / +8.3 | +0.150 / +0.229 | +0.246 / +0.259 | 11 / 30 |
| 0.4 s | +9.8 / +14.9 | +0.068 / +0.111 | +0.107 / +0.158 | 9 / 28 |
| 0.8 s | +6.7 / +21.0 | +0.284 / +0.144 | +0.293 / +0.214 | 9 / 25 |
| 1.0 s | +21.3 / +28.9 | +0.147 / +0.036 | +0.197 / +0.146 | 9 / 23 |
| 1.2 s | +16.3 / +27.7 | +0.181 / −0.045 | +0.237 / +0.068 | 7 / 20 |
| 1.4 s | +18.0 / +26.3 | +0.439 / −0.041 | +0.452 / +0.082 | 7 / 17 |

- [M] From 0.8 s into the up turn, the turns that will fall yaw 8–14°/s slower than the ones that survive. Their body
  moves into the turn against the board's centre (a′ +0.15 to +0.44 m/s), where the surviving body holds still against
  it (−0.05 to +0.14).
- The swings are alike in both: yaw swing +0.06–0.11 surviving, +0.03–0.08 falling.
- **The turn down's episodes are short:** the phase ends at 10° of the aim or 1.2 s. Only 6 surviving episodes reach
  bin 0 and 3 reach bin 2, so it has no usable control (n < 3 past 0.2 s).
- [I] In the up turn, what differs is the body running ahead into a turn that the board does not make as fast.

### 10.3 The split at full lock (T1, T2) and its control

**Sample:** the 22 class (iii) falls, T1 4 and T2 18 (T2: 4 in the lock window, 14 after it). Same window, frame and
signs as §10.2.
- **The side:** T2's capture point leaves toward the inside of the turn on 16 of 18 falls. T1's sides are unreliable
  (τ, §10.1).
- **What grows outward over the 1.5 s (T2, median Δσ, m/s) [M]/[C]:** (a) +0.585, (b1) +0.756, (a′) +1.115, the yaw
  swing −0.020, the roll swing −0.057, the pitch swing +0.010, against Δ`cSA` +1.144. (a′) is the largest of (a′) and
  the swings on 18 of 18 falls (T1: 4 of 4). Of the five registered parts, the slide (b1) is the largest on 12 of 18 and
  the body (a) on 6; in the last 0.5 s, (a) on 10 and (b1) on 8.
- **When:** the onset is a median 0.55 s before the fall on T2. Before it the speed term does not grow (Δ`cSA` −0.068
  m/s). In the last 0.5 s it grows by +1.169 m/s, almost all of it (a′), +1.252. The swings add −0.05 to +0.01.
- **The control** (time since the lock, medians of τ·part; 22–27 surviving T2 turns against 13–18 falling ones) [M]:

  | since the lock | yaw rate °/s, falling / surviving | (a′) m/s, falling / surviving | cSA m/s, falling / surviving |
  | --- | --- | --- | --- |
  | 0.6 s | +15.0 / +16.0 | +0.269 / +0.359 | +0.318 / +0.389 |
  | 1.0 s | +17.2 / +18.3 | +0.152 / +0.131 | +0.205 / +0.198 |
  | 1.4 s | +16.2 / +22.9 | +0.116 / +0.060 | +0.166 / +0.139 |
  | 1.6 s | +22.6 / +26.6 | +0.102 / +0.058 | +0.208 / +0.122 |
  | 1.8 s | +35.3 / +29.4 | +0.186 / +0.031 | +0.273 / +0.114 |

  - The two look alike until about 1.4 s after the lock, apart from a slower yaw at 1.4 s. From 1.6 s the falling turns'
    speed term is larger, and at 1.8 s their body moves into the turn against the board (+0.19 against +0.03 m/s).
  - T1's control (86 turns) releases at 1.0 s; it shows the same start and is in the tables.

### 10.4 Who moves, in world terms (not registered)

**How this check came about:** I wrote it after the registered split had pointed at the slide on the turn down and T2.
Its first version had two terms that did not add up to the growth; the third ("turned in") was added after I saw that.
It changes the reading of the registered result, so it needs its own review before anyone leans on it.

**Why:** the registered (a) and (b1) are across velocities in axes that turn with the board, so their shares partly
measure the board's heading. `tools/accel.py` takes that out. Along the board's across axis, over a window, the growth
of the body's speed against the board's centre is exactly three terms (largest error 6.8e-15 m/s):
- the body's world acceleration toward the fall side;
- the board's world acceleration away from it ("out from under the rider");
- the body's existing speed along and up, turned into the across axis as the board yaws and rolls.

**The last 0.5 s** (medians, m/s) [M]/[C]:

| falls | growth | body toward the fall | board away from it | turned in | largest: body / board / turned in |
| --- | --- | --- | --- | --- | --- |
| climbs, up turn (11) | +0.518 | +2.722 | −3.093 | +0.750 | 9 / 2 / 0 |
| climbs, turn down (8) | +0.803 | +1.901 | −1.849 | +0.702 | 7 / 1 / 0 |
| full lock T2 (18) | +1.582 | +1.956 | −0.525 | +0.239 | 15 / 3 / 0 |
| full lock T1 (4) | +0.571 | +1.069 | −0.625 | +0.301 | 3 / 1 / 0 |

- **A negative board term means the board goes toward the fall side too.** In these four groups' medians over the last
  0.5 s it does. The two first-turn falls (+0.156) go the other way, and so does the turn down from the onset (+0.298).
- At full lock it goes there much less than the body (−0.525 against +1.956). On the climbs it goes there about as much
  (−3.093 against +2.722 in the up turn). There, the body's lead is made by the turning of the board's axes
  (+0.70 to +0.75 m/s): the body's speed along and up the board becomes speed across as the board rolls and yaws under
  it.
- The whole 1.5 s and the window from the onset are in [out/accel-p2.md](out/accel-p2.md). Over 1.5 s the body is the
  largest on 17 of 18 (T2) and 17 of 19 climb falls.

### 10.5 Q3: the lean lag at full stick

**Input:** 3.9v phase 2 `on` rows (T1, T2, seeds 1–5, `?fastRail=on`) and 3.9w `on` (the climbs' first turns), the `o`,
`f` and `w` rows as logged. **Sample:** every turn with a lock (T1 108, T2 54, first turns 50). **Window:** [lock,
lock + 1.5 s] (T2 also to +2.0 s). **Frame:** degrees in the turn's sense; the body's lean `o.bank` and the deck's
`o.roll` from the vertical, the rail `o.rail` from the water. Falls beside: T1 4 and T2 18 balance falls (phase 1,
recounted in §10.1); the yaw rate is in the tables. Full tables: [out/q3-p2.md](out/q3-p2.md), from `tools/q3.py`.

**The lean at full stick, medians over the T2 turns [M]:**

| after the lock | speed vW m/s | stick's ask before the cap | ask (paced) | cap | balance's reference | body | deck roll | rail | schedule's rail | body − deck |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| +0.25 s | 9.7 | 50.0 | 21.4 | 64.6 | 20.2 | 4.5 | 2.3 | 1.9 | 12.0 | 2.2 |
| +0.5 s | 10.2 | 50.0 | 41.4 | 66.8 | 40.3 | 11.0 | 6.1 | 6.0 | 12.0 | 4.9 |
| +1.0 s | 10.5 | 50.0 | 50.0 | 68.2 | 50.0 | 24.7 | 17.9 | 18.7 | 12.0 | 8.0 |
| +1.5 s | 10.2 | 50.0 | 50.0 | 67.0 | 50.0 | 31.0 | 23.2 | 24.7 | 12.0 | 8.5 |
| +2.0 s | 9.3 | 0.0 (released) | 48.7 | 62.6 | 49.8 | 41.9 | 35.7 | 36.2 | 12.0 | 7.7 |

**The cap, the brief's lead.** `o.cap` is `leanProbe.cap` = `most` (AttachedRider.ts:4748–4751, :4818):
min(MAX_BANK 70°, atan(v²/(g·4.5 m))) on the plane, 0 off it.
- At 8.6 m/s that is 59°; on the lock rows it is 59.3° at the lock and 68.2° at +1.0 s [M].
- The 26.2° the brief quotes was at the first standing step of one ride, at walking pace. There the cap is low.
- The ask reaches the cap on only 5–10 % of the window's steps (A1 test). **The lean is not pinned to the cap.**

**The three candidates.**
- **(iii) The balance's picture: its reference is not short.** The balance's reference for the body's bank (`rBank`)
  follows the ask to 50.0° at +1.0 s [M]. Its own prediction of the body's bank (`pBank`, 26.3°) matches the body
  (24.7°). So the reference asks for 50°, and the balance does not drive the body there.
- **(ii) The body's own limits: none binds [M].**
  - At +1.0 s the ankle's rest is 0.065 rad of its 0.25 rad range. The ankle is at its range on 4.5 % of the window's
    steps.
  - The hip's swing is at 0.000 rad of its 1.2 rad, with 0 N·m of swing torque.
  - MAX_BANK binds on 0.4 % of steps (falls).
  - The capture point's margin is 0.72 at +1.0 s.
- **(i) The board under it: the body's lean is the deck's roll plus about 8° [M].**
  - From +1.0 s to +2.0 s, body − deck stays at 7.7–8.5° while both grow from 25° to 42°.
  - Against the deck, the felt vertical lies within 0.4–2.3° of the deck's normal (Q3.5). The body leans 8.5–10.4° past
    it about the feet.
  - [I] So the body is as far over as the deck is rolled, plus a near-constant 8°. Its lean grows only as fast as the
    deck rolls, and the deck rolls only as fast as the rail comes in (18.7° at +1.0 s).
  - Phase 1 called this "the rail lags the body". These rows say the same thing from the other side: the body lags
    with the rail, 8° ahead of it.
  - 3.9q phase 1, as the coordinator corrected it on 2026-12-13, found that "80–89 % of the rail's extra lag in the falls is the level of the balance's own ankle command, which holds the deck flatter than the body" (consult log). So (i) and (iii) are not separate here: the balance holds the body about 8° over a deck that
    its own ankle command and the water roll slowly.

**The lean the turn calls for, atan(v·ω/g) [C].** v is `f.vW`, ω the heading rate from `o.hdg` (central difference),
over the window, per turn, then the median over turns:

| set | turns | window | window median (IQR of turns) | window peak | ω median / peak, °/s | at +1.0 s | at +1.5 s | body at +1.0 s / +1.5 s |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T1 | 108 | [lock, +1.5 s] | 11.4° (4.4–15.3) | 40.8° | 11.7 / 46.6 | 19.7° | – | 24.7° / 6.9° (released) |
| T2 | 54 | [lock, +1.5 s] | 12.6° (6.5–17.8) | 35.7° | 12.3 / 40.7 | 19.6° | 26.5° | 24.7° / 31.0° |
| T2 | 54 | [lock, +2.0 s] | 15.9° (9.1–24.3) | 42.8° | 16.2 / 54.6 | – | – | – |
| first turns | 50 | [lock, +1.5 s] | 9.6° (2.8–16.1) | 37.3° | 10.2 / 44.4 | 19.2° | – | 22.3° / 28.9° |

- The board first yaws the wrong way: ω = −3.8°/s at +0.25 s on T [M].
- From +1.0 s on, the body leans about 5° more than the flat turn's own lean (24.7 against 19.6°, 31.0 against
  26.5°) [C].
- [C] A body in balance at 35–45° on a flat turn at 10.3 m/s needs a sustained ω of 38–55°/s. That is the peaks
  these turns reach, not their medians.
- The brief's 35–45° rests on this same quantity at the turns' peak rates; it is not a pass line. These rows give a
  window peak of 35.7–42.8° (T2, to +1.5 and +2.0 s) against window medians of 12.6–15.9° [C].
- This leaves out the face's slope: the felt vertical is the pair's own (Q3.5), and it sits on the deck.

**Every limit in the chain, from the stick to the body** (src at c885add4; this branch's `src` equals it). The bind
test is registration A1's, except on rows 5 and 10: A1 set no bind test for them, and I added those after the
first read. The share is of the lock window's steps: T1 8,831 steps, T2 4,388, first turns 4,228.

| # | limit | file:line at c885add4 | value | binds on the full-lock rows | ruling |
| --- | --- | --- | --- | --- | --- |
| 1 | The stick's range | AttachedRider.ts:609 (`RAIL_RANGE`), :4760 | 50° at full stick | yes, by definition: T2 1.000, T1 0.840 (T1 releases at +1.0 s) | none. 3.9q phase 2: every first up turn whose lean reaches 50° falls (22 of 22) |
| 2 | The speed's cap on the ask | :4748–4751, :4769; `TURN_RADIUS` :630; MAX_BANK :613 | min(70°, atan(v²/(g·4.5 m))), 0 off the plane; 59–68° here | rarely: 0.053 / 0.059 / 0.096 | none closed it. 3.5a's "cap the ask" (2026-11-17) authorised it |
| 3 | The ask's pace | :742 (`LEAN_IN_RATE` 1.4 rad/s), :610–611, :4789 | the ask reaches 50° about 0.58 s after the lock | yes, early: 0.432 of T2's window, 0.076 from +0.6 s | closed with the first turn: "Stop here" (2026-12-12, 3.9s; E not built) and again "Yes, stop here" (2026-12-14, 3.9w) |
| 4 | The metres lean's bound | :4930 (`metresLean`) | the larger of the lean and the cap | no: the switch is off (`mK` 1 on every step) | the search agent reports 3.8d as not served; I did not find that line in the log myself |
| 5 | The schedule's rail cap | :788 (`SCHEDULE_RAIL_CAP` 12°), :3659, :5097 | the balance's planned rail ≤ 12° | yes: at 12° on 0.877 of T2's window, 0.982 from +0.6 s; the real rail is 18.7° at +1.0 s and 24.7° at +1.5 s | no ruling closed the cap. 3.9q phase 3: caps of 16° and 20° fell more (32 and 31 of 37, against 20 of 42 at 12°). `fastRail=on` is in Vicente's build ("Yes, add it", 2026-12-14) |
| 6 | The balance's reference | predictiveBalance.ts:2360 (`freeReference`/`steadyTurn`) | follows the ask | no (0.000 by A1's test) | its picture of the lean: P2 closed (11:05 UTC, 2026-12-11, "P2 on the bench"); the face's slope closed by "Stop here" (2026-12-12) |
| 7 | The ankle's range and bite | :533 (`ANKLE_REST_RANGE` 0.25 rad), :645–646 (`RAIL_BITE` 48°, `RAIL_EASE` 4°), :4879–4881, :5146 | ±14.3° of rest, less past a 48° rail | rarely: `aSat` 0.045; rest 0.065 rad at +1.0 s | closed: "P2 on the bench" (2026-12-11: "The ankle tests are closed"), again "Yes, stop here" (2026-12-14) |
| 8 | The hip's swing | humanBalance.ts:162–167 (`hipRange` 1.2 rad here), AttachedRider.ts:660 (`SWING_TORQUE` 200 N·m), :4891, :5155 | ±1.2 rad, 200 N·m | no: 0.000; swing angle and torque 0 at +1.0 s | none |
| 9 | MAX_BANK on the body's bank | :613, :3465, :7557 | 70° | no: 0.004 (falling steps) | none found (3.4i, clamp on against off: "84 of 84 still fall") |
| 10 | The capture point's margin (the fall test) | humanBalance.ts:472–520 | margin = 1 − \|A\| / (half-width + reach) | not at +1.0 s (margin 0.72); it ends the 22 full-lock balance falls (§10.1) | none |

[I] Of these, the only bounds that bind through the held stick are the stick's own 50° (by design) and the schedule's
12° rail (the balance's plan of the board). The body's limits, the cap, the reference and the fall test leave room
at +1.0 s. What keeps the body near 25° at +1.0 s is the deck's roll, with the body about 8° over it. Every lever
around that link (the ankle, the first turn's pace and entry, the balance's picture of the face) is closed by a ruling
named above. I name none of these as a fix, and probed none.

### 10.6 What phase 2 did not check

- **T1 and T2 are not independent up to +1.0 s:** they are the same rides until the stick is released (the medians are
  identical), so T1's 108 turns add nothing to T2's 54 there. The +1.5 and +2.0 s marks count only turns still standing
  (41 and 40 of 54).
- **Added after the first read:** Q3.5 (the body and the felt vertical against the deck), the 12° rail's bind test and
  §10.4. The "deck's roll plus about 8°" reading rests on medians, not on a test of cause.
- **The stand and the line falls:** the first-turn, line and run-out falls (5 of the 24) are in the tables but not
  described. They are too few.
- **The turn down's control:** its surviving episodes are too short (the phase ends at 10° of the aim or 1.2 s). Only
  3 reach 0.2 s.
- **T1's falls:** the turn's side is unreliable on them (agreement 0.62).
- **The world-terms split of the surviving turns:** §10.4 covers the falls only.
- **The forces behind the body's acceleration:** what drives it (its own lean, the legs, the water) is phase 1's bank
  ledger. It is not joined to this split.
- **The face's slope** in the turn's own lean: atan(v·ω/g) is a flat turn's. The felt vertical in §10.5 is the pair's.
- **The climbs' first turns in §10.5** are read at the marks only. Their balance falls (2) are in §10.2's tables.
- **Not run:** other seas, the Compress-off drives, and `off` beside.

### 10.7 The edits How the Surfer Moves will need (listed, not made)

- **The balance's fall test (the capture point's card):** in the hard turns, what carries it out is the body's speed
  against the board's centre, into the turn. The swings at the feet are small. Leave the board's share open until §10.4 is reviewed:
  the registered split and the world-terms check read it differently.
- **The "rail lags the body" line from phase 1:** restate it as "the body rides about 8° over a deck that rolls slowly"
  (§10.5), with the coordinator's correction of 3.9q phase 1 (the balance's own ankle command holds the deck flatter).
- **The lean cap:** say that it does not bind at the game's turn speeds (59–68°); the schedule's 12° rail does.
- **A table of the chain's limits** with their lines, values, whether they bind, and the rulings (§10.5), or a link to it.
- **The turn's own lean** at full lock: 12.6° over the first 1.5 s, peaks at 35.7° (§10.5).

### 10.8 Questions the findings raise (no design)

- In the up turn the falling body runs ahead into a turn the board does not make as fast. Is it the lean the balance
  asks, or the board's slow roll, that sets that gap? This touches 3.9q's rail-lags-lean phases and the ankle (closed).
- The schedule's rail is held at 12° while the real rail passes 20°. Does the balance's picture of a flatter board shape
  its command in the held turn? This touches 3.9q phases 3–4 (caps of 16° and 20° fell more) and P2 (closed).
