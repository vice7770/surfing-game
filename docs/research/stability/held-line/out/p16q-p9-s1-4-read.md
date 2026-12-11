# 3.9q phase 9's lines on `p9` (amendment Q; `tools/p9read.py`)

Seeds 1,2,3,4, Big, A0, 8 s. The start is not natural (Q.6): the board is turned onto the line in one step and the rider re-mounted plumb; in `hisway:hold` a hand that is not the rider's holds the board's yaw.

## The placement and the hand (Q.1)

- `hisway:band`: rides 23; placed 22; not placed for broken water 1 (brk [0.334], vfr [0.006]); k at the stand 35.7 (9.7-43.3) deg; aoc before 2.5 (2.2-3.3) m
  - |nose - A| over the standing `pt` rows from tS 0.25: p50 13.95, p90 36.70 deg (2669 rows)
- `hisway:hold`: rides 23; placed 22; not placed for broken water 1 (brk [0.334], vfr [0.006]); k at the stand 35.7 (9.7-43.3) deg; aoc before 2.5 (2.2-3.3) m
  - |nose - A| over the standing `pt` rows from tS 0.25: p50 3.25, p90 11.90 deg (1535 rows); the hand at its rate limit on 19.5 % of them; its torque on the board alone p50 10.8, p90 29.9 N m; VALID: NO (Q.1: p90 5 deg or less)

## The dose (Q.3)

| arm | placed | on the line at tS 1 | tS 2 | tS 4 | tS 6 | of those standing at tS 1 / 2 / 4 / 6 | dose (half at tS 2) |
|---|---|---|---|---|---|---|---|
| `hisway:band` | 22 | 12 (0.55) | 1 (0.05) | 0 (0.00) | 0 (0.00) | 12/21 / 1/8 / 0/2 / 0/2 | not met |
| `hisway:hold` | 22 | 11 (0.50) | 1 (0.05) | 0 (0.00) | 0 (0.00) | 11/17 / 1/3 / 0/0 / 0/0 | not met |

## The lines (Q.4)

| script | rides | balance falls by 8 s | O1 at 6 m/s or more | O2 stalls | other causes | falls within 2 s | first drop under 6: dropped / fell first / stood 8 s / never at 6 | O3, s | vW at tS 3 (n) | at tS 5 | at tS 8 | time on the band, s | speed gained there, m/s |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `hisway` | 23 | 19 | 0 | 19 | 0 | 3 | 20 / 0 / 0 / 3 | 5.15 (4.80-5.55) | 9.97 (9.26-10.50) (20) | 6.31 (5.60-7.06) (19) | 2.61 (2.01-3.26) (4) | 1.20 (0.78-1.33) | 3.71 (2.23-4.68) |
| `hisway:band` (placed) | 22 | 20 | 16 | 4 | 1 | 14 | 4 / 15 / 0 / 3 | 2.81 (1.00-5.03) | 9.78 (9.44-10.61) (3) | 6.78 (5.99-7.58) (2) | 3.27 (3.27-3.27) (1) | 1.52 (1.27-1.89) | 2.46 (1.58-4.09) |
| `hisway:band`, on the line at tS 2 | 1 | 1 | 1 | 0 | 0 | 0 | 0 / 1 / 0 / 0 | - | - (0) | - (0) | - (0) | 2.10 (2.10-2.10) | 2.36 (2.36-2.36) |
| `hisway`, the same waves as those | 1 | 0 | 0 | 0 | 0 | 0 | 1 / 0 / 0 / 0 | 6.75 (6.75-6.75) | 8.84 (8.84-8.84) (1) | 9.28 (9.28-9.28) (1) | 2.98 (2.98-2.98) (1) | 1.03 (1.03-1.03) | 1.93 (1.93-1.93) |
| `hisway:hold` (placed) | 22 | 21 | 19 | 2 | 1 | 19 | 2 / 17 / 0 / 3 | 0.95 (0.93-0.97) | - (0) | - (0) | - (0) | 1.29 (0.92-1.54) | 1.98 (1.28-2.33) |
| `hisway:hold`, on the line at tS 2 | 1 | 1 | 1 | 0 | 0 | 0 | 0 / 1 / 0 / 0 | - | - (0) | - (0) | - (0) | 2.25 (2.25-2.25) | 2.34 (2.34-2.34) |
| `hisway`, the same waves as those | 1 | 0 | 0 | 0 | 0 | 0 | 1 / 0 / 0 / 0 | 5.67 (5.67-5.67) | 10.38 (10.38-10.38) (1) | 7.17 (7.17-7.17) (1) | 1.31 (1.31-1.31) (1) | 2.12 (2.12-2.12) | 5.54 (5.54-5.54) |

- `hisway:band`: O3 paired (arm - his way, both drop): all placed -1.60 (-4.15-1.05) s (n 4); on the line at tS 2: - s (n 0)
- `hisway:hold`: O3 paired (arm - his way, both drop): all placed -4.23 (-4.28--4.18) s (n 2); on the line at tS 2: - s (n 0)

## Q1, the call (Q.4), per dosed arm

- `hisway:band`: the dose is not met (1 of 22 on the line at tS 2); no call.
- `hisway:hold`: the dose is not met (1 of 22 on the line at tS 2); no call.

## The fast falls by turn phase, and the falls in the first 2 s (Q.4)

- `hisway:band`: fast falls 17: along 17, down 0, held 0; inside 15, outside 2, upright 0; at tS 1.65 (1.40-2.12) s, 9.00 (8.11-9.58) m/s; the shift at the fall: [(0, 12), (10, 5)]
  - in the first 2 s: 14 (['balance', 'lost board']); along 12, down 2, held 0; at 1.49 (1.36-1.67) s, 8.30 (7.45-9.30) m/s
- `hisway:hold`: fast falls 19: along 18, down 1, held 0; inside 0, outside 19, upright 0; at tS 1.37 (1.23-1.73) s, 7.96 (7.58-8.39) m/s; the shift at the fall: [(0, 19)]
  - in the first 2 s: 19 (['balance', 'lost board']); along 18, down 1, held 0; at 1.27 (0.98-1.45) s, 7.95 (7.41-8.32) m/s
- `hisway`: fast falls 0 (no steer); in the first 2 s 3

## Agility: the nose from the wave's travel (p50 of those standing; placed arms toward dir, `hisway` unsigned)

| script | tS 0.5 | 1 | 1.5 | 2 | 3 | 25 deg or more at tS 1.5 |
|---|---|---|---|---|---|---|
| `hisway` | 2.1 (23) | 1.8 (22) | 1.6 (22) | 1.2 (20) | 3.6 (20) | 2 of 22 |
| `hisway:band` | 38.0 (22) | 27.6 (21) | 19.2 (15) | 15.6 (8) | 17.0 (3) | 5 of 15 |
| `hisway:hold` | 40.1 (22) | 37.0 (17) | 22.5 (7) | 23.9 (3) | - (0) | 3 of 7 |

## Over time (p50 of those standing): vW, m/s; m ahead of the crest

| script | tS 0.5 | 1 | 1.5 | 2 | 3 | 4 | 5 | 6 | 8 |
|---|---|---|---|---|---|---|---|---|---|
| `hisway` | 6.82; 3.6 (23) | 8.97; 5.1 (22) | 10.35; 7.2 (22) | 10.86; 9.6 (20) | 9.97; 12.6 (20) | 8.22; 14.6 (20) | 6.31; 15.5 (19) | 4.41; 13.6 (18) | 2.61; 8.8 (4) |
| `hisway:band` | 5.22; 2.7 (22) | 7.31; 3.2 (21) | 7.69; 4.0 (15) | 9.28; 5.2 (8) | 9.78; 9.5 (3) | 8.61; 12.2 (2) | 6.78; 12.1 (2) | 4.92; 10.0 (2) | 3.27; 7.2 (1) |
| `hisway:hold` | 5.16; 2.7 (22) | 6.73; 2.8 (17) | 7.07; 3.2 (7) | 7.28; 3.7 (3) | -; - (0) | -; - (0) | -; - (0) | -; - (0) | -; - (0) |

