# Round T, phase 1: the registration

*The builder (Claude Fable 5.2), 2026-12-15, 17:33 UTC. Written before any row of a probe hand exists. It fixes the
readings, the probes, their doses and the controls. Nothing in `src` changes in phase 1.*

## 1. What I had already seen

- **The saved rides,** read with `tools/load.py` and two scratch readers: 3.9z phase 2's Compress turns
  (`<scratch>/39z/p2/runs/T/on/T1`, seeds 1 to 5, 27 left and right pairs, 22 reversal pairs), paired by wave. The chain,
  the yaw ledger and the twist, step by step over the first second, at the press and at the reversal.
- **No row of any hand.** The probe copy was built once to see that it bundles. It has not been run.
- **What those rows already suggest** (to be shown properly in the README, and it may be wrong):
  - the heading at +0.8 s equals the sum of the turn the rail holds, g·tan(rail)/V, so the wait is the rail's;
  - the rail follows the rider's roll moment at about 4 to 5.5 N·m per degree, and the moment follows the body's lean;
  - the first wrong-way swing comes with the hips' twist: the balance turns the upper body toward the stick, and the
    board and legs turn the other way.

## 2. The frame and the pairing

- **Time:** s after the stick's first step (`st` leaves 0), or after the reversal's first step (`st` changes sign).
- **Toward the stick:** a left ride as read, a right ride negated. The roll ledger's moments are negated once more,
  because its + lifts the left rail (`tools/load.py`, header).
- **A pair** is the left and the right ride of one script family on one wave of one seed, both standing and attached at
  the sample. Its value is half the difference of the two, so what is common to both cancels. For a reversal the pair is
  `:revR` (new side left) with `:rev`.
- **Across pairs:** the median, with the count. Marks (below) are taken on each pair's own series, then the median.
- **An arm against the control:** the same pairs in both, the arm's value less the control's, pair by pair; the median of
  those, and how many pairs are sooner (or higher).

## 3. The budget's links and marks

| Link | Row and field | Marks |
| --- | --- | --- |
| the stick | `f.st` | 0 by definition |
| the lean asked | `o.ask` | first time at 10°, 25°, 45° |
| the lean sent to the balance | `b.kLean` | the same |
| the balance's commands | `o.uA` (ankle's rest), `o.uT` (twist torque), `w.twT` (the twist's torque on the board) | values at each 0.05 s |
| the body's lean | `o.bank` | first time at 5°, 10°, 15° |
| the rider's roll moment on the board | −`w.qRid`, less a roll hand's `qH` | first time at 25 and 55 N·m |
| the deck's roll, and the rail | `o.roll`, `o.rail` | first time at 5°, 10°, 15° |
| the yaw moment by term | `w.yFin`, `yP`, `yAm`, `yRad`, `yRail`, `yFr`, `yB`, `yGy`, `yRid` (less a hand's `yH`), `yTot`; `w.twT` beside them | means over 0 to 0.25 s and 0.25 to 0.5 s |
| the yaw rate | `f.yaw` | the last time it crosses 0 toward the stick within 1 s; first time at 15°/s |
| the heading | `o.hdg`, since the stick | the deepest wrong-way value in the first 0.6 s and its time; the time it is back at 0 for good; first time at 5° (**t5**) |

- **First time at a level:** the first step at or past it, with a straight line between the two steps around it.
- **The turn the rail holds:** the sum over time of g·tan(rail)/vW, in degrees. The heading less this sum is **the swing's
  debt**: how far the nose is from where the rail alone would have put it.
- **At the reversal:** the deepest old-way heading since the reversal and its time (the board starts back there), the
  time the heading is back at its value at the reversal, the time the body's lean and the deck's roll cross 0.
- **The stances:** standing tall (`none`), the crouch at full pull (`crouch`), Compress (`compress`, and Vicente's way,
  `hisway`), Snap (`snap`).

## 4. The probes: one link made immediate at a time

`turn-probe.ts` is the shared bench's probe with one key added, `&tsHand=<name>,<dose>,<t0>,<t1>[,rev]` (its header has the
exact law). The hands act inside the solve or on the rider's own clamps, never through `applyImpulse`.

| Hand | What it makes immediate | Doses at the press | Why these sizes |
| --- | --- | --- | --- |
| `roll` | the deck's roll: a moment on the board about its long axis, toward the stick, in the solve | 20 and 40 N·m, 0 to 0.5 s | today the rider's moment is 25 to 36 N·m at +0.3 to +0.5 s; the hand takes the sum past 55 to 60 N·m from the first steps |
| `body` | the body's lean: a force on the rider's centre of mass, across, toward the stick | 100 and 200 N, 0 to 0.15 s | 15 and 30 N·s on 73 kg at 0.55 m: 22 and 43°/s of lean, which today come at about +0.2 s and +0.55 s |
| `yaw` | the swing cancelled from outside: a moment about the world's up, toward the stick, in the solve | 5 and 10 N·m, 0 to 0.25 s | the twist's torque on the board is 3 to 4.6 N·m the wrong way for 0.15 s |
| `twist` | the swing cancelled inside the body: the balance's clamp on the hips' twist torque × 0 | 0 to 0.25 s, and 0 to 0.6 s | the first covers the first swing, the second the first two |
| `pace` | the stick's ramp: the lean asked's pace × the factor | × 2 for 0.3 s; × 1000 for 0.7 s | the first is `entryPace`'s own link, as a yardstick; the second is the ask at once |

At the reversal (the clock from the stick's change of sign): `roll` 40 N·m for 0.4 s toward the new side; `roll` −40 N·m
for 0.12 s (the old rail pressed first, to see whether the old turn's pull carries the body over); `yaw` 10 N·m for 0.25 s;
`body` 200 N for 0.15 s; `twist` × 0 for 0.25 s; `pace` × 1000 for 0.7 s (on top of the reverse dip's own × 2).

**A hand from outside is a measuring tool.** It shows what a link is worth. It is not a design, and none of it is a force
the rider could make. The two inside the body (`twist`, `pace`) change the rider's own clamps, and are still only probes.

## 5. The runs (`jobs-p1.txt`)

- **The address:** Vicente's, with `fastRail=on`, as step 1's control. Big on the Canyon, 8 s a ride, the stick from tS 1.0
  for 1 s (a reversal: 1 s each way), seeds 1 to 5.
- **P, the press:** `hisway:left` and `hisway:right`, the control and the ten doses side by side on one sea.
- **V, the reversal:** `hisway:rev` and `hisway:revR`, the control and the six doses.
- **S, the stances:** standing tall (left, right and both reversals), the crouch, Compress and Snap (left and right), with
  no hand, every row kind. Standing tall rides without Compress and without the forward trim, as the stability report's.
- **Z, the zero doses,** seed 1 only: the control beside each hand at a dose that does nothing (0, or a factor of 1).
- **Order:** Z, S, P and V on seed 1, then seeds 2 to 5. At most 2 processes of mine.

## 6. Controls, read before any dose

- **R0, the bench is today's:** the control's rows on P and V equal 3.9z phase 2's `T/on/T1` rows as text, script by
  script, on every seed (`../rider-water/tools/r0.py`). A mismatch stops the round.
- **Z, a zero dose is today's:** each zero-dose variant's rows, without its `ts` rows, equal the control's as text.
- **The pairs are pairs:** before the stick, every arm's rows equal the control's as text (without `ts`).
- **The hand's sign and size,** from its own `ts` row and one field: `roll` the deck's roll at +0.1 s higher than the
  control's; `body` the body's lean; `yaw` the yaw rate; `twist` the clamp in the `b` row (`kLimT`) at 0 inside the window
  and as the control's outside; `pace` the lean asked. A hand with the wrong sign is void and is rerun.
- **The moment's size:** the step's mean in `ts` (`qH`, `yH`, `fH`) equals the dose × the gain.

## 7. What each probe is read for

For each dose, against the control on the same pairs:
1. **How much sooner the heading starts:** t5, the heading at +0.4, +0.6, +0.8 and +1.0 s, and the time it is back at 0.
2. **The wrong-way swing:** the deepest wrong-way heading in the first 0.6 s.
3. **The links downstream of the one touched:** the body's lean, the roll moment, the rail and the yaw rate at each 0.1 s.
4. **Whether the rider stays on:** the rides that fall within 1.5 s of the stick (tS under 2.5) and by 8 s, against the
   control's on the same waves, with the side of the fall (the body's lean toward or away from the stick on the last
   step). A probe is too rough to judge a design by its falls: they are reported, and they decide nothing.
5. **At the reversal:** the deepest old-way heading and its time, and the time back at the reversal's heading.

**Two readings are written here before the rows, so they can fail:**
- If the wait is the rail's (§1), then `roll` must bring t5 sooner by about as much as it brings the rail sooner, and
  `yaw` and `twist` must change the deepest swing but not t5 by more than 0.05 s.
- If the swing is the twist's reaction, `twist` × 0 for 0.25 s must take at least half of the deepest wrong-way heading
  away. If the body's lean then comes later, the swing is what tips the body in.

## 8. The board's step

Read, with nothing run: which roll-ledger term balances the rider's moment as the rail grows (`w.qP`, `qB`, `qAm`, `qRad`,
`qFin`, `qRail`), by rail bin and speed, from the saved rows and the S rows; the hull law's own lines in `src`; and what
`docs/research/water-physics/` and its sources say of a planing board heeled under a rider. Nothing in the water changes.

## 9. Not registered here

The pass lines T1 to T6 belong to phase 2. They are registered with their readings before any arm's row is opened, with
T3 as the work order's section 8 now puts it (both counts, and the moves between classes).

## 10. Amendment A, 2026-12-15, 18:16 UTC: the pace that comes in late, and three seeds for the first probes

*Written after reading seed 1 of P, V, S and Z (5 pairs at the press, 3 at the reversal), and before any row of the probes
below exists. The readers were committed before that read (94c98b42).*

**What seed 1 showed** (arm less control, medians of 5 pairs; small, to be confirmed on seeds 2 and 3):

| Hand | t5 | Deepest wrong-way heading | Read |
| --- | --- | --- | --- |
| `roll` 20 and 40 N·m | 0.11 and 0.27 s sooner | 0.1 and 0.7° deeper | the deck's roll buys the most, with almost no swing |
| `body` 100 and 200 N | 0.04 and 0.17 s sooner | 0.9 and 1.3° shallower | the push turns the path itself; the body's lean comes no sooner |
| `pace` × 2 and at once | 0.16 and 0.36 s sooner | 1.65 and 4.3° deeper | the turn follows the ask's pace, and the swing deepens with it |
| `twist` × 0 for 0.25 and 0.6 s | within 0.04 s | 0.3° deeper and 0.3° shallower | the swing stays |
| `yaw` 5 and 10 N·m | within 0.02 s | 0.2° shallower and 0.55° deeper | the balance takes it back |

- **A prediction of §7 failed.** With the hips' twist held at 0 the swing is still there (1.6° at about +0.35 s, against 1.9°
  at +0.27 s). The fins now make it (about −5 N·m at +0.1 to +0.2 s): the ankle pushes the body in, the board slides out
  under the feet, and the nose swings about the tail the fins hold. So the swing comes with the lean itself.
- **The other held:** `yaw` and `twist` leave t5 where it is.

**The new probes.** The pace is what moves t5, and its price is the first swing. The question is whether the same pace,
brought in only once the first swing has passed, buys the time without that price. The `pace` hand already takes a window
that starts late, so the bundle is the same (ab8ddbf7).

| Job | Drives | Arms |
| --- | --- | --- |
| L, the press | `hisway:left`, `hisway:right` | `late2` (× 2 from +0.15 to +0.45 s), `late3` (× 3, +0.15 to +0.45), `late2b` (× 2, +0.25 to +0.55), `late4b` (× 4, +0.25 to +0.45) |
| LR, the reversal | `hisway:rev`, `hisway:revR` | `r-pace2` (× 2 from the reversal for 0.3 s, on top of the reverse dip's own × 2), `r-late2` (× 2, +0.15 to +0.45 s), `r-late2b` (× 2, +0.25 to +0.55) |

- **Why these times:** today the deepest wrong-way heading comes at +0.27 s, and the rail is at 5° at +0.37 s. The first
  pair of arms starts while the nose still swings out, the second once it has started back.
- **Read as §7,** against the control on the same pairs. **Written before the rows, so it can fail:** `late2` or `late3`
  brings t5 at least 0.10 s sooner with the deepest wrong-way heading of the first 0.6 s no more than 0.5° deeper.
- **The controls** are §6's: the control's rows against 3.9z phase 2's as text, and every arm's rows before its window
  starts against the control's.

**Three seeds, not five, for P, V and S.** A job takes about 17 minutes and I have two processes. Seeds 1 to 3 give about
15 pairs for each stance and each hand at the press, and about 10 at the reversal. L and LR run on seeds 1 to 3 as well.
Seeds 4 and 5 run only if the checkpoint needs them, and the README says which seeds each number has.

## 11. Amendment B, 2026-12-15, 18:50 UTC: the late pace standing tall, and its seeds

*Written after reading seeds 1 and 2 of P and S (12 pairs each) and seed 1 of L (5 pairs), before any row below exists.*

- **Seeds 1 and 2 of P confirm seed 1:** `roll` 20 and 40 N·m 0.10 and 0.26 s sooner (11 of 11 pairs each); `pace` × 2 and
  at once 0.16 and 0.35 s sooner, with the swing 1.7 and 4.7° deeper (12 of 12); `twist` and `yaw` within 0.04 s.
- **Seed 1 of L, the prediction of §10 as written, fails narrowly:** `late2` is 0.11 s sooner with the swing 0.6° deeper,
  and `late3` 0.16 s sooner with 1.6°. The two arms that start at +0.25 s do what was hoped: `late2b` 0.08 s sooner with no
  deeper swing, `late4b` 0.11 s sooner with 0.25°. Seeds 2 and 3 decide.
- **So P and S stop at seeds 1 and 2,** where every sign is already 11 of 11 or 12 of 12, and their processes go to:
  - **LT, the late pace standing tall** (`none:left`, `none:right`; the control, `late2b` and `late4b`), seeds 1 and 2.
    The pump turns standing tall, and tall's first swing is the deepest of the stances (3.5°, 12 pairs).
  - **L on seeds 4 and 5,** so the arm that may become a design has five seeds.
- **Read as §7.** Nothing is predicted for LT.
- **Order** (`jobs-p1c.txt`): L3, LR1, LT1, LR2, V3, LT2, L4, LR3, L5, behind what runs now.
