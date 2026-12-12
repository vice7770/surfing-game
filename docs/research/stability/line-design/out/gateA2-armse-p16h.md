# 3.9q phase 16: the hands inside the solve (amendment Y; `tools/p16hread.py`)

`armse/A0`, Big seeds [1, 2, 3, 4]. U.7's 15 rides; steps standing, tS 0.25-3 s unless said. + tilts the board toward the top of the face.

## Controls (W.5 2-4), over every standing held step to 3 s

| script | roll: qAct on qTot + qH, slope, R2 | qAct on qTot alone, slope, R2 | pitch: mAct on mTot + mH, slope, R2 | mAct on mTot alone, slope, R2 | yaw: yTot + yH on I dw/dt, slope, R2 | yTot alone, slope, R2 | along s on the face: water + body + gravity on M a.s, slope, R2, residual p50 N |
|---|---|---|---|---|---|---|---|
| `hisway:slip0` | -, - (n 0) | -, - | -, - (n 0) | -, - | 1.0018, 1.0000 | 1.0018, 1.0000 (n 2700) | 1.0000, 1.0000, 0.13 (n 2116) |
| `hisway:bank20` | 1.0001, 1.0000 (n 2700) | 1.0001, 1.0000 | 0.9985, 0.9999 (n 2700) | 0.9985, 0.9999 | 1.0013, 0.9999 | 1.0013, 0.9999 (n 2700) | 1.0000, 1.0000, 0.13 (n 2668) |
| `hisway:lineA3e` | 1.0001, 1.0000 (n 2602) | 1.0001, 1.0000 | 0.9989, 0.9999 (n 2602) | 0.9989, 0.9999 | 1.0018, 0.9998 | 1.0018, 0.9998 (n 2602) | 1.0000, 1.0000, 0.13 (n 2602) |
| `hisway:lineA4e` | 0.9983, 1.0000 (n 1874) | 0.9983, 1.0000 | 0.9952, 0.9994 (n 1874) | 0.9952, 0.9994 | 1.0023, 0.9982 | 1.0023, 0.9982 (n 1874) | 1.0000, 1.0000, 0.14 (n 1874) |

## The tilt (W.6): beta, and its nose and rail parts by the coordinator's split

| script | steps | beta p50 (p10 / p90), deg | nose part, rail part (mean, sin units) | rail's share | heading from straight down p50, deg | roll p50, deg | nose up p50, deg |
|---|---|---|---|---|---|---|---|
| `hisway:slip0` | 2490 | 2.1 (-0.2 / 17.2) | 0.054, 0.027 | 0.34 | 24.5 | 4.7 | 3.4 |
| `hisway:bank20` | 2490 | 20.0 (19.2 / 20.6) | 0.077, 0.258 | 0.77 | 45.2 | 21.1 | 6.1 |
| `hisway:lineA3e` | 2392 | 20.8 (15.7 / 25.2) | 0.075, 0.273 | 0.78 | 47.5 | 22.8 | 6.0 |
| `hisway:lineA4e` | 1664 | 20.0 (13.4 / 24.9) | 0.080, 0.246 | 0.75 | 44.1 | 21.7 | 5.9 |

## The moments (W.6): p50 (p25 / p75), N m, + toward the top of the face

| script | the push or bank hand: roll | its pitch | the yaw hand: roll / pitch p50 | coupling roll (rider) | coupling pitch (rider) | ankle abs aT p50 / p90, tS 0.25-3 s | ankle abs aT p50 / p90, tS 0-0.5 s | yaw hand toward the low side | yaw service abs(w_y - cmd) p50 / p90 rad/s | slip error p50 deg | beta - target p50 deg |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `hisway:slip0` | - (- / -) | - (- / -) | -0.5 / 0.3 | -13.6 (-28.1 / 21.1) | 130.7 (104.4 / 149.4) | 26 / 55 | 41 / 61 | 3.3 (-0.0 / 8.9) | 0.044 / 0.190 | 0.73 | - |
| `hisway:bank20` | 39.8 (19.2 / 60.5) | 37.9 (17.0 / 56.1) | -0.4 / -1.0 | 30.9 (13.1 / 47.4) | 141.5 (123.3 / 162.8) | 30 / 67 | 39 / 120 | 6.9 (-5.1 / 18.6) | 0.153 / 0.404 | 1.55 | -0.04 |
| `hisway:lineA3e` | 37.6 (13.6 / 61.7) | 34.0 (12.6 / 54.2) | -0.6 / -0.9 | 35.2 (13.1 / 56.3) | 143.4 (120.7 / 172.3) | 33 / 78 | 39 / 120 | 7.3 (-8.0 / 20.4) | 0.174 / 0.426 | 1.84 | -0.03 |
| `hisway:lineA4e` | 17.3 (-1.0 / 51.6) | 18.1 (-1.2 / 53.3) | 0.0 / 0.0 | 37.0 (5.5 / 67.2) | 144.2 (112.8 / 181.4) | 49 / 277 | 39 / 120 | 0.0 (0.0 / 0.0) | 0.275 / 0.952 | 1.98 | -0.00 |

## The water's roll by part (mean, N m, + into the face)

| script | window | the water (p50) | B | P | Am | Rad | Fr | Bed | Fin | Rail | Fro | Suc |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `hisway:slip0` | 0-0.5 s (450) | -48.0 (-46.0) | -2.3 | -31.9 | -8.2 | -6.9 | -0.0 | 0.0 | 1.2 | 0.0 | 0.0 | 0.0 |
| `hisway:slip0` | 0.25-3 s (2490) | 4.3 (14.6) | 0.5 | 4.9 | -1.0 | -0.9 | -0.0 | 0.0 | 0.9 | -0.0 | 0.0 | 0.0 |
| `hisway:bank20` | 0-0.5 s (450) | -49.3 (-46.0) | -2.4 | -31.9 | -8.8 | -7.2 | -0.0 | 0.0 | 1.0 | 0.0 | 0.0 | 0.0 |
| `hisway:bank20` | 0.25-3 s (2490) | -70.7 (-72.7) | -3.4 | -57.9 | -2.0 | -6.7 | -0.1 | 0.0 | -0.8 | 0.0 | 0.0 | 0.0 |
| `hisway:lineA3e` | 0-0.5 s (450) | -49.3 (-46.0) | -2.4 | -31.9 | -8.8 | -7.2 | -0.0 | 0.0 | 1.0 | 0.0 | 0.0 | 0.0 |
| `hisway:lineA3e` | 0.25-3 s (2392) | -72.0 (-73.2) | -3.3 | -58.8 | -2.3 | -6.9 | -0.1 | 0.0 | -0.7 | 0.0 | 0.0 | 0.0 |
| `hisway:lineA4e` | 0-0.5 s (450) | -49.3 (-46.0) | -2.4 | -31.9 | -8.8 | -7.2 | -0.0 | 0.0 | 1.0 | 0.0 | 0.0 | 0.0 |
| `hisway:lineA4e` | 0.25-3 s (1664) | -61.5 (-62.2) | -3.0 | -48.6 | -2.2 | -6.9 | -0.0 | 0.0 | -0.8 | 0.0 | 0.0 | 0.0 |

## The ride (W.6): falls, and at each time the rides standing, on the face, ahead of the crest and their ground speed

| script | rides (left out) | fell within 2 s / 4 s / by 8 s | 1 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 2 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 3 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 4 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 6 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 8 s: standing, on the face, aoc p50 m, ground speed p50 m/s |
|---|---|---|---|---|---|---|---|---|
| `hisway:slip0` | 15 (7) | 0 / 0 / 8 | 15, 15, 3.7, 9.3 | 15, 11, 6.1, 11.2 | 15, 4, 10.2, 10.8 | 15, 3, 13.1, 8.9 | 15, 0, 15.3, 5.2 | 7, 0, 11.3, 3.9 |
| `hisway:bank20` | 15 (7) | 0 / 1 / 10 | 15, 15, 3.5, 9.1 | 15, 15, 4.7, 9.9 | 15, 14, 5.9, 9.7 | 14, 13, 5.9, 9.5 | 12, 12, 3.4, 9.4 | 5, 5, 1.8, 9.4 |
| `hisway:lineA3e` | 15 (7) | 1 / 2 / 2 | 15, 15, 3.5, 9.1 | 14, 14, 4.4, 9.8 | 14, 14, 5.0, 10.0 | 13, 13, 5.1, 10.1 | 13, 13, 4.8, 10.1 | 13, 13, 5.2, 9.6 |
| `hisway:lineA4e` | 15 (7) | 7 / 14 / 14 | 15, 15, 3.5, 9.1 | 8, 8, 4.6, 9.4 | 2, 2, 4.3, 9.3 | 1, 1, 4.5, 9.8 | 1, 1, 4.6, 9.2 | 1, 1, 4.2, 8.2 |

## On the face (W.6): M a.s p50 (p25 / p75) and M a along the ground path (mean), N

| script | 0.25-1 s: steps, M a.s, M a along the path | 1-3 s: steps, M a.s, M a along the path |
|---|---|---|
| `hisway:slip0` | 690, -148 (-176 / -116), 111 | 1216, -153 (-203 / -103), 95 |
| `hisway:bank20` | 690, -89 (-133 / -31), 78 | 1768, 35 (-24 / 83), 25 |
| `hisway:lineA3e` | 690, -89 (-133 / -31), 78 | 1702, 31 (-32 / 81), 26 |
| `hisway:lineA4e` | 690, -89 (-133 / -31), 78 | 974, 4 (-71 / 76), 26 |

## V.7: holds the line?

- `hisway:slip0`: (a) M a.s p50 over tS 0.25-3 s on the face -151.6 N -> not met; (b) at 4 s standing on the face at >= 8 m/s: 2 of 15 -> not met; holds the line: no
- `hisway:bank20`: (a) M a.s p50 over tS 0.25-3 s on the face 4.4 N -> met; (b) at 4 s standing on the face at >= 8 m/s: 12 of 15 -> met; holds the line: yes
- `hisway:lineA3e`: (a) M a.s p50 over tS 0.25-3 s on the face -4.6 N -> met; (b) at 4 s standing on the face at >= 8 m/s: 13 of 15 -> met; holds the line: yes
- `hisway:lineA4e`: (a) M a.s p50 over tS 0.25-3 s on the face -42.4 N -> not met; (b) at 4 s standing on the face at >= 8 m/s: 1 of 15 -> not met; holds the line: no
