# 3.6s: the slip the board makes

*Surfer-track builder, Claude Opus 5.5, high effort, 2026-11-29. Branch `claude/slip-aim`, from `claude/lean-speed`
`7c1f4198` plus the brief (`f2f9d095`). The brief is `BRIEF.md` in this folder and is the authority for scope. His
address throughout (the benchmark's OWNER plus the ride build): `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6`.*

## 0. Pre-registration (written and committed before any model-screen number or game ride of this round is read)

**What had been read when writing this.** The brief; `CLAUDE.md`; 3.6q's README §3, §4, §5, §12, §13
(`origin/claude/rail-picture`); 3.6j's README §0–§2 (`7e4e149d`); 3.6p's README §2–§5 (`origin/claude/after-steer`), its
`run.py`, `screen.py`, `measure.sh` and probe diff; 3.6m's README on the closed twins; `PredictiveController` (`tick`,
`blend`, the constructor), `steadyTurn`, `design`, `scheduledDesign`, `DEFAULT_WEIGHTS`; 3.6l's harness
(`lean-speed/tools/lib.ts`) and 3.6q's `design/m.ts`, `design/picture.ts`, `design/gate.ts`. **No number of this round has
been read.** Before this commit: `npx tsc -b` (clean); the named unit tests (§0.7); the model screen bundled and run
once with its output discarded unread (exit 0, 4.9 s, to check it executes); my reader `screen.py` run on 3.6j's saved
switch-off rows against themselves (its off counts reproduce 3.6j's published 47 / 22 / 19 / 2 of 36); the switch-off
quick report started at 00:34 UTC (its result is a control and is not read before this commit).

### 0.1 The switch

`?slipAim=loose|game|both`, 3.6j's pattern: `PhysicalMode.ts` `slipAimSwitch` (through `devParam`) →
`SurfZoneConfig.slipAim` → `SurfZoneRunner` → `RideSessionOptions.slipAim` → `AttachedRiderOptions.slipAim` →
`PredictiveController`'s new seventh constructor argument (`SlipAim`). Only those three values; anything else is off. Off
by default, the new rider only (the predictive balance), pinned off online (`main.ts`'s overrides: `slipAim: undefined`).
`scripts/stability-ride.ts`'s `RIDER_KEYS` carries it. **With the switch unset, `AttachedRider` builds the controller with
the same arguments as before (its constructor chain is untouched), the controller's weights are the caller's own, and
`tick`'s steady turn is the shipped expression (`t = t0`)**; §0.7 checks it byte for byte.

### 0.2 The arms' exact construction (`src/physics/predictiveBalance.ts`)

Each arm keeps today's picture (the plant, the filter, the predictor: Φ, Γ, L, the prediction matrices), the yaw-rate
aim, the lean asked, the 0.1 s delay, the muscles' 0.05 s lag, every bound and clamp (the ankle's range and the rail's
bite, the twist's ±100 N·m or the grip, the hip's share), the board, the water, the body. No new motor; the two commands
are the only ones and go through the shipped clamps. The controller is not told the stance, so each arm acts in every
stance, Snap included.

- **`loose`: the slip's cost relaxed ten times.** The constructor replaces the weights by `looseSlipWeights(weights)`:
  `stateScale[5]` (β's acceptable error) 0.02 → `SLIP_AIM_LOOSE_SCALE` = 0.2 rad, every other field the caller's. The
  controller then blends `scheduledDesign(v, depth, rail, those weights)` at the same knots by the same rule; the cache
  key carries the weights, so these are separate designs, built by the same `design()`. In `design()` the state scales
  enter only Q (`q[5][5] = 1 / 0.2²` in place of `1 / 0.02²`), so only K moves (unit test: Φ, Γ, L and the prediction
  matrices equal, K different). The reference and the feed-forward are the shipped ones (unit test: the reference equals
  off's tick for tick).
- **`game`: the aim's slip at the game's.** In `tick`, where the shipped steady turn is solved: the shipped `t0 =
  steadyTurn(Φ, Γ, tan(bank), twist)` first, then `steadyTurnHeld(Φ, Γ, tan(bank), twist, held)` with **held = {r: t0's
  yaw rate, β: `SLIP_AIM_GAME_SHARE` × t0's slip, 0.1}**. `steadyTurnHeld` is `steadyTurn`'s own solve with the held
  states moved to the right-hand side: the board's roll φ, the upper body's yaw rate ω_u (x₇), the two lags (x₈, x₉) and
  both commands (u_a, u_t: the feed-forward) by the same **unweighted** least squares over the same ten rows of (Φ − I) x
  + Γ u = 0, the bank and twist set as before. Then the same tan → lean scaling as the shipped line (φ, θ, x₈ and u_a by
  f = bank / tan(bank)). At |bank| ≤ 10⁻⁶ the linear steady turn is held the same way (at no bank every entry is 0,
  so it is the shipped 0). **Why the yaw rate is held as well:** the brief's Q2 keeps "its yaw-rate aim", and the round
  tests today's aim with only its slip made consistent with the board; with the slip alone held the least squares would
  move the yaw rate too. With two states held the ten rows have six unknowns where the shipped solve had eight (and was
  consistent), so rows give; **the model screen reports each row's residual** (which rows give) and, as a diagnostic
  deciding nothing, the yaw rate the β-only solve would aim. The gains, the estimate and the prediction are the shipped
  ones; only x_ref (φ, β, ω_u, x₈, x₉) and u_ref change.
- **`both`:** `loose`'s weights and `game`'s aim together.
- **Not changed:** every line outside the constructor's weights and the steady turn's solve; `?turnFirst` (off on his
  address) still takes precedence in `tick` (`game` acts only where the shipped steady turn is used); `?turnGains`'
  turn weights (off on his address) are not loosened.
- **The probe** (`slip-probe.ts`, 3.6j's `first-probe.ts` plus `slipAim` in `RIDER_KEYS` and four read-only `o`-row
  fields): `beta`, the board's slip through the water (rad, the model's sign, 3.6q's `rail-probe.ts` line read at the
  frame: atan2 of the velocity through the water across the rider's heading); `rSlip` and `pSlip`, the reference's and the
  prediction's slip (`reference.x[5]`, `predicted[5]`); `rR`, the reference's yaw rate (rad/s, the model's sign).

### 0.3 The model screen (the brief's Q3; `tools/model.ts`; it screens only)

- **The harness:** 3.6l's `lean-speed/tools/lib.ts` (`run`, `loopDamping`, `blendOf`, `factory`, `measure`) and 3.6q's
  `design/m.ts` (`runOn`, `measureM`, R1 and Q from 3.6q's frozen fits, `RAIL_FIT_DIR` = `rail-picture/results/fit`),
  read-only from `origin/claude/rail-picture` `2561e363` in a tree under `<scratch>/36s/tree` with this branch's `src`
  symlinked in (`tools/model.ts`'s header). **The controllers are this branch's `PredictiveController` itself** with the arm
  (no replica), called as `AttachedRider.predictiveBank` calls it on his address.
- **The pictures:** today's (the controller's own blended design as the board, 3.6l's `run`); 3.6n's R1 at rail 0 (3.6q's
  `r1F`); 3.6q's rail picture Q at the schedule's rail and the 12° cap (`measF`; Q holds in Compress only, 3.6q §6, so
  its other stances are reported, deciding nothing).
- **The points:** tall 0, Compress 0.30, the tuck 0.45 m × 6, 7, 8, 9.5 m/s (12), at rail 0 and the 12° cap (the
  damping) or rail 0 and the schedule's rail (the bench).
- **Reported:** the least damping ζ and largest |z| of the closed loop with the 0.1 s line (`closedLoop`, 6 ticks) of each
  arm's blended design on today's picture at rail 0 and the cap, on R1 at rail 0 and on Q at the cap; with the bench's ask
  (a full stick for 1 s, 600 ticks) on today's picture at rail 0 and the schedule's rail, on R1 at rail 0 and on Q at the
  schedule's rail: the lean θ at +0.5 s, the first wrong-way swing (the most negative yaw rate toward the steer in
  0–0.5 s), the heading ψ at +1.0 s, the state's size at 8–10 s ("settled"), the peak bank, the ankle- and twist-clamp
  ticks; and §0.2's aim table (today's and `game`'s β, r, u_a, u_t, φ, the residual per row, the β-only diagnostic).
  `game`'s loop is off's by construction (the feed-forward does not enter the closed loop's eigenvalues), so its ζ column
  repeats off's.
- **An arm goes to the game if both hold:**
  1. **Stable:** its closed loop with the delay has every |z| < 1 on today's picture at rail 0 and at the 12° cap, and on
     R1 at rail 0, **at every point where off's loop has every |z| < 1 on that picture**. Points where off is itself
     unstable are reported with the arm's |z| beside and do not stop the arm (an arm cannot be asked to be steadier than
     today's balance on a picture today's balance does not hold; `game` has off's loop). The absolute count is reported.
  2. **No run-away:** with the bench's ask on today's picture (rail 0 and the schedule's rail, 24 runs), the lean settles
     within the limits: the state's size over 8–10 s ≤ 0.01 rad and the peak bank ≤ 70° (MAX_BANK), in every run where
     off does both.

### 0.4 The game runs

- **Bundles** from this commit, into `<scratch>/36s/bin`: `slip-probe.mjs`, `stability-report.mjs`, `stability-ride.mjs`
  (`npx rolldown <file>.ts -o <out>.mjs --format esm --platform node`).
- **Configurations:** `off` (no switch; **re-run with this probe**, so off and the arms come from one bundle and `beta`
  exists in off; checked against 3.6j's off rows, §0.7) and each arm that goes to the game, at his address with
  `&slipAim=<arm>`.
- **The screening set** (3.6j's and 3.6p's: `run.py --set screen --tw`): Canyon Big organic seeds 1–3, `PERIODS=12`,
  `HOLD=5`, scripts `compress|crouch:left|right`, `hisway:left|right`, `release0:left|right`, `compress|crouch:straight`,
  `none:left|right`, `snap:left|right`, `twin`; and the test wave's eight deep turns (`tw-catch|tw-ride` ×
  `compress|crouch` × `left|right`). Measured by `measure.sh` (the benchmark's own report, `--reuse`), with 3.6j's
  switch-off `tw-catch_twin.jsonl` copied in for the cause labels as 3.6j did.
- **The extra set** (`run.py --set extra`: the release offsets 0.2 / 0.4 / 0.6 s, `release0`, the reversal `:rev`, the
  held turn `:long`), for each arm sent to a full report, if the machine and usage allow; off's is 3.6j's `ext/off`
  rows (the same probe lines up to the new read-only fields). Reported, deciding nothing.
- **Machine:** at most 4 game processes of mine at once, a stability report counting as its `--jobs`; a new one starts
  only while fewer than 8 run machine-wide (`run.py --own <n>`'s check).

### 0.5 The pass lines and the readers (switch off is the control)

The readers, committed with this section: `screen.py` (this folder; lines 2, 3's course part, 4(a), the screening
regression count, the slip in the steer, the limits, the straight swing), 3.6j's `turn-first/line4.py` unchanged (line
3), and the benchmark's own `measure` and cause rule (every ride's label).

1. **Regressions:** at most 1 by the standing rule (`scripts/stability-report.ts` against `baseline-full.json`), in the
   full report at his address with the switch, each explained; `big:s2:w16:crouch:left` named as on the edge if it
   appears (it regresses under the null nudge, `nullfloor/`). The screening's count is reported beside.
2. **Falls no worse anywhere** (balance falls over the whole ride, the benchmark's cause rule): the bench's 80
   (Big `compress|crouch:left|right` + the test wave's eight) **≤ 47**; `release0:left|right` **≤ 22 of 36**;
   `compress|crouch:straight` **≤ 2 of 36**. `hisway:left|right` is counted once, with Compress (frame-identical on Big,
   3.6p), and reported beside.
3. **No slower turn, and no nudge:** 3.6j's lines 3 and 4. Over the 80, the paired means of `course05` and of
   `course10` against off **≥ 0** each (`screen.py`); and `line4.py` per stance (standing tall `none:left|right`, Compress,
   Crouch; Big 1–3): on rides standing at tS 2.5 in both, the mean paired heading change toward the steer from tS 1.0 to
   2.5 **≥ 0**, and on rides standing at tS 3.0 in both the mean paired largest change in 1.0–3.0 **≥ 0**; all three
   stances, both parts.
4. **Better somewhere that he feels**, at least one of:
   - (a) **balance falls during the steer** (fell in [1.0, 2.0) s) **at least a quarter fewer**, the bench's 80 and
     `release0:left|right` pooled: **≤ floor(0.75 × off's pooled)** (3.6j's off: 29 + 15 = 44, so ≤ 33 if this round's
     off reproduces it);
   - (b) **the swing dies out at least twice as fast**: on the closed twins of straight rides in Compress and Crouch
     (3.6d's probe, `compress|crouch:straight` on Big 1–3 with their twins, `slipAim` added to its `RIDER_KEYS` and
     nothing else), the median Prony ζ of Ω's response (3.6e's twin reader in `board-fit/closures.ts`, the "closed twins"
     row 3.6m quotes: 0.033 Compress, 0.054 the tuck) **at least twice off's** in both stances. Off is 3.6d's twins.
     **It is run only for an arm that meets lines 2 and 3 in the screening and not (a)**, and only if usage is under 50 %
     of the window when it would start (it is about 40 min of three processes); otherwise it is reported as not settled.
     The straight swing of `screen.py` (3.6h's measure, the paired median ratio to off) is reported beside for every arm.
5. **His ride** (port 5181, served by the coordinator after review): a passing arm; if none passes, the closest arm
   meeting lines 1–3, labelled as not passing; otherwise nothing.

**The full reports** (`stability-report.mjs --mode full --jobs <n> --ride-bundle slip-probe.mjs --extra
'&cueLater=on&plantFloor=6&slipAim=<arm>'`, into `<scratch>/36s/full/<arm>`): for each arm that meets lines 2 and 3 in
the screening with at most 3 screening regressions; if none does, for the arm meeting line 3 with the fewest bench
balance falls, labelled "closest, not passing", if usage is under 60 % when it would start. Once with no switch (§0.7).

**Reported, deciding nothing** (the brief's): the falls after the steer; the held turn and the release offsets (the extra
set, if run); the ankle at its range and the twist at 100 N·m in the steer; **the board's slip in the steer under each
arm against off's** (`screen.py`: the per-ride mean of β × sign(ask) over tS 1.25–2.0 s, the median per stance, in
degrees toward the steer; the aim's and the estimate's slip beside), the tall and Snap falls, the test wave.

### 0.6 Predictions (before any number; low confidence)

1. **The model screen.** `loose` is stable on today's picture at all 12 points and does not run away (p 0.8); its loop on
   R1 at rail 0 is no worse than off's. `game` has off's loop and passes the screen (p 0.9); its aim asks 0.3–1.2° of
   slip, and the rows that give are mainly the slip's and the yaw rate's own (rows 5 and 4), with the roll's and the
   bank's rows (1, 3) giving a little, so the lean is held a little less well; on today's picture its lean at +0.5 s is
   within ±2° of off's, its first wrong-way swing less negative (smaller) and its heading at +1.0 s within ±3°. `both`
   is between. Every arm goes to the game.
2. **`loose` in the game:** the balance stops holding its unsensed slip estimate tightly, so the yaw swing that 3.6j
   traced to the slip term weakens. Bench balance falls 38–47, `release0` 17–22, straight ≤ 2; course ±1°; line 4(a)
   met with p 0.35. Its board's slip in the steer within ±0.3° of off's.
3. **`game` alone** pulls the estimate (which still follows the picture's slip) toward a tenth of it through the tight
   0.02 rad cost, so its feedback on the slip error grows: bench falls 45–60, line 2 at risk; its turn within ±3°. The
   board's slip in the steer moves toward 0 by less than 0.3°.
4. **`both`** comes closest: falls 38–47, line 4(a) met with p 0.35.
5. **Nothing passes all five lines** (p 0.8); the full report of the closest arm shows 2–10 regressions.
6. **The board's slip in the steer is set by the water, not the aim:** under every arm within 0.5° of off's 0.5–0.7°
   (3.6q's measure; this probe's off should reproduce it within 0.2°).

### 0.7 Controls

- **Switch off, byte for byte** (this branch's final `src` and scripts, no switch): the quick report identical to
  `baseline-quick.json` (26 of 26 ride lines) and the full report's 227 ride lines identical to `baseline-full.json`, 0
  regressions; the Canyon byte check (`m1-cpu-bench.ts`, prelude `?canyonWaves=true`, `--spot canyon --steps 3600`,
  fresh state) at snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`; `npx tsc -b` clean; the gain lock `npx vitest
  run src/physics/stabilityGains` passing with its file untouched (`git diff 7c1f4198 -- src/physics/stabilityGains.test.ts`
  empty); the named tests (`npx vitest run src/physics/predictiveBalance.test.ts -t 'slip the board'`, 3 of 3;
  `npx vitest run src/game/PhysicalMode.test.ts -t slipAim`, 1 of 1).
- **This probe's off against 3.6j's off** (`36j/scr/off`): the Big and test-wave rides the two share, identical in every
  field of `rides.jsonl`, and every `f` row and every `o` field the two probes share identical.
- **Every switch printed back** in every process's `built` row.

### 0.8 Guards

Usage at each milestone; at 80 % of the 5-hour window (resets 04:50 UTC), stop at a clean pushed commit and hand back.
Raw runs in `<scratch>/36s/`; other rounds' rows there are read-only. Later changes to §0 go in only as dated amendments
that fix a bug, each committed before the numbers it governs are read. Decisions that are Vicente's stop the round.

### 0.9 Amendment 1 (2026-11-29, 00:39 UTC; a bug in the screen's verdict code, fixed before the verdict is used)

**What had been read:** the model screen's first run (00:38 UTC, `results/model-first.md`), its aim table and its verdict
lines. **The bug:** `tools/model.ts`'s verdict implemented the absolute count (every |z| < 1 at all 12 points), not §0.3's
registered rule (stable wherever off's loop is stable on that picture; off's own unstable points reported, not
stopping an arm). It stopped all three arms at one point, Compress 9.5 m/s on R1 at rail 0, where **off's own loop is
unstable** (|z| 1.0072; `game`'s is off's by construction). **The fix:** the verdict follows §0.3 as written and prints
the absolute count beside, off's included. Nothing else in the tool, the arms, the lines or the readers changes. The first
run's output is kept unedited as `results/model-first.md`.

## 1. The model screen (run 00:39 UTC under amendment 1; `results/model.md`, `results/model.json`)

*Input: the balance closed on a linear board at a constant speed on flat water, his weights, the 0.1 s line; the bench's
ask (a full stick for 1 s from t = 0, then centred; 600 ticks of 1/60 s); tall 0 / Compress 0.30 / the tuck 0.45 m ×
6, 7, 8, 9.5 m/s; rail 0, the 12° cap (the damping) or the schedule's rail (the bench). Angles and rates toward the
steer, in the model's frame (the board's yaw rate r, the heading ψ its integral from the steer's start). The controller
is this branch's `PredictiveController` with the arm.*

**Verdict: all three arms go to the game.** None destabilises a point off holds, and none runs away where off settles.
The absolute count: one unstable point for every configuration, Compress 9.5 m/s on R1 at rail 0 (|z| 1.0072 off and
`game`; 1.0081 `loose` and `both`), the point where today's balance is itself unstable on R1 (3.6q §5 reported it, ζ
−0.032).

1. **`loose` barely changes the loop on the models.** Relaxing the slip's cost ten times moves the least damping by at
   most 0.064 (the tuck 6 m/s, rail 0: 0.673 → 0.609) and the bench's measures by at most 4° (Compress 6 m/s, rail 0:
   ψ(+1.0 s) 23.8 → 19.9°; θ(+0.5 s) 13.2 → 12.1°); at 7–9.5 m/s they are within 0.3° and 0.4 deg/s of off's. On
   these models the tight 0.02 rad scale on β is not what sets the loop.
2. **`game` has off's loop exactly** (its ζ and |z| equal off's at every point, max |Δ| 0) and changes only the aim:
   - **The aim** (§3 of `results/model.md`, the bench's largest ask, 39–50°): the slip 0.31–1.19° against today's
     3.06–11.90° toward the steer, the yaw rate held at today's 40–76 deg/s. To hold that turn with a tenth of the slip
     the least squares asks **the twist for 5.8–29.7 N·m** (today's aim asks 0), moves the ankle's feed-forward by
     −0.15 to +0.22 rad, and the board's roll by −5.8 to +6.1°.
   - **Which rows give:** the yaw rate's own (row 4: −2.3 to −12.3 rad/s² of unbalanced yaw acceleration) and the upper
     body's yaw (row 7: −3.6 to −12.3 rad/s²) most; the bank's (row 3: −0.07 to −13.8 rad/s²) and the roll's (row 1:
     −0.5 to −3.0 rad/s²) too; the slip's own (row 5) least (+0.06 to +1.18 rad/s). So on the picture the re-solved aim
     is not an equilibrium: a board with today's turn and a tenth of its slip is pushed outward by the picture's water
     (the yaw row), and the solve spreads that over the body's rows.
   - **The β-only diagnostic** (deciding nothing): with the slip alone held, the least squares aims a yaw rate of 83–226
     deg/s (today's 40–76), which is why §0.2 holds the yaw rate as well.
   - **On today's picture at rail 0** it leans less at +0.5 s (by 0.2–2.4°; tall 6 m/s 10.2 → 7.8°, Compress 6 m/s 13.2
     → 11.2°), **turns the nose further the wrong way first** (the most negative yaw rate in 0–0.5 s more negative by
     1.5–13.6 deg/s: tall 6 m/s −22.5 → −36.1, Compress 6 m/s −10.3 → −23.1, the tuck 6 m/s 0.0 → −10.3) and heads less
     at +1.0 s (by 0.3–9.2°; Compress 6 m/s 23.8 → 14.6°). **At the schedule's rail** it leans more at +0.5 s (by 0.4–4.7°)
     and heads further at +1.0 s (by 1.2–3.6°), still with more wrong-way yaw (by 2.4–6.0 deg/s), a larger peak bank
     (tall 9.5 m/s 43.1 → 65.2°, Compress 9.5 m/s 44.2 → 54.8°) and the ankle at its clamp for 50 and 21 ticks standing
     tall at 8 and 9.5 m/s (off: 0).
   - **On R1 at rail 0** like today's rail 0, mostly: the lean at +0.5 s −1.8 to +0.4° (the tuck 6 m/s +2.2°), the
     heading at +1.0 s −5.3 to +0.1°, the first swing −6.1 to +0.3 deg/s. **On Q at the schedule's rail** like today's
     schedule: the lean +1.5 to +3.3°, the heading at +1.0 s +2.7 to +6.0°, the first swing −2.2 to −5.9 deg/s. On Q
     standing tall at 9.5 m/s every configuration diverges, off included (3.6q §5 found the same).
3. **`both`** is `game` with `loose`'s small changes (its rows are within 3° and 3 deg/s of `game`'s everywhere but the
   tuck 6 m/s rail 0's first swing, −10.3 → −2.7 deg/s).

### 0.10 Amendment 2 (2026-11-29, 02:08 UTC; line 4(b) for `game` settled without the twin run — a deviation from §0.5's run rule, stated here before any twin is run)

**What had been read:** the screening (§2 below). §0.5 calls for the closed twins only for an arm meeting lines 2 and 3
and not 4(a): that is `game` alone. **But `game` cannot change a straight ride:** with no lean asked its reference is
the shipped one exactly (the held yaw rate and slip are 0 × 0.1 = 0), and its gains, filter and prediction are off's.
On the screening's 36 straight deep rides (`compress|crouch:straight`, Big 1–3) every `f` and `o` row of `game` is
identical to off's in every field (36 of 36; `loose` and `both`: 0 of 36). A kicked twin on a straight ride asks no lean
either, so `game`'s closed twins are off's, their Prony ζ ratio is exactly 1, and **line 4(b) is not met (it needs 2)**.
The twin run (about 40 min of three processes) is therefore not made; the machine and the usage go to the full reports.
The coordinator may ask for it.

## 2. The screening (Big seeds 1–3 + the test wave's eight; his address; read 02:05 UTC)

*Input: Canyon Big organic seeds 1–3, `PERIODS=12`, `HOLD=5`, the steer ±1 from tS 1.0 s for 1.0 s (tS = seconds after
the first standing frame); the test wave's eight deep turns; this round's slip probe for every configuration (off
included). Labels by the benchmark's own `measure` (`--reuse`). `results/screen.md`, `results/line4.md`,
`results/screen.json`; ride lines in `runs/rides-<config>.jsonl`. All 44 processes exited 0.*

**Off reproduces 3.6j's off exactly:** 260 of 260 shared rides identical in every `rides.jsonl` field, and every `f` row
and shared `o` field identical (`results/same-off.txt`).

| line | off | `loose` | `game` | `both` |
| --- | --- | --- | --- | --- |
| 2. bench of 80 (≤ 47): during / after | 47: 29 / 18 | 46: 26 / 20 | 45: 26 / 19 | 44: 25 / 19 |
| 2. `release0` of 36 (≤ 22): during / after | 22: 15 / 7 | 21: 14 / 7 | 22: 18 / 4 | 22: 18 / 4 |
| 2. straight of 36 (≤ 2) | 2 | 2 | 2 | 2 |
| **line 2** | | **meets** | **meets** | **meets** |
| 3. course +0.5 / +1.0 s, paired mean over the 80 (n) | 0 / 0 | **−0.09°** (68) / +0.19° (35) | +0.10° (71) / +3.25° (33) | +0.03° (68) / +3.04° (32) |
| 3. `line4.py` (a) heading tS 1.0 → 2.5, paired: tall / Compress / Crouch (n) | | **−1.80** (20) / +0.15 (16) / +0.82 (11) | +17.77 (6) / +14.78 (12) / +0.34 (11) | +19.52 (6) / +14.75 (12) / **−0.61** (11) |
| 3. `line4.py` (b) the largest in 1.0–3.0 s, paired (n) | | **−1.02** (17) / **−0.23** (12) / +1.59 (8) | +8.47 (4) / +11.24 (5) / +3.30 (8) | +10.63 (4) / +8.02 (6) / +6.00 (8) |
| **line 3** | | **fails** (course +0.5 s; tall; Compress (b)) | **meets** | **fails** (Crouch (a)) |
| 4(a). during the steer, bench + `release0` (≤ 33) | 44 | 40: fails | 44: fails | 43: fails |
| 4(b). closed twins ζ twice off's | | not run (fails 2–3) | **fails by construction** (amendment 2) | not run (fails 3) |
| screening regressions (benchmark's rule, 260 rides) | 0 | 6 | **34** | **34** |
| beside: `hisway` of 36 (during / after) | 19 (12 / 7) | 18 (12 / 6) | 20 (13 / 7) | 19 (13 / 6) |
| beside: tall `none:left|right` of 36 (during / after) | 15 (1 / 14) | 15 (1 / 14) | **22 (2 / 20)** | **22 (3 / 19)** |
| beside: Snap of 36 (during / after) | 22 (5 / 17) | 22 (5 / 17) | 22 (6 / 16) | 22 (8 / 14) |
| beside: straight swing ratio to off, Compress / Crouch (n 13 / 13) | 1.00 / 1.00 | 1.02 / 0.94 | 1.00 / 1.00 (identical) | 1.02 / 0.94 |

**The board's slip in the steer** (tS 1.25–2.0 s with a lean asked; per ride the mean of β × sign(ask), the median over
rides, degrees toward the steer, rides in brackets; the aim's slip `rSlip` and the estimate's `pSlip` beside):

| configuration | Compress: board / aim / estimate | Crouch | tall | `release0` | Snap | ankle at its range in the steer: Compress / Crouch / tall | twist at 100 N·m |
| --- | --- | --- | --- | --- | --- | --- | --- |
| off | −0.78 / −2.49 / −0.34 (22) | −0.60 / −2.19 / −0.28 (23) | −0.73 / −2.44 / −0.14 (26) | −0.27 (11) | −1.11 (28) | 13 / 15 / 4 % | 5 / 2 / 7 % |
| `loose` | −0.80 / −2.62 / −0.29 (23) | −0.59 / −2.22 / −0.31 (24) | −0.75 / −2.44 / −0.11 (26) | −0.28 (12) | −1.02 (28) | 14 / 14 / 5 % | 3 / 2 / 6 % |
| `game` | **−1.04** / −0.23 / −0.06 (21) | −0.62 / −0.22 / −0.06 (23) | **−1.36** / −0.24 / −0.11 (26) | −0.76 (9) | −1.21 (28) | 13 / 15 / 6 % | 5 / 3 / 7 % |
| `both` | −0.92 / −0.24 / −0.10 (20) | −0.64 / −0.22 / −0.17 (23) | **−1.41** / −0.24 / −0.12 (26) | −0.75 (9) | −1.09 (28) | 12 / 14 / 7 % | 3 / 3 / 6 % |

1. **This probe reads off's board slipping 0.60–0.78° toward the outside of the steer**, the sign of today's aim, as
   3.6q measured (0.53–0.69°). The aim during the steer asks 2.2–2.5° (the eased ask, not the bench's full 3–12°), and
   the estimate holds only 0.14–0.34°.
2. **`game` brings the aim down to 0.22–0.24°, and the board slips more, not less:** −1.04° in Compress, −1.36° standing
   tall (off −0.78, −0.73). The water sets the slip; asking less of it does not make the board slip less.
3. **`loose` changes almost nothing** (the board's slip within 0.02°, the falls within 3, the turn −0.09° at +0.5 s): the
   tight slip cost was not what drives the falls on these rides.
4. **`game` and `both` turn faster but over-lean standing tall.** On the steer's frames the body's peak bank (median,
   rides with at least 50 steer frames, toward the steer) standing tall is 60.5° (`game`) and 59.7° (`both`) against off's
   36.4°, with 50° asked; at the release (tS 2.0) 57° against 36°. Compress 43.1° (`game`) against 30.7°. The heading by
   tS 2.5 is +15 to +20° further round standing tall and in Compress. **Then the tall rides fall after the steer:** 20
   (`game`) and 19 (`both`) after against 14. Of `game`'s 34 screening regressions, 17 are standing tall and 9 in
   Compress; they fall 0.35–2.1 s sooner, mostly just after the release (tS 1.7–2.9), or lasted and now fall at
   1.7–2.8 s. The model screen
   foresaw it: at the schedule's rail `game`'s peak bank rose to 65° (tall 9.5 m/s) and the ankle clamped.

**By §0.5:** no arm meets lines 2 and 3 with at most 3 screening regressions. The only arm meeting line 3 is `game`, so
its full report runs, **labelled "closest, not passing"** (started 02:07 UTC, `--jobs 2`), beside the switch-off full
report (started 02:04 UTC).

## 3. The full reports and the switch-off controls

- **The switch-off full report** (`stability-report.mjs --mode full --jobs 2`, this branch's bundles, no switch),
  02:03:59–03:09:33 UTC, 65.3 min, exit 0: **227 of 227 ride lines identical to `baseline-full.json`** in every field;
  0 regressions, 0 improvements (`results/report-full-off.md`).
- **The switch-off quick report**, 00:33:24–00:54 UTC, 20.5 min, exit 0: **26 of 26 identical** to `baseline-quick.json`;
  0 regressions.
- **The Canyon byte check** (`m1-cpu-bench.ts`, prelude `?canyonWaves=true`, `--spot canyon --steps 3600`, fresh state),
  03:09:52–03:14:28 UTC, exit 0: **snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`**, the reference
  (`results/byte-check.txt`).
- `npx tsc -b` clean; the gain lock `npx vitest run src/physics/stabilityGains` 5 of 5 with its file untouched (`git diff
  7c1f4198 -- src/physics/stabilityGains.test.ts` empty); `-t 'slip the board'` 3 of 3; `PhysicalMode.test.ts -t
  slipAim` 1 of 1. Every probe process printed `slipAim` back as asked (`built` rows).
- **`game`'s full report, "closest, not passing"** (`--ride-bundle slip-probe.mjs --extra
  '&cueLater=on&plantFloor=6&slipAim=game'`), 02:06:33–03:14:37 UTC, 65.2 min, exit 1 (it found regressions):
  **52 regression lines on 49 rides**, 18 improvements, 6 other changes (`results/report-full-game.md`). Balance falls:
  Big 82 against 77, Medium 14 / 14, the test wave 11 + 13 / 11 + 13; lasted 5 s on Big 22 against 27.
  - **Standing tall, 32 of the 49** (Big 17, Medium 12, the test wave 3): every one falls after
    the steer, at 1.82–3.97 s against 2.17–4.62 s, or lasted and now falls at 2.17–2.77 s. They over-lean through the
    steer (§2 item 4: peak bank 60° against 36° with 50° asked) and go over after the release.
  - **Compress, 9** (`big:s1:w6`, `s1:w11`, `s2:w6` both ways, `s2:w15:right`, `s3:w3:left`, `tw-catch:compress:left`):
    the same, falling at 1.67–3.30 s against 3.65–4.77 s or lasting, or the lowest reserve falling by 0.18–0.26.
  - **Snap, 4**, falling 0.3–0.8 s sooner after the steer (2.05–3.10 s), and **Crouch, 4** (`big:s1:w11` both ways,
    `big:s2:w16:crouch:left`'s reserve 0.160 → 0.045 — the null floor's edge ride — and `tw-catch:crouch:right` 3.30 →
    2.95 s).
  - **The 18 improvements are Crouch and Compress turns** that now last or fall later (for example
    `big:s3:w13:compress:right` 1.90 → 4.67 s, `tw-ride:crouch:right` 1.92 → 3.35 s): the faster turn helps the deep
    stances on some waves. They do not offset 49 regressions.
- `loose` and `both` get no full report (§0.5: `loose` fails line 3; `both` fails line 3). Their screening counts are
  6 and 34 regressions.

## 4. Which line each arm meets

| line | `loose` | `game` | `both` |
| --- | --- | --- | --- |
| 1. at most 1 regression (full report) | not run; 6 in the screening | **fails: 49 rides** (52 lines) | not run; 34 in the screening |
| 2. falls no worse (bench ≤ 47, `release0` ≤ 22, straight ≤ 2) | meets (46, 21, 2) | meets (45, 22, 2) | meets (44, 22, 2) |
| 3. no slower turn, no nudge | **fails** (course +0.5 s −0.09°; tall −1.80° / −1.02°; Compress (b) −0.23°) | meets (tall +17.8°, Compress +14.8°, Crouch +0.3°) | **fails** (Crouch (a) −0.61°) |
| 4. better where he feels: (a) steer falls ≤ 33 / (b) swing ×2 | fails (40) / not run | fails (44) / fails by construction | fails (43) / not run |
| 5. his ride | — | — | — |

**By the brief's rule nothing is served:** no arm passes, and no arm meets lines 1–3 (`game` meets 2–3 and fails 1 by
49 rides). The extra set (the release offsets and the held turn) was not run: it decides nothing, and the machine went to
the two full reports and the byte check.

## 5. My predictions (§0.6) against the results

| prediction | result |
| --- | --- |
| 1. The screen: every arm goes; `loose` stable; `game`'s first wrong-way swing smaller, lean within ±2°, heading within ±3° | Every arm went (under amendment 1). **`game`'s first swing larger, not smaller**, everywhere (by 1.5–13.6 deg/s on today's picture at rail 0); its heading at +1.0 s up to 9.2° lower at rail 0. The rows that give were mainly the yaw's and the upper body's, not the slip's — **partly wrong** |
| 2. `loose`: bench 38–47, `release0` 17–22, straight ≤ 2, course ±1°, 4(a) p 0.35, slip within ±0.3° | Bench 46, `release0` 21, straight 2, course −0.09 / +0.19°, 4(a) not met (40), slip within 0.02° — **held**, except that it failed line 3 by a small margin |
| 3. `game`: bench 45–60, line 2 at risk, turn within ±3°, slip toward 0 by < 0.3° | Bench 45 (line 2 met); **the turn +15 to +18° by tS 2.5 standing tall and in Compress, not within ±3°**; the board's slip **larger** by 0.02–0.63° (Compress +0.26°, tall +0.63°), not smaller — **wrong** |
| 4. `both` closest: falls 38–47, 4(a) p 0.35 | Bench 44, 4(a) not met; it fails line 3 in Crouch and has 34 screening regressions; `game` was the closest — **wrong** |
| 5. Nothing passes; the closest shows 2–10 regressions | Nothing passes — **held**; the closest showed 49 regressed rides, far above 2–10 — **wrong in size** |
| 6. The board's slip set by the water: within 0.5° of off's under every arm; this probe's off within 0.2° of 3.6q's | `loose` within 0.02°; `game` and `both` +0.02 to +0.68° more (standing tall 1.36–1.41° against 0.73°) — **mostly held, tall just outside**; off 0.60–0.78° against 3.6q's 0.53–0.69° — **held** |

## 6. For Vicente

- **What we tried.** The balance aims for the board to slide sideways by 3–12° in a turn, while your board really slides
  well under 1°. It never feels that slide; it only guesses it. We tried three fixes: (1) caring ten times less about
  the slide, (2) aiming for the slide your board really makes, with the turn speed kept, and (3) both.
- **(1) Caring less about the slide changes almost nothing.** The falls, the turn and the board's slide are all within a
  hair of today's. The slide target was not what makes you fall.
- **(2) Aiming for the real slide makes the turn much quicker, but too much.** Standing tall and in Compress the board
  comes round 15–18° further by half a second after you let go. But to hold that turn the body leans far past what you
  ask — about 60° standing tall, when today it leans 36° — and then goes over just after you let go. Standing tall now
  falls on 22 of 36 turns instead of 15. Some Crouch and Compress turns last longer, but 49 rides fall sooner or newly.
  The board also slides a little more, not less: the water decides the slide, not the aim.
- **(3) Both together behaves like (2).**
- **So nothing is ready for you to ride.** But there is one thing worth knowing: the turn rate the balance aims for is
  already there, and the slide in the aim was holding the lean back. Without it, the turn is quicker and the lean runs
  away. A slower turn rate to go with the smaller slide, or a cap on the lean, is a different change, and it needs
  your word.

## 7. Findings for the coordinator

1. **The slip's tight cost (0.02 rad) is not a lever.** Ten times looser, the loop moves by at most 0.064 in ζ on the
   models and within noise in the game (bench 46 against 47, the board's slip within 0.02°, the turn within 0.2°). The
   brief's mechanism "it holds an unsensed, mis-estimated slip tightly" does not show in the game: the estimate holds
   only 0.14–0.34° of slip in the steer, against the aim's 2.2–2.5°, so the feedback on β is not where the swing comes
   from.
2. **Today's slip aim is a brake on the lean.** With the slip at a tenth and the yaw rate kept, the unweighted least
   squares cannot balance the picture's yaw row (−2 to −12 rad/s² left over); it spreads the residual into the bank and
   upper-body rows, and adds a 6–30 N·m twist feed-forward. In the game that gives a faster turn and an over-lean
   standing tall (60° against 36° with 50° asked) that falls after the release. So the steady turn's slip and its yaw
   rate are one equilibrium of the picture, and changing one without the other leaves an aim the picture cannot hold.
3. **The board's slip is the water's.** Asking 0.23° in place of 2.5° made the board slip more (Compress 1.04 against
   0.78°, tall 1.36 against 0.73°), so 3.6q's measured 0.5–0.7° is not a target the aim can move toward on its own.
4. **This probe reproduces 3.6q's slip in the steer** within 0.1° (Compress 0.78 against 0.69°, Crouch 0.60 against
   0.53°, tall 0.73 against 0.67°), with a different reader (per frame, the five drives of this screening).
5. **Amendments.** Amendment 1 fixed the model screen's verdict code to the registered rule; under the absolute count
   all three arms would have stopped at the one point (Compress 9.5 m/s on R1) where today's balance is itself unstable.
   Amendment 2 settled line 4(b) for `game` without the twin run, because its straight rides are frame-identical to off's.
   Both are stated with what had been read.

## 8. The edits How the Surfer Moves needs (for the coordinator, on `claude/ride-everything`; not made here)

1. **A switch line** where the doc lists the balance's off-by-default switches: `?slipAim=loose|game|both` (3.6s), off by
   default and pinned off online; `loose` relaxes β's state scale 0.02 → 0.2 rad (K only); `game` holds the steady turn's
   yaw rate and sets its slip to a tenth, re-solving the feed-forward (`steadyTurnHeld`, `predictiveBalance.ts`).
2. **The reference's measured problem** (where the doc explains `steadyTurn` and the slip in the aim): in the game the
   board slips 0.60–0.78° toward the outside in the steer (3.6s's probe, Big 1–3, tS 1.25–2.0 s), the aim asks 2.2–2.5°
   at the eased ask (3–12° at the bench's full ask), and the estimate holds 0.14–0.34°.
3. **The option the doc lists as "make the aim's slip the board's" is settled:** a tenth of the slip with today's yaw
   rate makes the turn 15–18° quicker by tS 2.5 standing tall and in Compress, but the body over-leans (60° against 36°
   standing tall) and 49 rides regress. Relaxing the slip's cost changes nothing measurable.
4. No function the doc names has moved: `steadyTurn` and `tick`'s steady-turn line keep their lines' meaning. The new
   lines are `steadyTurnHeld` and the `SlipAim` constructor branch, both inert with the switch off. Re-check the line
   numbers the doc quotes for `steadyTurn` (`:1573`), `tick` (`:1910` before, `:1984` on this branch) and `PredictiveController` after this branch,
   if it is merged.

## 9. What I could not settle

- **The extra set** (the release offsets 0.2 / 0.4 / 0.6 s, `release0`, the reversal, the held turn) was not run for
  any arm.
- **Line 4(b) for `loose` and `both`** (the closed twins) was not run; their straight swing ratios are 1.02 / 0.94,
  within 6 % of off's.
- **Whether a smaller slip with a matching smaller yaw rate** (an equilibrium of the picture), or the slip held with the
  lean capped, would keep the quicker turn without the over-lean. That would change the yaw-rate aim, which this round's
  scope kept, so it is not mine to try.
- **The far end of the tall regressions:** the rows show the over-lean and the fall after the release; they do not
  show which body limit gives first (the reserve's limit name per ride was not read).

## 10. Where everything is

- **Raw runs** (`<scratch>` = `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad`):
  `<scratch>/36s/scr/<off|loose|game|both>/` (the probe's rows, `rides.jsonl`, `tw/`), `screen.md`, `line4.md`;
  `<scratch>/36s/quick-off/`, `<scratch>/36s/full-off/`, `<scratch>/36s/full-game/` (the reports' own rows);
  `<scratch>/36s/byte/`; `<scratch>/36s/model/`; `<scratch>/36s/bin/` (bundles, `sha1.txt`); `<scratch>/36s/tree/` (the
  read-only 3.6q tree for the model screen).
- **Here:** `results/model.md`, `model.json`, `model-first.md` (the screen); `results/screen.md`, `screen.json`,
  `line4.md`, `same-off.txt` (the screening); `results/report-full-off.md`, `report-full-game.md`, `byte-check.txt`;
  `runs/rides-<config>.jsonl` (every screening ride's label); the probe `slip-probe.ts`; the tools `run.py`,
  `measure.sh`, `read.sh`, `screen.py`, `same.py`, `tools/model.ts`, `tools/twins.ts` (built, not run).

### The order of the round (UTC, 2026-11-29)

| time | what | commit |
| --- | --- | --- |
| 00:28–00:38 | the brief and the sources read; the switch, the probe, the screen and the readers built; tsc, the named tests, the gain lock; the screen run once with its output discarded unread | — |
| 00:33:24 | the switch-off quick report started | — |
| 00:38:36 | **the pre-registration** | `068adb28` |
| 00:38–00:39 | the model screen, first run; the verdict bug found | — |
| 00:39:17 | **amendment 1** | `e59ca45b` |
| 00:39–00:41 | the model screen under amendment 1, written up | `a6f91f42`, `b865c44f` |
| 00:39:42 | the screening started (off, `both`; `loose`, `game` from 00:55:35) | — |
| 00:45:15 | the readers `same.py`, `tools/twins.ts` | `b0e4f311` |
| 00:54 | the quick report done (26 of 26) | `c1e00337` (00:56) |
| 02:03:59 | the switch-off full report started | — |
| 02:05:19 | the last screening process done (44 of 44, exit 0); the screening read at 02:05 | — |
| 02:06:33 | `game`'s full report started ("closest, not passing") | — |
| 02:07:34 | the screening and **amendment 2** | `0499f890` |
| 03:09:33 | the switch-off full report done (227 of 227) | — |
| 03:09:52–03:14:28 | the Canyon byte check | — |
| 03:14:37 | `game`'s full report done (49 rides regress) | — |
| this commit | the write-up | — |

## 11. The coordinator's review

*Claude coordinator (Opus 5.5), surfer track, 2026-11-29, 03:25 UTC. Checked with my own code, sharing nothing with the builder's readers: `<scratch>/review36s/lines36s.py` and its output `lines36s.out`, on my own `--reuse` measurement of the screening rows (`<scratch>/review36s/m/`, my build of `stability-report.ts`, which is unchanged from `a1f22e33` to `6d5e508f`).*

**The verdict stands: nothing passes, and nothing is served.** `game` meets lines 2 and 3 and fails line 1 by 49 rides. `loose` and `both` fail line 3. No arm meets line 4.

### 11.1 What I checked

1. **The labels.** My measurement equals `runs/rides-<config>.jsonl` in every field: 260 of 260 rides in each of the four configurations.
2. **The screening lines.** Every number in §2's table reproduces:
   - line 2: off 47 / 22 / 2, `loose` 46 / 21 / 2, `game` 45 / 22 / 2, `both` 44 / 22 / 2 (the bench, `release0`, straight);
   - line 3: the paired course at +0.5 / +1.0 s, and every `line4.py` cell;
   - line 4(a): 44 / 40 / 44 / 43.
3. **The full reports,** by my replica of the report's `compare()` against `baseline-full.json`:
   - with the switch off, 227 of 227 rides identical, 0 regressions;
   - `game`, 52 regression lines on 49 rides, 18 improvements. By stance: standing tall 32, Compress 9, Crouch 4, Snap 4. By wave: Big 32, Medium 12, the test wave 5.
4. **Amendment 2 is sound.** `game`'s 36 straight deep rides are byte-identical to off's, in every `f` and `o` row. `loose`'s and `both`'s are not (0 of 36). A straight ride asks no lean, so `game` leaves it as it ships.
5. **The code** (`git diff 7c1f4198 6d5e508f -- src`):
   - `steadyTurnHeld` and the constructor branch are as §0.2 says;
   - with the switch unset, `tick` runs the shipped expression;
   - online, `main.ts` pins `slipAim: undefined`;
   - the gain lock's file is untouched.
6. **The over-lean standing tall** (my reader: the peak bank toward the steer in tS 1.0–2.0, median over rides with at least 50 frames):

   | configuration | standing tall | Compress | Crouch |
   | --- | --- | --- | --- |
   | off | 36.5° (26) | 30.7° (21) | 33.6° (22) |
   | `game` | 61.9° (25) | 43.1° (21) | 35.7° (21) |

   At tS 2.0, standing tall, `game`'s body is at 62.0° against off's 36.1°.

### 11.2 Corrections

1. **The screening-regression count** (6 / 34 / 34) is against the baseline. It covers only the screen's rides that the baseline carries: 188 of the 260 (the baseline has no `release0` and no `hisway:left|right`). §2's table says "260 rides". Against off over all 260 rides, by the same rule, the counts are 10 / 51 / 55 rides; the extra rides are `release0` and `hisway`. Line 1 is decided by the full report, so the verdict does not change.
2. **The slip in the steer depends on the sample.** My reader takes every ride with a lean asked in tS 1.25–2.0, including rides that fall inside that window. It reads the same picture:

   | configuration | the board's slip: Compress / Crouch / tall | the aim's slip | the estimate's slip |
   | --- | --- | --- | --- |
   | off | 0.90 / 0.70 / 0.73° | 2.21 / 2.09 / 2.44° | 0.38 / 0.30 / 0.14° |
   | `game` | 1.06 / 0.64 / 1.36° | 0.21–0.24° | 0.08–0.12° |

   My sign, taken from the lean asked, is the opposite of the builder's. In both readings the board's slip and the aim's slip have the same sign, which is the point (3.6q's "of today's aim's sign").
3. **The share of 0.1 was my brief's error, not the builder's.**
   - I took it from the aim at the bench's full ask on the models (3–12°) against the game's slip at the eased ask in the game.
   - In the game, in the steer, the board's slip is 0.30–0.41 of the aim's (my sample; 0.27–0.31 in the builder's).
   - So `game` asked for about a third of the slip the board makes, not the board's slip.
   - The same error is in my 3.6q review and in How the Surfer Moves (version 9 onward: "the board slips 0.5–0.7° against the aim's 3–12"). In the same frame the aim asks about three times the board's slip, not 5–20 times. I correct both this round.
   - **The verdict does not change.** `steadyTurnHeld` is linear in the held slip and gives today's aim exactly at a share of 1. So a share of 0.33 moves the aim and its feed-forward 0.67 / 0.9 = 74 % as far as 0.1 did. How far the ride's over-lean would shrink is not measured.

### 11.3 The findings I endorse

1. **The slip's cost is not a lever.** Ten times looser, it changes nothing measurable: the bench 46 against 47; the board's slip within 0.07°; the turn −0.09° at +0.5 s.
2. **Today's slip and today's yaw rate are one equilibrium of the picture.** Change the slip alone and rows of the picture go unbalanced (the model screen's residuals).
   - In the game that gives a faster turn: +17.8° standing tall and +14.8° in Compress, by tS 2.5 against off.
   - It also gives an over-lean (62° against 36° standing tall) that falls after the release.
   - So **the aim's slip cannot be fixed on its own.** An aim with the board's slip needs a picture whose own steady turn has it. 3.6q's rail picture Q does not have it: its aim asks a slip of the other sign.
3. **The board's slip is the water's.** Asking for less made the board slip more (standing tall 1.36° against 0.73°).

### 11.4 What this means for the plan

- The slip-aim line is closed as a fix on its own.
- What it showed: the turn can be faster in Compress without a slower start or a mid-turn nudge, if the aim lets the body lean further. `game` met line 3 in every stance. The cost is a lean that runs past the ask.
- A later round could aim for that lean without the run-past. Two candidates:
  - a slip share between 0.33 and 1;
  - a solve that keeps the lean's rows exact.

  Neither is planned yet. 3.6t (the validated picture in the deep stances) is reviewed first, because it addresses the picture itself.

— Claude coordinator (Opus 5.5)
