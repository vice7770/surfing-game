# 3.9q phase 9: the placed rides' early falls against the water's cross-slope (`tools/p9roll.py`, not registered)

p8 seeds 1-8 (`hisway`, `hisway:place`), p9 seeds 1,2,3,4,5,6,7,8 (`hisway:band`, `hisway:hold`); standing `o` rows from tS 0.1 s to the fall or tS 2; degrees, about the rider's own side axis. The start is not natural (Q.6).

| arm | rides | falls by 2 s | cross-slope roll - rail, p50 per ride | board roll in the world | rail against the water | rail range per ride | roll range per ride | the ankle at its bound, share of rows per ride | the pressure's roll moment, N m | the rider's |
|---|---|---|---|---|---|---|---|---|---|---|
| `p8 hisway` | 40 | 4 | 0.4 (0.2-0.9) | 0.8 (0.2-1.3) | 0.2 (0.1-0.4) | 2.7 (1.6-5.7) | 2.9 (2.1-6.2) | 0.0 (0.0-0.0) | 2.7 (1.7-4.0) | 3.0 (1.8-5.6) |
| `p8 hisway:place` | 40 | 30 | 11.0 (4.1-14.0) | 5.6 (3.4-10.2) | 4.8 (2.4-6.4) | 40.5 (32.0-44.3) | 40.1 (30.9-45.4) | 0.4 (0.1-0.5) | 27.1 (17.0-34.6) | 39.2 (26.6-45.8) |
| `p9 hisway:band` | 37 | 25 | 10.6 (4.0-13.3) | 4.7 (2.6-6.1) | 3.8 (2.1-5.8) | 31.4 (23.1-44.4) | 34.2 (23.9-39.6) | 0.3 (0.1-0.5) | 26.4 (11.5-33.6) | 37.6 (16.7-46.4) |
| `p9 hisway:hold` | 37 | 34 | 12.6 (4.7-15.1) | 9.5 (3.5-14.3) | 4.4 (1.5-10.8) | 26.5 (19.5-29.0) | 26.1 (20.0-28.5) | 0.0 (0.0-0.1) | 24.7 (19.7-30.4) | 51.7 (28.9-58.7) |

## The placed rides (all three placed arms together): falls by 2 s by k at the placement and by the cross-slope at tS 0.25

| k at the placement, deg | rides | falls by 2 s | share | their fall times, s (p25, p50, p75) |
|---|---|---|---|---|
| 0-15 | 30 | 16 | 0.53 | 1.04, 1.79, 1.88 |
| 15-25 | 0 | 0 | - | -, -, - |
| 25-35 | 18 | 14 | 0.78 | 1.39, 1.57, 1.63 |
| 35-45 | 31 | 29 | 0.94 | 1.25, 1.35, 1.47 |
| 45-90 | 35 | 30 | 0.86 | 0.94, 1.01, 1.31 |

| cross-slope at tS 0.25, deg | rides | falls by 2 s | share |
|---|---|---|---|
| 0-5 | 30 | 16 | 0.53 |
| 5-10 | 16 | 10 | 0.62 |
| 10-15 | 44 | 41 | 0.93 |
| 15-90 | 24 | 22 | 0.92 |

- `p8 hisway:place`: falls by 2 s with the bank over 10 deg and the cross-slope over 3 deg: 27; banked toward the low side 8, toward the high side 19
- `p9 hisway:band`: falls by 2 s with the bank over 10 deg and the cross-slope over 3 deg: 21; banked toward the low side 5, toward the high side 16
- `p9 hisway:hold`: falls by 2 s with the bank over 10 deg and the cross-slope over 3 deg: 29; banked toward the low side 29, toward the high side 0
