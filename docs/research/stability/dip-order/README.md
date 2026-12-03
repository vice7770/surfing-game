# 3.8q: the dip's order and depth (rule 13, second round)

*Builder: Claude Opus 5.5, high effort, 2026-12-03 from 03:21 UTC. Branch `claude/dip-order`, from `claude/turn-dip` `d9a46108`.
Brief: `BRIEF.md`. Registration: `REGISTRATION.md` (`35e9251e`, pushed 03:32 UTC with the build `a20dd697`, before any Canyon row).
Labels: **M** measured (a row, a run, a test), **I** inferred.*

**The answer, in six lines** (rule 9 judged on b1, the 1 s turn, paired with braced on the same rides).
- **E1, the sink once the rail is set, is the slowest design yet** (**M**): Compress −8.9° by tS 2.5 (22 pairs, 21 down), the
  run-on −12.7°, 4 rides lost. It waits well (+0.54 s, the rail at 8.3°), but the tuck then takes the board back off its rail:
  at the low the rail is 8.5° against braced's 20.8°, the moment 23.5 N·m lower. 8° is not "on the rail"; the board is still
  under 3.8c's step, and sinking drops it back.
- **E2, the shallower sink, is nearly level and steadier** (**M**): Compress 6 falls of 36 against 9, −0.85° by tS 2.5 (23 pairs;
  9 up, 14 down), 1 ride lost. Its hips at the low are 46 %, inside the clip's 45–55 % band, and the moment at the low is
  only 1.9–3.5 N·m under braced's. Standing tall falls 7 times against 13, but turns 5.4° less. It misses lines 2 and 3.
- **E3, D1 only at 7.5 m/s or more, meets lines 1–3 on b1, but in sample** (**M**): 5 falls, +0.00° (9 up, 5 down, 9 equal),
  0 lost, every ride equal row for row to D1's or braced's as registered. The gate was fitted on these same rides. Line 4 and
  its full report: §6.
- **His way (rule 5, m8 steered)** (**M**): E1 and E2 each bring 7 falls 0.25 s or more sooner than braced's, 4 and 3 of them below
  4 m/s; E3 brings none (its dip fires on 8 of 26 his-way turns only).
- **What it settles** (**I**): the depth, not the order, decides the moment. Sinking to the tuck at any time takes the board off
  its rail; half the depth keeps most of the moment.
- **Nothing is ready for his ride on the evidence here** unless the coordinator accepts E3's in-sample pass (§8).

## 1. The designs (`?turnDip=…`, off by default, pinned off online)

| arm | value | what it does |
| --- | --- | --- |
| E1 | `sink-rail` | D2's sink, armed at the stick's onset; it starts once the board's rail toward the steer reaches 8° (`TURN_DIP_RAIL`) or 0.6 s after the onset (`TURN_DIP_WAIT`); the hold and the return run from that start; the stick back before the start disarms it |
| E2 | `sink-half` | D2 to half the gap to the next rung (`TURN_DIP_HALF`): tall to 0.15 m, Compress to 0.375 m |
| E3 | `on-fast` | 3.8d's D1 (let Compress go 0.25 s, then press again), only when the board's speed through the water at the onset is at least 7.5 m/s (`TURN_DIP_GATE`) |

- **Code** (`a20dd697`): `src/physics/AttachedRider.ts` (the constants after `TURN_DIP_HOME`; `TurnDip`; the options' note;
  `dipRail`, `dipWait`, `dipHalf`, `dipGate`; `dipStep(h, rail)`; the 3.8d onset line in `prepareBank`), the type in
  `RideSession.ts` and `SurfZoneSimulation.ts`, the parse in `PhysicalMode.leanMetresSwitch`, the test `src/physics/dipOrder.test.ts`.
- **The thresholds and their sources** are in the registration (§0–1): 8° is braced's Compress crossing at +0.53 s median
  (3.8n's rows); 0.6 s its 90th percentile; 7.5 m/s the midpoint between the onset speeds of D1's losses (≤ 6.43 m/s) and its gains
  (≥ 8.49 m/s), a fit (**I**).
- **The rules kept** (**M**, the unit test and the bench): every straight ride and every crouch ride of every arm equals braced's
  row for row; no dip under Snap; until E1's start, and on every E3 press below the gate, the ride is braced's bit for bit. The
  legs move along the target they already follow (rule 2), never above the stance held (rule 12).

## 2. The benches as run (M)

- **Probe:** 3.8l's `pitch-probe.ts`, unchanged, bundled from `a20dd697` (`<scratch>/38q/bin/dip-probe.mjs`). One process per sea
  and seed, the arms as variants. Queue `tools/queue.py`, jobs `jobs-main.txt`, log `out/queue-main.log`.
- **Big** seeds 1–3, b1 (stick 1.0–2.0, hold 5) and b2 (1.0–3.0, hold 6), E1–E3: 03:32–04:06 UTC. **m8** (Medium, his way steered
  and unsteered, held to 8 s) seeds 1–3: 04:04–04:25. **The control** (seed 1, b1: braced, D1, D2 rerun): 04:00–04:21.
- **Caps:** at most 3 of mine and the surfer track's 6 until about 03:45 UTC; then, on the coordinator's word (the wave track
  idle), at most 4 of mine and none started at 8 machine-wide. The first queue was stopped at 04:00 (its running jobs ran on) and
  `queue2` (the same file with the track's cap read from `TRACK`) took the rest.
- **A0, D1, D2:** 3.8n's rows (`runs/{b1,b2,m8}/{braced,D1,D2}` link them), standing in by the control (§7).
- **Readers:** `tools/dip_bench.py` (3.8n's, plus E1's start and the rail and moment at the low), `windows.py`, `lost.py`,
  `rule5.py` (new), `e3_check.py` (new), `m8_falls.py`, `samerows.py`; `lines.py` and `regs.py` for the full report.

## 3. Rule 9 and both goals, b1 (the 1 s turn) (M; `out/bench-b1.out`)

*Balance falls inside / after the release (of 36 turns per stance); H the paired heading toward the steer from tS 1.0, median
(pairs; up/down); the run-on H(REL + 0.5) − H(REL); lost = rides lasting with braced that fall.*

| arm | stance | balance falls | H by tS 2.0 | H by tS 2.5 | run-on | lost |
| --- | --- | --- | --- | --- | --- | --- |
| braced | tall / Compress / Crouch | 0/13, 0/9, 0/6 | — | — | — | — |
| D1 (3.8n) | Compress | 0/5 | +4.88 | +2.00 (21; 11/10) | −2.46 | 1 |
| D2 (3.8n) | Compress | 0/7 | −0.73 | −7.03 (21; 4/17) | −6.92 | 3 |
| **E1** `sink-rail` | tall | 0/14 | −0.90 | −3.57 (19; 4/15) | −3.03 | 1 |
| **E1** | Compress | **0/5** | +2.36 (26; 24/2) | **−8.93** (22; 1/21) | −12.65 | 3 |
| **E2** `sink-half` | tall | **0/7** | −2.91 | −5.41 (22; 2/20) | −2.83 | 0 |
| **E2** | Compress | **0/6** | +0.69 (28; 21/7) | **−0.85** (23; 9/14) | −1.95 | 1 |
| **E3** `on-fast` | Compress | **0/5** | +3.39 (28; 18/0) | **+0.00** (23; 9/5, 9 equal) | +0.00 | 0 |
| E1, E2, E3 | Crouch; E3 tall | identical to braced (every row) | | | | 0 |

- **Rule 9 on b1:**
  - E1: line 1 ✓ (5), line 2 ✗ (−8.93), line 3 ✗ (4: `s1:w11:compress:left` 5.00, `s1:w6:compress:left` 4.92,
    `s3:w3:compress:left` whitewater 4.80, `s1:w9:none:left` 2.20, the borderline ride 3.8n also lost).
  - E2: line 1 ✓ (6), line 2 ✗ (−0.85), line 3 ✗ (1: `s3:w13:compress:left`, balance 3.45).
  - E3: lines 1 ✓ (5), 2 ✓ (+0.00, by the tie), 3 ✓ (0). **In sample** (§0 of the registration). Line 4: §6.
- **Rides each arm saves** (falling with braced, lasting with it): E1 6, E2 10 (6 of them tall), E3 4 (D1's four).
- **The lost rides, read** (`out/lost-b1.out`): E1's Compress losses are the sink's chain: at the release the board is at 8.6–19°
  of roll (braced 18–23°) with the legs at 0.45 m, and by tS 2.25 E1 has turned 3.6–6.8° less; the reserve falls to 0.005–0.05 and
  the rider goes late in the hold. E2's one loss is the other way: it turns 5° more than braced by tS 2.5 (roll 39° against 30°,
  bank 50° against 39°) and goes over at 3.45 s.
- **b2, the 2 s turn** (`out/bench-b2.out`; Compress falls inside / after, H by tS 2.5 / 3.0): braced 9/11; E1 4/13, −7.75 / −15.49;
  E2 6/12, −0.86 / +0.21; E3 6/13, +0.00 / +0.14. No arm loses a b2 ride. Tall on b2: E2 7/13 against 9/11, −5.58° by 2.5.

## 4. Why (M, b1, Compress; `out/windows-b1-E1-moment.out`, `out/windows-b1-E2-moment.out`, `out/bench-b1.out`)

Window medians, paired with braced (the lean asked and tracked are braced's in every window, +0):

| tS | E1: moment `pM` (N·m) | E1: rail (°) | E1: heading gained (°) | E2: moment | E2: rail | E2: heading gained |
| --- | --- | --- | --- | --- | --- | --- |
| 1.4–1.7 | −0.6 | −0.0 | +0.12 | +0.0 | +0.5 | +1.12 |
| 1.7–2.0 | −8.5 (3/23) | −3.7 (0/26) | +2.27 (21/5) | −3.8 | −2.0 | −0.11 |
| 2.0–2.3 | **−26.9** (2/20) | **−12.3** (0/22) | **−7.84** (0/22) | −1.5 | −2.8 | −1.22 |
| 2.3–2.6 | −11.0 | −6.3 | −3.47 | +1.9 | +0.7 | +0.96 |

- **E1** starts at +0.54 s median (10–90 % 0.02–0.60; the rail then 8.3°); the legs are at 0.45 m by about +0.9 s, just as braced's
  board steps onto its rail (braced's moment about 60 N·m and rail about 19° in tS 2.0–2.3). The sink's descent first turns the
  board a little sooner (+2.3°), then at the low the moment is 27 N·m short and the board rolls back (at the deepest: rail 8.5°
  against 20.8°, moment 43.3 against 66.9 N·m). **I:** 8° of rail is below 3.8c's step (the board goes over only past 55–60 N·m),
  so the rail is not yet "set" when the sink starts, and sinking then takes away the moment that would set it. A later start
  would put the sink after the release, where it cuts the run-on that rule 9 now counts.
- **E2** loses at most 3.8 N·m in any window (D2 lost 16–25), and the rail at most 2.8°. At the deepest (0.375 m): rail 10.4°
  (braced 13.4°, paired −1.4°), moment 28.2 N·m (paired −3.5). Over the low: −0.2° and −1.9 N·m. The turn by tS 2.0 is +0.7°;
  the small deficit comes in the run-on (−1.95°).
- **E3** at its catch (the deepest, tS 2.0): the rail +2.1°, the moment +1.0 N·m over braced's, as D1's (3.8n §4).
- **Tall's half dip (E2, to 0.15 m)** turns the board in later: the moment −7.8 N·m and the rail −4.2° in tS 1.7–2.0, the heading
  −4.5° there; it falls 7 times against 13 (**M**). **I:** the same trade as 3.8n's D2 in Compress, smaller.

## 5. The dip against the clip (M rows; the hips' share I)

| | start (from the stick) | low | 90 % of the way | at the low | home | hips at the deepest | the rail at the deepest (braced) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| E1 tall (b1) | +0.43 s | 0.300 (0.325) | +0.38 s after the start | 0.40 s | +2.05 s | 52 % | 26.3° (25.9°) |
| E1 Compress | +0.54 s | 0.450 (0.446) | +0.37 s | 0.20 s | +1.22 s | 38 % | 8.5° (20.8°) |
| E2 tall | +0.00 s | 0.150 (0.223) | +0.35 s | 0.88 s | +1.65 s | 63 % | 17.3° (21.6°) |
| E2 Compress | +0.00 s | 0.375 (0.375) | +0.32 s | 0.67 s | +1.43 s | **46 %** | 10.4° (13.4°) |
| D2 Compress (3.8n) | +0.00 s | 0.450 | +0.38 s | 0.47 s | +1.50 s | 38 % | 1.6° (12.7°) |
| the clip (video read 31) | the turn's entry | | about 0.4 s | up to 0.4 s | about 0.8 s up | 45–55 % | on its rail |

- E2's Compress dip is the first to land in the clip's depth band; its timing is D2's. E1's low comes on a board falling back off
  its rail, not on one set.

## 6. The full report for E3 (line 4) and its regressions

*Running at the hand-back (started 04:21 UTC, `--jobs 2`, into `<scratch>/38q/full-E3/`). Also running: the held-out check of E3's gate (REGISTRATION note 1: b1 on Big seeds 4 and 5, braced, D1, E3, into `<scratch>/38q/runs/h1/`). Neither is read here.*

## 7. His way (m8) and controls

**His way, steered** (`out/rule5-m8.out`, `out/m8-falls.out`, `out/bench-m8.out`; 26 steered rides per arm, none lasts 8 s in any arm):

| arm | balance falls by 5 s / 8 s | falls 0.25 s or more sooner than braced | of them below 4 m/s (0.25 s before) |
| --- | --- | --- | --- |
| braced | 7 / 12 | — | — |
| D1 (3.8n) | 11 / 12 | 5 | 4 (at −0.5 to 3.2 m/s) |
| D2 (3.8n) | 9 / 13 | 5 | 1 |
| E1 | 11 / 12 | 7 (at −1.3 to 7.3 m/s) | 4 (−1.3, 0.3, 1.4, 2.3 m/s) |
| E2 | 9 / 12 | 7 (at 1.4 to 6.9 m/s) | 3 (1.4, 2.5, 3.8 m/s) |
| E3 | 7 / 12 | **0** | 0 |

- **Rule 5:** E1 and E2 fail it as D2 did: sooner falls 1–2 s after the release at 4.8–7.3 m/s, where a Compress rider must not fall,
  besides those at a crawl. E3 meets it here: its dip fires on 8 of the 26 steered turns (onsets 7.59–8.56 m/s), and those rides
  are D1's, none of whose falls there comes 0.25 s sooner. **In sample** too: the gate was set from these rides.
- **m8 unsteered** (`hisway`): every arm's rides equal braced's (the dip never fires without the stick).

**Controls:**

| control | result |
| --- | --- |
| braced, D1 and D2 rerun in this build (seed 1, b1) against 3.8n's rows | identical: 21,024 of 21,024, 21,295 of 21,295, 21,382 of 21,382 `f` and `o` rows (`out/samerows-ctl.out`) |
| E3 against its registered composition | every ride equal to D1's (onset ≥ 7.5 m/s) or braced's on every shared `f` and `o` field: b1 78 + 84, b2 78 + 84, m8 12 + 27 (`out/e3-check-*.out`) |
| straight and crouch rides | every arm's equal to braced's on b1 and b2 (54 of 54 straight; crouch every row) |
| the quick report, switch off (03:44–04:28 UTC) | 26 of 26 ride lines identical in every field to the braced baseline, 0 regressions (`out/quick-off-lines.out`, `out/report-quick-off.md`) |
| the Canyon byte check (fresh spin-up, 3,600 steps, 04:28–04:33 UTC) | snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`: the reference (`out/byte-check.out`) |
| `tsc -b` | clean |
| touched suites by path (`turnDip`, `dipOrder`, `leanMetres`, `stabilityGains`, `PhysicalMode`, `AttachedRider*`, `RideSession`) | 328 passed, 8 expected fails (`out/vitest-1.out`) |

## 8. For Vicente

- You asked that he sinks into each turn on his own. This round tried three ways.
- **Sink once the board is on its rail (E1):** he waits until the board tips a little, then sinks. The board tips back, and the
  turn is 9° slower. This is the worst so far.
- **Sink half as deep (E2):** he sinks to halfway between your stances. In Compress he falls 6 times in 36 instead of 9 and turns
  about 1° less. His hips at the low look like your clip's. But one ride that lasts today falls, and on your way some falls come
  sooner after the turn.
- **3.8d's dip, only when fast (E3):** below 7.5 m/s he does not dip at all. It keeps that dip's gains (5 falls, no ride lost,
  no turn lost) and none of its slow losses. But I chose 7.5 m/s from these same rides, so this is not yet proof. And he dips on
  only half the turns, so it does not fully follow your rule 13.
- **What I learned:** going as deep as the tuck always takes the board off its rail. Going half as deep almost does not.

## 9. The edits How the Surfer Moves needs (for the coordinator; the page lives on `claude/ride-everything`)

1. **The switches list:** add `?turnDip=sink-rail`, `?turnDip=sink-half` and `?turnDip=on-fast` (3.8q, `claude/dip-order`, with
   `?legTwist=braced`), each with §8's one line; not served unless the coordinator decides otherwise.
2. **`prepareLeg()` (the legs' chip):** one sentence: with `?turnDip=sink-half` the legs' target goes half a rung lower at the
   stick's onset; with `?turnDip=sink-rail` it waits for the board's rail (8°) first.
3. **The "Beside it" paragraph on the dip**, after 3.8n's result: 3.8q's: sinking to the tuck at any moment takes the board off its
   rail (E1: rail 8.5° against 20.8°, moment 27 N·m short); half the depth keeps the moment within about 4 N·m and the hips in the
   clip's band; 3.8d's dip gated at 7.5 m/s keeps its gains without its slow losses, in sample.
4. **The version line:** 3.8q's result. No number the page quotes is re-measured (D1 and D2 reproduce exactly).

## 10. Predictions against results (REGISTRATION §5)

| prediction | result |
| --- | --- |
| E3 composed exactly: b1 5 falls, +0.00 (9/5, 9 zero), 0 lost; b2 19; m8 12, none sooner | **met exactly** (every ride equal to its source, §7) |
| E1 start +0.45–0.6 s Compress (tall +0.4–0.5), rail 8–9° | met: +0.54 and +0.43 s, 8.3° |
| E1 rail at the deepest within −4 to +2° of braced's, moment 5–15 N·m below | **wrong**: −9.8° and −23.5 N·m (as bad as D2's) |
| E1 Compress H −4 to 0°, falls 6–10, lost 1–3 | **wrong** on the turn (−8.93) and the falls (5); lost 3 met |
| E2 low at +0.25–0.35 s; moment at the deepest 8–14 N·m under | 90 % at +0.32 s met; **wrong**: only 3.5 under |
| E2 Compress H −4 to −1, falls 7–10, lost 1–3 | H −0.85 just outside; falls 6 (one under); lost 1 met |
| tall H −2 to +2 (E1, E2) | **wrong**: −3.57 and −5.41 |
| m8: E1 and E2 2–5 sooner falls | 7 each (more than predicted) |
| E3 meets lines 1–3, E1 and E2 miss line 2 | met |

## 11. What is his to decide, and the coordinator's

- **E3's pass is in sample.** Whether to treat it as a pass (and serve it for his ride), or to test the gate first on rides it was not
  fitted on (other seeds, the full report's Medium and test-wave turns), is the coordinator's.
- **E3 dips on about half the Big turns and a third of his-way turns.** Whether a speed-gated dip honours rule 13 ("each turn") is
  his.
- **E2 is the nearest sink** (6 falls, −0.85°, hips in the clip's band). A next round could try a sink between E2's and the tuck,
  or E2 with E3's speed gate, or E2's sink in Compress only (its tall trade is a turn 5° slower for 6 fewer falls).

## 12. What is not done

- The full reports for E1 and E2 (both miss line 2 on b1; the brief does not require them).
- No sweep of E1's threshold or of E2's share (one design each, as registered).

## 13. Where everything is

- **This folder:** `BRIEF.md`, `REGISTRATION.md`, this README, `jobs-main.txt`, `vitest.probe.config.ts`, `explore/flat.test.ts`,
  `tools/` (`build.sh`, `queue.py`, `label.sh`, `controls.sh`, `dip_bench.py`, `windows.py`, `lost.py`, `rule5.py`, `e3_check.py`,
  `m8_falls.py`, `samerows.py`, `lines.py`, `regs.py`, `pre_rail.py`, `pre_gate.py`), `out/` (every reader's output and log).
- **Raw rows** (`<scratch>/38q/`, `<scratch>` =
  `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad`):
  `runs/{b1,b2}/{E1,E2,E3}/big_s*.jsonl` and `rides.jsonl`, `runs/b1/{braced,D1,D2}-ctl/`, `runs/m8/{E1,E2,E3}/`, the links to
  3.8n's `braced`, `D1`, `D2`; `bin/`, `rep/`, `byte/`, `quick-off/`, `full-E3/`, `logs/`, `out/`, `explore/`.
- **Recompute:** `cd <scratch>/38q; zsh <tools>/label.sh; REL=2.0 python3 -I <tools>/dip_bench.py runs/b1 E1 E2 E3` (`REL=3.0 …
  runs/b2`; `GROUP=med REL=2.0 … runs/m8`); `FIELDS=pM,ask,rBank,rail,gain python3 -I <tools>/windows.py runs/b1/E1 runs/b1/braced`;
  `python3 -I <tools>/rule5.py runs/m8`; `GATE=7.5 python3 -I <tools>/e3_check.py runs/b1`; `SEEDS=1 python3 -I <tools>/samerows.py
  runs/b1/D1-ctl runs/b1/D1`.

## 14. The coordinator's review

*Claude Opus 5.5, the surfer track's coordinator, 2026-12-03, written from 05:38 UTC. My own readers on the raw rows
(`<scratch>/38q/`), saved with their outputs in `review/`. I read the held-out seeds and E3's full report, which finished after the
hand-back. I started no game process.*

### 14.1 Reproduced (`review/r38q.py`, `r38q.out`)

- **The 1 s turn (b1), balance falls tall / Compress / Crouch:**
  - braced 13 / 9 / 6;
  - E1 14 / 5 / 6, losing 4 rides;
  - E2 7 / 6 / 6, losing 1 ride (`big:s3:w13:compress:left`);
  - E3 13 / 5 / 6, losing 0.
- **Compress H by tS 2.5, paired with braced:** E1 −8.93° (22 pairs; 1 up, 21 down), E2 −0.85° (23; 9 up, 14 down), E3 +0.00°
  (23; 9 up, 5 down).
- **D1 and D2** reproduce 3.8n's figures.

### 14.2 The held-out seeds, read by me (`review/h1.py`, `h1.out`)

- **b1 on Canyon Big seeds 4–5:**

  | arm | Compress balance falls (14 turns) | lost | Compress H by tS 2.5 |
  | --- | --- | --- | --- |
  | braced | 4 | — | — |
  | D1 | 3 | 0 | +1.24° (10 pairs; 7 up, 3 down) |
  | E3 | 4 | 0 | +0.00° (10 pairs; 4 up, 2 down) |

  - Tall and Crouch are unchanged in every arm (2 and 4 falls).
- **E3's in-sample pass does not replicate:** its speed gate, fitted on seeds 1–3, keeps no fall away on seeds 4–5.
- **D1's gain does replicate:** fewer falls, a positive turn, and nothing lost on these seeds.

### 14.3 E3's full report (line 4; `review/rule9_E3.out`; the report's own output in `<scratch>/38q/full-E3.out`)

- **The groups:** test-wave catch 11, test-wave ride 13, Medium 16, Big 48, against braced's 11, 13, 16 and 52. Line 4 is met, and no
  lasting ride is lost.
- **11 regression lines (Exit 1), my explanation:**
  - Nine are lowest-reserve dips of 0.10–0.17 on Big Compress rides that still last.
  - Two are test-wave Compress rides falling sooner: catch +3.08 against +4.28 s, ride +3.48 against +4.82 s.
  - These are D1's own lines, cut down by the gate. 3.8n's D1 report had twelve reserve dips inside the stance change and two
    test-wave Compress turns falling sooner.
- **6 improvement lines.**

### 14.4 Readings of my own

1. **The depth decides the board's moment, not the order.** E1, sinking once the rail is set, still takes the board back off its
   rail at 8.5°. E2, half the depth, keeps the moment (−3.5 N·m) and makes him steadier (tall 7 against 13), but it turns no
   faster.
2. **The best entry dip so far is D1, ungated.** Over seeds 1–5 it gives 8 Compress falls against braced's 13, with a positive turn
   on both sets. Its costs are the one slow ride in the foam on seed 3 (line 3) and sooner falls at a crawl on his way (rule 5).
   The gate that removes those costs also removes the gain.

### 14.5 Verdict

- **No design passes robustly.** E1 and E2 miss lines 2 and 3, and rule 5. E3 meets lines 1–4 on seeds 1–3, by a tie on line 2,
  but not on the held-out seeds. Nothing is served. The switches stay unmerged, off by default.
- **For Vicente:** whether a dip that skips the slow turns still honours rule 13's "each turn" is moot while the gated dip shows no
  gain.
