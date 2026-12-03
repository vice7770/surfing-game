# 3.8n: the surfer sinks into each turn on his own (rule 13)

*Builder: Claude Opus 5.5, high effort, 2026-12-02 22:26 UTC to 2026-12-03 03:19 UTC (paused 00:00–00:32 by the coordinator). Branch `claude/turn-dip`, from `claude/pitch-ledger` `426bdc0e`.
Brief: `BRIEF.md`. Registration: `REGISTRATION.md` (`cd6d089c` with the build, pushed 22:39 UTC, before any Canyon row).
Labels: **M** measured (a row, a run, a test), **I** inferred.*

**Reviewed** by the coordinator (§15): reproduced; the verdict accepted.

**The answer, in seven lines** (rule 9 is judged on b1, the 1 s turn; everything paired with braced on the same rides).
- **No design passes rule 9.** D1 (3.8d's let-go, ported) meets lines 1 and 2 and misses line 3 by one ride; D2 and D3 (the
  clip's sink) meet line 1 and miss lines 2 and 3 (§3, §7). Line 4 is met by both full reports run (D1, D2), and the switch off
  leaves the game as it was (the quick report 26 of 26, the full 227 of 227, the Canyon bytes; §8).
- **The sink is steadier and slower.** Compress falls 7 times of 36 against 9, but turns 7.0° less by tS 2.5 (D2, 21 pairs,
  17 down). Standing tall sinking to Compress's depth falls 11 times against 13 and turns 3.8° less (**M**).
- **Why (M):** the dip turns the board in a little sooner (+3.2° in tS 1.4–1.7, 24 of 26 rides up), then the tuck cannot
  put the board on its rail. For the same lean asked and sent, the tuck's moment on the board is 16 N·m lower in tS
  1.7–2.0 and 25 N·m lower in 2.0–2.3 (29–33 against 45–57 N·m), under 3.8c's 55–60 N·m step: the rail stays 10° flatter,
  the yaw rate is 11–26°/s lower, and the run-on after the release is 7° shorter (§4).
- **D3's extra lean** (k about 1.12 while the dip runs) gives standing tall's dip its turn back (+2.1° by tS 2.5, the
  run-on +2.7°), but not Compress's: the tuck's moment is still 13–24 N·m short (§4).
- **D1** reproduces 3.8d's rows exactly (23,615 of 23,615): Compress 5 falls of 36, +2.0° by tS 2.5, one slow ride lost in the
  foam inside the stance change (§3).
- **The dip's shape matches the clip's order but not its depth or its rail:** down in 0.38–0.48 s, at the low 0.4–0.5 s, home
  1.5–1.65 s after the onset; the hips at 53 % (tall's dip, in the clip's 45–55 %) and 38 % (Compress's, below it); but at
  the low the board is flat (rail 3–6° in Compress's dip) where the clip's rider has it on its rail (§5).
- **His way (m8, steered):** the sink adds no fall below 4 m/s (8 and 9 against 10) but brings five (D2) and six (D3) falls
  0.65–1.8 s sooner, at 3–6 m/s, most just after the release; D1 brings five sooner too, three of them at a crawl (§6). Nothing here is ready for his ride.

## 1. The designs

One switch, `?turnDip=…`, off by default, pinned off online (`main.ts`; `turnDip.test.ts` reads it), carried by
`scripts/stability-ride.ts` (`RIDER_KEYS`, unchanged since 3.8d). Code: `src/physics/AttachedRider.ts` (`dipStep`,
`dipLeanAsk`, the dip's lines in `prepareLeg`, `TURN_DIP_LOW`, `TURN_DIP_RETURN`, `TURN_DIP_HOME`), the type in
`RideSession.ts` and `SurfZoneSimulation.ts`, the parse in `PhysicalMode.leanMetresSwitch`.

| arm | value | what it does |
| --- | --- | --- |
| A0 | none | braced, his address (`…&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced`) |
| D1 | `on` | 3.8d's port, unchanged: as the stick leaves its deadband with Compress held, Compress is let go for 0.25 s, then pressed again |
| D2 | `sink` | the clip's dip: at the stick's onset the legs' target goes to the next rung below the stance held (tall → 0.30 m, Compress → 0.45 m), holds to 0.7 s after the onset or the stick's return, then eases back over 0.6 s to the stance held, never above it |
| D3 | `sink-lean` | D2, and while the dip is alive the lean asked × momentRatio(the legs' depth) / momentRatio(the stance held) (rule 10) |

- **Crouch:** with `deepen=on` the crouch key is already the tuck (0.45 m), the last rung of the ladder and of the plant.
  It has no rung below, so no design changes it (**M**: the crouch rides of every arm equal A0's, §6).
- **Snap:** no dip fires under Snap, and Snap held ends one (**M**: unit test; the Snap rides of the full report).
- **Physics only (rule 2):** the dip moves the target the legs' own motors follow. The descent takes Compress's existing
  leg rules (load-paced, no crouch hold), the rise is caught as letting Compress go is (`projectionCatch`). The stance's
  room is keyed on the dip's depth; the balance's plant reads the depth reached through its four rungs (`stanceDeep`
  ships on). No force, motor, bound, gain, weight or sense is added or changed.
- **Rule 12:** the target is never shallower than the stance held, and the tall projection (`EXTENSION_TALL`) never fires
  out of a dip (the dip is not Compress let go).

## 2. The benches as run (M)

- **The pause:** from 00:00–00:01 to 00:32 UTC on 2026-12-03 the coordinator paused this round's game processes (SIGSTOP, then
  SIGCONT) while Vicente played: the full reports' rides and drivers. Every wall-clock time or duration of the full
  reports below includes about 31 minutes of that pause. Physics steps on the sea's fixed clock, so a pause changes no row, only the
  wall-clock times in the logs.

- **Probe:** 3.8l's `pitch-probe.ts`, unchanged, bundled from `cd6d089c` (`<scratch>/38n/bin/dip-probe.mjs`). One process per
  sea and seed, the arms as variants on the same water. Queue `tools/queue.py`, jobs `jobs-main.txt`, log `out/queue-main.log`
  (22:39–23:29 UTC, at most 4 of mine and 7 machine-wide at each start).
- **Big** (Hs 2.4 m, Tp 14 s), seeds 1–3, tall / Compress / Crouch × left / right / straight and the twin: b1 (stick tS 1.0–2.0,
  hold 5) and b2 (stick 1.0–3.0, hold 6), D1, D2, D3. A0 = 3.8l's `b1/braced` and `b2/braced` rows (§8: equal to my rerun).
- **m8:** Medium (Hs 1.4 m, Tp 11 s), seeds 1–3, `hisway:left|right` (Compress from 0.2 s, the trim released at 4.4 m/s, the
  stick tS 1.0–2.0), `hisway` and the twin, held to 8 s; A0 and the three arms. 3.8l's `m8` was the unsteered `hisway`
  only (its `st` is 0 on every row), so it could carry no dip; its rows are the control here (§8).
- **Labels:** the report's own cause rule (`tools/label.sh`: `stability-report.mjs --mode full --only big|med --reuse`, each arm
  with its own `--extra`). My braced labels equal 3.8k's file for file.
- **Readers:** `tools/dip_bench.py` (falls, H, run-on, vS, lean, the dip; `out/bench-{b1,b2,m8}.out`), `tools/windows.py`
  (the chain by window; `out/windows-*.out`), `tools/m8_falls.py` (`out/m8-falls.out`), `tools/samerows.py`.

## 3. Rule 9 and both goals, b1 (the 1 s turn), per stance (M)

*Balance falls inside the steer / after the release (of 36 turns per stance); H the paired heading toward the steer from
tS 1.0, median (pairs; up/down); the run-on H(REL + 0.5) − H(REL); lost = rides lasting with braced that fall.*

| arm | stance | balance falls | H by tS 2.0 | H by tS 2.5 | run-on | vS at REL+0.5 / +1.5 (m/s) | lost |
| --- | --- | --- | --- | --- | --- | --- | --- |
| braced | tall / Compress / Crouch | 0/13, 0/9, 0/6 | — | — | — | — | — |
| D1 `on` | tall, Crouch | identical to braced (every row) | | | | | 0 |
| D1 `on` | Compress | **0/5** | +4.88 (25; 24/1) | **+2.00** (21; 11/10) | −2.46 | −0.33 / −0.21 | 1 |
| D2 `sink` | tall | 0/11 | −1.93 (28; 7/21) | −3.75 (20; 3/17) | −0.95 | +0.21 / +0.15 | 1 |
| D2 `sink` | Compress | **0/7** | −0.73 (25; 11/14) | **−7.03** (21; 4/17) | −6.92 | −0.09 / −0.14 | 3 |
| D3 `sink-lean` | tall | 1/13 | −0.88 (27; 12/15) | +2.14 (20; 13/7) | +2.67 | +0.17 / +0.04 | 2 |
| D3 `sink-lean` | Compress | **0/7** | −0.69 (26; 12/14) | **−6.07** (21; 3/18) | −6.93 | −0.13 / −0.20 | 3 |
| D2, D3 | Crouch | identical to braced (every row: no rung below the tuck) | | | | | 0 |

- **Rule 9 on b1:** D1 lines 1 ✓ (5 ≤ 9), 2 ✓ (+2.00), 3 ✗ (`big:s3:w3:compress:right`, whitewater at tS 1.50, inside the
  stance change; 3.8d's own ride). D2 lines 1 ✓ (7), 2 ✗ (−7.03), 3 ✗ (4: `s1:w11:compress:right` 4.92, `s1:w6:compress:left`
  4.78, `s1:w9:none:left` 2.10, `s3:w7:compress:right` 2.25). D3 lines 1 ✓ (7), 2 ✗ (−6.07), 3 ✗ (5: the same Compress three,
  `s1:w9:none:left` 2.08, `s2:w6:none:left` 4.50).
- **The rides lost, read** (`tools/lost.py`, `out/lost-b1.out`, `out/lost-b2.out`): D2's and D3's three Compress losses are the
  §4 chain ride by ride. At the release (tS 2.0) braced's board is at 19–21° of roll, the sink's at 2–6° with the legs still at
  0.42 m; the board rolls in late, after the release, and the rider falls at 2.25–2.28 s (`s3:w7`) or late in the hold, near
  4.7–4.9 s (`s1:w6`, `s1:w11`). The tall loss `s1:w9:none:left` is a ride braced itself barely lasts (its lowest reserve is
  0 at tS 1.90); D3's `s2:w6:none:left` falls at 4.50 after turning 9° more than braced by tS 2.5. D1's one loss is 3.8d's.
- **Rides each arm saves** (falling with braced, lasting with it): D1 4, D2 8, D3 6.
- **Straight rides:** every arm's 54 straight rides equal braced's row for row, and no dip clock runs on any of them (the
  trigger never fires on a straight ride).

**b2, the 2 s turn** (REL 3.0; falls inside / after):

| arm | tall | Compress | Crouch | Compress H by tS 2.5 / 3.0 | Compress run-on | tall H by tS 2.5 / 3.0 | lost |
| --- | --- | --- | --- | --- | --- | --- | --- |
| braced | 9/11 | 9/11 | 8/10 | — | — | — | — |
| D1 | 9/11 | 6/12 | 8/10 | +1.12 / **+7.65** (14; 12/2) | −6.59 (11) | 0 / 0 | 0 |
| D2 | 9/12 | 8/11 | 8/10 | −6.18 / −4.02 (11; 3/8) | −13.39 (10) | −3.84 / −12.89 | 3 |
| D3 | 9/12 | 7/12 | 8/10 | −5.84 / −2.76 (12; 4/8) | −18.63 (9) | +2.59 / +0.63 | 2 |

- On b2 the sink costs Compress its turn **while the stick is still held** (−6.2° by tS 2.5, the release at 3.0), so the loss is
  the dip's, not the release's (§4).

## 4. Why the sink turns Compress less (M, b1; `out/windows-b1*.out`, b2 the same in `out/windows-b2*.out`)

Window means per ride, paired with braced (median of the difference; up/down), Compress, D2:

| tS | the legs (m, below the stance) | feet's load (N) | rider's moment `pM` (N·m) | rail (°) | yaw rate (°/s) | heading gained (°) |
| --- | --- | --- | --- | --- | --- | --- |
| 1.0–1.2 | 0.333 (+0.034), going down | +21 (34/0) | −0.1 | −0.0 | +0.4 | +0.07 |
| 1.2–1.4 | 0.412 (+0.112) | −37 (0/26) | −2.3 | −0.5 | +1.8 | +0.37 |
| 1.4–1.7 | 0.445 (+0.145), the low | +46 (26/0) | −5.3 | −2.1 | +6.4 | **+3.15** (24/2) |
| 1.7–2.0 | 0.442, the return starts | −23 | **−15.9** (0/25) | **−10.0** (0/25) | −10.6 | −2.09 |
| 2.0–2.3 | 0.377, rising | −46 | **−24.8** | −9.7 | **−26.3** | **−6.27** (0/21) |
| 2.3–2.6 | 0.313, home | −49 | −18.1 | −2.4 | −6.7 | −1.95 |

- The lean asked (`ask`) and the lean the balance tracks (`rBank`) are the same as braced's in every window (+0): the stick and
  the balance ask the tuck for the same lean. The body leans 9° less after tS 1.7 (bank −9.2, 0/25).
- So the deficit is the moment: at the same lean, the tuck's lower body puts 30–45 % less moment on the board than Compress
  does (29–33 against 45–57 N·m), and the board does not step onto its rail (3.8c: the step at 55–60 N·m). The turn then
  waits for the board.
- **I:** this is 3.8d §1.1's finding (the balance asks the tuck for 20 % less moment than tall's) and 3.8c's (the same angle is
  fewer metres over the rail), now as the depth changes within one turn; the measured deficit (30–45 %) is larger than the
  plan's ratio says (about 10 % tuck against Compress), so a lean scaled by the plan's ratio (D3) cannot close it.
- **D3** (`out/windows-b1-moment.out`): the lean tracked is +3.1, +5.1, +5.8° higher in tS 1.2–2.0 (k about 1.12, **I** from
  `rBank`/`ask`); the moment is still −3.6, −12.9, −23.5 N·m and the rail −2.0, −9.8, −9.7°. Standing tall's dip (to Compress's
  depth) needs less: with D3 its moment is +2.8 to +7.9 N·m over braced from tS 1.7, its rail +1.7 to +2.6°, and its turn +2.1°.
- **D1, the opposite order** (`out/windows-b1.out`): the legs rise in tS 1.0–1.4 (the board unloaded by 25 N, then +74 N as the
  drop is caught), and drop back to Compress at tS 1.7–2.0 with +80 N on the feet: the rail +4.8°, the yaw rate +19°/s, +5.9° of
  heading in that window (24/1). Loaded as the board rolls in, the rail is set; unloaded into a tuck, it is not.

## 5. The dip against the clip (M rows; the hips' share I)

| | onset depth | low | 90 % of the way | at the low | home (clock ends) | hips at the deepest | largest yaw rate after the onset |
| --- | --- | --- | --- | --- | --- | --- | --- |
| D2 tall (b1) | 0.001 m | 0.300 (deepest 0.311) | +0.48 s | 0.38 s | +1.65 s | 53 % | +0.76 s (braced +0.84) |
| D2 Compress (b1) | 0.299 | 0.450 (0.449) | +0.38 s | 0.47 s | +1.50 s | 38 % | +0.60 s (braced +0.67) |
| D3 | as D2 (tall 53 %, Compress 38 %) | | | | | | |
| D1 Compress (b1) | 0.296 | rises, then 0.329 | +0.78 s (back down) | 0.27 s | +1.00 s | 51 % | +0.72 s |
| the clip (video read 31) | tall, 70–85 % | 45–55 % | about 0.4 s | up to about 0.4 s | about 0.8 s back up | 45–55 % | the low at the turn's entry |

- The order and the times are the clip's: down in 0.4–0.5 s, a low of 0.4–0.5 s, back over about 1 s; the low lands before the
  largest yaw rate. Braced's own Compress sinks to 0.311 m in that window by the balance's knee drop alone; braced's tall to
  0.252 m.
- **Two misses:** Compress's dip goes to 38 %, below the clip's 45–55 % band (tall's dip lands in it); and at the clip's low the
  board is on its rail with the body leaning 20–30° in the image, where the game's Compress dip sits on a nearly flat board
  (rail 2.6° median through the steer, 3.3° in tS 1.7–2.0; braced 13°) and leans 9° less after tS 1.7.
- The hips' share is (0.78 − depth) / 0.88 with the leg's rest for the hip (the spring's sag not counted): an inference.

## 6. His way, steered (m8; `out/bench-m8.out`, `out/m8-falls.out`) (M)

26 steered rides per arm (13 waves × left/right). None lasts 8 s in any arm, braced included, so line 3 cannot be read here.

| arm | balance falls by 5 s / 8 s | of them below 4 m/s (0.25 s before) | falls 0.25 s or more sooner than braced | H by tS 2.5 | run-on |
| --- | --- | --- | --- | --- | --- |
| braced | 7 / 12 | 10 | — | — | — |
| D1 | 11 / 12 | 9 | 5 (at 1.9, 3.2, 6.8, −0.3, −0.5 m/s) | +0.46 (16; 8/8) | −8.03 |
| D2 | 9 / 13 | 8 | 5 (at 3.5–6.1 m/s), and `s2:w5:hisway:right` whitewater → balance at 2.25 s | −1.59 (18; 8/10) | −1.46 |
| D3 | 8 / 13 | 9 | 6 (at 3.0–6.0 m/s: the same five and `s3:w12:left` 5.67 → 5.02 s), and the same whitewater → balance | −0.25 (18; 9/9) | −2.07 |

- The sooner falls of D2 and D3 come 0.7–1.8 s after the release (`s1:w6:left` 3.55 → 2.75 s, `s2:w2` left and right 4.55 / 4.38
  → 2.78 / 2.80 s, `s2:w11` left and right 3.82 / 4.13 → 2.90 / 3.12 s), at 3.5–6 m/s: rule 5's slow end, where a Compress
  rider must not fall. **The sink fails rule 5 on his way.** D1's sooner falls are three at a crawl (physics', his ruling of
  14:40) and two at 3.2 and 6.8 m/s.
- **m8 as the straight-ride control** (the coordinator's reading; REGISTRATION note 1): the unsteered `hisway` never presses the
  stick, so no dip fires; every arm's `hisway` rows equal braced's, 12,305 of 12,305 f, o, w and b rows each
  (`out/samerows-m8-straight.out`). The steered `hisway:left|right` above is the extra bench, registered before any row.

## 7. The full reports (line 4) and the regressions

*`npm run report:stability`'s bundles from `cd6d089c` (`<scratch>/38n/rep/`), `--mode full`, the baseline's build
(`&cueLater=on&plantFloor=6&legTwist=braced`) plus the arm's switch; read against `baseline-full.json` (braced, `d5331fba`)
with 3.8l's `lines.py` and 3.8k's `regs.py` (copied to `tools/`).*

**D2 (`sink`)** (`out/report-full-D2.md`, `out/full-D2-lines.out`, `out/full-D2-regs.out`; 23:41–00:57 UTC, 75.2 min of wall
time including the 31-minute pause, 3 jobs):

| group | balance falls (D2 / baseline) | wave | whitewater | lasting |
| --- | --- | --- | --- | --- |
| big | 48 / 52 | 54 / 54 | 3 / 3 | 57 / 53 |
| med | 16 / 16 | 14 / 14 | 3 / 3 | 6 / 6 |
| tw-catch | 11 / 11 | 0 / 0 | 0 / 0 | 2 / 2 |
| tw-ride | 13 / 13 | 0 / 0 | 0 / 0 | 0 / 0 |

- **Line 4 met** (no group more balance falls). **Line 3 missed:** the same four Big rides the bench loses (the report's Big
  rides fall as the bench's do). 8 Big rides falling in the baseline last with D2.
- **The trigger in the report:** all 54 Snap rides and all 21 unsteered `hisway` rides equal the baseline in every field (75 of
  75): the dip never fires in Snap or without the stick.
- **The regressions, all explained** (18 report lines on 17 rides):
  - **Big Compress, the §4 chain (8 rides):** three lost (`s1:w6:left` 4.78, `s1:w11:right` 4.92, `s3:w7:right` 2.25), one
    sooner (`s2:w10:left` 2.53 against 3.77), four lowest reserves 0.10–0.31 lower on rides that last (`s1:w11:left`,
    `s2:w6` left and right, `s3:w6:right`). In every one the course is 4–19° behind the baseline's at tS 2.5 (at 2.25 for `s3:w7`) (the
    board rolls in late out of the tuck), and the low reserve or the fall comes as the rider turns late, after the release.
  - **Big tall `s1:w9:left` (lost, 2.10):** the baseline's own ride reaches a reserve of 0 at tS 1.90 and survives; D2's
    reaches 0 at 2.02 and falls. A borderline ride.
  - **Medium tall turns, five rides 0.25–0.67 s sooner** (`s2:w11` left and right, `s2:w2:right`, `s3:w12:left`,
    `s3:w6:right`): standing tall's dip at about 7 m/s; the course at tS 2.0 is from 4° ahead to 12° behind, the board slows to 2–4 m/s
    after the release and the rider falls at 3.5–4.1 s against 3.75–4.77 s. The group's count is unchanged (16 / 16): the
    same rides fall, sooner.
  - **The test wave, three rides sooner** (`tw-catch:none:left` 3.40 against 3.82, `tw-catch:compress:right` 3.23 against
    4.28, `tw-ride:compress:right` 2.62 against 4.82): the course at tS 2.0 is from 1° ahead to 19° behind, and the board turns
    late (the same chain); the falls come 0.4–2.2 s sooner.

**D1 (`on`)** (`out/report-full-D1.md`, `out/full-D1-lines.out`, `out/full-D1-regs.out`; 00:57–03:01 UTC, 123 min, 1 job,
beside 3.8o's runs; after the pause):

| group | balance falls (D1 / baseline) | wave | whitewater | lasting |
| --- | --- | --- | --- | --- |
| big | 48 / 52 | 54 / 54 | 4 / 3 | 56 / 53 |
| med | 16 / 16 | 14 / 14 | 3 / 3 | 6 / 6 |
| tw-catch | 11 / 11 | 0 / 0 | 0 / 0 | 2 / 2 |
| tw-ride | 13 / 13 | 0 / 0 | 0 / 0 | 0 / 0 |

- **Line 4 met; line 3 missed by one ride** (`big:s3:w3:compress:right`, whitewater at 1.50: 3.8d's ride). Four Compress rides
  falling in the baseline last with D1. D1 changes only Compress (every tall, Crouch, Snap and `hisway` ride is the baseline's:
  187 of 227 ride lines identical in every field, the 40 others all Compress).
- **The regressions, all explained** (15 report lines on 14 rides): **twelve lowest reserves lower on Compress rides that still
  last** (by 0.10–0.25), every one at tS 1.07–1.90, inside D1's stance change (the let-go at the onset, the drop caught at about
  1.75–1.9 s); the lost ride (its reserve reaches 0 at 1.47, in the stance change, and the foam takes it at 1.50); and two test-wave
  Compress turns that fall 1.2 and 1.3 s sooner (`tw-catch:compress:right` 3.08 against 4.28, `tw-ride:compress:right` 3.48
  against 4.82), their reserve at 0 from 2.28 and 3.45 s. Four Big Compress wave falls also come sooner (the report's "other
  changes": `s2:w12` and `s2:w16`).
- **So D1 by rule 9:** lines 1 (5 ≤ 9), 2 (+2.00) and 4 met, line 3 missed by one ride; and it brings his way's falls sooner
  (§6). As 3.8d found, it is not offered.

## 8. Controls

- **The switch off, the full report** (`out/report-full-off.md`, `out/full-off-lines.out`; 23:47–02:24 UTC, 1 job, the
  31-minute pause inside): 227 of 227 ride lines identical in every field to the braced baseline, 0 regressions, every group
  equal. **A slip of mine:** I edited `tools/controls.sh` (the coordinator's surfer-track cap) while this run's `zsh` was still
  reading it; at its end the shell read the shifted file and started the same full report a second time at 02:24 into the same
  folder. I stopped it at 03:02. The first run's `rides.jsonl` and `report.md` (both written 02:24) are the record; the second
  run had rewritten `big_s1.jsonl` and `big_s2.jsonl` with the same build and truncated `big_s3.jsonl`, so I reran `big:s3` alone
  into `<scratch>/38n/full-off-s3/` (03:02–03:18 UTC): its 54 ride lines equal the first run's and the baseline's in every
  field, and its `big_s3.jsonl` now stands in `full-off/` (the truncated file kept beside it as `big_s3.truncated-by-the-duplicate.jsonl`).
- **The switch off, the quick report** (`out/report-quick-off.md`, `out/quick-off-lines.out`; 23:28–23:41 UTC): 26 of 26 ride
  lines identical in every field, 0 regressions.

| control | result |
| --- | --- |
| A0 rerun in this build (seed 1, b1 and b2) against 3.8l's braced rows | identical: b1 52,503 of 52,503 rows, b2 50,398 of 50,398 (f, o, w, b, p) (`out/samerows-ctl.out`) |
| D1 against 3.8d's `D` rows (Compress left, right, straight; seeds 1–3) | identical: 23,615 of 23,615 f and o rows on the shared fields (`out/samerows-D1-38d.out`) |
| m8's unsteered `hisway` (braced) against 3.8l's `m8/braced` | identical: 6,159 of 6,159 (`out/samerows-m8-hisway.out`) |
| m8's unsteered `hisway`, each arm against braced (the straight-ride control) | identical: 12,305 of 12,305 for D1, D2 and D3 (`out/samerows-m8-straight.out`) |
| the trigger | no dip clock on any straight ride of any arm; every straight and Crouch ride of D2 and D3 equals braced's (`out/bench-*.out`); Snap: the unit test (and the full report's Snap rides, §7) |
| Canyon byte check, fresh spin-up, 3,600 steps, this build | snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`: the reference (`out/byte-check.out`) |
| `tsc -b` | clean |
| touched suites by path (`turnDip`, `leanMetres`, `stabilityGains` (the gain lock), `PhysicalMode`, `AttachedRider`, `AttachedRider.deepCrouch`, `RideSession`) | 319 passed, 8 expected fails (`out/vitest-1.out`) |

## 9. For Vicente

- You asked for the surfer to sink into each turn on his own. I built it two ways and tested 3.8d's old dip beside them.
- **The sink (D2):** when you push the stick, his legs go one step lower (tall → Compress depth, Compress → the tuck), stay
  there about half a second, then come back to the stance you hold. It looks like your clip's timing.
- **It makes him steadier, but the turn is slower.** In Compress he falls 7 times in 36 turns instead of 9, but turns 7° less.
- **Why:** in the tuck, the same lean pushes the board less. The board does not tip onto its rail, so it turns late. Your clip's
  rider has the board on its rail at his lowest point. Ours does not get there.
- **D3** (the sink with more lean) fixes this for standing tall, but not for Compress.
- **His way, slow:** the sink makes five or six rides fall about 1 s sooner, at 3–6 m/s, just after the turn. That breaks your
  rule 5.
- **3.8d's old dip (D1)** still turns 2° more with 5 falls, but loses the same slow ride in the foam, and it also brings falls sooner
  on your way.
- **Nothing is ready for your ride.** Next idea: sink into the turn only once the board is already on its rail, or sink less
  (to the middle of the gap), so the push stays high enough to tip the board.

## 10. Predictions against results (REGISTRATION §5)

| prediction | result |
| --- | --- |
| D1 reproduces 3.8d's rows; 5 falls, +2.0°, one ride lost | **met exactly** (23,615 of 23,615 rows; 5; +2.00; `s3:w3:compress:right`) |
| D2: 90 % at +0.45–0.6 s (tall), +0.3–0.4 s (Compress) | met: +0.48 and +0.38 s |
| D2: hips 53–56 % (tall), 37–39 % (Compress) | met: 53.3 % and 37.6 % |
| D2: the low before the largest yaw rate | met (the low +0.38–0.48 s; the yaw peak +0.60–0.76 s) |
| D2 Compress H by 2.5 +0 to +4°; falls 7–12 | **wrong on the turn** (−7.03°); falls met (7) |
| D2 tall H −3 to +5°; falls 10–14 | met (−3.75; 11) |
| D2 run-on within ±2° | **wrong** for Compress (−6.92); met for tall (−0.95) |
| D2 bank during the steer +1 to +4° | **wrong**: Compress −1.15°, tall +0.16° (after the release −8.7 and −4.2°) |
| D2 vS within ±0.3 m/s | met |
| D2 rides lost 0–2 | **wrong**: 4 (D3 5) |
| D3 H +0.5 to +2° over D2 | met for Compress (+1.0); tall +5.9 over D2 |
| m8: falls by 8 s within ±1 of A0's | met (12 / 12 / 13 / 13); but the falls come sooner (not predicted) |
| no arm passes all four lines; D1 meets 1 and 2 and misses 3 | met |

## 11. The edits How the Surfer Moves needs (for the coordinator; the page lives on `claude/ride-everything`)

1. **The switches list** (where `?turnDip=on` is "a test only (your Ruling C)", in the 3.8d entry): `?turnDip=on` is now D1 of
   3.8n, and rule 13 replaces Ruling C's open question. Add `?turnDip=sink` and `?turnDip=sink-lean` (3.8n, on
   `claude/turn-dip`, with `?legTwist=braced`): what they do (§1) and the result in plain words (§9): steadier (Compress 7
   falls of 36), 7° slower, the board stays off its rail in the tuck; D3 helps standing tall only; his way falls sooner; not
   served.
2. **`prepareLeg()` (the legs' chip):** one sentence: with `?turnDip=sink`, the legs' target goes one rung lower at the
   stick's onset and comes back to the stance held (`dipStep`), at the legs' own pace.
3. **The "Beside it" paragraph on the dip:** after "On 2 December you ruled that the surfer sinks into each turn on his own…",
   add 3.8n's result: the measured reason the sink is slower (the tuck's moment 30–45 % lower at the same lean, under the
   55–60 N·m step; §4), and that the dip's timing matches the clip but its low does not put the board on the rail (§5).
4. **The numbers it quotes:** none of the page's numbers is re-measured by this round (3.8d's dip rows reproduce exactly).

## 12. What is his to decide

- Nothing is offered for his ride: no arm passes rule 9, and D2/D3 fail rule 5 on his way (§6).
- Whether a next round should try the sink **after** the rail is set (the order of D1: unload, then load as the board rolls
  in), or a shallower sink, is the coordinator's to plan (rule 8).

## 13. What is not done

- The full report for D3 (it misses line 2 on b1, so the brief does not require it).
- No speed-gated variant (the registration's named follow-up): the sink's sooner falls on his way come at 3–6 m/s, above any
  gate that would leave the Big turns untouched, so a gate would not have fixed them (**I**).
- No timing sweep of `TURN_DIP_LOW` or `TURN_DIP_RETURN` (one design each, as registered).

## 14. Where everything is

- **This folder:** `BRIEF.md`, `REGISTRATION.md`, this README, `jobs-main.txt`, `vitest.probe.config.ts`, `explore/flat.test.ts`
  (the flat-water development runs), `tools/` (`queue.py`, `label.sh`, `controls.sh`, `dip_bench.py`, `windows.py`,
  `m8_falls.py`, `samerows.py`), `out/` (every reader's output, the queue log, the byte check, the tests).
- **The probe:** 3.8l's `../pitch-ledger/pitch-probe.ts`, unchanged.
- **The code:** `src/physics/AttachedRider.ts` (`TurnDip`, `TURN_DIP_LOW`, `TURN_DIP_RETURN`, `TURN_DIP_HOME`, `dipStep`,
  `dipLeanAsk`, the dip's lines in `prepareLeg`, `dipProbe`), `src/physics/RideSession.ts`, `src/wave/SurfZoneSimulation.ts`,
  `src/game/PhysicalMode.ts` (`leanMetresSwitch`), `src/physics/turnDip.test.ts`. `main.ts` already pins `turnDip: undefined`.
- **Raw rows** (`<scratch>/38n/`, `<scratch>` =
  `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad`):
  `runs/{b1,b2}/{braced,braced-ctl,D1,D2,D3}/big_s*.jsonl` and `rides.jsonl` (`braced` links 3.8l's rows), `runs/m8/{braced,D1,D2,D3}/med_s*.jsonl`;
  `bin/dip-probe.mjs`, `rep/` (the report's bundles), `byte/`, `quick-off/`, `full-*/`, `logs/`, `out/`, `explore/`.
- **Recompute:** `cd <scratch>/38n; zsh <tools>/label.sh; REL=2.0 python3 -I <tools>/dip_bench.py runs/b1 D1 D2 D3`
  (`REL=3.0 … runs/b2`; `GROUP=med REL=2.0 … runs/m8`); `python3 -I <tools>/windows.py runs/b1/D2 runs/b1/braced`
  (`FIELDS=pM,ask,rBank,rail,gain` for §4's moment); `python3 -I <tools>/m8_falls.py runs/m8`;
  `SCRIPTS=compress:left,compress:right,compress:straight python3 -I <tools>/samerows.py runs/b1/D1 ../38d/runs/D`.

## 15. The coordinator's review

*Claude Opus 5.5, the surfer track's coordinator, 2026-12-03, written from 03:21 UTC. My own reader on the raw rows
(`<scratch>/38n/`), saved with its output in `review/` (`r38n.py` is my 3.8k reader with this round's arms). I started no game
process.*

### 15.1 Reproduced

- **The 1 s turn (b1), balance falls tall / Compress / Crouch:** braced 13 / 9 / 6, D1 13 / 5 / 6, D2 11 / 7 / 6, D3 14 / 7 / 6.
  Crouch is untouched, as designed.
- **Compress, paired with braced:**
  - D1: H by tS 2.5 +2.00° (21 pairs; 11 up, 10 down); the run-on −2.46°; vS at 2.5 −0.33 m/s.
  - D2: −7.03° (21; 4 up, 17 down); the run-on −6.92°; vS −0.09 m/s.
  - D3: −6.07° (21; 3 up, 18 down); the run-on −6.93°.
- **Line 3 on b1:** D1 loses `big:s3:w3:compress:right`. D2 loses 4 rides and D3 loses 5, as §3 names.
- **The 2 s turn:** the deep stances' balance falls after the release are braced 21, D1 22, D2 21, D3 22, which is §3's Compress
  count plus Crouch's 10. My pooled deep H by 3.0 reads +0.00, because Crouch's unchanged pairs carry the median. §3's
  Compress-only −6.2° is the reading to quote.
- **m8, all 39 rides of each arm (steered and unsteered):** balance falls 18 / 18 / 19 / 19. That is §6's steered 12 / 12 / 13 / 13
  plus the 6 unsteered falls, identical in every arm.

### 15.2 Not re-run by me

- The moment deficit behind §4 (29–33 against 45–57 N·m), the dip's timeline and depth (§5), the m8 falls coming sooner (§6),
  the full reports' lines, the controls, and the incident's rerun (§8). These are the builder's.

### 15.3 Readings of my own

1. **The dip's timing is right; its low is in the wrong place.** The low lands where the clip's does in time (+0.38–0.48 s), but
   the board is nearly flat there (rail about 3°). The clip's rider has the board on its rail at his lowest point. In the game,
   sinking takes away the push that tips the board (3.8c's finding, met again).
2. **D1 is the only design that helps both goals:** 5 falls against 9, +2.0°. It misses line 3 by the one slow ride in the foam
   inside the stance change, the instability he felt when he did the dip by hand.

### 15.4 Verdict

- **I accept the builder's verdict:** no design passes rule 9, and nothing is served. The switches stay unmerged, off by
  default.
- **What it settles:** a deeper body at turn entry, as built, cannot tip the board. The low has to come with the rail: the
  feet or the hips must set the rail, or the sink must come once the rail is set.
- **Next, under rule 8:** the dip's order and depth (sinking once the board is on its rail, and a shallower sink), beside 3.8p's
  board-first reversal.
