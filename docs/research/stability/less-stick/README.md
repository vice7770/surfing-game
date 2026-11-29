# 3.6w: the same turn with less stick, and B's release

*Surfer-track builder, Claude Opus 5.5, high effort, 2026-11-29. Branch `claude/less-stick`, from `fab45810`
(`claude/calm-turn` `7ec3d48f` plus the brief). `BRIEF.md` in this folder is the work order and the authority for scope,
the arms and the lines. The owner's words: "The turn is too slow in Compress and Crouch"; "still falls As I steer"; he goes
over into the turn (3.6i).*

## 0. Pre-registration (written and committed before any game run of this round)

**What had been read.** The brief; `CLAUDE.md`; 3.6u's README §0–§13 with the coordinator's review §13; 3.6u's `probe.ts`,
`run.py`, `measure.sh`, `read.sh`, `ident.py`, `ident2.sh`, `lines.py`, `steer.py`, `tools/model.ts` and its launch scripts
in `<scratch>/36u/`; 3.6t's `screen.py`; 3.6j's `line4.py`; the coordinator's 3.6u reader (`<scratch>/review36u/lines36u.py`,
its release section, to read the release the same way); the controller's `tick` (the slip share, the mark), `CalmTurn`,
`AttachedRider.predictiveBank` (the mark and the tick's call), the lean's easing (`prepareBank`: `leanAsked` eased at
`REFERENCE_TIME`, at most `LEAN_IN_RATE` = 1.4 rad/s), `STEER_DEADBAND` (0.05) and its uses; `stability-report.ts`'s
`measure` (the cause rule does not read the steer's length); 3.6l's `askSeries` (the harness's stick).

**What had been run before this commit.** `npx tsc -b` (clean); the named tests (§0.5); the gain lock; the model screen,
bundled and run once with its output discarded unread (exit 0, 8 s); my Part 1 reader `part1.py` on 3.6j's off and 3.6u's
B and C rows at L = 1.0 (it reproduces 3.6u's paired heading by tS 2.5, B Compress +26.48° ± 6.11 (14; 14 / 0), Crouch
+13.22° ± 5.41 (9; 8 / 1), C Compress +2.63°; the coordinator's release medians, B Compress 47.9° (17 rides, 7 at
49.5° or more), C 32.1°, off 24.3°; the Big bench falls, off 39 (0 / 24 / 15), C 30 (0 / 8 / 22), B 38 (0 / 8 / 30), and his
way 19 / 12 / 20); the Part 2 readers (3.6t's `screen.py`, 3.6j's `line4.py`, 3.6u's `lines.py`, `steer.py`, `ident.py`) on
saved rows, to check that they execute. **No game process of this round has run, and no model-screen number has been
read.** The 3.6u numbers above are the brief's and the review's, already published.

### 0.1 The switch (`src`, the round's one change; frozen from this commit unless a dated amendment fixes a bug)

- **The route.** `?slipEnd=release` → `PhysicalMode.calmTurnSwitches` (through `devParam`, only `release`; anything else,
  off) → `SurfZoneConfig.slipEnd` → `SurfZoneRunner` → `RideSessionOptions.slipEnd` → `AttachedRiderOptions.slipEnd` →
  `CalmTurn.slipEnd = 'release'`, **only together with `slipShare: 'third'`** (alone it builds nothing: no `CalmTurn`, no
  mark). Off by default; pinned off online (`main.ts`'s overrides, `slipEnd: undefined`); `scripts/stability-ride.ts`'s
  `RIDER_KEYS` carries it. The deep picture's scope (the mark) is unchanged.
- **The stick held.** On every control tick `AttachedRider.predictiveBank` hands the controller `stickHeld = |steer| >
  STEER_DEADBAND` (0.05; the rider's own `steer`, the stick as the session hands it; 3.6p's test) as `tick`'s new
  thirteenth argument (default `true`), on the marked rider's call only. With `slipEnd` unset the controller never reads
  it, so **with the switch unset the build rides as 3.6u's, bit for bit** (a unit test checks the controller; §0.5's
  identities check the game).
- **The construction.** In `tick`: `calmSlip = slipShare set && entryOn && (slipEnd !== 'release' || stickHeld)`. So while
  the stick is held past the deadband, B′ is B: the 'tan' steady turn with the yaw rate held at the shipped one and the slip
  at a third (3.6u). **On the first control tick on which the stick is at or inside the deadband, the aim is the shipped
  steady turn — in that one tick, not eased** — on that tick's design (the deep one while the mark is on) at the lean
  asked then (the eased lean, which falls at most 1.4 rad/s): the aim's slip goes from a third of the steady turn's to all
  of it, and its feed-forward (the twist's and the ankle's) to the shipped steady turn's, in one step. If the stick is held
  again (a reversal) the share acts again. A lean asked by the hand with the stick centred gets the shipped aim.
- **Why in one tick.** (1) The brief's words: once the stick centres, "the shipped steady turn returns". (2) The cost to
  stop is in the 0.6 s after the release (3.6u: B's median peak bank there 47.9° in Compress); 3.6s found that the aim's
  fuller slip brakes the lean, and an eased return would keep most of B's aim through exactly that window. (3) The stick
  itself steps at the release in the bench, and the size of the steady turn already follows the eased lean, so the
  reference's size falls smoothly after the step. (4) 3.6u's mark steps its designs at its edges the same way. **The cost**
  is a step in the reference at the release, so a step in the commands there; it is reported (§0.6, beside: the commands'
  step across the release, B′ against B).
- **A read-only field** for the probes: `PredictiveController.slipOn`, whether the share acted on the last tick.
- **What B′ is:** `&deepPicture=on&deepScope=stance&slipShare=third&slipEnd=release` at his address with
  `&cueLater=on&plantFloor=6`. Frame for frame it is B until the first control tick after the stick centres (§0.5 checks
  it). **Not changed:** the mark, the deep designs, the gains, the filter, the 0.1 s line, his weights, the stick, every
  bound and clamp; no motor; no new authority (the two commands go through the shipped clamps).

### 0.2 Part 1: the matched turn (probe-only)

- **The drives** (this round's probe only; `scripts/stability-ride.ts`'s scripts and the stability report are unchanged):
  the bench's `compress:left|right`, `crouch:left|right` and `hisway:left|right` with the full stick held **L = 1.0 s**
  (the plain names, the bench's), **0.75 s** and **0.5 s** (`<drive>@0.75:<side>`, `<drive>@0.5:<side>`), from tS 1.0
  (tS = s after the first standing frame); everything else as the bench (C_AT 0.2, HOLD 5, the stick a step, ±1). The
  probe's `stanceInput` holds the stick while `TURN_AT ≤ tS < TURN_AT + L`. Plus `twin` (the report's wave rule).
- **The builds** at his address with `&cueLater=on&plantFloor=6`: **off**; **C** `&deepPicture=on&deepScope=stance`;
  **B** `…&slipShare=third`; **B′** `…&slipShare=third&slipEnd=release`.
- **The rides:** Canyon Big (Hs 2.4 m, Tp 14 s), organic seeds 1–3, `PERIODS=12`, all 19 scripts in one process per arm
  and seed (riders read the water and never push it): the bench 72 rides and his way 36 per arm and length. Labels by the
  report's own `measure` (`--reuse --only big`).
- **The identity control** (read before any Part 1 number): at L = 1.0 this round's off rows against 3.6j's off rows, C's
  against 3.6u's C, B's against 3.6u's B — the six drives, every ride, with `ident.py` (the `stand` and `f` rows and every
  shared `o` field equal, frame for frame) — must be identical on every ride. B′'s L = 1.0 rows here against its screening
  rows, the same. Beside: B′ against B at every length, the first differing frame (expected at or after tS 1.0 + L).
- **The read** (`part1.py`, registered with this commit, before any row of any length is read):
  - **The turn:** per ride, the heading change toward the steer (`hdg`, the board's orientation, world frame) from tS 1.0
    to 2.5, paired with off's L = 1.0 ride of the same stance and side on the same wave (rides standing at 2.5 in both);
    and the largest change in tS 1.0…3.0, paired (rides standing at 3.0 in both). "Toward the steer" by line4.py's rule
    (the sign of off's L = 1.0 lean asked at tS 1.5). Reported: the paired median, the mean ± its standard error, n, up /
    down, and the two unpaired medians, for the bench pooled, Compress, Crouch and his way.
  - **The falls:** balance falls by the report's cause rule — before the steer (< 1.0), during it [1.0, 1.0 + L), after
    it (≥ 1.0 + L) — and the rides that last, per arm and length, for the bench (72) and his way (36); whitewater and wave
    falls beside.
  - **The release:** the body's bank toward the steer (`bank`; the sign of the ride's own lean asked at its steer's middle
    frame) at tS 1.0 + L and its peak over [1.0 + L, 1.6 + L], on rides standing at 1.6 + L: medians per stance, and how
    many reach 49.5°.
  - **The curve:** per arm, over the three lengths, the bench's paired median heading change at tS 2.5 against its balance
    falls (during / after), his way's falls beside.
  - **Beside:** the commands' step across the release (§0.1's cost) and, from `sOn`, how many frames with a lean asked
    and the stick centred have the share acting (B′: 0 expected; B: many).
- **The decision, for B, C and B′** (`part1.py`):
  - **L\*** = the shortest of 0.5, 0.75, 1.0 s at which the arm's **paired median heading change at tS 2.5 over the bench**
    (Compress and Crouch pooled) **is ≥ 0** (its turn at least off's at L = 1.0). The per-stance medians are reported beside
    and decide nothing.
  - **"Better at a matched turn"**: at L\*, the arm's bench balance falls (72) **<** off's at L = 1.0, its falls after the
    steer (≥ 1.0 + L\*) **≤** off's (≥ 2.0), and its his-way balance falls (36) **≤** off's.
  - **"Worse at a matched turn"**: at L\*, its bench balance falls **>** off's at L = 1.0.
  - **Otherwise "level"**; the counts are reported beside the call. If no length reaches off's turn: **"no matched turn"**
    (slower at every length), with the L = 1.0 counts beside.

### 0.3 The model screen (Part 2; `tools/model.ts`; it screens only)

- **The harness:** 3.6u's: 3.6l's `lib.ts` and 3.6q's `design/m.ts`, read-only from `2561e363` in a tree under
  `<scratch>/36w/tree` with this branch's `src` symlinked in. The controllers are this branch's `PredictiveController`
  itself with the arm's `CalmTurn`, called as `predictiveBank` calls it on his address, the mark on in the deep stances
  (Compress 0.30 m, the tuck 0.45 m), off standing tall; B′ handed the harness's stick (1 for the bench's ticks 0–59, then
  0) as `stickHeld = |steer| > 0.05`. Arms: off, B, B′, C. Points: tall 0, Compress 0.30, the tuck 0.45 m × 6, 7, 8, 9.5 m/s.
- **The pictures** (the brief: each design on its own picture; today's picture is not used for the deep designs): **3.6t's
  deep picture** (R1 at rail 0, fading to today's by the 12° cap) at rail 0 and the cap (the loop) and at rail 0 and the
  schedule's rail (the bench), and **3.6n's R1 at rail 0** (the loop and the bench). Off is also closed on its own picture
  (today's), beside, deciding nothing.
- **Reported:** the loop's least ζ and largest |z| with the 0.1 s line; with the bench's ask the lean at +0.5 s, the
  heading at +1.0, +1.5, +2.5 s, the bank at the release (tick 60) and its peak over ticks 60–96 (the 0.6 s after), the
  state's size at 8–10 s, the peak |bank|, the clamp ticks; the checks (`runOn` on the own picture is `run`; B′'s loop is
  B's; B′'s commands are B's over ticks 0–59; standing tall every arm is off).
- **B′ goes to the game if both hold** (3.6u's rules 1 and 2 on the arm's own picture):
  1. **Stable:** every |z| < 1 on the deep picture at rail 0 and at the cap and on R1 at rail 0, at every point where
     off's loop on that picture has every |z| < 1 (off's own unstable points are reported and stop nothing).
  2. **No run-away:** with the bench's ask on the deep picture (rail 0 and the schedule's rail) and on R1 at rail 0, the
     state's size over 8–10 s ≤ 0.01 rad and the peak |bank| ≤ 70°, in every run where off does both on that picture.
- B and C are reported beside by the same rules. **If B′ does not pass,** it is run in the game beside, deciding nothing
  (as 3.6u's B), never "an arm that passes" or "the closest arm"; Part 1 runs B′ in any case (the brief).

### 0.4 The game runs

- **Bundles** from this commit into `<scratch>/36w/bin/` (`npx rolldown <file>.ts -o <out>.mjs --format esm --platform
  node`): this folder's `probe.ts`; `scripts/stability-ride.ts` and `scripts/stability-report.ts`; the byte check's
  `scripts/m1-cpu-bench.ts` with the prelude `globalThis.location = { search: '?canyonWaves=true' };` in
  `<scratch>/36w/byte/bench.mjs`. Their sha1 in `results/bundles-sha1.txt`.
- **The launcher** (`jobs.sh`, from a file so its shell does not carry the process string): the runner (`run.py`) with the
  queue **B′'s screening first** (3.6u's screening set: Big seeds 1–3 with `compress|crouch:left|right`,
  `hisway:left|right`, `release0:left|right`, `compress|crouch:straight`, `none:left|right`, `snap:left|right`, `twin`;
  and the test wave's eight deep turns), **then Part 1's B′, B, C and off**; and the controls: the quick report with no
  switch (`--jobs 3`) and the byte check together, then the switch-off full report (`--jobs 3`). A full report with an arm
  runs by `full.sh`.
- **Machine:** at most **4** game processes of this round at once, counted machine-wide (`node --max-old-space-size=` with
  `/36w/` in the command: the runner's, the reports' rides and the byte check); a new one only while fewer than 8 run
  machine-wide (any builder's). The runner's own cap is read from `<scratch>/36w/own` on every pass (0 while the quick
  report and the byte check run, 1 while a report holds three, 4 otherwise), and a report starts only once this round's
  count is at most 1 and the machine's at most 5. Raw rows in `<scratch>/36w/`.
- **The order:** this commit; the bundles; the model screen run and read (§1) before the launcher starts; the launcher;
  Part 1's identity control, then Part 1's read; the controls (§0.5), then the screening's identities and lines; then
  B′'s full report if due (§0.6).

### 0.5 The controls and the identities

- **With every switch off** (before any screening number is read; the brief's Q3): the quick report (`--mode quick --jobs 3`)
  **26 of 26 ride lines identical** to `baseline-quick.json`; the full report (`--mode full --jobs 3`) **227 of 227**
  identical to `baseline-full.json`; the Canyon byte check (`m1-cpu-bench`, prelude `?canyonWaves=true`, `--spot canyon
  --steps 3600`, a fresh state file) at snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`; `npx tsc -b` clean; the gain
  lock `npx vitest run src/physics/stabilityGains` 5 of 5 with its file untouched (`git diff 7ec3d48f --
  src/physics/stabilityGains.test.ts` empty); the named tests: `npx vitest run src/physics/predictiveBalance.test.ts -t
  'calm entry|slip the board'` (8 of 8, 3.6u's 7 and this round's `slipEnd`), `npx vitest run src/game/PhysicalMode.test.ts
  -t 'deepScope|slipAim|deepPicture|slipEnd'` (4 of 4), `npx vitest run src/physics/stabilityGains src/physics/refitPicture
  src/physics/measuredPicture` (12 of 12). Every probe and report process prints its switches back as asked.
- **B′'s straight rides frame-identical to B's** (`ident.py`, `compress|crouch:straight`, Big seeds 1–3: 36 of 36 against
  3.6u's B rows); B′'s standing-tall and Snap rides against off's (36 and 36, `eOn` left out, 3.6u amendment 3); beside,
  B′ against B on the deep turns, his way, `release0` and the test wave: the first differing frame (expected at or after
  tS 2.0, the release).
- **Line 4(b) by the identity:** if B′'s straight rides are B's, they are 3.6t's (3.6u §2), so their closed twins are
  3.6t's (Prony ζ 7.7× and 4.3× off's) and 4(b) is met. Otherwise the twins run as 3.6u registered them.
- **Part 1's identities** as §0.2.

### 0.6 Part 2's lines (his standing lines, 3.6u's brief Q7) and the readers

The readers, committed with this section and run by `read.sh`: 3.6t's `deep-picture/screen.py`, 3.6j's
`turn-first/line4.py`, 3.6u's `calm-turn/lines.py`, `steer.py` and `ident.py`, all unchanged, with off = 3.6j's off rows
and **B beside from 3.6u's rows**; and the benchmark's own `measure` and cause rule for every label (3.6u's `measure.sh`).

1. **Regressions:** at most 1 by the standing rule in a full report at his address with B′, each explained;
   `big:s2:w16:crouch:left` named as on the edge if it appears (the null floor).
2. **Falls no worse:** the bench's 80 (Big + the test wave) **≤ 47**; `release0:left|right` **≤ 22 of 36**;
   `compress|crouch:straight` **≤ 2 of 36** (`screen.py`).
3. **No slower turn, and no nudge**, in Compress and in Crouch, each: `course05` and `course10` paired with off over that
   stance's 40 bench rides, mean ≥ 0 (`screen.py`); `line4.py` (a) the paired heading change tS 1.0 → 2.5 ≥ 0 and (b) the
   paired largest change in tS 1.0…3.0 ≥ 0 (Big). Each paired mean with its standard error and up / down count
   (`lines.py`).
4. **(a)** balance falls during the steer [1.0, 2.0) pooled over the bench and `release0` **≤ 33** (`lines.py`), or **(b)**
   the straight swing damped twice (§0.5, by the identity).
5. **His ride** (port 5183; the coordinator serves it after review): B′ if it passes (the screen and lines 1–4); if not,
   B′ if it meets lines 1–3, labelled as not passing; otherwise nothing. (Part 1 builds nothing to ride: the length of the
   stick is the rider's.)

**The full report for B′** (`full.sh Bp '&deepPicture=on&deepScope=stance&slipShare=third&slipEnd=release'`: this
commit's `stability-report.mjs --mode full --jobs 3 --ride-bundle <scratch>/36w/bin/probe.mjs`, into
`<scratch>/36w/full/Bp`) **if B′ meets lines 2 and 3 in the screening.** Once with no switch (§0.5).

**Reported, deciding nothing:** `steer.py`'s quantities (the slip, the peak bank against the ask, the limits, the falls
during and after with the design rail); the release (Part 1's reader at L = 1.0, B′ beside B); the commands' step across
the release.

### 0.7 Predictions (before any number; low confidence)

1. **The controls hold** (quick 26 of 26, full 227 of 227, the byte check at the reference) and **the identities hold**
   (Part 1's L = 1.0 rows against 3.6j's and 3.6u's on every ride; B′'s straight 36 of 36; B′'s first difference from B at
   tS 2.0–2.02 in the deep turns) (p 0.85).
2. **The model screen:** B′'s loop is B's and its commands are B's for ticks 0–59; on the deep picture B′'s bank after
   the release peaks 1–5° below B's and it settles wherever B does; **B′ passes** (p 0.85).
3. **Part 1.** Off at a shorter stick turns less and falls less during the steer. **B:** L\* = 0.75 s (p 0.5; 0.5 s p 0.3,
   1.0 s p 0.2); at L\* its bench falls below off's 39 (p 0.6), its falls after the steer at most off's 15 (p 0.35), his way
   at most 19 (p 0.5): **"better" p 0.25, "worse" p 0.2, "level" p 0.55.** **C:** L\* = 1.0 s (p 0.7), "level" (p 0.6:
   fewer falls, more after the steer). **B′:** L\* 0.75 or 1.0 s; "better" p 0.3. The release bank falls with L for B.
4. **Part 2, B′:** the steer is B's, so `course05`, `course10` and line 4(a) (24) are B's or within a ride of them (p 0.8);
   the bench 38–47 with fewer falls after the steer than B's 38 (26–36); `release0` 19–24 (P(≤ 22) 0.5); straight 2; the
   heading by tS 2.5 in Compress +12 to +26° (below B's +26.5°: the aim brakes the lean after the release); line 3 met
   (p 0.6); line 2 met (p 0.65). **Full report:** 10–20 regressions; P(line 1) 0.03. So most likely nothing is served.
5. **The release:** B′'s median peak bank in the 0.6 s after the release in Compress 33–44° (B 47.9°, C 32.1°); the
   commands' step at the release larger under B′ than B (the reference steps).

### 0.8 Guards and amendments

Usage at each milestone; at 80 % of the 5-hour window, stop at a clean pushed commit and hand back. Later changes to §0 go
in only as dated amendments that fix a bug, each committed before the numbers it governs are read. Decisions that are
Vicente's (scope, a bound, realism, the defaults, the baseline) stop the round at a clean commit.

### 0.10 Amendment 1 (2026-11-29, 07:30 UTC; the release-kick reader, after its first output was read)

**What had been read:** the controls (§2), the screening's identities and lines (§2, §3), and `part1.py` run on 3.6j's
off, 3.6u's B and C and this round's B′ screening rows at L = 1.0 (the falls, the turn, the release and the beside rows).
**The bug:** `kick`'s count of "frames with a lean asked and the stick centred" read the stick (`st`) from the `o` rows,
which do not carry it (it is on the `f` rows), so every frame with a lean asked counted as centred, the steer's own
included (B′: 1678 of 2754 in Compress, all from the steer). **The fix:** the stick is read from the `f` row of the same
ride and frame (|st| ≤ 0.05 as centred). The commands' step and every other read are unchanged; this count decides
nothing.

### 0.9 The order of the round (UTC, 2026-11-29)

| time | what | commit |
| --- | --- | --- |
| 06:18–06:32 | the brief, `CLAUDE.md`, 3.6u's README, tools and the code read; the switch, tests, probe, runner, launcher, readers and model screen built; tsc, the named tests and the gain lock; the screen run once unread; the readers checked on saved rows | — |
| **06:32:32** | **the pre-registration** (§0.1–§0.8), before any game run | `56a74091` |
| 06:32 | the bundles (`results/bundles-sha1.txt`; `stability-report.mjs` is byte-identical to 3.6u's) | — |
| 06:33 | the model screen run and read (§1); the launcher started (the quick report and the byte check first) | — |
| 06:34 | §1 written | `a0003a96` (06:34:05), `5df0e003` (06:34:41) |
| 06:37:44 | the byte check done: at the reference; the screening's first process started | — |
| 06:46:39 | the quick report done: 26 of 26 identical | `60b12014` (06:47:00) |
| 06:46:40–07:25:12 | the switch-off full report: 227 of 227 identical | `ab6c1656` (07:25:35) |
| 07:29:20 | the screening done (11 processes, all exit 0); Part 1's first processes started | — |
| 07:30 | the screening's identities, then its lines read (§2, §3); amendment 1; B′'s full report queued | `0c228e55` (07:31:38), `655bfb55` (07:35:41) |
| 07:32 | an interim hand-back (asked for); the coordinator asked the builder to finish | — |
| 07:45:55–08:24:54 | B′'s full report: 17 rides | `230f4a7b` (08:26:12) |
| 08:57:53 | Part 1 done (12 processes, all exit 0; 23 of 23 in the round) | — |
| 08:58 | Part 1's identity control, then its read (§4); the write-up | this commit |

## 1. The model screen (run 06:32:59 UTC; `results/model.md`, `results/model.json`)

*Input: the balance closed on a linear board at a constant speed on flat water, his weights, the 0.1 s line; the bench's
ask (a full stick for 1 s from t = 0, ticks 0–59, then centred; 600 ticks of 1/60 s; the lean asked eased by the
harness's rule); tall 0 / Compress 0.30 / the tuck 0.45 m × 6, 7, 8, 9.5 m/s; the deep picture at rail 0, the 12° cap (the
loop) or the schedule's rail (the bench), and R1 at rail 0. Angles and rates toward the steer in the model's frame; ψ the
integral of the board's yaw rate from the steer's start. The release: tick 60.*

**Verdict (§0.3): B′ passes the screen and goes to the game.** B and C pass by the same rules (beside). The checks hold:
`runOn` on the own picture equals `run` exactly; **B′'s loop is B's at every point, and its commands are B's, bit for bit,
over ticks 0–59 at every deep point; the first differing tick is 60, the release, at every point**; standing tall every
arm is off.

1. **The loop** (the deep picture at rail 0 and the cap, R1 at rail 0): B, B′ and C are stable at every point; off is not
   unstable on them except at Compress 9.5 m/s at rail 0 (the deep picture and R1, |z| 1.0072, ζ −0.032; 3.6u's finding),
   which stops nothing. In the deep stances B, B′ and C have ζ 0.65–0.70 at rail 0 (0.46–0.53 at the cap) against off's −0.03–0.25 (0.37–0.47). B's,
   B′'s and C's loops are the same (only the reference differs).
2. **The bench.** Nothing runs away: every B′ run settles (8–10 s state ≤ 0.0001 rad) and peaks at 34.6–55.6°, below 70°.
   (Off on the deep picture does not settle at Compress 9.5 m/s, rail 0 and the schedule's rail, and the tuck 8 m/s
   — 10.13, 6.55 and 0.07–0.15 rad — which stops nothing.)
3. **The release, in the model, hardly moves.** B′'s peak bank toward the steer in the 0.6 s after the release is
   0.0–1.0° below B's at every deep point (Compress 6–9.5 m/s on the deep picture at the schedule's rail: 35.4 / 43.1 / 45.7
   / 52.9° against B's 35.4 / 43.2 / 46.1 / 53.9°; C 34.3 / 41.8 / 43.0 / 44.6°), and it comes 0.00–0.05 s sooner (0.07–0.18 s
   after the release). The peak comes so soon after the release that the aim's change, through the 0.1 s line, has
   little time to act before it. The heading at +2.5 s is 0.3–2.0° below B's (Compress at the schedule's rail: 54.5 / 54.6 /
   53.5 / 37.3° against 55.0 / 55.2 / 54.6 / 39.3°).
4. **So the model predicts B′ ≈ B at the release.** My prediction 2 (1–5° lower) was too large by this measure. The game
   decides; it is run as registered.

## 2. The controls and the identities (read 06:46–07:30 UTC, before any screening number)

- **With every switch off** (this commit's bundles):
  - the quick report (`--mode quick --jobs 3`, 06:33:06–06:46:39 UTC, 13.6 min): exit 0, 0 regressions, **26 of 26 ride
    lines identical** to `baseline-quick.json` (`results/report-quick-off.md`, `results/quick-same.txt`);
  - the full report (`--mode full --jobs 3`, 06:46:40–07:25:12 UTC, 38.5 min): exit 0, 0 regressions, **227 of 227 ride
    lines identical** to `baseline-full.json`, and its 26 test-wave lines identical to `baseline-quick.json`'s
    (`results/report-full-off.md`, `results/full-off-same.txt`; 3.6m's `same.py`);
  - the Canyon byte check (06:33:06–06:37:44 UTC): snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`, **the reference**
    (`results/byte-check.txt`);
  - `npx tsc -b` clean; the gain lock 5 of 5, its file untouched (`git diff 7ec3d48f --
    src/physics/stabilityGains.test.ts` empty); the named tests 8 of 8, 4 of 4 and 12 of 12.
- **Every process printed its switches back as asked** (the probes' `built` rows carry `slipEnd: release` on B′ only;
  the reports refused none).
- **B′'s frame identities** (`ident.py`, Canyon Big seeds 1–3 and the test wave; `results/scr-ident.md`):

  | identity | count |
  | --- | --- |
  | B′'s straight deep rides against 3.6u's B | **36 of 36** |
  | B′'s standing-tall and Snap rides against 3.6j's off (`eOn` left out) | **36 of 36** and **36 of 36** |
  | beside: B′ against B, the deep turns (72), his way (36), `release0` (36), the test wave (8) | identical on 24, 11, 26 and 0; **every other ride first differs at tS 2.000–2.017, the release's first two frames** (the rides that stay identical are those that fell or were taken by the wave before the release, or never asked a lean after it) |
- **So B′ is B until the stick centres, and today's game standing tall and in Snap.** Line 4(b) is settled by the
  identity: B′'s straight rides are B's, which are 3.6t's, so its closed twins are 3.6t's (Prony ζ 7.7× off's in Compress,
  4.3× in Crouch) and **4(b) is met**.
- **The construction in the game** (`part1.py`'s beside, after amendment 1; Big, the bench at L = 1.0): on B′, of the frames
  with a lean asked and the stick centred, **0 of 1076** (Compress) and **0 of 886** (Crouch) have the share acting.

## 3. The screening (Big seeds 1–3 + the test wave's eight; his address; off = 3.6j's off rows; B = 3.6u's rows, beside; read 07:30 UTC)

*Input: at his address with `&cueLater=on&plantFloor=6` and the arm's switches; Canyon Big (Hs 2.4 m, Tp 14 s), organic
seeds 1–3, `PERIODS=12`, `HOLD=5`; the stick at full lock from tS 1.0 s for 1.0 s (tS = s after the first standing frame);
balance falls by the report's cause rule; courses from the board's ground velocity and headings from the board's
orientation (`hdg`), toward the steer, in the world frame. `results/scr-screen.md`, `scr-line4.md`, `scr-lines.md`,
`scr-steer.md`; ride labels in `runs/rides-Bp.jsonl`. All 11 processes exited 0.*

### 3.1 Line 2: falls

| configuration | bench of 80 (before / during / after); ≤ 47 | `release0` of 36; ≤ 22 | straight deep of 36; ≤ 2 | line 2 | his way of 36 (beside) | tall / Snap of 36 | screening regressions against the baseline (152 carried) / against off (260) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| off | 47 (0 / 29 / 18) | 22 (0 / 15 / 7) | 2 | meets | 19 (0 / 12 / 7) | 15 / 22 | 0 / 0 |
| B (beside, 3.6u) | 46 (0 / 8 / 38) | 22 (0 / 16 / 6) | 2 | meets | 20 (0 / 3 / 17) | 15 / 22 | 11 / 28 |
| **B′** | **43** (0 / 8 / 35) | **22** (0 / 16 / 6) | **2** | **meets** | 18 (0 / 3 / 15) | 15 / 22 | 11 / 28 |

- **Where the falls went, B′ against B** (the same rides, paired): on the bench, 4 of B's late falls now last and 1 of
  B's lasting rides falls; of the 34 that fall late in both, 15 fall later under B′ and 6 sooner (median 0.00 s); on his
  way 2 of B's late falls last, and of 15 falling late in both, 8 fall later and 2 sooner; `release0` unchanged in count.
- The 11 screening regressions against the baseline are the same 11 rides as B's: on 4 of them B′ falls later (by
  0.10–0.47 s), on 4 sooner (by 0.03–0.86 s), on 2 at the same time, and one (`big:s2:w15:compress:right`) now lasts but
  keeps its lowest reserve at 0.

### 3.2 Line 3: the turn's pace and the nudge

Each cell: the paired mean against off ± its standard error (n; up / down), toward the steer.

| stance | arm | course +0.5 s | course +1.0 s | heading tS 1.0 → 2.5 (`line4.py` (a)) | largest tS 1.0…3.0 (`line4.py` (b)) | line 3 |
| --- | --- | --- | --- | --- | --- | --- |
| Compress | B (beside) | +0.13° ± 1.17 (31; 20 / 11) | +4.88° ± 1.12 (17; 16 / 1) | +26.48° ± 6.11 (14; 14 / 0) | +20.04° ± 5.98 (9; 9 / 0) | holds |
| Compress | **B′** | **+0.13°** ± 1.17 (31; 20 / 11) | **+4.88°** ± 1.12 (17; 16 / 1) | **+24.52°** ± 5.86 (14; 14 / 0) | **+12.87°** ± 3.43 (8; 8 / 0) | **holds** |
| Crouch | B (beside) | +0.70° ± 1.27 (36; 21 / 15) | +2.57° ± 0.84 (16; 13 / 3) | +13.22° ± 5.41 (9; 8 / 1) | +12.47° ± 4.69 (7; 7 / 0) | holds |
| Crouch | **B′** | **+0.70°** ± 1.27 (36; 21 / 15) | **+2.59°** ± 0.84 (16; 13 / 3) | **+11.72°** ± 4.81 (9; 8 / 1) | **+13.11°** ± 5.82 (7; 7 / 0) | **holds** |
| standing tall (control) | B′ | +0.00 (30) | +0.00 (25) | +0.00 (20) | +0.00 (18) | (identical to off) |

- The steer is B's, so `course05` is B's exactly and `course10` within 0.02°. After the release B′ turns a little less
  than B: −2.0° (Compress) and −1.5° (Crouch) by tS 2.5, and its largest heading to tS 3.0 is 7.2° below B's in
  Compress (8 pairs against 9: one pair fewer stands at 3.0 in both).
- The turn's pace (`lines.md`; the heading change from tS 1.0, paired): at tS 1.5 / 2.0 / 2.5, B′ Compress +0.38° /
  +5.52° / +24.52°, Crouch +0.27° / +4.16° / +11.72°.

### 3.3 Line 4 and which lines the screening meets

| line | B′ | B (beside) |
| --- | --- | --- |
| 2. falls no worse | **meets** (43, 22, 2) | meets (46, 22, 2) |
| 3. no slower turn, no nudge | **meets** in both stances | meets in both |
| 4(a). steer falls pooled ≤ 33 (off 44) | **meets** (24: bench 8, `release0` 16) | meets (24) |
| 4(b). the straight swing damped ×2 | **meets** (B's by identity: ×7.7 / ×4.3) | meets |

**B′ meets lines 2 and 3, so its full report is due (§0.6)**; it was started at 07:30 UTC (`full.sh`).

### 3.4 The steer and the release (reported, deciding nothing; `results/scr-steer.md`, `results/scr-release-L1.md`)

*The release: the body's bank toward the steer at tS 2.0 and its peak over tS 2.0–2.6, Big bench rides standing at 2.6
(medians); the commands' step: the median |u(+1 frame) − u(−1 frame)| about tS 2.0, rides standing at 2.1.*

| drive | arm | bank at the release / peak in the 0.6 s after (rides); reaching 49.5° | ankle raw / twist raw step at the release | falls during / after the steer (Big) |
| --- | --- | --- | --- | --- |
| Compress | off | 23.3° / 24.3° (15); 2 | 0.044 rad / – | 12 / 7 |
| Compress | C | 25.4° / 32.1° (19); 1 | 0.035 rad / 8.7 N·m | 2 / 10 |
| Compress | B | 38.5° / **47.9°** (17); 7 | 0.028 rad / 10.4 N·m | 3 / 17 |
| Compress | **B′** | 34.3° / **41.2°** (18); 6 | 0.044 rad / **21.5 N·m** | 3 / 15 |
| Crouch | off | 23.2° / 40.8° (10); 2 | 0.050 rad / – | 12 / 8 |
| Crouch | C | 27.3° / 27.3° (14); 3 | 0.047 rad / 9.3 N·m | 6 / 12 |
| Crouch | B | 22.1° / 33.3° (15); 5 | 0.045 rad / 12.5 N·m | 5 / 13 |
| Crouch | **B′** | 20.5° / **27.0°** (14); 4 | 0.045 rad / **24.1 N·m** | 5 / 12 |

- **Ending the share at the release lowers the over-lean after it, in the game, by about 6–7°** (Compress median peak
  41.2° against B's 47.9°; Crouch 27.0° against 33.3°), more than the model's 0–1° (§1). It does not bring it down to C's
  (32.1° in Compress). The rides standing at 2.6 differ by a ride or two between arms.
- **The cost is the kick at the release:** the twist's raw command steps about twice as much (21.5 against 10.4 N·m in
  Compress, 24.1 against 12.5 in Crouch). The steady turn's twist feed-forward returns in one tick (§0.1).
- During the steer B′ is B in every quantity (the board's slip −0.90° / −0.91°, the aim's −0.50° / −0.45°, the peak bank
  39.6° / 38.4° against the 50° asked, the ankle at its range 4.2 % / 11.8 %).

## 4. Part 1: the matched turn (Canyon Big seeds 1–3; read 08:58 UTC; `results/part1.md`, `part1.json`, `part1-ident.md`)

*Input: his address with `&cueLater=on&plantFloor=6` and the arm's switches; Canyon Big (Hs 2.4 m, Tp 14 s), organic
seeds 1–3, `PERIODS=12`, `HOLD=5`; Compress or Crouch held from tS 0.2 (his way: Compress and the trim, §0.2); the stick a
full step ±1 from tS 1.0 for L s; tS = s after the first standing frame. Balance falls by the report's cause rule. The
heading from the board's orientation (`hdg`), toward the steer, in the world frame, paired per wave with off's ride at
L = 1.0. The bench is the 72 Big Compress and Crouch rides; his way 36.*

### 4.1 The identity control (read first)

At L = 1.0, **every ride is frame-identical** (`ident.py`; the `stand` and `f` rows and every shared `o` field): this
round's off against 3.6j's off, **108 of 108**; C against 3.6u's C, **108 of 108**; B against 3.6u's B, **108 of 108**;
B′ here against B′ in the screening, **108 of 108**. Beside, B′ against B first differs at the release on every length:
tS 1.500–1.517 (L = 0.5), 1.750–1.767 (0.75), 2.000–2.017 (1.0); the rides that stay identical fell or were taken before
the release. And on B′, **0** of the 886–1341 frames per stance and length with a lean asked and the stick centred has
the share acting (B: all of them).

### 4.2 Falls per arm and length (balance falls: during the steer [1.0, 1.0 + L) / after; rides lasting)

| arm | L = 0.5 s: bench of 72; his way of 36 | L = 0.75 s | L = 1.0 s |
| --- | --- | --- | --- |
| off | 22 (0 / 22), 24 last; 10 | 31 (11 / 20), 16 last; 15 | **39 (24 / 15), 9 last; 19** |
| C | 11 (0 / 11), 35 last; 4 | 23 (3 / 20), 23 last; 9 | 30 (8 / 22), 16 last; 12 |
| B | 10 (0 / 10), 36 last; 4 | 27 (2 / 25), 19 last; 15 | 38 (8 / 30), 8 last; 20 |
| B′ | 12 (0 / 12), 34 last; 4 | 28 (2 / 26), 18 last; 14 | 35 (8 / 27), 11 last; 18 |

(No balance fall comes before the steer; whitewater 0–2 and wave 24 per arm and length, the wave's own, unchanged.)

### 4.3 The turn: the heading change toward the steer from tS 1.0, paired with off at L = 1.0

The bench pooled: the paired median, the mean ± its standard error (pairs; up / down); per stance the paired median, the
mean, beside.

| arm | L (s) | heading tS 1.0 → 2.5, bench | Compress / Crouch (median; mean) | largest tS 1.0…3.0, bench |
| --- | --- | --- | --- | --- |
| off | 0.5 | −6.74°, −9.46° ± 3.48 (26; 6 / 20) | −6.74°; −7.84° / −9.77°; −12.06° | −15.27°, −15.28° ± 3.63 (20) |
| off | 0.75 | −4.70°, −6.14° ± 2.16 (25; 3 / 22) | −4.70°; −4.71° / −6.85°; −8.29° | −7.18°, −8.78° ± 2.15 (20) |
| C | 0.5 | −13.51°, −14.34° ± 2.97 (25; 2 / 23) | −13.51°; −14.62° / −12.78°; −13.91° | −14.22°, −17.26° ± 3.36 (19) |
| C | 0.75 | −2.40°, −3.82° ± 2.38 (25; 4 / 21) | −2.40°; −3.26° / −2.95°; −4.66° | −4.54°, −8.01° ± 2.58 (19) |
| C | 1.0 | +5.15°, +4.14° ± 1.88 (23; 18 / 5) | +4.79°; +2.63° / +5.15°; +6.48° | +3.32°, +2.03° ± 1.76 (18) |
| B | 0.5 | −13.96°, −15.86° ± 2.33 (24; 0 / 24) | −13.96°; −17.27° / −12.89°; −13.89° | −13.67°, −16.21° ± 3.25 (19) |
| B | 0.75 | **−0.79°**, +2.58° ± 2.81 (23; 10 / 13) | +2.06°; +6.02° / −1.70°; −1.89° | −0.86°, +0.61° ± 3.65 (18) |
| B | 1.0 | +10.67°, +21.29° ± 4.41 (23; 22 / 1) | +16.11°; +26.48° / +4.30°; +13.22° | +11.64°, +16.73° ± 3.94 (16) |
| B′ | 0.5 | −13.94°, −15.89° ± 2.36 (24; 1 / 23) | −13.94°; −17.39° / −12.72°; −13.78° | −14.00°, −17.06° ± 3.32 (19) |
| B′ | 0.75 | **−1.84°**, +0.40° ± 2.74 (23; 8 / 15) | −0.99°; +3.31° / −2.05°; −3.38° | −2.55°, −2.92° ± 2.89 (18) |
| B′ | 1.0 | +9.62°, +19.51° ± 4.17 (23; 22 / 1) | +14.65°; +24.52° / +4.32°; +11.72° | +8.00°, +12.98° ± 3.15 (15) |

- **No arm reaches today's 1 s turn with less stick.** At 0.75 s B comes closest, a median 0.8° short (the mean is
  2.6° ahead, Compress ahead and Crouch behind); B′ is 1.8° short, C 2.4°. At 0.5 s every deep arm is 13–14° short by
  tS 2.5, twice off's own shortfall at 0.5 s (−6.7°), although over the first 0.5 s of the steer they turn as fast as off
  (3.6u: the course at +0.5 s, +0.1° to +0.7°): after an early release the deep arms come round less than off does.

### 4.4 The release: the body's bank toward the steer at tS 1.0 + L, and its peak over the next 0.6 s

Medians over the rides standing at tS 1.6 + L (n); how many reach 49.5° or more.

| arm | Compress L = 0.5 / 0.75 / 1.0 | Crouch L = 0.5 / 0.75 / 1.0 |
| --- | --- | --- |
| off | 10.8 → 21.9° (20; 0) / 20.6 → 25.1° (16; 0) / 23.3 → 24.3° (15; 2) | 11.8 → 18.8° (18; 0) / 20.8 → 34.2° (15; 2) / 23.2 → 40.8° (10; 2) |
| C | 11.4 → 20.8° (26; 1) / 26.5 → 31.0° (23; 1) / 25.4 → 32.1° (19; 1) | 11.9 → 22.2° (23; 0) / 23.0 → 30.0° (20; 3) / 27.3 → 27.3° (14; 3) |
| B | 12.8 → 22.5° (26; 1) / 28.4 → 35.4° (20; 3) / 38.5 → **47.9°** (17; 7) | 13.5 → 23.9° (25; 0) / 21.8 → 26.7° (19; 1) / 22.1 → 33.3° (15; 5) |
| B′ | 12.8 → 21.0° (26; 1) / 28.7 → 37.1° (23; 4) / 34.3 → **41.2°** (18; 6) | 12.6 → 22.0° (22; 0) / 24.7 → 36.0° (21; 3) / 20.5 → 27.0° (14; 4) |

- With a shorter stick B leans less at the release and goes over less after it: in Compress its median peak falls from
  47.9° (1.0 s) to 35.4° (0.75 s) and 22.5° (0.5 s). The over-lean is the long stick's.
- Ending the share at the release lowers the peak at 1.0 s (41.2° against 47.9° in Compress, 27.0° against 33.3° in
  Crouch) but not at 0.75 s (37.1° against 35.4°; Crouch 36.0° against 26.7°) or at 0.5 s.
- The commands' step at the release (beside): the twist's raw command steps a median 21.5 / 24.1 N·m under B′ at 1.0 s
  (Compress / Crouch), against B's 10.4 / 12.5; at 0.75 s 10.7 / 9.6 against 7.3 / 9.6; at 0.5 s 13.0 / 13.0 against
  8.0 / 9.1.

### 4.5 The curve (falls against the turn) and the decision

| arm | L = 0.5 s: bench median heading at tS 2.5 against off at 1.0 s; bench falls (during / after); his way | L = 0.75 s | L = 1.0 s |
| --- | --- | --- | --- |
| off | −6.7°: 22 (0 / 22); 10 | −4.7°: 31 (11 / 20); 15 | 0.0°: 39 (24 / 15); 19 |
| C | −13.5°: 11 (0 / 11); 4 | −2.4°: 23 (3 / 20); 9 | +5.2°: 30 (8 / 22); 12 |
| B | −14.0°: 10 (0 / 10); 4 | −0.8°: 27 (2 / 25); 15 | +10.7°: 38 (8 / 30); 20 |
| B′ | −13.9°: 12 (0 / 12); 4 | −1.8°: 28 (2 / 26); 14 | +9.6°: 35 (8 / 27); 18 |

**The decision, as registered (§0.2): L\* = 1.0 s for B, C and B′, and each is "level".**
- **B:** L\* = 1.0 s (+10.67°); bench falls 38 against off's 39, after the steer 30 against 15, his way 20 against 19 —
  fewer bench falls, but more after the steer and on his way, so not "better", and not "worse".
- **C:** L\* = 1.0 s (+5.15°); 30 against 39, after the steer 22 against 15, his way 12 against 19: **level**.
- **B′:** L\* = 1.0 s (+9.62°); 35 against 39, after the steer 27 against 15, his way 18 against 19: **level**.
- **Beside, deciding nothing:** at 0.75 s B's turn is within a degree of today's 1 s turn (−0.8° median, +2.6° mean) with
  27 bench falls against today's 39 and his way 15 against 19; its falls after the steer are 25 against 15. At 0.5 s the
  deep arms fall about half as often as off at 0.5 s, all after the steer (10–12 against 22); at 0.75 and 1.0 s they fall
  far less during the steer than off at the same length (2–8 against 11–24) and as often or more after it (20–30 against
  15–20).

## 5. B′'s full report (his address; `stability-report.mjs --mode full --jobs 3 --ride-bundle probe.mjs`)

07:45:55–08:24:54 UTC, 39.0 min, exit 1 (`results/report-full-Bp.md`; each ride from its own rows in
`results/regress-full-Bp.md`, 3.6u's `regress.py` with 3.6u's switch-off full report beside).

**17 regressed rides (20 lines), 39 improvement lines, 6 other changes. Line 1 fails.** They are **the same 17 rides as
B's full report** (3.6u §5.3), none added and none removed; 118 of 227 ride lines are identical to the baseline (the 110
standing-tall and Snap rides and 8 his-way rides, as B's and C's), and 173 of 227 are identical to B's full report. Big:
73 balance falls against B's 76, 29 lasting rides against 26; Medium and the test wave as B's.

| ride | why (the standing rule) | what the rows say |
| --- | --- | --- |
| `big:s1:w6:compress:right` | balance fall 4.65 → 2.68 s | 0.68 s after the steer (B: 2.58 s); the body at 52° in the steer (50° asked); the knees' reserve at 0 at tS 1.98, the release |
| `big:s1:w11:crouch:left` | lasted, now falls at 3.15 s | 1.15 s after the steer (B: 2.92 s); 42°; the knees at 0 at 2.37 s |
| `big:s1:w11:crouch:right` | balance fall 4.68 → 2.57 s | 0.57 s after the steer (B: 3.43 s, **sooner** under B′); 52°; the knees at 0 at 2.08 s |
| `big:s1:w11:compress:left` | balance fall 3.77 → 2.77 s | 0.77 s after the steer (B: 2.67 s); 51°; the knees at 0 at 2.03 s |
| `big:s1:w11:compress:right` | lasted, now falls at 2.85 s; lowest 0.242 → 0.000 | 0.85 s after the steer (B: 3.35 s, sooner under B′); 50°; the knees at 0 at 2.02 s |
| `big:s2:w6:crouch:right` | lasted, now falls at 4.40 s | 2.40 s after the steer (B: 3.93 s); 44°; the knees at 0 at 0.63 s in off too |
| `big:s2:w6:compress:right` | lasted, now falls at 2.60 s; lowest 0.265 → 0.000 | 0.60 s after the steer, as B's; 53°; the knees at 0 at 2.22 s |
| `big:s2:w15:compress:left` | balance fall 2.55 → 1.77 s | **in the steer**, the design rail at the cap; identical to B's (the steer is B's) |
| `big:s2:w15:compress:right` | lowest reserve 0.187 → 0.000 | now lasts (B fell at 4.15 s); the knees at 0 at 2.18 s, the release |
| `big:s3:w3:crouch:left`, `big:s3:w3:compress:left` | lasted, now fall at 4.22 and 3.40 s (whitewater); lowest 0.350 → 0.006 on the second | in whitewater, as B's (4.25, 3.45 s) and C's |
| `med:s1:w6:hisway`, `med:s2:w11:hisway`, `med:s3:w5:hisway` | lasted, now fall at 4.33, 4.50, 4.52 s | B's and C's, frame for frame (straight: no lean asked, so neither the share nor its end acts); the deep picture's straight ride, C's cost |
| `tw-ride:compress:straight`, `tw-ride:hisway`, `tw-ride:crouch:straight` | balance falls 4.82 → 1.45, 4.82 → 1.45, 4.50 → 1.50 s | B's and C's, the same (the placed start beyond recovery at 0.32 s in both builds) |

- **What they have in common:** 6 of the 17 are the calm straight ride's own (C's, no lean asked); 2 are whitewater;
  1 falls in the steer (B's, identical); the other 8 are deep turns that fall after the steer, and on 7 of them the knees'
  reserve reaches 0 at tS 1.98–2.37, at the release, with the body at the lean asked (50–53°) on 5. Ending the share at the
  release does not reach these rides: the knees are spent by the time the stick centres, and on 2 of them
  (`big:s1:w11:crouch:right`, `big:s1:w11:compress:right`) the fall comes sooner than under B (by 0.86 and 0.50 s).
- `big:s2:w16:crouch:left`, the null floor's edge ride, is not among them (it was not in B's either).

## 6. Which line B′ meets, and the rule

| line | B′ (`…&slipShare=third&slipEnd=release`) | B (beside, 3.6u) |
| --- | --- | --- |
| the model screen (§0.3, its own picture) | **passes** | passes (by this round's rule) |
| 1. at most 1 regression (full report) | **fails: 17 rides** | fails: 17 rides |
| 2. falls no worse | **meets** (43, 22, 2) | meets (46, 22, 2) |
| 3. no slower turn, no nudge | **meets** in both stances | meets |
| 4. better where he feels | **meets** ((a) 24; (b) by identity) | meets |
| 5. his ride | — | — |

**By the brief's rule nothing is served.** B′ does not pass (line 1), and the closest arm must meet lines 1–3, which B′
does not. Part 1 builds nothing to ride.

## 7. My predictions (§0.7) against the results

| # | predicted | found |
| --- | --- | --- |
| 1 | the controls and the identities hold (p 0.85) | **right**: quick 26 of 26, full 227 of 227, the byte check; every identity on every ride; B′ first differs at tS 2.000–2.017 |
| 2 | the screen: B′ is B to tick 59; its release peak 1–5° below B's; B′ passes (p 0.85) | passes, and B to tick 59, **right**; the release in the model only 0.0–1.0° lower, **smaller than predicted** |
| 3 | Part 1: B's L\* 0.75 s (p 0.5); B "level" p 0.55; C L\* 1.0 s, "level"; B′ L\* 0.75 or 1.0 s | B's L\* **1.0 s** (0.75 s misses by a 0.8° median); every arm "level" — **right** on the calls, wrong on B's length |
| 4 | Part 2: the steer is B's (course05, course10, 4(a) 24); bench 38–47 with 26–36 late falls; `release0` 19–24; Compress +12 to +26° by tS 2.5; line 3 p 0.6, line 2 p 0.65; full report 10–20 regressions, P(line 1) 0.03 | **right**: B's steer; bench 43 (35 late); `release0` 22; Compress +24.5°; lines 2 and 3 met; 17 regressions |
| 5 | B′'s release peak in Compress 33–44°; the commands' step larger under B′ | **right**: 41.2°; the twist's step about twice B's |

## 8. For Vicente

- **What we asked.** You said the turn in Compress and Crouch is too slow, and that you go over into the turn. Last
  round's faster balance (we call it B) turns much quicker in the deep stances, but after you let go of the stick the
  body keeps leaning in, and more bots fall then.
- **Question 1: is B only falling because the bots hold the stick too long?** The bots always hold full stick for exactly
  one second. With B the board turns much further in that second than today, so we tried shorter pushes: half a second
  and three quarters of a second.
  - **With a shorter push, B does not quite turn as far as today's game does in a full second.** At three quarters of
    a second it is very close (less than a degree short in the middle ride); at half a second it is well short.
  - **At three quarters of a second, fewer bots fall than in today's game with a full second** (27 of 72 against 39),
    and they lean over much less after letting go (about 35° instead of 48°). But more of them still fall just after
    letting go than in today's game (25 against 15).
  - By the rule we set before the test, B, the calm balance alone (C), and the new version below all come out **"level"**
    with today: fewer falls while steering, more falls just after.
- **Question 2: does it help to switch B's "aim for less slide" off as soon as you let go?** This is the new switch
  (B′). While you hold the stick it is exactly B, so the turn is just as fast (Compress about 25° further than today by
  1.5 s into the turn, Crouch about 12° further).
  - After you let go, **the body leans in less** (about 41° instead of 48° in Compress), and a few more bots stay up
    (43 falls of 80 against B's 46).
  - The cost: a small extra kick in the twist at the moment you let go.
  - **The full test** (all 227 bot rides) still has **17 rides worse than today**, the same 17 as B. Your rule is at most
    1.
- **So nothing is ready for you to ride.** Nothing changed in your game: the new switch is off by default.
- **What this suggests:** the falls after letting go come mostly from the legs being used up at the moment you let go
  (on 7 of the 8 deep turns that got worse, the knees had nothing left right then). Steering a little less long helps
  more than changing the aim after the release.

## 9. Findings for the coordinator

1. **No deep arm reaches today's 1 s turn with less stick, by the registered median.** B at 0.75 s is −0.79° (median;
   mean +2.58° ± 2.81, 23 pairs, 10 up / 13 down; Compress +2.06°, Crouch −1.70°), B′ −1.84°, C −2.40°; at 0.5 s all three
   are 13–14° short (off at 0.5 s: −6.7°). So L\* = 1.0 s for each, and each is "level" (§4.5).
2. **The long stick makes B's over-lean.** B's median peak bank in the 0.6 s after the release in Compress is 47.9° at
   1.0 s, 35.4° at 0.75 s and 22.5° at 0.5 s; off's is 24.3° at 1.0 s. At 0.75 s, B has 27 bench falls against off's
   39 at 1.0 s, his way 15 against 19, but 25 falls after the steer against 15.
3. **Ending the share at the release helps a little, at 1.0 s only.** B′ against B in the screening: bench 43 against 46,
   his way 18 against 20; the release peak 41.2° against 47.9° (Compress), 27.0° against 33.3° (Crouch); the turn by
   tS 2.5 2.0° / 1.5° less. At 0.75 s it does not lower the peak (37.1° against 35.4°). The model predicted 0–1°; the game
   shows 6–7° at 1.0 s.
4. **Its cost is a kick:** the twist's raw command steps a median 21.5 N·m across the release in Compress (B 10.4). The
   construction (§0.1) returns the shipped steady turn in one tick; an eased return would trade some of the gain for a
   smaller kick, and is a new registration.
5. **The full report does not move:** B′'s 17 regressed rides are B's 17. Six are the calm straight ride's own (C's: the
   3 Medium his-way rides and the 3 test-wave placed starts); 2 are whitewater; 1 falls in the steer; on 7 of the 8 deep
   turns that fall after the steer the knees' reserve is at 0 at tS 1.98–2.37, before the share's end can act. **His
   line 1 is out of reach of B′ by the same margin as B and C**; the calm straight ride's 6 are the floor any deep-picture
   arm starts from.
6. **The machinery.** The probe's `<drive>@<L>:<side>` scripts and `run.py`'s per-config sets and `--own-file` cap worked
   as registered; the identity control held on all 108 rides of each arm. Amendment 1 fixed a deciding-nothing count
   (the stick read from the wrong rows).

## 10. The edits How the Surfer Moves needs (for the coordinator, on `claude/ride-everything`; not made here)

1. **The chain, the balance step (`PredictiveController.tick`):** add the switch `?slipEnd=release` (3.6w), off by default,
   pinned off online, acting only with `?slipShare=third`: `CalmTurn.slipEnd`; the slip share only while the stick is past
   `STEER_DEADBAND` (`tick`'s thirteenth argument `stickHeld`, from `AttachedRider.predictiveBank`); the shipped steady turn
   in the tick the stick centres. The read-only `slipOn`.
2. **The measured problems:** add that B's over-lean after the release is the bench's long stick (Compress median peak
   47.9° at 1.0 s, 35.4° at 0.75 s, 22.5° at 0.5 s; Big seeds 1–3, the 0.6 s after the release); that no deep arm reaches
   today's 1 s turn with 0.75 s of stick (B −0.8° median); and that at 0.75 s B falls 27 of 72 against today's 39 at 1 s,
   25 of them after the steer against 15.
3. **The options:** add "3.6w, the share ends at the release (B′): B's turn and steer, the release peak 41.2° against
   47.9° (Compress), bench falls 43 against 46, the twist's step at the release doubled; 17 regressions, B's 17; nothing
   served".
4. **The "Updated" line:** add 3.6w's result with this branch's head.
5. **Line numbers**, if this branch is merged: `CalmTurn` `predictiveBalance.ts:1747`, `PredictiveController` `:1860`,
   `blend()` `:1991`, `tick()` `:2074`; `AttachedRider.predictiveBank()` `:4112`, the mark `:4188` (3.6u's: `:1744`,
   `:1857`, `:1986`, `:2069`, `:4103`, `:4179`). `steadyTurn` `:1631` and `steadyTurnHeld` `:1668` are unchanged.

No number the page quotes for the shipped game changes: the switch is off, and the switch-off reports are identical to
the baselines.

## 11. What I could not settle

- **Whether an eased return keeps the brake without the kick.** Registered as one tick (§0.1); an eased return is a new
  registration.
- **Why at 0.75 s the share's end does not lower the peak** (37.1° against 35.4°): the lean asked is smaller at an earlier
  release, so the aim's step is smaller; the rows show it but no separate run isolates it.
- **The knees at the release.** On 7 of B′'s 8 late deep regressions the knees' reserve is at 0 at the release. Whether
  that is the body's lean or the leg's depth in the turn is not separated here.

## 12. Where everything is

- **The switch:** `src/physics/predictiveBalance.ts` (`CalmTurn.slipEnd`, `tick`'s `stickHeld`, `slipOn`),
  `AttachedRider.ts`, `RideSession.ts`, `SurfZoneSimulation.ts`, `SurfZoneRunner.ts`, `PhysicalMode.ts`
  (`calmTurnSwitches`), `main.ts`, `scripts/stability-ride.ts`; the tests in `predictiveBalance.test.ts` (`slipEnd`) and
  `PhysicalMode.test.ts`.
- **This folder:** `probe.ts`, `run.py`, `jobs.sh`, `full.sh`, `p1.sh`, `read.sh`, `part1.py`, `tools/model.ts`;
  `results/` (the model screen, the controls, the screening, Part 1, the full report and its regressions); `runs/`
  (every ride's label: `rides-Bp.jsonl`, `p1-rides-<arm>.jsonl`).
- **Raw rows** (`<scratch>` = `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad`):
  `<scratch>/36w/scr/Bp/`, `<scratch>/36w/p1/<off|C|B|Bp>/`, `<scratch>/36w/full/<off|Bp>/`, `<scratch>/36w/quick/`,
  `<scratch>/36w/byte/`, `<scratch>/36w/model/`, `<scratch>/36w/bin/`, `<scratch>/36w/tree/`.

## 13. The coordinator's review (Claude Opus 5.5, 2026-11-29, about 09:15 UTC)

*Checked with my own code: `<scratch>/review36w/mine36w.py` and `mine36w2.py` (outputs `mine36w.out` and `mine36w2.out`). They read my own `--reuse` measurement of the probe's rows (`<scratch>/review36w/m/`), made with my build of `stability-report.ts`. That build is byte-identical to the builder's, and the script is unchanged on this branch. As in the builder's screening, off is 3.6j's off rows and B is 3.6u's.*

### Confirmed

- **The labels.** My measurement equals `runs/` on every ride: Part 1's 324 rides for each of off, C, B and B′, the screening's 260 and the full report's 227.
- **The switch.**
  - The tick's `calmSlip` gains `(slipEnd !== 'release' || stickHeld)`. `stickHeld` defaults to true, and only the marked rider's call passes it.
  - It is pinned off online (`main.ts`), carried in `RIDER_KEYS` and parsed only for `release`.
  - `tsc -b` is clean. The named tests pass 8 of 8 and 4 of 4. The gain lock passes 5 of 5, with its file unchanged.
- **The identities.**
  - At L = 1.0, Part 1's rows equal their references on every shared `o` and `f` field of all 108 rides of each arm. Off is checked against 3.6j's off rows, C and B against 3.6u's rows, and B′ against its own screening rows.
  - On the bench, B′'s share acts on 0 of the 1962 frames with a lean asked and the stick centred. B's acts on all 1967.
- **Part 1,** every cell of §4.2–§4.5:
  - the falls;
  - the paired headings, with their medians, means, standard errors, counts and up / down;
  - the release medians and their counts.

  The decision holds: L\* = 1.0 s for C, B and B′, and each is "level".
- **The screening** (§3):
  - line 2: 43 / 22 / 2;
  - line 3: Compress +24.52° ± 5.86 (14 up), Crouch +11.72° ± 4.81 (8 up / 1 down);
  - line 4(a): 24.
- **The full report:** 20 lines on 17 rides, with 39 improvements. They are the same 17 rides as B's. Of the 227 rides, 118 are identical to the baseline and 173 to B's report.
- **The kick at the release.** The twist's command steps a median 18.9 N·m after its clamp in Compress (21.5 raw) and 24.1 in Crouch, against B's 7.3 and 12.5. At the 90th percentile the step is 39–45 N·m in one tick, about 40 % of the twist's 100 N·m limit.

### Corrected or added by the coordinator

1. **My brief's "falls after the steer" compared different windows at a shorter stick.**
   - At L < 1.0 a shorter stick moves falls from "during" to "after" by definition: "after" is tS ≥ 1.0 + L, against off's tS ≥ 2.0.
   - It changed no call, because L\* = 1.0 for every arm, where the windows agree.
   - But the "25 against 15" at 0.75 s in §4.5 and §8 overstates. In today's window (tS 2.0 or later), B at 0.75 s has 18 falls against 15, and before tS 2.0 it has 9 against 24. C at 0.75 s has 15 against 15, and 8 against 24.
2. **At about a matched turn, B falls less than today.**
   - At 0.75 s, B's paired heading by tS 2.5 is −0.8° median and +2.6° ± 2.8 mean (23 pairs, 10 up / 13 down). That is today's 1 s turn within noise.
   - There, B has 27 bench falls of 72, against today's 39 at 1 s. On his way it has 15 of 36, against 19.
   - By the registered median it is not a matched turn, and the call stands.
3. **The knees explain part of the falls after the release, not most.**
   - §8 says the falls after letting go "come mostly from the legs being used up". That holds on the regressed rides (7 of 8), but they are a selected set.
   - Over B′'s Big bench rides standing at the release:
     - At the release itself (tS 1.95–2.10), the knees' reserve is at 0 on 5 rides; today, on none. All 5 fall, 0.18–0.83 s later.
     - The other 16 of the 21 later falls come with the knees not out at the release.
     - Over the wider tS 1.9–2.4, the knees are out on 10 rides (today 2), and 9 of them fall. 18 of the 27 falls come without.
   - So the knees are out on a quarter to a third of B′'s falls after the release.
   - Where the reserve is at 0 near the release, the knee is its limit on 73 frames; today, on 4.
4. **What closes this line under his line 1.**
   - B′'s 17 are B's 17.
   - Six come from the deep picture's straight ride (C's cost, with no lean asked). No change to the aim, the release or the stick reaches them. Two more are whitewater.
   - So every deep-picture arm starts at 6 or more regressions, against a line of 1.

### Verdict

**Nothing passes and nothing is served, as registered.**
- B′ meets lines 2, 3 and 4. It fails line 1 with 17 rides.
- Part 1 calls B, C and B′ "level".

### The coordinator's call, under rule 8

- **The feel offer moves to this branch.**
  - `claude/less-stick` `cb044287` serves C, B and B′ by address. C and B are frame-identical to 3.6u's.
  - Vicente is offered B′ and C for a feel ride on port 5183, labelled as not passing.
  - B′ replaces B. It is the same turn with less over-lean after the release (41° against 48° in Compress), at the cost of a twist kick when the stick centres.
- **No new round on this line.** Under line 1 no arm of this size can pass.
  - The falls left in the deep turn sit at the rider's limits: the ankle and the hips' twist (3.6v), and the knees (here).
  - Those limits, line 1 and the bench's fixed 1 s steer are his, so they go to him as findings.

— Claude (*coordinator, surfer track*), 2026-11-29
