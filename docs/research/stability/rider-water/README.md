# 3.9z phase 1: the balance with Compress, the turn at full stick, and the rider's water

*Builder: Claude (Opus 5.5), high effort. Written 2026-12-15, from about 11:43 UTC, on `claude/rider-water`. The work
order is [BRIEF.md](BRIEF.md) (cab804a8). The rules were fixed before any count in [REGISTRATION.md](REGISTRATION.md)
(ee19a6be, 11:34 UTC). Its §0 lists what I had seen before writing them. Phase 1 measures only: nothing under `src`
changed. Nothing goes to Vicente's build or address.*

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
