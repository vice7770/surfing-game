# 3.9q phase 9's lines on `p11x4` (amendment Q; `tools/p9read.py`)

Seeds 1,2,3,4,5,6,7,8, Big, A0, 8 s. The start is not natural (Q.6): the board is turned onto the line in one step and the rider re-mounted plumb; in `hisway:hold` a hand that is not the rider's holds the board's yaw.

## The placement and the hand (Q.1)

- `hisway:band`: rides 13; placed 13; not placed for broken water 0 (brk [], vfr []); k at the stand 38.6 (16.7-44.8) deg; aoc before 2.6 (2.4-3.3) m
  - |nose - A| over the standing `pt` rows from tS 0.25: p50 16.40, p90 37.02 deg (1829 rows)
- `hisway:hold`: rides 13; placed 13; not placed for broken water 0 (brk [], vfr []); k at the stand 38.6 (16.7-44.8) deg; aoc before 2.6 (2.4-3.3) m
  - |nose - A| over the standing `pt` rows from tS 0.25: p50 3.21, p90 6.99 deg (737 rows); the hand at its rate limit on 2.8 % of them; its torque on the board alone p50 12.6, p90 28.3 N m; VALID: NO (Q.1: p90 5 deg or less)

## The dose (Q.3)

| arm | placed | on the line at tS 1 | tS 2 | tS 4 | tS 6 | of those standing at tS 1 / 2 / 4 / 6 | dose (half at tS 2) |
|---|---|---|---|---|---|---|---|
| `hisway:band` | 13 | 6 (0.46) | 1 (0.08) | 0 (0.00) | 0 (0.00) | 6/12 / 1/6 / 0/2 / 0/1 | not met |
| `hisway:hold` | 13 | 6 (0.46) | 1 (0.08) | 0 (0.00) | 0 (0.00) | 6/9 / 1/1 / 0/0 / 0/0 | not met |

## The lines (Q.4)

| script | rides | balance falls by 8 s | O1 at 6 m/s or more | O2 stalls | other causes | falls within 2 s | first drop under 6: dropped / fell first / stood 8 s / never at 6 | O3, s | vW at tS 3 (n) | at tS 5 | at tS 8 | time on the band, s | speed gained there, m/s |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `hisway` | 13 | 9 | 1 | 8 | 3 | 3 | 10 / 0 / 0 / 3 | 4.53 (3.58-4.84) | 8.91 (8.17-9.53) (10) | 5.30 (4.41-6.27) (10) | 1.05 (1.05-1.05) (1) | 1.53 (1.22-1.68) | 2.90 (1.36-3.99) |
| `hisway:band` (placed) | 13 | 12 | 7 | 5 | 1 | 7 | 3 / 7 / 0 / 3 | 4.55 (3.16-4.82) | 8.65 (8.19-9.15) (4) | 5.56 (5.24-5.89) (2) | - (0) | 1.57 (1.30-2.00) | 1.93 (0.26-2.44) |
| `hisway:band`, on the line at tS 2 | 1 | 1 | 1 | 0 | 0 | 0 | 0 / 1 / 0 / 0 | - | 8.09 (8.09-8.09) (1) | - (0) | - (0) | 2.78 (2.78-2.78) | 2.43 (2.43-2.43) |
| `hisway`, the same waves as those | 1 | 0 | 0 | 0 | 0 | 0 | 1 / 0 / 0 / 0 | 6.53 (6.53-6.53) | 8.01 (8.01-8.01) (1) | 8.70 (8.70-8.70) (1) | 1.05 (1.05-1.05) (1) | 1.53 (1.53-1.53) | 2.15 (2.15-2.15) |
| `hisway:hold` (placed) | 13 | 12 | 9 | 3 | 1 | 13 | 0 / 9 / 0 / 4 | - | - (0) | - (0) | - (0) | 1.03 (0.65-1.23) | 0.69 (0.27-1.37) |
| `hisway:hold`, on the line at tS 2 | 1 | 1 | 1 | 0 | 0 | 1 | 0 / 1 / 0 / 0 | - | - (0) | - (0) | - (0) | 2.00 (2.00-2.00) | 2.07 (2.07-2.07) |
| `hisway`, the same waves as those | 1 | 1 | 0 | 1 | 0 | 0 | 1 / 0 / 0 / 0 | 4.87 (4.87-4.87) | 9.24 (9.24-9.24) (1) | 5.79 (5.79-5.79) (1) | - (0) | 2.23 (2.23-2.23) | 4.05 (4.05-4.05) |

- `hisway:band`: O3 paired (arm - his way, both drop): all placed 0.72 (0.32-0.72) s (n 3); on the line at tS 2: - s (n 0)
- `hisway:hold`: O3 paired (arm - his way, both drop): all placed - s (n 0); on the line at tS 2: - s (n 0)

## Q1, the call (Q.4), per dosed arm

- `hisway:band`: the dose is not met (1 of 13 on the line at tS 2); no call.
- `hisway:hold`: the dose is not met (1 of 13 on the line at tS 2); no call.

## The fast falls by turn phase, and the falls in the first 2 s (Q.4)

- `hisway:band`: fast falls 8: along 8, down 0, held 0; inside 7, outside 1, upright 0; at tS 1.56 (1.31-2.74) s, 7.77 (7.37-8.10) m/s; the shift at the fall: [(0, 6), (10, 2)]
  - in the first 2 s: 7 (['balance']); along 7, down 0, held 0; at 1.32 (1.29-1.56) s, 7.18 (4.77-7.77) m/s
- `hisway:hold`: fast falls 10: along 10, down 0, held 0; inside 1, outside 9, upright 0; at tS 1.10 (1.00-1.43) s, 6.81 (6.65-7.25) m/s; the shift at the fall: [(0, 10)]
  - in the first 2 s: 13 (['balance', 'lost board']); along 13, down 0, held 0; at 1.12 (0.98-1.28) s, 6.72 (6.37-7.20) m/s
- `hisway`: fast falls 1 (no steer); in the first 2 s 3

## Agility: the nose from the wave's travel (p50 of those standing; placed arms toward dir, `hisway` unsigned)

| script | tS 0.5 | 1 | 1.5 | 2 | 3 | 25 deg or more at tS 1.5 |
|---|---|---|---|---|---|---|
| `hisway` | 4.5 (12) | 4.2 (11) | 2.4 (10) | 2.2 (10) | 2.6 (10) | 0 of 10 |
| `hisway:band` | 40.2 (12) | 28.0 (12) | 18.8 (9) | 16.3 (6) | 20.8 (4) | 3 of 9 |
| `hisway:hold` | 43.6 (13) | 39.5 (9) | 40.8 (3) | 39.3 (1) | - (0) | 3 of 3 |

## Over time (p50 of those standing): vW, m/s; m ahead of the crest

| script | tS 0.5 | 1 | 1.5 | 2 | 3 | 4 | 5 | 6 | 8 |
|---|---|---|---|---|---|---|---|---|---|
| `hisway` | 6.29; 3.6 (12) | 8.00; 5.0 (11) | 9.48; 6.5 (10) | 9.27; 8.4 (10) | 8.91; 10.8 (10) | 7.46; 11.5 (10) | 5.30; 11.2 (10) | 2.88; 8.4 (8) | 1.05; 6.0 (1) |
| `hisway:band` | 5.26; 3.1 (12) | 6.59; 3.3 (12) | 6.69; 3.8 (9) | 7.42; 4.5 (6) | 8.65; 7.7 (4) | 7.65; 10.0 (2) | 5.56; 8.9 (2) | 4.35; 7.4 (1) | -; - (0) |
| `hisway:hold` | 5.02; 2.9 (13) | 6.38; 2.9 (9) | 6.54; 3.2 (3) | 6.72; 3.6 (1) | -; - (0) | -; - (0) | -; - (0) | -; - (0) | -; - (0) |

