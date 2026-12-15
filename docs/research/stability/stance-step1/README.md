# The stance model, step 1: does asking Compress for more lean help, now that `fastRail` is on?

Builder's read at the checkpoint, 2026-12-15. Order: `BRIEF.md`, part 1. Rules fixed before any arm row was read:
`REGISTRATION.md` (3722eadb). Bench only. Nothing in `src` changed.

## The answer

**No. Neither arm passes.**

- **Both turn further.** One and a half seconds after the stick, Compress has turned about 5° further with
  `leanMetres=moment` and 11 to 13° further with `leanMetres=height`. The gain is there on the rides that last too
  (4° and 10°), so it doesn't come only from rides that then fall.
- **Both fall much more.** Balance falls on the eight drives go from 46 to 83 with `moment` and to 112 with `height`.
- **Where:** for `moment`, mostly on turns held for 2 s and on the climbs. On the 1 s turns it is closer: 5 added falls
  against 1 removed, of 60 rides. That still misses the line. `height` falls more everywhere, the 1 s turns included.
- **`fastRail` does not save the extra lean.** Over 11.0 m/s, where it acts, the arms add as many falls as below.
- **So it is a trade,** more turn for more falls, and by the work order a trade does not pass.

L4, the stability report, is read on its Big half only. It points the same way: against `fastRail` alone, Compress's balance
falls go from 3 to 5 with `moment` and to 8 with `height`, of 36 rides. The rest was stopped unfinished (below).

## The table

Input: Compress held from 0.2 s after the stand (`hisway`), full stick from 1.0 s, for 1 s (T1) or 2 s (T2); C are the
climbs. Sample: Big on the Canyon, seeds 1 to 5, the same 30 stands in every arm, 8 s rides. Falls are
**take-off / stall / balance / other / lasting** [M]. Bold: over the line.

| Drive | `fastRail` alone | `moment` | `height` |
| --- | --- | --- | --- |
| T1 left | 8 / 18 / 1 / 0 / 3 | 8 / 17 / 2 / 0 / 3 | 9 / 8 / **10** / 0 / 3 |
| T1 right | 6 / 20 / 0 / 0 / 4 | **8** / 18 / 1 / 0 / 3 | **8** / 12 / **6** / 0 / 4 |
| T1 left, then right | 8 / 18 / 2 / 0 / 2 | 8 / 17 / **4** / 0 / 1 | 9 / 10 / **10** / 0 / 1 |
| T1 right, then left | 6 / 20 / 1 / 0 / 3 | **8** / 19 / 1 / 0 / 2 | **8** / 11 / **9** / 0 / 2 |
| T2 left | 8 / 11 / 11 / 0 / 0 | 8 / 1 / **21** / 0 / 0 | 9 / 0 / **21** / 0 / 0 |
| T2 right | 6 / 14 / 7 / 0 / 3 | **8** / 3 / **16** / 1 / 2 | **8** / 3 / **17** / 0 / 2 |
| Climb | 6 / 11 / 12 / 0 / 1 | 6 / 4 / **20** / 0 / 0 | **8** / 2 / **20** / 0 / 0 |
| Climb, first turn left | 6 / 12 / 12 / 0 / 0 | **8** / 4 / **18** / 0 / 0 | **8** / 3 / **19** / 0 / 0 |
| Balance falls, all eight | 46 | 83 | 112 |
| with the falls from the press to tS 2.0 (L1b) | 61 | **102** | **134** |

The turn: heading since the press, toward the steer, world frame, left and right together. Each cell: the arm's less the
control's (median of the paired differences), the pairs that turn further, the 95 % interval [M].

| Reading | `fastRail` alone | `moment` | `height` |
| --- | --- | --- | --- |
| a. held, T2, +1.0 s | 7.7° | **+1.9°**, 43 of 44, 1.6 to 2.3 | **+6.6°**, 43 of 43, 4.8 to 9.2 |
| b. same waves, T1, +1.5 s | 21.0° | **+4.9°**, 39 of 40, 3.3 to 8.4 | **+13.2°**, 33 of 34, 9.9 to 27.2 |
| b. same waves, T2, +1.5 s | 20.5° | **+4.8°**, 36 of 39, 3.6 to 9.4 | **+10.7°**, 29 of 31, 8.6 to 26.3 |
| c. lasting, +1.5 s, T1 and T2 pooled | 19.2° | **+4.1°**, 39 of 41, 3.0 to 7.4 | **+9.7°**, 24 of 25, 5.6 to 12.7 |

(The control's column is its median on `moment`'s pairs. On T2 only 3 and 2 pairs last, so reading c is pooled, as
registered.)

| Line | `moment` | `height` |
| --- | --- | --- |
| L1 each class, each drive | **miss** on 7 of 8 drives (T1 left holds) | **miss** on 8 of 8 |
| L1b balance falls | **miss**, 102 against 61 | **miss**, 134 against 61 |
| L2 no turn loses | **miss**, speed only, by 0.01 to 0.06 m/s | **miss**, speed only, by 0.06 to 0.15 m/s |
| L3 the turn | pass | pass |
| L4 the stability report | no verdict: Big half only, below | no verdict: Big half only, below |

**L2's misses are small** [M]: water speed at +1.5 s, `moment` T1 left −0.022, T1 right −0.060, T2 right −0.011 m/s;
`height` T1 left −0.101, T1 right −0.055, T2 right −0.151. Heading, peak turn rate and the body's lean gain in all four
cells of both arms. L2's misses alone would not say much. L1 and L1b decide.

Neither arm passed L1 to L3, so seeds 6 to 10 were not run.

## Where the added falls are

An added fall: balance or take-off in the arm, stall or lasting in the control, same wave and drive. A removed one is the
reverse (`out/added-p1.md`; this count was written after the first read, so it is not registered) [M].

| Drives (60 rides each) | `moment`: added / removed | `height`: added / removed |
| --- | --- | --- |
| T1 left, right | 5 / 1 | 19 / 1 |
| T1 reversals | 4 / 0 | 21 / 2 |
| T2 left, right | 22 / 1 | 24 / 1 |
| Climbs | 17 / 1 | 19 / 0 |
| **All** | **48 / 3** | **83 / 4** |

**Most added falls replace a stall that came later.** On T2 the ride falls about 1.1 s sooner with `moment` and 1.4 s
sooner with `height` (median, rides down in both, 57 pairs). No stall or lasting ride is gained for it: the stall class
shrinks in every drive, so L1's letter about saved falls that become stalls never decided a line.

**The roll at the release** (balance falls within 1.5 s of the release / rides up at it) [M]:

| Drives | Arm | under 15° | 15–20° | 20–25° | 25–30° | 30° and more | fell before the release |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T1 | control | 2/17 | 0/15 | 0/12 | 0/2 | 0/0 | 8 |
| T1 | `moment` | 1/10 | 0/7 | 1/13 | 1/11 | 1/3 | 10 |
| T1 | `height` | 3/12 | 1/5 | 0/3 | 3/10 | 12/13 | 11 |
| T2 | control | 0/2 | 0/1 | 0/2 | 1/6 | 13/29 | 14 |
| T2 | `moment` | 0/1 | 0/0 | 1/2 | 0/1 | 25/26 | 24 |
| T2 | `height` | 2/3 | 0/0 | 0/0 | 0/1 | 9/10 | 40 |

- **The wall is at about 30° of board roll,** as in 3.8d. On T1 `height` puts 13 rides past 30° and 12 fall.
- **On T2 the same bin falls more:** 13 of 29 for the control, 25 of 26 for `moment`. The bin has no upper edge, and the
  arm's boards are rolled further inside it (deck's roll +10.7° in the last quarter second before the release) [M].
- **Part of the turn needs no deep roll.** On T1 rides released under 25°, `moment` turns +3.4° (26 of 27) and `height`
  +8.5° (14 of 15) by +1.5 s. At 25° or more: +11.0° (13) and +27.2° (19).

**Above and below 11.0 m/s** (largest water speed from the press to the release, each arm's own ride; T2 left and right
together; balance-cause falls by 1.5 s after the release / turns) [M]:

| Speed | control | `moment` | `height` |
| --- | --- | --- | --- |
| 11.0 or under | 19/34 | 29/32 | 26/29 |
| over 11.0 | 9/20 | 21/22 | 25/25 |

On T1 over 11.0: 1/20, 4/22, 13/24. `fastRail` acts only over 11.0, and the added falls are on both sides of it.

**The body's lean at 50° or more in a turn** (T1 and T2 left and right, press to release; turns that reach it / of them,
balance-cause falls by 1.5 s after) [M]: control 17 / 17, `moment` 41 / 41, `height` 42 / 42. Reached early (0.3 s or more
before the fall): 6, 25, 22, all of which fell. On the climbs' up turns: control 21 / 20, `moment` 31 / 30, `height` 27 / 27.
Every T turn that reached 50° fell, in every arm. This doesn't say 50° causes the fall: a falling body passes it too.

**The climbs' up turns** (started by the S-line, 0.6 s or longer; balance falls in the turn / turns) [M]:

| Speed at the turn's start | control | `moment` | `height` |
| --- | --- | --- | --- |
| 10.7 m/s or more | 5 / 12 | 11 / 11 | 12 / 13 |
| under 10.7 | 4 / 23 | 10 / 20 | 13 / 16 |

At 10.7 or more the body still lags far behind the ask: with `moment` the lean sent is 58° and the body is at 29°, the deck
at 19° (medians over the falling turns, +0.7 to +1.4 s). More ask does not cure that lag, and almost every one falls.

## What happens in the turn

- **At +0.5 s nothing has turned yet:** the heading is about 0° in every arm and the arms differ by 0.1° (50 pairs). That
  reading can't separate them. The lines use +1.0 s and later.
- **The lean sent grows as designed** (R2, T2, +1.0 s): `moment` adds 3° under 9 m/s and 9° over 11 m/s; `height` adds 27 to
  32°. The speed cap holds `height`'s lean on 63 % of T2's steps and 45 % of T1's, `moment`'s on 3 % and 2 % [M].
- **The body gets only part of it.** In the last quarter second of T1's press `moment` sends +8.3° and the body leans +4.1°
  more; `height` sends +19° and gets +8.7° (44 and 43 pairs) [M].
- **On T2 the difference never settles.** With `moment` the body's extra lean grows from +4° at 1 s to +11° at 2 s, and the
  deck's roll from +3.5° to +10.7°, while the lean sent stays +8°. The turn is still deepening when the stick comes off [M].
  I infer the rider is past the lean it can hold, not settled at a deeper one [I].
- **Speed kept:** T1, 2 s after the release, `moment` −0.04 m/s (38 pairs, 14 faster), `height` −0.16 (23 pairs, 2 faster).
- **The reversals** (heading to the new side, +1.0 to +2.5 s): `moment` +0.5° to the right (19 pairs, 11 further) and +8.7° to
  the left (19, 14); `height` +2.2° (10, 7) and +13.0° (12, 10). They decide nothing.

## The stability reports (L4): the Big half only

**The Medium and test-wave rides were stopped unfinished, at the coordinator's word** (19:22 UTC). Neither arm passes whatever
L4 says, and Vicente said yes at about 19:15 UTC to moving the report to today's address with a new baseline. The rest of
these two reports would have been compared with a baseline that is being replaced. So this is what the Big half shows, and
**no verdict on L4 as a whole**. The partial Medium files are not counted.

Input: the report's address (`&cueLater=on&plantFloor=6&legTwist=braced`, plus `fastRail=on` and the arm), full stick from
1.0 to 2.0 s after the stand, 5 s rides. This is not Vicente's address. The crouch there is the old 45 cm tuck. Sample: Big
on the Canyon, seeds 1 to 3, 18 rides a drive, the same waves in every column. Read by the report's own reader (`--reuse
--only big`), then compared by its own rule (`tools/stab_big.py`, `out/l4-big.md`). Each cell is **balance / wave /
whitewater falls / rides that last 5 s** [M].

| Drive | committed baseline | `fastRail` alone (3.9v) | `moment` | `height` |
| --- | --- | --- | --- | --- |
| His way (Compress, straight) | 1 / 6 / 0 / 11 | 1 / 6 / 0 / 11 | 1 / 6 / 0 / 11 | 1 / 6 / 0 / 11 |
| Normal, left | 6 / 6 / 1 / 5 | 6 / 6 / 1 / 5 | 6 / 6 / 1 / 5 | 6 / 6 / 1 / 5 |
| Normal, right | 7 / 6 / 1 / 4 | 6 / 6 / 1 / 5 | 6 / 6 / 1 / 5 | 6 / 6 / 1 / 5 |
| Snap, left | 12 / 6 / 0 / 0 | 12 / 6 / 0 / 0 | 12 / 6 / 0 / 0 | 12 / 6 / 0 / 0 |
| Snap, right | 11 / 6 / 1 / 0 | 11 / 6 / 1 / 0 | 11 / 6 / 1 / 0 | 11 / 6 / 1 / 0 |
| Crouch, left | 3 / 6 / 0 / 9 | 1 / 6 / 0 / 11 | 4 / 6 / 0 / 8 | 5 / 6 / 1 / 6 |
| Crouch, right | 3 / 6 / 0 / 9 | 2 / 6 / 0 / 10 | 4 / 6 / 0 / 8 | 4 / 6 / 0 / 8 |
| Compress, left | 4 / 6 / 0 / 8 | 1 / 6 / 0 / 11 | 3 / 6 / 0 / 9 | 4 / 6 / 0 / 8 |
| Compress, right | 5 / 6 / 0 / 7 | 2 / 6 / 0 / 10 | 2 / 6 / 0 / 10 | 4 / 6 / 0 / 8 |
| **Compress, both (36)** | 9 / 12 / 0 / 15 | 3 / 12 / 0 / 21 | 5 / 12 / 0 / 19 | 8 / 12 / 0 / 16 |
| **Crouch, both (36)** | 6 / 12 / 0 / 18 | 3 / 12 / 0 / 21 | 8 / 12 / 0 / 16 | 9 / 12 / 1 / 14 |
| **All (162)** | 52 / 54 / 3 / 53 | 42 / 54 / 3 / 63 | 49 / 54 / 3 / 56 | 53 / 54 / 4 / 51 |

**Only the steered crouch and Compress rides differ** [M]. His way, normal, Snap and the twin equal `fastRail` alone in
both arms, every row as text (42 streams each) and every ride in the report (18 of 18 a drive). In the crouch and in Compress
3 of 18 rides a side are equal too.

**Regressions / improvements by the report's rule** (one ride can count twice: a fall and a lower reserve) [M]:

| Against | Run | Normal and Snap | Crouch | Compress | All |
| --- | --- | --- | --- | --- | --- |
| **`fastRail` alone** (the fair one: only `leanMetres` differs) | `moment` | 0 / 0 | 7 / 0 | **6 / 0** | 13 / 0 |
| | `height` | 0 / 0 | 10 / 1 | **16 / 2** | 26 / 3 |
| the committed baseline | `fastRail` alone | 4 / 5 | 0 / 3 | 0 / 12 | 4 / 20 |
| | `moment` | 4 / 5 | 7 / 3 | 4 / 11 | 15 / 19 |
| | `height` | 4 / 5 | 10 / 3 | 11 / 9 | 25 / 17 |

- **The 4 regressions in normal and Snap are `fastRail`'s own,** known since 3.9v. The arms add none there.
- **The group's cause in one line:** the arm turns the board faster and deeper, and the rider loses it after the stick goes
  off. Every new or sooner fall in the group comes after the release (2.0 s): at 2.3 to 5.0 s with `moment`, 2.2 to 4.4 s with
  `height`. Most of these rides pass 10 m/s at the release [M]. That the deeper turn causes the fall is inferred from this
  and from the bench above [I]. One ride (seed 1, wave 9, Compress) falls sooner on both sides without turning further by
  +1.0 s.
- **The turn** (course toward the steer 1.0 s after the stick, paired with `fastRail` alone, 28 pairs up in both): Compress
  `moment` +0.6° (23 further) and `height` +2.5° (24); the crouch +1.2° (24) and +2.2° (25) [M].
- **Against the committed baseline `moment` still looks like a gain in Compress** (9 balance falls to 5). That gain is
  `fastRail`'s: alone it gives 3.

Every regression ride by ride: `out/l4-big.md`.

## Controls

- **R0 holds:** the control's rows equal 3.9z phase 2's as text, 8 drives by 5 seeds, 40 of 40 (`out/r0-p1.txt`).
- **R1 holds:** before the press every arm row equals the control's: 248,644 rows, 0 differ. T1, T2 and the reversals are one
  ride until tS 2.0: 347,026 rows, 0 differ (`out/r1-p1.txt`).
- **R2 holds:** the switch acts in the held turns, by the sizes above.
- **R3 holds:** the control's classes equal the design's §10.1 on all eight drives, and the up turns are 5 of 12 and 4 of 23.
- **R4 holds:** a second reader with no shared code recounted 120 numbers, 0 differ (`out/r4-p1.txt`).

## Not checked, or unsure

- **Crouch, `rollEdge`, seeds 6 to 10:** not run.
- **Two drives aren't independent.** T1, T2 and the reversals are the same ride until tS 2.0, and 30 stands carry all eight
  drives. The take-off row's +2 on T1 right, T2 right, the reversal from the right and the second climb is the same two stands (seed 3, waves 7 and 10),
  which fall before tS 2.0. Count them once.
- **On T1 alone `moment`'s miss is thin:** 5 falls added, 1 removed, 60 rides. On that drive it could be noise. On T2 and
  the climbs (39 added, 2 removed) it can't.
- **A bot steers.** Full stick for 2 s on Big is a hard input. How often Vicente holds it that long with Compress isn't
  measured here.
- **Why 30° is a wall** was not looked into here. `REVIEW.md` gives the coordinator's reading (the hull's lever stops growing).
- **One ride sits on the class border:** `moment`, T1 right, seed 2 wave 15 falls at exactly 8.0 s. The registered rule calls
  it a stall; the coordinator's reader calls it lasting. No line moves.
- **L4's Medium and test-wave rides,** and so L4 as a whole. The crouch there is the old 45 cm tuck, so its falls don't speak
  for today's crouch.
- **The turn at +1.0 s in the stability report** leaves out rides that are down by then, and 18 rides a drive share waves
  across the drives.

## Edits How the Surfer Moves will need (not made)

1. Option F (the lean asked in metres, 3.8d): today's result with `fastRail` on. Both arms turn further and fall far more
   on Big; closed again for Compress.
2. The 3.8d numbers on the 1 s turn (`moment` 9 of 36 against 10, `height` 7 against 9) are without `fastRail`. With it, on
   the same Big waves: `moment` 5 and `height` 8, against 3.
3. The "Next" line of 3.9z: this test is back, neither arm passes.
4. The `fastRail` entry: its gain doesn't carry over to a deeper lean. Over 11.0 m/s the added falls are as many as below.

## Files

- `out/tables-p1.md`: every table, left and right apart, course beside heading, dropouts ride by ride, the chain.
- `out/rides-p1.jsonl`: one line per ride, 720 rides. `out/lines-p1.json`: the lines' numbers.
- `out/added-p1.md`: the added falls. `out/l4-big.md`: the Big half of L4.
- `tools/`: `load.py`, `read.py`, `second.py`, `controls.py`, `added.py`, `stab_big.py`, `r0.sh`, `reports.sh`.
  `stab.py` was written for the full reports and was not used.
- Raw rows: `<scratch>/ss1/runs/`; the Big half's copy as read: `<scratch>/ss1/l4/`.
