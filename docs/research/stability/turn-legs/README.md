# `?legPace=turn`: legs that take their time while the surfer turns

*The builder (Claude Opus 5.6), 2026-12-23, for the orchestration's order 13 (`BRIEF.md`). The lines were written down before any switched-on ride (`REGISTRATION.md`, `3b226ddb3`). The switch is `0548ade80`; its law has not changed since. Off by default. Nothing is merged and nothing is served.*

**Still open: M3 on two Big seas, the test wave and Medium; M4; M7; the whole suite.** What stands below is finished.

## The answer in five lines

1. **More surfers stay up when R2 moves around a turn: 280 of 630 are down by 5 s today, 249 with `turn`.** 42 saved, 11 lost. With `standRise=low` in both it is 233 and 211, 30 saved and 8 lost.
2. **The registered line is missed with today's rise, in two rows of 21.** Both have the stick out 0.2 s after the stand and R2 pressed at 0.3 s: 6 -> 8 and 20 -> 23 of 30. With `standRise=low` it is met.
3. **The turn is not paid for over all rows:** way +0.7° and nose +1.0° at 1.5 s after the stick, the speed the same. **In the early turns it is:** in six of the ten rows with the stick at 0.2 s the nose is 0.6° to 2.8° behind 1 s after the stick. Most of it is back 1 s later.
4. **What it costs is the pump inside a turn.** With the stick out and R2 off for 0.3 s the legs come up 6 cm in place of 9. With the stick in the middle the pump is today's.
5. **The gain sits on few waves.** Of the net 31, ten are one wave and ten another. By wave 9 are better, 1 worse, 5 the same.

## The lines

| | Line | Result | Numbers |
| --- | --- | --- | --- |
| M1 | `legPace=feet` on this branch is the owner's build | **Met** | Ten rides of the quick report, every field of every row: 10 of 10 equal, 3,098 rows. One row of order 11 ridden again on all three seas: 30 of 30 equal |
| M2 | No row with more than one ride in 30 more down at 5 s | **Missed in two rows of 21 with today's rise; met with `low`** | R2 at 0.3 s, stick at 0.2 s: at once 6 -> 8, over 0.2 s 20 -> 23 |
| | Fewer down over the 21 rows of each rise | **Met, both** | 280 -> 249 and 233 -> 211 of 630 |
| M2, the window | `turn` starts the quick way up for no surfer for whom today's game doesn't | **Met** | None new in 60 let-gos with today's rise, none in 60 with `low`. Six and eight that had it no longer do |
| M3 | The full report | Running | Big sea 1: no fall gained or lost |
| M4 | A second turn at 3.5 s; straight on | Queued | |
| M5 | Way, nose and speed | **Met over all rows; missed in single rows** | Below |
| M6 | The pump | In numbers | Below |
| M7 | With `slowBoard=square`; back foot, front pump, Compress let up | Queued | |
| M8 | `tsc`, touched suites, whole suite | `tsc` clean, touched suites pass; the whole suite is **open** | By path: `turnLegs` 15 of 15; `PhysicalMode`, `waterPicture`, `lowLanding` 244; `AttachedRider`, `RideSession`, `frontPump`, `reverseDip` 191 and 8 expected failures |

## M2: R2 around a turn

Three Big seas, 15 waves, both sides: 30 turns a row, one second of full stick. Down by 5 s after the stand, from any cause. In every arm 84 of the 630 fall to the wave itself; all of the difference is balance (196 -> 165 with today's rise, 149 -> 127 with `low`).

| R2 | today's rise: down by 5 s, today -> `turn` | lost / saved | waves better / worse / equal | `standRise=low`: down by 5 s | lost / saved | waves |
| --- | --- | --- | --- | --- | --- | --- |
| **stick from 1.0 s** | | | | | | |
| pump, R2 from 0.2 s at once | 15 -> **10** | 0 / 5 | 3 / 0 / 12 | 15 -> **10** | 0 / 5 | 3 / 0 / 12 |
| pump, from 0.2 s over 0.2 s | 12 -> 12 | 1 / 1 | 1 / 1 / 13 | 12 -> 12 | 2 / 2 | 1 / 2 / 12 |
| pump, from 0.3 s at once | 15 -> **10** | 0 / 5 | 3 / 0 / 12 | 15 -> **10** | 0 / 5 | 3 / 0 / 12 |
| pump, from 0.3 s over 0.2 s | 14 -> **12** | 1 / 3 | 2 / 1 / 12 | 14 -> **12** | 1 / 3 | 2 / 1 / 12 |
| pump, from 0.6 s at once | 12 -> **10** | 0 / 2 | 1 / 0 / 14 | 12 -> **10** | 0 / 2 | 1 / 0 / 14 |
| pump, from 0.6 s over 0.2 s | 12 -> 12 | 0 / 0 | 0 / 0 / 15 | 11 -> 12 | 1 / 0 | 0 / 1 / 14 |
| let go with the stick | 9 -> 9 | 0 / 0 | 0 / 0 / 15 | 9 -> 9 | 0 / 0 | 0 / 0 / 15 |
| let go 0.2 s after it | 11 -> 11 | 1 / 1 | 1 / 1 / 13 | 10 -> 11 | 2 / 1 | 1 / 2 / 12 |
| let go 0.6 s after it | 11 -> **9** | 0 / 2 | 2 / 0 / 13 | 10 -> 10 | 0 / 0 | 0 / 0 / 15 |
| pressed 0.2 s before it | 10 -> 10 | 0 / 0 | 0 / 0 / 15 | 11 -> 11 | 0 / 0 | 0 / 0 / 15 |
| pressed with it | 11 -> **10** | 0 / 1 | 1 / 0 / 14 | 11 -> **10** | 0 / 1 | 1 / 0 / 14 |
| all of these | 132 -> **115** | 3 / 20 | | 130 -> **117** | 6 / 19 | |
| **stick from 0.2 s** | | | | | | |
| pump, R2 from 0.2 s at once | 7 -> 7 | 0 / 0 | 0 / 0 / 15 | 9 -> **8** | 0 / 1 | 1 / 0 / 14 |
| pump, from 0.2 s over 0.2 s | 6 -> 7 | 1 / 0 | 0 / 1 / 14 | 6 -> 7 | 1 / 0 | 0 / 1 / 14 |
| pump, from 0.3 s at once | 6 -> 8, **over the line** | 2 / 0 | 0 / 2 / 13 | 8 -> **7** | 0 / 1 | 1 / 0 / 14 |
| pump, from 0.3 s over 0.2 s | 20 -> 23, **over the line** | 3 / 0 | 0 / 3 / 12 | 10 -> **8** | 1 / 3 | 2 / 1 / 12 |
| pump, from 0.6 s at once | 25 -> **24** | 0 / 1 | 1 / 0 / 14 | 8 -> 8 | 0 / 0 | 0 / 0 / 15 |
| pump, from 0.6 s over 0.2 s | 20 -> **19** | 1 / 2 | 2 / 1 / 12 | 8 -> **7** | 0 / 1 | 1 / 0 / 14 |
| let go with the stick | 24 -> **23** | 0 / 1 | 1 / 0 / 14 | 15 -> 15 | 0 / 0 | 0 / 0 / 15 |
| let go 0.2 s after it | 24 -> **8** | 1 / 17 | 9 / 1 / 5 | 21 -> **17** | 0 / 4 | 2 / 0 / 13 |
| let go 0.6 s after it | 10 -> **9** | 0 / 1 | 1 / 0 / 14 | 10 -> 10 | 0 / 0 | 0 / 0 / 15 |
| pressed with it | 6 -> 6 | 0 / 0 | 0 / 0 / 15 | 8 -> **7** | 0 / 1 | 1 / 0 / 14 |
| all of these | 148 -> **134** | 8 / 22 | | 103 -> **94** | 2 / 11 | |
| **all 21 rows** | 280 -> 249 of 630 | 11 (7) / 42 (11) | 9 / 1 / 5 | 233 -> 211 of 630 | 8 (2) / 30 (6) | 5 / 2 / 8 |

- **By time of the stick:** from 1.0 s 132 -> 115 of 330, from 0.2 s 148 -> 134 of 300. With `low` 130 -> 117 and 103 -> 94.
- **By 2.5 s and 7 s after the stand,** today's rise: 2.5 s 225 -> 192, 7 s 425 -> 409.
- **One row makes all of the early gain with today's rise.** Without it the stick from 0.2 s is 124 -> 126. It is the one with L2 and R2 from the stand and R2 let go at 0.4 s, 24 -> 8. The push is at its lowest there as the lean comes in: 0.56 of the weight at 0.8 s in the middle ride today, 0.78 with `turn`; the feet are at their edge in 20 of 30 today, in 2 with `turn`.
- **By wave**, today's rise: sea 1 wave 9 is 14 -> 4 of 42 and sea 2 wave 15 is 17 -> 7. The other thirteen together are 249 -> 238. The one that is worse is sea 3 wave 12, 28 -> 29.
- **With `low`** the 30 saved are on six waves (sea 1 wave 9 ten, sea 2 wave 15 eight) and the 8 lost on two (sea 3 wave 3 five, sea 2 wave 9 three).

### The two rows over the line, and why

R2 is pressed 0.1 s after the stick, at 0.3 s. **The slower fold then lies right under the lean as it comes in.** The middle of 30 rides, today | `turn`:

| s after the stand | R2 at once: push, weights | fold, cm | feet's reach left | R2 over 0.2 s: push | fold, cm |
| --- | --- | --- | --- | --- | --- |
| 0.5 | 1.06 / 1.03 | 26.4 / 22.4 | 0.62 / 0.67 | 0.96 / 0.98 | 20.3 / 17.3 |
| 0.6 | 1.03 / 0.81 | 28.6 / 25.0 | 0.46 / 0.39 | 0.53 / 0.58 | 25.1 / 20.5 |
| 0.7 | 0.93 / 0.75 | 29.5 / 26.8 | 0.30 / 0.13 | 0.66 / 0.50 | 27.0 / 22.6 |
| 0.8 | 0.87 / 0.86 | 29.8 / 28.0 | 0.19 / 0.15 | 0.93 / 0.90 | 28.1 / 22.7 |
| 0.9 | 0.96 / 1.07 | 29.9 / 28.7 | 0.17 / 0.32 | 1.07 / 0.98 | 29.7 / 27.2 |

- **R2 at once.** Today the legs are nearly down by 0.6 s. With `turn` they still fold, so the push is lower between 0.6 and 0.7 s and the feet have half as much reach left.
- **R2 over 0.2 s.** In both the feet are at their edge at 0.7 s (21 and 22 of 30). Today's legs are fast by then and coast on down to Compress; stopping there presses the feet. The slower ones are at 20 to 22 cm when the feet have nothing left to give, and the feet's own rule lets them fold no further. They stay there or come up again, the body
  stands higher, and at 1.0 to 1.1 s there is less push than today: 0.80 / 1.07, 1.13 / 1.27, 0.71 / 1.13 and 0.53 / 0.98 in the four rides that got worse.
- **With `low`** the body does not swing up as they fold, and the second row is 10 -> 8.
- **I expected "even" here** and that the loss, if any, would come where R2 is pressed before the stick. It comes where R2 is pressed just after it.

The push, the fold and the feet are measured in the rows. That the one brings on the other is inferred; I have not ridden a law without it. In one of the two rides that the first row loses (sea 3 wave 12 left) I found no such cause, so that row is over the line by one explained ride and one unexplained.

**What it suggests, not built:** the harm is in the way down, right after the stand. Legs that are slow only on the way up would leave these two rows as today's. What such a law keeps of the gain I can't say from these rows: in the pumps, where most of it is, R2 goes both ways inside the turn, and R2 only let go 0.2 s after the stick gains nothing (11 -> 11). The
bench can ride it: `both: false`.

## The window of the quick way up

R2 let go 0.6 s after the stick, 0.4 s before the stick is let go. `turn` keeps today's window, `grow` lets it last as long as the slower legs come up (the bench's form). 30 turns a row, three Big seas.

| | today | `turn` | `grow` |
| --- | --- | --- | --- |
| **Stick from 1.0 s:** down by 5 s | 11 | 9 | 9 |
| up the quick way | 9 | 8 | 28 |
| the nose 1.5 and 2 s after the stick, against today | | +1.1°, +0.6° | −2.5°, **−11.3°** |
| **Stick from 0.2 s:** down by 5 s | 10 | 9 | 9 |
| up the quick way | 13 | 8 | 29 |
| the nose 1.5 and 2 s after the stick, against today | | +1.9°, +1.3° | −0.4°, −2.3° |

`grow` against `turn`, same moments: −3.9° and −11.8°, and −3.8° and −8.4°. With `low` the same: down 10, 10, 10 and 10, 10, 9; the nose at 2 s +0.5° with `turn` and −11.4° with `lowgrow`.

- **So the window costs no ride and keeps the turn.** The brief's reading of the bench's fourth row is right.
- **It is not today's window to the last step.** Six surfers with today's rise and eight with `low` had the quick way up and don't with `turn`; none is new. The window is counted with legs at 12 rad/s that run along unseen (`oldLegs`), inside the real ride's limits. The real feet are pressed more evenly with the slower legs, so those unseen legs are
  up a little sooner than today's were. All of them were at the window's edge.

## M5: the turn

The change since the stick went out, `turn` less today, the middle of the pairs in which both still stand.

| After the stick | 0.5 s | 1.0 s | 1.5 s | 2.0 s |
| --- | --- | --- | --- | --- |
| Today's rise: way, nose | 0.0°, 0.0° | +0.4°, +0.5° | +0.7°, **+1.0°** | +0.6°, +0.7° |
| Pairs of 630 | 630 | 526 | 434 | 379 |
| `low`: way, nose | 0.0°, 0.0° | +0.1°, +0.2° | +0.5°, +0.6° | +0.4°, +0.4° |
| Pairs of 630 | 630 | 605 | 484 | 431 |

The nose at the moments the orchestration asked for, **after the stand**; what it has turned today, and the change:

| After the stand | 1.5 s | 2 s | 2.5 s | 3 s | 4 s | 5 s |
| --- | --- | --- | --- | --- | --- | --- |
| Today's rise | 4°, +0.2° | 21°, +1.1° | 32°, +0.7° | 30°, +0.6° | 25°, +0.5° | 24°, +0.4° |
| `low` | 5°, +0.1° | 21°, +0.6° | 30°, +0.3° | 28°, +0.4° | 23°, +0.3° | 21°, +0.2° |

- **Speed over the ground** 1, 2 and 3 s after the stick: +0.02, 0.00 and 0.00 m/s, with `low` +0.01, −0.01, 0.00. No row is more than 0.05 m/s lower.
- **By time of the stick,** nose at 1.0, 1.5 and 2.0 s: from 1.0 s +2.4°, +1.7°, +1.6°; from 0.2 s −0.6°, +0.5°, +0.2°. With `low` +2.1°, +1.5°, +1.5° and −0.5°, +0.1°, 0.0°.
- **The rows under −0.5°,** all with the stick from 0.2 s and R2 pressed in the turn:

| R2 | today's rise: nose at 1.0 / 1.5 / 2.0 s after the stick | `low` |
| --- | --- | --- |
| at 0.2 s at once | **−0.6°** / +0.7° / +0.3° | **−1.7°** / −0.2° / 0.0° |
| at 0.2 s over 0.2 s | **−2.8°** / **−1.2°** / −0.5° | **−3.4°** / **−1.6°** / **−0.8°** |
| at 0.3 s at once | **−1.7°** / −0.1° / −0.3° | **−1.9°** / −0.3° / −0.3° |
| at 0.3 s over 0.2 s | **−2.3°** / −0.1° / +0.2° | **−1.9°** / −0.5° / **−0.8°** |
| at 0.6 s at once | **−0.8°** / **−1.3°** / **−1.0°** | above the line |
| at 0.2 s, and held | **−0.6°** / +0.4° / +0.4° | **−1.7°** / −0.1° / 0.0° |

In them the slower fold keeps the surfer 2° to 4° more upright between 0.8 and 1.0 s after the stand (22.7° against 25.9° at 0.9 s in the middle ride with R2 at once at 0.3 s), and the board turns after the lean. By 2 s after the stick most of it is made up.

## M6: the pump

How far the legs come up while R2 is off, and how far they go down again; the middle ride, three Big seas, stick from 1.0 to 2.0 s, today's rise. "In" is nine tenths of the way.

| R2 | The stick | up | in | down | in |
| --- | --- | --- | --- | --- | --- |
| At once, off at 1.2 s | out | 9.4 -> **6.1 cm** | 0.25 -> 0.29 s | 9.6 -> **6.2 cm** | 0.58 -> 0.65 s |
| At once, off at 2.5 s | just let go, still leaning | 4.0 -> 3.6 | 0.32 -> 0.33 | 4.0 -> 3.7 | 0.40 -> 0.40 |
| At once, off at 3.8 and 5.1 s | in the middle | 9.1 -> 9.1 | 0.23 -> 0.23 | 9.3 -> 9.3 | 0.35 to 0.37, both |
| Over 0.2 s, off at 1.2 s | out | 10.0 -> **7.8** | 0.34 -> 0.43 | 10.0 -> **7.7** | 0.71 -> 0.70 |
| Over 0.2 s, later | in the middle | 9.9 -> 9.9 | 0.32 -> 0.32 | 10.0 -> 10.0 | 0.48 -> 0.48 |

15 to 22 pairs a line. With `low` every number is within 0.4 cm and 0.03 s of these. **So one pulse inside a turn is a third smaller with the trigger pressed at once, and a quarter smaller over 0.2 s.**

## Every ride that got worse by the rule

A ride that lasted now falls, a balance fall 0.25 s or more sooner, or the lowest bar more than 0.10 lower. 1,260 pairs: 43 worse, 144 better. Many are one surfer on one wave with nearly the same hands, so I name each turn once.

| Turn | What | Why |
| --- | --- | --- |
| **R2 pressed as the lean comes in, stick from 0.2 s** | | |
| Today's rise, R2 at 0.3 s over 0.2 s: sea 1 wave 6 left, wave 9 left, sea 2 wave 10 left; sea 1 wave 11 right | Three lasted, fall at 1.10, 1.07, 1.20 s; the fourth 1.95 -> 1.13 s | **Measured:** the slower legs get stuck half way as the feet reach their edge; less push at 1.0 to 1.1 s. Above |
| Sea 3 wave 3 left: R2 at 0.3 s at once; at 0.2 s over 0.2 s (that one with `low` as well). Right, `low`: R2 at 0.3 s over 0.2 s | All lasted, fall at 1.35, 1.28, 1.27 and 1.32 s | **Measured:** still folding, the push is 0.76, 0.66, 0.89 and 0.76 of the weight at 0.6 or 0.7 s where the other arm's is 1.04, 0.91, 1.09 and 0.99. The lean is 2° to 4° smaller at 0.9 to 1.0 s, then catches up, with the feet at their edge from 1.1 to 1.2 s on |
| Sea 3 wave 12 left: R2 at 0.3 s at once | Lasted to 6.0 s, falls at 1.75 s | None found beyond the feet at their edge. Both are there at 1.6 and 1.7 s with a quarter of their weight on them; today's comes back from it |
| Sea 1 wave 11 right: R2 at 0.6 s over 0.2 s | Lasted to 7.75 s, falls at 1.40 s | None found beyond the feet at their edge, in both from 0.7 to 1.1 s. `turn` leans 2° to 3° further from 1.0 s on |
| **R2 let go 0.2 s after the stick, stick from 1.0 s** (the pump, and the single let-go) | | |
| Sea 3 wave 3: left, three pumps with today's rise and two with `low`; right, the single let-go with both | Six lasted, fall at 2.10 to 2.15 s; one 4.67 -> 2.15 s | **Measured:** the push is higher in the middle of the turn (1.5 against 1.3 of the weight at 1.5 s) and the surfer leans 2° to 4° further at 1.7 s. As the stick is let go the push goes down to 0.65 to 0.9 and the feet are at their edge. Today's are 0 to 4 mm short of it there and come back |
| Sea 2 wave 9 right, `low`: two pumps and the single let-go | All lasted, fall at 2.23 to 2.27 s | **Measured:** a slow board (8 m/s), the push down to 0.43 to 0.57 just after the stick is let go, the feet at their edge. In the single let-go the surfer leans up to 6° further at 1.8 s, as above; in the pumps the two rides have parted by then |
| **R2 let go with the stick, stick from 1.0 s** | | |
| Sea 3 wave 12 right, both rises | 2.35 -> 1.72 s, 2.35 -> 1.67 s | Both reach their edge at 1.6 s, as the board has gone from 6.5 to 11.8 m/s in 0.2 s and the push falls away (0.69 and 0.46 of the weight). Today's comes back from it once more and falls 0.6 s later |
| **The same fall, counted sooner** | | |
| Sea 2 wave 16: left, two pumps with today's rise and one with `low`; right, both held from the stand and R2 let go at 0.4 s | 4.22 -> 3.77, 4.18 -> 3.78, 4.23 -> 3.82 s; 5.22 -> 4.70 s | **Measured:** the boards have lost the wave (1.5 to 2.4 m/s through the water as `turn`'s falls). Today's lies at 0.6 m/s a moment later. `slowBoard=square` is for that fall |
| **Only the bar is lower, and both last** | | |
| Sea 2 wave 10, R2 let go with the stick: left and right with today's rise, right with `low` | 0.345 -> 0.239, 0.368 -> 0.246, 0.372 -> 0.248 | One peak of the push at 2.15 s, 1.7 of the weight in place of 1.4: the knees |
| Sea 1 wave 9 left and right, `low`, stick from 0.2 s: R2 at 0.2 s over 0.2 s and at 0.3 s at once | 0.155 to 0.237 -> 0.003 to 0.081 | One peak at 1.4 s as the stick has gone back, 1.9 to 2.1 of the weight in place of 1.6 to 1.75: the knees |
| Sea 3 wave 3 right, stick from 0.2 s, R2 at 0.2 s over 0.2 s | 0.167 -> 0.048 | The way back through upright at 1.5 s is quicker, 3° ahead |
| **Only the bar is lower, and both fall within 0.25 s of each other, or `turn` later** | | |
| Sea 2 wave 9 left (two); sea 3 wave 3 left (two, `low`) and right (two); sea 3 wave 12 left (two, `low`) and right (`low`) | Falls 2.12 -> 2.20, 2.33 -> 2.55; 2.15 -> 2.23, 1.22 -> 1.25; 2.02 -> 2.05, 1.15 -> 1.70; 1.80 -> 1.62, 1.78 -> 1.80; 1.63 -> 1.65 s | The same fall. The lowest bar is only its last value before it |

**What would have told me that the law itself does harm** (`REGISTRATION.md`, section 3) is there in the first group: rides that fall after a second in which the push was lighter than today's, because the legs were still on their way down. Outside it the push is steadier and the surfer leans further.

## The switch

- **`LEG_PACE_TURN` 6 rad/s in place of `LEG_FREQUENCY` 12** in the legs' acceleration while the stick is past its dead zone: standing, the new surfer, no Snap, dip, carve flex or front pump. Down and up. All limits after it are `feet`'s.
- **Flat water, 10 m/s, R2 over a held L2, the push in body weights:** let go 0.79 to 1.28 today, 0.89 to 1.14 with `turn`; pressed 0.75 to 1.23 and 0.89 to 1.12. Nine tenths of the 10.5 cm take 0.65 s in place of 0.32. The brief's bounds were 0.80 to 1.30 and 0.70 to 1.20; the test holds it to 0.87 to 1.16, so that today's legs fail it.
- **Each part of the law has a test that fails without it:** 22 changes of one line, 21 fail a test. The one that doesn't, slow legs under the front pump, is kept out twice; with both guards gone it fails.
- **L2 held and R2 let go 0.2 s before the stick:** today the legs go on up to Crouch as the stick is let go, 2.8 cm to go; with `turn` it is 6.5 cm, at 12 rad/s from there.

## What How the Surfer Moves needs

Nothing in the page's main description changes while the switch is off. The lines below are for step 5c (`prepareLeg()`), under "The legs wait for the feet", and one half sentence at `comeUpStep()`. Lines of code are those of `claude/turn-legs` at `0548ade80`, not of the owner's build.

1. **Step 5c, a new item after "The legs wait for the feet":**
   > **Legs that take their time while the surfer turns** (`?legPace=turn`, 23 December, `claude/turn-legs` `0548ade80`, not in your build, switched off; `prepareLeg()`, `AttachedRider.ts:6917` there, `LEG_PACE_TURN`). They wait for the feet as today's legs do, and for as long as the stick is out they also go at half their pace, down and up. From Compress to Crouch, which is what your R2 does over a held L2, they take 0.65 s for nine tenths of the way in place of 0.32. The push under the feet swings less for it: 0.89 to 1.14 times the weight on flat water as R2 is let go, where it is 0.79 to 1.28 today, and 0.89 to 1.12 as it is pressed, where it is 0.75 to 1.23. With the stick in the middle the legs are today's, the pump straight on included.
   > On three Big seas, with R2 moved around a one-second turn in 21 ways, 249 of 630 surfers are down after 5 s in place of 280, and the nose comes 1° further round in the middle ride. Pressing R2 just after the stick, right after the stand, gets worse by 2 and 3 of 30. Inside the turn a pulse of the pump is a third smaller.

2. **Step 5c, "Standing up out of a turn", at the end:**
   > With `?legPace=turn` a stance still counts as let go only for as long as today's quicker legs would take to come up from it (`AttachedRider.oldLegs`). So the surfer stands up after the same let-gos as today.

3. **"What goes wrong", the last item (R2 let go and pressed again in a hard turn), at the end of the bullet that gives the answer:** one sentence with a link to step 5c: the legs of `?legPace=turn` go slower still in a turn. With them 66 of 180 of the owner's pumps with the stick at 1.0 s are down after 5 s, in place of 80.

4. **When it goes into the owner's build:** the function lines of `AttachedRider.ts` move by 15 to 40 from `LEG_PACE_KEEP` (line 1222) on, `prepareLeg()` is at 6783 on this branch and `comeUpStep()` at 4694.

## Tools

- `tools/arms.ts`, `arms-patch.ts`: one sea, each surfer with its own arm.
- `tools/turn.py <A> <B> <hands|all> files...`: two arms, row by row and by wave; `detail`, `pulses`, `down=7`.
- `tools/course.py`: the middle surfer of a row every 0.1 s, two arms.
- `tools/rows.py`: the rows as the stability report's rule reads them.
