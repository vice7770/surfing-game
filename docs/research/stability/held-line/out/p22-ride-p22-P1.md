# 3.9q phase 16: the hands inside the solve (amendment Y; `tools/p16hread.py`)

`p22/P1`, Big seeds [1, 2, 3, 4]. U.7's 15 rides; steps standing, tS 0.25-3 s unless said. + tilts the board toward the top of the face.

## Controls (W.5 2-4), over every standing held step to 3 s

| script | roll: qAct on qTot + qH, slope, R2 | qAct on qTot alone, slope, R2 | pitch: mAct on mTot + mH, slope, R2 | mAct on mTot alone, slope, R2 | yaw: yTot + yH on I dw/dt, slope, R2 | yTot alone, slope, R2 | along s on the face: water + body + gravity on M a.s, slope, R2, residual p50 N |
|---|---|---|---|---|---|---|---|
| `hisway:slip0` | -, - (n 0) | -, - | -, - (n 0) | -, - | 1.0019, 0.9999 | 1.0019, 0.9999 (n 2700) | 1.0000, 1.0000, 0.13 (n 2116) |
| `hisway:lean10` | -, - (n 0) | -, - | -, - (n 0) | -, - | 1.0016, 0.9999 | 1.0016, 0.9999 (n 2700) | 1.0000, 1.0000, 0.13 (n 2112) |
| `hisway:lean15` | -, - (n 0) | -, - | -, - (n 0) | -, - | 1.0027, 0.9998 | 1.0027, 0.9998 (n 2565) | 1.0000, 1.0000, 0.13 (n 2042) |

## The tilt (W.6): beta, and its nose and rail parts by the coordinator's split

| script | steps | beta p50 (p10 / p90), deg | nose part, rail part (mean, sin units) | rail's share | heading from straight down p50, deg | roll p50, deg | nose up p50, deg |
|---|---|---|---|---|---|---|---|
| `hisway:slip0` | 2490 | 2.2 (0.2 / 17.2) | 0.053, 0.030 | 0.36 | 25.2 | 3.2 | 3.3 |
| `hisway:lean10` | 2490 | 3.6 (1.7 / 14.3) | 0.053, 0.044 | 0.45 | 27.4 | 1.6 | 3.3 |
| `hisway:lean15` | 2355 | 4.1 (2.1 / 14.9) | 0.055, 0.052 | 0.49 | 27.3 | 2.7 | 3.3 |

## The moments (W.6): p50 (p25 / p75), N m, + toward the top of the face

| script | the push or bank hand: roll | its pitch | the yaw hand: roll / pitch p50 | coupling roll (rider) | coupling pitch (rider) | ankle abs aT p50 / p90, tS 0.25-3 s | ankle abs aT p50 / p90, tS 0-0.5 s | yaw hand toward the low side | yaw service abs(w_y - cmd) p50 / p90 rad/s | slip error p50 deg | beta - target p50 deg |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `hisway:slip0` | - (- / -) | - (- / -) | -0.5 / 0.2 | -11.4 (-19.4 / 12.4) | 130.1 (101.9 / 149.5) | 19 / 54 | 41 / 61 | 3.1 (-0.3 / 8.8) | 0.043 / 0.190 | 0.67 | - |
| `hisway:lean10` | - (- / -) | - (- / -) | -0.3 / 0.1 | 15.0 (9.4 / 33.7) | 128.6 (103.5 / 150.0) | 16 / 55 | 38 / 63 | 3.0 (-0.5 / 10.6) | 0.052 / 0.274 | 0.66 | - |
| `hisway:lean15` | - (- / -) | - (- / -) | -0.3 / 0.0 | 21.8 (16.2 / 39.9) | 129.5 (106.1 / 151.1) | 21 / 58 | 38 / 66 | 2.4 (-0.6 / 10.2) | 0.054 / 0.268 | 0.60 | - |

## The water's roll by part (mean, N m, + into the face)

| script | window | the water (p50) | B | P | Am | Rad | Fr | Bed | Fin | Rail | Fro | Suc |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `hisway:slip0` | 0-0.5 s (450) | -48.0 (-46.0) | -2.3 | -31.9 | -8.2 | -6.9 | -0.0 | 0.0 | 1.2 | 0.0 | 0.0 | 0.0 |
| `hisway:slip0` | 0.25-3 s (2490) | 1.0 (12.1) | 0.3 | 1.8 | -0.9 | -1.0 | -0.0 | 0.0 | 0.9 | -0.0 | 0.0 | 0.0 |
| `hisway:lean10` | 0-0.5 s (450) | -45.6 (-44.1) | -2.2 | -29.7 | -8.6 | -6.7 | -0.0 | 0.0 | 1.6 | 0.0 | 0.0 | 0.0 |
| `hisway:lean10` | 0.25-3 s (2490) | -21.5 (-13.9) | -1.2 | -16.9 | -0.5 | -3.5 | -0.0 | 0.0 | 0.8 | -0.0 | 0.0 | 0.0 |
| `hisway:lean15` | 0-0.5 s (450) | -45.1 (-43.6) | -2.2 | -29.2 | -8.7 | -6.6 | -0.0 | 0.0 | 1.6 | 0.0 | 0.0 | 0.0 |
| `hisway:lean15` | 0.25-3 s (2355) | -27.9 (-21.2) | -1.7 | -22.1 | -0.6 | -4.1 | -0.0 | 0.0 | 0.7 | 0.0 | 0.0 | 0.0 |

## The ride (W.6): falls, and at each time the rides standing, on the face, ahead of the crest and their ground speed

| script | rides (left out) | fell within 2 s / 4 s / by 8 s | 1 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 2 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 3 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 4 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 6 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 8 s: standing, on the face, aoc p50 m, ground speed p50 m/s |
|---|---|---|---|---|---|---|---|---|
| `hisway:slip0` | 15 (7) | 0 / 0 / 7 | 15, 15, 3.7, 9.3 | 15, 11, 6.1, 11.2 | 15, 4, 10.2, 10.8 | 15, 3, 13.1, 9.0 | 15, 0, 15.2, 5.3 | 8, 0, 9.8, 3.1 |
| `hisway:lean10` | 15 (7) | 0 / 0 / 9 | 15, 15, 3.7, 9.3 | 15, 11, 6.2, 11.2 | 15, 4, 9.9, 10.9 | 15, 3, 12.7, 9.1 | 15, 2, 13.6, 5.6 | 6, 3, 6.4, 4.0 |
| `hisway:lean15` | 15 (7) | 1 / 1 / 11 | 14, 14, 3.7, 9.3 | 14, 12, 6.0, 11.1 | 14, 4, 9.6, 10.8 | 14, 3, 12.3, 9.1 | 14, 3, 12.8, 5.6 | 4, 2, 8.1, 4.5 |

## On the face (W.6): M a.s p50 (p25 / p75) and M a along the ground path (mean), N

| script | 0.25-1 s: steps, M a.s, M a along the path | 1-3 s: steps, M a.s, M a along the path |
|---|---|---|
| `hisway:slip0` | 690, -148 (-176 / -116), 111 | 1216, -152 (-202 / -98), 96 |
| `hisway:lean10` | 690, -153 (-180 / -118), 114 | 1212, -138 (-185 / -76), 94 |
| `hisway:lean15` | 675, -145 (-177 / -112), 111 | 1157, -126 (-176 / -62), 93 |

## V.7: holds the line?

- `hisway:slip0`: (a) M a.s p50 over tS 0.25-3 s on the face -150.5 N -> not met; (b) at 4 s standing on the face at >= 8 m/s: 2 of 15 -> not met; holds the line: no
- `hisway:lean10`: (a) M a.s p50 over tS 0.25-3 s on the face -144.1 N -> not met; (b) at 4 s standing on the face at >= 8 m/s: 2 of 15 -> not met; holds the line: no
- `hisway:lean15`: (a) M a.s p50 over tS 0.25-3 s on the face -136.7 N -> not met; (b) at 4 s standing on the face at >= 8 m/s: 2 of 15 -> not met; holds the line: no
