# Stability full: build `&cueLater=on&plantFloor=6&legTwist=braced&turnDip=sink`

227 rides from 33 processes, 75.2 min with 3 at once. Times are seconds after the first standing frame; reserve is `balanceReserve` (red below 0.3); vW is the speed through the water, horizontal, m/s.

### The test wave, lying down (`testWave=catch`)

13 rides; 2 lasted 5 s; 11 fell (balance 11, wave 0, whitewater 0), 1 within 3 s.

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tw-catch:none:straight | 5.21 | 4.67 | balance | 6.06 | 0.00 | 0.000 | 0.10 | 0.10 |  |  |  |
| tw-catch:none:left | 5.21 | 3.40 | balance | 6.06 | 0.00 | 0.000 | 0.42 | 0.23 | 0.00 | 1.4 / 9.9 | 85.9 |
| tw-catch:none:right | 5.21 | 3.38 | balance | 6.06 | 0.00 | 0.000 | 0.47 | 0.23 | 0.00 | 1.7 / 10.3 | 83.4 |
| tw-catch:crouch:straight | 5.21 | 4.40 | balance | 6.06 | 0.00 | 0.003 | 0.37 | 0.00 |  |  |  |
| tw-catch:crouch:left | 5.21 | 3.43 | balance | 6.06 | 0.00 | 0.051 | 0.38 | 0.10 | 0.00 | -2.4 / 9.9 | 60.6 |
| tw-catch:crouch:right | 5.21 | 3.12 | balance | 6.06 | 0.00 | 0.049 | 0.40 | 0.15 | 0.00 | 2.7 / 9.8 | 67.4 |
| tw-catch:compress:straight | 5.21 | > 5 |  | 6.06 |  | 0.000 | 0.47 |  |  |  |  |
| tw-catch:compress:left | 5.21 | 3.63 | balance | 6.06 | 0.00 | 0.000 | 0.38 | 0.18 | 0.00 | 1.2 / 11.7 | 97.8 |
| tw-catch:compress:right | 5.21 | 3.23 | balance | 6.06 | 0.00 | 0.000 | 0.37 | 0.13 | 0.00 | 1.7 / 9.5 | 123.3 |
| tw-catch:snap:straight | 5.21 | 3.52 | balance | 6.06 | 0.00 | 0.000 | 0.10 | 0.10 |  |  |  |
| tw-catch:snap:left | 5.21 | 3.17 | balance | 6.06 | 0.00 | 0.000 | 0.37 | 0.37 | 0.00 | -4.2 / 13.7 | 103.2 |
| tw-catch:snap:right | 5.21 | 2.73 | balance | 6.06 | 0.00 | 0.000 | 0.23 | 0.23 | 0.00 | 7.5 / 13.9 | 69.8 |
| tw-catch:hisway | 5.21 | > 5 |  | 6.06 |  | 0.000 | 0.47 |  |  |  |  |

### The test wave, standing (`testWave=ride`)

13 rides; 0 lasted 5 s; 13 fell (balance 13, wave 0, whitewater 0).

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tw-ride:none:straight | 7.53 | 2.57 | balance | — | 0.00 | 0.000 | 0.32 | 0.27 |  |  |  |
| tw-ride:none:left | 7.53 | 4.72 | balance | — | 0.00 | 0.000 | 0.48 | 0.32 | 0.00 | -8.0 / -4.6 | 78.2 |
| tw-ride:none:right | 7.53 | 4.93 | balance | — | 0.00 | 0.000 | 0.42 | 0.17 | 0.00 | 5.9 / 24.3 | 134.5 |
| tw-ride:crouch:straight | 7.53 | 1.53 | balance | — | 0.00 | 0.068 | 0.13 | 0.03 |  |  |  |
| tw-ride:crouch:left | 7.53 | 3.57 | balance | — | 0.00 | 0.000 | 0.45 | 0.28 | 0.00 | -31.6 / -16.1 | 79.6 |
| tw-ride:crouch:right | 7.53 | 2.35 | balance | — | 0.00 | 0.000 | 0.32 | 0.02 | 0.00 | 35.4 / 44.9 | 161.1 |
| tw-ride:compress:straight | 7.53 | 2.57 | balance | — | 0.00 | 0.117 | 0.25 | 0.05 |  |  |  |
| tw-ride:compress:left | 7.53 | 1.63 | balance | — | 0.00 | 0.000 | 0.20 | 0.08 | fell | -23.4 / — | 131.7 |
| tw-ride:compress:right | 7.53 | 2.62 | balance | — | 0.00 | 0.088 | 0.43 | 0.03 | 0.00 | 19.0 / 14.3 | 209.9 |
| tw-ride:snap:straight | 7.53 | 1.30 | balance | — | 0.00 | 0.111 | 0.18 | 0.07 |  |  |  |
| tw-ride:snap:left | 7.53 | 1.50 | balance | — | 0.00 | 0.000 | 0.27 | 0.15 | fell | — / — | -35.3 |
| tw-ride:snap:right | 7.53 | 1.47 | balance | — | 0.00 | 0.000 | 0.23 | 0.12 | fell | — / — | 350.4 |
| tw-ride:hisway | 7.53 | 2.57 | balance | — | 0.00 | 0.117 | 0.25 | 0.05 |  |  |  |

### Canyon B Medium, organic seeds 1–3

39 rides; 6 lasted 5 s; 33 fell (balance 16, wave 14, whitewater 3), 15 within 3 s.

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| med:s1:w6:hisway | 4.90 | 4.63 | balance | 6.21 | 0.00 | 0.000 | 0.12 | 0.12 |  |  |  |
| med:s1:w6:none:left | 4.90 | 3.35 | balance | 6.21 | 0.00 | 0.000 | 0.65 | 0.42 | 0.00 | 0.1 / 6.6 | 84.8 |
| med:s1:w6:none:right | 4.90 | 3.42 | balance | 6.21 | 0.00 | 0.000 | 0.43 | 0.27 | 0.00 | 1.5 / 9.3 | 84.2 |
| med:s1:w8:hisway | 3.76 | 0.92 | wave | 0.97 | -0.10 | 0.000 | 0.17 | 0.17 |  |  |  |
| med:s1:w8:none:left | 3.76 | 0.93 | wave | 0.97 | -0.10 | 0.000 | 0.23 | 0.23 | fell | — / — | — |
| med:s1:w8:none:right | 3.76 | 0.93 | wave | 0.97 | -0.10 | 0.000 | 0.23 | 0.23 | fell | — / — | — |
| med:s1:w10:hisway | 4.47 | > 5 |  | 5.07 |  | 0.130 | 0.07 |  |  |  |  |
| med:s1:w10:none:left | 4.47 | 4.40 | balance | 5.07 | -0.03 | 0.000 | 0.62 | 0.33 | 0.00 | -0.2 / 18.2 | 72.9 |
| med:s1:w10:none:right | 4.47 | 4.80 | balance | 5.07 | -0.02 | 0.000 | 0.32 | 0.08 | 0.00 | -2.0 / 16.2 | 64.6 |
| med:s2:w1:hisway | 4.83 | 3.40 | wave | 1.95 | -0.09 | 0.016 | 0.15 | 0.15 |  |  |  |
| med:s2:w1:none:left | 4.83 | 2.97 | wave | 1.95 | -0.11 | 0.000 | 0.52 | 0.27 | 0.00 | 3.4 / 7.6 | 134.7 |
| med:s2:w1:none:right | 4.83 | 3.02 | wave | 1.95 | -0.11 | 0.000 | 0.58 | 0.33 | 0.00 | 3.3 / 5.6 | 126.7 |
| med:s2:w2:hisway | 6.20 | > 5 |  | 6.51 |  | 0.034 | 0.10 |  |  |  |  |
| med:s2:w2:none:left | 6.20 | 3.88 | balance | 6.51 | 0.00 | 0.000 | 0.77 | 0.43 | 0.00 | -0.0 / 7.5 | 113.0 |
| med:s2:w2:none:right | 6.20 | 3.80 | balance | 6.51 | 0.00 | 0.000 | 0.92 | 0.42 | 0.00 | -0.1 / 13.2 | 102.0 |
| med:s2:w5:hisway | 4.10 | 2.33 | whitewater | 3.92 | -0.11 | 0.000 | 0.25 | 0.25 |  |  |  |
| med:s2:w5:none:left | 4.10 | 2.38 | balance | 3.92 | -0.06 | 0.000 | 0.13 | 0.13 | 0.00 | -9.5 / -9.4 | 33.8 |
| med:s2:w5:none:right | 4.10 | 2.03 | balance | 3.92 | -0.07 | 0.000 | 0.18 | 0.18 | fell | 8.3 / 25.0 | 63.6 |
| med:s2:w6:hisway | 5.21 | > 5 |  | 4.05 |  | 0.000 | 0.37 |  |  |  |  |
| med:s2:w6:none:left | 5.21 | 4.07 | whitewater | 4.05 | -0.13 | 0.000 | 0.47 | 0.47 | 0.00 | 0.8 / 5.6 | 84.0 |
| med:s2:w6:none:right | 5.21 | 4.10 | whitewater | 4.05 | -0.13 | 0.000 | 0.48 | 0.48 | 0.00 | 0.1 / 6.7 | 88.2 |
| med:s2:w10:hisway | 4.32 | 0.95 | wave | 0.92 | -0.36 | 0.046 | 0.08 | 0.08 |  |  |  |
| med:s2:w10:none:left | 4.32 | 0.72 | wave | 0.92 | -0.25 | 0.000 | 0.17 | 0.17 | fell | — / — | — |
| med:s2:w10:none:right | 4.32 | 0.72 | wave | 0.92 | -0.25 | 0.000 | 0.17 | 0.17 | fell | — / — | — |
| med:s2:w11:hisway | 6.23 | 4.78 | balance | 6.72 | 0.00 | 0.000 | 0.43 | 0.43 |  |  |  |
| med:s2:w11:none:left | 6.23 | 3.50 | balance | 6.72 | 0.00 | 0.000 | 0.42 | 0.20 | 0.00 | -0.8 / 11.9 | 84.7 |
| med:s2:w11:none:right | 6.23 | 3.53 | balance | 6.72 | 0.00 | 0.000 | 0.38 | 0.18 | 0.00 | -0.3 / 12.5 | 88.6 |
| med:s3:w5:hisway | 5.48 | > 5 |  | — |  | 0.000 | 0.47 |  |  |  |  |
| med:s3:w5:none:left | 5.48 | 3.00 | wave | — | 0.00 | 0.000 | 0.28 | 0.28 | 0.00 | -0.2 / 15.6 | 113.4 |
| med:s3:w5:none:right | 5.48 | 3.23 | wave | — | 0.00 | 0.000 | 0.32 | 0.32 | 0.00 | 0.0 / 17.1 | 112.3 |
| med:s3:w6:hisway | 4.36 | > 5 |  | 4.68 |  | 0.448 | 0.00 |  |  |  |  |
| med:s3:w6:none:left | 4.36 | 3.00 | balance | 4.68 | 0.00 | 0.000 | 0.68 | 0.35 | 0.00 | -2.6 / 20.6 | 181.4 |
| med:s3:w6:none:right | 4.36 | 4.13 | balance | 4.68 | 0.00 | 0.000 | 0.72 | 0.47 | 0.00 | -2.5 / 14.3 | 161.0 |
| med:s3:w9:hisway | 4.34 | 0.80 | wave | 2.91 | -0.16 | 0.000 | 0.15 | 0.15 |  |  |  |
| med:s3:w9:none:left | 4.34 | 0.77 | wave | 2.91 | -0.16 | 0.000 | 0.13 | 0.13 | fell | — / — | — |
| med:s3:w9:none:right | 4.34 | 0.77 | wave | 2.91 | -0.16 | 0.000 | 0.13 | 0.13 | fell | — / — | — |
| med:s3:w12:hisway | 4.45 | > 5 |  | 5.33 |  | 0.367 | 0.00 |  |  |  |  |
| med:s3:w12:none:left | 4.45 | 3.98 | balance | 5.33 | -0.04 | 0.000 | 0.55 | 0.37 | 0.08 | -0.4 / 18.6 | 77.0 |
| med:s3:w12:none:right | 4.45 | 3.98 | balance | 5.33 | -0.01 | 0.000 | 0.68 | 0.47 | 0.05 | -3.2 / 17.3 | 65.2 |

### Canyon B at the Big swell (Hs 2.4 m, Tp 14 s), organic seeds 1–3

162 rides; 57 lasted 5 s; 105 fell (balance 48, wave 54, whitewater 3), 69 within 3 s.

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| big:s1:w5:hisway | 5.86 | > 5 |  | 7.13 |  | 0.384 | 0.00 |  |  |  |  |
| big:s1:w5:none:left | 5.86 | 2.17 | balance | 7.13 | 0.00 | 0.118 | 0.28 | 0.05 | 0.05 | -1.5 / 12.1 | 51.7 |
| big:s1:w5:none:right | 5.86 | 2.20 | balance | 7.13 | 0.00 | 0.154 | 0.20 | 0.03 | 0.00 | 0.4 / 13.9 | 63.7 |
| big:s1:w5:crouch:left | 5.86 | 2.15 | balance | 7.13 | 0.00 | 0.074 | 0.25 | 0.03 | 0.00 | -0.4 / 7.8 | 46.4 |
| big:s1:w5:crouch:right | 5.86 | 2.13 | balance | 7.13 | 0.00 | 0.074 | 0.23 | 0.02 | 0.00 | -0.7 / 8.1 | 47.1 |
| big:s1:w5:compress:left | 5.86 | > 5 |  | 7.13 |  | 0.164 | 0.30 |  | 0.00 | 1.6 / 5.3 | 39.1 |
| big:s1:w5:compress:right | 5.86 | > 5 |  | 7.13 |  | 0.168 | 0.23 |  | 0.00 | 3.5 / 5.5 | 53.6 |
| big:s1:w5:snap:left | 5.86 | 2.08 | balance | 7.13 | 0.00 | 0.116 | 0.03 | 0.03 | 0.00 | -1.2 / 7.9 | 50.7 |
| big:s1:w5:snap:right | 5.86 | 2.23 | balance | 7.13 | 0.00 | 0.026 | 0.05 | 0.05 | 0.00 | -0.3 / 9.8 | 55.4 |
| big:s1:w6:hisway | 5.13 | 4.63 | balance | 6.15 | 0.00 | 0.027 | 0.10 | 0.10 |  |  |  |
| big:s1:w6:none:left | 5.13 | > 5 |  | 6.15 |  | 0.000 | 0.50 |  | 0.00 | 0.6 / 15.2 | 57.9 |
| big:s1:w6:none:right | 5.13 | 4.78 | balance | 6.15 | 0.00 | 0.000 | 0.48 | 0.18 | 0.00 | 0.0 / 12.2 | 49.0 |
| big:s1:w6:crouch:left | 5.13 | > 5 |  | 6.15 |  | 0.067 | 0.35 |  | 0.00 | 0.5 / 7.8 | 56.9 |
| big:s1:w6:crouch:right | 5.13 | 4.78 | balance | 6.15 | 0.00 | 0.000 | 0.48 | 0.00 | 0.00 | -0.5 / 6.1 | 51.2 |
| big:s1:w6:compress:left | 5.13 | 4.78 | balance | 6.15 | 0.00 | 0.071 | 0.60 | 0.23 | 0.08 | 4.2 / 6.7 | 67.8 |
| big:s1:w6:compress:right | 5.13 | 4.63 | balance | 6.15 | 0.00 | 0.007 | 0.48 | 0.13 | 0.07 | 0.9 / 4.0 | 45.8 |
| big:s1:w6:snap:left | 5.13 | 4.70 | balance | 6.15 | 0.00 | 0.000 | 0.35 | 0.12 | 0.00 | 3.9 / 13.6 | 77.8 |
| big:s1:w6:snap:right | 5.13 | 3.30 | balance | 6.15 | 0.00 | 0.000 | 0.48 | 0.12 | 0.00 | -2.4 / 7.0 | 105.0 |
| big:s1:w8:hisway | 3.96 | 1.53 | wave | 3.07 | 0.00 | 0.029 | 0.32 | 0.32 |  |  |  |
| big:s1:w8:none:left | 3.96 | 1.63 | wave | 3.07 | 0.00 | 0.000 | 0.38 | 0.38 | fell | -11.1 / — | 4.2 |
| big:s1:w8:none:right | 3.96 | 1.63 | wave | 3.07 | 0.00 | 0.000 | 0.38 | 0.38 | fell | 11.1 / — | 138.8 |
| big:s1:w8:crouch:left | 3.96 | 1.52 | wave | 3.07 | 0.00 | 0.022 | 0.23 | 0.23 | fell | 6.6 / — | 28.1 |
| big:s1:w8:crouch:right | 3.96 | 1.52 | wave | 3.07 | 0.00 | 0.022 | 0.23 | 0.23 | fell | -6.6 / — | 77.1 |
| big:s1:w8:compress:left | 3.96 | 1.47 | wave | 3.07 | 0.00 | 0.086 | 0.27 | 0.27 | fell | — / — | 35.1 |
| big:s1:w8:compress:right | 3.96 | 1.47 | wave | 3.07 | 0.00 | 0.086 | 0.27 | 0.27 | fell | — / — | 66.3 |
| big:s1:w8:snap:left | 3.96 | 1.57 | wave | 3.07 | 0.00 | 0.000 | 0.38 | 0.38 | fell | -1.3 / — | 264.0 |
| big:s1:w8:snap:right | 3.96 | 1.57 | wave | 3.07 | 0.00 | 0.000 | 0.37 | 0.37 | fell | 3.0 / — | 160.7 |
| big:s1:w9:hisway | 6.39 | > 5 |  | 7.32 |  | 0.243 | 0.08 |  |  |  |  |
| big:s1:w9:none:left | 6.39 | 2.10 | balance | 7.32 | 0.00 | 0.000 | 0.33 | 0.33 | fell | -1.0 / -3.2 | 71.2 |
| big:s1:w9:none:right | 6.39 | 2.07 | balance | 7.32 | 0.00 | 0.000 | 0.33 | 0.32 | fell | -0.4 / -4.1 | 76.3 |
| big:s1:w9:crouch:left | 6.39 | 2.22 | balance | 7.32 | 0.00 | 0.059 | 0.48 | 0.08 | 0.00 | -0.6 / 1.0 | 39.3 |
| big:s1:w9:crouch:right | 6.39 | 2.25 | balance | 7.32 | 0.00 | 0.059 | 0.40 | 0.03 | 0.00 | 0.1 / 2.2 | 35.0 |
| big:s1:w9:compress:left | 6.39 | 2.25 | balance | 7.32 | 0.00 | 0.018 | 0.60 | 0.43 | 0.05 | 1.4 / 4.2 | 108.9 |
| big:s1:w9:compress:right | 6.39 | 2.00 | balance | 7.32 | 0.00 | 0.000 | 0.37 | 0.18 | fell | 3.6 / — | 147.4 |
| big:s1:w9:snap:left | 6.39 | 2.38 | balance | 7.32 | 0.00 | 0.037 | 0.58 | 0.62 | fell | -1.0 / 16.2 | 102.7 |
| big:s1:w9:snap:right | 6.39 | 3.65 | balance | 7.32 | 0.00 | 0.000 | 1.15 | 0.13 | 0.00 | -0.7 / 7.4 | 98.2 |
| big:s1:w11:hisway | 5.85 | > 5 |  | 6.90 |  | 0.337 | 0.00 |  |  |  |  |
| big:s1:w11:none:left | 5.85 | 4.92 | balance | 6.90 | 0.00 | 0.000 | 0.50 | 0.17 | 0.15 | 1.4 / 14.6 | 67.9 |
| big:s1:w11:none:right | 5.85 | 4.97 | balance | 6.90 | 0.00 | 0.000 | 0.52 | 0.18 | 0.15 | 0.6 / 14.2 | 65.6 |
| big:s1:w11:crouch:left | 5.85 | > 5 |  | 6.90 |  | 0.030 | 0.28 |  | 0.00 | 0.3 / 6.9 | 41.8 |
| big:s1:w11:crouch:right | 5.85 | > 5 |  | 6.90 |  | 0.030 | 0.28 |  | 0.00 | 1.0 / 8.1 | 38.9 |
| big:s1:w11:compress:left | 5.85 | > 5 |  | 6.90 |  | 0.026 | 0.48 |  | 0.08 | 3.9 / 3.3 | 59.2 |
| big:s1:w11:compress:right | 5.85 | 4.92 | balance | 6.90 | 0.00 | 0.007 | 0.48 | 0.15 | 0.07 | 3.4 / 6.1 | 63.9 |
| big:s1:w11:snap:left | 5.85 | 3.78 | balance | 6.90 | 0.00 | 0.021 | 0.37 | 0.15 | 0.22 | 2.0 / 15.0 | 88.5 |
| big:s1:w11:snap:right | 5.85 | 3.68 | balance | 6.90 | 0.00 | 0.061 | 0.23 | 0.23 | 0.00 | -0.1 / 11.2 | 49.1 |
| big:s1:w13:hisway | 4.04 | 1.48 | wave | 3.38 | 0.00 | 0.011 | 0.15 | 0.15 |  |  |  |
| big:s1:w13:none:left | 4.04 | 1.75 | wave | 3.38 | 0.00 | 0.000 | 0.48 | 0.48 | fell | 2.2 / — | 55.2 |
| big:s1:w13:none:right | 4.04 | 1.75 | wave | 3.38 | 0.00 | 0.000 | 0.48 | 0.48 | fell | -2.2 / — | 85.6 |
| big:s1:w13:crouch:left | 4.04 | 1.53 | wave | 3.38 | 0.00 | 0.000 | 0.20 | 0.20 | fell | 9.8 / — | 25.4 |
| big:s1:w13:crouch:right | 4.04 | 1.57 | wave | 3.38 | 0.00 | 0.014 | 0.23 | 0.23 | fell | -10.6 / — | 65.0 |
| big:s1:w13:compress:left | 4.04 | 1.55 | wave | 3.38 | 0.00 | 0.000 | 0.25 | 0.28 | fell | 8.0 / — | 52.1 |
| big:s1:w13:compress:right | 4.04 | 1.63 | wave | 3.38 | 0.00 | 0.000 | 0.30 | 0.35 | fell | -11.0 / — | 67.5 |
| big:s1:w13:snap:left | 4.04 | 1.72 | wave | 3.38 | 0.00 | 0.000 | 0.38 | 0.38 | fell | 8.6 / — | 244.1 |
| big:s1:w13:snap:right | 4.04 | 1.73 | wave | 3.38 | 0.00 | 0.000 | 0.37 | 0.37 | fell | -11.0 / — | 125.8 |
| big:s2:w5:hisway | 3.78 | 1.37 | wave | — | -0.19 | 0.007 | 0.12 | 0.12 |  |  |  |
| big:s2:w5:none:left | 3.78 | 2.08 | wave | — | -0.19 | 0.020 | 0.13 | 0.13 | fell | -2.3 / -11.6 | -4.5 |
| big:s2:w5:none:right | 3.78 | 2.08 | wave | — | -0.19 | 0.020 | 0.13 | 0.13 | fell | 2.3 / 11.6 | 33.2 |
| big:s2:w5:crouch:left | 3.78 | 1.48 | wave | — | -0.21 | 0.014 | 0.03 | 0.00 | fell | — / — | 56.8 |
| big:s2:w5:crouch:right | 3.78 | 1.48 | wave | — | -0.21 | 0.014 | 0.03 | 0.00 | fell | — / — | 24.9 |
| big:s2:w5:compress:left | 3.78 | 1.57 | wave | — | -0.19 | 0.000 | 0.20 | 0.20 | fell | 2.1 / — | 35.9 |
| big:s2:w5:compress:right | 3.78 | 1.57 | wave | — | -0.19 | 0.000 | 0.20 | 0.20 | fell | -2.1 / — | 8.0 |
| big:s2:w5:snap:left | 3.78 | 1.30 | wave | — | -0.18 | 0.000 | 0.18 | 0.18 | fell | — / — | 18.5 |
| big:s2:w5:snap:right | 3.78 | 1.30 | wave | — | -0.18 | 0.000 | 0.18 | 0.18 | fell | — / — | 19.8 |
| big:s2:w6:hisway | 5.66 | > 5 |  | 6.42 |  | 0.365 | 0.00 |  |  |  |  |
| big:s2:w6:none:left | 5.66 | > 5 |  | 6.42 |  | 0.205 | 0.18 |  | 0.00 | 0.8 / 13.2 | 73.2 |
| big:s2:w6:none:right | 5.66 | > 5 |  | 6.42 |  | 0.204 | 0.22 |  | 0.07 | -0.2 / 12.8 | 75.3 |
| big:s2:w6:crouch:left | 5.66 | > 5 |  | 6.42 |  | 0.000 | 0.20 |  | 0.00 | 0.2 / 7.3 | 45.4 |
| big:s2:w6:crouch:right | 5.66 | > 5 |  | 6.42 |  | 0.000 | 0.20 |  | 0.00 | 0.3 / 7.2 | 43.4 |
| big:s2:w6:compress:left | 5.66 | > 5 |  | 6.42 |  | 0.143 | 0.33 |  | 0.07 | 3.3 / 3.0 | 61.8 |
| big:s2:w6:compress:right | 5.66 | > 5 |  | 6.42 |  | 0.144 | 0.37 |  | 0.07 | 1.7 / 5.6 | 44.9 |
| big:s2:w6:snap:left | 5.66 | 4.43 | balance | 6.42 | 0.00 | 0.006 | 0.30 | 0.12 | 0.18 | 2.4 / 13.4 | 77.3 |
| big:s2:w6:snap:right | 5.66 | 4.08 | balance | 6.42 | 0.00 | 0.000 | 0.48 | 0.35 | 0.00 | -1.6 / 8.6 | 71.8 |
| big:s2:w10:hisway | 5.75 | > 5 |  | 6.08 |  | 0.271 | 0.07 |  |  |  |  |
| big:s2:w10:none:left | 5.75 | 2.47 | balance | 6.08 | 0.00 | 0.000 | 0.25 | 0.25 | 0.00 | -0.6 / 6.6 | 138.7 |
| big:s2:w10:none:right | 5.75 | 2.80 | balance | 6.08 | 0.00 | 0.000 | 0.50 | 0.53 | 0.00 | -1.1 / 7.3 | 151.4 |
| big:s2:w10:crouch:left | 5.75 | 3.70 | balance | 6.08 | 0.00 | 0.000 | 0.88 | 0.03 | 0.00 | -1.6 / 3.8 | 107.1 |
| big:s2:w10:crouch:right | 5.75 | > 5 |  | 6.08 |  | 0.000 | 0.60 |  | 0.00 | -0.8 / 4.4 | 87.0 |
| big:s2:w10:compress:left | 5.75 | 2.53 | balance | 6.08 | 0.00 | 0.000 | 0.08 | 0.08 | 0.00 | -0.8 / 2.2 | 98.1 |
| big:s2:w10:compress:right | 5.75 | > 5 |  | 6.08 |  | 0.000 | 0.35 |  | 0.00 | 1.2 / 4.0 | 163.1 |
| big:s2:w10:snap:left | 5.75 | 2.43 | balance | 6.08 | 0.00 | 0.000 | 0.25 | 0.25 | 0.00 | -0.8 / 7.7 | 197.6 |
| big:s2:w10:snap:right | 5.75 | 2.77 | balance | 6.08 | 0.00 | 0.000 | 0.45 | 0.02 | 0.00 | 0.5 / 7.3 | 137.7 |
| big:s2:w12:hisway | 5.66 | 2.20 | wave | 3.27 | -0.37 | 0.038 | 0.13 | 0.13 |  |  |  |
| big:s2:w12:none:left | 5.66 | 0.95 | wave | 3.27 | -0.13 | 0.000 | 0.37 | 0.37 | fell | — / — | — |
| big:s2:w12:none:right | 5.66 | 0.95 | wave | 3.27 | -0.13 | 0.000 | 0.37 | 0.37 | fell | — / — | — |
| big:s2:w12:crouch:left | 5.66 | 2.33 | wave | 3.27 | -0.37 | 0.000 | 0.23 | 0.05 | 0.00 | -1.2 / 0.3 | 114.6 |
| big:s2:w12:crouch:right | 5.66 | 3.47 | wave | 3.27 | -0.35 | 0.129 | 0.45 | 0.30 | 0.00 | 2.0 / 20.1 | 85.8 |
| big:s2:w12:compress:left | 5.66 | 1.20 | wave | 3.27 | -0.34 | 0.033 | 0.07 | 0.07 | fell | — / — | 3.0 |
| big:s2:w12:compress:right | 5.66 | 1.18 | wave | 3.27 | -0.34 | 0.055 | 0.07 | 0.07 | fell | — / — | 24.4 |
| big:s2:w12:snap:left | 5.66 | 2.72 | wave | 3.27 | -0.28 | 0.021 | 0.73 | 0.68 | 0.00 | -6.1 / 25.4 | 129.1 |
| big:s2:w12:snap:right | 5.66 | 2.63 | wave | 3.27 | -0.28 | 0.033 | 0.08 | 0.08 | 0.00 | 5.7 / 11.3 | 34.8 |
| big:s2:w15:hisway | 5.75 | > 5 |  | 5.74 |  | 0.305 | 0.00 |  |  |  |  |
| big:s2:w15:none:left | 5.75 | > 5 |  | 5.74 |  | 0.305 | 0.00 |  | 0.00 | -1.3 / 5.5 | 52.6 |
| big:s2:w15:none:right | 5.75 | > 5 |  | 5.74 |  | 0.305 | 0.00 |  | 0.00 | -0.9 / 6.8 | 50.2 |
| big:s2:w15:crouch:left | 5.75 | > 5 |  | 5.74 |  | 0.047 | 0.15 |  | 0.00 | -1.5 / 2.8 | 21.1 |
| big:s2:w15:crouch:right | 5.75 | > 5 |  | 5.74 |  | 0.047 | 0.15 |  | 0.00 | -1.1 / 3.5 | 22.7 |
| big:s2:w15:compress:left | 5.75 | > 5 |  | 5.74 |  | 0.305 | 0.00 |  | 0.00 | -1.6 / 1.1 | 102.2 |
| big:s2:w15:compress:right | 5.75 | > 5 |  | 5.74 |  | 0.305 | 0.00 |  | 0.00 | -0.1 / 1.7 | 115.9 |
| big:s2:w15:snap:left | 5.75 | 2.87 | balance | 5.74 | 0.00 | 0.011 | 0.23 | 0.23 | 0.00 | -0.5 / 8.3 | 114.4 |
| big:s2:w15:snap:right | 5.75 | 3.60 | balance | 5.74 | 0.00 | 0.018 | 0.27 | 0.27 | 0.00 | -0.3 / 7.2 | 52.7 |
| big:s2:w16:hisway | 4.94 | 3.87 | wave | 2.59 | -0.05 | 0.000 | 0.13 | 0.13 |  |  |  |
| big:s2:w16:none:left | 4.94 | 3.87 | wave | 2.59 | -0.06 | 0.000 | 0.45 | 0.45 | 0.00 | 1.6 / 3.0 | 43.1 |
| big:s2:w16:none:right | 4.94 | 3.80 | wave | 2.59 | -0.06 | 0.000 | 0.28 | 0.28 | 0.00 | 3.4 / 3.6 | 41.1 |
| big:s2:w16:crouch:left | 4.94 | 3.52 | wave | 2.59 | -0.05 | 0.000 | 0.28 | 0.18 | 0.00 | 1.6 / 2.6 | 32.2 |
| big:s2:w16:crouch:right | 4.94 | 3.42 | wave | 2.59 | -0.06 | 0.193 | 0.30 | 0.17 | 0.00 | 0.3 / 2.5 | 53.9 |
| big:s2:w16:compress:left | 4.94 | 3.65 | wave | 2.59 | -0.05 | 0.029 | 0.12 | 0.12 | 0.00 | 1.0 / 2.1 | 37.0 |
| big:s2:w16:compress:right | 4.94 | 3.82 | wave | 2.59 | -0.05 | 0.031 | 0.18 | 0.12 | 0.03 | 1.8 / 3.9 | 33.7 |
| big:s2:w16:snap:left | 4.94 | 3.12 | wave | 2.59 | -0.04 | 0.000 | 0.27 | 0.15 | 0.00 | -0.9 / 4.3 | 99.9 |
| big:s2:w16:snap:right | 4.94 | 3.03 | wave | 2.59 | -0.04 | 0.000 | 0.12 | 0.12 | 0.00 | 0.6 / 14.8 | 87.9 |
| big:s3:w3:hisway | 5.07 | > 5 |  | 3.80 |  | 0.351 | 0.00 |  |  |  |  |
| big:s3:w3:none:left | 5.07 | 2.50 | whitewater | 3.80 | -0.28 | 0.036 | 0.17 | 0.17 | 0.00 | -1.7 / 5.6 | 36.9 |
| big:s3:w3:none:right | 5.07 | 3.28 | whitewater | 3.80 | -0.21 | 0.000 | 0.65 | 0.47 | 0.13 | 1.4 / 18.7 | 60.3 |
| big:s3:w3:crouch:left | 5.07 | > 5 |  | 3.80 |  | 0.242 | 0.10 |  | 0.00 | -1.3 / 8.7 | 35.9 |
| big:s3:w3:crouch:right | 5.07 | > 5 |  | 3.80 |  | 0.242 | 0.10 |  | 0.00 | 1.1 / 10.4 | 32.8 |
| big:s3:w3:compress:left | 5.07 | > 5 |  | 3.80 |  | 0.335 | 0.00 |  | 0.00 | -0.9 / 7.9 | 27.0 |
| big:s3:w3:compress:right | 5.07 | > 5 |  | 3.80 |  | 0.350 | 0.00 |  | 0.00 | 0.7 / 10.4 | 41.7 |
| big:s3:w3:snap:left | 5.07 | 2.92 | balance | 3.80 | -0.10 | 0.000 | 0.65 | 0.35 | 0.22 | -5.5 / 18.0 | 142.4 |
| big:s3:w3:snap:right | 5.07 | 2.87 | whitewater | 3.80 | -0.11 | 0.000 | 0.63 | 0.22 | 0.00 | 3.9 / 13.5 | 115.6 |
| big:s3:w6:hisway | 4.50 | > 5 |  | 4.30 |  | 0.395 | 0.00 |  |  |  |  |
| big:s3:w6:none:left | 4.50 | 3.27 | balance | 4.30 | 0.00 | 0.000 | 0.60 | 0.12 | 0.00 | -3.7 / 9.2 | 169.5 |
| big:s3:w6:none:right | 4.50 | > 5 |  | 4.30 |  | 0.000 | 0.22 |  | 0.00 | -0.2 / 10.0 | 120.3 |
| big:s3:w6:crouch:left | 4.50 | > 5 |  | 4.30 |  | 0.174 | 0.13 |  | 0.00 | -0.2 / 2.8 | 25.6 |
| big:s3:w6:crouch:right | 4.50 | > 5 |  | 4.30 |  | 0.174 | 0.13 |  | 0.00 | -0.0 / 4.1 | 17.0 |
| big:s3:w6:compress:left | 4.50 | > 5 |  | 4.30 |  | 0.363 | 0.00 |  | 0.00 | -2.5 / 0.8 | 68.1 |
| big:s3:w6:compress:right | 4.50 | > 5 |  | 4.30 |  | 0.237 | 0.05 |  | 0.00 | 1.2 / 4.9 | 140.6 |
| big:s3:w6:snap:left | 4.50 | 2.83 | balance | 4.30 | 0.00 | 0.000 | 0.23 | 0.17 | 0.00 | 1.9 / 11.9 | 151.3 |
| big:s3:w6:snap:right | 4.50 | 2.05 | balance | 4.30 | 0.00 | 0.057 | 0.10 | 0.10 | fell | -5.0 / 10.9 | 210.6 |
| big:s3:w7:hisway | 4.65 | > 5 |  | 4.92 |  | 0.362 | 0.00 |  |  |  |  |
| big:s3:w7:none:left | 4.65 | > 5 |  | 4.92 |  | 0.290 | 0.03 |  | 0.00 | 1.0 / 5.5 | 50.5 |
| big:s3:w7:none:right | 4.65 | > 5 |  | 4.92 |  | 0.344 | 0.00 |  | 0.00 | -1.9 / 5.3 | 52.8 |
| big:s3:w7:crouch:left | 4.65 | > 5 |  | 4.92 |  | 0.155 | 0.20 |  | 0.00 | -5.8 / 4.7 | 69.7 |
| big:s3:w7:crouch:right | 4.65 | > 5 |  | 4.92 |  | 0.155 | 0.17 |  | 0.00 | 1.3 / 3.0 | 39.8 |
| big:s3:w7:compress:left | 4.65 | > 5 |  | 4.92 |  | 0.276 | 0.07 |  | 0.00 | 0.6 / 6.4 | 86.9 |
| big:s3:w7:compress:right | 4.65 | 2.25 | balance | 4.92 | 0.00 | 0.058 | 0.22 | 0.13 | 0.00 | -4.5 / 9.1 | 103.2 |
| big:s3:w7:snap:left | 4.65 | 3.38 | balance | 4.92 | 0.00 | 0.051 | 0.37 | 0.20 | 0.00 | -0.9 / 4.7 | 154.4 |
| big:s3:w7:snap:right | 4.65 | 4.35 | balance | 4.92 | 0.00 | 0.000 | 0.58 | 0.13 | 0.00 | 2.0 / 10.8 | 80.0 |
| big:s3:w9:hisway | 6.09 | > 5 |  | 5.99 |  | 0.322 | 0.00 |  |  |  |  |
| big:s3:w9:none:left | 6.09 | > 5 |  | 5.99 |  | 0.322 | 0.00 |  | 0.00 | 0.5 / 6.2 | 51.3 |
| big:s3:w9:none:right | 6.09 | > 5 |  | 5.99 |  | 0.322 | 0.00 |  | 0.00 | -1.6 / 6.7 | 45.6 |
| big:s3:w9:crouch:left | 6.09 | > 5 |  | 5.99 |  | 0.056 | 0.20 |  | 0.00 | 0.4 / 1.8 | 35.3 |
| big:s3:w9:crouch:right | 6.09 | > 5 |  | 5.99 |  | 0.056 | 0.20 |  | 0.00 | -1.4 / 2.2 | 33.1 |
| big:s3:w9:compress:left | 6.09 | > 5 |  | 5.99 |  | 0.294 | 0.03 |  | 0.00 | -1.3 / 5.8 | 74.7 |
| big:s3:w9:compress:right | 6.09 | > 5 |  | 5.99 |  | 0.290 | 0.07 |  | 0.00 | -1.7 / 6.7 | 120.2 |
| big:s3:w9:snap:left | 6.09 | 3.55 | balance | 5.99 | 0.00 | 0.083 | 0.05 | 0.05 | 0.00 | 0.8 / 4.2 | 48.2 |
| big:s3:w9:snap:right | 6.09 | 4.32 | balance | 5.99 | 0.00 | 0.021 | 0.52 | 0.25 | 0.00 | 0.4 / 9.1 | 93.3 |
| big:s3:w10:hisway | 3.23 | 1.28 | wave | 0.87 | -0.36 | 0.046 | 0.12 | 0.12 |  |  |  |
| big:s3:w10:none:left | 3.23 | 1.70 | wave | 0.87 | -0.38 | 0.000 | 0.35 | 0.35 | fell | 3.0 / — | 148.8 |
| big:s3:w10:none:right | 3.23 | 1.70 | wave | 0.87 | -0.38 | 0.000 | 0.35 | 0.35 | fell | -3.0 / — | 17.6 |
| big:s3:w10:crouch:left | 3.23 | 1.43 | wave | 0.87 | -0.37 | 0.000 | 0.15 | 0.15 | fell | — / — | 19.9 |
| big:s3:w10:crouch:right | 3.23 | 1.43 | wave | 0.87 | -0.37 | 0.000 | 0.15 | 0.15 | fell | — / — | 31.1 |
| big:s3:w10:compress:left | 3.23 | 1.52 | wave | 0.87 | -0.37 | 0.000 | 0.23 | 0.23 | fell | -2.2 / — | 11.7 |
| big:s3:w10:compress:right | 3.23 | 1.52 | wave | 0.87 | -0.37 | 0.000 | 0.23 | 0.23 | fell | 2.2 / — | 90.8 |
| big:s3:w10:snap:left | 3.23 | 1.02 | wave | 0.87 | -0.37 | 0.002 | 0.12 | 0.12 | fell | — / — | 8.3 |
| big:s3:w10:snap:right | 3.23 | 1.02 | wave | 0.87 | -0.37 | 0.002 | 0.12 | 0.12 | fell | — / — | -8.8 |
| big:s3:w13:hisway | 5.30 | > 5 |  | 5.95 |  | 0.325 | 0.00 |  |  |  |  |
| big:s3:w13:none:left | 5.30 | > 5 |  | 5.95 |  | 0.323 | 0.00 |  | 0.00 | -1.1 / 7.6 | 72.8 |
| big:s3:w13:none:right | 5.30 | 4.18 | balance | 5.95 | 0.00 | 0.045 | 0.07 | 0.07 | 0.00 | -0.1 / 8.2 | 77.0 |
| big:s3:w13:crouch:left | 5.30 | > 5 |  | 5.95 |  | 0.000 | 0.22 |  | 0.00 | -1.6 / 4.4 | 48.8 |
| big:s3:w13:crouch:right | 5.30 | > 5 |  | 5.95 |  | 0.000 | 0.53 |  | 0.00 | -0.4 / 4.9 | 54.3 |
| big:s3:w13:compress:left | 5.30 | > 5 |  | 5.95 |  | 0.290 | 0.08 |  | 0.00 | 1.7 / 2.8 | 46.4 |
| big:s3:w13:compress:right | 5.30 | > 5 |  | 5.95 |  | 0.277 | 0.12 |  | 0.00 | -1.0 / 4.7 | 56.5 |
| big:s3:w13:snap:left | 5.30 | 4.10 | balance | 5.95 | 0.00 | 0.000 | 0.63 | 0.30 | 0.00 | -0.5 / 8.6 | 99.6 |
| big:s3:w13:snap:right | 5.30 | 4.30 | balance | 5.95 | 0.00 | 0.055 | 0.62 | 0.22 | 0.00 | 0.3 / 6.5 | 91.3 |

## Against the baseline (full, build `&cueLater=on&plantFloor=6&legTwist=braced`, 2026-12-02T10:50:35.084Z)

**This run's build is `&cueLater=on&plantFloor=6&legTwist=braced&turnDip=sink`, not the baseline's.**

| group | balance falls (now / baseline) | wave | whitewater | lasted 5 s |
| --- | --- | --- | --- | --- |
| tw-catch | 11 / 11 | 0 / 0 | 0 / 0 | 2 / 2 |
| tw-ride | 13 / 13 | 0 / 0 | 0 / 0 | 0 / 0 |
| med | 16 / 16 | 14 / 14 | 3 / 3 | 6 / 6 |
| big | 48 / 52 | 54 / 54 | 3 / 3 | 57 / 53 |

**Regressions: 18.**
- FAIL big:s1:w6:compress:left: lasted 5 s in the baseline, now falls at +4.78 s (balance)
- FAIL big:s1:w9:none:left: lasted 5 s in the baseline, now falls at +2.10 s (balance)
- FAIL big:s1:w11:compress:left: lowest reserve 0.026, baseline 0.337 (−0.310)
- FAIL big:s1:w11:compress:right: lasted 5 s in the baseline, now falls at +4.92 s (balance)
- FAIL big:s1:w11:compress:right: lowest reserve 0.007, baseline 0.337 (−0.330)
- FAIL big:s2:w6:compress:left: lowest reserve 0.143, baseline 0.365 (−0.221)
- FAIL big:s2:w6:compress:right: lowest reserve 0.144, baseline 0.365 (−0.221)
- FAIL big:s2:w10:compress:left: falls sooner, +2.53 s against +3.77 s (balance)
- FAIL big:s3:w6:compress:right: lowest reserve 0.237, baseline 0.395 (−0.158)
- FAIL big:s3:w7:compress:right: lasted 5 s in the baseline, now falls at +2.25 s (balance)
- FAIL big:s3:w7:compress:right: lowest reserve 0.058, baseline 0.264 (−0.206)
- FAIL med:s2:w2:none:right: falls sooner, +3.80 s against +4.47 s (balance)
- FAIL med:s2:w11:none:right: falls sooner, +3.53 s against +4.02 s (balance)
- FAIL med:s3:w6:none:right: falls sooner, +4.13 s against +4.77 s (balance)
- FAIL med:s3:w12:none:left: falls sooner, +3.98 s against +4.28 s (balance)
- FAIL tw-catch:none:left: falls sooner, +3.40 s against +3.82 s (balance)
- FAIL tw-catch:compress:right: falls sooner, +3.23 s against +4.28 s (balance)
- FAIL tw-ride:compress:right: falls sooner, +2.62 s against +4.82 s (balance)

**Improvements: 31** (not written into the baseline without `--update-baseline`).
- big:s1:w5:compress:left: lowest reserve 0.164, baseline 0.025
- big:s1:w5:compress:left: fell at +2.25 s in the baseline, now lasts 5 s
- big:s1:w5:compress:right: fell at +2.23 s in the baseline, now lasts 5 s
- big:s1:w6:none:left: fell at +4.78 s in the baseline, now lasts 5 s
- big:s2:w6:none:left: lowest reserve 0.205, baseline 0.000
- big:s2:w10:none:right: falls later, +2.80 s against +2.52 s
- big:s2:w10:compress:right: fell at +2.70 s in the baseline, now lasts 5 s
- big:s2:w15:none:left: lowest reserve 0.305, baseline 0.157
- big:s2:w15:none:right: lowest reserve 0.305, baseline 0.150
- big:s2:w16:none:left: falls later, +3.87 s against +3.42 s
- big:s2:w16:compress:left: falls later, +3.65 s against +3.28 s
- big:s3:w3:none:right: falls later, +3.28 s against +2.98 s
- big:s3:w6:none:left: falls later, +3.27 s against +2.82 s
- big:s3:w6:none:right: fell at +2.82 s in the baseline, now lasts 5 s
- big:s3:w6:compress:left: lowest reserve 0.363, baseline 0.000
- big:s3:w6:compress:left: fell at +2.55 s in the baseline, now lasts 5 s
- big:s3:w7:none:right: lowest reserve 0.344, baseline 0.163
- big:s3:w9:none:right: lowest reserve 0.322, baseline 0.183
- big:s3:w13:none:left: lowest reserve 0.323, baseline 0.062
- big:s3:w13:none:left: fell at +2.95 s in the baseline, now lasts 5 s
- big:s3:w13:none:right: falls later, +4.18 s against +2.92 s
- big:s3:w13:compress:right: lowest reserve 0.277, baseline 0.000
- big:s3:w13:compress:right: fell at +4.57 s in the baseline, now lasts 5 s
- med:s1:w10:none:left: falls later, +4.40 s against +3.97 s
- med:s1:w10:none:right: falls later, +4.80 s against +4.42 s
- med:s2:w1:none:right: falls later, +3.02 s against +2.63 s
- med:s2:w6:none:left: falls later, +4.07 s against +1.93 s
- med:s2:w6:none:right: falls later, +4.10 s against +2.93 s
- med:s3:w5:none:right: falls later, +3.23 s against +2.63 s
- tw-ride:none:left: falls later, +4.72 s against +4.03 s
- tw-ride:none:right: falls later, +4.93 s against +2.42 s

**Other changes: 3.**
- big:s2:w12:compress:left: falls sooner, +1.20 s against +2.40 s
- big:s2:w12:compress:right: falls sooner, +1.18 s against +3.63 s
- big:s3:w3:none:left: falls sooner, +2.50 s against +3.43 s
