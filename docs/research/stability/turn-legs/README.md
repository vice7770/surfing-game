# Legs that take their time while the surfer turns: `?legPace=turn` and `?legPace=rise`

*The builder (Claude Opus 5.6), 2026-12-23, for the orchestration's order 13 (`BRIEF.md`). The lines were written down before the rides (`REGISTRATION.md`: `turn` in `3b226ddb3`, `rise` in `5606bc683`). The switch is `0548ade80`, its second value `5606bc683`. Off by default. Nothing is merged and nothing is served.*

**The law meant for the owner's game is `rise`: the legs go at half their pace while the stick is out, but only on their way up.** `turn` slows them both ways. It keeps about as many surfers up, but it is over the registered line in two of 21 rows, both with R2 pressed just after an early stick, and in both the slower way down is
what goes wrong. That is why it isn't `turn`.

**With the owner's slow board on it holds for a surfer with L2 held, and costs a little standing tall.** Big seas 1 to 3, down by 5 s: the early stick with R2 let go in the turn 58 -> 44 of 90, the owner's pump 15 -> 10 of 30. Standing tall, R2 let go in the turn: 26 -> 29 of 90. One of those rows is over its line: let go together with the stick, 9 -> 11 of 30, where the line allows 10. The registration lets M2 to M4 decide, and those hold.

**Still open with `rise`:** Medium, the stability report's rides, the second turn and straight on with the owner's slow board, new seas of Big (`REGISTRATION.md`, section 7), and the whole suite.

## `rise`: the answer in five lines

1. **More surfers stay up, on the seas the idea came from and on a new one.** Down by 5 s after the stand: 280 -> 251 of 630 on Big seas 1 to 3, 158 -> 133 of 252 on sea 13, which neither law had ridden.
2. **No row has one more down than today,** in 21 rows on the old seas and 21 on the new one. 58 rides saved, 4 lost, the four on two waves.
3. **It helps where R2 is let go in a turn, and leaves the rest as it is.** Where R2 is only pressed, or let go as the stick is back, nine of the 21 rows are today's.
4. **The owner's pump with the stick at 1.0 s turns further:** nose +2.4° to +2.9° from 1.0 to 2.0 s after the stick on the first three seas, at the same speed (within 0.02 m/s). On sea 13 +2.2° to +3.0°; there five of its six rows are 0.12 to 0.35 m/s slower for a moment, from three pairs a row.
5. **It keeps less of one row than `turn` does:** both held from the stand, the stick from 0.2 s, R2 let go at 0.4 s: 24 -> 12, where `turn` has 8.

## `rise`: the lines (`REGISTRATION.md`, section 5)

| | Line | Result | Numbers |
| --- | --- | --- | --- |
| Step 1, Big seas 1 to 3 | No row with more than one ride in 30 more down | **Met** | None with one more. The two rows `turn` failed on are 6 -> 6 and 20 -> 20 |
| | Fewer down over the 21 rows | **Met** | 280 -> 251 of 630; waves 8 better, 1 worse, 6 the same |
| Step 2, sea 13 | No row with more than one ride in ten more down | **Met** | None with one more, of 12 turns a row on six waves |
| | Fewer down over the 21 rows | **Met** | 158 -> 133 of 252; waves 4 better, none worse, 2 the same |
| M5 | No median of way or nose under −0.5° | **Met on seas 1 to 3; missed by 0.1° in one row on sea 13** | That row: nose −0.6° at 0.5 s after the stick (12 pairs), then +2.7° at 1.0 s (3 pairs); R2 let go at 0.4 s |
| | No median speed more than 0.1 m/s lower | **Missed in one row of 21 on seas 1 to 3, in five on sea 13** | −0.13 at 1 s after the stick in the same kind of row (12 pairs); the five pump rows −0.12 to −0.35 at 2 s and −0.10 at most at 3 s (3 pairs each). Over all rows 0.00 on both |
| The window | No quick way up that today's game doesn't start | **Met** | None new in 84 let-gos 0.6 s after the stick. Ten that had it no longer do |
| M3, the Big seas | No group with more balance falls; no ride that lasted its 5 s falls | **Met, and it says little** | 135 of 135 rides that stood are equal in every field, Crouch and Compress too: in the report's rides no leg comes up while the stick is out |
| M4 | A second turn at 3.5 s: no row with more than one ride in 30 more down at 7 s | **Met, without a gain** | 108 -> 110 of 150; at 5 s 45 -> 45. Below |
| | Straight on: every field equal | **Met** | 45 of 45 rides that stood: the pump over Crouch at once and over 0.2 s, and out of standing tall; 16,721 rows |
| Section 6, the control | Without a slow board, the owner's build with this law in it rides as this branch | **Met** | 30 of 30 rides equal in every field |
| Section 6, the early stick, the owner's slow board | No row with more than one ride in 30 more down by 5 s; fewer down over the 90 | **Met** | 24 -> 24, 24 -> 12, 10 -> 8; together 58 -> 44; 1 lost, 15 saved |
| M7 again, the owner's slow board | No row with more than one ride in 30 more down at 5 and 8 s | **Missed in one of seven rows, at 5 s** | All seven: 75 -> 71 of 210 at 5 s, 157 -> 143 at 8 s. Standing tall, R2 let go at 1.0 s: 9 -> 11, 24 -> 25. Below |
| The rest of M3, M8 | | Open | `tsc` clean; `turnLegs` 20 of 20; the seven other touched suites pass with `rise` in the code (`PhysicalMode`, `waterPicture`, `lowLanding`, `AttachedRider`, `RideSession`, `frontPump`, `reverseDip`). The whole suite is still to run |

*The check that these are the same seas: 60 rides that stood, of the two older arms, ridden again and equal in every field.*

## `rise`: every row

Down by 5 s after the stand from any cause; one second of full stick.

| R2 | Seas 1 to 3, of 30: today | `turn` | `rise` | `rise` lost / saved | Sea 13, of 12: today | `turn` | `rise` | `rise` lost / saved |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **stick from 1.0 s** | | | | | | | | |
| pump, R2 from 0.2 s at once | 15 | 10 | **10** | 0 / 5 | 9 | 6 | **6** | 0 / 3 |
| pump, from 0.2 s over 0.2 s | 12 | 12 | 12 | 1 / 1 | 9 | 6 | **6** | 0 / 3 |
| pump, from 0.3 s at once | 15 | 10 | **10** | 0 / 5 | 9 | 6 | **6** | 0 / 3 |
| pump, from 0.3 s over 0.2 s | 14 | 12 | **12** | 1 / 3 | 9 | 6 | **6** | 0 / 3 |
| pump, from 0.6 s at once | 12 | 10 | **10** | 0 / 2 | 8 | 6 | **6** | 0 / 2 |
| pump, from 0.6 s over 0.2 s | 12 | 12 | 12 | 0 / 0 | 9 | 6 | **6** | 0 / 3 |
| let go with the stick | 9 | 9 | 9 | 0 / 0 | 6 | 5 | **5** | 0 / 1 |
| let go 0.2 s after it | 11 | 11 | 11 | 1 / 1 | 9 | 6 | **6** | 0 / 3 |
| let go 0.6 s after it | 11 | 9 | **10** | 0 / 1 | 6 | 6 | 6 | 0 / 0 |
| pressed 0.2 s before it | 10 | 10 | 10 | 0 / 0 | 8 | 8 | 8 | 0 / 0 |
| pressed with it | 11 | 10 | 11 | 0 / 0 | 9 | 7 | 9 | 0 / 0 |
| all of these | 132 | 115 | **117** | 3 / 18 | 91 | 68 | **70** | 0 / 21 |
| **stick from 0.2 s** | | | | | | | | |
| pump, R2 from 0.2 s at once | 7 | 7 | 7 | 0 / 0 | 5 | 4 | 5 | 0 / 0 |
| pump, from 0.2 s over 0.2 s | 6 | 7 | 6 | 0 / 0 | 4 | 4 | 4 | 0 / 0 |
| pump, from 0.3 s at once | 6 | 8 (over) | 6 | 0 / 0 | 6 | 4 | 6 | 0 / 0 |
| pump, from 0.3 s over 0.2 s | 20 | 23 (over) | 20 | 0 / 0 | 7 | 7 | 7 | 0 / 0 |
| pump, from 0.6 s at once | 25 | 24 | 25 | 0 / 0 | 10 | 10 | 10 | 0 / 0 |
| pump, from 0.6 s over 0.2 s | 20 | 19 | 20 | 0 / 0 | 6 | 6 | 6 | 0 / 0 |
| let go with the stick | 24 | 23 | 24 | 0 / 0 | 9 | 9 | 9 | 0 / 0 |
| let go 0.2 s after it | 24 | 8 | **12** | 1 / 13 | 9 | 6 | **6** | 0 / 3 |
| let go 0.6 s after it | 10 | 9 | **8** | 0 / 2 | 6 | 4 | **5** | 0 / 1 |
| pressed with it | 6 | 6 | 6 | 0 / 0 | 5 | 4 | 5 | 0 / 0 |
| all of these | 148 | 134 | **134** | 1 / 15 | 67 | 58 | **63** | 0 / 4 |
| **all 21 rows** | 280 | 249 | **251** | 4 / 33 | 158 | 126 | **133** | 0 / 25 |

- **Counted at 7 s** it is 425 -> 404 of 630 and 177 -> 164 of 252.
- **The gain is still on few waves.** On sea 13 20 of the 25 saved are on waves 3 and 4. On seas 1 to 3 the owner's pump with the stick at 1.0 s gains on three waves of 15 and loses on one.

### The row it keeps in part

Both held from the stand, the stick from 0.2 s, R2 let go at 0.4 s: 24 of 30 down today, 12 with `rise`, 8 with `turn`. **It isn't only a way up.** As the stick goes out at 0.2 s R2 is still folding the legs, and `turn` slows that too. So its legs are at 22.0 cm at 0.5 s and `rise`'s at 25.7, and have more to come up. The middle of 30 rides:

| s after the stand | push in body weights: today | `turn` | `rise` | feet at their edge, of 30: today | `turn` | `rise` |
| --- | --- | --- | --- | --- | --- | --- |
| 0.5 | 1.53 | 1.22 | 1.35 | 0 | 0 | 0 |
| 0.7 | 0.83 | 0.90 | 0.98 | 0 | 0 | 0 |
| 0.8 | 0.56 | 0.78 | 0.76 | 20 | 2 | 5 |
| 0.9 | 0.68 | 0.85 | 0.76 | 20 | 2 | 15 |

Four rides that `turn` saves fall with `rise`: sea 2 wave 10 right and sea 3 wave 13 on both sides 0.05 to 0.08 s after today's fall, sea 3 wave 3 right 0.5 s after it. That the deeper fold is the reason is inferred from the table.

## `rise`: the turn

The change since the stick went out, `rise` less today, the middle of the pairs in which both still stand.

| Hands | nose 1.0 / 1.5 / 2.0 s after the stick, seas 1 to 3 | pairs | sea 13 | pairs | speed over the ground 1 / 2 / 3 s after, seas 1 to 3 |
| --- | --- | --- | --- | --- | --- |
| The pump, stick 1.0 s | **+2.9° / +2.5° / +2.4°** | 167, 120, 110 | +2.8° / +2.2° / +3.0° | 32, 19, 19 | −0.02 / −0.02 / +0.01 m/s |
| R2 only let go, stick 1.0 s | +1.7° / +1.7° / +1.5° | 84, 69, 64 | | | +0.01 / −0.03 / −0.01 |
| R2 only let go, stick 0.2 s | 0.0° / +0.5° / +0.4° | 57, 48, 37 | | | 0.00 / 0.00 / 0.00 |
| R2 pressed, and the pump with the stick at 0.2 s | 0.0° / 0.0° / 0.0° | | | | 0.00 |
| All 21 rows | 0.0° / 0.0° / 0.0° | 533, 441, 386 | 0.0° / 0.0° / 0.0° | 136, 95, 94 | 0.00 |

**Later in the ride** the pump with the stick at 1.0 s is still ahead: +2.1° at 4 s after the stand and +1.3° at 5 s, on sea 13 +3.2° and +1.6°.

## What the owner would get with `rise`

The same surfer, sea, wave and hands, today and with `rise`. Every pair is equal in every field up to the moment R2 is first let go with the stick out: 675 of 675 for the table's first turns and the straight rides on seas 1 to 3, 252 of 252 on sea 13, 150 of 150 for the second turns. Big waves on the Canyon, without `slowBoard`; with the owner's slow board on, see the next section. "Down" is by 5 s after the stand, for a second turn by 7 s. The nose is how far it has come round from the start of that stick, today's median and the median difference of the pairs still riding (their number behind it).

| The hands | seas 1 to 3: down | sea 13: down | nose at 1.0 s | nose at 1.5 s |
| --- | --- | --- | --- | --- |
| First turn, R2 let go in it, stick from 0.2 s | 58 -> 44 of 90 | 24 -> 20 of 36 | 15°, 0.0° (57) | 25°, +0.5° (48) |
| First turn, R2 let go in it, stick from 1.0 s | 31 -> 30 of 90 | 21 -> 17 of 36 | 21°, +1.7° (84) | 37°, +1.7° (69) |
| The owner's pump, stick from 1.0 s | 80 -> 66 of 180 | 53 -> 36 of 72 | 20°, +2.9° (167) | 41°, +2.5° (120) |
| The owner's pump, stick from 0.2 s | 84 -> 84 of 180 | 38 -> 38 of 72 | 16°, 0.0° (140) | 25°, 0.0° (131) |
| First turn, R2 pressed and held | 27 -> 27 of 90 | 22 -> 22 of 36 | 20°, 0.0° (85) | 35°, 0.0° (73) |
| Second turn, R2 let go in it | 62 -> 64 of 90 | not ridden | 33°, +2.6° (68) | 57°, +2.2° (63) |
| Second turn, the owner's pump | 24 -> 24 of 30 | not ridden | 35°, +1.5° (23) | 59°, +1.2° (20) |
| Second turn, R2 pressed with it | 22 -> 22 of 30 | not ridden | 35°, 0.0° (23) | 57°, 0.0° (21) |
| Straight on, the pump | 10 -> 10 of 45 | not ridden | 0°, 0.0° (43) | 0°, 0.0° (37) |

The nose is seas 1 to 3. On sea 13, in the order of the table's first five rows: 0.0° (18), +0.2° (17), +2.8° (32), 0.0° (48), 0.0° (21) at 1.0 s; +0.5° (13), +1.2° (15), +2.2° (19), 0.0° (34), 0.0° (14) at 1.5 s.

## `rise` with the owner's slow board on

The owner's build `d3db6830c` with this branch's law in it, `slowBoard=square` in both arms. Big seas 1, 2 and 3, 30 rides a row. Every pair is equal in every field until R2 is first let go with the stick out (300 of 300). The nose is counted from the start of the stick; nose and speed are the middle difference of the pairs still riding.

| The hands | down by 5 s | down by 7 s | down by 8 s | lost / saved at 5 s | nose 1.0 / 1.5 / 2.0 s | speed 2 / 3 / 4 s after the stand |
| --- | --- | --- | --- | --- | --- | --- |
| Early stick, both from the stand, R2 let go at 0.2 s | 24 -> 24 | 24 -> 24 | 25 -> 25 | 0 / 0 | equal in every field | |
| the same, let go at 0.4 s | 24 -> 12 | 25 -> 14 | 25 -> 20 | 1 / 13 | +2.8° / +3.5° / +1.9° | −0.06 / −0.02 / +0.06 m/s |
| the same, let go at 0.8 s | 10 -> 8 | 16 -> 13 | 22 -> 19 | 0 / 2 | 0.0° / +1.1° / +2.1° | −0.14 / −0.01 / +0.08 |
| The owner's pump, from 0.3 s | 15 -> 10 | 16 -> 14 | 25 -> 18 | 0 / 5 | +3.5° / +2.9° / +3.0° | +0.03 / −0.04 / 0.00 |
| The pump and the front pump at 1.3 s | 12 -> 10 | 17 -> 14 | 23 -> 18 | 0 / 2 | +3.0° / +2.1° / +2.2° | −0.05 / 0.00 / −0.03 |
| Crouch, R2 let go at 1.2 s | 11 -> 11 | 17 -> 18 | 22 -> 19 | 1 / 1 | +3.3° / +2.8° / +2.3° | +0.06 / −0.03 / −0.03 |
| Crouch, R2 pressed at 1.0 s | 11 -> 11 | 15 -> 15 | 15 -> 15 | 0 / 0 | equal in every field | |
| Standing tall, R2 let go at 1.0 s | **9 -> 11** | 20 -> 21 | 24 -> 25 | 2 / 0 | 0.0° / −0.1° / −0.2° | −0.09 / +0.01 / +0.02 |
| Standing tall, R2 let go at 1.2 s | 9 -> 10 | 20 -> 21 | 24 -> 24 | 1 / 0 | +0.9° / +0.6° / +0.9° | −0.04 / −0.02 / −0.03 |
| Standing tall, R2 let go at 1.6 s | 8 -> 8 | 18 -> 18 | 24 -> 24 | 0 / 0 | −0.1° / −0.2° / 0.0° | 0.00 / +0.07 / 0.00 |
| all 300 | 133 -> 115 | 188 -> 172 | 229 -> 207 | 5 / 23 | | |

The early stick's gain is nearly all in one row, let go at 0.4 s. There the feet have more of the sole left with `rise` in 17 of 30 pairs and less in none; in the owner's pump more in 23 and less in one.

### Standing tall, by itself

R2 held without L2, and let go to standing tall while the stick is out. A surfer who turns standing tall and never presses R2 rides today's ride to the last bit: the 30 of them on Big seas 1 to 3 are among M3's equal rides, ridden without a slow board.

| R2 let go at | sea 1, down by 5 s | sea 2 | sea 3 | all, by 5 s | all, by 8 s |
| --- | --- | --- | --- | --- | --- |
| 1.0 s, with the stick | 4 -> 4 of 10 | 2 -> 3 | 3 -> 4 | 9 -> 11 of 30 | 24 -> 25 |
| 1.2 s | 4 -> 4 | 3 -> 4 | 2 -> 2 | 9 -> 10 | 24 -> 24 |
| 1.6 s | 4 -> 4 | 2 -> 2 | 2 -> 2 | 8 -> 8 | 24 -> 24 |
| all | 12 -> 12 of 30 | 7 -> 9 | 7 -> 8 | 26 -> 29 of 90 | 72 -> 73 |

| What the falls are | today, by 5 s | `rise`, by 5 s | today, by 8 s | `rise`, by 8 s |
| --- | --- | --- | --- | --- |
| In the first turn | 21 | 24 | 21 | 24 |
| On a slow board, under 6 m/s | 5 | 5 | 51 | 49 |
| In white water | 0 | 0 | 0 | 0 |

- **`rise` costs three falls in the first turn and saves none by 5 s.** The three are on two waves: sea 2 wave 9 right, let go at 1.0 s (lasts -> 1.62 s) and at 1.2 s (lasts -> 1.85 s), and sea 3 wave 3 left, let go at 1.0 s (6.95 -> 2.07 s).
- **The cause is the same in all three.** From Compress to standing tall is the longest way up. With `rise` the legs still come up while the surfer already leans 15° to 27°, the push goes to the edge of the sole in both, today's comes back from it and `rise`'s doesn't. In the row let go at 1.0 s the feet have less of the sole left in 17 of 30 pairs and more in one, in the middle by 0.02 of the whole reach; let go at 1.2 s it is even, 8 less and 12 more.
- **A fall in the first turn** here means that the lean was not once back under 12° after the stick; white water is the stability report's own limit, the froth's brake at a tenth of the weight.

### The regressions

By the rule 7 of 300 are worse and 38 better.

| Ride | today -> `rise` | What it is |
| --- | --- | --- |
| Sea 2 wave 9 right, tall, let go at 1.0 and at 1.2 s | lasts -> 1.62, lasts -> 1.85 s | Above |
| Sea 3 wave 3 left, tall, let go at 1.0 s | 6.95 -> 2.07 s | Above |
| Sea 3 wave 3 right, Crouch, let go at 1.2 s | 7.92 -> 2.15 s | At 12 m/s both have the push at the sole's edge from 2.0 s on; `rise`'s leans 1° further and pushes less |
| Sea 2 wave 16 right, early stick, let go at 0.4 s | 6.68 -> 4.82 s | The turn is 10° shorter, the board is slower from 3.2 s on and falls at 1 to 2 m/s. Today's is thrown to 45° in the turn and just comes back |
| Sea 3 wave 12 left, early stick, let go at 0.4 s | 1.77 -> 1.63 s | The same fall |
| Sea 3 wave 12 right, tall, let go at 1.0 s | 1.52 -> 1.58 s | The same fall, a little later; its lowest bar is only the last value before it |

### M7 with an older slow board

M7 was first ridden on this branch's own `slowBoard=square`, order 12's first version (it acts from 7.5 m/s down, from the stand on and while the surfer still leans out of the turn). I called it the owner's, and it isn't: theirs is `eb309fe99`. It gave 108 -> 97 of 300 by 5 s and 219 -> 203 by 8 s over ten rows, with standing tall let go at 1.0 s at 23 -> 25 by 8 s. Those numbers are for no game anybody plays. Two of its rows with the button of the back foot were not ridden again, because `backFoot=press` isn't in the owner's address.

### Three rides for a film

All on the Canyon, Big, with the owner's slow board in both. The seconds of the hands count from the stand. They fall on the same step as they did with the older slow board, but for the last, whose fall today comes 0.03 s later.

| | Sea | Wave | Placed / stands at (sea time) | Hands | Today | `rise` |
| --- | --- | --- | --- | --- | --- | --- |
| Saved | 2 | 15 | 186.12 / 193.53 s | L2 from 0; R2 0.3 to 1.2, then 1.0 of every 1.3 s from 1.5; stick right 1.0 to 2.0 | Falls at 2.08 s | Lasts the 8 s |
| Both stay up and look alike | 3 | 9 | 150.52 / 158.20 s | The same, stick left | Lasts | Lasts; the nose about 3° further round |
| The worst one it loses | 2 | 9 | 129.62 / 137.37 s | No L2; R2 0.3 to 1.0; stick right 1.0 to 2.0 | Lasts the 8 s | Falls at 1.62 s |
| The worst one lost with L2 held | 3 | 3 | 76.72 / 83.97 s | L2 from 0.2; R2 0.3 to 1.2; stick right 1.0 to 2.0 | Falls at 7.92 s | Falls at 2.15 s |
| The early stick, saved | 3 | 9 | 150.52 / 158.20 s | Both from 0; R2 let go at 0.4; stick left 0.2 to 1.2 | Falls at 0.97 s | Lasts the 8 s |

## `rise`: a second turn (M4)

L2 from 0.2 s; the stick from 1.0 to 1.7 s and from 3.5 to 4.7 s to the other side. Three Big seas, 30 rides a row. The turn is measured from 3.5 s.

| R2 | down by 5 s | down by 7 s | lost / saved at 7 s | nose 1.0 / 1.5 / 2.0 s after the second stick | speed 1 / 2 / 3 s after |
| --- | --- | --- | --- | --- | --- |
| The owner's pump, from 0.3 s | 10 -> 9 | 24 -> 24 | 0 / 0 | +1.5° / +1.2° / +0.6° | −0.09 / +0.07 / +0.22 m/s |
| Let go with the second stick | 8 -> 9 | 20 -> 20 | 2 / 2 | +4.1° / +2.9° / +4.0° | +0.31 / +0.09 / +0.24 |
| Let go 0.3 s after it | 9 -> 9 | 21 -> 22 | 2 / 1 | +1.9° / +1.8° / +2.5° | −0.01 / −0.04 / −0.03 |
| Let go 0.2 s after it for 0.3 s | 9 -> 9 | 21 -> 22 | 2 / 1 | +2.5° / +2.2° / +2.7° | −0.07 / −0.15 / −0.06 |
| Pressed with it | 9 -> 9 | 22 -> 22 | 0 / 0 | 0.0° | 0.00 |
| all | 45 -> 45 | 108 -> 110 | 6 / 4 | +1.8° / +1.4° / +1.7° (114, 104, 96 pairs) | 0.00 |

- **The second turn goes further round, and as many surfers fall.** On the bench `turn` had a gain here; with `rise` on these seas there is none.
- **The falls that move at 7 s come after the turn, on boards that have lost the wave.** In the three I opened the board goes 2 to 3 m/s through the water from 6.2 s on, with the stick back for 1.5 s and the legs settled. They are on sea 2 waves 6, 10 and 15 and on sea 3 wave 3, and on sea 2 wave 10 and sea 3 wave 3 some rides are lost and some saved. I read them as chance on a slow board.
- **One regression by the rule in 150 pairs, five the other way.** Sea 1 wave 6 right, let go with the stick: 5.02 -> 4.92 s, the same fall 0.1 s sooner, 3° to 12° further over on a board that slows to 2.5 m/s.
- **The pulse** let go inside the second turn: up 5.9 cm in place of 9.1, down 6.0 in place of 9.3. With the stick in the middle 9.1 and 9.3 in both.

## `rise`: the window of the quick way up

R2 let go 0.6 s after the stick, 0.4 s before the stick is.

| Up the quick way | today | `turn` | `rise` | new with `rise` |
| --- | --- | --- | --- | --- |
| Stick from 1.0 s, seas 1 to 3, of 30 | 9 | 8 | 8 | none |
| Stick from 0.2 s, seas 1 to 3, of 30 | 13 | 8 | **4** | none |
| Stick from 1.0 s, sea 13, of 12 | 3 | 3 | 3 | none |
| Stick from 0.2 s, sea 13, of 12 | 2 | 2 | 2 | none |

**So ten surfers of 84 who come up quickly today don't with `rise`.** They stay over for longer and the nose goes further round. The one I opened (sea 1 wave 6 right) is within 6° of upright at 2.0 s in place of 1.6 s, its nose 28° round in place of 15°, and lasts as long. R2 let go 0.4 s before the stick is just past the window's end on flat water (0.33 s), so on a wave small differences decide. The reason is the one given below under `turn`: the
unseen legs at the old pace run within the real ride's limits, and with better pressed feet they are up a little sooner than today's were. In the other single presses, and in every row of sea 13, nobody gains or loses the quick way up. Today's pumps on seas 1 to 3 come from order 11 and were ridden without that count, all but one row.

## `rise`: every ride that got worse by the rule

882 pairs: 15 worse, 102 better. All but three of the 15 are the same turns as `turn`'s.

| Turn | What | Why |
| --- | --- | --- |
| Sea 3 wave 3, R2 let go 0.2 s after the stick: left, three pumps; right, the single let-go | Three lasted, fall at 2.07, 2.07 and 2.15 s; one 4.67 -> 2.12 s | **Measured in the two I opened, as with `turn`:** the push is 1.5 of the weight at 1.5 s in place of 1.3, and the surfer leans 3° further at 1.7 s. As the stick is let go the push goes down to 0.6 to 0.7 with the feet at their edge. Today's come within 4 mm of it, or to it for one moment, and back |
| Sea 2 wave 16: left, two pumps; right, both held from the stand and R2 let go at 0.4 s | 4.22 -> 3.75, 4.18 -> 3.75 s; 5.22 -> 4.60 s | The same fall, counted sooner: the wave is lost, 1.6 to 2.1 m/s through the water. `slowBoard=square`, now in the owner's game, is for that fall; M7 rides it |
| Sea 3 wave 12 right, R2 let go with the stick | 2.35 -> 1.72 s | Both reach their edge at 1.6 s as the board goes from 6.5 to 11.8 m/s in 0.2 s; today's comes back from it once more |
| Sea 2 wave 10 left and right, R2 let go with the stick | Only the bar: 0.34 -> 0.24, 0.37 -> 0.25 | One peak of the push at 2.15 s, 1.7 of the weight where today's highest strain is at 1.4 to 1.5: the knees. Both last |
| Sea 2 wave 9 left (two) and right, sea 3 wave 12 left, sea 13 wave 8 right | Only the bar | They fall in both: `rise` 0.08 to 0.30 s later, on sea 3 0.13 s sooner. The lowest bar is only its last value before it |

---

# `turn`, ridden first

Finished as far as it goes: M4, M7 and Medium were taken out, because they would be ridden for the wrong law.

## `turn`: the answer in five lines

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
| M3 | The full report | **Met as far as it was ridden** | Three Big seas and five rides on the test wave, 140 that stood: no fall gained or lost to 5 s, no regression by the rule; the 75 without Crouch or Compress in the turn are equal in every field. The legs have settled there before the stick goes out |
| M4 | A second turn at 3.5 s; straight on | Not ridden with `turn` | |
| M5 | Way, nose and speed | **Met over all rows; missed in single rows** | Below |
| M6 | The pump | In numbers | Below |
| M7 | With `slowBoard=square`; back foot, front pump, Compress let up | Not ridden with `turn` | |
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

**What it suggested:** the harm is in the way down, right after the stand, so slow the legs only on their way up. That is `rise`, above.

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

- **`rise`** is the line below with one condition more: only while the stance asked is above where the legs are. Folding under the stick is today's to the last bit, coming up is `turn`'s to the last bit when nothing folds first. 11 changes of one line each fail a test.
- **`LEG_PACE_TURN` 6 rad/s in place of `LEG_FREQUENCY` 12** in the legs' acceleration while the stick is past its dead zone: standing, the new surfer, no Snap, dip, carve flex or front pump. Down and up. All limits after it are `feet`'s.
- **Flat water, 10 m/s, R2 over a held L2, the push in body weights:** let go 0.79 to 1.28 today, 0.89 to 1.14 with `turn`; pressed 0.75 to 1.23 and 0.89 to 1.12. Nine tenths of the 10.5 cm take 0.65 s in place of 0.32. The brief's bounds were 0.80 to 1.30 and 0.70 to 1.20; the test holds it to 0.87 to 1.16, so that today's legs fail it.
- **Each part of the law has a test that fails without it:** 22 changes of one line, 21 fail a test. The one that doesn't, slow legs under the front pump, is kept out twice; with both guards gone it fails.
- **L2 held and R2 let go 0.2 s before the stick:** today the legs go on up to Crouch as the stick is let go, 2.8 cm to go; with `turn` it is 6.5 cm, at 12 rad/s from there.

## What How the Surfer Moves needs

Nothing in the page's main description changes while the switch is off. The lines below are for step 5c (`prepareLeg()`), under "The legs wait for the feet", and one half sentence at `comeUpStep()`. Lines of code are those of `claude/turn-legs` at `5606bc683`, not of the owner's build.

1. **Step 5c, a new item after "The legs wait for the feet":**
   > **Legs that take their time coming up while the surfer turns** (`?legPace=rise`, 23 December, `claude/turn-legs` `5606bc683`, not in your build, switched off; `prepareLeg()`, `AttachedRider.ts:6922` there, `LEG_PACE_TURN`). They wait for the feet as today's legs do, and for as long as the stick is out they also come up at half their pace. From Compress to Crouch, which is what letting R2 go over a held L2 does, they take 0.65 s for nine tenths of the way in place of 0.32. The push under the feet swings less for it: 0.89 to 1.14 times the weight on flat water, where it is 0.79 to 1.28 today. Going down, and with the stick in the middle, the legs are today's.
   > With R2 moved around a one-second turn in 21 ways, 251 of 630 surfers are down after 5 s in place of 280 on three Big seas, and 133 of 252 in place of 158 on a fourth. No way of moving R2 got worse. With your pump and the stick at 1.0 s the nose comes 2° to 3° further round. With the slow board of your game on, 10 of 30 of those pumps are down in place of 15. Standing tall it costs a little: with R2 let go in the turn 29 of 90 are down in place of 26. Turning tall without R2 is today's ride. In a second turn, from 3.5 s, it comes 1° to 3° further round and as many surfers fall: 110 of 150 are down after 7 s, 108 today.

2. **Step 5c, "Standing up out of a turn", at the end:**
   > With `?legPace=rise` a stance still counts as let go only for as long as today's quicker legs would take to come up from it (`AttachedRider.oldLegs`). No surfer stands up quickly who doesn't today; of those who let R2 go 0.4 s before the stick, ten of 84 no longer do.

3. **"What goes wrong", the last item (R2 let go and pressed again in a hard turn), at the end of the bullet that gives the answer:** one sentence with a link to step 5c: the legs of `?legPace=rise` come up slower still in a turn. With them 66 of 180 of the owner's pumps with the stick at 1.0 s are down after 5 s, in place of 80.

4. **When it goes into the owner's build:** the function lines of `AttachedRider.ts` move from `LEG_PACE_KEEP` (line 1222) on; `prepareLeg()` is at 6788 on this branch and `comeUpStep()` at 4699.

## Tools

- `tools/arms.ts`, `arms-patch.ts`: one sea, each surfer with its own arm.
- `tools/turn.py <A> <B> <hands|all> files...`: two arms, row by row and by wave; `detail`, `pulses`, `down=7`.
- `tools/owner.py <A> <B> files...`: the owner's table, with the check that the pairs start alike; `rides=pump3i`: every pair of those hands, to pick from.
- `tools/tall.py <stance:hands,...> files...`: what the falls are, by sea, `sq` against `risesq`: first turn, white water, slow board.
- `tools/course.py`: the middle surfer of a row every 0.1 s, two arms.
- `tools/rule.py`: the project's rule from the rows themselves, with what holds the lowest bar down.
- `tools/report.py`: the report's own rides, two arms, each held to 8 s.
- `tools/rows.py`: the rows as the stability report's rule reads them.
