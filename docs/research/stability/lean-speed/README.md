# 3.6l: the lean's pace — what sets it on the balance's own picture, and whether a design can lean faster

*Surfer-track builder, Claude Opus 5.5, xhigh effort, 2026-11-28. Branch `claude/lean-speed`, from `402acad2` (the brief,
on `claude/rail-hold` `92227e9b`). The brief is `BRIEF.md` in this folder and is the authority for scope, the gate and
the lines. The owner's words: "The turn is too slow in Compress and Crouch" (2026-11-25); "I dont want a nudge in the
middle of the turning" (2026-11-27); "Yes, start 3.6l" (2026-11-28, about 15:35 UTC).*

## 0. Pre-registration of Part 1 and the gate (committed before any candidate's number is read)

**What had been read when this was written.** The brief; the September studies (`docs/research/lean-in-study.md`,
`bottom-turn-entry-study.md`); 3.6j's README §0, `tools/model.ts`, `results/model-loop.txt`; 3.6d's `response.ts`,
`responseLib.ts`, `analyse.ts` and 3.6e's `board-fit/closures.ts`; Codex's A2 text in the consult log (`claude/the-record`
`119fecf5`, the entry "How the Surfer Moves review and turn-first checks", "Implementation I would try if `on` misses");
`predictiveBalance.ts` (`DEFAULT_WEIGHTS`, `design`, `scheduledDesign`, `steadyTurn`, `PredictiveController.tick`,
`blend`, `freeReference`), `rollModel.ts` (`yawRows`, `twoBody`, `twistRows`), `AttachedRider.ts` (`prepareBank`,
`predictiveBank`, the notes on `LEAN_IN_RATE`, `HIP_CAPTURE_GAIN`, `SCHEDULE_RAIL_CAP`, the constructor's weights).

**What had been run.** Only the harness's controls (`tools/check.ts`, §0.1), on the shipped design: 3.6j's own-model
loop reproduced, and the replica checked against the shipped controller. No candidate and no diagnostic has been run.

### 0.1 The picture and the harness (`tools/lib.ts`, checked by `tools/check.ts`, `results/check.txt`)

- **The picture** is the balance closed on its own linear model, as 3.6j's `tools/model.ts` closed it: his address's
  weights (`DEFAULT_WEIGHTS` + `riderBody: 'two'`, `plantFloor: 6`; `scripts/stability-ride.ts`'s OWNER and
  `&plantFloor=6`), the 'tan' steady turn, the ankle clamp 0.25 rad and the twist clamp 100 N·m (the grip,
  0.9 × 716 N × 0.315 m = 203 N·m, does not bind). **The true plant each tick is the design the controller blended
  that tick** (Φ, Γ of its own model, exactly). At the schedule's knots (6, 7, 8, 9.5 m/s; 0, 0.30, 0.45 m; rail 0)
  that is one design; with the schedule's rail it is the blend at that rail, time-varying.
  - *A difference from 3.6j worth stating:* `model.ts` stepped `scheduledDesign(v)` at the run's own speed, which at
    7.9 m/s (not a knot) is not the controller's blend of 7.5 and 8.0. At the three knot points the reproduction is
    exact to the printed digit; at 7.9 m/s it differs by ≤ 0.2° (`results/check.txt` §1). All of this round's points
    are knots.
- **`Replica`** is `PredictiveController.tick`'s own path for his address (the filter on the senses six ticks old, the
  predictor, the bias, the 'tan' steady turn, u = u_ref − b̂ − K (x̂ − x_ref), the clamps), with hooks that replace the
  reference, the feed-forward or the gains. Checked: **identical to the shipped controller, every command and every
  state, over 48 runs of 600 ticks** (12 points × the bench and held asks × rail 0 and the schedule's rail; max |Δ| 0).
  **`designOf`** is `design()`'s ten-state path with two diagnostic knobs (the muscle lag; an extra cost on the state)
  and a plant edit (the hip); with none it is identical to `design()` (24 designs, max |Δ| 0).
- **Times.** x_k is the state at t = k / 60 s after the stick goes full; tick k sends u_k. "+0.5 s" is x_30. (3.6j's
  `model.ts` printed the state after the update at k = 30, i.e. x_31; its rows are reproduced in that indexing.)
- **Signs.** Every reported angle and rate is toward the steer (the model's sign × −1, as `model.ts` reads it).
- **The asks** (`askSeries`):
  - **the bench's ask** (the gate's): a full stick for 1 s (ticks 0–59), then centred; the target `prepareBank`'s
    min(RAIL_RANGE 50°, atan(v² / (g · TURN_RADIUS 4.5 m))) — 39.2° at 6 m/s, 47.9° at 7, 50° at 8 and 9.5 — eased each
    tick by (1 − e^(−h / REFERENCE_TIME 0.05 s)) within LEAN_IN_RATE 1.4 rad/s · h, eased then read as `prepareBank`
    runs before `predictiveBank`. (The game eases per substep; the picture per control tick.)
  - **the held ask:** the same for 2 s.
  - **3.6j's ask** (`j`): 40° at 1.4 rad/s from tick 0, back from tick 60, rate limit only — the reproduction only.
- **The rails:** rail 0 (3.6j's picture), and **the schedule's rail as the game reads it**: two passes of
  atan(tan|lean asked| / railPull(v, rail)), capped at SCHEDULE_RAIL_CAP 12°, each tick.
- **The measures** (`measure`), per run of 600 ticks (10 s):
  - the body's bank θ, the board's roll φ (the rail, on the picture's flat water), the yaw rate r, the heading ψ
    (trapezoidal ∫ r) at +0.25, +0.5, +1.0, +1.5 (and +2.0) s;
  - **the wrong way:** the most negative yaw rate and the least heading over ticks 0–30 (the first 0.5 s);
  - **the pull:** atan(v r / g), the brief's; beside it the felt vertical at the feet, atan((v (β̇ + r) + ℓ ṙ) / g),
    ℓ = −0.244 m (`plantAt`'s feetStation), the rates by central differences;
  - **the ankle:** the largest raw ankle command |u_a| and the ticks at which it is past the clamp (0.25 rad; the rail's
    bite room starts at 48° and does not bind on the picture's rails);
  - **the feet's torque:** T = k_a (θ − φ − δ) + c_a (θ̇ − φ̇) with the model's k_a 800 N·m/rad, c_a 80 N·m·s/rad (the
    torque row of `rollModel.yawRows`), against **the feet's bound m d √(g² + (v r)²)** — 73 kg × 0.13 m × the turn's
    load (93.1 N·m straight); the largest |T| / bound and the ticks over it, over the run and over ticks 0–30;
  - **settled:** the largest |θ| + |φ| + |r| over 8–10 s;
  - **the loop's least damping with the delay:** `leastDamping` of `closedLoop(Φ, Γ, 6, d)`'s eigenvalues (the design on
    its own plant, the filter, the predictor, the 0.1 s line), at rail 0 and at the 12° cap, with the largest
    eigenvalue's modulus (stable when < 1).

### 0.2 Part 1's method

1. **Reproduce** (item 1). The shipped design at the 12 points (tall 0 m, Compress 0.30 m, the tuck 0.45 m × 6, 7, 8,
   9.5 m/s), with the bench's ask and the held ask, at rail 0 and with the schedule's rail: every measure of §0.1.
2. **The September reading** (item 2): *is the lean's pace set by how fast the turn's pull builds?* On the shipped
   design at the 12 points (bench, rail 0): (a) the body's lead over the pull, θ − atan(v r / g) (and over the felt
   vertical at the feet), over 0–1.0 s; (b) the largest |T| / bound over 0–1.0 s; (c) item 4's fastest lean with and
   without the feet's bound. **The registered reading:**
   - *the pull sets the pace of the shipped design* at a point if its body leads the pull **and** its feet's torque
     reaches ≥ 0.9 of the bound during the lean-in (0–1.0 s);
   - *the pull sets the ceiling* at a point if item 4's fastest lean with the bound is < 0.9 × the same without it
     (the feet's strength against a turn not yet built binds the best plan);
   - otherwise *the pace is the design's*: the shipped balance leans slower than the feet and the pull allow.
3. **What sets the pace** (item 3): one piece at a time, each a labelled diagnostic, the rest as shipped, at the 12
   points with the bench's ask at rail 0; for each: θ at +0.25, +0.5, +1.0 s against the shipped, the wrong way (both
   measures), the ankle (largest raw, clamp ticks), the feet (largest T / bound, ticks over), the least damping where the
   loop changes, settled.
   - **the weights:** each `stateScale[i]` (i = 0…7) × 0.5 and × 2; ρ × 0.5 and × 2; the ankle's `commandScale` × 0.5
     and at 0.25 (its range); the twist's × 0.5 and × 2;
   - **the reference's shape:** (R1) the ask as a step (the 0.05 s easing only, no pace limit); (R2) the ask at twice
     LEAN_IN_RATE; (R3) the 'linear' steady turn in place of 'tan'; (R4) the reference's own rates (θ̇_ref, φ̇_ref the
     change of the steady turn's bank and roll per tick, in place of nothing); (R5) the steady turn's yaw rate, slip and
     upper-body yaw rate in the reference at nothing; (R6) the same three at the prediction's own (x̂_r, x̂_β, x̂_r: no
     feedback on the turn, on the shipped gains);
   - **the senses' delay, design and senses moved together** (3.6d's matched delay, `WOBBLE.designDelay`): 0, 3 and 9
     ticks against 6, on the shipped controller itself;
   - **the muscle lag:** 0.025 and 0.10 s against 0.05, the plant and the design together (`designOf`'s `lag`);
   - **the feet's strength:** the plant's ankle torque saturating at the bound (× 1 and × 0.5), the design unchanged
     (the nonlinear picture: ẋ = A x + B u − col_T (T − sat T), RK4 over ten substeps a tick, col_T the plant's own
     torque column, checked in `results/check.txt` §4);
   - **the hips (model-only):** `YawPlant.hip` = 200 and 400 N·m/rad (τ_h = −hip · δ, the hip pushing the body across
     with the ankle's lagged rest), the plant and the design together;
   - **the feed-forward:** the steady turn's commands u_ref × 0 and × 2.
4. **The fastest lean the feet alone can make** (item 4; `tools/lp.ts`). On the picture's model at each point (rail
   0), from rest: **maximise θ(+0.5 s)** over the commands u_0 … u_29 (the ankle's rest command and the twist's
   torque), subject at every tick 1–30 to:
   - the ankle's command within its range, |u_a| ≤ 0.25 rad (the bite room does not bind below 48°); the twist's
     |u_t| ≤ 100 N·m;
   - the feet's torque within their bound, |T| ≤ m d √(g² + (v r)²), the load's r from the previous solve (three
     passes from r = 0);
   - **the wrong way:** r ≥ c · (the shipped design's most negative yaw rate in 0–0.5 s) and ψ ≥ c · (its least
     heading), for c ∈ {0, 0.5, 1, 1.5, 2, 3} and with no limit.
   - Reported as a curve per point: c → the largest θ(+0.5 s), and its ratio to the shipped design's. Variants: the
     ankle alone (u_t ≡ 0); no feet's bound (item 2's test).
   - **No motor** (the two commands only); **the senses as they ship** — the plan is open loop on the exact model,
     which the matched delay does not constrain on the picture (item 3's delay rows check this), so the plan is an
     upper bound on every causal design on the picture.
   - **Its use:** the gate's "faster" cannot be met at a point if the plan's largest θ(+0.5 s) at c = 1 is below
     1.5 × the shipped design's, provided the shipped design has no clamp tick and no tick over the feet's bound in
     0–0.5 s (then every limit the plan carries over 0–0.5 s is also one of the gate's; if it has, the plan without the
     bound is the one that counts).
   - Solved by a dense primal-dual interior-point method (Mehrotra's predictor–corrector), checked against a vertex
     enumeration on a two-variable problem and by its own residuals (primal, dual, gap ≤ 1e-8).
5. **The candidates** (item 5; Q5: only the balance's weights, the shape of the lean it aims for over time and its
   feed-forward; at any time, not only in turns). Each value of each parameter is its own candidate.
   - **C1 — Codex's A2: the stick on the ankle's rest, the body over the feet, no lean or turn target.**
     - *Feed-forward:* the ankle's rest command offset δ_s(t) = A · σ(t), σ(t) = the lean asked / its target while the
       stick is held (the stick's eased share, eased exactly as the ask) and the ask's own return after it; its sign
       that of the shipped steady turn's ankle rest for a lean toward the steer at the point. A ∈ {0.05, 0.10, 0.15,
       0.20} rad.
     - *Reference:* the plant's own equilibrium with the ankle's rest command held at δ_s(t) and the twist at nothing:
       (Φ − I) x + Γ u = 0 with u_a = δ_s, θ_t = 0 and the rates of the roll and the bank nothing, solved for the roll,
       the bank, the yaw rate, the slip, the upper body's yaw rate, the lags and u_t (least squares, as `steadyTurn`).
       State-independent: the turn the feet's offset makes, not a lean asked.
     - *Weights:* the shipped diagonal with the yaw rate's and the slip's cost at nothing (`turnFree`), **the bank's cost
       on the felt-relative bank e_b = θ − (v / g) r** (the body along the turn's own vertical, at the bank's scale
       0.05 rad) in place of the absolute bank's, and **the board's roll cost on the ankle spring's deflection
       e_a = θ − φ − δ** (the centre of pressure across, T / k_a, at the roll's scale 0.05 rad) in place of the absolute
       roll's; every other weight as shipped.
   - **C2 — September's rail lead.** The shipped gains and steady turn for the lean asked, with the board's roll
     reference moved further onto the steer's rail and the ankle's lagged rest and its feed-forward moved back by the
     same angle (so the ankle torque's reference is unchanged: Δφ_ref = −Δδ_ref = −Δu_a,ref, toward the steer):
     - **C2a, a held lead:** λ · σ(t), λ ∈ {2°, 4°, 6°};
     - **C2b, a lead in time:** the roll the steady turn would have for the lean asked τ ahead, extrapolated causally
       (lean + τ · its rate this tick, no further than the target), less the roll for the lean asked now;
       τ ∈ {0.1, 0.2, 0.3} s. It is nothing once the ask has stopped moving.
   - **C3 — the reference as a movement.** **C3a:** the steady turn for the lean asked with its own rates (R4) as the
     candidate; **C3b:** C3a plus the feed-forward that moves the model along it, u = argmin over u of
     ‖x_ref(k+1) − Φ x_ref(k) − Γ u‖ weighted by the design's own Q, x_ref(k+1) from the ask's next value extrapolated
     causally (the 'tan' factor on the angles as the steady turn's).
   - **C4 — the weights, searched.** `stateScale` for φ, φ̇, θ, θ̇, r, β each × {0.5, 1, 2} (729 designs; ρ,
     `commandScale`, the twist's weights and the filter as shipped; ρ left out as 3.6b's lever). Kept: the design that,
     among those meeting the gate's wrong-way, ankle, feet and damping conditions at all 12 points at rail 0, has the
     largest least-over-the-points ratio θ(+0.5 s) / the shipped's. It is then gated in full. The five best are
     reported.
   - **Out** (Q5): 3.6b's faster ask and firmer gains, 3.6j's balance without its aim, 3.2q's lean hold. R2 (a faster
     ask), ρ × 0.5 (near 3.6b's firm gains) and R6 (near 3.6j's aim) appear only as diagnostics.

### 0.3 The gate (Q6), as it will be read

**A candidate passes when every line holds at all 12 points, on the picture, with the bench's ask, at rail 0 and with
the schedule's rail** (24 cases), against the shipped design at the same case:
1. **Faster:** θ(+0.5 s) ≥ 1.5 × the shipped design's.
2. **No more wrong way:** the most negative yaw rate in 0–0.5 s no larger than the shipped design's (by more than
   0.05 deg/s), and the least heading no lower (by more than 0.005°).
3. **Within the ankle and the feet:** clamp ticks over the run no more than the shipped design's (today never); ticks
   with |T| over the feet's bound no more than the shipped design's.
4. **Settles without a new swing:** the loop's least damping with the delay no less than the shipped design's (by more
   than 0.005) at rail 0 and at the 12° cap, the loop stable (largest |z| < 1) wherever the shipped design's is, and the
   run settled (≤ 10⁻³ over 8–10 s) wherever the shipped design's is. A candidate with the shipped gains and a
   reference that depends on no state has the shipped loop exactly (its modes are not recomputed; settled is).

**The measured board, an early warning** (not a gate line). Each candidate that changes the gains is closed on 3.6d's
measured board: its open twins (`36d/twins/big_s{1,2,3}.jsonl`), each base whose open ankle and twist sets pass at
1.5 s, the design frozen at the kick tick, the candidate's perturbation controller (`responseLib.closeOn`), Prony's ζ of
Ω's response; medians per stance against the shipped design's (3.6d: Compress −0.051, the tuck −0.014, tall −0.078,
recomputed here). A candidate whose gains are the shipped ones has the shipped closure. A passing candidate less damped
there than the shipped design is named a risk; the best-damped passing candidate goes to the game.

**If none passes:** stop, write the findings and "For Vicente", commit, push, hand back. **If one passes:** commit and
push the study and the gate's table, then pre-register Part 2 (§ to come) before any game run.

**Whatever the outcome:** the best candidate (the largest least ratio θ(+0.5 s) / shipped among those meeting lines
2–4) against Forsyth et al. 2024 (99° of heading in 0.96 s; about 42° of rail in about half a second), on the picture's
heading at +0.96 s and rail at +0.5 s.

### 0.4 Guards

Usage at each phase; at 80 % of the 5-hour window, stop at a clean pushed commit. No `src` change in Part 1. Results
under `results/`; the tools under `tools/`, bundled with `npx rolldown … --format esm` into the session scratchpad's
`36l/bin/` and run with `node`. Later changes to §0 only as dated amendments that fix a bug, each committed before the
numbers it governs are read.

### 0.5 Note, 2026-11-28, 16:47 UTC: a diagnostic after the gate, not a candidate and not an amendment (`src` unchanged)

**What had been read.** Items 1–4 and the gate for C1–C4 as registered (`results/ship.md`, `diag.md`, `lp.md`, `cand.md`):
**no candidate passes; the round stops at the gate** and nothing below can change that. Item 4's best plan at the shipped
wrong way leans 2.7–3.5× faster only by driving the twist at its ±100 N·m clamp (alternating within a tick or two) to
hold the board's nose against the counter-steer; the ankle alone reaches 1.5× at 6 of 12 points.

**What runs next, deciding nothing** (to tell the coordinator whether a later round has a design to register):
1. the plan of item 4 at c = 1 with the twist **smooth**: |u_t(k) − u_t(k−1)| ≤ 10 N·m per tick (600 N·m/s), from 0;
2. a family D on the picture, gated on the same 24 cases with the same reader: C3a's reference (the steady turn with its
   own rates) with the yaw rate's cost firmer (stateScale r × 1, 0.5, 0.25) and the twist cheaper (its commandScale × 1,
   2, 4) — nine designs. Reported as "D, a diagnostic"; never a candidate of this round, never built, never served.
