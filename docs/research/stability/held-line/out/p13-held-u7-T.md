# 3.9q phase 13: the side grip by the slide, U.7's held slides, arm T (amendment U; `tools/p13bins.py`)

`p13c/T`, scripts ['hisway:slip0', 'hisway:slip2', 'hisway:slip4', 'hisway:slip6', 'hisway:slip8', 'hisway:slip10'], Big seeds [1, 2, 3, 4], A0, 8 s; placed rides, tS 0.25-1.5 s, standing. Rides read 108; left out (a tilt under 3 deg where the low side is taken, or a flagged hold): 24. Steps 7599. The low side: per ride at tS 0.25 (registered, U.1). Held rides take the hold's own sigma (U.2; flagged rides left out, counted above); it agrees with U.1's tilt at tS 0.25 on 0 of 64 held rides tilted 3 deg or more.

## The closures (U.1, U.3)

| closure | steps | slope of the momentum side on the water side (through the origin) | R2 | residual on h, p50 / p90 abs, N |
|---|---|---|---|---|
| the system: (m_b a_b + m_r a_r + M g - F_body) . h against sum F_water . h | 7599 | 1.000 | 1.0000 | 0.1 / 0.3 |
| the board alone: (m_b (a_b + g) - F_c) . h against sum F_water . h, F_c = -cf | 7599 | 1.000 | 1.0000 | 0.0 / 0.0 |

### Side force by part (+ toward the high side, holding the board against the slide down), slide bin, deg toward the low side: mean N

| slide bin, deg toward the low side | steps | slide p50, deg | fins | rails | pressure | added mass | radiation | buoyancy | friction | bed | froth | suction | water | water p50 | the slope's pull, mean N | water minus pull | the system's M a . h | the body's water F_body . h |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| < 0 | 1742 | -1.1 | -25.9 | -2.1 | 1.5 | -4.6 | -20.0 | -7.6 | -0.3 | 0.0 | 0.0 | 0.0 | -59.1 | -61.5 | -5.8 | -53.3 | -53.3 | 0.0 |
| 0-2 | 2137 | 1.1 | -6.1 | 0.9 | 1.1 | -0.2 | -1.5 | -1.0 | 0.1 | 0.0 | 0.0 | 0.0 | -6.7 | -0.8 | 90.5 | -97.2 | -97.3 | 0.0 |
| 2-4 | 2090 | 3.0 | 14.2 | 3.9 | 0.9 | 10.1 | 9.6 | 2.4 | 0.5 | 0.0 | 0.0 | 0.0 | 41.6 | 37.1 | 165.3 | -123.8 | -123.8 | 0.0 |
| 4-6 | 1353 | 4.8 | 28.6 | 5.9 | 1.3 | 21.1 | 12.5 | 3.4 | 0.7 | 0.0 | 0.0 | 0.0 | 73.4 | 64.0 | 212.6 | -139.3 | -139.2 | 0.1 |
| 6-8 | 267 | 6.4 | 37.5 | 8.7 | 1.4 | 20.1 | 11.7 | 3.4 | 0.9 | 0.0 | 0.0 | 0.0 | 83.7 | 74.7 | 236.5 | -152.8 | -152.8 | 0.1 |
| 8-10 | 10 | 8.4 | 32.7 | 18.9 | 6.6 | 58.1 | 35.5 | 27.4 | 1.3 | 0.0 | 0.0 | 0.0 | 180.5 | 203.3 | 539.4 | -358.9 | -358.9 | 0.0 |

### Moment about the board's up by part, slide bin, deg toward the low side: mean N m, + turning the nose toward the low side

| slide bin, deg toward the low side | fins | rails | pressure | added mass | radiation | buoyancy | friction | bed | froth | suction | water | the feet (R_f) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| < 0 | -15.9 | -0.6 | 0.5 | 0.8 | -7.7 | -3.5 | -0.6 | 0.0 | 0.0 | 0.0 | -27.0 | 19.3 |
| 0-2 | -4.1 | 0.1 | 0.3 | 0.1 | -0.5 | -0.6 | 0.4 | 0.0 | 0.0 | 0.0 | -4.3 | 2.3 |
| 2-4 | 8.0 | 0.6 | 0.3 | 2.2 | 3.0 | 0.8 | 1.2 | 0.0 | 0.0 | 0.0 | 16.1 | -10.2 |
| 4-6 | 16.5 | 0.9 | 0.2 | 5.2 | 3.6 | 1.1 | 1.3 | 0.0 | 0.0 | 0.0 | 28.8 | -18.0 |
| 6-8 | 21.6 | 1.3 | 0.2 | 4.9 | 2.9 | 1.0 | 1.4 | 0.0 | 0.0 | 0.0 | 33.2 | -21.1 |
| 8-10 | 19.7 | -0.0 | 1.9 | 16.1 | 6.5 | 7.6 | 2.1 | 0.0 | 0.0 | 0.0 | 53.9 | -39.8 |

### The fins by side from the fins' tap, slide bin, deg toward the low side: mean side force on h, N (+ up the face, toward the high side), and immersed share p50

| slide bin, deg toward the low side | steps | low-side fin | high-side fin | centre fin | the side pair | the three (tap) | `Ffin` . h (`b` row) | immersed: low / high / centre | each fin's attack p50, deg, + moving toward the low side (pushed up the face): low / high / centre |
|---|---|---|---|---|---|---|---|---|---|
| < 0 | 1742 | -7.2 | -9.6 | -7.1 | -16.8 | -23.9 | -25.9 | 1.00 / 1.00 / 1.00 | -1.3 / -1.5 / -1.2 |
| 0-2 | 2137 | -0.1 | -1.6 | -3.6 | -1.7 | -5.3 | -6.1 | 1.00 / 1.00 / 1.00 | 0.1 / -0.0 / -0.3 |
| 2-4 | 2090 | 7.3 | 5.4 | -0.4 | 12.7 | 12.3 | 14.2 | 1.00 / 1.00 / 1.00 | 0.7 / 0.6 / -0.1 |
| 4-6 | 1353 | 13.4 | 9.9 | 2.4 | 23.3 | 25.7 | 28.6 | 1.00 / 0.94 / 0.97 | 1.6 / 1.3 / 0.4 |
| 6-8 | 267 | 17.8 | 13.2 | 2.0 | 31.1 | 33.1 | 37.5 | 1.00 / 0.92 / 0.97 | 1.9 / 1.5 / 0.2 |
| 8-10 | 10 | 23.5 | 5.8 | 5.8 | 29.3 | 35.2 | 32.7 | 1.00 / 0.00 / 1.00 | 2.3 / 0.0 / 0.8 |
| abs slide < 1 (U.6 (2)) | 1778 | -3.1 | -4.7 | -4.4 | -7.8 | -12.2 | -13.6 | 1.00 / 1.00 / 1.00 | -0.4 / -0.5 / -0.6 |
| all | 7599 | 3.4 | 1.1 | -2.2 | 4.4 | 2.2 | 2.7 | 1.00 / 1.00 / 1.00 | 0.5 / 0.3 / -0.2 |

**The centre fin's slide by source,** slide bin, deg toward the low side (the tap: its velocity across its chord over along, deg, + toward the low side): the board's centre's own slide, the yaw rate's part at the fin, the flow's difference between the fin and the centre

| slide bin, deg toward the low side | the centre's slide (tap), p50 | the yaw's part, p50 | the flow's part, p50 | sum, p50 | the fin's attack, p50 |
|---|---|---|---|---|---|
| < 0 | -1.1 | 1.1 | -0.8 | -1.2 | -1.2 |
| 0-2 | 1.1 | -0.8 | -0.7 | -0.3 | -0.3 |
| 2-4 | 3.1 | -2.2 | -0.9 | -0.1 | -0.1 |
| 4-6 | 4.9 | -3.5 | -1.1 | 0.4 | 0.4 |
| 6-8 | 6.6 | -5.2 | -1.2 | 0.2 | 0.2 |
| 8-10 | 8.5 | -7.2 | -0.5 | 0.8 | 0.8 |

- The tap's three fins on the `b` row's `Ffin` . h (through the origin): slope 0.857, R2 0.9456, 7599 steps.

### Levers by part, slide bin, deg toward the low side: m from the board's centre of mass (0.833 m from the tail), + forward

| slide bin, deg toward the low side | fins | rails | pressure | added mass | radiation | buoyancy | friction | bed | froth | suction | water | the feet | water: from the tail, m | water: over the wetted length | fins: over the wetted length |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| < 0 | -0.61 | -0.27 | - | 0.18 | -0.39 | -0.46 | - | - | - | - | -0.46 | -0.31 | 0.38 | 0.42 | 0.25 |
| 0-2 | -0.67 | - | - | - | - | - | - | - | - | - | -0.63 | -0.26 | 0.20 | 0.23 | 0.18 |
| 2-4 | -0.56 | -0.15 | - | -0.22 | -0.31 | -0.32 | - | - | - | - | -0.39 | -0.24 | 0.45 | 0.43 | 0.26 |
| 4-6 | -0.58 | -0.16 | - | -0.25 | -0.29 | -0.31 | - | - | - | - | -0.39 | -0.24 | 0.44 | 0.45 | 0.26 |
| 6-8 | -0.57 | -0.15 | - | -0.24 | -0.25 | -0.28 | - | - | - | - | -0.40 | -0.23 | 0.44 | 0.44 | 0.26 |
| 8-10 | -0.60 | 0.00 | -0.29 | -0.28 | -0.18 | -0.28 | - | - | - | - | -0.30 | -0.22 | 0.53 | 0.45 | 0.19 |

### The conditions and the coefficient form, slide bin, deg toward the low side

| slide bin, deg toward the low side | V through the water, p50 m/s | along the board | C_V = V / sqrt(g b) | roll against the face, p50 deg (+ high rail up) | trim against the face, p50 deg | the p row's attack `at`, p50 deg | wetted area A, p50 m2 | wetted length Lw, m | wetted span from the tail, m | wetted beam A / Lw, m | C_A = F / (q A), the water | C_A, the fins | C_b = F / (q b2), the water |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| < 0 | 6.29 | 6.03 | 2.95 | -10.9 | 8.5 | 12.6 | 0.176 | 0.89 | 0.00-0.89 | 0.198 | -0.015 | -0.007 | -0.012 |
| 0-2 | 7.18 | 7.02 | 3.36 | -0.1 | 3.0 | 7.3 | 0.203 | 0.89 | 0.00-0.90 | 0.228 | -0.001 | -0.001 | -0.001 |
| 2-4 | 7.78 | 7.70 | 3.65 | 3.2 | 3.0 | 6.8 | 0.199 | 1.04 | 0.00-1.04 | 0.192 | 0.007 | 0.002 | 0.006 |
| 4-6 | 7.74 | 7.65 | 3.63 | 3.4 | 2.7 | 7.2 | 0.140 | 0.98 | 0.00-1.04 | 0.143 | 0.017 | 0.007 | 0.011 |
| 6-8 | 7.96 | 7.85 | 3.73 | 4.2 | 2.5 | 7.1 | 0.133 | 0.99 | 0.00-1.04 | 0.134 | 0.020 | 0.009 | 0.013 |
| 8-10 | 8.07 | 7.90 | 3.78 | 56.0 | 6.5 | 10.9 | 0.159 | 1.19 | 0.00-1.19 | 0.134 | 0.034 | 0.006 | 0.025 |

- **The balance slide:** the water's mean side force does not reach the pull in any bin with 20 or more steps.
- The feet's side force from: ['lc'].

## The held rides by target (U.2)

| target, deg | rides | fell within 2 s | steps | achieved slide (the board's own) p50 (p10 / p90), deg | the system's (U.7), p50 (p10 / p90) | the hand's moment toward the slide, p50 (p25 / p75) N m | the hand's |dw| per step, p50 (p90) deg/s | saturated, % of steps |
|---|---|---|---|---|---|---|---|---|
| 0 | 18 | 0 | 1368 | 1.1 (-2.3 / 4.4) | 1.5 (-1.1 / 6.1) | 1.7 (-0.6 / 5.1) | 8.6 (27.3) | 0 |
| 2 | 18 | 0 | 1368 | 1.3 (-1.8 / 4.5) | 1.9 (-0.2 / 6.5) | -0.5 (-2.4 / 3.0) | 8.4 (23.3) | 0 |
| 4 | 18 | 0 | 1368 | 1.8 (-1.2 / 4.8) | 2.7 (0.3 / 6.9) | -2.5 (-4.8 / 0.7) | 11.6 (24.7) | 0 |
| 6 | 18 | 6 | 1315 | 2.4 (-0.9 / 4.9) | 4.0 (1.1 / 7.5) | -4.0 (-6.8 / -0.8) | 15.0 (29.9) | 0 |
| 8 | 18 | 11 | 1165 | 2.9 (-0.9 / 5.2) | 5.4 (1.9 / 9.1) | -5.5 (-8.9 / -1.9) | 18.9 (36.8) | 0 |
| 10 | 18 | 13 | 1015 | 3.4 (-0.5 / 5.7) | 6.9 (2.7 / 10.1) | -7.4 (-11.0 / -3.3) | 23.3 (44.3) | 0 |

### The held rides by target: the side grip, the pull and the levers

| target, deg | water, mean N | fins | radiation | added mass | buoyancy | the slope's pull | water minus pull | M a . h | the centre fin's attack p50, deg | the side fins' attack (low / high) p50 | the water's lever, m | the fins' lever | the feet's lever |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | -14.9 | -11.4 | -1.5 | -2.5 | -1.1 | 81.8 | -96.6 | -96.6 | -0.5 | 0.0 / -0.1 | -0.55 | -0.67 | -0.35 |
| 2 | -2.4 | -3.9 | -0.8 | 0.8 | -1.0 | 94.6 | -97.0 | -97.0 | -0.3 | 0.3 / 0.2 | -1.01 | -0.77 | - |
| 4 | 11.6 | 2.9 | 0.6 | 5.3 | -0.7 | 112.0 | -100.3 | -100.3 | -0.1 | 0.5 / 0.4 | -0.30 | -0.41 | -0.14 |
| 6 | 23.1 | 6.8 | 2.1 | 10.0 | -0.2 | 132.5 | -109.4 | -109.4 | 0.0 | 0.7 / 0.5 | -0.34 | -0.54 | -0.20 |
| 8 | 29.3 | 10.1 | 1.6 | 12.8 | -0.1 | 142.7 | -113.3 | -113.3 | 0.2 | 0.9 / 0.7 | -0.35 | -0.57 | -0.21 |
| 10 | 35.8 | 16.6 | 0.1 | 13.8 | -0.5 | 148.1 | -112.3 | -112.2 | 0.5 | 1.1 / 0.7 | -0.38 | -0.60 | -0.22 |

