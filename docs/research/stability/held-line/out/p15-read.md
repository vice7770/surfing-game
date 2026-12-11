# 3.9q phase 15: the constant push (amendment W; `tools/p15read.py`)

`p15/A0`, Big seeds [1, 2, 3, 4]. U.7's 15 rides; steps standing, tS 0.25-3 s unless said. + tilts the board toward the top of the face.

## Controls (W.5 2-4), over every standing held step to 3 s

| script | roll: qAct on qTot + qH, slope, R2 | qAct on qTot alone, slope, R2 | pitch: mAct on mTot + mH, slope, R2 | mAct on mTot alone, slope, R2 | yaw: yTot + yH on I dw/dt, slope, R2 | yTot alone, slope, R2 | along s on the face: water + body + gravity on M a.s, slope, R2, residual p50 N |
|---|---|---|---|---|---|---|---|
| `hisway:slip0` | -, - (n 0) | -, - | -, - (n 0) | -, - | 1.0019, 0.9999 | 1.0019, 0.9999 (n 2700) | 1.0000, 1.0000, 0.13 (n 2056) |
| `hisway:rail10` | 0.9985, 1.0000 (n 334) | -0.0974, 0.1232 | 0.9840, 0.9952 (n 334) | 0.9840, 0.9952 | 0.9941, 0.9999 | 0.9789, 0.9994 (n 334) | 1.0000, 1.0000, 0.13 (n 334) |
| `hisway:rail20` | 1.0016, 1.0000 (n 209) | -0.1479, 0.1688 | 0.9471, 0.9929 (n 209) | 0.9471, 0.9929 | 0.9868, 0.9998 | 0.9480, 0.9987 (n 209) | 1.0000, 1.0000, 0.14 (n 209) |
| `hisway:rail40` | 1.0035, 0.9999 (n 101) | 0.0152, 0.0032 | 1.0688, 0.9884 (n 101) | 1.0688, 0.9884 | 1.0080, 0.9997 | 0.9621, 0.9890 (n 101) | 1.0002, 1.0000, 0.14 (n 101) |
| `hisway:nose20` | 1.0085, 0.9999 (n 2189) | 1.0085, 0.9999 | 1.0011, 0.9986 (n 2189) | 0.0805, 0.1564 | 1.0105, 0.9989 | 1.2375, 0.9481 (n 2189) | 1.0000, 1.0000, 0.13 (n 2142) |
| `hisway:nose40` | 1.0074, 0.9999 (n 645) | 1.0074, 0.9999 | 0.9994, 0.9987 (n 645) | 0.0664, 0.1052 | 1.0110, 0.9982 | 1.3702, 0.8903 (n 645) | 1.0000, 1.0000, 0.13 (n 645) |

## The tilt (W.6): beta, and its nose and rail parts by the coordinator's split

| script | steps | beta p50 (p10 / p90), deg | nose part, rail part (mean, sin units) | rail's share | heading from straight down p50, deg | roll p50, deg | nose up p50, deg |
|---|---|---|---|---|---|---|---|
| `hisway:slip0` | 2490 | 1.9 (-0.2 / 13.0) | 0.053, 0.011 | 0.17 | 22.8 | 3.6 | 3.2 |
| `hisway:rail10` | 124 | 27.6 (23.1 / 32.3) | 0.087, 0.372 | 0.81 | 51.8 | 28.6 | 8.2 |
| `hisway:rail20` | 8 | 37.9 (34.7 / 42.8) | 0.071, 0.465 | 0.87 | 42.5 | 46.7 | 5.5 |
| `hisway:rail40` | 0 | - (- / -) | -, - | - | - | - | - |
| `hisway:nose20` | 1979 | 18.3 (8.2 / 54.3) | 0.344, 0.018 | 0.05 | 25.4 | 4.1 | 19.5 |
| `hisway:nose40` | 435 | 24.8 (17.1 / 61.2) | 0.393, 0.071 | 0.15 | 38.9 | 6.1 | 24.4 |

## The moments (W.6): p50 (p25 / p75), N m, + toward the top of the face

| script | the push: roll | the push: pitch | coupling roll qRid | coupling pitch mRid | ankle abs aT p50 / p90, tS 0.25-3 s | ankle abs aT p50 / p90, tS 0-0.5 s | yaw hand toward the low side |
|---|---|---|---|---|---|---|---|
| `hisway:slip0` | - (- / -) | - (- / -) | -15.6 (-27.3 / 2.9) | 125.0 (97.8 / 149.0) | 23 / 49 | 40 / 64 | 0.6 (-0.4 / 2.0) |
| `hisway:rail10` | 10.0 (10.0 / 10.0) | 0.0 (0.0 / 0.0) | -102.3 (-117.2 / -74.0) | 235.8 (212.6 / 265.7) | 150 / 484 | 63 / 269 | 32.7 (29.1 / 37.6) |
| `hisway:rail20` | 20.0 (20.0 / 20.0) | 0.0 (0.0 / 0.0) | -143.4 (-160.4 / -129.7) | 287.4 (271.9 / 315.0) | 907 / 1106 | 158 / 543 | 39.1 (34.7 / 43.6) |
| `hisway:rail40` | - (- / -) | - (- / -) | - (- / -) | - (- / -) | - / - | 363 / 975 | - (- / -) |
| `hisway:nose20` | 0.0 (0.0 / 0.0) | 20.0 (20.0 / 20.0) | -8.2 (-18.1 / 1.6) | 51.7 (15.7 / 88.9) | 7 / 24 | 16 / 49 | 4.4 (0.8 / 8.3) |
| `hisway:nose40` | 0.0 (0.0 / 0.0) | 40.0 (40.0 / 40.0) | -16.8 (-31.5 / -5.6) | -48.7 (-90.6 / 98.4) | 14 / 53 | 14 / 50 | 4.2 (0.3 / 11.3) |

## The ride (W.6): falls, and at each time the rides standing, on the face, ahead of the crest and their ground speed

| script | rides (left out) | fell within 2 s / 4 s / by 8 s | 1 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 2 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 3 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 4 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 6 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 8 s: standing, on the face, aoc p50 m, ground speed p50 m/s |
|---|---|---|---|---|---|---|---|---|
| `hisway:slip0` | 15 (7) | 0 / 0 / 5 | 15, 15, 3.8, 9.5 | 15, 11, 6.5, 11.3 | 15, 4, 10.6, 10.6 | 15, 3, 13.1, 8.8 | 15, 1, 15.0, 5.1 | 10, 1, 8.2, 2.7 |
| `hisway:rail10` | 15 (7) | 15 / 15 / 15 | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - |
| `hisway:rail20` | 15 (7) | 15 / 15 / 15 | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - |
| `hisway:rail40` | 15 (7) | 15 / 15 / 15 | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - |
| `hisway:nose20` | 15 (7) | 3 / 12 / 15 | 13, 13, 3.0, 7.1 | 12, 12, 3.0, 6.3 | 6, 4, 6.4, 7.0 | 3, 1, 7.2, 4.2 | 1, 1, 1.8, 4.8 | 0, 0, -, - |
| `hisway:nose40` | 15 (7) | 14 / 15 / 15 | 3, 3, 3.0, 4.6 | 1, 1, 1.8, 3.8 | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - |

## On the face (W.6): M a.s p50 (p25 / p75) and M a along the ground path (mean), N

| script | 0.25-1 s: steps, M a.s, M a along the path | 1-3 s: steps, M a.s, M a along the path |
|---|---|---|
| `hisway:slip0` | 690, -183 (-213 / -134), 122 | 1156, -145 (-198 / -90), 90 |
| `hisway:rail10` | 124, 218 (178 / 267), -89 | 0, - (- / -), - |
| `hisway:rail20` | 8, 252 (171 / 337), -23 | 0, - (- / -), - |
| `hisway:rail40` | 0, - (- / -), - | 0, - (- / -), - |
| `hisway:nose20` | 669, 34 (-46 / 81), -110 | 1263, 47 (-21 / 171), -129 |
| `hisway:nose40` | 357, 143 (70 / 208), -260 | 78, 92 (-14 / 409), -228 |

## V.7: holds the line?

- `hisway:slip0`: (a) M a.s p50 over tS 0.25-3 s on the face -158.0 N -> not met; (b) at 4 s standing on the face at >= 8 m/s: 2 of 15 -> not met; holds the line: no
- `hisway:rail10`: (a) M a.s p50 over tS 0.25-3 s on the face 218.1 N -> not met; (b) at 4 s standing on the face at >= 8 m/s: 0 of 15 -> not met; holds the line: no
- `hisway:rail20`: (a) M a.s p50 over tS 0.25-3 s on the face 252.1 N -> not met; (b) at 4 s standing on the face at >= 8 m/s: 0 of 15 -> not met; holds the line: no
- `hisway:rail40`: (a) M a.s p50 over tS 0.25-3 s on the face - N -> not met; (b) at 4 s standing on the face at >= 8 m/s: 0 of 15 -> not met; holds the line: no
- `hisway:nose20`: (a) M a.s p50 over tS 0.25-3 s on the face 41.8 N -> not met; (b) at 4 s standing on the face at >= 8 m/s: 0 of 15 -> not met; holds the line: no
- `hisway:nose40`: (a) M a.s p50 over tS 0.25-3 s on the face 141.1 N -> not met; (b) at 4 s standing on the face at >= 8 m/s: 0 of 15 -> not met; holds the line: no
