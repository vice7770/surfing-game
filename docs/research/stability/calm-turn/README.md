# 3.6u: the turn on a calm entry

*Surfer-track builder, Claude Opus 5.5, high effort, 2026-11-29. Branch `claude/calm-turn`, from `34ebd04f`
(`claude/deep-picture` `90db798f` plus the brief). `BRIEF.md` in this folder is the work order and the authority for scope,
the arms and the lines. The owner's words: "The turn is too slow in Compress and Crouch"; "This system is not correctly
implemented"; "I dont want a nudge in the middle of the turning".*

## 0. Pre-registration (written and committed before any game run of this round)

**What had been read.** The brief; `CLAUDE.md` (the main checkout's, with the stability rules and the living docs);
3.6t's README §0–§13 with the coordinator's review; 3.6s's README §0–§11 with the review (`efdf07e7`); 3.6i's README on
the entry mark (`a1f22e33`, §0 and the N2 rows); 3.6s's `src` diff (`git diff 7c1f4198 6d5e508f -- src
scripts/stability-ride.ts`) and its `tools/model.ts`; 3.6l's `lean-speed/tools/lib.ts` and 3.6q's `rail-picture/design/m.ts`
(`2561e363`); 3.6t's `probe.ts`, `twin-probe.ts`, `run.py`, `measure.sh`, `screen.py`, `steer.py`, `extra.py`; 3.6j's
`turn-first/line4.py`; `AttachedRider` (the mark, `predictiveBank`'s control tick), `PredictiveController` (`tick`,
`blend`, the constructor), `scheduledDesign`, `steadyTurn`, `steadyTurnHeld`; the stability README §1–§3.

**What had been run before this commit.** `npx tsc -b` (clean); the named tests (§0.5); the model screen, bundled and run
once with its output discarded unread (exit 0, 10 s, to check it executes); my readers on other rounds' saved rows, to
check them against numbers those rounds published: `lines.py` on 3.6j's off and 3.6t's switch-on rows (it reproduces 3.6t's
line-3 cells and line 4(a)'s 44 → 23, and the coordinator's 24 regressions against off), `steer.py` on 3.6s's off and
3.6t's switch-on rows (it reproduces 3.6t's `steer.md` and 3.6s's slip table), `ident.py` on 3.6t's off against 3.6j's
off (identical, as 3.6t reported). **No game process of this round has run, and no model-screen number has been read.**

### 0.1 The port (`src`, from 3.6s)

3.6s's `src` and `scripts/stability-ride.ts` diff (`7c1f4198..6d5e508f`) applied with `git apply --3way`. Its conflicts
were only the lines where 3.6t's `deepPicture` sits beside 3.6s's `slipAim` (the switch list, the config, the session and
rider options, the runner's line, `main.ts`'s pin, `RIDER_KEYS`, the switch test); each was resolved by keeping both.
`steadyTurnHeld`, `SlipAim`, `looseSlipWeights`, `SLIP_AIM_LOOSE_SCALE`, `SLIP_AIM_GAME_SHARE`, the controller's seventh
argument, the `?slipAim=loose|game|both` switch with its wiring, pin and tests are 3.6s's, verbatim. His address does not
set `slipAim`; this round does not use it.

### 0.2 The switches as built (`src` frozen from this commit unless a dated amendment fixes a bug)

- **The route.** `?deepScope=stance` and `?slipShare=third` → `PhysicalMode.calmTurnSwitches` (through `devParam`, only
  those two values; anything else, off) → `SurfZoneConfig.deepScope`, `.slipShare` → `SurfZoneRunner` →
  `RideSessionOptions` → `AttachedRiderOptions` → `PredictiveController`'s new eighth constructor argument, `CalmTurn`.
  Off by default; pinned off online (`main.ts`'s overrides, `deepScope: undefined, slipShare: undefined`);
  `scripts/stability-ride.ts`'s `RIDER_KEYS` carries both (and `slipAim`). **With neither asked, `AttachedRider` builds the
  same weights and the controller with the same arguments as before, and calls `tick` as before** (§0.5 checks it byte
  for byte).
- **`deepScope=stance`, with `deepPicture=on`** (`AttachedRider`'s constructor). The deep picture leaves the controller's
  own weights: they are built exactly as with no `deepPicture` (his weights as they ship, `{ ...DEFAULT_WEIGHTS,
  riderBody: 'two', plantFloor: 6 }` on his address, the same object, the same cache key and the same cached designs as
  the switch-off build). `CalmTurn.deep` carries the same expression with 3.6t's `{ picture: 'deep' }` in its place
  (3.6t's weights exactly, key order included). `deepScope=stance` without `deepPicture=on` does nothing.
- **`slipShare=third`.** `CalmTurn.slipShare` = `SLIP_SHARE_THIRD` = 1/3, fixed by the brief from 3.6s's measurement.
- **The mark.** With either part present the rider keeps 3.6i's entry mark (`entryMarked`) and hands it to `tick`
  (`entryOn`), by 3.6i's own path, unchanged: on every control tick, before the controller's tick: **off at once while
  Snap is held** (`snapping > 0`); otherwise **on while Compress or Crouch is asked** (`compressAsked > 0 ||
  crouchAsked > 0`); otherwise **kept** until no lean is asked (`|leanAsked| < 1e-6`, the eased lean) **and** the leg is
  above `ENTRY_TALL_DEPTH` = 0.10 m (`yawDepth`); reset off with the rider.
- **The controller** (`tick`). `calmDeep` = `CalmTurn.deep` set and the mark on; `calmSlip` = `CalmTurn.slipShare` set
  and the mark on.
  - **The designs.** With `calmDeep`, `blend` mixes the deep weights' designs (`blend(…, 'deep')`): the same eight knots
    by the same rule (speed, held depth, the schedule's rail), into the same scratch (`blendedDesign`), every mixed matrix
    rewritten. Otherwise the shipped call. Everything downstream on that tick — the filter's step (Φₑ, Γₑ, Cₑ, L), the
    prediction (Φᴺ and the delay's columns), the gains K and the steady turn on Φ, Γ — uses that tick's blend. **The
    design cache** is keyed by the weights (`scheduledDesign`'s JSON key), so the two sets are built and kept apart.
  - **The mark's edges.** Nothing is blended across an edge, nothing is reset: the estimate (with its two biases), the
    senses' line and the commands' line carry over, and the first tick after an edge runs the filter's step with the
    other design's matrices on the estimate the previous design left. So the design steps at the edge; the state does
    not. (A unit test checks the estimate carries and the designs switch.)
  - **The slip share.** With `calmSlip` and a lean asked (`|bank| > 1e-6`, the 'tan' branch): `t0 = steadyTurn(Φ, Γ,
    tan(bank), twist)`, then `t = steadyTurnHeld(Φ, Γ, tan(bank), twist, [[4, t0.x₄], [5, (1/3)·t0.x₅]])`, then the same
    tan scaling as the shipped line (φ, θ, x₈ and u_a by f = bank / tan(bank)). This is 3.6s's `game` with 1/3 in place
    of 0.1. With no lean asked, or the mark off, the shipped steady turn. The yaw rate held is the shipped steady turn's
    on that tick's design (today's or the deep one).
- **What the mark does on each drive** (C_AT = 0.2 s after the stand; the steer ±1 from tS 1.0 for 1.0 s):
  - `compress|crouch:left|right|straight`: on from the first control tick at or after tS 0.2 to the end (the stance is
    held to the end). Before tS 0.2 the rider stands tall, below the 0.195 m knot, where the deep and the shipped designs
    are the same, so these rides should be frame-identical to 3.6t's (§0.5).
  - **`hisway:left|right`** (Compress from tS 0.2 to the end, the trim at +1 from the stand released at 4.4 m/s through
    the water, the steer): the same as Compress, on from tS 0.2 to the end.
  - **`release0:left|right`** (his way with R2 let go at tS 1.0, as the steer starts): on from tS 0.2; at tS 1.0 Compress
    is let go but a lean is asked, so the mark is kept through the steer while the legs extend; it goes off on the first
    tick after the steer on which the eased lean is back under 10⁻⁶ rad and the leg is above 0.10 m. From then on, today's
    designs and the shipped steady turn. (`release0` with no steer: off as soon as the leg is above 0.10 m.)
  - `none:*` (standing tall) and `snap:*`: never on (3.6i's N2 rows: 36 of 36 tall and 36 of 36 Snap rides identical to
    off). `twin` (prone): never stands.
- **Not changed:** the 0.1 s line, the muscles' lag, his weights, the stick, every bound and clamp (the ankle's range and
  the rail's bite, the twist's ±100 N·m or the grip, the hip's share), the board, the water, the body. No motor is added;
  the two commands are the only ones and go through the shipped clamps. `CalmTurn` does not combine with `turnGains`,
  `TurnFirst`, `SlipAim` or the entry tunings, none of which his address sets.

### 0.3 The model screen (the brief's Q4; `tools/model.ts`; it screens only)

- **The harness:** 3.6s's: 3.6l's `lib.ts` and 3.6q's `design/m.ts`, read-only from `2561e363` in a tree under
  `<scratch>/36u/tree` with this branch's `src` symlinked in. The controllers are this branch's `PredictiveController`
  itself, called as `predictiveBank` calls it on his address, **the mark on in the deep stances** (Compress 0.30 m, the
  tuck 0.45 m) and off standing tall: `off` (no `CalmTurn`), **A** (`{ slipShare: 1/3 }`), **B** (`{ deep, slipShare:
  1/3 }`), **C** (`{ deep }`).
- **The pictures:** today's (`factory(HIS)`), 3.6t's deep picture (`factory(DEEP)`, the controller's own model under B and
  C), 3.6n's R1 at rail 0 (3.6q's `r1F`), 3.6q's Q (`measF`; Q holds in Compress only, so its other stances are reported,
  deciding nothing). Points: tall 0, Compress 0.30, the tuck 0.45 m × 6, 7, 8, 9.5 m/s.
- **Reported:** the least damping ζ and largest |z| of the closed loop with the 0.1 s line on each picture at rail 0 and
  the 12° cap; with the bench's ask (a full stick for 1 s, 600 ticks) on today's and the deep picture at rail 0 and the
  schedule's rail, on R1 at rail 0 and on Q at the schedule's rail: the lean θ at +0.5 s, the first wrong-way swing (the
  most negative yaw rate toward the steer in 0–0.5 s), the heading ψ at +1.0 s, the state's size at 8–10 s, the peak bank
  against the lean asked, the ankle- and twist-clamp ticks; the aim at the bench's largest ask (today's, A's, C's and B's
  slip, yaw rate, ankle and twist feed-forward, board roll) with the residual of each row (the rows that give).
- **An arm goes to the game if both hold:**
  1. **Stable:** every |z| < 1 on today's picture at rail 0 and at the cap and on R1 at rail 0 — and, for B, on the deep
     picture at rail 0 and at the cap — at every point where off's loop has every |z| < 1 on that picture (off's own
     unstable points are reported and do not stop an arm).
  2. **No run-away:** with the bench's ask on today's picture (rail 0 and the schedule's rail) — and, for B, on the deep
     picture too — the state's size over 8–10 s ≤ 0.01 rad and the peak bank ≤ 70°, in every run where off does both.
- **C is the control and goes to the game in any case** (its designs are 3.6t's, which 3.6r's gate admitted and 3.6t
  rode); its screen rows are reported.

### 0.4 The game runs

- **Bundles** from this commit into `<scratch>/36u/bin/` (`npx rolldown <file>.ts -o <out>.mjs --format esm --platform
  node`): this folder's `probe.ts` and `twin-probe.ts`, and `scripts/stability-ride.ts` and `scripts/stability-report.ts`;
  the byte check's `scripts/m1-cpu-bench.ts` with the prelude `globalThis.location = { search: '?canyonWaves=true' };`.
  Their sha1 in `results/bundles-sha1.txt`.
- **The probe** (`probe.ts`): 3.6t's, with `slipAim`, `deepScope`, `slipShare` in `RIDER_KEYS`, 3.6s's read-only `rSlip`
  and `pSlip` (the aim's and the estimate's slip, rad, the model's sign) at the end of the `o` row, and `calm` in the
  `weights` row when the controller has one. `twin-probe.ts`: 3.6t's, the three keys added; run only if §0.5's
  identities fail.
- **The arms**, at his address (the benchmark's OWNER) with `&cueLater=on&plantFloor=6` and:
  **A** `&slipShare=third`; **B** `&deepPicture=on&deepScope=stance&slipShare=third`; **C**
  `&deepPicture=on&deepScope=stance`. **Off** is 3.6j's off rows (`<scratch>/36j/scr/off`), which 3.6t showed are this
  build's off; for the steer's fields 3.6j's probe lacks, 3.6s's off (`36s/scr/off`: `beta` in rad, `rSlip`, `pSlip`) and
  3.6t's off (`36t/scr/off`: `fTq`, `uRawT`), both identical to 3.6j's in every shared field.
- **The screening** (`run.py --set screen --tw`, 3.6t's set): Canyon Big organic seeds 1–3, `PERIODS=12`, `HOLD=5`,
  scripts `compress|crouch:left|right`, `hisway:left|right`, `release0:left|right`, `compress|crouch:straight`,
  `none:left|right`, `snap:left|right`, `twin`; and the test wave's eight deep turns. Measured by `measure.sh` (the
  report's `--reuse`), with 3.6j's switch-off `tw-catch_twin.jsonl` for the cause labels. Every arm that goes to the game
  (§0.3) and C.
- **Machine:** at most 6 game processes of this round at once, counted machine-wide (`run.py`'s `mine()`: `node
  --max-old-space-size=` with `/36u/` in the command, a report's rides and the byte check included, the byte check
  launched with `--max-old-space-size=3200` so it counts); a new one only while fewer than 8 run machine-wide (any
  builder's). Raw rows in `<scratch>/36u/`.
- **The order:** the model screen; then together the controls (the quick report with no switch, `--jobs 3`, and the byte
  check) and the screening (B, A, C, as slots free); then the full reports (§0.6).

### 0.5 The controls and the frame identities (read before any screening number)

- **With every switch off:** the quick report (`--mode quick --jobs 3`, this commit's bundles) **26 of 26 ride lines
  identical** to `baseline-quick.json`; the full report (`--mode full`) **227 of 227** identical to `baseline-full.json`
  (before the hand-back); the Canyon byte check (`m1-cpu-bench`, prelude `?canyonWaves=true`, `--spot canyon --steps
  3600`, a fresh state file) at snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`; `npx tsc -b` clean; the gain lock
  `npx vitest run src/physics/stabilityGains` passing with its file untouched (`git diff 90db798f --
  src/physics/stabilityGains.test.ts` empty); the named tests: `npx vitest run src/physics/predictiveBalance.test.ts -t
  'calm entry|slip the board'` (7 of 7), `npx vitest run src/game/PhysicalMode.test.ts -t 'deepScope|slipAim|deepPicture'`
  (3 of 3), `npx vitest run src/physics/stabilityGains src/physics/refitPicture src/physics/measuredPicture` (12 of 12).
  Every probe and report process must print its switches back as asked (`built` rows; the report refuses otherwise).
- **The frame identities** (`ident.py`: the same `stand`, `f` rows and every shared `o` field, frame for frame), each a
  count of the screening's rides:
  - A's straight deep rides (`compress|crouch:straight`, 36) against off's;
  - B's and C's straight deep rides (36 each) against 3.6t's switch-on rows (`<scratch>/36t/scr/deep`);
  - C's Compress and Crouch steer rides (Big 72 + the test wave's 8) and his way (36) against 3.6t's; `release0` beside;
  - C's standing-tall (36) and Snap (36) rides against off's; beside, A's and B's.
- **Line 4(b) by the identities:** where B's or C's straight rides are identical to 3.6t's, their twins are 3.6t's
  (Prony ζ 7.7× and 4.3× off's, §3 of 3.6t's README), so 4(b) is met; where A's are identical to off's, its ratio is
  exactly 1, so 4(b) fails. Where an identity does not hold, the twins run as 3.6t ran them (`run.py --set twins` with
  `twin-probe.mjs`, Big 1–3, `compress:straight,crouch:straight`; 3.6t's `tools/swing.ts`).

### 0.6 The pass lines and the readers (switch off is the control; his standing lines)

The readers, committed with this section: 3.6t's `deep-picture/screen.py` and 3.6j's `turn-first/line4.py`, both run
unchanged from their folders; this folder's `lines.py` (beside them: each line-3 mean's standard error and up / down
count, the turn's pace, line 4(a), the regressions against off), `steer.py` (the reported quantities), `ident.py` (§0.5),
`ratio.py`; and the benchmark's own `measure` and cause rule for every ride's label.

1. **Regressions:** at most 1 by the standing rule (`scripts/stability-report.ts` against `baseline-full.json`) in a
   full report at his address with the arm, each explained; `big:s2:w16:crouch:left` named as on the edge if it appears
   (the null floor). The screening's count against the baseline (`screen.py`) and against off (`lines.py`) is reported.
2. **Falls no worse** (balance falls by the report's cause rule over the whole ride; `screen.py`): the bench's 80
   (`compress|crouch:left|right`, Big + the test wave) **≤ 47**; `release0:left|right` **≤ 22 of 36**;
   `compress|crouch:straight` **≤ 2 of 36**. His way is counted once (with the bench): reported beside with whether its
   frames are identical to Compress's (`line4.py`).
3. **No slower turn, and no nudge**, in Compress and in Crouch, each: `course05` and `course10` paired with off over that
   stance's 40 bench rides, mean ≥ 0 each (`screen.py`); and `line4.py`: on Big, the paired heading change toward the
   steer from tS 1.0 to 2.5 (rides standing at 2.5 in both) ≥ 0, and the paired largest change between tS 1.0 and 3.0
   (rides standing at 3.0 in both) ≥ 0. Standing tall is reported as the control. Each paired mean is reported with its
   standard error and its up / down count (`lines.py`).
4. **Better where he feels**, at least one of: (a) balance falls during the steer ([1.0, 2.0) s) pooled over the bench
   and `release0:left|right` **≤ 33** (off 44; `lines.py`); (b) the straight swing damped at least twice as much (the
   closed twins' median Prony ζ, in Compress and in Crouch; §0.5).
5. **His ride** (port 5182, the coordinator serves it after review): a passing arm; if none passes, the closest arm meeting
   lines 1–3, labelled as not passing; otherwise nothing.

**The full reports** (this commit's `stability-report.mjs`, `--mode full --jobs 3 --ride-bundle
<scratch>/36u/bin/probe.mjs --extra '&cueLater=on&plantFloor=6<the arm's switches>'`, run from the worktree, into
`<scratch>/36u/full/<arm>`): **for every arm that meets lines 2 and 3 in the screening**, and **for C in any case**,
labelled as the control (its count tells Vicente what his line 1 costs a change that calms the straight ride). Once with
no switch (§0.5). At most two at once (`--jobs 3` each).

**Reported, deciding nothing** (the brief's), `steer.py` and `lines.py`: the turn's pace (the heading at tS 1.5, 2.0 and
2.5, paired); the peak lean against the lean asked, per stance (the over-lean check); the board's slip in the steer (with
the aim's and the estimate's); the falls during and after the steer, and for the falls after it whether the design rail
(`sRail`) was still at the cap on the last frame attached; the ankle and twist at their limits and the feet over their
bound; and `ratio.py`: the board's slip over the aim's per stance from 3.6s's off rows (the share is not tuned).

### 0.7 Predictions (before any number; low confidence)

1. **The controls hold**: quick 26 of 26, the byte check at the reference, every process printing its switches.
2. **The model screen:** A's loop is off's and B's is C's at every point (by construction); every arm standing tall is
   off. A's aim asks a third of today's slip (about 1.0–4.0° against 3.1–11.9°) at today's yaw rate, with a twist
   feed-forward about three quarters of 3.6s's `game` (about 4–22 N·m) and the rows that give the yaw's and the upper
   body's, as in 3.6s. On today's picture at the schedule's rail A leans 0.3–3.5° more at +0.5 s than off and peaks
   below 60°; the first wrong-way swing is more negative than off's by 1–10 deg/s. A goes to the game (p 0.9); B goes
   (p 0.75).
3. **The identities** (p 0.85 each): A's 36 straight rides identical to off's; B's and C's 36 identical to 3.6t's; C's 80
   Compress and Crouch steer rides and 36 his-way rides identical to 3.6t's (`release0` at least 30 of 36); C's, B's and
   A's tall and Snap rides identical to off's (36 and 36).
4. **C** reproduces 3.6t on its deep rides: bench 38, `release0` 22, straight 2; line 3 fails in Compress as 3.6t's did
   (−0.11° at +0.5 s, −0.02° largest); 4(a) 23 (met); 4(b) met by the identity; screening regressions against the
   baseline 9 (3.6t's 16 less its 2 tall and 5 Snap).
5. **A:** bench 43–48 (P(≤ 47) 0.6), `release0` 19–24 (P(≤ 22) 0.55), straight 2; line 3: Compress's heading by +2.5 s
   +8 to +14° further, Crouch's −2 to +3°, `course05` within ±0.6° in each; P(line 3) 0.35; 4(a) 38–45 (fails); 4(b)
   fails by the identity; the peak lean in Compress 36–42° against 50° asked (no lean past the ask).
6. **B:** bench 34–44, `release0` 19–25 (P(≤ 22) 0.5), straight 2; line 3 at risk on `course05` in Compress (within
   ±0.6°), the heading by +2.5 s +5 to +15° further; P(line 3) 0.35; 4(a) 20–30 (P 0.8); 4(b) met by the identity.
7. **Full reports:** C 8–20 regressions; A or B, if run, 6–30; P(any arm meets line 1) 0.03; so most likely nothing is
   served.
8. **The steer's quantities:** under A and B the board's slip in the steer −0.8 to −1.1° (more than off's −0.6 to −0.8°,
   as 3.6s's `game`), the aim's about a third of off's; the ankle at its range in Compress near 3.6t's 4 % under B and C,
   off's 13 % under A. **The ratio** read from 3.6s's off rows: 0.27–0.41, as 3.6s's builder and reviewer found.

### 0.8 Guards and amendments

Usage at each milestone; at 80 % of the 5-hour window, stop at a clean pushed commit and hand back. Later changes to §0 go
in only as dated amendments that fix a bug, each committed before the numbers it governs are read. Decisions that are
Vicente's (scope, a bound, realism, the defaults, the baseline) stop the round at a clean commit.

### 0.10 Amendment 1 (2026-11-29, 04:04 UTC; the runner's process count, before any process it governs started)

**What had been read:** nothing of the game. **The bug:** `run.py`'s counts (`pgrep -f 'node --max-old-space-size='`)
also matched the shells whose script text held that string (the background launch of the quick report and the byte
check), so they over-counted by two. **The fix:** both counts are anchored at the command's start
(`^([^ ]*/)?node --max-old-space-size=`), so only node processes count. The rule (§0.4) is unchanged; from here on the
background jobs are launched from script files, whose shells do not carry the string.

### 0.11 B beside (2026-11-29, 04:05 UTC; read: the model screen only, §1; no game number)

By §0.3's rule 2, **B does not go to the game**: on today's picture it runs away at 11 points where off settles. Those
runs are the deep designs' own: C, the same designs without the slip share, runs away at 12 points of the same kind
(B's 11 among them), and on the deep picture, its own model, B settles everywhere, as C does. The brief names B as the
round's arm, and its own reading of the screen (3.6s's `run`, the arm's own model as the board) would put B on the deep
picture, where it passes. So **B is run in the screening beside, deciding nothing**: its rows are read with the same
readers and reported labelled, and it is never "an arm that passes" or "the closest arm" under §0.6. A full report for B
runs beside only if B meets lines 2 and 3 in its screening, after the registered ones (C's, off's, and A's if due), if
the machine and the usage allow. The coordinator weighs it at review.

### 0.12 Amendment 2 (2026-11-29, 04:17 UTC; the order of the controls, before any screening number is read)

**What had been read:** the quick report with no switch (26 of 26) and the byte check (at the reference); no screening
row. **The bug:** §0.5 put the switch-off full report "before the hand-back", but the brief's Q5 puts every control —
the full report's 227 of 227 among them — **before any screening number is read**. **The fix:** the switch-off full report
runs first once the screening's queue is empty (C's full report beside it, due in any case), and the screening is
measured and read only after it is in and identical. Nothing else changes.

### 0.13 Amendment 3 (2026-11-29, 05:24 UTC; the identity reader, after its registered counts were read)

**What had been read:** the switch-off full report (227 of 227) and the registered identity counts
(`results/ident-registered.md`), and nothing else of the screening. **The bug:** `ident.py` compares every `o` field the
two probes share, and `eOn` — the entry mark's own read-out — is one of them. A build that keeps the mark prints it 1
from the mark's first tick; 3.6j's and 3.6t's builds never kept it and print 0. So the registered reader calls every
marked ride different from tS 0.200 (C_AT, the mark's first tick), A's straight rides included, which no lean ever
reaches. On the first ride checked by hand (`big:s1:w5:compress:straight`, A against off) all 302 `f` rows are identical
and `eOn` is the only `o` field that differs (289 frames). **The fix:** the same reader with `eOn` left out of the
compared `o` fields (`--ignore eOn`, `ident2.sh`), and B against C beside. Both counts are reported. This amendment comes
after the registered counts were read; it changes no line's rule.

### 0.9 The order of the round (UTC, 2026-11-29)

| time | what | commit |
| --- | --- | --- |
| 03:41–04:01 | the brief, `CLAUDE.md`, 3.6t's, 3.6s's and 3.6i's READMEs and tools read; the port; the switches, tests, probe, model screen and readers built; tsc, the named tests and the gain lock; the screen run once unread; the readers checked on saved rows | — |
| **04:01:50** | **the pre-registration** (§0.1–§0.8), before any game run | `82b6ae0a` |
| 04:02 | the bundles (`results/bundles-sha1.txt`); the quick report with no switch (`--jobs 3`) and the Canyon byte check started | — |
| 04:03 | the model screen run and read (§1) | — |
| 04:04–04:05 | amendment 1 (the runner's count); B beside (§0.11); the screen written up | `cd96ae83` (04:05:41) |
| 04:06:27 | the screening started (`run.py`, B, A, C) | — |
| 04:07 | `read.sh`; the slip ratio from 3.6s's off rows (`results/ratio.md`) | `92cb35ea` (04:07:42) |
| 04:07:00 | the byte check done: at the reference | — |
| 04:16:16 | the quick report done: 26 of 26 identical, 0 regressions | `ce5fadcb` (04:16:54) |
| 04:17 | amendment 2 (the switch-off full report before the screening is read) | `43351a75` (04:17:36) |
| 04:41–05:22 | the switch-off full report (`--jobs 3`, 04:41:13–05:22:32, 41.3 min): 227 of 227 identical, 0 regressions; C's full report from 04:45:38 | — |
| 04:45:39 | the screening done (33 processes, all exit 0; Big 935–1062 s each) | — |
| 05:22:53 | the screening measured (`read.sh`); the registered identity counts read | — |
| 05:24 | amendment 3 (the identity reader leaves out `eOn`) | `ddf9e27d` (05:24:10) |
| 05:25 | the amended identities and the screening read (§2, §3, §4) | `40474c23` (05:26:41) |
| 05:26:30 | C's full report done (15 rides) | `444335d5` (05:28:06) |
| 05:26:38–06:05:23 | B's full report, beside (17 rides) | — |
| 05:30 | the write-up drafted, B pending | `bc2c23b4` (05:30:24) |
| 06:06 | B's full report read; the write-up complete | `5605cc2b` (06:07:05) |
| 06:08 | the identical rides stated exactly; B's straight rides checked frame for frame against C's | `f17a39ab` (06:07:59), and this table |

## 1. The model screen (run 04:03 UTC; `results/model.md`, `results/model.json`)

*Input: the balance closed on a linear board at a constant speed on flat water, his weights, the 0.1 s line; the bench's
ask (a full stick for 1 s from t = 0, then centred; 600 ticks of 1/60 s); tall 0 / Compress 0.30 / the tuck 0.45 m ×
6, 7, 8, 9.5 m/s; rail 0, the 12° cap (the loop) or the schedule's rail (the bench). Angles and rates toward the steer,
in the model's frame (the board's yaw rate r, the heading ψ its integral from the steer's start). The controllers are this
branch's `PredictiveController` with the arm's `CalmTurn`, the entry mark on in Compress and the tuck, off standing tall.*

**Verdict (§0.3): A goes to the game; B does not (rule 2, today's picture); C goes as the control.** The checks hold:
`runOn` on an arm's own picture equals 3.6l's `run` exactly; A's loop is off's and B's is C's at every point; every arm
standing tall is off.

1. **The loop is stable wherever off's is, for every arm.** A has off's loop. B and C have the deep designs' loop: on
   their own picture (the deep one, which at rail 0 is R1) ζ 0.66–0.70 at rail 0 against off's 0.02–0.25 there (off's
   is unstable at Compress 9.5 m/s, |z| 1.0072); on today's picture at rail 0 they are stable but less damped than off,
   ζ 0.09–0.36 against 0.67–0.69. Q at the cap is unstable for every configuration at Compress 6–8 and the tuck 6–7 m/s,
   off included (3.6q §5's finding), so it stops nothing.
2. **The bench (A against off, today's picture).** At rail 0 A leans 0.1–1.5° less at +0.5 s, its first wrong-way swing
   is 1.2–9.3 deg/s more negative, and it heads 0.5–7.1° less at +1.0 s (most at 6 m/s). At the schedule's rail it leans
   0.2–1.8° more, its first swing is 2.0–4.3 deg/s more negative, it heads 0.6–1.9° further, and its peak bank is
   36.7–52.1° against the 39.2–50° asked. It settles everywhere off does.
3. **B against C, on the deep picture (their own model).** At rail 0 B leans 0.9–2.7° more at +0.5 s and heads 0.1–3.5°
   further at +1.0 s, its first swing within ±1.8 deg/s of C's; at the schedule's rail +0.1 to +2.3° of lean, +0.2 to
   +1.9° of heading, the first swing 1.2–2.4 deg/s more negative. The peak bank 35.4–55.6° (C 34.3–49.6°). Both settle
   everywhere on the deep picture, where off and A do not at Compress 9.5 m/s and the tuck 8 m/s.
4. **On today's picture the deep designs over-lean** at rail 0 (Compress 8 m/s: peak 82° for B, 73° for C; the tuck 8:
   103° and 92°) and do not settle by 8–10 s at Compress 7–9.5 and the tuck 6 and 9.5 m/s. That is rule 2's failure for
   B (11 points) and the same for C (12).
5. **The aim** (the bench's largest ask, `results/model.md` §3). A asks a third of today's slip at today's yaw rate:
   −1.0 to −3.8° against −3.1 to −11.4° toward the steer in Compress and the tuck, with a twist feed-forward of
   5.5–22.0 N·m (today's 0) and the rows that give the yaw rate's (row 4: −1.7 to −9.1 rad/s²) and the upper body's
   (row 7: −2.7 to −9.1 rad/s²), as in 3.6s at about three quarters of its size. **The deep design's own aim at rail 0
   has the slip of the other sign at 6–8 m/s** (+3.1 to +5.0° toward the steer, the board slipping inward; −2.4 and −5.9°
   at 9.5 m/s; −1.7 to −3.6° at the cap), so B's third of it at rail 0 is +1.0 to +1.7° at 6–8 m/s, with a twist
   feed-forward of −8.6 to −24.3 N·m (the other sign) and its yaw row giving +2.5 to +15.9 rad/s²; at the cap B asks
   −0.6 to −1.2° with +4.6 to +23.7 N·m. Standing tall the mark is off, so no arm acts there (the tall rows of §3 are what
   the solve would give).

## 2. The controls and the frame identities (read 05:22–05:25 UTC, before any line of the screening)

- **With every switch off:**
  - the quick report (`--mode quick --jobs 3`, this commit's bundles, 04:02:18–04:16:16 UTC, 14.0 min): exit 0,
    0 regressions, **26 of 26 ride lines identical** to `baseline-quick.json` (`results/report-quick-off.md`);
  - the full report (`--mode full --jobs 3`, 04:41:13–05:22:32 UTC, 41.3 min): exit 0, 0 regressions, **227 of 227
    ride lines identical** to `baseline-full.json`, and its 26 test-wave lines identical to `baseline-quick.json`'s, in
    every field (3.6m's `same.py`; `results/report-full-off.md`);
  - the Canyon byte check (04:02:21–04:07:00 UTC): snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`, **the
    reference** (`results/byte-check.txt`);
  - `npx tsc -b` clean; the gain lock 5 of 5 with its file untouched (`git diff 90db798f --
    src/physics/stabilityGains.test.ts` empty); the named tests 7 of 7, 3 of 3 and 12 of 12.
- **Every process printed its switches back as asked** (the report refused none; the probes' `built` rows carry
  `deepScope`, `slipShare` and `deepPicture` as asked, and the `weights` rows the controller's `calm` only when asked).
- **The frame identities** (`ident.py`; Canyon Big seeds 1–3 and the test wave; `results/ident-eOn.md`, with the
  registered counts in `results/ident-registered.md`). By the registered reader every ride on which the mark comes on
  differs from tS 0.200, the mark's first tick, because the mark's own read-out `eOn` differs (amendment 3). With `eOn`
  left out:

  | identity | count |
  | --- | --- |
  | A's straight deep rides against off's | **36 of 36** |
  | B's straight deep rides against 3.6t's switch-on rows | **36 of 36** |
  | C's straight deep rides against 3.6t's | **36 of 36** |
  | C's Compress and Crouch steer rides against 3.6t's (Big 72, the test wave 8) | **80 of 80** |
  | C's his way (36) and `release0` (36) against 3.6t's | **36 of 36** and **36 of 36** |
  | C's standing-tall and Snap rides against off's | **36 of 36** and **36 of 36** |
  | A's and B's standing-tall and Snap rides against off's | 36 and 36 each |
  | beside: A's deep steer rides against off's, and B's against C's | 12 of 72 (Compress and Crouch), 6 of 36 (his way), 6 of 36 (`release0`) identical in each pair: 3 per script, the rides the wave takes in the steer's first 0.7 s (whitewater falls at tS 1.2–1.7 s); every other first differs at tS 1.000–1.017, the steer's first ticks; the test wave's 8, 0 of 8 for B against C |

  **So C is 3.6t on every deep ride of the screening and today's game on every tall and Snap ride, and the slip share
  first acts on the steer's first tick.** Line 4(b) is settled by the identities (§0.5): B's and C's straight rides are
  3.6t's, so their closed twins are 3.6t's, Prony ζ 0.253 against 0.033 in Compress (7.7×) and 0.258 against 0.060 in
  Crouch (4.3×), and **4(b) is met**; A's are off's, ratio exactly 1, and **4(b) fails**. No twin was run.

## 3. The screening (Big seeds 1–3 + the test wave's eight; his address; off = 3.6j's off rows; read 05:25 UTC)

*Input: at his address with `&cueLater=on&plantFloor=6` and the arm's switches; Canyon Big (Hs 2.4 m, Tp 14 s), organic
seeds 1–3, `PERIODS=12`, `HOLD=5`; the stick at full lock from tS 1.0 s for 1.0 s (tS = s after the first standing frame);
balance falls by the report's cause rule; courses from the board's ground velocity and headings from the board's
orientation (`hdg`), toward the steer, in the world frame. `results/screen.md`, `line4.md`, `lines.md`; ride labels in
`runs/rides-<A|B|C>.jsonl`. All 33 processes exited 0. B is beside (§0.11).*

### 3.1 Line 2: falls

| configuration | bench of 80 (before / during / after); ≤ 47 | `release0` of 36; ≤ 22 | straight deep of 36; ≤ 2 | line 2 | his way of 36 (beside) | tall of 36 | Snap of 36 | screening regressions against the baseline (152 carried) / against off (260) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| off | 47 (0 / 29 / 18) | 22 (0 / 15 / 7) | 2 | meets | 19 (0 / 12 / 7) | 15 | 22 | 0 / 0 |
| **A** | **46** (0 / 27 / 19) | **22** (0 / 17 / 5) | **2** | **meets** | 20 (0 / 12 / 8) | 15 | 22 | 8 / 25 |
| B (beside) | 46 (0 / 8 / 38) | 22 (0 / 16 / 6) | 2 | meets | 20 (0 / 3 / 17) | 15 | 22 | 11 / 28 |
| **C** (the control) | **38** (0 / 8 / 30) | **22** (0 / 15 / 7) | **2** | **meets** | 12 (0 / 2 / 10) | 15 | 22 | 9 / 17 |

- His way is frame-identical to Compress on 28 of 36 rides in every arm (`line4.py`), so it is counted once (with the
  bench).
- **Where the bench's falls went** (the same 80 rides, paired): A against off moves little (26 of off's 29 steer falls
  still fall in the steer, 3 fall after it; 3 of off's 18 late falls now last; 10 last against 9). **B against C** (the
  slip share on the calm entry): of C's 16 rides that last, **8 now fall after the steer** and 1 in it; of C's 30 late
  falls, 28 still fall late; 8 last against C's 16. B's falls after the steer come at tS 2.03–4.92 s, 12 of 38 before
  tS 2.5.

### 3.2 Line 3: the turn's pace and the nudge

Each cell: the paired mean against off ± its standard error (n; up / down), toward the steer.

| stance | arm | course +0.5 s | course +1.0 s | heading tS 1.0 → 2.5 (`line4.py` (a)) | largest tS 1.0…3.0 (`line4.py` (b)) | line 3 |
| --- | --- | --- | --- | --- | --- | --- |
| Compress | A | +0.17° ± 0.08 (35; 18 / 13) | +2.87° ± 0.81 (17; 14 / 3) | +13.67° ± 4.30 (14; 14 / 0) | +16.97° ± 6.39 (9; 9 / 0) | holds |
| Crouch | A | **−0.004°** ± 0.05 (36; 17 / 17) | +2.20° ± 0.85 (17; 11 / 6) | **−0.90°** ± 1.43 (11; 6 / 5) | +0.83° ± 0.62 (8; 5 / 3) | **fails** |
| Compress | B (beside) | +0.13° ± 1.17 (31; 20 / 11) | +4.88° ± 1.12 (17; 16 / 1) | **+26.48°** ± 6.11 (14; 14 / 0) | +20.04° ± 5.98 (9; 9 / 0) | holds |
| Crouch | B (beside) | +0.70° ± 1.27 (36; 21 / 15) | +2.57° ± 0.84 (16; 13 / 3) | **+13.22°** ± 5.41 (9; 8 / 1) | +12.47° ± 4.69 (7; 7 / 0) | holds |
| Compress | C | **−0.11°** ± 1.16 (31; 17 / 14) | +2.91° ± 1.02 (18; 16 / 2) | +2.63° ± 1.74 (14; 10 / 4) | **−0.02°** ± 2.43 (11; 7 / 4) | **fails** |
| Crouch | C | +0.63° ± 1.28 (36; 20 / 16) | +1.99° ± 0.96 (16; 10 / 6) | +6.48° ± 3.99 (9; 8 / 1) | +5.26° ± 2.06 (7; 7 / 0) | holds |
| standing tall (control) | A, B, C | +0.00 (30) | +0.00 (25) | +0.00 (20) | +0.00 (18) | (identical to off) |

- **The turn's pace** (the heading change from tS 1.0, paired, rides standing at that time in both; `lines.md`): at
  tS 1.5 / 2.0 / 2.5, A Compress +0.07° / +3.03° / +13.67°, Crouch −0.05° / +2.91° / −0.90°; **B Compress +0.38° /
  +5.52° / +26.48°, Crouch +0.27° / +4.15° / +13.22°**; C Compress +0.29° / +3.19° / +2.63°, Crouch +0.30° / +3.18° /
  +6.48°.
- The pairs for (a) and (b) are the rides standing at tS 2.5 / 3.0 in both, 7–14 per stance: survivors of both.
- The peak yaw rate over +1.0 to +3.0 s, paired over the 80: A +0.2, B +1.9, C −6.3 deg/s.

### 3.3 Which lines the screening meets

| line | A | B (beside) | C (the control) |
| --- | --- | --- | --- |
| 2. falls no worse | meets (46, 22, 2) | meets (46, 22, 2) | meets (38, 22, 2) |
| 3. no slower turn, no nudge | **fails** in Crouch (`course05` −0.004°, (a) −0.90°) | meets in both stances | **fails** in Compress (`course05` −0.11°, (b) −0.02°) |
| 4(a). steer falls pooled ≤ 33 (off 44) | fails (44) | meets (24) | meets (23) |
| 4(b). the straight swing damped ×2 | fails (identical to off: ×1) | meets (3.6t's twins, ×7.7 / ×4.3) | meets (the same) |

**By §0.6 the full reports due are C's (in any case) and none for A** (it fails line 3). B meets lines 2 and 3, so its
full report runs beside (§0.11), started when C's was done.

## 4. Reported in the steer (`results/steer.md`; Big seeds 1–3)

*The slip: per ride the mean over tS 1.25–2.0 s (at least 30 frames with a lean asked) toward the steer, the median over
rides [5–95 %]; the aim's slip (`reference.x[5]`) and the estimate's (`predicted[5]`) the same way. The bank: the body's
bank toward the steer, peak over tS 1.0–2.0 against the peak lean asked, and at tS 2.0 (medians over rides with ≥ 50
steer frames). The limits over tS 1.0–2.0. Off: 3.6s's off rows for the slips, 3.6t's for `fTq` and `uRawT` (identical to
3.6j's in every shared field).*

| drive | arm | board slip | aim slip | estimate | peak bank / ask / bank at tS 2.0 | ankle at range | twist raw > 100 N·m | feet over the bound | largest feet / bound | falls during / after; after with the design rail at the cap |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Compress | off | −0.78° [−1.98, +2.15] (22) | −2.49° | −0.34° | 30.7° / 50.0° / 24.8° (21) | 13.5 % | 6.9 % | 5.0 % | 2.05 | 12 / 7; 0 |
| Compress | A | −1.01° [−2.40, +2.21] (21) | −0.77° | −0.14° | 41.5° / 50.0° / 26.8° (21) | 13.0 % | 7.0 % | 6.0 % | 1.73 | 12 / 8; 2 |
| Compress | B | −0.90° [−2.50, +1.29] (27) | −0.48° | −0.07° | 39.6° / 50.0° / **40.3°** (26) | 4.2 % | 2.5 % | 3.5 % | 0.79 | 3 / **17**; 5 |
| Compress | C | −0.71° [−2.16, +1.32] (27) | −1.44° | −0.22° | 32.9° / 50.0° / 31.9° (27) | 3.9 % | 2.4 % | 1.6 % | 0.74 | 2 / 10; 5 |
| Crouch | off | −0.60° [−1.41, +2.25] (23) | −2.19° | −0.28° | 33.6° / 50.0° / 27.3° (22) | 14.6 % | 3.7 % | 7.7 % | 5.90 | 12 / 8; 5 |
| Crouch | A | −0.59° [−1.19, +2.35] (23) | −0.72° | −0.14° | 33.6° / 50.0° / 21.8° (21) | 14.5 % | 4.0 % | 7.7 % | 4.04 | 11 / 7; 2 |
| Crouch | B | −0.91° [−2.59, +2.01] (27) | −0.44° | +0.01° | 38.4° / 50.0° / 32.5° (25) | 11.8 % | 3.5 % | 5.8 % | 0.89 | 5 / 13; 7 |
| Crouch | C | −0.70° [−1.91, +2.01] (26) | −1.29° | −0.05° | 35.0° / 50.0° / 34.1° (24) | 11.0 % | 3.4 % | 5.6 % | 0.87 | 6 / 12; 6 |
| standing tall | every arm | −0.73° (26) | −2.44° | −0.14° | 36.4° / 50.0° / 36.1° (26) | 4.5 % | 7.3 % | 4.2 % | 1.00 | 1 / 14; 5 |

- **No arm leans past the lean asked** in the deep stances: the peak bank is 34–42° against the 50° the full stick
  asks (3.6s's `game` leaned 62° standing tall; here standing tall is untouched). **But B is still leaned 40.3° at the
  release in Compress** (tS 2.0), against C's 31.9° and off's 24.8°: the body is furthest over when the stick centres.
- **The board's slip is the water's again:** asking a third (A −0.77°, B −0.48°) the board slips more, not less
  (Compress −1.01° and −0.90° against −0.78°).
- **The slip ratio** from 3.6s's off rows (`results/ratio.md`, deciding nothing): the board's slip over the aim's is
  0.30 standing tall, 0.31–0.41 in Compress and 0.27–0.33 in Crouch (the ratio of the medians, by the two samples); the
  share stays 1/3, as fixed.
- The falls after the steer that come while the design rail is still at the cap: B 5 + 7 of its 30 late Big falls, C 5 + 6
  of 22, A 2 + 2 of 15; the rest come after the rail has dropped (B's median 0.82 s after the drop in Compress).

## 5. The full reports (his address; `stability-report.mjs --mode full --jobs 3 --ride-bundle probe.mjs`)

### 5.1 With no switch (the control, §2)

227 of 227 ride lines identical to `baseline-full.json`, 0 regressions (04:41:13–05:22:32 UTC).

### 5.2 C, the control (`&deepPicture=on&deepScope=stance`; 04:45:38–05:26:30 UTC, 40.8 min, exit 1)

**15 regressed rides (17 lines), 38 improvement lines and 7 other changes** (`results/report-full-C.md`; each ride
described from its own rows in `results/regress-full-C.md`). 118 of 227 ride lines are identical to the baseline: all
110 standing-tall and Snap rides (Big 72, Medium 26, the test wave 12; the mark never comes on) and 8 his-way rides. **Every regression is a ride whose mark is on —
Compress, Crouch or his way — and none falls in the steer itself:**

| ride | why (the standing rule) | what the rows say |
| --- | --- | --- |
| `big:s1:w6:compress:right` | balance fall 4.65 → 4.00 s | falls 2.0 s after the steer, the design rail back at 0°, the capture margin gone at 3.97 s |
| `big:s1:w11:crouch:left` | lasted, now falls at 2.93 s | 0.93 s after the steer; the knees' limit at 0 from 2.38 s |
| `big:s1:w11:compress:right` | lasted, now falls at 4.22 s; lowest 0.242 → 0.000 | 2.22 s after the steer, the margin |
| `big:s2:w6:crouch:right` | lasted, now falls at 4.43 s | 2.43 s after the steer (the knees at 0 at 0.63 s in both) |
| `big:s2:w6:compress:right` | lowest reserve 0.265 → 0.123 | lasts in both; the low comes at tS 1.98, the release, the knees |
| `big:s2:w12:crouch:left` | lowest reserve 0.128 → 0.002 | a wave fall in both, 0.49 s sooner (2.38 against 2.87 s); the margin reaches 0.002 just before it |
| `big:s2:w16:crouch:left` | lowest reserve 0.160 → 0.049 | **the null floor's edge ride**; the grip's low at 3.72 s before a wave fall in both |
| `big:s3:w3:crouch:left` | lasted, now falls at 4.38 s (whitewater) | 2.38 s after the steer, in whitewater |
| `big:s3:w3:compress:left` | lasted, now falls at 3.58 s (whitewater); lowest 0.350 → 0.020 | 1.58 s after the steer, in whitewater |
| `med:s1:w6:hisway`, `med:s2:w11:hisway`, `med:s3:w5:hisway` | lasted, now fall at 4.33, 4.50 s (balance) and 4.52 s (wave) | Medium, his way riding straight (no steer); the margin at 0 at 4.3–4.5 s, where off's grip touched 0 at 4.65–4.80 s and held |
| `tw-ride:compress:straight`, `tw-ride:hisway`, `tw-ride:crouch:straight` | balance falls 4.82 → 1.45, 4.82 → 1.45, 4.50 → 1.50 s | the test wave's placed start, riding straight; beyond recovery at 0.32 s in both (3.6i's note); off rode on to 4.5–4.8 s, C goes over at 1.45–1.50 s |

- **So C's line-1 count is 15 rides.** The 9 Big rides are 3.6t's screening regressions on its deep rides, ride for ride
  (3.6t's 16 less its 2 tall and 5 Snap ones, which C does not touch); the full report adds the 3 Medium his-way rides and
  the 3 test-wave straight rides. That is what his line 1 costs a change that calms the straight ride.
- 38 improvement lines (31 rides by the rule the other way round), almost all deep turns that now last or fall later.

### 5.3 B, beside (`&deepPicture=on&deepScope=stance&slipShare=third`; §0.11)

05:26:38–06:05:23 UTC, 38.7 min, exit 1. **17 regressed rides (22 lines), 34 improvement lines, 6 other changes**
(`results/report-full-B.md`; each ride from its own rows in `results/regress-full-B.md`). Like C's, 118 of 227 ride
lines are identical to the baseline (the same 110 standing-tall and Snap rides and 8 his-way rides), and every
regression is a marked ride.

| ride | why (the standing rule) | what the rows say |
| --- | --- | --- |
| `big:s1:w6:compress:right` | balance fall 4.65 → 2.58 s | 0.58 s after the steer; the body at 52° in the steer (50° asked); the knees at 0 at tS 1.98 |
| `big:s1:w11:crouch:left` | lasted, now falls at 2.92 s | 0.92 s after the steer; 42°; the knees at 0 at 2.37 s (C's too, falling at 2.93 s) |
| `big:s1:w11:crouch:right` | balance fall 4.68 → 3.43 s | 1.43 s after the steer; 52°; the knees at 0 at 2.08 s |
| `big:s1:w11:compress:left` | balance fall 3.77 → 2.67 s | 0.67 s after the steer; 51°; the knees at 0 at 2.03 s |
| `big:s1:w11:compress:right` | lasted, now falls at 3.35 s; lowest 0.242 → 0.000 | 1.35 s after the steer; 50°; the knees at 0 at 2.02 s |
| `big:s2:w6:crouch:right` | lasted, now falls at 3.93 s | 1.93 s after the steer; 44° (the knees at 0 at 0.63 s in both, as C's) |
| `big:s2:w6:compress:right` | lasted, now falls at 2.60 s; lowest 0.265 → 0.000 | 0.60 s after the steer; 53°; the knees at 0 at 2.23 s |
| `big:s2:w15:compress:left` | balance fall 2.55 → 1.77 s | **in the steer**, the design rail at the cap; the margin at 0.025 at 1.75 s |
| `big:s2:w15:compress:right` | lasted, now falls at 4.15 s; lowest 0.187 → 0.000 | 2.15 s after the steer; 46°; the knees at 0 at 2.20 s |
| `big:s3:w3:crouch:left`, `big:s3:w3:compress:left` | lasted, now fall at 4.25 and 3.45 s (whitewater); lowest 0.236 → 0.030, 0.350 → 0.019 | in whitewater, as C's (4.38 and 3.58 s) |
| `med:s1:w6:hisway`, `med:s2:w11:hisway`, `med:s3:w5:hisway` | lasted, now fall at 4.33, 4.50, 4.52 s | C's, frame for frame (straight: no lean, so the share never acts) |
| `tw-ride:compress:straight`, `tw-ride:hisway`, `tw-ride:crouch:straight` | balance falls 4.82 → 1.45, 4.82 → 1.45, 4.50 → 1.50 s | C's, the same |

- **B against C:** B has 4 regressions C has not (`big:s1:w11:crouch:right`, `big:s1:w11:compress:left`,
  `big:s2:w15:compress:left`, `big:s2:w15:compress:right`) and lacks 2 of C's (`big:s2:w12:crouch:left` and the null
  floor's edge ride `big:s2:w16:crouch:left`); 11 are common.
- **What B's own regressions have in common:** of the 8 Big deep turns that fall after the steer, on 5 the body reaches
  the lean asked in the steer (50–53° against 50°; the other 3 at 42–46°, where the bench's median peak is 40°), and on 7
  the knees' reserve is at 0 at tS 1.98–2.37, the release; the fall follows 0.6–2.2 s later. The faster turn leans the
  body further, and the legs have nothing left when the stick centres.
- 34 improvement lines (29 rides by the rule the other way round), almost all deep turns that now last or fall later.

### 5.4 None for A

A fails line 3 in the screening (§3.3), so by §0.6 it gets no full report. Its screening counts 8 regressions against
the baseline and 25 against off.

## 6. Which line each arm meets, and the rule

| line | A (`&slipShare=third`) | B (both; beside, §0.11) | C (the control) |
| --- | --- | --- | --- |
| the model screen (§0.3) | goes | **does not go** (rule 2, today's picture) | goes as the control (would not go by rule 2) |
| 1. at most 1 regression (full report) | not run (fails 3) | **fails: 17 rides** (beside) | **fails: 15 rides** |
| 2. falls no worse | meets (46, 22, 2) | meets (46, 22, 2) | meets (38, 22, 2) |
| 3. no slower turn, no nudge | **fails** in Crouch (−0.004°, −0.90°) | meets in both | **fails** in Compress (−0.11°, −0.02°) |
| 4. better where he feels | fails ((a) 44; (b) ×1) | meets ((a) 24; (b) ×7.7 / ×4.3) | meets ((a) 23; (b) ×7.7 / ×4.3) |
| 5. his ride | — | — | — |

**By the brief's rule nothing is served.** No arm passes, and no arm in the game meets lines 1–3: A and C fail line 3,
and C fails line 1 by 15 rides. B is beside (it did not pass the registered screen), so it is never "the closest arm";
it is the only configuration that meets lines 2, 3 and 4, and its full report counts 17 regressed rides, so it would fail line 1 even if it had passed the screen.

## 7. My predictions (§0.7) against the results

| # | predicted | found |
| --- | --- | --- |
| 1 | the controls hold | **right**: quick 26 of 26, full 227 of 227, the byte check, every print-back |
| 2 | the screen: A's loop is off's, B's is C's; A goes (p 0.9), B goes (p 0.75); A's slip 1.0–4.0°, twist feed-forward about 4–22 N·m, the yaw's and the upper body's rows giving | A, the identities and the aim **right** (−1.0 to −3.8°, 5.5–22.0 N·m, rows 4 and 7); **B did not go** (on today's picture the deep designs over-lean, as C's do); not foreseen: the deep design's own aim at rail 0 has the slip of the other sign |
| 3 | the identities (p 0.85 each) | **right**, once the mark's own read-out is left out (amendment 3): every one holds, `release0` 36 of 36 |
| 4 | C reproduces 3.6t: bench 38, `release0` 22, straight 2, line 3 fails in Compress, 4(a) 23, 9 screening regressions | **right** in every number (frame-identical) |
| 5 | A: bench 43–48, `release0` 19–24, Compress +8 to +14° by tS 2.5, Crouch −2 to +3°, `course05` within ±0.6°, P(line 3) 0.35, 4(a) fails, the peak lean 36–42° | **right**: 46, 22, +13.7°, −0.9°, +0.17° / −0.004°, line 3 fails in Crouch, 4(a) 44, peak 41.5° |
| 6 | B: bench 34–44, `release0` 19–25, line 3 at risk on `course05`, +5 to +15° by tS 2.5, P(line 3) 0.35, 4(a) 20–30 | bench **46, just above the range**; `release0` 22; line 3 **met** (+0.13° / +0.70° at +0.5 s); **+26.5° / +13.2° by tS 2.5, far above the range**; 4(a) 24 |
| 7 | full reports: C 8–20 regressions; A or B 6–30; P(line 1) 0.03 | C 15; B 17 (beside) — inside the range; line 1 fails for both — **right** |
| 8 | the board's slip −0.8 to −1.1° under A and B; the ankle at its range near 4 % under B and C, 13 % under A; the ratio 0.27–0.41 | **right**: −1.01° / −0.90° (Compress), 4.2 % / 3.9 % / 13.0 %, the ratio 0.27–0.41 |

## 8. For Vicente

- You said the turn in Compress and Crouch is too slow. This round changed only Compress and Crouch. **Standing tall
  and Snap ride exactly as in your game now** (the bots' rides are the same, frame for frame).
- **Part 1, the calm balance from last round (we call it C here).** Riding straight in Compress or Crouch, the board's
  wobble dies out fast, as before. Fewer deep turns fall during the turn (8 of 80 bot turns, today 29). The turn is
  about as fast as today.
- **Part 2, a smaller slide in the aim.** The balance aims for the board to slide sideways about three times more than
  the board really slides. Now it aims for a third.
- **Both parts together (B):** in Compress the board comes round **26° further** by 1.5 s into the turn, and in Crouch
  **13° further**. The start of the turn is not slower. There is no nudge in the middle of the turn. Few bots fall
  during the turn (8 of 80).
- **But more bots fall just after you let go of the stick:** 38 of 80, against 30 with the calm balance alone and 18
  today. When the stick centres, the body is still leaned about 40° in Compress (today about 25°).
- **Part 2 alone, on today's balance (A):** Compress turns 14° further; Crouch turns the same. The falls are as today.
- **The full test** (all 227 bot rides): the calm balance alone makes 15 rides worse. Both parts together make 17 rides worse. Your rule is at most
  1.
- **Our computer test before the game said no to B** (on the old board model it leans too far). The game said the
  opposite. We rode B anyway, beside, so you can see it, but by the rules it cannot be served.
- **So nothing is ready for you to ride.** Nothing changed in your game: all switches are off by default.

## 9. Findings for the coordinator

1. **The calm entry and the slip share work together.** On today's picture the share alone turns Compress +13.7° by
   tS 2.5 and Crouch −0.9°; on the calm entry it turns them **+26.5° (14 pairs, 14 up) and +13.2° (9 pairs, 8 up)**, with
   `course05` +0.13° / +0.70°, `course10` +4.9° / +2.6°, and the steer's falls kept at the calm entry's 8 of 80. It is
   the only configuration of 3.6s, 3.6t and 3.6u to meet lines 2, 3 and 4 together in a screening.
2. **The cost is the release, again (3.6p, 3.6t).** B keeps the body leaned at the release (Compress 40.3° at tS 2.0
   against C's 31.9° and off's 24.8°); of C's 16 bench rides that last, 8 fall after the steer under B, 6 of them with the
   body 40–55° over at tS 2.0 against C's 23–42°. Bench falls after the steer 38 against 30.
3. **The screen's registered rule screened out the round's best arm.** On today's picture the deep designs over-lean
   in the bench (peak 82° at Compress 8 m/s for B, 73° for C) and do not settle; on the deep picture (their own model)
   they settle where off does not. In the game they do better than off. For the deep designs today's picture is the
   wrong board (3.6r validated R1 riding straight, 3.6t confirmed it in the game). My registration added today's picture
   to B's rule beyond the brief's tool (3.6s's `run` closes an arm on its own model), and the rule as registered stands.
4. **No over-lean past the ask in the deep stances** (peaks 34–42° against 50°), unlike 3.6s's `game` standing tall
   (62°): scoping the share to the mark removed 3.6s's tall regressions entirely (the tall rides are identical to off).
5. **The board's slip is the water's** (3.6s's finding, confirmed): asked a third, the board slips more (Compress
   −1.01° under A, −0.90° under B, against −0.78°). **The ratio** board / aim from 3.6s's off rows is 0.30 / 0.31–0.41 /
   0.27–0.33 (tall / Compress / Crouch), so a third is the board's share, as the review said.
6. **The deep design's own steady turn at rail 0 aims the slip of the other sign** (+3.1 to +5.0° inward at 6–8 m/s on
   the model), so under B the share acts on an inward slip whenever the design rail is below the cap. In the steer the
   rail sits at the cap (3.6t's review), where the aim is outward (−1.7 to −3.6°); the game does not show which part of
   B's gain comes from which.
7. **C's full report is the price of the calm straight ride: 15 rides** (9 Big deep rides as 3.6t's, 3 Medium his-way
   straight rides falling at 4.3–4.5 s, 3 test-wave placed straight starts falling at 1.45–1.50 s instead of 4.5–4.8 s).
   None falls in the steer. **B's, beside, is 17 rides:** C's 6 straight ones, 7 of C's 9 Big ones, and 4 more deep turns
   that the faster turn loses at the release (on 7 of its 8 late Big falls the knees' reserve is at 0 at tS 1.98–2.37).
   His line 1 is out of reach of either; the gap is the calm straight ride's 15.
8. **Amendments.** 1 fixed the runner's count (the shells carrying the string). 2 put the switch-off full report before
   the screening's read, as the brief's Q5 says. 3 left the mark's read-out `eOn` out of the identity reader, after its
   registered counts were read (reported beside); the `f` rows were identical.

## 10. The edits How the Surfer Moves needs (for the coordinator, on `claude/ride-everything`; not made here)

1. **The chain, the balance step (`PredictiveController`, `blend`, `tick`):** add the switches `?deepScope=stance` (with
   `?deepPicture=on`) and `?slipShare=third` (3.6u), off by default, pinned off online: the controller's eighth argument
   `CalmTurn` (`predictiveBalance.ts`): `deep`, the deep picture's weights, blended only while 3.6i's entry mark is on
   (his weights as they ship off it; the estimate carried over at the mark's edges); `slipShare` = `SLIP_SHARE_THIRD`,
   under the mark with a lean asked, 3.6s's `steadyTurnHeld` with the yaw rate held and the slip at a third.
   `AttachedRider` keeps the mark when either is asked; the route is `PhysicalMode.calmTurnSwitches`. This branch also
   carries 3.6s's `steadyTurnHeld`, `SlipAim` and `?slipAim`, ported verbatim.
2. **The measured problems:** add that the slip share on the calm entry turns Compress 26.5° and Crouch 13.2° further by
   tS 2.5 (Big seeds 1–3, paired, 14 and 9 rides), no slower at +0.5 s and with the steer's falls at 8 of 80, but that
   8 of the calm entry's 16 lasting deep turns then fall after the steer, the body still 40° over at the release in
   Compress; and that on today's picture the share turns Compress +13.7° and Crouch −0.9°.
3. **The aim's slip:** the page's version-11 correction ("about a third") is measured again: the board's slip over the
   aim's in the steer is 0.30 / 0.31–0.41 / 0.27–0.33 (tall / Compress / Crouch; 3.6s's off rows, two samples); under a
   third of the aim the board slips more, not less (Compress −1.01° / −0.90° against −0.78°).
4. **The options:** add "3.6u, the turn on a calm entry: C (3.6t's picture under the entry mark only) leaves standing
   tall and Snap identical to today and costs 15 regressions in the full report; B (C with the aim's slip at a third)
   meets lines 2–4 in the screening, beside, 17 regressions in its full report; A (the slip share alone) fails line 3 in Crouch; nothing
   served".
5. **The model screen** (if the page names it): closed on today's picture, the deep designs over-lean (82° at Compress
   8 m/s) where the game shows them better than today; their board is the deep picture.
6. **The "Updated" line:** add 3.6u's result with this branch's head.
7. **Line numbers**, if this branch is merged: here `steadyTurn` is at `predictiveBalance.ts:1631`, `steadyTurnHeld`
   `:1668`, `CalmTurn` `:1744`, `PredictiveController` `:1857`, `blend()` `:1986`, `tick()` `:2069`;
   `AttachedRider.predictiveBank()` `:4103`, the mark `:4179`. The page quotes its base's (`:1561`, `:1776`, `:1854`,
   `:3956`).

No number the page quotes for the shipped game changes: every switch is off, and the switch-off reports are identical to
the baselines.

## 11. What I could not settle

- **Which part of B's gain comes from the calm entry and which from the share's sign.** At rail 0 the deep design aims
  an inward slip; at the cap an outward one. A run with the share only at the cap would separate them; it is a new
  registration.
- **Whether B's late falls are the release's own** (the body carried on, 3.6p) or come from the share's twist
  feed-forward still acting as the lean eases (the mark stays on until the lean is gone). The rows show the deeper lean
  at tS 2.0; a release diagnostic would separate them.
- **B's twins were not run:** its straight rides are 3.6t's frame for frame, so its swing is 3.6t's by construction.

## 12. Where everything is

- **The switches:** `src/physics/predictiveBalance.ts` (`CalmTurn`, `SLIP_SHARE_THIRD`, the `'deep'` slot in `blend`, the
  slip share in `tick`; and 3.6s's `steadyTurnHeld`, `SlipAim`), `AttachedRider.ts`, `RideSession.ts`,
  `SurfZoneSimulation.ts`, `SurfZoneRunner.ts`, `PhysicalMode.ts` (`calmTurnSwitches`; 3.6s's `slipAimSwitch`), `main.ts`,
  `scripts/stability-ride.ts`; the tests in `predictiveBalance.test.ts` (`the turn on a calm entry`, 3.6s's `the slip the
  board makes`) and `PhysicalMode.test.ts`.
- **This folder:** `probe.ts`, `twin-probe.ts` (built, not run), `run.py`, `measure.sh`, `read.sh`, `ident.py`,
  `ident2.sh`, `lines.py`, `steer.py`, `ratio.py`, `regress.py`, `tools/model.ts`; `results/` (the screen, the controls,
  the screening, the identities, the steer, the ratio, the full reports and their regressions); `runs/rides-<A|B|C>.jsonl`
  (every screening ride's label).
- **Raw rows** (`<scratch>` = `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad`):
  `<scratch>/36u/scr/<A|B|C>/` (the probe's rows, `rides.jsonl`, `tw/`), `<scratch>/36u/full/<off|C|B>/`,
  `<scratch>/36u/quick/`, `<scratch>/36u/byte/`, `<scratch>/36u/model/`, `<scratch>/36u/bin/` (bundles, `sha1.txt`),
  `<scratch>/36u/tree/` (the read-only tree for the model screen).

## 13. The coordinator's review (Claude Opus 5.5, 2026-11-29, about 06:20 UTC)

*Checked with my own code: `<scratch>/review36u/lines36u.py` (output `lines36u.out`), on my own `--reuse` measurement of the probe's rows (`<scratch>/review36u/m/`, my build of `stability-report.ts`, which is unchanged on this branch). Off is 3.6j's off rows, as in 3.6t's review.*

### Confirmed

- **The labels.** My measurement of the screening rows equals `runs/rides-<A|B|C>.jsonl` on all 260 rides of each arm.
- **The controls.**
  - The switch-off full report is 227 of 227 identical to `baseline-full.json`, with 0 regressions, by my replica of `compare()`.
  - `tsc -b` is clean, and the three named test files pass (183 tests). The gain lock's files are untouched.
  - The switches are pinned off online (`main.ts`) and carried in `RIDER_KEYS`. Under the mark, the tick holds the shipped yaw rate and a third of the shipped slip, as registered.
- **Line 2:** the bench 46 / 46 / 38 (A / B / C) against 47; `release0` 22; straight 2. During and after the steer: A 27 / 19, B 8 / 38, C 8 / 30, against off's 29 / 18.
- **Line 4(a):** 44 / 24 / 23, against off's 44 and the line's 33.
- **Line 3,** as §3.2.
  - **B, Compress:** +0.13° at +0.5 s (se 1.15); the heading from +1.0 to +2.5 s +26.5° (14 pairs, 14 up; se 5.9).
  - **B, Crouch:** +0.70° (se 1.26); +13.2° (9 pairs, 8 up; se 5.1).
  - A fails in Crouch by −0.004° (se 0.05). C fails in Compress by −0.11° (se 1.14).
- **The full reports.** C: 15 rides (17 lines), with 38 improvements. B: 17 rides (22 lines), with 34 improvements. They share 13; B adds the four rides §5.3 names and drops two.
- **The release.**
  - Of C's 16 bench rides that last, 8 fall after the steer under B. On 6 of them the body is 40–55° over at tS 2.0.
  - On B's 8 late Big regressions in the full report, the knees' reserve reaches 0 in tS 1.98–2.37 on 7.

### Added by the coordinator

1. **B goes over into the turn after the stick centres.**
   - §4's "no arm leans past the lean asked" holds during the steer only (tS 1.0–2.0). There, B's median peak is 40.3° in Compress and 38.3° in Crouch.
   - In the 0.6 s after the release, B's body keeps going in. Over the rides still standing at tS 2.6, its median peak bank is 47.9° in Compress (7 of 17 past 50°), against C's 32.1° and off's 24.3°.
   - 21 of B's 30 late Big bench falls reach 49.5° or more before the fall; 6 reach the 70° cap.
   - The knees' reserve reaches 0 near the release (tS 1.9–2.4) on 10 of the 30.
   - This is Vicente's "he goes over into the turn" (3.6i), now larger.
2. **On his way, C is the better ride, and B is not.**
   - `hisway` on Big: off 19 falls (12 during the steer, 7 after), 5 lasting; C 12 (2 / 10), 11 lasting; B 20 (3 / 17), 3 lasting.
   - So, on the drive closest to his, B trades the falls during the steer for falls after it.
3. **The model screen's stop is my brief's as much as the registration's.**
   - My Q4 listed today's picture among the screen's pictures without excluding the deep designs. Yet 3.6r and 3.6t had already shown that today's picture is the wrong board for them riding straight.
   - C rides well in the game, and it fails the same rule at 12 points. So the screen could not have admitted any deep design.
   - This does not change the verdict: B fails line 1.
4. **The two line-3 misses are noise.** A's −0.004° in Crouch and C's −0.11° in Compress are each about a tenth of their standard error. As registered, they fail.
5. **What his line 1 costs a calm straight ride: C's 15.**
   - Six are straight rides already at the edge with the switch off:
     - The test wave's three placed starts reach a reserve of 0 at 0.32 s in both builds. Under C they fall at 1.45–1.50 s instead of 4.5–4.8 s.
     - The three Medium `hisway` rides fall 0.15–0.47 s before the moment the baseline's own reserve reaches 0.
   - Nine are Big deep turns, the same as 3.6t's.
6. **The bench holds a full stick for exactly 1 s.** A turn that comes round 26° further in that time over-rotates under the same stick. A rider steering B would centre sooner, at a smaller lean. Whether B is better at a matched turn has not been measured.

### Verdict

**Nothing passes and nothing is served by the brief's rule:** no arm meets lines 1–3.
- **B** meets lines 2, 3 and 4 in the screening, after a screen I briefed badly. It fails line 1 with 17 rides.
- **C** meets lines 2 and 4. It fails line 1 with 15 rides, and line 3 by noise.
- **A** meets line 2 only.

### The coordinator's call, under rule 8

- **Vicente is offered B and C for a feel ride,** labelled as not passing. C replaces the earlier 3.6t offer: it is 3.6t with standing tall and Snap as today.
- **Next round, 3.6w: the same turn with less stick.** Bench rides with shorter full-stick steers for off, B and C, read at a matched turn. It is probe-only.

— Claude (*coordinator, surfer track*), 2026-11-29
