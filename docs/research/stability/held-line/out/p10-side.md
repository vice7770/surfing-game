# 3.9q phase 10, post hoc: the placed rides paired with his way, and the side load across the face (`tools/p10side.py`)

Not registered. A0, Big `vb`, seeds 1-8, 8 s. Phase 8's `hisway` and `hisway:place`, phase 9's `hisway:band` and `hisway:hold`, phase 10's `hisway:remount`.

## A. Phase 9's bins, with his way and the zero-turn re-mount on the same waves (falls by tS 2.0)

| the tilt at tS 0.25, deg | placed rides | placed falls | his way on the same waves | the re-mount on the same waves | placed falls where his way stands |
|---|---|---|---|---|---|
| 0-5 | 30 | 16 (0.53) | 9 (0.30) | 9 (0.30) | 9 |
| 5-10 | 16 | 10 (0.62) | 1 (0.06) | 1 (0.06) | 9 |
| 10-15 | 44 | 41 (0.93) | 0 (0.00) | 0 (0.00) | 41 |
| 15-up | 24 | 22 (0.92) | 0 (0.00) | 0 (0.00) | 22 |

| k, deg | placed rides | placed falls | his way on the same waves | the re-mount on the same waves | placed falls where his way stands |
|---|---|---|---|---|---|
| 0-15 | 30 | 16 (0.53) | 9 (0.30) | 9 (0.30) | 9 |
| 25-35 | 18 | 14 (0.78) | 0 (0.00) | 0 (0.00) | 14 |
| 35-45 | 31 | 29 (0.94) | 1 (0.03) | 1 (0.03) | 28 |
| 45-up | 35 | 30 (0.86) | 0 (0.00) | 0 (0.00) | 30 |

The placed rides under 5 deg of tilt, by arm (falls by tS 2 / rides; his way on the same waves): `hisway:place` 4 / 10 (his way 3); `hisway:band` 5 / 10 (his way 3); `hisway:hold` 7 / 10 (his way 3)

## B. Across the board: the slip, gravity and the water (tS 0.25 to the last standing frame, at most 1.5 s)

| script | frames | slip toward the low side, p50 / p90 deg | per ride max, p50 deg | gravity on board and rider along the side axis, toward the low side, p50 N | the water on that axis toward the high side, p50 N |
|---|---|---|---|---|---|
| `hisway` | 2969 | 0.2 / 1.3 | 1.3 | 16 | -1 |
| `hisway:place` | 2478 | 2.2 / 9.3 | 10.5 | 102 | 6 |
| `hisway:band` | 2571 | 1.5 / 9.3 | 11.4 | 71 | -10 |
| `hisway:hold` | 2210 | 1.4 / 5.5 | 6.1 | 75 | -0 |

(His way's rides are mostly two-sided, the board within 5 deg of the wave's travel: their slip is unsigned and their side axis is not read.)

The placed rides with 4 m/s or more along the board: the water's side force against the slip, by the slip's size

| \|slip\|, deg | frames | speed along the board, p50 m/s | the water against the slip, p50 N | the fins | the rails |
|---|---|---|---|---|---|
| 0-1 | 1120 | 6.5 | 5 | 3 | 0 |
| 1-2 | 1048 | 6.7 | 20 | 9 | 1 |
| 2-4 | 1593 | 7.1 | 42 | 19 | 2 |
| 4-8 | 1827 | 7.5 | 66 | 35 | 5 |
| 8-up | 1019 | 7.9 | 115 | 59 | 15 |

## C. The slip's size on the placed rides at a tilt of 10 deg or more (tS 0.25-2, + toward the low side)

| script | outcome by tS 2 | rides | per ride max slip, p50 (p25-p75) deg | per ride mean slip, p50 deg |
|---|---|---|---|---|
| `hisway:place` | falls | 21 | 14.7 (11.9-16.0) | 2.8 |
| `hisway:place` | standing | 2 | 12.8 (11.0-14.7) | -1.2 |
| `hisway:band` | falls | 18 | 12.7 (11.8-14.7) | 2.3 |
| `hisway:band` | standing | 3 | 16.6 (11.7-17.0) | 2.0 |
| `hisway:hold` | falls | 24 | 6.2 (5.7-6.6) | 1.8 |
