# 3.9q phase 13: the side grip by the slide, U.7's held slides, arm B (amendment U; `tools/p13bins.py`)

`p13c/B`, scripts ['hisway:slip0', 'hisway:slip2', 'hisway:slip4', 'hisway:slip6', 'hisway:slip8', 'hisway:slip10'], Big seeds [1, 2, 3, 4], A0, 8 s; placed rides, tS 0.25-1.5 s, standing. Rides read 78; left out (a tilt under 3 deg where the low side is taken, or a flagged hold): 24. Steps 5480. The low side: per ride at tS 0.25 (registered, U.1). Held rides take the hold's own sigma (U.2; flagged rides left out, counted above); it agrees with U.1's tilt at tS 0.25 on 0 of 37 held rides tilted 3 deg or more.

## The closures (U.1, U.3)

| closure | steps | slope of the momentum side on the water side (through the origin) | R2 | residual on h, p50 / p90 abs, N |
|---|---|---|---|---|
| the system: (m_b a_b + m_r a_r + M g - F_body) . h against sum F_water . h | 5480 | 1.000 | 1.0000 | 0.1 / 0.3 |
| the board alone: (m_b (a_b + g) - F_c) . h against sum F_water . h, F_c = -cf | 5480 | 1.000 | 1.0000 | 0.0 / 0.0 |

### Side force by part (+ toward the high side, holding the board against the slide down), slide bin, deg toward the low side: mean N

| slide bin, deg toward the low side | steps | slide p50, deg | fins | rails | pressure | added mass | radiation | buoyancy | friction | bed | froth | suction | water | water p50 | the slope's pull, mean N | water minus pull | the system's M a . h | the body's water F_body . h |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| < 0 | 1255 | -1.3 | -25.0 | -1.9 | 1.4 | -5.6 | -19.0 | -2.3 | -0.3 | 0.0 | 0.0 | 0.0 | -52.8 | -52.4 | -2.6 | -50.2 | -50.3 | -0.1 |
| 0-2 | 1356 | 1.0 | -7.5 | 0.6 | 1.0 | -0.7 | -2.5 | -0.4 | 0.1 | 0.0 | 0.0 | 0.0 | -9.4 | -6.0 | 88.9 | -98.4 | -98.4 | 0.0 |
| 2-4 | 1677 | 3.0 | 13.3 | 3.5 | 0.8 | 9.5 | 9.9 | 0.5 | 0.5 | 0.0 | 0.0 | 0.0 | 37.9 | 34.1 | 152.3 | -114.4 | -114.4 | 0.0 |
| 4-6 | 959 | 4.7 | 25.9 | 5.2 | 1.4 | 16.3 | 13.1 | 0.8 | 0.6 | 0.0 | 0.0 | 0.0 | 63.2 | 54.2 | 205.5 | -142.2 | -142.2 | 0.0 |
| 6-8 | 208 | 6.6 | 40.2 | 8.6 | 1.9 | 19.8 | 10.9 | 0.7 | 0.9 | 0.0 | 0.0 | 0.0 | 83.0 | 72.8 | 249.5 | -166.5 | -166.5 | 0.0 |
| 8-10 | 25 | 8.6 | 50.4 | 15.6 | 3.5 | 46.3 | 17.4 | 0.8 | 1.4 | 0.0 | 0.0 | 0.0 | 135.5 | 132.1 | 313.8 | -178.3 | -178.4 | 0.0 |

### Moment about the board's up by part, slide bin, deg toward the low side: mean N m, + turning the nose toward the low side

| slide bin, deg toward the low side | fins | rails | pressure | added mass | radiation | buoyancy | friction | bed | froth | suction | water | the feet (R_f) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| < 0 | -15.3 | -0.5 | 0.4 | 0.1 | -7.2 | -1.3 | -0.6 | 0.0 | 0.0 | 0.0 | -24.4 | 17.1 |
| 0-2 | -4.9 | 0.1 | 0.2 | -0.0 | -0.9 | -0.2 | 0.3 | 0.0 | 0.0 | 0.0 | -5.5 | 3.0 |
| 2-4 | 7.4 | 0.5 | 0.3 | 2.2 | 3.0 | 0.2 | 1.1 | 0.0 | 0.0 | 0.0 | 14.7 | -9.4 |
| 4-6 | 14.8 | 0.7 | 0.2 | 4.0 | 3.8 | 0.4 | 1.1 | 0.0 | 0.0 | 0.0 | 25.1 | -15.4 |
| 6-8 | 23.1 | 1.3 | 0.2 | 4.4 | 2.4 | 0.4 | 1.2 | 0.0 | 0.0 | 0.0 | 33.1 | -20.9 |
| 8-10 | 28.8 | 1.5 | 0.9 | 11.2 | 3.6 | 0.3 | 1.9 | 0.0 | 0.0 | 0.0 | 48.3 | -33.3 |

### The fins by side from the fins' tap, slide bin, deg toward the low side: mean side force on h, N (+ up the face, toward the high side), and immersed share p50

| slide bin, deg toward the low side | steps | low-side fin | high-side fin | centre fin | the side pair | the three (tap) | `Ffin` . h (`b` row) | immersed: low / high / centre | each fin's attack p50, deg, + moving toward the low side (pushed up the face): low / high / centre |
|---|---|---|---|---|---|---|---|---|---|
| < 0 | 1255 | 10.9 | -27.4 | -6.5 | -16.5 | -23.0 | -25.0 | 1.00 / 1.00 / 1.00 | 1.6 / -4.6 / -1.3 |
| 0-2 | 1356 | 26.2 | -28.6 | -3.9 | -2.4 | -6.3 | -7.5 | 1.00 / 1.00 / 1.00 | 3.0 / -3.1 / -0.4 |
| 2-4 | 1677 | 33.3 | -20.8 | -0.6 | 12.4 | 11.8 | 13.3 | 1.00 / 1.00 / 1.00 | 3.7 / -2.4 / -0.1 |
| 4-6 | 959 | 36.3 | -13.4 | 1.6 | 22.9 | 24.5 | 25.9 | 1.00 / 0.95 / 0.97 | 4.5 / -1.7 / 0.3 |
| 6-8 | 208 | 44.7 | -10.4 | 1.6 | 34.3 | 35.9 | 40.2 | 1.00 / 0.92 / 0.95 | 5.0 / -1.3 / 0.3 |
| 8-10 | 25 | 52.6 | -9.1 | 1.0 | 43.5 | 44.5 | 50.4 | 1.00 / 0.91 / 0.99 | 5.4 / -1.0 / 0.2 |
| abs slide < 1 (U.6 (2)) | 1172 | 19.4 | -28.0 | -4.8 | -8.6 | -13.4 | -15.5 | 1.00 / 1.00 / 1.00 | 2.5 / -3.6 / -0.6 |
| all | 5480 | 27.4 | -22.5 | -2.3 | 4.9 | 2.6 | 2.8 | 1.00 / 1.00 / 1.00 | 3.4 / -2.7 / -0.2 |

**The centre fin's slide by source,** slide bin, deg toward the low side (the tap: its velocity across its chord over along, deg, + toward the low side): the board's centre's own slide, the yaw rate's part at the fin, the flow's difference between the fin and the centre

| slide bin, deg toward the low side | the centre's slide (tap), p50 | the yaw's part, p50 | the flow's part, p50 | sum, p50 | the fin's attack, p50 |
|---|---|---|---|---|---|
| < 0 | -1.3 | 1.0 | -0.8 | -1.3 | -1.3 |
| 0-2 | 1.0 | -0.7 | -0.8 | -0.4 | -0.4 |
| 2-4 | 3.1 | -2.2 | -0.9 | -0.1 | -0.1 |
| 4-6 | 4.8 | -3.4 | -1.2 | 0.3 | 0.3 |
| 6-8 | 6.8 | -5.5 | -1.2 | 0.3 | 0.3 |
| 8-10 | 8.6 | -7.4 | -1.2 | 0.1 | 0.2 |

- The tap's three fins on the `b` row's `Ffin` . h (through the origin): slope 0.865, R2 0.9337, 5480 steps.

### Levers by part, slide bin, deg toward the low side: m from the board's centre of mass (0.833 m from the tail), + forward

| slide bin, deg toward the low side | fins | rails | pressure | added mass | radiation | buoyancy | friction | bed | froth | suction | water | the feet | water: from the tail, m | water: over the wetted length | fins: over the wetted length |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| < 0 | -0.61 | - | - | 0.01 | -0.38 | -0.56 | - | - | - | - | -0.46 | -0.30 | 0.37 | 0.42 | 0.25 |
| 0-2 | -0.66 | - | - | - | -0.36 | - | - | - | - | - | -0.59 | -0.25 | 0.24 | 0.27 | 0.19 |
| 2-4 | -0.56 | -0.15 | - | -0.23 | -0.31 | - | - | - | - | - | -0.39 | -0.24 | 0.45 | 0.43 | 0.27 |
| 4-6 | -0.57 | -0.14 | - | -0.24 | -0.29 | - | - | - | - | - | -0.40 | -0.24 | 0.44 | 0.48 | 0.29 |
| 6-8 | -0.57 | -0.15 | - | -0.22 | -0.22 | - | - | - | - | - | -0.40 | -0.23 | 0.43 | 0.48 | 0.29 |
| 8-10 | -0.57 | -0.09 | -0.25 | -0.24 | -0.21 | - | - | - | - | - | -0.36 | -0.22 | 0.48 | 0.46 | 0.25 |

### The conditions and the coefficient form, slide bin, deg toward the low side

| slide bin, deg toward the low side | V through the water, p50 m/s | along the board | C_V = V / sqrt(g b) | roll against the face, p50 deg (+ high rail up) | trim against the face, p50 deg | the p row's attack `at`, p50 deg | wetted area A, p50 m2 | wetted length Lw, m | wetted span from the tail, m | wetted beam A / Lw, m | C_A = F / (q A), the water | C_A, the fins | C_b = F / (q b2), the water |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| < 0 | 6.21 | 5.97 | 2.91 | -10.1 | 8.3 | 12.6 | 0.188 | 0.89 | 0.00-0.89 | 0.211 | -0.013 | -0.006 | -0.011 |
| 0-2 | 7.26 | 7.15 | 3.40 | -0.1 | 2.7 | 7.1 | 0.193 | 0.89 | 0.00-0.89 | 0.218 | -0.002 | -0.001 | -0.001 |
| 2-4 | 7.48 | 7.39 | 3.50 | 3.2 | 2.9 | 7.3 | 0.199 | 1.04 | 0.00-1.04 | 0.192 | 0.007 | 0.002 | 0.006 |
| 4-6 | 7.29 | 7.18 | 3.42 | 3.5 | 2.7 | 7.4 | 0.146 | 0.91 | 0.00-1.04 | 0.161 | 0.015 | 0.006 | 0.011 |
| 6-8 | 8.02 | 7.91 | 3.76 | 4.1 | 2.5 | 6.8 | 0.112 | 0.90 | 0.00-0.97 | 0.124 | 0.021 | 0.010 | 0.013 |
| 8-10 | 8.16 | 8.04 | 3.82 | 6.8 | 2.5 | 6.3 | 0.151 | 1.04 | 0.00-1.04 | 0.145 | 0.025 | 0.009 | 0.018 |

- **The balance slide:** the water's mean side force does not reach the pull in any bin with 20 or more steps.
- The feet's side force from: ['lc'].

## The held rides by target (U.2)

| target, deg | rides | fell within 2 s | steps | achieved slide (the board's own) p50 (p10 / p90), deg | the system's (U.7), p50 (p10 / p90) | the hand's moment toward the slide, p50 (p25 / p75) N m | the hand's |dw| per step, p50 (p90) deg/s | saturated, % of steps |
|---|---|---|---|---|---|---|---|---|
| 0 | 13 | 0 | 988 | 1.2 (-2.3 / 4.5) | 1.6 (-1.1 / 6.0) | 1.9 (-0.5 / 5.1) | 9.5 (29.3) | 0 |
| 2 | 13 | 0 | 988 | 1.4 (-1.8 / 4.6) | 2.0 (-0.6 / 6.2) | -0.1 (-2.3 / 3.1) | 8.4 (25.7) | 0 |
| 4 | 13 | 0 | 988 | 2.0 (-1.4 / 4.7) | 2.6 (-0.0 / 6.6) | -1.8 (-4.0 / 0.5) | 9.8 (25.6) | 0 |
| 6 | 13 | 4 | 946 | 2.5 (-1.3 / 4.7) | 4.3 (0.7 / 7.9) | -3.6 (-6.2 / -0.8) | 13.4 (32.5) | 0 |
| 8 | 13 | 7 | 829 | 3.1 (-0.9 / 5.3) | 5.5 (1.5 / 9.6) | -5.0 (-8.7 / -2.0) | 17.7 (39.8) | 0 |
| 10 | 13 | 10 | 741 | 3.2 (-0.4 / 5.7) | 6.6 (3.0 / 9.5) | -6.6 (-10.1 / -2.8) | 22.7 (43.2) | 0 |

### The held rides by target: the side grip, the pull and the levers

| target, deg | water, mean N | fins | radiation | added mass | buoyancy | the slope's pull | water minus pull | M a . h | the centre fin's attack p50, deg | the side fins' attack (low / high) p50 | the water's lever, m | the fins' lever | the feet's lever |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | -13.8 | -11.8 | -0.6 | -2.6 | -0.4 | 81.7 | -95.6 | -95.7 | -0.4 | 3.0 / -3.1 | -0.56 | -0.66 | -0.34 |
| 2 | -1.9 | -4.3 | -0.1 | 0.6 | -0.4 | 92.6 | -94.5 | -94.5 | -0.3 | 3.3 / -2.8 | - | -0.74 | - |
| 4 | 10.9 | 2.7 | 0.9 | 4.5 | -0.4 | 107.0 | -96.1 | -96.1 | -0.2 | 3.4 / -2.7 | -0.30 | -0.41 | -0.15 |
| 6 | 24.2 | 7.9 | 3.0 | 9.0 | -0.1 | 136.4 | -112.3 | -112.3 | -0.1 | 3.6 / -2.6 | -0.35 | -0.54 | -0.21 |
| 8 | 31.0 | 12.5 | 1.8 | 11.8 | -0.2 | 144.7 | -113.7 | -113.7 | 0.1 | 3.8 / -2.4 | -0.36 | -0.57 | -0.21 |
| 10 | 29.9 | 14.2 | -0.0 | 11.0 | -0.3 | 138.3 | -108.4 | -108.4 | 0.3 | 4.0 / -2.2 | -0.37 | -0.58 | -0.22 |

