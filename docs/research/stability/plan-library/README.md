# 3.6y: can a plan that works be chosen from what the surfer senses at the stick?

*Surfer-track builder, Claude Opus 5.5, high effort, 2026-11-29. Branch `claude/plan-library`, from `11e98d68`
(`claude/turn-search` `e0947722` plus the coordinator's brief). `BRIEF.md` in this folder is the work order and the
authority for scope, the cases, the lines and the decision. The owner's question (2026-11-29, about 11:40 UTC): "do you
think its time to consider a new architeture as this keeps failing?" His word for this round: "Yes, plan it" (about
18:55 UTC; the brief's status line said 19:35 and is corrected in this commit at the coordinator's word, 19:06 UTC).*

## 0. Pre-registration (committed before the first search runs)

**What had been read.** The brief; `CLAUDE.md`; 3.6x's README §0–§11; its `search.ts`, `restore.ts`, `ident.py`,
`replay.py`, `run2.sh`, `p1.sh`, `p2.sh`, `p2b.sh`, `part2.py`, `shared.py`, `controls.sh`; the hook (`plannedTurn.ts`,
`AttachedRider.planTick` and its call in `predictiveBank`, `PredictiveController.tick`'s arguments and its filter);
`stability-report.ts`'s `measure`, `lastRun` and cause rule; `calm-turn/measure.sh`; the coordinator's
`coordinator-cases.py` and its table.

**What had been run before this commit.** The bundles (§0.2; the report's, the ride's and the byte check's are
byte-identical to 3.6x's, `src` being unchanged); my case reader (§0.3); the controls' launcher (`controls.sh`, the quick
report and the byte check, running from 19:09:32 UTC); one smoke process of this round's probe (Canyon Big seed 3, wave
3, λ = 2, one generation, both commands-only and all-channel searches, the sense row on) to check that the new code
runs, that its no-plan controls are frame-identical to 3.6j's off rows and that the `sense` rows are written, and to time
it. **Its planned rides' outcomes are not read and count for nothing. No search of this round has run.**

**Read from the smoke** (19:10:08–19:15:46 UTC, `<scratch>/36y/smoke/s3w3.jsonl`): both no-plan controls frame-identical to
3.6j's off rows (301 `f`, 301 `o` rows each, `ident.py ctl`); a `sense` row for each of the 6 riders, all on the tick at
tS 1.0, with 9 senses and a 12-value estimate (10 states and 2 biases); the commands-only rides carry 8 values and zeros
on the asked channels; the approach to wave 3 took 255 s, and a generation of 6 riders 83 s (73 s of sea, 10 s of
riders). **Also before this commit:** the byte check at the reference (snapshots `a367d938f15fa934`, state
`9e5831f80e38abd9`, 19:09:32–19:14:11 UTC); `git diff e0947722 -- src` empty; `npx tsc -b` clean; the gain lock 5 of 5
(its file unchanged); `npx vitest run src/physics/plannedTurn` 5 of 5 (`<scratch>/36y/build-controls.txt`).

### 0.1 The start

- `src` is 3.6x's, unchanged: `git diff e0947722 -- src` is empty and stays empty. The hook (`plannedTurn.ts`,
  `PredictiveController.planned`, `AttachedRider.planTick`) is enough; only a probe sets a plan.
- His address `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on` with
  `&cueLater=on&plantFloor=6`; Canyon Big (Hs 2.4 m, Tp 14 s), organic seeds 1–3; the bench's drive (Compress from tS 0.2,
  the full stick ±1 from tS 1.0 for 1.0 s, the hold to tS 5.0). tS = s after the first standing frame. H = the board's
  heading change toward the steer, tS 1.0 → 2.5 (the `o` row's `hdg`, the board's orientation, world frame, wrapped, times
  the side's sign); V = the `f` row's `vW` (speed through the water, horizontal, m/s) at tS 2.5.

### 0.2 The probe (`search.ts`, 3.6x's copied; bundled to `<scratch>/36y/bin/search.mjs`)

Three additions, each marked `3.6y` in the file; nothing else changed (3.6x's search, score, drives, rows and complete
restore are its own):
1. **Commands only** (Part 1b): a search's fifth field `cmd` (`<script>#<seed>#<guard>##cmd`) runs CMA-ES over 8 values,
   the ankle's and the twist's command channels (4 knots each, scaled by their bounds), and rides them with the asked lean
   and twist parts at exactly 0. The tutorial's constants follow n = 8. The `ride` row carries `free` and the 8 `x`, and
   `values` the 16 scaled values ridden.
2. **The matrix** (`MODE=matrix`): a replay (a new process, the sea from its start, no restore) that rides every plan of
   `PLANS` (`[{tag, values}]`) on every script of `MSCRIPTS` (`compress:left,compress:right`), tagged `<tag>@<script>`, with
   one no-plan control per script, all on the one sea; every ride's rows in full and a `replay` row per ride (its hash and
   outcome).
3. **The senses at the stick** (on with `MODE=matrix`, or `SENSE=on`): read-only wrappers of
   `AttachedRider.predictiveBank` (to know whose tick runs) and `PredictiveController.tick`. On the first control tick on
   which the rider's stick is past `STEER_DEADBAND` (0.05; the tick on which `planTick` latches a plan), one `sense` row:
   the tick's arguments (`sense`, 9 values; `speed`; `depth`; `bankAsked`; `twistAsked`; `limits`; `rail`; `tilt`; `face`;
   `hold`; `entryOn`; `stickHeld`), the filter's `estimate` before and after that tick's update (`estBefore`, `est`), its
   prediction of the state now (`predicted`), and, for checks only, `sent`, `planned`, `steer`, `leanAsked`. The row is
   emitted apart from the ride's rows, so their hashes stay 3.6x's. Each wrapper calls the original with the same `this`
   and arguments and returns its result.
4. **The report's froth rule in the outcome**: for a fall, `escapeAt` (the onset of the last run of any escape mark, else
   the fall) and `frothMin` (the least froth drag over standing frames from tS 0 to the escape), `stability-report.ts`'s
   `measure` and `lastRun` in their rule, from the ride's own `f` rows.

**The cause rule** (the report's): a fall is **wave** if the case's twin vW at the stand + 0.7 s is missing or under 3.6
m/s; else **whitewater** if `frothMin` ≤ −0.1; else **balance**. A plan acts only from the stick's first tick (tS ≈ 1.0),
so every ride on a case stands when today's does, and the twin's speed is the case's own (3.6j's label `twinVW`). On 12
of the 36 cases (s1 w8, s1 w13, s2 w5, s2 w12, s2 w16, s3 w10, both sides; twin 0.87–3.38 m/s or none) every fall is a
wave fall by this rule; it is checked against the labels on today's rides (§0.8, control 3).

### 0.3 The cases (confirmed with my own reader, `cases.py`; `results/cases.md`, `cases.json`)

My reader reproduces the coordinator's table (`results/coordinator-cases.md`) on all 36 cases: the same ids in the same
order, the same outcome today, H today, target and guard (equal to the last digit), and tall's Big medians H 35.3595°,
V 8.5220 m/s over 20 rides. **Today: 19 balance falls, 12 wave falls, 5 that last**, on 18 waves. 3.6x's 8 cases are
#1, 2, 10, 15, 18, 25, 27, 28; the 28 new cases are on 16 waves. Each case's target and guard are 3.6x's rule: tall's
same-wave H and 0.8 × vW at tS 2.5 if tall is up then, else tall's Big medians (35.36°, 6.818 m/s).

### 0.4 Part 1: the library

- **One search per new case, by 3.6x's rules, no rule changed:** CMA-ES, λ 16, σ₀ 0.3, 25 generations, 400 rides, generator
  seed 1; 3.6x's score (its §0.4) with the case's guard; all four channels (16 values); `RESTORE=complete` (3.6x's
  amendment 5), with every restored generation's control required identical to the first's, and the first's to 3.6j's
  off rows.
- **One process per wave, both sides together** (16 waves). Two of them also carry Part 1b's searches (§0.5): s2 w6
  (Part 1's `compress:right`, Part 1b's `compress:left`) and s2 w10 (Part 1's `compress:left`, Part 1b's
  `compress:right`). Searches on one sea share nothing but the water, which no rider moves (3.6x §0.2; its replays were
  frame-identical to search rides ridden beside other riders).
- **The library plan** of a case: its search's best ride, the highest score, the earlier ride (`n`) on a tie, with its exact
  scaled values from its `ride` row. For 3.6x's 8 cases, no new search: the best ride of 3.6x's generator-seed-1 search
  (`<scratch>/36x/p1/`: s1 w5 from the re-run `s1w5-a2.jsonl`; s3 w3 left from the pilot `s3w3-pilot.jsonl`; s2 w6, s2
  w10, s3 w6, s1 w11 from their files' seed-1 searches).
- **Kept** if that ride lasts (its `ride` row's `lasts`: stood, never came off, last standing frame at tS ≥ 5.0).
  Dropped otherwise. This reads only the plan's own case.
- **Reported per case** (`library.py`): today against the plan's search ride (lasts or the fall's tS and cause, H, V, the
  lowest reserve); whether the plan lasts, meets the target (H ≥ target) and meets the guard (V ≥ guard); the counts over
  the 36; each search's best score at 25 / 50 / 100 / 200 / 300 / 400 rides and the share of its rides that lasted.

### 0.5 Part 1b, beside: the two commands alone (#215)

- **Cases:** 3.6x's 6 falling Compress cases (#1, 2, 15, 18, 27, 28). **The search:** one per case, as §0.4 but `cmd`
  (8 values, the asked parts at 0), generator seed 1, λ 16, σ₀ 0.3, 400 rides, the complete restore. Four processes: s1 w5
  (both sides), s3 w6 (both sides), s2 w6 (left, with Part 1's right), s2 w10 (right, with Part 1's left).
- **The best plan** of a case: its search's best ride (highest score, earlier on a tie). **Its fresh replay** rides in
  the matrix process of its wave (§0.6) as an extra plan, on both sides; its ride on its own side is the replay, and must be
  frame-identical (`ident.py ride`) to the search ride. Its ride on the other side is reported beside. Part 1b's plans
  are not in the library and take no part in Part 3.
- **The call:** "Commands alone: possible in Compress" if, on at least 5 of the 6, the best plan's replay lasts, meets the
  target and the guard, and is frame-identical to its search ride; otherwise "not shown with one search". It decides
  nothing in Part 3, and #215 stays his.

### 0.6 Part 2: the transfer matrix

- **One process per wave** (18), `MODE=matrix`: every kept library plan on both sides of the wave, and the two no-plan
  controls, on the fresh sea from the wave's placement, in one pass (no restore). The four waves of Part 1b carry its
  best plans as well. One wave's cost is measured (its `cost` row and the wall time) before the rest are launched; if the
  matrix would take more than about 3 h at 6 processes, it is cut as the brief's Q5 says, and I say so.
- **Per ride** (`matrix.py`, the reader): its registered score (with the case's own guard); whether it lasts; the fall's
  tS and cause (§0.2); H, V and the lowest reserve; and whether it **meets its target and guard**: it lasts, H ≥ the
  case's target and V ≥ the case's guard.
- **The diagonal is a fresh replay:** each kept plan's ride on its own case is frame-identical (`ident.py ride`) to its
  library search ride (3.6x's 8 against 3.6x's search files).
- **The summary:** for each plan, on how many cases of other waves it lasts and meets its target and guard (and on how
  many it lasts); for each case, how many plans of other waves do.

### 0.7 Part 3: the read

- **The senses.** For each case, the `sense` row of its no-plan control in its wave's matrix process (today's ride).
- **The features' rule.** Every number among: the 9 values of `sense`, `speed`, `depth`, `rail`, `tilt`, `face`, and every
  component of `est` (the filter's estimate as that tick's update leaves it), that is not equal on all 36 cases. Each is
  z-scored over the 36 (the mean and the population standard deviation, ddof 0); the distance is Euclidean over all of
  them, equally weighted. **The exact list is registered in an amendment after the `sense` rows are read and before any
  matrix outcome (any planned ride's row) is read.** The `sense` rows carry no outcome. Exploratory sets may be reported
  beside, deciding nothing; any I report are named in that amendment.
- **The chooser (primary): leave-one-wave-out nearest neighbour.** For each case j, the candidates are the cases i on
  another wave (seed, wave) whose plan is kept; the chosen is the nearest; a tie in distance goes to the earlier case in
  the table. Its ride on j is the matrix's ride of plan i on case j.
- **The three lines,** on the 36 turns, paired with today (3.6j's labels and rows; the matrix's no-plan controls are
  checked identical to them):
  1. **Falls:** balance falls (§0.2's rule) ≤ 9 (today 19).
  2. **Turn:** over the cases whose ride is up at tS 2.5 both today and under the chooser (stood, not off by tS 2.5, H
     defined), the median of (H chosen − H today) ≥ 0. No such pair fails the line.
  3. **No lost rides:** no case that lasts today (#10, 16, 22, 25, 26) falls under the chooser, by any cause, or fails to
     last.
- **Beside, deciding nothing:**
  - **the oracle:** for each j, the ride on j with the highest registered score (j's guard) among the kept plans of other
    waves (a tie to the earlier plan in the table); its three lines;
  - **leave-one-seed-out:** the chooser with candidates only from the other two seeds; its three lines;
  - **the wave falls,** today against the chooser's;
  - **the matrix's summary** (§0.6), and the chooser's and the oracle's picks per case with the distances.
- **The decision (registered, as the brief):** **"Predictable"** if the primary chooser passes all three lines;
  **"Transfers, not chosen"** if it fails one or more but the oracle passes all three; **"Does not transfer"** if the
  oracle fails at least one.
- **The confirmation.** Every ride the primary chooser picks is replayed fresh (`MODE=replay`, one process per wave, the
  picked plans with their scripts) and must be frame-identical to its matrix ride (`ident.py ride`).
- **The test wave (beside).** Its four Compress turns (catch and ride, left and right), first with no plan and the sense
  row on (their senses; each checked frame-identical to 3.6j's test-wave off rows), then each with its own nearest case's
  kept plan among all 36 (z-scored with the 36's means and deviations), 3.6w's test-wave drive with 3.6x's `planFor`;
  labelled by the report's own `measure` (`calm-turn/measure.sh`, 3.6j's test-wave twin); paired with today.

### 0.8 The controls (the brief's Q7)

1. **The build:** `git diff e0947722 -- src` empty; `npx tsc -b` clean; the gain lock (`npx vitest run
   src/physics/stabilityGains`) 5 of 5 with `git diff e0947722 -- src/physics/stabilityGains.test.ts` empty; `npx vitest
   run src/physics/plannedTurn` 5 of 5.
2. **The reports:** at the start the quick report (`--mode quick --jobs 3`, 26 of 26 ride lines identical to
   `baseline-quick.json`) and the Canyon byte check (`--spot canyon --steps 3600`, a fresh state; snapshots
   `a367d938f15fa934`, state `9e5831f80e38abd9`); before the hand-back the full report (`--mode full --jobs 3`, 227 of 227
   identical to `baseline-full.json`).
3. **The no-plan controls:** in every search process the first generation's controls are frame-identical to 3.6j's off
   rows (`ident.py ctl`) and every restored generation's identical to its first (the `ctl` rows); in every matrix and
   replay process the controls are frame-identical to 3.6j's; and §0.2's in-process cause, `frothMin` and `escapeAt` on
   the 36 no-plan rides equal 3.6j's labels.
4. **The diagonal** (§0.6) and **Part 1b's replays** (§0.5).
5. **The cost:** one search process's and one matrix wave's, measured before each part is sized. Part 1 at about 60 min a
   process (3.6x §1: about 74 s of sea and 1.7 s a rider a generation, 34 riders) is 18 processes at 6: about 3–3.5 h,
   under the brief's 6 h line.

### 0.9 The machine and the order

- At most **6** game processes of this round at once (`node --max-old-space-size=` with `/36y/` in the command), a new one
  only while fewer than 8 run machine-wide (`run2.sh`, 3.6x's, its paths only). A report counts as its `--jobs`.
- The order: this commit; the controls (running); Part 1b's 4 processes, then Part 1's 14, queued; the library; the matrix
  (one wave first, for the cost); the `sense` rows read and the amendment registering the features; the matrix read and
  Part 3; the confirmation and the test wave; the full report; the write-up.

### 0.10 Predictions (before any number of this round; low confidence)

1. **The controls hold** (p 0.85): the reports, the byte check, every identity, the diagonal.
2. **Part 1, the library:** the 13 new balance-fall cases mostly get a lasting plan (p 0.7 each), the 4 new lasting cases
   all do, and the 12 wave-fall cases about half (the take-off is the wave's, and a plan acts only from tS 1.0, after some
   of those falls begin). I expect about **28 of 36 kept**; on the wave-fall cases few plans meet the target.
3. **Part 1b:** "Commands alone: possible in Compress" p 0.35. The asked lean was at the full stick's ask on most 3.6x
   plans; the commands alone have less to work with, and the lean part's sign changed case by case.
4. **The matrix:** a plan lasts on a minority of other waves' cases (median about 30 %), and meets the target and guard on
   fewer (about 10 %); plans from the slow, late-falling waves transfer worst.
5. **The decision:** "Predictable" p 0.15, "Transfers, not chosen" p 0.45, "Does not transfer" p 0.4. The oracle's line 3
   (the 5 lasting rides) and line 1 are its likely passes; its weakest is the turn when the best-scoring ride on a
   falling case is a slow lasting one.
6. **The test wave:** the chosen plans make 2 of its 4 falling Compress turns last.

### 0.11 Amendment 1 (2026-11-29, 22:25 UTC; machinery and order only, no rule changed; before any matrix number)

- **The test wave's senses.** 3.6x's test-wave drive had no sense row. `search.ts` now registers the test-wave ride for
  it (`twRide`, three lines in `testWaveMode`); bundled apart as `<scratch>/36y/bin/search2.mjs` and used only for the
  test wave, so the searches and the matrix run the pre-registration's `search.mjs` (sha1 in `results/bundles-sha1.txt`).
  The four no-plan test-wave turns rode at 20:02–20:16 UTC with it and are frame-identical to 3.6j's test-wave off rows
  (`results/tw-off-ident.txt`); their sense rows are not read until Part 3.
- **Launchers added:** `run3.sh` (`run2.sh` with a `BIN=` choice of bundle), `mx.sh` (the matrix's processes), `tw.sh`
  (the test wave), `auto.sh` (the library, then the matrix, once Part 1's 18 processes are done), `checks.py` (the
  identities), `twident.py`, `status.py` (progress only, no score).
- **The full report runs early.** It needs no result of this round, so `full.sh` started it as soon as three slots were
  free (21:47:47 UTC, with Part 1's last searches still running), holding the launchers' lock while it started so the
  round stays within 6 processes; the head's `src` is unchanged from `e0947722`, so it is the hand-back's full report.
- **One lock slip, no effect seen.** At 21:07 UTC, restarting `full.sh`, I removed the launchers' lock directory once by
  hand; a waiting launcher may have held it. Every later start in `runs.log` shows this round at 5 before the start (6
  after), so no seventh process ran.
- **The matrix's cost.** Part 1's measured cost (`results/` §1: 34 riders, 39–62 min a process, of which 4–13 min to reach
  the wave) puts a matrix wave (up to 2 × 23 + 2 × 2 + 2 = 52 riders, one pass) at about 10–17 min, the 18 waves at about
  1 h on 3–6 slots: well under the brief's 3 h, so nothing is cut. `auto.sh` launched s3 w3 first and the rest 30 s later;
  the first wave's own `cost` row is reported in §1.

### 0.12 Amendment 2 (2026-11-29, 23:05 UTC): the features, registered before any matrix outcome is read

From the 36 no-plan controls' `sense` rows only (`matrix.py features`, `results/features.txt`; no `replay` row and no
planned ride's row read). Every case has its row, on the tick at tS 1.000 or 1.017 (the first control tick with the
stick past the deadband). Of the 26 candidate numbers, `tilt` and `face` are 0 on all 36 (`waterHeel` and `faceTrim` are
off at his address) and are left out. **The registered features, 24:** `sense[0]`–`sense[8]`, `speed`, `depth`, `rail`,
`est[0]`–`est[11]` (the filter's 10 states and 2 biases as that tick's update leaves them), each z-scored over the 36
(population deviation), Euclidean, equally weighted. On every wave the two sides' 9 senses are equal (the tick comes
before the stick has moved anything), as expected; so is every feature, which is why the chooser leaves both sides of a
wave out. **No exploratory feature set is reported.**

## 1. The cost

*Input: as §0.1; `node` 3200 MB heap, bundled (rolldown), at most 6 of this round's processes beside the quick and full
reports.*

| part | what | wall |
| --- | --- | --- |
| smoke (s3 w3, 6 riders, 1 generation) | the approach to the wave; a generation | 255 s; 83 s (73 s sea, 10 s riders) |
| Part 1b and Part 1 (18 processes, 34 searches of 400 rides) | a process: the approach, then 25 generations of 17 or 34 riders | 39–62 min (approach 4–14 min; a generation 65–137 s); 19:16:33–22:19:42 UTC in all |
| Part 2 (18 processes, 828 planned rides and 36 controls) | a wave: the approach, then one pass of 48–52 riders | 7–16 min (the pass 77–156 s); 22:20:07–23:03:55 UTC in all |

The first matrix wave (s3 w3, 48 riders) took 421 s, its pass 156 s (80 s of sea, 76 s of riders), so the matrix was
not cut (amendment 1). As in 3.6x, the sea is most of the cost: about 75–140 s a generation whatever the riders, plus
about 1.5 s a rider.

## 2. The controls

- **The build** (`<scratch>/36y/build-controls.txt`): `git diff e0947722 -- src` empty at every commit of this round;
  `npx tsc -b` clean; the gain lock 5 of 5, its file unchanged; `npx vitest run src/physics/plannedTurn` 5 of 5.
- **The reports** (`results/controls-start.txt`, `results/full-final-same.txt`): the quick report (19:09:32–19:23 UTC,
  14.1 min) **26 of 26 ride lines identical** to `baseline-quick.json`; the Canyon byte check **at the reference**
  (snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`); the full report (21:47:47–22:27:32 UTC, 39.7 min, exit 0)
  **227 of 227 identical** to `baseline-full.json`. The bundles of the report, the ride and the byte check are
  byte-identical to 3.6x's.
- **The no-plan controls:** every search process's first-generation controls are frame-identical to 3.6j's off rows (34
  of 34 rides, `checks.py search`), and every restored generation's control to its first (all 850 `ctl` rows of the 18
  processes, the complete restore); every matrix process's two controls are frame-identical to 3.6j's (36 of 36), and
  their outcome, fall time, cause by §0.2's rule and lowest reserve equal 3.6j's labels (36 of 36); the four no-plan
  test-wave turns are frame-identical to 3.6j's (`results/tw-off-ident.txt`).
- **The diagonal:** each of the 23 kept plans, ridden fresh on its own case in the matrix, is frame-identical to its
  library search ride (23 of 23; 3.6x's 8 against 3.6x's search files); and Part 1b's 6 best plans on their
  own cases against their search rides (6 of 6) (`results/matrix-ident.txt`, 65 of 65).

## 3. Part 1: the library (`results/library.md`; `<scratch>/36y/library.json`)

*Input: as §0.1. One CMA-ES search per case, generator seed 1, λ 16, σ₀ 0.3, 400 rides, all four channels, the complete
restore (3.6x's 8 cases: 3.6x's seed-1 searches). H = the heading change toward the steer, tS 1.0 → 2.5 (`hdg`, world
frame); V = `vW` at tS 2.5 (m/s); the plan's ride is its search's best ride; the lowest reserve over its standing frames.*

| # | case | today | its plan (search ride) | H (target) | V (guard) | lowest | kept |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `s1:w5:compress:left` (3.6x) | balance at 1.52 | lasts | 33.4 (35.4) | 10.15 (6.82) | 0.014 | **kept** |
| 2 | `s1:w5:compress:right` (3.6x) | balance at 1.78 | lasts | 35.8 (35.4) | 10.84 (6.82) | 0.000 | **kept** |
| 3 | `s1:w6:compress:left` | balance at 4.77 | lasts | 62.1 (60.4) | 9.18 (7.87) | 0.000 | **kept** |
| 4 | `s1:w6:compress:right` | balance at 4.65 | lasts | 42.9 (45.7) | 8.06 (6.87) | 0.030 | **kept** |
| 5 | `s1:w8:compress:left` | wave at 1.72 | falls at 1.88 | - (35.4) | - (6.82) | 0.027 | dropped |
| 6 | `s1:w8:compress:right` | wave at 1.72 | falls at 1.88 | - (35.4) | - (6.82) | 0.044 | dropped |
| 7 | `s1:w9:compress:left` | balance at 1.55 | lasts | 7.3 (15.8) | 9.92 (8.00) | 0.000 | **kept** |
| 8 | `s1:w9:compress:right` | balance at 1.95 | lasts | 22.2 (25.3) | 9.41 (7.90) | 0.053 | **kept** |
| 9 | `s1:w11:compress:left` | balance at 3.77 | lasts | 60.4 (61.5) | 7.89 (6.21) | 0.000 | **kept** |
| 10 | `s1:w11:compress:right` (3.6x) | lasts | lasts | 58.7 (60.2) | 8.06 (6.08) | 0.000 | **kept** |
| 11 | `s1:w13:compress:left` | wave at 1.45 | falls at 1.55 | - (35.4) | - (6.82) | 0.000 | dropped |
| 12 | `s1:w13:compress:right` | wave at 1.50 | falls at 1.77 | - (35.4) | - (6.82) | 0.000 | dropped |
| 13 | `s2:w5:compress:left` | wave at 1.60 | falls at 1.68 | - (35.4) | - (6.82) | 0.000 | dropped |
| 14 | `s2:w5:compress:right` | wave at 1.60 | falls at 1.67 | - (35.4) | - (6.82) | 0.000 | dropped |
| 15 | `s2:w6:compress:left` (3.6x) | balance at 4.28 | lasts | 67.2 (54.7) | 8.18 (7.67) | 0.000 | **kept** |
| 16 | `s2:w6:compress:right` | lasts | lasts | 64.6 (54.7) | 7.95 (7.81) | 0.000 | **kept** |
| 17 | `s2:w10:compress:left` | balance at 1.58 | falls at 1.82 | - (35.4) | - (6.82) | 0.000 | dropped |
| 18 | `s2:w10:compress:right` (3.6x) | balance at 1.88 | lasts | 40.0 (35.4) | 8.20 (6.82) | 0.000 | **kept** |
| 19 | `s2:w12:compress:left` | wave at 2.83 | falls at 4.27 | 43.2 (35.4) | 3.51 (6.82) | 0.036 | dropped |
| 20 | `s2:w12:compress:right` | wave at 3.23 | lasts | 29.6 (35.4) | 2.35 (6.82) | 0.100 | **kept** |
| 21 | `s2:w15:compress:left` | balance at 2.55 | lasts | 52.4 (21.2) | 9.16 (7.83) | 0.000 | **kept** |
| 22 | `s2:w15:compress:right` | lasts | lasts | 65.2 (33.6) | 8.40 (7.60) | 0.000 | **kept** |
| 23 | `s2:w16:compress:left` | wave at 3.73 | falls at 4.80 | 7.8 (11.6) | 6.69 (5.23) | 0.000 | dropped |
| 24 | `s2:w16:compress:right` | wave at 4.02 | falls at 4.67 | 15.9 (13.9) | 6.66 (5.36) | 0.000 | dropped |
| 25 | `s3:w3:compress:left` (3.6x) | lasts | lasts | 33.0 (24.0) | 9.18 (6.43) | 0.000 | **kept** |
| 26 | `s3:w3:compress:right` | lasts | lasts | 48.6 (54.2) | 6.54 (5.62) | 0.098 | **kept** |
| 27 | `s3:w6:compress:left` (3.6x) | balance at 2.65 | lasts | 72.3 (35.5) | 6.08 (4.56) | 0.069 | **kept** |
| 28 | `s3:w6:compress:right` (3.6x) | balance at 2.65 | lasts | 64.9 (41.4) | 5.46 (4.23) | 0.217 | **kept** |
| 29 | `s3:w7:compress:left` | balance at 1.83 | lasts | 31.0 (35.2) | 10.06 (8.13) | 0.067 | **kept** |
| 30 | `s3:w7:compress:right` | balance at 1.55 | lasts | 29.3 (20.8) | 9.89 (8.54) | 0.000 | **kept** |
| 31 | `s3:w9:compress:left` | balance at 1.55 | lasts | 55.3 (41.0) | 8.06 (6.39) | 0.021 | **kept** |
| 32 | `s3:w9:compress:right` | balance at 1.83 | lasts | 47.2 (33.4) | 7.92 (6.76) | 0.000 | **kept** |
| 33 | `s3:w10:compress:left` | wave at 1.23 | falls at 1.45 | - (35.4) | - (6.82) | 0.000 | dropped |
| 34 | `s3:w10:compress:right` | wave at 1.23 | falls at 1.23 | - (35.4) | - (6.82) | 0.000 | dropped |
| 35 | `s3:w13:compress:left` | balance at 1.58 | falls at 4.10 | 24.0 (35.4) | 10.83 (6.82) | 0.012 | dropped |
| 36 | `s3:w13:compress:right` | balance at 1.90 | lasts | 41.2 (35.4) | 9.16 (6.82) | 0.000 | **kept** |

- **23 of 36 plans are kept** (their own case lasts). Of those, 22 meet the guard and 14 also meet the target, so 14 of
  36 cases have a plan that lasts, turns as far as standing tall and keeps the speed.
- **By today's outcome:** of the 19 balance falls, 17 have a lasting plan (11 with all three); s2 w10 left and s3 w13 left
  have none after 400 rides (their best plans fall at tS 1.82 and 4.10). Of the 5 rides that last today, all 5 keep a
  plan (3 with all three). Of the 12 wave falls, **1** (s2 w12 right, which lasts slowly: 2.35 m/s against a guard of 6.82).
- **The wave falls are out of reach of a plan that starts at the stick.** On 8 of those 12 cases the board leaves the
  wave by tS 1.88 whatever the plan (s3 w10 at tS 1.23 on all 400 rides of its right side); a plan acts only from tS 1.0.
- **The searches had not finished:** 16 of the 23 kept plans' searches set their best after ride 200 (12 after ride 300); the plans are lower
  bounds on what a plan can do, as in 3.6x. 3.6x's s1 w5 left seed-1 plan (H 33.4°) is below its target; 3.6x's
  "exists" for that case came from its seed-2 search, which the brief's rule does not take.

## 4. Part 1b, beside: the two commands alone

*Input: as §3, with only the ankle's and the twist's command channels free (8 values; the asked lean and twist parts 0).
The fresh replay: each best plan in its wave's matrix process, frame-identical to its search ride (6 of 6).*

| case | today | best plan (replayed): lasts / falls | H (target) | V (guard) | all three |
| --- | --- | --- | --- | --- | --- |
| `s1:w5:compress:left` | balance at 1.52 | lasts | 31.8 (35.4) | 10.76 (6.82) | no |
| `s1:w5:compress:right` | balance at 1.78 | falls at 2.50 | - (35.4) | - (6.82) | no |
| `s2:w6:compress:left` | balance at 4.28 | lasts | 50.7 (54.7) | 8.89 (7.67) | no |
| `s2:w10:compress:right` | balance at 1.88 | lasts | 28.2 (35.4) | 10.46 (6.82) | no |
| `s3:w6:compress:left` | balance at 2.65 | lasts | 72.4 (35.5) | 6.45 (4.56) | **yes** |
| `s3:w6:compress:right` | balance at 2.65 | lasts | 68.2 (41.4) | 5.75 (4.23) | **yes** |

**The call: "not shown with one search"** (2 of 6, against a line of 5). The commands alone make 5 of the 6 last, but
they turn less than standing tall on 3 of those 5 (by 3.6–7.2°) and one still falls. Against the four-channel plans of
the same searches (3.6x §3, seed 1): s1 w5 left 33.4 → 31.8°, s2 w6 left 67.2 → 50.7°, s2 w10 right 40.0 → 28.2°, s3 w6
72.3 → 72.4° and 64.9 → 68.2°. One search of 400 rides cannot say "not found". It decides nothing in Part 3; #215 stays
Vicente's.

## 5. Part 2: the transfer matrix (`results/part3.md`, its first two tables)

*Input: as §0.1. Every kept plan (23) ridden fresh on both sides of every wave (828 planned rides), with the two no-plan
controls, one process per wave. "Meets" = lasts, H ≥ the case's target and V ≥ its guard.*

- **The plans do not travel well.** A plan lasts on a median **9 %** of the 34 cases of other waves (0–15 of 34); it
  meets its target and guard on a median **0 %** (0–4). The widest travellers: s3 w7 left's plan lasts on 15 others,
  s2 w10 right's on 13; three plans last on no other wave's case.
- **Plans do harm where today lasts.** Every plan but one (s1 w5 left's) makes at least one of today's 5 lasting rides on
  other waves fail to last (up to 5 of 5; `part3.md`'s column says "balance falls" but counts any cause).
- **Per case:** on the 12 wave-fall cases no other wave's plan lasts (0 of 23 on each). On the other 24, 23 have at least
  one other wave's plan that lasts (1–12 of 21–22 plans), but only 7 have one that also meets the target and guard; only
  s3 w7 left has none that lasts.

## 6. Part 3: the read (`results/part3.md`; `<scratch>/36y/part3.json`)

### 6.1 The features

The 24 of amendment 2: the 9 senses, the speed through the water along the heading, the depth, the schedule's rail, and
the filter's 12 estimates, on the stick's first control tick past the deadband (tS 1.000 or 1.017), z-scored over the 36.

### 6.2 The three lines

*The 36 Big Compress turns, paired with today (3.6j's labels and rows). Balance falls by §0.2's rule; H toward the steer,
tS 1.0 → 2.5, world frame.*

| | today | **chooser** (leave one wave out) | oracle (other waves) | leave one seed out |
| --- | --- | --- | --- | --- |
| 1. balance falls (line ≤ 9) | 19 | **15: fails** | 1: passes | 15: fails |
| 2. paired H median (line ≥ 0) | - | **+15.05°: passes** (13 pairs, 13 up) | +9.52°: passes (16 pairs, 11 up / 5 down) | +16.21°: passes (11 pairs) |
| 3. lasting rides lost (line 0) | - | **3: fails** (s1 w11 right, s2 w15 right, s3 w3 left) | 0: passes | 3: fails (the same) |
| wave falls (beside) | 12 | 12 | 12 | 12 |
| rides that last | 5 | 8 | 23 | 8 |

**The decision (registered): "Transfers, not chosen."** The nearest-neighbour chooser on the controller's senses fails
lines 1 and 3; the oracle passes all three. Some other wave's plan works on 23 of the 24 cases the wave does not take,
but the senses at the stick do not pick it.

- **What the chooser does:** of today's 19 balance falls it makes 6 last (s1 w6 right, s3 w6 both, s3 w7 right, s3 w9
  both) and 13 still fall (9 later, 4 sooner: s1 w11 left 3.77 → 2.52 s, s2 w15 left 2.55 → 1.95 s,
  s1 w5 right and s1 w9 right by 0.08–0.11 s); it makes 3 of the 5 lasting rides fall (two by balance at tS 2.10 and 2.78, s3 w3
  left by whitewater at 3.98). Its line 2 reads only the 13 pairs up at tS 2.5 in both, which leaves out the early
  falls: its +15° is the turn of the rides it keeps up, not of the turn as a whole.
- **Distances:** 8 of the 12 wave-fall cases (s1 w8, s1 w13, s2 w5, s3 w10) sit far from every candidate (nearest
  4.3–13.8 in z units, against 0.69–2.40 for the 24 cases the wave does not take); their senses at the stick are unlike
  any kept plan's case.
- **Leave one seed out** picks the same plan on 24 of 36 cases; its lines 1 and 3 are the chooser's.
- **The oracle's line 1:** its one balance fall is s3 w7 left, where no other wave's plan lasts.

### 6.3 The confirmation

**36 of 36 frame-identical.** Every ride the primary chooser picks, replayed fresh (`MODE=replay`, one process per wave,
23:29–00:53 UTC), is frame-identical to its matrix ride (`results/confirm-ident.txt`). The machine ran about 3–5 times
slower than in Part 2 from about 23:05 UTC (the approach to s1 w5 took 1742 s against 372 s); nothing else changed.

### 6.4 The test wave (beside)

*Input: the test wave (catch and ride), 3.6w's test-wave drive with the bench's timing, his address; each turn's own
no-plan sense row (frame-identical to 3.6j's ride) placed among the 36 cases by the registered features (the 36's
means and deviations); the nearest kept case's plan ridden; labels by the report's own `measure` (`calm-turn/measure.sh`,
3.6j's twin); `results/tw-picks.txt`, `results/tw-part3.md`.*

| turn | nearest kept case (distance) | today | with its plan | H tS 1.0 → 2.5 today / plan |
| --- | --- | --- | --- | --- |
| catch, left | s2 w6 left (1.40) | balance at 3.65 | balance at 3.28 | 14.3 / 46.3 |
| catch, right | s2 w6 left (1.40) | balance at 3.10 | balance at 2.22 | 11.1 / - |
| ride, left | s2 w12 right (12.90) | balance at 1.70 | balance at 2.20 | - / - |
| ride, right | s2 w12 right (12.90) | balance at 1.48 | balance at 1.63 | - / - |

**None of the four lasts** with its chosen plan; two fall later, two sooner (catch left by 0.37 s, catch right by
0.88 s). The two ride-mode turns are far from every Big case (12.9 in z units; their nearest of all 36 is the wave-fall
case s3 w10 left): the test wave's ride start is not in the library's range. Each plan acted from the stick (the rows
leave today's at tS 1.017–1.033).

## 7. For Vicente

- **What we asked.** 3.6x showed your surfer's body can make the deep turns, if it moves the right way. But each good
  movement was found by trying the same wave 400 times. The game gets one try. So: could the surfer pick a good movement
  from a stored set, using only what it feels at the moment you push the stick?
- **How.** We searched a movement for every bot Compress turn on the big Canyon waves (36 turns), kept the 23 that do not
  fall on their own wave, then tried every one of them on every other turn. Then a simple rule picked, for each turn, the
  movement of the turn that felt most alike at the stick, never one from the same wave.
- **The answer: the movements work elsewhere, but feel does not pick them.** For 23 of the 24 turns that the wave itself
  does not knock over, some other wave's movement makes the turn last. If the surfer always picked the best one, only 1
  of today's 19 balance falls would remain, and no ride that lasts today would fall. But the rule that picks by feel
  leaves 15 of the 19 falls, and makes 3 rides that last today fall.
- **The wave falls are a different problem.** On 12 of the 36 turns the wave throws the board before or just after the
  stick; no movement that starts at the stick saved any of them.
- **Your stick alone.** We also tried moving only the ankles and the hips (not changing how far the surfer tries to lean
  or twist, which is your stick's job). That made 5 of 6 falling turns last, but only 2 turned as fast as standing tall.
- **What it means.** A stored set of movements is not enough with this way of choosing. A planner would need either a
  better way to choose, from more than the moment of the push, or a fast model to plan inside the game. Nothing in your
  game changed.

## 8. Findings for the coordinator

1. **Decision: "Transfers, not chosen"** (§6.2). Primary chooser: balance falls 15 (line ≤ 9), paired H median +15.05°
   over 13 pairs (line ≥ 0, but only rides up at tS 2.5 in both), 3 lasting rides lost (line 0). Oracle: 1 / +9.52°
   (16 pairs) / 0, all three pass. Leave one seed out: 15 / +16.21° / 3.
2. **The library:** 23 of 36 kept; 14 with target and guard too. 17 of 19 balance-fall cases and 5 of 5 lasting cases
   keep a plan; 1 of 12 wave-fall cases (§3).
3. **The matrix:** a plan lasts on a median 9 % of other waves' cases and meets target and guard on a median 0 %; 23 of
   the 24 non-wave cases have another wave's plan that lasts, 7 one that also meets target and guard; the 12 wave-fall
   cases none (§5). The oracle's success rests on picking per case from 21–22 plans with the wave's future known.
4. **The senses at the stick carry no side.** On every wave both sides' features are equal: the tick at tS 1.0 comes before
   the stick has moved anything. So the chooser must pick on the wave and the board's state alone; the plan's values are
   toward the steer, so the side enters only through the plan's sign.
5. **Part 1b: "not shown with one search"** (2 of 6 meet all three; 5 of 6 last) (§4).
6. **Controls:** all hold (§2): quick 26/26, full 227/227, byte check, tsc, gain lock 5/5, unit test 5/5, 34 + 36 + 4
   no-plan identities, 850 restored controls, 23 + 6 diagonal identities, 36 of 36 confirmation replays.
7. **The test wave (beside):** none of its four Compress turns lasts with its chosen plan (2 later, 2 sooner); its ride
   start is far outside the library (12.9 z units) (§6.4).

## 9. Predictions (§0.10) against the results

| # | predicted | found |
| --- | --- | --- |
| 1 | the controls hold (p 0.85) | **right**: every control and identity |
| 2 | about 28 of 36 kept; few wave-fall plans meet the target | **23** kept; wave-fall cases 1 kept, 0 meet (balance-fall 17 of 19, near my guess) |
| 3 | Part 1b possible p 0.35 | **not shown** (2 of 6) |
| 4 | a plan lasts on about 30 % of others, meets on about 10 % | **9 % and 0 %** (medians): worse than I guessed |
| 5 | Predictable 0.15 / Transfers, not chosen 0.45 / Does not transfer 0.4 | **Transfers, not chosen** |
| 6 | the test wave: 2 of 4 last | **wrong**: 0 of 4 (2 later, 2 sooner) |

## 10. The edits How the Surfer Moves needs (for the coordinator, on `claude/ride-everything`; not made here)

1. **Option D, "a surfer that plans its turns":** add the 3.6y result under its badge: "Tested in 3.6y: plans transfer
   but are not chosen by the senses at the stick." The numbers: a library of 23 plans from 36 Big Compress turns; the
   best other wave's plan (oracle) leaves 1 balance fall of today's 19 and loses no lasting ride; a nearest-neighbour
   choice on the balance's 24 senses and estimates at the stick leaves 15 and loses 3; the 12 wave falls are not reached
   by any plan that starts at the stick.
2. **#215, beside:** the two commands alone (ankle and twist; the stick's lean and twist asked untouched) make 5 of 6
   falling cases last, 2 of 6 as fast as tall (one search each).
3. **The version line:** version 17 (or the next), 2026-11-29: 3.6y, with this branch's head.
4. **No function, line or shipped number changes:** `src` is 3.6x's; the reports are identical to the baselines.

## 11. What is not done or not settled

- **One search per case:** the library's plans are lower bounds (16 of 23 set their best after ride 200). Two cases with a
  balance fall today (s2 w10 left, s3 w13 left) have no lasting plan after 400 rides; "not found" would need a second
  search.
- **Line 2's pairs** count only rides up at tS 2.5 in both, so a chooser that lets early falls happen can still show a
  positive median. The line is as registered.
- **The chooser was only nearest neighbour** on one registered feature set; no other chooser, weighting or richer sense
  (the wave's face ahead, the history before the stick) was tried, by design.
- **The wave-fall cases** were in the cases by the brief; no plan that starts at tS 1.0 can reach most of them.
- **The network:** DNS failed once at 23:07 UTC (`Could not resolve host: github.com`); the push succeeded at the next try
  (about 00:00 UTC), and no row or commit was lost.

## 12. Where everything is, and the order of the round

- **This folder:** `BRIEF.md`; `README.md`; `search.ts` (the probe), `restore.ts`, `ident.py`, `twident.py`; `cases.py`,
  `library.py`, `matrix.py`, `twpick.py`, `checks.py`, `status.py`; `p1.sh`, `mx.sh`, `cf.sh`, `tw.sh`, `auto.sh`,
  `controls.sh`, `full.sh`, `run2.sh`, `run3.sh`; `results/` (`cases.*`, `coordinator-cases.*`, `library.md`,
  `features.txt`, `part3.md`, `matrix-ident.txt`, `confirm-ident.txt`, `tw-*.txt`, `tw-part3.md`, the reports).
- **Raw rows** (`<scratch>` = `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad`):
  `<scratch>/36y/p1/` (the 18 search processes), `<scratch>/36y/library.json`, `<scratch>/36y/matrix/` (the 18 matrix
  processes and their plans files), `<scratch>/36y/part3.json`, `<scratch>/36y/confirm/`, `<scratch>/36y/tw/{off,on,plans}/`,
  `<scratch>/36y/quick/`, `<scratch>/36y/full/final/`, `<scratch>/36y/byte/`, `<scratch>/36y/smoke/`, `<scratch>/36y/bin/`,
  `<scratch>/36y/runs.log`.

| time (UTC) | what | commit |
| --- | --- | --- |
| 19:06–19:16 | the brief and code read; the probe and readers; the smoke; the controls started; the pre-registration | `986d4f82` |
| 19:16–22:20 | Parts 1b and 1 (18 processes); the test wave's no-plan senses; the full report from 21:47 | `abfb469c` (amendment 1) |
| 22:20–23:04 | the matrix (18 processes) | |
| 23:03 | amendment 2: the features | `3f6f9ded` |
| 23:05 | the matrix and Part 3 read | `299483af` |
| 23:29–00:53 | the confirmation (36 of 36) and the test wave | this commit |

## 13. The coordinator's review (Claude Opus 5.5, 2026-11-30, about 01:00 UTC)

*Checked with my own code, from the raw rows only (not this folder's `library.py`, `matrix.py`, `checks.py` or
`ident.py`): `<scratch>/review36y/p3.py`, output `p3.out`. My cases table (`plan36y/cases.json`, the brief's) gives the
targets and guards. Today is 3.6j's off labels and rows. H is the board's heading change toward the steer, tS 1.0 → 2.5
(`hdg`, world frame), and V is `vW` at tS 2.5.*

### Confirmed

- **The library:** 23 of 36 plans are kept, because their own case's ride lasts on the matrix's diagonal.
- **The features:** none of the 24 registered features is constant over the 36 cases.
- **The picks:** my leave-one-wave-out nearest neighbours, my oracle (the registered score, the case's guard) and my
  leave-one-seed-out picks each equal the builder's on 36 of 36.
- **The three lines,** from the rides themselves:

  | | chooser | oracle | leave one seed out |
  | --- | --- | --- | --- |
  | rides that last | 8 | 23 | 8 |
  | falls on the 24 cases the wave does not take | 16 (15 balance and 1 whitewater, by the probe's in-process cause) | 1 | 16 |
  | falls on the 12 wave-fall cases | 12 | 12 | 12 |
  | paired heading median | +15.05° (13 pairs, all up) | +9.52° (16 pairs, 11 up and 5 down) | +16.21° (11 pairs) |
  | lasting rides lost | 3 (s1 w11 right, s2 w15 right, s3 w3 left) | none | the same 3 |

  The in-process cause agrees with 3.6j's labels on every no-plan ride.
- **The controls:**
  - the matrix's 36 no-plan controls agree with 3.6j's labels, both on lasting and on fall time;
  - the 36 confirmation replays are frame-identical to their matrix rides;
  - the full report has 227 of 227 rides and the quick report 26 of 26 identical to the baselines;
  - `src` is unchanged since `e0947722`.
- **The decision holds: "Transfers, not chosen".**

### Added by the coordinator

1. **The senses at the stick carry a little signal, and only at the very nearest case.** Over the 24 cases the wave does
   not take, a case's plans last on a median 16 % of the other waves' plans.

   | candidates, nearest by the 24 features | cases where at least one lasts | by chance |
   | --- | --- | --- |
   | the nearest plan | 8 of 24 | 4.6 |
   | the 3 nearest | 12 of 24 | 10.5 |
   | the 5 nearest | 14 of 24 | 13.9 |

   So the nearest case is a better guess than chance, but the next nearest are not. The outcome depends on more than
   these features hold.
2. **The oracle is an upper bound, not a chooser.** It picks, with the outcome known, the best of 21–22 plans per case.
   Part of its success is that selection.
3. **The chooser's +15° covers only the 13 rides it keeps up at tS 2.5.** Its early falls drop out of the pairing, as
   registered. The builder says so.
4. **The wave-fall cases sit far from every kept case in the features** (4.3–13.8 z units, against 0.69–2.40). The
   senses do tell these cases apart; no plan that starts at the stick reaches them.
5. **Part 1b is "not shown"** (2 of 6). Vicente's rule 10 now lets a plan shape the lean and twist, so a commands-only
   planner is no longer required.

### Verdict

**Accepted as registered: "Transfers, not chosen".** Nothing is served, and `src` and the game are unchanged.

### The coordinator's call, under rule 8

- **3.6z's Part D waits.** No library is loaded until a chooser passes rule 9's first three lines.
- **The next probe-only round is 3.7a, "a chooser that looks ahead".** I start it tonight, as I told Vicente before he
  went to bed.
  - It records, on the 36 no-plan rides at the stick, what the rider can see ahead: the face in front of the board.
  - It registers two choosers:
    - nearest neighbour on the senses plus the face ahead;
    - a per-plan success model trained on this round's matrix, judged leave-one-wave-out.
  - The matrix's outcomes are reused, so the only new rides are the sense recordings and the confirmation replays.
- **If 3.7a also fails,** the next step goes to Vicente: a learned reflex that adapts during the turn, or a planner with
  a fast board model.
