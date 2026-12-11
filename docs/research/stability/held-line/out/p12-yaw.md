# 3.9q phase 12: the yaw split on the gentle line (amendment T; `tools/p12yaw.py`)

Read only: the closed yaw ledger in the `w` rows already on disk (PROBE on by default since 3.6c). `hisway:band` placed rides from `p9/A0`, `hisway` from `p8/A0`, Big seeds [1, 2, 3, 4, 5, 6, 7, 8], A0, 8 s. Window tS 0.25-1.5 s, standing; sliding steps |slip| >= 4 deg. Torques in N m, the step's mean about the world's up, signed so + turns the nose toward the side the board slides to; impulses in N m s.

## The closure (T.3)

| arm | rows | arithmetic: |T - (W + R + G)| p50 / max, N m | T on the observed yaw acceleration: fitted inertia, kg m2 | R2 |
|---|---|---|---|---|
| `hisway:band` | 2571 | 0.0010 / 0.0030 | 0.423 | 0.8751 |
| `hisway` | 2969 | 0.0010 / 0.0030 | 0.384 | 0.8658 |

- **The closure against the motion FAILS** (T.3: R2 >= 0.90 on each arm, the inertias within 15 %: 9.7 %).

**T.3b, the corrected check** (`p11x1` seeds 1-5; T against (R I_b R^T dw)_y / dt, no fitted parameter):

| arm | rows | slope of T on the prediction (through the origin) | R2 | |T - prediction| p50 / p90, N m |
|---|---|---|---|---|
| `hisway:band` | 1758 | 0.999 | 0.9999 | 0.007 / 0.072 |
| `hisway` | 1935 | 0.999 | 1.0000 | 0.001 / 0.005 |

- **T.3b PASSES** (slope 0.95-1.05 and R2 >= 0.95 on each arm).
- `low` (the lower body's yaw inertia) on `hisway:band`: p50 1.249 kg m2; its spread within a ride (max - min over p50) p50 0.141, max 0.216.
- `low` (the lower body's yaw inertia) on `hisway`: p50 1.251 kg m2; its spread within a ride (max - min over p50) p50 0.104, max 0.164.

## `hisway:band`

- Rides standing (placed): 37; window steps 2571; sliding steps 1236 (48.1 %); rides with 6 or more sliding steps 37.
- On the sliding steps: |slip| p50 7.3 deg; the board's yaw rate toward the slide p50 63.4 deg/s (p25 39.5, p75 104.7); turning toward the slide on 99 % of them; its yaw accelerating toward the slide on 54 %.

| part | p50 over the sliding steps, N m (p25 / p75) | pooled impulse, N m s | toward the slide on, % of steps |
|---|---|---|---|
| T, the board itself (I dw/dt) | 1.5 (-1.9 / 6.5) | 47.33 | 63 |
| W, the water | -2.5 (-19.0 / 16.9) | -8.61 | 45 |
|   the fins | 22.9 (9.0 / 35.4) | 482.62 | 89 |
|   the rails | 1.0 (0.1 / 1.7) | 20.73 | 78 |
|   the hull (pressure, added mass, radiation) | -26.2 (-38.9 / -10.9) | -523.01 | 12 |
|   the rest (buoyancy, friction, bed, froth, suction) | 0.0 (-1.1 / 2.9) | 11.05 | 50 |
| R, the rider (the residual) | 5.2 (-16.9 / 22.1) | 54.58 | 58 |
|   R_L, the lower body held to the turn | -2.2 (-14.9 / 8.0) | -76.13 | 42 |
|   R_tw, the twist joint | -4.8 (-25.2 / 12.9) | -98.00 | 43 |
|   R_f, the feet (residual) | 11.8 (-1.5 / 26.0) | 228.71 | 72 |
| G, gyroscopic | 0.0 (-0.1 / 0.1) | 1.36 | 50 |

- R_L against the board's yaw acceleration on 86 % of the sliding steps.

**The call per ride** (6 or more sliding steps; impulses toward the slide):

| rides | n | rider-driven | water-driven | mixed | none | W impulse p50, N m s | R impulse p50 | T impulse p50 | fins | hull | rails | R_tw | R_f | R_L |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| all | 37 | 23 | 13 | 1 | 0 | -0.57 | 0.80 | 1.17 | 13.10 | -16.15 | 0.63 | -3.11 | 6.43 | -1.18 |
| fell within 2 s | 25 | 12 | 12 | 1 | 0 | 0.96 | 0.21 | 1.71 | 18.16 | -17.99 | 0.72 | -3.13 | 6.43 | -1.92 |
| survived 2 s | 12 | 11 | 1 | 0 | 0 | -2.16 | 3.56 | 0.17 | 5.83 | -6.21 | 0.32 | -2.14 | 5.56 | -0.36 |

- **The arm's call (T.4): mixed** (23 of 37 rides rider; pooled W -8.61, R 54.58 N m s).

## `hisway`

- Rides standing: 40; window steps 2969; sliding steps 89 (3.0 %); rides with 6 or more sliding steps 4.
- On the sliding steps: |slip| p50 7.9 deg; the board's yaw rate toward the slide p50 27.8 deg/s (p25 10.4, p75 51.9); turning toward the slide on 96 % of them; its yaw accelerating toward the slide on 57 %.

| part | p50 over the sliding steps, N m (p25 / p75) | pooled impulse, N m s | toward the slide on, % of steps |
|---|---|---|---|
| T, the board itself (I dw/dt) | 0.3 (-0.9 / 1.1) | 0.14 | 56 |
| W, the water | 1.3 (-36.7 / 17.1) | -9.93 | 52 |
|   the fins | 2.3 (-8.2 / 8.8) | 2.99 | 64 |
|   the rails | -0.2 (-0.5 / 0.5) | 0.01 | 44 |
|   the hull (pressure, added mass, radiation) | -4.0 (-29.1 / 7.7) | -12.90 | 43 |
|   the rest (buoyancy, friction, bed, froth, suction) | 0.2 (-0.1 / 0.5) | -0.03 | 69 |
| R, the rider (the residual) | -3.3 (-16.9 / 37.3) | 9.79 | 47 |
|   R_L, the lower body held to the turn | -0.1 (-1.7 / 1.8) | 2.70 | 47 |
|   R_tw, the twist joint | -1.7 (-10.3 / 6.5) | -6.99 | 43 |
|   R_f, the feet (residual) | 3.2 (-9.1 / 32.8) | 14.08 | 55 |
| G, gyroscopic | 0.2 (-0.0 / 0.3) | 0.28 | 65 |

- R_L against the board's yaw acceleration on 75 % of the sliding steps.

**The call per ride** (6 or more sliding steps; impulses toward the slide):

| rides | n | rider-driven | water-driven | mixed | none | W impulse p50, N m s | R impulse p50 | T impulse p50 | fins | hull | rails | R_tw | R_f | R_L |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| all | 4 | 2 | 2 | 0 | 0 | 0.98 | -0.88 | -0.09 | 2.24 | -2.46 | -0.01 | -2.28 | 0.97 | 0.58 |
| fell within 2 s | 3 | 1 | 2 | 0 | 0 | 5.67 | -5.37 | -0.11 | 1.61 | 2.01 | -0.19 | -1.80 | -2.98 | 0.45 |
| survived 2 s | 1 | 1 | 0 | 0 | 0 | -3.71 | 3.62 | -0.07 | 2.88 | -6.93 | 0.27 | -3.02 | 4.92 | 1.72 |

- **The arm's call (T.4): mixed** (2 of 4 rides rider; pooled W -8.14, R 7.95 N m s).

