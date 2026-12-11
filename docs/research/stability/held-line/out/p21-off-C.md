# 3.9q phase 21: the offset aim (amendment AD; `tools/p21off.py`), `p21/C`

Big seeds 1, 2, 3, 4; U.7's rides for the windows; every row for the controls. Degrees, + toward the face. p50 (p10 / p90). The law: K_I 1.0 1/s, R 4.0 deg/s, C 10.0 deg, from tS 0.5 s, frozen at 86 N m, bled past 96 N m.

## `hisway:lean10`: 15 rides; no `oa` rows

Control 2 over 8738 rows with a rewrite (0 of their own tick; 8738 without `off`): raw1 = raw0 - T + off on 0 (largest 0.0e+00); T recomputed on 0; sent1 = clamp on 0; raw on 0, sent on 0; raw0 closes on 0; fc on 0; fp on 0 of 0; ar on 0.
Control 3 over 0 `oa` rows: before tS 0.5 s 0 rows, 0 with I or dI not 0; |dI| <= R dt on 0; I = clamp(previous + dI) on 0 (largest 0.0e+00); the mode agrees on 0 of 0; the next tick's off on 0 of 0 (largest 0.0e+00); the side = `bd` ss on 0 of 0. The ankle toward the face, largest 0.0 N m.

| quantity | 0-0.5 s (n 0) | 0.5-1 s (n 0) | 1-2 s (n 0) | 2-3 s (n 0) | 3-4 s (n 0) | 0.5-3 s pooled (n 0) | 1-4 s pooled (n 0) |
|---|---|---|---|---|---|---|---|
| theta: the leg line less the rider's 0.2 s mean force line (plane A), deg | - | - | - | - | - | - | - |
| the error, target less theta, deg | - | - | - | - | - | - | - |
| the integral I, deg of rest toward the face | - | - | - | - | - | - | - |
| the ankle's torque toward the face, N m (the sole 96) | - | - | - | - | - | - | - |
| the roll term taken out, T | -0.70 (-8.28 / 2.41) | -8.88 (-13.37 / -3.80) | -9.74 (-13.41 / -5.85) | -5.76 (-8.38 / -3.83) | -3.55 (-4.70 / -2.81) | -7.71 (-12.14 / -4.20) | -5.47 (-11.05 / -3.14) |
| the aim added, u_I | 0.00 (0.00 / 0.00) | 0.00 (0.00 / 0.00) | 0.00 (0.00 / 0.00) | 0.00 (0.00 / 0.00) | 0.00 (0.00 / 0.00) | 0.00 (0.00 / 0.00) | 0.00 (0.00 / 0.00) |
| the original command sent (clamped) | -4.83 (-14.32 / 4.30) | -9.95 (-14.32 / -4.52) | -8.29 (-13.96 / -4.09) | -4.70 (-7.30 / -2.50) | -2.47 (-3.78 / -1.52) | -6.71 (-13.16 / -3.03) | -4.39 (-10.40 / -1.87) |
| the rewritten command sent (clamped) | -0.23 (-14.32 / 6.09) | -0.52 (-14.21 / 3.75) | 0.95 (-2.92 / 5.03) | 1.13 (0.40 / 1.51) | 1.13 (0.81 / 1.34) | 1.05 (-3.25 / 3.48) | 1.12 (-0.32 / 2.19) |
| the roll term (phi, phi-dot), as the tick formed it | -0.70 (-8.28 / 2.41) | -8.88 (-13.37 / -3.80) | -9.74 (-13.41 / -5.85) | -5.76 (-8.38 / -3.83) | -3.55 (-4.70 / -2.81) | -7.71 (-12.14 / -4.20) | -5.47 (-11.05 / -3.14) |
| the bank term (theta, theta-dot) | 0.92 (-19.28 / 23.20) | 9.25 (-3.94 / 16.08) | 9.41 (4.28 / 17.70) | 4.31 (2.62 / 7.12) | 2.92 (2.02 / 4.26) | 6.42 (2.54 / 14.93) | 4.28 (2.28 / 12.10) |
| the yaw term (r, beta) | -0.06 (-7.15 / 4.41) | -1.93 (-3.31 / 0.67) | -1.73 (-2.93 / -0.91) | -0.79 (-1.32 / -0.49) | -0.53 (-0.74 / -0.39) | -1.21 (-2.78 / -0.49) | -0.79 (-2.19 / -0.43) |
| the twist term (theta_t, omega_u) | -0.08 (-7.98 / 2.23) | -1.83 (-5.27 / -0.17) | -1.51 (-3.21 / 0.34) | -0.86 (-1.38 / -0.44) | -0.44 (-0.66 / -0.24) | -1.08 (-2.95 / -0.28) | -0.68 (-2.08 / -0.25) |
| the lags' term (delta, tau_a) | -0.04 (-4.51 / 3.39) | -1.92 (-3.70 / 1.48) | -1.79 (-4.34 / -0.28) | -0.73 (-1.34 / -0.43) | -0.57 (-0.84 / -0.37) | -1.05 (-3.41 / -0.32) | -0.74 (-2.67 / -0.39) |
| less the bias, -b0 | -4.17 (-6.02 / 0.00) | -3.97 (-5.47 / -3.12) | -3.27 (-4.36 / -2.40) | -1.72 (-2.57 / -0.97) | -0.66 (-1.05 / -0.44) | -2.75 (-4.39 / -1.25) | -1.72 (-3.61 / -0.59) |
| frozen (mode 1) | - | - | - | - | - | - | - |
| bleeding (mode 2) | - | - | - | - | - | - | - |
| I at its cap (|I| >= C - 1e-6) | - | - | - | - | - | - | - |
| ankle toward the face 86 N m or more | - | - | - | - | - | - | - |
| ankle toward the face past 96 N m | - | - | - | - | - | - | - |

