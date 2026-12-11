# 3.9q phase 13: the side grip by the slide, U.7's held slides, arm R (amendment U; `tools/p13bins.py`)

`p13c/R`, scripts ['hisway:slip0', 'hisway:slip2', 'hisway:slip4', 'hisway:slip6', 'hisway:slip8', 'hisway:slip10'], Big seeds [1, 2, 3, 4], A0, 8 s; placed rides, tS 0.25-1.5 s, standing. Rides read 96; left out (a tilt under 3 deg where the low side is taken, or a flagged hold): 24. Steps 6086. The low side: per ride at tS 0.25 (registered, U.1). Held rides take the hold's own sigma (U.2; flagged rides left out, counted above); it agrees with U.1's tilt at tS 0.25 on 0 of 74 held rides tilted 3 deg or more.

## The closures (U.1, U.3)

| closure | steps | slope of the momentum side on the water side (through the origin) | R2 | residual on h, p50 / p90 abs, N |
|---|---|---|---|---|
| the system: (m_b a_b + m_r a_r + M g - F_body) . h against sum F_water . h | 6086 | 1.000 | 1.0000 | 0.1 / 0.3 |
| the board alone: (m_b (a_b + g) - F_c) . h against sum F_water . h, F_c = -cf | 6086 | 1.000 | 1.0000 | 0.0 / 0.0 |

### Side force by part (+ toward the high side, holding the board against the slide down), slide bin, deg toward the low side: mean N

| slide bin, deg toward the low side | steps | slide p50, deg | fins | rails | pressure | added mass | radiation | buoyancy | friction | bed | froth | suction | water | water p50 | the slope's pull, mean N | water minus pull | the system's M a . h | the body's water F_body . h |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| < 0 | 1818 | -1.0 | -14.6 | 0.0 | -14.3 | -11.0 | -27.3 | -10.9 | -0.1 | 0.0 | 0.0 | -0.0 | -78.2 | -78.8 | -76.1 | -2.2 | -5.5 | -3.3 |
| 0-2 | 1659 | 1.0 | -2.3 | 0.0 | -3.3 | -6.6 | -14.4 | -5.1 | 0.2 | 0.0 | 0.0 | 0.0 | -31.5 | -25.6 | 36.9 | -68.4 | -68.8 | -0.3 |
| 2-4 | 1659 | 2.9 | 10.4 | 0.0 | 16.7 | 9.6 | 10.3 | 3.1 | 0.4 | 0.0 | 0.0 | 0.1 | 50.6 | 46.9 | 187.7 | -137.1 | -137.2 | -0.1 |
| 4-6 | 812 | 4.6 | 28.3 | 0.0 | 21.3 | 15.7 | 13.2 | 5.0 | 0.7 | 0.0 | 0.0 | 0.1 | 84.2 | 78.7 | 234.1 | -149.9 | -150.0 | -0.1 |
| 6-8 | 115 | 6.4 | 43.7 | 0.0 | 33.6 | 14.0 | 16.4 | 12.2 | 0.8 | 0.0 | 0.0 | 0.1 | 120.7 | 107.9 | 352.9 | -232.2 | -232.2 | -0.1 |
| 8-10 | 17 | 8.7 | 50.0 | 0.0 | 49.5 | 23.9 | 12.1 | 24.8 | 0.9 | 0.0 | 0.0 | 0.2 | 161.6 | 192.9 | 514.5 | -352.9 | -353.1 | -0.1 |
| >= 10 | 6 | 11.4 | 108.4 | 0.0 | 22.2 | 10.2 | -10.3 | 9.1 | 1.6 | 0.0 | 0.0 | 0.6 | 142.0 | 129.5 | 320.0 | -178.0 | -176.1 | 1.9 |

### Moment about the board's up by part, slide bin, deg toward the low side: mean N m, + turning the nose toward the low side

| slide bin, deg toward the low side | fins | rails | pressure | added mass | radiation | buoyancy | friction | bed | froth | suction | water | the feet (R_f) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| < 0 | -8.7 | 0.0 | -0.5 | -2.2 | -9.4 | -4.7 | -0.8 | 0.0 | 0.0 | 0.0 | -26.2 | 23.1 |
| 0-2 | -1.5 | 0.0 | 0.4 | -1.8 | -4.1 | -1.9 | -0.4 | 0.0 | 0.0 | 0.0 | -9.3 | 7.6 |
| 2-4 | 5.6 | 0.0 | 0.4 | 2.4 | 3.3 | 1.0 | 1.0 | 0.0 | 0.0 | 0.0 | 13.7 | -11.5 |
| 4-6 | 16.2 | 0.0 | 0.6 | 3.6 | 3.9 | 1.6 | 1.3 | 0.0 | 0.0 | 0.0 | 27.1 | -19.4 |
| 6-8 | 25.5 | 0.0 | -0.3 | 2.6 | 3.8 | 3.5 | 1.6 | 0.0 | 0.0 | 0.0 | 36.7 | -27.3 |
| 8-10 | 30.8 | 0.0 | -0.7 | 5.5 | 1.1 | 7.1 | 1.4 | 0.0 | 0.0 | 0.0 | 45.3 | -37.5 |
| >= 10 | 429.7 | 0.0 | 56.5 | 106.9 | -10.8 | 121.5 | 27.2 | 0.0 | 0.0 | 0.1 | 731.1 | -608.8 |

### The fins by side from the fins' tap, slide bin, deg toward the low side: mean side force on h, N (+ up the face, toward the high side), and immersed share p50

| slide bin, deg toward the low side | steps | low-side fin | high-side fin | centre fin | the side pair | the three (tap) | `Ffin` . h (`b` row) | immersed: low / high / centre | each fin's attack p50, deg, + moving toward the low side (pushed up the face): low / high / centre |
|---|---|---|---|---|---|---|---|---|---|
| < 0 | 1818 | 10.4 | -22.4 | -2.8 | -12.0 | -14.9 | -14.6 | 0.89 / 1.00 / 1.00 | 2.2 / -3.8 / -0.5 |
| 0-2 | 1659 | 20.4 | -22.0 | -1.2 | -1.6 | -2.8 | -2.3 | 1.00 / 1.00 / 1.00 | 3.0 / -3.0 / -0.2 |
| 2-4 | 1659 | 32.4 | -20.5 | -1.4 | 11.8 | 10.5 | 10.4 | 1.00 / 0.99 / 1.00 | 3.6 / -2.6 / -0.1 |
| 4-6 | 812 | 40.3 | -15.4 | 1.8 | 24.9 | 26.7 | 28.3 | 1.00 / 0.93 / 0.99 | 4.4 / -1.9 / 0.2 |
| 6-8 | 115 | 46.6 | -8.9 | 3.0 | 37.7 | 40.7 | 43.7 | 1.00 / 0.89 / 0.94 | 4.9 / -1.2 / 0.3 |
| 8-10 | 17 | 44.5 | 3.3 | 8.7 | 47.8 | 56.5 | 50.0 | 1.00 / 0.00 / 0.81 | 4.7 / 0.0 / 0.1 |
| >= 10 | 6 | 65.5 | 16.0 | 23.9 | 81.4 | 105.3 | 108.4 | 0.89 / 1.00 / 0.96 | 8.8 / 2.1 / 3.2 |
| abs slide < 1 (U.6 (2)) | 1803 | 14.5 | -20.2 | -1.0 | -5.7 | -6.7 | -6.0 | 1.00 / 1.00 / 1.00 | 2.7 / -3.4 / -0.3 |
| all | 6086 | 23.9 | -20.5 | -1.2 | 3.4 | 2.2 | 2.7 | 1.00 / 1.00 / 1.00 | 3.2 / -2.9 / -0.1 |

**The centre fin's slide by source,** slide bin, deg toward the low side (the tap: its velocity across its chord over along, deg, + toward the low side): the board's centre's own slide, the yaw rate's part at the fin, the flow's difference between the fin and the centre

| slide bin, deg toward the low side | the centre's slide (tap), p50 | the yaw's part, p50 | the flow's part, p50 | sum, p50 | the fin's attack, p50 |
|---|---|---|---|---|---|
| < 0 | -1.0 | 1.4 | -0.7 | -0.5 | -0.5 |
| 0-2 | 1.0 | -0.4 | -0.8 | -0.2 | -0.2 |
| 2-4 | 3.0 | -2.1 | -1.0 | -0.1 | -0.1 |
| 4-6 | 4.7 | -3.6 | -1.1 | 0.2 | 0.2 |
| 6-8 | 6.5 | -5.3 | -1.1 | 0.3 | 0.3 |
| 8-10 | 8.6 | -7.3 | -0.8 | 0.1 | 0.1 |
| >= 10 | 11.6 | -7.6 | -1.2 | 3.1 | 3.2 |

- The tap's three fins on the `b` row's `Ffin` . h (through the origin): slope 0.885, R2 0.9392, 6086 steps.

### Levers by part, slide bin, deg toward the low side: m from the board's centre of mass (0.833 m from the tail), + forward

| slide bin, deg toward the low side | fins | rails | pressure | added mass | radiation | buoyancy | friction | bed | froth | suction | water | the feet | water: from the tail, m | water: over the wetted length | fins: over the wetted length |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| < 0 | -0.59 | - | -0.03 | -0.20 | -0.35 | -0.43 | - | - | - | - | -0.34 | -0.29 | 0.50 | 0.54 | 0.26 |
| 0-2 | -0.64 | - | 0.11 | -0.27 | -0.29 | -0.37 | - | - | - | - | -0.29 | -0.23 | 0.54 | 0.52 | 0.19 |
| 2-4 | -0.54 | - | -0.02 | -0.25 | -0.32 | -0.33 | - | - | - | - | -0.27 | -0.24 | 0.56 | 0.54 | 0.28 |
| 4-6 | -0.57 | - | -0.03 | -0.23 | -0.29 | -0.32 | - | - | - | - | -0.32 | -0.23 | 0.51 | 0.49 | 0.25 |
| 6-8 | -0.58 | - | 0.01 | -0.19 | -0.23 | -0.29 | - | - | - | - | -0.30 | -0.22 | 0.53 | 0.51 | 0.24 |
| 8-10 | -0.62 | - | 0.01 | -0.23 | -0.09 | -0.29 | - | - | - | - | -0.28 | -0.23 | 0.55 | 0.46 | 0.18 |
| >= 10 | -3.96 | - | -2.54 | -10.46 | -1.05 | -13.32 | - | - | - | - | -5.15 | -3.94 | -4.32 | -3.87 | -2.81 |

### The conditions and the coefficient form, slide bin, deg toward the low side

| slide bin, deg toward the low side | V through the water, p50 m/s | along the board | C_V = V / sqrt(g b) | roll against the face, p50 deg (+ high rail up) | trim against the face, p50 deg | the p row's attack `at`, p50 deg | wetted area A, p50 m2 | wetted length Lw, m | wetted span from the tail, m | wetted beam A / Lw, m | C_A = F / (q A), the water | C_A, the fins | C_b = F / (q b2), the water |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| < 0 | 6.15 | 5.89 | 2.88 | -15.9 | 8.8 | 13.7 | 0.173 | 0.92 | 0.00-0.93 | 0.189 | -0.023 | -0.004 | -0.017 |
| 0-2 | 6.64 | 6.54 | 3.11 | -6.5 | 4.4 | 9.0 | 0.197 | 1.04 | 0.00-1.04 | 0.190 | -0.006 | -0.000 | -0.006 |
| 2-4 | 7.50 | 7.42 | 3.51 | 3.6 | 3.2 | 7.5 | 0.187 | 1.04 | 0.00-1.04 | 0.180 | 0.009 | 0.002 | 0.008 |
| 4-6 | 7.79 | 7.69 | 3.65 | 3.9 | 2.7 | 7.6 | 0.151 | 1.04 | 0.00-1.04 | 0.146 | 0.018 | 0.006 | 0.013 |
| 6-8 | 8.08 | 7.95 | 3.78 | 5.3 | 2.5 | 7.6 | 0.119 | 1.04 | 0.00-1.04 | 0.115 | 0.029 | 0.011 | 0.017 |
| 8-10 | 7.77 | 7.54 | 3.64 | 59.0 | 7.5 | 12.1 | 0.117 | 1.19 | 0.00-1.19 | 0.099 | 0.043 | 0.013 | 0.024 |
| >= 10 | 7.90 | 7.69 | 3.70 | -6.8 | 2.8 | 10.9 | 0.132 | 1.12 | 0.00-1.12 | 0.119 | 0.034 | 0.026 | 0.020 |

- **The balance slide:** the water's mean side force does not reach the pull in any bin with 20 or more steps.
- The feet's side force from: ['lc'].

## The held rides by target (U.2)

| target, deg | rides | fell within 2 s | steps | achieved slide (the board's own) p50 (p10 / p90), deg | the system's (U.7), p50 (p10 / p90) | the hand's moment toward the slide, p50 (p25 / p75) N m | the hand's |dw| per step, p50 (p90) deg/s | saturated, % of steps |
|---|---|---|---|---|---|---|---|---|
| 0 | 16 | 4 | 1054 | 0.3 (-2.3 / 3.8) | 1.1 (-3.4 / 6.0) | 1.8 (-1.1 / 4.7) | 9.5 (24.1) | 1 |
| 2 | 16 | 7 | 1168 | 1.1 (-1.7 / 4.3) | 2.7 (-1.5 / 7.1) | -0.1 (-2.6 / 2.5) | 7.3 (20.3) | 0 |
| 4 | 16 | 11 | 1164 | 1.5 (-1.3 / 4.6) | 3.9 (0.1 / 8.8) | -1.8 (-3.9 / 1.2) | 8.6 (20.4) | 0 |
| 6 | 16 | 13 | 996 | 1.8 (-1.0 / 4.6) | 5.5 (1.0 / 9.9) | -3.0 (-5.9 / -0.4) | 9.9 (24.4) | 0 |
| 8 | 16 | 13 | 888 | 2.0 (-0.7 / 4.8) | 6.5 (1.5 / 11.3) | -4.6 (-7.3 / -2.3) | 13.0 (31.6) | 0 |
| 10 | 16 | 14 | 816 | 2.4 (-0.5 / 4.9) | 7.2 (2.2 / 11.7) | -6.1 (-9.0 / -3.8) | 16.5 (37.7) | 1 |

### The held rides by target: the side grip, the pull and the levers

| target, deg | water, mean N | fins | radiation | added mass | buoyancy | the slope's pull | water minus pull | M a . h | the centre fin's attack p50, deg | the side fins' attack (low / high) p50 | the water's lever, m | the fins' lever | the feet's lever |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | -39.3 | -8.4 | -13.7 | -7.1 | -5.4 | -6.2 | -33.1 | -39.1 | -0.3 | 2.9 / -3.1 | -0.33 | -0.63 | -0.26 |
| 2 | -20.3 | -2.3 | -10.2 | -5.0 | -3.7 | 49.6 | -69.8 | -70.2 | -0.2 | 3.2 / -3.0 | -0.35 | -0.72 | -0.30 |
| 4 | 5.7 | 2.5 | -3.2 | 0.5 | -1.2 | 105.7 | -100.0 | -100.0 | -0.2 | 3.2 / -2.9 | 0.04 | -0.43 | 0.13 |
| 6 | 8.7 | 4.3 | -3.7 | 2.7 | -1.4 | 113.7 | -105.0 | -105.0 | -0.1 | 3.2 / -2.9 | -0.10 | -0.52 | 0.04 |
| 8 | 12.9 | 9.5 | -5.4 | 5.1 | -2.1 | 112.8 | -100.0 | -99.9 | 0.1 | 3.4 / -2.7 | -0.27 | -0.58 | -0.07 |
| 10 | 16.6 | 15.0 | -6.7 | 6.3 | -3.2 | 107.6 | -91.0 | -91.0 | 0.4 | 3.8 / -2.4 | -0.67 | -0.77 | -0.45 |

