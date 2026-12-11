# 3.9q phase 16: the hands inside the solve (amendment Y; `tools/p16hread.py`)

`A0`, Big seeds [1, 2, 3, 4]. U.7's 15 rides; steps standing, tS 0.25-3 s unless said. + tilts the board toward the top of the face.

## Controls (W.5 2-4), over every standing held step to 3 s

| script | roll: qAct on qTot + qH, slope, R2 | qAct on qTot alone, slope, R2 | pitch: mAct on mTot + mH, slope, R2 | mAct on mTot alone, slope, R2 | yaw: yTot + yH on I dw/dt, slope, R2 | yTot alone, slope, R2 | along s on the face: water + body + gravity on M a.s, slope, R2, residual p50 N |
|---|---|---|---|---|---|---|---|
| `hisway:bank20b` | 0.9986, 1.0000 (n 641) | 0.9986, 1.0000 | 0.9933, 0.9986 (n 641) | 0.9933, 0.9986 | 0.9815, 0.9993 | 0.9815, 0.9993 (n 641) | 1.0000, 1.0000, 0.13 (n 641) |
| `hisway:bank20b:lean10` | 0.9991, 1.0000 (n 752) | 0.9991, 1.0000 | 0.9972, 0.9978 (n 752) | 0.9972, 0.9978 | 0.9901, 0.9992 | 0.9901, 0.9992 (n 752) | 1.0000, 1.0000, 0.13 (n 752) |
| `hisway:bank20b:lean15` | 0.9997, 1.0000 (n 810) | 0.9997, 1.0000 | 0.9931, 0.9988 (n 810) | 0.9931, 0.9988 | 0.9861, 0.9989 | 0.9861, 0.9989 (n 810) | 1.0000, 1.0000, 0.12 (n 810) |
| `hisway:slip0` | -, - (n 0) | -, - | -, - (n 0) | -, - | 1.0018, 1.0000 | 1.0018, 1.0000 (n 2700) | 1.0000, 1.0000, 0.13 (n 2116) |
| `hisway:lean10` | -, - (n 0) | -, - | -, - (n 0) | -, - | 1.0017, 0.9999 | 1.0017, 0.9999 (n 2700) | 1.0000, 1.0000, 0.13 (n 2111) |
| `hisway:lean15` | -, - (n 0) | -, - | -, - (n 0) | -, - | 1.0026, 0.9998 | 1.0026, 0.9998 (n 2565) | 1.0000, 1.0000, 0.13 (n 2042) |

## The tilt (W.6): beta, and its nose and rail parts by the coordinator's split

| script | steps | beta p50 (p10 / p90), deg | nose part, rail part (mean, sin units) | rail's share | heading from straight down p50, deg | roll p50, deg | nose up p50, deg |
|---|---|---|---|---|---|---|---|
| `hisway:bank20b` | 431 | 18.8 (15.8 / 21.2) | 0.098, 0.219 | 0.69 | 40.2 | 19.9 | 6.5 |
| `hisway:bank20b:lean10` | 542 | 19.1 (16.1 / 22.6) | 0.093, 0.228 | 0.71 | 40.3 | 20.8 | 6.1 |
| `hisway:bank20b:lean15` | 600 | 19.1 (16.1 / 22.1) | 0.092, 0.228 | 0.71 | 40.0 | 20.9 | 6.1 |
| `hisway:slip0` | 2490 | 2.1 (-0.2 / 17.2) | 0.054, 0.027 | 0.34 | 24.5 | 4.7 | 3.4 |
| `hisway:lean10` | 2490 | 3.5 (1.7 / 14.2) | 0.053, 0.043 | 0.45 | 27.4 | 1.6 | 3.3 |
| `hisway:lean15` | 2355 | 4.1 (2.0 / 14.8) | 0.055, 0.052 | 0.48 | 27.2 | 2.7 | 3.3 |

## The moments (W.6): p50 (p25 / p75), N m, + toward the top of the face

| script | the push or bank hand: roll | its pitch | the yaw hand: roll / pitch p50 | coupling roll (rider) | coupling pitch (rider) | ankle abs aT p50 / p90, tS 0.25-3 s | ankle abs aT p50 / p90, tS 0-0.5 s | yaw hand toward the low side | yaw service abs(w_y - cmd) p50 / p90 rad/s | slip error p50 deg | beta - target p50 deg |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `hisway:bank20b` | 18.6 (-25.5 / 160.7) | 19.8 (-27.5 / 230.5) | -0.9 / -1.0 | 46.0 (-110.1 / 89.6) | 119.3 (-87.9 / 219.2) | 151 / 564 | 91 / 374 | 8.8 (-4.8 / 21.4) | 0.147 / 0.636 | 1.47 | -1.16 |
| `hisway:bank20b:lean10` | 75.9 (-7.6 / 176.9) | 93.6 (-7.1 / 237.3) | -1.0 / -1.0 | -25.8 (-113.7 / 75.2) | 16.2 (-83.0 / 178.7) | 155 / 613 | 78 / 324 | 8.8 (-6.6 / 21.8) | 0.176 / 0.816 | 1.47 | -0.93 |
| `hisway:bank20b:lean15` | 69.1 (-10.6 / 193.5) | 88.5 (-10.3 / 262.9) | -0.9 / -0.8 | -18.3 (-133.1 / 76.0) | 30.8 (-95.8 / 178.0) | 149 / 489 | 76 / 328 | 7.9 (-7.3 / 23.0) | 0.194 / 0.822 | 1.55 | -0.90 |
| `hisway:slip0` | - (- / -) | - (- / -) | -0.5 / 0.3 | -13.6 (-28.1 / 21.1) | 130.7 (104.4 / 149.4) | 26 / 55 | 41 / 61 | 3.3 (-0.0 / 8.9) | 0.044 / 0.190 | 0.73 | - |
| `hisway:lean10` | - (- / -) | - (- / -) | -0.3 / 0.1 | 14.1 (8.5 / 33.6) | 128.6 (103.6 / 150.2) | 15 / 55 | 38 / 63 | 2.8 (-0.5 / 10.3) | 0.050 / 0.259 | 0.66 | - |
| `hisway:lean15` | - (- / -) | - (- / -) | -0.3 / 0.0 | 21.9 (15.6 / 39.8) | 129.4 (106.4 / 150.9) | 21 / 58 | 38 / 65 | 2.4 (-0.6 / 10.0) | 0.053 / 0.266 | 0.59 | - |

## The water's roll by part (mean, N m, + into the face)

| script | window | the water (p50) | B | P | Am | Rad | Fr | Bed | Fin | Rail | Fro | Suc |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `hisway:bank20b` | 0-0.5 s (439) | -54.1 (-45.5) | -2.6 | -32.3 | -11.0 | -8.0 | -0.0 | 0.0 | -0.2 | 0.0 | 0.0 | 0.0 |
| `hisway:bank20b` | 0.25-3 s (431) | -57.0 (-52.9) | -3.1 | -40.0 | -6.8 | -9.1 | -0.0 | 0.0 | 1.9 | 0.1 | 0.0 | 0.0 |
| `hisway:bank20b:lean10` | 0-0.5 s (445) | -52.4 (-45.2) | -2.6 | -31.6 | -11.0 | -8.1 | -0.0 | 0.0 | 0.9 | 0.0 | 0.0 | 0.0 |
| `hisway:bank20b:lean10` | 0.25-3 s (542) | -56.3 (-53.4) | -3.1 | -40.7 | -6.5 | -8.7 | -0.0 | 0.0 | 2.6 | 0.1 | 0.0 | 0.0 |
| `hisway:bank20b:lean15` | 0-0.5 s (444) | -51.8 (-46.5) | -2.6 | -31.6 | -10.8 | -7.9 | -0.0 | 0.0 | 1.0 | 0.0 | 0.0 | 0.0 |
| `hisway:bank20b:lean15` | 0.25-3 s (600) | -57.4 (-54.5) | -3.2 | -41.9 | -5.9 | -8.6 | -0.0 | 0.0 | 2.0 | 0.1 | 0.0 | 0.0 |
| `hisway:slip0` | 0-0.5 s (450) | -48.0 (-46.0) | -2.3 | -31.9 | -8.2 | -6.9 | -0.0 | 0.0 | 1.2 | 0.0 | 0.0 | 0.0 |
| `hisway:slip0` | 0.25-3 s (2490) | 4.3 (14.6) | 0.5 | 4.9 | -1.0 | -0.9 | -0.0 | 0.0 | 0.9 | -0.0 | 0.0 | 0.0 |
| `hisway:lean10` | 0-0.5 s (450) | -45.6 (-44.1) | -2.2 | -29.7 | -8.6 | -6.7 | -0.0 | 0.0 | 1.6 | 0.0 | 0.0 | 0.0 |
| `hisway:lean10` | 0.25-3 s (2490) | -20.9 (-13.6) | -1.2 | -16.4 | -0.6 | -3.5 | -0.0 | 0.0 | 0.8 | -0.0 | 0.0 | 0.0 |
| `hisway:lean15` | 0-0.5 s (450) | -45.1 (-43.6) | -2.2 | -29.2 | -8.7 | -6.6 | -0.0 | 0.0 | 1.6 | 0.0 | 0.0 | 0.0 |
| `hisway:lean15` | 0.25-3 s (2355) | -27.6 (-21.3) | -1.7 | -21.9 | -0.6 | -4.1 | -0.0 | 0.0 | 0.7 | 0.0 | 0.0 | 0.0 |

## The ride (W.6): falls, and at each time the rides standing, on the face, ahead of the crest and their ground speed

| script | rides (left out) | fell within 2 s / 4 s / by 8 s | 1 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 2 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 3 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 4 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 6 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 8 s: standing, on the face, aoc p50 m, ground speed p50 m/s |
|---|---|---|---|---|---|---|---|---|
| `hisway:bank20b` | 15 (7) | 15 / 15 / 15 | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - |
| `hisway:bank20b:lean10` | 15 (7) | 15 / 15 / 15 | 3, 3, 3.7, 8.7 | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - |
| `hisway:bank20b:lean15` | 15 (7) | 15 / 15 / 15 | 5, 5, 3.3, 8.4 | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - |
| `hisway:slip0` | 15 (7) | 0 / 0 / 8 | 15, 15, 3.7, 9.3 | 15, 11, 6.1, 11.2 | 15, 4, 10.2, 10.8 | 15, 3, 13.1, 8.9 | 15, 0, 15.3, 5.2 | 7, 0, 11.3, 3.9 |
| `hisway:lean10` | 15 (7) | 0 / 0 / 9 | 15, 15, 3.7, 9.3 | 15, 11, 6.2, 11.2 | 15, 4, 10.0, 10.9 | 15, 3, 12.7, 9.1 | 15, 2, 13.5, 5.6 | 6, 3, 6.6, 4.1 |
| `hisway:lean15` | 15 (7) | 1 / 1 / 11 | 14, 14, 3.7, 9.3 | 14, 12, 6.0, 11.1 | 14, 4, 9.6, 10.8 | 14, 3, 12.3, 9.1 | 14, 3, 12.7, 5.6 | 4, 2, 8.0, 4.4 |

## On the face (W.6): M a.s p50 (p25 / p75) and M a along the ground path (mean), N

| script | 0.25-1 s: steps, M a.s, M a along the path | 1-3 s: steps, M a.s, M a along the path |
|---|---|---|
| `hisway:bank20b` | 431, -117 (-150 / -77), 88 | 0, - (- / -), - |
| `hisway:bank20b:lean10` | 520, -128 (-153 / -83), 84 | 22, -134 (-167 / -66), 101 |
| `hisway:bank20b:lean15` | 542, -121 (-155 / -74), 81 | 58, -80 (-141 / -42), 99 |
| `hisway:slip0` | 690, -148 (-176 / -116), 111 | 1216, -153 (-203 / -103), 95 |
| `hisway:lean10` | 690, -153 (-180 / -118), 114 | 1211, -138 (-186 / -76), 94 |
| `hisway:lean15` | 675, -145 (-177 / -112), 111 | 1157, -126 (-177 / -63), 93 |

## V.7: holds the line?

- `hisway:bank20b`: (a) M a.s p50 over tS 0.25-3 s on the face -116.9 N -> not met; (b) at 4 s standing on the face at >= 8 m/s: 0 of 15 -> not met; holds the line: no
- `hisway:bank20b:lean10`: (a) M a.s p50 over tS 0.25-3 s on the face -127.5 N -> not met; (b) at 4 s standing on the face at >= 8 m/s: 0 of 15 -> not met; holds the line: no
- `hisway:bank20b:lean15`: (a) M a.s p50 over tS 0.25-3 s on the face -119.1 N -> not met; (b) at 4 s standing on the face at >= 8 m/s: 0 of 15 -> not met; holds the line: no
- `hisway:slip0`: (a) M a.s p50 over tS 0.25-3 s on the face -151.6 N -> not met; (b) at 4 s standing on the face at >= 8 m/s: 2 of 15 -> not met; holds the line: no
- `hisway:lean10`: (a) M a.s p50 over tS 0.25-3 s on the face -144.2 N -> not met; (b) at 4 s standing on the face at >= 8 m/s: 2 of 15 -> not met; holds the line: no
- `hisway:lean15`: (a) M a.s p50 over tS 0.25-3 s on the face -136.9 N -> not met; (b) at 4 s standing on the face at >= 8 m/s: 2 of 15 -> not met; holds the line: no
