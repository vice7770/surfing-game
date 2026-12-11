# 3.9q phase 13: the side grip by the slide, U.2's held slides (the hold from the board's own velocity) (amendment U; `tools/p13bins.py`)

`p13/A0`, scripts ['hisway:slip0', 'hisway:slip2', 'hisway:slip4', 'hisway:slip6', 'hisway:slip8', 'hisway:slip10'], Big seeds [1, 2, 3, 4, 5, 6, 7, 8], A0, 8 s; placed rides, tS 0.25-1.5 s, standing. Rides read 163; left out (a tilt under 3 deg where the low side is taken, or a flagged hold): 42. Steps 3027. The low side: per ride at tS 0.25 (registered, U.1). Held rides take the hold's own sigma (U.2; flagged rides left out, counted above); it agrees with U.1's tilt at tS 0.25 on 59 of 114 held rides tilted 3 deg or more.

## The closures (U.1, U.3)

| closure | steps | slope of the momentum side on the water side (through the origin) | R2 | residual on h, p50 / p90 abs, N |
|---|---|---|---|---|
| the system: (m_b a_b + m_r a_r + M g - F_body) . h against sum F_water . h | 3027 | 1.000 | 1.0000 | 0.1 / 0.3 |
| the board alone: (m_b (a_b + g) - F_c) . h against sum F_water . h, F_c = -cf | 3027 | 1.000 | 1.0000 | 0.0 / 0.0 |

### Side force by part (+ toward the high side, holding the board against the slide down), slide bin, deg toward the low side: mean N

| slide bin, deg toward the low side | steps | slide p50, deg | fins | rails | pressure | added mass | radiation | buoyancy | friction | bed | froth | suction | water | water p50 | the slope's pull, mean N | water minus pull | the system's M a . h | the body's water F_body . h |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| < 0 | 1195 | -6.9 | 34.6 | -4.9 | 5.1 | -3.5 | -23.9 | -6.9 | 0.3 | 0.0 | 0.0 | 0.0 | 0.8 | 12.3 | 20.6 | -19.8 | -19.9 | -0.1 |
| 0-2 | 146 | 1.1 | 56.9 | 1.8 | 6.2 | 20.4 | -5.7 | -0.8 | 0.9 | 0.0 | 0.0 | 0.0 | 79.6 | 89.8 | 164.2 | -84.6 | -84.6 | 0.0 |
| 2-4 | 170 | 2.8 | 45.2 | 3.4 | 7.2 | 27.8 | 2.0 | 2.1 | 0.8 | 0.0 | 0.0 | 0.0 | 88.5 | 75.6 | 235.8 | -147.3 | -147.3 | -0.0 |
| 4-6 | 150 | 5.0 | 39.5 | 5.3 | 5.2 | 37.7 | 6.3 | 3.9 | 0.9 | 0.0 | 0.0 | 0.0 | 98.8 | 84.5 | 261.4 | -162.6 | -162.6 | 0.0 |
| 6-8 | 169 | 7.1 | 24.4 | 6.4 | 7.3 | 15.4 | 11.2 | 4.2 | 0.8 | 0.0 | 0.0 | 0.0 | 69.7 | 45.5 | 279.3 | -209.6 | -209.6 | 0.0 |
| 8-10 | 172 | 9.0 | 25.4 | 8.8 | 6.4 | 8.7 | 18.6 | 6.9 | 0.9 | 0.0 | 0.0 | 0.0 | 75.6 | 55.0 | 308.5 | -232.9 | -232.9 | 0.0 |
| >= 10 | 1025 | 14.5 | 42.8 | 12.6 | 6.1 | -27.3 | 29.5 | 11.1 | 1.2 | 0.0 | 0.0 | 0.0 | 76.0 | 76.9 | 335.1 | -259.2 | -259.2 | 0.0 |

### Moment about the board's up by part, slide bin, deg toward the low side: mean N m, + turning the nose toward the low side

| slide bin, deg toward the low side | fins | rails | pressure | added mass | radiation | buoyancy | friction | bed | froth | suction | water | the feet (R_f) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| < 0 | 23.7 | 0.2 | 1.3 | -9.7 | -7.5 | -2.6 | -0.4 | 0.0 | 0.0 | 0.0 | 5.0 | 6.7 |
| 0-2 | 36.1 | 1.2 | 1.2 | 5.6 | -2.6 | -0.3 | 0.3 | 0.0 | 0.0 | 0.0 | 41.5 | -23.3 |
| 2-4 | 28.2 | 1.3 | 1.7 | 8.2 | -0.2 | 0.9 | 0.6 | 0.0 | 0.0 | 0.0 | 40.6 | -24.4 |
| 4-6 | 23.9 | 1.3 | 1.2 | 12.5 | 1.3 | 1.6 | 0.8 | 0.0 | 0.0 | 0.0 | 42.6 | -26.5 |
| 6-8 | 14.1 | 1.3 | 1.8 | 4.8 | 3.1 | 1.7 | 0.9 | 0.0 | 0.0 | 0.0 | 27.6 | -22.4 |
| 8-10 | 14.0 | 1.4 | 1.6 | 1.4 | 6.0 | 2.8 | 1.2 | 0.0 | 0.0 | 0.0 | 28.4 | -24.4 |
| >= 10 | 23.8 | 2.3 | 1.6 | -13.4 | 10.6 | 4.9 | 1.2 | 0.0 | 0.0 | 0.0 | 31.0 | -28.4 |

### The fins by side from the fins' tap, slide bin, deg toward the low side: mean side force on h, N (+ up the face, toward the high side), and immersed share p50

| slide bin, deg toward the low side | steps | low-side fin | high-side fin | centre fin | the side pair | the three (tap) | `Ffin` . h (`b` row) | immersed: low / high / centre | each fin's attack p50, deg, + moving toward the low side (pushed up the face): low / high / centre |
|---|---|---|---|---|---|---|---|---|---|
| < 0 | 1195 | 22.5 | -16.0 | 20.8 | 6.5 | 27.3 | 34.6 | 1.00 / 1.00 / 1.00 | 3.9 / -2.3 / 4.2 |
| 0-2 | 146 | 33.8 | -3.8 | 20.4 | 29.9 | 50.3 | 56.9 | 1.00 / 1.00 / 1.00 | 6.1 / -0.3 / 4.1 |
| 2-4 | 170 | 33.8 | -4.9 | 15.1 | 28.9 | 43.9 | 45.2 | 1.00 / 1.00 / 1.00 | 5.6 / -0.6 / 2.8 |
| 4-6 | 150 | 33.1 | -4.4 | 10.3 | 28.7 | 39.0 | 39.5 | 1.00 / 1.00 / 1.00 | 5.5 / -0.5 / 2.1 |
| 6-8 | 169 | 33.9 | -6.7 | 5.8 | 27.2 | 33.0 | 24.4 | 1.00 / 1.00 / 1.00 | 5.4 / -0.9 / 1.1 |
| 8-10 | 172 | 37.7 | -5.6 | 3.0 | 32.1 | 35.0 | 25.4 | 1.00 / 1.00 / 1.00 | 5.5 / -0.9 / 0.8 |
| >= 10 | 1025 | 47.1 | 4.0 | 3.6 | 51.1 | 54.7 | 42.8 | 1.00 / 1.00 / 1.00 | 7.5 / 0.8 / 0.8 |
| abs slide < 1 (U.6 (2)) | 138 | 36.5 | -3.1 | 25.4 | 33.4 | 58.8 | 66.4 | 1.00 / 1.00 / 1.00 | 6.1 / -0.2 / 5.0 |
| all | 3027 | 34.0 | -6.3 | 12.3 | 27.7 | 40.0 | 38.2 | 1.00 / 1.00 / 1.00 | 5.7 / -0.6 / 1.8 |

**The centre fin's slide by source,** slide bin, deg toward the low side (the tap: its velocity across its chord over along, deg, + toward the low side): the board's centre's own slide, the yaw rate's part at the fin, the flow's difference between the fin and the centre

| slide bin, deg toward the low side | the centre's slide (tap), p50 | the yaw's part, p50 | the flow's part, p50 | sum, p50 | the fin's attack, p50 |
|---|---|---|---|---|---|
| < 0 | -7.2 | 12.4 | -1.1 | 4.0 | 4.2 |
| 0-2 | 1.1 | 4.2 | -1.2 | 4.3 | 4.1 |
| 2-4 | 2.9 | 1.5 | -1.3 | 3.1 | 2.8 |
| 4-6 | 5.1 | -1.6 | -1.3 | 2.2 | 2.1 |
| 6-8 | 7.2 | -4.5 | -1.3 | 1.3 | 1.1 |
| 8-10 | 9.2 | -7.0 | -1.3 | 0.8 | 0.8 |
| >= 10 | 14.7 | -12.9 | -1.7 | 0.7 | 0.8 |

- The tap's three fins on the `b` row's `Ffin` . h (through the origin): slope 0.929, R2 0.9112, 3027 steps.

### Levers by part, slide bin, deg toward the low side: m from the board's centre of mass (0.833 m from the tail), + forward

| slide bin, deg toward the low side | fins | rails | pressure | added mass | radiation | buoyancy | friction | bed | froth | suction | water | the feet | water: from the tail, m | water: over the wetted length | fins: over the wetted length |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| < 0 | -0.68 | 0.04 | -0.26 | -2.80 | -0.31 | -0.38 | - | - | - | - | - | -0.23 | - | - | 0.16 |
| 0-2 | -0.63 | - | -0.19 | -0.27 | -0.46 | - | - | - | - | - | -0.52 | -0.33 | 0.31 | 0.35 | 0.22 |
| 2-4 | -0.62 | -0.38 | -0.23 | -0.29 | - | -0.42 | - | - | - | - | -0.46 | -0.30 | 0.37 | 0.42 | 0.24 |
| 4-6 | -0.61 | -0.25 | -0.22 | -0.33 | -0.20 | -0.41 | - | - | - | - | -0.43 | -0.30 | 0.40 | 0.45 | 0.26 |
| 6-8 | -0.58 | -0.20 | -0.25 | -0.31 | -0.28 | -0.41 | - | - | - | - | -0.40 | -0.29 | 0.44 | 0.49 | 0.29 |
| 8-10 | -0.55 | -0.16 | -0.24 | -0.16 | -0.32 | -0.41 | - | - | - | - | -0.38 | -0.29 | 0.46 | 0.51 | 0.32 |
| >= 10 | -0.56 | -0.18 | -0.26 | -0.49 | -0.36 | -0.44 | - | - | - | - | -0.41 | -0.28 | 0.42 | 0.48 | 0.31 |

### The conditions and the coefficient form, slide bin, deg toward the low side

| slide bin, deg toward the low side | V through the water, p50 m/s | along the board | C_V = V / sqrt(g b) | roll against the face, p50 deg (+ high rail up) | trim against the face, p50 deg | the p row's attack `at`, p50 deg | wetted area A, p50 m2 | wetted length Lw, m | wetted span from the tail, m | wetted beam A / Lw, m | C_A = F / (q A), the water | C_A, the fins | C_b = F / (q b2), the water |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| < 0 | 6.23 | 6.00 | 2.92 | -9.0 | 6.7 | 12.0 | 0.204 | 0.94 | 0.00-0.95 | 0.218 | 0.000 | 0.008 | 0.000 |
| 0-2 | 6.05 | 5.90 | 2.84 | -1.4 | 4.3 | 9.6 | 0.225 | 0.89 | 0.00-0.91 | 0.253 | 0.019 | 0.013 | 0.019 |
| 2-4 | 6.37 | 6.29 | 2.99 | 1.4 | 5.0 | 9.5 | 0.219 | 0.89 | 0.00-0.89 | 0.246 | 0.021 | 0.011 | 0.019 |
| 4-6 | 6.38 | 6.25 | 2.99 | 4.1 | 5.2 | 8.8 | 0.205 | 0.89 | 0.00-0.89 | 0.230 | 0.024 | 0.009 | 0.022 |
| 6-8 | 6.65 | 6.52 | 3.12 | 5.7 | 5.8 | 9.5 | 0.205 | 0.89 | 0.00-0.89 | 0.231 | 0.016 | 0.006 | 0.014 |
| 8-10 | 6.71 | 6.57 | 3.14 | 9.3 | 6.3 | 9.5 | 0.193 | 0.89 | 0.00-0.89 | 0.218 | 0.017 | 0.006 | 0.015 |
| >= 10 | 6.80 | 6.47 | 3.19 | 12.6 | 8.2 | 10.0 | 0.195 | 0.89 | 0.00-0.89 | 0.220 | 0.017 | 0.010 | 0.015 |

- **The balance slide:** the water's mean side force does not reach the pull in any bin with 20 or more steps.
- The feet's side force from: ['lc'].

## The held rides by target (U.2)

| target, deg | rides | fell within 2 s | steps | achieved slide (the board's own) p50 (p10 / p90), deg | the system's (U.7), p50 (p10 / p90) | the hand's moment toward the slide, p50 (p25 / p75) N m | the hand's |dw| per step, p50 (p90) deg/s | saturated, % of steps |
|---|---|---|---|---|---|---|---|---|
| 0 | 17 | 17 | 394 | -1.0 (-12.4 / 14.7) | - (- / -) | -10.2 (-28.2 / 27.1) | 69.3 (140.1) | 69 |
| 2 | 26 | 26 | 495 | 0.4 (-10.8 / 17.0) | - (- / -) | -14.2 (-27.7 / 25.2) | 63.6 (138.9) | 72 |
| 4 | 30 | 30 | 604 | 4.3 (-9.3 / 16.9) | - (- / -) | -9.4 (-27.1 / 23.8) | 59.6 (138.0) | 69 |
| 6 | 30 | 30 | 560 | 6.5 (-8.6 / 17.2) | - (- / -) | 0.5 (-25.1 / 25.1) | 58.9 (146.4) | 66 |
| 8 | 30 | 30 | 494 | 5.8 (-6.6 / 15.9) | - (- / -) | -3.7 (-30.7 / 21.2) | 64.8 (145.0) | 59 |
| 10 | 30 | 30 | 480 | 6.1 (-5.2 / 15.2) | - (- / -) | -4.6 (-32.4 / 19.2) | 64.3 (148.1) | 49 |

### The held rides by target: the side grip, the pull and the levers

| target, deg | water, mean N | fins | radiation | added mass | buoyancy | the slope's pull | water minus pull | M a . h | the centre fin's attack p50, deg | the side fins' attack (low / high) p50 | the water's lever, m | the fins' lever | the feet's lever |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | -8.2 | 8.1 | -6.7 | -8.2 | -3.6 | 46.4 | -54.6 | -54.6 | 1.0 | 3.4 / -2.9 | -0.42 | -0.61 | -0.43 |
| 2 | 5.9 | 17.0 | -7.7 | -5.3 | -1.6 | 66.7 | -60.9 | -61.2 | 1.6 | 4.5 / -1.8 | -0.41 | -0.62 | 0.15 |
| 4 | 39.8 | 36.6 | -1.5 | -6.0 | 1.1 | 176.5 | -136.7 | -136.7 | 1.7 | 5.8 / -0.7 | -0.46 | -0.61 | -0.26 |
| 6 | 65.1 | 45.8 | 5.3 | -4.3 | 4.4 | 243.7 | -178.7 | -178.7 | 2.1 | 5.9 / -0.5 | -0.44 | -0.61 | -0.30 |
| 8 | 81.7 | 54.1 | 10.4 | -2.9 | 4.9 | 267.6 | -185.9 | -185.9 | 2.2 | 6.1 / -0.2 | -0.46 | -0.62 | -0.32 |
| 10 | 92.9 | 61.4 | 13.5 | -2.9 | 5.4 | 302.2 | -209.3 | -209.3 | 2.1 | 6.5 / 0.0 | -0.48 | -0.62 | -0.33 |

