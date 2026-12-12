# 3.9q phase 16: the hands inside the solve (amendment Y; `tools/p16hread.py`)

`armsa/A0`, Big seeds [1, 2, 3, 4]. U.7's 15 rides; steps standing, tS 0.25-3 s unless said. + tilts the board toward the top of the face.

## Controls (W.5 2-4), over every standing held step to 3 s

| script | roll: qAct on qTot + qH, slope, R2 | qAct on qTot alone, slope, R2 | pitch: mAct on mTot + mH, slope, R2 | mAct on mTot alone, slope, R2 | yaw: yTot + yH on I dw/dt, slope, R2 | yTot alone, slope, R2 | along s on the face: water + body + gravity on M a.s, slope, R2, residual p50 N |
|---|---|---|---|---|---|---|---|
| `hisway:slip0` | -, - (n 0) | -, - | -, - (n 0) | -, - | 1.0018, 1.0000 | 1.0018, 1.0000 (n 2700) | 1.0000, 1.0000, 0.13 (n 2116) |
| `hisway:bank20` | 1.0001, 1.0000 (n 2700) | 1.0001, 1.0000 | 0.9985, 0.9999 (n 2700) | 0.9985, 0.9999 | 1.0013, 0.9999 | 1.0013, 0.9999 (n 2700) | 1.0000, 1.0000, 0.13 (n 2668) |
| `hisway:lineA2` | 0.9998, 1.0000 (n 1331) | 0.9998, 1.0000 | 0.9982, 0.9997 (n 1331) | 0.9982, 0.9997 | 1.0010, 0.9996 | 1.0010, 0.9996 (n 1331) | 1.0000, 1.0000, 0.13 (n 1331) |
| `hisway:lineA3` | 1.0001, 1.0000 (n 1361) | 1.0001, 1.0000 | 0.9989, 0.9997 (n 1361) | 0.9989, 0.9997 | 1.0009, 0.9997 | 1.0009, 0.9997 (n 1361) | 1.0000, 1.0000, 0.13 (n 1361) |
| `hisway:lineA4` | 0.9986, 1.0000 (n 901) | 0.9986, 1.0000 | 0.9980, 0.9992 (n 901) | 0.9980, 0.9992 | 1.0026, 0.9981 | 1.0026, 0.9981 (n 901) | 1.0000, 1.0000, 0.14 (n 901) |
| `hisway:lineA5` | 1.0001, 1.0000 (n 1361) | 1.0001, 1.0000 | 0.9989, 0.9997 (n 1361) | 0.9989, 0.9997 | 1.0009, 0.9997 | 1.0009, 0.9997 (n 1361) | 1.0000, 1.0000, 0.13 (n 1361) |

## The tilt (W.6): beta, and its nose and rail parts by the coordinator's split

| script | steps | beta p50 (p10 / p90), deg | nose part, rail part (mean, sin units) | rail's share | heading from straight down p50, deg | roll p50, deg | nose up p50, deg |
|---|---|---|---|---|---|---|---|
| `hisway:slip0` | 2490 | 2.1 (-0.2 / 17.2) | 0.054, 0.027 | 0.34 | 24.5 | 4.7 | 3.4 |
| `hisway:bank20` | 2490 | 20.0 (19.2 / 20.6) | 0.077, 0.258 | 0.77 | 45.2 | 21.1 | 6.1 |
| `hisway:lineA2` | 1121 | 18.0 (8.9 / 25.1) | 0.091, 0.201 | 0.69 | 41.3 | 19.2 | 5.9 |
| `hisway:lineA3` | 1151 | 19.1 (8.9 / 25.2) | 0.090, 0.212 | 0.70 | 43.1 | 20.2 | 5.8 |
| `hisway:lineA4` | 691 | 15.6 (6.4 / 23.6) | 0.108, 0.141 | 0.57 | 33.4 | 14.8 | 7.3 |
| `hisway:lineA5` | 1151 | 19.1 (8.9 / 25.2) | 0.090, 0.212 | 0.70 | 43.1 | 20.2 | 5.8 |

## The moments (W.6): p50 (p25 / p75), N m, + toward the top of the face

| script | the push or bank hand: roll | its pitch | the yaw hand: roll / pitch p50 | coupling roll (rider) | coupling pitch (rider) | ankle abs aT p50 / p90, tS 0.25-3 s | ankle abs aT p50 / p90, tS 0-0.5 s | yaw hand toward the low side | yaw service abs(w_y - cmd) p50 / p90 rad/s | slip error p50 deg | beta - target p50 deg |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `hisway:slip0` | - (- / -) | - (- / -) | -0.5 / 0.3 | -13.6 (-28.1 / 21.1) | 130.7 (104.4 / 149.4) | 26 / 55 | 41 / 61 | 3.3 (-0.0 / 8.9) | 0.044 / 0.190 | 0.73 | - |
| `hisway:bank20` | 39.8 (19.2 / 60.5) | 37.9 (17.0 / 56.1) | -0.4 / -1.0 | 30.9 (13.1 / 47.4) | 141.5 (123.3 / 162.8) | 30 / 67 | 39 / 120 | 6.9 (-5.1 / 18.6) | 0.153 / 0.404 | 1.55 | -0.04 |
| `hisway:lineA2` | 32.0 (5.5 / 62.4) | 40.5 (6.1 / 82.7) | -0.1 / 0.0 | 26.4 (-7.0 / 62.7) | 146.3 (122.5 / 166.6) | 33 / 191 | 92 / 459 | 0.2 (-18.0 / 19.2) | 0.199 / 0.505 | 1.98 | -0.10 |
| `hisway:lineA3` | 37.3 (6.3 / 61.0) | 39.6 (7.1 / 76.5) | -0.4 / -0.2 | 29.6 (-1.8 / 60.6) | 146.9 (124.4 / 165.4) | 33 / 214 | 92 / 459 | 3.1 (-15.1 / 17.2) | 0.178 / 0.445 | 2.18 | -0.07 |
| `hisway:lineA4` | 36.9 (5.3 / 69.2) | 59.9 (8.9 / 105.9) | 0.0 / 0.0 | -9.6 (-42.7 / 39.8) | 143.0 (109.3 / 172.8) | 44 / 302 | 63 / 303 | 0.0 (0.0 / 0.0) | 0.535 / 1.160 | 5.70 | 0.09 |
| `hisway:lineA5` | 37.3 (6.3 / 61.0) | 39.6 (7.1 / 76.5) | -0.4 / -0.2 | 29.6 (-1.8 / 60.6) | 146.9 (124.4 / 165.4) | 33 / 214 | 92 / 459 | 3.1 (-15.1 / 17.2) | 0.178 / 0.445 | 2.18 | -0.07 |

## The water's roll by part (mean, N m, + into the face)

| script | window | the water (p50) | B | P | Am | Rad | Fr | Bed | Fin | Rail | Fro | Suc |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `hisway:slip0` | 0-0.5 s (450) | -48.0 (-46.0) | -2.3 | -31.9 | -8.2 | -6.9 | -0.0 | 0.0 | 1.2 | 0.0 | 0.0 | 0.0 |
| `hisway:slip0` | 0.25-3 s (2490) | 4.3 (14.6) | 0.5 | 4.9 | -1.0 | -0.9 | -0.0 | 0.0 | 0.9 | -0.0 | 0.0 | 0.0 |
| `hisway:bank20` | 0-0.5 s (450) | -49.3 (-46.0) | -2.4 | -31.9 | -8.8 | -7.2 | -0.0 | 0.0 | 1.0 | 0.0 | 0.0 | 0.0 |
| `hisway:bank20` | 0.25-3 s (2490) | -70.7 (-72.7) | -3.4 | -57.9 | -2.0 | -6.7 | -0.1 | 0.0 | -0.8 | 0.0 | 0.0 | 0.0 |
| `hisway:lineA2` | 0-0.5 s (417) | -27.4 (-27.9) | -1.3 | -15.7 | -5.2 | -5.5 | -0.0 | 0.0 | 0.4 | -0.0 | 0.0 | 0.0 |
| `hisway:lineA2` | 0.25-3 s (1121) | -61.9 (-67.2) | -2.7 | -48.9 | -2.7 | -6.8 | -0.0 | 0.0 | -0.7 | 0.0 | 0.0 | 0.0 |
| `hisway:lineA3` | 0-0.5 s (417) | -27.4 (-27.9) | -1.3 | -15.7 | -5.2 | -5.5 | -0.0 | 0.0 | 0.4 | -0.0 | 0.0 | 0.0 |
| `hisway:lineA3` | 0.25-3 s (1151) | -63.3 (-69.0) | -2.8 | -50.2 | -2.5 | -6.9 | -0.0 | 0.0 | -1.0 | 0.0 | 0.0 | 0.0 |
| `hisway:lineA4` | 0-0.5 s (444) | -17.1 (-14.6) | -0.8 | -8.9 | -3.6 | -3.2 | -0.0 | 0.0 | -0.7 | -0.0 | 0.0 | 0.0 |
| `hisway:lineA4` | 0.25-3 s (691) | -37.6 (-39.5) | -1.5 | -29.4 | -2.0 | -4.4 | -0.0 | 0.0 | -0.3 | 0.0 | 0.0 | 0.0 |
| `hisway:lineA5` | 0-0.5 s (417) | -27.4 (-27.9) | -1.3 | -15.7 | -5.2 | -5.5 | -0.0 | 0.0 | 0.4 | -0.0 | 0.0 | 0.0 |
| `hisway:lineA5` | 0.25-3 s (1151) | -63.3 (-69.0) | -2.8 | -50.2 | -2.5 | -6.9 | -0.0 | 0.0 | -1.0 | 0.0 | 0.0 | 0.0 |

## The ride (W.6): falls, and at each time the rides standing, on the face, ahead of the crest and their ground speed

| script | rides (left out) | fell within 2 s / 4 s / by 8 s | 1 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 2 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 3 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 4 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 6 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 8 s: standing, on the face, aoc p50 m, ground speed p50 m/s |
|---|---|---|---|---|---|---|---|---|
| `hisway:slip0` | 15 (7) | 0 / 0 / 8 | 15, 15, 3.7, 9.3 | 15, 11, 6.1, 11.2 | 15, 4, 10.2, 10.8 | 15, 3, 13.1, 8.9 | 15, 0, 15.3, 5.2 | 7, 0, 11.3, 3.9 |
| `hisway:bank20` | 15 (7) | 0 / 1 / 10 | 15, 15, 3.5, 9.1 | 15, 15, 4.7, 9.9 | 15, 14, 5.9, 9.7 | 14, 13, 5.9, 9.5 | 12, 12, 3.4, 9.4 | 5, 5, 1.8, 9.4 |
| `hisway:lineA2` | 15 (7) | 10 / 10 / 10 | 8, 8, 3.8, 9.0 | 5, 5, 5.0, 9.8 | 5, 5, 5.7, 10.3 | 5, 5, 6.0, 9.8 | 5, 5, 6.1, 10.0 | 5, 5, 6.5, 9.6 |
| `hisway:lineA3` | 15 (7) | 10 / 10 / 10 | 8, 8, 3.8, 9.0 | 5, 5, 4.9, 9.3 | 5, 5, 5.2, 9.8 | 5, 5, 5.3, 9.9 | 5, 5, 5.2, 10.2 | 5, 5, 5.6, 9.6 |
| `hisway:lineA4` | 15 (7) | 14 / 15 / 15 | 4, 4, 4.0, 9.4 | 1, 1, 5.1, 8.9 | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - |
| `hisway:lineA5` | 15 (7) | 10 / 10 / 10 | 8, 8, 3.8, 9.0 | 5, 5, 4.9, 9.3 | 5, 5, 5.2, 9.8 | 5, 5, 5.2, 9.7 | 5, 5, 4.7, 10.4 | 5, 5, 6.0, 9.8 |

## On the face (W.6): M a.s p50 (p25 / p75) and M a along the ground path (mean), N

| script | 0.25-1 s: steps, M a.s, M a along the path | 1-3 s: steps, M a.s, M a along the path |
|---|---|---|
| `hisway:slip0` | 690, -148 (-176 / -116), 111 | 1216, -153 (-203 / -103), 95 |
| `hisway:bank20` | 690, -89 (-133 / -31), 78 | 1768, 35 (-24 / 83), 25 |
| `hisway:lineA2` | 475, -131 (-174 / -79), 95 | 646, 26 (-29 / 90), 24 |
| `hisway:lineA3` | 475, -130 (-176 / -79), 94 | 676, 41 (-16 / 101), 19 |
| `hisway:lineA4` | 573, -156 (-186 / -120), 85 | 118, 93 (-50 / 217), -53 |
| `hisway:lineA5` | 475, -130 (-176 / -79), 94 | 676, 41 (-16 / 101), 19 |

## V.7: holds the line?

- `hisway:slip0`: (a) M a.s p50 over tS 0.25-3 s on the face -151.6 N -> not met; (b) at 4 s standing on the face at >= 8 m/s: 2 of 15 -> not met; holds the line: no
- `hisway:bank20`: (a) M a.s p50 over tS 0.25-3 s on the face 4.4 N -> met; (b) at 4 s standing on the face at >= 8 m/s: 12 of 15 -> met; holds the line: yes
- `hisway:lineA2`: (a) M a.s p50 over tS 0.25-3 s on the face -32.7 N -> not met; (b) at 4 s standing on the face at >= 8 m/s: 5 of 15 -> not met; holds the line: no
- `hisway:lineA3`: (a) M a.s p50 over tS 0.25-3 s on the face -18.1 N -> met; (b) at 4 s standing on the face at >= 8 m/s: 5 of 15 -> not met; holds the line: no
- `hisway:lineA4`: (a) M a.s p50 over tS 0.25-3 s on the face -146.1 N -> not met; (b) at 4 s standing on the face at >= 8 m/s: 0 of 15 -> not met; holds the line: no
- `hisway:lineA5`: (a) M a.s p50 over tS 0.25-3 s on the face -18.1 N -> met; (b) at 4 s standing on the face at >= 8 m/s: 5 of 15 -> not met; holds the line: no
