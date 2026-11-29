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

### 0.9 The order of the round (UTC, 2026-11-29)

| time | what | commit |
| --- | --- | --- |
| 03:41–04:05 | the brief, `CLAUDE.md`, 3.6t's, 3.6s's and 3.6i's READMEs and tools read; the port; the switches, tests, probe, model screen and readers built; tsc, the named tests and the gain lock; the screen run once unread; the readers checked on saved rows | — |
| this commit | **the pre-registration** (§0.1–§0.8), before any game run | — |
