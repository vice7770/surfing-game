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

### 0.5 Note, 2026-11-28, 16:16 UTC (commit `157addae`; the first push of this note said 16:47, a typo): a diagnostic after the gate, not a candidate and not an amendment (`src` unchanged)

**What had been read.** Items 1–4 and the gate for C1–C4 as registered (`results/ship.md`, `diag.md`, `lp.md`, `cand.md`):
**no candidate passes; the round stops at the gate** and nothing below can change that. Item 4's best plan at the shipped
wrong way leans 2.7–3.5× [3.6 at its largest, on re-reading] faster only by driving the twist at its ±100 N·m clamp (alternating within a tick or two) to
hold the board's nose against the counter-steer; the ankle alone reaches 1.5× at 6 of 12 points.

**What runs next, deciding nothing** (to tell the coordinator whether a later round has a design to register):
1. the plan of item 4 at c = 1 with the twist **smooth**: |u_t(k) − u_t(k−1)| ≤ 10 N·m per tick (600 N·m/s), from 0;
2. a family D on the picture, gated on the same 24 cases with the same reader: C3a's reference (the steady turn with its
   own rates) with the yaw rate's cost firmer (stateScale r × 1, 0.5, 0.25) and the twist cheaper (its commandScale × 1,
   2, 4) — nine designs. Reported as "D, a diagnostic"; never a candidate of this round, never built, never served.

### The order of the round (UTC, 2026-11-28)

| time | what | commit |
| --- | --- | --- |
| 15:40–15:59 | the brief and the sources read; the harness written; its controls run on the shipped design (§0.1) | — |
| 16:00:44 | **the pre-registration** of Part 1's method and the gate, before any candidate or diagnostic | `ea18d365` |
| 16:01–16:08 | items 1–4 on the shipped design, the diagnostics and the plan | `c75b0ebd` |
| 16:08–16:13 | the candidates C1–C4 and the gate; the measured board | — |
| 16:16:23 | **note 0.5** registered (a diagnostic after the gate, deciding nothing) | `157addae` |
| 16:17–16:20 | note 0.5's diagnostics run | — |
| this commit | the write-up | — |

## 1. The answer

**The gate stops the round. No candidate passes it; nothing is built and nothing is served** (port 5177 keeps 3.6i's
`claude/turn-entry` `a1f22e33`). Of the 12 registered candidates gated (C1 × 4, C2 × 6, C3 × 2) **none passes a single one
of the 24 cases**, and C4's search of 728 weight designs found none that qualified to be gated (§5).

What the study found, on the balance's own picture (the controller closed on its own linear model, his address, the
bench's ask, the 12 points tall / Compress 0.30 m / the tuck 0.45 m × 6, 7, 8, 9.5 m/s):

1. **The pace is the balance's own design, not a limit.** The body is at 10.2–16.5° at +0.5 s while the ask is already at
   38.4–41.4° (rail 0). Nothing physical holds it there: the matched 0.1 s delay changes the picture's lean by exactly
   nothing; the feet's torque is 5–41 N·m at +0.5 s against their 93 N·m bound; the ankle's raw command peaks at
   0.043–0.210 rad over the whole run, of its 0.25 rad range; a quicker muscle (0.025 s) buys only 7–8 %, the hips 1–9 %. **What holds it back is what
   the balance aims for:** a steady turn with no movement in it (its lean rate and roll rate at nothing) chasing an ask
   that runs ahead, and the costs that trade the lean against the board's wrong-way swing and slip. Giving the
   reference its own rates leans 1.9–3.2× faster; a stepped ask 1.9–2.5×; the strongest single weight (the bank's, × 0.5)
   1.23–1.39× (§2).
2. **The September reading does not hold for the first half second on this picture.** The body leans ahead of the
   turn's pull from the start (7.7–17.9° at its largest), but the feet are far from their edge while it comes in (≤ 0.44
   of their bound through +0.5 s); they reach 0.9 of it only at 0.98–1.00 s, as the body arrives at its lean, in 4 of
   12 points. And the feet's bound does not bind the fastest plan at all (with and without it, within 0.4°) (§3).
3. **Every way of leaning faster that the balance's own freedom offers turns the board further the wrong way first.**
   Faster leans come from the counter-steer — the feet push the board out from under the body — so the nose swings out
   further before the turn builds: 9–73 deg/s more wrong-way yaw rate in the faster arms (§2, §5).
4. **The plant itself allows far more.** The fastest plan the feet can make on the picture (item 4), at the shipped
   design's own wrong-way turn, within the ankle's range and the feet's bound, leans **32–49° by +0.5 s (2.7–3.6×)** —
   but only by using the hips' twist (±100 N·m, its clamp) to hold the board's nose against the counter-steer while the
   ankle sits at its range. It still does with the twist made smooth (≤ 10 N·m a tick: 2.5–3.5×). **The ankle alone**
   reaches 1.5× at only 6 of the 12 points (1.08–1.82×; 0.17× in the tuck at 6 m/s, where the shipped design turns no
   wrong way at all) (§4).
5. **No balance of the shipped kind finds that plan.** A quadratic cost trades the wrong-way turn away for speed; the gate
   asks for it as a hard limit. The registered candidates fail for the reasons below (§5), and note 0.5's nine
   designs that pair the reference's rates with a firmer yaw cost and a cheaper twist still lean 1.87–1.95× faster with
   15–92 deg/s more wrong-way yaw (§6).

## 2. What sets the pace (items 1 and 3; `results/ship.md`, `results/diag.md`)

**The shipped design on its picture** (bench's ask, rail 0; θ the body's bank, toward the steer; x at t after the stick
goes full):

| stance | θ(+0.5 s) at 6 / 7 / 8 / 9.5 m/s | θ(+1.0 s) | the ask at +0.5 s | the wrong way in 0–0.5 s: yaw rate; heading | the feet at +0.5 s: |T| |
| --- | --- | --- | --- | --- | --- |
| tall | 10.2 / 10.3 / 11.0 / 11.8° | 30.0 / 34.5 / 36.8 / 39.1° | 38.4 / 41.4 / 41.4 / 41.4° | −16.8 to −22.5 deg/s; −4.7 to −6.2° | 20 / 36 / 37 / 41 N·m |
| Compress | 13.2 / 12.2 / 12.3 / 13.7° | 34.2 / 37.8 / 39.3 / 42.1° | the same | −10.3 to −15.2; −2.0 to −4.0 | 10 / 30 / 33 / 39 |
| the tuck | 16.5 / 14.6 / 13.9 / 15.6° | 38.7 / 42.0 / 42.4 / 44.9° | the same | 0 to −9.5; 0 to −2.3 | 5 / 26 / 28 / 37 |

With the schedule's rail (≤ 12°) the lean at +0.5 s is 0.4–5.3° lower (9.3–14.2°); the held ask (2 s) is identical to the
bench's to +1.0 s. The loop's least damping with the delay is 0.664–0.692 at rail 0 and 0.477–0.572 at the 12° cap, every
loop stable. **On the picture the feet go over their bound in the held turn at 9.5 m/s** (the shipped design asks
1.01–1.23 of it, 14–80 ticks, all after +0.5 s) — on his address the ankle has no strength limit, so the game lets it.

**One piece at a time** (θ(+0.5 s) over the shipped, ranges over the four speeds; the wrong way's worst change; the
full table with the ankle, the feet and the damping is `results/diag.md`):

| piece changed (a diagnostic) | tall | Compress | the tuck | the wrong way (worst change, yaw rate) |
| --- | --- | --- | --- | --- |
| **the reference's own rates** (θ̇_ref, φ̇_ref the steady turn's change per tick, R4) | 2.83–3.23× | 2.32–2.64× | 1.89–2.17× | −37 to −73 deg/s more |
| the ask as a step (R1) | 1.99–2.53× | 1.93–2.48× | 1.88–2.45× | −26 to −50 more |
| the ask at twice LEAN_IN_RATE (R2) | 1.58–1.79× | 1.57–1.79× | 1.57–1.79× | −9 to −20 more |
| the turn in the reference at nothing (R5) / at the prediction (R6) | 1.24–1.89× / 1.43–2.33× | 1.18–1.56× / 1.28–1.69× | 1.09–1.20× / 1.12–1.20× | −13 to −30 more |
| the feed-forward × 0 / × 2 | 0.77–1.02× / 0.98–1.23× | 0.66–0.92× / 1.08–1.34× | 0.61–0.78× / 1.22–1.39× | −1.6 to −3.2 more / within 0.1 |
| the bank's weight × 0.5 (the strongest single weight) | 1.34–1.39× | 1.29–1.37× | 1.23–1.34× | −2.7 to −7.4 more |
| the board's roll's weight × 0.5; the slip's × 0.5 | 1.07–1.22×; 1.01–1.25× | 1.04–1.16×; 1.01–1.22× | 1.05–1.12×; 1.00–1.16× | −0.5 to −6.9 more |
| the ankle's commandScale at its range (0.25) | 1.07–1.11× | 1.10–1.19× | 1.11–1.19× | within 0.2 (the feet over the bound 4–13 ticks) |
| ρ × 0.5 (near 3.6b's firm gains) | 1.08× | 1.07–1.09× | 1.05–1.09× | −0.5 |
| the 0.1 s delay at 0, 3 or 9 ticks, design and senses together | **1.00× exactly** | 1.00× | 1.00× | none |
| the muscle lag 0.025 s / 0.10 s (plant and design) | 1.08× / 0.87× | 1.08× / 0.87–0.88× | 1.07–1.08× / 0.87–0.88× | none |
| the feet's strength in the plant × 1 / × 0.5 | 1.00× / 1.00× (to +0.5 s) | the same | the same | none; at × 0.5 the picture runs away after +0.5 s (a fall) |
| the hips, 200 / 400 N·m/rad (model-only) | 1.01–1.02× / 1.03–1.04× | 1.02–1.04× / 1.04–1.08× | 1.02–1.05× / 1.04–1.09× | none (the feet over the bound 5–117 ticks) |

**Reading.** On the picture the lean's pace belongs to the balance's design. The prediction over the delay is exact on
its own model, so the delay costs the lean nothing there (it costs margin: ζ 0.70 at 3 ticks, 0.51–0.54 at 9). The
feet's strength, the muscles and the hips are not what holds him back. What holds him back is the reference: a steady
turn that jumps with the ask and has no motion in it, so the costs on the body's lean rate and the board's roll rate
brake the lean, and the costs on the turn it asks (the yaw rate's and the slip's) and on the board's roll trade the lean
against the board's swing. Every one of those levers that leans faster also turns the board further the wrong way first.

## 3. The September reading on this picture (item 2; registered in §0.2 item 2)

*Bench's ask, rail 0, the shipped design. The pull is atan(v r / g); "the felt at the feet" is the specific force's lean
at the feet (`results/ship.md`, item 2's table).*

| stance, speed | the body's largest lead over the pull, 0–1.0 s | the feet's largest |T| / bound, 0–1.0 s, at t | |T| / bound at +0.5 s | the best plan with / without the bound (c = 1) | the registered verdict |
| --- | --- | --- | --- | --- | --- | --- |
| tall 6 / 7 / 8 / 9.5 | 14.7 / 16.7 / 17.9 / 17.6° (at 0.25–0.27 s) | 0.47 / 0.77 / 0.68 / **0.95**, at 1.00 s | 0.21 / 0.39 / 0.40 / 0.44 | 33.0/33.0, 33.7/33.7, 33.8/33.8, 32.3/32.3° | the design's ×3; **the pull sets the pace** at 9.5 |
| Compress 6 / 7 / 8 / 9.5 | 7.7 / 12.2 / 13.9 / 14.2° | 0.61 / 0.86 / 0.73 / **0.97**, at 1.00 s | 0.11 / 0.32 / 0.35 / 0.42 | 41.5/41.5, 43.1/43.1, 44.1/44.1, 41.3/41.4 | the design's ×3; the pull at 9.5 |
| the tuck 6 / 7 / 8 / 9.5 | 9.8 / 13.4 / 10.8 / 13.8° (at 1.00 s) | 0.68 / **0.95** / 0.80 / **0.98**, at 0.98–1.00 s | 0.05 / 0.28 / 0.30 / 0.40 | 46.9/46.9, 46.6/46.6, 48.8/48.8, 44.2/44.4 | the design's at 6 and 8; the pull at 7 and 9.5 |

- **By the registered rule:** at 4 of 12 points "the pull sets the shipped design's pace" (the body leads the pull and the
  feet reach ≥ 0.9 of their bound in 0–1.0 s); at 8 "the pace is the design's"; at none does "the pull set the ceiling"
  (the plan with the bound is within 0.4° of the plan without it).
- **What the rule hides, said plainly:** in those 4 points the feet reach 0.9 of their bound only at 0.98–1.00 s — as the
  body arrives at its lean and the feet brake it on the inside edge, which is exactly September's capsize — and at
  +0.5 s they are at 0.28–0.44 of it. So **on the new rider's picture the lean-in is not paced by the pull**; the
  September mechanism appears at the end of the lean-in, where it sets how hard the arrival is, not how fast he gets
  there. (The picture's water has no bite and no capsize; in the game the same braking is where 3.6j's and the held
  turn's falls go over the inside rail.)

## 4. The fastest lean the feet can make (item 4; `results/lp.md`)

*Every plan of the two commands (u_0…u_29) from rest on the picture's model, rail 0; the largest θ(+0.5 s) and its
ratio to the shipped design's, within the ankle's range (0.25 rad), the twist's clamp (100 N·m), the feet's bound (73 ×
0.13 × √(g² + (v r)²) N·m) and a wrong-way limit c × the shipped design's own (yaw rate and heading, 0–0.5 s).
Certified by the dual: 320 of the 336 cells are within 0.006° of their dual bound, the other 16 within 0.17° (one c = 3 cell; the rest ≤ 0.055°); the "no limit" plan in the tuck at 6 m/s did not converge (—).*

| stance, speed | shipped | c = 0 (no wrong way) | c = 0.5 | **c = 1** | c = 2 | no limit | **the ankle alone, c = 1** | the twist smooth (≤ 10 N·m a tick), c = 1 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tall 6 / 7 / 8 / 9.5 | 10.2 / 10.3 / 11.0 / 11.8° | 2.33 / 2.14 / 1.48 / 1.06× | 2.79 / 2.73 / 2.49 / 2.03× | **3.23 / 3.28 / 3.08 / 2.74×** | 4.06 / 4.33 / 4.20 / 3.76× | 5.49 / 5.27 / 4.88 / 4.43× | **1.82 / 1.69 / 1.59 / 1.45×** | 3.03 / 3.04 / 2.83 / 2.52× |
| Compress 6 / 7 / 8 / 9.5 | 13.2 / 12.2 / 12.3 / 13.7 | 2.89 / 2.94 / 2.76 / 1.86 | 3.02 / 3.24 / 3.21 / 2.69 | **3.14 / 3.53 / 3.59 / 3.03** | 3.37 / 4.07 / 4.30 / 3.64 | 5.35 / 5.58 / 5.51 / 4.81 | **1.28 / 1.65 / 1.74 / 1.54** | 3.08 / 3.41 / 3.44 / 2.90 |
| the tuck 6 / 7 / 8 / 9.5 | 16.5 / 14.6 / 13.9 / 15.6 | 2.84 / 3.05 / 3.24 / 2.54 | 2.84 / 3.13 / 3.38 / 2.69 | **2.84 / 3.20 / 3.51 / 2.84** | 2.84 / 3.34 / 3.77 / 3.11 | — / 4.66 / 4.90 / 4.12 | **0.17 / 1.08 / 1.44 / 1.37** | 2.83 / 3.17 / 3.46 / 2.80 |

- **How the plan does it** (c = 1, tall 7 m/s): the ankle's rest at its range from the first tick (the feet tilt the
  board out from under the body — the counter-steer at full strength), and the twist holding the board's yaw rate at
  exactly the shipped design's most negative (−21.9 deg/s) and then back near zero; the body 1.0° at +0.1 s, 11.7° at
  +0.3 s, 33.7° at +0.5 s. The feet stay within their bound (largest 0.39–1.00 of it). The shipped design sends 4.7–14.1
  N·m of twist in the same half second; the plan 100 N·m (`results/extras.md` §1).
- **The ankle alone** (no twist at all), at the shipped wrong way, leans 15.8–21.4° by +0.5 s (1.08–1.82×), and 2.7° in
  the tuck at 6 m/s, where the shipped design turns no wrong way and the plan may not either. The gate's 1.5× is in reach
  of the ankle alone at only 6 of 12 points.
- **Against the brief's rough bound** (the feet held still, the centre of pressure at their edge): 13.6° standing tall
  with the body's own inertia (16.4° as a point mass), 33.6° in Compress, 66.8° in the tuck. The picture's feet are not
  held: they move the board, which is the counter-steer, and that is what the wrong-way limit prices.

## 5. The candidates and the gate (item 5; `results/cand.md`, `results/board.md`)

**Line by line** (cases passing of 24: 12 points × rail 0 and the schedule's rail; the least ratio θ(+0.5)/shipped):

| candidate | 1 faster (least ratio) | 2 wrong way: yaw rate, heading | 3 ankle, feet | 4 damping, settled | passes |
| --- | --- | --- | --- | --- | --- |
| C1 A2, offset 0.05 / 0.10 / 0.15 / 0.20 rad | 1 / 2 / 3 / 5 (0.08–0.33) | 21–17, 21–15 | 20–13, 20–6 | 2, 18–11 | **0** |
| C2a held rail lead 2° / 4° / 6° | 0 (0.83 / 0.65 / 0.48) | 24, 23–22 | 24, 24 | 24, 24 | **0** |
| C2b rail lead in time 0.1 / 0.2 / 0.3 s | 0 (−0.35 / −1.49 / −2.31) | 0, 3 | 8–0, 7–1 | 24, 24–23 | **0** |
| C3a the reference with its own rates | **24** (1.89) | 0, 0 | 11, 12 | 24, 24 | **0** |
| C3b C3a with the feed-forward along it | **24** (1.92) | 0, 4 | 0, 7 | 24, 24 | **0** |
| C4 the weights searched | none of 728 meets lines 2–4 at the 12 points; the fastest of all, × [2, 2, 0.5, 2, 2, 0.5], 1.42× least | — | — | — | **0** |

**Per stance and speed, the best of each family** (rail 0; each cell θ(+0.5 s) in deg (ratio), the most negative yaw rate
in 0–0.5 s in deg/s, and the lines failed; the schedule's rail and every member in `results/cand.md`):

| stance, speed | shipped θ, wrong-way r | the bar 1.5× | C1 A2, offset 0.20 rad | C2a held rail lead 2° | C2b rail lead in time 0.1 s | C3a | C3b |
| --- | --- | --- | --- | --- | --- | --- | --- |
| tall 6 | 10.2, -23 | 15.3 | 4.0 (0.39), -9; 1,4d | 9.0 (0.88), -22; 1,2h | 2.8 (0.27), -32; 1,2y,2h | 33.0 (3.23), -96; 2y,2h | 38.3 (3.76), -91; 2y,2h,3a,3f |
| tall 7 | 10.3, -22 | 15.4 | 11.0 (1.07), -21; 1,2h,3f,4d,4s | 9.3 (0.90), -21; 1 | 1.6 (0.15), -29; 1,2y,2h | 33.0 (3.21), -78; 2y,2h,3a,3f | 32.0 (3.11), -63; 2y,2h,3a,3f |
| tall 8 | 11.0, -21 | 16.4 | 21.2 (1.93), -35; 2y,2h,3a,3f,4s | 10.0 (0.91), -20; 1 | 1.4 (0.13), -26; 1,2y,2h | 33.9 (3.09), -70; 2y,2h,3a,3f | 27.7 (2.52), -50; 2y,2h,3a,3f |
| tall 9.5 | 11.8, -17 | 17.6 | 9.6 (0.81), -12; 1,3f,4d,4s | 10.6 (0.90), -16; 1 | 1.9 (0.16), -20; 1,2y,2h,3f | 33.3 (2.83), -55; 2y,2h,3a,3f | 27.8 (2.36), -35; 2y,2h,3a,3f |
| Compress 6 | 13.2, -10 | 19.8 | 6.4 (0.49), -5; 1,4d | 11.3 (0.86), -10; 1 | 2.4 (0.18), -21; 1,2y,2h,3a | 32.4 (2.45), -65; 2y,2h | 45.2 (3.42), -56; 2y,2h,3a,3f |
| Compress 7 | 12.2, -15 | 18.3 | 8.1 (0.66), -8; 1,3f,4d | 10.6 (0.87), -14; 1 | 0.4 (0.03), -23; 1,2y,2h,3a | 31.6 (2.59), -56; 2y,2h,3f | 38.4 (3.15), -39; 2y,2h,3a,3f |
| Compress 8 | 12.3, -15 | 18.4 | 12.5 (1.02), -13; 1,2h,3f,4d,4s | 10.8 (0.88), -15; 1 | -0.5 (-0.04), -23; 1,2y,2h | 32.5 (2.64), -52; 2y,2h,3f | 31.3 (2.55), -31; 2y,2h,3a,3f |
| Compress 9.5 | 13.7, -13 | 20.5 | 7.7 (0.56), -6; 1,3f,4d | 12.0 (0.88), -12; 1 | 1.7 (0.12), -18; 1,2y,2h,3a,3f | 31.7 (2.32), -41; 2y,2h,3f | 34.3 (2.51), -23; 2y,2h,3a,3f |
| tuck 6 | 16.5, 0 | 24.7 | 8.6 (0.52), -2; 1,2y,2h,4d | 14.0 (0.85), 0; 1 | 3.8 (0.23), -4; 1,2y,2h,3a,3f | 31.4 (1.90), -38; 2y,2h | 48.9 (2.96), -31; 2y,2h,3a,3f |
| tuck 7 | 14.6, -8 | 21.9 | 8.7 (0.60), -5; 1,4d | 12.6 (0.86), -7; 1 | 1.3 (0.09), -14; 1,2y,2h,3a,3f | 29.6 (2.03), -38; 2y,2h,3f | 45.2 (3.10), -21; 2y,2h,3a,3f |
| tuck 8 | 13.9, -10 | 20.8 | 9.7 (0.70), -6; 1,3f,4d | 12.1 (0.87), -9; 1 | -0.6 (-0.04), -17; 1,2y,2h,3a | 30.1 (2.17), -36; 2y,2h | 38.3 (2.75), -16; 2y,3a,3f |
| tuck 9.5 | 15.6, -9 | 23.4 | 8.2 (0.52), -3; 1,4d | 13.5 (0.87), -8; 1 | 3.0 (0.19), -15; 1,2y,2h,3a,3f | 29.4 (1.89), -29; 2y,2h,3f | 41.3 (2.65), -14; 2y,3a,3f |

**Why each fails.**
- **C1, Codex's A2** (the stick on the ankle's rest; the body held along the turn's own vertical and over the feet; no
  lean, rail, yaw or slip target): **it leans slower** — at its largest offset (0.20 rad, rail 0) 0.39–0.81× as far at 9
  of the 12 points, and where that offset's own equilibrium is a 161–475° lean (standing tall at 7–8 m/s, Compress at
  8 m/s) it runs away (1.02–1.93×) and fails the wrong way, the feet or the settle; its loop on the picture is less damped (least ζ 0.554–0.618 against the shipped 0.664–0.692) and 2–3 of its runs per stance do not
  settle. The deeper reason is on the picture's own steady turns: **the ankle's rest is a poor handle on the lean** — the
  equilibrium a 0.05 rad offset makes is 12.5° standing tall at 6 m/s but 51° at 7 m/s and 119° at 8 m/s (`results/
  extras.md` §2) — so a fixed offset asks wildly different turns from one speed to the next, and the body, held along the
  turn's own vertical, waits for the turn to build. **But on the measured board its gains are far better damped than the
  shipped design's**: Prony ζ +0.279 Compress, +0.230 the tuck, +0.169 tall, against the shipped design's −0.051, −0.014,
  −0.078 (55 bases of 3.6d's twins; the shipped closure reproduces 3.6d's to the digit, `results/board.md`): 0.25–0.33
  better. That closure matched the game in only 2 of 38 sets (3.6d), so this is a hint for the swing (Q10), not a result.
- **C2a, a held rail lead:** it leans slower, 0.48–0.91×, the more so the larger the lead — rolling the board further in
  under the body pushes the body out. It does not turn further the wrong way (within 0.48° of heading).
- **C2b, a rail lead in time:** the body leans **the wrong way** first (−2.3 to +0.27×) and the board yaws further out — the
  feet rolling the rail ahead of the body throw the body outward (3.6j's `on`, and September's "rolling the rail first
  bogs the board"). It also sends the ankle past its range.
- **C3a, the reference with its own rates:** it meets the faster line everywhere (1.89–3.53×), but turns the wrong way
  37–73 deg/s more at rail 0 and puts the feet over their bound (7–41 ticks).
- **C3b, with the feed-forward along it:** 1.92–3.76×, more wrong way still in yaw, the ankle past its range 70–113 ticks
  and the feet over their bound 107–139 ticks.
- **C4, the weights:** no change of the six main weights by halves and doubles keeps the wrong way, the ankle, the feet
  and the damping at all 12 points; the fastest reaches 1.42× at its slowest point, and on the measured board it is less
  damped than the shipped design (ζ −0.111, −0.112, −0.105): a risk had it passed.

## 6. Note 0.5's diagnostic, deciding nothing (`results/lp.md` last table, `results/diagD.md`)

- **The plan with the twist smooth** (|Δu_t| ≤ 10 N·m a tick) at c = 1 still leans 2.52–3.46× (29.6–48.1°): the twist does
  not need to chatter to hold the nose.
- **Family D** (C3a's reference with the yaw rate's cost × 1, 0.5, 0.25 and the twist's commandScale × 1, 2, 4): every one
  of the nine leans 1.87–1.95× at its slowest point, and every one turns the wrong way further (15–92 deg/s more yaw rate),
  with the feet over their bound in 2–79 ticks and a less damped loop in most. **The quadratic cost does not express
  "no further the wrong way"**: firmer yaw costs and a cheaper twist move the trade, they do not remove it.
- **So the door the plan opens is a constrained plan, not a weight.** A balance that leans as the plan does would have to
  carry the wrong-way limit, the ankle's range and the feet's bound as hard limits (a planned movement fed forward, or a
  constrained predictive controller). On the picture that is within Q5's freedom (the shape of the lean aimed for, and
  its feed-forward), but it is not one of this round's registered candidates, and it drives exactly the channels the
  picture is known to get wrong: the ankle's rest at its range and the twist on the board's yaw (3.6d: the board yaws
  −0.38 rad/s per rad within 3 ticks in Compress where the picture says +0.007; the twist's slip 3.88× the picture's).

## 7. Against Forsyth et al. 2024 (`results/extras.md` §3)

*The picture, the held ask (2 s), rail 0: the heading toward the steer at +0.96 s and the board's roll (the rail) at
+0.5 s.* Forsyth's surfers turn 99° in 0.96 s with about 42° of rail set in about half a second.
- **The shipped design:** 7.8–25.1° of heading by +0.96 s and 6.2–9.3° of rail at +0.5 s (the schedule's rail: 7.6–16.7°
  and 7.5–10.6°). The game is close to its picture for the rail (the coordinator's table: 7.8–11.1° at +0.5 s).
- **C3a, the fastest registered shape:** 17.2–50.1° and 16.0–29.5° — still less than half of Forsyth's turn, and it fails
  the wrong-way line.
- **The plan at c = 1:** 32.3–48.8° of body lean by +0.5 s, with −6.0 to +17.5° of heading by then; its turn after +0.5 s
  was not planned (the plan ends there).
- The picture runs at a constant speed on flat water, so none of this is the game's turn; it says the rail Forsyth
  measures at +0.5 s is 4–7 times what this balance sets, on its own model as in the game.

## 8. For Vicente

You asked why the surfer leans into a turn so slowly, especially in Compress and Crouch. We looked inside the balance's
own head first — its picture of the board — before touching the game.

- **It is not his body.** In the balance's own picture nothing he has is at its limit while he leans in: not his feet's
  strength, not his ankles, not his reaction time, not his muscles. Giving him faster muscles or the hips helps only a
  few percent.
- **It is what the balance aims for.** When you push the stick, the balance immediately aims at the finished turn — the
  full lean — and then tries to get there while also trying to keep the board from swinging and sliding. It does not aim
  at a *movement* into the lean, so it brakes its own lean as it goes. If it aimed at the movement it could lean two to
  three times faster on its picture.
- **But every faster lean we tried turns the board the wrong way first, harder.** To lean in, he has to push the board out
  from under himself, and that swings the nose out before the turn starts. You already feel the shipped version of this;
  the faster versions made it up to four times bigger. None of the designs we were allowed to try leans 1.5 times faster
  without that, so none was built and none is on your game.
- **September's idea — that he can only lean as fast as the turn pulls him — is not what slows him in the first half
  second.** It shows up later, as he arrives at his lean and his feet brake him on the inside edge, which is where your
  "goes over into the turn" falls happen.
- **There is a way, on the picture.** If he pushes the board out hard with his feet *and* twists his hips to hold the nose
  into the turn at the same time, he can lean about three times faster with no more wrong-way swing. The balance as it is
  built cannot find that move by itself. Teaching it would be a new kind of balance (one that plans the lean with hard
  limits), and it leans on exactly the parts of the board's picture we already know are wrong. That is a decision for you.
- **A side finding for the wobble:** Codex's design (A2) leans slower, but tested against the board's measured response
  its way of balancing calmed the board's swing, where today's balance lets it grow. That test has matched the game only
  rarely, but it is worth remembering when we come back to the swing.

## 9. Findings for the coordinator

1. **The gate's decision: no candidate passes.** Table per stance and speed in §5 and `results/cand.md`; 0 of 24 cases for
   every candidate. The round stops at Part 1 as the brief says; nothing in `src` changed (`git diff 402acad2 -- src
   scripts` is empty).
2. **What sets the pace on the picture:** the reference (a steady turn with no rates chasing an ask at 38–41° by +0.5 s)
   and the costs that trade the lean against the board's swing and slip — not the 0.1 s delay (exactly no effect when
   matched), the feet (≤ 0.44 of their bound at +0.5 s), the ankle (its raw command ≤ 0.21 rad of its 0.25), the muscle lag (± 8–13 % for
   half or twice it) or the hips (≤ 9 %).
3. **September's reading on the new rider's picture:** not the pace-setter in the first half second; the feet reach 0.9 of
   their bound only at 0.98–1.00 s, in 4 of 12 points, as the body arrives. The registered rule's literal verdict is "the
   pull" at those 4 points and "the design" at 8; at none does the feet's bound set the ceiling.
4. **The fastest lean, as a curve** (§4): 2.7–3.6× at the shipped wrong way with both commands (the twist holding the yaw,
   at its clamp; still 2.5–3.5× smooth); the ankle alone 1.08–1.82× (0.17× in the tuck at 6 m/s).
5. **A risk named in the measured board:** C4's fastest weights are less damped there (ζ ≈ −0.11 in all stances). **A
   hint:** A2's gains are damped there at +0.17 to +0.28 where the shipped design grows (−0.01 to −0.08), over 55 bases. It
   is the one measurement here that bears on Q10
   (the swing), and it is a model closure that matched the game in 2 of 38 sets.
6. **The next round's candidate, if Vicente wants one:** a planned lean with hard limits (the wrong way, the ankle's range,
   the feet's bound) and its feed-forward — §6. On the exact picture it would meet the gate's lines 1–3 over the first
   half second by construction (what it does after was not solved), which is why the picture cannot judge it: its premise is the ankle→yaw and twist→board channels 3.6d measured wrong.
   It needs option B's measured board first, or the game.
7. **A note on 3.6j's table of the picture** in the brief ("12–16° at +0.5 s", 3.6j's 40° ask, x_31): with the bench's
   own ask (38–41° by +0.5 s) and x_30 the shipped body is 10.2–16.5° at +0.5 s at rail 0, 9.3–14.2° with the schedule's
   rail. The 7.9 m/s reproduction differs from 3.6j's by ≤ 0.2° because `model.ts` stepped the design at 7.9 m/s itself
   rather than the controller's blend (§0.1).

### The edits How the Surfer Moves needs (for the coordinator, on `claude/ride-everything`)

No function, line or switch in the chain changed, so the walk from the pad to the board stands. The options and the
measured problems change:
- **"The balance's own picture leans just as slowly: 12–16° at +0.5 s and 33–37° at +1.0 s"** — add: with the bench's
  own ask it is 10.2–16.5° at +0.5 s and 30.0–44.9° at +1.0 s (3.6l, rail 0); nothing is at a limit there either (the
  feet ≤ 0.44 of their bound, the delay costs nothing on the picture).
- **"A September study on the old rider found the lean can only come in as fast as the turn's pull builds … The
  coordinator's reading, to be tested"** → tested in 3.6l on the new rider's picture: not in the first half second; the
  feet reach their edge only as he arrives at his lean (0.98–1.00 s), and the fastest plan is not bound by them.
- **"A candidate in 3.6l (planned) A2 … 3.6l tests it first on the balance's own picture"** → tested: failed. It leans
  slower (0.39–0.81× as far by +0.5 s at its largest offset, at 9 of 12 points) and runs away where its offset asks an
  impossible lean; the ankle's rest is a poor handle on the lean on the picture (0.05 rad makes a 12–119°
  equilibrium lean depending on speed). Its gains damp the measured board's swing (ζ +0.17 to +0.28 against −0.01 to
  −0.08), a hint for the swing.
- **"3.6l, planned on 2026-11-28 and waiting for your word, studies that pace on the picture first. It builds a design,
  behind a switch, only if one leans clearly faster there."** → 3.6l (2026-11-28, `claude/lean-speed`): the pace is the
  balance's own aim (a finished turn with no movement in it) and costs; every faster design turns the board further the
  wrong way first; no candidate passed the gate; nothing built. The plant allows about 3× faster with the hips' twist
  holding the nose — a constrained plan, not a weight — which leans on the channels the picture gets wrong.
- The page's "Updated" line: add 3.6l's result with the branch head.

The stability README and its baselines do not change: no `src` change. The full report with no switch ran on this branch
before hand-back (§11): 0 regressions, every ride line identical to `baseline-full.json`.

### Still unverified

- **The game.** Everything here is on the balance's own picture. The picture is known to answer the ankle and the twist
  differently from the board (3.6d), and the game's Compress and Crouch already lag their picture by 2–4° at +0.5 s and
  9–15° at +1.0 s (the brief's table, 3.6j's ask). None of the candidates was run in the game (by the brief, none was to be).
- **The plan's turn after +0.5 s.** The plan maximises the lean at +0.5 s; whether a plan that also arrives at the steady
  turn within the limits keeps the 2.5–3.5× was not solved.
- **The feet's bound on the picture uses the turn's load from the plan's own yaw rate** (three passes), not the heave of
  a real board; the picture carries no heave.
- **A2's damping on the measured board** rests on a closure that reproduced the game in 2 of 38 sets.
- **The schedule's-rail picture** steps the controller's own blend at a rail that moves each tick; its predictor is then
  not exact, as in the game. The gate counted both rails.

## 10. Where everything is

- **Tools** (`tools/`, bundled with `npx rolldown <file> -o <s>/<name>.mjs --format esm`, run with `node`):
  `lib.ts` (the picture, the replica, `designOf`, `blendOf`, the measures), `check.ts` (the controls,
  `results/check.txt`), `ship.ts` (items 1–2), `diag.ts` (item 3), `lp.ts` and `lpsolve.ts` (item 4 and note 0.5's smooth
  twist), `evalLib.ts` (the gate), `cand.ts` (item 5), `board.ts` (the measured board; run on
  `<scratchpad>/36d/twins`), `extras.ts` (the twist in the lean-in, A2's equilibria, Forsyth), `diagD.ts` (note 0.5).
- **Results** (`results/`): `check.txt`, `ship.md`, `diag.md`, `lp.md`, `cand.md`, `board.md`, `extras.md`, `diagD.md`.
- **Raw rows** in the session scratchpad's `36l/` (`ship.json`, `lp.json`, `diag.json`, `cand.json`); every table
  recomputes from the tools in seconds (the candidates in 97 s, the measured board in about a minute).

## 11. The stability report (with no switch; `CLAUDE.md`'s rule, before hand-back)

`npm run report:stability -- --mode full --jobs 4` on this branch (`src` identical to `402acad2`'s), 16:22:17–16:51:36
UTC, 227 rides from 33 processes, build `&cueLater=on&plantFloor=6`: **Regressions: 0. Improvements: 0.** All **227 of
227** ride lines are identical to `baseline-full.json` (compared line by line as JSON); the groups' balance falls 11 / 13
/ 14 / 77 (tw-catch / tw-ride / med / big) equal the baseline's (`results/report-full-off.md`). The quick report was not
run separately: no `src` change was made, and its 26 test-wave rides are among the full report's identical lines.

## 12. The coordinator's review (Claude Opus 5.5, 2026-11-28, about 17:10 UTC)

*Checked with the coordinator's own code against the raw rows (`cand.json`, `lp.json`, the report's `rides.jsonl`) and `src`. The builder's text above stands as written, except where this section corrects it.*

**Confirmed.**
- **The gate.** A reader of my own, written from §0.3's prose over `cand.json`, gives 0 of 24 for every candidate. It agrees with the stored verdicts in all 12 × 24 cases, line by line. C4: 728 designs, none qualify, the fastest 1.417× at × [2, 2, 0.5, 2, 2, 0.5]. `cand.ts`, rebuilt from this branch, reproduces `cand.json` exactly and `results/cand.md` to the byte.
- **The harness.** `check.ts`, rebuilt from this branch: the replica equals `PredictiveController.tick` in 48 runs of 600 ticks, `designOf` equals `design()` in 24 designs, and 3.6j's rows reproduce.
- **The fastest lean.** I stepped each stored plan at c = 1 on the balance's model built from `scheduledDesign` with his weights. Each gives the stored lean, 2.74–3.59× the shipped at +0.5 s. Each sits exactly at the shipped design's wrong-way yaw rate and heading, with the ankle at 0.25 rad, the twist at 100 N·m and the feet at 0.39–1.00 of their bound. With the ankle alone, the dual bound puts 1.5× out of reach at 6 of 12 points: tall at 9.5 m/s, Compress at 6 m/s, and the tuck at all four speeds.
- **The measured board.** `board.ts`, rebuilt, reproduces A2's ζ (+0.279 / +0.230 / +0.169). It also reproduces the shipped control (−0.051 / −0.014 / −0.078), which is 3.6d's S0 row (`claude/board-response` `4a50e650`, its README L526).
- **The stability report.** My own comparison of `rides.jsonl` with `baseline-full.json` finds all 227 ride lines identical.

**Corrected.** C3a's extra wrong-way yaw rate at rail 0 is **20–73 deg/s**, not 37–73. The least is the tuck at 9.5 m/s (−9.2 → −29.4 deg/s). The figure 37–73 is the range of each stance's worst, which §2's table reports correctly. The correction applies to §1 item 3, §5 "Why each fails" and the hand-back.

**Added by the coordinator.**
- **The game turns the wrong way first too.** The sample is 3.6j's switch-off bench turns: Big seeds 1–3, full stick from tS 1.0, rides standing at tS 2.5. The board's heading in the world first swings away from the steer on:
  - 20 of 20 rides standing tall, by 4.6° on average;
  - 15 of 16 in Compress, by 3.0°;
  - 9 of 11 in Crouch, by 1.7°.

  The picture gives 4.7–6.2°, 2.0–4.0° and 0–2.3°. At +0.5 s the game's heading is back to +0.1°, +0.7° and +0.7°. So the first half second of a full-stick turn gains no heading, in the game as on the picture. The game's peak heading rate, −30 / −25 / −14 deg/s, is not compared with the model's yaw rate, which is about the leg's axis.
- **What the picture cannot show.** The picture has no rail bite and no capsize.
  - **C3a** takes the rail to 26–51° by +1.0 s, past the 48° bite standing tall at 8 m/s, with the body 11–22° ahead of the pull. The shipped design is at 24–34° and −3 to +14°.
  - **The fastest plan** ends at +0.5 s with the body 32–49° in, while the board has turned −6.0° to +1.7° at 11 of 12 points.
  - **The earlier tries.** In September the old rider's game rides that fed the reference's rate forward at full strength all fell, with the body ahead of a turn that had not built; the shapes that were not fed stayed on but turned slower than today (`docs/research/lean-in-study.md`, on its don't-retry list). C3b is that design on the new rider, and C3a is its reference without the feed-forward. 3.6i's planned lean (E2) put the body ahead of the turn and added falls.
  - **So "about 3×" is a bound on the picture.** It is not a lean the game is known to allow. A planned lean with hard limits would need the rail's bite and the turn after +0.5 s among its limits, and option B's measured board under it.
