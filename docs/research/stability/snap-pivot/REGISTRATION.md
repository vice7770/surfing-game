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

## Amendment B (2026-12-12, 01:32 UTC, before any bench row)

No bench row exists. Five runs of the smoke cell exist (flat water, nominal 9 m/s, 8.4 m/s at the press; not a bench), and the README lists them (§14.3). This amendment changes the entry's law, puts E-a's and E-b's top under the water's top, gives each arm its own time for the catch, and adds one arm. The paces, the press on the outside rail, the window, the benches, the lines F1–F4 and T1–T5, the predictions P1–P16 and the order's stops are unchanged.

**Why.**
- **The advisor's second read** ([advisor-read-2.md](advisor-read-2.md), answer 2): phase 1's share of the hull was measured against the leg's load along the deck's normal, which counts the bank twice.
- **My refit confirms it** ([out/p2-share.md](out/p2-share.md), 11,210 steps of 3.9r's flat-water rows). Against the vertical support the hull gives 0.86–0.90 of the support × tan(rail) from 5° to 40° of rail at 6.5 m/s and over, and 0.75–0.81 under it. From 40° to 60° the rows read 0.68–0.74, but those are boards on their way to a fall (the water carries 0.55–0.63 of the weight).
- **Three more faults of the same line,** found on the same rows while refitting:
  - The demand side used the same deck load. The side force a lean needs is the vertical support × tan(lean).
  - The feet's moment is paid over leg × cos(lean), not over the leg (torques about the feet: W·h·sin = S·h·cos + M). On 1,343 calm steps the moment this implies matches the ankle's own and the water's (33 against 33 and 31 N·m at 20–30° of lean); over the leg alone it reads 36–39.
  - The water's righting moment goes with the speed: about 30 N·m at its plateau at 5.7 m/s and 60 at 9 m/s on flat water at a load of 1, not 76 at every speed. Phase 1's agreement with the 7.0 m/s rows (README §4.1) was two errors cancelling: a moment twice too large, and a body that was tipping in faster each step, not in balance.
- **The advisor's two other checks** (its §7, 2 and 3), read on the same rows: the high-side fin is fully wet to about 25° of rail and loses its water from there (mean wet share 0.82 at 25–35° and 0.59 at 35–45° at 8 m/s and over, 0.03 at 45–55°; wetter when slow); and a banked board's fins push along its own cross axis, so cos(roll) of their force is level.
- **The first smoke** (the law as registered, bundle `pre`): every E arm's lean ran to 150–170°/s and the rider fell 0.63–0.70 s after the press (A0: 1.60–1.68 s). The registered law set the rail from the sketch's first-order picture, in which the fins' drag on the feet's drift sets the lean's rate. In the game the body is a pendulum on its feet: a rate that leads keeps growing unless the side force answers the rate itself. The law had no such term, and it turned the nose with the drift, which slackens the fins.
- **The second smoke** (bundle `b1`: the corrected line and the rate's feedback): the lean held its pace (55–60°/s from 7° to 19° of lean, the rail 4° behind), then ran. Two causes: the rail wanted led the rail it had by 9–15°, because the law held the ankle's spring alone to the soles' moment while the ankle's damper took half of it; and a lean at its pace cannot be stopped in 0.12 s by what a 45° rail gives.
- **The third smoke** (bundle `b2`: the catch over 0.25 s, the soles bounding the ankle's whole moment): the lean held its pace to 25°, the rail passed the body at 32°, and the lean still ran. At the 6.6–7.2 m/s the flat-water board has by then, a 45° rail holds about 41.5° with nothing in hand, and the top was 45°.
- **The fourth smoke** (bundle `b3`: E-a's and E-b's top under the water's top with 0.05 W in hand, the catch over 0.4 s): E-a's lean slowed (57 to 42°/s between 20° and 35°) and did not stop; the rail went past 45° and the lean ran again. The rail wanted led the rail it had by 10–17°. The ankle gave 43–48 N·m against soles of 87–94: its damper takes the rest while the rail moves, its rest follows the command a tick late, and its rest range (0.25 rad) was reached. So the rail turns about 35°/s faster than a body tipping at 55°/s, and needs about 0.3 s to pass from behind the body to ahead of it.
- **The fifth smoke** (bundle `b4`: the law below): E-a's lean is paced and stopped. It is 18–19° half a second after the press, 31–32° at +0.9 s, and 33° at 2–13°/s at the release, under a top of 37.6°; the rail's most is 43°. The rider then falls 0.95 s after the release, in today's game: the board has slowed from 8.4 to 6.8 m/s by the release and stalls at 3.3 m/s. E-b (eased over 0.4 s) still runs away.

**The entry's law from here** (`entry-law.ts`, whose header carries the same lines). Open, each tick:
- top = share × the ask. **For E-a and E-b it is no more than the water's top:** the largest lean a 45° rail holds at this speed at a load of 1, with 0.10 of the weight in hand and no fins: hull(45°) + M(45°) / (leg·cos x) = W·(tan x + 0.10). That is 35.4°, 37.7°, 40.5°, 41.6° and 43.0° at 5.0, 7.0, 9.4, 10.3 and 11.4 m/s (with nothing in hand: 39.2°, 41.3°, 44.0°, 45.0°, 46.4°). The hold's lean asked (E-a, E-b) is held under it too.
- w = clamp((top − b) / **the catch's time**, −pace, pace). The catch's time is **0.6 s for E-a and 0.4 s for E-b, E-c, E-c0 and D30**. It was 0.12 s for all.
- need = V·tan(b) + m·leg·(b′ − w) / (**0.08 s** × cos b): the side force that holds this lean and brings its rate to w. V is the vertical support (the legs' own mean force along gravity, in his weights, × the rider and board's weight); m is the rider's mass; b is held within ±70° here. This replaces "n·W·tan(b) − the fins' force at the drift".
- railW = the rail at which the hull and the feet's moment give that: hull(rail) + M(rail) / (leg·cos b) = need, within 0–45°.
  - hull(rail) = V × share × tan(rail), share by rail (7.5°, 15°, 25°, 35°, 42.5°, 52°): 0.88, 0.88, 0.90, 0.86, 0.76, 0.73 at 7.5 m/s and over; 0.81, 0.80, 0.77, 0.75, 0.74, 0.73 at 5.5 m/s and under; blended between.
  - M(rail) = 64 N·m × (v / 9.4)^1.5 × tanh(rail / 14°) × the load along the deck.
- rest = b − (railW + the water's tilt) − M(railW) / K, as before, and the press on the outside rail as before. **The soles now bound the ankle's whole moment:** its spring's and its damper's (80 N·m·s/rad × the ankle's own rate, by the tick) together stay within the soles' moment. Before, the spring alone was held to it. The rest range and the room at the rail's bite are as before.
- nose = clamp(the fins' attack that gives need − M(ρ) / (leg·cos b) − hull(ρ), −out, 16°), at the rail ρ it has. The drift is no longer taken off it.
- The fins in the law: the game's own `finForce`, × cos(roll), the high-side fin's wet share 1 − clamp((v − 5.5) / 3, 0, 1) × clamp((|ρ| − 25°) / 25°, 0, 1).
- C5 adds one input: the legs' force along gravity (the vertical support). The body has it.
- C3's soles: the ankle's spring and damper together, by the law's own tick reading (`aD` in the `en` row). On flat water and the first climbs the rows also carry the ankle's recorded moment; the README reports it against the soles' moment.

**What each arm's catch becomes** (the corrected sketch, [out/p2-sketch-tip.md](out/p2-sketch-tip.md); load 1, flat water; 7.0 / 9.4 / 10.3 m/s):

| | phase 1's line | the corrected line |
| --- | --- | --- |
| the rail that balances a lean of 20° / 30° / 40° with no fins | not tabled | 17.8° / 15.1° / 14.2°; 28.8° / 24.7° / 23.6°; 43.5° / 38.3° / 36.1° |
| the largest lean a 45° rail holds with no fins | "none at 40° or more" | about 41.5° / 43.5° / 45° |
| E-a, E-b: the top at full stick | 45° | the water's top: 37.7° / 40.5° / 41.6° |
| a 45° top: the rail wanted there | 45° | 45° |
| a 45° top: the fins must give | 0.18 / 0.16 / 0.16 W | 0.12 / 0.04 / 0.01 W |
| the nose into the turn for that | 5.3° / 2.7° / 2.3° | 6.2° / 2.3° / 1.3° |
| E-c, E-c0 (top 50°): the fins must give | 0.37 / 0.35 / 0.35 W | 0.29 / 0.21 / 0.17 W |
| the nose into the turn for that | 11.6° / 5.9° / 4.9° | past the stall / 7.8° / 5.7° |
| the weight's station for no yaw at that top | 0.52 m | 0.54 / 0.57 / 0.58 m |

The fins owe less than phase 1 said because the hull gives more, and more than the advisor's 0.14 W at 50° because a banked board's fins give less (the two checks above). The side force left over to slow a lean with the rail at 45° is +0.11 W at a 40° lean at 9.4 m/s, −0.04 W at 45° and −0.21 W at 50°: the registered tops have no margin from the rail, so their catch rests on the fins. In the smokes the fins do not come: the twist is at its bound with the slip under 5°. That is why E-a and E-b now stop at the water's top.

**The arms.**
- **E-a,** the cautious 45° arm: top the smaller of 0.9 of the ask and the water's top; 60°/s; eased over 0.6 s; nose out 0°.
- **E-b,** the brisk one: the same top; 80°/s; eased over 0.4 s; nose out up to 3°.
- **E-c and E-c0 keep the whole ask** (50° at full stick) whatever the water's top is, eased over 0.4 s. They are his "50° arm"; the corrected line says the water does not hold it without 0.17–0.29 W from the fins.
- **E-c:** as registered but for its station: **0.57 m** (the corrected line's station for no yaw at 9.4 m/s). It was 0.52 m.
- **E-c0 (new):** E-c without the weight's shift. The advisor's point, and mine: E-c bundled the 50° top with the shift, so it could not say which one a result came from. E-b against E-c0 is the top alone (45° against 50°, same pace and nose). E-c0 against E-c is the shift alone. It runs wherever E-c runs. Address key `&entry=c0`. Clip 42 (the coach's Short, read on `claude/video-ref-42`, relayed by the coordinator at 01:12 UTC) points the same way: the pro's bottom turn is a deep forward fold, and the lean back belongs to the top turn, so nothing filmed supports a weight-back entry to the first turn.
- **D30:** its let-back returns to 0.57 m. By the corrected map ([out/p2-sketch-map.md](out/p2-sketch-map.md)) a 30° slip at 7 m/s is stood on only at 45° of lean or more (34° of slip at 45°, 12° at 40°), so its 40° threshold is too low at that speed. It does not run before the hand-back; if it runs, an amendment sets the threshold first.
- **D70:** unchanged. Its drift's twist reads the fins as above.

**Predictions added** (before any row; P1–P16 stand as written, and P2, P3, P11 and P12 were set on phase 1's line):

| | | my probability |
| --- | --- | --- |
| P17 | E-c0 on the first climbs falls in the first window no more often than E-c does, within 3 of 42 | 0.6 |
| P18 | E-a on flat water: more than 30 of its 36 his-way cells fall within 2 s of the release (the stop of §9, step 2). The fifth smoke: the lean stops, and the rider falls after the release as the board stalls, as today's does | 0.3 |
| P19 | E-a, flat water at 9.4 m/s, full stick, hold 1.0 s: the median bank at +1.0 s is within 6° under the water's top, and the bank is never more than 2° over it while the window is open | 0.6 |
| P20 | E-b on flat water falls within 2 s of the release in more cells than E-a does | 0.8 |

P2 was written for a 45° top. Under the water's top E-a stops 3–8° short of 45°, so P2 as written fails by construction. It is reported as failed, with P19 beside it. D30's gate reads P2 as written, so D30 stays shut unless the coordinator says otherwise after the hand-back.

**The controls' making.**
- **C4.** The rows cannot close the whole system's yaw to 10 %: the board's ledger closes by construction (its rider term is the residual), and the rider's own angular momentum is not in the rows. `LG=on` (flat water) writes the rider's two flywheels each step to a side file, and `p2read.py` closes the system about the composite centre with them. On the smoke's A0 that reading is off by 0.02 and 0.14 of the water's impulse; on the armed smoke rides, which fall inside the press, by 0.23–0.46. So the reading does not reach 10 % on today's rider either, and it is reported for each arm beside A0's. What stands in for it: the probe writes four numbers and no force (the ankle's rest command, a twist torque added before the tick's bounds, a twist command in the drift, the pressure target's shift), and C3 bounds each.
- **The face** runs every arm in the same process as the unarmed set: `snap-face.ts --arms a=<file>,b=<file>,…` places an armed set of the same bots where the unarmed set is placed. `--entry` is gone.
- **C1 on the face and the first climbs** is read from the unarmed set of the same process as the arms (step 4), so that A0 is not run twice on the two long benches. On flat water A0 runs with E-a (step 2). A difference still stops the batch.
- **The bundles** carry a tag and the commit they were built from (`<scratch>/39s/bin/built-<tag>.txt`); the README lists which rows came from which.
