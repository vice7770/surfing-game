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
  identical to it (14 of 14 generations by 13:29). The other cases' identities are read from their own processes (§4).
