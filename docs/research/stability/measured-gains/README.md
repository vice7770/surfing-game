# 3.6o: gains chosen on the measured board

*Surfer-track builder, Claude Opus 5.5, high effort, 2026-11-28. Branch `claude/measured-gains`, from `87b7489b` (the
brief, on `claude/lean-speed` `7c1f4198`). `BRIEF.md` in this folder is the authority for scope, the gate and the lines.*

## 0. Pre-registration of Part 1: the search and the gate (committed before any candidate's number is read)

**What had been read when this was written.** The brief; 3.6m's brief (`origin/claude/measured-picture`); 3.6l's README
and tools (`lean-speed/tools/lib.ts`, `evalLib.ts`, `cand.ts`, `board.ts`); 3.6e's `fitLib.ts`, `closures.ts`,
`results/final/fit-summary.md`, `results/final/q3-lti-c.md` and the fit JSON; `predictiveBalance.ts` (`design`, `dlqr`,
`closedLoop`, `leastDamping`, `scheduledDesign`, `DEFAULT_WEIGHTS`, the controller's slots).

**What had been run.** Only the controls (`tools/check.ts` → `results/check.txt`; `tools/openloop.ts` →
`results/openloop.md`), all on today's gains. No candidate has been evaluated.

### 0.1 The controls (today's gains only)

- **The gain path** (`glib.ts`): a candidate's design is today's design at each knot (his address: `DEFAULT_WEIGHTS` +
  `riderBody: 'two'`, `plantFloor: 6`) with only its LQR gain K replaced, `dlqr` on the same Φ, Γ with Q = diag(1 /
  stateScale²) · h and R = ρ h / commandScale², exactly as `design()` builds them. The filter, the predictor, Φ, Γ and
  the aim do not depend on `stateScale` or ρ, so they are today's. With today's weights: identical to
  `scheduledDesign(·, HIS)` at 96 knots, max |Δ| 0 over Φ, Γ, K, Φe, Γe, L, Φ^N.
- **The fitted picture** (3.6e set (c)): the registered fit for Compress and standing tall, the speed-following fit for
  the tuck, as 3.6m uses them. At 6, 7 and 8 m/s every stance takes its bin 1; at 9.5 m/s its bin 2. Every rail takes
  the same multipliers; between rail knots (12° lies between 10° and 15°) the plant is blended with the controller's own
  rail weights. With every multiplier 1, `buildPlant` equals his plant bit for bit (max |Δ| 0).
- **The harness**: `runOn` with today's picture and today's gains equals 3.6l's `run` with the shipped controller, max
  |Δ| 0 over 24 runs. **S0**: today's gains give ζ −0.051 / −0.014 / −0.078 (Compress / tuck / tall, 55 bases) and A2's
  +0.279 / +0.230 / +0.169, both 3.6l's to the digit.
- **What the controls show about check 1** (stated now because it shapes the search): today's gains closed on the
  fitted picture (`closedLoop`, 6 ticks) are **not stable in 16 of the 24 cases**: a real unstable mode (ζ read as −1,
  |z| up to 1.0275 a tick, 1.6 /s) in 11 — tall 6 (rail 0), 7 and 8 (both rails), Compress 6 (rail 0), 7 and 8 (both
  rails), the tuck 6 (rail 0) — and a growing oscillation in 5 (Compress 6 and 9.5, the tuck 6, 7 and 8, all at 12°;
  the tuck's fitted plant is itself open-loop unstable at 12°, |z| 1.107 at 6 m/s, an oscillation). In the other 8,
  today's least damping on the fitted picture is 0.063–0.174. The fitted bins were fitted on straight rides over 1.0 s,
  so neither a slow real mode nor the 12° plant was well constrained by data; the gate is read as written all the same.
  The bench's runs with today's gains on the fitted picture diverge at tall 6 and 7 and Compress 6.

### 0.2 The search

- **What changes:** per stance, nine log-multipliers ℓ on his address's `stateScale[0..7]` and ρ, each within
  [−ln 8, ln 8]. **Three sets** (standing tall, Compress, the tuck), one per stance. At the depth knots: 0 m takes
  tall's, 0.30 m Compress's, 0.45 m the tuck's; the 0.195 m knot interpolates between tall's and Compress's in log space,
  0.65 of the way. The gate's points are all at knots, so checks 1, 3, 4 and 5 for one stance depend only on its own set;
  check 2 (S0) is read on the combined sets.
- **The candidates of each stance** (`tools/search.ts`): today's weights (a control); 3.6l's C4 grid (stateScale[0..5] ×
  {0.5, 1, 2}, the other three at 1: 728, the controls the brief names); the single-axis sweeps (each of the nine × 1/8,
  1/4, 1/2, 2, 4, 8: 54); **3000 seeded uniform draws** in [−ln 8, ln 8]^9 (mulberry32, seed 360 + 0 / 1 / 2 for tall /
  Compress / the tuck); then **a coordinate search** from the five best by the merit: each axis ± a step (ln 2, then
  ln 2 / 2, then ln 2 / 4), a move kept when it raises the merit, at most 300 evaluations per start.
- **The merit** (it steers the search only; passing is the gate's): a candidate passing checks 1, 3, 4 and 5 scores
  1 + its least ζ on the fitted picture over the 8 cases; one that fails scores its least normalised margin over every
  case of those checks (negative), the margins in units of 0.05 of ζ, 0.5° of lean, 1 deg/s of yaw rate, 0.1° of
  heading and 1 tick.
- **A2's gains** (3.6l's C1 cost: the yaw rate's and slip's cost at nothing, the felt-relative bank θ − (v/g) r, the
  ankle spring's deflection θ − φ − δ) **cannot be written as `stateScale` and ρ** (its cost has cross terms and a cost on
  δ, which is not one of the eight). So it is not a candidate of the search; its gate row is read as a reference, with
  today's filter, predictor and aim. If it passes all five checks it is built as the second arm, `?measuredGains=a2`.

### 0.3 The gate (the brief's five checks, as they will be read)

At each stance's four points (6, 7, 8, 9.5 m/s at its knot depth), against today's gains at the same case:
1. **It damps the fitted board:** the least damping of `closedLoop(Φ_fit, Γ_fit, 6, the candidate's design blended at
   the rail)` (`leastDamping`: a real mode outside the unit circle counts as −1) is ≥ max(0.15, 2 × today's), at rail 0
   and at 12°: 8 cases a stance.
2. **It damps S0:** 3.6l's `board.ts` closure (the design frozen at the kick tick, a unit kick on either channel, Prony's
   ζ of Ω, the median per stance over the 55 bases' sets) is > 0 in each stance.
3. **It still settles on today's picture:** the same least damping of the loop on its own design is ≥ 0.3, at rail 0 and
   at 12°.
4. **No slower lean and no more wrong-way swing:** the bench's ask (3.6l's), 600 ticks, on today's picture and on the
   fitted picture, at rail 0 and with the schedule's rail (4 runs a point): θ(+0.5 s) ≥ today's − 0.01°; the most negative
   yaw rate over 0–0.5 s ≥ today's − 0.05 deg/s; the least heading over 0–0.5 s ≥ today's − 0.005° (3.6l's tolerances).
5. **Within the limits:** on the same 4 runs a point, the ticks with the raw ankle command past 0.25 rad, with the raw
   twist past 100 N·m, and with the feet's torque over m d √(g² + (v r)²) are each no more than today's.

A run that diverges keeps its numbers (clamped at 10³); today's own runs diverge on the fitted picture at three points.

**Which candidate goes on.** Per stance, the passing candidates of checks 1, 3, 4 and 5 are ranked by their least ζ on
the fitted picture. The top of each stance is combined and read on S0 (`tools/combine.ts`); a stance whose S0 is ≤ 0
takes its next passer, up to 20 per stance. The first combination passing check 2 in every stance is the chosen
candidate, `?measuredGains=on`. **If any stance has no passer, nothing passes,** and the round stops with every
candidate's row and the check that binds the best ones.

**Reported, deciding nothing:** the least damping among the fitted loop's oscillatory modes at 1.5–4 Hz (the swing's
band) for the best candidates and today's; one-set results (a C4 grid design passes as one set when it passes in all
three stances and on S0).

### 0.4 Amendment 1, 2026-11-28, about 20:25 UTC (a bug fix of the search's merit; the gate is unchanged)

**What had been read.** The registered search (`tools/search.ts`, 3990 / 3990 / 4409 candidates for tall / Compress /
the tuck, 20:03–20:18 UTC) and its registered reader (`tools/combine.ts` → `results/search.md`): **no candidate passes
checks 1, 3, 4 and 5 in any stance**, so check 2 is not reached and nothing passes the gate.

**The bug.** `leastDamping` reads a real mode outside the unit circle as ζ = −1 whatever its size, so a case with one
scores check 1's margin at (−1 − 0.15) / 0.05 = −23 however unstable it is. Every tall and Compress candidate has such a
case, so the merit was flat at −23 there and the coordinate search could not move from any start (its log: −23.000 →
−23.000 at all ten starts).

**The fix** (`tools/search2.ts`; the merit only, every check as registered): such a case's check-1 margin is
−23 − 1000 (|z|max − 1), |z|max the fitted loop's largest modulus a tick (`glib.ts` now records it as `rF`; nothing else
in a row changes). The coordinate search is re-run per stance from today's weights and from the five best by the new
merit among today's and the first search's 50 entries with the fewest real-unstable cases; steps ln 2, ln 2 / 2,
ln 2 / 4 and ln 2 / 8; at most 400 evaluations per start. A candidate it finds passing checks 1, 3, 4 and 5 goes to
§0.3's combination and check 2 exactly as registered.

### 0.5 Note, 2026-11-28, about 20:25 UTC: a diagnostic deciding nothing (`tools/diag.ts` → `results/diag.md`)

Where the fitted loop's instability comes from, at the 24 cases with his weights: (a) the fitted plant open loop;
(b) today's K as exact state feedback on it; (c) a K designed on the fitted plant as exact state feedback (is it
stabilisable at all); (d) today's controller (check 1's own closure); (e) (c)'s K with today's filter, predictor and
delay. It cannot pass or fail a candidate.
