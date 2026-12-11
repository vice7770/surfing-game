# 3.9q phase 13: the side grip by the slide, the gentle line, unheld, the face's own low side from the placement (post hoc) (amendment U; `tools/p13bins.py`)

`p13/A0`, scripts ['hisway:band'], Big seeds [1, 2, 3, 4, 5, 6, 7, 8], A0, 8 s; placed rides, tS 0.25-1.5 s, standing. Rides read 28; left out (a tilt under 3 deg where the low side is taken, or a flagged hold): 9. Steps 1925. The low side: per ride at the placement, tS 0, where the board lies flat on the face, so the face's own downhill side (post hoc; SIGMA=place; the held rides' own rule).

## The closures (U.1, U.3)

| closure | steps | slope of the momentum side on the water side (through the origin) | R2 | residual on h, p50 / p90 abs, N |
|---|---|---|---|---|
| the system: (m_b a_b + m_r a_r + M g - F_body) . h against sum F_water . h | 1925 | 1.000 | 1.0000 | 0.1 / 0.3 |
| the board alone: (m_b (a_b + g) - F_c) . h against sum F_water . h, F_c = -cf | 1925 | 1.000 | 1.0000 | 0.0 / 0.0 |

### Side force by part (+ toward the high side, holding the board against the slide down), slide bin, deg toward the low side: mean N

| slide bin, deg toward the low side | steps | slide p50, deg | fins | rails | pressure | added mass | radiation | buoyancy | friction | bed | froth | suction | water | water p50 | the slope's pull, mean N | water minus pull | the system's M a . h | the body's water F_body . h |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| < 0 | 768 | -4.2 | -37.3 | -8.8 | 0.4 | -8.8 | -27.4 | -9.5 | -0.8 | 0.0 | 0.0 | 0.0 | -92.3 | -77.8 | -42.4 | -49.8 | -51.1 | -1.3 |
| 0-2 | 212 | 1.1 | -0.8 | -0.0 | 0.8 | -3.4 | -7.9 | -2.2 | 0.1 | 0.0 | 0.0 | 0.0 | -13.4 | -16.1 | 71.3 | -84.7 | -84.9 | -0.2 |
| 2-4 | 217 | 3.0 | 12.7 | 2.1 | 0.2 | -0.8 | 0.1 | -0.1 | 0.5 | 0.0 | 0.0 | 0.0 | 14.7 | 17.6 | 112.5 | -97.8 | -97.8 | -0.0 |
| 4-6 | 209 | 5.1 | 25.7 | 4.9 | 0.5 | 2.4 | 7.3 | 1.6 | 0.8 | 0.0 | 0.0 | 0.0 | 43.2 | 49.7 | 155.1 | -111.9 | -111.9 | -0.0 |
| 6-8 | 208 | 7.0 | 31.3 | 7.9 | 1.2 | 4.6 | 10.4 | 1.9 | 1.0 | 0.0 | 0.0 | 0.0 | 58.3 | 67.5 | 179.3 | -120.9 | -121.0 | -0.0 |
| 8-10 | 102 | 8.9 | 42.1 | 10.4 | 1.5 | 1.8 | 8.9 | 1.7 | 1.1 | 0.0 | 0.0 | 0.0 | 67.5 | 67.0 | 186.8 | -119.3 | -119.4 | -0.1 |
| >= 10 | 209 | 12.4 | 61.5 | 17.3 | 2.5 | 9.4 | 16.4 | 4.3 | 1.9 | 0.0 | 0.0 | 0.0 | 113.4 | 96.4 | 231.7 | -118.3 | -118.7 | -0.4 |

### Moment about the board's up by part, slide bin, deg toward the low side: mean N m, + turning the nose toward the low side

| slide bin, deg toward the low side | fins | rails | pressure | added mass | radiation | buoyancy | friction | bed | froth | suction | water | the feet (R_f) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| < 0 | -21.8 | -1.0 | 0.4 | -2.5 | -9.1 | -3.8 | -1.5 | 0.0 | 0.0 | 0.0 | -39.3 | 30.9 |
| 0-2 | -0.8 | -0.1 | 0.1 | -0.6 | -2.2 | -0.8 | -0.6 | 0.0 | 0.0 | 0.0 | -5.1 | 5.5 |
| 2-4 | 7.0 | 0.2 | 0.2 | 0.2 | 0.1 | -0.2 | 0.1 | 0.0 | 0.0 | 0.0 | 7.6 | -2.0 |
| 4-6 | 14.5 | 0.6 | 0.3 | 0.8 | 2.1 | 0.5 | 0.7 | 0.0 | 0.0 | 0.0 | 19.5 | -10.2 |
| 6-8 | 17.3 | 0.9 | 0.3 | 1.7 | 2.9 | 0.5 | 1.1 | 0.0 | 0.0 | 0.0 | 24.7 | -15.2 |
| 8-10 | 23.4 | 1.0 | 0.2 | 1.0 | 2.2 | 0.4 | 1.1 | 0.0 | 0.0 | 0.0 | 29.3 | -18.1 |
| >= 10 | 33.9 | 1.0 | 0.4 | 3.4 | 4.0 | 1.1 | 1.5 | 0.0 | 0.0 | 0.0 | 45.4 | -30.6 |

### The fins by side from the fins' tap, slide bin, deg toward the low side: mean side force on h, N (+ up the face, toward the high side), and immersed share p50

| slide bin, deg toward the low side | steps | low-side fin | high-side fin | centre fin | the side pair | the three (tap) | `Ffin` . h (`b` row) | immersed: low / high / centre | each fin's attack p50, deg, + moving toward the low side (pushed up the face): low / high / centre |
|---|---|---|---|---|---|---|---|---|---|
| < 0 | 768 | 12.6 | -43.0 | -3.9 | -30.4 | -34.3 | -37.3 | 0.92 / 1.00 / 1.00 | 1.5 / -4.7 / -0.6 |
| 0-2 | 212 | 28.0 | -25.5 | -0.6 | 2.5 | 1.9 | -0.8 | 1.00 / 1.00 / 1.00 | 3.1 / -3.1 / -0.1 |
| 2-4 | 217 | 33.8 | -20.1 | 0.4 | 13.7 | 14.1 | 12.7 | 1.00 / 1.00 / 1.00 | 4.0 / -2.3 / 0.1 |
| 4-6 | 209 | 41.4 | -15.3 | 1.8 | 26.1 | 27.9 | 25.7 | 1.00 / 1.00 / 1.00 | 4.6 / -1.6 / 0.2 |
| 6-8 | 208 | 45.7 | -12.5 | -0.1 | 33.2 | 33.2 | 31.3 | 1.00 / 1.00 / 1.00 | 5.2 / -1.1 / 0.4 |
| 8-10 | 102 | 52.1 | -8.3 | -0.4 | 43.9 | 43.5 | 42.1 | 1.00 / 1.00 / 1.00 | 5.5 / -0.9 / 0.1 |
| >= 10 | 209 | 63.9 | -1.2 | -4.2 | 62.7 | 58.5 | 61.5 | 1.00 / 0.99 / 1.00 | 6.1 / -0.2 / -0.3 |
| abs slide < 1 (U.6 (2)) | 198 | 25.4 | -27.1 | -0.6 | -1.7 | -2.3 | -4.3 | 1.00 / 1.00 / 1.00 | 2.8 / -3.4 / -0.4 |
| all | 1925 | 31.1 | -25.8 | -1.9 | 5.3 | 3.4 | 1.5 | 1.00 / 1.00 / 1.00 | 3.7 / -2.6 / -0.2 |

**The centre fin's slide by source,** slide bin, deg toward the low side (the tap: its velocity across its chord over along, deg, + toward the low side): the board's centre's own slide, the yaw rate's part at the fin, the flow's difference between the fin and the centre

| slide bin, deg toward the low side | the centre's slide (tap), p50 | the yaw's part, p50 | the flow's part, p50 | sum, p50 | the fin's attack, p50 |
|---|---|---|---|---|---|
| < 0 | -4.3 | 4.2 | -0.8 | -0.6 | -0.6 |
| 0-2 | 1.1 | -0.3 | -0.9 | -0.2 | -0.1 |
| 2-4 | 3.1 | -2.0 | -0.9 | 0.1 | 0.1 |
| 4-6 | 5.3 | -4.1 | -1.0 | 0.2 | 0.2 |
| 6-8 | 7.2 | -5.9 | -1.1 | 0.4 | 0.4 |
| 8-10 | 9.1 | -8.2 | -1.1 | 0.1 | 0.1 |
| >= 10 | 12.7 | -12.4 | -1.0 | -0.3 | -0.3 |

- The tap's three fins on the `b` row's `Ffin` . h (through the origin): slope 0.973, R2 0.9666, 1925 steps.

### Levers by part, slide bin, deg toward the low side: m from the board's centre of mass (0.833 m from the tail), + forward

| slide bin, deg toward the low side | fins | rails | pressure | added mass | radiation | buoyancy | friction | bed | froth | suction | water | the feet | water: from the tail, m | water: over the wetted length | fins: over the wetted length |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| < 0 | -0.58 | -0.11 | - | -0.29 | -0.33 | -0.40 | - | - | - | - | -0.43 | -0.28 | 0.41 | 0.39 | 0.24 |
| 0-2 | - | - | - | -0.19 | -0.28 | -0.38 | - | - | - | - | -0.38 | -0.35 | 0.46 | 0.44 | - |
| 2-4 | -0.55 | -0.08 | - | - | - | - | - | - | - | - | -0.52 | -0.13 | 0.32 | 0.36 | 0.32 |
| 4-6 | -0.56 | -0.11 | - | -0.35 | -0.29 | - | - | - | - | - | -0.45 | -0.19 | 0.38 | 0.38 | 0.27 |
| 6-8 | -0.55 | -0.11 | - | -0.37 | -0.28 | - | - | - | - | - | -0.42 | -0.20 | 0.41 | 0.39 | 0.27 |
| 8-10 | -0.55 | -0.10 | - | - | -0.25 | - | - | - | - | - | -0.43 | -0.19 | 0.40 | 0.45 | 0.31 |
| >= 10 | -0.55 | -0.06 | -0.16 | -0.37 | -0.24 | -0.26 | - | - | - | - | -0.40 | -0.19 | 0.43 | 0.42 | 0.27 |

### The conditions and the coefficient form, slide bin, deg toward the low side

| slide bin, deg toward the low side | V through the water, p50 m/s | along the board | C_V = V / sqrt(g b) | roll against the face, p50 deg (+ high rail up) | trim against the face, p50 deg | the p row's attack `at`, p50 deg | wetted area A, p50 m2 | wetted length Lw, m | wetted span from the tail, m | wetted beam A / Lw, m | C_A = F / (q A), the water | C_A, the fins | C_b = F / (q b2), the water |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| < 0 | 7.68 | 7.53 | 3.60 | -12.5 | 4.9 | 9.0 | 0.181 | 1.04 | 0.00-1.04 | 0.175 | -0.016 | -0.006 | -0.014 |
| 0-2 | 7.56 | 7.48 | 3.54 | -3.6 | 2.8 | 7.4 | 0.201 | 1.04 | 0.00-1.04 | 0.194 | -0.002 | -0.000 | -0.002 |
| 2-4 | 7.43 | 7.35 | 3.48 | -0.6 | 2.7 | 7.0 | 0.216 | 0.89 | 0.00-0.90 | 0.243 | 0.002 | 0.002 | 0.002 |
| 4-6 | 7.62 | 7.53 | 3.57 | 2.1 | 2.7 | 6.9 | 0.195 | 1.00 | 0.00-1.04 | 0.195 | 0.007 | 0.004 | 0.007 |
| 6-8 | 7.71 | 7.59 | 3.62 | 4.1 | 3.0 | 7.1 | 0.161 | 1.04 | 0.00-1.04 | 0.156 | 0.010 | 0.006 | 0.009 |
| 8-10 | 8.23 | 8.08 | 3.86 | 3.4 | 2.8 | 7.0 | 0.144 | 0.89 | 0.00-0.89 | 0.162 | 0.013 | 0.008 | 0.009 |
| >= 10 | 8.55 | 8.30 | 4.01 | 5.2 | 3.0 | 6.2 | 0.158 | 1.04 | 0.00-1.04 | 0.152 | 0.018 | 0.010 | 0.014 |

- **The balance slide:** the water's mean side force does not reach the pull in any bin with 20 or more steps.
- The feet's side force from: ['lc'].
