# 3.6x: is there a planned turn this body can make?

*Surfer-track builder, Claude Opus 5.5, xhigh effort, 2026-11-29. Branch `claude/turn-search`, from `45c56825`
(`claude/less-stick` `a9460d3b` plus the brief). `BRIEF.md` in this folder is the work order and the authority for scope,
the cases, the target and the decision. The owner's question: "do you think its time to consider a new architeture as
this keeps failing?" The round's question: with the body's limits as they are, can a planned movement make the bench's
Compress and Crouch turns as fast as standing tall, without a fall?*

## 0. Pre-registration (committed before the first search runs)

**What had been read.** The brief; `CLAUDE.md`; 3.6w's README §0–§13 and its `probe.ts`, `run.py`, `jobs.sh`, `full.sh`;
3.6u's `ident.py` and `steer.py`; the coordinator's `<scratch>/plan36x/cases.py` and `target.py`; the balance's `tick`
(`PredictiveController`, its clamps and command history), `AttachedRider.prepareBank` (the lean asked, its cap and the
stick's range) and `predictiveBank` (the tick's call, the ankle's overflow to the hip, the twist's limit and grip);
`stability-report.ts`'s `measure` (the lowest reserve, the cause rule); `SurfZoneSimulation.exportState` / `importState`.

**What had been run before this commit.** `npx tsc -b` (clean); the unit test (§0.8); the gain lock; the controls'
launcher (`controls.sh`: the quick report, the byte check, then the full report, all with no plan; running); my case
reader `cases.py` on 3.6j's off rows (§0.3); one smoke process of the search probe (Canyon Big seed 3, wave 3, λ = 4, two
generations) to measure one ride's cost and the restore (§0.8, §1): its timings and its no-plan control rides were read,
**its planned rides' outcomes were not read** and are not used. **No search has run.**

### 0.1 The hook (`src`, the round's one change; `4e588d63`)

- **What it adds.** `src/physics/plannedTurn.ts`: `PlannedTurn`, 16 values, channel-major, **toward the steer** in the
  rider's signs, each clamped to its bound when built: the ankle's command ±0.25 rad (`ANKLE_REST_RANGE`), the twist's
  command ±100 N·m (`TWIST_BODY_TORQUE`), the lean asked ±50° (`RAIL_RANGE`, the stick's own range), the twist asked
  ±0.87 rad (`TWIST_BODY_RANGE`). Each channel is piecewise linear in time with knots every 0.4 s and zero at 0 and 2.0 s
  after the stick's first control tick past `STEER_DEADBAND` (tS 1.0 on the bench, so knots at tS 1.4, 1.8, 2.2, 2.6).
- **The route.** Only a probe sets `AttachedRider.plannedTurn`; no address, config or option builds one. On each control
  tick `predictiveBank` calls `planTick`: the plan's clock starts on the stick's first tick and latches its side s (±1);
  the lean the balance is asked is `leanAsked + s·lean(τ)`, clamped to ±max(the full stick's ask now, |`leanAsked`|)
  (the full stick's ask: min(the lean cap `most`, the stick's range), from `prepareBank`); the twist asked is
  `twistAsked + s·twist(τ)` within ±`TWIST_BODY_RANGE`; and the controller's `planned` = [−s·ankle(τ), −s·twist(τ)] (its
  own signs), which `tick` adds to `u[0]` and `u[1]` **before** `raw` and the clamps. So the ankle's total goes through the
  controller's clamp (what the predictor is fed), then the rider's range and rail-bite clamp with the overflow to the hip
  across (from `raw`, as today); the twist's total through ±min(`TWIST_BODY_TORQUE`, the feet's grip). Every clamp binds
  the totals as it does today; no bound is widened.
- **Physics only.** Nothing else changes: no force, torque, limit, design knot, gain, filter or reference. The schedule's
  rail is read from `leanAsked` as today (not from the planned lean), the filter and the predictor are fed the command
  sent, the knees and the hip's pitch ride as today.
- **Off, it is today's game.** With no plan, `planTick` never runs and `planned` stays [0, 0]; with every value 0 every
  part is 0, and a part that is 0 adds nothing and clamps nothing. The unit test checks both bit for bit (§0.8).

### 0.2 The search probe (`search.ts`, bundled to `<scratch>/36x/bin/search.mjs`)

- **One process per Canyon Big wave** (organic seeds 1–3, his address `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on`
  with `&cueLater=on&plantFloor=6`, Hs 2.4 m, Tp 14 s). It spins the sea up and steps it with 3.6w's organic wave rule
  to the wave's placement, then keeps that sea (`exportState`, and the aeration's turbulence, which `importState` does not
  carry).
- **A generation:** from the second on, the sea restored (`importState`, the turbulence copied back, the water's node
  cache emptied); on the wave, one no-plan control rider per script and λ planned riders per search, each from its
  search's CMA-ES; all ridden on the one sea (riders read the water and never push it: `addReaction` is a no-op, as in
  every probe since 3.5o) with 3.6w's drives (the bench: Compress or Crouch from tS 0.2, the full stick ±1 from tS 1.0
  for 1.0 s, the hold to tS 5.0), until each lasts to the hold or comes off; then each search's update.
- **The restore is used only if it is exact** (the brief's Q8): every later generation's control ride must be
  frame-identical (its rows' hash) to the first generation's, which rides on the unrestored sea; and the first
  generation's must be frame-identical to 3.6j's off rows (§0.8). A `ctl` row per generation records it.
- **The rows:** 3.6w's probe's `stand`, `f` and `o` rows unchanged, the `o` row adding the plan's parts on planned riders
  (`pA`, `pT`, `pL`, `pTa`: toward the steer, rad, N·m, deg, rad); the controls' rows in full; every ride that improves its
  search's best, in full; a `ride` row per planned ride (its values, outcome and score), a `gen` row per search and
  generation. `MODE=replay` rides given plans and the controls on a fresh sea (a new process, no restore).

### 0.3 The cases, the target and the guard (confirmed with my own reader, `cases.py`; `results/cases.md`, `cases.json`)

My reader reproduces the coordinator's table on all ten cases (labels from 3.6j's run, equal to the coordinator's own
measurement on every case and target ride; the side's sign equal to the sign of the lean asked over the steer on all ten):

| kind | case | today | heading tS 1.0 → 2.5 today | target | speed guard (0.8 × tall's vW at tS 2.5) |
| --- | --- | --- | --- | --- | --- |
| Compress | `big:s1:w5:compress:left` | balance fall at tS 1.52 | down | 35.4° (tall's Big median) | 6.818 m/s (tall's Big median) |
| Compress | `big:s2:w6:compress:left` | balance fall at tS 4.28 | 48.5° | 54.7° (tall, same wave) | 7.673 m/s (same wave) |
| Compress | `big:s3:w6:compress:left` | balance fall at tS 2.65 | 22.4° | 35.5° (same wave) | 4.564 m/s (same wave) |
| Compress | `big:s1:w5:compress:right` | balance fall at tS 1.78 | down | 35.4° (median) | 6.818 m/s (median) |
| Compress | `big:s2:w10:compress:right` | balance fall at tS 1.88 | down | 35.4° (median) | 6.818 m/s (median) |
| Compress | `big:s3:w6:compress:right` | balance fall at tS 2.65 | 5.5° | 41.4° (same wave) | 4.230 m/s (same wave) |
| Crouch | `big:s1:w5:crouch:left` | balance fall at tS 1.97 | down | 35.4° (median) | 6.818 m/s (median) |
| Crouch | `big:s1:w5:crouch:right` | balance fall at tS 1.88 | down | 35.4° (median) | 6.818 m/s (median) |
| Control | `big:s3:w3:compress:left` | lasts | 10.6° | 24.0° (same wave) | 6.431 m/s (same wave) |
| Control | `big:s1:w11:compress:right` | lasts | 25.5° | 60.2° (same wave) | 6.078 m/s (same wave) |

*Input: 3.6j's off rows (his address with `&cueLater=on&plantFloor=6`, the bench's drive), Canyon Big seeds 1–3. Heading
from the board's orientation (`hdg`) toward the steer, world frame. Tall's Big median: 35.36° over the 20 tall turns up
at tS 2.5; their median speed through the water at tS 2.5, 8.522 m/s.* Today's `big:s3:w3:compress:left` (the pilot)
runs at 3.19 m/s at tS 2.5, under its guard: a plan must keep that board moving as well as turn it. For reference
(Q4): B's Compress median heading by tS 2.5, 39.9° (3.6u's rows), the fastest deep turn the game has made.

### 0.4 The search and the score

- **The method: CMA-ES** (Hansen's (μ/μ_w, λ)-CMA-ES, the tutorial's default constants: μ = ⌊λ/2⌋, log weights, its
  c_σ, d_σ, c_c, c_1, c_μ, h_σ), maximising, over the 16 values **scaled by their bounds** (x ∈ [−1, 1]¹⁶; the plan's
  value = x × the channel's bound), from the mean x = 0 (today's game), the covariance the identity. Each sample is
  clipped into the box, and the clipped sample is both ridden and used in the update. A seeded generator (mulberry32,
  Box–Muller normals) per search, so a search is reproducible from its seed. Why CMA-ES: 16 values, a noisy and
  discontinuous ranking (falls), no gradient; it is rank-based, so only the score's order matters.
- **Each search takes at least 400 rides**: ⌈400 / λ⌉ generations of λ.
- **The pilot** is the first search, on the control `big:s3:w3:compress:left`, at **λ = 16, σ₀ = 0.3** (25 generations,
  400 rides; σ₀ = 0.3 puts one standard deviation at 30 % of each bound: 0.075 rad of ankle, 30 N·m of twist, 15° of
  lean, 0.26 rad of twist asked). It counts as that control's search. **After it, and before any other search starts, an
  amendment states the λ and σ₀ every other search takes and why.**
- **Two independent searches per case** (generator seeds 1 and 2), run side by side on the same sea (they share no
  state; only the water, which no rider moves). The pilot is seed 1 of its case.
- **The score** (`score` in `search.ts`), higher better; CMA-ES reads only its order:

  | the ride | score |
  | --- | --- |
  | never stood | −1 |
  | **lasts** (stood, never came off, last standing frame at tS ≥ 5.0) and its speed through the water at tS 2.5 meets the guard | 4000 + H + 0.001 R |
  | lasts, under the guard | 2000 + H + 0.001 R |
  | came off (a fall of any cause) at tS T | 100 T + R |

  H is the heading change toward the steer from tS 1.0 to tS 2.5 (deg: the side's sign times the wrapped change of the
  `o` row's `hdg` between the frames within 0.009 s of each), V the `f` row's `vW` at the frame within 0.009 s of tS 2.5,
  R the lowest balance reserve (the minimum `res` over the standing frames, as the report's `measure`), and T the fall's
  tS (the first frame off the board, after the stand). So a ride that lasts beats any fall; among lasting rides more
  heading is better; among falls a later fall is better; ties go to the higher lowest reserve (the brief's Q5). **One
  addition:** among lasting rides, those under the speed guard rank below those meeting it, because a pivot from a stall
  cannot count as "exists" (Q4) and a search should not spend its rides improving a ride that cannot count. A lasting
  ride under the guard still beats every fall.

### 0.5 "Exists", "not found" and the replay

- **A case's best plan** is its highest-scoring ride over its searches.
- **"Exists":** the best plan, replayed fresh (`MODE=replay`: a new process, the sea from its start, no restore), lasts to
  the hold, meets the target (H ≥ the case's target) and the guard (V ≥ the case's guard), and its replay is
  frame-identical to the search's ride (`ident.py ride`: every `stand` and `f` field and every shared `o` field equal,
  the `rid` tag left out). If the best plan lasts but misses the target or the guard, no other ride of that case can
  meet all three (they rank below it), so the case has no plan.
- **"Not found":** two independent searches of at least 400 rides each, both without a ride that exists. One failed search
  alone is "not found yet". If either search finds one, the case's plan exists.
- **Replays:** every case's best plan is replayed, whether it exists or not, with the case's no-plan control beside.

### 0.6 The read (`part1.py`, committed with this section; every number from the rows)

**Per case:**
- today's ride (from 3.6j's rows: the fall or that it lasts, H, V, R; the largest heading change to tS 3.0);
- the best plan's H at tS 2.5 and its largest heading change toward the steer over tS 1.0–3.0 (on rides up at 3.0);
- when the ride falls (tS, the separation and the report's cause rule: whitewater if the froth's least drag before the
  escape is at or below the report's line, `FROTH_LINE`), or that it lasts;
- V at tS 2.5 against the guard; R;
- **the share of the window in which each limit binds**, over the standing frames of tS [1.0, 3.0) (to the fall if it
  comes first), for today's ride and the best plan:
  - the ankle's range or the rail's bite: the `o` row's `aSat` = 1;
  - the hip across: the swing at its range, |`sw`| ≥ `hip` − 0.001 rad;
  - the twist's limit: the twist's command clamped, |`uRawT`| > |`uT`| + 0.001 N·m;
  - the knees' reserve at 0: the `f` row's `kn` ≤ 0.0001;
- each search's best score against the rides it took (at 25, 50, 100, 200, 300 and 400 rides and the ride that set the
  final best), and the share of its rides that lasted.

**The decision for Compress (his bar):** "possible in Compress" if a plan exists in at least 5 of the 6 falling Compress
cases; "not found in Compress" if in at most 1 of the 6, and then, from the best plans, which limit binds and for how
long; otherwise "mixed", with the cases named. Crouch and the controls are reported beside and decide nothing.

**What the plans do** (reported, deciding nothing), from the best plans' rows against today's:
- **the wrong way first:** the least heading change toward the steer over tS 1.0–1.6, and whether it goes below −1°;
- **the twist against the lean:** the tS at which the twist's angle toward the steer (s × `twA`) first reaches half its
  peak over tS 1.0–3.0, against the tS at which the body's bank toward the steer (s × `bank`) does; the lead (bank's
  minus twist's), s;
- **the peak bank** toward the steer over tS 1.0–3.0, and its tS;
- **the planned lean against today's ask:** the total lean the balance is asked (today's `ask` plus s × `pL`, clamped as
  §0.1), its peak and its mean over tS 1.0–3.0, against `ask`'s; and the plan's 16 values, toward the steer;
- **against the don't-retry list:** whether the plan's lean part leads the lean asked (a feed-forward on the reference's
  rate, `LEAN_IN_FEED`, lean-in study) or the commands are a lower-gain copy of today's (bottom-turn-entry study): a
  searched plan has its own time course per case; I say from the values and the rows which it resembles, if either.

### 0.7 Part 2 (only if Part 1 is "possible in Compress")

As the brief's Q7: one shared plan per side for Compress, found on that side's three falling cases, scored by the sum of
their scores (the same score, λ and σ₀ as Part 1's searches, at least 400 shared evaluations); ridden on the 36 Big
Compress turns and the test wave's Compress turns, paired with today. "A fixed plan is enough" if the Big Compress balance
falls fall by at least half (19 → at most 9), the median paired heading change at tS 2.5 is at least 0, and no ride that
lasts today falls; otherwise "the plan must adapt to the wave", with what would have to adapt. If a shared search would
take more than about 4 h of wall time, the median of the per-case plans is ridden instead, with no search, and I say so.

### 0.8 The controls (Q8; all read before any search number)

1. **With the hook present and no plan** (this commit's bundles: `stability-report.mjs`, byte-identical to 3.6w's;
   `stability-ride.mjs`; the byte check's `m1-cpu-bench.ts` with the prelude `?canyonWaves=true`): the quick report
   (`--mode quick --jobs 3`) 26 of 26 ride lines identical to `baseline-quick.json`; the full report (`--mode full --jobs
   3`) 227 of 227 identical to `baseline-full.json`; the Canyon byte check (`--spot canyon --steps 3600`, a fresh state)
   at snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`; `npx tsc -b` clean; the gain lock (`npx vitest run
   src/physics/stabilityGains`, 5 of 5, `git diff a9460d3b -- src/physics/stabilityGains.test.ts` empty).
2. **Each case with no plan is frame-identical to 3.6j's off rows** (`ident.py ctl`), in every search process's first
   generation (the unrestored sea), and every later generation's control identical to the first's (the restore).
3. **A plan replays frame-identically** (§0.5), for every case's best plan.
4. **The unit test** (`npx vitest run src/physics/plannedTurn`, 5 tests): the bounds are the rider's own constants; the
   shape; the controller adds the planned commands before its clamps, which bind the total, with its prediction and
   reference untouched; a ride on flat water with a plan of zeros is today's bit for bit (every frame and every tick's
   arguments and commands); a plan touches only the tick's bank and twist asked (its arguments 3 and 4) and its two
   commands, and every clamp binds the totals.
5. **One ride's cost** (§1) before the searches are sized. If Part 1 would take more than about 8 h of wall time at 6
   processes, cases are cut in the brief's order (the controls first, then Crouch), never below the six Compress cases
   or 400 rides per search.

### 0.9 The machine and the order

- At most **6** game processes of this round at once (`node --max-old-space-size=` with `/36x/` in the command: the
  searches, the replays, the reports' rides, the byte check); a new one only while fewer than 8 run machine-wide. A
  stability report counts as its `--jobs`.
- The order: the hook and its test (`4e588d63`); the controls started; the case reader; the smoke (cost); **this
  commit**; the pilot; the amendment setting λ and σ₀; the other searches (by wave: s1 w5's four cases, s2 w6, s3 w6's
  two, s2 w10, s1 w11), the controls' reports read before any search number; the replays; the read; Part 2 if due; the
  full report before the hand-back.

### 0.10 Predictions (before any search number; low confidence)

1. The controls hold (quick 26 of 26, full 227 of 227, the byte check, the identities, the replays) (p 0.8; the restore's
   exactness is the least sure, p 0.85).
2. **Compress:** the falls of today's Compress turns come at the rider's limits a median 0.1 s after a kick (3.6v), and
   a plan moves when the limits are reached but not the limits. I expect plans that last on the cases that fall late
   (`big:s2:w6:compress:left` at tS 4.28, `big:s3:w6` at 2.65) and few that also turn as far as tall: **"not found in
   Compress" p 0.45, "mixed" p 0.4, "possible" p 0.15.**
3. **The plans:** where they last they will lean less and later than today's ask, and turn the board by the twist first
   (the twist's part toward the steer leading the lean); where they reach the target it will be at the edge of the guard.
4. **The controls:** `big:s1:w11:compress:right` (25.5° against 60.2°) is not reached; `big:s3:w3:compress:left` (3.19
   m/s against a 6.43 m/s guard) does not meet its guard.

### 0.11 Amendment 1 (2026-11-29, 13:02 UTC; machinery, before any search number)

The `ride` rows carried each plan's values rounded to 6 decimals, so a replay could not be exact. They now carry the
exact values (`x`, and the scaled `values` the rider was given), and `replay.py` hands the replay those. The pilot,
started at 13:01:06, was stopped in its approach to the wave (before its first generation; its file was empty) and
restarted at 13:02:08 with this build. `part1.py` reads the replays from `<scratch>/36x/replay/s<seed>w<wave>.jsonl`.
Nothing else changed.

### 0.12 Amendment 2 (2026-11-29, 13:32 UTC; machinery, before any search number)

With `SETTINGS=<file>`, a search process spins its sea up and rides it to its wave, then waits there until the file
exists and takes λ and σ₀ from it (a `settings` row records them). So Part 1's processes (`p1.sh`) can reach their waves
while the pilot finishes. The file is written only after the amendment that sets λ and σ₀ (§0.4) is committed. Nothing
else changed; the pilot runs on the build before this one (identical but for this wait).

### 0.13 Amendment 3 (2026-11-29, 13:48 UTC): λ and σ₀ for every other search, from the pilot (§0.4)

**Set: λ = 16 and σ₀ = 0.3, the pilot's own, for every other search** (25 generations, 400 rides each). Why, from the
pilot's `gen` and `ride` rows (13:06–13:47 UTC, read after the controls of §2):
- **σ₀ = 0.3 is disruptive but not lost.** In the first generation 14 of the 16 plans made this lasting control fall
  (at tS 3.7–4.2); by the third, 12 of 16 lasted. A larger σ₀ would put more samples on the box's edges: the pilot's
  mean already sits at the bound on one value (the twist's command at its first knot, x = 0.95 of 1). A smaller one
  would start the falling cases further inside the fall tier.
- **σ fell smoothly**, 0.30 → 0.14 over the 25 generations (no collapse, no growth), and **the best kept improving to
  the end** (a new best at generations 8, 13 and 22), so the search needs its generations: a larger λ would cut them
  below 25 within 400 rides, a smaller one would rank on fewer rides in a noisy, falling landscape.
- The pilot's own outcome (deciding nothing here) is read in §3.

### 0.14 Part 2's machinery (registered 2026-11-29, 14:00 UTC, before Part 1's read and before any Part 2 run)

Part 2 runs only if Part 1 is "possible in Compress" (§0.7). If it runs:
- **The shared searches** (`p2.sh`, phase A): group L = `big:s1:w5`, `big:s2:w6`, `big:s3:w6` `compress:left` (generator
  seed 1); group R = `big:s1:w5`, `big:s2:w10`, `big:s3:w6` `compress:right` (seed 2). One process per wave (s1 w5 and
  s3 w6 carry both groups), each riding every plan of its group on its own case. After each generation every member
  writes its own scores and waits for the others'; the group's score is the sum over its members in a fixed order
  (`sharedScores` in `search.ts`), so every member's CMA-ES takes the same update and asks the same next plans (checked
  from the rows, `shared.py`). λ = 16, σ₀ = 0.3, 25 generations: 400 shared plans, each ridden on all three cases. The
  same score per case (§0.4). **The shared plan** of a side: its highest summed score (the earlier plan on a tie).
- **The ride** (`p2b.sh`, phase B): the side's shared plan on every `compress:<side>` rider of Canyon Big seeds 1–3
  (3.6w's organic drive, copied unchanged into `search.ts` with one line, `planFor`; the twin for the report's wave rule)
  and on the test wave's four Compress turns (catch and ride, left and right; 3.6w's test-wave drive, the same one
  line); the report's own labels (`--reuse`, 3.6u's `measure.sh`, the twin of 3.6j's off rows); paired with today =
  3.6j's off rows and labels (frame-identical to today's game, §2).
- **The read** (`part2.py`): the Big Compress balance falls (19 today); the rides that last today and fall under the
  plan; the paired heading change tS 1.0 → 2.5 (median, mean ± its standard error, up / down). "A fixed plan is enough"
  if the falls are at most 9, the paired median is at least 0, and no ride that lasts today falls; otherwise "the plan
  must adapt to the wave", with what would have to adapt (from the rides it loses and keeps). The test wave beside.
- **The 4 h line:** phase A at about 130 s a generation is about 1 h; if it would pass 4 h, the median of the per-case
  plans (each value's median over that side's three Part 1 plans) is ridden instead, with no search.

### 0.15 Amendment 4 (2026-11-29, 14:47 UTC; the order and the builds, no rule changed)

- **The builds.** The pilot ran `search.ts` as of `2a37b832` (amendment 1); every other Part 1 search ran it as of
  `ea91a7c8` (amendment 2's wait; `results/bundles-sha1.txt`, `search-p1.mjs` `f85f06be`). From 14:28 UTC, after the last
  Part 1 search had started, the bundle is `114ca767`'s (Part 2's lockstep and drives; `5d2fc041`): with no group and no
  `PLANS` it runs a search or a replay exactly as before (the same code path; the replays' frame identity checks it).
- **The lockstep was tested** (14:31–14:42 UTC) with two processes as one group on `big:s3:w3:compress:left` (λ = 2, two
  generations): both asked the same plans in both generations, and the group's score was twice each one's own.
- **Part 2's phase A starts before Part 1's replays are all in** (at 14:47 UTC, with s3 w6's searches and the control
  s1 w11 still running), because by then every falling Compress case has a search ride that lasts and meets its target
  and guard (§3). It decides nothing until Part 1's call is made from the replays: if Part 1 is not "possible in
  Compress", phase A is discarded and reported as such.
- `run2.sh` is `run.sh` with a lock around the slot check and the start.

### 0.16 Amendment 5 (2026-11-29, 15:15 UTC; machinery only, no rule changed; before any new search number is read)

**The evidence.** On `big:s1:w5` the restore was not exact: in both s1 w5 search processes, **96 of the 100 control
rows of generations 1–24 differ from generation 0's** (every restored generation; generation 0 rides on the unrestored
sea and is identical to 3.6j's off rows), the planned rides of those generations already differ from the control at
tS 0, before any plan acts (16 of 31 and 23 of 43 saved rides), and the four fresh replays of s1 w5's best plans are not
identical to their search rides. On every other wave every restored generation's control is identical to the first's
(s2 w6 25 of 25, s2 w10 25 of 25, s3 w3 25 and 25, s3 w6 50 of 50, s1 w11 so far all), and every replay is identical
to its search ride (§3).

**The diagnosis** (`diag.ts`; `results/diag/`): at s1 w5's placement, after `importState` and the turbulence, 191
recorded values differ from the export's moment: the solver's working arrays (its rates, faces, fluxes, viscosity and
predictor fields, which carry over from one step to the next), the breaking and foam fields' working copies, a zone's
cache and the surf meter's waves (`importState` measures the surf afresh); after one step the water itself (`h`, `qx`,
`qz`) differs. `importState` is the room hand-over's, which a joining player can take with these left out; a probe that
replays one sea needs them.

**The fix** (`restore.ts`, used by `search.ts` with `RESTORE=complete`): at the placement every typed array, number,
boolean and array of plain objects reachable from the sea and its water (about 17,500 values) is recorded by path; after
each `importState` they are all written back. Read and write only, in the probe; nothing in `src` changes. **Checked:**
right after the restore 0 recorded values differ from the export's moment, and over 720 steps (the generation's length)
the restored sea steps on as the continuous one in every recorded value but the 9 wall-clock timing fields
(`lastStepMs`, `stepCosts.*`), on s1 w5 and on s3 w3.

**The re-run** (as registered, once): both s1 w5 searches whole, generator seeds 1 and 2, λ = 16, σ₀ = 0.3, 400 rides,
the same score, `RESTORE=complete`; then the fresh replays. It counts only if every restored generation's control there
is identical to the first's. The discarded runs (`<scratch>/36x/discard/p1-s1w5-inexact/`) and their fresh replays
(Compress left 34.1° against its 35.4° target, right 38.0°, Crouch left and right falling; none identical to its search
ride) are reported beside and count for nothing. The other waves stand.

**Part 2 waits for Part 1's call** (amendment 4's early start is withdrawn): phase A was stopped at 14:55 UTC, within its
first generations, and its files are set aside unread (`<scratch>/36x/discard/p2-phaseA-1/`).

## 1. One ride's cost, and the size of Part 1 (measured 12:46–13:00 UTC, before any search)

*Input: the search probe at his address, Canyon Big seed 3, wave 3 (`big:s3:w3`, placed at sea time 76.73 s of the
organic drive), the bench's `compress:left`; one no-plan control and λ = 4 planned riders per generation; the machine
running this round's quick or full report beside (3 processes). `node` 3200 MB heap, bundled (rolldown), not under vitest.*

| run | what | wall |
| --- | --- | --- |
| smoke 1 (2 generations) | the sea built (spin-up) | 61.7 s |
| | stepped to the wave's placement (4602 steps, about 41 ms a step) | 188 s more (249.6 s in all) |
| | a generation: 5 riders on the one sea, placement to the last hold | 82.4 s (the first), 79.6 s (restored) |
| smoke 2 (1 generation, timed inside, `--cpu-prof`) | the sea over the generation: 734 steps | **73.7 s (100 ms a step: the wave is breaking)** |
| | the 5 riders over it: 3413 rider-steps | **8.2 s (2.4 ms a rider-step; a ride of about 680 steps, 1.6 s)** |

- **The sea is the cost, not the riders.** 88 % of the profile is the water's own step (`BoussinesqSolver`: the faces'
  prediction, the breaking, the fluxes, the mask); the riders and the probe's rows are 2.4 %. So a generation costs about
  74 s of sea whatever its size, plus about 1.7 s per rider, and the searches of one wave share its sea.
- **The restore holds** on this wave: smoke 1's restored generation's control ride is frame-identical to the first's, and
  the first's to 3.6j's off rows (301 `f` and 301 `o` rows; `ident.py ctl`).
- **Part 1's size at λ = 16, 25 generations (400 rides a search), two searches per case:** six processes, one per wave
  but s1 w5's four cases in two (one per generator seed): about 74 + (riders × 1.7) s a generation, so 55–80 min a
  process (s1 w5's halves and s3 w6, 66 riders: about 190 s a generation; s2 w6, s2 w10, s1 w11, 33 riders: about 130 s;
  the pilot's second search, 17: about 105 s), plus 4–8 min to reach each wave. **About 1.5 h of wall time after the
  pilot at 6 processes: under the 8 h line, so no case is cut.**

## 2. The controls (read before any search number)

- **With the hook present and no plan** (`4e588d63`'s bundles; `results/bundles-sha1.txt`):
  - the quick report (`--mode quick --jobs 3`, 12:36:49–12:50:08 UTC, 13.3 min): exit 0, 0 regressions, **26 of 26 ride
    lines identical** to `baseline-quick.json` (`results/report-quick-off.md`, `results/quick-same.txt`, 3.6m's `same.py`);
  - the full report (`--mode full --jobs 3`, 12:50:08–13:29:33 UTC, 39.4 min): exit 0, 0 regressions, **227 of 227 ride
    lines identical** to `baseline-full.json`, and its 26 test-wave lines to `baseline-quick.json`'s
    (`results/report-full-off.md`, `results/full-off-same.txt`);
  - the Canyon byte check (12:36:49–12:41:19 UTC): snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`, **the
    reference** (`results/byte-check.txt`);
  - `npx tsc -b` clean; the gain lock 5 of 5, its file untouched (`git diff a9460d3b -- src/physics/stabilityGains.test.ts`
    empty); the unit test `npx vitest run src/physics/plannedTurn` **5 of 5**.
- **The pilot's case with no plan** (`big:s3:w3:compress:left`): its first generation's control ride is **frame-identical
  to 3.6j's off rows** (301 `f`, 301 `o` rows, every shared field), and each later generation's (restored) control is
  identical to it (14 of 14 generations by 13:29). The other cases' identities are read from their own processes (§3.1).
- **The full report before the hand-back** (the same `src` as `4e588d63`: `git diff 4e588d63 HEAD -- src` is empty; the
  ride bundle rebuilt from the head is byte-identical; `--mode full --jobs 3`, 17:29:13–18:07:42 UTC, 38.5 min): exit 0,
  0 regressions, 0 improvements, **227 of 227 ride lines identical** to `baseline-full.json` and 26 of 26 to
  `baseline-quick.json` (`results/report-full-final.md`, `results/full-final-same.txt`).


## 3. Part 1: a plan per case (read 16:16 UTC; `results/part1.md`, `part1.json`, `replays.md`)

*Input: his address with `&cueLater=on&plantFloor=6`, no switch; Canyon Big (Hs 2.4 m, Tp 14 s), organic seeds 1–3; the
bench's drive (Compress or Crouch from tS 0.2, the full stick ±1 from tS 1.0 for 1.0 s, the hold to tS 5.0) with the
case's planned turn; tS = s after the first standing frame. H is the board's heading change toward the steer from tS 1.0
to 2.5 (`hdg`, the board's orientation, world frame); V the speed through the water at tS 2.5 (`vW`, horizontal, m/s);
balance falls by the report's cause rule. Two searches per case of 400 rides each (λ 16, σ₀ 0.3, generator seeds 1 and
2): 8,000 planned rides in the 20 counted searches, 13:06–16:09 UTC.*

### 3.1 The identities

- **Every restored generation's control is identical to its first** in every search that counts: s3 w3 25 + 25, s2 w6
  25, s2 w10 25, s3 w6 50, s1 w11 25, and s1 w5's re-run 100 + 100 (with the complete restore, amendment 5). Each first
  generation's control is identical to 3.6j's off rows (13 of 13 rides, `results/ctl-ident.txt`; the re-run's four by the
  replays below).
- **Every best plan's fresh replay is identical to its search ride** (10 of 10; 301–302 `f` and `o` rows each), and every
  replay's no-plan control to 3.6j's off rows:

| case | replay against the search ride | the no-plan control against 3.6j | replay: lasts / H at 2.5 (target) / V at 2.5 (guard) | exists |
| --- | --- | --- | --- | --- |
| `big:s1:w11:compress:right` | identical (301 f, 301 o rows) | identical (301 f, 301 o rows) | True / 58.7 (60.2) / 8.058 (6.08) | no |
| `big:s1:w5:compress:left` | identical (302 f, 302 o rows) | identical (92 f, 91 o rows) | True / 42.0 (35.4) / 9.752 (6.82) | **yes** |
| `big:s1:w5:compress:right` | identical (302 f, 302 o rows) | identical (108 f, 107 o rows) | True / 44.8 (35.4) / 9.723 (6.82) | **yes** |
| `big:s1:w5:crouch:left` | identical (302 f, 302 o rows) | identical (119 f, 118 o rows) | True / 47.1 (35.4) / 10.44 (6.82) | **yes** |
| `big:s1:w5:crouch:right` | identical (302 f, 302 o rows) | identical (114 f, 113 o rows) | True / 35.9 (35.4) / 10.242 (6.82) | **yes** |
| `big:s2:w10:compress:right` | identical (301 f, 301 o rows) | identical (114 f, 113 o rows) | True / 40.0 (35.4) / 8.204 (6.82) | **yes** |
| `big:s2:w6:compress:left` | identical (302 f, 302 o rows) | identical (258 f, 257 o rows) | True / 67.2 (54.7) / 8.177 (7.67) | **yes** |
| `big:s3:w3:compress:left` | identical (301 f, 301 o rows) | identical (301 f, 301 o rows) | True / 36.5 (24.0) / 9.234 (6.43) | **yes** |
| `big:s3:w6:compress:left` | identical (301 f, 301 o rows) | identical (160 f, 159 o rows) | True / 72.3 (35.5) / 6.077 (4.56) | **yes** |
| `big:s3:w6:compress:right` | identical (301 f, 301 o rows) | identical (160 f, 159 o rows) | True / 64.9 (41.4) / 5.461 (4.23) | **yes** |

- **Beside, counting for nothing** (amendment 5): s1 w5's first two searches, on the inexact restore. Their best plans'
  fresh replays: Compress left lasts with H 34.1° (target 35.4°), right lasts with 38.0°, Crouch left and right fall; none
  identical to its search ride.

### 3.2 The per-case table

| kind | case | ride | lasts / falls (tS, cause) | H tS 1.0 → 2.5 (target) | largest to 3.0 | V at 2.5 (guard) | lowest reserve | ankle / hip / twist / knees bind (share of tS 1.0–3.0) | exists |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Compress | `big:s1:w5:compress:left` | today | falls at 1.52 (balance) | - (35.4) | - | - (6.82) | 0.000 | 13 % / 0 % / 0 % / 0 % |  |
| Compress | `big:s1:w5:compress:left` | best plan | lasts | 42.0 (35.4) | 43.9 | 9.75 (6.82) | 0.142 | 0 % / 0 % / 23 % / 0 % | **yes** |
| Compress | `big:s2:w6:compress:left` | today | falls at 4.28 (balance) | 48.5 (54.7) | 53.4 | 9.14 (7.67) | 0.000 | 0 % / 0 % / 0 % / 12 % |  |
| Compress | `big:s2:w6:compress:left` | best plan | lasts | 67.2 (54.7) | 71.2 | 8.18 (7.67) | 0.000 | 10 % / 0 % / 0 % / 5 % | **yes** |
| Compress | `big:s3:w6:compress:left` | today | falls at 2.65 (balance) | 22.4 (35.5) | - | 8.38 (4.56) | 0.000 | 20 % / 0 % / 14 % / 0 % |  |
| Compress | `big:s3:w6:compress:left` | best plan | lasts | 72.3 (35.5) | 72.3 | 6.08 (4.56) | 0.069 | 14 % / 0 % / 3 % / 0 % | **yes** |
| Compress | `big:s1:w5:compress:right` | today | falls at 1.78 (balance) | - (35.4) | - | - (6.82) | 0.000 | 15 % / 0 % / 0 % / 0 % |  |
| Compress | `big:s1:w5:compress:right` | best plan | lasts | 44.8 (35.4) | 45.2 | 9.72 (6.82) | 0.000 | 0 % / 0 % / 0 % / 2 % | **yes** |
| Compress | `big:s2:w10:compress:right` | today | falls at 1.88 (balance) | - (35.4) | - | - (6.82) | 0.000 | 9 % / 0 % / 0 % / 0 % |  |
| Compress | `big:s2:w10:compress:right` | best plan | lasts | 40.0 (35.4) | 40.5 | 8.20 (6.82) | 0.000 | 33 % / 0 % / 35 % / 12 % | **yes** |
| Compress | `big:s3:w6:compress:right` | today | falls at 2.65 (balance) | 5.5 (41.4) | - | 7.60 (4.23) | 0.000 | 28 % / 0 % / 22 % / 0 % |  |
| Compress | `big:s3:w6:compress:right` | best plan | lasts | 64.9 (41.4) | 65.1 | 5.46 (4.23) | 0.217 | 4 % / 0 % / 0 % / 0 % | **yes** |
| Crouch | `big:s1:w5:crouch:left` | today | falls at 1.97 (balance) | - (35.4) | - | - (6.82) | 0.077 | 0 % / 0 % / 0 % / 0 % |  |
| Crouch | `big:s1:w5:crouch:left` | best plan | lasts | 47.1 (35.4) | 53.3 | 10.44 (6.82) | 0.000 | 0 % / 0 % / 0 % / 6 % | **yes** |
| Crouch | `big:s1:w5:crouch:right` | today | falls at 1.88 (balance) | - (35.4) | - | - (6.82) | 0.077 | 6 % / 0 % / 0 % / 0 % |  |
| Crouch | `big:s1:w5:crouch:right` | best plan | lasts | 35.9 (35.4) | 37.5 | 10.24 (6.82) | 0.000 | 0 % / 0 % / 2 % / 8 % | **yes** |
| Control | `big:s3:w3:compress:left` | today | lasts | 10.6 (24.0) | 15.2 | 3.19 (6.43) | 0.350 | 0 % / 0 % / 0 % / 0 % |  |
| Control | `big:s3:w3:compress:left` | best plan | lasts | 36.5 (24.0) | 38.9 | 9.23 (6.43) | 0.000 | 17 % / 0 % / 5 % / 8 % | **yes** |
| Control | `big:s1:w11:compress:right` | today | lasts | 25.5 (60.2) | 27.9 | 8.61 (6.08) | 0.242 | 0 % / 0 % / 0 % / 0 % |  |
| Control | `big:s1:w11:compress:right` | best plan | lasts | 58.7 (60.2) | 67.3 | 8.06 (6.08) | 0.000 | 5 % / 0 % / 0 % / 0 % | no |

The limits bind by the registered rules (§0.6): the ankle's range or the rail's bite, the twist's clamp and the knees'
reserve at 0 for at most about a third of the window (35 %) in any best plan, and **the hip across never at its stop** in any ride,
today's or planned (the swing does not reach `hip` − 0.001 rad on any frame of the window).

### 3.3 Each search's best score against the rides it took

| case | generator seed | rides | best at 25 / 50 / 100 / 200 / 300 / 400 rides | the final best (set at ride) | rides that lasted | a ride that meets all three |
| --- | --- | --- | --- | --- | --- | --- |
| `big:s1:w5:compress:left` | 1 | 400 | 4018.9 / 4019.1 / 4033.4 / 4033.4 / 4033.4 / 4033.4 | 4033.43 (60) | 42 % | no |
| `big:s1:w5:compress:left` | 2 | 400 | 4033.9 / 4033.9 / 4033.9 / 4033.9 / 4033.9 / 4042.0 | 4042.04 (375) | 51 % | yes |
| `big:s2:w6:compress:left` | 1 | 400 | 4042.0 / 4042.0 / 4057.1 / 4059.1 / 4059.1 / 4067.2 | 4067.22 (367) | 57 % | yes |
| `big:s2:w6:compress:left` | 2 | 400 | 4041.1 / 4041.4 / 4041.4 / 4048.4 / 4049.9 / 4052.9 | 4052.88 (399) | 55 % | no |
| `big:s3:w6:compress:left` | 1 | 400 | 4033.6 / 4051.9 / 4065.1 / 4071.2 / 4071.2 / 4072.3 | 4072.29 (307) | 52 % | yes |
| `big:s3:w6:compress:left` | 2 | 400 | 4022.1 / 4036.7 / 4050.8 / 4050.8 / 4059.6 / 4063.8 | 4063.82 (339) | 52 % | yes |
| `big:s1:w5:compress:right` | 1 | 400 | 290.0 / 4019.7 / 4035.8 / 4035.8 / 4035.8 / 4035.8 | 4035.83 (69) | 31 % | yes |
| `big:s1:w5:compress:right` | 2 | 400 | 4040.1 / 4044.8 / 4044.8 / 4044.8 / 4044.8 / 4044.8 | 4044.84 (42) | 36 % | yes |
| `big:s2:w10:compress:right` | 1 | 400 | 391.7 / 4019.4 / 4022.5 / 4033.8 / 4040.0 / 4040.0 | 4040.03 (240) | 17 % | yes |
| `big:s2:w10:compress:right` | 2 | 400 | 4021.6 / 4021.6 / 4021.6 / 4024.5 / 4030.9 / 4035.8 | 4035.81 (384) | 27 % | yes |
| `big:s3:w6:compress:right` | 1 | 400 | 4031.1 / 4056.1 / 4060.4 / 4064.9 / 4064.9 / 4064.9 | 4064.89 (165) | 43 % | yes |
| `big:s3:w6:compress:right` | 2 | 400 | 4037.8 / 4037.8 / 4038.3 / 4056.7 / 4056.7 / 4062.1 | 4062.12 (335) | 30 % | yes |
| `big:s1:w5:crouch:left` | 1 | 400 | 4024.8 / 4024.8 / 4024.8 / 4032.8 / 4032.8 / 4047.1 | 4047.09 (367) | 52 % | yes |
| `big:s1:w5:crouch:left` | 2 | 400 | 4023.8 / 4025.9 / 4034.2 / 4034.2 / 4034.4 / 4044.4 | 4044.43 (305) | 56 % | yes |
| `big:s1:w5:crouch:right` | 1 | 400 | 4025.1 / 4025.1 / 4025.1 / 4025.1 / 4029.0 / 4035.9 | 4035.95 (353) | 54 % | yes |
| `big:s1:w5:crouch:right` | 2 | 400 | 4018.4 / 4021.0 / 4024.2 / 4032.6 / 4032.6 / 4032.6 | 4032.62 (115) | 54 % | no |
| `big:s3:w3:compress:left` | 1 | 400 | 2008.8 / 4026.2 / 4027.3 / 4031.0 / 4032.5 / 4033.0 | 4033.03 (353) | 68 % | yes |
| `big:s3:w3:compress:left` | 2 | 400 | 4020.8 / 4020.8 / 4020.8 / 4034.0 / 4036.5 / 4036.5 | 4036.46 (259) | 65 % | yes |
| `big:s1:w11:compress:right` | 1 | 400 | 4050.8 / 4050.8 / 4050.8 / 4058.7 / 4058.7 / 4058.7 | 4058.75 (189) | 44 % | no |
| `big:s1:w11:compress:right` | 2 | 400 | 4046.3 / 4046.3 / 4046.3 / 4046.8 / 4049.5 / 4054.0 | 4054.00 (392) | 51 % | no |

- In 15 of the 20 searches a ride that lasts and meets the target and the guard turned up. Of the 5 that missed, 3
  belong to cases whose other search found one (s1 w5 Compress left's seed 1, s2 w6's seed 2, s1 w5 Crouch right's
  seed 2) and 2 are the control `big:s1:w11:compress:right`'s (58.7° and 54.0° against its 60.2°). Lasting rides were
  17–68 % of a search's 400.
- The best kept improving late in most searches (the final best set after ride 300 in 12 of 20), so 400 rides did not
  exhaust them: the plans found are lower bounds on what a plan can do.

### 3.4 The decision for Compress (§0.6)

**Possible in Compress: a plan exists in 6 of the 6 falling Compress cases** (each found by a search, replayed fresh
and frame-identical, lasting to the hold with H at or past its target and V at or past its guard). Beside, deciding
nothing: Crouch 2 of 2; the controls: `big:s3:w3:compress:left` exists (36.5° against 24.0°, 9.23 m/s against 6.43),
`big:s1:w11:compress:right` not found after two searches (58.7° and 54.0° against 60.2°; both lasting and above the
guard). So Part 2 runs (§4).

How far past: Compress H 40.0–72.3° against targets 35.4–54.7° (B's Compress median, the fastest deep turn the game had
made, is 39.9°); V 5.46–9.75 m/s, each above its guard. The lowest balance reserve is 0 on 3 of the 6 (lasting rides
that touch the red): they last, but with nothing to spare at some frame.

### 3.5 What the plans do (deciding nothing)

| case | ride | least heading tS 1.0–1.6 (wrong way first?) | twist half-peak tS / bank half-peak tS (lead, s) | peak bank (tS) | lean asked: peak / mean (today's ask: peak / mean) |
| --- | --- | --- | --- | --- | --- |
| `big:s1:w5:compress:left` | today | -12.9 (yes) | 1.12 / 1.47 (0.35) | 16.7 (1.50) | 40.1 / 20.1 (40.1 / 20.1) |
| `big:s1:w5:compress:left` | best plan | -12.1 (yes) | 1.18 / 1.45 (0.27) | 49.9 (2.07) | 50.0 / 21.3 (50.0 / 25.0) |
| `big:s2:w6:compress:left` | today | -2.8 (yes) | 1.62 / 1.70 (0.08) | 51.4 (2.33) | 50.0 / 25.0 (50.0 / 25.0) |
| `big:s2:w6:compress:left` | best plan | -7.7 (yes) | 1.23 / 1.35 (0.12) | 50.8 (1.98) | 50.0 / 22.2 (50.0 / 25.0) |
| `big:s3:w6:compress:left` | today | -2.5 (yes) | 2.28 / 1.53 (-0.75) | 23.4 (2.02) | 47.9 / 27.9 (47.9 / 27.9) |
| `big:s3:w6:compress:left` | best plan | -6.4 (yes) | 1.62 / 1.58 (-0.03) | 43.0 (2.28) | 50.0 / 33.7 (47.6 / 23.2) |
| `big:s1:w5:compress:right` | today | -4.1 (yes) | 1.70 / 1.38 (-0.32) | 43.3 (1.77) | 49.9 / 29.4 (49.9 / 29.4) |
| `big:s1:w5:compress:right` | best plan | -4.9 (yes) | 1.98 / 1.35 (-0.63) | 40.6 (2.28) | 43.4 / 21.1 (50.0 / 25.0) |
| `big:s2:w10:compress:right` | today | -7.9 (yes) | 1.45 / 1.50 (0.05) | 44.4 (1.87) | 50.0 / 32.7 (50.0 / 32.7) |
| `big:s2:w10:compress:right` | best plan | -8.9 (yes) | 1.42 / 1.48 (0.07) | 43.4 (2.30) | 50.0 / 23.8 (50.0 / 25.0) |
| `big:s3:w6:compress:right` | today | -3.8 (yes) | 2.40 / 1.58 (-0.82) | 24.3 (2.10) | 45.7 / 27.0 (45.7 / 27.0) |
| `big:s3:w6:compress:right` | best plan | -6.8 (yes) | 1.65 / 1.55 (-0.10) | 41.6 (1.97) | 49.5 / 33.3 (49.1 / 23.7) |
| `big:s1:w5:crouch:left` | today | -4.9 (yes) | 1.42 / 1.75 (0.33) | 56.9 (1.95) | 50.0 / 33.3 (50.0 / 33.3) |
| `big:s1:w5:crouch:left` | best plan | -4.2 (yes) | 1.08 / 1.83 (0.75) | 60.1 (2.35) | 47.4 / 9.4 (50.0 / 25.0) |
| `big:s1:w5:crouch:right` | today | -1.6 (yes) | 1.62 / 1.65 (0.03) | 55.5 (1.87) | 50.0 / 31.8 (50.0 / 31.8) |
| `big:s1:w5:crouch:right` | best plan | -0.8 (no) | 1.65 / 1.73 (0.08) | 48.6 (2.33) | 49.5 / 10.7 (50.0 / 25.0) |
| `big:s3:w3:compress:left` | today | -3.9 (yes) | 1.23 / 1.52 (0.28) | 20.6 (1.93) | 36.4 / 16.4 (36.4 / 16.4) |
| `big:s3:w3:compress:left` | best plan | -3.4 (yes) | 2.85 / 2.02 (-0.83) | 41.2 (2.32) | 32.7 / 7.9 (35.8 / 16.4) |
| `big:s1:w11:compress:right` | today | -2.6 (yes) | 1.65 / 1.62 (-0.03) | 32.5 (1.88) | 50.0 / 25.0 (50.0 / 25.0) |
| `big:s1:w11:compress:right` | best plan | -3.0 (yes) | 2.82 / 1.62 (-1.20) | 47.2 (2.22) | 50.0 / 25.7 (50.0 / 25.0) |

The plans' values, toward the steer (the planned part added at each knot; 0 at tS 1.0 and 3.0):

| case | ankle (rad) | twist (N·m) | lean (deg) | twist asked (rad) |
| --- | --- | --- | --- | --- |
| `big:s1:w5:compress:left` | -0.059 / -0.175 / -0.25 / -0.25 | -89.7 / -62.8 / -73.7 / -24.8 | 35 / -8.81 / -38.3 / 5.64 | -0.86 / 0.87 / -0.252 / -0.074 |
| `big:s2:w6:compress:left` | 0.167 / -0.169 / -0.188 / -0.0533 | -4.61 / 14.4 / -29.6 / 100 | 49.7 / 29.7 / -31.4 / -12.7 | 0.578 / 0.27 / -0.296 / -0.442 |
| `big:s3:w6:compress:left` | 0.0899 / -0.11 / 0.0747 / -0.0245 | -26.5 / -10.8 / -42.9 / 99.8 | 41.7 / 28 / 44.3 / 19.7 | 0.497 / 0.336 / 0.87 / 0.217 |
| `big:s1:w5:compress:right` | -0.0478 / -0.0163 / -0.0636 / 0.0148 | -9.55 / -11.6 / -14.9 / 3.22 | 10 / -33.8 / 8.79 / -4.68 | -0.00412 / 0.35 / -0.108 / 0.623 |
| `big:s2:w10:compress:right` | -0.0145 / -0.25 / -0.116 / -0.0177 | -89.7 / -39.5 / -100 / 23.2 | -20.1 / 13.2 / 10.6 / 0.706 | -0.127 / -0.323 / 0.468 / -0.132 |
| `big:s3:w6:compress:right` | 0.00724 / 0.0438 / -0.145 / 0.116 | -67.5 / -20.6 / -81 / 20.4 | 6.33 / 39.6 / 31 / 36.6 | 0.174 / 0.256 / -0.00715 / 0.0607 |
| `big:s1:w5:crouch:left` | -0.023 / -0.0715 / 0.00491 / 0.0298 | 44.5 / -8.12 / -50.7 / -38.7 | 10.5 / -13.1 / -29.3 / -46.4 | -0.484 / 0.163 / -0.153 / -0.0402 |
| `big:s1:w5:crouch:right` | -0.0148 / 0.0403 / -0.064 / -0.154 | 26.1 / 73 / 15.9 / 10.9 | -11.4 / -0.423 / -50 / -9.55 | 0.592 / 0.306 / -0.629 / -0.301 |
| `big:s3:w3:compress:left` | 0.114 / 0.176 / -0.0677 / -0.139 | 13.3 / 31.3 / -66.3 / -19.4 | -22.8 / -1.37 / 6.06 / -32.8 | 0.211 / -0.514 / -0.267 / 0.0126 |
| `big:s1:w11:compress:right` | 0.134 / 0.0462 / 0.00025 / 0.0329 | 22.8 / -10.8 / -20.9 / 0.304 | 9.46 / 13.8 / -0.42 / -6.33 | 0.152 / 0.314 / 0.349 / 0.00183 |

- **The board still goes the wrong way first** on 9 of 10 best plans (least heading −0.8° to −12.1° over tS 1.0–1.6),
  further than today on 6. The plans do not remove the first yaw away from the turn; they ride through it.
- **The twist's command is taken out early, not added.** In all six Compress plans the planned twist command at tS 1.4
  is away from the steer (−4.6 to −89.7 N·m) and again at tS 2.2 (−14.9 to −100 N·m); at tS 2.6 it is toward the steer
  in five (up to +100 N·m). So the plans push the upper body's twist into the turn less during the stick and more after
  the release. By the half-peak times the twist angle and the bank move together in most plans (the lead within ±0.12 s
  on 4 of the 6 Compress plans).
- **The bank goes further and later.** The peak bank toward the steer is 40.6–60.1° at tS 1.97–2.35 on the best plans,
  against today's 16.7–56.9° at 1.50–2.33 (today's early falls peak low because they fall). The body reaches its full
  lean and holds it through the release instead of falling at the start.
- **The planned lean is not a lead on the ask.** The total lean asked peaks at the full stick's ask (43–50°; 32.7° on the
  slow control s3 w3) as today's does; its mean over tS 1.0–3.0 is lower than today's ask on 6 of 10 (Crouch 9–11°
  against 32–33°) and higher on 4 (s3 w6's two 33–34° against 27–28°: the plan holds the lean after the release). The lean part's sign changes from case to
  case.
- **Against the don't-retry list:** a feed-forward on the reference's rate (`LEAN_IN_FEED`) leads the lean asked in every
  turn; these plans do not (their lean part is as often against the ask as with it). A lower-gain copy of the commands
  (bottom-turn-entry) scales today's commands; these add a separate time course, largest in the twist's command, and
  different on every case. **Several values sit at their bounds** (the ankle at −0.25 rad at two knots on s1 w5 left and one on s2 w10 right;
  the twist's command at ±100 N·m on s2 w6 left, s3 w6 left and s2 w10 right; the twist asked at ±0.87 rad on two): the
  box binds, and the search would have gone further there.
- **The plans differ case by case.** No sign pattern holds across all six on the lean or the ankle; only the twist's early
  removal is common to the Compress plans. Whether one plan can do for a side is Part 2's question.


## 4. Part 2: one plan per side (16:16–17:27 UTC; `results/part2.md`, `part2.json`, `p2-shared.txt`, `p2-ident.txt`)

*Input: as §3, with one shared planned turn per side on every Compress turn of that side. The shared searches: group L =
`big:s1:w5`, `big:s2:w6`, `big:s3:w6` `compress:left`; group R = `big:s1:w5`, `big:s2:w10`, `big:s3:w6` `compress:right`;
λ 16, σ₀ 0.3, 25 generations (400 plans, each ridden on its three cases; 2,400 rides), the score the sum of the three
cases' §0.4 scores, the complete restore. The ride: Canyon Big seeds 1–3, every wave, 3.6w's organic drive with the
side's plan; the test wave's four Compress turns; labels by the report's own `measure`. Paired with today = 3.6j's off
rows and labels.*

### 4.1 The identities

- **The lockstep held:** in both groups every member asked the same 400 plans (`shared.py`, "members ask the same plans:
  True"), and each member's first-generation control is identical to 3.6j's off rows (6 of 6, `results/p2-ctl-ident.txt`);
  every restored generation's control is identical to its first (150 of 150 control rows: s1 w5 50, s3 w6 50, s2 w6 25,
  s2 w10 25).
- **Phase B's rides on the searched waves are frame-identical to the shared search's rides** (6 of 6; 301–302 `f` and
  `o` rows; `ident.py plain`): the fresh, all-waves drive rides the shared plan exactly as the search did.
- **Every Big Compress ride under the plans is today's ride until the plan's first nonzero tick:** 36 of 36 stand rows
  equal, and the first difference at tS 1.017–1.033 on every ride.

### 4.2 The shared searches and the plans

| group | best summed score at 25 / 50 / 100 / 200 / 300 / 400 plans | plans lasting on all three | plans meeting target and guard on all three | the shared plan (at plan) and its three rides (H at tS 2.5) |
| --- | --- | --- | --- | --- |
| L | 8315.9 / 8315.9 / 12042.2 / 12050.6 / 12062.6 / 12062.6 | 111 of 400 | **0** | plan 273: s1 w5 23.3°, s2 w6 26.6°, s3 w6 12.8°; all last |
| R | 8227.6 / 12045.9 / 12045.9 / 12047.0 / 12047.0 / 12069.9 | 85 of 400 | **0** | plan 386: s1 w5 32.4°, s2 w10 29.1°, s3 w6 8.3°; all last |

The shared plans' values, toward the steer (knots at tS 1.4 / 1.8 / 2.2 / 2.6):

| side | ankle (rad) | twist (N·m) | lean (deg) | twist asked (rad) |
| --- | --- | --- | --- | --- |
| compress:left | -0.25 / -0.094 / -0.0537 / 0.0841 | 26.2 / -19 / -13.6 / -1.92 | -21.7 / 2.58 / 9.72 / -34.1 | 0.389 / 0.0551 / -0.533 / -0.598 |
| compress:right | -0.0347 / -0.2 / -0.0105 / -0.171 | -100 / -43.6 / 51.3 / 87.6 | -22 / -12.3 / 16.7 / 3.75 | -0.668 / 0.718 / -0.0842 / 0.384 |

- **One plan per side lasts on its three cases but turns them less.** On the same cases the per-case plans of §3 turn
  42.0°, 67.2°, 72.3° (left) and 44.8°, 40.0°, 64.9° (right); the shared plans 12.8–32.4°, below every target. No plan in
  either shared search met the target and guard on all three of its cases.

### 4.3 The ride: the 36 Big Compress turns, paired with today

| | today | the shared plans |
| --- | --- | --- |
| balance falls | 19 | 10 |
| whitewater falls | 0 | 0 |
| wave falls | 12 | 12 |
| rides that last | 5 | 14 |
| rides lasting today that fall under the plan | - | 2 (big:s1:w11:compress:right, big:s2:w6:compress:right) |
| paired heading change tS 1.0 -> 2.5 (plan - today), rides up at 2.5 in both | - | median -3.56, mean -5.87 +- 2.78 (14; 4 up / 10 down) |

- **The falls:** of today's 19 balance falls, 11 now last (s1 w5 ×2, s2 w10 right, s2 w15 left, s2 w6 left, s3 w6 ×2, s3 w7
  ×2, s3 w9 ×2) and 8 still fall (later on 6, by 0.08–1.21 s; sooner on 2, s1 w6 left 4.77 → 4.52 s and right 4.65 →
  3.72 s); 2 rides that last today now fall (`big:s1:w11:compress:right` at 3.20 s, `big:s2:w6:compress:right` at 4.05 s).
  So 10 balance falls against the line of 9.
- **The turn:** the paired heading change by tS 2.5 is a median −3.56° (mean −5.87° ± 2.78, 14 pairs up at tS 2.5 in both,
  4 up / 10 down). The losses are largest where today turns well (s1 w11 left 52.8° → 27.6°, s2 w6 left 48.5° → 26.6°,
  s1 w6 left 45.8° → 28.8°).
- **The wave's falls** (the report's take-off rule): 12 and 12; under the plans 8 come sooner (by 0.03–1.72 s; s2 w16 right
  4.02 → 2.30 s), 3 later, 1 the same.
- **The test wave (beside):** the four Compress turns fall in both (balance); under the plans later on three (catch left
  3.65 → 3.90 s, catch right 3.10 → 3.35 s, ride left 1.70 → 2.58 s) and the same on ride right (1.48 s).

### 4.4 The decision (§0.7)

**The plan must adapt to the wave.** The shared plans miss all three lines: balance falls 10 (line ≤ 9), the paired median
−3.56° (line ≥ 0), and 2 lasting rides lost (line 0).

What would have to adapt, from the rows:
- **Its size and sign per wave.** The six per-case Compress plans share only one feature, taking the twist's command out
  at the start (§3.5); their lean and ankle parts change sign from wave to wave. A fixed plan is a compromise between
  them: it keeps the three searched rides up but gives up most of their turn (§4.2).
- **To where the board is.** The early falls that stay (s1 w9, s2 w10 left, s3 w13: tS 1.55–1.95 today) and the two new
  falls are turns the shared searches never rode (other waves, or the other side of a searched wave); per-case plans rescued falls as early as tS 1.52 (§3), so these
  waves have plans of their own that the fixed one is not.
- **To the take-off.** The plans move the wave's take-off falls (8 of 12 sooner, by up to 1.7 s): on those waves the
  board is still being taken by the wave when the stick comes, and a plan made for a board already on the face does it
  harm there.

So a planning surfer needs a plan made for the ride it is in (from the wave and the board's state at the stick), not a
stored movement.

## 5. For Vicente

- **What you asked.** Whether it is time for a new architecture, since every change to the turn keeps failing. Before
  building anything, we tested one question: with the body exactly as it is (its strength, its range, its 0.1 s
  reaction), is there *any* way to move that makes the deep turns as fast as standing tall without falling?
- **How.** We gave the bot a planned movement on top of today's balance: a smooth push, over the 2 seconds after the stick,
  on the four things the balance already controls (the ankles, the hips' twist, how far it tries to lean, how far it
  tries to twist). Every limit of the body stayed as it is. A search tried 400 such plans per ride, in the game's own
  physics, on the rides where today's bot falls.
- **The answer: yes, the body can do it.** On all six falling Compress turns, a plan was found that does not fall at all
  and turns further than standing tall on the same wave (40–72° in the first 1.5 s of the turn, against 35–55° standing
  tall), at speed. The two falling Crouch turns too. So the falls are not the body's limits. They come from how today's
  balance moves the body: it reacts as the turn happens, and a movement planned ahead does better.
- **What the good movements look like.** They take some of the hips' twist out at the start of the turn and give it
  back after you let go, and they hold the lean through the moment you let go instead of falling at the start. The
  board still swings the wrong way for a moment at the start; the plans ride through it rather than remove it.
- **But one fixed movement is not enough.** We then looked for one movement per side that works on several waves. On
  all 36 bot Compress turns it cuts the falls from 19 to 10, but it turns a little slower than today (about 3.6° less in
  the middle ride) and two turns that last today now fall. The best movement is different on every wave.
- **What this means.** A surfer that plans its turns can be built, but the plan has to be made for the ride it is in
  (from the wave and how the board is moving when you push the stick), not stored once. That is the next round, if you
  want it. Nothing in your game changed: the plan is a test hook that no address can switch on.

## 6. Findings for the coordinator

1. **Possible in Compress: a plan exists in 6 of 6 falling Compress cases** (§3.4), and in 2 of 2 Crouch cases; the
   control `big:s3:w3:compress:left` too; `big:s1:w11:compress:right` not found (58.7° and 54.0° against its 60.2°). Each
   by a 400-ride search, replayed fresh and frame-identical. Compress H by tS 2.5: 40.0–72.3° against targets 35.4–54.7°;
   V 5.46–9.75 m/s against guards 4.23–7.67 m/s. In the 20 searches of 400, 15 found one; the best kept improving late, so
   these are lower bounds.
2. **The limit is not the body's.** By the registered shares, the ankle's range or the rail's bite, the twist's clamp and
   the knees' reserve bind on at most about a third of the window in any best plan, and the hip across never reaches its
   stop on any ride, today's or planned. A movement inside every bound, found in the game's own physics, avoids every fall
   the bench has in these cases. This answers ruling 29's question in the direction that keeps a controller change open.
3. **What the plans do:** the planned twist command is away from the steer at tS 1.4 and 2.2 on all six Compress plans
   and toward it at 2.6 on five; the bank peaks at 40.6–60.1° at tS 1.97–2.35, held through the release; the board still
   goes the wrong way first on 9 of 10 best plans (6 further than today); the lean part is not a lead on the ask (not
   `LEAN_IN_FEED`'s shape) and its sign changes from case to case; several values sit at their bounds.
4. **A fixed plan is not enough** (§4.4): one shared plan per side, searched on that side's three cases (0 of 400 plans met
   the targets on all three), cuts the Big Compress balance falls 19 → 10 (line 9), with a paired median heading change
   of −3.56° (line 0) and 2 lasting rides lost (line 0). The plan must adapt to the wave.
5. **The machinery.** `SurfZoneSimulation.importState` is not an exact restore for a replaying probe on every wave: on
   `big:s1:w5` the sea differed from the first restored step (the solver's working arrays, the surf meter and a zone
   cache are left out). `restore.ts` records and writes back every reachable value; with it the restored sea steps on as
   the continuous one in every value but 9 wall-clock timing fields over 720 steps. The first two s1 w5 searches were
   discarded and re-run (amendment 5). Worth knowing for the room hand-over too, if it must be exact: it is not on that
   wave (this round changed nothing there).
6. **The controls:** quick 26 of 26, full 227 of 227 twice (with the hook and no plan, at 12:50 and before the hand-back),
   the byte check at the reference, tsc clean, the gain lock 5 of 5, the unit test 5 of 5.

## 7. My predictions (§0.10) against the results

| # | predicted | found |
| --- | --- | --- |
| 1 | the controls hold (p 0.8); the restore exact (p 0.85) | the controls **right**; the restore **wrong on 1 of 6 waves** (s1 w5), found by the per-generation control and fixed by amendment 5 |
| 2 | "not found in Compress" p 0.45, "mixed" p 0.4, "possible" p 0.15 | **possible, 6 of 6: wrong**, by a wide margin |
| 3 | plans lean less and later, the twist's part leading the lean; reaching the target at the edge of the guard | **mostly wrong**: the twist's command is taken out early, not led with; the lean asked lower on 6 of 10; the speed well above the guard (5.46–9.75 against 4.23–7.67 m/s) |
| 4 | s1 w11 not reached; s3 w3 under its guard | s1 w11 **right** (58.7° against 60.2°); s3 w3 **wrong** (36.5° at 9.23 m/s against 24.0° and 6.43 m/s) |

## 8. The edits How the Surfer Moves needs (for the coordinator, on `claude/ride-everything`; not made here)

1. **The chain, the balance step (`PredictiveController.tick`):** add 3.6x's probe-only hook, no address: `plannedTurn.ts`
   (`PlannedTurn`, 16 values, knots every 0.4 s over 2.0 s from the stick's first tick); `AttachedRider.plannedTurn` and
   `planTick` (the lean and twist asked plus the plan's parts, clamped to the full stick's ask and the twist's range);
   `PredictiveController.planned`, added to `u[0]` and `u[1]` before `raw` and the clamps. With no plan the game is
   bit-identical. Line numbers on this branch: `PredictiveController` `predictiveBalance.ts:1860`, `planned` `:1949`,
   `blend()` `:1998`, `tick()` `:2081`, the plan's addition `:2259`; `AttachedRider.prepareBank()` `:3958`,
   `predictiveBank()` `:4122`, its plan call `:4210`, `planTick()` `:4247` (3.6w's: `:1991`, `:2074`; `:3950`, `:4112`).
2. **What goes wrong in Compress and Crouch (measured):** add that the bench's Compress and Crouch falls are not at the
   body's limits: a planned movement inside every bound makes all 6 falling Compress cases and 2 Crouch cases last and turn
   faster than standing tall (Compress 40.0–72.3° by tS 2.5 against 35.4–54.7°; Canyon Big, his address, the bench's
   drive); the limits bind on at most about a third of the turn and the hip never at its stop.
3. **What to change:** add an option "D. A surfer that plans its turns", badge "Tested in 3.6x: possible; the plan must
   adapt to the wave": a plan per ride exists in 6 of 6 Compress cases; one fixed plan per side cuts the Big Compress
   falls 19 → 10 but turns 3.6° slower (median) and loses 2 lasting rides. Note how the found plans move (the twist's
   command taken out early and given back after the release; the lean held through the release; the wrong-way start
   still there).
4. **The version line:** version 16, 2026-11-29: 3.6x (a planned turn this body can make: yes in Compress; a fixed plan
   is not enough), with this branch's head.
5. **The closing paragraph:** the answer to "a new architecture?": the test says the body is not the limit; the next part
   to build is a planner that makes the plan for the ride.

No number the page quotes for the shipped game changes: with no plan the reports are identical to the baselines.

## 9. What I could not do or settle

- **The searches did not converge.** In 12 of 20 the final best came after ride 300, and several plan values sit at their
  bounds; so the per-case results are lower bounds, and how much more a plan can turn is not measured.
- **The hip's binding measure reads 0 everywhere.** By the registered rule (the swing at its stop) the hip across never
  binds; the rotor's braking rule (it stops pushing before the stop) is not counted, so "the hip" here means only its
  range.
- **The "twist leads the lean" half-peak times are fragile** where the twist's angle toward the steer is small or of the
  other sign (they then fall at tS 1.0 or late); they are reported as registered.
- **Part 2's shared plan is one search per side** (seeds 1 and 2), not two; a second shared search was not registered and
  was not run. Its "must adapt" call rests on three lines missed at once (falls 10 against 9 is the narrowest).
- **Why `importState` misses state only on s1 w5** (of the six waves) is not traced to a single field; the complete
  restore makes it moot for this probe.

## 10. Where everything is, and the order of the round

- **The hook:** `src/physics/plannedTurn.ts`, `plannedTurn.test.ts`; `PredictiveController.planned` and its two lines in
  `tick`; `AttachedRider.plannedTurn`, `planLeanBound`, `planTick` and the tick's call.
- **This folder:** `search.ts` (the search, the replay, Part 2's lockstep and drives), `restore.ts`, `diag.ts`, `cases.py`,
  `part1.py`, `part2.py`, `replay.py`, `replays.py`, `shared.py`, `ident.py`, `controls.sh`, `run.sh`, `run2.sh`, `p1.sh`,
  `p2.sh`, `p2b.sh`; `results/` (the cases, the controls, the reports, the identities, Part 1's and Part 2's reads, the
  shared plans, Part 2's labels, the restore's diagnosis).
- **Raw rows** (`<scratch>` = `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad`):
  `<scratch>/36x/p1/` (the searches), `<scratch>/36x/replay/`, `<scratch>/36x/p2/` (the shared searches, `plans.json`,
  `ride/`), `<scratch>/36x/quick/`, `<scratch>/36x/full/{off,final}/`, `<scratch>/36x/byte/`, `<scratch>/36x/diag/`,
  `<scratch>/36x/discard/` (the aborted pilot start, s1 w5's inexact runs and phase A's first start), `<scratch>/36x/bin/`.

| time (UTC) | what | commit |
| --- | --- | --- |
| 12:27–12:36 | the brief and the code read; the hook and its test; tsc, the gain lock | `4e588d63` (12:36) |
| 12:36–12:54 | the controls started (quick + byte check, then full); the case reader; the smoke (cost, restore); the pre-registration | `23013510` (12:54) |
| 13:02 | amendment 1 (exact plan values); the pilot restarted | `2a37b832` |
| 13:29–13:31 | the controls read (§2); amendment 2 (the settings wait); Part 1's processes started toward their waves | `5b53977e`, `ea91a7c8` |
| 13:47–13:53 | the pilot done and read; amendment 3 (λ 16, σ₀ 0.3); the searches released | `d8bf5f81` |
| 14:00 | Part 2's machinery registered | `114ca767` |
| 14:31–14:47 | the lockstep tested; amendment 4; replays started | `36465e05` |
| 14:55–15:13 | s1 w5's restore found inexact; phase A stopped; the diagnosis; amendment 5 (the complete restore); s1 w5 re-run started | `0f6cd7f2` |
| 16:09–16:18 | the re-run and its replays; Part 1's read (§3): possible in Compress; Part 2's phase A started | `c82e9ec2`, `f9440693` |
| 17:10–17:30 | phase A done; phase B (the rides); Part 2's read | `2d419893` (committed 17:30, pushed 18:38 after a network outage) |
| 17:29–18:08 | the hand-back full report: 227 of 227 | this commit |

## 11. The coordinator's review (Claude Opus 5.5, 2026-11-29, about 18:45 UTC)

*Checked with my own code, from the raw rows only (not this folder's `part1.py`, `part2.py`, `replays.py` or `ident.py`):
`<scratch>/review36x/p1.py` and `p2.py`, outputs `p1.out` and `p2.out`; a direct comparison of both full reports' and the
quick report's ride labels with the baselines; and a read of `git diff a9460d3b 34925c87 -- src`. Input as §3 and §4: his
address with `&cueLater=on&plantFloor=6`, Canyon Big seeds 1–3, the bench's drive; H the board's heading change toward
the steer, tS 1.0 → 2.5 (`hdg`, world frame), V `vW` at tS 2.5; today = 3.6j's off rows and labels.*

### Confirmed

- **The hook.** The four files of the `src` diff are as §0.1 says.
  - Only a probe sets `AttachedRider.plannedTurn`.
  - The planned commands are added to `u[0]` and `u[1]` before `raw` and the clamps. The ankle's range and rail bite,
    and the twist's `min(TWIST_BODY_TORQUE, grip)`, bind the totals.
  - The total lean asked stays within the larger of the full stick's ask and today's own ask. The twist asked stays
    within `TWIST_BODY_RANGE`.
  - With no plan, nothing is added or read.
  - **Rule 2 holds.** The plan moves the body only through the actuators and clamps the balance already has.
  - `npx tsc -b` is clean. The gain lock and the hook's unit test pass 10 of 10 (5 + 5). The gain lock's file is
    unchanged since `a9460d3b`.
- **The controls.**
  - Both full reports (12:50–13:29 and 17:29–18:07) equal `baseline-full.json` in every field of all 227 rides.
  - The quick report equals `baseline-quick.json` on all 26.
- **Part 1** (§3.1, §3.2, §3.4).
  - Tall's Big medians at tS 2.5 are H 35.3595° and V 8.522 m/s, over 20 rides. Every case's target and guard follows
    from them and from the same-wave tall rides.
  - **All 10 best plans' fresh replays last,** standing on every frame to tS 5.02. Their H, V and lowest reserve are as
    in §3.2.
  - Each replay is frame-identical to its search ride. The search's ride row, the replay's control row and the plans
    file carry the same 16 values.
  - Each no-plan control is frame-identical to 3.6j's off rows.
  - Compress has a plan in 6 of 6 falling cases, and Crouch in 2 of 2. The control s3 w3 has one. The control s1 w11
    does not (58.75° against its 60.24°).
- **The hip.** Over tS 1.0–3.0 of these 20 rides, today's and planned, the hip's swing comes no closer than 0.104 rad to
  its 1.2 rad stop. The closest is s3 w3's plan.
- **Part 2** (§4.3), from the report's own labels and the `o` rows, over the 36 turns:

  | | today | under the plans |
  | --- | --- | --- |
  | balance falls | 19 | 10 |
  | wave falls | 12 | 12 (8 sooner) |
  | whitewater falls | 0 | 0 |
  | rides that last | 5 | 14 |

  - Of today's 19 balance falls, 11 last under the plans. 8 still fall: 6 later and 2 sooner.
  - Two rides that last today fall: s1 w11 right at 3.20 s and s2 w6 right at 4.05 s.
  - The paired heading change by tS 2.5 has a median of −3.56° and a mean of −5.87° ± 2.78, over 14 pairs (4 up, 10
    down).
  - The decision holds: the plan must adapt to the wave.

### Corrected or added by the coordinator

1. **What "the limit is not the body's" shows, and what it does not.**
   - Each plan was found by riding the same wave, from the same start, up to 400 times. So the search knew how that wave
     would go.
   - The game's surfer gets one try, and senses with a 0.1 s delay.
   - So 3.6x shows that the body can make these turns. It does not show that a surfer acting only on what it has sensed
     can find the movement in time. That is the next design's question. Read §5's "a movement planned ahead does
     better" in that sense.
2. **The game's own physics is far too slow to plan with inside the game.**
   - From §1, a rider-step costs about 2.4 ms. One 2 s try of the rider alone (120 steps) is about 0.29 s of one core.
   - The searches needed hundreds of tries per wave: the final best came after ride 300 in 12 of 20.
   - A try would also need the sea's next 2 s, at about 100 ms a step while the wave breaks.
   - So a planner inside the game needs a model about a thousand times cheaper than the game's own physics, or plans
     learned beforehand.
3. **Half the plans change what the rider tries to do.**
   - Two of the four channels are the lean and the twist the balance is asked. Today those are his stick's.
   - A planner that changes them crosses the #215 boundary, which is Vicente's ruling (handoff, line 383).
   - 3.6x did not test a plan on the two commands alone.
4. **The plans have no margin on half the cases.** The lowest reserve is 0 on 3 of the 6 Compress plans and on both
   Crouch plans. A planner in the game will meet noise it cannot foresee, so it needs margin these plans do not show.
5. **The round's conduct.**
   - Amendment 4's early phase A was withdrawn and set aside unread.
   - The s1 w5 re-run was whole and run once, as I asked at 15:12. The discarded runs count for nothing.
   - Both network stops (17:25 and 17:39 UTC) lost no work.

### Verdict

**Accepted as registered: "possible in Compress" (6 of 6), and "the plan must adapt to the wave".** Nothing is served.
The hook is probe-only, and the game is unchanged: 227 of 227 and 26 of 26 identical to the baselines.

### The coordinator's call, under rule 8

- **I start no new round on my own.** The next step is a new design, and three of its parts are Vicente's:
  - whether to go on to a surfer that plans its turns;
  - whether a planner may change the lean and twist asked (#215);
  - the pass rule for a new design. His line 1 cannot judge one.
- **My recommendation to him: a test before any build.**
  - The question: can a plan that works be predicted from what the surfer senses at the stick?
  - The method: plans found offline on many more turns, with each wave held out in turn.
  - If yes, a planner learned offline costs almost nothing in the game.
  - If no, the planner must plan inside the game. That needs a model of the board on the rail, which 3.6m and 3.6n
    could not fit.
- **The living doc moves to version 16.** It takes §8's edits and points 1–3 above.
