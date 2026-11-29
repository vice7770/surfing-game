# 3.6r: a balance robust to its picture

*Surfer-track builder, Claude Opus 5.5, xhigh effort, 2026-11-29. Branch `claude/robust-balance`, from `c0f7c529`
(`claude/measured-picture` `f9664840` plus 3.6n's folder and the briefs of 3.6q and 3.6r). `BRIEF.md` in this folder
is the work order and the authority for scope, the gate and the lines. The owner's words: "The turn is too slow in
Compress and Crouch"; "This system is not correctly implemented"; "I dont want a nudge in the middle of the turning".*

## 0. Pre-registration of Part 1: the arms, the search and the gate (committed before any candidate is read)

**What had been read when this was written.** The brief; `CLAUDE.md`; the READMEs of 3.6m (all, with §11), 3.6n (all,
with §10 and its correction), 3.6o (all, with §9; `origin/claude/measured-gains`) and 3.6p (§1, §9;
`origin/claude/after-steer`); 3.6m's brief (Part 2 and the lines); `predictiveBalance.ts` (`dare`, `dlqr`, `kalman`,
`senseMatrix`, `DesignWeights`, `DEFAULT_WEIGHTS`, `design`, `closedLoop`, `leastDamping`, `scheduledDesign`,
`railLimit`); `AttachedRider.predictiveBank`'s rail (the schedule's rail follows the lean asked, capped at 12°); 3.6l's
`lean-speed/tools/lib.ts`, `board.ts`, `check.ts`; 3.6m's `tools/m.ts`, `gate.ts`, `boardS0.ts`; 3.6n's
`design/m.ts`, `picture.ts`, `gate.ts`, and the frozen R1 fits (`physical-refit/results/fit/fit-*.json`, sha1 checked
against `sha1.txt`: Compress `9e8bf2e3…`, tall `58fe16bc…`, tuck `e307907c…`).

**What had been run.** Only the controls (§0.4, `results/controls.md`), all on today's values or on frozen tables, and
the gate reader on today's design (the search's control row, `results/gate-today.md`). **No candidate of the search has
been evaluated, and the arm `picture` has not been built or read.**

### 0.1 The pictures, frames and signs

- **Today's picture:** `plantAt` at his address (`DEFAULT_WEIGHTS` + `riderBody: 'two'`, `plantFloor: 6`), as
  `scheduledDesign` builds it; blended over the knots as `PredictiveController.blend` does (3.6l's `blendOf`).
- **R1:** 3.6n's frozen physical refit (set R1), placed at the knots by 3.6m's rule (3.6n's `picture.ts`, unchanged:
  the speed takes the stance's own bin; between the stances' depths 0 / 0.30 / 0.45 m linear for the water's scales and
  in ln for `kt`, `ct`; every rail the same multipliers), through 3.6e's `buildPlant`.
- **The trusted pictures and their regimes (the brief's Q3):** R1 at rail 0 (riding straight); today's picture on the
  rail (turning), read at the schedule's 12° cap.
- **Reported only:** R1 at the 12° cap (its rail-0 multipliers carried to the rail, which 3.6m's turn nudges
  contradict); 3.6e's fit (`src`'s `picture: 'measured'`, which the game's straight rides contradict); 3.6d's measured
  board S0.
- **Signs and times** are 3.6l's: the model's state order x = [φ, φ̇, θ, θ̇, r, β, θ_t, ω_u, δ, τ_a]; every reported angle
  and rate toward the steer (−1 × the model's); r the board's yaw rate, ψ its trapezoidal integral; x_k at k / 60 s after
  the stick goes full. Every run is the balance closed on a linear board at a constant speed on flat water (3.6m's
  `runOn`: the board's blend at the tick's speed, depth and rail, separate from the controller's).

### 0.2 The arms

**Unchanged in every arm:** the 0.1 s line (6 ticks), the 0.05 s muscle lag, the clamps (ankle 0.25 rad, twist
100 N·m), the stick's ask (the bench's), the schedule's rail and its 12° cap, the senses (`senseMatrix`), the board. No
motor and no bound is added or widened.

- **`filter`.** Today's picture for the design, the estimate, the prediction and the aim. What changes: the Kalman
  filter's noises, `DesignWeights.processNoise` (5 entries), `senseNoise` (7) and `bias` (2), each × a multiplier in
  [1/8, 8]; and, **only if the noises alone pass nothing** (stage B, labelled "filter + LQR weights"), `stateScale` (8)
  and ρ, each × a multiplier in [1/8, 8]. The design is `design()` with those weights, i.e. `scheduledDesign` with them:
  with the LQR's weights his, K is today's and only L changes (Φ, Γ, the predictor and the aim do not depend on the
  noises). The search uses a fast path (`tools/r.ts` `filterDesign`, `design()`'s own arithmetic on today's design at the
  knot) that equals `scheduledDesign` bit for bit (§0.4); the gate's final table is read through `scheduledDesign` itself.
- **`picture`.** 3.6m's `DesignWeights.picture` scaffolding with R1 fading to today's on the rail: at a knot of speed
  s, depth d and rail r, the plant is `buildPlant(s, d, r, m)` with m = fade(R1's multipliers at s and d, f),
  f = min(r / 12°, 1); for the water's twelve scales m = m_R1 + f (1 − m_R1) (linear in value), for `kt` and `ct`
  m = exp((1 − f) ln m_R1) (in ln, 3.6e's `isLog`); f = 0 gives R1 exactly and f = 1 every multiplier exactly 1. The
  design, the filter, the prediction **and the aim** all on that picture, with his weights (`designOf`, which equals
  `design()`). On the schedule's rail knots (0, 10, 15, 20, 30, 40°): the 0° knot is R1 (f = 0), the 10° knot is
  f = 5/6, the 15° knot and above are today's bit for bit (§0.4). **What "at the cap" means here:** the controller's
  blend at 12° mixes the 10° knot (weight 0.6, f = 5/6, a sixth of R1's departure left) and the 15° knot (0.4, today's),
  so the blended design at the cap is near today's but not identical; the gate reads it as blended. In the game the rail
  follows the lean asked (`predictiveBank`), so R1 rules straight riding and the first ~10° of a lean asked, and the turn
  runs at the cap.
- **`rail`** (the brief's Q3b, only on the coordinator's word that 3.6q's picture passed its bar): its picture, its
  design rule and its addition to check 1 are registered in a dated amendment before any number of it is computed.

### 0.3 The gate (`tools/gateLib.ts` `evalPoint`; the search and the gate's reader call the same function)

At each of the 12 points (standing tall 0 m, Compress 0.30 m, the tuck 0.45 m × 6, 7, 8, 9.5 m/s), against today's
balance (the shipped controller, his weights) on the same board. **An arm passes when every check holds at every point.**

1. **Damped where each picture is trusted** (`leastDamping(eigenvalues(closedLoop(Φ_board, Γ_board, 6, D_arm)))`, the
   arm's blend and the board's blend at the same speed, depth and rail):
   - **1a:** on R1 at rail 0, ζ ≥ 0.2 and every |z| < 1;
   - **1b:** on today's picture at the 12° cap, ζ ≥ 0.3 and every |z| < 1.
2. **Stable on today's picture at rail 0:** ζ > 0 (every |z| < 1).
3. **No slower turn, and a bounded first swing** (the brief's amended check 3): on today's picture with the schedule's
   rail and the bench's ask (3.6l's `askSeries('bench')`, a full stick for 1 s, 600 ticks), against today's balance on
   the same board:
   - **lean:** θ(+0.5 s) ≥ today's − 0.005° (3.6l's tolerance);
   - **heading:** ψ(+1.0 s) ≥ today's − 0.005°;
   - **wrong way:** the least ψ over ticks 0–30 ≥ today's − 2°.

   Reported beside: the most negative yaw rate over ticks 0–30 and ψ(+1.5 s).
4. **Within the limits:** on that run, and on R1 at rail 0 with the bench's ask (the controller told rail 0), each count
   over the 600 ticks no larger than today's on the same board: ticks with the raw ankle command past 0.25 rad; with the
   raw twist command past 100 N·m; with the feet's torque k_a (θ − φ − δ) + c_a (θ̇ − φ̇) over m d √(g² + (v r)²) (3.6l's
   and 3.6m's `measureM`).
5. **For `picture`, the aim is possible:** the 'tan' steady turn on the arm's blend for the bench's largest ask
   (`askTarget`) at the schedule's rail for that ask (12°): |u_a,ref| ≤ 0.25 rad and |δ_ref| ≤ 0.25 rad, |u_t,ref| ≤ 100 N·m,
   and |k_a (θ − φ − δ)| ≤ m d √(g² + (v r_ref)²). Reported beside: its slip β_ref against today's aim's at the same point;
   today's own aim against the same limits; and the arm's aim at rail 0 with the largest ask (a pair the game never
   reaches).

**Reported, deciding nothing** (`tools/gate.ts`, `tools/s0.ts`): each arm and today's design closed on R1 at the cap and
on 3.6e's fit at rail 0 and the cap; S0 (3.6l's `board.ts` closing with the arm's controller, 3.6d's open twins in
`<scratch>/36d/twins/`, medians per stance, beside today's −0.051 / −0.014 / −0.078); and **the designs at the
schedule's 408 knots** by 3.6m's §0.2 rule: a design fails if it has a non-finite entry or its LQR loop Φ − ΓK or its
filter (I − L Ce) Φe has |z| ≥ 1. **An arm with a failed knot cannot be built as registered**, even if it passes the gate.

### 0.4 The controls (already run, `results/controls.md`; all exact)

| control | result |
| --- | --- |
| the filter's fast path against `scheduledDesign(·, w)` (36 knots: the 12 points × rails 0, 10°, 15°): today's values, and two fixed test vectors (one noise-only, one with the LQR's weights; not candidates) | max \|Δ\| = 0 over Φ, Γ, K, L, Φe, Γe, Ce, Φᴺ and the predictor, all three |
| the picture arm's factory: the 272 knots with a rail ≥ 12° against `scheduledDesign(·, his weights)`; the 68 rail-0 knots against 3.6n's R1 factory | max \|Δ\| = 0; max \|Δ\| = 0 |
| 3.6l's harness: today's on today's picture, 24 cases, against 3.6l's stored `cand.json` rows; the loop's ζ; the separate-board runner against `run` | 0; 0; 0 |
| today's design on R1 at rail 0 and the cap, against 3.6n's stored `gate-R1.json` (`todayOnMeas`) | max \|Δζ\| = 0 |
| today's values through the gate (the search's control row) | fails check 1a at 7 of 12 points (ζ on R1 at rail 0: tall 8 0.135, tall 9.5 0.039, Compress 8 0.072, Compress 9.5 −0.032, tuck 7 0.178, tuck 8 0.018, tuck 9.5 0.077); every other check holds by construction; 0.46 s an evaluation |

### 0.5 The search (arm `filter`; `tools/search.ts`)

The multipliers are searched as ln(multiplier) in [−ln 8, ln 8]; every list is generated from the stage's name and a
fixed seed (mulberry32), so each worker's slice is reproducible.

- **Stage A1 — one set of the 14 noise multipliers for every stance and speed** (the merit over all 12 points):
  (a) today's values (the control); (b) each of the 14 alone × 1/8, 1/4, 1/2, 2, 4, 8 (84); (c) groups × the same six:
  every process noise, every sense noise, both biases, and the process noises × c with the senses × 1/c (24); (d) 2000
  uniform draws (seed 3618); (e) a coordinate search from each of the 5 best by the merit among (a)–(d): each axis ± a
  step (ln 2, then ln 2 / 2, then ln 2 / 4), a move kept when it raises the merit, at most 400 evaluations a start.
- **Stage A2 — only if A1 has no passer: one set per stance** (14 multipliers each, the merit over that stance's 4
  points; the gate's points sit at the stances' knots, so a stance's checks depend only on its own set): (a)–(c) as A1;
  (d) 1000 draws (seed 3618 + 1 / 2 / 3 for tall / Compress / the tuck); (e) from the 3 best of each stance. For a build
  the 0.195 m knot would take tall's and Compress's multipliers interpolated in ln at 0.65 of the way (3.6o's rule); no
  gate point sits there.
- **Stage B — only if A1 and A2 have no passer: the noises and the LQR's weights per stance, labelled** (23 multipliers
  each): (a) today's values; the start, A2's best of the stance by the merit; (b) each LQR multiplier alone, from that
  start, × the six levels (54); (d) 1000 draws in the 23 dimensions (seed 3718 + 1 / 2 / 3); (e) from the 3 best of
  each stance.
- **The merit** (it steers the search only; passing is the gate's): the least of the normalised margins over every check
  of every point — check 1a (ζ − 0.2) / 0.05, 1b (ζ − 0.3) / 0.05, 2 ζ / 0.05, where a loop with a real mode on or outside
  the unit circle (which `leastDamping` reads as −1 whatever its size) takes ζ = −1 − 100 (|z|max − 1); the lean and the
  heading (Δ + 0.005°) / 0.5°; the wrong way (Δ + 2°) / 0.5°; each of check 4's six counts (today's − the arm's), in
  ticks. A candidate passes exactly when every check passes (merit ≥ 0, with check 2 strict).
- **The chosen setting, if several pass:** the passer with the largest least ζ over check 1a's points (the most robust on
  R1), ties by the least ζ over check 1b. For A2 and B, per stance. It is then read by the gate's reader through
  `scheduledDesign` itself, with the 408 knots and the reported pictures.

### 0.6 What follows the gate

- **If no arm passes:** stop, commit, push and hand back (the brief).
- **If an arm passes:** commit and push Part 1 and the gate's table; then pre-register Part 2 (the switch
  `?robust=filter|picture`, the lines, the readers and the predictions from the models) before any game run.

### 0.7 Predictions (made before any candidate or the arm `picture` is read)

1. **`filter`, stage A1:** the noises move only L, and on R1 at rail 0 the loop's weakness is the predictor running
   today's Φ over the 0.1 s line, which no L reaches; I expect the search to raise the least ζ on R1 at rail 0 from −0.032
   to about +0.10–0.15, not to 0.2 at every point. Check 1b and 2 hold for most candidates (the nominal loop separates);
   check 3 holds by construction up to the rail's ramp. P(A1 passes) ≈ 0.2; P(A2 passes | A1 fails) ≈ 0.25.
2. **Stage B** (if reached): candidates raising ζ on R1 lean slower or swing further the wrong way; with the amended 2°
   some pass check 3, but check 4 on R1 at rail 0 binds. P(B passes | it runs) ≈ 0.3.
3. **`picture`:** checks 1a, 1b and 2 hold at every point (R1's own design on R1 is damped 0.65–0.70, on today's at rail 0
   0.09–0.36 by 3.6n; at the cap the blend is near today's); check 5 holds where today's own aim holds; checks 3 and 4
   decide it: the lean at +0.5 s within ±1° of today's (the first ~0.15 s of the ramp runs on R1's designs), and check 4
   on R1 at rail 0 is 3.6n's `full` on R1, which reaches the feet's bound more often than today's at some points.
   P(`picture` passes) ≈ 0.3.
4. **Overall:** P(at least one arm passes) ≈ 0.45.

### 0.8 Guards and amendments

Raw runs in `<scratch>/36r/`; tools in `tools/`, bundled with `npx rolldown <file>.ts -o <out>.mjs --format esm
--platform node` (with `globalThis.location = { search: '' };` prepended) into `<scratch>/36r/bin/`. Model processes
only in Part 1 (at most 4 at once); game processes in Part 2 under the brief's counts. At 80 % of the 5-hour window, stop
at a clean pushed commit. Later changes to §0 go in only as dated amendments that fix a bug, each committed before the
numbers it governs are read.

### 0.9 Amendment 1 (2026-11-29, about 00:28 UTC; registered before any number of the arm `rail` is computed): the arm `rail`, scoped to Compress

**Why.** The coordinator's word (about 00:26 UTC): 3.6q's rail picture Q passes its bar in Compress only (on the rail,
fresh Big seeds 8–9: 0.489 of today's error, better on 23 of 27; the tuck 0.794 and standing tall 0.741 fail; at the
turn's entry Q is worse than R1 in every stance), so the brief's Q3b arm is added, scoped to Compress. Nothing else in
§0 changes, and no number of the arms `filter` or `picture` changes.

- **Q** (`origin/claude/rail-picture` `2561e363`, `results/fit/fit-<stance>.json`, read with `git show` into
  `<scratch>/36r/q-fit/`; sha1 Compress `dbd62311…`, tall `cc74211e…`, tuck `69567f09…`, equal to its `sha1.txt`): per
  Compress speed bin (3.6e's edges [8.7, 10.1]), the multipliers m0 (R1's frozen rail-0 values) and m12 (the group's
  fitted 12° water scales; `kt`, `ct` R1's at every rail); at a rail, 3.6q's `multAtRail` (copied verbatim into
  `tools/r.ts`): log-linear in each water scale from m0 at 0 to m12 at 12°, held at m12 beyond 12°.
- **The arm `rail`:** at the schedule's 0.30 m knots (every speed, every rail), `designOf(buildPlant(s, 0.30, r,
  multAtRail(m0[bin(s)], m12[bin(s)], r)), his weights)` — the design, the filter, the prediction and the aim on Q; at
  every other knot (0, 0.195, 0.45 m) today's design, bit for bit. Controls (before any gate number): at the 0.30 m
  rail-0 knots it equals R1's design (3.6n's factory) bit for bit; at every other knot it equals `scheduledDesign(·, his
  weights)` bit for bit.
- **Its gate:** §0.3's five checks at the four Compress points (0.30 m × 6, 7, 8, 9.5 m/s) only, with **Q added to check
  1b's trusted pictures on the rail**: 1b holds when the arm's blend at the 12° cap closed on today's blend at the cap
  **and** on Q's blend at the cap each have ζ ≥ 0.3 and every |z| < 1. 1a (R1 at rail 0), 2, 3 (today's picture, the
  schedule's rail), 4 (that run and R1 at rail 0) and 5 (the arm's aim, which is Q's, for the largest ask at the
  schedule's rail, within the ankle, the twist and the feet) as §0.3. The arm passes when every check holds at the four
  Compress points. **Reported, deciding nothing:** the standing-tall and tuck points (the arm is today's there: a
  control, their rows must equal today's); check 3's run on Q itself at the schedule's rail (the arm and today's on Q's
  board); the pictures of §0.3's reported list; S0; the 408 knots. **Check 5's report** carries 3.6q's measured slip of
  the game's board in the steer, −0.69° in Compress (−0.53° the tuck, −0.67° tall; tS 1.25–2.0, Big seeds 1–3; 3.6q §4),
  beside the aim's.
- **Prediction (before any number):** checks 1a and 2 hold (R1's design at rail 0, as the arm `picture` there); 1b on Q
  holds (Q's own design on Q) and on today's at the cap is the risk (3.6m and 3.6n found each fitted picture's design
  fragile on today's picture at the cap; I have not read 3.6q's gate rows); check 3's first swing (the 2° allowance)
  binds, as the coordinator's read of 3.6q's `loop` on Q suggests (−33.9 against −14.5 deg/s). P(`rail` passes) ≈ 0.15.

### 0.10 Amendment 2 (2026-11-29, about 00:31 UTC; a bug fix in a reported-only path)

S0's closing (reported, deciding nothing) blends knots of the arm `rail` at depths between the knots, mixing Q's designs
(built by `designOf`, which carries the continuous plant a, b) with today's (`scheduledDesign`, which does not), and
3.6l's `blendOf` then failed on the missing a, b. The fix: Q's designs drop a and b, which the controller never reads.
The arm `rail`'s gate was rerun with the fix: its table and JSON are identical to the first run's (compared whole). The
S0 rows of `rail` were read only after the fix.
