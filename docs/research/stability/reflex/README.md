# 3.7b: does a learned reflex carry from wave to wave?

*Surfer-track builder, Claude Opus 5.5, high effort, 2026-11-30. Branch `claude/reflex`, from `e0115406`
(`claude/look-ahead` `4472e383` plus the coordinator's brief). `BRIEF.md` in this folder is the work order and the
authority for scope, the folds, the lines and the decision. Vicente's word for it: "continue" (2026-11-30, about 08:35
UTC), on the recommended option (a): "the feedback follows a lean planned for the turn, with small corrections under it".*

## 0. Pre-registration (committed before any search number exists)

**What had been read.** The brief; `CLAUDE.md`; 3.6x's README §0–§4 (the hook, the score, amendment 5's complete restore,
Part 2's lockstep `sharedScores`); 3.6y's README §0–§13; 3.7a's README §0–§2 and §13; 3.7a's `search.ts`, `restore.ts`,
`ident.py`, `twident.py`, `checks.py`, `controls.sh`, `run.sh`, `full.sh`, `tw.sh`; `src/physics/plannedTurn.ts`;
`AttachedRider.planTick` (:4247) and its call in `predictiveBank` (:4210), `prepareBank`'s `planLeanBound`;
`PredictiveController.tick` (its prediction `predicted`, its `reference`, the planned commands added before its clamps).

**What had been run before this commit.**
- The bundles (rolldown 1.2.11, `<scratch>/37b/bin/`): the report's, the ride's, the CPU bench's and the byte check's are
  byte-identical to 3.7a's (sha1 `5cfc032e`, `3636a5fc`, `9ee8675b`, `64081994`); this round's probe `search.mjs` is new.
  `git diff e0947722 -- src` is empty; `npx tsc -b` is clean (exit 0).
- **The byte check** (08:43:53–08:48:41 UTC): snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`, the reference.
- **Started, not read:** the quick report (`--mode quick --jobs 3`, from 08:43:53 UTC).
- **One smoke process** of the fold mode (§0.4) on Canyon Big seed 3, waves 3 and 6, λ = 2, one generation, a group of
  one, to check the machinery (the restore to an earlier wave's placement, the zero reflexes, the exchange) and to time
  it (§0.9). **Its reflex rides' outcomes are not read and count for nothing.** (Seed 3 is fold A's test seed; nothing of
  the smoke's planned rides enters any search or line.)

### 0.1 The start

- `src` is 3.6x's, unchanged: `git diff e0947722 -- src` is empty and stays empty. The reflex is a probe object that
  stands where a planned turn stands (`AttachedRider.plannedTurn`): `planTick` calls its `partAt(channel, τ)` for the four
  channels in order on every control tick from the stick's first tick past `STEER_DEADBAND`, before that tick's
  `PredictiveController.tick`, and clamps the totals as for any plan (3.6x §0.1). No bound is widened.
- His address `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6`;
  Canyon Big (Hs 2.4 m, Tp 14 s), organic seeds 1–3; the bench's drive (Compress from tS 0.2, the full stick ±1 from
  tS 1.0 for 1.0 s, the hold to tS 5.0). tS = s after the first standing frame. H = the board's heading change toward the
  steer, tS 1.0 → 2.5 (the `o` row's `hdg`, world frame, wrapped, times the side's sign); V = the `f` row's `vW` at tS 2.5.
- **The cases:** the 36 Big Compress turns of 3.6y and 3.7a, with the coordinator's targets and guards
  (`results/coordinator-cases.json`, a copy of 3.7a's) and 3.6j's labels (`results/cases-36y.json`). Today: 19 balance
  falls, 12 wave falls, 5 that last. Seed 1: 7 balance, 4 wave, 1 lasting (w11 right); seed 2: 4 balance, 6 wave, 2 lasting
  (w6 right, w15 right); **seed 3: 8 balance (w6, w7, w9, w13, both sides), 2 wave (w10), 2 lasting (w3 left and right)**.

### 0.2 The reflex (its exact form, registered before any search number)

**What it reads, on each control tick** — only what the balance controller has then, as its previous tick left it (the
reflex runs inside `planTick`, before the tick's own update):
- the controller's prediction of the state now, x̂ (`PredictiveController.predicted`, its own state order), and the
  reference it aims at, r (`reference.x`);
- the stick (`steer`): its side s, latched on its first tick past the deadband (`planTick`'s `side`), and its release;
- the time since the stick, τ (`planTick`'s clock).

**The six inputs** (z_j, rad or rad/s, toward the steer: the controller's signs are the other way to the rider's across,
so z_j = −s·(x̂_i − r_i)):

| j | input | the state i | why |
| --- | --- | --- | --- |
| 1 | `bank` | x̂₂ − r₂, the body's bank against its aim | the fall is the body's lean leaving what the feet can hold |
| 2 | `bankRate` | x̂₃ − r₃ | its rate: where the lean is going in the next 0.1 s |
| 3 | `roll` | x̂₀ − r₀, the board's roll (the rail) against its aim | with the bank, the ankle's angle (θ − φ), the feet's limit |
| 4 | `rollRate` | x̂₁ − r₁ | its rate |
| 5 | `yawRate` | x̂₄ − r₄, the board's turn rate against its aim | the turn's progress: lets the reflex trade turn for balance |
| 6 | `twist` | x̂₆ − r₆, the upper body's twist against its aim | the wind-up the two twist channels move |

Left out, with reasons: the slip x̂₅ (3.6s: the aim's slip and yaw rate are one equilibrium; 3.6q: the game's slip is
0.5–0.7° against an aim of 3–12°, so its error is mostly a standing offset, which the planned part already carries); the
upper body's yaw rate x̂₇ (with x̂₄ and x̂₆'s rate it repeats the twist); the two lags x̂₈, x̂₉ (the controller's own filtered
copies of its commands); the estimate's two biases; and the speed, depth and rail (the balance's schedule already blends
its design on them; a linear term in them is a side-signed offset per speed, which the planned part carries on average).
Within the 40 values (below), six inputs on four channels is the most the planned part leaves room for.

**How each input is scaled.** scale_j = the RMS of z_j over the window's ticks (below) on **today's no-plan rides of the
fold's training turns**, pooled over the fold's 24 turns. They are measured in each fold's first pass (§0.4, pass `rec`)
by zero reflexes ridden beside the controls (frame-identical to them: control 5), and exchanged between the fold's
processes; a `scales` row records them. Nothing of a test seed enters its fold's scales.

**What it writes** — the parts on 3.6x's four channels (toward the steer, each within its 3.6x bound, PLAN_BOUNDS:
the ankle's command ±0.25 rad, the twist's command ±100 N·m, the lean asked ±50°, the twist asked ±0.87 rad):

  part_c(τ) = clamp_{±bound_c}( plan_c(τ) + w(τ) · Σ_j G_cj · z_j )

- **The planned part** plan_c(τ): 3.6x's planned turn exactly (`PlannedTurn.partAt`): piecewise linear, knots at τ = 0.4,
  0.8, 1.2, 1.6 s, zero at 0 and 2.0 s; 16 values = x[0..15] × the channel's bound (channel-major). Shared by all waves.
- **The feedback part:** a linear map from the six inputs to the four channels; 24 values,
  G_cj = x[16 + 6c + j] × bound_c / (scale_j × √6). At inputs of one RMS each, uncorrelated, a gain row of unit length
  gives the channel's bound in RMS, so at σ₀ the feedback's size is comparable to the planned part's.
- **The window:** from the stick's first tick (τ = 0) to 2.0 s after its release (the first tick with τ > 0 and the stick
  back within the deadband 0.05); on the bench, tS 1.0 to 4.0. The feedback's weight w = 1, falling straight to 0 over the
  window's last 0.4 s (so it never steps off). Outside the window every part is 0, and the rider is today's.
- **Size:** 16 + 24 = **40 values**, x ∈ [−1, 1]⁴⁰ (CMA-ES's box). x = 0 is today's game, bit for bit (control 5).
- **Physics only (rule 2):** the parts reach the body only through 3.6x's hook (the commands before the controller's
  clamps; the lean and twist asked within the full stick's ask and the twist's range); every clamp binds the totals as
  today. The reflex counts, per ride, the ticks on which its own channel clamp binds and on which the rider's lean and
  twist-asked clamps will bind (a `reflex` object on the `ride` row); the commands' clamps are the `o` rows' `aSat`,
  `uRaw`/`uA` and `uRawT`/`uT`.
- **Why this form** (his model (a)): a lean planned for the turn (the planned part, 3.6x's proven form, whose plans 3.6y
  found to work across waves when well chosen) with small corrections under it computed from what the surfer senses as
  the turn goes (the feedback part), so a plan need not be chosen at the stick (3.7a). The window runs past the plan's
  2.0 s to 2.0 s after the release, where 3.6p found the after-steer falls (the swing finishing later).

### 0.3 The probe (`search.ts`, 3.7a's copied; the additions marked `3.7b`)

- `Reflex`: the object of §0.2. On channel 0's call it computes all four parts and returns them in turn; it reads
  `rider.predictor.predicted`, `.reference.x`, `rider.steer` (and, for its counts only, `leanAsked`, `twistAsked`,
  `planLeanBound`). Nothing is written but its own fields.
- `MODE=fold` (§0.4) and `MODE=fold FRESH=on` (the fresh replays, §0.5); `exchange` (3.6x's `sharedScores`, generalised
  to any vector, so the scales and the scores use one lockstep); `REFLEX=<file>` on the test-wave drive (`planFor`).
- 3.6x's `stepRide`, score, CMA-ES and rows are unchanged; `stepRide` is copied with the ride's own wave and placement
  in place of the single-wave constants.

### 0.4 The search: one per fold, CMA-ES in lockstep across processes

- **The folds** (by seed): **A** trains on seeds 1 and 2 (24 turns, 12 waves), is tested on seed 3; **B** trains on seeds
  1 and 3, tested on seed 2; **C** trains on seeds 2 and 3, tested on seed 1. Generator seeds: A 1, B 2, C 3.
- **A process** runs one seed's sea once, from the spin-up to its last wave, keeping each of its waves' placements (the
  export, the turbulence and 3.6x amendment 5's complete record), and serves one or more folds:
  - **pass `rec`:** on each wave (restored), the two no-plan controls (Compress left and right; their rows in full) and two
    zero reflexes recording the inputs; then each fold's scales from its members' sums (`exchange`);
  - **generation g:** on each wave (restored), the two controls and, for each fold, its λ candidates on both sides; a
    candidate's own score = the sum of 3.6x's score (its §0.4: lasting with the guard 4000 + H + 0.001 R; lasting under
    the guard 2000 + H + 0.001 R; a fall at tS T, 100 T + R; never stood −1) over this process's cases, each with its own
    guard; **the fold's score** = the sum over its processes (24 turns), in the members' fixed order, so every member's
    CMA-ES takes the same update and asks the same next candidates.
- **CMA-ES:** 3.6x's (Hansen's tutorial, its default constants for n = 40, maximising), over x ∈ [−1, 1]⁴⁰, from the mean 0
  (today) and the identity covariance; each sample clipped into the box, and the clipped sample both ridden and used.
- **Each fold's reflex** is its search's best candidate: the highest summed training score, the earlier on a tie. Its
  rides' rows are written in full when it is found.
- **The processes** (one seed each; at most 6 of this round at once):
  - fold A: seed 1 {w6, w8}, {w5, w13}, {w9, w11}; seed 2 {w5, w15}, {w10, w16}, {w6, w12};
  - folds B and C together (seed 3's waves serve both, so its sea is run once for the two): seed 1 {w6, w8, w9},
    {w5, w11, w13} (B); seed 2 {w5, w10, w15}, {w6, w12, w16} (C); seed 3 {w3, w9, w10}, {w6, w7, w13} (B and C).
  Grouped to even out each process's sea and riders (3.6y's per-wave costs).
- **The pilot:** fold A's first **4 generations at λ = 16, σ₀ = 0.3** (3.6x's; λ = 16 is about CMA-ES's default for
  n = 40, 4 + ⌊3 ln 40⌋ = 15). Then the processes wait. **An amendment then sets λ, σ₀ and the number of generations from
  the size and the cost**, before any test-wave number exists. If it keeps λ and σ₀, fold A goes on from its pilot; if not,
  fold A is restarted and the pilot counts for nothing. Folds B and C take the same settings.
- **If the whole round would take more than about 12 h at 6 processes,** the generations are cut first, then the
  training waves per fold, and I say so.

### 0.5 The test rides, the order and the stop line

- **The test rides:** each fold's reflex ridden **fresh** (`FRESH=on`: a new process, its seed's sea from the spin-up to
  the wave, no restore) on its test seed's 6 waves, both sides: 12 turns per fold, 36 in all, each by a reflex that never
  trained on its seed. These are the only rides that count for the lines. Each test process also rides the no-plan
  controls (Compress left, right and straight) and **Compress straight with the reflex**.
- **Stage 1:** fold A (the pilot fold): train, then the 12 fresh test rides on seed 3.
- **The registered promise line** (on those 12): **balance falls at most 4** (half of today's 8 on seed 3) **and both
  rides that last today on seed 3 (s3 w3 left and right) still last.** If fold A meets it, stage 2 runs folds B and C. If
  not: **stop, "the reflex does not carry"**; folds B and C are not run.
- **Stage 2:** folds B and C (together, §0.4), then their fresh test rides on seeds 2 and 1.

### 0.6 The lines and the decision (rule 9's first three)

On the 36 turns out of sample (the three test sets), paired with today (3.6j's labels and rows; `results/cases-36y.json`):
1. **balance falls ≤ 9** (today 19), by 3.6y §0.2's cause rule from each ride's own rows (wave if the case's twin vW at
   the stand + 0.7 s is missing or under 3.6 m/s; else whitewater if the least froth drag before the escape ≤ −0.1;
   else balance);
2. **the paired heading change by tS 2.5** (H reflex − H today) **has a median ≥ 0**, over the rides up at tS 2.5 in both
   (stood, not off by tS 2.5, H defined); no such pair fails the line;
3. **no ride that lasts today falls** (#10 s1 w11 right, #16 s2 w6 right, #22 s2 w15 right, #25 s3 w3 left, #26 s3 w3
   right), by any cause, or fails to last.

**The decision:** **"A reflex carries"** if all three pass; **"Not with this reflex"** otherwise, or if stage 1 stops.

**Beside, deciding nothing:** each fold's training lines in sample (from its best candidate's search rides); the three
reflexes' values compared (x, and the gains in physical units; the Pearson correlation between folds' x); the test
wave's four Compress turns (catch and ride, left and right) with fold A's reflex (3.6y's test-wave drive, labelled by
the report's own `measure`, `calm-turn/measure.sh`); how often each channel's clamp binds; the wave falls; the straight
rides with the reflex (it must not act: the stick is centred, so `planTick` never latches; each must be frame-identical to
today's).

### 0.7 The controls (the brief's Q6)

1. **The build:** `git diff e0947722 -- src` empty at every commit; `npx tsc -b` clean.
2. **The reports:** at the start the quick report (26 of 26 ride lines identical to `baseline-quick.json`) and the byte
   check at the reference (done, above); before the hand-back the full report (`--mode full --jobs 3`, 227 of 227
   identical to `baseline-full.json`).
3. **The no-plan controls:** in every fold process, pass `rec`'s two controls on every wave frame-identical to 3.6j's off
   rows (`ident.py ctl`), and every generation's controls identical to pass `rec`'s (the `ctl` rows' hashes); in every
   fresh test process, its three controls frame-identical to 3.6j's. Because every wave of a fold process is restored
   (to an earlier placement too), this checks the restore on every wave.
4. **The best reflex replays fresh:** each fold's reflex, replayed fresh on one of its training waves (both sides), is
   frame-identical to its search rides (`ident.py ride`).
5. **Zero means today:** in pass `rec`, the zero reflexes on every wave ride as the controls, frame for frame (rows
   compared without the `rid` tag and the parts' fields, all 0), on every wave of every fold process.

### 0.8 The reader

`rx.py` (this round's code), committed before any test number is read, computes from the raw rows: the identities; the
scales; each fold's best candidate and its in-sample lines; the promise line; the three lines and the decision; the
beside items.

### 0.9 The machine and the cost

At most 6 game processes of this round (`node --max-old-space-size=` with `/37b/` in the command; a report counts as its
3 jobs), a new one only while fewer than 8 run machine-wide (`run.sh`, 3.7a's with this round's paths). Vicente may be
riding on 5183 or 5184; no other worktree is touched. Raw rows in `<scratch>/37b/`. **Estimated from 3.6y's per-wave
costs** (a wave's generation with 34 riders: 70–140 s): fold A about 220 s a generation (two waves a process); folds B
and C about 400 s (seed 3's processes carry 66 riders a wave); so about 10 min of wall time per generation of both
stages, plus about 2 h of approaches, test rides and reports. The smoke's own timing is in §1.

### 0.10 Predictions (before any search number; low confidence)

1. **The controls hold** (p 0.85; the restore to an earlier placement after the sea has run on is the least sure, p 0.9).
2. **Training:** fold A's best reflex makes about half of its training balance falls last (11 today on seeds 1 and 2 →
   about 6), mostly the late ones (s1 w6, s1 w11 left, s2 w6 left, s2 w15 left), and keeps the 3 lasting rides; the
   early falls (tS < 2.0) and the wave falls mostly stay.
3. **The promise line** (fold A on seed 3: ≤ 4 balance falls and s3 w3 both lasting): **p 0.25**. Seed 3's falls are
   early (6 of 8 before tS 2.0) and on waves none of the training seeds has; a reflex that learns to slow the lean on
   seeds 1 and 2 may keep s3 w3 but leave most of seed 3's early falls.
4. **The decision: "A reflex carries" p 0.1**; "Not with this reflex" p 0.9 (stage 1 stopping p 0.75 of that).
5. **The reflex:** the feedback part will grow on the bank and roll rates into the lean asked (lean less while the body
   is falling in faster than its aim), and the planned part will look like 3.6x Part 2's (the twist's command out at the
   start); the clamps will bind on the ankle's channel most.
6. **The folds** (if run) will agree in the feedback's signs on the bank channels more than in the planned part.

### 0.11 Amendment 1 (2026-11-30, 09:10–09:25 UTC): the centre of gravity, two more channels (the coordinator's, before any search number)

**The coordinator's message (09:10 UTC), from Vicente's ride feedback** (about 09:05 UTC): "the balance and wave cutting
setup still the same issue. Balance seems to be improving but still the surfer needs bette center of gravity, no surfer
falls on a 2 meter waves while turning to start the wave". The coordinator added two channels for the body's centre of
gravity (the Kirra reading, handoff L176–190 and `surfer-movement-sources.md` §8: real turns go tall → low → tall, the hips
back over the tail at the load; the game's Compress is a held crouch with no cycle and no fore-aft shift; rule 5) and
authorised one `src` change: a probe-only extension of 3.6x's hook, inert when off. **No search number existed** when
this was registered: the only rides so far are the smoke's (machinery, §1) and the controls.

**The `src` change** (`plannedTurn.ts`, `AttachedRider.ts`; `plannedTurn.test.ts` extended). A plan may now carry 24
values (6 channels × 4 knots) instead of 16; a 16-value plan is exactly as before.
- **Channel 4, the legs' depth** (m, + deeper; bound ±0.3 m = `CROUCH_DEPTH`). `planTick` holds the part from its tick
  (`planDepth`); `flexStep` takes it off the leg's rest target the stance sets:
  rest′ = clamp(rest − depth, min(rest, −CROUCH_DEPTH), max(rest, 0)),
  so the total stays between the riding stance (or today's own target, if taller: the projection's rise) and Compress's
  depth (or today's own target, if deeper: the balance's knee drop). The leg follows rest′ through its own limits as
  today (`CROUCH_SPEED` 1.5 m/s and `CROUCH_ACCELERATION` down, `EXTEND_ACCELERATION` and `MAX_LEG_SPEED` up, the
  projection's catch, the feet-only-push rule), and the leg's force is capped by the knees' strength (`kneeStrength`,
  `KNEE_TORQUE`). `deepest` and `tallest` are computed from rest′ as from rest, so no stop moves.
- **Channel 5, the hips' fore-aft** (a share of the trim's range, + forward, − back over the tail; bound ±1). **The new
  rider's fore-aft degree of freedom** is the body's pitch on the board (`StandingBody`): its pitch ankle is held to a
  reference set by the trim's pressure target along the board (`copTarget.z`; the lean asin(cop / L) off the felt
  vertical), and the hip in pitch (`HIP_PITCH_TORQUE` 200 N·m, within the stance's hip range) takes what that ankle asks
  past `HIP_PITCH_SHARE` of the feet's reach. The hip in pitch has no target of its own (it is driven by the ankle's
  excess and comes back upright), so the fore-aft target is the trim's. `balanceStep` adds the part to it, standing only:
  copTarget.z′ = clamp(copTarget.z + foreAft × R, ±max(R, |copTarget.z|)), R = `TRIM_PRESSURE` × (front − rear) / 2,
  the trim's own range (what W/S ask at full). The pitch ankle and the hip in pitch carry it, with their own stiffness,
  delay, lag and torque limit.
- **Neither part is multiplied by the stick's side** (depth and fore-aft are the same for a left and a right turn).
- **Inert when off.** With no plan, or a plan without the posture channels, `planDepth` and `planTrim` stay 0 and neither
  line runs; with posture values of 0 the parts are 0 and neither line runs. **The unit tests** (`npx vitest run
  src/physics/plannedTurn`, **7 of 7**, two new): a 24-value plan of zeros rides as today on flat water, every frame and
  every controller tick's arguments and commands; and a plan with the posture channels at their bounds (deeper and
  forward; taller and back) leaves today's ride untouched until the stick, moves the leg and the trim after it, and keeps
  the leg's rest between today's tallest (or 0) and today's deepest (or −0.3 m), and the trim's target within its range.
  `npx tsc -b` clean; the gain lock `npx vitest run src/physics/stabilityGains` 5 of 5, its file unchanged. The quick
  report and the byte check with the hook present are §2's.
- **The brief's Q6, control 1** now reads: `git diff e0947722 -- src` is only this hook's extension (the two files and the
  test), inert when off.

**The reflex's form, revised (supersedes §0.2's "what it writes" and "size"; the inputs, their scaling and the window
are unchanged):** six channels, **48 values**.

  part_c(τ) = clamp_{±bound_c}( plan_c(τ) + w(τ) · Σ_j G_cj · z_j ),   c = ankle, twist, lean, twist asked, depth, fore-aft

- **The planned part:** the 24-value planned turn (4 knots per channel as 3.6x's, zero at 0 and 2.0 s), x[0..23] × the
  channel's bound (±0.25 rad, ±100 N·m, ±50°, ±0.87 rad, ±0.3 m, ±1 trim share).
- **The feedback part, on four channels: the ankle's command, the lean asked, the depth and the fore-aft**
  (24 values: G_cj = x[24 + 6k + j] × bound_c / (scale_j × √6), c = [ankle, lean, depth, fore-aft][k]). Why these four:
  the ankle is the balance's fast actuator across; the lean asked is the aim the corrections sit under (his model);
  the depth and the fore-aft are his centre of gravity, which this amendment adds so that the body can be lowered,
  raised or moved back as the turn goes. The twist's command and the twist asked keep a planned part only: in 3.6x and
  3.6y their one shared use was a time course (the twist's command out at the start), not a correction.
- **Its counts** add the ticks on which the leg's rest sits at a stop (−0.3 m or 0) and the trim's target at its range
  while those parts act; the `o` rows of reflex rides add `pD`, `pF` (the posture parts), `lr` (the leg's rest) and `cz`
  (the trim's target).
- §0.10's prediction 5 is extended: the depth part will rise during the stick (the tall → low → tall cycle shifted to
  "less deep while leaning") and the fore-aft part go back; p 0.4.

### 0.12 Amendment 2 (2026-11-30, 10:22 UTC; machinery only, no rule changed; before any search number)

**What the smokes found** (§1; their reflex rides' outcomes were never read):
- **The fold probe placed each pass's riders before restoring the wave's placement.** A rider samples the water when it is
  placed (`RideSession.place`), so the riders of a restored pass started on the sea as the previous pass left it. With
  that order, the no-plan controls of every restored pass differed from 3.6j's (Compress left on s3 w3 fell at tS 1.73
  and 4.17 against lasting today), whether the restore went to the same wave or to another wave's placement, with
  candidates on, zeroed or off. 3.6x's probe restores first and then places; this round's now does the same
  (`seaAt`, then the riders, then `ridePass`).
- **Restoring one sea to another wave's placement is exact** (`diag.ts`, s3 w3 recorded, the sea run on to w6, restored
  to w3): right after the restore every recorded value of the sea and its water equals the recorded moment but the
  surface cache's epoch counter (bumped by the cache's invalidation, as in every 3.6x restore); over the next 720 steps
  every value but 3.6x's 9 wall-clock timing fields and that counter steps on as the continuous sea, and the water a rider
  samples (a 7 × 19 grid over the line-up: the surface, its slope, the flow, the breaking and the foam) is identical at
  every step. So §0.4's design stands: one sea per process, run once to its last wave, each wave restored to its own
  placement before every pass (the first pass too).
- **The byte check's `--state` file is loaded when it exists** ("kept in ..."); the 09:19 run loaded the 08:43 run's file
  and printed other hashes (snapshots `d236d12d682dc4f6`, state `ab2156bcafecc1c0`). Rerun with fresh files at 09:31, both
  the bundle before the hook and the bundle with it print **the reference** (snapshots `a367d938f15fa934`, state
  `9e5831f80e38abd9`). `controls.sh` now removes the file before the run.
- `DEBUG_CANDS` (`off` or `zero`) is a machinery switch for such checks; no search sets it.
- **The corrected probe, checked** (`smoke/fold3-s3w3w6`, 10:08–10:21 UTC; seed 3 waves 3 and 6 in one sea, λ = 2, one
  generation; `rx.py ident`): **12 of 12 hold**: pass `rec`'s four controls frame-identical to 3.6j's off rows (w3
  restored after the sea had run on to w6), the four zero reflexes as the controls with every part 0, and generation 0's
  four restored controls identical to pass `rec`'s.

## 1. The cost, and the smokes (machinery only; no reflex ride's outcome read)

*Input: the fold probe at his address, Canyon Big seed 3, waves 3 and 6; `node` 3200 MB heap, bundled (rolldown); beside
the quick report and the byte checks.*

| what | wall |
| --- | --- |
| the spin-up and the run to w3, then on to w6 (one sea) | 233 s, then 168 s more (401 s) |
| a pass of 4 riders (pass `rec`) | w3 76 s (69 s sea), w6 60 s (56 s sea) |
| a pass of 6 riders (generation 0, λ = 2) | w3 77 s, w6 62 s |
| memory | 545 MB resident with two waves kept |

As in 3.6x and 3.6y the sea is the cost (about 55–70 s a wave), plus about 1.4 s a rider. At λ = 16 a wave's generation
carries 34 riders (about 110–120 s), so fold A's processes (two waves each) take about 4 min a generation, and folds B and
C's (three waves, seed 3's with 66 riders a wave) about 7–8 min. The smokes before the fix (`smoke/fold-s3w3w6`,
`one-s3w3`, `one-s3w6`, `dbg-off`, `dbg-zero`, `fold2-s3w3w6`, `fresh-s3w3`, `sm-old`, `sm-new`) are kept in
`<scratch>/37b/smoke/` and decided only the machinery (amendment 2).

## 2. The controls

- **The build** with amendment 1's hook: `npx tsc -b` clean; `npx vitest run src/physics/plannedTurn` 7 of 7; the gain
  lock 5 of 5, its file unchanged; `git diff e0947722 -- src` is the hook's extension only.
- **The quick report with the hook** (`--mode quick --jobs 3`, 09:19:32–09:34 UTC, 14.1 min, exit 0): **26 of 26 ride
  lines identical** to `baseline-quick.json` (`<scratch>/37b/quick-same.txt`). Before the hook (08:43:53–08:58, 14.6 min):
  26 of 26 as well (`<scratch>/37b/pre-a1/`).
- **The byte check with the hook** (a fresh state file, 09:31 UTC): snapshots `a367d938f15fa934`, state
  `9e5831f80e38abd9`, **the reference**; the bundle without the hook prints the same (amendment 2).

### 0.13 Amendment 3 (2026-11-30, 10:50 UTC): λ, σ₀ and the generations, from fold A's pilot (before any test-wave number)

**Set: λ = 16, σ₀ = 0.3 (the pilot's own) and 40 generations (640 candidates, each ridden on its fold's 24 turns) for
every fold.** Fold A goes on from its pilot. Why, from the pilot's `gen` and `cost` rows (10:35–10:48 UTC; the training
scores only, no test seed ridden):
- **The cost:** fold A's generation takes 207–213 s of wall time (the slowest process: s2 w5 + w15, about 90 s of sea and
  70 s of riders), so 40 generations are about 2.3 h. Folds B and C's (seed 3's processes carry 66 riders a wave, three
  waves) about 6.5 min a generation, 40 generations about 4.4 h. With the approaches, the fresh test rides, the test wave
  and the full report (about 2.3 h), the round ends about 12 h after its start (08:40 UTC), the brief's line; so no
  generation count larger than 40 fits, and nothing is cut.
- **σ₀ = 0.3 is kept:** σ falls smoothly (0.284, 0.272, 0.263 after generations 0–2), neither collapsing nor growing, and
  the summed best rose at generation 1 (the search is moving). As in 3.6x, a larger σ₀ would put more samples on the
  box's edges, a smaller one start the 11 training balance falls further inside the fall tier.
- **λ = 16 is kept:** CMA-ES's default for n = 48 is 4 + ⌊3 ln 48⌋ = 15; a larger λ costs about 1.4 s a rider per wave and
  would cut the generations below 40.

## 3. Stage 1: fold A (trained on seeds 1 and 2, tested on seed 3) — the round's finding

### 3.1 The search (10:35–13:05 UTC; `<scratch>/37b/fA/`, `results/train-A.txt`)

*Input: as §0.1; the 24 training turns (seeds 1 and 2, 12 waves) in six processes; λ 16, σ₀ 0.3, 40 generations, the
generator seed 1; the score is 3.6x's per case (its own guard), summed over the 24.*

- **The lockstep held:** the six processes asked the same 640 candidates and summed the same scores (0 disagreements).
- **The controls:** pass `rec`'s 24 controls frame-identical to 3.6j's off rows, its 24 zero reflexes as the controls with
  every part 0, and every generation's controls identical to pass `rec`'s (960 of 960; `results/fold-ident-A.txt`, 1008
  of 1008 in all). The restore missed one path on three of the six (`sim.spilling.joinedWaves`) and changed no ride.
- **The best summed score** at 16 / 32 / 64 / 128 / 256 / 384 / 512 / 640 candidates: 25,081 / 39,871 / 47,642 / 51,196 /
  51,430 / 54,815 / 54,934 / 55,038; σ 0.284 → 0.173. **Fold A's reflex:** generation 39, candidate 3 (`results/best-A.json`).
- **In sample** (its search rides on the 24 training turns): balance falls **2** (today 11: s1 w6 left and right, at tS
  4.68 and 4.65), lasting rides lost **0** (13 last, today 3), wave falls 9 (today 10; s2 w16 left now lasts), and **the
  paired heading change by tS 2.5 a median −16.5° over 12 pairs, all 12 down**. The reflex keeps the board up by hardly
  turning it: H 0.9–13.9° on the rides it makes last (today's lasting rides 14–25°).

### 3.2 The test: seed 3, fresh (13:05–13:20 UTC; `results/test-A.txt`, `results/ident-A.txt`)

*Input: fold A's reflex ridden fresh (a new process per wave, no restore) on seed 3's six waves, both sides; labels by
3.6y §0.2's cause rule; H toward the steer, tS 1.0 → 2.5, world frame; paired with 3.6j's labels.*

| case | today | fold A's reflex | H today → reflex |
| --- | --- | --- | --- |
| s3 w3 left | lasts | lasts | 10.6 → −0.8 |
| s3 w3 right | lasts | lasts | 15.8 → 6.6 |
| s3 w6 left | balance at 2.65 | lasts | 22.4 → −2.4 |
| s3 w6 right | balance at 2.65 | lasts | 5.5 → −3.8 |
| s3 w7 left | balance at 1.83 | lasts | - → 7.6 |
| s3 w7 right | balance at 1.55 | lasts | - → 0.5 |
| s3 w9 left | balance at 1.55 | lasts | - → 6.4 |
| s3 w9 right | balance at 1.83 | lasts | - → 7.4 |
| s3 w10 left | wave at 1.23 | wave at 1.15 | - |
| s3 w10 right | wave at 1.23 | wave at 1.15 | - |
| s3 w13 left | balance at 1.58 | lasts | - → 3.7 |
| s3 w13 right | balance at 1.90 | lasts | - → 7.7 |

- **The registered promise line is met:** balance falls **0** (line ≤ 4; today 8), and both rides that last today on seed
  3 (s3 w3 left and right) still last. So stage 2 ran from 13:20 UTC, until the coordinator stopped it (§4).
- **But the reflex does not turn the board:** H by tS 2.5 is −3.8° to 7.7° on all 10 rides it keeps up; on the 4 pairs up
  at tS 2.5 in both, a median −10.4° (all 4 down). The speed through the water stays high (8.2–11.3 m/s at tS 2.5 but
  s3 w3, 3.5–3.7).
- **The identities:** the three no-plan controls of each of the six fresh processes frame-identical to 3.6j's off rows
  (18 of 18), and Compress straight with the reflex frame-identical to 3.6j's straight ride, the reflex never ticking
  (6 of 6). **Control 4:** the reflex fresh on s2 w5 (both sides) is frame-identical to its search rides (2 of 2,
  `results/replay-A.txt`).

### 3.3 What fold A's reflex does (deciding nothing)

- **Its planned part leans against the stick:** the lean part's knots (tS 1.4 / 1.8 / 2.2 / 2.6, toward the steer) are
  −12°, −42°, −17°, +7°; today the stick asks 36–50° at its peak (tS 1.0–2.0, seed 3), so for the first second of the turn the balance is asked a
  small lean, or none. The fore-aft part is a little forward (+0.38, +0.16, +0.23 of the trim's range) and then at its back stop
  at tS 2.6 (−1); the depth part asks deeper (+0.26, +0.20, +0.14, +0.05 m), which the Compress stance already at its
  stop mostly cannot take. The twist's command part is −31, +65, −36, +61 N·m (`rx.py compare`).
- **Its clamps bind:** over the 10 test rides' windows (1,820 ticks), its own ankle channel is at ±0.25 rad on 61 % of the
  ticks and its lean channel at ±50° on 55 %; the rider's clamp on the total lean binds on 34 %; the leg's rest sits at a
  stop on 39 % of the ticks the depth part acts; the trim at its range on 8 %; the twist channels never.
- **The reading:** the score ranks any lasting ride above any fall (3.6x §0.4) and the training turns had 11 balance falls
  against 3 lasting rides, so the search found that not turning keeps the surfer up, on waves it never saw as well. The
  line that this reflex will fail is rule 9's second, the turn.

### 3.4 The test wave (beside; fold A's reflex; `results/tw-A-rides.jsonl`)

*Input: 3.6y's test-wave drive and timing, his address, fold A's reflex on the turn's script; labels by the report's own
`measure` (`--reuse --only tw-`, 3.6j's test-wave twin).* All four still fall by balance: catch left 3.65 → 4.48 s,
catch right 3.10 → 4.43 s, ride left 1.70 → 1.67 s, ride right 1.48 → 2.02 s.

## 4. Stage 2: folds B and C, stopped by the coordinator (17:03 UTC)

**The coordinator's message (about 17:10 UTC by its clock):** fold A met the registered promise line but bought stability
by refusing the turn (H by tS 2.5 −3.8° to 7.7° on seed 3, paired median −10.4°; in sample −16.5°; its lean part −42° at
tS 1.8 against the stick). That fails Vicente's objective ("dont forget the main objective is more stability and agility
for the surfer") and his rule 10 ("His stick says where and how hard to turn; a planner may decide how the body leans and
twists to make that turn"). B and C would train the same trade, because the score's lasting tier dominates the sum; "the
fault is my brief's: its score and promise line did not require the turn". **3.7b is closed** and 3.7c ("the same
reflex, with agility required") starts on `claude/reflex-turn`.

- **Where B and C stood:** both at generation 26 of 40 (27 generations ridden, 432 candidates each; summed best B 65,452,
  C 65,784; σ 0.187 and 0.201). Pass `rec`'s 36 controls were frame-identical to 3.6j's off rows and the 36 zero
  reflexes rode as the controls (72 of 72). Their rows are kept in `<scratch>/37b/fBC/` and **count for nothing**: no
  reflex of B or C was chosen or ridden on its test seed, and no in-sample line was read.
- **The decision as registered is not reached:** rule 9's three lines out of sample need all three folds. On fold A's
  test seed alone, line 1 and line 3 hold (0 balance falls of 8; no lasting ride lost), and line 2 fails (paired median
  −10.4° over 4 pairs, all down).
- **Not run:** folds B and C's tests, their control 4 replays, and the full report.

## 5. For Vicente

- **What we tried.** A reflex: small corrections during the turn, learned in the game's own physics on two of the three
  bot seeds and ridden on the third, with the ankle, the lean and twist the balance is asked, and (your feedback this
  morning) the legs' depth and the hips' fore-aft.
- **What it learned:** to stay up by not turning. On the waves it never saw, it kept every bot Compress turn up that the
  wave itself did not take (0 balance falls where the game has 8), but the board turned only −4° to 8° in the first 1.5 s
  of your full stick, against 5–22° today. It leans against your stick to do it. That is the opposite of what you asked
  for (stability *and* agility), so the coordinator stopped it; the next round requires the turn.

## 6. Findings for the coordinator

1. **Fold A's reflex is stable by not turning** (§3): in sample 2 balance falls of 11, none lost, paired H −16.5° (12 of
   12 down); on seed 3 fresh, 0 balance falls of 8, none lost, paired H −10.4° (4 of 4 down), H −3.8° to 7.7°.
2. **How:** the planned lean part is −12°, −42°, −17°, +7° toward the steer (tS 1.4–2.6) against today's ask of 36–50°;
   the ankle and lean channels sit at their own bounds on 61 % and 55 % of the window's ticks, the rider's clamp on the
   total lean binds on 34 %.
3. **The machinery holds** and carries over to 3.7c: the restore across waves (amendment 2; 1,008 + 72 identities), the
   lockstep (0 disagreements), the fresh tests (24 of 24), control 4 (2 of 2), zero means today (60 zero reflexes), the
   hook (amendment 1; unit tests 7 of 7, quick 26 of 26, byte check at the reference).
4. **The test wave (beside):** fold A's reflex delays three of the four falls (catch 3.65 → 4.48 and 3.10 → 4.43 s, ride
   right 1.48 → 2.02 s) and ride left by −0.03 s; all four still fall.

## 7. Predictions (§0.10) against the results

| # | predicted | found |
| --- | --- | --- |
| 1 | the controls hold (p 0.85) | **right**, after amendment 2's fix of the probe's own order |
| 2 | about 6 of 11 training balance falls left | **2 left**: the search made them last by not turning, which I did not foresee |
| 3 | promise line p 0.25 | **met** (0 of 8), but by refusing the turn |
| 4 | "A reflex carries" p 0.1 | not reached (stopped); line 2 fails on seed 3 |
| 5 | feedback on the bank rates into the lean; the planned part like 3.6x Part 2's | the lean part leans against the stick; the clamps bind most on the ankle (as predicted) and the lean |
| 6 | folds agree in the feedback's signs | not read (B and C stopped) |

## 8. Edits How the Surfer Moves needs (for the coordinator; not made here)

Under option D / "a learned reflex": "Tested in 3.7b (stopped after stage 1): a reflex learned on seeds 1 and 2 keeps
seed 3's bot Compress turns up (0 balance falls of 8, none lost) but by refusing the turn (H by tS 2.5 −4° to 8°, paired
−10.4°). The score did not require the turn; 3.7c requires it." `src`: amendment 1's hook adds two probe-only posture
channels to the planned turn (`plannedTurn.ts`, `AttachedRider.flexStep` and `balanceStep`), inert when off.

## 9. Where everything is

- **This folder:** `BRIEF.md`; `README.md`; `search.ts` (the probe), `restore.ts`, `diag.ts`, `ident.py`, `twident.py`,
  `rx.py`; `run.sh`, `controls.sh`, `full.sh`, `folds.sh`, `tests.sh`, `tw.sh`, `autoA.sh`, `autoBC.sh`; `results/`
  (`train-A.txt`, `test-A.txt`, `ident-A.txt`, `fold-ident-A.txt`, `replay-A.txt`, `best-A.json`, `tw-A-rides.jsonl`,
  `bundles-sha1.txt`, the case tables).
- **Raw rows** (`<scratch>/37b/`): `fA/` (fold A's six processes, `settings.json`, `train-A.txt`), `testA/`, `tw/`,
  `twm/`, `fBC/` (stopped, count for nothing), `smoke/`, `diag/`, `bytecheck/`, `quick/`, `pre-a1/`, `runs.log`.
