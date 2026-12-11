# 3.9q phase 16: the hands inside the solve (amendment Y; `tools/p16hread.py`)

`p16m-sol/A0`, Big seeds [1, 2, 3, 4]. U.7's 15 rides; steps standing, tS 0.25-3 s unless said. + tilts the board toward the top of the face.

## Controls (W.5 2-4), over every standing held step to 3 s

| script | roll: qAct on qTot + qH, slope, R2 | qAct on qTot alone, slope, R2 | pitch: mAct on mTot + mH, slope, R2 | mAct on mTot alone, slope, R2 | yaw: yTot + yH on I dw/dt, slope, R2 | yTot alone, slope, R2 | along s on the face: water + body + gravity on M a.s, slope, R2, residual p50 N |
|---|---|---|---|---|---|---|---|
| `hisway:slip0` | -, - (n 0) | -, - | -, - (n 0) | -, - | 1.0019, 0.9999 | 1.0019, 0.9999 (n 2700) | 1.0000, 1.0000, 0.13 (n 2056) |
| `hisway:rail10` | 0.9999, 1.0000 (n 2700) | 0.9999, 1.0000 | 1.0013, 0.9986 (n 2700) | 1.0013, 0.9986 | 1.0010, 0.9999 | 1.0010, 0.9999 (n 2700) | 1.0000, 1.0000, 0.13 (n 2198) |

## The tilt (W.6): beta, and its nose and rail parts by the coordinator's split

| script | steps | beta p50 (p10 / p90), deg | nose part, rail part (mean, sin units) | rail's share | heading from straight down p50, deg | roll p50, deg | nose up p50, deg |
|---|---|---|---|---|---|---|---|
| `hisway:slip0` | 2490 | 1.9 (-0.2 / 13.0) | 0.053, 0.011 | 0.17 | 22.8 | 3.6 | 3.2 |
| `hisway:rail10` | 2490 | 2.5 (0.4 / 22.0) | 0.053, 0.055 | 0.51 | 28.5 | 2.5 | 3.3 |

## The moments (W.6): p50 (p25 / p75), N m, + toward the top of the face

| script | the push or bank hand: roll | its pitch | the yaw hand: roll / pitch p50 | coupling roll (rider) | coupling pitch (rider) | ankle abs aT p50 / p90, tS 0.25-3 s | ankle abs aT p50 / p90, tS 0-0.5 s | yaw hand toward the low side | yaw service abs(w_y - cmd) p50 / p90 rad/s | slip error p50 deg | beta - target p50 deg |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `hisway:slip0` | - (- / -) | - (- / -) | 0.0 / 0.0 | -15.6 (-27.3 / 2.9) | 125.0 (97.8 / 149.0) | 23 / 49 | 40 / 64 | 0.6 (-0.4 / 2.0) | 0.061 / 0.357 | 0.68 | - |
| `hisway:rail10` | 10.0 (10.0 / 10.0) | 0.0 (0.0 / 0.0) | 0.0 / 0.0 | -8.6 (-23.9 / 30.1) | 131.1 (105.8 / 149.8) | 24 / 51 | 34 / 57 | 0.8 (-0.3 / 3.1) | 0.078 / 0.351 | 0.95 | - |

## The water's roll by part (mean, N m, + into the face)

| script | window | the water (p50) | B | P | Am | Rad | Fr | Bed | Fin | Rail | Fro | Suc |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `hisway:slip0` | 0-0.5 s (450) | -47.9 (-43.8) | -2.0 | -28.9 | -12.4 | -6.2 | -0.0 | 0.0 | 1.5 | 0.0 | 0.0 | 0.0 |
| `hisway:slip0` | 0.25-3 s (2490) | 7.3 (15.8) | 1.0 | 9.1 | -3.9 | 0.7 | -0.0 | 0.0 | 0.5 | -0.0 | 0.0 | 0.0 |
| `hisway:rail10` | 0-0.5 s (450) | -52.3 (-48.9) | -2.2 | -32.9 | -11.5 | -6.6 | -0.0 | 0.0 | 0.8 | 0.0 | 0.0 | 0.0 |
| `hisway:rail10` | 0.25-3 s (2490) | -12.5 (-0.7) | -0.2 | -5.7 | -4.6 | -2.0 | -0.0 | 0.0 | 0.1 | -0.0 | 0.0 | 0.0 |

## The ride (W.6): falls, and at each time the rides standing, on the face, ahead of the crest and their ground speed

| script | rides (left out) | fell within 2 s / 4 s / by 8 s | 1 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 2 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 3 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 4 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 6 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 8 s: standing, on the face, aoc p50 m, ground speed p50 m/s |
|---|---|---|---|---|---|---|---|---|
| `hisway:slip0` | 15 (7) | 0 / 0 / 5 | 15, 15, 3.8, 9.5 | 15, 11, 6.5, 11.3 | 15, 4, 10.6, 10.6 | 15, 3, 13.1, 8.8 | 15, 1, 15.0, 5.1 | 10, 1, 8.2, 2.7 |
| `hisway:rail10` | 15 (7) | 0 / 0 / 11 | 15, 15, 3.6, 9.2 | 15, 14, 5.9, 11.1 | 15, 5, 9.8, 11.0 | 15, 4, 12.4, 9.2 | 15, 2, 14.1, 5.8 | 4, 1, 13.3, 6.0 |

## On the face (W.6): M a.s p50 (p25 / p75) and M a along the ground path (mean), N

| script | 0.25-1 s: steps, M a.s, M a along the path | 1-3 s: steps, M a.s, M a along the path |
|---|---|---|
| `hisway:slip0` | 690, -183 (-213 / -134), 122 | 1156, -145 (-198 / -90), 90 |
| `hisway:rail10` | 690, -129 (-160 / -92), 100 | 1298, -141 (-196 / -80), 90 |

## V.7: holds the line?

- `hisway:slip0`: (a) M a.s p50 over tS 0.25-3 s on the face -158.0 N -> not met; (b) at 4 s standing on the face at >= 8 m/s: 2 of 15 -> not met; holds the line: no
- `hisway:rail10`: (a) M a.s p50 over tS 0.25-3 s on the face -135.5 N -> not met; (b) at 4 s standing on the face at >= 8 m/s: 3 of 15 -> not met; holds the line: no
