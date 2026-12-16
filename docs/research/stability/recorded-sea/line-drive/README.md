# A test surfer who steers all the time (the line drive)

*The orchestration (Claude, Opus 5.5), 2026-12-16. A bench drive; nothing here changes the game.*

**The question.** The owner, 2026-12-09 and since: the surfer loses his speed after a turn. The recorded-sea bench's drives play a fixed stick. None of them
tries to stay on the wave, so they cannot say whether a balance lets a surfer get his speed back.

**The drive** (`sea-probe.ts`, header item 11; `hisway:line<gain>-<most>-<per>[L|R]`). It paddles in, stands and holds Compress as `hisway` does. Then the stick
steers the board's path, not its nose, to one angle along the wave: the one whose shoreward part keeps pace with the crest, plus `per` degrees for each metre
past 4 m ahead of it, at most `most` degrees. An earlier drive that steered the nose rocked the rider and made its own falls.

**Tuned on seas 1 and 4 only** (12 settings, today and `S45`): at most 40 or 50 degrees, 4 degrees a metre. Then ridden on five seas, 30 waves, both ways,
120 rides an arm (`five.py`). Seas, swell and address are the recorded-sea bench's.

| | today | `S45` | `H1` | `H1k` |
| --- | --- | --- | --- | --- |
| still up after 8 s | 7 | 52 | 49 | 49 |
| speed back: down to 6.5 m/s or less, then 2.5 or more up, to 7.5 or more | 12 | 36 | 40 | 44 |
| fall before 2 s | 30 | 30 | 28 | 31 |
| fall from 2 to 8 s | 83 | 38 | 43 | 40 |
| mean speed from 5 to 8 s, a fall counted as 0, m/s | 0.99 | 3.36 | 3.44 | 3.33 |

Six of the 30 waves throw him within 2 s with every drive and every balance.

**For 16 s** (seas 4 and 2 recorded again to the beach with `REC_WIDE=on REC_FOR=16`; 48 rides an arm; `cycles.py`):

| | today | `H1` | `H1k` |
| --- | --- | --- | --- |
| median time up, s | 4.7 | 7.7 | 9.5 |
| up at 8, 12 and 16 s | 4, 1, 1 | 23, 17, 5 | 25, 22, 5 |
| rides with a second drop, a third | 7, 0 | 24, 4 | 26, 8 |
| median top speed of the first, second and third drop, m/s | 10.6, 8.5, none | 10.9, 9.9, 9.0 | 10.9, 9.9, 10.3 |

Sea 4 is the easy one (medians 5.1, 14.1 and 13.9 s), sea 2 the hard one (4.1, 6.7 and 6.1 s).

**What fells him** (`falls.py`, falls after 2 s on the five seas). Today: 27 with the wave catching a slow board, 22 slowing on the flat, 20 fast in the turn. `H1`: 25,
9 and **none** in the turn. Half a second before the wave's arrival fells him the board does 3.4 m/s on an 18 degree face that closes at 3 m/s. On the
flat he loses about 2 m/s each second.

**Tried and closed:** asking for a lean square to the water's slope when the board is slow (seas 1 and 4, 36 rides an arm: 28 falls without it, 30 to 32 with).

**Run it:** `launch.py rec <seed>` (with `SEA_TAG`, and for long rides `REC_WIDE=on REC_FOR=16`), then `l2.sh <out> <seeds> <arms> <drives> <bundle>`; `slot.sh` waits for a free place
among the machine's eight. `SURFER_SCRATCH` is the folder with the surfer track's recorded seas.
