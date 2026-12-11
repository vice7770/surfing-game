# 3.9q phase 9's lines on `p11x2` (amendment Q; `tools/p9read.py`)

Seeds 1,2,3,4,5,6,7,8, Big, A0, 8 s. The start is not natural (Q.6): the board is turned onto the line in one step and the rider re-mounted plumb; in `hisway:hold` a hand that is not the rider's holds the board's yaw.

## The placement and the hand (Q.1)

- `hisway:band`: rides 29; placed 26; not placed for broken water 3 (brk [0.194, 0.123, 0.181], vfr [0.674, 0.9, 0.9]); k at the stand 23.1 (0.0-42.1) deg; aoc before 2.6 (1.8-3.4) m
  - |nose - A| over the standing `pt` rows from tS 0.25: p50 16.30, p90 40.33 deg (4715 rows)
- `hisway:hold`: rides 29; placed 26; not placed for broken water 3 (brk [0.194, 0.123, 0.181], vfr [0.674, 0.9, 0.9]); k at the stand 23.1 (0.0-42.1) deg; aoc before 2.6 (1.8-3.4) m
  - |nose - A| over the standing `pt` rows from tS 0.25: p50 3.57, p90 10.64 deg (1500 rows); the hand at its rate limit on 19.4 % of them; its torque on the board alone p50 11.4, p90 26.8 N m; VALID: NO (Q.1: p90 5 deg or less)

## The dose (Q.3)

| arm | placed | on the line at tS 1 | tS 2 | tS 4 | tS 6 | of those standing at tS 1 / 2 / 4 / 6 | dose (half at tS 2) |
|---|---|---|---|---|---|---|---|
| `hisway:band` | 26 | 10 (0.38) | 1 (0.04) | 0 (0.00) | 0 (0.00) | 10/20 / 1/13 / 0/8 / 0/7 | not met |
| `hisway:hold` | 26 | 9 (0.35) | 0 (0.00) | 0 (0.00) | 0 (0.00) | 9/18 / 0/3 / 0/0 / 0/0 | not met |

## The lines (Q.4)

| script | rides | balance falls by 8 s | O1 at 6 m/s or more | O2 stalls | other causes | falls within 2 s | first drop under 6: dropped / fell first / stood 8 s / never at 6 | O3, s | vW at tS 3 (n) | at tS 5 | at tS 8 | time on the band, s | speed gained there, m/s |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `hisway` | 29 | 26 | 0 | 26 | 2 | 9 | 20 / 0 / 0 / 9 | 4.85 (4.02-5.12) | 9.77 (8.39-10.43) (20) | 5.81 (5.42-6.27) (18) | 1.26 (1.05-1.48) (2) | 1.20 (0.73-1.48) | 3.55 (0.00-4.93) |
| `hisway:band` (placed) | 26 | 24 | 12 | 12 | 1 | 13 | 8 / 10 / 1 / 7 | 5.19 (4.76-5.48) | 10.09 (8.86-10.85) (9) | 6.74 (5.97-6.92) (8) | 6.67 (6.67-6.67) (1) | 1.75 (0.72-2.18) | 2.34 (0.67-4.08) |
| `hisway:band`, on the line at tS 2 | 1 | 1 | 1 | 0 | 0 | 0 | 0 / 1 / 0 / 0 | - | 8.86 (8.86-8.86) (1) | - (0) | - (0) | 2.22 (2.22-2.22) | 2.16 (2.16-2.16) |
| `hisway`, the same waves as those | 1 | 0 | 0 | 0 | 0 | 0 | 1 / 0 / 0 / 0 | 6.57 (6.57-6.57) | 8.44 (8.44-8.44) (1) | 9.04 (9.04-9.04) (1) | 1.69 (1.69-1.69) (1) | 1.20 (1.20-1.20) | 1.61 (1.61-1.61) |
| `hisway:hold` (placed) | 26 | 26 | 21 | 5 | 0 | 23 | 3 / 17 / 0 / 6 | 1.02 (0.96-1.24) | - (0) | - (0) | - (0) | 1.04 (0.87-1.24) | 1.32 (0.71-1.83) |
| `hisway:hold`, on the line at tS 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 / 0 / 0 / 0 | - | - (0) | - (0) | - (0) | - | - |
| `hisway`, the same waves as those | 0 | 0 | 0 | 0 | 0 | 0 | 0 / 0 / 0 / 0 | - | - (0) | - (0) | - (0) | - | - |

- `hisway:band`: O3 paired (arm - his way, both drop): all placed 0.27 (0.07-0.92) s (n 8); on the line at tS 2: - s (n 0)
- `hisway:hold`: O3 paired (arm - his way, both drop): all placed -4.07 (-4.17--1.81) s (n 3); on the line at tS 2: - s (n 0)

## Q1, the call (Q.4), per dosed arm

- `hisway:band`: the dose is not met (1 of 26 on the line at tS 2); no call.
- `hisway:hold`: the dose is not met (0 of 26 on the line at tS 2); no call.

## The fast falls by turn phase, and the falls in the first 2 s (Q.4)

- `hisway:band`: fast falls 12: along 12, down 0, held 0; inside 10, outside 1, upright 1; at tS 1.62 (1.24-2.32) s, 8.31 (7.80-10.21) m/s; the shift at the fall: [(0, 6), (10, 6)]
  - in the first 2 s: 13 (['balance']); along 13, down 0, held 0; at 1.27 (0.80-1.48) s, 7.48 (2.07-8.04) m/s
- `hisway:hold`: fast falls 21: along 18, down 2, held 1; inside 3, outside 17, upright 1; at tS 1.13 (1.00-1.70) s, 7.47 (7.04-8.30) m/s; the shift at the fall: [(0, 20), (10, 1)]
  - in the first 2 s: 23 (['balance']); along 19, down 3, held 1; at 1.07 (0.89-1.31) s, 7.07 (6.14-7.90) m/s
- `hisway`: fast falls 0 (no steer); in the first 2 s 9

## Agility: the nose from the wave's travel (p50 of those standing; placed arms toward dir, `hisway` unsigned)

| script | tS 0.5 | 1 | 1.5 | 2 | 3 | 25 deg or more at tS 1.5 |
|---|---|---|---|---|---|---|
| `hisway` | 4.6 (28) | 3.0 (25) | 1.6 (21) | 2.4 (20) | 2.7 (20) | 1 of 21 |
| `hisway:band` | 23.0 (24) | 21.8 (20) | 14.0 (16) | 3.3 (13) | 27.9 (9) | 3 of 16 |
| `hisway:hold` | 28.4 (24) | 25.1 (18) | 12.7 (7) | 16.5 (3) | - (0) | 0 of 7 |

## Over time (p50 of those standing): vW, m/s; m ahead of the crest

| script | tS 0.5 | 1 | 1.5 | 2 | 3 | 4 | 5 | 6 | 8 |
|---|---|---|---|---|---|---|---|---|---|
| `hisway` | 5.51; 3.5 (28) | 7.70; 4.4 (25) | 9.49; 6.4 (21) | 10.37; 8.4 (20) | 9.77; 11.5 (20) | 8.22; 13.6 (20) | 5.81; 13.1 (18) | 3.58; 11.3 (16) | 1.26; 5.9 (2) |
| `hisway:band` | 4.17; 2.6 (24) | 6.38; 2.9 (20) | 7.57; 4.0 (16) | 9.03; 5.5 (13) | 10.09; 8.6 (9) | 8.40; 10.9 (8) | 6.74; 11.6 (8) | 4.86; 8.6 (7) | 6.67; 6.6 (1) |
| `hisway:hold` | 4.29; 2.6 (24) | 6.38; 2.9 (18) | 6.98; 3.3 (7) | 8.32; 4.2 (3) | -; - (0) | -; - (0) | -; - (0) | -; - (0) | -; - (0) |

