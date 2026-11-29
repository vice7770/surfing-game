# 3.6r search, stage `A2:Compress`

*2049 evaluations (every candidate of the stage's list and every step of its coordinate searches); 0 pass every check at every point of the stage.*

## Candidates passing each check at every point of the stage

| c1a | c1b | c2 | c3l | c3h | c3w | c4a | c4t | c4f |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | 2048 | 2049 | 418 | 874 | 2049 | 1251 | 1259 | 901 |

## The best 12 by the merit

| # | family | merit (at) | least ζ 1a / 1b / 2 | fails (points failing) | noise × | LQR × |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | coord (coord 326) | -1.085 (Compress 8 z1a) | 0.146 / 0.531 / 0.665 | c1a, c3h, c3l (4) | 8, 5.28, 0.495, 0.248, 1.9, 2.7, 0.707, 1.27, 1.18, 0.643, 0.507, 0.659, 2.15, 2.33 | — |
| 2 | coord (coord 353) | -1.085 (Compress 8 z1a) | 0.146 / 0.531 / 0.656 | c1a, c3h, c3l (4) | 8, 5.28, 0.495, 0.248, 1.9, 2.7, 0.595, 1.27, 1.18, 0.643, 0.507, 0.659, 2.15, 2.33 | — |
| 3 | coord (coord 379) | -1.085 (Compress 8 z1a) | 0.146 / 0.531 / 0.665 | c1a, c3h, c3l (4) | 8, 5.28, 0.495, 0.248, 1.9, 2.7, 0.707, 1.27, 1.18, 0.643, 0.507, 0.659, 2.15, 2.33 | — |
| 4 | coord (coord 380) | -1.085 (Compress 8 z1a) | 0.146 / 0.531 / 0.665 | c1a, c3h, c3l (4) | 8, 5.28, 0.495, 0.248, 1.9, 2.7, 0.5, 1.27, 1.18, 0.643, 0.507, 0.659, 2.15, 2.33 | — |
| 5 | coord (coord 272) | -1.085 (Compress 8 z1a) | 0.146 / 0.531 / 0.660 | c1a, c3h, c3l (4) | 8, 5.28, 0.495, 0.248, 1.9, 2.7, 1, 1.27, 1.18, 0.643, 0.507, 0.659, 2.15, 2.33 | — |
| 6 | coord (coord 299) | -1.085 (Compress 8 z1a) | 0.146 / 0.531 / 0.675 | c1a, c3h, c3l (4) | 8, 5.28, 0.495, 0.248, 1.9, 2.7, 0.841, 1.27, 1.18, 0.643, 0.507, 0.659, 2.15, 2.33 | — |
| 7 | coord (coord 325) | -1.085 (Compress 8 z1a) | 0.146 / 0.531 / 0.660 | c1a, c3h, c3l (4) | 8, 5.28, 0.495, 0.248, 1.9, 2.7, 1, 1.27, 1.18, 0.643, 0.507, 0.659, 2.15, 2.33 | — |
| 8 | coord (coord 352) | -1.085 (Compress 8 z1a) | 0.146 / 0.531 / 0.675 | c1a, c3h, c3l (4) | 8, 5.28, 0.495, 0.248, 1.9, 2.7, 0.841, 1.27, 1.18, 0.643, 0.507, 0.659, 2.15, 2.33 | — |
| 9 | coord (coord 262) | -1.086 (Compress 9.5 z1a) | 0.146 / 0.531 / 0.667 | c1a, c3h, c3l (4) | 8, 5.28, 0.495, 0.248, 1.9, 2.7, 1.19, 1.27, 1.18, 0.643, 0.507, 0.659, 2.15, 2.33 | — |
| 10 | coord (coord 298) | -1.086 (Compress 9.5 z1a) | 0.146 / 0.531 / 0.667 | c1a, c3h, c3l (4) | 8, 5.28, 0.495, 0.248, 1.9, 2.7, 1.19, 1.27, 1.18, 0.643, 0.507, 0.659, 2.15, 2.33 | — |
| 11 | coord (coord 255) | -1.087 (Compress 8 z1a) | 0.146 / 0.531 / 0.677 | c1a, c3h, c3l (4) | 8, 6.28, 0.495, 0.248, 1.9, 2.7, 1.19, 1.27, 1.18, 0.643, 0.507, 0.659, 2.15, 2.33 | — |
| 12 | coord (coord 288) | -1.087 (Compress 8 z1a) | 0.146 / 0.531 / 0.659 | c1a, c3h, c3l (4) | 8, 6.28, 0.495, 0.248, 1.9, 2.7, 1, 1.27, 1.18, 0.643, 0.507, 0.659, 2.15, 2.33 | — |

## The most robust on R1 at rail 0 (the largest least ζ over check 1a's points), any checks

| # | family | least ζ 1a | merit (at) | least ζ 1b / 2 | fails (points failing) | noise × | LQR × |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | coord (coord 57) | 0.160 | -5.000 (Compress 6 feet4) | 0.531 / 0.660 | c1a, c3h, c3l, c4f (4) | 1, 1, 2, 0.25, 1, 2, 0.25, 1, 2, 1, 1, 1, 4, 1 | — |
| 2 | coord (coord 85) | 0.160 | -5.000 (Compress 6 feet4) | 0.531 / 0.668 | c1a, c3h, c3l, c4f (4) | 1, 1, 2, 0.25, 1, 2, 0.125, 0.5, 2, 1, 1, 0.5, 4, 1 | — |
| 3 | coord (coord 112) | 0.160 | -5.000 (Compress 6 feet4) | 0.531 / 0.679 | c1a, c3h, c3l, c4f (4) | 1, 1, 2, 0.25, 1, 2, 0.125, 0.25, 2, 1, 1, 0.25, 4, 1 | — |
| 4 | coord (coord 139) | 0.160 | -5.000 (Compress 6 feet4) | 0.531 / 0.677 | c1a, c3h, c3l, c4f (4) | 1, 1, 2, 0.25, 1, 2, 0.125, 0.125, 2, 1, 1, 0.125, 4, 1 | — |
| 5 | draw (419) | 0.157 | -11.000 (Compress 6 feet4) | 0.531 / 0.659 | c1a, c3h, c3l, c4f (3) | 7.27, 3.6, 2.69, 0.253, 7.57, 1.87, 1.01, 0.821, 2.93, 0.169, 0.45, 0.139, 3.72, 0.313 | — |
| 6 | draw (160) | 0.151 | -9.000 (Compress 6 feet4) | 0.531 / 0.656 | c1a, c3h, c3l, c4f (3) | 2.05, 0.277, 7.13, 0.51, 0.522, 1.49, 0.416, 0.14, 0.171, 2.31, 0.279, 0.679, 1.6, 0.636 | — |
| 7 | coord (coord 164) | 0.146 | -3.000 (Compress 6 feet4) | 0.531 / 0.678 | c1a, c3h, c3l, c4f (4) | 1, 1, 1.41, 0.25, 1, 2, 0.125, 0.125, 2, 1, 1, 0.125, 4, 1 | — |
| 8 | coord (coord 255) | 0.146 | -1.087 (Compress 8 z1a) | 0.531 / 0.677 | c1a, c3h, c3l (4) | 8, 6.28, 0.495, 0.248, 1.9, 2.7, 1.19, 1.27, 1.18, 0.643, 0.507, 0.659, 2.15, 2.33 | — |

## The best of each family by the merit

| family | evaluated | passing | best merit (at) | its fails |
| --- | --- | --- | --- | --- |
| control (today's values) | 1 | 0 | -4.633 (Compress 9.5 z1a) | c1a |
| axis | 84 | 0 | -2.000 (Compress 6 feet4) | c1a, c3l, c4f |
| process ×c | 6 | 0 | -35.000 (Compress 9.5 twist4) | c1a, c4a, c4f, c4t |
| senses ×c | 6 | 0 | -3.590 (Compress 9.5 z1a) | c1a, c3h, c3l, c4f |
| bias ×c | 6 | 0 | -3.137 (Compress 8 z1a) | c1a, c3l, c4f |
| process ×c, senses ×1/c | 6 | 0 | -3.725 (Compress 9.5 z1a) | c1a, c3h, c3l, c4f |
| draw | 1000 | 0 | -1.555 (Compress 8 z1a) | c1a, c3h, c3l |
| coord | 940 | 0 | -1.085 (Compress 8 z1a) | c1a, c3h, c3l |
