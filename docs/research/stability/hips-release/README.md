# 3.8k: let the hips go at the release (Compress and Crouch) — INTERIM

*Builder: Claude Opus 5.5, high effort, 2026-12-02 (times UTC). Branch `claude/hips-release`, from the brief `070d4034`.
Registration: `REGISTRATION.md`, pushed with the code at 14:54 (`fb670f6e`) before any game process started (its header says
"about 15:00"; it was written 14:50–14:54). This file is an interim report: the round's game processes were stopped from
outside this session at 15:37:18 and had not resumed at 16:02 (§4).*

## 1. The switch as built (done)

- **`?hipsRelease=on`** (`AttachedRiderOptions.hipsRelease`, `src/physics/AttachedRider.ts:1758`; the control tick at
  `AttachedRider.ts:4715`; through `RideSessionOptions`, `SurfZoneConfig`, `SurfZoneRunner`, `PhysicalMode.hipsReleaseSwitch`
  (`PhysicalMode.ts:1440`); pinned off online in `main.ts`; carried by `scripts/stability-ride.ts`). Off by default.
- From the release (3.8i's exit clock: the first substep with the stick back inside its deadband after a press), on each of
  the 18 control ticks (0.3 s) **while Compress or the crouch is held and Snap is not**, the hips' active twist command is 0
  (`PredictiveController.twistHeld`, before the clamp; the filter and the predictor are fed the command sent). The joint's
  passive spring and damper stay. Tall, Snap, his way (no press) and every tick outside the window are today's.
- `releaseFor` (`wobbleKnobs.ts`, probes only): the window's length for the sensitivity (0.2 s = 12 ticks, 0.4 s = 24).
- Read-out for probes: `AttachedRider.hipsProbe` (`hR`, `hT` in `hips-probe.ts`'s `o` row).

## 2. Controls so far

| control | result |
| --- | --- |
| Unit tests (`src/physics/hipsRelease.test.ts`, 7) | pass: off, every stance's turn and straight ride equals digests recorded at `070d4034` before any line of this code (`out/digests-base.json`); on, tall and Snap equal them; Compress and Crouch are today's until the release, then the twist's command is 0 on 18 ticks, the ankle's command on the first today's; Compress let go at the release rides as today; `releaseFor` 0.2/0.4 give 12/24 ticks; `exitTwist` wins |
| `tsc -b`; vitest by path (`hipsRelease`, `exitKnobs`, `deckHollow`, `stabilityGains`, `bodyWater`, `edgeAhead`, `PhysicalMode`) | clean; **164 of 164** in 7 files (14:54, `out/vitest-1.out`) |
| C5 the Canyon byte check (`scripts/m1-cpu-bench.ts`, `?canyonWaves=true`, 3600 steps, fresh state, this branch's bundle) | snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`: **at the reference** (15:08–15:14) |
| C7 the printed builds | every variant and the report's rides built the asked switches |
| C1 (m8) braced and dry against 3.8j's | **12,305 of 12,305** and **12,801 of 12,801** rows (f, o, w, b), labels 13 of 13 each (`out/c1-m8.out`) |
| C3 (m8) A1 = braced, A2 = dry (his way has no press) | **12,305 of 12,305** and **12,801 of 12,801** rows, labels 13 of 13 (`out/c3.out`) |
| C1 (b1, b2; seed 1, before the stop) | b2 braced = 3.8h `bl` 40,328 of 40,328 rows; b1 braced = 3.8j's 42,010 of 42,010; b1 dry = 3.8j's 42,604 of 42,604 |
| C2 (b2, seed 1) A1's Compress and Crouch turns = 3.8i's E-twist-drop; A1's other rides = braced | **10,911 of 10,911** rows on the common fields; **25,688 of 25,688** (f, o, w, b; the switch's own tick counter `hT` left out) |
| C2 on the report: A1's Big rides, seeds 1–3 (complete) | the 72 Compress and Crouch steer rides identical in every field to 3.8i's E-twist-drop's; the 90 others identical to the braced baseline's (`out/pre-full-hr-big.out`) |

## 3. Preliminary results (to be completed)

*Canyon Big (Hs 2.4 m, Tp 14 s), his address with the braced legs, organic seeds 1 and 3 on the benches (seed 2 stopped on its
last wave), seeds 1–3 on the report's Big rides. H: the heading change toward the steer from tS 1.0 (the `o` row's `hdg`,
world). vS: the `o` row's speed through the water. Paired: the arm less braced on the same ride. `out/pre-bench-b1.out`,
`out/pre-bench-b2.out`.*

- **A1 on the report's Big rides (all three seeds, complete) is exactly the registered prediction:** Big balance falls 50
  against braced's 52; Compress 7 against 9; Crouch 6 and 6; tall 13 and 13; Snap 23 and 23; no Big ride that lasts with braced
  falls. So rule 9's **line 1 is met (7 ≤ 9)** and the Big part of lines 3 and 4 is met.
- **Line 2 fails for A1, by more than registered.** On b1 (seeds 1 and 3), the paired H by tS 2.5 on the Compress turns:
  **−3.99°** median (14 pairs: 1 up, 13 down; mean −3.04°); the registered range was −2.5° to −0.8°. The whole difference is
  the run-on (H(REL + 0.5) − H(REL) −3.99°): letting the hips go cuts the board's turn after the stick comes back, which is
  inside the 1 s turn's heading by tS 2.5. Crouch −1.52° (3 up, 11 down). vS at tS 2.5 unchanged (Compress −0.00, Crouch
  +0.06 m/s). Tall: identical.
- **A2 (with the dry legs)**, b1, two seeds: Compress balance falls 6 of 24 (braced 7, dry 6); line 2 −1.81° (2 up, 11 down);
  **line 3 missed on the bench**: `big:s3:w13:crouch:left` and `:right` (dry's two, not saved) and `big:s3:w6:compress:right`
  (lasts with braced, dry and A1; falls at 2.47 s with A2).
- **b2 (the 2 s turn), two seeds:** A1's Compress run-on −3.52° (9 pairs, all down), balance falls after the release
  Compress 7 against 9; A2's run-on −4.90°, vS at REL + 0.5 +0.79 m/s.
- **m8 (Medium his way to 8 s):** A1 and A2 are braced's and dry's row for row (C3): his way never presses the stick.

**The answer so far:** A1 is E-twist-drop on the deep turns and nothing elsewhere, as registered: the two Compress falls it
saves stay saved and no Snap or tall ride moves. It does not pass rule 9, because line 2 reads the run-on it cuts as a slower
turn. A2 also misses line 3.

## 4. Why this is interim: the game processes were stopped from outside

- At **15:37:18 UTC** every process of this round's background task (the queue `tools/queue.py`, both full reports and all
  eight game processes) went into the stopped state (`T`), and so did another session's background task (a `vitest` run in
  the `lip-smooth` worktree). This session sent no signal. The machine was on AC power then (`pmset` log: AC 15:13–15:57,
  battery from 15:57:23). At 16:02 they were still stopped. I did not resume them: I do not know who stopped them or why.
- **When they resume, the queue finishes by itself** (`<scratch>/38k/jobs-main.txt`): the benches' seed 2, both full reports
  (A1: Medium s2–s3 and the 27 test-wave rides; A2: Big s3, Medium, test wave), the sensitivity (`releaseFor` 0.2 and 0.4,
  seeds 1–3), and the switch-off full report (C4). Then `zsh tools/read-all.sh` writes every reading to `<scratch>/38k/out/`.

## 5. Not done yet

- C4 (the switch-off full report, 227 of 227 and 26 of 26); C1 and C2 on seeds 2 and 3; the benches' seed 2.
- A1's and A2's full reports beyond the Big rides (A2's Big s3, Medium and the test wave; A1's Medium s2–s3 and the test wave);
  lines 3 and 4 in full; every regression line explained (A1's six predicted lines; A2's).
- The duration's sensitivity (0.2 and 0.4 s).
- The README's remaining sections (the arms on each bench in full, prior attempts, For Vicente, predictions against results,
  the edits How the Surfer Moves needs, his decisions, where everything is).

## 6. Where everything is

- Code: `src/physics/AttachedRider.ts` (`hipsRelease`, `hipsLetGo`, `hipsProbe`, the control tick), `src/physics/wobbleKnobs.ts`
  (`releaseFor`), `src/physics/hipsRelease.test.ts`, the plumbing in `RideSession.ts`, `SurfZoneSimulation.ts`,
  `SurfZoneRunner.ts`, `PhysicalMode.ts`, `main.ts`, `scripts/stability-ride.ts`.
- This folder: `BRIEF.md`, `REGISTRATION.md`, `hips-probe.ts`, `tools/` (`queue.py`, `jobs-main.txt`, `label.sh`,
  `read-all.sh`, `bench.py`, `full.py`, `pred_check.py`, `predict.py`, `same_deep.py`, `samerows.py`, `samelabels.py`,
  `trace.py`), `out/`.
- Raw rows: `<scratch>/38k/` (`<scratch>` = `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad`):
  `runs/<b1|b2|m8>/<braced|hr|hrdry|dry|hr02|hr04>/`, `full-hr/`, `full-hrdry/`, `full-off/`, `pre/` (the preliminary labels
  on the finished seeds), `byte/`, `bin/`, `rep/`, `logs/`, `queue-main.log`.
