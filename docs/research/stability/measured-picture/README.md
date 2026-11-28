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

### The order of the round (UTC, 2026-11-28)

| time | what | commit |
| --- | --- | --- |
| 19:37 | Vicente: "Yes, start 3.6m" (relayed in the brief) | `550cb6da` |
| 19:38–19:41 | the brief, `CLAUDE.md`, 3.6e's and 3.6l's READMEs and tools, the code read | — |
| 19:41:57–19:42:15 | the probe rebuilt; **the turn-nudge runs launched** (8 processes; the ninth queued) | — |
| **19:45:49** | **the pre-registration** (§0), before any design on the fitted picture | `f627af73` |
| 19:46–19:49 | the table, `measuredPlantAt`, `DesignWeights.picture`, the test (4 of 4); the identity control and the 408 designs (§1) | — |
| 19:49–19:51 | the controls 2–3 and the gate (§2–§3) | `9f78c292` (19:51:42) |
| about 19:52 | the coordinator: three more builders share the machine; at most 3 of my game processes from my next start. The nudge runner's queue stopped (its 8 runs left to finish; the ninth, seed 3 Crouch, started later by hand) | — |
| 19:52–19:55 | control 1 (3.6e's closures), the arm's closures beside check 1, the S0 warning, the nudge reader's control, a diagnostic | `e945fd14` (19:55:36) |
| 20:00:51 | the write-up of Part 1 | `dd742b15` |
| 20:14:58–20:26:46 | the eight nudge runs exit 0 (1 979–2 680 s each) | — |
| 20:25:56 | the ninth nudge run (seed 3, Crouch) starts; 20:27:33 the full report (`--jobs 2`) | — |
| 20:35:23 | the turn nudges first read (Compress and tall); the checks' breakdown added after it | `c3dae763` (20:36:12) |
| 20:59:45 | the ninth nudge run exits 0 (2 029 s); 21:00:21 all nine read | `0067230c` (21:01:16) |
| 21:01–21:06 | the Canyon byte check | — |
| 21:31:42 | the full report done (64.1 min): 0 regressions, 227 of 227 and 26 of 26 identical | this commit |

## 1. The answer

**The gate stops the round. Neither arm passes; nothing is built and nothing is served** (port 5177 keeps 3.6i's
`claude/turn-entry` `a1f22e33`). `loop` passes 0 of the 12 stance-and-speed points, `full` 0 of 12. And neither arm could
have been built as registered: **the measured design fails at 6 of the schedule's 408 knots** (9 m/s at the 0.195 m knot,
every rail), where the game's blend would reach it.

What the round found, on the models (the balance closed on a linear board at a constant speed on flat water; his
weights, the 0.1 s senses, the muscles and the limits unchanged; the bench's full-stick ask for 1 s):

1. **The fitted picture is not a board a balance can be designed on as it stands.** With 3.6e's multipliers, standing
   tall's lowest speed bin has the board's roll and yaw inertia at 0, so its fastest mode runs at 2·10⁷–1.4·10⁸ rad/s
   (today's picture: 64–116). Between standing tall and Compress at 9 m/s every inertia of the board and the body is at
   its bound, and the design there has a mode on the unit circle and gains up to 10¹⁹. Elsewhere the measured gains run
   from 0.05 to 129 times today's (‖K‖₂). Of the 408 designs 6 fail and 300 are ill-conditioned by the registered rule
   (§1 of `results/designs.md`).
2. **The measured design does not settle on today's picture** (check 2) at 10 of 12 points: its loop's least damping is
   −0.02 to −0.30 at rail 0 at 6–8 m/s standing tall and in Compress and at 6 m/s in the tuck, and −0.14 to −1 at the
   12° cap at 6–8 m/s in every stance (and in Compress at 9.5). It settles only at 9.5 m/s standing tall and in the tuck. **And today's design does not settle on the fitted picture** either: at 6–8 m/s in every stance its loop has a
   slow real divergence (0.16–1.63 /s), the body and the board leaning over together (`results/diag.md`). 3.6e's closure
   on simulated kicks did not see it, because Prony reads the 1.5–5 Hz band over 1.5 s.
3. **On the fitted board the measured design trades lean for wrong-way swing, as today's did on its own picture**
   (check 3, every point fails). In Compress at 6–8 m/s, rail 0, `loop` leans 36–59° by +0.5 s and `full` 27–48° at
   7–8 m/s, against today's 11–20° on the same board, but the nose swings out further first (the most negative yaw rate
   −15 to −31 deg/s against −8 to −10; the least heading −4.9 to −8.5° against −1.6 to −2.3°). Over the 24 cases, every
   case in which `loop` leans at least as fast turns further the wrong way (15 of 15), and of its 9 slower cases 8 turn
   the wrong way less; `full` has 2 cases of 18 that lean faster with no more wrong way (tall 6 m/s rail 0, the tuck
   6 m/s with the schedule's rail), each failing at the other rail. No point meets all three lines.
4. **The measured aim is not possible** (check 5, `full`, every point fails): for the full stick's lean the fitted
   board's steady turn asks the slip of the other sign from today's in Compress at every speed and in the tuck at 6–8 m/s,
   the ankle past its range (to 0.81 rad, against 0.25) at 10 of 16 Compress and tuck cases, and the feet past their
   bound standing tall at rail 0 at every speed (1.02–1.46 × the bound). At Compress 6 m/s rail 0 it is a turn the other
   way (−223 deg/s for a 39° lean).
5. **On the measured board (S0) the measured design is better damped than today's**, Prony ζ +0.031 / +0.231 / +0.095
   (Compress / tuck / tall) against −0.051 / −0.014 / −0.078. No risk is named. It decides nothing.

## 2. Part 1 items 1–2: the picture in `src`, the identity control and the designs

- **In `src`** (`src/physics/measuredPicture.ts`, `measuredPlantAt` and `DesignWeights.picture` in `predictiveBalance.ts`;
  `measuredPicture.test.ts`, 4 of 4): the table is 3.6e's set (c), entry for entry from the three JSONs. No default, no
  address and no switch sets `picture`, so the game never reads it; `scheduledDesign`'s shipped call and its cache key
  are untouched when it is absent.
- **The identity control** (`tools/designs.ts`, `results/designs.md` §1): with every multiplier 1, **408 of 408** designs
  equal `scheduledDesign` with his weights, max |Δ| = 0 over Φ, Γ, K, L, Φᴺ, the predictor's terms, Φe, Γe, Ce and C; and
  the measured plant equals 3.6e's `buildPlant` with the same multipliers at the 12 points at rail 0 and 12°, max |Δ| = 0
  over A and B.
- **The designs** (his weights on the measured plant at every knot; `results/designs.md` §2, `designs.json`):

  | | result |
  | --- | --- |
  | failed (non-finite, or the LQR or the filter loop on its own plant with \|z\| ≥ 1) | **6 of 408**: 9 m/s × 0.195 m at all six rails. All four inertias (board roll and yaw, body, legs) are at their bound there (tall's lowest bin and Compress's middle bin, interpolated in log); the LQR loop's \|z\| is 1.000, ‖K‖₂ 4·10² to 1.6·10¹⁹. Finite, so the game's blend would not produce NaN, but any depth between 0.195 and 0.30 m at 8.5–9.5 m/s gives those gains a weight above 0 |
  | ill-conditioned (Riccati residual > 10⁻⁶, \|λ\|max > 10 × today's, or a multiplier at its bound) | 300 of 408 (every tall, 0.195 and Compress knot: a multiplier at its bound; at depth 0 and 0.195 below 9 m/s also \|λ\|max 8·10⁶–1.4·10⁸ rad/s against 64–120). None of the tuck's 102 |
  | Riccati residuals | control ≤ 2·10⁻¹³, filter ≤ 1.3·10⁻¹² (today's ≤ 1.2·10⁻¹⁵): the solutions are accurate where they exist |
  | ‖K‖₂, measured / today's | tall 0.23–20; 0.195 m 0.19–129; Compress 0.05–118; the tuck 0.08–23 |

- **The gains beside today's at the 12 points** (`results/designs.md` §3, rail 0 and the 12° cap). The measured design
  balances through a different channel:
  - Compress at 6–8 m/s, rail 0: the ankle's gain on the board's roll φ **changes sign** (+0.62 to +0.98 against
    −0.58 to −0.61 rad/rad), its gain on the body's bank θ falls to 0.11–0.32 (0.84–0.98), and its gain on the slip β
    changes sign and grows sevenfold (−2.5 to −2.8 against +0.36 to +0.41). The twist's gain on the slip changes sign
    and is 2–3 times larger (+241 to +785 N·m/rad against −132 to −303).
  - The tuck: the slip gains change sign likewise (ankle −0.5 to −4.9, twist +333 to +1 631 at 6–9.5 m/s, rail 0 and 12°).
  - Standing tall is the nearest to today's (ankle on φ −0.41 to −1.33 against −0.44 to −0.67; on θ 0.85–2.00 against
    0.72–2.07; ‖K‖ 0.68–1.41 times).
  - The slip's scales are the fit's least certain numbers (3.6e §3.1: 15 of Compress's 36 water-scale intervals cross 0).

## 3. Part 1 items 3–4: the controls and the gate

### 3.1 The controls (all reproduced exactly)

| control | result |
| --- | --- |
| 1. 3.6e's Q3 closures (`board-fit/closures.ts`, unchanged, rebuilt here; 36d's twins and 36e's held-out; set (c)) | **byte-identical** to 3.6e's `q3-lti-c.md` / `.json` and `q3-ltv-c.md` / `.json` (`results/closures-control.txt`): today's design on the fitted picture, speed-following, Prony ζ Compress 0.072, tall 0.127 (registered fit), the tuck 0.083 (speed-following fit) |
| 2. 3.6l's harness on today's picture | `check.ts` rebuilt here: the replica equals `PredictiveController.tick` (48 runs × 600 ticks, max \|Δ\| 0), `designOf` equals `design` (24, max \|Δ\| 0), 3.6j's rows reproduced (`results/check.txt`, identical to 3.6l's). Today's balance on today's picture at the 24 cases: every measure equal to 3.6l's stored `cand.json` rows, max \|Δ\| = 0, the loop's ζ max \|Δ\| = 0 |
| 3. the separate-board runner (`tools/m.ts` `runOn`) | with today's picture as the board, equal to 3.6l's `run`: 24 cases × 601 states, max \|Δx\| = 0 |
| the nudge reader on 3.6e's straight held-out runs (§0.7's control) | Compress 0.514 (24 of 24 better), the tuck 0.443 following the speed (24 of 24), tall 0.411 (30 of 31): 3.6e's `heldout-q2.md`, to the digit (`results/nudges-control.md`) |

### 3.2 The gate, per arm, stance and speed (`results/gate.md`, `gate.json`)

*Checks 1–2: `leastDamping` of `closedLoop` with the 0.1 s line (6 ticks), rail 0 / the 12° cap. Checks 3–4: the bench's
ask on the fitted board, rail 0 and the schedule's rail, 600 ticks, against today's balance on the same board; deg and
deg/s toward the steer; times from the stick going full. Check 5: the measured blend's 'tan' steady turn for the full
stick's lean.*

| stance, speed | 1 ζ on the fitted board (rail 0 / cap) | 2 ζ on today's board | 3 θ(+0.5 s) today's / loop / full, rail 0 | 3 most negative r, 0–0.5 s, rail 0 | 4 fails (loop; full) | 5 (full) | loop | full |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tall 6 | 0.673 / 0.507 | **−0.032 / −0.136** | 12.1 / 18.9 / 15.6 | −17.2 / −29.2 / −13.3 | — | **no**: feet 1.27; slip sign | no (2, 3) | no (2, 3, 5) |
| tall 7 | 0.674 / 0.511 | **−0.016 / −0.699** | 13.6 / 22.2 / 16.6 | −15.8 / −28.2 / −18.4 | — | **no**: feet 1.46 | no (2, 3) | no (2, 3, 5) |
| tall 8 | 0.685 / **−1.000** | **−0.077 / −1.000** | 14.1 / 22.2 / 18.1 | −18.0 / −27.9 / −21.9 | — | **no**: feet 1.37; slip sign | no (1, 2, 3) | no (1, 2, 3, 5) |
| tall 9.5 | 0.688 / 0.454 | 0.243 / 0.125 | 15.9 / 13.1 / 15.9 | −19.1 / −13.3 / −15.6 | —; feet | **no**: feet 1.02 | no (3) | no (3, 4, 5) |
| Compress 6 | 0.650 / 0.514 | **−0.054 / −0.732** | 19.6 / 58.5 / −42.3 | −8.4 / −29.4 / −30.8 | ankle, twist, feet; the same | **no**: ankle 0.69, feet 4.39, slip sign | no (2, 3, 4) | no (2, 3, 4, 5) |
| Compress 7 | 0.669 / 0.504 | **−0.141 / −0.619** | 14.5 / 40.6 / 47.7 | −10.2 / −21.9 / −29.5 | ankle, twist; the same | **no**: ankle 0.81, feet 1.85, slip sign | no (2, 3, 4) | no (2, 3, 4, 5) |
| Compress 8 | 0.672 / 0.494 | **−0.300 / −0.836** | 11.3 / 36.0 / 26.7 | −10.0 / −19.9 / −15.4 | ankle, feet; the same | **no**: ankle 0.39, slip sign | no (2, 3, 4) | no (2, 3, 4, 5) |
| Compress 9.5 | 0.679 / 0.369 | **0.110 / −0.531** | 16.5 / 19.9 / 18.4 | −16.8 / −15.9 / −15.0 | — | **no**: ankle 0.32, slip sign | no (2, 3) | no (2, 3, 5) |
| tuck 6 | 0.655 / **0.297** | **−0.083 / −1.000** | 10.1 / 36.2 / 17.6 | −6.2 / −32.1 / −18.1 | — | **no**: ankle 0.52, slip sign | no (1, 2, 3) | no (1, 2, 3, 5) |
| tuck 7 | 0.668 / 0.382 | **0.191 / −1.000** | 12.8 / 26.8 / 18.3 | −11.0 / −21.3 / −13.8 | ankle; ankle | **no**: ankle 0.58, slip sign | no (2, 3, 4) | no (2, 3, 4, 5) |
| tuck 8 | 0.650 / 0.407 | **0.016 / −1.000** | 11.0 / 19.7 / 19.2 | −11.3 / −14.5 / −12.4 | ankle; ankle | **no**: ankle 0.57, slip sign | no (2, 3, 4) | no (2, 3, 4, 5) |
| tuck 9.5 | 0.472 / 0.474 | 0.184 / 0.169 | 18.2 / 23.4 / 20.8 | −11.5 / −9.9 / −9.5 | feet; — | **no**: slip size, feet 1.65 | no (3, 4) | no (3, 5) |

**Per check, points failing (of 12):** `loop` — 1: 2, 2: 10, 3: 12, 4: 6; `full` — 1: 2, 2: 10, 3: 12, 4: 6, 5: 12.

**Beside check 1, 3.6e's closure on simulated kicks with the measured design** (`tools/closuresArm.ts`: 3.6e's
`closures.ts` with the measured perturbation map; the same pooled closed sets of Big 1–5; the chosen fit's plant,
following the speed; Prony on Ω over 1.5 s): ζ **0.336** Compress (91 sets), **0.419** the tuck (80), **0.292** tall (115),
against today's design's 0.072, 0.083 and 0.127 and the closed twins' (the game's) 0.033, 0.054 and 0.057; the
frequency 3.00, 2.79 and 2.55 Hz against the twins' 2.54, 2.73 and 2.24 (`results/closures-arm-*.md`). On its own
fitted picture, in that band, the measured design damps the swing about four times as well as today's does there.

### 3.3 Why each arm fails

- **Both, check 2 (10 points):** the gains that damp the fitted board do not hold today's picture. The two pictures
  disagree so much at 6–8 m/s (the board's inertias at 0, the slip's and the roll rate's water terms scaled up to ×226
  and several of the other sign) that each picture's design destabilises the other's board, at rail 0: today's design on
  the fitted board diverges slowly (a real mode, |z| 1.003–1.028, the body and the board going over together); the
  measured design on today's board rings out (|z| 1.0006–1.016 at 0.3–1.1 Hz) (`results/diag.md`). A balance that only works on one of
  two pictures that each predict half the board is a bet on that picture.
- **Both, check 3 (12 points):** on the fitted board the measured design leans faster than today's in most Compress and
  tuck cases (by up to 39° at +0.5 s), and those cases turn the nose further the wrong way first (the yaw rate up to
  26 deg/s more negative, the heading up to 9° further out); where it turns the wrong way less (most cases with the
  schedule's rail standing tall and in the tuck, standing tall at 9.5 m/s rail 0) it leans slower. `loop`: 15 of 15
  faster cases worse, 8 of 9 slower cases better. That is 3.6l's trade again, now on the fitted board.
- **Both, check 1 (2 points):** the loop at the 12° cap is unstable standing tall at 8 m/s (|z| 1.003) and short of 0.3
  in the tuck at 6 m/s (0.297).
- **Both, check 4 (6 points):** in Compress at 6–8 m/s and the tuck at 7–8 m/s the measured design holds the ankle at its
  range far more often (Compress 6 m/s rail 0: 556 of 600 ticks against today's 297) and in Compress 6–7 m/s the twist at
  its clamp (416–539 ticks); in Compress at 6–8 m/s neither arm's run settles in 10 s (nor does today's).
- **`full`, check 5 (12 points):** the fitted board's steady turn for the full stick is not one the body can hold: the
  slip of the other sign from today's in Compress and the tuck at 6–8 m/s (0.5–21° the other way), the ankle past
  0.25 rad at 10 of 16 Compress and tuck cases, the feet past their bound standing tall at rail 0 (1.02–1.46×; today's
  aim 0.31–1.07×) and in Compress at 6–7 m/s (1.85–4.4×).
- **Neither could be built:** the 6 failed knots (§2), by §0.2's rule.

### 3.4 The measured board (S0), a warning (`results/board-s0.md`)

*55 bases of 3.6d's open twins (Big 1–3) whose open ankle and twist sets pass at 1.5 s; a unit kick on either channel;
the design frozen at the kick tick; Prony's ζ of Ω's response; medians.* Today's design: −0.051 (Compress, 40) / −0.014
(tuck, 42) / −0.078 (tall, 28), 3.6d's and 3.6l's to the digit. The measured design (both arms): **+0.031 / +0.231 /
+0.095**. ζ > 0 in every stance, so no risk is named. 7 of the 55 bases sit where the blend reaches the failed knots
with a weight above 0. It decides nothing (S0 matched the game in 2 of 38 sets).

## 4. Part 1 item 5: the turn nudges (reported; deciding nothing)

*3.6d's probe rebuilt here; Canyon Big seeds 1–3, PERIODS 12, his address, knobs off; `none|compress|crouch:left|right`,
each with its 50 twins; the steer from tS 1.0 for 1.0 s, so the kicks fall at the turn's entry (1.0 s), middle (1.5 s),
release (2.0 s) and after it (2.5 s). Nine processes, 19:41:57–20:59:45 UTC (each 33–45 min). Read by `tools/nudges.ts`
(§0.7), first opened 20:35:23 (Compress and tall, their three seeds complete) and 21:00:21 (all nine files; Compress's
and tall's tables unchanged). `results/nudges-turns.md`, `nudges-turns.json`. e is 3.6e's `predErr` over the eight
mechanical states, each picture at the kick tick's own speed, depth and rail, held there.*

**Only 28 of 610 open sets can be read, because the ankle is at its limits in the turn.** Of the open sets at or above
4 m/s, a clamp is met on a substep (3.6d's `mask` check) in 415 (68 %): the ankle's rest at its room (in 6–38 sets per
stance and kick time), past the hip's share (5–44), the controller's own clamp (6–38), the twist past its range (4–38).
So at the turn's entry and middle the board's answer to a nudge is not the linear one any picture predicts, by 3.6d's
own rule. A further 108 are below 4 m/s; 6 have windows under 15 ticks; 31 fail the linearity lines.

| stance (sets read) | entry 1.0 s: sets, median e_fit / e_today, fitted better | middle 1.5 s | release 2.0 s | after 2.5 s | straight rides (3.6e held-out, Big 4–5) |
| --- | --- | --- | --- | --- | --- |
| Compress (10) | 0 | 0 | 7: **1.94**, 0 of 7 | 3: **1.16**, 0 of 3 | 0.514, 24 of 24 |
| the tuck (16) | 6: **0.64**, 6 of 6 (following the speed 0.66) | 5: **1 935**, 0 of 5 | 4: **40 681**, 0 of 4 | 1: 2.87, 0 of 1 | 0.443 following the speed, 24 of 24 |
| standing tall (2) | 0 | 0 | 0 | 2: 1.11, 1 of 2 | 0.411, 30 of 31 |

- **Off the rail the fit holds; on the rail it does not.** The only sets read at the turn's entry are the tuck's six,
  kicked at a rail of 0.2° before the schedule's rail builds: there the fitted picture predicts better than today's in
  6 of 6 (0.64), as on straight rides. Every other set read was kicked on the schedule's rail at its 12° cap (11.3° for
  three), and there the fitted picture is worse than today's in 21 of 22: Compress 1.09–3.16 (all 10), tall 0.88 and
  1.34, the tuck 2.9 to 5·10⁴.
- **The tuck's lowest bin is unstable on the rail.** The tuck's sets on the rail at 4.1–5.5 m/s (bin [4, 8.5)) give
  fitted responses that grow by three to four orders of magnitude within the 1.0 s window: the multipliers fitted on
  straight rides, applied to the rail's corrected derivatives at 12°, make that board diverge. Today's picture stays at
  e 0.9–1.7 there.
- **The sets that can be read are biased** toward the rides least at their limits (slower, or after the turn); they say
  little about the turn's apex, which is where the twist and the ankle bind.
- Codex's caution (check the response with load and rail near the turn's entry, apex and release) is borne out: the
  straight-ride fit does not carry onto the rail, and the apex cannot be read with linear nudges at all.

## 5. My predictions (§0.6) against the results

| prediction | result |
| --- | --- |
| 1. some knots ill-conditioned; every design finite, ‖K‖ within 0.5–2× today's on most | **partly**: every design is finite, but 6 fail (a mode on the unit circle, ‖K‖ to 10¹⁹) and the ratio runs 0.05–129; 300 of 408 are ill-conditioned by the rule |
| 2. check 1 passes at most points; check 2 passes | check 1 **right** (10 of 12); check 2 **wrong** (fails at 10 of 12: the measured gains destabilise today's picture) |
| 3. check 3 is where an arm fails, the measured design leaning no faster; no arm passes (p ≈ 0.25 of one passing) | **right that nothing passes and that check 3 fails everywhere; wrong on the mechanism**: in Compress and the tuck the measured design leans faster on the fitted board and fails on the wrong-way swing |
| 4. the fitted aim asks less slip of the same sign, within the ankle and the twist | **wrong**: the other sign in Compress and the tuck (6–8 m/s), the ankle past its range at 10 of 16 cases, the feet past their bound standing tall (the twist's aim is 0, as today's) |
| 5. S0: the measured design better damped than today's, ζ > 0 in Compress and the tuck | **right** (+0.031 and +0.231; tall +0.095) |
| 6. the turn nudges: the ratio worse than straight, 0.6–0.9 at the middle and release, best at entry | **right in direction, wrong in size**: best at entry (the tuck 0.64), but on the rail the fitted picture is worse than today's (Compress 1.2–1.9, the tuck 10³–10⁴), and the entry and middle are mostly unreadable (a clamp met in 68 % of sets) |

## 6. For Vicente

You chose to rebuild the balance on the picture of the board that round 3.6e fitted to how the real board answers
small nudges. We built that balance and tested it on the models first, as agreed, before touching the game.

- **It is not ready to ride, so nothing changed in your game.** Both versions failed the test we set in advance, at all
  twelve stance-and-speed checkpoints.
- **The fitted picture is not a real board.** To match the nudges, the fit made some parts of the board weigh nothing
  (the board's own roll and spin standing tall at slow speeds; the body's and the legs' at higher speeds in Compress).
  A balance built on that has absurd reflexes in places: at one point in the speed table its gains are tens of
  millions of billions of times today's. The game would reach those points.
- **The two pictures do not agree, and each balance only works on its own.** Today's balance falls slowly on the fitted
  board, and the new balance wobbles out on today's picture. Since each picture only predicts about half of what the
  real board does, betting the balance on either one is risky.
- **The turn would not get better either.** On the fitted board the new balance does lean in faster in Compress and
  Crouch — two to three times — but the nose swings the wrong way harder first, which is the nudge you don't want. Where
  it swings less, it leans slower. It is the same trade-off 3.6l found on today's picture.
- **Its idea of a finished turn is impossible for your body.** For a full-stick lean it asks for the board to slide the
  other way, the ankle to bend three times past its range, or the feet to push harder than they can.
- **The fitted picture is a straight-riding picture.** We also nudged the bots during their turns. Before the rail is
  set, the fitted picture predicts the board better than today's; once the board is on its rail it predicts worse, and
  in Crouch at low speed it blows up. In the middle of the turn your ankle and hips are mostly at their limits, so no
  simple picture can be checked there at all.
- **One good sign:** on the board's measured response the new balance calmed the swing in all three stances, where
  today's lets it grow. That test has matched the game rarely, so it is a hint, not a result.

**What this means for the next step (your call):** the fitted numbers cannot carry a balance as they stand. The brief's
next step for this case is the physical refit (3.6n, already started on your word): all five seeds, its numbers kept
physical, tested on fresh seeds — and a balance designed on it should be checked on both pictures, as here.

## 7. Findings for the coordinator

1. **The gate's decision: no arm passes** (`loop` 0 of 12, `full` 0 of 12; `results/gate.md`). And by §0.2's rule
   neither could be built: 6 of 408 measured designs fail (9 m/s × 0.195 m, every rail). The round stops at Part 1.
2. **The fitted picture is a poor plant for design.** Inertias at their bound give modes at 10⁷–10⁸ rad/s standing tall
   below 9.2 m/s and a loss of stabilisability at 9 m/s × 0.195 m (all four inertias at 0 after the log interpolation);
   the Riccati solutions are accurate (residual ≤ 1.3·10⁻¹²), so this is the plant, not the numerics. Anyone designing
   on 3.6e's fits (3.6o) meets the same knots; holding the bound parameters at a floor, or another depth rule, would
   need pre-registering.
3. **Mutual instability.** Today's design on the fitted board has a slow real divergence at 6–8 m/s in every stance
   (|z| 1.003–1.028 at rail 0; the body and the board going over together), which 3.6e's Prony closure (1.5–5 Hz,
   1.5 s) could not show; the measured design on today's board rings out at 0.3–1.1 Hz. The fitted picture's "ζ ≈ 0.07
   like the game" (3.6e Q3) is the in-band ring only.
4. **The measured design's gains** turn on the slip: the ankle's and the twist's slip gains change sign and grow 2–7×
   in Compress and the tuck, and the ankle's roll gain changes sign in Compress. The slip's fitted scales are the fit's
   least certain (3.6e §3.1).
5. **On the fitted board, the lean–wrong-way trade of 3.6l holds**: 15 of 15 faster `loop` cases turn further the wrong
   way, 8 of 9 slower ones less.
6. **S0:** the measured design is damped (+0.03 / +0.23 / +0.10) where today's is not (−0.05 / −0.01 / −0.08). On 3.6e's
   simulated kicks on the fitted board it damps the in-band swing at 0.29–0.42 against today's 0.07–0.13. Both are
   closures of a picture the gate does not trust; neither decides.
7. **`src`:** the table, `measuredPlantAt` and `DesignWeights.picture` stay in `src` as the brief's Part 1 permits; no
   default, address or switch reads them, so the game is unchanged (§9). No switch was added. If the coordinator prefers
   `src` untouched by a round that stopped at the gate, the three files revert cleanly (`git diff 550cb6da -- src`).

8. **The turn nudges** (§4): 28 of 610 open sets readable (a clamp met in 68 %: the ankle at its room, past the
   hip's share, the controller's clamp, the twist past its range). Off the rail (the tuck at entry, rail 0.2°) the fit
   holds (0.64, 6 of 6); on the rail (11.3–12°) it is worse than today's in 21 of 22 sets, and the tuck's lowest bin
   diverges on the rail (10³–10⁴). "Every rail takes the same multipliers" is wrong for that bin, and a refit (3.6n)
   needs rail and load in its data, as Codex said.

### The edits How the Surfer Moves needs (for the coordinator, on `claude/ride-everything`)

No function, line or switch in the chain changed: the walk from the pad to the board stands. The options change:
- **"Recommended next — B. Fix the balance's picture of the board"** → **"Tested in 3.6m: failed (the gate)"**, with a
  "What 3.6m found" block:
  - a balance designed on 3.6e's fitted picture (his weights, senses, muscles and limits unchanged) failed every one of
    the 12 stance-and-speed checks, in both versions (the aim kept, and the aim from the fitted picture too);
  - the fitted picture puts some inertias at 0, so in places the design has no stable answer (6 of 408 table points
    fail; gains up to 10¹⁹ at 9 m/s between standing tall and Compress);
  - the new balance does not settle on today's picture (10 of 12 points), and today's balance falls slowly on the fitted
    one (6–8 m/s, every stance);
  - on the fitted board it leans in faster in Compress and Crouch but swings the nose the wrong way harder first, the
    same trade as 3.6l;
  - its finished turn asks for slip of the other sign, the ankle past its range or the feet past their bound;
  - a hint: on the board's measured response (S0) its swing is damped (+0.03 / +0.23 / +0.10 against −0.05 / −0.01 /
    −0.08).
  - nudged in the bots' turns, the fitted picture beats today's only before the rail is set; on the rail it is worse in
    21 of 22 readable nudges, and most nudges in the turn cannot be read because the ankle and the twist are at their
    limits.
- **The B card's "Risk"** ("That model still left about half the error") → add: "and its numbers are not physical: 3.6m
  found a balance cannot be designed on them as they stand".
- **The closing paragraph** ("The coordinator recommends B next. It waits for your word.") → "3.6m tested B on the
  models: it failed the gate and nothing was built. 3.6n (the physical refit), 3.6o (gains chosen on the measured board)
  and 3.6p (the falls after the steer) are running."
- **The 6a–6c section** (the picture), a note: `src` now carries 3.6e's fitted multipliers (`measuredPicture.ts`) and a
  weights field `picture: 'measured'` that no switch or address reads.
- **The "Updated" line:** add 3.6m's result with this branch's head.

The stability README and its baselines do not change (§9).

## 8. What I could not settle

- **Whether a design on a cleaned-up fitted picture would pass.** The registered picture takes 3.6e's multipliers as they
  are, bounds included. A floor on the bound inertias, or a different depth rule at 0.195 m, might remove the failed
  knots and the 10⁸ rad/s modes; that is a new registration, not an amendment, and it changes the picture the fit
  measured.
- **Which picture is nearer the game at the turn's apex.** The turn nudges (§4) can read only 28 of 610 sets, because the
  ankle and the twist are at their limits there; the apex needs a nonlinear read (or nudges sized to stay off the
  clamps), not 3.6d's linear one.
- **The slow divergence of today's design on the fitted board** is a property of the fitted picture; the game's closed
  twins show no such divergence over 1.5 s (3.6e Q3's envelope ratio 0.91 in Compress), so it is more evidence that the
  fitted picture is wrong at low frequency, not that the game hides one.

## 9. `src` with the field unread: the switch-off identity

*`src` changed (the table, `measuredPlantAt`, the weights field and their test; `git diff 550cb6da --stat -- src`: 3
files, +200 −1); nothing in the game sets `picture`. No switch was added, so "switch off" is the game itself.*

| check | result |
| --- | --- |
| `npx tsc -b` | clean |
| the gain lock, `npx vitest run src/physics/stabilityGains` (its file untouched) | **5 of 5** |
| `npx vitest run src/physics/measuredPicture` | 4 of 4 (the table equals 3.6e's JSONs; every multiplier 1 gives the shipped plant and designs; `scheduledDesign` reads the field only when set) |
| `npx vitest run src/physics/predictiveBalance` | 45 of 45 |
| the full stability report, `npm run report:stability -- --mode full --jobs 2` (the coordinator's cap: at most 3 of my game processes; the quick report's 26 test-wave rides are its first part), 20:27:33–21:31:42 UTC, 64.1 min, 227 rides from 33 processes, build `&cueLater=on&plantFloor=6` | exit 0, **Regressions: 0, Improvements: 0**; the groups' balance falls 11 / 13 / 14 / 77 equal the baseline's; **227 of 227 ride lines identical** to `baseline-full.json` and **26 of 26** test-wave lines to `baseline-quick.json`, compared line by line as JSON (`tools/same.py`; `results/report-full.md`) |
| the Canyon byte check (`m1-cpu-bench.ts`, prelude `?canyonWaves=true`, `--spot canyon --steps 3600`, fresh state, 21:01–21:06 UTC) | snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`: **identical** (`results/byte-check.txt`) |

The stability README and the baselines are unchanged; the gain lock's file is untouched.

## 10. Where everything is

- **Tools** (`tools/`; bundle with `npx rolldown <file> -o <s>/<name>.mjs --format esm --platform node`, and for the ones
  that read run files prepend `globalThis.location = { search: '' };`):
  - `m.ts` — the harness: 3.6l's picture with the board separate (`runOn`), the arms (`arm('loop' | 'full')`), the twist
    clamp's count;
  - `designs.ts` — the identity control, the 408 designs, the gains (`results/designs.md`, `designs.json`);
  - `gate.ts <36l cand.json> <out>` — controls 2–3 and the gate (`results/gate.md`, `gate.json`);
  - `closuresArm.ts` — 3.6e's closures with the measured design (`results/closures-arm-*.md`); control 1 is 3.6e's
    `board-fit/closures.ts` itself (`results/closures-control.txt`);
  - `boardS0.ts <36d twins>` — the S0 warning (`results/board-s0.md`);
  - `diag.ts` — the boards' slow modes and the crossings' worst modes (`results/diag.md`);
  - `nudges.ts <runs> <board-fit/results> <out> [--control]` — the turn nudges (`results/nudges*.md`);
  - `nudge-run.sh` — the nudge runs; `same.py` — a report's ride lines against the baselines.
- **Raw runs** (session scratchpad,
  `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad/36m/`):
  `nudge/` (the turn-nudge runs), `rep-full/` (the full report), `byte/`, `p1/`, `clo/`, `nud/`, `bin/` (the bundles;
  `response-probe.mjs` sha1 `9f1c4b35…`).

## 11. The coordinator's review (Claude Opus 5.5, 2026-11-28, about 21:35 UTC)

*Checked with the coordinator's own runs:*
- this round's turn-nudge reader, rebuilt from `0067230c`, on this round's runs;
- a script that calls `src`'s `design` and `closedLoop` directly on 3.6e's `buildPlant` at the exact points, with no blend.

*The rows are in the coordinator's scratchpad, `review36m/`.*

### Confirmed

- **The branch and the order.**
  - `1dc9a622` is on the remote.
  - The pre-registration `f627af73` comes before every design on the fitted picture.
  - The turn-nudge runs were launched before it, and §0 states that no row was opened before it.
- **The `src` change is confined.**
  - It is three files.
  - Only `scheduledDesign` reads `DesignWeights.picture`, and no address sets it.
  - The full report with no switch has 0 regressions and 227 of 227 rides identical (26 of 26 on the test wave).
- **The turn nudges, reproduced exactly with this round's reader:**
  - Compress: 1.938 at release, 1.161 after.
  - The tuck at entry: 0.638, better on 6 of 6.
  - The tuck in the middle and at release: about 1.9 × 10³ and 4.1 × 10⁴.
  - Standing tall: 1.109.
- **The diagnostic, confirmed at the exact points.** This is 3.6e's chosen fit against today's design, at 6–8 m/s.
  - The fit's design is damped 0.59–0.69 on its own picture, at rail 0 and 12°.
  - On today's picture it is unstable at rail 0 in Compress and standing tall (|z| 1.001–1.016), and at 12° in every stance.
  - Today's design on the fit is unstable at rail 0 in Compress, standing tall and the tuck at 6 m/s (|z| 1.003–1.026).

### Added by the coordinator

1. **3.6e's fit is contradicted by the game's own straight rides.**
   - On the fit, today's balance diverges riding straight at 6–8 m/s, its unstable mode growing by up to 2.6 % a tick: doubling in about 0.45 s.
   - In the game the same balance only rings lightly on straight rides: damping 0.033 on Compress's closed twins. Just 2 of 36 straight deep rides fall.
   - 3.6n's physical refit gets this right: on it, today's design at rail 0 is damped 0.07–0.25, except Compress at 9.5 m/s.
2. **3.6n's physical refit fails on the rail too.** Scored by this round's reader on the same 28 readable sets, with R1's multipliers in 3.6e's slots and 3.6e's σ:

   | stance | where | R1's error ÷ today's | sets where R1 is better |
   | --- | --- | --- | --- |
   | Compress | on the rail | 1.742 (8.89 at release) | 0 of 10 |
   | the tuck | entry, rail 0.2° | 0.601 | 6 of 6 |
   | the tuck | on the rail | 2.25 in the middle, 8.39 at release | 0 of 10 |
   | standing tall | at 11.3° | 0.699 | 2 of 2 |

   - **So on the rail R1 is worse than today's picture in 20 of 22 sets,** and 3.6e's fit in 21 of 22.
   - Both fits hold only off the rail. Both carry their rail-0 multipliers to every rail, and that is what fails.
   - So 3.6n's reading that R1 gives the game's lean at the schedule's rail is not supported there; see 3.6n's README §10.
3. **The readable turn sets are few and not a random sample:** 28 of 610, because 68 % meet a clamp. The direction is the same in both fits and every stance but standing tall.

### Verdict

- **The gate's verdict stands:** 0 of 12 for both arms, and the 6 failed knots alone would have stopped the build.
- **No fitted picture yet holds on the rail,** and no design on a fitted picture yet passes.
- **The coordinator's next step, under rule 8:** measure the board on the rail, with nudges small enough to stay off the clamps. Refit 3.6n's bounded structure there, with multipliers that may change with the rail, before any further design.
- **The `src` change stays on this branch.** It is not merged, and its `DesignWeights.picture` is the place a rail-fitted picture would go.

— Claude (*coordinator, surfer track*), 2026-11-28
