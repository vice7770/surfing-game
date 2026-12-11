# 3.9q phase 16: the hands inside the solve (amendment Y; `tools/p16hread.py`)

`p21/C`, Big seeds [1, 2, 3, 4]. U.7's 15 rides; steps standing, tS 0.25-3 s unless said. + tilts the board toward the top of the face.

## Controls (W.5 2-4), over every standing held step to 3 s

| script | roll: qAct on qTot + qH, slope, R2 | qAct on qTot alone, slope, R2 | pitch: mAct on mTot + mH, slope, R2 | mAct on mTot alone, slope, R2 | yaw: yTot + yH on I dw/dt, slope, R2 | yTot alone, slope, R2 | along s on the face: water + body + gravity on M a.s, slope, R2, residual p50 N |
|---|---|---|---|---|---|---|---|
| `hisway:lean10` | -, - (n 0) | -, - | -, - (n 0) | -, - | 1.0032, 0.9999 | 1.0032, 0.9999 (n 2568) | 1.0000, 1.0000, 0.14 (n 2069) |

## The tilt (W.6): beta, and its nose and rail parts by the coordinator's split

| script | steps | beta p50 (p10 / p90), deg | nose part, rail part (mean, sin units) | rail's share | heading from straight down p50, deg | roll p50, deg | nose up p50, deg |
|---|---|---|---|---|---|---|---|
| `hisway:lean10` | 2358 | 4.7 (2.6 / 14.8) | 0.056, 0.062 | 0.53 | 28.5 | 3.4 | 3.4 |

## The moments (W.6): p50 (p25 / p75), N m, + toward the top of the face

| script | the push or bank hand: roll | its pitch | the yaw hand: roll / pitch p50 | coupling roll (rider) | coupling pitch (rider) | ankle abs aT p50 / p90, tS 0.25-3 s | ankle abs aT p50 / p90, tS 0-0.5 s | yaw hand toward the low side | yaw service abs(w_y - cmd) p50 / p90 rad/s | slip error p50 deg | beta - target p50 deg |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `hisway:lean10` | - (- / -) | - (- / -) | -0.5 / 0.1 | 30.9 (20.6 / 45.7) | 130.6 (107.3 / 150.0) | 30 / 60 | 37 / 62 | 3.7 (0.6 / 8.9) | 0.053 / 0.225 | 0.65 | - |

## The water's roll by part (mean, N m, + into the face)

| script | window | the water (p50) | B | P | Am | Rad | Fr | Bed | Fin | Rail | Fro | Suc |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `hisway:lean10` | 0-0.5 s (450) | -44.8 (-43.1) | -2.1 | -29.1 | -8.5 | -6.5 | -0.0 | 0.0 | 1.4 | 0.0 | 0.0 | 0.0 |
| `hisway:lean10` | 0.25-3 s (2358) | -34.6 (-30.0) | -2.1 | -27.5 | -0.6 | -5.0 | -0.0 | 0.0 | 0.7 | 0.0 | 0.0 | 0.0 |

## The ride (W.6): falls, and at each time the rides standing, on the face, ahead of the crest and their ground speed

| script | rides (left out) | fell within 2 s / 4 s / by 8 s | 1 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 2 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 3 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 4 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 6 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 8 s: standing, on the face, aoc p50 m, ground speed p50 m/s |
|---|---|---|---|---|---|---|---|---|
| `hisway:lean10` | 15 (7) | 1 / 1 / 9 | 14, 14, 3.7, 9.3 | 14, 12, 5.9, 11.0 | 14, 4, 9.3, 10.8 | 14, 3, 12.0, 9.1 | 14, 3, 12.7, 5.7 | 6, 4, 5.7, 3.9 |

## On the face (W.6): M a.s p50 (p25 / p75) and M a along the ground path (mean), N

| script | 0.25-1 s: steps, M a.s, M a along the path | 1-3 s: steps, M a.s, M a along the path |
|---|---|---|
| `hisway:lean10` | 678, -142 (-176 / -108), 109 | 1181, -118 (-167 / -54), 92 |

## V.7: holds the line?

- `hisway:lean10`: (a) M a.s p50 over tS 0.25-3 s on the face -130.0 N -> not met; (b) at 4 s standing on the face at >= 8 m/s: 2 of 15 -> not met; holds the line: no
