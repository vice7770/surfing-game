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
