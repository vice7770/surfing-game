# 3.9q phase 16: the hands inside the solve (amendment Y; `tools/p16hread.py`)

`p20/RY`, Big seeds [1, 2, 3, 4]. U.7's 15 rides; steps standing, tS 0.25-3 s unless said. + tilts the board toward the top of the face.

## Controls (W.5 2-4), over every standing held step to 3 s

| script | roll: qAct on qTot + qH, slope, R2 | qAct on qTot alone, slope, R2 | pitch: mAct on mTot + mH, slope, R2 | mAct on mTot alone, slope, R2 | yaw: yTot + yH on I dw/dt, slope, R2 | yTot alone, slope, R2 | along s on the face: water + body + gravity on M a.s, slope, R2, residual p50 N |
|---|---|---|---|---|---|---|---|
| `hisway:lean10` | -, - (n 0) | -, - | -, - (n 0) | -, - | 1.0015, 0.9998 | 1.0015, 0.9998 (n 1725) | 1.0000, 1.0000, 0.13 (n 1486) |
| `hisway:lean15` | -, - (n 0) | -, - | -, - (n 0) | -, - | 1.0018, 0.9998 | 1.0018, 0.9998 (n 1533) | 1.0000, 1.0000, 0.12 (n 1395) |

## The tilt (W.6): beta, and its nose and rail parts by the coordinator's split

| script | steps | beta p50 (p10 / p90), deg | nose part, rail part (mean, sin units) | rail's share | heading from straight down p50, deg | roll p50, deg | nose up p50, deg |
|---|---|---|---|---|---|---|---|
| `hisway:lean10` | 1515 | 5.2 (2.8 / 16.7) | 0.062, 0.068 | 0.53 | 28.6 | 4.3 | 3.4 |
| `hisway:lean15` | 1323 | 6.9 (3.7 / 19.0) | 0.066, 0.093 | 0.59 | 32.3 | 7.3 | 3.6 |

## The moments (W.6): p50 (p25 / p75), N m, + toward the top of the face

| script | the push or bank hand: roll | its pitch | the yaw hand: roll / pitch p50 | coupling roll (rider) | coupling pitch (rider) | ankle abs aT p50 / p90, tS 0.25-3 s | ankle abs aT p50 / p90, tS 0-0.5 s | yaw hand toward the low side | yaw service abs(w_y - cmd) p50 / p90 rad/s | slip error p50 deg | beta - target p50 deg |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `hisway:lean10` | - (- / -) | - (- / -) | -0.4 / 0.0 | 33.8 (22.4 / 48.7) | 133.1 (110.4 / 153.7) | 34 / 67 | 36 / 64 | 3.4 (-0.5 / 11.1) | 0.073 / 0.334 | 0.71 | - |
| `hisway:lean15` | - (- / -) | - (- / -) | -0.5 / -0.0 | 45.1 (34.7 / 55.8) | 136.7 (118.0 / 154.5) | 44 / 68 | 36 / 64 | 4.3 (0.3 / 10.3) | 0.071 / 0.268 | 0.82 | - |

## The water's roll by part (mean, N m, + into the face)

| script | window | the water (p50) | B | P | Am | Rad | Fr | Bed | Fin | Rail | Fro | Suc |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `hisway:lean10` | 0-0.5 s (429) | -42.7 (-41.2) | -2.0 | -27.6 | -8.4 | -6.1 | -0.0 | 0.0 | 1.4 | 0.1 | 0.0 | 0.0 |
| `hisway:lean10` | 0.25-3 s (1515) | -36.9 (-33.3) | -2.3 | -28.6 | -1.1 | -5.7 | -0.0 | 0.0 | 0.7 | 0.0 | 0.0 | 0.0 |
| `hisway:lean15` | 0-0.5 s (429) | -44.1 (-42.3) | -2.1 | -28.3 | -8.4 | -6.2 | -0.0 | 0.0 | 0.9 | 0.0 | 0.0 | 0.0 |
| `hisway:lean15` | 0.25-3 s (1323) | -45.8 (-44.4) | -3.0 | -35.3 | -1.3 | -6.6 | -0.0 | 0.0 | 0.4 | 0.0 | 0.0 | 0.0 |

## The ride (W.6): falls, and at each time the rides standing, on the face, ahead of the crest and their ground speed

| script | rides (left out) | fell within 2 s / 4 s / by 8 s | 1 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 2 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 3 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 4 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 6 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 8 s: standing, on the face, aoc p50 m, ground speed p50 m/s |
|---|---|---|---|---|---|---|---|---|
| `hisway:lean10` | 15 (7) | 7 / 7 / 11 | 9, 9, 3.5, 9.2 | 8, 7, 5.7, 10.8 | 8, 3, 9.0, 10.8 | 8, 2, 12.0, 9.2 | 8, 2, 13.1, 5.8 | 4, 2, 8.1, 4.1 |
| `hisway:lean15` | 15 (7) | 8 / 8 / 12 | 7, 7, 3.4, 9.1 | 7, 7, 5.1, 10.2 | 7, 3, 8.1, 10.6 | 7, 2, 11.0, 9.5 | 7, 2, 11.4, 6.2 | 3, 2, 2.9, 2.8 |

## On the face (W.6): M a.s p50 (p25 / p75) and M a along the ground path (mean), N

| script | 0.25-1 s: steps, M a.s, M a along the path | 1-3 s: steps, M a.s, M a along the path |
|---|---|---|
| `hisway:lean10` | 519, -133 (-165 / -99), 104 | 757, -114 (-162 / -57), 97 |
| `hisway:lean15` | 483, -119 (-149 / -77), 93 | 702, -94 (-138 / -54), 91 |

## V.7: holds the line?

- `hisway:lean10`: (a) M a.s p50 over tS 0.25-3 s on the face -123.7 N -> not met; (b) at 4 s standing on the face at >= 8 m/s: 1 of 15 -> not met; holds the line: no
- `hisway:lean15`: (a) M a.s p50 over tS 0.25-3 s on the face -109.7 N -> not met; (b) at 4 s standing on the face at >= 8 m/s: 2 of 15 -> not met; holds the line: no
