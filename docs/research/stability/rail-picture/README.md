# 3.6q: the board measured on the rail — readable nudges in the turn, a rail-fitted picture, checked on the models

*Surfer-track builder, Claude Opus 5.5, xhigh effort, 2026-11-28. Branch `claude/rail-picture`, from
`claude/measured-picture` `f9664840` with 3.6n's `physical-refit/` folder (`claude/physical-refit` `9cacc2df`) and the
brief (`d27d00e1`). The brief is `BRIEF.md` in this folder and is the authority for scope. Model-first: no game build, no
arm, no `src` change planned. His address throughout (the probe's):
`?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6`.*

## 0. Pre-registration, part 1: the probe, the runs and the pilot (committed before any pilot row is read)

**What I had read when writing this.** The brief; `CLAUDE.md`; 3.6m's README §0–§11 (all of it), its
`tools/nudges.ts` and `nudge-run.sh`; 3.6n's README §0–§10 with the coordinator's correction, its `refitLib.ts` (all of
it) and the structure of its frozen fits (`results/fit/fit-<stance>.json`: keys and R1's Compress bin-1 multipliers, as
its README prints them); 3.6d's README (all of it), `responseLib.ts` (`group`, the checks, `linearity`) and
`response-probe.ts` (the scripts, the twins, the kick, the clamp masks, `emitTwins`); 3.6e's `fitLib.ts` (`buildPlant`,
`loadRuns`, `fitSets`, `ltvResp`, `scalesOf`, the bins); 3.6j's `first-probe.ts` (its `long` script); in `src`,
`predictiveBalance.ts` (`plantAt`'s rail correction, `railCorrection`, `SCHEDULE_RAILS`, `blend`'s rail weights) and
`AttachedRider.ts` (the tick's rail argument: the lean asked through `railPull`, capped at `SCHEDULE_RAIL_CAP` 12°).

**What had been run.** The probe of §0.2 bundled (`36q/bin/rail-probe.mjs`, sha1 `e7e70af4…`); **the pilot runs launched
at 21:52:27–21:52:33 UTC** (Big seed 1, three processes) and **the seed-2 Compress run at 21:53:20** (§0.2), whose rows
nobody has opened; the pilot reader (`tools/pilot.ts`) tested for its code path on a copy of 3.6m's seed-1 Compress rows
(already read by 3.6m) with made-up per-frame masks (each frame given the 90-frame OR), whose numbers mean nothing and
are not reported. No fit, design or response of this round has been computed.

### 0.1 Frames, signs and times (3.6d's, 3.6m's)

- The model's signs and state order, x = [φ, φ̇, θ, θ̇, r, β, θ_t, ω_u, δ, τ_a]; a response is per unit model-sign
  command, m = 0 … W ticks (60 Hz) after the kick tick; the eight mechanical states are x's first eight.
- Times tS are s after the ride's first standing frame. The steer starts at tS 1.0.
- **The rail of a set** is the base's tick argument at the kick tick, `kbase.args.rail[ARGS_PRE]` (rad): the
  schedule's rail the balance is designed at, from the lean asked through `railPull`, capped at 12°. It is what
  `scheduledDesign` and every picture in this round are evaluated at. The board's own roll (φ = y0 − y5) is reported
  beside it, not used.
- **A rail set** has a rail at the kick tick ≥ 8° (0.1396 rad) and a kick-tick speed ≥ 4 m/s (3.6e's floor).

### 0.2 The probe and the runs

**The probe** (`rail-probe.ts`): 3.6d's `response-probe.ts` with these additions and nothing else changed:
1. **the held turn** `<stance>:long`: the steer +1 from TURN_AT (1.0 s) for 2 × TURN_FOR (2.0 s), as 3.6j's
   `first-probe.ts` codes it (read-only: the script sends the stick; nothing in the game is written);
2. **`DELTA_SCALES`** (default `1`): the kicked twins are built for every scale s listed, the kick δ × s
   (δ_a = 0.005 rad × s, δ_t = 1 N·m × s), each kick row carrying `scale` and its own `delta`;
3. **`MODES`** (default `open,closed`): which twin modes are built; this round builds open twins only (the open twins
   are the response; no closure is read);
4. **the clamp mask per frame**: each kick row carries `mAf` (the base's) and `mTf` (the twin's) over frames
   kf − 2 … kf + 90 (3.6d's 90-frame ORs `maskA`, `maskT` kept unchanged), so a mask can be read on a shorter window
   and the base's state at the kick frame can be seen.

With its defaults the probe's twins are 3.6d's. The kick and the replay stay the probe's own wrapper of
`PredictiveController.prototype.tick` (no `src` change).

**The runs** (`tools/run.sh`): Canyon Big, PERIODS 12, HOLD 5, TURN_AT 1, TURN_FOR 1, his address, knobs off; one process
per seed and stance (none, compress, crouch), `SCRIPTS` = `TWINS` = `<stance>:left,<stance>:right,<stance>:long`,
`MODES=open`, at most 4 of my processes at once, each started only while fewer than 8 game processes run machine-wide.
- **The pilot:** Big seed 1, `DELTA_SCALES=1,0.5,0.25`, into `scratchpad/36q/pilot/`.
- **The fitting runs:** Big seeds 1–3 at the pilot's chosen scale. Seed 1 is the pilot's own files (the chosen scale's
  twins); seeds 2–3 run after the pilot at the chosen scale only, except seed 2 Compress, started with the pilot at
  all three scales to use a free slot. Not one of their rows is opened before part 2 of this pre-registration is
  committed.
- **The held-out runs:** fresh Big seeds 8–9, the same scripts and the chosen scale, into `scratchpad/36q/heldout/`;
  watched only by the processes' exit and the files' sizes until the fits, σ and every reader are committed; then read
  once.
- The riders read the water and never push it, so a twin's rows do not depend on which other twins share its process.

**The identity control** (before any pilot count is used): on Big seed 1, the pilot's base rides for `<stance>:left`
and `<stance>:right` must give 3.6m's `f` rows (`36m/nudge/big_s1_<stance>.jsonl`) identically, line for line per
script, and every open kick row at scale 1 must equal 3.6m's of the same wave, script, channel, kick time and size in
every field 3.6m's rows carry (`delta` … `d`). 3.6m's bundle was built from this branch's `src` before 3.6m's unread
`DesignWeights.picture` was added; 3.6m's full report showed that addition changes no ride. If the control fails the
round stops and reports.

### 0.3 The pilot (Part 1): readable rail nudges

**The levers** (the brief's Q2), on Big seed 1's rail sets of all three stances and both turn scripts:
- **the kick size:** δ scale s ∈ {1, ½, ¼};
- **the read window:** W ∈ {60, 30, 20} ticks (the 2.5 Hz swing's period is 24), with the mask and the linearity read
  on that window only;
- **the held turn:** `long` beside `left|right`; reported apart; both scripts' sets count in the rule.

**A set** (3.6d's `group()`, unchanged, on the rows of one scale; zero twins excluded): a base ride, a channel and a
kick time with its three sizes (+1, −1, +2 × δ s). The sets counted are those whose base stood at the kick tick (a
`kbase` row) with a kick-tick speed ≥ 4 m/s. **It is readable at (s, W)** if, in this order:
1. it is complete (all three twins kicked, with their differences), passes 3.6d's `pre` (every twin equals the base bit
   for bit before the kick) and `held` (the held command differs by exactly δ s × size);
2. its window W_eff = min(W, the frames to the earliest fall of the base or a twin) is at least 15 ticks;
3. **no clamp bit is met** on any frame kf … kf + W_eff by the base or any of its three twins (`mAf`, `mTf`); a frame
   missing inside the window fails;
4. **3.6d's linearity** over m = 1 … W_eff on y0–y6 and Ω: e_sym ≤ 0.05 and e₂ ≤ 0.10.

**The readable fraction** of a setting: readable rail sets / rail sets, pooled over the three stances, both scripts
(the turn, `left|right`; the held turn, `long`) and the four kick times.

**The rule** (the brief's, with my order and the case it leaves open):
- **The order of cost**, cheapest first: (1, 60), (½, 60), (¼, 60), (1, 30), (½, 30), (¼, 30), (1, 20), (½, 20),
  (¼, 20). *Why smaller kicks before shorter windows:* a smaller kick costs the fit nothing if the board is linear
  (the response is per unit command; the rows keep ten significant digits of each difference), and the linearity lines
  guard the rest; a shorter window throws away the response's later ticks, and at W = 20 less than one period of the
  swing.
- **Take the first setting in that order whose readable fraction is ≥ 40 %.**
- **If none reaches 40 %** and the highest is ≥ 20 %, take the setting with the highest fraction (a tie to the cheaper),
  labelled as below the brief's 40 % line, and go on.
- **If no setting reaches 20 %, stop and report** (open twins cannot read the rail).

**Reported** per setting: the readable fraction pooled, per stance, per script and per stance × script × kick time; the
off-rail sets beside; per check, how many rail sets it stops; per clamp bit (1 the rest at the room, 2 past the hip's
share, 4 the rotor at its torque, 8 the rotor at its range, 16 the twist past its range, 32 the controller's clamp,
64 the kicked twist past the limit), over the rail sets that fail on the mask: the sets meeting it, those where the base
meets it in the window, those where **the base is at it on the kick frame** (the substeps of frame kf, the kick tick's
own), and those where only a twin meets it.

### 0.4 Part 2 is pre-registered below (§0.6–§0.12), before the pilot's counts are read

Part 2 was written and committed while the pilot ran, before any pilot count or any response value of this round was
read (the order table, §0.13). The pilot's chosen setting (s, W) enters it only as a parameter.

### 0.5 My predictions for the pilot (made before any pilot row)

1. The identity control passes (bit for bit).
2. **The base is at its clamps in the turn:** of the rail sets that fail on the mask at (1, 60), most meet the ankle's
   rest at the room (bit 1) or the controller's clamp (bit 32) with the base at it on the kick frame, so a smaller kick
   gains little (≤ 5 points of readable fraction from s 1 to ¼).
3. A shorter window gains more than a smaller kick (the base leaves and meets its clamps through the swing): +5 to +15
   points from W 60 to 20.
4. The held turn's kicks at 1.5–2.5 s are read more often than the turn's at 1.5–2.0 (a steadier rail), but not twice
   as often.
5. **The rule:** no setting reaches 40 % (probability 0.3 that one does); the best lies at 20–35 % (W 20 or 30), so the
   round goes on below the line; probability 0.25 that none reaches 20 % and the round stops.

## 0 (part 2). Pre-registration of the fit, the control, the held-out reader, the bar and the amended gate

*Committed before any pilot count, any fitting row or any held-out byte is read. Since part 1 I had also read 3.6n's
`design/` tools (`picture.ts`, `m.ts`, `designs.ts`, `gate.ts`), 3.6l's `lib.ts` (`measure`, `scheduleRail`,
`askSeries`, `loopDamping`) and `predictiveBalance.ts`'s `blend`. What I had run since part 1: the code paths of the
tools below on development data that decide nothing — the known-plant control on 8 rail windows of 3.6m's seed-1
Compress rows with their clamp masks zeroed (a synthetic response only; no response value read); the design check with
the rail picture's 12° values set equal to R1's (it reproduces 3.6n's R1 gate and design tables, §0.10); the off-rail
control (§0.8), which does not depend on any fitted number.*

### 0.6 The rail picture Q (the brief's Q4)

- **The structure:** R1's (3.6n) on 3.6e's `buildPlant` at his options, per stance and 3.6e's speed bins (unchanged:
  Compress [8.7, 10.1], the tuck [8.5, 10], tall [9.2, 10.4] m/s, by the kick tick's speed).
  - **The water's twelve scales change with the rail:** at the rail r (the tick's schedule rail, §0.1),
    m_k(r) = sign_k · exp((1 − f) ln |m0_k| + f ln |m12_k|), f = min(1, r / 12°), where **m0 is R1's frozen rail-0
    value** of the bin (3.6n's `results/fit/fit-<stance>.json`, `bins[b].R1.mult`, frozen at `fc342d1e`) and **m12 is
    fitted**; sign_k is R1's (every R1 scale is positive). m12 lies in the box [0.25, 4] with that sign, so every m(r)
    does.
  - **Held at every rail** (registered, the brief's question): the board's roll and yaw inertias, the body's frontal
    inertia, the legs' and the trunk's yaw inertias at 1 (the board's and the body's masses, which the rail does not
    change); the twist's kt and ct at R1's values of the bin (the body's joint).
  - **A rail beyond 12°** (registered): the rail the balance is designed at and every set is read at is the schedule's,
    capped at 12° (`SCHEDULE_RAIL_CAP`), so no set has one. In the design, a knot beyond 12° (the 15–40° knots, which
    the blend weights only at the cap between 10° and 15°) takes the 12° values: held, not extrapolated. The board's own
    roll in the steer (past 20°) is the physical rail and is reported, not used.
- **The fitting sets:** the readable rail sets (§0.3's verdict at the chosen (s, W), rail at the kick ≥ 8°, ≥ 4 m/s,
  open) of Big seeds 1–3, the stance's three scripts, both channels; each set over its own window W_s. Seed 1's are the
  pilot's own files at the chosen scale.
- **The groups** (`tools/prep.ts`): a bin with at least 12 readable rail sets is its own group with its own m12; a bin
  with fewer joins its neighbour (bins 0 and 2 join bin 1; bin 1 joins the neighbour with more sets, bin 0 on a tie);
  if a group still has fewer than 12, the stance's three bins are one group (one shared m12, each bin interpolating
  from its own m0). A stance with fewer than 12 in all is not fitted: its picture stays R1 at every rail, reported.
- **The model's response** (`railLib.respR`): following the speed **and the rail** of the base's ticks (`kbase` args),
  the depth held at the kick tick's: x[1] = Γ(v₀, r₀) e, x[m + 1] = Φ(v_m, r_m) x[m], Φ and Γ bilinear between
  discretisations at multiples of 0.25 m/s and 0.5°, each node at its own rail's multipliers. With the rail at 0 (or any
  node) through a window it is 3.6n's `respL`'s arithmetic exactly. *Why the rail too:* in the turn the rail moves at the
  entry and the release, and 3.6e's known plant showed that holding a moving argument fixed biases a fit by 50 % to ×11.
- **The objective:** Σ over the group's sets, m = 1 … W_s and the eight mechanical states of ((G − g) / σ)², σ per
  channel and state the RMS of the group's measured responses over their windows, frozen with the fit.
- **The optimiser:** 3.6n's `plm` unchanged (box LM in ln |m12|); **two starts**, m12 = m0 (R1 at every rail) and
  m12 = 1 (the table); the lowest cost kept.
- **Reported per group:** m12 with the 5–95 % of 3.6n's set-block one-step bootstrap (30 resamples, seed 36), the
  bounds that bind (at a bound with the gradient pushing out), the scaled conditioning κ and the two weakest
  directions, both starts' costs, the relative residual (R1 → Q); in-sample median e of Q, R1 and today's picture and
  the ratios.

### 0.7 The known-plant control (mandatory; it must pass before any game fit counts)

`tools/known.ts`, per stance and group, on the fitting group's own rail windows (the base's speed and rail tick by
tick; no response value is used): the truth is the rail picture with a known m12, **re-evaluated at each tick's own
speed and rail** (no interpolation; `respExact`); its exact time-varying impulse response is the synthetic twin; it is
fitted by the same code, σ rule, groups and starts. Truths: (1) m12 = m0 (no change with the rail); (2) p\* (3.6n's
known water multipliers, [1.6, 0.7, 2.2, 0.5, 1.4, 0.8, 1.9, 0.6, 1.3, 0.75, 1.5, 2.5]); (3) the bound test, p\* with
slipN 8 and rateK 0.1 (reported, no line). **It passes** if in every group of every stance truths 1–2 give every
multiplier within 5 % of its truth and a relative residual ≤ 2 × 10⁻³ (3.6n's lines). A parameter that fails in a group
is held at m0 there (truth and fit), the control is rerun and must pass, and each holding is reported.

### 0.8 The held-out read, the bar and the off-rail control (the brief's Q5)

- **The runs:** fresh Big seeds 8 and 9, the probe and scripts of §0.2 at the chosen scale (`tools/auto.sh`), into
  `scratchpad/36q/heldout/`. Watched only by the processes' exit and the files' sizes. **Opened once**, by the frozen
  `tools/heldout.ts`, after the fits, σ and every reader are committed; it writes the opening time before it reads a
  byte.
- **The reader:** every readable set (§0.3 at the chosen (s, W)) at ≥ 4 m/s, in its stance's bin and group; e over the
  eight states and m = 1 … W_s, σ the group's frozen σ (a stance not fitted: 3.6n's frozen σ of the bin), for Q, R1
  (m0 at every rail) and today's picture (every multiplier 1), each by `respR`. Per stance, on the rail (≥ 8°) and off
  it, per kick time, script, channel and bin: the median e_Q / e_today with its 5–95 % over 2000 resamples of the sets
  by (base ride, kick time), the 25–75 % of the ratios, the sets better; R1 / today's and Q / R1 beside.
- **The bar** (the brief's): **on the rail, the median e_Q / e_today ≤ 0.7 and Q better on ≥ 75 % of the sets; Compress
  decides**, the tuck and standing tall reported by the same rule.
- **Off the rail** (`tools/offrail.ts`): on 3.6n's held-out straight sets (seeds 6–7, opened by 3.6n), with 3.6n's σ, Q
  against 3.6n's own `respL` of R1 — the responses must be identical where the base's rail is 0 — and the medians must
  be 3.6n's 0.451 / 0.386 / 0.452. *Run while writing this (development, deciding nothing): every one of those
  windows has the rail at 0 on every tick, Q = R1 to 0, and 0.451 / 0.386 / 0.452.* It does not depend on m12.

### 0.9 The game's slip in the steer (the brief's Q3; check 5 reads it)

`tools/slip.ts`, on the fitting seeds' base rides (the `kbase` rows at the kick 1.0 s): β on the tick rows (model
sign, as the probe logs it) over tS 1.25–2.0 s, put in the bench's frame by the sign of the lean the tick asks
(β × −sign(bank asked): the bench asks the model's bank negative); per ride the mean over its ticks (at least 30 of 46),
per stance the median over rides [5–95 %], per script and per gate speed band beside. **Check 5 reads the per-stance
median**: its sign, and its size as the bound.

### 0.10 The design check (the brief's Q6, Part 3, model-only): 3.6m's gate amended

- **The picture in the design** (`design/picture.ts`): 3.6n's rule (each stance its own bin by the speed; the depth
  interpolating between the stances, linear for the water's scales, in ln for the rest) with each stance's multipliers
  first taken at the knot's rail by §0.6's rule. The design is 3.6l's `designOf` with his weights, blended as
  `PredictiveController.blend` blends. **Its controls:** with every multiplier 1 the factory equals `scheduledDesign(·,
  HIS)` at all 408 knots (max |Δ| 0); **with m12 = m0 the gate's 24 runs, its dampings and the 408 designs equal 3.6n's
  R1 tables bit for bit** (`tools/same-gate.py`; run in development: 3 504 numbers, max |Δ| 0; the designs max |Δ| 0).
- **The arms:** `loop` (Q's filter, prediction and gains; today's aim) and `full` (Q's aim too), as 3.6m and 3.6n.
- **The checks**, at tall 0, Compress 0.30, the tuck 0.45 m × 6, 7, 8, 9.5 m/s (`design/gate.ts`):
  1. **unchanged:** Q's design on Q, ζ ≥ 0.3 at rail 0 and at the 12° cap, every |z| < 1;
  2. **amended:** it settles (ζ > 0, every |z| < 1) on Q at the 12° cap and on R1 at rail 0; its ζ on today's picture is
     reported, not required;
  3. **unchanged:** on Q with the bench's ask, rail 0 and the schedule's rail, against today's balance on Q: θ(+0.5 s)
     no lower (−0.005°), the most negative yaw rate in 0–0.5 s no lower (−0.05 deg/s), the least heading in 0–0.5 s no
     lower (−0.005°); **the heading at +1.0 s and +1.5 s reported** (Codex's question);
  4. **unchanged:** no more ankle-clamp, twist-clamp or over-the-feet's-bound ticks than today's on Q;
  5. **amended (`full`):** the aim for the bench's largest ask at rail 0 and the schedule's rail within the ankle, the
     twist and the feet, **its slip of the sign of the game's slip in the steer (§0.9) and no larger than it**.
- An arm passes if every check holds at all 12 points. Reported beside: today's design on Q and on R1, each design's
  conditioning at the 408 knots (`design/designs.ts`: failures, Riccati residuals, the loops' largest |z|, |λ|max, ‖K‖)
  and the gains at the gate points.
- **Run on Q after the fits are frozen and before the held-out read**; **an arm counts as passing only if Q also passes
  the bar** (§0.8). Otherwise its table is reported as on a picture that failed the bar. The game build is a separate
  round, on the coordinator's call.

### 0.11 My predictions for part 2 (made before any fitting or held-out data)

1. **The known-plant control passes** in every group (the development run recovered m0 and p\* within 0.5 %); the bound
   test spreads its misfit into other scales, as in 3.6n.
2. **The fits:** the 12° values leave R1's mainly in the yaw and roll-rate terms, and some bounds bind in most groups;
   in-sample on the rail Q / today's 0.55–0.75, R1 / today's 1.2–2.0 (3.6m's review read R1 at 1.74 in Compress).
3. **The held-out read:** Compress on the rail, median e_Q / e_today 0.65–0.85; the bar passes with probability 0.35.
   Off the rail Q is R1 exactly (§0.8).
4. **The game's slip in the steer** is of today's aim's sign (the tail sliding to the outside), 2–6° in size; probability
   0.6.
5. **The gate:** check 3 fails at some points again (the lean against the wrong-way swing, found on every picture so
   far); no arm passes (probability 0.15 that one does).

### 0.12 The automation of the runs (`tools/auto.sh`)

The pilot's processes end while the round may be paused (the usage guard). So `auto.sh` waits for their three exits
(all 0, else it stops), reads the pilot once by the committed `pilot.mjs` with the identity control, applies the
registered rule, and — only if the identity holds and the rule chose a setting — queues the remaining fitting runs
(seeds 2–3; seed 2 Compress already runs at all three scales) and the held-out runs (seeds 8–9) at the chosen scale, at
most 4 of this round's processes at once and only while fewer than 8 run machine-wide. It reads no fitting or held-out
row. The pilot's own output records the time it was opened.

### 0.14 Amendment 1 (2026-11-28, committed before any fit, design or held-out number is read)

**What happened.** `auto2.sh` ran the known-plant control, the three fits, the game's slip and the design check at
23:41–23:42 UTC. I read **only the control** (`known-<stance>.md`). It fails, in each stance's lowest-speed group, for two
reasons, neither a parameter's identifiability (so §0.7's remedy, holding a parameter, does not apply):
1. **A bug: Compress bin 0 gives NaN.** One base ride (seed 2, wave 12, `compress:long`, kicked at 2.5 s at 4.37 m/s)
   slows through 0 to −3.4 m/s inside its 20-tick window while the rider still stands; the plant is not defined at a
   negative speed, and 3.6e's floor of 4 m/s was applied only at the kick tick.
2. **The interpolation misses the known plant on the rail at 4–5 m/s.** `respR`'s bilinear Φ between 0.25 m/s and 0.5°
   nodes is off the exact time-varying response by 1.2–4.9 × 10⁻² on the sets at 4.5–5.1 m/s (tall, the tuck and
   Compress bin 0; 2 × 10⁻⁴–7 × 10⁻⁴ elsewhere), so the fit cannot recover the truth there (17–19 % off; residual
   2.8 × 10⁻³–2 × 10⁻²).

The fits and the design check computed then were **set aside unread** (`scratchpad/36q/superseded-unread/`); the slip
(which reads only the base's β and is untouched by either fix) is kept, unread.

**The amendment.**
- **The speed floor applies over the whole window:** a set whose base's schedule speed is below 4 m/s (or missing) on
  any tick m = 0 … W_s is not read (counted `slowInWindow`), in the fit, the control and the held-out read alike.
- **The response is the exact time-varying one** (`railLib.resp` = `respExact`): the plant discretised at each tick's own
  speed and rail, x[1] = Γ(v₀, r₀) e, x[m + 1] = Φ(v_m, r_m) x[m], depth held at the kick tick's — in the fit, the
  control, the in-sample read, the held-out read and the off-rail control. No interpolation is left between the model
  and the truth, so the control now tests identifiability alone; `respR`'s difference from it is still reported.
- **The off-rail control** compares Q (exact) with R1 by 3.6n's own `respL`; it is no longer bit for bit (3.6n's
  speed interpolation against the exact speed), so it reports the largest response difference and both medians (R1 and
  shipped both exact, beside 3.6n's numbers). Its line becomes: Q's median ratio within 0.01 of 3.6n's 0.451 / 0.386 /
  0.452.
- Nothing else changes: the groups, the bounds, the starts, σ's rule, the lines, the bar and the gate.

### 0.13 The order of the round (UTC, 2026-11-28)

| time | step | commit |
| --- | --- | --- |
| 21:46 | the brief and the reading (§0) | — |
| 21:52:27–21:52:33 | the probe bundled; **the pilot runs launched** (seed 1; 3 processes; 2 others running machine-wide) | — |
| 21:53:20 | the seed-2 Compress run launched (all three scales) | — |
| **21:55:44** | **part 1 of the pre-registration**, before any pilot row is read | `1b7c7e40` |
| 21:56–22:10 | the part 2 tools written; their development runs (§0 part 2's note); `pilot.ts` gains an `identity` field in its JSON (the control's counts and a pass flag, read by `auto.sh`; the rule and the counts unchanged); `prep.ts`'s group size 12 has an environment override `NMIN` used only by the development run | — |
| **22:07:56** | **part 2 of the pre-registration**, before any pilot count, fitting row or held-out byte | `2ca9e524` |
| 22:08:06 | `auto.sh` started (waiting for the pilot) | — |
| 22:09:05 | the tools' type annotations (`tsc --strict` clean; every bundle byte-identical) | `ed5b4a12` |
| **22:09:58** | `auto2.sh`: once the fitting runs exit, it computes the known-plant control, the fits, the game's slip and the design check without reading them; they are read in §0's order (the control first); started 22:10:00 | `14890e1f` |
| 22:40:29–22:41:34 | the three pilot processes exit 0 (2 882–2 941 s) | — |
| **22:41:38** | **the pilot first opened**, by the committed `pilot.mjs` through `auto.sh` (with the identity control); the rule picks δ × ¼, W = 20 | — |
| 22:41:39 | `auto.sh` queues the fitting runs (seeds 2–3) and the held-out runs (seeds 8–9) at δ × ¼ | — |
| **22:42:55** | the pilot's result (§1) | `3b2df0f0` |
| 23:01:44–23:40:59 | the six fitting runs exit 0 (seed 2 Compress at all scales, 4 104 s; the others at δ × ¼, 1 592–1 880 s) | — |
| 23:29–23:41 | the held-out runs start (seeds 8 Compress, tuck, tall and 9 Compress so far) | — |
| 23:41:06–23:42:16 | `auto2.sh`: the slip, the control and the fits computed | — |
| 23:42:18 | **the known-plant control read: it fails** (§0.14) | — |
| **23:44:42** | **amendment 1** (§0.14), before any fit, design or held-out number is read | `fd1162b1` |
| 23:44:52–23:48:11 | the known-plant control under amendment 1: passes | `97da506d` (23:48:28) |
| 23:48:28–23:50:06 | the three rail fits (39–54 s a group) | — |
| **23:50:15** | **the frozen fits** (sha1 Compress `dbd62311…`, tuck `69567f09…`, tall `cc74211e…`), then first read | `4a226421` |
| 23:50:20–23:50:50 | the slip read; the design check on Q (the designs, the amended gate) | `05453a2e` (23:50:53) |
| 23:51–23:52 | the off-rail control under amendment 1; the README's §2–§5 | `3703e1f2` (23:52:58) |
| 23:55:07–00:18:06 | the six held-out runs exit 0 (1 321–1 624 s; 5.4–17.2 MB) | — |
| **00:18:47 (2026-11-29)** | **the held-out files first opened**, by the frozen `heldout.mjs` (sha1 `d018ef1f…`, listed at `fd1162b1`), read once | — |
| (this commit) | the held-out result, the write-up, the runs archived (`runs/heldout.tar.gz`) | |

---

## The answer

- **The pilot:** open twins read the rail only with a quarter of 3.6d's kick (δ_a 1.25 × 10⁻³ rad, δ_t 0.25 N·m) and a
  20-tick window (0.33 s): **28.8 % of the rail sets** on Big seed 1 (Compress 48 %, the tuck 30 %, tall 14 %), below
  the brief's 40 % line and above its 20 % stop. The base itself rides into its ankle, hip and twist limits during the
  turn, after the kick, so a smaller kick clears no clamp; only the shorter window leaves them out (§1).
- **The known-plant control passes** (after amendment 1: the window's speed floor and the exact response) in every group
  (§2).
- **The rail picture Q passes the bar in Compress on fresh waves:** on Big seeds 8–9, never seen, on the rail (12°),
  Q's median error is **0.489** of today's picture's [5–95 %: 0.402, 0.701], better on **23 of 27** sets; R1 there is
  0.995 (no better than today's). The tuck 0.794 (14 of 17) and tall 0.741 (17 of 20) do not pass. Off the rail on 3.6n's
  straight seeds 6–7 Q is R1 (0.451 / 0.386 / 0.452). **But at the turn's entry** (kicks at 1.0 s, the schedule's rail
  building from 0 to 12° inside the window) Q is worse than R1 in every stance (Q / R1 1.09 Compress, 1.43 the tuck,
  1.09 tall), and in the tuck worse than today's (1.127) (§6).
- **The game's board barely slips in the steer:** 0.5–0.7° (median, tS 1.25–2.0 s), of today's aim's sign (§4).
- **The amended gate stops the round: no arm passes** (`loop` 0 of 12, `full` 0 of 12). Q's designs are well
  conditioned at all 408 knots and settle on Q and on R1 (checks 1–2 everywhere), but on Q they still swing the nose the
  wrong way harder first at every point (check 3), and Q's own aim asks for far more slip than the game's board makes
  (check 5) (§5). Nothing is built; the game is unchanged (no `src` change in this round).

---

## 1. The pilot: readable rail nudges (Part 1)

*Input: 3.6q's probe (`rail-probe.mjs`, sha1 `e7e70af4…`), Canyon Big seed 1, PERIODS 12, HOLD 5, his address, knobs off;
`<stance>:left|right|long` each with its open twins at δ × 1, ½ and ¼ (δ_a 0.005 rad, δ_t 1 N·m); 3.6d's checks with
the mask and the linearity read on the window only. A rail set: the schedule's rail at the kick tick ≥ 8° (all 156 at
11.2–12°, median 12°, the cap) and ≥ 4 m/s. Read once at 22:41:38 UTC by the committed reader. `results/pilot/`.*

**The identity control passes:** the base rides' `f` rows of `<stance>:left|right` are 3.6m's, 5 698 of 5 698 identical,
and every open kick row at scale 1 is 3.6m's in every field, 1 950 of 1 950 (none missing). So the probe's additions
change nothing it already had.

**The readable fraction of the rail sets** (Big seed 1; readable / rail sets):

| δ scale, W | all | Compress | the tuck | tall | the turn (left, right) | the held turn | off the rail (beside) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1, 60 (3.6m's) | 4 / 156 (3 %) | 3 / 46 | 1 / 46 | 0 / 64 | 4 / 104 | 0 / 52 | 7 / 72 |
| ½, 60 | 6 (4 %) | 4 | 2 | 0 | 5 | 1 | 3 |
| ¼, 60 | 11 (7 %) | 8 | 3 | 0 | 9 | 2 | 5 |
| 1, 30 | 17 (11 %) | 6 | 6 | 5 | 14 | 3 | 34 |
| ½, 30 | 21 (13 %) | 11 | 4 | 6 | 17 | 4 | 34 |
| ¼, 30 | 33 (21 %) | 16 | 11 | 6 | 26 | 7 | 40 |
| 1, 20 | 30 (19 %) | 12 | 11 | 7 | 26 | 4 | 54 |
| ½, 20 | 37 (24 %) | 17 | 10 | 10 | 32 | 5 | 60 |
| **¼, 20** | **45 / 156 (28.8 %)** | **22 / 46 (48 %)** | **14 / 46 (30 %)** | **9 / 64 (14 %)** | 36 / 104 (35 %) | 9 / 52 (17 %) | 63 / 72 (88 %) |

**Why the rail sets are not read** (per setting, `results/pilot/pilot.md`): 14 of 156 fall within 15 ticks; then **the
mask stops 114 / 96 / 84 sets at W 60 / 30 / 20, the same at every kick size**, and the linearity 24 → 17 at W 60 and
28 → 13 at W 20 as the kick shrinks from 1 to ¼.

**The clamps are the base's own, met after the kick, not at it.** In every set the mask stops, the base itself meets
the clamp inside the window (the only twin-only bit is 64, the kicked twist past its limit, in 3 of tall's sets at
scale 1). On the kick frame the base is rarely at it: in Compress at (¼, 20) the rest at the room (bit 1) is met in 8
sets and the base is at it on the kick frame in 0; past the hip's share (bit 2) 12 and 2; the twist past its range
(16) 6 and 0; the controller's clamp (32) 8 and 0. Standing tall meets the most (bits 1, 2, 16 and 32 in 30–34 of its
rail sets at W 20; the base at bit 1 or 2 on the kick frame in 12–14). So **a smaller kick cannot clear a mask**: the
base rides into its limits during the turn whatever the twin does; only a shorter window leaves them out, and a smaller
kick helps only the linearity.

**The rule's result: δ × ¼ (δ_a 1.25 × 10⁻³ rad, δ_t 0.25 N·m), W = 20 ticks (0.33 s), 28.8 % — below the brief's 40 %
line, above its 20 % stop.** The round goes on, labelled so. The read window is shorter than one period of the 2.5 Hz
swing (24 ticks), and the readable rail sets of seed 1 are all at 8.6–11.7 m/s and 11.2–12° (every readable set's
window is the full 20 ticks).

**My pilot predictions (§0.5) against this:**

| # | predicted | found |
| --- | --- | --- |
| 1 | the identity holds | **held** (bit for bit) |
| 2 | the base is at its clamps on the kick frame, so a smaller kick gains ≤ 5 points | **half right:** the clamps are the base's own and a smaller kick clears none of them, but the base is rarely at them on the kick frame (it rides into them later); the smaller kick gains 4–10 points, all through the linearity |
| 3 | a shorter window gains 5–15 points | **wrong in size:** 22 points at δ × ¼ (7 % → 29 %), 16 at δ × 1 |
| 4 | the held turn reads more often than the turn | **wrong:** 17 % against 35 % at the chosen setting; the held turn's kicks at 2.0–2.5 s meet the clamps most |
| 5 | no setting reaches 40 %; the best 20–35 % at W 20 or 30; P(stop) 0.25 | **held:** the best is 28.8 % at (¼, 20) |

## 2. The known-plant control (§0.7, under amendment 1): it passes

*Input: the fitting groups' own rail windows (Big seeds 1–3, δ × ¼, W 20, the readable rail sets after the window's
speed floor: Compress 47 sets in two groups, the tuck 26 in one, tall 36 in two), the base's speed and rail tick by
tick; the truth's exact time-varying response over 20 ticks, the eight mechanical states, the model's frame; fitted by
the round's own code, σ rule, groups and starts. `results/known/`; the control as first read, before the amendment, is
kept beside (`known-<stance>-before-amendment1.md`).*

| stance, group (sets) | truth 1, no change: worst error, residual | truth 2, p\*: worst error, residual | the bound test (reported): worst error, bounds bound | `respR`'s interpolation against the exact response |
| --- | --- | --- | --- | --- |
| Compress 0+1 (24) | 0.00 %, 0 | 0.00 %, 7.7 × 10⁻¹⁶ | 111 % (yawN); slipN↑ yawN↑ slipK↓ rateN↓ rateK↓ | 1.7 × 10⁻² |
| Compress 2 (23) | 0.00 %, 3.7 × 10⁻¹⁶ | 0.00 %, 9.4 × 10⁻¹⁶ | 400 % (slipK); 5 bounds | 2.0 × 10⁻⁴ |
| the tuck 0+1+2 (26) | 0.00 %, 0 | 0.00 %, 1.1 × 10⁻¹⁵ | 100 % (yawN); 4 bounds | 1.5 × 10⁻² |
| tall 0 (15) | 0.00 %, 1.3 × 10⁻¹⁵ | 0.00 %, 9.4 × 10⁻¹⁶ | 111 % (yawN); 5 bounds | 1.2 × 10⁻² |
| tall 1+2 (21) | 0.00 %, 0 | 0.00 %, 4.1 × 10⁻¹⁶ | 88 % (rollN); 3 bounds | 6.9 × 10⁻⁴ |

- **Every multiplier of both truths is recovered, in every group**, from both starts; nothing is held.
- **The bound test** binds the two scales put outside the box and spreads the misfit into three or four others (to
  their bounds, 88–400 % off), as in 3.6n: a bound that binds in a game fit locates a misfit; it does not measure that
  scale.
- **The first control (before amendment 1) failed** in each stance's slowest group: a NaN (Compress, a base slowing
  through 0 m/s) and the interpolation's 1–5 % miss at 4–5 m/s on the rail (§0.14).

My prediction 1 (§0.11) held once the interpolation was removed; I had not foreseen the interpolation's miss on the rail.

## 3. The rail fits (in-sample, Big seeds 1–3)

*Input: the readable rail sets of Big seeds 1–3 (δ × ¼; W 20 ticks, 0.33 s; rail at the kick 11.2–12°, the schedule's
cap; ≥ 4 m/s over the whole window), both channels, the three scripts; per unit model-sign command, the eight
mechanical states, each scaled by its group's RMS; the exact speed-and-rail-following response. R1's rail-0 values
frozen; the 12° values fitted. Every multiplier, bootstrap and weakest direction: `results/fit/fit-<stance>.md`, frozen
at `4a226421` (sha1 in `results/fit/sha1.txt`).*

**Which sets.** Of the rail sets at ≥ 4 m/s, readable after the window's floor: Compress 47 of 146 (32 %), the tuck 26 of
136 (19 %), tall 36 of 200 (18 %). The groups: Compress bins 0+1 (11 + 13) and bin 2 (23); the tuck one group (8 + 14
+ 4); tall bin 0 (15) and bins 1+2 (14 + 7).

| stance, group (sets) | relative residual: R1 at every rail → Q | in-sample median e: today's / R1 / Q | Q / today's (better) | R1 / today's | κ | bounds binding at 12° (↓ 0.25, ↑ 4) |
| --- | --- | --- | --- | --- | --- | --- |
| Compress 0+1 (24) | 0.729 → 0.563 | 0.578 / 0.633 / 0.384 | **0.649** (23 of 24) | 0.962 | 12.2 | rollK↓ yawK↓ rateK↓ |
| Compress 2 (23) | 0.737 → 0.579 | 0.597 / 0.617 / 0.233 | **0.374** (22 of 23) | 1.053 | 40.6 | rollY↓ rollK↓ slipK↑ rateN↓ |
| the tuck 0+1+2 (26) | 0.696 → 0.577 | 0.643 / 0.657 / 0.503 | **0.859** (20 of 26) | 1.051 | 8.2 | rollK↓ slipK↑ yawK↓ rateK↓ |
| tall 0 (15) | 0.626 → 0.457 | 0.523 / 0.605 / 0.419 | **0.767** (11 of 15) | 0.951 | 10.7 | rollK↓ slipK↑ yawK↓ rateK↓ |
| tall 1+2 (21) | 0.615 → 0.363 | 0.590 / 0.599 / 0.366 | **0.595** (21 of 21) | 0.974 | 13.2 | rollY↓ rollK↓ slipK↓ yawK↓ rateK↓ |

Compress's multipliers, R1 at rail 0 → Q at 12° [5–95 % bootstrap] (the tuck's and tall's in `results/fit/`):

| | bins 0+1 (R1's bin 1 shown) | bin 2 |
| --- | --- | --- |
| roll: N, Y, K | 1.73 → 2.22 [1.67, 2.88]; 0.54 → 0.27 [0.25, 0.71]; 1.00 → 0.25↓ | 0.25 → 1.16 [0.57, 1.56]; 2.08 → 0.25↓; 0.25 → 0.25↓ |
| slip: N, Y, K | 3.06 → 0.69 [0.51, 1.07]; 2.08 → 0.67 [0.41, 1.25]; 3.05 → 0.77 [0.25, 4.00] | 4.00 → 2.01 [1.55, 2.25]; 3.01 → 0.55 [0.25, 0.96]; 2.99 → 4↑ |
| yaw rate: N, Y, K | 1.41 → 1.91 [1.30, 2.07]; 2.09 → 3.12 [2.37, 3.49]; 0.25 → 0.25↓ | 1.91 → 0.77 [0.63, 1.09]; 2.37 → 2.68 [2.50, 3.17]; 0.25 → 0.41 [0.25, 4.00] |
| roll rate: N, Y, K | 0.25 → 1.31 [0.34, 1.94]; 0.87 → 2.78 [1.44, 3.58]; 4.00 → 0.25↓ | 2.19 → 0.25↓; 2.77 → 1.14 [0.41, 4.00]; 0.25 → 0.87 [0.25, 4.00] |

1. **On the rail the board answers unlike R1's straight-ride picture, and a refit at 12° captures much of it.** On the
   fitting sets R1 is no better than today's picture (0.95–1.05), as 3.6m's review found; the rail fit brings the error
   to 0.37–0.86 of today's, better on 22–23 of 23–24 sets in Compress.
2. **What changes with the rail:** the yaw moment per slip (`slipN`) falls (Compress and standing tall from R1's ×3–4 to
   ×0.7–2.0; the tuck 1.28 → 1.01);
   the side force per yaw rate (`yawY`) rises to ×2.2–3.4; the roll's own damping (`rateK`) falls to its 0.25 floor
   where R1 had ×4 (Compress bin 1, tall bin 1); the roll moment per roll (`rollK`) goes to its floor in every group.
   The roll moment per yaw rate (`yawK`) stays on its 0.25 floor, as in every fit since 3.6n.
3. **The box still binds** in every group (3–5 scales), and the bootstrap of several free scales spans most of the box
   (Compress 0+1 `slipK` [0.25, 4]; bin 2 `yawK`, `rateY`, `rateK`), so a 20-tick window identifies the 12° picture
   only partly; κ 8–41. Both starts end at the same cost in every group.

My prediction 2 (§0.11): the 12° values leave R1's mainly in the yaw and roll-rate terms — **partly** (the slip's and the
roll's terms move as much); bounds bind in most groups — **held** (in all); in-sample Q / today's 0.55–0.75 — **held
in 3 of 5 groups** (0.37 and 0.86 outside); R1 / today's 1.2–2.0 — **wrong** (0.95–1.05 on this 20-tick window).

## 4. The game's slip in the steer (§0.9)

*Input: the base rides of Big seeds 1–3 (all three scripts; their ticks are the same at every δ), β on the tick rows over
tS 1.25–2.0 s, model sign in the bench's frame; the rides' mean speed 9.4–10.0 m/s, the schedule's rail 12°.
`results/slip/`.*

| stance | rides | β (model, the bench's frame), median [5–95 %] | toward the steer, deg | left / right / held turn, deg |
| --- | --- | --- | --- | --- |
| Compress | 31 | +0.0121 rad [−0.054, +0.042] | **−0.69°** [−2.38, +3.09] | −0.65 / −0.81 / −0.65 |
| the tuck | 35 | +0.0092 rad | **−0.53°** [−1.68, +3.59] | −0.54 / −0.53 / −0.54 |
| tall | 39 | +0.0116 rad | **−0.67°** [−1.10, +1.75] | −0.58 / −0.70 / −0.58 |

**The game's board barely slips in the steer: about 0.5–0.7°, of today's aim's sign** (today's aim asks −3 to −12° for
the bench's largest ask). The 5–95 % straddles 0 in every stance, so the sign is that of the median only. Check 5's
bound is therefore tight: an aim must ask under 0.7° of slip.

My prediction 4 (of today's aim's sign, 2–6° in size; p 0.6): **the sign held, the size was wrong** (0.5–0.7°).

## 5. The design check on Q (§0.10; before the held-out read)

*Input: Q's frozen multipliers at his schedule's 408 knots; `designOf` with his weights; 3.6l's bench (a full stick for
1 s, 600 ticks, constant speed, flat water, rail 0 or the schedule's rail ≤ 12°); angles and rates toward the steer,
deg; the model's frame. `results/design/gate-Q.md`, `designs-Q.md`.*

**Controls:** with every multiplier 1 the factory equals `scheduledDesign(·, HIS)` at 408 knots (max |Δ| 0); 3.6m's
controls 2 and 3 reproduce 3.6l's rows (max |Δ| 0); with m12 = m0 the gate and the designs are 3.6n's R1 tables bit for
bit (3 504 numbers, max |Δ| 0; §0.10).

**The designs are well conditioned:** none of the 408 fails or is ill-conditioned; control Riccati residual
≤ 9.5 × 10⁻¹⁴, filter ≤ 3.9 × 10⁻¹⁶; the LQR loop's largest |z| 0.937–0.985; ‖K‖₂ 0.66–10 × today's except at 40° knots
(×24–37, never blended under the 12° cap). **The ankle's gain on the slip changes sign** at rail 0 (as on R1) and at 12°
too: Compress 7 m/s, 12°: −0.695 rad/rad against today's +0.268.

| check (12 points) | `loop` | `full` |
| --- | --- | --- |
| 1 damps on Q (ζ ≥ 0.3 at rail 0 and the cap) | 12 (ζ 0.655–0.702 / 0.393–0.535) | 12 |
| 2 (amended) settles on Q at the cap and on R1 at rail 0 | 12 | 12 |
| 3 no slower lean, no more wrong-way yaw or heading | **0** | **0** |
| 4 no more clamp or over-bound ticks | 2 | 6 |
| 5 (amended, `full`) the aim possible, the game's slip sign, no larger | — | **0** |
| **passes** | **0 of 12** | **0 of 12** |

- **Why check 3 fails** (Compress, rail 0, 6 / 7 / 8 m/s, today's → `loop`): θ(+0.5 s) 15.5 / 15.6 / 14.9° → 22.8 /
  23.3 / 23.2° (faster), but the most negative yaw rate in 0–0.5 s −11.1 / −14.9 / −15.6 → −20.3 / −20.5 / −18.8 deg/s
  and the least heading −2.9 / −3.4 / −3.1 → −5.0 / −5.3 / −4.8°. At the schedule's rail the same: θ 15.2 → 26.4° at
  6 m/s, the yaw rate −14.5 → −33.9 deg/s. `full` leans at or a little above today's pace and still swings the nose
  out harder (Compress 6 m/s, the schedule's rail: −29.8 against −14.5 deg/s).
- **The heading later** (Codex's question; Compress, the schedule's rail, 6 / 7 / 8 m/s, today's / `loop` / `full`):
  ψ(+1.0 s) 44.5 / 70.0 / 56.3°, 35.1 / 60.5 / 44.9°, 26.7 / 42.3 / 35.6°; ψ(+1.5 s) 119.5 / 103.0 / 84.7°, 129.2 / 110.1 /
  85.9°, 71.3 / 72.8 / 59.7°. So on Q at the schedule's rail both arms are further round at +1.0 s and behind today's
  at +1.5 s in Compress at 6–7 m/s. At rail 0 `loop` leads today's at +1.0 and +1.5 s at every point but tall 6 m/s
  (+1.5 s); `full` trails it at +1.0 s at tall 6–7 and Compress 6 m/s.
- **Why check 5 fails:** at rail 0, Q's aim asks the slip of the other sign (+3.1 to +5.3° toward the steer at 6–8 m/s,
  as R1's did); at the schedule's rail it has the game's sign but is larger than the game's 0.5–0.7° (Compress −20 to
  −33°, past the ankle's range at 6–8 m/s). Today's aim (−3 to −12°) would fail the amended check too.
- **Beside: today's design on Q** is unstable at the 12° cap at 6 of 12 points (Compress 6–8, the tuck 6–7, tall 9.5 m/s;
  |z| up to 1.062), and damped at rail 0 everywhere but Compress 9.5 (−0.032). **And at tall 9.5 m/s on the schedule's
  rail every balance diverges on Q**, today's included (θ 130–351° by +1 s, the ankle clamped 561–576 of 600 ticks):
  Q's own design is damped there at the cap (0.393) but not through the bench's rail sweep with the clamps.
- **Q's design on today's picture** (reported, no longer required) is unstable at the cap at 9 of 12 points.
- **At rail 0 the gate's rows are 3.6n's R1 rows exactly** (Q is R1 there, and the blend at rail 0 weights only the
  rail-0 knots), so everything new in this table is at the schedule's rail and the 12° cap.

My prediction 5 (§0.11): check 3 fails at some points, no arm passes (p 0.15 that one does) — **held** (check 3 fails at
all 12; 0 of 12).

## 6. The held-out read: fresh Big seeds 8–9, read once (§0.8)

*Input: 3.6q's probe at δ × ¼, Canyon Big seeds 8 and 9, PERIODS 12, HOLD 5, his address, knobs off,
`<stance>:left|right|long` with their open twins; first opened at **00:18:47 UTC (2026-11-29)** by the frozen reader.
The readable sets at W 20 (≥ 4 m/s through the window): on the rail (all at 12°) Compress 27, the tuck 17, tall 20; off
the rail (all kicked at 1.0 s, the steer's first tick) 24 / 24 / 19. e over the eight mechanical states and m = 1 … 20
(0.33 s), the model's frame, σ the fitting group's frozen σ; every picture following the base's speed and rail tick by
tick. `results/heldout/heldout.md`.*

| stance, where | sets | median e_Q / e_today [5–95 %] | Q better | R1 / today's (R1 better) | Q / R1 (Q better) | the bar |
| --- | --- | --- | --- | --- | --- | --- |
| **Compress, on the rail** | 27 | **0.489** [0.402, 0.701] | **23 of 27** | 0.995 (14) | 0.615 (21) | **passes** (≤ 0.7, ≥ 75 %) |
| … kick 1.5 s (the turn's middle) | 12 | 0.372 [0.328, 0.422] | 11 of 12 | 0.969 | 0.362 | |
| … kick 2.0 s (the release) | 8 | 0.910 [0.649, 1.051] | 5 of 8 | 1.086 | 0.848 | |
| … kick 2.5 s (after it) | 7 | 0.574 [0.441, 0.701] | 7 of 7 | 0.625 | 0.775 | |
| … the held turn | 4 | 0.372 | 4 of 4 | 1.007 | 0.362 | |
| Compress, off the rail (the entry) | 24 | 0.760 [0.718, 0.819] | 24 of 24 | **0.685** (24) | **1.089** (6) | |
| **the tuck, on the rail** | 17 | **0.794** [0.623, 0.803] | 14 of 17 | 0.973 (9) | 0.808 (15) | fails (reported) |
| the tuck, off the rail (the entry) | 24 | **1.127** [1.068, 1.150] | 6 of 24 | 0.754 (24) | **1.426** (0) | |
| **tall, on the rail** | 20 | **0.741** [0.616, 0.873] | 17 of 20 | 1.001 (10) | 0.807 (13) | fails (reported) |
| tall, off the rail (the entry) | 19 | 0.717 [0.506, 0.825] | 19 of 19 | 0.689 (19) | 1.091 (9) | |

**The off-rail control** (3.6n's straight seeds 6–7, 3.6n's σ, W 60; `results/offrail/`): every window has the rail at
0 on every tick; Q's exact response against 3.6n's interpolated R1 differs by at most 7.3 × 10⁻⁴; the medians are
**0.451 / 0.386 / 0.452** (Compress / the tuck / tall), 3.6n's numbers to the digit, and the same with R1 and the shipped
picture both exact. So R1's straight-ride result holds, as it must.

1. **In Compress, Q predicts the board on the rail at half today's picture's error, on waves it has never seen** (0.489,
   23 of 27), where R1, the straight-ride picture, is no better than today's (0.995): it is the first picture of the
   board to pass a bar on the rail. The margin is narrow (the interval reaches 0.701), and the release kicks (2.0 s) are
   barely better than today's (0.910).
2. **The tuck and standing tall do not pass** (0.794, 0.741): better than today's on most sets, not by enough.
3. **The turn's entry is not the rail.** At the 1.0 s kicks the schedule's rail goes from 0 to 6.4° in 5 ticks and to 12°
   by 10 ticks, so the window holds the rail's build. There Q's log-linear multipliers between 0 and 12° — fitted at
   neither end of the build but at 12° — are worse than R1's straight-ride values in every stance, and in the tuck
   worse than today's picture (1.127, worse on 18 of 24). The 12° picture does not describe how the board answers
   while the rail is being set.
4. The windows are 0.33 s, shorter than one period of the swing (24 ticks): the bar is read on the first third of a
   second after each nudge, not on 1 s as 3.6e's and 3.6n's were.

My prediction 3 (§0.11): Compress on the rail 0.65–0.85, P(pass) 0.35 — **wrong in size, in Q's favour** (0.489,
passes); off the rail Q = R1 exactly — **held on straight rides**, but I had not foreseen the entry, where the rail
moves inside the window.

## 7. My predictions against the results

| # | predicted | found |
| --- | --- | --- |
| pilot 1 | the identity holds | **held** |
| pilot 2 | the base sits at its clamps at the kick, so a smaller kick gains ≤ 5 points | half: the clamps are the base's, met **after** the kick; the smaller kick gains 4–10 points, all through the linearity |
| pilot 3 | a shorter window gains 5–15 points | **more**: 16–22 points |
| pilot 4 | the held turn reads more often | **wrong**: 17 % against the turn's 35 % |
| pilot 5 | no setting reaches 40 %; the best 20–35 % at W 20 or 30 | **held**: 28.8 % at (¼, 20) |
| 1 | the control passes | **held after amendment 1** (the interpolation failed it first) |
| 2 | the 12° values move in the yaw and roll-rate terms; bounds bind; Q / today's 0.55–0.75, R1 / today's 1.2–2.0 in-sample | the slip's and the roll's terms move too; bounds bind in every group; Q / today's 0.37–0.86; **R1 / today's 0.95–1.05** |
| 3 | held-out Compress 0.65–0.85; P(pass) 0.35 | **0.489, passes**; the tuck and tall fail; the entry worse than R1 |
| 4 | the game's slip of today's aim's sign, 2–6° | sign **held**, size **0.5–0.7°** |
| 5 | check 3 fails somewhere; no arm passes (P 0.15 that one does) | **held**: check 3 fails at all 12; 0 of 12 |

## 8. For Vicente

**What was tried.** The balance carries a picture of how the board answers its ankle and its hips. Last round's
physical picture (3.6n) predicted the board well riding straight, but on the rail, where you turn, it was no better
than today's picture. So this round nudged the bots during their turns — with kicks a quarter of the size used before,
and read over a third of a second — and refitted the picture at the rail.

**What it found.**
- **In the middle of a turn the body is at its limits.** In most nudges during the turn, the bot's own ankle, hips or
  twist reach their limits within a second, whatever the nudge does, so only short, small nudges can be read: about a
  third of them in Compress, fewer in Crouch and standing tall.
- **On the rail, in Compress, the new picture predicts the board at half the error of today's**, on two fresh waves it
  had never seen (better on 23 of 27 nudges). That passes the bar set in advance. Crouch and standing tall improve less
  (about three quarters of today's error) and do not pass.
- **It is wrong at the start of the turn.** While the rail is being set (the first sixth of a second of the steer), the
  new picture predicts worse than the straight-ride one, and in Crouch worse than today's.
- **The board hardly slides sideways in the steer**: about half a degree to three quarters of a degree.
- **A balance built on the new picture is still not one to ride.** It leans in faster, but it swings the nose the wrong
  way harder first, at every speed and stance we tested — the nudge you don't want — and the finished turn it aims for
  asks the board to slide sideways far more than your board does.

**Nothing was changed in the game.** What this suggests, each needing a decision: the picture is now good enough on the
rail in Compress to measure designs against, but every balance designed so far, on every picture, trades a faster lean
for a harder wrong-way swing; the next step is probably to change what the balance aims for (and how it gets there),
not its picture of the board.

## 9. Findings for the coordinator

1. **The pilot** (Big seed 1): readable rail fraction 3 % at 3.6d's kick and 1 s (3.6m's setting) up to **28.8 % at
   δ × ¼, W 20**. The mask stops the same sets at every kick size (114 / 96 / 84 at W 60 / 30 / 20); every mask failure is
   the base's own clamp, met inside the window but rarely on the kick frame (Compress: bits 1 and 16 never, bit 2 in 2
   of 12). The held turn reads worse (17 %) than the turn (35 %). The identity of the probe's additions holds bit for bit
   (5 698 `f` rows, 1 950 kick rows).
2. **Amendment 1** (`fd1162b1`, before any fit was read): the window's speed floor (a base slowing through 0 m/s inside
   its window gave NaN) and the exact time-varying response (the 0.25 m/s, 0.5° interpolation missed the known plant by
   1–5 % at 4–5 m/s on the rail). Fits computed before it were set aside unread. The control then passes everywhere.
3. **The rail fits** (in-sample, seeds 1–3, 26–47 sets a stance): Q / today's 0.37–0.86; R1 / today's 0.95–1.05. On the
   rail the yaw moment per slip falls (Compress and tall from R1's ×3–4 to ×0.7–2), the side force per yaw rate rises
   to ×2.2–3.4, the roll stiffness goes to its floor in every group and the roll damping in four of five; `yawK` stays
   at its floor. 3–5 bounds bind per group; κ 8–41.
4. **The held-out bar passes in Compress** (0.489 [0.402, 0.701], 23 of 27) and fails in the tuck (0.794) and tall
   (0.741). **At the entry Q is worse than R1** in every stance (Q / R1 1.09–1.43; the tuck worse than today's, 1.127):
   the log-linear rail rule is wrong while the rail builds. The bar reads 20-tick windows only.
5. **The game's slip in the steer** is 0.5–0.7° (model, the bench's frame +0.009 to +0.012 rad), of today's aim's sign,
   its 5–95 % straddling 0.
6. **The amended gate: 0 of 12 for both arms.** Checks 1–2 hold everywhere; check 3 fails everywhere (at rail 0 the rows
   are 3.6n's R1 rows exactly; at the schedule's rail `loop` leans to 26° by +0.5 s in Compress 6 m/s against today's
   15° with the yaw rate −33.9 against −14.5 deg/s); check 5 fails everywhere (Q's aim asks +3 to +5° of the other sign
   at rail 0 and −20 to −33° at the rail in Compress; today's aim, −3 to −12°, would fail it too). At tall 9.5 m/s on
   the schedule's rail every balance diverges on Q, today's included. Today's design is unstable on Q at the 12° cap at
   6 of 12 points.
7. **`src` is unchanged** (`git diff f9664840 --stat -- src scripts` empty), so no stability report is due; no knob, no
   switch, the gain lock and the baselines untouched.

## 10. The edits How the Surfer Moves needs (for the coordinator, on `claude/ride-everything`)

No function, line or switch in the chain changed. The options change:
- **The B card ("Fix the balance's picture of the board")**, after 3.6m's and 3.6n's entries, add "**What 3.6q found**":
  - nudges in the turn can be read only small (a quarter of the old kick) and short (a third of a second): the bot's own
    ankle, hips and twist reach their limits during the turn; about a third of the nudges are readable in Compress;
  - a picture refitted on the rail (R1 at rail 0, the water's twelve refitted at 12°) predicts the board on the rail in
    Compress at 0.49 of today's picture's error on fresh waves (23 of 27 better); the tuck 0.79 and standing tall 0.74
    do not pass; R1 alone is no better than today's on the rail (0.995);
  - at the turn's entry (while the rail builds) the rail picture is worse than R1, and in Crouch worse than today's;
  - the game's board slips about 0.5–0.7° in the steer;
  - a balance designed on it still fails the gate at every point: faster lean, harder wrong-way swing first; its aim
    asks far more slip than the board makes.
- **The B card's "Risk"**: add "on the rail the picture holds only in Compress, and not at the turn's entry".
- **The closing paragraph**: "3.6q measured the board on the rail: the rail picture passes the bar in Compress, but no
  balance designed on any picture yet passes the gate; each trades lean for a wrong-way swing."
- **The "Updated" line**: add 3.6q's result with this branch's head.
- No number the page quotes from the chain is measured again by this round.

## 11. What I could not settle

- **Whether the bar's pass holds over a full second.** The rail is read over 20 ticks (0.33 s), less than one swing; 3.6e's
  and 3.6n's bars read 60. Longer windows meet the clamps.
- **The turn's entry.** No data constrain the picture between 0 and 11° of the schedule's rail (every fitting set is at
  11.2–12°); the log-linear rule is a guess, and the entry sets say it is wrong. Fitting the entry needs a rule for the
  rail's build (or the multipliers fitted on the entry windows), pre-registered.
- **The depth moves inside the windows** (standing tall's 0.02 → 0.17 m in the steer, `deepen=on`), and every picture
  holds it at the kick tick's. Not separated here.
- **Why every design swings the nose the wrong way harder first.** On today's picture, on 3.6e's, on R1 and now on Q, a
  design that leans faster turns the board out harder. Whether that is the board (the yaw per roll and per slip) or the
  design's aim and cost is not separated by a refit; a design question, not a picture one.
- **The slip's sign** (5–95 % across 0 in every stance) — the game's slip is small enough that check 5 is a bound, not a
  sign.

## 12. Where everything is

- **Raw runs** (session scratchpad,
  `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad/36q/`):
  `pilot/` (Big seed 1, three scales), `fit/` (seeds 2–3; seed 2 Compress at three scales), `heldout/` (seeds 8–9),
  `known1/`, `fit1/`, `slip/`, `design1/`, `offrail/`, `heldread/`, `bin/` (every bundle, `sha1.txt`),
  `superseded-unread/` (the fits and design check computed before amendment 1, never read), `known/` (the control as
  first read).
- **Archived here:** `runs/heldout.tar.gz` (seeds 8–9 whole, 17 MB).
- **The tools** (bundle with `npx rolldown <file>.ts -o <out>.mjs --format esm --platform node`, then prepend
  `globalThis.location = { search: '' };`):
  - `rail-probe.ts` — the probe (3.6d's with the held turn, the kick scales, the modes, the per-frame masks);
  - `tools/run.sh`, `tools/auto.sh`, `tools/auto2.sh` — the runs and the automation;
  - `tools/pilot.ts` — the pilot and the identity control; `tools/sets.ts`, `tools/prep.ts` — the sets and the groups;
  - `tools/railLib.ts` — the rail picture, the responses, the fit, the bootstrap;
  - `tools/known.ts`, `tools/fit.ts`, `tools/heldout.ts`, `tools/offrail.ts`, `tools/slip.ts` — the control, the fits,
    the held-out read, the off-rail control, the game's slip (each file's header gives its command line);
  - `design/picture.ts`, `design/m.ts`, `design/designs.ts`, `design/gate.ts` — the design check
    (`RAIL_FIT_DIR=<results/fit> node gate.mjs <3.6l cand.json> <slip.json> <out>`); `tools/same-gate.py` — its R1
    identity.
- **The results:** `results/pilot/`, `results/known/`, `results/fit/` (frozen, `sha1.txt`), `results/slip/`,
  `results/design/`, `results/offrail/`, `results/heldout/`, `results/bundles-sha1*.txt`.

## 13. The coordinator's review (Claude Opus 5.5, 2026-11-29, about 00:24 UTC)

### Confirmed

- **The branch and the code.** `1cac442e` is on the remote, and `git diff f9664840 -- src scripts` is empty.
- **The order.** Both pre-registrations come before any pilot count, fitting row or held-out byte. Amendment 1 comes before any fit, design or held-out number, and the superseded results were set aside unread.
- **The held-out read reproduces exactly.** I reran the frozen `heldout.mjs` (sha1 `d018ef1f`) on the archived seeds 8–9, with the frozen fits. Its `heldout.md` is identical to the round's, apart from the time it was opened.
  - Compress on the rail: 0.489, better on 23 of 27. **It passes.**
  - The tuck: 0.794. Standing tall: 0.741. Both fail.
  - At the entry, Q is worse than R1 in every stance.

  This is a reproduction with the round's own code, not an independent recomputation.

### Added by the coordinator

1. **The aim asks for slip the board does not make.**
   - In the steer, the game's board slips about 0.5–0.7° (§3; tS 1.25–2.0, Big seeds 1–3), with the sign of today's aim.
   - Today's aim asks for 3–12° (this round's check 5, and 3.6n's).
   - So today's aim asks for 5–20 times the slip the board makes. That is a measured error in the aim, and it does not depend on any picture.
   - The balance never senses slip (3.6j). It drives its estimate toward that slip with the feed-forward and the slip's tight cost (0.02 rad).
   - In 3.6j, the aim with the slip feed-forward zeroed (`aimNoslip`, a diagnostic) cut the bench's falls from 47 to 18, but turned 16–55° less by +1.5 s, because it also dropped the yaw-rate aim. A slip aim set to the game's slip, with the yaw-rate aim kept, was never tried. It is the next round, 3.6s.
2. **Under 3.6r's amended check 3,** `loop` on Q at Compress 6 m/s on the schedule's rail:
   - leans further at +0.5 s (26.4° against 15.2°);
   - heads further at +1.0 s (70.0° against 44.5°);
   - but its first wrong-way yaw is much larger (−33.9 against −14.5 deg/s), and its heading at +1.5 s is behind (103.0° against 119.5°).

   It would still need the 2° first-swing allowance checked.
3. **Q holds on the rail in Compress only, and not at the entry.** So 3.6r's third arm, `rail`, is scoped to Compress's 0.30 m knot.

**Verdict:** the bar passes in Compress, and the amended gate stops the round, as registered. Nothing is built.

— Claude (*coordinator, surfer track*), 2026-11-29
