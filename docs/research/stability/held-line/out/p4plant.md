## The control (M.2): the 9 m/s cells against RAIL_PLANT and settled-long.jsonl

- 9 m/s at 0°: settled {'roll': True, 'slip': True, 'yaw': True, 'rate': True} (3.2m: {'roll': False, 'slip': True, 'yaw': True, 'rate': True})
- 9 m/s at 10°: settled {'roll': True, 'slip': False, 'yaw': True, 'rate': True} (3.2m: {'roll': True, 'slip': False, 'yaw': True, 'rate': True})
- 9 m/s at 15°: settled {'roll': True, 'slip': True, 'yaw': True, 'rate': True} (3.2m: {'roll': True, 'slip': True, 'yaw': True, 'rate': True})
- 9 m/s at 20°: settled {'roll': True, 'slip': True, 'yaw': True, 'rate': True} (3.2m: {'roll': True, 'slip': True, 'yaw': True, 'rate': True})
- 9 m/s at 30°: settled {'roll': True, 'slip': False, 'yaw': True, 'rate': True} (3.2m: {'roll': True, 'slip': False, 'yaw': True, 'rate': True})
- 9 m/s at 40°: settled {'roll': True, 'slip': True, 'yaw': True, 'rate': True} (3.2m: {'roll': True, 'slip': True, 'yaw': True, 'rate': True})

80 settled numbers compared on 6 of 6 cells; 0 miss; 48 of 72 derivatives equal to settled-long.jsonl to the last digit.
CONTROL PASS

## The cells


### 9 m/s

| rail | trim yaw rad/s | slip ° | pitch ° | yaw spread | pitch spread | pull | roll [N, Y, K] | slip [N, Y, K] | yaw [N, Y, K] | rate [N, Y, K] | unsettled |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | 0 | 0 | 5.84 | 0 | 2.452 | None | [-119.2, -416.9, -281.4] | [-600, 2276.8, -837.3] | [-23.4, 71.3, -29.2] | [5.4, -24.6, -2.4] | — |
| 10 | -0.1663 | -0.895 | 5.65 | 0 | 0 | 0.865 | [-94.5, -405.7, -146.3] | [-698.3, 1604.2, -138.3] | [-29.7, 45.8, -9.7] | [6.7, -16.9, -6.6] | slip |
| 15 | -0.2422 | -1.52 | 6.03 | 0 | 0 | 0.829 | [-151.4, -489.2, -84.6] | [-766.3, 589.4, 629.2] | [-34, 17.3, 9.6] | [10.1, -10.4, -7.2] | — |
| 20 | -0.3194 | -2.325 | 6.59 | 0 | 0 | 0.805 | [-225.1, -656.8, 20.7] | [-896, -151.6, 740.5] | [-39, -5.6, 13.2] | [16.3, -5.4, -6.8] | — |
| 30 | -0.4878 | -4.737 | 7.83 | 0.3999 | 1.023 | 0.775 | [-422.5, -985.2, 76.6] | [-887.8, -499.1, 524.7] | [-46.4, -17.8, 5.7] | [34.6, 6.8, -6.2] | slip |
| 40 | -0.6924 | -7.919 | 8.5 | 0.9231 | 2.535 | 0.757 | [-488.5, -1248.1, 47.5] | [-766, -537.1, 314.5] | [-53.2, -21.2, 1.9] | [44.8, 13.9, -4.8] | — |

### 11 m/s

| rail | trim yaw rad/s | slip ° | pitch ° | yaw spread | pitch spread | pull | roll [N, Y, K] | slip [N, Y, K] | yaw [N, Y, K] | rate [N, Y, K] | unsettled |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | 0 | 0 | 4.4 | 0 | 1.83 | None | [-149.7, -415.9, -349.7] | [-944.8, 3282.3, -1041.9] | [-31.8, 91.8, -32.1] | [7.4, -28.8, -4.7] | roll |
| 10 | -0.1298 | -0.655 | 4.53 | 0 | 0 | 0.825 | [-143.2, -303.3, -233] | [-959.1, 2207.6, 288.2] | [-37.4, 58.7, -2] | [9.1, -22.4, -7.8] | — |
| 15 | -0.1873 | -1.229 | 4.98 | 0.0001 | 0 | 0.784 | [-188.3, -404.6, -35.6] | [-1007.7, 1016.2, 771.1] | [-37, 19.9, 17.2] | [11.7, -14, -12] | — |
| 20 | -0.2474 | -2.09 | 5.61 | 0.0014 | 0.019 | 0.762 | [-198.7, -580.6, 62.8] | [-1153.2, 292.6, 710.9] | [-40.7, -0.2, 15.9] | [15.1, -7.2, -10.8] | — |
| 30 | -0.3896 | -4.85 | 7.3 | 0 | 0 | 0.757 | [-363.5, -702.7, -31.7] | [-775.9, 10.5, 313.6] | [-36.9, 2.2, -1.6] | [24.3, -10.3, 0.6] | — |
| 40 | -0.5668 | -7.682 | 7.6 | 1.0521 | 3.136 | 0.757 | [-397.8, -956.7, -77.3] | [-788.5, -144, 201.9] | [-39.1, -3, -3.7] | [38.2, -9.6, 5.9] | slip |

### 13 m/s

| rail | trim yaw rad/s | slip ° | pitch ° | yaw spread | pitch spread | pull | roll [N, Y, K] | slip [N, Y, K] | yaw [N, Y, K] | rate [N, Y, K] | unsettled |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | 0 | 0 | 3.33 | 0 | 2.034 | None | [-188.3, -391.9, -529.5] | [-1352.9, 4430.3, -1264.1] | [-39.8, 110.8, -33.9] | [9.1, -32.7, -6.3] | roll |
| 10 | -0.1048 | -0.618 | 4.17 | 0.0001 | 0.005 | 0.787 | [-186.9, -189.7, -159.5] | [-1238.9, 2996, 387.8] | [-33.9, 64.1, 9.7] | [2.7, -17.1, -22.7] | roll |
| 15 | -0.1533 | -1.254 | 4.66 | 0.0004 | 0.005 | 0.758 | [-195.4, -286.1, -17.9] | [-1426.9, 1713.1, 679.9] | [-45.2, 38.9, 13.5] | [10.9, -18.8, -11.4] | — |
| 20 | -0.207 | -2.113 | 5.15 | 0.0741 | 1.177 | 0.754 | [-198.2, -434.4, 47] | [-1497.4, 909.4, 558.6] | [-34.7, 19, 10.5] | [11.4, -12.3, -8.4] | roll |
| 30 | -0.3252 | -4.64 | 6.22 | 0 | 0 | 0.746 | [-474.2, -667.4, -29.8] | [-1058.8, 160.5, 255.6] | [-40.4, 6.6, -1.3] | [36.4, -12.3, 1.5] | slip |
| 40 | -0.5085 | -5.654 | 2.77 | 7.1541 | 24.841 | 0.803 | [-502.7, -1183.9, 44.8] | [-1197.8, -595.3, 373.1] | [-68.8, -20.1, 3.3] | [53.5, 8.5, -7.7] | — |

## The ratio per rail (M.3): D(v, θ) / D(9, θ), the rail part over the 9 m/s rail part


### 11 m/s

| rail | roll.N | roll.Y | roll.K | slip.N | slip.Y | slip.K | yaw.N | yaw.Y | yaw.K | rate.N | rate.Y | rate.K | median (the large terms) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 10 | 0.26* | 10.05* | 0.86 | 0.15 | 1.60 | 1.90 | 0.89 | 1.30 | 1.54 | 1.31* | 0.83 | 0.74 | **0.89** |
| 15 | 1.20* | -0.16* | 1.60 | 0.38 | 1.34 | 1.24 | 0.49 | 1.33 | 1.27 | 0.91 | 1.04 | 1.52 | **1.25** |
| 20 | 0.46 | 0.69 | 1.37 | 0.70 | 1.23 | 1.11 | 0.57 | 1.20 | 1.13 | 0.71 | 1.12 | 1.39 | **1.12** |
| 30 | 0.70 | 0.50 | 0.89 | -0.59 | 1.18 | 1.00 | 0.22 | 1.01 | 0.87 | 0.58 | 0.59 | -1.39 | **0.65** |
| 40 | 0.67 | 0.65 | 0.83 | -0.94 | 1.22 | 1.08 | 0.24 | 1.02 | 0.91 | 0.78 | 0.50 | -4.42 | **0.73** |

### 13 m/s

| rail | roll.N | roll.Y | roll.K | slip.N | slip.Y | slip.K | yaw.N | yaw.Y | yaw.K | rate.N | rate.Y | rate.K | median (the large terms) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 10 | 0.06* | 18.05* | 2.74 | -1.16 | 2.13 | 2.36 | -0.94 | 1.83 | 2.24 | -4.92* | 2.03 | 3.90 | **2.13** |
| 15 | 0.22* | -1.46* | 2.60 | 0.44 | 1.61 | 1.33 | 0.51 | 1.33 | 1.22 | 0.38 | 0.98 | 1.06 | **1.14** |
| 20 | 0.09 | 0.18 | 1.91 | 0.49 | 1.45 | 1.16 | -0.33 | 1.19 | 1.05 | 0.21 | 1.06 | 0.48 | **0.77** |
| 30 | 0.94 | 0.48 | 1.40 | -1.02 | 1.54 | 1.12 | 0.03 | 1.17 | 0.93 | 0.93 | 0.65 | -2.05 | **0.93** |
| 40 | 0.85 | 0.95 | 1.75 | -0.93 | 1.79 | 1.42 | 0.97 | 1.42 | 1.20 | 1.13 | 1.07 | 0.58 | **1.10** |

`*`: a small term (|D(9, θ)| under 10 % of its largest over the rails), left out of the median.

## The slip flip (the slip column's side force Y crossing zero)

- 9 m/s: Y per rad of slip +2277 at 0°, +1604 at 10°, +589 at 15°, -152 at 20°, -499 at 30°, -537 at 40° → flip at 19.0°
- 11 m/s: Y per rad of slip +3282 at 0°, +2208 at 10°, +1016 at 15°, +293 at 20°, +10 at 30°, -144 at 40° → flip at 30.7°
- 13 m/s: Y per rad of slip +4430 at 0°, +2996 at 10°, +1713 at 15°, +909 at 20°, +160 at 30°, -595 at 40° → flip at 32.1°

## The pull at 30 and 40°

- 9 m/s: 0.865 at 10°, 0.829 at 15°, 0.805 at 20°, 0.775 at 30°, 0.757 at 40°
- 11 m/s: 0.825 at 10°, 0.784 at 15°, 0.762 at 20°, 0.757 at 30°, 0.757 at 40°
- 13 m/s: 0.787 at 10°, 0.758 at 15°, 0.754 at 20°, 0.746 at 30°, 0.803 at 40°

## The 15 % rule (M.4)


### 11 m/s: 36 of 60 settled terms off by more than 15 %; the largest e 7.58 (rate.K at 30°)

| rail | roll.N | roll.Y | roll.K | slip.N | slip.Y | slip.K | yaw.N | yaw.Y | yaw.K | rate.N | rate.Y | rate.K |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 10 | 0.13 (0° unsettled) | 0.33! (0° unsettled) | 0.08 (0° unsettled) | 0.09 (unsettled) | 0.18 (unsettled) | 2.19 (unsettled) | 0.02 | 0.13 | 3.30! | 0.04 | 0.06 | 0.14 |
| 15 | 0.03 (0° unsettled) | 0.21! (0° unsettled) | 3.29! (0° unsettled) | 0.10 | 0.57! | 0.45! | 0.15 | 0.90! | 0.61! | 0.03 | 0.04 | 0.21! |
| 20 | 0.29! (0° unsettled) | 0.13 (0° unsettled) | 1.76! (0° unsettled) | 0.08 | 1.71! | 0.25! | 0.16! | 1.64! | 0.35! | 0.21! | 0.33! | 0.16! |
| 30 | 0.25! (0° unsettled) | 0.40! (0° unsettled) | 1.14! (0° unsettled) | 0.59 (unsettled) | 1.51 (unsettled) | 0.02 (unsettled) | 0.49! | 0.05 | 1.37! | 0.51! | 1.25! | 7.58! |
| 40 | 0.30! (0° unsettled) | 0.30! (0° unsettled) | 0.73! (0° unsettled) | 0.41 (unsettled) | 1.87 (unsettled) | 0.46 (unsettled) | 0.58! | 0.25! | 0.73! | 0.23! | 2.01! | 2.20! |

### 13 m/s: 34 of 60 settled terms off by more than 15 %; the largest e 5.95 (roll.K at 15°)

| rail | roll.N | roll.Y | roll.K | slip.N | slip.Y | slip.K | yaw.N | yaw.Y | yaw.K | rate.N | rate.Y | rate.K |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 10 | 0.12 (unsettled) (0° unsettled) | 1.01 (unsettled) (0° unsettled) | 1.47 (unsettled) (0° unsettled) | 0.17 (unsettled) | 0.25 (unsettled) | 2.46 (unsettled) | 0.36! | 0.33! | 2.48! | 1.44! | 0.46! | 0.54! |
| 15 | 0.13 (0° unsettled) | 0.62! (0° unsettled) | 5.95! (0° unsettled) | 0.06 | 0.60! | 0.70! | 0.12 | 0.46! | 0.64! | 0.27! | 0.02 | 0.03 |
| 20 | 0.48 (unsettled) (0° unsettled) | 0.45 (unsettled) (0° unsettled) | 5.18 (unsettled) (0° unsettled) | 0.10 | 1.20! | 0.44! | 0.60! | 0.78! | 0.19! | 0.75! | 0.10 | 0.27! |
| 30 | 0.04 (0° unsettled) | 0.44! (0° unsettled) | 2.68! (0° unsettled) | 0.55 (unsettled) | 3.37 (unsettled) | 0.62 (unsettled) | 0.55! | 1.36! | 0.68! | 0.05 | 0.89! | 5.11! |
| 40 | 0.11 (0° unsettled) | 0.03 (0° unsettled) | 4.63! (0° unsettled) | 0.27! | 3.72! | 1.30! | 0.01 | 1.91! | 1.80! | 0.09 | 0.32! | 0.13 |

**The 9 m/s rows are OFF by more than 15 % at 11 or 13 m/s.**

## Beside the rule: the straight table against this run's 0° rows

- 9 m/s (PLANT_SPEEDS 9): roll.K -281.4 vs -326.6; yaw.Y 71.3 vs 86.0; yaw.K -29.2 vs -40.7
- 11 m/s (PLANT_SPEEDS 11): yaw.Y 91.8 vs 108.0; yaw.K -32.1 vs -44.0
- 13 m/s (PLANT_SPEEDS 12): roll.K -529.5 vs -448.6; slip.N -1352.9 vs -1115.5; slip.Y 4430.3 vs 3741.4; slip.K -1264.1 vs -1006.1; yaw.K -33.9 vs -43.3
