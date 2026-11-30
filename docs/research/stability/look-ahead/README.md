# 3.7a: can a plan that works be chosen at the stick if the chooser also sees the face ahead?

*Surfer-track builder, Claude Opus 5.5, high effort, 2026-11-30. Branch `claude/look-ahead`, from `1de4a0f7`
(`claude/plan-library` `f0cec19e` plus the coordinator's brief). `BRIEF.md` in this folder is the work order and the
authority for scope, the choosers, the lines and the decision. The round runs under rule 8 (the coordinator's call after
3.6y's "transfers, not chosen"); Vicente's words for it: "REAL SURFERS LOOK AHEAD" (the side session).*

## 0. Pre-registration (committed before any chooser number is computed)

**What had been read.** The brief; `CLAUDE.md`; 3.6y's README (all of it, §0–§13); its `search.ts`, `restore.ts`,
`ident.py`, `twident.py`, `matrix.py`, `checks.py`, `twpick.py`, `run3.sh`, `mx.sh`, `tw.sh`, `cf.sh`, `controls.sh`;
`SurfWater.ts` (the interface), `PhysicalSurfWater.ts`'s `sampleAt`, `surfaceAt`, `surface` and its node cache, and
`BoardBody`'s `setSampleTime` calls; `SurfZoneRunner.advance` (the sea steps before the rider).

**What had been run before this commit.**
- The bundles (rolldown 1.2.11, `<scratch>/36la/bin/`): the report's, the ride's and the CPU bench's are byte-identical to
  3.6y's (sha1 `5cfc032e`, `3636a5fc`, `9ee8675b`; the byte check's `bench.mjs` `64081994`, 3.6y's); this round's probe
  `search.mjs` is new (`results/bundles-sha1.txt`). `git diff e0947722 -- src` is empty; `npx tsc -b` is clean.
- **One smoke ride**: the test wave's ride-mode Compress left with no plan, `SENSE=on AHEAD=on` (01:06:29–01:07:42 UTC).
  It is frame-identical to 3.6j's test-wave off ride and to 3.6y's (103 `f`, 102 `o` rows, `twident.py`), its `sense`
  row is equal to 3.6y's in every field, and it carries one `ahead` row on the same tick (tS 1.0167). **I saw that one
  row's values** (it belongs to the test wave, which is beside; it is not training data and decides nothing).
- **Control 4** (§0.6), on 3.6y's rows only, with this round's own reader (`la.py control`, `results/control4.md`): the
  36 no-plan controls equal 3.6j's labels; 828 planned rides; 23 kept plans, each lasting on its own case; 3.6y's
  chooser, oracle and leave-one-seed-out picks reproduced 36 of 36 each, with 3.6y's three lines (15 / +15.05° / 3; 1 /
  +9.52° / 0; 15 / +16.21° / 3); its chooser's pick lasts on 8 of the 24 cases the wave does not take, against 4.65 by
  chance (the coordinator's 8 against 4.6). No `ahead` row was read for it.
- **Started, not read:** the quick report and the byte check (01:08:11 UTC, `controls.sh`); the 18 `ahead` processes
  (`ahead.sh`, from 01:08:41 UTC) and the other three test-wave turns (`tw.sh senses`), queued in this round's slots.

### 0.1 The start

- `src` is unchanged: `git diff e0947722 -- src` is empty and stays empty. The probe samples the sea itself.
- His address and the bench's drive are 3.6y's (its §0.1): `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&
  stanceReach=keep&deepen=on&cueLater=on&plantFloor=6`; Canyon Big (Hs 2.4 m, Tp 14 s), organic seeds 1–3; Compress from
  tS 0.2, the full stick ±1 from tS 1.0 for 1.0 s, the hold to tS 5.0. tS = s after the first standing frame. H = the
  board's heading change toward the steer, tS 1.0 → 2.5 (`hdg`, world frame); V = `vW` at tS 2.5.
- **Reused from 3.6y, not ridden again:** its matrix rows (`<scratch>/36y/matrix/`, 23 kept plans × 36 cases), its
  library (`<scratch>/36y/library.json`), its no-plan `sense` rows, its case table (`results/cases-36y.json`, a copy of
  3.6y's `results/cases.json`: 3.6j's labels, H today, the targets and guards; the targets and guards checked equal to the
  coordinator's `results/coordinator-cases.json` on 36 of 36).

### 0.2 The probe and the `ahead` list (`search.ts`, 3.6y's copied; one addition marked `3.7a`)

- **When.** With `AHEAD=on` (and `SENSE=on`), on the tick of the `sense` row (the rider's first control tick with the
  stick past the deadband 0.05, the tick `planTick` latches a plan on), the `PredictiveController.tick` wrapper reads the
  board's pose: its position p, its heading ψ (`atan2(f.x, f.z)` of the deck's long axis (0, 0, 1) in the board's
  orientation, the `o` row's `hdg`) and the stick's sign s (+1 left, −1 right; a left steer turns ψ up).
- **The sea.** Sampled right after that ride's step returns (`flushAhead`), with `SurfWater.surfaceAt` (η) and `sampleAt`
  (its `slopeX`, `slopeZ` = ∂η/∂x, ∂η/∂z). Between the tick and the sample nothing moves the sea: in the bench's drive the
  sea steps once before all riders and no rider pushes it (`addReaction` is a no-op there); in the test-wave drive the
  runner steps the sea before the rider. The board's samples on that step's substeps read the surface moved back by up to
  one step at its rise rate (`setSampleTime`, −1/60 to 0 s); after the step the sample time is back at 0, so the `ahead`
  row reads the sea's state at the end of the step on which the tick falls: the current state, never a later one.
- **The frame (horizontal, the board's own):** f = (sin ψ, cos ψ); u45 = f turned by s·45° toward the stick's side;
  l = f turned by s·90°. The slope along a unit u is ∇η·u. Heights are relative to η(p), the surface under the board's
  position (the brief's "above the board's base": where the board's base sits on the face; the board's own height above
  η(p) is recorded beside, `above`, and is not a feature).
- **The 15 numbers registered** (each z-scored over the 36 cases, population deviation, as 3.6y's):

  | # | name | formula | what it is |
  | --- | --- | --- | --- |
  | 1–4 | `aH1`–`aH4` | η(p + d·f) − η(p), d = 1, 2, 3, 4 m | the face ahead along the heading, height |
  | 5–8 | `aS1`–`aS4` | ∇η(p + d·f)·f, d = 1, 2, 3, 4 m | the same points' slope along the heading |
  | 9–10 | `tH2`, `tH4` | η(p + d·u45) − η(p), d = 2, 4 m | toward the turn's side, 45° off the heading, height |
  | 11–12 | `tS2`, `tS4` | ∇η(p + d·u45)·u45 | the same points' slope along that line |
  | 13 | `sAlong` | ∇η(p)·f | the slope under the board along its heading |
  | 14 | `sAcross` | ∇η(p)·l | the slope under the board across it, toward the turn's side |
  | 15 | `hLow` | η(p) − min η over p + r·(sin θ, cos θ), r = 0, 1, …, 5 m, θ = k·22.5°, k = 0…15 | the height above the lowest surface within 5 m |

  `tH`, `tS` and `sAcross` depend on the side (the stick has chosen it); the other 10 are the same on both sides of a
  wave, as the 24 senses are. **Amendment 1** lists the rows (no outcome) and leaves out any of the 15 that is equal on all
  36 cases; nothing else is changed in it. Beside, not features: the samples' `regime` and `breaking`, η(p), `above`.
- **The rows stay 3.6y's.** The `ahead` row is emitted apart from the ride's rows. Every no-plan ride with the row must
  be frame-identical to 3.6j's off rows (`ident.py ctl`), and its `sense` row equal to 3.6y's matrix `sense` row.
- **The recordings:** one `MODE=matrix` process per wave with no plan (`PLANS = []`), so it rides only the two no-plan
  controls (Compress left and right) on the fresh sea from the wave's placement (`ahead.sh`, 18 processes).

### 0.3 The data every chooser reads

- **Features:** 3.6y's 24 (amendment 2 of 3.6y: `sense[0]`–`sense[8]`, `speed`, `depth`, `rail`, `est[0]`–`est[11]`) from
  3.6y's no-plan `sense` rows, and the `ahead` list from this round's rows; z-scored over the 36 cases (each feature's
  mean and population deviation over the 36). Distance: Euclidean, every feature weighted equally.
- **Outcomes:** 3.6y's matrix `replay` rows only (`lasts`; for the lines, the ride's own fall, cause, H). Nothing comes
  from the test case's own wave: a case j's candidates are the kept plans of other waves, and its neighbours (C-B) are
  cases of other waves.

### 0.4 The choosers (registered before any outcome is read)

- **C-B, primary: a per-plan success vote.** For a case j: N5(j) = the 5 cases k with wave(k) ≠ wave(j) nearest j in
  the 24 + `ahead` features (a tie in distance to the earlier case in the table). For each kept plan i with wave(i) ≠
  wave(j): vote(i, j) = the share of the 5 cases of N5(j) on which plan i's matrix ride lasted (the matrix holds every kept
  plan on every case, its own case and its own wave's other side included; they count as any other ride). **The choice:**
  the plan with the highest vote; a tie to the plan whose own case is nearest j (the same features), then to the earlier
  plan in the table.
- **C-A, beside:** the leave-one-wave-out nearest neighbour as 3.6y's (the nearest kept case of another wave; a tie to the
  earlier case), on the 24 + `ahead` features.
- **C-A0, beside:** the same nearest neighbour on the `ahead` list alone (z-scored over the 36).
- **Also beside, deciding nothing** (named here so nothing is chosen after the fact):
  - **C-B′:** C-B with each plan's 5 neighbours drawn from cases on neither j's wave nor the plan's own wave (so no plan
    votes with its own wave's rides);
  - **C-B24:** C-B on 3.6y's 24 features alone (does the vote, without the face ahead, change anything?);
  - **3.6y's chooser**, reproduced, for reference.
- **The reader:** `la.py read` (this round's code; 3.6y's `matrix.py` is not used).

### 0.5 The lines, the signal and the decision

- **The lines are 3.6y Part 3's** (rule 9's first three), on the 36 Big Compress turns, paired with today (3.6j's labels),
  from the matrix ride of each pick:
  1. balance falls (3.6y §0.2's cause rule) ≤ 9 (today 19);
  2. over the cases up at tS 2.5 in both today and the pick's ride (H defined), the median of (H pick − H today) ≥ 0; no
     pair fails the line;
  3. no case that lasts today (#10, 16, 22, 25, 26) fails to last.
- **The signal against chance**, for every chooser: on how many of the 24 cases the wave does not take (and of all 36) the
  chosen plan's ride lasts; against a uniform random pick among the same candidates (the kept plans of other waves): the
  expected count Σ_j (share of j's candidates that last on j), and P(random ≥ observed) from that Poisson-binomial.
- **The decision rests on C-B:** **"Predictable with the face ahead"** if C-B passes all three lines; **"Still not
  chosen"** otherwise. C-A, C-A0 and the rest are reported beside and decide nothing.
- **How far apart the cases sit** (§3): each case's distance to its nearest kept case of another wave, in the three
  feature sets, for the 24 cases the wave does not take and for the 12 it takes.

### 0.6 The confirmation, the test wave and the controls

- **The confirmation (only if C-B passes):** each C-B pick replayed fresh (`MODE=replay`, one process per wave, 3.6y's
  `cf.sh` rule), frame-identical to its matrix ride (`ident.py ride`). If C-B fails, none.
- **The test wave (beside):** its four Compress turns (catch and ride, left and right), 3.6y's test-wave drive and timing,
  first with no plan and `SENSE=on AHEAD=on` (each frame-identical to 3.6j's test-wave off ride), then each with its C-B
  pick using all 36 cases as training: its 5 nearest of the 36 (z-scored with the 36's means and deviations), the vote over
  all 23 kept plans, the same ties (`la.py twpick`). Each pick is ridden (`tw.sh plans`), labelled by the report's own
  `measure` (`calm-turn/measure.sh`, 3.6j's test-wave twin), and paired with today (3.6j's labels).
- **The controls (the brief's Q7):**
  1. the build: `git diff e0947722 -- src` empty, `npx tsc -b` clean;
  2. the reports: at the start the quick report (`--mode quick --jobs 3`, 26 of 26 ride lines identical to
     `baseline-quick.json`) and the Canyon byte check (snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`); before the
     hand-back the full report (`--mode full --jobs 3`, 227 of 227 identical to `baseline-full.json`), as CLAUDE.md asks
     of a surfer round, if the machine allows it within the process limits;
  3. the 36 no-plan rides with the `ahead` row frame-identical to 3.6j's off rows, their `sense` rows equal to 3.6y's;
  4. 3.6y's outcomes re-read and its chooser's picks reproduced, 36 of 36 (done, above).

### 0.7 The machine

At most 6 game processes of this round (`node --max-old-space-size=` with `/36la/` in the command; the report counts as
its 3 jobs), a new one only while fewer than 8 run machine-wide (`run.sh`, 3.6y's `run3.sh` with this round's paths). 3.6z
may hold up to 5. No other worktree is touched. Raw rows in `<scratch>/36la/`.

### 0.8 Predictions (before any chooser number; low confidence)

1. **The controls hold** (p 0.9): the reports, the byte check, the 36 + 4 no-plan identities.
2. **The `ahead` features:** all 15 vary over the 36; the turn-side features differ between the two sides on most waves;
   the 12 wave-fall cases sit far from the kept cases in the `ahead` features too.
3. **C-B passes all three lines:** p 0.15. Line 3 is the likeliest to fail: a vote over 5 neighbours favours the plans
   that travel widest (3.6y: s3 w7 left's plan lasts on 15 other cases, s2 w10 right's on 13), and every plan but one
   made at least one of today's lasting rides fall. Line 1 (≤ 9) p 0.25; line 2 p 0.7.
4. **The signal:** C-B's pick lasts on about 9 of the 24 (chance about 4.6), mostly from picking travellers rather than
   from the face ahead; C-B24 close to C-B; C-A about 7; C-A0 about 5 (near chance).
5. **The decision:** "Still not chosen" p 0.85.
6. **The test wave:** 1 of its 4 Compress turns lasts with its C-B pick.

### 0.9 Amendment 1 (2026-11-30, 01:53 UTC): the `ahead` list, registered before any chooser number

From the 36 no-plan rides' `ahead` rows only (`la.py features`, `results/features.md`; no planned ride and no outcome
read for it):
- **36 of 36 `ahead` rows,** each on its `sense` row's tick (tS 1.000 or 1.017); this round's `sense` rows are equal to
  3.6y's in every field (36 of 36); the stick's sign on the tick is +1 on every left turn and −1 on every right.
- **The 36 rides are frame-identical to 3.6j's off rows** (36 of 36, `results/ahead-ident.txt`); the test wave's four
  no-plan turns are frame-identical to 3.6j's test-wave off rides, their `sense` rows equal to 3.6y's (4 of 4,
  `results/tw-off-ident.txt`).
- **None of the 15 is equal on all 36,** so **all 15 are registered as listed in §0.2**: `aH1`–`aH4`, `aS1`–`aS4`, `tH2`,
  `tH4`, `tS2`, `tS4`, `sAlong`, `sAcross`, `hLow`. The 5 turn-side numbers (`tH2`, `tH4`, `tS2`, `tS4`, `sAcross`) differ
  between the two sides on all 18 waves; the other 10 are equal on both sides of every wave, as expected.
- Nothing else changes: the choosers, the lines and the decision are §0.4–§0.5's.

## 1. The cost

*Input: as §0.1; `node` 3200 MB heap, bundled (rolldown); at most 6 of this round's processes. 3.6z finished about
01:20 UTC, so from then this round was the only game load on the machine.*

| part | what | wall |
| --- | --- | --- |
| the `ahead` rows (18 processes, 2 no-plan riders each) | the approach to the wave, then one pass | 325–875 s a process (approach 255–838 s; the pass 32–81 s of sea, 2–4 s of riders); 01:08:41–01:52:34 UTC |
| the test wave's no-plan turns (4) and its C-B picks (4) | spin-up and one ride | 73–101 s each; 01:06:29–01:56:25 UTC |
| the quick report and the byte check | as 3.6y | 14.9 min (01:08:11–01:23:05); the byte check 5.1 min |
| the full report | 33 processes, 3 at once | 38.8 min (01:47:21–02:26:07) |
| the read (`la.py`) | 828 rides, 36 sense and `ahead` rows | seconds |

The approach to the wave is most of the cost, as in 3.6y.

## 2. The controls

- **The build:** `git diff e0947722 -- src` is empty at every commit of this round; `npx tsc -b` is clean. The report's,
  the ride's, the CPU bench's and the byte check's bundles are byte-identical to 3.6y's (`results/bundles-sha1.txt`).
- **The reports:** the quick report **26 of 26 ride lines identical** to `baseline-quick.json`, 0 regressions
  (`results/quick-same.txt`); the Canyon byte check **at the reference** (snapshots `a367d938f15fa934`, state
  `9e5831f80e38abd9`). **The full report** (`--mode full --jobs 3`, 01:47:21–02:26:07 UTC, 38.8 min, exit 0): **227 of
  227 ride lines identical** to `baseline-full.json`, 0 regressions (`results/full-same.txt`).
- **The no-plan rides with the `ahead` row:** **36 of 36 frame-identical** to 3.6j's off rows, each `sense` row equal to
  3.6y's in every field (`results/ahead-ident.txt`); the test wave's four no-plan turns frame-identical to 3.6j's
  test-wave off rides, `sense` rows equal to 3.6y's (4 of 4, `results/tw-off-ident.txt`).
- **3.6y re-read by this round's reader** (`results/control4.md`): the 36 no-plan controls equal 3.6j's labels; 828
  planned rides; 23 kept plans, each lasting on its own case; 3.6y's chooser, oracle and leave-one-seed-out picks
  reproduced 36 of 36 each, with their three lines. Done before any `ahead` row was read.
- **The planned test-wave rides act from the stick:** each leaves its no-plan ride at tS 1.017 (catch) or 1.033 (ride)
  (`results/tw-on-vs-off.txt`).

## 3. What the rider sees ahead at the stick (`results/features.md`)

*Input: his address, no plan, Compress from tS 0.2, the full stick from tS 1.0. Sample: the 36 Big Compress turns.
Time: the stick's first control tick, tS 1.000 or 1.017. Frame: the board's horizontal heading (f) and the stick's side;
heights are world-vertical, relative to the surface under the board.*

- **On every case the board points down the face at the stick.** The surface falls ahead along the heading: 0.10–0.34 m
  at 1 m (`aH1`) and 0.50–1.13 m at 4 m (`aH4`); the slope along the heading is −0.17 to −0.32 at 1 m (about 9–18°
  downhill) and flattens toward 4 m on most cases (`aS4` −0.01 to −0.33). Toward the turn's side, 45° off, it falls too
  (`tH4` −0.42 to −0.90 m). Across the board the surface is almost level (`sAcross` within ±0.036): the board is close to
  the fall line. The board sits 0.52–1.29 m above the lowest surface within 5 m (`hLow`). Of the 252 face samples, 86 are
  in broken water (`bore`), and 129 have some breaking.
- **The two sides now differ.** The 5 turn-side numbers differ between left and right on all 18 waves; the other 10, like
  3.6y's 24, are equal on both sides.
- **How far apart the cases sit:** each case's nearest kept case of another wave (z units):

  | features | the 24 cases the wave does not take: median (range) | the 12 wave-fall cases |
  | --- | --- | --- |
  | 3.6y's 24 + `ahead` (39) | 2.58 (0.89–3.51) | 7.06 (2.97–14.26) |
  | `ahead` alone (15) | 1.40 (0.56–2.78) | 1.62 (0.90–5.84) |
  | 3.6y's 24 | 1.60 (0.69–2.40) | 4.42 (1.59–13.76) |

  The face ahead does not set the wave-fall cases apart (1.62 against 1.40); the controller's senses do. So, at the
  stick, the face in front of the board on a wave that throws the board looks like the face on one that does not.

## 4. The choosers, the three lines and the decision (`results/read.md`; `<scratch>/36la/read.json`)

*The 36 Big Compress turns, paired with today (3.6j's labels). The ride of a pick is its 3.6y matrix ride. Balance falls
by 3.6y §0.2's rule. H: the heading change toward the steer, tS 1.0 → 2.5, world frame. Candidates: the 23 kept plans of
other waves. The signal: how often the pick lasts on the 24 cases the wave does not take, against a uniform random pick
among the same candidates (P from the Poisson-binomial).*

| | today | **C-B (primary)** | C-A | C-A0 | C-B′ | C-B24 | 3.6y's chooser |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1. balance falls (≤ 9) | 19 | **12: fails** | 19: fails | 18: fails | 15: fails | 13: fails | 15: fails |
| 2. paired H median (≥ 0) | - | **+8.25°: passes** (12 pairs, 9 up / 3 down) | +13.97° (13 pairs) | +7.25° (12) | −0.98°: fails (11) | +12.04° (14) | +15.05° (13) |
| 3. lasting rides lost (0) | - | **3: fails** (s1 w11 right, s2 w15 right, s3 w3 left) | 2: fails | 2: fails | 3: fails | 3: fails | 3: fails |
| whitewater falls | 0 | 1 | 1 | 1 | 1 | 1 | 1 |
| wave falls | 12 | 12 | 12 | 12 | 12 | 12 | 12 |
| rides that last | 5 | 11 | 4 | 5 | 8 | 10 | 8 |
| **signal: the pick lasts, of 24** | - | **11** (chance 4.65; P 0.001) | 4 (4.65; P 0.73) | 5 (4.65; P 0.52) | 8 (4.65; P 0.06) | 10 (4.65; P 0.005) | 8 (4.65; P 0.06) |

**The decision (registered): "Still not chosen."** C-B passes line 2 and fails lines 1 and 3.

- **What C-B does:** of today's 19 balance falls it makes 9 last (#4, 17, 18, 21, 30, 31, 32, 35, 36), and 10 still fall,
  4 of them 0.25 s or more sooner (#2 1.78 → 1.33 s, #9 3.77 → 2.52 s, #15 4.28 → 2.37 s, #29 1.83 → 1.33 s). Of today's
  5 lasting rides it keeps 2 (#16, #26) and loses 3: #10 and #22 by balance (tS 2.78, 2.33), #25 by whitewater (4.43).
  The 12 wave falls stay.
- **Its lasting rides turn little.** Of its 11 lasting rides, 2 reach their case's target (#21 26.1° against 21.2°, #31
  41.5° against 41.0°); 7 turn less than 23° by tS 2.5 (#18 0.6°, #32 5.9°, #36 6.7°).
- **The signal sits in the vote, not in the face ahead.** C-B's pick lasts on 11 of 24, against 4.65 by chance; C-B24, the
  same vote on 3.6y's 24 senses without the face ahead, on 10. The nearest neighbour with the face ahead (C-A) is at
  chance (4), worse than without it (3.6y's 8); on the face ahead alone (C-A0), 5. The vote picks plans that travel:
  #15 (s2 w6 left) 8 times, #20 (s2 w12 right) 6, #29 (s3 w7 left) 5.
- **C-B′** (no plan votes with its own wave's rides) loses the signal (8, P 0.06) and line 2: part of C-B's vote came from
  a plan's rides on its own wave.
- **No confirmation** (§5): C-B fails, so by the registered rule none is run.

## 5. The confirmation

**Not run:** C-B fails lines 1 and 3 (§0.6's rule). Every chooser's ride above is a 3.6y matrix ride; 3.6y's confirmation
showed its matrix rides replay frame-identically (36 of 36).

## 6. The test wave (beside; `results/tw-picks.txt`, `<scratch>/36la/tw/`)

*Input: the test wave (catch and ride), 3.6y's test-wave drive with the bench's timing, his address. Each turn's no-plan
`sense` and `ahead` rows (frame-identical to 3.6j's ride), z-scored with the 36's means and deviations; C-B with all 36
cases as training (its 5 nearest of the 36, the vote over the 23 kept plans). Labels by the report's own `measure`
(`calm-turn/measure.sh`, 3.6j's twin). H: tS 1.0 → 2.5, world frame.*

| turn | 5 nearest (z units) | C-B pick (vote) | today | 3.6y's pick | C-B's pick | H today / C-B |
| --- | --- | --- | --- | --- | --- | --- |
| catch, left | 5.25–7.40 | #8 s1 w9 right (0.4, 3 tied) | balance at 3.65 | balance at 3.28 | balance at 2.67 | 14.3 / 60.0 |
| catch, right | 5.15–7.31 | #8 s1 w9 right (0.4, 3 tied) | balance at 3.10 | balance at 2.22 | balance at 2.25 | 11.1 / - |
| ride, left | 18.34–19.25 | #1 s1 w5 left (0.0, all 23 tied: the nearest own case) | balance at 1.70 | balance at 2.20 | balance at 1.48 | - / - |
| ride, right | 16.29–17.83 | #20 s2 w12 right (0.2) | balance at 1.48 | balance at 1.63 | balance at 1.63 | - / - |

**None of the four lasts;** three fall sooner (catch left by 0.98 s, catch right by 0.85 s, ride left by 0.22 s), one
later (ride right by 0.15 s). With the face ahead the test wave sits further from every Big case than in 3.6y (5–19 z
units); the ride-mode turns' 5 nearest cases are all wave-fall cases, on which no plan lasts.

## 7. For Vicente

- **What we asked.** Last round, a stored movement from another wave could save almost every turn, but choosing it by
  what the surfer feels at the stick did not work. So this time the surfer also looks at the wave in front of it: how the
  face drops ahead, toward the side it turns to, and where the board sits on the face.
- **The answer: looking ahead does not pick the movement either.** The best rule left 12 of today's 19 balance falls (the
  line is 9). It also made 3 rides that last today fall.
- **What does help a little** is remembering which movements worked on similar turns. That is better than chance (11 good
  picks of 24, against about 5). But it works about as well without looking ahead. It mostly picks the movements that
  survive anywhere, and those turn less.
- **At the moment of the push the face looks much the same on every wave.** The board points down the face on every turn.
  The waves that throw the board look like the ones that do not.
- **The test wave:** none of its four Compress turns lasted with the chosen movement.
- **Nothing in your game changed.** The next step is yours. It could be a surfer that keeps adjusting during the turn, or
  one that plans with a fast model of the board.

## 8. Findings for the coordinator

1. **Decision: "Still not chosen"** (§4). C-B: 12 balance falls (line ≤ 9: fails), paired H median +8.25° over 12 pairs
   (passes), 3 lasting rides lost (fails).
2. **The signal is real but small, and it is not the face ahead.** C-B 11 of 24 (chance 4.65, P 0.001); C-B24 without the
   face ahead 10 (P 0.005); C-A, the nearest neighbour with the face ahead, at chance (4 of 24, P 0.73), worse than 3.6y's
   8 without it; C-A0 on the face alone 5 (P 0.52).
3. **Beside, not registered (`explore.py`, `results/explore.txt`):** a chooser with no features, which picks for every case
   the kept plan of another wave that lasted on the most other waves' cases (#29 or #18), gets 10 balance falls, a paired
   median of −4.29° (fails line 2) and 1 lasting ride lost, with 14 of 24 lasting picks. It does better than every
   registered chooser on lines 1 and 3 and worse on line 2. That fits finding 2: the features add little beyond "pick a
   plan that survives", and the plans that survive turn less. This reading is mine, after the results, and decides
   nothing.
4. **The face ahead does not separate the wave falls** (§3): 1.62 z units to the nearest kept case against 1.40 for the
   rest; the controller's 24 senses do (4.42 against 1.60).
5. **Every no-plan rider at the stick points down the face** (`aS1` −0.17 to −0.32, `sAcross` within ±0.036); the turn's
   side differs mainly in how the face falls 45° off (`tH4`, `tS4`).
6. **Controls:** quick 26/26, byte check at the reference, tsc clean, `src` unchanged, 36 + 4 no-plan identities, 3.6y's
   picks reproduced 36/36; full 227/227.
7. **The test wave:** 0 of 4 last with C-B's picks (3 sooner, 1 later).

## 9. Predictions (§0.8) against the results

| # | predicted | found |
| --- | --- | --- |
| 1 | the controls hold (p 0.9) | **right**: every control and identity, full 227 of 227 |
| 2 | all 15 vary; the turn-side ones differ between sides; the wave-fall cases far away in the `ahead` features | right on the first two; **wrong on the third** (1.62 against 1.40 z units) |
| 3 | C-B passes all three p 0.15; line 3 likeliest to fail; line 1 p 0.25, line 2 p 0.7 | fails lines 1 (12) and 3 (3); passes line 2 |
| 4 | C-B about 9 of 24, mostly from travellers; C-B24 close; C-A about 7; C-A0 about 5 | C-B **11**, C-B24 10, C-A **4**, C-A0 5 |
| 5 | "Still not chosen" p 0.85 | **"Still not chosen"** |
| 6 | the test wave: 1 of 4 lasts | **0 of 4** |

## 10. The edits How the Surfer Moves needs (for the coordinator, on `claude/ride-everything`; not made here)

1. **Option D, "a surfer that plans its turns":** under 3.6y's line add: "Tested in 3.7a: looking ahead does not choose the
   plan either." The numbers to quote:
   - a vote over the 5 most similar turns, on the balance's 24 senses plus 15 numbers of the face ahead at the stick,
     leaves 12 of today's 19 balance falls and loses 3 lasting rides;
   - the nearest neighbour with the face ahead is at chance (4 of 24 lasting picks);
   - the vote's pick lasts on 11 of 24 (chance 4.65), and 10 without the face ahead.
2. **A sentence on what the rider sees at the stick:** on every Big Compress turn the board points down the face at
   tS 1.0 (the face falls 0.10–0.34 m in the first metre ahead), and the face ahead looks alike on the waves that throw the
   board and on those that do not.
3. **The version line:** the next version, 2026-11-30: 3.7a, with this branch's head.
4. **No function, line or shipped number changes:** `src` is unchanged; the reports are identical to the baselines.

## 11. What is not done or not settled

- **One feature set and one weighting.** The 15 `ahead` numbers were weighted equally with the 24 senses, as registered.
  With 39 features in all, the senses outweigh the face ahead in the distance. No learned weighting or other model was
  tried.
- **The matrix is 3.6y's:** 23 plans, each from one search. A chooser can do no better than the oracle on them (1 balance
  fall).
- **Line 2** counts only rides up at tS 2.5 in both, as registered; C-B's early falls drop out of its pairs.
- **The test wave** is outside the library's range in these features (5–19 z units).
- **The network:** no push failed this round.

## 12. Where everything is, and the order of the round

- **This folder:** `BRIEF.md`; `README.md`; `search.ts` (the probe; 3.6y's with the `ahead` row), `restore.ts`; `la.py`
  (the reader: `control`, `features`, `read`, `twpick`), `checks.py` (the identities and the report comparison),
  `ident.py`, `twident.py`, `explore.py` (beside, not registered); `run.sh`, `ahead.sh`, `tw.sh`, `controls.sh`,
  `full.sh`; `results/` (`bundles-sha1.txt`, `cases-36y.json`, `coordinator-cases.json`, `control4.md`, `features.md`,
  `ahead-ident.txt`, `tw-off-ident.txt`, `read.md`, `explore.txt`, `tw-picks.txt`, `tw-on-vs-off.txt`, `tw-part3.md`,
  `quick-same.txt`, `full-same.txt`).
- **Raw rows** (`<scratch>` = `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad`):
  `<scratch>/36la/ahead/` (the 18 processes: their rides, `sense` and `ahead` rows), `<scratch>/36la/read.json` (every
  chooser's picks, lines, signal; C-B's votes), `<scratch>/36la/tw/{off,on,plans}/`, `<scratch>/36la/quick/`,
  `<scratch>/36la/byte/`, `<scratch>/36la/full/final/`, `<scratch>/36la/bin/`, `<scratch>/36la/runs.log`,
  `<scratch>/36la/controls.log`. 3.6y's rows read in place: `<scratch>/36y/matrix/`, `<scratch>/36y/library.json`,
  `<scratch>/36y/part3.json`.

| time (UTC) | what | commit |
| --- | --- | --- |
| 01:00–01:12 | the brief and code read; the probe, the bundles, the smoke; control 4; the pre-registration | `7da10be1` |
| 01:08–01:52 | the controls (quick, byte check); the 18 `ahead` processes; the test wave's no-plan turns | `48255eaa` (interim) |
| 01:53 | amendment 1: the `ahead` list | `5b6844fb` |
| 01:53–01:57 | the read; the test wave's picks and rides; the write-up | `590dbc7f` |
| 01:47–02:26 | the full report (227 of 227) | this commit |

## 13. The coordinator's review (Claude Opus 5.5, 2026-11-30, about 02:30 UTC)

*Checked with my own code, from the raw rows only (not this folder's `la.py` or `checks.py`): `<scratch>/review36y/p4.py`
on top of my 3.6y reader `p3.py`, output `p4.out`. It reads 3.6y's matrix and sense rows and this round's `ahead` rows,
with C-B as registered in §0.4. Today is 3.6j's off labels and rows. H is the board's heading change toward the steer,
tS 1.0 → 2.5 (world frame).*

### Confirmed

- **The `ahead` rows** are present for all 36 cases. The full report has 227 of 227 rides identical to
  `baseline-full.json`, and `src` is unchanged since `e0947722`.
- **The picks:** my C-B, C-B24 and C-B′ picks each equal 3.7a's on 36 of 36.
- **The lines,** from 3.6y's matrix rides:

  | | C-B (primary) | C-B24 (beside) | C-B′ (beside) |
  | --- | --- | --- | --- |
  | rides that last | 11 | 10 | 8 |
  | falls on the 24 cases the wave does not take | 13 (12 balance and 1 whitewater, by the probe's cause) | 14 | 16 |
  | falls on the 12 wave-fall cases | 12 | 12 | 12 |
  | paired heading median | +8.25° (12 pairs, 9 up and 3 down) | +12.04° | −0.98° |
  | lasting rides lost | 3 (s1 w11 right, s2 w15 right, s3 w3 left) | 3 | 3 |
  | the pick lasts, of the 24 non-wave cases | 11 | 10 | 8 |

- **The decision holds: "Still not chosen".** C-B fails line 1 (12 against 9) and line 3 (3 against 0).

### Added by the coordinator

1. **Learning from the matrix is what helps; the face ahead adds little.**
   - The vote lifts the chance that the pick lasts from 3.6y's 8 of 24 to 11 of 24 (chance 4.65; the builder gives
     P = 0.001).
   - The same vote without the face ahead (C-B24) gets 10.
   - Choosing a plan at the stick is now better than chance, but not good enough for rule 9.
2. **A few lasting rides are lost under every chooser tried so far.**
   - s1 w11 right is lost under all six: 3.6y's chooser, C-B, C-A, C-A0, C-B′ and C-B24.
   - One of the s3 w3 turns is lost under all six as well.
   - s2 w15 right is lost under four of the six; C-A and C-A0 keep it.

   A plan chosen at the stick costs these rides, whichever of these choosers picks it.
3. **A chooser at the stick is close to its limit here.** The builder's unregistered "most survivable plan" reading
   gives 10 falls and 1 lost ride, but turns 4.3° slower. With 23 open-loop plans, a pick at the stick trades the turn
   against the falls. A planner would have to adapt during the turn, not only at the stick.

### Verdict

**Accepted as registered: "Still not chosen".** Nothing is served. 3.6z's Part D stays waiting.

### The coordinator's call

**The next direction is Vicente's,** as the brief said. My recommendation, for the morning, is a test of a learned
reflex that adapts during the turn. It is a feedback correction on the body's commands, searched in the game's own
physics on some waves and judged on others. It is the "small corrections under the planned lean" of his choice (a).
The alternative is a planner on a board model, which first needs a model of the board on the rail that 3.6m and 3.6n
could not fit.
