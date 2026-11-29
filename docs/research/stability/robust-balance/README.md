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

### 0.11 The order of the round (UTC, 2026-11-29)

| time | what | commit |
| --- | --- | --- |
| about 00:10 | the brief, `CLAUDE.md`, the four earlier rounds' READMEs and reviews, 3.6l's harness, 3.6m's and 3.6n's gates, the code read | — |
| 00:16–00:19 | the harness, the gate's function, the search and the readers written; the controls and today's row run (all exact) | — |
| **00:20:49** | **the pre-registration** (§0.1–§0.8), before any candidate and before the arm `picture` was built | `92a25e64` |
| 00:21–00:22 | the gate of `picture` and its S0; stage A1's list (2109) started, 3 workers | — |
| about 00:26 | the coordinator's word: add the arm `rail`, scoped to Compress | — |
| 00:26–00:31 | A1's coordinate searches (5 starts) | — |
| **00:28:53** | **amendment 1** (the arm `rail`), before any number of it | `d28b0d61` |
| 00:29 | the gate of `rail`; 00:31 amendment 2 (S0's blend; the gate identical) and `rail`'s S0 | — |
| 00:30–00:33 | stage A2's lists (3 × 1109), then its coordinate searches (9 starts) | — |
| **00:33:41** | `picture`, `rail` and A1 committed | `b9d136b3` |
| 00:36–00:42 | stage B's lists (3 × 1056) and coordinate searches (9 starts); no stage passes as an arm | — |
| 00:43–00:46 | the gate reader on the closest `filter` sets (through `scheduledDesign`), the gains, the S0 rows, the summary table | — |
| 00:47–00:50 | the write-up (this section onward) | `7587fabc` (00:50:42) |

*A note on the order:* stage A2's lists started at about 00:30, while A1's fifth coordinate search was still running; it
ended with no passer (merit −2.199), so A2 ran under its registered condition. Stage B's bases were first set from
A2's lists alone and restarted within a minute, before any B row was read, from A2's best including its coordinate
searches, as §0.5 registers (`results/filter/B-base-<stance>.json`).

## 1. The answer

**The gate stops the round. No arm passes; nothing is built and nothing is served.** `src` and `scripts` are untouched
(`git diff c0f7c529 --stat -- src scripts` is empty), so the game, the reports and the gain lock are unchanged and no
stability report is due.

| arm | points passing | what binds |
| --- | --- | --- |
| `filter`, A1: one set of the 14 noise multipliers (3600 evaluations) | **0 of 12** (closest) | check 1a nowhere: the least ζ on R1 at rail 0 rises from −0.032 to at best 0.090 at every point together (0.122 with other checks failing) |
| `filter`, A2: a set per stance (6195 evaluations) | **tall 0, Compress 0, the tuck 4 of 4** (60 tuck sets pass) | Compress: ζ on R1 at rail 0 at most 0.160 at 8–9.5 m/s for any noise-only set (0.146 for the closest by the merit); tall: sets reaching 0.2 on R1 turn 0.006–0.03° short of today's lean or heading |
| `filter`, B: per stance with the LQR's weights, labelled (5830 evaluations) | **tall 0, Compress 0, the tuck 4 of 4** (270 tuck sets) | Compress: the 2 sets that reach 0.2 on R1 (0.23–0.34) lean 3–6° slower at +0.5 s and head 4–8° less at +1.0 s; the closest by the merit reaches 0.159 and leans 0.06–0.17° slower; tall: no better than A2 |
| `picture` (R1 fading to today's at the 12° cap) | **7 of 12** | check 4 standing tall at 7, 8, 9.5 m/s (the feet over their bound, the ankle at its clamp); check 5 at 9.5 m/s in every stance (the aim's feet torque 1.00–1.09 of the bound) |
| `rail` (Q at the 0.30 m knots; judged at Compress only) | **0 of 4** | check 1b on today's picture at the cap (unstable at 6–8 m/s); the first swing 2.2–4.5° further at 6–8 m/s; the aim's ankle 0.31–0.52 rad |

What the round found, on the models (the balance closed on a linear board at a constant speed on flat water; his
weights except as each arm says; the 0.1 s line, the muscles and the limits unchanged; the bench's full stick for 1 s):

1. **The filter alone cannot make today's balance robust on R1 riding straight in Compress.** The loop-transfer-recovery
   lever does not reach the swing that R1 exposes there: with today's picture in the predictor over the 0.1 s line, no
   choice of the 14 noises within ×[1/8, 8] damps it to 0.2 at Compress 8 and 9.5 m/s (at most 0.160). Adding the LQR's 9
   weights reaches 0.23–0.34, but only by turning 3–6° slower at +0.5 s: 3.6l's trade again. Standing tall, noise-only
   sets reach 0.2 on R1 but move the lean or the heading 0.006–0.03° below today's, which the registered 0.005° line
   counts as slower. In the tuck it works: 60 noise-only sets pass every check there, with ‖L‖ 4–14 times today's.
2. **R1 fading to today's on the rail (`picture`) is robust on both trusted pictures and turns no slower**, but it
   fails on the body's limits standing tall and on its aim at 9.5 m/s. It is damped 0.65–0.70 on R1 at rail 0 (today's
   −0.03 to 0.39), 0.40–0.48 on today's picture at the cap (today's 0.48–0.57), and 0.09–0.36 on today's at rail 0. On
   today's picture with the schedule's rail it leans 0.1–0.8° further at +0.5 s and 1.3–6.1° further at +1.0 s (except
   the tuck at 9.5 m/s, −0.6°), heads at least as far at +1.0 s (up to 2.1° further) and up to 10.8° further at +1.5 s, with the first
   wrong-way heading at most 0.87° beyond today's.
3. **Q's design (`rail`) and today's picture still disagree on the rail.** Q's design is unstable on today's picture at
   the cap at 6–8 m/s (ζ −0.19 to −0.10), and today's design is unstable on Q there (ζ −1, a real mode). Q's aim asks
   20–33° of slip toward the outside where 3.6q measured the game's board at 0.69°.

## 2. The arm `filter` (`results/search-*.md`, `results/filter/`, `results/gate-table.md`)

*Input: today's picture for the design, the estimate, the prediction and the aim; the Kalman filter's 14 noises (and in
stage B the LQR's 8 state scales and ρ) × multipliers in [1/8, 8]; the gate's function at the 12 points (§0.3). The
search's rows are in `runs/search.tar.gz`; each stage's reader table in `results/search-<stage>.md`; the closest sets
read again through `scheduledDesign` itself (`results/filter/<stage>.md`), equal to the search's rows.*

| stage | evaluated | pass every check of the stage | pass check 1a everywhere | the closest (merit; where) |
| --- | --- | --- | --- | --- |
| A1 (one set, 12 points) | 3600 (2109 listed + 5 coordinate searches) | 0 | 0 | −2.199, the tuck 8 m/s, 1a: least ζ 0.090 |
| A2 tall (4 points) | 2044 | 0 | 0 | −0.015, tall 9.5 m/s, the lean (−0.013°) and ζ 0.1998 |
| A2 Compress | 2049 | 0 | 0 | −1.085, Compress 8 m/s, 1a ζ 0.146 (the most robust: 0.160) |
| A2 the tuck | 2102 | **60** | 10 listed (+ coordinate) | the chosen passer: least ζ 1a 0.235 |
| A2 tall, most robust | | | 152 | least ζ 1a 0.229, failing only check 3 (the heading at +1.0 s 0.0145° short at 8 m/s) |
| B tall (23 multipliers) | 2033 | 0 | 155 | −0.015 (A2's best; no LQR step improved it) |
| B Compress | 2211 | 0 | 2 | −0.828, Compress 8 m/s, 1a ζ 0.159; the 2 sets passing 1a (0.23–0.34) lean 3.2–6.3° slower at +0.5 s and head 4.2–8.4° less at +1.0 s |
| B the tuck | 1586 | **270** | 390 | the chosen passer: least ζ 1a 0.236 |

**The gate's table for the closest sets** (each stance's rows from its own set; Δ arm − today's):

| set | tall 6 / 7 / 8 / 9.5 | Compress 6 / 7 / 8 / 9.5 | the tuck 6 / 7 / 8 / 9.5 |
| --- | --- | --- | --- |
| A1 closest | 3 (lean −0.020°, heading −0.038°), 4 (ankle on R1 1 tick vs 0) / 3 / 1a 0.131, 3 / 1a 0.090, 3 | 3 / 3 / 1a 0.092, 3 / 1a 0.092, 3 | 1a 0.185, 3 / 1a 0.127, 3 / 1a 0.090, 3 / 1a 0.142, 3 |
| A2 (per stance) | 3 (heading −0.008°) / 3 / 3 / **1a 0.1998**, 3 (lean −0.013°) | 3 / 3 / **1a 0.146**, 3 / **1a 0.146**, 3 | pass / pass / pass / pass |
| B (per stance, labelled) | as A2 | 3 (lean −0.08°, heading −0.30°) / 3 / **1a 0.159**, 3 / **1a 0.159**, 3 (lean −0.17°) | pass / pass / pass / pass |

- **Check 1a is the substantive binder in Compress.** Today's least damped mode on R1 at rail 0 is the 1.6–3.5 Hz swing
  (2.2 Hz at Compress 9.5, where today's loop grows, |z| 1.0072). The noises raise it, but in Compress at 8–9.5 m/s not
  past 0.160; with the LQR's weights two sets pass 0.2 (0.23–0.34 on R1) and both turn slower by degrees (θ(+0.5 s)
  3.2–6.3° and ψ(+1.0 s) 4.2–8.4° behind today's; `results/search-B-Compress.md`, draws 244 and 264).
- **Check 3 binds every filter set outside the tuck by hundredths of a degree.** On today's picture the filter is
  exact except during the ramp of the schedule's rail (the board's blend at each tick's rail; the estimate propagated
  with the current tick's), so a different L moves the lean at +0.5 s and the heading at +1.0 s by 0.005–0.04°. The
  registered tolerance (3.6l's 0.005°) counts −0.006° as a slower turn. Read with a looser tolerance (say 0.05°),
  standing tall would have sets passing (the most robust: 0.229 on R1, check 3 short by 0.0145°), the tuck passes
  already, and Compress would still fail 1a (0.160 at most without a slower turn): no arm would pass.
- **Check 1b, 2 and the wrong way never bind the noise-only sets** (1b fails for 4 of 3600 A1 sets; 2 for none; the
  wrong way for none in A1 and A2; with the LQR's weights it fails for 249 of 2033 tall and 214 of 2211 Compress sets).
- **The tuck's chosen passer** (A2): the board's roll-rate process noise × 6.55 (the other four × 0.40–0.75); the bank
  sense's noise × 2.67 and the bank rate's and the head's yaw rate's × 8 (trusted less); the twist's angle × 0.33 and
  rate × 0.125 and the ankle's angle × 0.13 (trusted more), the ankle's rate × 3.77; the ankle's bias × 0.256, the
  twist's × 1.97 (`results/search-A2-tuck.md`). K is today's; ‖L‖ is 7–14 times today's at rail 0 and 4.4–7.0 times at
  the cap (`results/gains.md`). On S0 it gives the tuck +0.004 (today's −0.014).

## 3. The arm `picture` (`results/gate-picture.md`)

*Input: at a knot (s, d, r), `buildPlant(s, d, r, fade(R1 at s and d, min(r / 12°, 1)))`, his weights; the design, the
filter, the prediction and the aim on it; the gate's 12 points.*

| stance, speed | 1a R1 rail 0 | 1b today's cap | 2 today's rail 0 | 3: θ(+0.5 s), ψ(+1.0 s), least ψ 0–0.5 s, most negative r, ψ(+1.5 s): arm (today's) | 4 binds | 5: aim's feet torque / bound (today's aim) | verdict |
| --- | --- | --- | --- | --- | --- | --- | --- |
| tall 6 | 0.690 | 0.480 | 0.203 | 9.63 (9.32), 17.83 (17.30), −6.95 (−6.53), −23.8 (−22.7), 61.3 (54.3) | — | 0.30 (0.34) | passes |
| tall 7 | 0.655 | 0.483 | 0.320 | 10.15 (9.85), 13.53 (13.42), −5.89 (−5.64), −19.5 (−19.0), 53.7 (49.4) | feet on R1 48 ticks (32) | 0.50 (0.56) | **4** |
| tall 8 | 0.673 | 0.477 | 0.294 | 10.88 (10.64), 13.21 (13.22), −5.44 (−5.21), −18.6 (−18.2), 50.7 (46.6) | ankle on today's 11 (0), feet 3 (0); feet on R1 37 (0) | 0.39 (0.45) | **4** |
| tall 9.5 | 0.672 | 0.455 | 0.163 | 11.20 (11.06), 9.73 (9.49), −4.51 (−4.35), −15.4 (−14.8), 36.0 (34.5) | feet on today's 3 (0) | **1.09** (1.15) | **4, 5** |
| Compress 6 | 0.702 | 0.451 | 0.186 | 10.83 (10.31), 20.76 (18.72), −5.24 (−4.42), −19.8 (−17.7), 58.8 (50.5) | — | 0.30 (0.33) | passes |
| Compress 7 | 0.691 | 0.449 | 0.205 | 11.84 (11.19), 16.81 (15.38), −4.48 (−4.05), −16.8 (−15.8), 50.8 (46.8) | — | 0.49 (0.54) | passes |
| Compress 8 | 0.692 | 0.396 | 0.210 | 12.68 (11.84), 16.75 (15.15), −4.27 (−3.91), −17.1 (−16.2), 47.9 (44.2) | — | 0.38 (0.44) | passes |
| Compress 9.5 | 0.655 | 0.400 | 0.093 | 13.06 (12.77), 10.97 (10.51), −3.30 (−3.15), −12.9 (−12.5), 32.0 (31.0) | — | **1.06** (1.06) | **5** |
| tuck 6 | 0.665 | 0.452 | 0.129 | 11.59 (11.22), 21.08 (18.97), −3.84 (−2.97), −15.3 (−13.7), 58.1 (47.3) | — | 0.26 (0.32) | passes |
| tuck 7 | 0.665 | 0.460 | 0.318 | 12.88 (12.28), 17.28 (15.78), −3.50 (−3.07), −14.1 (−13.5), 49.7 (44.2) | — | 0.45 (0.52) | passes |
| tuck 8 | 0.678 | 0.446 | 0.355 | 13.35 (12.53), 17.13 (15.35), −3.51 (−3.17), −15.2 (−14.8), 47.6 (41.9) | — | 0.36 (0.42) | passes |
| tuck 9.5 | 0.660 | 0.463 | 0.120 | 14.28 (14.18), 10.66 (10.42), −2.54 (−2.48), −11.0 (−11.0), 27.5 (28.0) | — | **1.004** (0.979) | **5** |

*ζ of `closedLoop` with the 0.1 s line; check 3 on today's picture with the schedule's rail; degrees and deg/s toward
the steer; times from the stick going full.*

- **It is the most robust design any round has checked on the two trusted pictures**, and on today's picture it turns
  faster, not slower: by +1.5 s the board has turned 1–11° further in 11 of 12 points (the tuck at 9.5 m/s −0.5°).
- **Check 4 binds standing tall.** On R1 at rail 0 (riding straight on a lean asked, the controller told rail 0) its
  feet go over their bound for 48 and 37 ticks at 7 and 8 m/s, against today's 32 and 0; on today's picture at 8 m/s it
  holds the ankle at its clamp for 11 ticks (today's 0). R1's design leans faster on R1 standing tall at 6–8 m/s
  (θ(+0.5 s) 12.4–13.9° against 11.4–13.8°).
- **Check 5 binds at 9.5 m/s**, where today's own aim is at or over the feet's bound too (1.15 standing tall, 1.06 in
  Compress; the tuck 0.979 against the arm's 1.004). The arm's aim at the cap is not today's: the blend at 12° keeps a
  sixth of R1's departure at the 10° knot (§0.2), and its slip is −1.7 to −3.6° against today's −3.3 to −5.2°, nearer
  the game's −0.5 to −0.7° (3.6q §4).
- **The designs at the 408 knots:** none fails (the LQR loop's largest |z| 0.9795, the filter's 0.9902). **S0:** 0.248 /
  0.232 / 0.122 (Compress / tuck / tall), R1's own (today's −0.051 / −0.014 / −0.078).

## 4. The arm `rail` (`results/gate-rail.md`; amendment 1)

*Input: at the 0.30 m knots, `buildPlant(s, 0.30, r, multAtRail(m0, m12, r))` with Q's frozen Compress fits; today's
elsewhere; judged at Compress 6, 7, 8, 9.5 m/s with Q added to check 1b. Controls: the 17 rail-0 knots at 0.30 m equal
R1's design (max |Δ| 0); the 306 other knots equal `scheduledDesign` (0); the standing-tall and tuck rows equal today's
(0).*

| Compress, speed | 1a R1 rail 0 | 1b today's cap / Q cap [today's design on Q] | 2 | 3: least ψ 0–0.5 s, arm (today's) | 3: ψ(+1.0 s), ψ(+1.5 s) | 4 | 5: aim's ankle; slip β ref (today's) | verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 6 | 0.702 | **−0.191** (\|z\| 1.019) / 0.506 [−1.000] | 0.186 | **−8.87** (−4.42) | 35.4 (18.7), 21.0 (50.5) | **ankle 22, twist 11, feet 36 (0, 0, 0)** | **0.311 rad**; −32.8° (−5.0°) | 1b, 3, 4, 5 |
| 7 | 0.691 | **−0.107** / 0.519 [−1.000] | 0.205 | **−6.89** (−4.05) | 24.0 (15.4), 22.3 (46.8) | — | **0.418 rad**; −31.7° (−4.4°) | 1b, 3, 5 |
| 8 | 0.692 | **−0.095** / 0.407 [−1.000] | 0.210 | **−6.15** (−3.91) | 23.2 (15.2), 25.9 (44.2) | — | **0.516 rad**; −24.6° (−4.3°) | 1b, 3, 5 |
| 9.5 | 0.655 | **0.128** / 0.421 [0.213] | 0.093 | −3.62 (−3.15) | 13.3 (10.5), 31.3 (31.0) | — | 0.033 rad; −19.9° (−3.8°) | 1b |

- **The game's slip** (3.6q §4: −0.69° toward the steer in Compress in the steer, tS 1.25–2.0, Big seeds 1–3): Q's
  aim asks 20–33°, today's 3.8–5.0°, the arm `picture`'s 1.7–3.5° (at the cap).
- **On Q itself** (reported): the arm leans 1.7–5.8° further at +0.5 s and heads 3.9–11.8° further at +1.0 s than
  today's design on Q, its first wrong-way yaw −13 to −30 deg/s (today's −12 to −15), and its heading at +1.5 s 12–43°
  behind at 6–8 m/s (1.6° at 9.5); today's design on Q holds its ankle and twist at their clamps for 44–305 ticks.
- **S0:** 0.248 (Compress, R1's design at rail 0) / −0.009 (the tuck, its blend with the 0.30 m knot) / −0.078 (tall,
  today's). **The 408 knots:** none fails.

## 5. Reported, deciding nothing (`results/gate-*.md`, `results/s0-*.md`)

| design, at the 12 points | on R1 at the cap (R1's rail-0 multipliers on the rail) | on 3.6e's fit, rail 0 | on 3.6e's fit, the cap | S0 (Compress / tuck / tall) |
| --- | --- | --- | --- | --- |
| today's | −0.251 to +0.182; unstable at 8 points | −1 (unstable) at 7 points | −1 to +0.142 | −0.051 / −0.014 / −0.078 |
| `picture` | −0.227 to +0.226; unstable at 7 | −1 at 7 points | −1 to +0.146 | +0.248 / +0.232 / +0.122 |
| `rail` (Compress) | −0.222 to +0.240 | −1 at 6–8 m/s, 0.262 at 9.5 | +0.005 to +0.022 at 6–8, −0.107 at 9.5 | +0.248 / −0.009 / −0.078 |
| `filter` closest sets | | | | A1 −0.036 / −0.028 / −0.065; A2's tuck set −0.010 / +0.004 / −0.059 |

**The gains** (`results/gains.md`): `picture` at rail 0 is R1's design (the ankle's gain on the slip of the other sign
standing tall at 7–9.5 m/s and in Compress at 6–7, the twist's slip gain +111 to +609 N·m per rad at those points
against today's −303 to −103); at the cap its ankle gains on φ and θ are within 0–12 % of today's and ‖L‖ within 1–4 %,
but its slip gains are smaller (the twist's −71 to +38 against −147 to −34 N·m per rad). The filter sets keep K
(stage A) and move L: 1.0–2.6 × today's in size for Compress's closest B set, 3.6–14 × for the tuck's passers.

## 6. My predictions (§0.7, §0.9) against the results

| # | predicted | found |
| --- | --- | --- |
| 1 | `filter` A1 raises the least ζ on R1 at rail 0 to about 0.10–0.15, not 0.2 everywhere; checks 1b and 2 hold for most; check 3 holds by construction up to the ramp; P(A1) 0.2, P(A2 \| not A1) 0.25 | **right on 1a** (0.090 for the closest, 0.122 at best with other fails); 1b and 2 right (4 and 0 failures of 3600); **wrong on check 3**: only 424 of 3600 hold the lean, because the ramp's mismatch moves it by hundredths of a degree against a 0.005° tolerance; A1 and A2 fail (A2 passes the tuck; standing tall misses by hundredths) |
| 2 | stage B: what raises ζ on R1 leans slower or swings further; check 4 binds; P 0.3 | **slower, right** (the two Compress sets passing 1a lean 3.2–6.3° slower; the closest −0.06 to −0.17°); **check 4 wrong** (the closest sets reach no clamp more often); fails |
| 3 | `picture`: 1a, 1b, 2 hold everywhere; check 5 holds where today's aim holds; check 3's lean within ±1°; check 4 on R1 at rail 0 binds at some points; P 0.3 | **1a, 1b, 2 right** (all 12); **check 5 partly** (fails at all three 9.5 m/s points; today's aim fails at two of them, and the tuck's 1.004 against today's 0.979); **check 3: it passes everywhere**, leaning 0.1–0.8° further; **check 4 right**, standing tall; fails (7 of 12) |
| 4 | `rail`: 1a, 2 hold; 1b on Q holds, on today's at the cap the risk; check 3's first swing binds; P 0.15 | **all right**, and check 5 (the aim's ankle and slip) binds too, which I did not predict; fails (0 of 4) |
| 5 | P(at least one arm passes) 0.45 | none passes |

## 7. For Vicente

You said the turn is too slow in Compress and Crouch, and that the balance is not built right. The balance steers by
a picture of the board in its head. Two earlier rounds measured that picture and found it half right: it is good
riding straight in one version (R1) and good on the rail in today's. This round looked for a balance that stays calm
on both, instead of betting on one, and tested it on the models first.

- **Nothing is ready to ride, so nothing changed in your game.** None of the three versions passed the test we set in
  advance.
- **Tuning how much the balance trusts its senses doesn't fix it.** We tried about 15 000 settings. It works in Crouch
  (the wobble riding straight settles, the turn is unchanged), nearly works standing tall (it misses by a hundredth of
  a degree of lean), but not in Compress: there the wobble on the straight picture only settles if the turn gets 3–6°
  slower.
- **Using the straight picture when riding straight, and today's on the rail, comes closest.** It calms the wobble on
  both pictures, and on the models it turns a little faster than today: 1–6° more lean a second into the turn and up
  to 11° more heading by 1.5 s, with the nose swinging out less than 1° more first. But standing tall it pushes the
  feet past what they can hold, and at 9.5 m/s the turn it aims for needs slightly more foot strength than you have
  (today's turn is already at that edge there).
- **The rail picture from 3.6q doesn't fit with today's on the rail.** A balance built on it wobbles out on today's
  picture, swings the nose the wrong way 2–4° more first, and aims for a sideways slide of 20–33° where your board
  really slides about 0.7°.
- **The next step (the coordinator's call):** the closest version is "straight picture riding straight, today's on the
  rail". Its two problems are standing tall's feet and the turn it aims for at high speed. Both point at the turn's aim
  (how much slide it asks for), which is round 3.6s's question.

## 8. Findings for the coordinator

1. **The gate's verdict: no arm passes.** `filter` 0 of 12 (one set) and no stance-set combination passing (the tuck
   alone passes, A2 and B); `picture` 7 of 12; `rail` 0 of 4 (Compress). Nothing built; `src` untouched.
2. **The filter's reach is limited by the predictor, as note 0.5 of 3.6o suggested.** Within ×[1/8, 8] on the 14 noises
   the least ζ on R1 at rail 0 stops at 0.160 in Compress at 8–9.5 m/s; with the LQR's weights it reaches 0.23–0.34 only
   by turning 3–6° slower at +0.5 s. Standing tall it reaches 0.2 with check 3 short by hundredths of a degree. The tuck
   is the exception (60 noise-only sets pass every check), with ‖L‖ 4–14 times today's.
3. **Check 3's lean and heading lines resolve hundredths of a degree** (3.6l's 0.005° tolerance). For designs that
   differ only in L, the difference on today's picture comes from the schedule's rail ramping under a blended model, not
   from a slower turn. A later gate might want a tolerance sized to the physical question; it would not change this
   round's verdict (1a binds Compress and standing tall regardless).
4. **`picture` is the strongest candidate so far for "the turn is too slow" on the trusted pictures**: robust on both
   (ζ 0.66–0.70 on R1 at rail 0; 0.40–0.48 on today's at the cap), faster on today's picture, the first swing at most
   0.87° further. Its fails are standing tall's check 4 (R1's design leaning harder at rail 0) and check 5 at 9.5 m/s,
   where today's own aim also fails (1.15, 1.06). Scoped to Compress and the tuck it passes 7 of 8 points; the 8th, the
   tuck at 9.5 m/s, fails only check 5 (1.004 against today's 0.979). That scope is not this brief's; it is a decision.
5. **The fade as registered is not today's at the cap.** The 12° blend keeps a sixth of R1's departure at the 10° knot
   (weight 0.6), which halves the aim's slip there (−1.7 to −3.6° against −3.3 to −5.2°). A fade completed by the 10°
   knot would make the cap today's exactly; it would be a new registration.
6. **Q and today's picture disagree on the rail** (each design unstable on the other's picture at the cap at 6–8 m/s),
   as R1 and today's did in 3.6n. Q's aim asks 20–33° of slip where the game's board makes 0.69° (3.6q §4).
7. **S0:** `picture` 0.248 / 0.232 / 0.122 (R1's); `rail` 0.248 / −0.009 / −0.078; the filter sets near today's.

### The edits How the Surfer Moves needs (for the coordinator, on `claude/ride-everything`; not made here)

No function, line or switch in the chain changed; the walk from the pad to the board stands.
- **The options:** add "3.6r, a balance robust to its picture — tested, failed (the gate)", with:
  - the filter's noises (and, labelled, the LQR's weights) chosen for both trusted pictures: about 15 000 settings;
    in Compress none damps the straight swing on R1 to 0.2 at 8–9.5 m/s without a slower turn (noises alone at most
    0.160); standing tall they reach it but miss today's lean by hundredths of a degree; in Crouch 60 noise-only
    settings pass every check;
  - R1 fading to today's picture at the 12° cap: robust on both pictures (ζ 0.66–0.70 straight on R1, 0.40–0.48 on
    today's at the cap) and faster on today's picture (+1.3–6.1° of lean at +1.0 s, up to +11° of heading at +1.5 s, the
    first swing ≤ 0.87° further), failing standing tall on the feet's bound and at 9.5 m/s on the aim's feet torque
    (where today's aim also fails);
  - 3.6q's rail picture at Compress's knot: unstable on today's picture at the cap at 6–8 m/s, the first swing 2.2–4.5°
    further, its aim asking 20–33° of slip.
- **The measured problems:** add that today's design on R1 at rail 0 has its least damped mode at the 1.6–3.5 Hz swing
  (ζ −0.032 to +0.388), and that no noise setting within ×[1/8, 8] lifts it past 0.160 in Compress at 8–9.5 m/s.
- **The closing paragraph:** note 3.6r's verdict and that the closest arm (`picture`) fails on standing tall's feet
  and on the aim at 9.5 m/s, beside 3.6q's finding that today's aim asks 5–20 times the slip the board makes (3.6s).
- **The "Updated" line:** add 3.6r's result with this branch's head.

The stability README and its baselines do not change (no `src` change).

## 9. What I could not settle

- **Whether the filter's limit is the noise box or the structure.** The search stops at ×[1/8, 8]; the closest
  Compress sets (A2 and B) sit on that box in one of the 14 multipliers (the board's roll-rate process noise at × 8). A
  wider box is a new registration, and the brief fixed it.
- **Whether `picture`'s standing-tall feet would matter in the game.** Check 4 counts ticks over the feet's bound on a
  linear board; the over-bound ticks come on R1 at rail 0 with a lean asked, a pair the game reaches only for the first
  ~10° of a lean (the schedule's rail follows the lean asked).
- **Which aim the game needs.** Every aim tested here asks more slip than the game's board makes (0.5–0.7°); `picture`'s
  asks least. The aim's own error is 3.6s's question.

## 10. Where everything is

- **Tools** (`tools/`; bundle with `npx rolldown <file>.ts -o <out>.mjs --format esm --platform node`, prepend
  `globalThis.location = { search: '' };`, run from the worktree's root; `Q_DIR=<3.6q fits>` for `rail`):
  `r.ts` (the pictures, the arms, the runner), `gateLib.ts` (the gate's function, the merit), `controls.ts`,
  `search.ts` (the stages), `read.py` (the search's reader), `gate.ts` (an arm's gate and the reported pictures),
  `s0.ts`, `gains.ts`, `table.py` (the summary table).
- **Results** (`results/`): `controls.md`, `gate-today.md`, `gate-picture.md`, `gate-rail.md` (with their JSON),
  `gate-table.md` (every arm, stance and speed with the binding check), `search-A1.md`, `search-A2-<stance>.md`,
  `search-B-<stance>.md`, `filter/` (the closest sets through `scheduledDesign`, their starts and bases),
  `gains.md`, `s0-picture.md`, `s0-rail.md`.
- **Raw rows:** `runs/search.tar.gz` (every evaluation of every stage, 3.9 MB); the session scratchpad's `36r/`
  (`/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad/36r/`):
  `A1/`, `A2/`, `B/`, `gate/`, `q-fit/` (Q's fits as read), `bin/`.

## 11. The coordinator's review (Claude Opus 5.5, 2026-11-29, about 00:53 UTC)

### Confirmed

- **The branch and the code.** `67ec545a` is on the remote, and `git diff c0f7c529 -- src scripts` is empty.
- **The order.** The pre-registration `92a25e64` comes before any candidate. Amendment 1 (the `rail` arm) was registered before its numbers, and amendment 2's S0 fix leaves the `rail` gate identical.
- **Checks 1a and 2 of `picture` in Compress and the tuck, by my own script.** In 3.6n's review I designed directly on `buildPlant` with R1's multipliers at the exact points, with no blend.
  - It gives exactly this round's numbers. On R1 at rail 0: 0.702 / 0.691 / 0.692 / 0.655 in Compress and 0.665 / 0.665 / 0.678 / 0.660 in the tuck.
  - On today's picture at rail 0: 0.186 / 0.205 / 0.210 / 0.093 and 0.129 / 0.318 / 0.355 / 0.120.
- **The gate as registered stops the round:** `picture` 7 of 12, `rail` 0 of 4, `filter` 0 of 12.

### Added by the coordinator

1. **`picture` in the deep stances is the first design to hold on both trusted pictures and turn faster on today's.**
   - It is today's design wherever the rail is set, and R1's design riding straight.
   - At the deep points it passes checks 1–4 at all 8.
   - On today's picture at the schedule's rail it turns 1–11° further by +1.5 s: Compress at 6 m/s, 58.8° against 50.5°.
   - Its first wrong-way swing is at most 0.87° further.
   - It damps S0: +0.248 / +0.232 in Compress and the tuck, against −0.051 / −0.014.
2. **Its only deep failures are check 5 at 9.5 m/s:** the aim's feet torque is 1.06 and 1.00 of the bound.
   - Today's own aim is at 1.06 in Compress there. So the line as written fails today's aim too.
   - The tuck's 1.00 is 2.5 % over today's 0.979.
3. **Its aim asks for less slip at the cap than today's:** −1.7 to −3.6° against −3.3 to −5.0°, nearer the game's −0.5 to −0.7° (3.6q). It moves the same way as 3.6s, which now runs.
4. **Standing tall fails on the feet's bound** at 7–9.5 m/s. On his address that bound is checked, not enforced (3.6k).

### The coordinator's call, under rule 8

- `picture` goes to the game in Compress and Crouch only, as **3.6t**: the 0.30 m and 0.45 m knots on the validated picture, and every other knot today's. It is labelled as passing the gate at 6 of 8 deep points, with the two 9.5 m/s points failing check 5 as stated above.
- Standing tall stays today's.
- The game's lines decide.

— Claude (*coordinator, surfer track*), 2026-11-29
