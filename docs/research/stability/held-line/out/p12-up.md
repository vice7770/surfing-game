# 3.9q phase 12: the yaw split about the board's own up (amendment T.2c; `tools/p12up.py`)

Read only: the three closed ledgers (yaw on the world's up and roll on the board's forward in the `w` rows, pitch on its lateral axis in the `p` rows, PITCH=on) and the fins' tap's `wb`, from `p12/A0`, Big seeds [1, 2, 3, 4, 5, 6, 7, 8], A0, 8 s, fins 1. Window tS 0.25-1.5 s, standing; sliding steps |slip| >= 4 deg; `hisway:band` placed rides only. Torques in N m, signed so + turns the nose toward the side the board slides to; impulses in N m s.

## The closure (T.2c)

| arm | ledger | rows | arithmetic |total - parts| max, N m | slope on the motion (through the origin) | R2 |
|---|---|---|---|---|---|
| `hisway:band` | yaw, world up | 2571 | 0.003 | 0.999 | 0.9999 |
| `hisway:band` | roll, board forward | 2571 | 0.003 | 0.998 | 1.0000 |
| `hisway:band` | pitch, board -left | 2571 | 0.025 | 0.999 | 0.9920 |
| `hisway:band` | T_up, board up (reconstructed) | 2571 | - | 1.002 | 0.9997 |
| `hisway` | yaw, world up | 2969 | 0.003 | 1.000 | 1.0000 |
| `hisway` | roll, board forward | 2969 | 0.003 | 0.999 | 1.0000 |
| `hisway` | pitch, board -left | 2969 | 0.026 | 1.000 | 0.9999 |
| `hisway` | T_up, board up (reconstructed) | 2969 | - | 1.009 | 0.9954 |

- **The closure PASSES** (each axis and arm: slope 0.95-1.05, R2 >= 0.95).
- The angle between the body's up and the board's up (proxy |acos(uy) - acos(bu_y)|) on `hisway:band`: p50 3.0 deg, p90 8.6 deg (R split read; T.2c's line 20 deg).
- The angle between the body's up and the board's up (proxy |acos(uy) - acos(bu_y)|) on `hisway`: p50 4.8 deg, p90 10.0 deg (R split read; T.2c's line 20 deg).

## `hisway:band`

- Rides standing (placed): 37; window steps 2571; sliding steps 1236 (48.1 %); rides with 6 or more sliding steps 37.
- On the sliding steps: |slip| p50 7.3 deg; the board's yaw rate toward the slide about its own up p50 65.8 deg/s (p25 39.5, p75 106.6), about the world's up 63.4 deg/s; turning toward the slide about its own up on 98 % of them.

| part | about the board's up: p50, N m (p25 / p75) | pooled impulse, N m s | toward the slide, % of steps | about the world's up (T's read on these steps): p50 | pooled impulse |
|---|---|---|---|---|---|
| T, the board itself | 1.5 (-1.7 / 6.6) | 49.98 | 62 | 1.5 | 47.33 |
| W, the water | 34.3 (17.8 / 53.1) | 773.12 | 92 | -2.5 | -8.61 |
|   the fins | 24.1 (9.5 / 36.8) | 503.17 | 89 | 22.9 | 482.62 |
|   the rails | 1.0 (0.0 / 1.8) | 20.43 | 76 | 1.0 | 20.73 |
|   the hull (pressure, added mass, radiation) | 5.9 (0.7 / 12.9) | 177.14 | 80 | -26.2 | -523.01 |
|   the rest (buoyancy, friction, bed, froth, suction) | 2.9 (0.8 / 6.6) | 72.38 | 82 | 0.0 | 11.05 |
| R, the rider (the residual) | -30.9 (-49.9 / -16.2) | -723.63 | 7 | 5.2 | 54.58 |
|   R_L, the lower body held to the turn | -2.4 (-15.4 / 8.6) | -78.77 | 42 | -2.2 | -76.13 |
|   R_tw, the twist joint | -5.2 (-26.4 / 13.3) | -102.54 | 43 | -4.8 | -98.00 |
|   R_f, the feet (residual) | -20.4 (-39.9 / -10.3) | -542.32 | 10 | 11.8 | 228.71 |
| G, gyroscopic | 0.0 (-0.1 / 0.1) | 0.49 | 50 | 0.0 | 1.36 |

**The call per ride about the board's up** (6 or more sliding steps; impulses toward the slide):

| rides | n | rider-driven | water-driven | mixed | none | W p50, N m s | R p50 | T p50 | fins | hull | rails | rest | R_L | R_tw | R_f |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| all | 37 | 1 | 36 | 0 | 0 | 23.00 | -21.09 | 1.14 | 13.49 | 4.28 | 0.62 | 1.99 | -1.12 | -3.05 | -15.89 |
| fell within 2 s | 25 | 1 | 24 | 0 | 0 | 24.58 | -22.95 | 1.77 | 18.88 | 4.38 | 0.72 | 2.22 | -2.10 | -3.12 | -17.85 |
| survived 2 s | 12 | 0 | 12 | 0 | 0 | 11.42 | -11.10 | 0.27 | 6.00 | 2.94 | 0.33 | 1.52 | -0.36 | -2.13 | -7.16 |

- **The arm's call about the board's up (T.4's rules): water-driven** (36 of 37 rides water; pooled W 773.12, R -723.63 N m s). The same rides about the world's up: rider 23, water 13, mixed 1, none 0.
- Pooled |hull| about the board's up over the world's: 0.34; |R_f|: 2.37.

## `hisway`

- Rides standing: 40; window steps 2969; sliding steps 89 (3.0 %); rides with 6 or more sliding steps 4.
- On the sliding steps: |slip| p50 7.9 deg; the board's yaw rate toward the slide about its own up p50 21.3 deg/s (p25 2.1, p75 37.1), about the world's up 27.8 deg/s; turning toward the slide about its own up on 76 % of them.

| part | about the board's up: p50, N m (p25 / p75) | pooled impulse, N m s | toward the slide, % of steps | about the world's up (T's read on these steps): p50 | pooled impulse |
|---|---|---|---|---|---|
| T, the board itself | 0.3 (-1.2 / 0.9) | -0.26 | 57 | 0.3 | 0.14 |
| W, the water | 7.1 (3.3 / 14.7) | 16.93 | 90 | 1.3 | -9.93 |
|   the fins | 6.1 (-13.3 / 12.3) | 4.04 | 64 | 2.3 | 2.99 |
|   the rails | -0.3 (-0.6 / 0.6) | -0.40 | 44 | -0.2 | 0.01 |
|   the hull (pressure, added mass, radiation) | 1.0 (-4.0 / 10.6) | 4.44 | 56 | -4.0 | -12.90 |
|   the rest (buoyancy, friction, bed, froth, suction) | 4.2 (-6.4 / 18.4) | 8.84 | 64 | 0.2 | -0.03 |
| R, the rider (the residual) | -6.7 (-12.3 / -3.3) | -16.97 | 15 | -3.3 | 9.79 |
|   R_L, the lower body held to the turn | -0.2 (-2.0 / 2.1) | 4.56 | 47 | -0.1 | 2.70 |
|   R_tw, the twist joint | -2.0 (-13.0 / 7.8) | -10.66 | 43 | -1.7 | -6.99 |
|   R_f, the feet (residual) | -3.7 (-13.9 / 1.7) | -10.87 | 39 | 3.2 | 14.08 |
| G, gyroscopic | -0.1 (-0.4 / 0.2) | -0.22 | 40 | 0.2 | 0.28 |

**The call per ride about the board's up** (6 or more sliding steps; impulses toward the slide):

| rides | n | rider-driven | water-driven | mixed | none | W p50, N m s | R p50 | T p50 | fins | hull | rails | rest | R_L | R_tw | R_f |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| all | 4 | 0 | 4 | 0 | 0 | 4.30 | -4.52 | -0.10 | 2.71 | 1.44 | 0.01 | 0.69 | 1.38 | -3.18 | -2.26 |
| fell within 2 s | 3 | 0 | 3 | 0 | 0 | 2.36 | -2.84 | -0.14 | 2.44 | 1.17 | -0.24 | 0.57 | 1.01 | -3.32 | 0.76 |
| survived 2 s | 1 | 0 | 1 | 0 | 0 | 6.53 | -6.58 | -0.05 | 2.98 | 2.46 | 0.28 | 0.81 | 1.74 | -3.04 | -5.28 |

- **The arm's call about the board's up (T.4's rules): water-driven** (4 of 4 rides water; pooled W 16.51, R -16.62 N m s). The same rides about the world's up: rider 2, water 2, mixed 0, none 0.
- Pooled |hull| about the board's up over the world's: 0.34; |R_f|: 0.77.

