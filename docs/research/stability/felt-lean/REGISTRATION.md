# The felt lean and the late pace: the registration

*The builder (Claude Opus 5.5, high effort), 2026-12-15, 20:43 UTC. Written before any ride of this round exists. Work order:
[BRIEF.md](BRIEF.md). It fixes the settings, the controls, the readings and the lines.*

**[M]** measured in a ride, **[C]** computed from saved rows or from the balance's own model, no ride.

## 0. What I had seen when I wrote this

- **Saved rows only:** 3.9z phase 2's control (`<scratch>/39z/p2/runs`) and round B's climbs with the balance's row
  (`<scratch>/dt1/runs/L/on`), seeds 1 to 5.
- **The two diagnoses** and their reviews. I wrote my own readers before I opened the coordinator's.
- **A note from the coordinator** (it reached me at about 20:40 UTC): the misreading comes from the picture's small-angle geometry. Deep in a lean the picture
  stands the body up with a push that is not there. Its own replay gives my numbers for today by another route (+17.4, +5.5,
  −11.2°/s). I have not checked its cause myself.
- **No ride of any arm, and no ride of this round's control.**

## 1. The settings, chosen without rides

**What the balance misreads** (`tools/miss.py`, [out/miss.txt](out/miss.txt)) [C]. "Miss" is the body's lean rate less what the
balance believes, toward the lean. Round B's climbs: 12 deep leans that fell, 11 that came back.

| The miss of the lean's rate, °/s | Falls, −0.1 to +0.4 s around the crossing of 30° | Come-backs, the same | The turn's first 1.5 s |
| --- | --- | --- | --- |
| today | +17.5 | +5.1 | −11.4 |
| **F1 as built:** the whole weight, from 20 to 30° of the forecast deck roll | +5.0 | +2.4 | −10.6 |
| **F2 as built:** at most 0.75, from 8 to 16° of the forecast lean | +8.0 | +2.5 | −4.4 |
| the coordinator's 15 to 28° | +4.7 | +2.5 | −9.3 |
| F1 at most 0.75 | +8.4 | +2.3 | −10.7 |

- **The work order's stop does not fire:** both arms bring the falls under 10°/s and leave the come-backs better than today.
- **Four states carry the surprise:** the lean, its rate, the deck's roll and its rate. The rate alone does as well on the saved rows.
  But with the board really at 30° of rail, carrying only the lean and its rate takes the damping of the slow sway from 0.155 to
  0.052 at 9.5 m/s. With all four it keeps 0.143 ([out/paper.txt](out/paper.txt)).
- **F1 starts at 20° and not at 15°,** so that it stays out of the first second of an ordinary turn, where F2 is the test.

## 2. The loop on paper, and the cells that fail

The work order's test is: the least damped mode keeps at least half of today's damping, in Compress, at 8 to 12 m/s, at 0 and 12° of
rail, on today's picture of the board and on the measured rows (`tools/paper.ts arms`) [C].

- **F1 passes it:** its weight is nothing there, so every cell is × 1.00.
- **F2 passes it at the limit:** × 0.500 at 10 m/s and 12° of rail, × 0.504 at 10.5 and × 0.516 at 11. At the whole weight it was
  × 0.45 to 0.49, so I lowered the weight to 0.75, as the work order says. That mode is a fast one (17 Hz). The slow sway
  keeps × 0.93 to 1.03.

**Past the test, deeper on the rail, some cells fail.** The balance reads the board at 12° at most, whatever the rail is.

| Rail | F1's weight | Under half of today's | Beside it, at the speeds of the run-aways (9 to 11 m/s) |
| --- | --- | --- | --- |
| 25° | 0.5 | 11 m/s × 0.47 (a fast mode; the slow sway × 1.03) | × 0.51 to 0.85 |
| 30° | 1 | **8.5 m/s × 0.32** (0.034 to 0.011), **12 m/s × 0.20** (0.182 to 0.037) | the slow sway × 0.82 to 1.12 |
| 35° | 1 | **9.5 m/s × 0.33** (0.006 to 0.002), **11.5 m/s × 0.41** (0.063 to 0.026), **12 m/s unstable** (0.065 to −0.010) | 10 to 11 m/s × 0.99 to 1.06 |

- **Today's loop is already at its edge in this region:** at 30° of rail it is unstable at 7 to 8 m/s, and at 40° nearly everywhere.
  There, up to 11 m/s, the correction moves the damping by 0.03 at most, for better or worse.
- **F2 fails at** 20° (9.5 m/s × 0.45, 12 m/s × 0.46), 25° (10.5 m/s × 0.48, 11 m/s × 0.45), all fast modes, and at 12 m/s at 30°
  (× 0.39) and 35° (× 0.13).

**Why F1 rides at its whole weight all the same:**
1. The run-aways cross 30° at 9 to 11 m/s, where the slow sway keeps its damping. Of the 49 deep leans on the saved rows, 36 cross at
   10.25 to 11.25 m/s, 11 at 8.75 to 10.25, two at about 5 m/s, and none over 11.25.
2. At 8.5 m/s and 30° there is almost no damping to lose: 0.034 today.
3. At 0.75 the two bad cells at 30° would still be × 0.60 and × 0.39, and the falls' miss would go from 5.0 to 8.4°/s.
4. The coordinator, with the two bad cells at 30° in hand, says to keep F1 and F2 as built.

**A fall in a failing cell is an expected one.** On the saved rows 39 % of the steps on which F1 would act are under 8.75 m/s, and 3 %
over 11.25 m/s. So F1's deep leans are counted by their speed at the crossing (§7).

## 3. What is built (3de9bf6d)

- **`?feltLean=deep`** (F1) and **`?feltLean=turn`** (F2). On each tick the balance takes the sense that has just arrived, 0.1 s old,
  less the forecast it had made for that moment, before any correction. It adds that miss, times the weight, to the forecast its
  command reads. The filter, the bias, the gains, the aim, the limits and the muscles are unchanged.
- **`?entryPace=late-compress`** (P). Compress held: today's pace for 0.25 s after the stick leaves the middle, then 3 times that
  pace until the lean asked reaches the stick's ask. The stick back, Compress let go or Snap end it. A reversal keeps today's pace.
- **Both off by default,** pinned off for online rooms. Two knobs for probes take their effect away: `feltWeight=0`, `entryNoPace=1`.

## 4. The bench

- **The address:** Vicente's of today, all 36 switches ([address.txt](address.txt), from `claude/stability-today`).
- **It is not the saved rows' address:** `bothHeld=deeper` and `mapEdge=natural` are in, `deepen=on` is out. **So this round has its own
  control,** and every line is read against it, in the same sea. Where I quote the saved rows' counts (18 run-aways, 28 good leans), I
  say so. If R0 finds the control equal to the saved rows as text, the counts are the same rides.
- **The arms:** the control `on`, F1, F2, P, E (`fastRail=early`) and P0 (`entryPace=pace-compress`).
- **The rides:** Big on the Canyon, Compress from 0.2 s, 8 s a ride. T1: `left`, `right`, `rev`, `revR`, the stick from 1.0 s for 1 s (a
  reversal: 1 s each way). T2: `left`, `right`, the stick for 2 s. The climbs: `climb`, `climb1`. Seeds 1 to 5.
- **One process a seed** carries the control and the five arms on all eight drives ([jobs-p1.txt](jobs-p1.txt), [jobs-p2.txt](jobs-p2.txt),
  written by `tools/mkjobs.py` from the address). Riders read the water and never push it.
- **The probe** ([felt-probe.ts](felt-probe.ts)) is round B's with five small changes, listed in its header. It writes the balance's row
  (`lq`) for the control, F1 and F2, and in it, for F1 and F2, the weight and the miss of each tick (`fl`).

## 5. The controls, read before any line

- **R0:** on seed 1, every row of the control equals 3.9z phase 2's as text (but the `lq` row, which is new). If not, I say where and why.
  Seeds 2 to 5 are compared the same way.
- **R1:** F1, F2 and P with their weight at nothing (the process `Z`) equal the control as text on seed 1, all eight drives. Left out: the
  `fl` field of the `lq` row and the pace's read-out `ep` in the `o` row, which only riders with the switch write.
- **R2:** each arm equals the control as text up to the first step on which it can act:
  - F1 and F2: the first step whose own weight is over 0 (`fl`);
  - P and P0: the first step on which the quicker pace runs (`ep.pc` = 1);
  - E: the two tables are the same at 10.5 m/s and below, so the step before the first difference must be over 10.5 m/s.
  - A ride on which the arm never acts equals the control to its end.
- **The correction is what I say it is:** on every step of F1 and F2, the command before its limits equals the aim's part − the gains × (the
  forecast + the weight × the miss − the aim) − the bias, from the same row, within its rounding.
- **R3:** a second reader (`tools/second.py`) with its own loader and its own code for every definition below. Where the two differ I find out
  which is wrong.
- **A failed R1 or R2 stops the arm** until it is explained.

## 6. Definitions

- **Time:** tS, s since the stand. A step is 1/60 s. **Toward the stick:** a left ride as read, a right ride with its sign turned.
- **A ride and its pair:** the same drive, wave and seed in the arm and in the control.
- **A left and right pair** (round T's): the two rides of one wave. Its value is half the difference of the two. An arm's pair is compared
  with the control's pair of the same wave.
- **The fall classes** at 8 s (3.9z's): lasting; take-off (fell before 2.0 s); stall (the median speed through the water from 0.6 to 0.3 s
  before the fall is under 6 m/s); balance (the fall's own cause); other.
- **A deep lean, its crossing z, "fell first" and "came back":** round B's registered words
  ([`../deep-turn/REGISTRATION.md`](../deep-turn/REGISTRATION.md) §2).
- **A run-away:** round B's R1, on T2 and the climbs: a balance fall with the body's lean, toward the side it has on its last standing step,
  at 35° or more 30 steps before that step. For line 1 its last crossing of 30° by the deck toward that side must be at 8 m/s or more
  through the water.

## 7. The lines, and how each is read

| Line | Read as | Passes when |
| --- | --- | --- |
| **1, run-aways** | the count above, T2 and the climbs together | at most half of this round's control |
| **2, falls** | for each of the eight drives, the rides in each class. A ride is **postponed** if it stalls in the arm, and the control lost the same ride sooner to the take-off, the balance or another cause: it is left out of the arm's stalls, and listed | take-off, stall, balance and other each at most 1 over the control on every drive; lasting at most 1 under on every drive; the balance falls over all eight no higher |
| **3, the turn** | T1's `left` and `right` and T2's `left` and `right` apart. The arm less the control on the same ride, standing in both at the mark, the median: the heading toward the stick since the press at +1.0 s, +1.5 s and 1 s after the release; the speed through the water at +1.5 s; the peak turn rate toward the stick from the press to 1 s after the release (rides standing in both then). On the climbs: the tS at which the heading has come 30° up from its value on the first step of the first turn up (`c.th`, from `c.lb`), rides that get there in both | heading each at most 1° lower; speed at most 0.10 m/s lower; peak rate at most 3°/s lower; the climbs' time at most 0.05 s later. Both T1 and T2 |
| **4, the good leans** | the control's deep leans that come back, T2 and the climbs. In the arm the same ride **falls** there if it ends at or before the control's return step + 0.2 s, or if its own deep lean on that side, begun between z − 0.5 s and the control's return, fell first. The heading: the arm's less the control's, toward the lean, at z + 1.0 s, standing in both | at most 1 falls; the median heading at most 1° lower |
| **5, the wrong-way swing** | T1's left and right pairs: the deepest wrong-way heading in the first 0.6 s, the arm's pair less the control's, the median | at most 0.5° deeper |
| **6, the stick thrown across** | `revR` with `rev` as pairs: the time of the deepest old-way heading in the first 1.0 s after the reversal, the arm's less the control's, the median | at most 0.03 s later |
| **7, the stability report** | not at this checkpoint | |
| **Quicker** | T1's left and right pairs: the first time the heading is at 5°, a straight line between steps; and the heading at +1.5 s, on the same pairs. T2's is given beside it | 5° at least 0.07 s sooner on two thirds of the pairs, or the heading at +1.5 s at least 3° higher (the median) |

**Steadier** means lines 1 to 7. **Quicker** means lines 2 to 7 and the last. At this checkpoint line 7 is open, so an arm can only pass so far.

**Read beside them, and they decide nothing:**
- **What the correction did to the misreading in the ride:** the miss of the lean's rate in the control, F1 and F2, for the forecast the
  command read, over §1's two windows.
- **F1's and F2's deep leans by speed at the crossing:** under 8.25, 8.25 to 8.75, 8.75 to 9.25, 9.25 to 9.75, 9.75 to 11.25, and 11.25 m/s or
  more; the failing cells marked, and the falls in them called expected.
- **Does the command ring?** The raw sense now reaches the command. So, on the steps on which the arm acts against the control's steps at the
  same deck roll or lean: the size of the change of the ankle's sent command from tick to tick, the share of ticks on which that change
  turns round, and the share of ticks at a limit.
- **Every ride that falls 0.25 s or more sooner** than in the control, and every move between classes.
- **The first second:** the body's lean, the deck's roll and the heading at +0.4 to +1.0 s.

## 8. What I expect, so that it can fail

1. **F1** passes line 1 (at most half) and leaves line 3 within 1°. It does not touch the start of the turn, so lines 5, 6 and "quicker" read
   0. It loses at most one good lean.
2. **F2** turns further: 1 to 3° more at +1.5 s on T2, not enough for "quicker". I don't know whether it passes line 1: it holds the falls'
   misreading less well than F1, and in the first second it lets the body lean further in, so more leans may go deep.
3. **P** starts the turn about 0.09 s sooner with the swing at most 0.5° deeper, so it passes "quicker" and line 5. It has no reason to pass line 1.
   Its risk is line 2 on T2: the lean reaches the stick's 50° sooner, and 3.9q found that the turns that reach it fall.
4. **E** passes line 1 and fails line 3 on T2 (−4.9° on the saved rows).
5. **P0** fails line 5 (about 1.7° deeper in round T).

## 9. Not here

The stability report, seeds 6 to 10 and the two halves together wait for the coordinator's answer to checkpoint 1.
