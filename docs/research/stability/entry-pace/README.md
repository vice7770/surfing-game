# 3.8u: the turn's entry through the body (the half sink with the faster lean, at the stick's onset)

*The builder (Claude Opus 5.5), surfer track, 2026-12-03. Branch `claude/entry-pace` from `claude/reverse-check` `6c26edca`.
Brief: `BRIEF.md` (`fd070e65`). Registration: `REGISTRATION.md`, pushed at 10:28 UTC with the switch (`e7e64fe5`), before any
Canyon row; the readers at `37be5d4b`; the conditional jobs (`jobs-2.txt`) at 11:05 UTC (`b4c9f649`), after b1 was read and
before any of their rows. Every claim is marked **[M]** measured or **[I]** inferred.*

> **Status:** done, 13:54 UTC. Measured. No arm passes: every arm misses line 3 on b1 and rule 5 on his way; U3 also misses
> line 4 (the full report's Big group, 54 against 52). The controls are met (§7). Nothing is served, and no default changes:
> the switch is off by default and pinned off online.

## 0. The answer

1. **At the entry, the faster lean does what 3.6l predicted: he leans in sooner, and the board first turns further the wrong
   way.** [M] With the pace doubled (every arm), the lean asked is +20° at +0.25 s and binds for 0.28 s. In Compress the body's
   bank is +3.8° at +0.25 s and +7.7° at +0.5 s (10.4° → 18.2°), the rail +6.3° at +0.5 s. But in the first 0.3 s the board's
   least yaw rate toward the steer goes from −12.5 to −21.5 deg/s (33 of 36 rides more wrong way) and the least heading from
   −2.1° to −3.2°. Standing tall: −18.9 → −30.1 deg/s.
2. **The pace alone (U3, the diagnostic) is the best Compress turn of the round, and it costs the tall rides.** [M] b1 Compress:
   7 balance falls against 9, H by tS 2.5 +4.28° (23 pairs, 23 up, 0 down), no Compress ride lost, 2 gained. Standing tall it
   falls 17 times against 13 and loses 4 lasting rides: on the lost tall rides the body leans 46–69° and the moment reaches 135–173 N·m by tS 2.0–2.25.
3. **The sink makes the Compress entry worse, not better, at the entry.** [M] U1 − U3 in Compress: H by tS 2.5 −1.56° (23;
   10 up, 13 down), the run-on −3.2°, one more balance fall. The sink takes back only 1.0 deg/s of the wrong way. Standing
   tall the sink saves falls (17 → 14) but turns −10° by tS 2.5. This is the opposite of the reversal (3.8r: the sink made the
   doubled pace better).
4. **U2 (the sink and the pace in Compress only) meets lines 1 and 2 and misses line 3; U2d the same on the dry legs.** [M] U2
   on b1: Compress 8 falls against 9, H by tS 2.5 +1.92° (23; 13 up, 10 down), 5 lasting Compress rides lost and 5 gained,
   tall and Crouch row for row braced's. U2d against A0d: 7 against 8, +0.12° (24; 12/12), 3 lost, 4 gained.
5. **Its losses are all left turns, and its gains right turns.** [M] U2 left: falls 4 → 7, 5 lost, H by tS 2.5 +8.5°; U2 right:
   falls 5 → 1, 4 gained, H −5.1° (the rail at the release −10.8°). Four of the five lost left turns turn 8–24° further by tS 2.5 and go
   over late (bank 36–52° against 20–39° at tS 2.25–2.5, the moment 89–135 N·m; falls at 2.9–5.0 s): 3.6u's B and 3.8d's M
   again. U3 has no such asymmetry. [I] Why the sink splits by side is not measured here.
6. **Rule 5 is missed by every arm** [M]: on his way steered (m8), U1, U2 and U2d each bring 3 balance falls 0.25 s or more
   sooner at 3.1–7.1 m/s (U3 5), and none loses a lasting ride. His way turns +4.1° further by tS 2.5 with U2 (16 of 18 up).
7. **The full reports** [M]: U2 meets line 4 (Big 51 against 52, the other groups equal; 16 regression lines on 12 rides, the
   five lost among them); U3 misses it (Big 54 against 52; 38 regression lines, 25 of its 28 sooner falls standing tall). U1's
   and U2d's were not run (the coordinator's ruling, §6).
8. **So no arm passes.** [I] The doubled pace at the entry turns the Compress board further, but through the wrong way and
   with the over-lean after the release that every faster entry so far has had; the half sink does not pay for it at the
   entry as it did at the reversal.

## 1. What was built (`?entryPace=sink-pace|compress|pace`, off by default, pinned off online)

- **Code** (`e7e64fe5`): `src/physics/AttachedRider.ts` (`ENTRY_SINK_*` after `REVERSE_DIP_HOME`, `EntryPace`, the option's
  note, the `ep*` fields and `entryPaceProbe`, `entryPaceStick` and `entryPaceReset` after `reverseDipReset`, the trigger and the
  pace in `prepareBank` beside 3.8r's, the sink in `prepareLeg` beside 3.8r's); `PhysicalMode.entryPaceSwitch`; the config,
  runner, session and `main.ts` pin; `scripts/stability-ride.ts`'s `RIDER_KEYS`; the probe-only knob `entryNoPace`
  (`wobbleKnobs.ts`); the test `src/physics/entryPace.test.ts` (7 tests).
- **The trigger:** the stick past its deadband from inside it, Snap not held, not within 0.25 s of leaving the other side (a
  reversal), and a rung below the stance held (so never in the tuck). U2 adds Compress held.
- **The sink** is 3.8q's E2 written again (this lineage never carried 3.8n's `dipStep`): half the gap to the next rung (tall
  to 0.15 m, Compress to 0.375 m), held 0.7 s or until the stick leaves the onset's side, back over 0.6 s, never above the
  stance held. The port control (§7, C2) shows it is E2 row for row.
- **The doubled pace** runs from the onset until the ask reaches the stick's or the stick leaves its side (3.8r's V2 rule). It
  binds 0.283 s median on every arm and stance it acts in (b1, frames where the ask moves faster than 1.4 rad/s) [M].
- **The coordinator's rulings** (after the interim hand-back): C5 replaces "reversal rides untouched" (the switch never acts at a
  reversal, unit-tested; no reversal ride on the benches), and the pace acts only where the sink acts (Crouch is today's).

## 2. The benches as run [M]

His address with the braced legs (`…&flows=three&legTwist=braced`), organic Canyon, `PERIODS=12`, the probe `entry-probe.ts`
(bundle `<scratch>/38u/bin/`), one process per bench, sea and seed with the six variants on the same water (A0, A0d, U1,
U2, U3, U2d). b1 Big seeds 1–3 10:28–11:04 UTC; m8 Medium seeds 1–3 10:29–11:14; b2 11:01–11:36; the port control
11:14–11:30; the byte check 11:30–11:34; the quick report 11:30–12:25; the full reports U2 11:33–12:46 and U3 12:47–13:53 (§6). Labels: the report's
own cause rule (`tools/label.sh`). Readers: `tools/bench.py`, `hisway.py`, `lost.py`, `sides.py`, `same.py`, `quickcmp.py`,
`lines.py`, `regs.py`; outputs in `out/`.

## 3. Each arm against its base, per stance (b1, the 1 s turn; `out/bench-b1.out`, `out/bench-b1-dry.out`) [M]

*Balance falls of 36 steer rides per stance (inside the steer / after the release), lasting rides lost and gained (any
stance), H the paired heading toward the steer from tS 1.0 (median; pairs; up/down).*

| arm vs base | tall falls | Compress falls | Crouch | Compress H by tS 2.5 | Compress run-on | tall H by tS 2.5 | lost / gained |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A0 (braced) | 0/13 | 0/9 | 0/6 | — | — | — | — |
| U1 `sink-pace` | 1/13 (14) | 1/7 (8) | = | +1.92° (23; 13/10) | −2.12° | +4.41° (22; 15/7) | 7 / 6 |
| U2 `compress` | = (row for row) | 1/7 (8) | = | +1.92° (23; 13/10) | −2.12° | = | 5 / 5 |
| U3 `pace` | 5/12 (17) | 0/7 (7) | = | **+4.28° (23; 23/0)** | +1.37° | +20.0° (16; 15/1) | 4 / 2 |
| A0d (dry) | 0/10 | 0/8 | 0/8 | — | — | — | — |
| U2d vs A0d | = | 1/6 (7) | = | +0.12° (24; 12/12) | −4.46° | = | 3 / 4 |

- **Lost rides** (`out/lost-b1-*.out`): U2's five are `s1:w11`, `s1:w6`, `s2:w6`, `s3:w13` and `s3:w3` Compress left (balance
  at 5.00, 4.22, 4.60, 2.92 s; whitewater at 4.45 s). U1 adds `s1:w9` and `s2:w6` tall left. U3's four are all tall
  (`s1:w9:none:left`, `s2:w15:none:right`, `s2:w6:none:left|right`). U2d's three are `s1:w6`, `s2:w6`, `s3:w13` Compress left.
- **The lean and the board after the onset, Compress, U2 against braced** (U1 is identical in Compress; U2d within 0.7°):

  | after the onset | the body's bank | the rail | the legs' depth |
  | --- | --- | --- | --- |
  | +0.25 s | +3.84° (4.3 → 8.1; 33 of 36 up) | +1.32° | +0.06 m |
  | +0.5 s | +7.71° (10.4 → 18.2; 28 of 28 up) | +6.32° (6.9 → 11.8) | +0.08 m |
  | +1.0 s | −0.75° (12 up, 15 down) | −0.39° | +0.06 m |

  U3 in Compress: +3.85°, +5.22°, +2.37° bank; +1.63°, +4.52°, +1.56° rail. Standing tall U1 +11.9° bank and +11.5° rail at +0.5 s.
- **The wrong way, tS 1.0–1.3** (the least yaw rate toward the steer, `f.yaw`): Compress braced −12.5 deg/s, U2 −21.5 (paired
  −8.2; 33 of 36 down), U3 −22.0 (−8.6); tall braced −18.9, U1 −30.1, U3 −32.9. The least heading: Compress −2.1° → −3.2° (U2),
  −3.7° (U3).
- **What the sink adds** (U1 against U3, `out/bench-b1-U1-vs-U3.out`): Compress H by tS 2.5 −1.56° (23; 10/13), run-on −3.21°,
  the wrong way +1.0 deg/s back; tall −10.1° by tS 2.5, falls 17 → 14.
- **The sides** (`out/sides-b1.out`, a supplementary read): U2 left 4 → 7 falls, H by tS 2.5 +8.49° (11; 10/1), bank at the
  release +2.2°, moment +7–10 N·m; right 5 → 1, H −5.10° (12; 3/9), rail at the release −10.8°, moment −16.6 N·m. U2d the same
  (left 3 → 6, right 5 → 1). U3 left 4 → 3 and right 5 → 4, both turning +3.6 to +4.3°.

## 4. b2, the 2 s turn (`out/bench-b2.out`, `out/bench-b2-dry.out`) [M]

| arm vs base | tall | Compress | Crouch | Compress H by tS 2.5 / 3.0 | lost / gained |
| --- | --- | --- | --- | --- | --- |
| A0 | 9/11 (20) | 9/11 (20) | 8/10 (18) | — | — |
| U1 | 9/10 (19) | 6/12 (18) | = | +1.87° / +0.45° | 0 / 3 |
| U2 | = | 6/12 (18) | = | +1.87° / +0.45° | 0 / 2 |
| U3 | 15/7 (22) | 8/11 (19) | = | +3.79° (21; 21/0) / +3.67° | 2 / 1 |
| A0d | 10/10 (20) | 9/10 (19) | 10/9 (19) | — | — |
| U2d vs A0d | = | 9/9 (18) | = | +0.11° / −2.58° | 0 / 1 |

- On the 2 s turn nothing is lost by U1, U2 or U2d. Line 1's bar (9) is b1's; every arm and base is near 20 here.

## 5. His way (m8; `out/hisway-m8.out`, `out/hisway-m8-dry.out`) [M]

*26 steered rides per arm (`hisway:left|right`), hold 8 s; the unsteered `hisway` and the twin are the base's row for row in
every arm.*

| arm vs base | balance falls (by 5 s) | lost / gained | sooner balance falls at ≥ 3 m/s | sooner below 3 m/s | later | H by tS 2.5 |
| --- | --- | --- | --- | --- | --- | --- |
| A0 | 12 (7) | — | — | — | — | — |
| U1, U2 | 13 (9) | 0 / 0 | **3** (3.1, 5.2, 4.9 m/s) | 1 (1.9) | 2 | +4.07° (18; 16 up) |
| U3 | 13 (11) | 0 / 0 | **5** (3.2–5.6 m/s) | 2 | 1 | −0.08° |
| U2d vs A0d (14 (7)) | 15 (8) | 0 / 0 | **3** (5.8, 5.7, 7.1 m/s) | 1 (1.7) | 1 | +3.05° (17; 10 up) |

- U1's and U2's sooner falls: `med:s1:w6:hisway:left` 3.55 → 2.92 s, `s2:w11:hisway:right` 4.13 → 3.18, `s3:w6:hisway:left`
  5.27 → 4.45 (and `s2:w2:hisway:right` 4.38 → 3.20 at 1.9 m/s). **Rule 5 is not met by any arm.**

## 6. Rule 9 and the full reports

| arm | line 1 (b1 ≤ 9) | line 2 (b1 H by tS 2.5 ≥ 0) | line 3 (no lasting ride lost) | line 4 (report groups) | rule 5 | held-out |
| --- | --- | --- | --- | --- | --- | --- |
| U1 | ✓ 8 | ✓ +1.92° | ✗ 7 | not run (ruling below) | ✗ 3 | not run |
| U2 | ✓ 8 | ✓ +1.92° | ✗ 5 (the bench's five, also in the report) | ✓ Big 51/52, Medium 16/16, test-wave catch 11/11, ride 13/13 | ✗ 3 | not run | ✗ 3 | not run |
| U3 | ✓ 7 | ✓ +4.28° | ✗ 4 (all tall) | ✗ Big 54/52; Medium, test wave equal | ✗ 5 | not run |
| U2d (vs A0d) | ✓ 7 | ✓ +0.12° | ✗ 3 | not run (ruling below) | ✗ 3 | not run |

- **Held-out seeds 4–5:** not run. The registration runs them for an arm that meets lines 1–3 on b1, and none does.
- **The full reports** (registered for every arm meeting lines 1 and 2: all four; run for U2 and U3 only, by the ruling below):
  - **U2** [M] (`--mode full --jobs 2`, 11:33–12:46 UTC; `out/report-full-U2.md`, `out/lines-full-U2.out`): balance falls by group
    Big 51 against the braced baseline's 52, Medium 16/16, test-wave catch 11/11, ride 13/13: line 4 met. Line 3: the bench's
    five Compress left turns (four balance, one whitewater), and five rides gained. The report prints 16 regression lines (Exit 1) on 12 rides and
    11 improvement lines (the report's rule): the 5 lost; balance falls 0.25 s or more sooner on `big:s1:w5:compress:left` (1.98 against 2.25 s),
    `big:s2:w10:compress:left` (2.53 against 3.77), and the test wave's `tw-catch:compress:right` (3.57 against 4.28) and
    `tw-ride:compress:right` (3.58 against 4.82); lowest reserve more than 0.10 lower on 7 rides (two of them lasting in both).
    `tw-ride:compress:left` falls later (4.53 against 1.62 s). 187 of 227 ride lines identical in every field.
  - **U3** [M] (12:47–13:53 UTC; `out/report-full-U3.md`, `out/lines-full-U3.out`): Big 54 against 52 (line 4 missed), Medium
    16/16, test-wave catch 11/11, ride 13/13. Line 3: the bench's four tall rides; two Compress rides gained. The report prints 38
    regression lines (Exit 1) on 36 rides and 7 improvement lines. Of the 28 sooner balance falls, 25 are standing tall (Big,
    Medium and the test wave, 0.3–2.3 s sooner) and 3 are Compress: `big:s2:w10:compress:left` (3.02 against 3.77 s),
    `tw-catch:compress:right` (3.88 against 4.28) and `tw-ride:compress:right` (4.03 against 4.82). Every lower-reserve line is a
    tall ride. 143 of 227 ride lines identical. [I] So U3's report cost is the tall stance's; in Compress it carries three
    sooner falls, the same test-wave pair as U2's and as 3.8n's D1.
- *Coordinator's ruling, 2026-12-03 about 12:20 UTC: full reports only for U2 and U3; U1 and U2d fail line 3, so line 4 cannot
  change their verdict.* (Recorded by the builder; the queued `controls.sh full-U2d full-U1` was stopped at 12:20 UTC before it
  had started either report.)

## 7. Controls

| control | result |
| --- | --- |
| C1: the quick report, every switch off, against the braced baseline | 26 of 26 rides identical on every baseline field; 0 regressions, 0 improvements (11:30–12:25 UTC; `out/quick-cmp.out`) |
| C2: the port, U1 with `entryNoPace=1` = 3.8q's E2 (seed 1, b1) | 42,906 of 42,906 `f`, `o`, `w`, `b` rows equal but for `o.dC` (3.8n's dip clock read-out, which E2 wrote and this sink does not; −1 on every row here) (`out/controls-b2-port.out`) |
| C3: the bases = earlier rounds' rows | A0 = 3.8n's braced: b1 141,556, b2 138,578, m8 33,043 rows equal; A0d = 3.8s's A0d (b1) 179,559 rows equal |
| C4: every arm = its base on the straight rides, the twin and Crouch; U2, U2d = base standing tall; every arm = base before tS 1.0; U2 = U1 in Compress | all equal: b1 103,500 / 56,100 / 48,558 / 61,468; U2d 119,117; b2 107,338 / 55,248 / 48,558; U2d 117,005; m8 unsteered and twin 15,378 (U2d 15,998), before tS 1.0 11,409 (`out/controls-b1.out`, `out/controls-b2-port.out`) |
| C5: never at a reversal | `entryPace.test.ts`: a stepped reversal and one through the deadband within 0.25 s are not onsets, the doubled pace ends at them, no sink starts; a new onset after 0.35 s centred |
| C6: the Canyon byte check (fresh spin-up, 3,600 steps, 11:30–11:34 UTC) | snapshots `a367d938f15fa934`, state `9e5831f80e38abd9`: the reference (`out/byte-check.out`) |
| C7: `tsc -b`; the touched suites | clean; 12 files, 353 passed and 8 expected fails, the gain lock among them |

## 8. Prior attempts at a faster lean at the entry, and this round

- **3.6l** (`claude/lean-speed`, the balance's own picture): every faster lean the balance's freedom offers turns the board
  further the wrong way first (9–73 deg/s more wrong-way yaw). **Here, in the game:** the doubled pace adds 8–15 deg/s of
  wrong-way yaw in the first 0.3 s, and the sink takes back only 1–3 deg/s (§3). [M]
- **3.6u and 3.6w** (`claude/calm-turn`, `claude/less-stick`): B's faster turn leaned the body 40° at the release and fell after it
  (the knees' reserve at 0 at the release). **Here:** U2's lost left turns lean 36–52° after the release (braced 20–39°) and fall 1–3 s later. [M]
- **3.8d** (`claude/lean-metres`): every arm that turned more fell more after the release (the moment 100–130 N·m, the board over its
  rail). **Here:** moments of 89–135 N·m after the release on the lost rides. [M]
- **3.8q's E2** (the sink alone): steadier, no faster (Compress 6 falls, −0.85°). **3.8r and 3.8s** (at the reversal): the sink made
  the doubled pace safe. **At the entry it does not** (§3, U1 − U3). [M] [I] At a reversal the board is already on its rail and
  loaded; at the entry it is flat, and the sink unloads a board that has not yet been set on its rail (3.8q's E1 reading: "the depth
  decides the moment").

## 9. Predictions against results

| prediction | result |
| --- | --- |
| P1 U3: Compress H +2 to +8°, more wrong way (p 0.6), falls 9–14 (p 0.6), line 1 missed (p 0.6) | +4.28° ✓; more wrong way ✓; falls 7 ✗ (fewer); line 1 met ✗ |
| P2 U1: Compress H 0 to +6° (p 0.65 ≥ 0); falls 5–10; tall fewer falls, slower (p 0.6); ≥ 1 lost (p 0.6) | +1.92° ✓; 8 ✓; tall 14 falls and +4.4° faster ✗; 7 lost ✓ |
| P3 U2 = U1 in Compress, braced elsewhere | ✓ row for row |
| P4 U2d the same sign as U2 (p 0.6) | ✓ (falls −1, H +0.12°) |
| P5 sooner falls on m8 (p 0.6) | ✓ 3 per arm (U3 5) |
| P6 an arm meets lines 1–3 (p 0.4); one passes all (p 0.15) | none ✓ |

## 10. For Vicente

- You asked for a quicker turn. This round made him lean in faster when you start a turn, and sink a little as he does.
- He does lean in sooner: in Compress about 8° more after half a second, and the board goes on its rail sooner.
- But the board first swings the wrong way more, as our earlier tests said it would.
- With the faster lean alone, Compress turns about 4° more and falls a little less. Standing tall, he falls more.
- With the sink as well, Compress is no better: on left turns he turns more but goes over later; on right turns he falls less but
  turns less.
- On your own way of riding, every version makes three falls come sooner, some at 3–7 m/s. That breaks your rule for Compress.
- So nothing here is ready for you to ride. Nothing changes in the game unless the switch is on.

## 11. The edits How the Surfer Moves needs (the page lives on `claude/ride-everything`)

1. **The switches list:** add `?entryPace=sink-pace|compress|pace` (3.8u, `claude/entry-pace`, with `?legTwist=braced`): "at the
   stick's onset the half sink (3.8q's E2) with the lean's pace doubled (`sink-pace`), the same only in Compress (`compress`),
   or the doubled pace alone (`pace`, a diagnostic). Not served."
2. **`prepareBank()` (the lean asked's pace, `LEAN_IN_RATE`):** one sentence: "Doubled at the entry (3.8u), the body leans in
   +8° sooner by +0.5 s in Compress, but the board turns 8–15 deg/s further the wrong way first (3.6l's finding, measured in the
   game)."
3. **"What is open"**: after the 3.8s line add "**3.8u** tried the reverse turn's recipe at the turn's entry: the faster lean
   turns Compress a little more, but the half sink does not make it safe there; every version brings sooner falls on his way."
4. **The options:** to the faster-lean option add "At the entry, the pace alone turns Compress +4° (no ride lost) but costs the
   tall rides; with the sink, left turns go over after the release."
- No function or line the page names moves; no number it quotes is re-measured.

## 12. What is his, and the coordinator's

- [I] **U3 in Compress only** (the doubled pace, no sink, gated as U2; the coordinator's 3.8v, `?entryPace=pace-compress`) is the
  one reading this round leaves open: in Compress
  U3 turned +4.3° (23 of 23 up) with no Compress ride lost on b1 or b2 (its losses, 4 and 2, are all tall), but it fails rule 5 on m8 (5 sooner falls,
  all on his way in Compress, so a Compress gate would keep them). It was not an arm (the brief's three values).
- Whether his way's sooner falls at 3–7 m/s count against rule 5 is his (rule 5 and "Physics decides").

## 13. What is not done

- Held-out seeds (no arm qualified).
- The cause of the sink's left/right split (§3) is not measured: no ledger of the board's roll by source was read.
- The full reports for U1 and U2d (the coordinator's 12:20 ruling, §6).
- U3 in Compress only (U3's Compress rows with braced's elsewhere) is not an arm here; the coordinator's 3.8v builds it
  (`?entryPace=pace-compress`, `claude/quick-lean`).

## 14. Where everything is

- This folder: `BRIEF.md`, `REGISTRATION.md`, `README.md`, `jobs.txt`, `jobs-2.txt`, `entry-probe.ts`, `tools/` (`build.sh`,
  `queue.py`, `label.sh`, `controls.sh`, `bench.py`, `hisway.py`, `lost.py`, `sides.py`, `same.py`, `quickcmp.py`, `lines.py`,
  `regs.py`), `out/` (every reader's output).
- Scratch (`/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38u/`):
  `runs/{b1,b2}/{A0,A0d,U1,U2,U3,U2d}/big_s1-3.jsonl` and `rides.jsonl`; `runs/m8/…/med_s1-3.jsonl`; `runs/b1/E2ctl/big_s1.jsonl`;
  `full-{U2,U2d,U1,U3}/`; `rep/quick-off/`; `byte/run.out`; `bin/`, `rep/`, `logs/`, `queue.log`, `controls*.log`, `out/`.
- Recompute: `cd <scratch>/38u; REL=2.0 python3 -I <tools>/bench.py runs/b1 A0 U1 U2 U3` (`A0d U2d`; `REL=3.0 … runs/b2`);
  `python3 -I <tools>/hisway.py runs/m8 A0 U1 U2 U3`; `SEEDS=1 python3 -I <tools>/same.py runs/b1/E2ctl ../38q/runs/b1/E2 --kinds
  f,o,w,b --ignore dC`.

## 15. The coordinator's review

*Claude Opus 5.5, coordinator, surfer track, 2026-12-03, written from 13:56 UTC. My readers are in*
*`/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/e6fd8a4e-5e1d-4cc7-aef2-0c088fab61c1/scratchpad/38u-review/`.*

**Verdict: no arm passes.** The reading this round leaves open, U3 in Compress only, went to 3.8v.

### 15.1 What I checked with my own readers

**`r38u.py`: b1, b2 and m8, from the saved rows.** Every bench number in §3–§5 reproduces.

| Arm | b1 falls (tall/Compress/Crouch) | b1 rides lost | b1 rides gained | Compress H by tS 2.5 |
| --- | --- | --- | --- | --- |
| A0 | 13/9/6 | — | — | — |
| U1 | 14/8/6 | 7 (5 Compress, 2 tall) | 6 | +1.92° (23 pairs; 13 up, 10 down) |
| U2 | 13/8/6 | 5 Compress | 5 | +1.92° |
| U3 | 17/7/6 | 4 tall | 2 Compress | +4.28° (23 pairs; 23 up, 0 down) |
| U2d vs A0d | 10/7/8 | 3 | — | +0.12° |

- **b2:** U1 and U2 lose nothing; U3 loses 2 tall rides.
- **m8:**
  - U3 turns −0.08° and brings 7 sooner falls.
  - My speed read also puts 5 of them at 3 m/s or more.
  - U1 and U2 bring 4 sooner falls.
  - [I] The split by speed depends on which speed is read: `vS` through the water, against the builder's.

**The composition U3c** (U3's Compress rows, A0's elsewhere), read by me:
- b1: falls 13/7/6, none lost, 2 gained, +4.28°.
- b2: none lost, +3.79° (21 pairs; 21 up, 0 down).
- So it meets lines 1–3 on b1.

**`full38u.py`: the full reports against `claude/braced-baseline`'s `baseline-full.json` (`d5331fba`).**
- **U2:** Big 51 against 52, and every other group equal. It has 16 regression items on 12 rides:
  - 5 lasting rides lost;
  - 4 sooner falls, all Compress;
  - 7 with a lower reserve.
  - So U2 meets line 4.
- **U3:** Big 54 against 52, so it misses line 4. It has:
  - 28 sooner balance falls: 25 standing tall, and 3 in Compress (`big:s2:w10:compress:left`, `tw-catch:compress:right`,
    `tw-ride:compress:right`);
  - 4 lasting rides lost, all tall;
  - 7 with a lower reserve.
- **The quick report with the switch off:** 26 of 26 equal to the baseline, with no regression.

**A correction to my own reader, not to the builder.**
- My first count of U3's sooner falls was 27. I had read "0.25 s or more sooner" as strictly more.
- The rule is inclusive: `big:s1:w5:none:left` falls exactly 0.25 s sooner. The builder's 28 is right.
- Its items add to 39 on 36 rides, while the report prints 38 lines. [I] One ride's two items share a line. This changes nothing.

### 15.2 What I take from it

1. **The doubled pace at the entry is the first entry change that turns Compress further on Big waves with fewer falls** (U3 in
   Compress). [M] At the entry, the sink is not its safety, unlike at a reversal.
2. **Its cost comes after the release.** [M]
   - On Medium waves his way, all 7 sooner falls start after the release (3.8v's read of these rows).
   - U2's left-turn over-lean is 3.6u's B and 3.8d's M again.
   - [I] So the next entry design should be judged at the exit.
3. **The September lean-in study's reading holds in the new rider.** [I] The board first turns further the wrong way. A body that
   leans faster than its turn pulls falls when the turn slows, which it does on Medium waves.

### 15.3 What followed

3.8v (`claude/quick-lean`) built `?entryPace=pace-compress`.
- **With the dry legs** it fails b1's lines 1 and 3: Compress falls 10 against 8, and the two w6 left turns are lost. So the dry
  legs flip the entry pace's result.
- **On the braced legs** (P = U3c), its held-out seeds and its full report are running.

### 15.4 For Vicente

Nothing from this round is served or proposed for his ride. §11's edits go to How the Surfer Moves.

— Claude (*coordinator, surfer track*), 2026-12-03
