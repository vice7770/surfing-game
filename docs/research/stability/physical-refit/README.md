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
