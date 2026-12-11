# 3.9q phase 13: the side grip by the slide, the gentle line, unheld (the registered label, U.1) (amendment U; `tools/p13bins.py`)

`p13/A0`, scripts ['hisway:band'], Big seeds [1, 2, 3, 4, 5, 6, 7, 8], A0, 8 s; placed rides, tS 0.25-1.5 s, standing. Rides read 28; left out (a tilt under 3 deg where the low side is taken, or a flagged hold): 9. Steps 1925. The low side: per ride at tS 0.25 (registered, U.1).

## The closures (U.1, U.3)

| closure | steps | slope of the momentum side on the water side (through the origin) | R2 | residual on h, p50 / p90 abs, N |
|---|---|---|---|---|
| the system: (m_b a_b + m_r a_r + M g - F_body) . h against sum F_water . h | 1925 | 1.000 | 1.0000 | 0.1 / 0.3 |
| the board alone: (m_b (a_b + g) - F_c) . h against sum F_water . h, F_c = -cf | 1925 | 1.000 | 1.0000 | 0.0 / 0.0 |

### Side force by part (+ toward the high side, holding the board against the slide down), slide bin, deg toward the low side: mean N

| slide bin, deg toward the low side | steps | slide p50, deg | fins | rails | pressure | added mass | radiation | buoyancy | friction | bed | froth | suction | water | water p50 | the slope's pull, mean N | water minus pull | the system's M a . h | the body's water F_body . h |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| < 0 | 1157 | -5.5 | -27.3 | -6.8 | -1.1 | -2.4 | -5.5 | -1.1 | -0.9 | 0.0 | 0.0 | 0.0 | -45.0 | -41.1 | -152.7 | 107.7 | 107.8 | 0.1 |
| 0-2 | 207 | 1.1 | 10.7 | 1.9 | -0.4 | 5.8 | 14.4 | 4.9 | 0.2 | 0.0 | 0.0 | 0.0 | 37.6 | 38.4 | -16.4 | 54.0 | 54.8 | 0.8 |
| 2-4 | 172 | 2.9 | 17.7 | 4.6 | -0.8 | 6.3 | 20.8 | 8.0 | 0.5 | 0.0 | 0.0 | 0.0 | 57.0 | 61.6 | 12.8 | 44.2 | 45.7 | 1.5 |
| 4-6 | 112 | 4.9 | 31.2 | 7.9 | -0.2 | 3.4 | 28.0 | 10.4 | 0.8 | 0.0 | 0.0 | 0.0 | 81.5 | 87.6 | 45.6 | 35.9 | 37.5 | 1.6 |
| 6-8 | 102 | 6.9 | 52.6 | 12.4 | 0.3 | 11.9 | 34.2 | 13.1 | 1.2 | 0.0 | 0.0 | 0.0 | 125.7 | 124.0 | 76.1 | 49.6 | 51.2 | 1.6 |
| 8-10 | 98 | 9.1 | 74.4 | 17.9 | 0.6 | 17.7 | 46.6 | 14.1 | 1.5 | 0.0 | 0.0 | 0.0 | 172.9 | 168.5 | 128.2 | 44.7 | 46.2 | 1.5 |
| >= 10 | 77 | 10.9 | 94.4 | 21.5 | -2.1 | 14.9 | 42.8 | 13.4 | 2.1 | 0.0 | 0.0 | 0.0 | 187.0 | 202.0 | 108.6 | 78.4 | 79.3 | 1.0 |

### Moment about the board's up by part, slide bin, deg toward the low side: mean N m, + turning the nose toward the low side

| slide bin, deg toward the low side | fins | rails | pressure | added mass | radiation | buoyancy | friction | bed | froth | suction | water | the feet (R_f) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| < 0 | -15.1 | -0.5 | -0.3 | -1.1 | -1.4 | -0.2 | -0.6 | 0.0 | 0.0 | 0.0 | -19.2 | 11.1 |
| 0-2 | 6.4 | 0.4 | 0.0 | 1.1 | 4.3 | 1.9 | 1.1 | 0.0 | 0.0 | 0.0 | 15.1 | -12.4 |
| 2-4 | 10.2 | 0.7 | -0.4 | 0.7 | 6.4 | 3.2 | 1.2 | 0.0 | 0.0 | 0.0 | 21.9 | -17.9 |
| 4-6 | 17.9 | 1.0 | -0.4 | 0.3 | 9.8 | 4.3 | 1.4 | 0.0 | 0.0 | 0.0 | 34.2 | -27.9 |
| 6-8 | 30.7 | 1.3 | -0.5 | 4.0 | 11.9 | 5.4 | 1.7 | 0.0 | 0.0 | 0.0 | 54.5 | -40.6 |
| 8-10 | 43.8 | 1.8 | -0.7 | 6.7 | 16.0 | 5.4 | 2.1 | 0.0 | 0.0 | 0.0 | 75.1 | -59.6 |
| >= 10 | 55.3 | 2.0 | -1.3 | 6.6 | 14.7 | 5.1 | 2.1 | 0.0 | 0.0 | 0.0 | 84.5 | -64.1 |

### The fins by side from the fins' tap, slide bin, deg toward the low side: mean side force on h, N (+ up the face, toward the high side), and immersed share p50

| slide bin, deg toward the low side | steps | low-side fin | high-side fin | centre fin | the side pair | the three (tap) | `Ffin` . h (`b` row) | immersed: low / high / centre | each fin's attack p50, deg, + moving toward the low side (pushed up the face): low / high / centre |
|---|---|---|---|---|---|---|---|---|---|
| < 0 | 1157 | 14.4 | -43.3 | 0.5 | -28.9 | -28.4 | -27.3 | 1.00 / 1.00 / 1.00 | 1.7 / -4.6 / -0.1 |
| 0-2 | 207 | 28.7 | -21.4 | 1.1 | 7.4 | 8.5 | 10.7 | 1.00 / 1.00 / 1.00 | 3.7 / -2.4 / 0.4 |
| 2-4 | 172 | 31.4 | -17.3 | 0.3 | 14.2 | 14.5 | 17.7 | 1.00 / 0.96 / 1.00 | 4.3 / -1.9 / 0.5 |
| 4-6 | 112 | 39.6 | -13.4 | 1.1 | 26.2 | 27.3 | 31.2 | 1.00 / 0.94 / 1.00 | 4.9 / -1.1 / 0.9 |
| 6-8 | 102 | 50.7 | -7.8 | 5.5 | 42.9 | 48.4 | 52.6 | 1.00 / 0.91 / 1.00 | 6.3 / -0.1 / 1.4 |
| 8-10 | 98 | 63.0 | -1.6 | 10.9 | 61.4 | 72.3 | 74.4 | 1.00 / 0.60 / 1.00 | 7.1 / 0.4 / 2.3 |
| >= 10 | 77 | 76.6 | 1.6 | 12.6 | 78.2 | 90.9 | 94.4 | 1.00 / 0.79 / 1.00 | 7.8 / 0.8 / 2.2 |
| abs slide < 1 (U.6 (2)) | 198 | 27.1 | -25.4 | 0.6 | 1.7 | 2.3 | 4.3 | 1.00 / 1.00 / 1.00 | 3.4 / -2.8 / 0.4 |
| all | 1925 | 25.8 | -31.1 | 1.9 | -5.3 | -3.4 | -1.5 | 1.00 / 1.00 / 1.00 | 2.6 / -3.7 / 0.2 |

**The centre fin's slide by source,** slide bin, deg toward the low side (the tap: its velocity across its chord over along, deg, + toward the low side): the board's centre's own slide, the yaw rate's part at the fin, the flow's difference between the fin and the centre

| slide bin, deg toward the low side | the centre's slide (tap), p50 | the yaw's part, p50 | the flow's part, p50 | sum, p50 | the fin's attack, p50 |
|---|---|---|---|---|---|
| < 0 | -5.7 | 4.5 | 1.0 | -0.1 | -0.1 |
| 0-2 | 1.1 | -1.5 | 0.8 | 0.4 | 0.4 |
| 2-4 | 3.0 | -3.1 | 0.7 | 0.5 | 0.5 |
| 4-6 | 5.0 | -4.8 | 0.8 | 0.9 | 0.9 |
| 6-8 | 7.1 | -6.6 | 0.9 | 1.4 | 1.4 |
| 8-10 | 9.2 | -7.8 | 0.9 | 2.2 | 2.3 |
| >= 10 | 11.0 | -9.5 | 0.9 | 2.1 | 2.2 |

- The tap's three fins on the `b` row's `Ffin` . h (through the origin): slope 0.973, R2 0.9666, 1925 steps.

### Levers by part, slide bin, deg toward the low side: m from the board's centre of mass (0.833 m from the tail), + forward

| slide bin, deg toward the low side | fins | rails | pressure | added mass | radiation | buoyancy | friction | bed | froth | suction | water | the feet | water: from the tail, m | water: over the wetted length | fins: over the wetted length |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| < 0 | -0.55 | -0.08 | - | -0.47 | -0.26 | - | - | - | - | - | -0.43 | -0.18 | 0.41 | 0.41 | 0.29 |
| 0-2 | -0.60 | - | - | -0.18 | -0.29 | -0.39 | - | - | - | - | -0.40 | -0.27 | 0.43 | 0.42 | 0.23 |
| 2-4 | -0.57 | -0.14 | - | -0.10 | -0.31 | -0.40 | - | - | - | - | -0.38 | -0.27 | 0.45 | 0.43 | 0.25 |
| 4-6 | -0.57 | -0.12 | - | -0.10 | -0.35 | -0.41 | - | - | - | - | -0.42 | -0.28 | 0.41 | 0.40 | 0.25 |
| 6-8 | -0.58 | -0.11 | - | -0.34 | -0.35 | -0.41 | - | - | - | - | -0.43 | -0.27 | 0.40 | 0.43 | 0.27 |
| 8-10 | -0.59 | -0.10 | - | -0.38 | -0.34 | -0.38 | - | - | - | - | -0.43 | -0.29 | 0.40 | 0.45 | 0.28 |
| >= 10 | -0.59 | -0.09 | -0.61 | -0.44 | -0.34 | -0.38 | -0.99 | - | - | - | -0.45 | -0.27 | 0.38 | 0.43 | 0.28 |

### The conditions and the coefficient form, slide bin, deg toward the low side

| slide bin, deg toward the low side | V through the water, p50 m/s | along the board | C_V = V / sqrt(g b) | roll against the face, p50 deg (+ high rail up) | trim against the face, p50 deg | the p row's attack `at`, p50 deg | wetted area A, p50 m2 | wetted length Lw, m | wetted span from the tail, m | wetted beam A / Lw, m | C_A = F / (q A), the water | C_A, the fins | C_b = F / (q b2), the water |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| < 0 | 7.73 | 7.63 | 3.62 | -0.7 | 2.8 | 6.9 | 0.178 | 0.98 | 0.00-1.04 | 0.182 | -0.008 | -0.005 | -0.007 |
| 0-2 | 7.30 | 7.14 | 3.42 | 6.6 | 3.1 | 8.2 | 0.200 | 1.04 | 0.00-1.04 | 0.192 | 0.007 | 0.002 | 0.006 |
| 2-4 | 7.05 | 6.86 | 3.30 | 11.6 | 5.2 | 9.1 | 0.185 | 1.04 | 0.00-1.04 | 0.178 | 0.011 | 0.003 | 0.010 |
| 4-6 | 7.67 | 7.55 | 3.59 | 14.6 | 6.1 | 9.9 | 0.181 | 1.04 | 0.00-1.04 | 0.174 | 0.014 | 0.005 | 0.013 |
| 6-8 | 7.59 | 7.42 | 3.56 | 18.6 | 6.8 | 9.6 | 0.181 | 0.93 | 0.00-0.93 | 0.195 | 0.020 | 0.008 | 0.018 |
| 8-10 | 8.22 | 7.93 | 3.85 | 23.3 | 9.5 | 12.2 | 0.164 | 0.89 | 0.00-0.89 | 0.185 | 0.029 | 0.012 | 0.023 |
| >= 10 | 8.32 | 8.01 | 3.90 | 23.6 | 8.8 | 11.5 | 0.167 | 0.89 | 0.00-0.89 | 0.188 | 0.027 | 0.013 | 0.023 |

- **The balance slide:** the water already meets the pull in the first bin with 20 or more steps (mean slide 1.0 deg).
- The feet's side force from: ['lc'].
