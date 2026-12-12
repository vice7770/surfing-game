# 3.9q phase 16: the hands inside the solve (amendment Y; `tools/p16hread.py`)

`c1b/A0`, Big seeds [1, 2, 3, 4]. U.7's 15 rides; steps standing, tS 0.25-3 s unless said. + tilts the board toward the top of the face.

## Controls (W.5 2-4), over every standing held step to 3 s

| script | roll: qAct on qTot + qH, slope, R2 | qAct on qTot alone, slope, R2 | pitch: mAct on mTot + mH, slope, R2 | mAct on mTot alone, slope, R2 | yaw: yTot + yH on I dw/dt, slope, R2 | yTot alone, slope, R2 | along s on the face: water + body + gravity on M a.s, slope, R2, residual p50 N |
|---|---|---|---|---|---|---|---|
| `hisway:slip0` | -, - (n 0) | -, - | -, - (n 0) | -, - | 1.0024, 0.9999 | 1.0024, 0.9999 (n 2520) | 1.0000, 1.0000, 0.13 (n 2007) |
| `hisway:bank20` | 1.0001, 1.0000 (n 2423) | 1.0001, 1.0000 | 0.9979, 0.9999 (n 2423) | 0.9979, 0.9999 | 1.0012, 0.9999 | 1.0012, 0.9999 (n 2423) | 1.0000, 1.0000, 0.13 (n 2423) |

## The tilt (W.6): beta, and its nose and rail parts by the coordinator's split

| script | steps | beta p50 (p10 / p90), deg | nose part, rail part (mean, sin units) | rail's share | heading from straight down p50, deg | roll p50, deg | nose up p50, deg |
|---|---|---|---|---|---|---|---|
| `hisway:slip0` | 2324 | 2.2 (0.4 / 17.8) | 0.056, 0.030 | 0.35 | 22.8 | 4.1 | 3.4 |
| `hisway:bank20` | 2227 | 19.9 (19.2 / 20.6) | 0.080, 0.255 | 0.76 | 44.1 | 21.2 | 6.1 |

## The moments (W.6): p50 (p25 / p75), N m, + toward the top of the face

| script | the push or bank hand: roll | its pitch | the yaw hand: roll / pitch p50 | coupling roll (rider) | coupling pitch (rider) | ankle abs aT p50 / p90, tS 0.25-3 s | ankle abs aT p50 / p90, tS 0-0.5 s | yaw hand toward the low side | yaw service abs(w_y - cmd) p50 / p90 rad/s | slip error p50 deg | beta - target p50 deg |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `hisway:slip0` | - (- / -) | - (- / -) | -0.6 / 0.3 | -11.6 (-24.1 / 19.4) | 133.3 (105.5 / 151.2) | 23 / 50 | 37 / 54 | 3.5 (0.0 / 8.2) | 0.043 / 0.176 | 0.76 | - |
| `hisway:bank20` | 37.2 (17.7 / 56.3) | 35.9 (15.9 / 54.0) | -0.4 / -1.2 | 30.4 (14.6 / 47.4) | 141.7 (125.6 / 163.3) | 29 / 66 | 34 / 97 | 7.5 (-4.6 / 17.7) | 0.144 / 0.374 | 1.57 | -0.05 |

## The water's roll by part (mean, N m, + into the face)

| script | window | the water (p50) | B | P | Am | Rad | Fr | Bed | Fin | Rail | Fro | Suc |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `hisway:slip0` | 0-0.5 s (420) | -43.6 (-43.0) | -2.2 | -28.4 | -7.6 | -6.4 | -0.0 | 0.0 | 1.0 | 0.0 | 0.0 | 0.0 |
| `hisway:slip0` | 0.25-3 s (2324) | 2.1 (12.4) | 0.3 | 3.0 | -1.0 | -1.2 | -0.0 | 0.0 | 0.9 | -0.0 | 0.0 | 0.0 |
| `hisway:bank20` | 0-0.5 s (420) | -45.1 (-41.8) | -2.4 | -28.7 | -8.1 | -6.6 | -0.0 | 0.0 | 0.7 | 0.0 | 0.0 | 0.0 |
| `hisway:bank20` | 0.25-3 s (2227) | -67.4 (-69.5) | -3.5 | -54.5 | -1.9 | -6.5 | -0.0 | 0.0 | -1.0 | 0.0 | 0.0 | 0.0 |

## The ride (W.6): falls, and at each time the rides standing, on the face, ahead of the crest and their ground speed

| script | rides (left out) | fell within 2 s / 4 s / by 8 s | 1 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 2 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 3 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 4 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 6 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 8 s: standing, on the face, aoc p50 m, ground speed p50 m/s |
|---|---|---|---|---|---|---|---|---|
| `hisway:slip0` | 14 (7) | 0 / 0 / 8 | 14, 14, 3.3, 9.1 | 14, 10, 5.9, 10.8 | 14, 4, 10.0, 10.4 | 14, 3, 12.8, 8.7 | 14, 0, 15.1, 5.3 | 6, 0, 11.8, 4.0 |
| `hisway:bank20` | 14 (7) | 1 / 3 / 9 | 14, 14, 3.4, 8.8 | 13, 13, 4.6, 9.5 | 13, 13, 5.3, 9.5 | 11, 10, 5.4, 9.4 | 10, 10, 3.4, 9.3 | 5, 5, 1.8, 8.7 |

## On the face (W.6): M a.s p50 (p25 / p75) and M a along the ground path (mean), N

| script | 0.25-1 s: steps, M a.s, M a along the path | 1-3 s: steps, M a.s, M a along the path |
|---|---|---|
| `hisway:slip0` | 644, -138 (-168 / -100), 109 | 1167, -147 (-201 / -100), 98 |
| `hisway:bank20` | 644, -74 (-126 / -23), 76 | 1583, 42 (-17 / 88), 20 |

## V.7: holds the line?

- `hisway:slip0`: (a) M a.s p50 over tS 0.25-3 s on the face -142.5 N -> not met; (b) at 4 s standing on the face at >= 8 m/s: 1 of 14 -> not met; holds the line: no
- `hisway:bank20`: (a) M a.s p50 over tS 0.25-3 s on the face 10.7 N -> met; (b) at 4 s standing on the face at >= 8 m/s: 10 of 14 -> met; holds the line: yes
