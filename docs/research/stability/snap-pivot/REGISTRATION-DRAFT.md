# 3.9s: draft registration for phase 2

**Claude (Fable 5.2, xhigh), the round's designer. A draft.** It governs no row. It becomes `REGISTRATION.md` only on the coordinator's go, with any changes, committed and pushed before the first probe row; that commit's time is then recorded against the first row of each batch.

It follows [BRIEF.md](BRIEF.md) §5 (phase 2), §6, Amendment A and Amendment B, and phase 1's [README.md](README.md).

## 1. The questions

1. **The entry (E).** Can the rider's own feet and legs make the lean at the pace the water allows and stop it where the stick asks, on flat water and on the first climbs, with no more falls than today?
2. **The first turn.** Does E bring the first turn up the face onto its course in time (lines T1–T5)?
3. **The drift (D).** On top of E, can he stand on a bounded slide, and at which speeds?
4. **The quarter turn as registered.** Does F1 fail the way phase 1 says (arm D70), so that the verdict rests on rows?

## 2. The arms

Every arm is made inside the solve from the body's own commands, within their bounds. Nothing touches the board from outside and nothing uses `applyImpulse`.

| arm | what |
| --- | --- |
| **A0** | off. Byte-equal to 3.9r's and 3.9h's A0 rows (control C1) |
| **E-a** | the entry to a top of 45° (the stick × 45°), paced at 60°/s, the rail and the nose's catch |
| **E-b** | E-a paced at 80°/s, the nose also turned up to 3° out of the turn while the body tips |
| **E-c** | E-b to the stick's full 50°, the weight eased back to 0.52 m while the lean is held |
| **D30** | E-c; once the body's bank passes 40° the weight goes to 0.42 m and the tail steps out by the stick × 30° over 0.20 s, stays 0.15 s, and is let back over 0.30 s as the weight comes forward |
| **D70** | the registered quarter turn: the tail stepped out 70° over 0.20 s from 0.15 s after the press, held to the release. Flat water at 7.0 and 9.4 m/s only |

**The entry's law** (README §5.1, `tools/sketch.py` `tip_run`), each step, on the measured bank, rail, speed and load:
- the bank's rate wanted is the pace, eased to nothing at the top over 0.12 s;
- the ankle's rest is set so the rail goes where the hull leaves the fins just the drift of that rate, within `ANKLE_REST_RANGE` and the room at the rail's bite, the rail never asked past 45°;
- the legs' twist turns the nose for what the rail cannot give yet: out of the turn while tipping (E-b, E-c: 3° at most), into it to slow and hold the bank; within `min(TWIST_BODY_TORQUE, grip)` and `TWIST_BODY_RANGE`;
- a press on the outside rail of 60 N·m for 0.10 s starts it (the feet's edge is 93 N·m).

**The window.** It opens when the stick leaves its deadband (first climbs) or at Snap's press (flat water, the face). It shuts when the bank is within 2° of the ask and slower than 10°/s, or after 1.2 s, whichever is first. D's window runs to 0.5 s after the release. Outside the window the balance is today's and the probe is shut.

**How it reaches the solve.** Through `PredictiveController.held` (`predictiveBalance.ts`:2100, :2369–2370; 3.8p's): the commands held are the ones sent, and the filter and the predictor are fed them. The weight's station is the drive's trim. If a smoke run shows `held` cannot be set from a probe file without a `src` change, the batch stops and the coordinator is asked.

## 3. The benches

- **Flat water,** as 3.9r's D1: 7.0, 9.4 and 11.4 m/s, his way, full stick, holds of 0.6 and 1.0 s, both sides, and one half-stick cell per speed. **Plus a 5.0 m/s cell** at every line (Amendment A, item 3). Probe: 3.9r's `snap-probe.ts` and `snap-tap.ts`, copied into this folder.
- **The Canyon's face,** as 3.9r's D2: Big, `barBreak=vb`, the `top` and `cut` bots at their three speeds, seeds 1–5. Probe: 3.9r's `snap-face.ts`.
- **The first climbs,** as 3.9h's A0: both drives (stick 0.5 s after standing, and stick as he stands), Big, seeds 1–5: 52 rides, 42 labelled first climbs. Probe: 3.9h's `climb-probe.ts`, `climb-held.ts` and `tools/`, taken with `git show claude/climb-back:...` as files in this folder. Arms A0, E-a, E-b, E-c only.

At most two game processes; `<scratch>/39s/caps` is read before each start; nothing starts while `<scratch>/39s/HOLD` exists. Nothing is run twice.

## 4. Controls

- **C1, the off arm.** A0's rows are byte-equal to 3.9r's A0 rows on flat water and the face, and to 3.9h's A0 rows on the first climbs, wherever the drive and seed are shared. Run first. A difference stops the batch.
- **C2, shut outside the window.** In every arm, each ride's rows before the window opens are byte-equal to A0's.
- **C3, inside the bounds.** Every command sent in a window is within the ankle's rest range and room, the twist's torque, grip and range. One step outside voids the cell.
- **C4, the ledger.** The yaw ledger closes within 10 % over each window (F4).
- **C5, the law's inputs.** The law reads only what the body has: its bank, the rail, the speed through the water, the load. It reads no future row and no wave state.

## 5. Measures

**Per snap** (the brief's list): the heading at +0.25, +0.5, +0.75 and +1.0 s; the time to 45° and to 90°; the fins' attack and the tail's slide; the yaw ledger by term; the body's lean, twist and angular momentum; the lowest balance reserve; the fall, its time and cause; the speed 1.0 s after the quarter turn. **Amendment A:** the course's turn at +0.5, +1.0 and +1.5 s; the heading kept at +1.5 s; the slip 1.0 s after the release.

**For the entry:** the bank at +0.25, +0.5, +0.75 and +1.0 s; the time to half the ask and to within 2° of it; the bank's peak over the ask; the rail's peak; the nose's most out and most in; the weight's station; and the water's side force less the balance line W·tan(bank) − M/h (so a failure names the term that was missing).

**For the first turn,** by 3.9h's own rules and tools: the time from the stick's full lock to t_k; its three parts (README §5.5); the bank and rail at t_k; back or not; the rail past 50°; the falls in T4's two windows.

## 6. Lines

**The pivot (as registered, unchanged):**
- **F1, the pace:** flat water at 7.0 and 9.4 m/s, full stick: the median time from the press to 90° of heading is at most 0.8 s, and the median heading at +0.5 s is at least 45°.
- **F1b, the exit:** 1.0 s after the release the slip is under 15°, and the heading has come back by no more than 20° from its peak.
- **F2, the falls:** no more than today's Snap. Within 2 s of the release: 20 of 36 on flat water, 110 of 114 `top`, 78 of 117 `cut`. In the whole ride: 25 of 36 on flat water. The plain carve beside them: 15 of 24.
- **F3:** of the cells that reach 90°, the rider is still on 1.0 s after in at least half.
- **F4, physical:** the ledger closes within 10 %; every newton-metre is the body's (its reaction in the body, within the twist and grip bounds) or the water's; no force acts only to turn the board.
- Every line is also reported at 5.0 m/s. Reported, not pass lines: the speed 1.0 s after the quarter turn, the half-stick cells, the body's positions against clip 41.

**The first turn (Amendment B's draft, kept):**
- **T1, the pace:** the median time from the stick's full lock to t_k is at most 1.3 s. Today 2.20 s.
- **T2, back in time:** at least 11 of the 42 come back within 6 m of the crest at 8 m/s or more. "Back" is 3.9h's "arrived": within 4 s of the label, before the speed falls under 6 m/s. Today none.
- **T3, the lean stops:** fewer first climbs with the rail past 50° than today's 12 of 42.
- **T4, the falls:** no more than today's A0 on the same climbs, in two windows: from the stick to 1.0 s after t_k (to 4 s where t_k is never reached), and over the whole 8 s. Today: 19 of 42 fall before t_k and none of the 42 stands 8 s; the first window's exact count is read from 3.9h's rows with its own tools and written here before any row.
- **T5, physical:** as F4.

**One measure sharpened, and why.** T3 counts the rail only. An arm could pass it by leaning less than the stick asks. So beside T3 the registration reports the bank at t_k against the ask, and an arm whose median bank at t_k is more than 5° under its ask is marked "passes T3 by under-leaning". No target is loosened.

**The F lines decide the pivot and the T lines the first turn.** An arm may pass one set and fail the other. Both are reported for every arm, and stability and agility are reported side by side.

## 7. Predictions (written before any row)

| | prediction | chance |
| --- | --- | --- |
| P1 | C1 holds at the first try | 0.90 |
| P2 | E-a, flat water at 9.4 m/s, hold 1.0 s: the median bank is within 2° of 45° by +1.0 s and never past 50° | 0.45 |
| P3 | E-a, flat water: the median heading at +1.0 s is at least 35° at 7.0 m/s (today 19°) and 22° at 9.4 m/s (today 13°) | 0.50 |
| P4 | E-a passes F2 on flat water (20 of 36 or fewer within 2 s of the release) | 0.45 |
| P5 | E-a passes F2 on the face for `top` (110 of 114 or fewer) / for `cut` (78 of 117 or fewer) | 0.60 / 0.40 |
| P6 | F1 passes on any arm at 7.0 and 9.4 m/s | 0.02 |
| P7 | D70: in at least nine cells of ten the rider is off within 1.0 s of the press or the board is under 2 m/s | 0.85 |
| P8 | D30 at 5.0 and 7.0 m/s: the rider is on 1.0 s after the release in at least half the cells | 0.35 |
| P9 | D30 at 9.4 m/s and on the face: the rider is on 1.0 s after the release in under a quarter of the cells | 0.70 |
| P10 | D30 at 7.0 m/s: the median heading at +1.0 s is at least 55° | 0.40 |
| P11 | The first climbs, the best of E-a, E-b, E-c: the body is at half its ask within 0.55 s of the full lock (today 0.87 s) | 0.55 |
| P12 | T1 passes (1.3 s) / the median is at most 1.7 s | 0.25 / 0.50 |
| P13 | T2 passes (11 of 42 back at 8 m/s or more) | 0.25 |
| P14 | T3 passes without under-leaning | 0.50 |
| P15 | T4 passes in both windows | 0.35 |
| P16 | T1 to T5 all pass for one arm | 0.12 |

## 8. What each outcome means

- **E holds its lean and passes the T lines:** the first turn has a design, and phase 3 writes it with its switch and build phases.
- **E holds its lean, T1 fails, T2–T4 pass:** the first turn is faster and no worse, short of the wave's time. It goes to Vicente with the numbers.
- **E does not hold its lean** (P2 and P11 both fail): the law is wrong in the game. The side-force measure says which term. The first turn stops there and card T's option B goes to him.
- **F1 fails on every arm** (expected): the verdict for the pivot as registered is "not without falls", with D30's and E's numbers as the closest candidates and what failed first. By his rule the pivot is not forced.
- **D30 rides at 7.0 m/s and under and not at 9.4 m/s** (expected): the drift exists only where the board is slow. That is his question 2.

## 9. The order, and where it stops

1. A0 on all three benches: C1.
2. E-a on flat water. If more than 30 of 36 fall within 2 s of the release, or C3 is broken, stop and report before any other arm.
3. E-b, E-c on flat water; E-a, E-b, E-c on the first climbs; then the face.
4. D30 and D70 only if E-a or E-b passed P2, and only after Vicente's answer to his first question.

It stops for good, as the brief says, if the only route needs the water's model changed, if every route needs a force that is not physical, or if the next step is a choice only Vicente can make.
