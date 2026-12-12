# The slide a leaning body can stand on, by lean and speed (3.9s phase 1; a sketch, not the game)

A body in balance takes from the water the side force its lean needs and no more. The hull gives its measured share of W tan(rail) (`p1-sideforce.md` §2), and the ankle keeps the rail within about 18° of the body's lean (its spring, 800 N m/rad, and its rest's range, 0.25 rad). So the fins can give at most what is left with the rail as far behind as it goes: the second column, at 5.0 and at 9.4 m/s. Asked for more, the body is thrown to the outside. The other columns turn that into the largest slip the tail can be stepped out to, opening it from nothing, by the game's own fin law; in brackets the path's turn there (°/s) and the speed lost for each 10° of path (m/s).

| lean ° | the fins' most a body stands on (weights), at 5.0 / 9.4 m/s | 5 m/s | 6 m/s | 7 m/s | 8 m/s | 9.4 m/s | 10.3 m/s |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 20 | 0.26 / 0.25 | 34° (13; 3.0) | 10° (26; 0.8) | 8° (23; 0.9) | 6° (20; 1.0) | 4° (18; 1.2) | 3° (16; 1.3) |
| 30 | 0.29 / 0.27 | 38° (21; 2.3) | 12° (38; 0.7) | 8° (34; 0.7) | 6° (30; 0.7) | 4° (26; 0.8) | 4° (24; 0.9) |
| 40 | 0.41 / 0.35 | 50° (24; 2.9) | 36° (34; 1.9) | 12° (51; 0.6) | 8° (45; 0.6) | 6° (39; 0.6) | 4° (36; 0.7) |
| 45 | 0.50 / 0.43 | 60° (18; 4.7) | 43° (36; 2.2) | 32° (43; 1.6) | 10° (56; 0.5) | 7° (48; 0.6) | 6° (44; 0.6) |
| 50 | 0.62 / 0.57 | 79° (the path all but stops turning) | 52° (33; 3.0) | 39° (45; 2.0) | 30° (49; 1.6) | 10° (58; 0.5) | 8° (54; 0.6) |
| 60 | 1.02 / 0.98 | any | any | 61° (33; 4.6) | 48° (49; 2.9) | 37° (56; 2.3) | 32° (58; 2.1) |

**The fins' side force by slip** (weights; `p1-finlaw.md`), for reading the table: the stall is at 18°.

| speed m/s | 5° | 10° | 16° | 20° | 25° | 30° | 45° | 60° |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 5 | 0.09 | 0.17 | 0.21 | 0.19 | 0.18 | 0.21 | 0.35 | 0.50 |
| 6 | 0.12 | 0.24 | 0.31 | 0.28 | 0.26 | 0.31 | 0.51 | 0.71 |
| 7 | 0.17 | 0.33 | 0.42 | 0.38 | 0.36 | 0.42 | 0.69 | 0.97 |
| 8 | 0.22 | 0.43 | 0.55 | 0.50 | 0.47 | 0.55 | 0.90 | 1.27 |
| 9.4 | 0.30 | 0.59 | 0.75 | 0.69 | 0.65 | 0.75 | 1.24 | 1.75 |
| 10.3 | 0.36 | 0.71 | 0.90 | 0.82 | 0.78 | 0.91 | 1.49 | 2.10 |

**The carve beside it** (no slip, the rail where the body's balance puts it): the path's turn (°/s) and the speed lost for each 10° of path (m/s), by the lean.

| speed m/s | lean 30° | lean 40° | lean 45° | lean 50° |
| --- | --- | --- | --- | --- |
| 5 | 45; 0.4 | 74; 0.2 | 89; 0.2 | 108; 0.2 |
| 7 | 33; 0.6 | 53; 0.3 | 66; 0.3 | 81; 0.2 |
| 9.4 | 24; 0.8 | 40; 0.5 | 49; 0.4 | 61; 0.3 |
| 10.3 | 22; 0.9 | 36; 0.6 | 45; 0.4 | 55; 0.4 |

**A slide at a slip given** (the body leaning the stick's full 50°, in balance or not): the path's turn (°/s) and the speed lost for each 10° of path (m/s).

| speed m/s | 16° | 30° | 45° | 60° | 75° |
| --- | --- | --- | --- | --- | --- |
| 5 | 104; 0.4 | 85; 0.8 | 58; 1.5 | 29; 3.5 | 3; 35.9 |
| 7 | 75; 0.6 | 58; 1.3 | 42; 2.5 | 29; 4.8 | 9; 17.6 |
| 9.4 | 67; 0.7 | 50; 1.9 | 48; 3.3 | 36; 6.0 | 15; 16.9 |
