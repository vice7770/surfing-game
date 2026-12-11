# 3.9q phase 20: the rewritten command (amendment AC; `tools/p20aim.py`), `p20/R`, held states [0, 1]

Big seeds 1, 2, 3, 4; U.7's rides for the windows; every `lq` row with an `am` field for the controls. Degrees (deg/s for the yaw rate), + toward the face. p50 (p10 / p90).

## `hisway:slip0`: 15 rides read for the windows

Controls over 9817 rows with a rewrite (9795 with the rewrite of their own tick):
- 2: raw1 = raw0 - T within 2e-9 on 9795 (largest 1.0e-09); T recomputed within its rounding on 9795 (largest 2.4e-06 rad); sent1 = clamp(raw1) on 9795; the row's raw = raw1 on 9795 and sent = sent1 on 9795; raw0 closes with every term within its rounding on 9795
- 3: fc = sent1 on 9795; the next tick's fp = sent1 on 9772 of 9772 consecutive pairs (largest 0.0e+00); ar = -raw1 on 9795

| quantity | 0-0.5 s (n 450) | 0.5-1 s (n 450) | 1-2 s (n 900) | 2-3 s (n 915) | 0.5-3 s pooled (n 2265) |
|---|---|---|---|---|---|
| the term taken out, T (the held states' -K0 (xh - ref)) | 2.26 (0.00 / 6.32) | -2.11 (-7.16 / 1.52) | -5.26 (-6.87 / -3.07) | -2.68 (-4.25 / -1.56) | -3.67 (-6.50 / -1.21) |
| the original command sent (clamped) | -2.09 (-13.28 / 0.00) | -2.59 (-6.97 / 0.69) | -6.40 (-9.15 / -3.66) | -3.28 (-5.29 / -1.76) | -4.31 (-8.04 / -1.53) |
| the rewritten command sent (clamped) | -5.42 (-14.32 / 0.00) | -0.37 (-3.91 / 2.44) | -1.07 (-2.66 / -0.21) | -0.61 (-1.20 / -0.10) | -0.79 (-2.40 / 0.30) |
| the rewritten less the original, sent | -1.23 (-5.53 / 0.00) | 2.11 (-1.52 / 7.16) | 5.26 (3.07 / 6.87) | 2.68 (1.56 / 4.25) | 3.67 (1.21 / 6.50) |
| the roll term (phi, phi-dot), as the tick formed it | 2.26 (0.00 / 6.32) | -2.11 (-7.16 / 1.52) | -5.26 (-6.87 / -3.07) | -2.68 (-4.25 / -1.56) | -3.67 (-6.50 / -1.21) |
| the bank term (theta, theta-dot) | -0.24 (-17.25 / 3.13) | 5.19 (0.93 / 10.66) | 4.93 (2.72 / 8.04) | 2.03 (1.09 / 3.24) | 3.33 (1.33 / 7.81) |
| the yaw term (r, beta), as the tick formed it | 0.36 (-4.27 / 8.24) | -1.64 (-3.17 / 0.58) | -1.40 (-2.47 / -0.75) | -0.52 (-0.88 / -0.24) | -0.89 (-2.44 / -0.27) |
| the twist term (theta_t, omega_u) | 0.00 (-9.03 / 1.04) | 0.74 (-0.66 / 1.77) | -0.69 (-1.75 / -0.26) | -0.12 (-0.39 / 0.25) | -0.25 (-1.28 / 0.74) |
| the lags' term (delta, tau_a) | 0.46 (-0.10 / 3.21) | -1.13 (-2.50 / -0.16) | -0.61 (-1.19 / -0.23) | -0.32 (-0.51 / -0.19) | -0.49 (-1.38 / -0.19) |
| less the bias, -b0 | -3.40 (-5.42 / 0.00) | -4.24 (-5.23 / -2.87) | -3.35 (-4.80 / -2.14) | -1.74 (-2.59 / -0.95) | -2.77 (-4.80 / -1.18) |
| the reference's command, ref.u0 | 0.00 (0.00 / 0.00) | 0.00 (0.00 / 0.00) | 0.00 (0.00 / 0.00) | 0.00 (0.00 / 0.00) | 0.00 (0.00 / 0.00) |
| the reference's board roll, ref.x[0] | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) |
| the estimate's board roll, xh[0] | 4.3 (0.0 / 12.2) | -4.0 (-12.2 / 2.7) | -8.3 (-11.0 / -4.9) | -4.2 (-6.7 / -2.5) | -5.9 (-10.6 / -2.0) |
| the reference's bank, ref.x[2] | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) |
| the estimate's bank, xh[2] | 4.1 (0.0 / 9.4) | -3.0 (-8.8 / 2.1) | -8.7 (-11.6 / -5.0) | -5.4 (-8.2 / -3.0) | -6.6 (-10.7 / -2.0) |
| the reference's yaw rate, ref.x[4], deg/s | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) |
| the estimate's yaw rate, xh[4], deg/s | 4.0 (-41.7 / 74.7) | -25.1 (-44.9 / 3.8) | -22.0 (-36.6 / -12.1) | -8.7 (-14.8 / -4.2) | -14.7 (-35.9 / -4.8) |

## `hisway:lean10`: 15 rides read for the windows

Controls over 8738 rows with a rewrite (8716 with the rewrite of their own tick):
- 2: raw1 = raw0 - T within 2e-9 on 8716 (largest 1.0e-09); T recomputed within its rounding on 8716 (largest 2.4e-06 rad); sent1 = clamp(raw1) on 8716; the row's raw = raw1 on 8716 and sent = sent1 on 8716; raw0 closes with every term within its rounding on 8716
- 3: fc = sent1 on 8716; the next tick's fp = sent1 on 8693 of 8693 consecutive pairs (largest 0.0e+00); ar = -raw1 on 8716

| quantity | 0-0.5 s (n 450) | 0.5-1 s (n 439) | 1-2 s (n 840) | 2-3 s (n 854) | 0.5-3 s pooled (n 2133) |
|---|---|---|---|---|---|
| the term taken out, T (the held states' -K0 (xh - ref)) | -0.65 (-7.99 / 2.39) | -8.88 (-13.37 / -3.80) | -9.74 (-13.41 / -5.85) | -5.76 (-8.38 / -3.83) | -7.71 (-12.14 / -4.20) |
| the original command sent (clamped) | -4.25 (-14.32 / 4.18) | -9.95 (-14.32 / -4.52) | -8.29 (-13.96 / -4.09) | -4.70 (-7.30 / -2.50) | -6.71 (-13.16 / -3.03) |
| the rewritten command sent (clamped) | 0.00 (-14.32 / 6.06) | -0.52 (-14.21 / 3.75) | 0.95 (-2.92 / 5.03) | 1.13 (0.40 / 1.51) | 1.05 (-3.25 / 3.48) |
| the rewritten less the original, sent | 0.30 (-1.16 / 7.43) | 8.15 (0.00 / 12.11) | 9.42 (5.58 / 12.86) | 5.76 (3.83 / 8.38) | 7.35 (3.88 / 11.74) |
| the roll term (phi, phi-dot), as the tick formed it | -0.65 (-7.99 / 2.39) | -8.88 (-13.37 / -3.80) | -9.74 (-13.41 / -5.85) | -5.76 (-8.38 / -3.83) | -7.71 (-12.14 / -4.20) |
| the bank term (theta, theta-dot) | 0.81 (-18.96 / 23.09) | 9.25 (-3.94 / 16.08) | 9.41 (4.28 / 17.70) | 4.31 (2.62 / 7.12) | 6.42 (2.54 / 14.93) |
| the yaw term (r, beta), as the tick formed it | -0.04 (-7.08 / 4.30) | -1.93 (-3.31 / 0.67) | -1.73 (-2.93 / -0.91) | -0.79 (-1.32 / -0.49) | -1.21 (-2.78 / -0.49) |
| the twist term (theta_t, omega_u) | -0.05 (-7.90 / 2.22) | -1.83 (-5.27 / -0.17) | -1.51 (-3.21 / 0.34) | -0.86 (-1.38 / -0.44) | -1.08 (-2.95 / -0.28) |
| the lags' term (delta, tau_a) | -0.02 (-4.49 / 3.33) | -1.92 (-3.70 / 1.48) | -1.79 (-4.34 / -0.28) | -0.73 (-1.34 / -0.43) | -1.05 (-3.41 / -0.32) |
| less the bias, -b0 | -4.00 (-6.02 / 0.00) | -3.97 (-5.47 / -3.12) | -3.27 (-4.36 / -2.40) | -1.72 (-2.57 / -0.97) | -2.75 (-4.39 / -1.25) |
| the reference's command, ref.u0 | -0.47 (-1.25 / 0.04) | -0.71 (-2.08 / -0.31) | -0.26 (-2.18 / 0.49) | 0.55 (0.15 / 1.28) | 0.13 (-1.68 / 1.23) |
| the reference's board roll, ref.x[0] | 7.7 (0.4 / 10.4) | 10.1 (9.3 / 12.0) | 9.2 (7.8 / 12.2) | 7.6 (6.4 / 8.3) | 8.2 (6.7 / 11.3) |
| the estimate's board roll, xh[0] | 2.4 (-0.4 / 12.2) | -0.1 (-5.9 / 6.4) | -2.8 (-7.5 / 1.5) | 0.4 (-2.0 / 2.2) | -0.7 (-5.9 / 2.7) |
| the reference's bank, ref.x[2] | 7.4 (0.5 / 9.9) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) |
| the estimate's bank, xh[2] | 3.6 (0.0 / 9.9) | 3.5 (0.1 / 7.3) | 0.6 (-2.2 / 3.8) | 3.2 (1.1 / 5.0) | 2.4 (-1.1 / 5.3) |
| the reference's yaw rate, ref.x[4], deg/s | 9.1 (0.5 / 19.9) | 12.3 (10.1 / 16.1) | 8.5 (6.1 / 13.4) | 5.7 (4.4 / 7.1) | 7.1 (5.0 / 13.4) |
| the estimate's yaw rate, xh[4], deg/s | 0.0 (-59.6 / 54.7) | -17.2 (-38.4 / 22.8) | -16.8 (-34.7 / -5.2) | -6.8 (-12.9 / -3.2) | -10.5 (-31.4 / -1.6) |

## `hisway:lean15`: 15 rides read for the windows

Controls over 7956 rows with a rewrite (7934 with the rewrite of their own tick):
- 2: raw1 = raw0 - T within 2e-9 on 7934 (largest 1.0e-09); T recomputed within its rounding on 7934 (largest 2.5e-06 rad); sent1 = clamp(raw1) on 7934; the row's raw = raw1 on 7934 and sent = sent1 on 7934; raw0 closes with every term within its rounding on 7934
- 3: fc = sent1 on 7934; the next tick's fp = sent1 on 7911 of 7911 consecutive pairs (largest 0.0e+00); ar = -raw1 on 7934

| quantity | 0-0.5 s (n 450) | 0.5-1 s (n 409) | 1-2 s (n 720) | 2-3 s (n 732) | 0.5-3 s pooled (n 1861) |
|---|---|---|---|---|---|
| the term taken out, T (the held states' -K0 (xh - ref)) | -3.20 (-13.90 / -0.10) | -11.24 (-15.44 / -4.89) | -13.08 (-18.36 / -6.00) | -7.60 (-12.58 / -4.83) | -10.45 (-15.93 / -5.10) |
| the original command sent (clamped) | -7.08 (-14.32 / 2.18) | -12.95 (-14.32 / -7.74) | -10.59 (-14.32 / -3.69) | -6.18 (-10.87 / -2.61) | -9.16 (-14.32 / -3.16) |
| the rewritten command sent (clamped) | 0.01 (-14.32 / 8.80) | -1.44 (-14.32 / 3.32) | 1.67 (-3.99 / 7.29) | 1.68 (0.46 / 2.39) | 1.49 (-4.63 / 4.93) |
| the rewritten less the original, sent | 1.93 (0.00 / 12.06) | 10.29 (0.00 / 14.20) | 12.12 (5.09 / 16.47) | 7.56 (4.72 / 12.00) | 9.69 (4.25 / 14.54) |
| the roll term (phi, phi-dot), as the tick formed it | -3.20 (-13.90 / -0.10) | -11.24 (-15.44 / -4.89) | -13.08 (-18.36 / -6.00) | -7.60 (-12.58 / -4.83) | -10.45 (-15.93 / -5.10) |
| the bank term (theta, theta-dot) | 2.12 (-16.54 / 28.03) | 10.00 (-7.99 / 16.87) | 12.37 (4.92 / 24.47) | 5.59 (3.12 / 11.82) | 8.62 (2.83 / 18.74) |
| the yaw term (r, beta), as the tick formed it | -0.14 (-8.12 / 2.56) | -2.15 (-3.71 / 0.57) | -2.30 (-3.80 / -1.02) | -1.07 (-2.13 / -0.59) | -1.63 (-3.51 / -0.58) |
| the twist term (theta_t, omega_u) | -0.19 (-7.17 / 1.44) | -2.85 (-6.90 / -0.96) | -1.92 (-3.95 / 0.82) | -1.17 (-2.13 / -0.51) | -1.63 (-3.88 / -0.39) |
| the lags' term (delta, tau_a) | -0.17 (-5.83 / 2.79) | -1.84 (-3.64 / 2.12) | -2.36 (-6.31 / -0.09) | -0.96 (-2.38 / -0.46) | -1.42 (-4.38 / -0.18) |
| less the bias, -b0 | -4.41 (-6.60 / 0.00) | -4.04 (-5.76 / -3.34) | -3.44 (-4.63 / -2.73) | -2.40 (-3.77 / -1.26) | -3.25 (-4.51 / -1.58) |
| the reference's command, ref.u0 | -0.64 (-1.72 / 0.05) | -0.92 (-2.88 / -0.40) | -0.77 (-3.31 / 0.68) | 0.77 (-0.47 / 2.02) | -0.32 (-2.66 / 1.95) |
| the reference's board roll, ref.x[0] | 11.6 (0.6 / 15.4) | 15.0 (14.0 / 17.3) | 14.5 (11.9 / 18.6) | 11.4 (9.7 / 13.8) | 13.8 (10.0 / 17.2) |
| the estimate's board roll, xh[0] | 2.1 (-0.6 / 11.8) | 2.5 (-2.5 / 11.7) | -1.5 (-8.6 / 7.2) | 1.8 (-1.8 / 4.3) | 1.1 (-5.1 / 6.9) |
| the reference's bank, ref.x[2] | 11.1 (0.8 / 14.9) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) |
| the estimate's bank, xh[2] | 4.4 (0.0 / 10.1) | 6.9 (3.6 / 12.6) | 3.6 (-0.3 / 8.8) | 6.1 (3.1 / 8.6) | 5.5 (1.3 / 9.4) |
| the reference's yaw rate, ref.x[4], deg/s | 14.4 (0.8 / 30.5) | 18.9 (15.7 / 24.6) | 15.3 (9.9 / 21.3) | 8.8 (6.8 / 13.2) | 14.1 (7.8 / 20.9) |
| the estimate's yaw rate, xh[4], deg/s | 0.0 (-65.8 / 46.9) | -13.0 (-37.3 / 29.8) | -20.6 (-42.4 / 0.5) | -7.8 (-19.4 / -3.1) | -12.3 (-35.3 / 5.0) |

