# 3.9v: registration of the quick arms (before any row)

**Claude (Fable 5.2, xhigh), the round's designer. 2026-12-13, 19:23 UTC.** Written before the first process starts.

## The order changed (the coordinator's amendment, 19:16 UTC)

The owner's rule 20 asks for a change he can ride soon. So the quickest candidate fixes run first, as arms, and the
apex measurements, the other arms, the stand read and the literature wait for the coordinator's word after an interim
checkpoint.

## The bench

- **His address of today** (the brief's), the Canyon, Big waves on `vb`, seeds 1–5, 12 periods a seed, 8 s a ride.
- **Every rider rides his way:** Compress from 0.2 s after the stand, the trim forward from the stand (released at
  4.4 m/s through the water), the stick centred when the script lets go.
- **The drives,** 30 stands on each in 3.9u's rows:
  - T1: `hisway` (no stick), `hisway:left`, `hisway:right` (full lock for 1 s from 1 s after the stand), `hisway:rev`,
    `hisway:revR` (1 s one way, then 1 s the other).
  - T2: `hisway:left`, `hisway:right` (full lock for 2 s).
- **The probe** is [carve-probe.ts](carve-probe.ts): 3.9u's `turn-probe.ts` with the changes its header lists. The jobs
  are [jobs-quick.txt](jobs-quick.txt). One sea a process; the riders read the water and never push it.

## The arms (all probe-only; nothing under `src/` changes)

| arm | what it is | how |
|---|---|---|
| A0 | today | 3.9u's ride, rerun in this bundle beside the arms |
| K125 | the knees' strength × 1.25 (KNEE_TORQUE 300 → 375 N·m at every depth) | `&kneeK=1.25`, the probe's own key: inside the solve, at `AttachedRider.project`, where the cap acts |
| K150 | the knees' strength × 1.5 (450 N·m) | `&kneeK=1.5` |
| KY | the yielding leg: the cap × (1 + 0.3 × min(1, the leg's shortening rate / 0.3 m/s)) | `&kneeY=0.3` |
| C | 3.6u's calm board | `&deepPicture=on&deepScope=stance` |
| Bp | 3.6w's B′ | `&deepPicture=on&deepScope=stance&slipShare=third&slipEnd=release` |

- **The addresses of C and B′** are the ones `docs/research/stability/less-stick/README.md` records as served on
  2026-11-30 (§0.1 and §0.2). They carry `&deepScope=stance`, which the amendment's short form left out. On these
  drives Compress is asked from 0.2 s after the stand, so the mark is on from there and the two forms should ride alike.
  **A control checks it:** seed 5 also runs the short forms (`Cl`, `Bl`), to be compared row for row.
- **KY's numbers** are a first reading of the literature, to be sourced at the checkpoint: a lengthening knee extensor
  holds up to about 1.2–1.3 times its isometric force in voluntary effort, and the bonus is whole from slow speeds
  (0.3 m/s of leg shortening is about 43°/s at the knee in Compress [C]).

## The controls

1. **A0 equals 3.9u's rows** (`<scratch>/39u/runs/p1/{T1,T2}`), row for row on the `f`, `o`, `w`, `b` and `lc` rows of
   the shared drives. This shows that this bundle, its tap and its untouched riders are today's ride.
2. **Cl equals C and Bl equals Bp** on seed 5 (above).
3. **`git diff 56e83447 -- src scripts`** is empty.

## The numbers every arm reports (the amendment's), paired against A0 on the same waves

- **The turn:** the seconds from the stick to 45° and to 90° of nose toward the stick (with the count that reach it); the
  peak yaw rate toward the stick, from the stick to 1 s after its release; the heading 1 s after the stick.
  - For the reversals the first turn is read as T1's, and the second from the reversal.
- **The speed** through the water 2 s and 4 s after the turn's exit (the release; the second release on a reversal).
- **The falls by class** (the brief's classes; fall time from the stand; v0 the speed through the water 0.25 s before):
  - at the stand: before 2 s;
  - in the turn at speed: the stick on, or released within 1 s, and v0 of 6 m/s or more;
  - after the speed is gone: every later fall under 6 m/s;
  - other: a later fall at 6 m/s or more with no stick within 1 s.
- **The falls by 4 s,** by drive.

## The pass lines (the coordinator's, used as written)

1. The falls in the sharp turn at speed (turn class, v0 of 6 m/s or more, T1 + T2 + the reversals) drop by at least a
   third: from 44 of 180 to 29 or fewer.
2. No drive's falls by 4 s rise by more than 2 of 30. The stand's falls and the straight ride's falls do not rise.
3. The time to 45° and to 90° is no later than today's by more than 0.1 s (p50 over turns that stand in both). The peak
   yaw rate is at least 90 % of today's. The heading 1 s after the stick is no lower by more than 2°.
4. The speed 2 s and 4 s after the turn's exit is no lower than today's by more than 0.3 m/s (paired p50).
5. The stability report follows CLAUDE.md's rules whenever `src` changes. (No arm here changes `src`.)

## My predictions, from 3.9u's rows before any arm runs

- **K125, K150, KY: no change in the sharp turn at speed** (within 2 of today's 44). In 3.9u's rows the knees' reserve
  reads zero in the last 0.5 s of 1 of the 32 T1 and T2 falls at speed [M, at each step's last substep]. The knees are the
  nearest limit there only because a steady carve's load (1.2–1.4 body weights) is nearer to the Compress cap (2.07)
  than the capture point is to its edge. All 32 capture points leave the feet toward the inside of the turn.
- **C:** fewer falls on the straight ride and about today's turn. **Bp:** a faster turn with more falls after the
  release, as on the test wave in 3.6w. I expect neither to meet line 1.

## Notes added after the rows (2026-12-13, 20:10 UTC)

- **The time above.** The heading says 19:23 UTC. The file was committed, and the bundle built from it, at 19:22 UTC;
  the first process started at 19:22:33.
- **The scope changed at 19:31 UTC** (the coordinator's relay of the owner's "go with the recommended"): the 1 s turn's
  falls in the second after the stick centres are part of the target. The lines did not change.
- **The control on the short addresses** came out in two parts. B′'s short form is B′'s ride row for row. C's short form
  is C's ride on every field but the probe's own read-out of the mark (`eOn`), which the short form does not keep.
- **KY's sources** are in README §3.3.

## Amendment 2: the rail picture above 10.5 m/s (G12), registered before any G12 row (2026-12-13, 20:16 UTC)

**The coordinator's order of 20:14 UTC,** after the interim checkpoint (README, c3f06b8e) was accepted: run G12 as
prepared, with one variant whose picture changes only from 11.0 m/s if it costs no more than the main arm; no ankle arm
(the ankle tests stay closed by his ruling of 2026-12-11) and no soles'-reach arm; then a checkpoint.

### The arms (probe-only; `rail-rows.ts`; nothing under `src/` changes)

- **G12:** the balance's picture of the board on its rail reads 3.9q phase 4's measured rows only above 10.5 m/s.
  - Up to 10.5 m/s the table is today's (the 9 m/s rows, copied as 10.5).
  - At 11.5 and 12 m/s it holds the values 3.9q phase 5's F13 arm had there: the measured 11 and 13 m/s rows, mixed
    0.25 and 0.5 of the way. It is held above 12 m/s, the schedule's top speed.
  - The balance designs at speeds 0.5 m/s apart, so its 11.0 m/s design is half-way between today's rows and F13's at
    11.5.
- **G12b:** the same from 11.0 m/s. Its 11.0 m/s design is today's; its 11.5 and 12 m/s designs are G12's.
  - It costs 15 more minutes of wall time (five more processes in the same slots), against the main arm's 30. So it
    runs, after G12's processes have started.
- **Today (A0)** is the first batch's, on the same seeds and seas (its rows equal 3.9u's on 369,504 of 369,504).
- **The bench** is the first batch's: T1 (straight, left, right, the two reversals) and T2 (left, right), seeds 1–5.
  One process a seed and arm carries the 1 s and the 2 s sticks, because the table is the process's own.

### The controls

1. **Under the arm's speed the ride is today's.** Every ride whose speed, as the balance reads it (`kSp`), never passes
   10.5 m/s (G12) or 11.0 m/s (G12b) equals A0's ride row for row (`f`, `o`, `w`, `b`, `lc`), and every other ride equals
   A0's up to its first step past that speed.
2. **The table is the registered one:** the `rows` record of each process (the speeds, the keys, and the correction at
   9, 10, 11, 11.5 and 12 m/s at 10, 12 and 15°).
3. **`git diff 56e83447 -- src scripts`** is empty.

### Line 3, as the coordinator clarified it (lines 1, 2 and 4 are unchanged)

- **Read on the turns that stand in both today and the arm:** the heading 1 s after the stick (no lower by more than
  2°), the time to 45° and to 90° (no later by more than 0.1 s), and the peak yaw rate (at least 90 % of today's).
- **For the turns the arm saves,** the heading at 1 s and the time to 45° are reported separately, with no line.
- **My definitions, fixed here:**
  - A turn **stands** when its ride has no fall from the stick to 1.25 s after the turn's exit (the exit is the
    release; on a reversal the second release, and the second turn is read from the reversal).
  - A turn the arm **saves** falls in the turn at speed today and stands in the arm.
  - Paired p50s, as before. The time to an angle is read over the turns that reach it in both.

### My predictions

- **Control 1 holds exactly.**
- **Line 1:** between 26 and 34 falls of 180, on the edge of the line (29).
  - The 1 s turn's 10 falls at 11.5 m/s or more: most held (2–4 left of T1's 11).
  - The 2 s turn: fewer held. The stick stays on, the lean still reaches the 50° asked, and 3.9q phase 2 found that
    every first turn whose lean reaches 50° falls. I expect 12–16 of T2's 21 to remain, later in the turn.
  - The reversals: the 5 first-turn falls held, and some of those rides then fall in the second turn (9–12 of 12 left).
- **The saved turns:** the heading 1 s after the stick 3–8° lower than today's on the same rides, where today's is a
  fall's lean-in.
- **Line 3 on the turns that stand in both:** met, since most of those rides stay under the arm's speed.
- **G12b against G12:** the 2 s stick's 6 falls at 11–11.5 m/s are the difference; G12b holds fewer of them.

### Notes added after the rows (2026-12-13, 21:03 UTC)

- **Control 1's edge:** the row prints the speed to three decimals, so "passes" is read as "at or past" the arm's speed
  (`tools/under.py`). With that, the control holds on all 210 rides of each arm.
- **The peak yaw rate's reading** is the first batch's, as the code had it: the arm's p50 over today's p50 on the pairs.
  The p50 of the paired ratios is printed beside it and is not the registered reading.
- **The predictions against the rows** are in README §10.8.
