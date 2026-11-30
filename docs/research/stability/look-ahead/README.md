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
