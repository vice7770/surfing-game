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

### 0.4 Amendment 1, 2026-11-28, committed 20:20:58 UTC in `a0616361` (the first push said "about 20:25", a slip; a bug fix of the search's merit; the gate is unchanged)

**What had been read.** The registered search (`tools/search.ts`, 3990 / 3990 / 4409 candidates for tall / Compress /
the tuck, 20:03–20:18 UTC) and its registered reader (`tools/combine.ts` → `results/search.md`): **no candidate passes
checks 1, 3, 4 and 5 in any stance**, so check 2 is not reached and nothing passes the gate. Only after that
were the amendment and the note written.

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

### 0.5 Note, 2026-11-28, committed 20:20:58 UTC in `a0616361`: a diagnostic deciding nothing (`tools/diag.ts` → `results/diag.md`)

Where the fitted loop's instability comes from, at the 24 cases with his weights: (a) the fitted plant open loop;
(b) today's K as exact state feedback on it; (c) a K designed on the fitted plant as exact state feedback (is it
stabilisable at all); (d) today's controller (check 1's own closure); (e) (c)'s K with today's filter, predictor and
delay. It cannot pass or fail a candidate.

### The order of the round (UTC, 2026-11-28)

| time | what | commit |
| --- | --- | --- |
| 19:55–20:02 | the brief and the sources read; `glib.ts` written; the controls on today's gains (`check.ts`, `openloop.ts`) | — |
| 20:03:16 | **the pre-registration** of the search, the merit and the gate (§0.1–§0.3), before any candidate | `9111c1cb` |
| 20:03–20:19 | the registered search, three stances at once (`search.ts`), read by `combine.ts` | — |
| 20:20:58 | the search's verdict (nothing passes); **Amendment 1** (the merit's bug) and **note 0.5** registered | `a0616361` |
| 20:21–20:26 | note 0.5's diagnostic; Amendment 1's search (`search2.ts`); the readers `axis.mjs`, `gate.ts` | — |
| 20:38:12 | the write-up | `e4388767` |
| 20:47–21:50 | the full stability report, no switch | this commit |

## 1. The answer

**The gate stops the round. No candidate passes; nothing is built and nothing is served.** Over 12 381 designs in the
registered search (3990 standing tall, 3990 Compress, 4409 the tuck) and 2704 more in Amendment 1's re-run (1186, 985,
533), **not one passes checks 1, 3, 4 and 5 in any stance**, so check 2 is never reached for a candidate and Part 2 is not
started (`git diff 7c1f4198 -- src scripts` is empty).

Two checks bind, and they bind for different reasons (all on the models; the bench's ask; the 12 points tall 0 m,
Compress 0.30 m, the tuck 0.45 m × 6, 7, 8, 9.5 m/s; rail 0 and 12°):

1. **Check 1, the fitted board, fails for every candidate in every stance.** Today's gains on 3.6e's fitted picture are
   not stable in 16 of 24 cases (§0.1). No change of the eight weights and ρ within ×[1/8, 8] fixes it:
   - standing tall and Compress: **every candidate keeps a real unstable mode** (a slow fall-over, not a swing) in at
     least 1 (tall) or 2 (Compress) of its 8 cases; at tall 8 m/s, 12°, 3989 of 3990 candidates have it, and at
     Compress 7 m/s, rail 0, 3989 of 3990;
   - the tuck: 870 candidates have no real unstable mode, but every one of the 4409 is below ζ 0.15 at 6 and 7 m/s at
     12°, where the fitted plant itself grows open loop (|z| 1.107 a tick at 6 m/s); the best reaches −0.491.
   - **Why** (note 0.5, `results/diag.md`): the fitted plant is easily stabilised by state feedback (a gain designed on it
     gives ζ 0.47–0.86 at all 24 cases), and today's own K as state feedback stabilises 19 of 24. What fails is the
     **internal model**: with today's filter and predictor (the picture the estimate and the 0.1 s prediction run on),
     even the fitted plant's own gain is not stable in 16 of 24 cases (15 of them cases where today's is not stable
     either; the tuck at 9.5 m/s, 12°, sits at ζ 0.000). The slow mode is held by the estimator's wrong
     picture, which no weight reaches. Gains alone cannot damp the fitted board.
2. **Check 4, no slower lean and no more wrong-way swing, passes only today's own weights.** Of the 15 085 evaluations,
   the only design meeting check 4 in any stance is today's (by construction). Every weight that leans faster turns the
   board further the wrong way first, on both pictures, and every one that turns it less the wrong way leans slower: on
   the single-axis sweeps (`results/axis.md`; worst change over 16 runs a stance), standing tall the bank's weight × 0.5
   leans +1.68° at +0.5 s and swings −10.2 deg/s more the wrong way, × 2 leans −2.46° and swings +2.2 deg/s less;
   Compress × 0.5 is +1.30° and −35.5 deg/s. This is 3.6l's finding, now with the fitted picture beside today's.

Check 3 (still settles on today's picture, ζ ≥ 0.3) almost never binds (3990, 3988 and 4371 pass). Check 5 binds
mostly with check 4 (it counts the same runs' clamp and bound ticks).

## 2. The search (`results/search.md`, `results/search2.md`)

*Per stance: its 4 points × rail 0 and 12° (8 cases) for checks 1 and 3; × today's and the fitted picture × rail 0 and
the schedule's rail (16 runs) for checks 4 and 5; against today's gains on the same case.*

| stance | search | evaluated | pass 1 | pass 3 | pass 4 | pass 5 | **pass 1, 3, 4, 5** | the best by the merit: its fails |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tall | registered | 3990 | 0 | 3990 | 1 (today's) | 2 | **0** | today's: 1 (the merit was flat at −23, Amendment 1) |
| tall | Amendment 1 | 1186 | 0 | 1186 | 1 (today's) | 1 | **0** | coord2 1: 1, 4y, 4h, 5a, 5t, 5f |
| Compress | registered | 3990 | 0 | 3988 | 1 (today's) | 1 | **0** | today's: 1 |
| Compress | Amendment 1 | 985 | 0 | 985 | 1 (today's) | 1 | **0** | coord2 2: 1, 4y, 4h, 5a, 5t, 5f |
| tuck | registered | 4409 | 0 | 4371 | 1 (today's) | 80 | **0** | coord 0: 1, 4l, 5a, 5f (least ζ fitted −0.494) |
| tuck | Amendment 1 | 533 | 0 | 533 | 1 (today's) | 5 | **0** | coord2 1: 1, 4l, 5a, 5f (−0.491) |

- **Each family** (`results/search.md`): the controls (today's), 3.6l's C4 grid (728), the axis sweeps, the 3000 draws
  and the coordinate searches — none passes in any stance; no C4 grid design passes as one set.
- **The fails of the 20 best by the merit** (registered search): check 1 in all 20 of every stance; then tall 5a 19, 5t
  19, 5f 15, 4l 15, 4y 13, 4h 13; Compress 4h 19, 5f 19, 4y 18, 5a 16; the tuck 4l 20, 5a 20, 5f 10.
- **The best of each stance** (`results/gate.md`, per stance and speed, with its weights and gains beside today's):
  - tall, × [0.26, 8, 0.52, 8, 0.36, 0.19, 0.22, 8, 0.22] on [φ, φ̇, θ, θ̇, r, β, θ_t, ω_u, ρ]: a real unstable
    mode at 6, 7 and 8 m/s (rail 0) and 8 m/s at 12°; on today's picture it leans +4.2 to +4.8° more at +0.5 s and swings
    −6 to −10 deg/s more the wrong way; its gains are mostly 2–5 times today's (the ankle's on the bank 3.86 against 1.06 at
    8 m/s, and its sign on the slip reversed).
  - Compress, × [0.34, 8, 1.40, 8, 0.64, 0.35, 0.64, 0.66, 0.96]: unstable at 6, 7, 8 m/s (rail 0), −0.07 to −0.22 at 12°;
    +2.3 to +3.3° and −4 to −8 deg/s on today's picture.
  - the tuck, × [8, 0.17, 0.81, 8, 0.17, 0.69, 0.26, 0.31, 0.25]: no real unstable mode, ζ fitted −0.491 to +0.191; it
    leans 2.7–5.7° **less** at +0.5 s and swings 0–6.3 deg/s less the wrong way.
  - **On S0 (check 2), the three combined:** tall −0.113, Compress −0.086, the tuck +0.093 (today's −0.078, −0.051,
    −0.014). Two of three would fail check 2 as well.

## 3. The references (reported; neither is a candidate)

| gains | stance | checks 1, 3, 4, 5: fails | least ζ, fitted | least ζ, today's picture | the swing band (1.5–4 Hz) least ζ, fitted | S0 ζ |
| --- | --- | --- | --- | --- | --- | --- |
| today's | tall | 1 | −1 | 0.477 | 0.130 | −0.078 |
| A2's | tall | 1, 4l, 5a, 5t, 5f | −1 | 0.528 | 0.302 | +0.169 |
| today's | Compress | 1 | −1 | 0.531 | −0.167 | −0.051 |
| A2's | Compress | 1, 4l, 5a, 5f | −1 | 0.528 | 0.097 | +0.279 |
| today's | tuck | 1 | −1 | 0.542 | −0.523 | −0.014 |
| A2's | tuck | 1, 4l, 4y, 4h, 5a, 5t, 5f | −1 | 0.517 | −0.496 | +0.230 |

A2's gains (3.6l's C1 cost, with today's filter, predictor and aim) damp S0 and, standing tall and in Compress, the
fitted picture's swing band better than today's; they keep the slow unstable mode in every stance and lean slower
(4l), so they fail checks 1 and 4 and are not built as a second arm.

## 4. Predictions against the results

- **The brief's honest risk** ("the option closest to the page's option C, more tuning on today's picture; 3.6b, 3.6h
  and 3.6i passed nothing that way"): it held. No numeric prediction was registered for Part 1; Part 2's would have been
  registered after the gate, and the gate stopped the round.
- **The brief's known point** (A2's gains damp S0 at +0.279 / +0.230 / +0.169): reproduced to the digit, and it does not
  carry over to the fitted picture: there A2's gains are not stable either.
- **What I could not settle:**
  - whether the slow real mode the fitted picture shows at 6–8 m/s is in the game: the fits were made on 1.0 s
    windows of straight rides, and 3.6e's own closures (Prony on 1.5 s of Ω) read the swing, not a slow fall-over. If
    it is a fitting artefact, check 1 as written asks for something the game does not need. The game's closed twins
    ring at 0.03–0.06 and do not fall over in 1.5 s;
  - the fitted plant at 12° takes straight-ride multipliers at a rail they were not fitted at (3.6m's rule); the tuck's
    12° plant growing open loop is likely that extrapolation;
  - the swing band alone (1.5–4 Hz on the fitted picture) was reported, not searched: a search on that alone with
    checks 3–5 might find weights that damp the ring, but check 4 already passes only today's.

## 5. For Vicente

You said the surfer leans in too slowly, that the balance "is not correctly implemented", and you didn't want a nudge in
the turn. This round tried the smallest possible fix: keep the balance's brain exactly as it is, and only re-tune how
hard it reacts to each thing it feels, choosing the tuning by how it does on the board we actually measured in the game.

- **No tuning works.** We tried about fifteen thousand tunings. None of them makes the measured board's wobble die out
  while also leaning in no slower and swinging the nose no further the wrong way. So nothing was built and nothing
  changed on your game.
- **Why: the brain's picture of the board is the problem, not how hard it pushes.** On the measured board, today's
  balance lets the surfer slowly topple at 6–8 m/s. A balance that could see the board as it really is would catch that
  easily — but this balance predicts the board from its own (wrong) picture, and with that picture no tuning catches
  it. That points straight at 3.6m, which replaces the picture itself.
- **And the old trade is still there.** Every tuning that leans in faster also swings the nose the wrong way first, and
  every one that swings it less leans in slower. Today's tuning sits right on that line.
- **A small hint:** Codex's design (A2) calms the measured board's wobble better than today's, but it leans in slower
  and doesn't catch the slow topple either.

## 6. Findings for the coordinator

1. **The gate's decision: nothing passes; Part 2 not started.** Every candidate's row is in the scratchpad's
   `36o/search-<stance>.json` and `search2-<stance>.json` (the commit keeps the readers' tables); the best per stance
   and the binding checks in §2.
2. **Check 1 is infeasible for gains alone** with today's estimator and predictor (note 0.5): the fitted plant's own LQR
   gain, run through today's filter and predictor, is not stable in 16 of 24 cases, 15 of them where today's is not stable either.
   This is evidence for 3.6m's `loop` arm (the estimate and prediction from the fitted picture) over any re-tuning.
3. **Check 4 passes only today's weights** in all 15 085 evaluations: the lean-against-wrong-way trade of 3.6l holds on
   the fitted picture too, and today's weights sit on it.
4. **A caution for 3.6m's gate:** today's design on the fitted picture has a slow real unstable mode (|z| up to 1.0275
   a tick, 1.6 /s) at 6–8 m/s, which 3.6e's Prony closures could not see. A design built on the fitted picture will
   inherit whatever that mode is; whether the game has it is unsettled (§4).
5. **The merit's bug** (Amendment 1) is in my search, not in the gate; fixing it changed the merit's ranking and found
   nothing new.

### The edits How the Surfer Moves needs (for the coordinator, on `claude/ride-everything`)

No function, line or switch in the chain changed, so the walk from the pad to the board stands. The measured problems
and the options change:
- **The measured problems:** add that today's balance closed on 3.6e's fitted picture (`closedLoop`, 6 ticks, rail 0
  and 12°) is not stable in 16 of 24 cases (a slow real mode at 6–8 m/s in all three stances; growing oscillations at
  12°), where 3.6e's Prony read of the same closure gave 0.072 / 0.083 / 0.127; and that the fitted plant is stabilised by
  state feedback, but not through today's filter and predictor (3.6o note 0.5).
- **The options, option (d) "gains chosen on the measured board" (3.6o):** tested, failed at the gate — about 15 000
  weight sets (stateScale and ρ, ×[1/8, 8], per stance), none passing; the fitted board's damping is out of reach of the
  gains with today's internal model, and every faster lean swings the board further the wrong way first. Nothing built.
- **Option C** ("more switches on today's picture"): add 3.6o as a further result against it.
- **A2:** add that on the fitted picture its gains are not stable either and lean slower; they damp the swing band
  better than today's standing tall and in Compress (0.302 / 0.097 against 0.130 / −0.167).
- The page's "Updated" line: 3.6o's result with the branch head.

The stability README and its baselines do not change: no `src` change.

## 7. The stability report (with no switch; `CLAUDE.md`'s rule, before review)

`npm run report:stability -- --mode full --jobs 2` on this branch (`src` and `scripts` identical to `7c1f4198`'s),
20:47:54–21:50:01 UTC (started once the machine ran 6 game processes), 227 rides from 33 processes, build
`&cueLater=on&plantFloor=6`: **Regressions: 0. Improvements: 0.** All **227 of 227** ride lines are identical to
`baseline-full.json` (compared line by line as JSON); the groups' balance falls 11 / 13 / 14 / 77 (tw-catch / tw-ride /
med / big) equal the baseline's (`results/report-full-off.md`). The quick report was not run separately: no `src` change
was made, and its test-wave rides are among the full report's identical lines.

## 8. Where everything is

- **Tools** (`tools/`, bundled with `npx rolldown <file> -o <s>/<name>.mjs --format esm --platform node`, run with `node`
  from the worktree root): `glib.ts` (the gain path, the fitted picture, the runs, the gate's checks, S0), `check.ts`
  (the controls → `results/check.txt`), `openloop.ts` (→ `results/openloop.md`), `search.ts` (the registered search),
  `combine.ts` (its reader → `results/search.md`), `search2.ts` (Amendment 1 → `results/search2.md`), `diag.ts`
  (note 0.5 → `results/diag.md`), `axis.mjs` (the sweeps → `results/axis.md`), `gate.ts` (→ `results/gate.md`).
- **Raw rows** in the session scratchpad's `36o/` (`search-<stance>.json` 13–14 MB each, `search2-<stance>.json`,
  `combine.json`); each search recomputes in about 15 minutes, the readers in seconds.

## 9. The coordinator's review (Claude Opus 5.5, 2026-11-28, about 21:51 UTC)

### Confirmed

- **The branch and the code.**
  - `97f59167` is on the remote.
  - `git diff 7c1f4198 --stat -- src scripts` is empty, and there is no switch.
- **The full stability report with no switch,** 20:47–21:50 UTC: 0 regressions and 227 of 227 rides identical to `baseline-full.json`. Balance falls are 11 / 13 / 14 / 77 by group, the same as the baseline.
- **The order.** The pre-registration `9111c1cb` comes before any candidate. Amendment 1 fixes the search's merit only, and does not touch the gate.
- **Check 1's premise, by the coordinator's own script** (3.6m's review, §11). Today's design on 3.6e's chosen fit at 6–8 m/s is unstable:
  - at rail 0 in Compress, standing tall, and the tuck at 6 m/s (|z| 1.003–1.026);
  - at 12° in most cases.

  That is 15 of the 18 cases at 6–8 m/s, in line with this round's 16 of 24 over 6–9.5 m/s.

### Added by the coordinator

1. **This round's check 1 was set on a picture the game contradicts.**
   - On 3.6e's fit, today's balance diverges riding straight. In the game it only rings lightly: closed twins 0.033 in Compress, and 2 of 36 straight deep rides fall.
   - So "no gain can damp the fitted board" is a finding about that fit, which the builder already suspected (§6, "whether the game has the slow unstable mode").
   - It is not yet a finding about the game.
   - On 3.6n's R1, which gets the straight rides right, today's design is damped 0.07–0.25 at rail 0.
2. **Note 0.5 still stands, and it matters.**
   - The fitted plant can be stabilised by state feedback (ζ 0.47–0.86).
   - But it cannot be stabilised through today's filter and predictor.
   - So the balance's own estimate and prediction, built on today's picture, are what fail, not its gains. That points to the picture, not to the weights.
3. **Parked, not closed.** A weights search is cheap to rerun with this round's tools once a picture holds on the rail. 3.6q is measuring that now. Until then, a search on a picture that fails on the rail cannot tell the game anything.

**Verdict:** the gate stopped the round as registered, and nothing was built. Option (d) waits for a picture that holds on the rail.

— Claude (*coordinator, surfer track*), 2026-11-28
