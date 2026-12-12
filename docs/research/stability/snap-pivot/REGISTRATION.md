# 3.9s: the registration for phase 2

**Claude (Fable 5.2, xhigh), the round's designer. Written 2026-12-12, 00:26 UTC, before any probe row.** It governs every probe row of phase 2. The commit that carries it is pushed before the first row; that commit's time is recorded in the [README](README.md) against the first row of each batch.

It follows [BRIEF.md](BRIEF.md) §5 (phase 2), §6, Amendment A and Amendment B, and phase 1's [README.md](README.md). Phase 1 committed it as a draft (`REGISTRATION-DRAFT.md`, e091a8d9). The coordinator reviewed the draft at 00:12 UTC and gave the go for the entry arms with changes. Vicente answered the four questions at 00:19:12 UTC (§10).

## 0. What changed from the draft, and why

1. **D70 runs after E's flat-water arms, whatever P2 says** (the coordinator: it is the registered target, so F1's verdict must rest on rows). If it cannot be made within the body's bounds, that is its result.
2. **D30 is released** by Vicente's answer 1. My own gate stays: it runs only if E-a or E-b passes P2, since it is built on E-c.
3. **No top is set for the first turn** (his answer 4). E-a and E-b (45°) and E-c (50°) are all measured and reported side by side against T1–T5.
4. **The hook's stop rule.** If any part needs a `src` change, the batch stops and the coordinator is sent the smallest seam: the diff, off by default, inert unless a probe sets it, byte-equal with it off.
5. **T4's first window is counted** from 3.9h's rows: 25 of 42 (§6).
6. **The first-climb bench is named correctly.** The draft said "stick 0.5 s after standing, and stick as he stands". 3.9h's 52 rides and 42 labelled first climbs are its phase 1's two drives: the stick at full lock from 0.5 s (`hisway:climb`) and from 1.0 s (`hisway:climb1`) after standing. Those are the bench.
7. **Four things the draft left open are fixed here** (found reading the code after the checkpoint; none is a line or a prediction):
   - **The legs' twist is added to the balance's own twist command, not put in its place.** With the twist's command replaced, nothing would keep the trunk turning with the board through the turn. The ankle's command is replaced, as drafted.
   - **The weight's station is the feet's pressure target** (`copShift`, the rider's own, `AttachedRider.ts`:2746 and :8083; 3.9r's `tail10` used it), not the drive's trim. Under Snap the game moves the pressure target itself (toward 0.39 m), so a trim could not hold 0.52 m there.
   - **The tops are shares of the game's own ask**: 0.9 of it for E-a and E-b (45° at full stick), all of it for E-c (50°). So a half stick or a slow board asks less of the entry, as it does of the game.
   - **A reversal.** The entry opens only once the body is within 10° of upright or already leans the stick's way (§2). Until then the balance is today's.
8. **A smoke cell is named** (§3), so the hook, the signs and the controls are checked on a speed no bench uses.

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
| **E-a** | the entry to a top of 0.9 of the ask (45° at full stick), paced at 60°/s; the rail, and the nose turned into the turn for the catch |
| **E-b** | E-a paced at 80°/s, the nose also turned up to 3° out of the turn while the body tips |
| **E-c** | E-b to the whole ask (50° at full stick), the weight's station held at 0.52 m from the window's opening until the stick is back inside its deadband |
| **D30** | E-c; once the body's bank passes 40° the weight's station goes to 0.42 m and the tail is stepped out by the stick × 30° over 0.20 s, stays 0.15 s, and is let back over 0.30 s as the station returns to 0.52 m |
| **D70** | the registered quarter turn: from 0.15 s after the press the tail is stepped out toward 70° over 0.20 s and held there to the release, the weight's station at the rear foot (0.30 m). The ankle is the balance's. Flat water at 7.0 and 9.4 m/s only |

**The entry's law** (README §5.1; `tools/sketch.py` `tip_run`). Each control tick (1/60 s), in the stick's own side, it reads the body's bank and its rate, the rail on the water, the speed through the water, the load through the feet, the leg's length and the feet's centre of pressure. Then:
- **The top** is the arm's share of the stick's own ask now (the stick × 50°, under the game's own cap by speed).
- **The bank's rate wanted** is the pace, eased to nothing at the top over 0.12 s: the smaller of the pace and (top − bank) / 0.12 s, and no less than minus the pace.
- **The drift** is the fins' attack that this rate makes: asin(rate × leg × cos(bank) / speed), held within ±30°. Its side force is the game's own fin law on the board's own three fins.
- **The rail wanted** is the rail whose hull carries the rest: load × W × tan(bank) less the drift's fin force, through the hull's measured share of load × W × tan(rail) (README §2.3). It is held within the ankle's reach of the body (the ankle's rest range and its room at the rail's bite), at 0° or more, and at 45° or less.
- **The ankle's rest** is set so the deck goes to that rail and carries the water's righting moment there (76 N·m × tanh(rail / 14°) × load, over the ankle's 800 N·m/rad). The rest is never set further from the ankle's angle now than the soles' own moment allows (load × 0.13 m, about 93 N·m; tighter than today's game, which does not bound it).
- **The nose wanted** is the fins' attack that carries what the hull leaves at the rail measured (load × W × tan(bank) − the righting moment / leg − the hull's force), less the drift. It is held between minus the arm's "out" bound (0° for E-a, 3° for E-b and E-c) and 16° into the turn.
- **The legs' twist** adds the torque that holds that nose: the fins' own yaw moment about the centre of pressure at that attack, by the game's fin law. It is added to the balance's twist command, and the total is bound by min(`TWIST_BODY_TORQUE`, grip) as today's is. The trunk's own range (`TWIST_BODY_RANGE`, the game's stop) bounds how long it can last.
- **The start.** For the first 0.10 s the rest is set so the ankle presses the outside rail with 60 N·m, and the twist adds nothing. It is skipped if the body already tips the stick's way faster than half the pace when the window opens.

**The window.** It opens on the first control tick on which the stick is past its deadband, no window has opened in this press, and the body's bank toward the stick's side is −10° or more. A press lasts while the stick stays past the deadband on one side. The window shuts when the bank is within 2° of the top and slower than 10°/s, or 1.2 s after it opened, or when the press ends, or when the rider is no longer standing, whichever is first. Shut, the ankle's command is the balance's and nothing is added to the twist.

**The hold** (after the window, until the press ends). E-a and E-b: the lean the balance is asked is 0.9 of the ask (the tick's own argument, rewritten; 3.9q's `upTurn: 'ceiling'` held the same argument in `src`). E-c: the weight's station stays at 0.52 m. Nothing else is touched. Before a press's window opens, and after the press ends, every arm is today's game.

**The drift's law (D30, D70).** The slip wanted is ramped as the arm says. The legs' twist is the fins' yaw moment at the slip wanted plus 2000 N·m/rad on the slip's error and 100 N·m·s/rad on its rate, within min(`TWIST_BODY_TORQUE`, grip). It is put in place of the balance's twist command while the slip is wanted (`held[1]`), and the weight's station is the arm's. D70 leaves the ankle to the balance. D30's ankle is E-c's until its window shuts, then the balance's.

**How it reaches the solve.** A wrapper of the rider's own `PredictiveController.tick`, in a probe file, sets before each tick: `held[0]` (3.8p's hook: `predictiveBalance.ts`:2047, :2100, :2369) for the ankle; `planned[1]` (3.6x's: :2040, :2366) for the twist added; `held[1]` for D's twist; and the lean asked's argument for the hold. The commands held and added are the ones sent, clamped by the game's own bounds, and the filter and the predictor are fed them. `copShift` is written each step. No `src` file changes. If any part cannot be done from a probe file, the batch stops and the coordinator is sent the smallest seam (§0, item 4).

## 3. The benches

- **Flat water,** as 3.9r's D1 (`CELLS=d1`, `SPEEDS=8,10,12`, the press at 0.6 s): 7.0, 9.4 and 11.4 m/s at the press; his way at full, 0.8 and half stick, Compress held, and the plain carve at full and half stick; holds of 0.6 and 1.0 s; both sides: 72 cells, 36 of them his way. **Plus the same 24 cells at 5.0 m/s** at the press (Amendment A, item 3): the nominal speed is found on A0 alone, among 5.5, 6.0 and 6.5 m/s, as the one whose speed at the press is nearest 5.0 m/s. Probe: 3.9r's `snap-probe.ts` and `snap-tap.ts`, copied into this folder.
- **The Canyon's face,** as 3.9r's D2: Big, `barBreak=vb`, today's water, the `top` and `cut` bots at their three speeds, seeds 1–5. Probe: 3.9r's `snap-face.ts`.
- **The first climbs,** as 3.9h's phase 1: `hisway:climb` and `hisway:climb1`, Big, seeds 1–5, 12 periods, 8 s a ride: 52 rides, 42 labelled first climbs. Probe: 3.9h's `climb-probe.ts` and `tools/`, taken with `git show claude/climb-back:...` as files in this folder. Arms A0, E-a, E-b, E-c only. The job runs the two climb drives alone; C1 compares their rows with 3.9h's rows of the same rides.
- **The smoke cell** (not a bench): flat water at a nominal 9 m/s, his way, full stick, hold 1.0 s, the left side, and the same as a plain carve. It checks the hook, the signs, C2 and C3, and that each command does what the law says (the rail wanted against the rail measured, the nose wanted against the slip, the station wanted against the centre of pressure). A fault of the making found there is fixed and listed in the README with the smoke's rows. The law's numbers (tops, paces, the catch's time, the press, the bounds, the window) are not changed after this commit without a dated amendment committed before the rows it governs.

At most two game processes; `<scratch>/39s/caps` is read before each start; nothing starts while `<scratch>/39s/HOLD` exists. Nothing is run twice.

## 4. Controls

- **C1, the off arm.** A0's rows are byte-equal to 3.9r's A0 rows on flat water and the face, and to 3.9h's A0 rows on the first climbs, wherever the drive and seed are shared. Run first. A difference stops the batch.
- **C2, shut outside the window.** In every arm, each ride's rows before its first window opens are byte-equal to A0's.
- **C3, inside the bounds.** Every command sent in a window is within the ankle's rest range and room, the soles' moment, the twist's torque and grip. One step outside voids the cell. The trunk at its range's stop is reported, not voided: it is the body's own bound.
- **C4, the ledger.** The yaw ledger closes within 10 % over each window (F4).
- **C5, the law's inputs.** The law reads only what the body has: its bank and its rate, the rail, the speed through the water, the load, the leg's length, the centre of pressure. It reads no future row and no wave state.

## 5. Measures

**Per snap** (the brief's list): the heading at +0.25, +0.5, +0.75 and +1.0 s; the time to 45° and to 90°; the fins' attack and the tail's slide; the yaw ledger by term; the body's lean, twist and angular momentum; the lowest balance reserve; the fall, its time and cause; the speed 1.0 s after the quarter turn. **Amendment A:** the course's turn at +0.5, +1.0 and +1.5 s; the heading kept at +1.5 s; the slip 1.0 s after the release.

**For the entry:** the bank at +0.25, +0.5, +0.75 and +1.0 s; the time to half the top and to within 2° of it; the bank's peak over the top; the rail's peak; the nose's most out and most in; the weight's station; the share of window ticks with the ankle or the twist at a bound, and with the trunk at its stop; how each window shut; and the water's side force less the balance line W·tan(bank) − M/h (so a failure names the term that was missing).

**For the first turn,** by 3.9h's own rules and tools: the time from the stick's full lock to t_k; its three parts (README §5.5); the bank and rail at t_k; back or not; the rail past 50°; the falls in T4's two windows.

## 6. Lines

**The pivot (as registered, unchanged):**
- **F1, the pace:** flat water at 7.0 and 9.4 m/s, full stick: the median time from the press to 90° of heading is at most 0.8 s, and the median heading at +0.5 s is at least 45°.
- **F1b, the exit:** 1.0 s after the release the slip is under 15°, and the heading has come back by no more than 20° from its peak.
- **F2, the falls:** no more than today's Snap. Within 2 s of the release: 20 of 36 on flat water, 110 of 114 `top`, 78 of 117 `cut`. In the whole ride: 25 of 36 on flat water. The plain carve beside them: 15 of 24.
- **F3:** of the cells that reach 90°, the rider is still on 1.0 s after in at least half.
- **F4, physical:** the ledger closes within 10 %; every newton-metre is the body's (its reaction in the body, within the twist and grip bounds) or the water's; no force acts only to turn the board.
- Every line is also reported at 5.0 m/s. Reported, not pass lines: the speed 1.0 s after the quarter turn, the half-stick cells, the body's positions against clip 41.
- **By speed** (his answer 2): D's lines are reported at 5.0 and 7.0 m/s as its home, and at 9.4 m/s and on the face as its limit. F1–F3 are still reported at every speed as registered. Nothing is loosened.

**The first turn (Amendment B's draft, kept):**
- **T1, the pace:** the median time from the stick's full lock to t_k is at most 1.3 s. Today 2.20 s.
- **T2, back in time:** at least 11 of the 42 come back within 6 m of the crest at 8 m/s or more. "Back" is 3.9h's "arrived": within 4 s of the label, before the speed falls under 6 m/s. Today none.
- **T3, the lean stops:** fewer first climbs with the rail past 50° than today's 12 of 42.
- **T4, the falls:** no more than today's A0 on the same climbs, in two windows. **The first:** from the stick's full lock to 1.0 s after t_k, or to 4 s after the lock where t_k is never reached: today **25 of 42** (the 19 that fall before t_k and 6 of the 23 that reach it; counted from 3.9h's own per-turn records, `turns.jsonl` of its `climbread.py`). **The whole 8 s:** today 42 of 42 fall, so this window cannot fail; the count that stand 8 s is reported beside it.
- **T5, physical:** as F4.

**One measure sharpened, and why.** T3 counts the rail only. An arm could pass it by leaning less than the stick asks. So beside T3 the bank at t_k is reported against the ask, and an arm whose median bank at t_k is more than 5° under its own top is marked "passes T3 by under-leaning". No target is loosened.

**The F lines decide the pivot and the T lines the first turn.** An arm may pass one set and fail the other. Both are reported for every arm, and stability and agility are reported side by side.

## 7. Predictions (the draft's, written before any row; unchanged)

| | prediction | chance |
| --- | --- | --- |
| P1 | C1 holds at the first try | 0.90 |
| P2 | E-a, flat water at 9.4 m/s, hold 1.0 s: the median bank is within 2° of 45° by +1.0 s and never past 50° | 0.45 |
| P3 | E-a, flat water: the median heading at +1.0 s is at least 35° at 7.0 m/s (today 19°) and 22° at 9.4 m/s (today 13°) | 0.50 |
| P4 | E-a passes F2 on flat water (20 of 36 or fewer within 2 s of the release) | 0.45 |
| P5 | E-a passes F2 on the face for `top` (110 of 114 or fewer) / for `cut` (78 of 117 or fewer) | 0.60 / 0.40 |
| P6 | F1 passes on any arm at 7.0 and 9.4 m/s | 0.02 |
| P7 | D70: in at least 90 % of its full-stick cells the rider is off within 1.0 s of the press or the board is under 2 m/s | 0.85 |
| P8 | D30 at 5.0 and 7.0 m/s: the rider is on 1.0 s after the release in at least half the cells | 0.35 |
| P9 | D30 at 9.4 m/s and on the face: the rider is on 1.0 s after the release in under a quarter of the cells | 0.70 |
| P10 | D30 at 7.0 m/s: the median heading at +1.0 s is at least 55° | 0.40 |
| P11 | The first climbs, the best of E-a, E-b, E-c: the body is at half its top within 0.55 s of the full lock (today 0.87 s) | 0.55 |
| P12 | T1 passes (1.3 s) / the median is at most 1.7 s | 0.25 / 0.50 |
| P13 | T2 passes (11 of 42 back at 8 m/s or more) | 0.25 |
| P14 | T3 passes without under-leaning | 0.50 |
| P15 | T4 passes in both windows | 0.35 |
| P16 | T1 to T5 all pass for one arm | 0.12 |

Two notes made with this commit, before any row. P7 now counts D70 as it is made here, from the body's own bounds: a D70 that never reaches a slide also fails F1, and P6 covers that. P15's "both windows" is the first window alone in effect, since the second cannot fail.

## 8. What each outcome means

- **E holds its lean and passes the T lines:** the first turn has a design, and phase 3 writes it with its switch and build phases.
- **E holds its lean, T1 fails, T2–T4 pass:** the first turn is faster and no worse, short of the wave's time. It goes to Vicente with the numbers.
- **E does not hold its lean** (P2 and P11 both fail): the law is wrong in the game. The side-force measure says which term. The first turn stops there and card T's option B goes to him.
- **F1 fails on every arm** (expected): the verdict for the pivot as registered is "not without falls", with D30's and E's numbers as the closest candidates and what failed first. By his rule the pivot is not forced.
- **D30 rides at 7.0 m/s and under and not at 9.4 m/s** (expected): the drift exists only where the board is slow, which is what his answer 2 accepts.

## 9. The order, and where it stops

1. The smoke cell, then A0 on all three benches: C1. A difference stops the batch.
2. E-a on flat water. If more than 30 of 36 fall within 2 s of the release, or C3 is broken, stop and report before any other arm.
3. E-b and E-c on flat water. Then D70 on flat water, whatever P2 says.
4. E-a, E-b and E-c on the first climbs; then on the face.
5. Hand back with the rows against F1–F4 and T1–T5.
6. D30, on the coordinator's word after that hand-back, and only if E-a or E-b passed P2.

A0 runs in the same process as the arms it is set against, on the same sea and cells.

It stops for good, as the brief says, if the only route needs the water's model changed, if every route needs a force that is not physical, or if the next step is a choice only Vicente can make.

## 10. Vicente's answers (00:19:12 UTC, 2026-12-12, relayed by the coordinator): "Yes, all four"

1. **The bounded drift: "Yes, try the drift".** D30 is released (under my own gate, §9).
2. **By speed: "Yes, by speed".** A drift when the board is slow, a fast carve when it is fast. D's lines are judged where a drift can exist (§6). In phase 3, D's slip is the stick × 30° or what the speed allows, so at his riding speed Snap is E alone.
3. **The face's slope: "Not now".** It is not queued and stays out of the design.
4. **The first turn's lean: "Decide on the probes".** E-a and E-b (45°) and E-c (50°, the weight eased back) are both measured, and no top is set.

**The ankle.** He was told that E works the ankle and the legs' twist, taking the balance's place for at most 1.2 s, and that he can stop it by saying so. He did not object.

## Amendment A (2026-12-12, 00:37 UTC, before any probe row)

Written while the probes were being made, from reading the probes' and the game's code. No row exists yet. It changes no line and no prediction.

1. **A press is told by the stick's own ask, not by the deadband.** A press lasts while the stick's own ask is 15° or more on one side, and Snap going down starts a new press. The window still opens once per press, on the first tick with the body's bank at −10° or more toward that side. Why: the face's bots hold their heading before the press with a small proportional stick, often past the deadband, and then press Snap on that side. Under §2's wording that small stick would have opened the window, and Snap's own press would then have opened none. The hold ends with the press, as before.
2. **The rail wanted counts the feet's press.** It is the rail at which the hull's force and the righting moment over the leg together make load × W × tan(bank) less the drift's fin force. README §5.1 and `tools/sketch.py` (`rail_for`) have it so; §2's sentence left the term out.
3. **The bank's rate** is the bank's change between control ticks (1/60 s).
4. **The hold of E-a and E-b** rewrites the tick's lean argument only. The schedule's rail argument stays the game's.
5. **The face.** All four kinds of 3.9r's snap bots ride under the arm (`sline`, `slinesnap`, `top`, `cut`). F2 counts `top` and `cut`, as registered; the other two are reported.
6. **The first climbs** run with 3.9h's `BODYROW=on`, so its tools read them.
7. **What C1 compares,** byte for byte and in order: on flat water every row but the `done` row (which holds the wall clock); on the face the whole `--sn` file; on the first climbs every row that names `hisway:climb` or `hisway:climb1`.
8. **What C2 compares.** An armed ride also writes an `en` row each standing step (the law's reading; `entry-law.ts` lists its keys) and each armed file one `entry` row. C2 sets every other row of a ride, up to the step before its first window opens (for D70, before its first slip is wanted), against A0's rows of the same ride.
9. **The probe files** are `entry-law.ts` (the two laws and the wrapper), and copies of 3.9r's `snap-probe.ts`, `snap-tap.ts` and `snap-face.ts` and of 3.9h's `climb-probe.ts`, each with the arm's hook added and nothing else changed. The address key `&entry=a|b|c|d30|d70` (flat water, the first climbs) is taken out before the game reads the address; the face takes `--entry`.
