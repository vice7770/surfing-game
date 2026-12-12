# 3.9t phase 1: the design's arithmetic (`tools/line_numbers.py`)

Inputs: saved rows printed in `claude/held-line` 31718979 `docs/research/stability/held-line/README.md` (phases 8, 14 and 16) and the game's constants at 7ab2d09a. No game was run.

## 1. The equilibrium on the band

| quantity | value | how |
|---|---|---|
| the bank at which M a.s is zero, tS 0.25-3 s (V.7) | 19.6 deg toward the top of the face | computed: straight line between phase 16's p50s |
| the bank at which M a.s is zero, tS 1-3 s | 16.7 deg toward the top of the face | computed: straight line between phase 16's p50s |
| the push up the face per degree of bank, 15-20 deg | 10.6 N per deg (0.140 m/s2 per deg) | computed from the same p50s |
| the push up the face per degree of bank, 20-25 deg | 3.8 N per deg (0.050 m/s2 per deg) | computed from the same p50s |
| the same if the hull's push is its lift tilted | 12.3 N per deg (0.162 m/s2 per deg) | computed: (M g cos 18.6 deg) per radian |
| bank20's roll 21.1 and nose-up 6.1 deg, board 40 deg off straight down | 18.2 deg toward the top of the face, 12.2 deg forward along the wave | computed: small-angle sum on the board's axes |
| bank20's roll 21.1 and nose-up 6.1 deg, board 45 deg off straight down | 19.2 deg toward the top of the face, 10.6 deg forward along the wave | computed: small-angle sum on the board's axes |
| bank20's roll 21.1 and nose-up 6.1 deg, board 52 deg off straight down | 20.4 deg toward the top of the face, 8.2 deg forward along the wave | computed: small-angle sum on the board's axes |
| the course that keeps pace with the crest at 8.0 m/s | 33 deg from the wave's travel | computed: acos(6.7/v) |
| the course that keeps pace with the crest at 9.0 m/s | 42 deg from the wave's travel | computed: acos(6.7/v) |
| the course that keeps pace with the crest at 9.5 m/s | 45 deg from the wave's travel | computed: acos(6.7/v) |
| the course that keeps pace with the crest at 10.0 m/s | 48 deg from the wave's travel | computed: acos(6.7/v) |
| the course that keeps pace with the crest at 11.0 m/s | 52 deg from the wave's travel | computed: acos(6.7/v) |

| bank, deg | the water's roll, N m | the weight's lever, m | share of the feet's 0.13 m | lean off the force line, Compress | tall | the ankle spring's stretch |
|---|---|---|---|---|---|---|
| 2.6 | -13.9 | 0.019 | 15 % | 1.9 deg | 1.3 deg | 1.0 deg |
| 11.0 | -38.1 | 0.053 | 41 % | 5.3 deg | 3.6 deg | 2.7 deg |
| 14.9 | -64.6 | 0.090 | 69 % | 9.0 deg | 6.2 deg | 4.6 deg |
| 20.0 | -70.7 | 0.099 | 76 % | 9.9 deg | 6.7 deg | 5.1 deg |
| 25.0 | -75.0 | 0.105 | 81 % | 10.5 deg | 7.2 deg | 5.4 deg |
| 34.5 | -71.4 | 0.100 | 77 % | 10.0 deg | 6.8 deg | 5.1 deg |

The feet can pass 93 N m (the rider's 716 N at 0.13 m). The rest's range is 14.3 deg, and the hip takes what is asked past 11.5 deg.

| stance | the hip's credit across, m | the bar with the weight 0.098 m toward the wave, at rest | with 0.05 m/s toward the wave |
|---|---|---|---|
| Compress | 0.40 | 0.81 | 0.79 |
| tall | 0.33 | 0.79 | 0.76 |

## 2. The height on the face, a reduced model fitted to phase 16's medians

One coordinate: metres ahead of the crest. The board is pushed toward the crest by k x (bank - (slope + e)) and has no other force.
Fitted on 15 medians (bank15, bank20 and bank25 at 2, 3, 4, 6 and 8 s): e = -3.5 deg, k = 0.12 m/s2 per deg, speed away from the crest at 1 s = 1.8 m/s; root-mean-square error 1.01 m.

| arm | | 2 s | 3 s | 4 s | 6 s | 8 s |
|---|---|---|---|---|---|---|
| bank15 | measured p50 | 5.8 | 7.5 | 7.4 | 4.5 | 3.2 |
| | model | 5.5 | 7.0 | 7.7 | 5.9 | 2.3 |
| bank20 | measured p50 | 4.7 | 5.9 | 5.9 | 3.4 | 1.8 |
| | model | 5.0 | 5.8 | 5.7 | 3.0 | crest |
| bank25 | measured p50 | 3.9 | 3.7 | 3.7 | 3.2 | 1.7 |
| | model | 4.6 | 4.6 | 3.3 | crest | crest |

The medians are of the riders still standing, so late values lean on few rides (bank25: 5 and 2 riders at 6 and 8 s).

| metres ahead of the crest | the face's slope, deg | the bank that holds the height there, deg |
|---|---|---|
| 1 | 7.0 | 3.5 |
| 2 | 13.0 | 9.5 |
| 3 | 19.0 | 15.5 |
| 4 | 18.6 | 15.1 |
| 5 | 18.2 | 14.7 |
| 6 | 14.7 | 11.2 |
| 7 | 11.2 | 7.7 |
| 8 | 8.2 | 4.8 |
| 9 | 5.8 | 2.2 |

## 3. The bank following the height (the stick's height steer), same model

The bank asked = the holding bank (the face's slope under the board + e) + kp x (metres below the height asked) + kd x (speed away from the crest).
It is kept within 8 deg under and 10 deg over the holding bank, and never under 0 or over 25 deg.
The rider senses the height 0.1 s late and his bank follows the ask with a 0.35 s lag (phase 8: the body's lean follows about 0.35 s behind).

| case | kp, deg/m | kd, deg per m/s | 2 s | 3 s | 4 s | 5 s | 6 s | 7 s | 8 s | lowest / highest bank, deg | reaches the crest |
|---|---|---|---|---|---|---|---|---|---|---|---|
| height asked 4 m, gentle | 2 | 6 | 4.7 | 5.0 | 4.9 | 4.6 | 4.4 | 4.2 | 4.1 | 14 / 25 | no |
| height asked 4 m, firm | 4 | 9 | 4.7 | 4.8 | 4.4 | 4.1 | 4.0 | 4.0 | 4.0 | 13 / 25 | no |
| firm, the rider's level off by +2 deg | 4 | 9 | 4.7 | 4.7 | 4.2 | 3.7 | 3.5 | 3.5 | 3.5 | 13 / 25 | no |
| firm, the rider's level off by -2 deg | 4 | 9 | 4.8 | 5.1 | 4.9 | 4.7 | 4.5 | 4.5 | 4.5 | 14 / 23 | no |
| firm, the push 30 % weaker than fitted | 4 | 9 | 4.9 | 5.4 | 5.2 | 4.7 | 4.3 | 4.0 | 3.9 | 13 / 25 | no |
| firm, the push 30 % stronger | 4 | 9 | 4.5 | 4.4 | 4.1 | 4.0 | 4.0 | 4.0 | 4.0 | 13 / 25 | no |
| firm, the stick asks 3 m from 3 s and 5 m from 5.5 s | 4 | 9 | 4.7 | 4.8 | 4.3 | 3.7 | 3.3 | 3.5 | 4.2 | 8 / 25 | no |
| firm, joined low: 8 m ahead at 2.2 s, still dropping at 2 m/s | 4 | 9 | 8.0 | 9.2 | 9.4 | 8.5 | 6.8 | 5.4 | 4.7 | 5 / 15 | no |
| no height steer, bank = the holding bank only | 0 | 0 | 5.3 | 7.0 | 8.3 | 9.5 | 10.5 | 11.4 | 12.0 | 0 / 15 | no |

Read: in this model the bank that follows the height keeps the board on the band in every case tried, where the fixed 20 deg of part 2 runs to the crest. The holding bank alone, with no steer, drifts: the height is neutral. It is a model of one coordinate fitted on medians, so gate A of phase 2 measures it with the test hands before anything is built.
