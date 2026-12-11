# 3.9q phase 21: the offset aim (amendment AD; `tools/p21off.py`), `p21/T6`

Big seeds 1, 2, 3, 4; U.7's rides for the windows; every row for the controls. Degrees, + toward the face. p50 (p10 / p90). The law: K_I 1.0 1/s, R 4.0 deg/s, C 10.0 deg, from tS 0.5 s, frozen at 86 N m, bled past 96 N m.

## `hisway:lean10`: 15 rides read for the windows; the target read back from the rows 6.0000 deg

Control 2 over 8432 rows with a rewrite (8410 of their own tick; 0 without `off`): raw1 = raw0 - T + off on 8410 (largest 1.0e-09); T recomputed on 8410; sent1 = clamp on 8410; raw on 8410, sent on 8410; raw0 closes on 8410; fc on 8410; fp on 8387 of 8387; ar on 8410.
Control 3 over 8432 `oa` rows: before tS 0.5 s 690 rows, 0 with I or dI not 0; |dI| <= R dt on 8432; I = clamp(previous + dI) on 8432 (largest 1.0e-06); the mode agrees on 7742 of 7742; the next tick's off on 8409 of 8409 (largest 9.2e-09); the side = `bd` ss on 8409 of 8409. The ankle toward the face, largest 819.0 N m.

| quantity | 0-0.5 s (n 450) | 0.5-1 s (n 439) | 1-2 s (n 840) | 2-3 s (n 854) | 3-4 s (n 840) | 0.5-3 s pooled (n 2133) | 1-4 s pooled (n 2534) |
|---|---|---|---|---|---|---|---|
| theta: the leg line less the rider's 0.2 s mean force line (plane A), deg | 7.08 (3.64 / 11.66) | 6.73 (4.91 / 9.82) | 5.17 (3.43 / 6.60) | 3.79 (3.33 / 4.54) | 3.78 (3.22 / 4.27) | 4.65 (3.37 / 7.11) | 3.96 (3.33 / 5.45) |
| the error, target less theta, deg | -1.08 (-5.66 / 2.36) | -0.73 (-3.82 / 1.09) | 0.83 (-0.60 / 2.57) | 2.21 (1.46 / 2.67) | 2.22 (1.73 / 2.78) | 1.35 (-1.11 / 2.63) | 2.04 (0.55 / 2.67) |
| the integral I, deg of rest toward the face | 0.00 (0.00 / 0.00) | -0.05 (-0.57 / 0.24) | 0.02 (-0.56 / 0.82) | 1.68 (0.59 / 2.71) | 3.83 (2.82 / 5.00) | 0.40 (-0.47 / 2.25) | 1.73 (-0.24 / 4.30) |
| the ankle's torque toward the face, N m (the sole 96) | 36.1 (9.0 / 59.4) | 54.8 (33.0 / 86.0) | 35.3 (22.9 / 56.1) | 22.2 (19.3 / 28.1) | 24.7 (20.4 / 28.0) | 29.6 (20.1 / 59.4) | 25.2 (20.1 / 41.1) |
| the roll term taken out, T | -0.70 (-8.28 / 2.41) | -8.90 (-13.37 / -3.71) | -9.82 (-13.49 / -5.80) | -5.49 (-8.23 / -3.34) | -2.65 (-4.06 / -1.99) | -7.61 (-12.17 / -3.81) | -5.19 (-11.08 / -2.35) |
| the aim added, u_I | 0.00 (0.00 / 0.00) | -0.04 (-0.53 / 0.22) | -0.00 (-0.57 / 0.80) | 1.64 (0.55 / 2.67) | 3.79 (2.79 / 4.96) | 0.38 (-0.47 / 2.22) | 1.70 (-0.26 / 4.26) |
| the original command sent (clamped) | -4.83 (-14.32 / 4.30) | -9.84 (-14.32 / -4.57) | -8.53 (-13.84 / -3.89) | -5.73 (-8.16 / -3.78) | -5.31 (-6.61 / -3.65) | -7.08 (-13.22 / -3.87) | -5.90 (-10.76 / -3.74) |
| the rewritten command sent (clamped) | -0.23 (-14.32 / 6.09) | -0.52 (-14.32 / 3.78) | 0.97 (-3.00 / 5.31) | 1.42 (0.57 / 1.93) | 1.54 (1.18 / 1.78) | 1.24 (-3.30 / 3.55) | 1.47 (-0.32 / 2.39) |
| the roll term (phi, phi-dot), as the tick formed it | -0.70 (-8.28 / 2.41) | -8.90 (-13.37 / -3.71) | -9.82 (-13.49 / -5.80) | -5.49 (-8.23 / -3.34) | -2.65 (-4.06 / -1.99) | -7.61 (-12.17 / -3.81) | -5.19 (-11.08 / -2.35) |
| the bank term (theta, theta-dot) | 0.92 (-19.28 / 23.20) | 9.21 (-3.92 / 16.08) | 9.24 (3.96 / 17.86) | 3.39 (1.43 / 6.58) | 0.55 (-0.32 / 1.88) | 6.05 (1.46 / 15.08) | 3.04 (0.10 / 12.06) |
| the yaw term (r, beta) | -0.06 (-7.15 / 4.41) | -1.93 (-3.34 / 0.67) | -1.73 (-2.94 / -0.89) | -0.75 (-1.29 / -0.42) | -0.39 (-0.59 / -0.29) | -1.19 (-2.80 / -0.43) | -0.71 (-2.20 / -0.33) |
| the twist term (theta_t, omega_u) | -0.08 (-7.98 / 2.23) | -1.80 (-5.26 / -0.21) | -1.54 (-3.18 / 0.49) | -1.21 (-1.72 / -0.81) | -1.45 (-1.95 / -1.07) | -1.37 (-2.97 / -0.37) | -1.38 (-2.21 / -0.72) |
| the lags' term (delta, tau_a) | -0.04 (-4.51 / 3.39) | -1.90 (-3.68 / 1.51) | -1.80 (-4.32 / -0.25) | -0.80 (-1.39 / -0.52) | -0.69 (-0.93 / -0.50) | -1.09 (-3.43 / -0.33) | -0.82 (-2.73 / -0.50) |
| less the bias, -b0 | -4.17 (-6.02 / 0.00) | -3.97 (-5.47 / -3.12) | -3.25 (-4.36 / -2.39) | -1.76 (-2.59 / -1.02) | -0.81 (-1.22 / -0.58) | -2.72 (-4.39 / -1.28) | -1.76 (-3.59 / -0.74) |
| frozen (mode 1) | 0 % | 9 % | 2 % | 0 % | 0 % | 3 % | 1 % |
| bleeding (mode 2) | 0 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 % |
| I at its cap (|I| >= C - 1e-6) | 0 % | 0 % | 0 % | 0 % | 0 % | 0 % | 0 % |
| ankle toward the face 86 N m or more | 2 % | 10 % | 0 % | 0 % | 0 % | 2 % | 0 % |
| ankle toward the face past 96 N m | 1 % | 8 % | 0 % | 0 % | 0 % | 2 % | 0 % |

