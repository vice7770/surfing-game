# 3.9v: the sharp turn that holds. The interim checkpoint: the quick arms and the check of the sort

**Claude (Fable 5.2, xhigh), the round's designer. 2026-12-13, 20:10 UTC.**

Probes and readers only. Nothing under `src/` or `scripts/` changed, so no stability report was run. No browser, no
server, no GPU. The work order is [BRIEF.md](BRIEF.md), as the coordinator amended it twice:
- **19:16 UTC:** the quickest candidate fixes first, as arms, then this checkpoint, then stop;
- **19:31 UTC:** the owner's "go with the recommended". The 1 s turn's falls in the second after the stick centres are
  part of the target. The first turn's timing and the face's slope in the balance stay closed.

The arms, the pass lines and my predictions were registered before any row: [REGISTRATION.md](REGISTRATION.md).

**How to read the numbers.**
- **[M]** measured from rows. **[C]** computed. **[L]** literature, with its source. **[I]** inferred.
- **The input:** his address of today, the Canyon, Big waves on `vb`, seeds 1–5, 12 periods a seed, 8 s a ride. Every
  rider rides his way: Compress from 0.2 s after the stand, the trim forward from the stand (released at 4.4 m/s), the
  stick centred when the script lets go.
- **The drives:** T1 is full lock for 1 s from 1 s after the stand, left and right, and the two reversals (1 s one way,
  then 1 s the other). T2 is full lock for 2 s, left and right. 30 rides stand on each, and 30 on the straight ride.
- **tS** is seconds since the first standing step. Speeds are through the water. The rail is the board's roll against the
  water under it. The lean is the body's, from the vertical. Both are positive toward the stick.
- **A fall "in the turn at speed"** is the brief's: the stick on, or released within 1 s, at 6 m/s or more 0.25 s before.
- Medians with their counts, unless said.

## 0. The result

1. **No quick arm passes** (§3). Line 1 asks for 29 or fewer falls in the sharp turn at speed, from today's 44 of 180.
   - **The knees' arms change nothing:** 44, 44 and 44 (strength × 1.25, × 1.5, and the yielding leg).
   - **Option B's switches make it worse:** C 49 and B′ 67. Both also raise the falls at the stand and by 4 s.
2. **The knees are not what ends the sharp turn** (§4). Today the push the solve asks of the legs passes their cap on
   773 of 844,622 standing substeps, in 5 of 210 rides. With the strength × 1.25 it never does, and
   205 of 210 rides are today's ride step for step.
3. **The coordinator's sort holds, count for count** (§2). I correct its reading in two places.
   - "At the deepest rail": the rail is deepest at the fall because the body is still rolling in. It is not a held apex.
   - "The knees on 25 of 32": the knees are the nearest limit and not the one that goes. All 32 falls go to the inside
     of the turn.
4. **Which sharp turns fall is decided by speed** (§2, item 6). At 11.5 m/s or more one second after the stick, 10 of 10
   fall on the 1 s stick and 10 of 10 on the 2 s stick. Between 9 and 11 m/s, 1 of 40 falls.
5. **What the rows point to instead** (§5) [I]: the body leans in faster than the board's rail follows. This is 3.9q
   phase 1's fall. I propose the arms that test it, and I ask for your decision (§6).

## 1. What ran, and the controls

- **The arms** (all probe-only; [carve-probe.ts](carve-probe.ts), its header lists the changes to 3.9u's probe):

  | arm | what it is | how |
  |---|---|---|
  | A0 | today | 3.9u's ride, rerun in this bundle beside the arms |
  | K125, K150 | the knees' strength × 1.25 and × 1.5 (KNEE_TORQUE 300 → 375 and 450 N·m at every depth) | inside the solve, at `AttachedRider.project`, the one place the cap acts |
  | KY | the yielding leg: the cap × (1 + 0.3 × min(1, the leg's shortening rate / 0.3 m/s)) | the same place |
  | C | 3.6u's calm board | `&deepPicture=on&deepScope=stance` |
  | Bp | 3.6w's B′ | `&deepPicture=on&deepScope=stance&slipShare=third&slipEnd=release` |

- **The addresses of C and B′** are the ones `docs/research/stability/less-stick/README.md` records as served on
  2026-11-30 (its §0.1 and §0.2). They carry `&deepScope=stance`, which the amendment's short form left out.
- **The knees' tap** is new: a `kv` row a step, read only, on every rider. It counts the substeps whose push along the
  deck's normal passes the knees' cap, and keeps the largest demand over the cap. The `f` row's `kn` reads the last
  substep only.
- **The controls** ([out/controls.txt](out/controls.txt)):

  | control | result |
  |---|---|
  | A0 is 3.9u's ride: its `f`, `o`, `w`, `b`, `lc`, `p`, `r`, stand and summary rows against 3.9u's, T1's five shared drives and T2's two, seeds 1–5 | HOLDS: 369,504 of 369,504 rows equal (T1 287,821; T2 81,683) |
  | The short addresses ride as the full ones (seed 5): `&deepPicture=on` against C, and `&deepPicture=on&slipShare=third&slipEnd=release` against B′ | HOLDS. B′: 51,513 of 51,513 rows equal. C: every field of its 55,272 rows is equal but `eOn`, the probe's read-out of the mark, on 7,358 `o` rows, so the 42 rides are the same rides |
  | An arm whose cap never binds is today's ride: K125 against A0, step for step | 205 of 210 rides equal; the 5 that differ are the rides where today's cap is passed |
  | No game code: `git diff 56e83447 -- src scripts` | empty |

- **His build is 3.9u's bench.** The first control also checks the brief's statement that e95c2659 rides as 8f7c26f4:
  it does, row for row.

## 2. The check of the coordinator's sort [M]

Input: 3.9u's rows (T1 and T2, seeds 1–5), read with my own reader ([tools/sort.py](tools/sort.py) on
[tools/load.py](tools/load.py); output [out/sort.txt](out/sort.txt)), not with the coordinator's.

**What holds, cell for cell:**
- **The class table.** All nine drives' counts (stood, early, turn, slow, mid, fast) equal `first-sort.txt`.
- **The turn falls at speed:** T2 21 of 60 (20 with the stick on), T1 11 of 60, the reversals 12 of 60. So 44 of 180.
- **The speed 0.25 s before the fall** is 11.3–11.9 m/s on T1 and T2 (p50 by drive), and 9.0 and 10.5 on the two reversals.
  The rail at the fall is 35–43° on T1 and T2, and 21° and 32° on the reversals.
- **The nearest limit** over the last 0.25 s on the 32 T1 and T2 falls at speed: the knees on 25, the capture margin on
  7. The fall test is `capture` on 86 of the 93 turn falls.
- **The stand:** 7 or 8 of 30 on every drive. **The stall:** 18 of 30 on the straight ride, and 75 slow falls over the
  nine drives. The stand's details are not rechecked here: the stand read waits.

**What I correct or add:**

1. **T1's 12 falls after the stick centres** come 0.12, 0.13, 0.20, 0.25, 0.35, 0.35, 0.37, 0.42, 0.57, 0.67, 0.72 and
   0.93 s after it. The median is 0.36 s; 8 come within 0.45 s and 4 after 0.5 s.
   - This is the coordinator's corrected list, with three values 0.01–0.02 s apart. The difference is where the
     release is put: here, one step after the last step with the stick on.
   - The second 0.35 s is the fall at 2.0 m/s and 86° of rail. The other 11 are at speed.
2. **How many sit at the apex: all 11, and none.**
   - Against the deepest rail inside the apex window (to 0.5 s after the release), 8 of the 11 fall within 0.1 s after
     it. Against the deepest rail of the whole turn, with no window, all 11 fall 0.02–0.10 s after it.
   - But none is a held apex. At the fall the body's lean is 54–70° (p50 65°) and still growing, while the stick's ask
     has eased down to 0–41° (p50 21°). The rail is deepest there because the fall ends the turn while it deepens. In 7
     of the 11 the rail is already coming back up over the last 0.1 s, as the board stops following the body.
3. **Every one of the 32 capture points leaves the feet on the inside of the turn** (T1 11 of 11, T2 21 of 21). He falls
   into the turn. The body's lean at the fall is 54–70° on T1 and 50–70° on 18 of T2's 21, against an ask of 50° at
   most.
4. **The knees are the nearest limit, and not the limit that goes.**
   - Their reserve reads zero at some step of the last 0.5 s on 1 of the 32 falls (a 1 s turn already on 75° of rail).
   - A carve loads the legs 1.2–1.4 body weights, against a cap of 2.06–2.09 in Compress. From 0.5 s after the stick
     to 0.25 s before the fall that leaves the knees a reserve of 0.45 (p50), under the capture margin's low of
     0.51–0.52. The knees stop being the nearest limit 0.10–0.13 s before the fall (p50), when the capture margin
     drops through them. So the bar names the knees while the capture point is what leaves.
   - The turns that hold load the knees as much as the ones that fall. On the 2 s stick the reserve's low is 0.29 in the
     holds (p50) and 0.37 in the falls.
   - §4 has the substep count from this round's tap, and the arms that test it.
5. **The reversals' 12 are two kinds.**
   - 5 are the first turn's own fall, inside of the first turn, at tS 2.12–2.28.
   - 7 are in the second turn, at tS 2.73–3.83. On these the knees do run out: the reserve is under 0.05 in the last
     0.5 s on 4 of the 7, and at zero on 2.
6. **Which sharp turns fall is decided by the speed one second after the stick** (tS 2.0; T1 and T2 are one ride until
   then). Falls in the turn at speed, of the turns standing then:

   | speed through the water at tS 2.0, m/s | 1 s stick (T1) | 2 s stick (T2) |
   |---|---|---|
   | under 9 | 1 of 9 | 4 of 9 |
   | 9–10 | 0 of 5 | 0 of 5 |
   | 10–11 | 0 of 15 | 1 of 15 |
   | 11–11.5 | 0 of 6 | 6 of 6 |
   | 11.5 and more | 10 of 10 | 10 of 10 |

   - At 11.5 m/s or more every sharp turn falls, on either stick. At 11–11.5 the release saves all 6 and holding the
     stick loses all 6. Between 9 and 11 one turn of 40 falls.
   - This is 3.9q phase 1's fall (20 of the 21 first turns pressed at 10.7 m/s or more), on today's sea and from his
     straight start.
7. **What tells a falling turn from a holding one, and how early.** From the stick to 1 s after its release:

   | read-out, toward the inside of the turn | stick | peak in the falls (p50) | peak in the holds (p50; q90) | the line that splits them | falls past it | holds past it | first passed before the fall, s (p50) |
   |---|---|---|---|---|---|---|---|
   | the body's lean less the board's rail, deg | 1 s | 15.7 | 8.4; 10.5 | 11.9 | 11 of 11 | 1 of 34 | 0.22 |
   | | 2 s | 15.1 | 8.6; 10.5 | 10.8 | 20 of 21 | 2 of 24 | 0.32 |
   | the lean's rate, deg/s | 1 s | 89 | 52; 81 | 64 | 11 of 11 | 6 of 34 | 0.57 |
   | | 2 s | 102 | 52; 117 | 74 | 20 of 21 | 3 of 24 | 0.16 |
   | 1 less the knees' reserve | 1 s | 0.67 | 0.63; 0.72 | 0.80 | 4 of 11 | 0 of 34 | 0.22 |
   | | 2 s | 0.63 | 0.71; 0.80 | 0.88 | 1 of 21 | 1 of 24 | 0.12 |

   - The body runs ahead of the board. In the holds its lean is rarely more than 10.5° ahead of the rail (q90). In the
     falls it gets 11–12° ahead, and the fall follows 0.2–0.3 s later.
   - The knees' reserve tells nothing: the holds go as low.
   - At tS 2.0 the turns that will fall on the 2 s stick are at 11.4 m/s with the body at 35° and the rail at 24°, the
     lean still coming in at 55 °/s, and the feet's pressure 0.105 m toward the inside rail, where the feet's edge is
     0.13 m. The turns that will hold are at 10.3 m/s, 26° and 19°, 26 °/s and 0.081 m (p50 of 21 and of 24).

## 3. The arms against the lines [M]

[out/arms.md](out/arms.md) has every table. Each arm is read against A0 on the same seed, wave and drive.

### 3.1 The falls

| arm | fell by 8 s, of 210 | at the stand (before 2 s) | in the turn at speed, sharp drives (line 1: 29 or fewer of 180) | after the speed is gone (under 6 m/s) | other (at speed, no stick within 1 s) | straight ride, of 30 |
|---|---|---|---|---|---|---|
| A0, today | 191 | 52 | **44** | 91 | 4 | 25 |
| K125 | 191 | 52 | **44** | 92 | 3 | 25 |
| K150 | 191 | 52 | **44** | 92 | 3 | 25 |
| KY | 191 | 52 | **44** | 91 | 4 | 25 |
| C | 198 | 55 | **49** | 74 | 20 | 27 |
| Bp | 197 | 55 | **67** | 58 | 17 | 27 |

Falls in the turn at speed by drive, and falls by 4 s by drive (of 30 each):

| arm | in the turn at speed: T1 left, right; rev, revR; T2 left, right | by 4 s: T1 straight; left, right; rev, revR; T2 left, right |
|---|---|---|
| A0 | 6, 5; 4, 8; 12, 9 | 7; 14, 13; 13, 16; 21, 18 |
| K125, K150, KY | 6, 5; 4, 8; 12, 9 | 7; 14, 13; 13, 16; 21, 18 |
| C | 5, 6; 5, 9; 12, 12 | 8; 16, 15; 15, 17; 22, 21 |
| Bp | 6, 7; 7, 11; 18, 18 | 8; 17, 16; 17, 20; 29, 28 |

- **The knees' arms move one ride's class of 210** (K125 and K150: one late fall at speed becomes a slow one), and no
  fall in the turn.
- **C** takes 5 falls out of the turn at speed (3 of those rides then last to 8 s) and puts 10 in (6 that are slow
  falls today, 3 that ride to 8 s today, 1 other). 66 of its falls come 0.25 s or more sooner than today's, and 9 later.
- **Bp** takes 6 out (3 then last to 8 s) and puts 29 in (24 of them slow falls today). 82 of its falls come sooner, and
  5 later. On the 2 s stick 29 and 28 of 30 are down by 4 s.

### 3.2 Where each arm's falls are: by the speed one second after the stick

Falls in the turn at speed / turns standing at tS 2.0, by the arm's own speed through the water then.

| arm | stick | under 9 m/s | 9–10 | 10–11 | 11–11.5 | 11.5 and more |
|---|---|---|---|---|---|---|
| A0, K125, K150, KY | 1 s | 1 of 9 | 0 of 5 | 0 of 15 | 0 of 6 | 10 of 10 |
| | 2 s | 4 of 9 | 0 of 5 | 1 of 15 | 6 of 6 | 10 of 10 |
| C | 1 s | 1 of 8 | 0 of 4 | 0 of 16 | 0 of 6 | 10 of 10 |
| | 2 s | 4 of 8 | 0 of 4 | 4 of 16 | 6 of 6 | 10 of 10 |
| Bp | 1 s | 1 of 8 | 0 of 4 | 0 of 16 | 2 of 6 | 10 of 10 |
| | 2 s | 5 of 8 | 1 of 4 | 14 of 16 | 6 of 6 | 10 of 10 |

- **No arm touches the fast turns.** At 11.5 m/s or more every arm falls 10 of 10 on both sticks.
- **Option B moves the line down.** On the 2 s stick at 10–11 m/s, today falls 1 of 15, C 4 of 16 and Bp 14 of 16.

### 3.3 The turn and the speed

Paired with A0 on the same rides: the arm's p50; today's p50 on those rides; the p50 of the differences (pairs). The
knees' arms are today's on every cell, and are left out.

| arm | turn | seconds to 45° | seconds to 90° | reach 45° / 90°, of the turns (today 17 / 0, 19 / 6, 2 / 0 of 54, 54, 45) | peak yaw rate, °/s | heading 1 s after the stick, ° | speed 2 s after the exit, m/s | 4 s after |
|---|---|---|---|---|---|---|---|---|
| C | 1 s | 1.57; 2.63; −0.97 (3) | – | 6 / 0 of 52 | 49.3; 47.4; +2.7 (32) | 9.6; 8.6; +0.9 (44) | 7.49; 7.70; −0.05 (28) | 4.88; 4.97; −0.05 (16) |
| C | 2 s | 1.93; 1.97; −0.05 (19) | 2.39; 2.55; −0.25 (4) | 22 / 4 of 52 | 79.5; 64.7; +0.7 (10) | 9.6; 8.6; +0.9 (44) | 8.21; 8.11; +0.29 (3) | – (0) |
| C | reversal's 2nd | – (0) | – | 1 / 0 of 44 | 57.8; 50.8; +5.2 (25) | −0.7; −1.3; +0.8 (29) | 5.47; 5.46; −0.04 (17) | 5.40; 5.44; −0.04 (3) |
| Bp | 1 s | 1.36; 2.67; −1.36 (4) | – | 7 / 1 of 52 | 62.3; 45.2; +11.9 (29) | 11.1; 8.6; +3.0 (44) | 7.83; 7.88; −0.13 (26) | 6.71; 6.66; −0.01 (10) |
| Bp | 2 s | 1.61; 1.98; −0.35 (18) | – (0) | 21 / 5 of 52 | 74.5; 47.9; +19.3 (3) | 11.1; 8.6; +3.0 (44) | – (0) | – (0) |
| Bp | reversal's 2nd | – (0) | – | 1 / 0 of 44 | 68.2; 49.0; +15.9 (20) | −0.8; −0.4; −0.3 (24) | 5.75; 5.77; −0.14 (14) | 4.73; 4.92; −0.16 (4) |

- **Today's turn, for scale** (A0): the 2 s stick reaches 45° after 1.97 s on 19 of 54 turns and 90° after 2.49 s on 6;
  the 1 s stick reaches 45° on 17 of 54, after 4.25 s. The peak yaw rate is 47.7 °/s on the 1 s turn (33 turns with no
  fall in the window) and 98.5 on the 2 s turn (19). The heading 1 s after the stick is 8.5° (45).
- **A reach counts** only when it comes 0.25 s or more before a fall: a board going over spins, and that is not a turn.
- **Bp turns sooner and falls:** 3.0° more heading 1 s after the stick, 45° reached 0.35 s sooner, the peak yaw rate
  12–19 °/s higher. This is 3.6w's result again: the faster turn goes over. No 2 s turn of Bp's stands 2 s after its exit
  beside today's.
- **C turns about as today:** +0.9° at 1 s.
- **The yielding leg's numbers** are the literature's upper end, so KY is an upper bound.
  - Voluntary quadriceps torque while the knee is forced to bend does not rise with speed, from 0 to 270 °/s
    [L: Westing, Seger, Karlson and Ekblom 1988, Eur J Appl Physiol 58:100–104; 21 men; read from the abstract].
  - With electrical stimulation added, it is 21–24 % above the voluntary level
    [L: Westing, Seger and Thorstensson 1990, Acta Physiol Scand 140:17–22; 9 trained men; read from the abstract].
  - KY gives 30 %, whole from 0.3 m/s of leg shortening, which is 43 °/s at the knee in Compress [C].

### 3.4 The pass lines

| arm | line 1: 29 or fewer of 180 | line 2: falls by 4 s by drive, the stand, the straight ride | line 3: the turn | line 4: the speed | passes |
|---|---|---|---|---|---|
| K125 | NOT MET: 44 | met: no drive up; the stand 52 (52); straight 25 (25) | met: equal to today | met: equal to today | no |
| K150 | NOT MET: 44 | met: the same | met | met | no |
| KY | NOT MET: 44 | met: the same | met | met | no |
| C | NOT MET: 49 | NOT MET: T2 right up 3 (18 → 21); the stand 55 (52); straight 27 (25) | met: every item | met: every item (worst −0.05 m/s) | no |
| Bp | NOT MET: 67 | NOT MET: T2 right up 10, T2 left up 8; the stand 55 (52); straight 27 (25) | met: every item | met where readable (worst −0.16 m/s); the 2 s turn has no pair | no |

**My registered predictions:** the knees' arms within 2 of 44 (44, 44, 44: held). C with fewer falls on the straight ride
and about today's turn (the turn held; the straight ride fell 27 times against 25: wrong). Bp a faster turn with more
falls (held). Neither of C and Bp meets line 1 (held).

## 4. The knees, from the tap [M]

[out/knees.md](out/knees.md). A substep is "clipped" when the push the solve asks along the deck's normal passes the
knees' cap at that leg length.

- **Today the cap is passed on 773 of 844,622 standing substeps** (0.09 %), in 5 of the 210 rides: 3 reversals, one 1 s
  turn and one 2 s turn. No straight ride passes it, and none of the 5 only at the stand.
- **In the 44 falls in the turn at speed,** a substep is clipped in the last 0.5 s on 3: one each on the 1 s turn, the
  2 s turn and the reversals.
- **The push in the turn** (the largest from the stick to 1 s after its release, p50), against a cap of 2.05–2.08 body
  weights there:

  | turn | falls in the turn at speed | holds |
  |---|---|---|
  | 1 s | 1.37 body weights (11) | 1.34 (34) |
  | 2 s | 1.30 (21) | 1.48 (24) |
  | reversals | 1.37 (12) | 1.36 (33) |

  The turns that hold push as hard as the ones that fall, and harder on the 2 s stick. The largest demand is 0.63–0.67
  of the cap in the falls (p50) and 0.65–0.71 in the holds.
- **With the strength × 1.25 the cap is never passed** (0 of 844,779 substeps). 205 of the 210 rides are today's ride
  step for step (the body's lean, the rail and the heading at every step). The 5 that differ are the 5 that pass
  today's cap, each from the step it is first passed, and their falls move by 0.15 s or less, but for one late fall
  (7.67 → 7.95 s).
  × 1.5 is × 1.25's ride: 211,145 of 211,145 `o`, `w`, `b`, `lc` and summary rows are equal.
- **The yielding leg** raises its cap on the substeps where the leg shortens. 207 rides are today's, and 3 differ.
- **The hip–ankle length is 0.705 m standing tall in today's posture** [M from the tap: the length less the leg's
  extension], as `standingBody.ts` says. In Compress it is 0.405 m at rest and 0.32–0.38 m under a turn's load, so the
  cap is 2.09 body weights at rest and 1.99–2.06 loaded [C].
- **3.8a ruled the knees out on the test wave** (2026-11-30). It holds at 9–12 m/s on the Canyon.

## 5. What the rows point to instead [I, from the M above and the record]

This was not asked for at this checkpoint. I give it because it explains why the quick arms do nothing, and because
your decision on what comes next turns on it.

- **He falls into the turn because his body leans in faster than the board's rail follows** [M: §2 items 3, 6, 7].
  - One second after the stick, the lean is coming in at 55 °/s in the turns that go on to fall (at 11.4 m/s, p50), and
    at 26 °/s in the turns that hold (at 10.3 m/s).
  - The body gets 11–12° ahead of the rail. From there the feet press at their inside edge (0.13 m), the soles can pass no
    more, and the centre of mass passes the feet 0.2–0.3 s later.
- **This is 3.9q phase 1's fall,** on today's sea and from his straight start: there 20 of the 21 first turns pressed at
  10.7 m/s or more fell, and "the rail lags a fast lean". The record already carries the cause one step further:
  - phase 2: the balance's ankle command per degree of lean still asked is 0.20 at 11–12 m/s, against 0.04–0.08 at
    9–11 m/s [M there, a ratio of bin medians];
  - phase 4: above 9 m/s the balance's picture of the board on its rail is the 9 m/s one, more than 15 % off at 11 and
    13 m/s [M there];
  - phase 5: with the measured rows in the picture, first turns that fall went from 21 to 10 (the 11 m/s rows) and to 3
    (the 11 and 13 m/s rows) of 42 [M there]. Neither passed: the heading 1.2 s after the stick was 9° lower where both
    stood, and as many rides fell by 8 s, later. Those rows act from 9 m/s up, so they also change the 9–11 m/s turns
    that hold today [I].
- **So no arm here could reach it.** The knees' cap is not passed (§4). Option B changes the picture of the deep stance
  riding straight and the turn's slip. Neither is the rail picture above 11 m/s. At 11.5 m/s or more all six arms fall
  10 of 10 on both sticks (§3, the table by speed).
- **The reversals' second turn is a different fall** (7 of the 44) [M]. The knees do come near zero there on 4 of 7, and
  the stronger knees still save none of them. I have not read why.

## 6. What I ask of you

1. **Check §2,** above all items 2, 4 and 6: they change what the round's target is.
2. **Decide what runs next.** The arms I would run, each one a candidate fix if it holds the turn, all probe-only or
   already in his build. None is run.

   | arm | what it is | why this one | already tried? | cost |
   |---|---|---|---|---|
   | G12 | the balance's rail picture from 3.9q phase 4's measured rows, **only above 10.5 m/s**: today's rows up to 10.5, and the 11 and 13 m/s rows' values at 11.5 and 12 | It is phase 5's cure, confined to the speeds where every sharp turn falls today. Every ride that stays under 10.5 m/s is today's ride by construction | Phase 5 ran the rows from 9 m/s up. This is its variation, not a repeat. The patch is written and set aside (`<scratch>/39v/g12-prepared.patch`) | 5 processes, about 30 min |
   | AL | `&ankleLever=on` (3.8c), in his build, no code: the ankle across softens as the body gets lower, so Compress keeps standing tall's ratio to its weight (1.32 against 2.07) | The soles run out when the body is 11–12° ahead of the rail. A softer ankle asks less of them per degree. 3.8c measured it as the steadiest Compress turn on Big (6 falls of 36 against 9) with the same turn | Benched in 3.8c on the test drives, never at his address of today on these drives. It lost rides at the slow end on Medium | rides in the same 5 processes as a second variant set, about +5 min |
   | SR | the soles' reach across, 0.13 → 0.16 m, a counterfactual | It measures how much of the fall is the soles' edge. It is not a fix: the 0.13 m [M] is already half of 0.26 m, about a foot's length [C] | No | a probe hook on the feet's support, to be written; the same processes |

   - **What I expect** [I]: G12 holds most of the 26 falls at 11 m/s or more on T1 and T2, with a slower lean on those
     rides and no change under 10.5 m/s. AL I cannot call: a softer ankle also lets the body run further ahead.
   - **A fourth idea needs a design before it is an arm:** a bound on how far the lean asked may lead the rail (the
     holds stay within 10.5°). 3.6j's turn-first and 3.8e's roll edge are its relatives in the record, and both failed,
     so I would not run it before G12 and AL are read.
   - **The apex measurements** the brief asked for are mostly in §2 (items 3, 6, 7). What is missing is the turn's
     radius and the board's sideways acceleration against the lean, set out for every turn. I would add that table
     with the next arms' rows.
   - **The stand read and the literature** have not started, by your order. One literature note is in §3.3.
3. **One reading of line 3 to settle before the next arm.** It reads the heading 1 s after the stick over the rides
   standing then in both arms. Of the 45 sharp turns standing then, 15 on the 2 s stick and 7 on the 1 s stick fall
   within the next 0.5 s today [M]. Their heading at that moment is a fall's lean-in. An arm that keeps them up must
   lean in slower than that on those rides. I would read line 3's heading on the turns that hold today, and report the
   others beside it. That is your call and his.

## 7. Limits

- **The test riders are not him.** They press at full lock in one step, 1.0 s after the stand, on every wave.
- **One sea a seed.** The five seeds give 30 stands a drive, and the fast waves are few: 10 turns at 11.5 m/s or more.
  The speed's line is sharp on these rows, and it agrees with 3.9q's 20 of 21, on another sea and drive.
- **The paired turn numbers rest on few rides** for the 2 s turn's 90° (3 or 4 pairs) and the speed 4 s after it (0–4).
- **Big waves only,** by the brief.
- **§5 is a reading.** No arm of this round tests it. The interventions it cites are 3.9q's, on the S-line drives.
- **The yielding leg's numbers** are the literature's upper end, not a model of a leg (§3.3).

## 8. Edits the living docs need (they live on `claude/ride-everything`)

- **How the Surfer Moves, step 5c** (the stance's depth, `kneeStrength`): add 3.9v's tap. On his way on the Canyon's Big
  waves the legs' cap is passed on 773 of 844,622 standing substeps. Raising the strength by a quarter or a half,
  or letting a yielding leg hold 30 % more, saves no fall in the sharp turn at speed (44, 44 and 44 against 44 of 180).
- **Step 9** (can he stay up) or "What goes wrong in Compress": add the sort.
  - All 32 falls in the 1 s and 2 s sharp turns at speed go to the inside of the turn.
  - At 11.5 m/s or more one second after the stick, 10 of 10 fall on either stick; between 9 and 11 m/s, 1 of 40.
  - The tell is the body's lean 11–12° ahead of the rail, 0.2–0.3 s before the fall.
  - The balance bar's nearest limit reads "knees" until the last 0.1 s of these falls, and the knees are not what goes.
- **Card B** (the balance's picture of the board): add the Canyon bench at his address of today. C falls 49 times in
  the sharp turn at speed and B′ 67, against today's 44 of 180; B′ turns 3.0° further by 1 s after the stick.
- No function or line it names moved (`src/` is unchanged).
- The pickup and the consult log are the coordinator's.

## 9. Files, and what it cost

- **This folder:** `BRIEF.md`, `REGISTRATION.md`, `README.md`; the probe `carve-probe.ts` (with `rail-rows.ts`,
  `rail-rows-data.ts`, `am-tap.ts`, `body-measure.ts`, copied unchanged from `claude/turn-speed` cf0abfe9);
  `jobs-quick.txt`; `tools/` (`build.sh`, `queue.py`, `load.py`, `common.py`, `sort.py`, `arms.py`, `knees.py`,
  `same.py`, `trace.py`, `all.sh`); `out/` (`sort.txt`, `arms.md`, `knees.md`, `controls.txt`).
- **The raw rows:** `<scratch>/39v/runs/p1/<arm>/{T1,T2}/big_s<seed>.jsonl`. The bundle: `<scratch>/39v/bin/`, built
  from aae2319f. 3.9u's rows: `<scratch>/39u/runs/p1/{T1,T2}/`.
- **Recompute:** `R39U=<scratch>/39u R39V=<scratch>/39v zsh tools/all.sh`.
- **Wall time and processes:** 8 game processes, from 19:22 to 20:05 UTC: one for each of seeds 1–4 with every arm
  (19, 21, 23 and 27 min), and seed 5 split over four (15–16 min each). At most 4 at once, all under `nice -n 15`.
  1,344 rides stood: six arms of 210, and 42 on each of the two control addresses.
