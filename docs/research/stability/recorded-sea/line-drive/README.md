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

**Five seas nobody had used** (6 to 10, 26 waves, 104 rides an arm). The design and the drive were fixed before them.

| | today | `H1` | `H1k` |
| --- | --- | --- | --- |
| still up after 8 s | 10 | 37 | 40 |
| speed back | 15 | 32 | 32 |
| fall before 2 s | 35 | 30 | 30 |
| fall from 2 to 8 s | 59 | 37 | 34 |
| mean speed from 5 to 8 s, a fall counted as 0, m/s | 1.27 | 2.94 | 3.10 |

Seven of the 26 waves throw today's rider within 2 s with every drive: that is the stand. On the others, 24 of 38 rides to the right last with `H1` and 13 of 38
to the left (today 3 and 7).

**The slow, caught board: it is the speed, not the balance.** Five of `H1`'s falls read step by step (`slow.py`): he goes over toward the wave, board and body
together, with the board at 2.5 to 3.2 m/s on a 17 to 21 degree face. Under 3 m/s through the water the game asks for no lean at all until the board does 4 again
(`AttachedRider.prepareBank`, the planing gate), and 58 of `H1`'s 80 falls after 2 s on the ten seas come with that gate shut (`gate.py`). But keeping the
lean asked changes nothing (`&askCap=4.5`, the same radius and no gate; seas 1 to 5, 120 rides, `cmp.py`): 43 falls from 2 to 8 s with and without it, 49 rides last
with and without it, 91 of the 120 end within 0.02 s of each other. With `&askCap=9`, 44 falls and 48 last. The owner's ruling of 2026-12-04 stands: a fall under about
3.5 to 4 m/s is physics. What is left is that he gets that slow.

**Turning sooner shows no gain** (`early.py`, `H1`, ten seas, the 158 rides of 2.5 s or more, in quarters by when the path first points 35 degrees along the wave): 38, 62,
64 and 54 % last 8 s. Not a controlled test: the drive decides when he turns.

**The steep wave does not help him yet** (`?canyonPocket=on` at 20f9e327c, seas 4 and 2 recorded again for 16 s, the same 48 rides an arm):

| | today, plain | steep | `H1`, plain | steep | `H1k`, plain | steep |
| --- | --- | --- | --- | --- | --- | --- |
| median time up, s | 4.7 | 4.3 | 7.7 | 7.4 | 9.5 | 7.4 |
| up at 8 s | 4 | 5 | 23 | 20 | 25 | 23 |
| rides with a second drop | 7 | 7 | 24 | 23 | 26 | 22 |

Ride for ride with `H1`: 34 of the 48 end within a quarter second, 4 last longer, 10 shorter. The steep few metres are not where he rides (`crests.ts`, `foam.py`,
the foam read from the recorded water on his own crest, `H1` on the steep wave):

| after the stand | 4 s | 5 s | 6 s | 8 s | 10 s |
| --- | --- | --- | --- | --- | --- |
| foam on his crest, on the side he comes from | 63 % | 76 % | 77 % | 100 % | 100 % |
| its nearest edge, median | 5 m | 9 m | 20 m | 18 m | 17 m |
| within 8 m of him | 35 % | 32 % | 27 % | 35 % | 37 % |
| the steepest 2 m of face at his place | 19° | 19° | 18° | 18° | 17° |

He goes along the wave at 5.5 m/s from 3 to 6 s and 4.0 from 6 to 10 (`along.py`, medians; 4.7 over the whole, quartiles 4.0 and 5.3). The foam is held to 3.8, so it falls behind. The wave's
builder has that number now: the foam is to run at about 5 m/s.

**The same switch in the game** (`?waterPicture`, `claude/water-picture` 3f49688b). `port.json`'s arms against the bench's policies, seas 2, 4 and 10: 68 rides an arm, the same in every saved number
(`same.py`); switched off, sea 4's 16 rides are today's.

**In the real game** (the film tool with `film/film-tool.patch` on `claude/canyon-pocket` 2e0b4ff8, the bench's sea by its seed, `film/sea4.json`; seed 4, Big, the owner's address, to the right, at most 50° along the wave, Compress held from 0.2 s):

| wave | today | `waterPicture=on` |
| --- | --- | --- |
| 1 | falls after 5.9 s | up at 14.0 s, when the film ends; a second drop, 20 to 34 km/h |
| 8 | falls after 6.4 s | up at 14.0 s; a second drop, 24 to 38 km/h |
| 11 | falls after 6.7 s | up at 12.1 s, where the film was cut |

Wave 3 was left out: it starts before wave 1's film ends. The lowest balance reserve after the first half second is 0.37 and 0.38 on waves 1 and 8, where today it runs to nothing. The page's rides are not
the bench's step for step, but they go the same way. The owner has the film of waves 1 and 8.

**Tried and closed:** asking for a lean square to the water's slope when the board is slow (seas 1 and 4, 36 rides an arm: 28 falls without it, 30 to 32 with).

**Run it:** `launch.py rec <seed>` (with `SEA_TAG`, and for long rides `REC_WIDE=on REC_FOR=16`), then `l2.sh <out> <seeds> <arms> <drives> <bundle>`; `slot.sh` waits for a free place
among the machine's eight. `SURFER_SCRATCH` is the folder with the surfer track's recorded seas. `launch_live.py` rides a switch of the game on a sea as it is stepped, also at Practice and Medium.
