# 3.9v: the sharp turn that holds. The interim checkpoint (the quick arms, the check of the sort) and amendment 2 (G12)

**Claude (Fable 5.2, xhigh), the round's designer. 2026-12-13, 20:10 UTC.**

Probes and readers only. Nothing under `src/` or `scripts/` changed, so no stability report was run. No browser, no
server, no GPU. The work order is [BRIEF.md](BRIEF.md), as the coordinator amended it twice:
- **19:16 UTC:** the quickest candidate fixes first, as arms, then this checkpoint, then stop;
- **19:31 UTC:** the owner's "go with the recommended". The 1 s turn's falls in the second after the stick centres are
  part of the target. The first turn's timing and the face's slope in the balance stay closed.

The arms, the pass lines and my predictions were registered before any row: [REGISTRATION.md](REGISTRATION.md).

**A second checkpoint follows in §10** (2026-12-13, 21:03 UTC). The balance's rail picture, measured only above
10.5 m/s (G12), holds the sharp turn at speed: 12 falls of 180 against 44. It costs turn on the fast waves, and line 3
is not met on the peak yaw rate. §0–§9 are the interim checkpoint as the coordinator accepted it at 20:14 UTC, unchanged
but for this note and the title.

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
  `rail-rows-data.ts`, `am-tap.ts`, `body-measure.ts`, copied unchanged from `claude/turn-speed` cf0abfe9; since 3.9v
  phase 2, `claude/fast-rail` 68872c77, the measured rows and the G12 and G12b build live unchanged in
  `src/physics/railRowsData.ts` and `src/physics/railRows.ts`: `rail-rows-data.ts` re-exports the rows, `rail-rows.ts`
  pushes from the game's build, and the probe also takes `&fastRail=on|early`; both files as phase 1 ran them are at
  ed47fb5b);
  `jobs-quick.txt`; `tools/` (`build.sh`, `queue.py`, `load.py`, `common.py`, `sort.py`, `arms.py`, `knees.py`,
  `same.py`, `trace.py`, `all.sh`); `out/` (`sort.txt`, `arms.md`, `knees.md`, `controls.txt`).
- **The raw rows:** `<scratch>/39v/runs/p1/<arm>/{T1,T2}/big_s<seed>.jsonl`. The bundle: `<scratch>/39v/bin/`, built
  from aae2319f. 3.9u's rows: `<scratch>/39u/runs/p1/{T1,T2}/`.
- **Recompute:** `R39U=<scratch>/39u R39V=<scratch>/39v zsh tools/all.sh`.
- **Wall time and processes:** 8 game processes, from 19:22 to 20:05 UTC: one for each of seeds 1–4 with every arm
  (19, 21, 23 and 27 min), and seed 5 split over four (15–16 min each). At most 4 at once, all under `nice -n 15`.
  1,344 rides stood: six arms of 210, and 42 on each of the two control addresses.

## 10. Amendment 2: the balance's rail picture above 10.5 m/s (G12, G12b)

**Claude (Fable 5.2, xhigh), the round's designer. 2026-12-13, 21:03 UTC.**

The coordinator accepted the interim checkpoint at 20:14 UTC and ordered this arm. It was registered before any row
([REGISTRATION.md](REGISTRATION.md), amendment 2), with line 3 as the coordinator clarified it. Probe-only: nothing
under `src/` or `scripts/` changed, so no stability report was run. The bench, the input and the notation are §0's.

- **G12:** the balance's picture of the board on its rail reads 3.9q phase 4's measured rows above 10.5 m/s. Up to
  10.5 m/s the table is today's. At 11.5 and 12 m/s it holds the values phase 5's F13 arm had there.
- **G12b:** the same from 11.0 m/s.
- **Today (A0)** is the first batch's ride, on the same seeds and seas.

### 10.0 The result

| line | G12 (from 10.5 m/s) | G12b (from 11.0 m/s) |
|---|---|---|
| 1: falls in the sharp turn at speed, 29 or fewer of 180 (today 44) | **MET: 12** | **MET: 13** |
| 2: no drive's falls by 4 s up by more than 2; the stand's and the straight ride's falls not up | **MET:** every drive down or level; the stand 46 (today 52); straight 25 (25) | **MET:** every drive down or level; the stand 49 (52); straight 25 (25) |
| 3, on the turns that stand in both: heading 1 s after the stick no lower by more than 2° | **MET:** +0.0°, +0.0° and +0.5° (33, 19 and 31 pairs) | **MET:** +0.0° on all three (33, 19 and 31 pairs) |
| 3: time to 45° and to 90° no later by more than 0.1 s | **MET:** +0.00 and +0.04 s to 45° (15 and 14 pairs); +0.00 s to 90° (1) | **MET:** +0.00 s to 45° (15 and 14 pairs); +0.00 s to 90° (5) |
| 3: peak yaw rate at least 90 % of today's | **NOT MET** as I registered it: 88 %, 86 % and 83 % of today's p50 (1 s, 2 s, the reversal's second turn). The p50 of the paired ratios is 100 %, 100 % and 99 % | **NOT MET** on one of three: 95 % and 100 % on the 1 s and 2 s turns, 88 % on the reversal's second turn. The p50 of the paired ratios is 100 % on all three |
| 4: speed 2 s and 4 s after the exit no lower by more than 0.3 m/s | **MET:** every item within 0.02 m/s | **MET:** every item at +0.00 m/s |

1. **G12 holds the sharp turn at speed.** Of today's 20 turns at 11.5 m/s or more one second after the stick, it holds
   all 10 on the 1 s stick and all 10 on the 2 s stick, and the 2 s stick's 6 at 11–11.5 m/s. The 12 falls left are 9
   that are today's own falls, to the step, on boards that stay under 10.6 m/s, and one wave's fall that today comes at
   1.72 s and in G12 at 2.37–2.40 s (3 rides).
   - **G12b holds 19 of the 20** (the 1 s stick's 10, and 9 of the 2 s stick's 10: the tenth falls between 1.0 and
     1.25 s after the release) and 2 of the 6 at 11–11.5 m/s. It has 13 falls left, 10 of them today's own to the step.
2. **Both do so by leaning him in more gently above the arm's speed, and that costs turn on the fast waves.** G12's
   numbers first:
   - The turns it saves are slower than today's fall: 1 s after the stick the nose has turned 5.8°, 6.5° and 3.9° (the
     1 s stick, the 2 s stick, the reversals), against 9.0°, 9.0° and 8.3° on the same rides today.
   - The 16 saved 2 s turns all reach 45°, 3.15 s after the stick. Today's 2 s turns that hold reach it after 2.0 s.
   - The turns that hold today and pass 10.5 m/s turn less too: 1 s after the exit of the 1 s turn the nose is 5°
     short of today's at 10.5–11.0 m/s and 14° short at 11.0–11.5 m/s (p50 of 6 turns each).
   - G12b changes no turn that holds today under 11.0 m/s. At 11.0–11.5 m/s its 1 s turns are 9° short (6 turns). Its
     saved 2 s turns come round sooner than G12's: 45° after 2.32 s.
3. **Line 3 is not met on the peak yaw rate,** by either arm, as I registered it. In G12 about three quarters of the
   pairs are today's ride or within 10 % of it, so the p50 of the paired ratios is 100 %. But the turns between 10.5
   and 11.5 m/s lose up to a half of their peak yaw rate, and that pulls the arm's p50 to 83–88 % of today's. G12b
   misses on the reversal's second turn alone (88 %).
4. **There is no kick in the commands as the picture changes in mid-turn** (§10.5). G12's hand-over is gradual.
   G12b's is steeper: the lean stops within 0.3 s and the rail comes back 5° before the lean resumes.
5. **The speed that decides is the speed reached in the turn, not the entry speed** (§10.6).

### 10.1 What ran, and the controls

- **The processes:** one a seed and arm (the table is a process's own), each with the 1 s and the 2 s sticks:
  [jobs-g12.txt](jobs-g12.txt). The bundle is `carve-probe-g12.mjs`, built from ed47fb5b.
- **The controls** ([out/g12-controls.txt](out/g12-controls.txt)):

  | control | G12 | G12b |
  |---|---|---|
  | Under the arm's speed the ride is today's: every `f`, `o`, `w`, `b` and `lc` row before the step at which the speed the balance reads first reaches the arm's speed | HOLDS: 135,564 of 135,564 rows equal. 85 rides never reach 10.5 m/s and are today's on every row; 125 do, and are today's up to that step | HOLDS: 206,846 of 206,846 rows equal. 139 rides never reach 11.0 m/s; 71 do |
  | The table is the registered one: each process's `rows` record | the same in all 5; today's correction at 9 and 10 m/s, F13's values at 11.5 and 12 | the same in all 5; today's correction at 9, 10 and 11 m/s, the same values at 11.5 and 12 |
  | No game code: `git diff 56e83447 -- src scripts` | empty | empty |

- **One edge in the first control:** the row prints the speed to three decimals, so "reaches" is read as "at or past"
  the arm's speed. A printed 10.500 can be a speed just past it, and one ride's commands first differ on such a step.

### 10.2 The falls [M]

[out/g12-arms.md](out/g12-arms.md).

| arm | fell by 8 s, of 210 | at the stand (before 2 s) | in the turn at speed, sharp drives (of 180) | after the speed is gone | other | straight ride, of 30 |
|---|---|---|---|---|---|---|
| A0, today | 191 | 52 | **44** | 91 | 4 | 25 |
| G12 | 189 | 46 | **12** | 127 | 4 | 25 |
| G12b | 190 | 49 | **13** | 122 | 6 | 25 |

| arm | in the turn at speed: T1 left, right; rev, revR; T2 left, right | by 4 s: T1 straight; left, right; rev, revR; T2 left, right |
|---|---|---|
| A0 | 6, 5; 4, 8; 12, 9 | 7; 14, 13; 13, 16; 21, 18 |
| G12 | 2, 0; 3, 2; 4, 1 | 7; 9, 7; 11, 9; 12, 9 |
| G12b | 1, 0; 2, 2; 5, 3 | 7; 9, 7; 11, 9; 14, 11 |

By the speed one second after the stick (the arm's own speed then), falls in the turn at speed / turns standing:

| arm | stick | under 9 m/s | 9–10 | 10–11 | 11–11.5 | 11.5 and more |
|---|---|---|---|---|---|---|
| A0 | 1 s | 1 of 9 | 0 of 5 | 0 of 15 | 0 of 6 | 10 of 10 |
| | 2 s | 4 of 9 | 0 of 5 | 1 of 15 | 6 of 6 | 10 of 10 |
| G12 | 1 s | 1 of 9 | 0 of 6 | 0 of 14 | 1 of 10 | 0 of 8 |
| | 2 s | 4 of 9 | 0 of 6 | 0 of 14 | 1 of 10 | 0 of 8 |
| G12b | 1 s | 1 of 9 | 0 of 5 | 0 of 15 | 0 of 9 | 0 of 8 |
| | 2 s | 4 of 9 | 0 of 5 | 1 of 15 | 3 of 9 | 0 of 8 |

- **Where G12's saved rides go:** of today's 44 falls in the turn at speed, 33 become slow falls later and 2 ride to
  8 s. They join the stall at the end of the ride (127 slow falls against 91), which is the speed's loss and not this
  round's.
- **The falls that stay in G12** (12):
  - 9 are today's falls unchanged, at the same step: the 2 s turn's four under 9 m/s, and five on boards that stay under
    10.6 m/s (four of them in the reversals).
  - 3 are one wave (seed 3, wave 10; T1 left, T1 rev, T2 left). Today it falls at 1.72 s, so before the 2 s that
    separates "the stand" from "the turn". In G12 it falls at 2.37–2.40 s, at 11.9–12.2 m/s, with the knees at zero.
    Its six rides with a stick are why the stand's falls read 46 against 52.
- **The falls that stay in G12b** (13): the same 9, the 2 s turn that goes over at 3.10 s today (10.8 m/s, so under
  G12b's speed and unchanged), and three 2 s turns at 11.2–11.3 m/s, which fall 0.1, 1.15 and 1.27 s later than today.
  Seed 3's wave 10 stays an early fall on three of its rides, so the stand reads 49.

### 10.3 Line 3 on the turns that stand in both, and line 4 [M]

A turn stands when its ride has no fall from the stick to 1.25 s after the turn's exit. Each cell: the arm's p50;
today's p50 on the same rides; the p50 of the paired differences (pairs).

| arm | turn | seconds to 45° | seconds to 90° | reach 45° / 90°, of all the arm's turns | peak yaw rate, °/s | heading 1 s after the stick, ° | speed 2 s after the exit, m/s | 4 s after |
|---|---|---|---|---|---|---|---|---|
| G12 | 1 s | 4.73; 4.72; +0.00 (15) | – | 17 / 0 of 54 (today 17 / 0) | 42.0; 47.7; +0.0 (33) | 7.7; 8.1; +0.0 (33) | 7.55; 7.56; +0.00 (33) | 4.39; 4.54; +0.00 (24) |
| G12 | 2 s | 2.08; 2.02; +0.04 (14) | 3.88; 3.88; +0.00 (1) | 36 / 4 of 54 (today 19 / 6) | 84.7; 98.5; +0.0 (19) | 7.4; 8.0; +0.0 (19) | 7.81; 7.81; +0.02 (9) | 5.51; 5.51; −0.00 (4) |
| G12 | reversal's 2nd | – | – | 1 / 0 of 47 (today 2 / 0 of 45) | 47.0; 56.3; −0.7 (31) | 0.3; −1.5; +0.5 (31) | 5.56; 5.44; +0.00 (28) | 4.91; 4.91; +0.00 (8) |
| G12b | 1 s | 4.72; 4.72; +0.00 (15) | – | 16 / 0 of 54 | 45.2; 47.7; +0.0 (33) | 8.1; 8.1; +0.0 (33) | 7.60; 7.56; +0.00 (33) | 4.47; 4.54; +0.00 (24) |
| G12b | 2 s | 2.02; 2.02; +0.00 (14) | 2.52; 2.52; +0.00 (5) | 35 / 14 of 54 | 98.5; 98.5; +0.0 (19) | 8.0; 8.0; +0.0 (19) | 7.09; 7.09; +0.00 (10) | 5.51; 5.51; +0.00 (4) |
| G12b | reversal's 2nd | – | – | 2 / 0 of 46 | 49.3; 56.3; +0.0 (31) | −0.1; −1.5; +0.0 (31) | 5.51; 5.42; +0.00 (29) | 4.91; 4.91; +0.00 (8) |

- **The registered reading of the peak yaw rate** is the arm's p50 over today's p50 on the pairs: 88 %, 86 % and 83 %
  for G12. Beside it, the p50 of the paired ratios is 100 %, 100 % and 99 %, with 8 of 33, 4 of 19 and 9 of 31 pairs
  under 90 %.
- **Why the two differ:** 13, 5 and 6 of the pairs are today's ride to the last decimal, and most of the rest are
  within 10 % of it. The pairs under 90 % are the turns that pass 10.5 m/s, and some of them lose a third to a half.
- **G12b:** 95 %, 100 % and 88 % by the registered reading, and 100 % on all three as the p50 of the paired ratios,
  with 2 of 33, 0 of 19 and 6 of 31 pairs under 90 %. On the reversals its gentler first turn leaves the second turn
  further round (+6.8° a second after the exit, 10 changed turns) with a lower peak yaw rate (50.5 against 62.2 °/s).

The turns that stand in both and that the arm changed, for information (no line):

| arm | turn | stand in both | changed | nose's turn at the exit, ° | 1 s after the exit, ° | peak yaw rate, °/s |
|---|---|---|---|---|---|---|
| G12 | 1 s | 33 | 20 | 8.2; 8.7; +0.1 | 20.5; 25.4; −4.8 | 41.0; 48.6; −2.6 |
| G12 | 2 s | 19 | 14 | 37.7; 43.6; −1.6 | 60.3; 62.1; −2.2 | 76.8; 101.2; −1.2 |
| G12 | reversal's 2nd | 31 | 25 | 0.3; −1.8; +2.5 | 8.1; 4.2; +2.6 | 47.1; 56.6; −1.4 |
| G12b | 1 s | 33 | 6 | 8.0; 7.6; +0.5 | 19.6; 30.0; −9.4 | 43.4; 59.9; +0.0 |
| G12b | 2 s | 19 | 0 | – | – | – |
| G12b | reversal's 2nd | 31 | 10 | 0.1; −4.9; +4.7 | 7.7; 0.6; +6.8 | 50.5; 62.2; −10.2 |

- **The loss grows with speed** ([out/g12-bands.md](out/g12-bands.md)). The turns that stand in both, by today's speed
  one second after the stick: the peak yaw rate as the arm over today, and the nose's turn 1 s after the exit as the
  arm less today (the least; the p50; the largest).

  | arm | turn | today's speed 1 s after the stick, m/s | turns | changed | peak yaw rate, arm over today | nose's turn 1 s after the exit, arm less today, ° | deepest rail, ° (arm; today) |
  |---|---|---|---|---|---|---|---|
  | G12 | 1 s | under 10.5 | 21 | 8 | 0.93; 1.00; 1.03 | −5; 0.0; 0 | 23; 24 |
  | G12 | 1 s | 10.5–11.0 | 6 | 6 | 0.66; 0.71; 0.97 | −11; −5.0; −1 | 21; 28 |
  | G12 | 1 s | 11.0–11.5 | 6 | 6 | 0.53; 0.87; 1.06 | −23; −13.8; −12 | 17; 30 |
  | G12 | 2 s | under 10.5 | 15 | 10 | 0.65; 1.00; 1.04 | −41; −0.4; 0 | 41; 41 |
  | G12 | 2 s | 10.5–11.0 | 4 | 4 | 0.69; 0.89; 0.98 | −23; −8.9; −3 | 38; 43 |
  | G12b | 1 s | under 10.5 | 21 | 0 | 1.00; 1.00; 1.00 | 0; 0.0; 0 | 24; 24 |
  | G12b | 1 s | 10.5–11.0 | 6 | 0 | 1.00; 1.00; 1.00 | 0; 0.0; 0 | 28; 28 |
  | G12b | 1 s | 11.0–11.5 | 6 | 6 | 0.68; 1.00; 1.08 | −16; −9.4; −8 | 23; 30 |
  | G12b | 2 s | under 10.5 | 15 | 0 | 1.00; 1.00; 1.00 | 0; 0.0; 0 | 41; 41 |
  | G12b | 2 s | 10.5–11.0 | 4 | 0 | 1.00; 1.00; 1.00 | 0; 0.0; 0 | 43; 43 |

  - A turn under 10.5 m/s one second after the stick can still pass 10.5 m/s later in its window, which is how 8 and 10
    of those are changed.
  - No turn at 11.5 m/s or more holds today, and no 2 s turn at 11.0 m/s or more, so those bands have no pair.

### 10.4 The turns the arm saves (no line) [M]

A saved turn falls in the turn at speed today and stands in the arm. Each cell: the arm; today on the same rides; the
p50 of the paired differences.

| arm | turn | today's falls in the turn at speed | saved | still fall in the turn at speed | heading 1 s after the stick, ° | speed then, m/s | reach 45°, and when | nose's turn at the exit; 1 s after, ° | speed 2 s after the exit, m/s | then ride to 8 s / fall slow |
|---|---|---|---|---|---|---|---|---|---|---|
| G12 | 1 s | 11 | 10 | 1 | 5.8; 9.0; −2.9 | 11.71; 12.05; −0.26 | 0 of 10 | 5.8; 12.6 | 8.40 | 0 / 10 |
| G12 | 2 s | 21 | 16 | 4 | 6.5; 9.0; −2.4 | 11.52; 11.70; −0.26 | 16 of 16, after 3.15 s | 21.6; 44.4 | 6.09 | 0 / 16 |
| G12 | reversals | 12 | 8 | 4 | 3.9; 8.3; −3.4 | 11.67; 11.90; −0.24 | 0 of 8 | −0.3; 9.2 | 6.45 | 2 / 6 |
| G12b | 1 s | 11 | 10 | 1 | 6.7; 9.0; −2.3 | 11.66; 12.05; −0.33 | 0 of 10 | 6.7; 13.2 | 8.40 | 0 / 10 |
| G12b | 2 s | 21 | 11 | 8 | 6.4; 8.5; −1.5 | 11.58; 11.96; −0.30 | 11 of 11, after 2.32 s | 23.2; 66.4 | 5.48 | 0 / 10 (1 falls later at speed) |
| G12b | reversals | 12 | 8 | 4 | 4.6; 8.3; −3.1 | 11.60; 11.90; −0.23 | 1 of 8, after 4.65 s | 0.7; 12.8 | 6.43 | 1 / 7 |

- **Today's number on these rides is a fall's lean-in.** The 9.0° is read on rides that are down 0.1–1.1 s later.
- **For scale,** today's turns that hold: the 1 s stick has turned the nose 8.1° at its exit and 24.5° a second later;
  the 2 s stick 41.3° and 58.6°. So a saved 1 s turn makes about half of a holding 1 s turn's heading a second after
  the exit (12.6° against 24.5°), and a saved 2 s turn about three quarters (44.4° against 58.6°).
- **A 1 s stick rarely reaches 45°** in any arm: 17 of 54 today, after 4.7 s.
- **One 2 s turn** of the 21 neither falls in the turn at speed nor stands with G12, and two with G12b: they fall
  otherwise before the exit + 1.25 s.

### 10.5 As the picture changes in mid-turn [M]

[out/g12-crossing.md](out/g12-crossing.md), [out/g12b-crossing.md](out/g12b-crossing.md). The board speeds up during
the turn, so the arm hands over from today's rows to the measured ones while the rider leans. 28 of the 2 s turns
first reach 10.5 m/s with the stick on, 0.4 s after the stick (p50). Up to that step the two rides are one ride
(control 1). From it, G12; today; the p50 of the paired differences (28 turns standing in both at every time):

| seconds after the crossing | speed, m/s | lean rate, °/s | body lean, ° | rail, ° | ankle command, ° | twist command, N·m |
|---|---|---|---|---|---|---|
| 0.00 | 10.62; 10.62 | 27.5; 27.6; −0.1 | 9.5; 9.5; −0.0 | 6.1; 6.1; +0.0 | 2.06; 2.16; −0.12 | −21.6; −21.7; +0.1 |
| 0.05 | 10.77; 10.77 | 28.2; 30.1; −1.1 | 10.9; 10.9; −0.0 | 6.9; 6.9; +0.1 | 2.74; 3.90; −0.95 | −23.8; −23.9; +0.3 |
| 0.10 | 10.89; 10.88 | 28.3; 32.4; −3.4 | 12.5; 12.7; −0.1 | 8.0; 7.8; +0.2 | 3.24; 4.51; −1.53 | −25.9; −24.9; −0.4 |
| 0.20 | 10.86; 10.85 | 31.3; 41.9; −11.3 | 17.0; 17.7; −0.8 | 11.5; 11.6; +0.1 | 2.93; 4.14; −0.88 | −24.2; −18.1; −4.2 |
| 0.30 | 10.87; 10.88 | 19.8; 40.1; −14.0 | 20.7; 22.7; −2.5 | 15.4; 15.8; −0.8 | 2.79; 3.57; −0.45 | −24.6; −17.3; −6.2 |
| 0.40 | 10.95; 11.05 | 15.4; 34.3; −20.8 | 22.7; 27.7; −4.2 | 17.6; 19.1; −2.5 | 3.24; 4.29; −0.92 | −29.4; −25.3; −6.7 |
| 0.50 | 11.03; 11.12 | 8.5; 36.7; −29.4 | 22.4; 30.4; −6.9 | 16.4; 22.1; −5.2 | 4.50; 4.93; −0.17 | −38.2; −23.9; −13.1 |

The ankle command is the ankle's rest as the balance asks it, and the twist command the hips' twist torque; both are
positive toward the stick.

- **There is no kick.** The largest change of a command from one balance tick to the next, in the 0.2 s after the
  crossing (p50; q90; max over the 28 turns):

  | command | G12 | today on the same turns |
  |---|---|---|
  | ankle command, ° | 0.58; 1.53; 1.67 | 0.68; 1.54; 1.78 |
  | twist command, N·m | 3.5; 7.5; 8.9 | 3.4; 7.6; 9.8 |
  | lean rate, °/s | 3.4; 9.0; 10.6 | 3.6; 9.6; 10.0 |

- **The commands part from today's smoothly.** The ankle asks 0.1° less on the crossing step, 0.95° less 0.05 s later
  and 1.5° less at 0.1 s. From 0.15 s the twist works harder against the stick, 13 N·m more by 0.5 s.
- **What it does to the lean:** today's lean rate rises to 42 °/s by 0.2 s and stays near 35–40. G12's stays near 28–31
  for 0.2 s, then falls to 8.5 °/s by 0.5 s: the lean stops near 22°, with the rail at 16°. Today's lean is at 30° then,
  and still coming in.
- **G12b hands over later and more steeply,** and it shows. 16 of the 2 s turns first reach 11.0 m/s with the stick on,
  0.52 s after the stick (p50). G12b; today; the p50 of the paired differences:

  | seconds after the crossing | lean rate, °/s | body lean, ° | rail, ° | ankle command, ° | twist command, N·m |
  |---|---|---|---|---|---|
  | 0.00 | 41.8; 41.9; −0.1 | 12.7; 12.7; −0.0 | 6.0; 6.0; +0.0 | 2.35; 2.98; −0.25 | −11.8; −12.8; +0.2 |
  | 0.05 | 38.4; 41.0; −1.9 | 15.6; 15.7; −0.0 | 8.8; 8.7; +0.1 | 1.45; 3.36; −1.59 | −14.3; −15.2; +1.2 |
  | 0.10 | 32.4; 42.0; −6.0 | 18.1; 18.5; −0.2 | 11.9; 11.5; +0.4 | 1.10; 4.25; −3.75 | −15.3; −16.0; +2.1 |
  | 0.20 | 18.8; 44.2; −27.5 | 21.4; 23.3; −1.8 | 16.9; 15.9; +0.6 | 1.01; 5.41; −3.16 | −28.1; −18.0; −5.5 |
  | 0.30 | 1.8; 46.3; −43.8 | 21.3; 28.5; −5.8 | 18.4; 19.6; −1.6 | 3.69; 5.41; −1.93 | −35.6; −16.9; −19.4 |
  | 0.40 | 5.1; 51.3; −50.1 | 19.7; 33.6; −10.8 | 13.4; 23.5; −8.1 | 6.18; 5.30; +0.22 | −37.7; −14.3; −22.8 |
  | 0.50 | 20.6; 54.6; −40.5 | 21.1; 39.8; −14.8 | 12.9; 27.9; −13.5 | 4.67; 5.93; −0.30 | −36.6; −11.2; −24.1 |

  - Its largest tick-to-tick steps are a little over today's on the same turns: the ankle command 0.86°; 1.27°; 1.96°
    against 0.79°; 1.16°; 1.29° (p50; q90; max), the twist 4.4; 7.7; 7.9 N·m against 3.3; 6.2; 6.5. That is still no
    step of a different size from today's own (today's largest on G12's turns is 1.78°).
  - But the lean stops in 0.3 s (from 42 °/s to 2 °/s), and the rail then comes back 5°, from 18° to 13°, before the
    lean resumes. G12's lean slows over 0.5 s and its rail comes back 1°. He may feel G12b's as a hitch in the turn.

### 10.6 The speed that decides is the speed reached in the turn [M]

- **No turn enters at 11.5 m/s or more.** On the 54 two-second turns with a standing step before the stick, the 10
  that are at 11.5 m/s or more one second after it enter it at 8.5–11.0 m/s (p50 8.9).
- **The entry speed sorts the falls poorly.** By the speed at the last step before the stick, the 2 s stick's falls in
  the turn at speed are 15 of 36 under 9 m/s, 4 of 8 at 9–10, 2 of 8 at 10–11 and 0 of 2 at 11–11.5.
- **So §2's line reads:** a sharp turn falls when the board is at 11.5 m/s or more one second after the stick, on either
  stick. The board gains that speed during the stick, on the way down the face.

### 10.7 What I ask of you

1. **Rule on line 3's peak yaw rate.** As I registered it (the arm's p50 over today's p50 on the pairs), G12 fails it
   on all three turns (88 %, 86 %, 83 %) and G12b on one (the reversal's second turn, 88 %). As the p50 of the paired
   ratios both arms meet it. Whichever reading you take, the cost is real and it is in one place: the turns that hold
   today while passing the arm's speed (§10.3's table by speed).
2. **The trade is his to see.** The arm keeps him up on the fast waves by leaning him in more gently there.
   - What he gets: the sharp turn at 11.5 m/s or more no longer falls (0 of 8, from 10 of 10).
   - What he pays, first: on those waves the turn comes round later. With G12 a 2 s stick reaches 45° after 3.15 s,
     against 2.0 s for one that holds today; with G12b after 2.32 s.
   - What he pays, second: the turns that hold today between the arm's speed and 11.5 m/s turn less. With G12 that is
     5° of heading a second after a 1 s stick at 10.5–11.0 m/s and 14° at 11.0–11.5 m/s. With G12b it is 9° at
     11.0–11.5 m/s and nothing below.
   - What he does not pay: every ride that stays under the arm's speed is today's ride, row for row.
3. **Which onset, if phase 2 builds one.** The two arms differ in three ways, and I do not rank them for him.
   - **Falls:** 12 against 13 of 180. G12b leaves 3 of the 2 s stick's 9 turns at 11–11.5 m/s falling, where G12 leaves
     1 of 10. At 11.5 m/s or more neither has a fall in the turn at speed (0 of 8 on either stick).
   - **The turns that hold today:** G12b changes none under 11.0 m/s (0 of 19 on the 2 s stick, 6 of 33 on the 1 s
     stick). G12 changes 14 of 19 and 20 of 33.
   - **The saved turn itself:** G12b's saved 2 s turns reach 45° after 2.32 s, and G12's after 3.15 s. With G12b 35
     of the 54 two-second turns reach 45° and 14 reach 90°, against 19 and 6 today (G12: 36 and 4). But G12b's
     hand-over is the steeper one (§10.5).
   - A third onset, 11.5 m/s, would leave the 1 s stick's turns at 11–11.5 m/s as today's too. It is not run.
4. **What this arm does not touch,** and the brief's phase 1 still holds open:
   - the 9 falls on slow boards (four on the 2 s stick under 9 m/s, one on the 1 s stick, and four in the reversals,
     three of them in the second turn);
   - the stall that ends the saved rides (33 of today's turn falls become slow falls);
   - the stand read, the literature, and the apex table for every turn.

### 10.8 Limits, living docs, cost

- **The fast waves are few.** 10 turns a stick are at 11.5 m/s or more one second after the stick today, on 5 waves of
  4 seeds. G12 holds all 10 on either stick, and the 2 s stick's 6 at 11–11.5 m/s.
- **The measured rows are 3.9q phase 4's,** from a captive board on flat water, with some of the 11 and 13 m/s sets
  flagged as unsettled there. Neither picture is shown to be the face's (phase 5's own caveat).
- **The test riders press at full lock in one step.** His own stick may ask less.
- **Not rerun:** today's rides are the first batch's, in other processes. The seas are the same to the row (§1, and
  control 1 here).
- **Living docs** (`claude/ride-everything`), beyond §8:
  - How the Surfer Moves, step 6a (the balance's picture) and the 3.9q item: add the confined arm. With the measured
    rail rows only above 10.5 m/s, the sharp turn at speed falls 12 times of 180 against 44, every ride under 10.5 m/s
    is today's, and the turns between 10.5 and 11.5 m/s that hold today turn less (§10.3).
  - No function or line moved. If phase 2 builds it, the switch is described as a switch.
- **My registered predictions against the rows:**
  - Control 1 holds exactly: held, with the one rounding edge of §10.1.
  - Line 1 between 26 and 34: wrong. It is 12. I expected the 2 s stick to fall later in the turn (12–16 left of 21),
    and 4 are left; and 9–12 of the reversals' 12, and 5 are left.
  - The saved turns' heading 3–8° lower at 1 s: 2.4–3.4° lower.
  - Line 3 met on the turns that stand in both: wrong on the peak yaw rate.
  - G12b holds fewer of the 2 s stick's turns at 11–11.5 m/s than G12: held (3 of 9 fall, against 1 of 10).
- **Cost:** 10 game processes, from 20:16 to 20:58 UTC, at most 4 at once, all under `nice -n 15`: 13–16 min each. 420
  rides stood (210 an arm).
- **Files added:** `jobs-g12.txt`; `tools/under.py`, `tools/crossing.py`, `tools/bands.py`, `tools/rows-record.py`;
  `out/g12-arms.md`, `out/g12-controls.txt`, `out/g12-crossing.md`, `out/g12b-crossing.md`, `out/g12-bands.md`. `arms.py`
  reads line 3 the clarified way with `LINE3=stand`; without it, it gives the first batch's tables unchanged.
- **Recompute:** `R39U=<scratch>/39u R39V=<scratch>/39v zsh tools/all.sh`.

## The orchestration's review of the G12 checkpoint

**Claude (Opus 5.5), orchestration. 2026-12-13, about 21:13 UTC.**

**Method.** My own reader, written from the field list the surfer track sent; it shares no code with the designer's or the coordinator's readers.
- **Rows:** `A0` (today), `G12`, `G12b`, `{T1,T2}`, seeds 1–5.
- **Fields:** the stick is `st`; the speed is `vW`; standing is `ph == "standing"` with `at == 1`; the fall is `fellAfterStand`.
- **The turn angle** is the unwrapped change of the o-row `hdg` since the stick, times the stick's sign.
- **The peak rate** is the largest 3-step (0.05 s) rate of that angle, from the stick to 1 s after release.
- **"Stood in both"** means no fall before release + 1 s, in both today and the arm.

| what | today | G12 | G12b | the designer and the coordinator |
|---|---|---|---|---|
| line 1: sharp-turn falls at speed, of 180 | 44 | 12 | 13 | 44, 12, 13 |
| full-lock turns at 11.5 m/s or more 1 s after the stick that fall | 20 of 20 | 0 of 16 | 0 of 16 | the same |
| stand falls (under 2 s, every drive) | 52 | 46 | 49 | 52, 46, 49 |
| straight falls by 8 s | 25 | 25 | 25 | the same |
| a drive's falls by 4 s up by more than 2 | – | none | none | none |
| line 4: speed 2 s and 4 s after the exit (paired p50) | – | +0.02, 0.00 | 0.00, 0.00 | within 0.02 |
| the heading 1 s after the stick (paired p50; 1 s, 2 s, reversal) | – | 0.0, 0.0, +0.5° | 0.0 on all | the same |

**The peak yaw rate (line 3),** arm p50 over today's p50, on the 1 s turn, the 2 s turn and the reversal's second turn:
- **G12b:** 93, 98, 87 % on every standing turn, and 97, 100, 91 % on the turns that stood in both. The registered reading is 95, 100, 88 %.
- **G12:** 89, 82, 84 % on every standing turn, and 87, 90, 85 % on both. The registered reading is 88, 86, 83 %.
- **Agreement:** my reading differs from the registered one by up to 4 points, by definition (a 3-step rate on the heading, and the set of rides). On every reading G12 misses the line on at least two turns. G12b's reversal's second turn sits at or under 90 % on every reading but one (91 %). Its 1 s and 2 s turns clear the line on every reading.

**The cost by speed band** (1 s turns that stood in both; the nose's turn 1 s after release, paired p50):
- **G12:** −5.0° at 10.5–11.0 m/s, −14.0° at 11.0–11.5.
- **G12b:** +0.0° at 10.5–11.0 and −9.5° at 11.0–11.5 (30.1° → 19.6°, n 6). The coordinator has −9.4° (30.0° → 19.6°).

**The controls:**
- Every ride that never reaches the onset speed in today's run is identical to today's, row for row: 128 of 128 under 11.0 m/s for G12b, and 81 of 81 under 10.5 m/s for G12.
- So under about 40 km/h, G12b changes nothing.

**Verdict.** The checkpoint's numbers hold. I agree with the recommendation:
- Offer G12b as a ride, saying plainly that it misses one line: the reversal's second turn's peak rate. It also costs about a third of the turn 1 s after release on quick turns that already hold at 11.0–11.5 m/s.
- Do not offer G12.
- The speed loss after turns is not touched: falls by 8 s are unchanged. That is the next step under rule 20, and it should be said beside the offer.

— Claude (*orchestration*), 2026-12-13
