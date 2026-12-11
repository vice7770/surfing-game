# 3.9q phase 16: the hands inside the solve (amendment Y; `tools/p16hread.py`)

`A0`, Big seeds [1, 2, 3, 4]. U.7's 15 rides; steps standing, tS 0.25-3 s unless said. + tilts the board toward the top of the face.

## Controls (W.5 2-4), over every standing held step to 3 s

| script | roll: qAct on qTot + qH, slope, R2 | qAct on qTot alone, slope, R2 | pitch: mAct on mTot + mH, slope, R2 | mAct on mTot alone, slope, R2 | yaw: yTot + yH on I dw/dt, slope, R2 | yTot alone, slope, R2 | along s on the face: water + body + gravity on M a.s, slope, R2, residual p50 N |
|---|---|---|---|---|---|---|---|
| `hisway:bank20` | 1.0001, 1.0000 (n 2700) | 1.0001, 1.0000 | 0.9985, 0.9999 (n 2700) | 0.9985, 0.9999 | 1.0013, 0.9999 | 1.0013, 0.9999 (n 2700) | 1.0000, 1.0000, 0.13 (n 2668) |
| `hisway:bank20b` | 0.9986, 1.0000 (n 641) | 0.9986, 1.0000 | 0.9933, 0.9986 (n 641) | 0.9933, 0.9986 | 0.9815, 0.9993 | 0.9815, 0.9993 (n 641) | 1.0000, 1.0000, 0.13 (n 641) |
| `hisway:bank20h` | 0.9997, 1.0000 (n 2354) | 0.9997, 1.0000 | 0.9980, 0.9998 (n 2354) | 0.9980, 0.9998 | 0.9996, 0.9999 | 0.9996, 0.9999 (n 2354) | 1.0000, 1.0000, 0.13 (n 2324) |

## The tilt (W.6): beta, and its nose and rail parts by the coordinator's split

| script | steps | beta p50 (p10 / p90), deg | nose part, rail part (mean, sin units) | rail's share | heading from straight down p50, deg | roll p50, deg | nose up p50, deg |
|---|---|---|---|---|---|---|---|
| `hisway:bank20` | 2490 | 20.0 (19.2 / 20.6) | 0.077, 0.258 | 0.77 | 45.2 | 21.1 | 6.1 |
| `hisway:bank20b` | 431 | 18.8 (15.8 / 21.2) | 0.098, 0.219 | 0.69 | 40.2 | 19.9 | 6.5 |
| `hisway:bank20h` | 2144 | 19.9 (19.0 / 20.8) | 0.069, 0.264 | 0.79 | 44.2 | 21.8 | 5.2 |

## The moments (W.6): p50 (p25 / p75), N m, + toward the top of the face

| script | the push or bank hand: roll | its pitch | the yaw hand: roll / pitch p50 | coupling roll (rider) | coupling pitch (rider) | ankle abs aT p50 / p90, tS 0.25-3 s | ankle abs aT p50 / p90, tS 0-0.5 s | yaw hand toward the low side | yaw service abs(w_y - cmd) p50 / p90 rad/s | slip error p50 deg | beta - target p50 deg |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `hisway:bank20` | 39.8 (19.2 / 60.5) | 37.9 (17.0 / 56.1) | -0.4 / -1.0 | 30.9 (13.1 / 47.4) | 141.5 (123.3 / 162.8) | 30 / 67 | 39 / 120 | 6.9 (-5.1 / 18.6) | 0.153 / 0.404 | 1.55 | -0.04 |
| `hisway:bank20b` | 18.6 (-25.5 / 160.7) | 19.8 (-27.5 / 230.5) | -0.9 / -1.0 | 46.0 (-110.1 / 89.6) | 119.3 (-87.9 / 219.2) | 151 / 564 | 91 / 374 | 8.8 (-4.8 / 21.4) | 0.147 / 0.636 | 1.47 | -1.16 |
| `hisway:bank20h` | 76.0 (40.3 / 107.2) | 69.5 (36.9 / 99.2) | -0.4 / -0.9 | -3.6 (-30.1 / 28.9) | 61.9 (30.7 / 104.6) | 32 / 75 | 46 / 134 | 5.5 (-3.8 / 12.7) | 0.129 / 0.357 | 1.50 | -0.08 |

## The water's roll by part (mean, N m, + into the face)

| script | window | the water (p50) | B | P | Am | Rad | Fr | Bed | Fin | Rail | Fro | Suc |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `hisway:bank20` | 0-0.5 s (450) | -49.3 (-46.0) | -2.4 | -31.9 | -8.8 | -7.2 | -0.0 | 0.0 | 1.0 | 0.0 | 0.0 | 0.0 |
| `hisway:bank20` | 0.25-3 s (2490) | -70.7 (-72.7) | -3.4 | -57.9 | -2.0 | -6.7 | -0.1 | 0.0 | -0.8 | 0.0 | 0.0 | 0.0 |
| `hisway:bank20b` | 0-0.5 s (439) | -54.1 (-45.5) | -2.6 | -32.3 | -11.0 | -8.0 | -0.0 | 0.0 | -0.2 | 0.0 | 0.0 | 0.0 |
| `hisway:bank20b` | 0.25-3 s (431) | -57.0 (-52.9) | -3.1 | -40.0 | -6.8 | -9.1 | -0.0 | 0.0 | 1.9 | 0.1 | 0.0 | 0.0 |
| `hisway:bank20h` | 0-0.5 s (450) | -50.7 (-47.5) | -2.5 | -32.5 | -9.1 | -7.5 | -0.0 | 0.0 | 0.8 | 0.0 | 0.0 | 0.0 |
| `hisway:bank20h` | 0.25-3 s (2144) | -72.2 (-73.4) | -3.8 | -58.2 | -2.1 | -7.4 | -0.1 | 0.0 | -0.6 | 0.0 | 0.0 | 0.0 |

## The ride (W.6): falls, and at each time the rides standing, on the face, ahead of the crest and their ground speed

| script | rides (left out) | fell within 2 s / 4 s / by 8 s | 1 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 2 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 3 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 4 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 6 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 8 s: standing, on the face, aoc p50 m, ground speed p50 m/s |
|---|---|---|---|---|---|---|---|---|
| `hisway:bank20` | 15 (7) | 0 / 1 / 10 | 15, 15, 3.5, 9.1 | 15, 15, 4.7, 9.9 | 15, 14, 5.9, 9.7 | 14, 13, 5.9, 9.5 | 12, 12, 3.4, 9.4 | 5, 5, 1.8, 9.4 |
| `hisway:bank20b` | 15 (7) | 15 / 15 / 15 | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - |
| `hisway:bank20h` | 15 (7) | 3 / 4 / 12 | 13, 13, 3.5, 9.0 | 12, 12, 4.6, 9.8 | 12, 11, 5.5, 9.5 | 11, 10, 5.1, 9.3 | 9, 9, 3.3, 9.2 | 3, 3, 1.3, 8.8 |

## On the face (W.6): M a.s p50 (p25 / p75) and M a along the ground path (mean), N

| script | 0.25-1 s: steps, M a.s, M a along the path | 1-3 s: steps, M a.s, M a along the path |
|---|---|---|
| `hisway:bank20` | 690, -89 (-133 / -31), 78 | 1768, 35 (-24 / 83), 25 |
| `hisway:bank20b` | 431, -117 (-150 / -77), 88 | 0, - (- / -), - |
| `hisway:bank20h` | 664, -96 (-137 / -39), 81 | 1450, 40 (-25 / 87), 23 |

## V.7: holds the line?

- `hisway:bank20`: (a) M a.s p50 over tS 0.25-3 s on the face 4.4 N -> met; (b) at 4 s standing on the face at >= 8 m/s: 12 of 15 -> met; holds the line: yes
- `hisway:bank20b`: (a) M a.s p50 over tS 0.25-3 s on the face -116.9 N -> not met; (b) at 4 s standing on the face at >= 8 m/s: 0 of 15 -> not met; holds the line: no
- `hisway:bank20h`: (a) M a.s p50 over tS 0.25-3 s on the face -1.0 N -> met; (b) at 4 s standing on the face at >= 8 m/s: 9 of 15 -> met; holds the line: yes
