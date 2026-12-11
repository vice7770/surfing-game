# 3.9q phase 13: the side grip by the slide, the gentle line, unheld, the low side per step (post hoc) (amendment U; `tools/p13bins.py`)

`p13/A0`, scripts ['hisway:band'], Big seeds [1, 2, 3, 4, 5, 6, 7, 8], A0, 8 s; placed rides, tS 0.25-1.5 s, standing. Rides read 28; left out (a tilt under 3 deg where the low side is taken, or a flagged hold): 9. Steps 1643. The low side: per step, the side the slope pulls to (post hoc; SIGMA=step).

## The closures (U.1, U.3)

| closure | steps | slope of the momentum side on the water side (through the origin) | R2 | residual on h, p50 / p90 abs, N |
|---|---|---|---|---|
| the system: (m_b a_b + m_r a_r + M g - F_body) . h against sum F_water . h | 1643 | 1.000 | 1.0000 | 0.1 / 0.3 |
| the board alone: (m_b (a_b + g) - F_c) . h against sum F_water . h, F_c = -cf | 1643 | 1.000 | 1.0000 | 0.0 / 0.0 |

### Side force by part (+ toward the high side, holding the board against the slide down), slide bin, deg toward the low side: mean N

| slide bin, deg toward the low side | steps | slide p50, deg | fins | rails | pressure | added mass | radiation | buoyancy | friction | bed | froth | suction | water | water p50 | the slope's pull, mean N | water minus pull | the system's M a . h | the body's water F_body . h |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| < 0 | 200 | -2.4 | -18.3 | -5.4 | 1.1 | -3.2 | -8.3 | -0.7 | -0.7 | 0.0 | 0.0 | 0.0 | -35.6 | -33.9 | 89.2 | -124.8 | -124.7 | 0.1 |
| 0-2 | 194 | 1.1 | 3.5 | 0.6 | 0.3 | -1.9 | 1.4 | 2.3 | 0.1 | 0.0 | 0.0 | 0.0 | 6.3 | -4.0 | 94.8 | -88.4 | -87.8 | 0.7 |
| 2-4 | 276 | 3.0 | 15.3 | 2.8 | -0.7 | 1.5 | 9.5 | 4.3 | 0.4 | 0.0 | 0.0 | 0.0 | 33.2 | 27.1 | 112.7 | -79.5 | -78.6 | 0.9 |
| 4-6 | 273 | 5.1 | 28.7 | 5.6 | 0.3 | 2.9 | 15.2 | 5.1 | 0.8 | 0.0 | 0.0 | 0.0 | 58.6 | 58.1 | 146.4 | -87.8 | -87.2 | 0.6 |
| 6-8 | 271 | 7.0 | 38.1 | 9.2 | 1.0 | 7.6 | 19.1 | 6.1 | 1.0 | 0.0 | 0.0 | 0.0 | 82.1 | 80.5 | 172.0 | -89.9 | -89.3 | 0.6 |
| 8-10 | 172 | 9.0 | 59.1 | 13.4 | 1.5 | 10.5 | 28.2 | 7.9 | 1.2 | 0.0 | 0.0 | 0.0 | 121.8 | 124.5 | 184.2 | -62.4 | -61.5 | 0.9 |
| >= 10 | 257 | 11.9 | 71.5 | 18.7 | 1.6 | 11.3 | 24.7 | 7.1 | 1.9 | 0.0 | 0.0 | 0.0 | 136.8 | 138.8 | 226.0 | -89.2 | -88.9 | 0.3 |

### Moment about the board's up by part, slide bin, deg toward the low side: mean N m, + turning the nose toward the low side

| slide bin, deg toward the low side | fins | rails | pressure | added mass | radiation | buoyancy | friction | bed | froth | suction | water | the feet (R_f) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| < 0 | -10.0 | -0.6 | 0.3 | -1.6 | -2.2 | -0.2 | -1.0 | 0.0 | 0.0 | 0.0 | -15.2 | 10.5 |
| 0-2 | 1.8 | -0.0 | 0.0 | -0.9 | 0.9 | 1.0 | -0.2 | 0.0 | 0.0 | 0.0 | 2.7 | -0.8 |
| 2-4 | 8.6 | 0.2 | -0.1 | -0.0 | 3.1 | 1.7 | 0.5 | 0.0 | 0.0 | 0.0 | 14.0 | -8.1 |
| 4-6 | 16.4 | 0.7 | 0.1 | 0.5 | 5.1 | 2.0 | 0.9 | 0.0 | 0.0 | 0.0 | 25.8 | -16.6 |
| 6-8 | 21.6 | 1.0 | 0.1 | 2.6 | 6.2 | 2.3 | 1.3 | 0.0 | 0.0 | 0.0 | 35.1 | -24.2 |
| 8-10 | 34.3 | 1.5 | -0.1 | 3.8 | 9.4 | 3.0 | 1.5 | 0.0 | 0.0 | 0.0 | 53.2 | -40.4 |
| >= 10 | 40.5 | 1.4 | -0.0 | 4.2 | 7.3 | 2.3 | 1.7 | 0.0 | 0.0 | 0.0 | 57.4 | -41.8 |

### The fins by side from the fins' tap, slide bin, deg toward the low side: mean side force on h, N (+ up the face, toward the high side), and immersed share p50

| slide bin, deg toward the low side | steps | low-side fin | high-side fin | centre fin | the side pair | the three (tap) | `Ffin` . h (`b` row) | immersed: low / high / centre | each fin's attack p50, deg, + moving toward the low side (pushed up the face): low / high / centre |
|---|---|---|---|---|---|---|---|---|---|
| < 0 | 200 | 25.7 | -42.4 | 2.4 | -16.7 | -14.3 | -18.3 | 1.00 / 1.00 / 1.00 | 2.4 / -3.8 / 0.2 |
| 0-2 | 194 | 27.5 | -23.2 | -0.3 | 4.4 | 4.1 | 3.5 | 1.00 / 1.00 / 1.00 | 3.4 / -2.9 / 0.2 |
| 2-4 | 276 | 31.8 | -17.1 | 0.3 | 14.7 | 15.0 | 15.3 | 1.00 / 1.00 / 1.00 | 4.1 / -2.1 / 0.3 |
| 4-6 | 273 | 39.6 | -12.8 | 2.7 | 26.8 | 29.5 | 28.7 | 1.00 / 1.00 / 1.00 | 4.8 / -1.5 / 0.5 |
| 6-8 | 271 | 46.7 | -10.0 | 2.3 | 36.7 | 38.9 | 38.1 | 1.00 / 0.97 / 1.00 | 5.4 / -0.9 / 0.7 |
| 8-10 | 172 | 57.0 | -3.7 | 6.9 | 53.3 | 60.1 | 59.1 | 1.00 / 0.87 / 1.00 | 6.0 / -0.4 / 0.8 |
| >= 10 | 257 | 67.0 | 0.6 | 1.4 | 67.6 | 69.0 | 71.5 | 1.00 / 0.92 / 1.00 | 6.4 / 0.0 / 0.0 |
| abs slide < 1 (U.6 (2)) | 134 | 26.6 | -27.7 | -1.5 | -1.1 | -2.6 | -3.1 | 1.00 / 1.00 / 1.00 | 3.1 / -3.2 / 0.1 |
| all | 1643 | 42.4 | -14.8 | 2.1 | 27.6 | 29.7 | 29.2 | 1.00 / 1.00 / 1.00 | 4.7 / -1.6 / 0.4 |

**The centre fin's slide by source,** slide bin, deg toward the low side (the tap: its velocity across its chord over along, deg, + toward the low side): the board's centre's own slide, the yaw rate's part at the fin, the flow's difference between the fin and the centre

| slide bin, deg toward the low side | the centre's slide (tap), p50 | the yaw's part, p50 | the flow's part, p50 | sum, p50 | the fin's attack, p50 |
|---|---|---|---|---|---|
| < 0 | -2.4 | 3.1 | -0.9 | 0.2 | 0.2 |
| 0-2 | 1.2 | -0.4 | -0.7 | 0.2 | 0.2 |
| 2-4 | 3.1 | -2.5 | -0.7 | 0.3 | 0.3 |
| 4-6 | 5.2 | -4.1 | -0.9 | 0.5 | 0.5 |
| 6-8 | 7.2 | -5.9 | -1.0 | 0.6 | 0.7 |
| 8-10 | 9.2 | -7.7 | -0.6 | 0.7 | 0.8 |
| >= 10 | 12.1 | -11.8 | -0.8 | -0.0 | 0.0 |

- The tap's three fins on the `b` row's `Ffin` . h (through the origin): slope 0.979, R2 0.9678, 1643 steps.

### Levers by part, slide bin, deg toward the low side: m from the board's centre of mass (0.833 m from the tail), + forward

| slide bin, deg toward the low side | fins | rails | pressure | added mass | radiation | buoyancy | friction | bed | froth | suction | water | the feet | water: from the tail, m | water: over the wetted length | fins: over the wetted length |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| < 0 | -0.55 | -0.11 | - | -0.49 | -0.26 | - | - | - | - | - | -0.43 | -0.18 | 0.40 | 0.39 | 0.28 |
| 0-2 | -0.53 | - | - | - | - | -0.44 | - | - | - | - | -0.43 | -0.22 | 0.40 | 0.40 | 0.30 |
| 2-4 | -0.56 | -0.09 | - | - | -0.33 | -0.39 | - | - | - | - | -0.42 | -0.24 | 0.41 | 0.46 | 0.31 |
| 4-6 | -0.57 | -0.12 | - | -0.19 | -0.34 | -0.39 | - | - | - | - | -0.44 | -0.25 | 0.39 | 0.44 | 0.29 |
| 6-8 | -0.57 | -0.11 | - | -0.34 | -0.32 | -0.38 | - | - | - | - | -0.43 | -0.24 | 0.41 | 0.41 | 0.27 |
| 8-10 | -0.58 | -0.11 | - | -0.37 | -0.33 | -0.37 | - | - | - | - | -0.44 | -0.27 | 0.40 | 0.45 | 0.28 |
| >= 10 | -0.57 | -0.07 | - | -0.38 | -0.29 | -0.33 | - | - | - | - | -0.42 | -0.23 | 0.41 | 0.41 | 0.27 |

### The conditions and the coefficient form, slide bin, deg toward the low side

| slide bin, deg toward the low side | V through the water, p50 m/s | along the board | C_V = V / sqrt(g b) | roll against the face, p50 deg (+ high rail up) | trim against the face, p50 deg | the p row's attack `at`, p50 deg | wetted area A, p50 m2 | wetted length Lw, m | wetted span from the tail, m | wetted beam A / Lw, m | C_A = F / (q A), the water | C_A, the fins | C_b = F / (q b2), the water |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| < 0 | 8.57 | 8.46 | 4.02 | -3.7 | 2.8 | 7.0 | 0.188 | 1.04 | 0.00-1.04 | 0.181 | -0.005 | -0.002 | -0.005 |
| 0-2 | 7.42 | 7.29 | 3.48 | -1.3 | 3.0 | 7.7 | 0.197 | 0.99 | 0.00-1.04 | 0.199 | 0.001 | 0.001 | 0.001 |
| 2-4 | 7.11 | 7.03 | 3.33 | 1.8 | 3.3 | 7.3 | 0.194 | 0.89 | 0.00-0.89 | 0.218 | 0.006 | 0.003 | 0.006 |
| 4-6 | 7.50 | 7.40 | 3.52 | 4.4 | 3.0 | 7.3 | 0.186 | 0.90 | 0.00-0.95 | 0.207 | 0.010 | 0.005 | 0.009 |
| 6-8 | 7.56 | 7.44 | 3.54 | 5.5 | 3.3 | 7.4 | 0.171 | 1.00 | 0.00-1.04 | 0.171 | 0.015 | 0.007 | 0.012 |
| 8-10 | 8.10 | 7.91 | 3.79 | 8.8 | 3.6 | 7.8 | 0.144 | 0.89 | 0.00-0.89 | 0.162 | 0.024 | 0.011 | 0.017 |
| >= 10 | 8.49 | 8.24 | 3.98 | 8.8 | 3.3 | 6.5 | 0.159 | 1.00 | 0.00-1.03 | 0.159 | 0.023 | 0.012 | 0.017 |

- **The balance slide:** the water's mean side force does not reach the pull in any bin with 20 or more steps.
- The feet's side force from: ['lc'].
