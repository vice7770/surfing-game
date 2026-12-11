# 3.9q phase 20: the rewritten command (amendment AC; `tools/p20aim.py`), `p20/RY`, held states [0, 1, 4]

Big seeds 1, 2, 3, 4; U.7's rides for the windows; every `lq` row with an `am` field for the controls. Degrees (deg/s for the yaw rate), + toward the face. p50 (p10 / p90).

## `hisway:lean10`: 15 rides read for the windows

Controls over 6199 rows with a rewrite (6177 with the rewrite of their own tick):
- 2: raw1 = raw0 - T within 2e-9 on 6177 (largest 1.0e-09); T recomputed within its rounding on 6177 (largest 2.7e-06 rad); sent1 = clamp(raw1) on 6177; the row's raw = raw1 on 6177 and sent = sent1 on 6177; raw0 closes with every term within its rounding on 6177
- 3: fc = sent1 on 6177; the next tick's fp = sent1 on 6154 of 6154 consecutive pairs (largest 0.0e+00); ar = -raw1 on 6177

| quantity | 0-0.5 s (n 433) | 0.5-1 s (n 302) | 1-2 s (n 517) | 2-3 s (n 488) | 0.5-3 s pooled (n 1307) |
|---|---|---|---|---|---|
| the term taken out, T (the held states' -K0 (xh - ref)) | -0.25 (-17.58 / 6.32) | -8.69 (-15.32 / -2.25) | -11.47 (-18.08 / -4.95) | -6.27 (-9.57 / -3.92) | -8.35 (-15.24 / -3.80) |
| the original command sent (clamped) | -3.92 (-14.32 / 7.48) | -13.31 (-14.32 / -4.81) | -9.26 (-14.32 / -2.43) | -5.25 (-8.39 / -2.42) | -7.52 (-14.32 / -2.58) |
| the rewritten command sent (clamped) | 0.01 (-14.32 / 14.32) | -2.82 (-14.32 / 4.92) | 1.14 (-5.00 / 9.02) | 1.22 (-0.26 / 2.30) | 0.97 (-7.80 / 5.16) |
| the rewritten less the original, sent | 0.11 (-2.14 / 13.55) | 6.89 (0.00 / 13.63) | 10.37 (4.03 / 15.90) | 6.26 (3.90 / 9.57) | 7.51 (2.73 / 13.57) |
| the roll term (phi, phi-dot), as the tick formed it | -0.59 (-10.31 / 2.26) | -7.10 (-12.07 / -2.17) | -9.25 (-14.31 / -4.37) | -5.45 (-8.12 / -3.45) | -6.97 (-12.13 / -3.40) |
| the bank term (theta, theta-dot) | 0.55 (-18.72 / 26.37) | 5.31 (-12.23 / 14.60) | 8.56 (0.64 / 19.61) | 3.98 (2.07 / 7.59) | 5.29 (-1.25 / 14.77) |
| the yaw term (r, beta), as the tick formed it | -0.03 (-7.87 / 4.28) | -1.40 (-3.70 / 1.51) | -1.67 (-3.08 / -0.52) | -0.80 (-1.41 / -0.44) | -1.15 (-2.86 / -0.21) |
| the twist term (theta_t, omega_u) | -0.05 (-7.80 / 2.81) | -3.52 (-7.03 / -0.84) | -1.80 (-4.01 / 0.45) | -1.22 (-1.97 / -0.60) | -1.62 (-4.62 / -0.30) |
| the lags' term (delta, tau_a) | -0.01 (-6.92 / 3.47) | -0.88 (-3.65 / 3.05) | -2.01 (-5.90 / 0.54) | -0.75 (-1.80 / -0.33) | -0.99 (-4.00 / 0.98) |
| less the bias, -b0 | -3.92 (-5.98 / 0.00) | -3.81 (-7.11 / -2.89) | -3.12 (-4.88 / -2.28) | -1.84 (-2.54 / -1.01) | -2.72 (-4.79 / -1.32) |
| the reference's command, ref.u0 | -0.45 (-1.25 / 0.04) | -0.59 (-1.69 / -0.29) | -0.45 (-2.23 / 0.44) | 0.44 (0.00 / 1.29) | -0.21 (-1.81 / 1.23) |
| the reference's board roll, ref.x[0] | 7.0 (0.2 / 10.5) | 9.8 (9.3 / 11.5) | 9.5 (8.0 / 12.4) | 7.7 (6.4 / 8.3) | 9.2 (6.7 / 11.6) |
| the estimate's board roll, xh[0] | 1.5 (-3.0 / 12.1) | 1.7 (-3.7 / 9.1) | -1.9 (-9.6 / 4.0) | 0.6 (-1.4 / 2.4) | 0.1 (-5.4 / 5.2) |
| the reference's bank, ref.x[2] | 7.1 (0.2 / 9.9) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) |
| the estimate's bank, xh[2] | 2.8 (0.0 / 9.7) | 5.3 (1.3 / 11.2) | 2.3 (-1.8 / 5.7) | 3.6 (2.2 / 5.2) | 3.5 (0.1 / 6.9) |
| the reference's yaw rate, ref.x[4], deg/s | 8.5 (0.4 / 20.2) | 12.6 (11.4 / 18.0) | 10.0 (6.6 / 13.8) | 5.8 (4.3 / 7.3) | 9.1 (5.1 / 13.8) |
| the estimate's yaw rate, xh[4], deg/s | 0.0 (-68.3 / 57.0) | -7.9 (-43.9 / 34.1) | -15.3 (-39.4 / 2.4) | -6.8 (-14.8 / -2.7) | -9.1 (-33.7 / 8.4) |

## `hisway:lean15`: 15 rides read for the windows

Controls over 5642 rows with a rewrite (5620 with the rewrite of their own tick):
- 2: raw1 = raw0 - T within 2e-9 on 5620 (largest 1.0e-09); T recomputed within its rounding on 5620 (largest 2.4e-06 rad); sent1 = clamp(raw1) on 5620; the row's raw = raw1 on 5620 and sent = sent1 on 5620; raw0 closes with every term within its rounding on 5620
- 3: fc = sent1 on 5620; the next tick's fp = sent1 on 5597 of 5597 consecutive pairs (largest 0.0e+00); ar = -raw1 on 5620

| quantity | 0-0.5 s (n 433) | 0.5-1 s (n 268) | 1-2 s (n 420) | 2-3 s (n 427) | 0.5-3 s pooled (n 1115) |
|---|---|---|---|---|---|
| the term taken out, T (the held states' -K0 (xh - ref)) | -2.02 (-21.87 / 0.66) | -11.54 (-17.99 / -4.50) | -14.37 (-21.25 / -6.90) | -9.36 (-13.89 / -5.85) | -11.52 (-18.58 / -5.82) |
| the original command sent (clamped) | -6.43 (-14.32 / 4.23) | -14.32 (-14.32 / -8.00) | -12.35 (-14.32 / -5.13) | -8.24 (-12.20 / -3.81) | -10.49 (-14.32 / -4.74) |
| the rewritten command sent (clamped) | 0.15 (-14.32 / 14.32) | -2.89 (-14.32 / 3.70) | 1.96 (-4.34 / 7.07) | 1.71 (0.39 / 2.78) | 1.41 (-5.81 / 5.10) |
| the rewritten less the original, sent | 1.20 (0.00 / 15.72) | 9.39 (0.00 / 15.89) | 12.74 (6.23 / 18.52) | 9.36 (5.85 / 13.70) | 10.64 (4.53 / 16.21) |
| the roll term (phi, phi-dot), as the tick formed it | -3.04 (-13.59 / -0.10) | -9.57 (-15.40 / -4.05) | -11.88 (-17.29 / -5.60) | -8.05 (-11.53 / -5.20) | -9.61 (-14.84 / -5.11) |
| the bank term (theta, theta-dot) | 1.78 (-16.44 / 29.28) | 6.69 (-13.75 / 14.66) | 10.67 (4.00 / 19.79) | 5.66 (3.36 / 10.41) | 7.57 (2.37 / 15.62) |
| the yaw term (r, beta), as the tick formed it | -0.12 (-8.01 / 2.61) | -1.70 (-3.76 / 1.14) | -2.16 (-3.49 / -1.05) | -1.31 (-2.03 / -0.70) | -1.60 (-3.24 / -0.63) |
| the twist term (theta_t, omega_u) | -0.14 (-7.12 / 1.23) | -4.06 (-7.28 / -1.67) | -2.68 (-5.08 / -0.03) | -1.84 (-2.80 / -0.86) | -2.48 (-5.26 / -0.71) |
| the lags' term (delta, tau_a) | -0.10 (-7.09 / 3.07) | -1.08 (-3.41 / 2.57) | -2.65 (-5.98 / -0.12) | -1.08 (-2.51 / -0.51) | -1.44 (-4.13 / 0.32) |
| less the bias, -b0 | -4.29 (-6.59 / 0.00) | -3.84 (-5.83 / -2.40) | -3.28 (-4.36 / -2.71) | -2.53 (-3.08 / -1.45) | -3.05 (-4.51 / -1.80) |
| the reference's command, ref.u0 | -0.63 (-1.82 / 0.05) | -0.68 (-1.88 / -0.35) | -1.12 (-3.23 / 0.26) | 0.69 (-1.03 / 1.93) | -0.40 (-2.59 / 1.03) |
| the reference's board roll, ref.x[0] | 10.8 (0.3 / 15.4) | 14.5 (13.9 / 17.0) | 15.0 (12.1 / 18.4) | 12.0 (9.8 / 14.8) | 14.0 (11.2 / 17.4) |
| the estimate's board roll, xh[0] | 1.5 (-1.3 / 11.9) | 4.9 (-1.7 / 11.6) | 0.2 (-6.4 / 7.7) | 2.2 (-0.5 / 4.3) | 2.0 (-3.0 / 7.4) |
| the reference's bank, ref.x[2] | 10.6 (0.3 / 14.9) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) |
| the estimate's bank, xh[2] | 4.3 (0.0 / 10.1) | 8.6 (4.5 / 13.3) | 5.7 (2.2 / 9.6) | 6.4 (5.1 / 8.4) | 6.5 (3.5 / 9.9) |
| the reference's yaw rate, ref.x[4], deg/s | 13.4 (0.6 / 30.8) | 19.2 (17.6 / 28.2) | 17.6 (10.4 / 21.1) | 10.1 (7.2 / 14.9) | 15.3 (8.6 / 21.2) |
| the estimate's yaw rate, xh[4], deg/s | 0.0 (-59.9 / 47.6) | -7.4 (-39.9 / 35.7) | -18.6 (-37.8 / 1.1) | -9.1 (-18.3 / -4.2) | -11.4 (-32.3 / 7.4) |

