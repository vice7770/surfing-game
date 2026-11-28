# 3.6n: the physical refit — the board's picture fitted to the nudges with its numbers kept physical, tested on fresh seeds

*Surfer-track builder, Claude Opus 5.5, xhigh effort, 2026-11-28. Branch `claude/physical-refit`, from `claude/lean-speed`
`7c1f4198` plus the brief (`c4390dc6`). The brief is `BRIEF.md` in this folder. Model-only: no change under `src/` or
`scripts/`, no knob, the gain lock, the stability README and the baselines untouched. His address throughout (the probe's
and 3.6e's): `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6`.*

## 0. Pre-registration (committed before any fit, control or held-out number of this round is read)

**What I had read when writing this.** The brief; `CLAUDE.md`; 3.6e's README §0–§9 (all of it), its `fitLib.ts`,
`fit.ts`, `knownfit.ts`, `knownltv.ts`, `heldout.ts`, `run.sh` and its published tables (`results/fit/fit-*.json`
`q1`, `results/final/fit-summary.md`); 3.6d's `run.py`; `predictiveBalance.ts` (`plantAt`, `heavePlantAt`, the rail,
held and heave tables, `stanceAt`, `bodyInertiaAt`, `boardInertiaAt`, `continuousPlant`, `senseMatrix`,
`scheduledDesign`), `rollModel.ts` (`boardDerivatives`, the heave rows); 3.6l's `lean-speed/tools/lib.ts`; 3.6m's brief
("The gate") and its pushed tools (`origin/claude/measured-picture` `9f78c292`: `m.ts`, `gate.ts`, `designs.ts`,
`measuredPicture.ts`), read-only. **No fit of this round has been run on game data, no control has been run, and no
byte of the held-out seeds 6–7 exists.** What I have run: a timing and code-path smoke test of the fitter on a *dev*
truth (multipliers that are not p\*, on 8 Compress sets of seed 1: it recovers its truth, binds the two bounds of a
truth outside the box, and finds a negative branch), and the timing of one discretisation (0.21 ms) and one residual.

### 0.1 Data, frames, signs (3.6e's, unchanged)

- **The fitting set:** the open twins of `compress|crouch|none:straight` on Canyon Big seeds 1–5 —
  `scratchpad/36d/twins/big_s{1,2,3}.jsonl` and `scratchpad/36e/heldout/big_s{4,5}.jsonl` (read-only) — through 3.6d's
  own `group()` and 3.6e's `fitSets` (the registered checks), the sets passing over 1.0 s (`pass60`), kick-tick speed
  ≥ 4 m/s (lower ones excluded and counted), both channels.
- **The model's signs** and the eight mechanical states [φ, φ̇, θ, θ̇, r, β, θ_t, ω_u] as 3.6e §0.1; a response is per
  unit model-sign command, m = 0 … 60 ticks (1.0 s at 60 Hz) after the kick tick.
- **The bins:** 3.6e's, unchanged (no re-cut): Compress [4, 8.7), [8.7, 10.1), [10.1, ∞); the tuck [4, 8.5), [8.5, 10),
  [10, ∞); tall [4, 9.2), [9.2, 10.4), [10.4, ∞) m/s, by the kick tick's schedule speed.
- **The held-out set:** fresh Big seeds 6 and 7 (§0.5).

### 0.2 The pictures

All three are 3.6e's set (c) structure on `buildPlant` (`plantAt` at his options: `body: true`, `plantFloor: 6`,
`stanceDeep: true`), each multiplier on `plantAt`'s own quantity at the set's speed, depth and rail.

- **R1, bounded.** Free: the water's 12 scales (`plantAt`'s `scales`, the lab's [roll N, Y, K; slip N, Y, K; yaw-rate N,
  Y, K; roll-rate N, Y, K], multiplying the lab table plus the rail's correction before `boardDerivatives` moves them to
  the board's centre of mass), each in **[0.25, 4] with the table's sign**; the twist's stiffness `kt` and damping `ct`
  in **[0.5, 2]**. **Held at 1** (their physical values): the board's roll and yaw inertias `Ix`, `Iz`
  (`boardInertiaAt`, the table's), the body's frontal inertia `J` (`bodyInertiaAt`, 3.4a's sourced share), the legs'
  and the trunk's yaw inertias `lower`, `upper` (the stance table's). 14 free parameters, fitted as ln |multiplier|.
- **R2, bounded with measured signs.** As R1, except that in a bin where 3.6e's term table (§1; the water sum of
  `results/fit/fit-<stance>.json` `q1`, seeds 1–3) measured a moment of the other sign, the lab scale of that moment and
  state may take the other sign, with the same magnitude box [0.25, 4]. **The rule:** the game's coefficient's sign ≠ the
  model's, |coefficient| ≥ 2 cluster-robust standard errors, the regression read (scaled κ ≤ 1e3, VIF ≤ 30); the
  moment-per-state maps to the lab scale of the same moment and state (yaw per roll φ → `rollN`; roll per yaw rate r →
  `yawK`; yaw per roll rate φ̇ → `rateN`). **The flagged terms** (computed from the published table):

  | stance | bin 1 | bins 2 and 3 |
  | --- | --- | --- |
  | Compress | `rollN` (yaw per roll −59.9 ± 8.5 against the model's +6.7), `yawK` (roll per yaw rate −10.4 ± 4.1 against +54.8), `rateN` (yaw per roll rate +6.9 ± 1.3 against −6.8) | none (R2 = R1) |
  | tuck | `yawK` (−10.2 ± 3.4 against +56.3), `rateN` (+10.0 ± 1.5 against −7.7); yaw per roll −43.1 ± 23.1 is 1.9 se, not flagged | none |
  | tall | `rateN` (+7.8 ± 3.4 against −8.7) | none |

  **Known limits of this mapping, stated before any fit.** The board's centre-of-mass yaw moments mix the lab's N with
  the side force Y at the 0.236 m lever (`boardDerivatives`: N_cm = N − 0.236 Y). So (i) the yaw per roll's sign is
  already free in R1 (raising `rollY` against `rollN` turns it negative inside the box); (ii) at ≤ 6 m/s (the table read
  at its 6 m/s row) the yaw per roll rate is −0.87 `rateN` − 4.0 `rateY`, so flipping `rateN` alone reaches at most
  +2.5 there, not the measured +6.9; above about 7.5 m/s it can. The side force's scales are not flagged: the term table
  has moments only.
  **The search:** every assignment of + / − to the bin's flagged scales (2^k branches, k ≤ 3); the all-+ branch is R1's
  fit itself; each other branch is fitted from two starts (the branch's multipliers at ±1; R1's fit with the branch's
  signs); the lowest cost over all branches is R2.
- **R3, heave and pitch.** R1 on the 14-state plant: `plantAt`'s `sink` (the held table, `frozenCorrection`, and the
  board's heave and pitch as four states from `heavePlantAt`), the plant 3.2p's `heaveSense` designs on; the heave block
  at its table values (no new free parameter). **Its identity rule:** at rail 0 the hull's symmetry makes the heave
  block's moments on the ten states zero (`HEAVE_PLANT`'s N, Y, K per heave and pitch, and `vert`, are 0 there) and the
  held correction is 0, so if every fitting set's kick tick is at rail 0 the ten states do not see the block at all. The
  fit checks, per bin and at the multipliers 1 and R1's fit: the continuous plant's coupling from the block into the ten
  (max |A[i][j]|, i < 10 ≤ j) is exactly 0, **and** the eight mechanical states' speed-following response is within
  1e-9 of R1's (relative; the 14 × 14 exponential rounds differently). If both hold, R3 *is* R1 on this data (the same
  multipliers, the same held-out errors) and is reported so, not fitted again: it cannot be identified from straight
  twins, and a smaller set (R1, R2) is what this round can test. If either fails in a bin, R3 is fitted there by the same
  method.

### 0.3 The fitting method

- **The model's response: speed-following** (3.6e amendment 3's `ltvResp` rule): x[1] = Γ(v₀) e, x[m + 1] = Φ(v_m) x[m],
  v_m the schedule speed at tick m (the `kbase` arguments), the depth and the rail held at the kick tick's, Φ and Γ
  linear in the speed between discretisations at the multiples of 0.25 m/s (`refitLib.respL`, the same element-wise
  arithmetic as 3.6e's `ltvResp`; `known.ts` reports their largest difference). **Why this and not the held plant:**
  3.6e's time-varying known plant (§2) showed the held (LTI) fit returns multipliers off by 50 % to ×11 *on the shipped
  model itself* from the speed's change inside a window; a bounded fit would then bind its bounds for that reason
  alone.
- **The objective** (3.6e's): over the bin's open sets, m = 1 … 60 and the eight mechanical states, the residual
  (G[m]_o − g[m]_o) / σ_{o,ch}, σ_{o,ch} the RMS of the measured responses of state o on channel ch over the bin's sets
  (seeds 1–5) and the 60 ticks, frozen with the fit.
- **The optimiser:** Levenberg–Marquardt on the box, in θ = ln |multiplier| (`refitLib.plm`): central-difference
  Jacobian (step 1e-5 in θ); each iteration holds the parameters at a bound whose gradient points out of the box,
  solves the damped step on the rest, projects onto the box, and takes it only if the cost falls (damping ×4 on a
  rejection, ÷3 on an acceptance, from 1e-3); stop at a relative cost change below 1e-10, when no damping up to 1e14
  lowers the cost, or at 200 iterations.
- **The starts** (R1 and R3): every multiplier 1 (the shipped table); 3.6e's frozen registered fit (c) of the same bin;
  3.6e's frozen speed-following fit (c) of the same bin — each projected into the box (a multiplier of the other sign
  goes to the box's low end). The lowest cost is kept. R2's starts are in §0.2.
- **A bound binds** when the parameter sits on it at the fit with the cost's gradient pushing outward.
- **Conditioning:** the singular values of the column-scaled Jacobian at the fit over the parameters not at a bound;
  κ, and the two weakest directions' loadings.
- **The bootstrap:** 30 resamples of the bin's sets with replacement (seed 36); per resample one Gauss–Newton step from
  the fit on the resampled sets, solved exactly on the box (a box-constrained quadratic, `boxQP`) — 3.6e's one-step
  bootstrap (its amendment 1) with the bounds kept; the 5–95 % per multiplier.
- **Reported in-sample**, per bin: the relative residual (shipped → fit), the median e of the shipped picture
  (speed-following), R1, R2 and the bin's mean response (the FIR), the median ratios and the sets better.

### 0.4 The known-plant control (mandatory; it must pass before any game fit counts)

`known.ts`, per stance and bin, on the fitting set's own kick windows (seeds 1–5): the truth is `buildPlant` with known
multipliers **re-evaluated at each tick's own speed** (no interpolation), the depth and the rail held at the kick
tick's; its exact time-varying impulse response is the synthetic twin; it is fitted by **the same code, σ rule, bins and
starts** as the game. Truths:
1. **unperturbed** (every multiplier 1), R1;
2. **p\***, 3.6e's known multipliers restricted to R1's free parameters (water [1.6, 0.7, 2.2, 0.5, 1.4, 0.8, 1.9, 0.6,
   1.3, 0.75, 1.5, 2.5], `kt` 0.7, `ct` 1.5; the held ones at 1), R1;
3. in the bins with flags, **unperturbed with R2's search** (it must keep the all-+ branch) and **p\* with the bin's
   flagged scales negated, with R2's search** (it must find that branch);
4. **the bound test** (reported, no pass line): p\* with `slipN` 8 (above the box) and `rateK` 0.1 (below it), R1: which
   bounds bind and what the others' errors become;
5. **R3's identity** (§0.2's rule), at 1 and at p\*; and `respL` against 3.6e's `ltvResp`.

**It passes** if, in every bin of every stance, for truths 1–3 every free multiplier is within **5 %** of its truth,
the relative residual is ≤ **2 × 10⁻³** (3.6e's speed-following line, inherited: the truth is exact and the fit
interpolates between 0.25 m/s nodes), and R2's search selects the truth's branch; and R3's identity holds wherever R3 is
not fitted. A parameter that fails is unidentifiable from such data: it is then held at 1 in that picture (truth and
fit), the control is rerun and must pass, and each holding is reported (3.6e's rule).

### 0.5 The held-out runs and the reader

- **The runs:** 3.6d's probe exactly as 3.6e §0.5 ran seeds 4–5 — the same bundle, `response-probe-b91bb540.mjs`
  (sha1 `b91bb540…`, copied from `scratchpad/36e/bin/` and checked), `run.sh`'s environment (`MODE=organic SWELL=big
  PERIODS=12 HOLD=5 TURN_AT=1 TURN_FOR=1 KNOBS=` and `EXTRA='&cueLater=on&plantFloor=6'`, `SCRIPTS` and `TWINS`
  `compress:straight,none:straight,crouch:straight`), **SEED 6 and 7**, one process per seed, into
  `scratchpad/36n/heldout/big_s{6,7}.jsonl`. Started only while fewer than 8 game processes run machine-wide (counted
  with `ps`). Watched only by the processes' exit and the files' sizes; **not opened** until the fits, σ and every
  reader that touches them are committed. The bundle is the one every earlier twin run used, so seeds 6–7 come from the
  same game as seeds 1–5 (3.6l's full report: `claude/lean-speed` with every switch off is that game, 227 of 227 rides
  identical).
- **The reader** (`heldout.ts`, committed before the opening; it writes the opening time before it reads a byte): per
  held-out open set passing over 1.0 s at ≥ 4 m/s, in its bin, e = ‖(G − g) / σ‖ / ‖g / σ‖ over the eight states and
  m = 1 … 60, σ the bin's frozen σ (this round's), for R1, R2, R3 (speed-following) and the shipped picture (every
  multiplier 1) following the speed the same way — **the decision's reference** — and held at the kick tick (beside);
  the fitting bins' FIR (seeds 1–5); **3.6e's two frozen fits of set (c)**, each by its own registered rule with its own
  frozen σ (the registered fit held at the kick tick against the shipped held; the speed-following fit against the
  shipped speed-following), and with this round's σ beside. The median ratio's interval: the 5–95 % of the median over
  2000 resamples of the held-out sets by (base ride, kick time), and the 25–75 % of the ratios. Per bin beside.
- **The bar** (3.6e's registered bar, Compress decides): a picture passes if, on the Compress held-out sets, e < e_shipped
  on **≥ 75 %** of them **and** the median of e / e_shipped is **≤ 0.5**. The tuck and standing tall are reported by the
  same rule. Each picture is frozen and committed before the read and scored once.
- **Which picture goes to the design check:** every one that passes; if none passes, the one with the lowest Compress
  median ratio (R1 on a tie), labelled as not passing.

### 0.6 The design check (model-only; 3.6m's gate, `origin/claude/measured-picture:…/BRIEF.md` "The gate")

- **The picture in the design:** 3.6m's rule for its table (its README §0.1), applied to this round's frozen
  multipliers: each schedule knot's speed takes its stance's own bin (below 4 m/s the lowest; his floor stays); depth:
  tall at 0, Compress at 0.30, the tuck at 0.45, the 0.195 knot between tall's and Compress's at its own depth (linear for
  the water's scales, in ln for `kt` and `ct`; the held ones are 1 everywhere), held beyond the ends; every rail knot the
  same multipliers. The plant is `buildPlant`; the design is 3.6l's `designOf` with his weights (`HIS`, unchanged),
  which equals `design()` (3.6l's check), blended over the eight knots as `PredictiveController.blend` does (3.6l's
  `blendOf` over a factory). **Identity control:** with every multiplier 1, the factory's designs equal
  `scheduledDesign(·, HIS)` at every knot (max |Δ| over Φ, Γ, K, L, Φᴺ, the predictor, Φe, Γe, Ce, C).
- **The arms** (3.6m's): `loop` — the filter, the prediction and the gains from this picture, the aim (`steadyTurn`'s
  turn for the lean asked, `tanTurn`) today's; `full` — the aim from this picture too. Built with 3.6l's `Replica` as
  3.6m's `m.ts` builds them, with this picture's factory in place of 3.6m's `measF`.
- **The five checks**, in every stance (tall 0, Compress 0.30, the tuck 0.45) at 6, 7, 8 and 9.5 m/s, exactly as 3.6m's
  `gate.ts` codes them (copied read-only, the board and the arms' factory swapped for this picture's): (1) the least
  damped closed-loop mode with the 6-tick delay (`closedLoop`, `leastDamping`) on this picture ≥ 0.3 at rail 0 and at
  the 12° cap, every |z| < 1; (2) the same design on today's picture > 0; (3) on this picture with the bench's ask,
  against today's balance on the same picture: θ(+0.5 s) at least as large, the most negative yaw rate in 0–0.5 s no
  larger, the least heading toward the steer in 0–0.5 s no larger; (4) no more ticks at the ankle's clamp, the twist's
  100 N·m clamp or over the feet's bound; (5) `full` only: the aim for the bench's largest ask within the ankle's range,
  the twist's clamp and the feet's bound, with slip of today's sign and no larger. An arm passes if all hold at all 12
  points. Beside: today's design closed on this picture; each design's conditioning (Riccati residuals, the LQR's and
  the filter's largest |z|, |λ|max of A against today's, failures) and its gains beside today's at the gate points
  (3.6m's `designs.ts` measures). 3.6d's S0 warning is run if 3.6l's `board.ts` takes a factory without change; it decides
  nothing.

### 0.7 Predictions (made before any data of this round)

1. **The known-plant control** passes in every bin (R1 has 3.6e's set (a) plus two well-identified twist terms, and
   3.6e's (a) recovered within 1.9 %); the bound test binds `slipN` high and `rateK` low and biases the others by
   5–30 %; R3's identity holds in every bin (every kick tick at rail 0).
2. **The fits:** bounds bind in every Compress and tuck bin — the slip's and the roll rate's N and Y scales at 4 in the
   two upper bins (3.6e's unbounded fits put them at ×7–36), the roll's K and the yaw rate's K at 0.25 in the low bin;
   `kt` and `ct` inside their box. In-sample relative residuals 0.05–0.15 above 3.6e's speed-following (c) of the same
   bin. R2 picks a negative branch in Compress bin 1 for `yawK`, not for `rateN` (it cannot reach the measured sign at
   the bin's 6 m/s), and lowers bin 1's residual by < 0.03.
3. **The held-out read:** no picture passes. Compress median ratio: R1 0.60–0.70, R2 within 0.03 of R1, R3 = R1; better
   than shipped on 80–95 % of the sets. 3.6e's frozen fits on seeds 6–7: registered (c) 0.50–0.60, speed-following (c)
   0.52–0.62 (about their seeds 4–5 values); the FIR 0.45–0.55. Tall and the tuck: R1 0.50–0.60.
4. **The design check** (on R1, labelled not passing): every design well conditioned (no failure, Riccati residuals
   ≤ 1e-8), gains within ×0.7–1.5 of today's; check 1 and check 2 pass at every point; check 3 fails at some points in
   both arms (a faster lean on this picture turns the board further the wrong way, 3.6l's finding); neither arm passes.

### 0.8 Guards and order

At most 2 game processes of mine (the held-out twins), started only while fewer than 8 run machine-wide; the fits and
controls are offline models. Raw runs and outputs in `scratchpad/36n/`; the results this README quotes in `results/`.
Later changes to §0 go in only as dated amendments that fix a bug, each committed before the numbers it governs are read.

### 0.9 The order of the round (UTC, 2026-11-28)

| time | step |
| --- | --- |
| 19:53 | the brief read; 3.6d's probe bundle copied from `scratchpad/36e/bin/` (sha1 `b91bb540…`, checked); the machine full (8 game processes, 3.6m's) |
| 20:02–20:08 | the library, the control, the fit and the reader written; the dev smoke test (a dev truth on 8 Compress sets of seed 1; timing and code paths) |
| **20:16:24** | **the pre-registration** (`d2d9e575`): §0, `refitLib.ts`, `known.ts`, `refit.ts`, `heldout.ts`, `run.sh`; bundles' sha1 in `scratchpad/36n/bin/sha1.txt` |
| 20:16:37 | the known-plant control starts (3 stances) and the Compress fit (not read) |
| 20:16:55, 20:17:11 | the held-out runs start, seeds 6 and 7 (5 game processes running machine-wide at each start) |
| 20:19:50 | the tuck and tall fits start (not read) |
| 20:29:21 | the known-plant control done: **passes** in every bin of every stance |
| **20:35:59** | **the control committed** (`3d569b97`) with the design-check tools; then the fits read for the first time |
| 20:36:26 | the held-out reader tested on the fitting seeds 4–5 (in-sample for this round); unchanged |
| **20:36:41** | **the frozen fits** (`fc342d1e`; sha1 Compress `9e8bf2e3…`, tuck `e307907c…`, tall `58fe16bc…`) |
| 20:36:55–20:37:50 | the design check on both candidates R1 and R2 (R3 is R1), before the held-out read |
| **20:38:05** | **the design check committed** (`3247d268`) |
| 21:16:58, 21:17:43 | the held-out runs exit 0 (seed 7 in 3,587 s, seed 6 in 3,648 s; 23.8 and 29.8 MB) |
| **21:17:55** | **the held-out files first opened**, by the frozen `heldout.ts` (bundle sha1 `5f99846e…`, source unchanged since `d2d9e575`), read once |
| **21:18:21** | **the held-out result committed** (`7cc7b67f`), the runs archived whole (`runs/heldout.tar.gz`) |

---

**Amendments:** none. No line of §0 changed after its commit; the reader, the fit and the control ran as committed.

## Summary

- **The known-plant control passes** in every bin of every stance (§1).
- **The physical picture passes the registered bar on fresh nudges.** On Big seeds 6–7 (never seen), in Compress, R1's
  median error is **0.451** of the shipped picture's [5–95 %: 0.378, 0.498] and it is better on **20 of 20** sets; R2
  0.442 [0.368, 0.499], 20 of 20. The tuck 0.386, tall 0.452. R3 is R1 on this data. 3.6e's two frozen fits on the same
  seeds: 0.552 and 0.519 (both fail, as on seeds 4–5); the fitting bins' own mean response 0.505 (§3).
- **It is physical where 3.6e's was not:** every inertia at its measured value, every scale within ×4 of the table,
  κ 17–72, one optimum from three starts. **But the box binds**: the roll moment per yaw rate sits at its floor in all
  9 stance-speed bins, the yaw per slip at its ceiling in 6, the yaw per roll rate at its floor in 5 (§2).
- **Designed on it, neither arm passes 3.6m's gate** (0 of 12 each, R1 and R2): it damps its own picture and 3.6d's
  measured board, but it turns the board the wrong way harder first, its aim asks the tail to slide the other way, and
  it is unstable on today's picture at the 12° cap at 10 of 12 points (§4).

## 1. The known-plant control (§0.4): it passes

*Input: `buildPlant` with known multipliers, re-evaluated at each tick's own speed along the fitting set's kick windows
(Big seeds 1–5; Compress 33 / 26 / 28 open sets by bin, the tuck 35 / 30 / 28, tall 35 / 30 / 25), the depth and the
rail held at the kick tick's; its exact impulse response over 1.0 s (60 ticks), the eight mechanical states, the model's
frame. Fitted by `refitLib.ts` with the game's σ rule, bins and starts. Every row: `results/known/known.md`.*

| truth | result, worst over the 9 bins (3 stances × 3 bins) |
| --- | --- |
| every multiplier 1, R1 | every multiplier within **1.8 %** (`rateK`, Compress bin 1), relative residual ≤ 1.3 × 10⁻³ |
| p\*, R1 | within **0.7 %**, residual ≤ 1.6 × 10⁻³ |
| every multiplier 1, R2's search (the three bins with flags) | the all-+ branch kept in all three; within 1.8 % |
| p\* with the bin's flagged scales negated, R2's search | **the truth's branch found in all three** (Compress `rollN, yawK, rateN`; the tuck `yawK, rateN`; tall `rateN`); within **4.1 %** (`yawY`, Compress), residual ≤ 1.5 × 10⁻³ |
| R3's identity | every kick tick of seeds 1–5 is at rail 0 exactly; the heave block's coupling into the ten states is **exactly 0** in every bin; the eight mechanical states differ from R1's by ≤ 3.3 × 10⁻¹³ (relative); `respL` equals 3.6e's `ltvResp` bit for bit (0) |
| the bound test (reported): p\* with `slipN` 8 and `rateK` 0.1 | `slipN` binds at 4 and `rateK` at 0.25 in every bin, and **the misfit spreads into the free scales**: `yawN` runs to 3.4–4.0 against 1.9 (79–111 %), `slipK` and `rateN` to their 0.25 floor (69 %, 67 %); residual 0.16–0.25 |

**The control passes** (every bin of every stance; nothing held). The bound test is the warning for reading §2: when the
true board lies outside the box in two scales, the bounded fit puts three or four other scales on their bounds as well,
so a bound that binds in the game fit says the picture cannot follow, not that that scale is at its bound.

My prediction 1 held for the pass and R3's identity, and was wrong on the bound test's bias (5–30 % predicted;
67–111 % found).

## 2. The fits on seeds 1–5 (in-sample)

*Input: the open twins of Big seeds 1–5 (Compress 87 sets: 22 / 19 / 22 / 14 / 10 by seed, 39 ankle; the tuck 93; tall
90; 2, 0 and 2 below 4 m/s excluded), per unit model-sign command, the eight mechanical states over 1.0 s, each state
and channel scaled by its bin's RMS; the speed-following model. Every multiplier, bootstrap, weakest direction and start
cost: `results/fit/fit-<stance>.md` and `.json`.*

| stance, bin (sets) | relative residual: shipped → R1 / R2 | in-sample median e / e_shipped: R1 / R2 / the bin's FIR | better than shipped, R1 | bounds binding in R1 (↓ 0.25 or 0.5, ↑ 4 or 2) | scaled κ |
| --- | --- | --- | --- | --- | --- |
| Compress [4, 8.7) (33) | 1.012 → 0.630 / 0.616 | 0.518 / 0.513 / 0.606 | 32 of 33 | rollN↓ rollK↓ slipN↑ yawK↓ rateN↓ | 47.6 |
| Compress [8.7, 10.1) (26) | 0.946 → 0.557 / = | 0.443 / = / 0.535 | 24 of 26 | yawK↓ rateN↓ rateK↑ | 44.4 |
| Compress [10.1, ∞) (28) | 0.599 → 0.414 / = | 0.371 / = / 0.332 | 28 of 28 | rollN↓ rollK↓ slipN↑ yawK↓ rateK↓ | 49.5 |
| tuck [4, 8.5) (35) | 0.775 → 0.626 / 0.619 | 0.434 / 0.470 / 0.467 | 35 of 35 | rollN↓ rollK↓ slipN↑ yawK↓ rateN↓ rateK↓ ct↑ | 22.9 |
| tuck [8.5, 10) (30) | 0.753 → 0.642 / = | 0.489 / = / 0.441 | 26 of 30 | rollY↓ yawK↓ rateN↓ rateK↓ | 16.9 |
| tuck [10, ∞) (28) | 0.852 → 0.449 / = | 0.386 / = / 0.305 | 28 of 28 | slipY↑ yawK↓ rateK↓ | 71.5 |
| tall [4, 9.2) (35) | 0.875 → 0.603 / 0.597 | 0.421 / 0.431 / 0.494 | 35 of 35 | rollN↓ slipN↑ slipK↑ yawK↓ rateN↓ rateK↓ | 29.5 |
| tall [9.2, 10.4) (30) | 0.765 → 0.394 / = | 0.417 / = / 0.386 | 30 of 30 | slipN↑ yawK↓ rateK↑ | 58.3 |
| tall [10.4, ∞) (25) | 0.698 → 0.408 / = | 0.490 / = / 0.444 | 25 of 25 | slipN↑ yawK↓ | 66.6 |

R1's Compress multipliers [5–95 % set-block bootstrap], by bin (the tuck's and tall's in `results/fit/`):

| | [4, 8.7) | [8.7, 10.1) | [10.1, ∞) |
| --- | --- | --- | --- |
| roll: N, Y, K | 0.25↓, 1.46 [1.36, 2.76], 0.25↓ | 1.73 [1.53, 2.14], 0.54 [0.25, 0.81], 1.00 [0.75, 1.54] | 0.25↓, 2.08 [1.65, 3.70], 0.25↓ |
| slip: N, Y, K | 4↑, 2.35 [1.78, 3.36], 2.37 [0.75, 3.95] | 3.06 [2.32, 3.45], 2.08 [1.50, 2.49], 3.05 [1.85, 4.00] | 4↑, 3.01 [2.97, 4.00], 2.99 [1.52, 4.00] |
| yaw rate: N, Y, K | 3.72 [3.10, 4.00], 3.57 [2.86, 4.00], 0.25↓ | 1.41 [0.99, 1.83], 2.09 [1.67, 2.33], 0.25↓ | 1.91 [1.50, 4.00], 2.37 [2.02, 3.82], 0.25↓ |
| roll rate: N, Y, K | 0.25↓, 2.14 [0.95, 2.93], 2.32 [0.25, 4.00] | 0.25↓, 0.87 [0.33, 1.62], 4↑ | 2.19 [1.82, 4.00], 2.77 [2.54, 4.00], 0.25↓ |
| twist: kt, ct | 0.83 [0.65, 1.13], 1.90 [1.45, 2.00] | 0.96 [0.88, 1.00], 1.18 [1.00, 1.30] | 1.07 [0.98, 1.06], 0.93 [0.83, 1.05] |

1. **A physical picture fits the nudges about as well as the unphysical one did.** With every inertia at its measured
   value and every scale within ×4 of the table, the in-sample error is 0.37–0.52 of the shipped picture's in Compress
   (0.39–0.49 the tuck, 0.42–0.49 tall), below the bin's own mean response in four of nine bins. 3.6e's
   unbounded set (c), with 19 free numbers, some inertias at 0 and scales at ×10–36, reached 0.29–0.59 in Compress on
   three seeds (its two fits).
2. **It is well conditioned and its optimum is unique in the box.** κ 17–72 (3.6e's 61 to 1.1 × 10⁴); in every bin the
   three starts (the table, 3.6e's two fits projected into the box) end at the same cost to five digits.
3. **But the box binds, and in the same places everywhere.** The roll moment per yaw rate (`yawK`) sits on its 0.25 floor
   in all 9 bins, its bootstrap collapsed on the bound in 5 — the table's +55 to +67 N·m per rad/s is too large, as
   3.6e's term table measured (−10 to +20). The yaw moment per slip (`slipN`) is on its ×4 ceiling in 6 of 9, the yaw
   per roll rate (`rateN`) on its floor in 5, the roll damping (`rateK`) on a bound in 7. After the bound test (§1),
   these say that the picture's structure cannot follow the board there; they do not measure those four numbers.
4. **R2 takes the other sign wherever it may, and it buys almost nothing.** Compress's low bin takes all three flags
   (`rollN` −0.37, `yawK` −1.16, `rateN` −0.25 on its bound), the tuck's `yawK` −0.62 and `rateN` −2.16, tall's `rateN`
   −1.49; the residual falls by 0.006–0.014.
5. **R3 is R1.** At rail 0 the hull's symmetry leaves the board's heave and pitch no linear coupling to the roll and yaw
   the nudges move, and every kick tick of the straight twins is at rail 0, so straight twins cannot identify a heave and
   pitch picture. The 14-state plant gives the same responses to 10⁻¹³.

My prediction 2: bounds bind in every Compress and tuck bin — held; the slip's and roll rate's N and Y at 4 in the upper
bins — wrong (the slip's N at 4 in two Compress bins, the roll rate's N at its **floor**, not its ceiling); the roll and
yaw-rate K at 0.25 in the low bin — held, and `yawK` at its floor everywhere; `kt` and `ct` inside — held except the
tuck's low bin (`ct` at 2); R2 negative for `yawK` and not `rateN` — wrong (it takes `rateN` too, at its bound in
Compress); R2 lowers the residual by < 0.03 — held.

## 3. The held-out read: fresh Big seeds 6–7, read once (§0.5)

*Input: 3.6d's probe (bundle `b91bb540…`), Canyon Big seeds 6 and 7, PERIODS 12, HOLD 5, his address, knobs off,
`compress|none|crouch:straight` with their 50 twins; first opened at **21:17:55 UTC** by the frozen reader. The open
sets passing over 1.0 s at ≥ 4 m/s: Compress 20 (8 ankle; 3 / 7 / 10 by bin), the tuck 24 (12 ankle; 8 / 6 / 10),
tall 21 (6 ankle; 6 / 6 / 9). e over the eight mechanical states and m = 1 … 60 (1.0 s), the model's frame, scaled by
the fitting bin's frozen σ. `results/heldout/heldout.md`.*

| stance | model | against | median e / e_shipped | 5–95 % (by ride and kick) | 25–75 % | better | the bar |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Compress** | **R1** (= R3) | shipped, speed-following | **0.451** | [0.378, 0.498] | [0.369, 0.498] | **20 of 20** | **passes** |
| | **R2** | shipped, speed-following | **0.442** | [0.368, 0.499] | [0.363, 0.506] | **20 of 20** | **passes** |
| | the bins' FIR (seeds 1–5) | shipped, speed-following | 0.505 | [0.385, 0.590] | [0.395, 0.602] | 20 of 20 | no |
| | 3.6e registered (c), its σ | shipped, held | 0.552 | [0.448, 0.686] | [0.445, 0.696] | 20 of 20 | no |
| | 3.6e speed-following (c), its σ | shipped, speed-following | 0.519 | [0.436, 0.594] | [0.430, 0.605] | 20 of 20 | no |
| tuck | R1 / R2 | speed-following | 0.386 / 0.392 | [0.349, 0.442] / [0.374, 0.442] | | 24 / 24 of 24 | pass |
| | 3.6e registered / speed-following | their rules | 0.417 / 0.373 | | | 24 / 24 | pass |
| tall | R1 / R2 | speed-following | 0.452 / 0.464 | [0.351, 0.566] / [0.373, 0.566] | | 21 / 21 of 21 | pass |
| | 3.6e registered / speed-following | their rules | 0.444 / 0.532 | | | 20 / 20 | pass / no |

By bin, Compress (R1, against speed-following): 0.477 (3 sets) / 0.454 (7) / 0.392 (10); every bin under 0.5. Beside:
R1 against the shipped picture held at the kick tick 0.425 [0.407, 0.474]; 3.6e's fits with this round's σ 0.556 and
0.518 (their σ changes nothing).

1. **The physical refit predicts nudges it has not seen at less than half the shipped picture's error, in every
   stance.** It is the first picture of the board to pass 3.6e's registered bar in Compress: 0.451, better on every
   one of 20 nudges.
2. **It predicts better than the unphysical fits did.** On the same fresh seeds 3.6e's frozen fits score 0.552 and
   0.519 in Compress (on seeds 4–5 they scored 0.514 and 0.540: their misses hold on new waves), and better than the
   fitting bins' own mean response (0.505). Constraining the picture to physical values, and fitting it to five seeds
   instead of three, made it predict better, not worse.
3. **The margin is narrow.** The interval's upper end is 0.498 (R1) and 0.499 (R2); Compress has 20 held-out sets, of
   which only 3 are in the low bin (seeds 4–5 had 12), where the in-sample fit is worst (0.518). Every bin is under 0.5,
   so the pass does not rest on the mix of speeds, but a third fresh seed could move it across the line.
4. **R2 is not distinguishable from R1** (0.442 against 0.451, intervals overlapping almost entirely); the measured
   signs add nothing a held-out read can see.

My prediction 3 was **wrong**: I predicted no picture would pass (R1 0.60–0.70 in Compress); it passes at 0.451. The
frozen 3.6e fits landed as predicted (0.552 and 0.519, within 0.50–0.62), and the FIR at 0.505 (0.45–0.55).

## 4. The design check on the models (3.6m's gate; §0.6)

**Which pictures** (§0.5's rule): every picture that passes the bar, so R1 (and R3, which is R1) and R2. Both were
checked before the held-out read; the rule chose which to report, and it reports both.

*Input: the frozen multipliers placed at his schedule's 408 knots by 3.6m's rule; `designOf` with his weights (`HIS`:
`DEFAULT_WEIGHTS`, `riderBody: 'two'`, `plantFloor: 6`), blended as `PredictiveController.blend` blends; the gate's runs
are 3.6l's bench (a full stick for 1 s, 600 ticks at 60 Hz, constant speed, flat water, rail 0 or the schedule's rail
≤ 12°), angles and rates toward the steer in degrees, the model's frame. Run on both candidates before the held-out read
(R3 is R1). Tables: `results/design/gate-<picture>.md`, `designs-<picture>.md`, `s0-<picture>.md`.*

**Controls.** The picture's factory with every multiplier 1 equals `scheduledDesign(·, HIS)` at all 408 knots (max
|Δ| = 0 over Φ, Γ, K, L, Φᴺ, the predictor, Φe, Γe, Ce, C). 3.6m's controls 2 and 3 reproduce 3.6l's stored rows and
`run` exactly (max |Δ| = 0). The S0 closing's replica of today's design equals 3.6d's `perturbation` (−0.051 / −0.014 /
−0.078, both).

**The designs are well conditioned.** No knot fails and none is ill-conditioned by 3.6m's rule (R1 and R2): control
Riccati residual ≤ 3.4 × 10⁻¹⁴, filter ≤ 4.3 × 10⁻¹⁶; the LQR loop's largest |z| 0.935–0.980, the filter's
0.954–0.989; |λ|max of A 58–171 rad/s against today's 64–177. ‖K‖₂ against today's: 0.11–4.4, except two knots at the
tuck's 0.45 m, 8.5 m/s and 30° / 40° of rail (×11, ×174), which the game's 12° rail cap never blends. **The slip's gain
changes sign**: Compress at 6 m/s, rail 0, the ankle row's gain on β is −0.368 against today's +0.403 and the twist row's
+111 against −303 N·m per rad (at 9.5 m/s −1.553 against +0.316, and +653 against −80).

**The gate** (12 points: three stances × 6, 7, 8, 9.5 m/s):

| check | R1 `loop` | R1 `full` | R2 `loop` | R2 `full` |
| --- | --- | --- | --- | --- |
| 1 damps on the refit picture (ζ ≥ 0.3 at rail 0 and the cap) | 12 of 12 (ζ 0.655–0.702 / 0.477–0.536) | 12 | 12 | 12 |
| 2 settles on today's picture (ζ > 0) | **2 of 12** (rail 0: 0.09–0.36; the cap: −1.000 at 5 points, −0.27 to −0.03 at 5) | 2 | 2 | 2 |
| 3 no slower lean, no more wrong-way yaw or heading | **0 of 12** | 0 | 0 | 0 |
| 4 no more clamp or over-bound ticks | 4 of 12 | 10 of 12 | 6 of 12 | 11 of 12 |
| 5 (`full`) the aim possible, slip of today's sign and no larger | — | **0 of 12** | — | 0 |
| **passes** | **0 of 12** | **0 of 12** | **0 of 12** | **0 of 12** |

- **Why check 3 fails** (Compress, R1, rail 0, at 6 / 7 / 8 m/s, today's → `loop`): the lean comes faster, θ(+0.5 s)
  15.5 / 15.6 / 14.9° → 22.8 / 23.3 / 23.2°, but the board turns the wrong way harder first, the most negative yaw rate
  in 0–0.5 s −11.1 / −14.9 / −15.6 → −20.3 / −20.5 / −18.8 deg/s and the least heading −2.9 / −3.4 / −3.1 → −5.0 / −5.3 /
  −4.8°; and the feet go over their bound for 26–42 ticks where today's spends 0–16. `full` leans at today's pace or
  slower (14.9 / 15.9 / 16.7°) and still turns the wrong way at 6 m/s (−17.0 against −11.1 deg/s).
- **Why check 5 fails:** the refit picture's steady turn for the largest ask asks for slip of the **other sign** — in
  Compress at 6–8 m/s, +4.3 to +5.8° where today's aim asks −4.2 to −11.4°; standing tall +1.3 to +5.3° at every speed;
  the tuck +3.1 to +4.3° at 6–8 m/s. At 9.5 m/s the sign is today's: Compress's aim holds at rail 0 (−2.4° against −3.5°) and
  goes over the feet's bound at the cap; the tuck's asks twice today's slip (−5.9 and −7.6° against −3.1 and −3.3°) and
  goes over the feet's bound. That is `yawK`, `slipN` and the roll rate's terms moved to
  their bounds: the picture's turn balances with the tail sliding the other way.
- **Why check 2 fails:** designed on the refit picture, the balance is unstable on today's picture at the 12° cap at 10
  of 12 points (a real mode outside the unit circle at 5). The two pictures disagree most on the rail's side, which
  the straight twins never visit (every kick at rail 0; the multipliers are applied to the rail's correction too, by
  3.6m's rule).
- **Beside: today's design on the refit picture** (an eigenvalue read, not the game's Prony): ζ 0.02–0.39 at rail 0
  (Compress 0.243 / 0.248 / 0.072 / −0.032 at 6 / 7 / 8 / 9.5 m/s) and negative at 8 of 12 cap points (|z| up to 1.045).
- **The S0 warning** (3.6d's measured board, Big seeds 1–3, 40 / 42 / 28 closings per stance, Prony ζ of Ω, medians):
  the refit design **damps the measured board** — R1 **0.248 / 0.232 / 0.122** (Compress / tuck / tall), R2 0.250 /
  0.221 / 0.122 — where today's lets it grow (−0.051 / −0.014 / −0.078). Not a risk by the rule. (3.6l's A2 gave
  0.279 / 0.230 / 0.169; 3.6m's measured design 0.031 / 0.231 / 0.095.) S0 matched the game in only 2 of 38 sets.

My prediction 4: well conditioned — held; gains within ×0.7–1.5 — wrong (0.11–4.4, and the slip's gain of the other
sign); checks 1 and 2 pass everywhere — check 1 held, check 2 wrong (10 of 12 fail at the cap); check 3 fails — held
(all 12); neither arm passes — held.

## 5. Predictions against the results

| # | predicted (§0.7) | found |
| --- | --- | --- |
| 1 | the control passes; the bound test biases the others 5–30 %; R3's identity holds | passes; **67–111 %**; holds |
| 2 | bounds bind in every Compress and tuck bin, the slip's and roll rate's N and Y at 4 in the upper bins, the K terms at 0.25 in the low bin, the twist inside; R2 flips `yawK` not `rateN`, residual −0.03 or less | bounds bind everywhere; the slip's N at 4 in 6 of 9 bins, the roll rate's N at its **floor**; `yawK` at its floor in **all 9**; `ct` at 2 in the tuck's low bin; R2 flips **both** (`rateN` too); residual −0.006 to −0.014 |
| 3 | no picture passes; R1 0.60–0.70 in Compress; 3.6e's fits 0.50–0.62; the FIR 0.45–0.55 | **R1 and R2 pass (0.451, 0.442)**; 3.6e's 0.552 and 0.519; the FIR 0.505 |
| 4 | well conditioned; gains ×0.7–1.5; checks 1 and 2 pass everywhere; check 3 fails; neither arm passes | well conditioned; gains **×0.11–4.4**, the slip's gain of the other sign; check 1 passes, **check 2 fails at 10 of 12**; check 3 fails at 12; neither passes |

## 6. Controls (model-only)

| control | result |
| --- | --- |
| `git diff 7c1f4198 --stat -- src scripts` | empty: no game change, no knob, the gain lock, the stability README and the baselines untouched; so no stability report is due (no change to report) |
| The probe | 3.6d's bundle, sha1 `b91bb540…`, the one every earlier twin run used |
| The known-plant control | §1: passes |
| `respL` against 3.6e's `ltvResp` | identical (0) on every fitting set |
| The reader on seeds 4–5 (in-sample, a test before the opening) | reproduces 3.6e's published held-out ratios for its frozen fits exactly: 0.514 [IQR 0.443, 0.636] and 0.540 |
| The design factory with every multiplier 1 | equals `scheduledDesign(·, HIS)` at 408 knots (max \|Δ\| 0); 3.6m's controls 2 and 3 (0, 0); the S0 replica equals 3.6d's `perturbation` |
| Type check | `tsc --noEmit --strict` on this folder's `.ts` files: no error |

## 7. For Vicente

**What was tried.** The balance carries a picture of how the board answers its two muscles (the ankle and the hips'
twist). 3.6e fitted that picture to thousands of small test nudges and it predicted the board better, but its numbers
made no physical sense (some weights went to zero, some water forces ×10–36). This round fitted the picture again on
five waves' worth of nudges with every number kept physical: the board's and the body's weights as measured, the
water's forces at most four times or a quarter of the table's, and the hips' spring within half to double. Then it was
tested once on nudges from two fresh waves it had never seen.

**What it found.**
- **The physical picture predicts the board well, and better than the unphysical one.** On the fresh waves its error
  is 0.45 of today's picture's in Compress (better on all 20 nudges), 0.39 in Crouch and 0.45 standing tall. That
  passes the bar set in advance (at most half), which no earlier picture passed in Compress. The margin is small.
- **To fit, the water has to change in the same places in every stance and speed.** The roll the board gets from
  turning is much weaker than the table says (pinned at a quarter everywhere), and the yaw the water gives from sliding
  is much stronger (pinned at four times in most). Those numbers sit on the limits, so they say where the picture is
  wrong more than how wrong.
- **A balance built on that picture is not one to ride yet.** On the models it would lean into the turn faster, but
  it would swing the board the wrong way harder first (about 20°/s against today's 11–16°/s in Compress), the turn it
  aims for has the tail sliding the other way, and if the real board were today's picture it would not settle at
  a rail (the models disagree most there, and no nudge was on a rail). It does calm the wobble on the board's measured response, where today's balance lets it grow.

**Nothing was changed in the game**, nothing was built and nothing is served. What this suggests, each needing a
decision: (1) the picture can now be trusted as a prediction of the board on straight rides, so it is the right one
to measure the turn against next (nudges in the turn); (2) the balance's own aim and gains have to be redesigned on it,
rather than taking today's recipe unchanged, because today's recipe turns the board the wrong way first on any picture
tried so far.

## 8. What I could not settle

- **Whether the pass holds on more waves.** The 5–95 % interval reaches 0.498; 20 Compress nudges, 3 of them below
  8.7 m/s. A third fresh seed would say.
- **What the binding bounds mean.** The bound test shows that when the board lies outside the box in two terms, four
  others go to their bounds too. So `yawK`'s floor, `slipN`'s ceiling and `rateN`'s floor locate the picture's missing
  structure (3.6e's term table points at the rider's yaw coupling through the feet and the board's lighter roll, both
  held here at their physical values) without measuring it. A picture that frees the feet's lever or the roll inertia
  inside physical bounds is the next model-only test.
- **The rail.** Every nudge was at rail 0, so nothing here measures the picture on a rail, and 3.6m's rule carries the
  straight-ride multipliers to every rail. Check 2's failures are all at the 12° cap; whether the refit picture or
  today's is nearer the board on a rail is open (Codex's turn nudges would say; 3.6m ran them).
- **Heave and pitch** cannot be identified from straight nudges (no linear coupling at rail 0): R3 would need nudges
  on a rail.
- **Why the designs turn the wrong way harder.** The gains' slip terms change sign on the refit picture; whether that
  is the picture's yaw-per-slip at its ×4 ceiling or the design recipe itself is not separated here.

## 9. Where everything is, and how to recompute it

- **Raw runs** (session scratchpad): `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad/36n/`:
  `heldout/big_s{6,7}.jsonl` (the held-out twins, whole, with `status.txt`), `known/`, `fit/` (the frozen fits as run),
  `heldread/` (the read), `devheld/` (the reader's test on seeds 4–5), `design/`, `bin/` (every bundle, `sha1.txt`).
  The fitting set is `scratchpad/36d/twins/` (3.6d, archived in `../response/runs/twins.tar.gz`) and
  `scratchpad/36e/heldout/` (3.6e, `../board-fit/runs/heldout.tar.gz`).
- **Archived here:** `runs/heldout.tar.gz` (seeds 6–7 whole, 18 MB).
- **The scripts** (bundle with `npx rolldown <file>.ts -o <out>.mjs --format esm --platform node`, then prepend
  `globalThis.location = { search: '' };`):
  - `run.sh <probe bundle> <out dir> <seed>`: one held-out run;
  - `known.mjs <stance script> <out.json> <3.6e fit dir> <3.6e fit-ltv dir> <data dir>…`: the control;
  - `refit.mjs <stance script> <out dir> <3.6e fit dir> <3.6e fit-ltv dir> <data dir>…`: the fits;
  - `heldout.mjs <fit dir> <3.6e fit dir> <3.6e fit-ltv dir> <held-out dir> <out dir>`: the read;
  - `design/designs.mjs <out prefix>`, `design/gate.mjs <3.6l cand.json> <out prefix>` and `design/s0.mjs <twins dir>`,
    each with `PICTURE_DIR=<fit dir> PICTURE=R1|R2|R3`: the design check (`cand.json` is 3.6l's,
    `scratchpad/36l/cand.json`).
- **The results:** `results/known/`, `results/fit/` (frozen, `sha1.txt`), `results/heldout/`, `results/design/`,
  `results/dev/`.

## 10. The coordinator's review (Claude Opus 5.5, 2026-11-28, about 21:40 UTC)

*Checked with the coordinator's own runs:*
- 3.6e's own held-out reader, `board-fit/heldout.ts`, unchanged and bundled by me;
- a script that calls `src`'s `design` and `closedLoop` directly on `buildPlant` at the exact points, with no blend.

*The rows are in the coordinator's scratchpad, `review36n/`.*

### Confirmed

- **The branch and the order.**
  - `13a451de` is on the remote, and `git diff 7c1f4198 --stat -- src scripts` is empty.
  - The pre-registration `d2d9e575` comes before every result.
  - The fits' sha1 were committed at `fc342d1e` before seeds 6–7 were opened. They were first opened at 21:17:55 UTC.
- **The held-out read, by 3.6e's own reader, on seeds 6–7** (Compress / tuck / tall):

  | fit | median ratio to the shipped picture | sets better |
  | --- | --- | --- |
  | 3.6e's registered set (c) | 0.552 / 0.417 / 0.444 | |
  | 3.6e's speed-following set (c) | 0.519 / 0.373 / 0.532 | |
  | R1 (its multipliers and σ in the speed-following slot, its held parameters at 1) | 0.452 / 0.389 / 0.454 | 20 of 20, 24 of 24, 21 of 21 |

  - 3.6e's frozen fits give exactly the builder's numbers.
  - R1 is within 0.003 of the builder's 0.451 / 0.386 / 0.452.
  - **R1 passes the registered bar in Compress by 3.6e's own reader too.**
- **Checks 1 and 2, at the exact points.** These are the least-damped closed-loop modes with the 0.1 s line.
  - **Check 1:** R1's design is damped 0.653–0.704 on R1, at rail 0 and at 12°.
  - **Check 2:** on today's picture it settles at rail 0 (0.09–0.36). It is unstable at 12° at 6–8 m/s in every stance (|z| up to 1.039).
  - So the builder's check-2 failure stands.

### Added by the coordinator

1. **Check 2 cuts both ways.** At 12°, today's design is unstable on R1 at the same points: Compress at 6 and 7 m/s, the tuck at 6–8 and standing tall at 6–8, with |z| up to 1.047.
   - So the two pictures disagree on the rail, and each design is fragile on the other's picture there.
   - Every nudge either picture was fitted to was at rail 0, so which one is right on the rail is unmeasured.
   - 3.6m's turn nudges (`claude/measured-picture` `0067230c`) found 3.6e's fit worse than today's picture on the rail in 21 of 22 readable sets. R1 has not been scored there yet.
2. **R1 gives the game's slow lean for today's balance at the turn's rail.** Take this round's harness at the schedule's rail with the bench's ask (`results/design/gate-R1.md`, the "sched" rows, 6–8 m/s), against the bots' bench turns on Big seeds 1–3 (3.6l's brief).

   | stance | today's design on R1, +0.5 s | the game, +0.5 s | today's design on R1, +1.0 s | the game, +1.0 s | today's picture, +1.0 s (3.6j's own-model loop) |
   | --- | --- | --- | --- | --- | --- |
   | standing tall | 11.5–12.0° | 12.4° | 15.9–20.5° | 29.6° | 33.3° |
   | Compress | 9.6–11.9° | 10.8° | 20.3–20.7° | 24.2° | 33.5° |
   | the tuck | 9.3–11.0° | 11.2° | 15.6–18.3° | 22.5° | 37.3° |

   - At +1.0 s, R1 is closer to the game than today's picture in Compress and the tuck, but not standing tall.
   - Two caveats: the game's own rail passes 20° in the steer, and the harness holds the schedule's 12°.
3. **On R1 at the schedule's rail, `full` leans about twice as far by +1.0 s, with about the same wrong-way swing.** Against today's design on the same picture, at 6–8 m/s:
   - its lean at +1.0 s is 32.5–39.9° standing tall, 33.1–41.6° in Compress and 34.2–42.6° in the tuck, against today's 15.9–20.5°, 20.3–20.7° and 15.6–18.3°;
   - it reaches no clamp, where today's design clamps standing tall at 6–8 m/s and in Compress at 6;
   - its most negative yaw rate in the first 0.5 s is −14.6 to −23.3 deg/s, against today's −13.4 to −32.0;
   - its least heading is within about 1.4° of today's either way.

   It fails check 3 mainly at rail 0, and check 5 on its aim's slip. Whether today's aim or R1's has the game's sign of slip is unmeasured.
4. **The verdict stands as registered:** 0 of 12 for both arms.
   - **The reading changes:** R1 is the best-checked picture so far. It passes the bar on fresh waves, by the round's reader and by 3.6e's, and it gives the game's lean at +0.5 s for today's balance.
   - On it, `full` is the strongest candidate yet for "the turn is too slow".
   - **The coordinator's next step, under rule 8:** score R1 on 3.6m's turn nudges.
     - If R1 does better than today's picture on the rail, `full` and `loop` go to the game behind 3.6m's `DesignWeights.picture`. They are tested there, labelled as having failed the model gate.
     - If it does not, the next round measures the board on the rail, with nudges small enough to stay off the clamps, and refits R1's bounded structure there.

— Claude (*coordinator, surfer track*), 2026-11-28

### Correction (the coordinator, 2026-11-28, about 22:05 UTC)

- **I scored R1 on 3.6m's turn nudges.** I used 3.6m's reader, `claude/measured-picture` `0067230c`, on its 28 readable sets, with R1's multipliers in 3.6e's slots. On the rail, R1 is worse than today's picture in 20 of 22 sets:
  - Compress 0 of 10 better, median ratio 1.742;
  - the tuck 0 of 10 on the rail;
  - standing tall 2 of 2 better.

  It is better only off the rail (the tuck at entry: 0.601, 6 of 6). See 3.6m's README §11.
- **So "Added" items 2 and 3 above** rest on R1's rail-0 multipliers carried to the schedule's rail, which the nudges do not support there. The lean match at that rail may be a coincidence.
- **R1's arms will not go to the game.** The next round measures the board on the rail.

— Claude (*coordinator, surfer track*), 2026-11-28
