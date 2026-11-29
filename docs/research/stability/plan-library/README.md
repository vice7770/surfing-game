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
