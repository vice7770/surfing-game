# 3.9q phase 9: the held line re-dosed (amendment Q; `tools/p9read.py`)

Seeds 1,2,3,4,5,6,7,8, Big, A0, 8 s. The start is not natural (Q.6): the board is turned onto the line in one step and the rider re-mounted plumb; in `hisway:hold` a hand that is not the rider's holds the board's yaw.

## The placement and the hand (Q.1)

- `hisway:band`: rides 40; placed 37; not placed for broken water 3 (brk [0.334, 0.136, 0.31], vfr [0.006, 0.9, 0.028]); k at the stand 39.6 (14.7-47.9) deg; aoc before 2.9 (2.3-3.4) m
  - |nose - A| over the standing `pt` rows from tS 0.25: p50 14.20, p90 38.01 deg (4851 rows)
- `hisway:hold`: rides 40; placed 37; not placed for broken water 3 (brk [0.334, 0.136, 0.31], vfr [0.006, 0.9, 0.028]); k at the stand 39.6 (14.7-47.9) deg; aoc before 2.9 (2.3-3.4) m
  - |nose - A| over the standing `pt` rows from tS 0.25: p50 3.40, p90 11.74 deg (2457 rows); the hand at its rate limit on 21.0 % of them; its torque on the board alone p50 11.7, p90 30.7 N m; VALID: NO (Q.1: p90 5 deg or less)

## The dose (Q.3)

| arm | placed | on the line at tS 1 | tS 2 | tS 4 | tS 6 | of those standing at tS 1 / 2 / 4 / 6 | dose (half at tS 2) |
|---|---|---|---|---|---|---|---|
| `hisway:band` | 37 | 22 (0.59) | 2 (0.05) | 0 (0.00) | 0 (0.00) | 22/36 / 2/12 / 0/5 / 0/5 | not met |
| `hisway:hold` | 37 | 19 (0.51) | 1 (0.03) | 0 (0.00) | 0 (0.00) | 19/27 / 1/3 / 0/0 / 0/0 | not met |

## The lines (Q.4)

| script | rides | balance falls by 8 s | O1 at 6 m/s or more | O2 stalls | other causes | falls within 2 s | first drop under 6: dropped / fell first / stood 8 s / never at 6 | O3, s | vW at tS 3 (n) | at tS 5 | at tS 8 | time on the band, s | speed gained there, m/s |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `hisway` | 40 | 33 | 0 | 33 | 1 | 4 | 36 / 0 / 0 / 4 | 4.98 (4.80-5.49) | 9.58 (8.79-10.39) (36) | 6.03 (5.60-6.95) (35) | 2.61 (1.72-3.83) (6) | 1.08 (0.75-1.38) | 3.70 (1.94-4.49) |
| `hisway:band` (placed) | 37 | 34 | 26 | 8 | 2 | 25 | 9 / 25 / 0 / 3 | 4.58 (1.03-5.68) | 9.82 (9.73-10.83) (6) | 7.17 (6.48-7.92) (5) | 3.27 (3.27-3.27) (1) | 1.52 (1.25-1.93) | 2.52 (1.59-4.13) |
| `hisway:band`, on the line at tS 2 | 2 | 2 | 1 | 1 | 0 | 0 | 1 / 1 / 0 / 0 | 1.78 (1.78-1.78) | - (0) | - (0) | - (0) | 2.30 (2.20-2.40) | -0.52 (-1.96-0.92) |
| `hisway`, the same waves as those | 2 | 0 | 0 | 0 | 0 | 0 | 2 / 0 / 0 / 0 | 3.87 (2.42-5.31) | 7.63 (7.03-8.24) (2) | 10.21 (9.74-10.68) (2) | 4.45 (3.71-5.18) (2) | 1.22 (1.12-1.31) | 2.67 (2.30-3.04) |
| `hisway:hold` (placed) | 37 | 36 | 34 | 2 | 1 | 34 | 4 / 30 / 0 / 3 | 0.88 (0.85-0.93) | - (0) | - (0) | - (0) | 1.27 (0.95-1.57) | 1.89 (1.24-2.51) |
| `hisway:hold`, on the line at tS 2 | 1 | 1 | 1 | 0 | 0 | 0 | 0 / 1 / 0 / 0 | - | - (0) | - (0) | - (0) | 2.25 (2.25-2.25) | 2.34 (2.34-2.34) |
| `hisway`, the same waves as those | 1 | 0 | 0 | 0 | 0 | 0 | 1 / 0 / 0 / 0 | 5.67 (5.67-5.67) | 10.38 (10.38-10.38) (1) | 7.17 (7.17-7.17) (1) | 1.31 (1.31-1.31) (1) | 2.12 (2.12-2.12) | 5.54 (5.54-5.54) |

- `hisway:band`: O3 paired (arm - his way, both drop): all placed 0.73 (-4.10-0.80) s (n 9); on the line at tS 2: 0.80 (0.80-0.80) s (n 1)
- `hisway:hold`: O3 paired (arm - his way, both drop): all placed -4.14 (-4.20--4.13) s (n 4); on the line at tS 2: - s (n 0)

## Q1, the call (Q.4), per dosed arm

- `hisway:band`: the dose is not met (2 of 37 on the line at tS 2); no call.
- `hisway:hold`: the dose is not met (1 of 37 on the line at tS 2); no call.

## The fast falls by turn phase, and the falls in the first 2 s (Q.4)

- `hisway:band`: fast falls 28: along 28, down 0, held 0; inside 23, outside 5, upright 0; at tS 1.51 (1.34-1.88) s, 8.91 (8.11-9.53) m/s; the shift at the fall: [(0, 22), (10, 6)]
  - in the first 2 s: 25 (['balance', 'lost board']); along 23, down 2, held 0; at 1.47 (1.25-1.65) s, 8.67 (7.74-9.40) m/s
- `hisway:hold`: fast falls 34: along 33, down 1, held 0; inside 0, outside 34, upright 0; at tS 1.37 (1.00-1.58) s, 8.04 (7.65-8.42) m/s; the shift at the fall: [(0, 34)]
  - in the first 2 s: 34 (['balance', 'lost board']); along 33, down 1, held 0; at 1.26 (0.97-1.53) s, 8.00 (7.63-8.32) m/s
- `hisway`: fast falls 0 (no steer); in the first 2 s 4

## Agility: the nose from the wave's travel (p50 of those standing; placed arms toward dir, `hisway` unsigned)

| script | tS 0.5 | 1 | 1.5 | 2 | 3 | 25 deg or more at tS 1.5 |
|---|---|---|---|---|---|---|
| `hisway` | 1.9 (40) | 1.9 (39) | 1.6 (38) | 2.2 (36) | 3.6 (36) | 2 of 38 |
| `hisway:band` | 42.5 (37) | 27.3 (36) | 19.2 (24) | 15.6 (12) | 17.3 (6) | 8 of 24 |
| `hisway:hold` | 44.2 (37) | 35.5 (27) | 25.2 (12) | 23.9 (3) | - (0) | 6 of 12 |

## Over time (p50 of those standing): vW, m/s; m ahead of the crest

| script | tS 0.5 | 1 | 1.5 | 2 | 3 | 4 | 5 | 6 | 8 |
|---|---|---|---|---|---|---|---|---|---|
| `hisway` | 7.04; 4.0 (40) | 8.97; 5.5 (39) | 10.46; 7.5 (38) | 10.73; 9.7 (36) | 9.58; 12.9 (36) | 8.01; 14.8 (36) | 6.03; 14.7 (35) | 4.41; 13.2 (30) | 2.61; 8.8 (6) |
| `hisway:band` | 5.45; 3.0 (37) | 7.53; 3.7 (36) | 7.97; 4.4 (24) | 9.14; 5.7 (12) | 9.82; 9.6 (6) | 8.58; 12.5 (5) | 7.17; 13.2 (5) | 5.26; 12.1 (5) | 3.27; 7.2 (1) |
| `hisway:hold` | 5.30; 3.0 (37) | 6.97; 3.2 (27) | 7.28; 3.3 (12) | 7.28; 3.7 (3) | -; - (0) | -; - (0) | -; - (0) | -; - (0) | -; - (0) |

