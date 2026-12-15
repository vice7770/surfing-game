# The stance model, step 1, part 1: registration

*Builder: Claude (Opus 5.5), high effort. Written 2026-12-15, from 16:45 UTC, on `claude/stance-step1` from the work
order [BRIEF.md](BRIEF.md) at 4c3abb3b. Measuring only: nothing under `src`. Later changes are dated amendments in §11.*

## 0. What I had seen before writing this

- **No row of `moment` or `height` on this bench exists yet.** None has been run.
- **The control's rows** (3.9z phase 2, `<scratch>/39z/p2/runs/{C/on,T/on/T1,T/on/T2}`):
  - the field names and a first row of each kind;
  - the steps the stick goes on and off (below);
  - the pressed turns that pass 11.0 m/s: 10 of 27 on each T drive;
  - the orchestration's `p2check-orchestration.py` on the climbs: 24 balance falls, 11 in the up turn, and the up turns'
    falls by starting speed (5 of 12 at 10.7 m/s or more, 4 of 23 below it).
- **Published results:** the documents in the brief's §2. So I know what 3.8d found for both arms on the older sea
  (more turn, more falls after the release, the falls on boards at 25° or more), and what `fastRail` did there.
- **Code:** `metresLean`, `momentRatio` and the lean's path at c885add4.

## 1. Input, frames and steps

- **Rows:** `<scratch>/ss1/runs/{T/<arm>/T1, T/<arm>/T2, C/<arm>}/big_s<seed>.jsonl`, arms `on` (the control), `moment`,
  `height`. Seeds 1 to 5. [jobs-p1.txt](jobs-p1.txt).
- **A ride** is one drive, seed and wave with a stand (`summary.stand` not null). A **wave** is a seed and a wave number.
- **A standing step** is an `f` row with `ph` `standing` and `at` 1, joined to the other kinds by `tS` (4 places). tS is
  seconds after the stand, one step 1/60 s.
- **The press P** is the first standing step with `f.st` ≠ 0. On T that is tS 1.0 or 1.0167.
- **The release R** is P + 1.0 s on T1's `left` and `right`, P + 2.0 s on T2, P + 2.0 s on the reversals (their own turn
  starts at P + 1.0 s).
- **κ** is the sign of `f.st` at P: + is left. Every angle and rate is κ × the row's value, so + is toward the steer.
- **A mark** P + x is the standing step nearest to it, within 0.009 s. A ride is **up** at a mark when that step exists.
- **Fields:** heading `o.hdg` and ground course `f.crs` (deg, world frame, wrapped to ±180 from their value at P); the
  body's lean `o.bank` and the deck's roll `o.roll` (deg, from the world's vertical); the rail `o.rail` (deg, from the
  water); yaw rate `f.yaw` (deg/s); speed through the water `f.vW` (m/s).
- **The lean sent** is `o.mS` on an arm. On the control the switch writes 0 there, so it is `o.ask`.

## 2. The falls

**The classes** are 3.9z's (`../rider-water/REGISTRATION.md` §3), by `summary.fellAfterStand` and `cause`, tried in order:
1. take-off: before tS 2.0;
2. stall: 2.0 to 8.0 s, with the median `f.vW` over the attached steps with tS in [fall − 0.6, fall − 0.3] under 6 m/s;
3. balance: the rest with cause `balance`;
4. other: the rest;
5. lasting: no fall by 8 s.

**Counted apart:** the falls with P ≤ fall < 2.0, any cause. On T they are counted once per wave and side, because
`left` on T1, T2 and `:rev` are one ride until tS 2.0 (checked, §3), and `right` with `:revR`. On C each drive is its own.

**By ride,** arm against control, on every drive: lost (control lasts, arm falls), saved (the reverse), falls 0.25 s or
more sooner, falls 0.25 s or more later, and the class it moves from and to.

**Phases on the climbs:** `rider-water/tools/tables.py` `phases_climb`'s rule. The S-line's phases (`s.ph` −1, 1, 2)
count only while the climb's controller is idle (`c.m` = 0). `c.m` = 1 is the up turn.

## 3. The turn

For each ride: heading and course turned at +0.5, +1.0, +1.5 s and 1 s after the release.

| Reading | Rides | Marks |
| --- | --- | --- |
| **a. held** | T2 `left`, `right`, both arms up at the mark | +0.5, +1.0 s |
| **b. same waves** | T1 and T2 `left`, `right`, both up at +1.5 s | +1.5 s |
| **c. lasting** | the same drives, both up at R + 2.0 s | +0.5, +1.0, +1.5 s, R + 1.0 s |

- **Why T2 for reading a:** on T1 the stick is already off on the +1.0 s step. T2 holds it there. T1's +1.0 s is given
  beside it.
- **One ride until tS 2.0:** every `f`, `o` and `w` row with tS < 2.0 is compared as text between T1 `left`, T2 `left` and
  `:rev` (and the right ones), in each arm.
- **For each reading, side and drive:** the pairs; each arm's median on those pairs; the median of the paired differences
  (arm less control); how many turn further (difference > 0); a 95 % interval. Left, right, then together.
- **The interval:** 10,000 resamples of the waves with replacement (a wave brings all its pairs), the 2.5 and 97.5
  percentiles of the median paired difference, Python's `random.Random(20261215)`.
- **"The paired median"** in every line is the median of the paired differences. The difference of the two medians is
  given beside it. Where the two disagree in sign I say so.
- **Dropouts:** for each reading, the rides up at P in both arms that are not in it: which arm fell, when, and its class.
- **The gain at +1.5 s split by what follows:** pairs in reading c against pairs in b that are not.
- **The reversals** (decides nothing): the heading toward the new side from P + 1.0 to P + 2.5 s, paired, both up.

## 4. The roll at the release

- **Rides:** T1 and T2 `left`, `right`, up at R. **Roll:** κ·`o.roll` on that step.
- **Bins:** under 15°, 15 to 20, 20 to 25, 25 to 30, 30 and more (lower edge included).
- **In each:** the falls with cause `balance` and R < fall < R + 1.5 s, over the rides (3.8d's rule, by cause). By class
  beside it.
- **The rides that fall between P and R** are a row of their own.
- **The gain at +1.5 s** by the arm's own roll at R: under 25°, 25° or more, and the arm's rides already down by R.

## 5. The climbs' up turns

- **The episode:** the orchestration's reader's rule. A run of up-turn steps with gaps of at most 0.05 s, started by the
  S-line (`c.m` ≠ 1 at its first step), at least 0.6 s long. It is cut 1.5 s before the ride's last step when the ride falls
  elsewhere. The falling ones are those in which the ride's balance-class fall comes. On the control it must give 5 of 12
  and 4 of 23.
- **The split:** `f.vW` at the first step, 10.7 m/s or more against under it.
- **In each group:** the falls in the turn; and the medians over episodes of each episode's mean over +0.7 to +1.4 s of the
  body's lean, the deck's roll, the lean sent and the yaw rate, each toward the turn (the sign of `f.st` at the episode's
  first step). Falling and surviving apart.
- The climb's own up turns (`c.m` = 1) are counted beside.

## 6. The body's lean at 50° or more

- **A turn** is: on T1 and T2 `left` and `right`, the steps from P to R; on a reversal, its two halves; on the climbs, each
  run of first-turn, up-turn or turn-down steps (gaps of at most 0.05 s, 0.3 s or longer).
- **Reaching 50°:** |`o.bank`| ≥ 50° on any step of the turn. A body also passes 50° on its way down. So I also count
  **early** reaches: first at 50° 0.3 s or more before the fall.
- **For turns that reach it, reach it early, and stay under:** the turns, the balance-cause falls in the turn or within
  1.5 s of its end, and the rides down by 8 s.

## 7. `fastRail`'s reach, speed kept, and the chain

- **Reach:** the largest `f.vW` from P to R is over 11.0 m/s. Falls are split by each arm's own ride. The gain at +1.0 and
  +1.5 s is split by the **control's** ride, which the arm can't change, and by the arm's own beside it.
- **Speed kept:** `f.vW` at +1.5 s and at R + 2.0 s, paired, both up.
- **The chain:** T1 and T2 `left` and `right` apart, 0.25 s windows from P to R + 1.0 s. For each ride the window's median of
  the lean sent, `o.bank`, the rider's roll moment −κ·`w.qRid` (N·m), `o.roll`, `o.rail`, `f.yaw` and the heading since P.
  Then the median over the pairs, both up through the window's end, of arm less control, and the arm's own value.

## 8. Controls

- **R0:** for each of the 15 control files, every line with a `script` equals 3.9z phase 2's, as text and in order
  (`rider-water/tools/r0.py`). Seed 1 is checked before any other job. A mismatch stops the round.
- **R1:** on every ride of an arm, every row of every kind with tS before P equals the control's, once `mK` is taken out of
  the `o` row. The `summary` and `stand` rows up to the stand too.
- **R2:** at +0.5 and +1.0 s: `mK`, κ·`mX`, κ·`mS`, `cap`, `ask`, by `o.vS` (under 9, 9 to 10, 10 to 11, 11 m/s and more).
  **The cap holds the lean sent** on a step when |`ask` + `mX`| > b and |`mS`| ≥ b − 0.5°, b the larger of `cap` and
  |`ask`|. The share of the steps from P to R.
- **R3:** the control's classes equal the design's §10.1 on the eight drives.
- **R4:** a second reader with its own loader and fall list, no shared code. It recounts every number in §9.

## 9. The pass lines, made mechanical

An arm passes only if it meets all of these, on seeds 1 to 5.

| Line | Read as |
| --- | --- |
| **L1** | on each of the eight drives: take-off, stall, balance and other falls each at most the control's + 1, and lasting at least the control's − 1 |
| **L1b** | Σ over the eight drives of the balance class + the falls in [P, 2.0) (§2) ≤ the control's |
| **L2** | in each of four cells (T1 and T2, left and right), on the pairs up at the mark, the paired median (arm less control) is ≥ 0 for: the heading at +1.5 s; the peak of κ·`f.yaw` over [P, P + 1.5 s], both up at +1.5 s; κ·`o.bank` at +1.0 s; `f.vW` at +1.5 s |
| **L3** | left and right together, five readings: a at +1.0 s; b on T1; b on T2; c at +1.5 s on T1; c at +1.5 s on T2. Each needs a paired median > 0 and at least two thirds of the pairs turning further. If b or c has under 10 pairs on either drive, T1 and T2 are pooled for it, and I say so |
| **L4** | §10 |

**Two things about the lines, said before any row is read:**
- **L1 by the letter counts a saved ride as a worse class.** If a balance fall at 3 s becomes a stall at 6 s, the stall
  class grows. The letter decides. Beside it I give the stall's growth split into rides that moved there from an earlier
  balance or take-off fall, and the rest.
- **L2 has no tolerance.** A miss of 0.01 m/s is a miss by the letter. I give every size.

## 10. The stability report (L4)

- **Runs:** `--mode full --extra '&cueLater=on&plantFloor=6&legTwist=braced&fastRail=on&leanMetres=<arm>'`, against
  `<scratch>/39v/runs/p2/stab/full-on/rides.jsonl`, with my own comparison:
  - lasted there and falls here;
  - a balance fall 0.25 s or more sooner;
  - `lowest` down by more than 0.10.
- **Who counts:** Compress's steered rides decide. The crouch's are listed apart.
- **The control inside it:** normal's, Snap's, the straight rides', his way's and the twin's `f` rows equal the
  reference's as text. If one differs, I find out why before using the reference.
- **For Compress on the big waves:** the falls; `course10` and `course05` paired against the reference and against
  normal's on the same wave and side (median of the paired ratios where normal's is over 1° in size); left and right.

## 11. Seeds 6 to 10, and amendments

- If an arm passes L1 to L3 on seeds 1 to 5, the control and that arm run seeds 6 to 10, read by the same code and lines.
- No amendment yet.
