# 3.9q phase 13: the side grip by the slide, U.7's held slides, arm A0 (amendment U; `tools/p13bins.py`)

`p13c/A0`, scripts ['hisway:slip0', 'hisway:slip2', 'hisway:slip4', 'hisway:slip6', 'hisway:slip8', 'hisway:slip10'], Big seeds [1, 2, 3, 4], A0, 8 s; placed rides, tS 0.25-1.5 s, standing. Rides read 102; left out (a tilt under 3 deg where the low side is taken, or a flagged hold): 30. Steps 7063. The low side: per ride at tS 0.25 (registered, U.1). Held rides take the hold's own sigma (U.2; flagged rides left out, counted above); it agrees with U.1's tilt at tS 0.25 on 0 of 65 held rides tilted 3 deg or more.

## The closures (U.1, U.3)

| closure | steps | slope of the momentum side on the water side (through the origin) | R2 | residual on h, p50 / p90 abs, N |
|---|---|---|---|---|
| the system: (m_b a_b + m_r a_r + M g - F_body) . h against sum F_water . h | 7063 | 1.000 | 1.0000 | 0.1 / 0.3 |
| the board alone: (m_b (a_b + g) - F_c) . h against sum F_water . h, F_c = -cf | 7063 | 1.000 | 1.0000 | 0.0 / 0.0 |

### Side force by part (+ toward the high side, holding the board against the slide down), slide bin, deg toward the low side: mean N

| slide bin, deg toward the low side | steps | slide p50, deg | fins | rails | pressure | added mass | radiation | buoyancy | friction | bed | froth | suction | water | water p50 | the slope's pull, mean N | water minus pull | the system's M a . h | the body's water F_body . h |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| < 0 | 1708 | -1.2 | -27.4 | -2.0 | 1.4 | -5.1 | -20.4 | -7.7 | -0.3 | 0.0 | 0.0 | 0.0 | -61.4 | -63.4 | -5.8 | -55.6 | -55.6 | -0.0 |
| 0-2 | 1946 | 1.1 | -7.2 | 0.9 | 1.2 | -0.8 | -2.1 | -1.2 | 0.1 | 0.0 | 0.0 | 0.0 | -9.0 | -1.8 | 97.3 | -106.3 | -106.3 | 0.0 |
| 2-4 | 1894 | 3.0 | 14.4 | 4.0 | 1.0 | 11.4 | 10.3 | 2.7 | 0.5 | 0.0 | 0.0 | 0.0 | 44.2 | 38.0 | 173.6 | -129.4 | -129.4 | 0.0 |
| 4-6 | 1247 | 4.8 | 29.0 | 5.8 | 1.4 | 21.1 | 12.1 | 3.1 | 0.6 | 0.0 | 0.0 | 0.0 | 73.2 | 65.8 | 213.7 | -140.5 | -140.5 | 0.0 |
| 6-8 | 263 | 6.6 | 39.7 | 8.5 | 1.4 | 18.2 | 9.7 | 2.4 | 0.8 | 0.0 | 0.0 | 0.0 | 80.6 | 73.9 | 228.6 | -148.0 | -148.0 | 0.0 |
| 8-10 | 5 | 8.3 | 47.9 | 15.9 | 3.0 | 39.8 | 17.1 | 8.3 | 1.3 | 0.0 | 0.0 | 0.0 | 133.5 | 124.6 | 339.2 | -205.7 | -205.7 | 0.0 |

### Moment about the board's up by part, slide bin, deg toward the low side: mean N m, + turning the nose toward the low side

| slide bin, deg toward the low side | fins | rails | pressure | added mass | radiation | buoyancy | friction | bed | froth | suction | water | the feet (R_f) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| < 0 | -16.7 | -0.6 | 0.5 | 0.8 | -7.8 | -3.5 | -0.6 | 0.0 | 0.0 | 0.0 | -28.0 | 20.0 |
| 0-2 | -4.8 | 0.1 | 0.3 | 0.1 | -0.6 | -0.6 | 0.4 | 0.0 | 0.0 | 0.0 | -5.2 | 2.8 |
| 2-4 | 8.0 | 0.5 | 0.3 | 2.6 | 3.2 | 0.9 | 1.3 | 0.0 | 0.0 | 0.0 | 16.7 | -10.8 |
| 4-6 | 16.6 | 0.9 | 0.2 | 5.3 | 3.4 | 0.9 | 1.3 | 0.0 | 0.0 | 0.0 | 28.7 | -18.1 |
| 6-8 | 22.7 | 1.4 | 0.1 | 4.2 | 2.3 | 0.7 | 1.3 | 0.0 | 0.0 | 0.0 | 32.8 | -20.8 |
| 8-10 | 27.4 | 1.2 | 1.0 | 10.7 | 3.3 | 1.5 | 2.0 | 0.0 | 0.0 | 0.0 | 47.2 | -33.4 |

### The fins by side from the fins' tap, slide bin, deg toward the low side: mean side force on h, N (+ up the face, toward the high side), and immersed share p50

| slide bin, deg toward the low side | steps | low-side fin | high-side fin | centre fin | the side pair | the three (tap) | `Ffin` . h (`b` row) | immersed: low / high / centre | each fin's attack p50, deg, + moving toward the low side (pushed up the face): low / high / centre |
|---|---|---|---|---|---|---|---|---|---|
| < 0 | 1708 | 11.2 | -29.5 | -7.2 | -18.2 | -25.5 | -27.4 | 1.00 / 1.00 / 1.00 | 1.7 / -4.5 / -1.1 |
| 0-2 | 1946 | 27.4 | -29.4 | -4.1 | -1.9 | -6.0 | -7.2 | 1.00 / 1.00 / 1.00 | 3.1 / -3.0 / -0.3 |
| 2-4 | 1894 | 37.2 | -23.3 | -0.9 | 13.8 | 13.0 | 14.4 | 1.00 / 1.00 / 1.00 | 3.7 / -2.4 / -0.1 |
| 4-6 | 1247 | 40.2 | -15.2 | 1.4 | 25.0 | 26.4 | 29.0 | 1.00 / 0.94 / 0.96 | 4.5 / -1.7 / 0.3 |
| 6-8 | 263 | 46.4 | -12.8 | 1.5 | 33.6 | 35.2 | 39.7 | 1.00 / 0.92 / 0.96 | 5.0 / -1.4 / 0.2 |
| 8-10 | 5 | 54.7 | -9.3 | 0.7 | 45.4 | 46.1 | 47.9 | 1.00 / 0.94 / 1.00 | 5.4 / -1.0 / 0.1 |
| abs slide < 1 (U.6 (2)) | 1599 | 18.1 | -27.1 | -4.8 | -9.0 | -13.8 | -15.5 | 1.00 / 1.00 / 1.00 | 2.5 / -3.6 / -0.6 |
| all | 7063 | 29.1 | -24.6 | -2.8 | 4.5 | 1.7 | 1.9 | 1.00 / 1.00 / 1.00 | 3.4 / -2.7 / -0.2 |

**The centre fin's slide by source,** slide bin, deg toward the low side (the tap: its velocity across its chord over along, deg, + toward the low side): the board's centre's own slide, the yaw rate's part at the fin, the flow's difference between the fin and the centre

| slide bin, deg toward the low side | the centre's slide (tap), p50 | the yaw's part, p50 | the flow's part, p50 | sum, p50 | the fin's attack, p50 |
|---|---|---|---|---|---|
| < 0 | -1.2 | 1.2 | -0.8 | -1.1 | -1.1 |
| 0-2 | 1.2 | -0.8 | -0.8 | -0.3 | -0.3 |
| 2-4 | 3.0 | -2.2 | -0.9 | -0.1 | -0.1 |
| 4-6 | 4.9 | -3.6 | -1.1 | 0.3 | 0.3 |
| 6-8 | 6.7 | -5.2 | -1.2 | 0.2 | 0.2 |
| 8-10 | 8.5 | -7.4 | -1.2 | 0.1 | 0.1 |

- The tap's three fins on the `b` row's `Ffin` . h (through the origin): slope 0.868, R2 0.9469, 7063 steps.

### Levers by part, slide bin, deg toward the low side: m from the board's centre of mass (0.833 m from the tail), + forward

| slide bin, deg toward the low side | fins | rails | pressure | added mass | radiation | buoyancy | friction | bed | froth | suction | water | the feet | water: from the tail, m | water: over the wetted length | fins: over the wetted length |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| < 0 | -0.61 | -0.27 | - | 0.15 | -0.39 | -0.46 | - | - | - | - | -0.46 | -0.31 | 0.38 | 0.42 | 0.25 |
| 0-2 | -0.67 | - | - | - | -0.30 | - | - | - | - | - | -0.58 | -0.25 | 0.25 | 0.28 | 0.18 |
| 2-4 | -0.55 | -0.14 | - | -0.22 | -0.31 | -0.32 | - | - | - | - | -0.38 | -0.24 | 0.45 | 0.44 | 0.27 |
| 4-6 | -0.57 | -0.16 | - | -0.25 | -0.28 | -0.30 | - | - | - | - | -0.39 | -0.24 | 0.44 | 0.47 | 0.28 |
| 6-8 | -0.57 | -0.16 | - | -0.23 | -0.24 | -0.28 | - | - | - | - | -0.41 | -0.23 | 0.43 | 0.47 | 0.29 |
| 8-10 | -0.57 | -0.07 | -0.33 | -0.27 | -0.19 | -0.19 | - | - | - | - | -0.35 | -0.23 | 0.48 | 0.46 | 0.25 |

### The conditions and the coefficient form, slide bin, deg toward the low side

| slide bin, deg toward the low side | V through the water, p50 m/s | along the board | C_V = V / sqrt(g b) | roll against the face, p50 deg (+ high rail up) | trim against the face, p50 deg | the p row's attack `at`, p50 deg | wetted area A, p50 m2 | wetted length Lw, m | wetted span from the tail, m | wetted beam A / Lw, m | C_A = F / (q A), the water | C_A, the fins | C_b = F / (q b2), the water |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| < 0 | 6.37 | 6.12 | 2.99 | -11.4 | 8.5 | 12.6 | 0.174 | 0.89 | 0.00-0.89 | 0.196 | -0.016 | -0.007 | -0.012 |
| 0-2 | 7.38 | 7.26 | 3.46 | -0.4 | 2.8 | 7.0 | 0.196 | 0.89 | 0.00-0.91 | 0.220 | -0.001 | -0.001 | -0.001 |
| 2-4 | 7.87 | 7.80 | 3.69 | 3.6 | 2.9 | 6.8 | 0.194 | 1.04 | 0.00-1.04 | 0.187 | 0.007 | 0.002 | 0.006 |
| 4-6 | 7.72 | 7.63 | 3.62 | 3.4 | 2.5 | 7.1 | 0.136 | 0.94 | 0.00-1.04 | 0.146 | 0.017 | 0.007 | 0.011 |
| 6-8 | 8.00 | 7.89 | 3.75 | 4.1 | 2.4 | 6.9 | 0.124 | 0.91 | 0.00-1.04 | 0.137 | 0.020 | 0.010 | 0.012 |
| 8-10 | 8.17 | 8.03 | 3.83 | 6.3 | 2.5 | 5.7 | 0.170 | 1.04 | 0.00-1.04 | 0.163 | 0.024 | 0.009 | 0.018 |

- **The balance slide:** the water's mean side force does not reach the pull in any bin with 20 or more steps.
- The feet's side force from: ['lc'].

## The held rides by target (U.2)

| target, deg | rides | fell within 2 s | steps | achieved slide (the board's own) p50 (p10 / p90), deg | the system's (U.7), p50 (p10 / p90) | the hand's moment toward the slide, p50 (p25 / p75) N m | the hand's |dw| per step, p50 (p90) deg/s | saturated, % of steps |
|---|---|---|---|---|---|---|---|---|
| 0 | 17 | 0 | 1292 | 1.3 (-2.3 / 4.4) | 1.7 (-1.1 / 6.5) | 1.8 (-0.5 / 5.2) | 9.1 (28.8) | 0 |
| 2 | 17 | 0 | 1292 | 1.3 (-1.9 / 4.8) | 2.0 (-0.3 / 6.7) | -0.4 (-2.3 / 3.3) | 9.2 (23.8) | 0 |
| 4 | 17 | 0 | 1292 | 1.9 (-1.3 / 4.9) | 2.7 (0.2 / 7.1) | -2.4 (-4.8 / 1.1) | 11.7 (24.7) | 0 |
| 6 | 17 | 7 | 1220 | 2.3 (-1.2 / 5.0) | 4.2 (1.2 / 7.8) | -3.8 (-6.9 / -0.4) | 15.2 (30.1) | 0 |
| 8 | 17 | 11 | 1063 | 2.9 (-1.1 / 5.2) | 5.7 (1.7 / 9.3) | -5.5 (-8.9 / -1.5) | 19.2 (37.8) | 0 |
| 10 | 17 | 14 | 904 | 3.3 (-0.7 / 5.6) | 7.1 (3.1 / 9.9) | -6.8 (-10.9 / -2.8) | 21.4 (44.7) | 0 |

### The held rides by target: the side grip, the pull and the levers

| target, deg | water, mean N | fins | radiation | added mass | buoyancy | the slope's pull | water minus pull | M a . h | the centre fin's attack p50, deg | the side fins' attack (low / high) p50 | the water's lever, m | the fins' lever | the feet's lever |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | -17.2 | -11.9 | -2.5 | -3.3 | -1.4 | 81.2 | -98.4 | -98.4 | -0.4 | 3.1 / -3.0 | -0.52 | -0.66 | -0.34 |
| 2 | -3.8 | -4.4 | -1.3 | 0.5 | -1.2 | 95.8 | -99.5 | -99.5 | -0.2 | 3.3 / -2.9 | -0.78 | -0.74 | -0.70 |
| 4 | 11.5 | 2.5 | 0.5 | 5.6 | -0.7 | 115.8 | -104.2 | -104.2 | -0.2 | 3.5 / -2.7 | -0.29 | -0.37 | -0.14 |
| 6 | 21.2 | 5.7 | 1.9 | 9.5 | -0.2 | 136.9 | -115.7 | -115.7 | -0.0 | 3.6 / -2.6 | -0.32 | -0.50 | -0.20 |
| 8 | 29.5 | 9.9 | 1.1 | 13.7 | -0.2 | 148.6 | -119.1 | -119.1 | 0.0 | 3.7 / -2.4 | -0.33 | -0.55 | -0.21 |
| 10 | 32.5 | 15.1 | -1.1 | 14.2 | -1.2 | 147.5 | -115.0 | -115.0 | 0.1 | 3.8 / -2.4 | -0.36 | -0.58 | -0.22 |

