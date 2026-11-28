# 3.6m: the measured picture — a balance designed on 3.6e's fitted board, checked on the models first

*Surfer-track builder, Claude Opus 5.5, xhigh effort, 2026-11-28. Branch `claude/measured-picture`, from `550cb6da`
(`claude/lean-speed` `7c1f4198` plus the brief). The brief is `BRIEF.md` in this folder and is the authority for scope, the
gate and the lines. The owner's words: "The turn is too slow in Compress and Crouch" (2026-11-25); "This system is not
correctly implemented" and "I dont want a nudge in the middle of the turning" (2026-11-27); "Plan option B", "Use all
recommended" (twice) and "Yes, start 3.6m" (2026-11-28, about 19:00–19:37 UTC).*

## 0. Pre-registration of Part 1, the gate and the readers (committed before any design on the fitted picture is read)

**What had been read when this was written.** The brief; `CLAUDE.md`; 3.6e's README (all of it), `fitLib.ts`,
`closures.ts`, `heldout.ts`, `results/final/fit-summary.md` and the fit JSONs' structure (keys, bin edges, the names and
the inertias' multipliers of set (c), printed to check which run to their bound); 3.6l's README (all of it) and its
`tools/lib.ts`, `evalLib.ts`, `board.ts`, `check.ts`; 3.6d's `responseLib.ts` (`group`, `perturbation`, `closeOn`) and the
head of `response-probe.ts`; `predictiveBalance.ts` (`plantAt`, `DesignWeights`, `DEFAULT_WEIGHTS`, `design`, `dare`,
`dlqr`, `kalman`, `closedLoop`, `leastDamping`, `scheduledDesign`, `steadyTurn`, `PredictiveController` `blend` and
`tick`).

**What had been run.** 3.6d's probe rebuilt from this branch (`36m/bin/response-probe.mjs`, sha1 `9f1c4b35…`; it is not
3.6d's `b91bb540…` because `src` has gained the off-by-default switches of 3.6h–3.6j since) and **the turn-nudge runs
launched at 19:41:57–19:42:15 UTC** (§0.7; `tools/nudge-run.sh`), whose rows nobody has opened. No design, gain or
eigenvalue of any fitted plant has been computed by me.

### 0.1 The fitted picture in `src` (Part 1 item 1)

- **The table** (`src/physics/measuredPicture.ts`, `MEASURED_PICTURE`): per stance, 3.6e's set (c) multipliers of the
  chosen fit, copied from the JSON's `bins[b].nested.c.mult` (the doubles as JSON prints them), with that fit's bin
  edges:
  - **standing tall** (depth 0): the registered fit, `board-fit/results/fit/fit-tall.json`, edges [9.2, 10.4];
  - **Compress** (0.30 m): the registered fit, `results/fit/fit-Compress.json`, edges [8.7, 10.1];
  - **the tuck** (0.45 m): the speed-following fit, `results/fit-ltv/fit-tuck.json`, edges [8.5, 10] (`Iz` held at 1,
    so absent from its names: multiplier 1).

  A test (`src/physics/measuredPicture.test.ts`) checks the table equals the three JSONs, entry for entry.
- **The multipliers at a point** (`measuredMultipliers(speed, depth)`):
  - **speed:** the stance's bin by its own edges: [·, e₁) → bin 1, [e₁, e₂) → bin 2, [e₂, ∞) → bin 3. Knots below 4 m/s
    fall in bin 1 by that rule; his plant floor (6) stays where it is, in `plantAt`.
  - **depth:** tall at 0, Compress at 0.30, the tuck at 0.45, held beyond the ends. Between two stances, each at its own
    bin for the speed, the multipliers interpolate linearly in 3.6e's parameter space at f = (d − d₀) / (d₁ − d₀): **in
    log for every log parameter** (`Ix`, `Iz`, `J`, `kt`, `ct`, `lower`, `upper`; ln 0 = −∞, so a bound at either end
    gives 0), linearly for the twelve water scales. The schedule's 0.195 m knot is f = 0.65 between tall and Compress.
  - **rail:** every rail takes the same multipliers.
- **The plant** (`measuredPlantAt(speed, depth, opts)`): `plantAt` with his options and 3.6e's `buildPlant` applied, line
  for line: `scales` the twelve, `rollInertia` and `yawInertia` the board's × `Ix`, `Iz`, `body` the frontal inertia ×
  `J`, `twistStiffness` and `twistDamping` × `kt`, `ct`, then `riderYawInertia` × `lower` and the rotor's inertia ×
  `upper`.
- **The weights field** `DesignWeights.picture?: 'measured'`: `scheduledDesign` builds that plant instead of `plantAt`'s;
  `design` and every weight are unchanged. Absent, the code path and the cache key are the shipped ones. Nothing in the
  game reads it in Part 1.
- **The identity control:** with every multiplier 1, the design at every knot of his schedule (17 speeds × 4 depths × 6
  rails = 408) equals `scheduledDesign` with his weights, bit for bit, in Φ, Γ, K, L, Φᴺ, the predictor's terms, Φe, Γe,
  Ce and C (max |Δ| = 0). And the measured plant with the table's multipliers equals 3.6e's `buildPlant` bit for bit at
  the 12 gate points (Φ, Γ).

### 0.2 The arms and the designs (Part 1 item 2)

- **The measured design** at a knot is `design()` on the measured plant with his weights (`DEFAULT_WEIGHTS` +
  `riderBody: 'two'`, `plantFloor: 6`, + `picture: 'measured'`); blended over the knots by `PredictiveController.blend`'s
  own rule. The stick's ask, the 0.1 s delay, the 0.05 s muscle lag, the clamps (ankle 0.25 rad, twist 100 N·m) and his
  weights do not change.
- **`loop`:** the estimate (the filter, with the bias), the prediction over the delay and the gains K from the measured
  blend; **the aim** (the 'tan' steady turn for the lean asked, x_ref and u_ref) from today's blend at the same speed,
  depth and rail. u = u_ref,today − b̂ − K_meas (x̂ − x_ref,today).
- **`full`:** all three from the measured blend, the aim included.
- **Reported per design** (every knot of the schedule, 408): non-finite entries in Φ, Γ, K, L; the control and filter
  Riccati solutions' relative residuals; the LQR loop's (Φ − ΓK) and the filter's (Φe − L Ce Φe) largest |z|; the
  continuous plant's fastest mode |λ|max (rad/s) beside today's; ‖K‖ beside today's.
  - **A design fails** if any entry is non-finite, or the LQR loop or the filter on its own plant has |z| ≥ 1.
  - **It is ill-conditioned** if a Riccati residual exceeds 10⁻⁶, or |λ|max exceeds 10 × today's at that knot, or a
    multiplier there is at its bound (below 10⁻⁶). Reported; not by itself a gate line.
  - **An arm whose design fails at any knot of the schedule cannot be built as registered**: it is reported, and it
    does not go to Part 2 even if it passes the gate at the 12 points.
- **The gains beside today's** at each gate point (rail 0 and the 12° cap): K's two rows, and ratios of the main
  entries.

### 0.3 The controls, run before the gate is read (Part 1 item 3)

1. **3.6e's Q3 closures reproduced:** `board-fit/closures.ts`, unchanged, rebuilt from this branch, on 3.6d's closed
   twins (Big 1–3) and 3.6e's held-out (Big 4–5) with set (c): the registered fit's run gives Compress Prony ζ 0.072
   and tall 0.127; the speed-following fit's gives the tuck 0.083 (medians, pooled, the speed-following closure), to the
   printed digit, as 3.6e's `q3-lti-c.md` and `q3-ltv-c.md`.
2. **3.6l's harness on today's picture:** `lean-speed/tools/check.ts` rebuilt from this branch (the replica against the
   shipped controller, 48 runs, max |Δ| 0; `designOf` against `design`, 24 designs, max |Δ| 0); and today's balance on
   today's picture with the bench's ask at the 12 points and both rails gives 3.6l's stored `cand.json` shipped rows
   (θ at +0.5 s 10.2–16.5° at rail 0, the wrong way, the loop's ζ 0.664–0.692 and 0.477–0.572) to the digit.
3. **The harness with a separate board:** with today's picture as the board and today's balance, the new runner gives
   3.6l's `run` exactly (max |Δx| 0) — so the only change in check 3's runs is the board.

### 0.4 The gate (Part 1 item 4), as it will be read

At the 12 points (tall 0, Compress 0.30 m, the tuck 0.45 m × 6, 7, 8, 9.5 m/s). "Today's balance" is the shipped
controller (his weights). **An arm passes when every check holds at every point.**

1. **It damps the swing on the fitted picture.** `leastDamping(eigenvalues(closedLoop(Φ_meas, Γ_meas, 6, D_meas)))`
   ≥ 0.3 at rail 0 and at the schedule's 12° cap (the blend at 12°, as 3.6l read the cap), and the loop stable
   (largest |z| < 1). **Beside it, deciding nothing:** 3.6e's closure on simulated kicks, `closures.ts`'s
   speed-following closure with the arm's own perturbation map (`perturbation` with `picture: 'measured'`) in place of
   today's, on the same pooled closed sets of Big 1–5 (its median Prony ζ per stance), and the frozen closure.
2. **It still settles on today's picture:** the same mode with today's Φ, Γ and the measured design,
   `closedLoop(Φ_today, Γ_today, 6, D_meas)`: ζ > 0 at rail 0 and at the cap.
   - *Checks 1 and 2 are the same for `loop` and `full`:* the aim is the loop's input, not its state, so it does not
     enter the closed loop's modes.
3. **No slower lean, and no more wrong-way swing**, on the fitted picture with the bench's ask (3.6l's `askSeries`,
   600 ticks), **at rail 0 and with the schedule's rail** (3.6l's two cases, so 24 cases): 3.6l's harness with **the
   board the measured blend** (Φ_meas, Γ_meas at the tick's speed, depth and rail), the arm against today's balance on
   that same board:
   - θ_arm(+0.5 s) ≥ θ_today(+0.5 s) − 0.005° (toward the steer; x₃₀);
   - the most negative yaw rate over ticks 0–30 no lower than today's by more than 0.05 deg/s;
   - the least heading over ticks 0–30 no lower than today's by more than 0.005°
   (3.6l's tolerances, its `measure`).
4. **Within the body's limits**, on the same runs, over the 600 ticks, each no more often than today's on the same
   board: ticks with the raw ankle command past 0.25 rad; ticks with the raw twist command past 100 N·m; ticks with the
   feet's torque k_a (θ − φ − δ) + c_a (θ̇ − φ̇) over m d √(g² + (v r)²) (3.6l's `measure`, the twist added).
5. **For `full`, the aim is possible.** The 'tan' steady turn on the measured blend for the bench's largest ask at the
   speed (`askTarget`: 39.2° at 6, 47.9° at 7, 50° at 8 and 9.5 m/s), at rail 0 and at the schedule's rail for that ask
   (12°): |u_a,ref| ≤ 0.25 rad, |u_t,ref| ≤ 100 N·m, the feet's torque |k_a (θ − φ − δ)| ≤ m d √(g² + (v r_ref)²); and
   the slip β_ref of the same sign as today's aim (the same ask, speed, depth and rail on today's blend) and
   |β_ref,meas| ≤ |β_ref,today|. Not a line for `loop`, whose aim is today's.

**3.6d's measured board, a warning:** `lean-speed/tools/board.ts`'s closing with `perturbation` at the measured weights
(the same for both arms at zero ask), on 3.6d's open twins (55 bases), Prony ζ of Ω's response, medians per stance,
beside today's (−0.051 / −0.014 / −0.078). ζ ≤ 0 in a stance is named a risk; it decides nothing.

**If no arm passes:** stop, commit, push and hand back. **If one or both pass:** commit and push the study and the
gate's table, then pre-register Part 2 before any game run.

### 0.5 Signs, frames and times

The model's signs and state order (x = [φ, φ̇, θ, θ̇, r, β, θ_t, ω_u, δ, τ_a]); every reported angle and rate toward the
steer (−1 × the model's, as 3.6l); r is the board's yaw rate about its own normal in the model, ψ its trapezoidal integral;
times from the stick going full (x_k at k / 60 s). The picture runs at a constant speed on flat water.

### 0.6 The predictions (made before any design is read)

1. Some knots will be ill-conditioned (the inertias at their bound: tall's lowest bin has the board's roll and yaw inertia
   at 0; Compress's upper bins the body's and the legs'); I expect every design to be finite, with ‖K‖ within 0.5–2 × today's
   on most knots and some entries far off.
2. Check 1 passes at most points (an LQG on its own model with the delay predicted exactly keeps today's own-picture
   ζ of 0.5–0.7); check 2 passes (smaller gains on a board less lively than the one designed for).
3. Check 3 is where an arm fails: a balance that knows the board yaws the wrong way sooner and harder per ankle
   command will counter-steer less and lean no faster than today's on the same board in at least one stance. I expect
   no arm to pass (probability of at least one passing about 0.25).
4. The fitted aim asks for less slip than today's (the fitted slip scales are ×3–18 above 8.7 m/s in Compress), the
   same sign, and stays within the ankle and the twist.
5. The S0 warning: the measured design is better damped on S0 than today's (its gains expect a livelier board), ζ > 0
   in Compress and the tuck.
6. The turn nudges: the fitted picture's error ratio in turns is worse than its straight-ride 0.41–0.51 (the rail and
   the load change the board's answer), nearer 0.6–0.9 at the turn's middle and release, and best at entry.

### 0.7 The turn nudges (Part 1 item 5) and their reader

- **The runs:** 3.6d's probe (rebuilt here, §0 above), Canyon Big seeds 1–3, PERIODS 12, HOLD 5, TURN_AT 1, TURN_FOR 1,
  his address (`&cueLater=on&plantFloor=6` on the probe's OWNER), knobs off, `SCRIPTS` = `TWINS` =
  `<stance>:left,<stance>:right`, one process per seed and stance (none, compress, crouch), into
  `scratchpad/36m/nudge/big_s<seed>_<stance>.jsonl`. The riders read the water and never push it, so a script's rows do
  not depend on the other scripts in its process.
- **The sets:** 3.6d's `group()`, unchanged; open sets; kick speed (the `kbase` speed at the kick tick) ≥ 4 m/s.
  **The window is 3.6e's 1.0 s cut where a ride falls:** W = min(60, min over the set's three rows of
  min(lastA, lastT) − frame) ticks. A set is read if it is complete, passes 3.6d's `pre`, `held` and `mask` checks,
  W ≥ 15, and its linearity over m = 1 … W meets 3.6d's lines (e_sym ≤ 0.05, e₂ ≤ 0.10).
- **The pictures**, each at the kick tick's own speed, depth and rail, held there (3.6e's registered response,
  `openResp`): **today's** (`plantAt` his options, every multiplier 1) and **the fitted** (the chosen fit's set (c) of
  the bin of the kick speed, by that stance's script: `compress:*` Compress's, `crouch:*` the tuck's, `none:*` tall's).
  Beside, for the tuck, both pictures following the speed (`ltvResp`), as 3.6e scored its speed-following fit.
- **The error:** 3.6e's `predErr` over m = 1 … W, with σ the bin's frozen scales from the chosen fit's JSON.
- **The read:** per stance and kick time (entry 1.0, middle 1.5, release 2.0, after 2.5 s), both channels and both
  directions pooled (the channels and directions also apart): the sets, median e_today, median e_fit, the median ratio
  e_fit / e_today and the sets better. Beside, 3.6e's straight-ride held-out numbers (`heldout-q2.md`: Compress 0.514,
  the tuck 0.443 speed-following, tall 0.411), **and the same reader on 3.6e's straight held-out runs** (Big 4–5) as its
  control: with W = 60 on sets passing `pass60` it must give those three medians.
- It is reported and decides nothing.

### 0.8 Guards and amendments

Raw runs in `scratchpad/36m/`; tools in `tools/`, bundled with `npx rolldown … --format esm --platform node` into
`36m/bin/`. At most 8 game processes machine-wide. At 80 % of the 5-hour window, stop at a clean pushed commit. Later
changes to §0 go in only as dated amendments that fix a bug, each committed before the numbers it governs are read.
