# Stability full: build `&cueLater=on&plantFloor=6&legTwist=braced&railWet=on&railPlant=wet`

227 rides from 33 processes, 62.3 min with 2 at once. Times are seconds after the first standing frame; reserve is `balanceReserve` (red below 0.3); vW is the speed through the water, horizontal, m/s.

### The test wave, lying down (`testWave=catch`)

13 rides; 2 lasted 5 s; 11 fell (balance 11, wave 0, whitewater 0), 5 within 3 s.

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tw-catch:none:straight | 5.11 | 4.92 | balance | 6.06 | 0.00 | 0.000 | 0.30 | 0.30 |  |  |  |
| tw-catch:none:left | 5.11 | 2.68 | balance | 6.06 | 0.00 | 0.000 | 0.57 | 0.12 | 0.32 | -1.0 / 27.6 | 130.2 |
| tw-catch:none:right | 5.11 | 2.48 | balance | 6.06 | 0.00 | 0.000 | 0.47 | 0.12 | 0.18 | -2.2 / 30.1 | 133.9 |
| tw-catch:crouch:straight | 5.11 | 4.30 | balance | 6.06 | 0.00 | 0.031 | 0.33 | 0.00 |  |  |  |
| tw-catch:crouch:left | 5.11 | 2.67 | balance | 6.06 | 0.00 | 0.000 | 0.37 | 0.05 | 0.00 | -2.9 / 12.4 | 120.8 |
| tw-catch:crouch:right | 5.11 | 2.67 | balance | 6.06 | 0.00 | 0.029 | 0.35 | 0.03 | 0.00 | 2.7 / 13.8 | 118.3 |
| tw-catch:compress:straight | 5.11 | > 5 |  | 6.06 |  | 0.000 | 0.47 |  |  |  |  |
| tw-catch:compress:left | 5.11 | 3.83 | balance | 6.06 | 0.00 | 0.059 | 0.20 | 0.27 | 0.00 | -0.6 / 15.2 | 49.3 |
| tw-catch:compress:right | 5.11 | 4.00 | balance | 6.06 | 0.00 | 0.047 | 0.30 | 0.30 | 0.00 | -0.3 / 14.4 | 62.3 |
| tw-catch:snap:straight | 5.11 | 3.53 | balance | 6.06 | 0.00 | 0.000 | 0.13 | 0.13 |  |  |  |
| tw-catch:snap:left | 5.11 | 3.18 | balance | 6.06 | 0.00 | 0.118 | 0.38 | 0.18 | 0.00 | -3.4 / 18.0 | 153.3 |
| tw-catch:snap:right | 5.11 | 2.90 | balance | 6.06 | 0.00 | 0.060 | 0.10 | 0.10 | 0.00 | 4.8 / 17.4 | 128.2 |
| tw-catch:hisway | 5.11 | > 5 |  | 6.06 |  | 0.000 | 0.47 |  |  |  |  |

### The test wave, standing (`testWave=ride`)

13 rides; 3 lasted 5 s; 10 fell (balance 10, wave 0, whitewater 0).

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tw-ride:none:straight | 7.53 | 4.28 | balance | — | 0.00 | 0.000 | 0.37 | 0.13 |  |  |  |
| tw-ride:none:left | 7.53 | 4.27 | balance | — | 0.00 | 0.000 | 0.55 | 0.32 | 0.00 | -10.7 / -4.3 | 71.5 |
| tw-ride:none:right | 7.53 | 2.38 | balance | — | 0.00 | 0.015 | 0.73 | 0.43 | fell | 5.7 / 23.4 | 269.5 |
| tw-ride:crouch:straight | 7.53 | 4.72 | balance | — | 0.00 | 0.014 | 0.20 | 0.00 |  |  |  |
| tw-ride:crouch:left | 7.53 | 4.60 | balance | — | 0.00 | 0.000 | 0.27 | 0.10 | 0.00 | -23.3 / -11.4 | 50.9 |
| tw-ride:crouch:right | 7.53 | 2.40 | balance | — | 0.00 | 0.000 | 0.23 | 0.07 | 0.00 | 21.4 / 32.7 | 268.3 |
| tw-ride:compress:straight | 7.53 | > 5 |  | — |  | 0.021 | 0.28 |  |  |  |  |
| tw-ride:compress:left | 7.53 | > 5 |  | — |  | 0.021 | 0.25 |  | 0.00 | -11.8 / -3.0 | 46.2 |
| tw-ride:compress:right | 7.53 | 2.28 | balance | — | 0.00 | 0.021 | 0.30 | 0.17 | 0.00 | 7.3 / 28.5 | 268.4 |
| tw-ride:snap:straight | 7.53 | 1.40 | balance | — | 0.00 | 0.000 | 0.23 | 0.08 |  |  |  |
| tw-ride:snap:left | 7.53 | 1.67 | balance | — | 0.00 | 0.000 | 0.32 | 0.03 | fell | -45.8 / — | -11.4 |
| tw-ride:snap:right | 7.53 | 1.67 | balance | — | 0.00 | 0.000 | 0.32 | 0.03 | fell | 43.6 / — | 282.3 |
| tw-ride:hisway | 7.53 | > 5 |  | — |  | 0.021 | 0.28 |  |  |  |  |

### Canyon B Medium, organic seeds 1–3

39 rides; 7 lasted 5 s; 32 fell (balance 15, wave 14, whitewater 3), 26 within 3 s.

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| med:s1:w6:hisway | 4.85 | > 5 |  | 6.21 |  | 0.000 | 0.42 |  |  |  |  |
| med:s1:w6:none:left | 4.85 | 2.45 | balance | 6.21 | 0.00 | 0.000 | 0.53 | 0.08 | 0.20 | -3.3 / 25.7 | 122.4 |
| med:s1:w6:none:right | 4.85 | 2.98 | balance | 6.21 | 0.00 | 0.000 | 0.53 | 0.20 | 0.10 | -0.5 / 24.6 | 102.8 |
| med:s1:w8:hisway | 3.75 | 0.92 | wave | 0.97 | -0.10 | 0.048 | 0.17 | 0.17 |  |  |  |
| med:s1:w8:none:left | 3.75 | 0.88 | wave | 0.97 | -0.10 | 0.000 | 0.20 | 0.20 | fell | — / — | — |
| med:s1:w8:none:right | 3.75 | 0.88 | wave | 0.97 | -0.10 | 0.000 | 0.20 | 0.20 | fell | — / — | — |
| med:s1:w10:hisway | 4.43 | > 5 |  | 5.07 |  | 0.367 | 0.00 |  |  |  |  |
| med:s1:w10:none:left | 4.43 | 3.27 | balance | 5.07 | -0.00 | 0.011 | 0.47 | 0.20 | 0.20 | -0.4 / 19.6 | 95.1 |
| med:s1:w10:none:right | 4.43 | 4.27 | balance | 5.07 | -0.00 | 0.000 | 0.28 | 0.18 | 0.00 | -1.4 / 16.1 | 71.3 |
| med:s2:w1:hisway | 4.83 | 3.67 | wave | 1.95 | -0.09 | 0.000 | 0.30 | 0.30 |  |  |  |
| med:s2:w1:none:left | 4.83 | 2.77 | wave | 1.95 | -0.11 | 0.019 | 0.27 | 0.07 | 0.00 | 1.5 / 12.5 | 196.0 |
| med:s2:w1:none:right | 4.83 | 2.70 | wave | 1.95 | -0.11 | 0.008 | 0.25 | 0.07 | 0.00 | 1.6 / 11.8 | 176.6 |
| med:s2:w2:hisway | 6.19 | > 5 |  | 6.51 |  | 0.135 | 0.05 |  |  |  |  |
| med:s2:w2:none:left | 6.19 | 2.73 | balance | 6.51 | 0.00 | 0.000 | 0.43 | 0.07 | 0.00 | -1.4 / 19.2 | 138.5 |
| med:s2:w2:none:right | 6.19 | 2.58 | balance | 6.51 | 0.00 | 0.000 | 0.47 | 0.50 | 0.00 | -1.1 / 19.9 | 162.6 |
| med:s2:w5:hisway | 4.01 | 2.65 | whitewater | 3.92 | -0.11 | 0.089 | 0.27 | 0.27 |  |  |  |
| med:s2:w5:none:left | 4.01 | 2.33 | balance | 3.92 | -0.04 | 0.000 | 0.38 | 0.37 | fell | -11.5 / -12.4 | 31.2 |
| med:s2:w5:none:right | 4.01 | 2.08 | balance | 3.92 | -0.05 | 0.000 | 0.42 | 0.42 | fell | 8.5 / 14.9 | 37.3 |
| med:s2:w6:hisway | 5.13 | > 5 |  | 4.05 |  | 0.000 | 0.37 |  |  |  |  |
| med:s2:w6:none:left | 5.13 | 1.97 | whitewater | 4.05 | -0.14 | 0.101 | 0.03 | 0.03 | fell | -0.0 / — | 35.2 |
| med:s2:w6:none:right | 5.13 | 1.90 | whitewater | 4.05 | -0.15 | 0.053 | 0.03 | 0.03 | fell | 0.1 / — | 33.1 |
| med:s2:w10:hisway | 4.30 | 0.93 | wave | 0.92 | -0.36 | 0.084 | 0.15 | 0.15 |  |  |  |
| med:s2:w10:none:left | 4.30 | 0.72 | wave | 0.92 | -0.25 | 0.000 | 0.17 | 0.17 | fell | — / — | — |
| med:s2:w10:none:right | 4.30 | 0.72 | wave | 0.92 | -0.25 | 0.000 | 0.17 | 0.17 | fell | — / — | — |
| med:s2:w11:hisway | 6.21 | 4.60 | balance | 6.72 | 0.00 | 0.000 | 0.13 | 0.13 |  |  |  |
| med:s2:w11:none:left | 6.21 | 2.82 | balance | 6.72 | 0.00 | 0.000 | 0.68 | 0.17 | 0.37 | -1.8 / 25.0 | 122.6 |
| med:s2:w11:none:right | 6.21 | 2.78 | balance | 6.72 | 0.00 | 0.000 | 0.70 | 0.18 | 0.37 | -1.1 / 26.0 | 124.6 |
| med:s3:w5:hisway | 5.38 | > 5 |  | — |  | 0.000 | 0.45 |  |  |  |  |
| med:s3:w5:none:left | 5.38 | 2.43 | wave | — | 0.00 | 0.000 | 0.40 | 0.07 | 0.25 | -1.1 / 25.1 | 166.6 |
| med:s3:w5:none:right | 5.38 | 2.30 | wave | — | 0.00 | 0.000 | 0.40 | 0.07 | 0.15 | -1.7 / 31.4 | 184.5 |
| med:s3:w6:hisway | 4.28 | > 5 |  | 4.68 |  | 0.419 | 0.00 |  |  |  |  |
| med:s3:w6:none:left | 4.28 | 2.42 | balance | 4.68 | 0.00 | 0.000 | 0.45 | 0.05 | 0.00 | -5.0 / 13.5 | 232.1 |
| med:s3:w6:none:right | 4.28 | 2.47 | balance | 4.68 | 0.00 | 0.000 | 0.35 | 0.05 | 0.00 | -3.5 / 14.9 | 199.6 |
| med:s3:w9:hisway | 4.34 | 0.87 | wave | 2.91 | -0.16 | 0.000 | 0.18 | 0.18 |  |  |  |
| med:s3:w9:none:left | 4.34 | 0.85 | wave | 2.91 | -0.16 | 0.000 | 0.18 | 0.18 | fell | — / — | — |
| med:s3:w9:none:right | 4.34 | 0.85 | wave | 2.91 | -0.16 | 0.000 | 0.18 | 0.18 | fell | — / — | — |
| med:s3:w12:hisway | 4.46 | > 5 |  | 5.33 |  | 0.344 | 0.00 |  |  |  |  |
| med:s3:w12:none:left | 4.46 | 3.42 | balance | 5.33 | -0.00 | 0.000 | 0.48 | 0.18 | 0.00 | -2.4 / 14.0 | 91.9 |
| med:s3:w12:none:right | 4.46 | 3.43 | balance | 5.33 | 0.00 | 0.000 | 0.48 | 0.13 | 0.27 | -2.2 / 14.8 | 120.2 |

### Canyon B at the Big swell (Hs 2.4 m, Tp 14 s), organic seeds 1–3

162 rides; 28 lasted 5 s; 134 fell (balance 75, wave 54, whitewater 5), 107 within 3 s.

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| big:s1:w5:hisway | 5.90 | > 5 |  | 7.13 |  | 0.383 | 0.00 |  |  |  |  |
| big:s1:w5:none:left | 5.90 | 2.25 | balance | 7.13 | 0.00 | 0.149 | 0.20 | 0.18 | 0.00 | -1.6 / 11.4 | 66.9 |
| big:s1:w5:none:right | 5.90 | 2.27 | balance | 7.13 | 0.00 | 0.084 | 0.23 | 0.18 | 0.00 | 1.6 / 15.2 | 98.1 |
| big:s1:w5:crouch:left | 5.90 | 2.13 | balance | 7.13 | 0.00 | 0.066 | 0.25 | 0.03 | 0.00 | -0.5 / 10.9 | 57.5 |
| big:s1:w5:crouch:right | 5.90 | 2.10 | balance | 7.13 | 0.00 | 0.066 | 0.25 | 0.03 | 0.00 | -0.9 / 11.0 | 61.4 |
| big:s1:w5:compress:left | 5.90 | 2.20 | balance | 7.13 | 0.00 | 0.140 | 0.03 | 0.03 | 0.00 | -2.7 / 7.9 | 57.5 |
| big:s1:w5:compress:right | 5.90 | 2.18 | balance | 7.13 | 0.00 | 0.065 | 0.05 | 0.05 | 0.00 | 0.5 / 12.5 | 43.0 |
| big:s1:w5:snap:left | 5.90 | 2.07 | balance | 7.13 | 0.00 | 0.102 | 0.08 | 0.05 | 0.00 | -2.8 / 8.7 | 52.1 |
| big:s1:w5:snap:right | 5.90 | 2.15 | balance | 7.13 | 0.00 | 0.044 | 0.05 | 0.05 | 0.00 | 1.5 / 13.4 | 57.2 |
| big:s1:w6:hisway | 5.19 | 4.78 | balance | 6.15 | 0.00 | 0.022 | 0.12 | 0.12 |  |  |  |
| big:s1:w6:none:left | 5.19 | 2.57 | balance | 6.15 | 0.00 | 0.018 | 0.63 | 0.00 | 0.48 | -0.6 / 18.3 | 218.8 |
| big:s1:w6:none:right | 5.19 | 2.73 | balance | 6.15 | 0.00 | 0.007 | 0.82 | 0.05 | 0.60 | -1.0 / 16.3 | 182.8 |
| big:s1:w6:crouch:left | 5.19 | 2.45 | balance | 6.15 | 0.00 | 0.000 | 0.50 | 0.07 | 0.03 | -0.5 / 17.5 | 183.8 |
| big:s1:w6:crouch:right | 5.19 | 2.60 | balance | 6.15 | 0.00 | 0.042 | 0.67 | 0.25 | 0.02 | -1.9 / 13.4 | 203.3 |
| big:s1:w6:compress:left | 5.19 | 2.88 | balance | 6.15 | 0.00 | 0.051 | 0.47 | 0.02 | 0.00 | -0.1 / 14.1 | 152.1 |
| big:s1:w6:compress:right | 5.19 | 2.97 | balance | 6.15 | 0.00 | 0.079 | 0.50 | 0.03 | 0.08 | -1.6 / 11.6 | 151.8 |
| big:s1:w6:snap:left | 5.19 | 2.28 | balance | 6.15 | 0.00 | 0.117 | 0.27 | 0.03 | 0.05 | -1.2 / 23.7 | 200.6 |
| big:s1:w6:snap:right | 5.19 | 4.37 | balance | 6.15 | 0.00 | 0.035 | 0.32 | 0.18 | 0.00 | 1.3 / 14.1 | 76.8 |
| big:s1:w8:hisway | 3.85 | 1.47 | wave | 3.07 | 0.00 | 0.019 | 0.27 | 0.27 |  |  |  |
| big:s1:w8:none:left | 3.85 | 1.47 | wave | 3.07 | 0.00 | 0.000 | 0.23 | 0.23 | fell | — / — | 14.4 |
| big:s1:w8:none:right | 3.85 | 1.47 | wave | 3.07 | 0.00 | 0.000 | 0.23 | 0.23 | fell | — / — | 112.5 |
| big:s1:w8:crouch:left | 3.85 | 1.43 | wave | 3.07 | 0.00 | 0.302 | 0.00 | 0.00 | fell | — / — | 32.7 |
| big:s1:w8:crouch:right | 3.85 | 1.43 | wave | 3.07 | 0.00 | 0.302 | 0.00 | 0.00 | fell | — / — | 52.9 |
| big:s1:w8:compress:left | 3.85 | 1.35 | wave | 3.07 | 0.00 | 0.006 | 0.17 | 0.17 | fell | — / — | 11.5 |
| big:s1:w8:compress:right | 3.85 | 1.35 | wave | 3.07 | 0.00 | 0.006 | 0.17 | 0.17 | fell | — / — | 122.4 |
| big:s1:w8:snap:left | 3.85 | 1.62 | wave | 3.07 | 0.00 | 0.000 | 0.35 | 0.35 | fell | -4.6 / — | 78.8 |
| big:s1:w8:snap:right | 3.85 | 1.63 | wave | 3.07 | 0.00 | 0.000 | 0.33 | 0.33 | fell | 3.1 / — | 65.1 |
| big:s1:w9:hisway | 6.48 | > 5 |  | 7.32 |  | 0.242 | 0.08 |  |  |  |  |
| big:s1:w9:none:left | 6.48 | 2.18 | balance | 7.32 | 0.00 | 0.000 | 0.43 | 0.07 | 0.07 | -1.3 / 21.1 | 140.0 |
| big:s1:w9:none:right | 6.48 | 2.20 | balance | 7.32 | 0.00 | 0.000 | 0.37 | 0.42 | 0.08 | -0.3 / 22.9 | 139.3 |
| big:s1:w9:crouch:left | 6.48 | 2.18 | balance | 7.32 | 0.00 | 0.000 | 0.50 | 0.00 | 0.00 | -1.0 / 6.5 | 90.0 |
| big:s1:w9:crouch:right | 6.48 | 2.18 | balance | 7.32 | 0.00 | 0.057 | 0.55 | 0.02 | 0.00 | -0.1 / 6.1 | 74.6 |
| big:s1:w9:compress:left | 6.48 | 2.23 | balance | 7.32 | 0.00 | 0.000 | 0.23 | 0.02 | 0.00 | -2.4 / 11.3 | 110.8 |
| big:s1:w9:compress:right | 6.48 | 2.23 | balance | 7.32 | 0.00 | 0.000 | 0.23 | 0.02 | 0.00 | -0.6 / 13.8 | 113.0 |
| big:s1:w9:snap:left | 6.48 | 2.28 | balance | 7.32 | 0.00 | 0.000 | 0.52 | 0.52 | fell | -2.5 / 28.0 | 149.3 |
| big:s1:w9:snap:right | 6.48 | 3.20 | balance | 7.32 | 0.00 | 0.000 | 1.02 | 0.48 | 0.02 | -0.1 / 19.9 | 143.1 |
| big:s1:w11:hisway | 6.21 | > 5 |  | 6.90 |  | 0.333 | 0.00 |  |  |  |  |
| big:s1:w11:none:left | 6.21 | 2.48 | balance | 6.90 | 0.00 | 0.000 | 0.32 | 0.03 | 0.00 | 0.8 / 16.1 | 238.1 |
| big:s1:w11:none:right | 6.21 | 2.45 | balance | 6.90 | 0.00 | 0.003 | 0.30 | 0.35 | 0.00 | -0.3 / 15.6 | 210.3 |
| big:s1:w11:crouch:left | 6.21 | 2.23 | balance | 6.90 | 0.00 | 0.000 | 0.33 | 0.03 | 0.00 | -0.7 / 16.6 | 117.8 |
| big:s1:w11:crouch:right | 6.21 | 2.23 | balance | 6.90 | 0.00 | 0.000 | 0.27 | 0.03 | 0.00 | -0.4 / 13.7 | 114.8 |
| big:s1:w11:compress:left | 6.21 | 2.52 | balance | 6.90 | 0.00 | 0.041 | 0.10 | 0.12 | 0.00 | -0.1 / 14.3 | 243.6 |
| big:s1:w11:compress:right | 6.21 | 2.55 | balance | 6.90 | 0.00 | 0.141 | 0.03 | 0.03 | 0.00 | -1.0 / 13.3 | 216.6 |
| big:s1:w11:snap:left | 6.21 | 2.25 | balance | 6.90 | 0.00 | 0.194 | 0.05 | 0.02 | 0.00 | 4.9 / 18.0 | 222.0 |
| big:s1:w11:snap:right | 6.21 | 2.28 | balance | 6.90 | 0.00 | 0.277 | 0.12 | 0.00 | 0.10 | -2.9 / 17.5 | 202.1 |
| big:s1:w13:hisway | 3.99 | 1.55 | wave | 3.38 | 0.00 | 0.007 | 0.15 | 0.15 |  |  |  |
| big:s1:w13:none:left | 3.99 | 1.57 | wave | 3.38 | 0.00 | 0.000 | 0.27 | 0.27 | fell | -0.2 / — | 23.6 |
| big:s1:w13:none:right | 3.99 | 1.57 | wave | 3.38 | 0.00 | 0.000 | 0.27 | 0.27 | fell | 0.2 / — | 71.6 |
| big:s1:w13:crouch:left | 3.99 | 1.53 | wave | 3.38 | 0.00 | 0.000 | 0.15 | 0.18 | fell | 9.9 / — | 59.2 |
| big:s1:w13:crouch:right | 3.99 | 1.53 | wave | 3.38 | 0.00 | 0.000 | 0.13 | 0.18 | fell | -10.6 / — | 81.0 |
| big:s1:w13:compress:left | 3.99 | 1.45 | wave | 3.38 | 0.00 | 0.042 | 0.12 | 0.12 | fell | — / — | 24.4 |
| big:s1:w13:compress:right | 3.99 | 1.45 | wave | 3.38 | 0.00 | 0.054 | 0.17 | 0.17 | fell | — / — | 14.4 |
| big:s1:w13:snap:left | 3.99 | 1.73 | wave | 3.38 | 0.00 | 0.000 | 0.30 | 0.00 | fell | 9.1 / — | 264.7 |
| big:s1:w13:snap:right | 3.99 | 1.75 | wave | 3.38 | 0.00 | 0.000 | 0.35 | 0.35 | fell | -12.3 / — | 156.4 |
| big:s2:w5:hisway | 3.81 | 1.73 | wave | — | -0.19 | 0.005 | 0.22 | 0.22 |  |  |  |
| big:s2:w5:none:left | 3.81 | 1.62 | wave | — | -0.19 | 0.000 | 0.35 | 0.35 | fell | -4.4 / — | 37.4 |
| big:s2:w5:none:right | 3.81 | 1.62 | wave | — | -0.19 | 0.000 | 0.35 | 0.35 | fell | 4.4 / — | 36.5 |
| big:s2:w5:crouch:left | 3.81 | 1.48 | wave | — | -0.20 | 0.000 | 0.10 | 0.10 | fell | — / — | 2.0 |
| big:s2:w5:crouch:right | 3.81 | 1.48 | wave | — | -0.20 | 0.000 | 0.10 | 0.10 | fell | — / — | 53.4 |
| big:s2:w5:compress:left | 3.81 | 1.57 | wave | — | -0.19 | 0.003 | 0.15 | 0.15 | fell | -13.3 / — | -0.2 |
| big:s2:w5:compress:right | 3.81 | 1.57 | wave | — | -0.19 | 0.003 | 0.15 | 0.15 | fell | 13.3 / — | 50.3 |
| big:s2:w5:snap:left | 3.81 | 1.12 | wave | — | -0.19 | 0.000 | 0.17 | 0.17 | fell | — / — | -27.7 |
| big:s2:w5:snap:right | 3.81 | 1.12 | wave | — | -0.19 | 0.000 | 0.17 | 0.17 | fell | — / — | 53.8 |
| big:s2:w6:hisway | 5.65 | > 5 |  | 6.42 |  | 0.367 | 0.00 |  |  |  |  |
| big:s2:w6:none:left | 5.65 | 2.77 | balance | 6.42 | 0.00 | 0.028 | 0.55 | 0.02 | 0.00 | 0.7 / 14.7 | 155.7 |
| big:s2:w6:none:right | 5.65 | 2.87 | balance | 6.42 | 0.00 | 0.000 | 0.65 | 0.08 | 0.00 | -0.5 / 13.5 | 123.0 |
| big:s2:w6:crouch:left | 5.65 | 3.10 | balance | 6.42 | 0.00 | 0.000 | 0.83 | 0.12 | 0.00 | -0.6 / 12.0 | 168.7 |
| big:s2:w6:crouch:right | 5.65 | 3.52 | balance | 6.42 | 0.00 | 0.000 | 1.02 | 0.18 | 0.00 | -0.5 / 11.5 | 132.0 |
| big:s2:w6:compress:left | 5.65 | 3.87 | balance | 6.42 | 0.00 | 0.203 | 0.42 | 0.00 | 0.00 | -0.1 / 11.4 | 74.3 |
| big:s2:w6:compress:right | 5.65 | 4.12 | balance | 6.42 | 0.00 | 0.000 | 0.63 | 0.12 | 0.00 | -1.4 / 9.9 | 75.9 |
| big:s2:w6:snap:left | 5.65 | 2.65 | balance | 6.42 | 0.00 | 0.127 | 0.52 | 0.03 | 0.00 | 4.8 / 14.9 | 232.6 |
| big:s2:w6:snap:right | 5.65 | 2.25 | balance | 6.42 | 0.00 | 0.073 | 0.23 | 0.03 | 0.05 | -4.0 / 16.4 | 93.5 |
| big:s2:w10:hisway | 5.64 | > 5 |  | 6.08 |  | 0.270 | 0.07 |  |  |  |  |
| big:s2:w10:none:left | 5.64 | 2.12 | balance | 6.08 | 0.00 | 0.089 | 0.18 | 0.20 | 0.05 | -1.6 / 11.6 | 84.3 |
| big:s2:w10:none:right | 5.64 | 2.18 | balance | 6.08 | 0.00 | 0.000 | 0.30 | 0.30 | fell | -1.2 / 13.1 | 174.0 |
| big:s2:w10:crouch:left | 5.64 | 2.13 | balance | 6.08 | 0.00 | 0.000 | 0.25 | 0.03 | 0.00 | -1.0 / 7.1 | 52.2 |
| big:s2:w10:crouch:right | 5.64 | 2.15 | balance | 6.08 | 0.00 | 0.000 | 0.23 | 0.02 | 0.00 | -0.7 / 7.4 | 81.0 |
| big:s2:w10:compress:left | 5.64 | 2.17 | balance | 6.08 | 0.00 | 0.013 | 0.05 | 0.05 | 0.00 | -2.4 / 7.7 | 58.0 |
| big:s2:w10:compress:right | 5.64 | 3.58 | balance | 6.08 | 0.00 | 0.000 | 0.82 | 0.20 | 0.00 | -0.6 / 8.9 | 149.9 |
| big:s2:w10:snap:left | 5.64 | 2.03 | balance | 6.08 | 0.00 | 0.079 | 0.05 | 0.05 | fell | -2.7 / 10.9 | 79.4 |
| big:s2:w10:snap:right | 5.64 | 2.05 | balance | 6.08 | 0.00 | 0.016 | 0.08 | 0.08 | fell | 1.7 / 8.0 | 76.0 |
| big:s2:w12:hisway | 5.65 | 2.48 | wave | 3.27 | -0.38 | 0.023 | 0.17 | 0.17 |  |  |  |
| big:s2:w12:none:left | 5.65 | 0.93 | wave | 3.27 | -0.13 | 0.000 | 0.35 | 0.35 | fell | — / — | — |
| big:s2:w12:none:right | 5.65 | 0.93 | wave | 3.27 | -0.13 | 0.000 | 0.35 | 0.35 | fell | — / — | — |
| big:s2:w12:crouch:left | 5.65 | 2.45 | wave | 3.27 | -0.37 | 0.065 | 0.22 | 0.05 | 0.00 | -1.2 / 5.5 | 106.8 |
| big:s2:w12:crouch:right | 5.65 | 2.63 | wave | 3.27 | -0.36 | 0.019 | 0.28 | 0.12 | 0.00 | 0.5 / 15.5 | 88.5 |
| big:s2:w12:compress:left | 5.65 | 2.62 | wave | 3.27 | -0.38 | 0.052 | 0.17 | 0.18 | 0.00 | -3.9 / -0.8 | 117.9 |
| big:s2:w12:compress:right | 5.65 | 2.78 | wave | 3.27 | -0.38 | 0.000 | 0.15 | 0.15 | 0.00 | 2.8 / 24.7 | 61.3 |
| big:s2:w12:snap:left | 5.65 | 3.67 | wave | 3.27 | -0.29 | 0.165 | 0.65 | 0.37 | 0.03 | -3.9 / 23.2 | 139.4 |
| big:s2:w12:snap:right | 5.65 | 2.62 | wave | 3.27 | -0.29 | 0.000 | 0.23 | 0.23 | 0.00 | 1.8 / 18.9 | 83.7 |
| big:s2:w15:hisway | 6.08 | > 5 |  | 5.74 |  | 0.308 | 0.00 |  |  |  |  |
| big:s2:w15:none:left | 6.08 | 3.07 | balance | 5.74 | 0.00 | 0.000 | 0.97 | 0.15 | 0.77 | -1.5 / 10.8 | 110.4 |
| big:s2:w15:none:right | 6.08 | 2.93 | balance | 5.74 | 0.00 | 0.000 | 0.93 | 0.08 | 0.77 | -1.2 / 12.3 | 158.8 |
| big:s2:w15:crouch:left | 6.08 | > 5 |  | 5.74 |  | 0.040 | 0.42 |  | 0.00 | -0.3 / 4.5 | 69.8 |
| big:s2:w15:crouch:right | 6.08 | > 5 |  | 5.74 |  | 0.040 | 0.42 |  | 0.00 | -0.5 / 4.9 | 72.2 |
| big:s2:w15:compress:left | 6.08 | > 5 |  | 5.74 |  | 0.257 | 0.13 |  | 0.00 | -1.8 / 5.8 | 57.8 |
| big:s2:w15:compress:right | 6.08 | > 5 |  | 5.74 |  | 0.237 | 0.18 |  | 0.00 | -0.8 / 6.7 | 62.6 |
| big:s2:w15:snap:left | 6.08 | 2.10 | balance | 5.74 | 0.00 | 0.041 | 0.05 | 0.05 | 0.00 | -1.6 / 13.5 | 124.2 |
| big:s2:w15:snap:right | 6.08 | 2.60 | balance | 5.74 | 0.00 | 0.000 | 0.32 | 0.08 | 0.00 | 0.0 / 8.8 | 194.6 |
| big:s2:w16:hisway | 4.99 | 4.42 | wave | 2.59 | -0.05 | 0.000 | 0.53 | 0.53 |  |  |  |
| big:s2:w16:none:left | 4.99 | 3.53 | wave | 2.59 | -0.06 | 0.000 | 0.33 | 0.33 | 0.00 | 1.3 / 8.8 | 144.9 |
| big:s2:w16:none:right | 4.99 | 3.63 | wave | 2.59 | -0.06 | 0.000 | 0.37 | 0.37 | 0.00 | 1.7 / 7.4 | 114.4 |
| big:s2:w16:crouch:left | 4.99 | 3.60 | wave | 2.59 | -0.05 | 0.000 | 0.25 | 0.00 | 0.00 | 2.2 / 3.8 | 48.0 |
| big:s2:w16:crouch:right | 4.99 | 3.32 | wave | 2.59 | -0.06 | 0.028 | 0.22 | 0.13 | 0.00 | -0.8 / 2.1 | 93.8 |
| big:s2:w16:compress:left | 4.99 | 3.23 | wave | 2.59 | -0.05 | 0.012 | 0.12 | 0.12 | 0.00 | 0.0 / 2.6 | 121.1 |
| big:s2:w16:compress:right | 4.99 | 3.42 | wave | 2.59 | -0.05 | 0.031 | 0.17 | 0.17 | 0.00 | 0.6 / 2.3 | 121.3 |
| big:s2:w16:snap:left | 4.99 | 3.15 | wave | 2.59 | -0.04 | 0.094 | 0.12 | 0.10 | 0.00 | 3.3 / 7.6 | 86.9 |
| big:s2:w16:snap:right | 4.99 | 3.22 | wave | 2.59 | -0.04 | 0.000 | 0.15 | 0.13 | 0.00 | -2.9 / 11.3 | 91.2 |
| big:s3:w3:hisway | 5.15 | > 5 |  | 3.80 |  | 0.360 | 0.00 |  |  |  |  |
| big:s3:w3:none:left | 5.15 | 1.88 | whitewater | 3.80 | -0.25 | 0.121 | 0.03 | 0.03 | fell | -3.3 / — | 71.9 |
| big:s3:w3:none:right | 5.15 | 1.62 | whitewater | 3.80 | -0.24 | 0.030 | 0.05 | 0.05 | fell | 0.3 / — | 50.0 |
| big:s3:w3:crouch:left | 5.15 | 4.52 | whitewater | 3.80 | -0.16 | 0.000 | 0.17 | 0.07 | 0.00 | -1.0 / 6.9 | 29.4 |
| big:s3:w3:crouch:right | 5.15 | > 5 |  | 3.80 |  | 0.223 | 0.12 |  | 0.00 | 0.7 / 10.0 | 37.2 |
| big:s3:w3:compress:left | 5.15 | > 5 |  | 3.80 |  | 0.360 | 0.00 |  | 0.00 | -1.7 / 8.4 | 37.9 |
| big:s3:w3:compress:right | 5.15 | > 5 |  | 3.80 |  | 0.356 | 0.00 |  | 0.00 | -0.5 / 12.3 | 48.0 |
| big:s3:w3:snap:left | 5.15 | 3.68 | whitewater | 3.80 | -0.11 | 0.026 | 0.48 | 0.22 | 0.22 | -4.2 / 16.0 | 96.1 |
| big:s3:w3:snap:right | 5.15 | 3.00 | whitewater | 3.80 | -0.12 | 0.000 | 0.63 | 0.32 | 0.00 | 1.9 / 11.8 | 98.9 |
| big:s3:w6:hisway | 4.39 | > 5 |  | 4.30 |  | 0.379 | 0.00 |  |  |  |  |
| big:s3:w6:none:left | 4.39 | 2.38 | balance | 4.30 | 0.00 | 0.000 | 0.20 | 0.20 | 0.00 | -6.0 / 4.7 | 284.8 |
| big:s3:w6:none:right | 4.39 | 2.32 | balance | 4.30 | 0.00 | 0.000 | 0.15 | 0.18 | 0.00 | -0.3 / 12.8 | 309.1 |
| big:s3:w6:crouch:left | 4.39 | > 5 |  | 4.30 |  | 0.187 | 0.15 |  | 0.00 | -1.5 / 6.8 | 42.3 |
| big:s3:w6:crouch:right | 4.39 | > 5 |  | 4.30 |  | 0.187 | 0.15 |  | 0.00 | 0.3 / 6.6 | 27.4 |
| big:s3:w6:compress:left | 4.39 | > 5 |  | 4.30 |  | 0.017 | 0.27 |  | 0.00 | -4.7 / 5.6 | 129.9 |
| big:s3:w6:compress:right | 4.39 | > 5 |  | 4.30 |  | 0.287 | 0.07 |  | 0.00 | 1.2 / 9.5 | 93.6 |
| big:s3:w6:snap:left | 4.39 | 2.23 | balance | 4.30 | 0.00 | 0.108 | 0.03 | 0.03 | 0.00 | 2.7 / 24.7 | 225.6 |
| big:s3:w6:snap:right | 4.39 | 1.98 | balance | 4.30 | 0.00 | 0.010 | 0.10 | 0.10 | fell | -7.0 / — | 137.3 |
| big:s3:w7:hisway | 4.54 | > 5 |  | 4.92 |  | 0.349 | 0.00 |  |  |  |  |
| big:s3:w7:none:left | 4.54 | 3.22 | balance | 4.92 | 0.00 | 0.000 | 1.08 | 0.37 | 0.48 | -0.9 / 11.7 | 177.0 |
| big:s3:w7:none:right | 4.54 | 3.18 | balance | 4.92 | 0.00 | 0.000 | 0.88 | 0.18 | 0.43 | -3.3 / 9.5 | 122.3 |
| big:s3:w7:crouch:left | 4.54 | > 5 |  | 4.92 |  | 0.159 | 0.33 |  | 0.00 | -0.9 / 4.2 | 50.9 |
| big:s3:w7:crouch:right | 4.54 | > 5 |  | 4.92 |  | 0.159 | 0.17 |  | 0.00 | -0.4 / 4.1 | 49.4 |
| big:s3:w7:compress:left | 4.54 | > 5 |  | 4.92 |  | 0.236 | 0.10 |  | 0.00 | -0.8 / 6.5 | 48.3 |
| big:s3:w7:compress:right | 4.54 | > 5 |  | 4.92 |  | 0.349 | 0.00 |  | 0.00 | -2.3 / 4.9 | 50.5 |
| big:s3:w7:snap:left | 4.54 | 2.12 | balance | 4.92 | 0.00 | 0.108 | 0.05 | 0.05 | 0.00 | 3.3 / 5.7 | 115.4 |
| big:s3:w7:snap:right | 4.54 | 1.78 | balance | 4.92 | 0.00 | 0.043 | 0.07 | 0.07 | fell | -5.5 / — | 116.2 |
| big:s3:w9:hisway | 6.14 | > 5 |  | 5.99 |  | 0.327 | 0.00 |  |  |  |  |
| big:s3:w9:none:left | 6.14 | 2.75 | balance | 5.99 | 0.00 | 0.000 | 0.75 | 0.05 | 0.62 | -1.0 / 12.0 | 162.0 |
| big:s3:w9:none:right | 6.14 | 3.08 | balance | 5.99 | 0.00 | 0.000 | 0.92 | 0.27 | 0.58 | -1.7 / 11.7 | 111.4 |
| big:s3:w9:crouch:left | 6.14 | 4.22 | balance | 5.99 | 0.00 | 0.028 | 0.83 | 0.07 | 0.00 | -0.5 / 5.7 | 79.8 |
| big:s3:w9:crouch:right | 6.14 | > 5 |  | 5.99 |  | 0.051 | 0.38 |  | 0.00 | -0.4 / 5.3 | 61.0 |
| big:s3:w9:compress:left | 6.14 | 3.55 | balance | 5.99 | 0.00 | 0.000 | 0.62 | 0.17 | 0.00 | -1.3 / 7.3 | 98.9 |
| big:s3:w9:compress:right | 6.14 | > 5 |  | 5.99 |  | 0.281 | 0.18 |  | 0.00 | -1.3 / 7.2 | 74.3 |
| big:s3:w9:snap:left | 6.14 | 3.88 | balance | 5.99 | 0.00 | 0.000 | 0.67 | 0.22 | 0.00 | -0.3 / 8.7 | 123.9 |
| big:s3:w9:snap:right | 6.14 | 2.90 | balance | 5.99 | 0.00 | 0.000 | 0.73 | 0.20 | 0.52 | -1.0 / 15.6 | 191.8 |
| big:s3:w10:hisway | 3.23 | 1.55 | wave | 0.87 | -0.37 | 0.030 | 0.20 | 0.20 |  |  |  |
| big:s3:w10:none:left | 3.23 | 1.47 | wave | 0.87 | -0.39 | 0.000 | 0.23 | 0.23 | fell | — / — | 185.4 |
| big:s3:w10:none:right | 3.23 | 1.47 | wave | 0.87 | -0.39 | 0.000 | 0.23 | 0.23 | fell | — / — | 42.5 |
| big:s3:w10:crouch:left | 3.23 | 1.52 | wave | 0.87 | -0.37 | 0.000 | 0.08 | 0.08 | fell | -3.1 / — | 41.3 |
| big:s3:w10:crouch:right | 3.23 | 1.52 | wave | 0.87 | -0.37 | 0.000 | 0.08 | 0.08 | fell | 3.1 / — | 12.7 |
| big:s3:w10:compress:left | 3.23 | 1.40 | wave | 0.87 | -0.37 | 0.005 | 0.17 | 0.17 | fell | — / — | 20.7 |
| big:s3:w10:compress:right | 3.23 | 1.40 | wave | 0.87 | -0.37 | 0.005 | 0.17 | 0.17 | fell | — / — | 25.4 |
| big:s3:w10:snap:left | 3.23 | 1.28 | wave | 0.87 | -0.38 | 0.024 | 0.10 | 0.10 | fell | — / — | 9.6 |
| big:s3:w10:snap:right | 3.23 | 1.28 | wave | 0.87 | -0.38 | 0.000 | 0.08 | 0.08 | fell | — / — | 85.1 |
| big:s3:w13:hisway | 5.37 | > 5 |  | 5.95 |  | 0.335 | 0.00 |  |  |  |  |
| big:s3:w13:none:left | 5.37 | 2.28 | balance | 5.95 | 0.00 | 0.023 | 0.43 | 0.43 | fell | -1.9 / 12.5 | 222.4 |
| big:s3:w13:none:right | 5.37 | 2.30 | balance | 5.95 | 0.00 | 0.012 | 0.45 | 0.45 | fell | -1.3 / 13.4 | 244.1 |
| big:s3:w13:crouch:left | 5.37 | 2.23 | balance | 5.95 | 0.00 | 0.000 | 0.17 | 0.03 | 0.00 | -1.2 / 7.5 | 87.4 |
| big:s3:w13:crouch:right | 5.37 | 2.22 | balance | 5.95 | 0.00 | 0.000 | 0.17 | 0.03 | 0.00 | -0.5 / 8.1 | 86.5 |
| big:s3:w13:compress:left | 5.37 | 2.33 | balance | 5.95 | 0.00 | 0.106 | 0.27 | 0.03 | 0.00 | -2.2 / 8.6 | 78.9 |
| big:s3:w13:compress:right | 5.37 | 2.33 | balance | 5.95 | 0.00 | 0.120 | 0.17 | 0.03 | 0.00 | -0.3 / 9.4 | 75.7 |
| big:s3:w13:snap:left | 5.37 | 2.03 | balance | 5.95 | 0.00 | 0.030 | 0.18 | 0.18 | fell | -3.3 / 16.4 | 114.9 |
| big:s3:w13:snap:right | 5.37 | 2.13 | balance | 5.95 | 0.00 | 0.105 | 0.05 | 0.05 | 0.00 | 1.7 / 10.1 | 112.9 |

## Against the baseline (full, build `&cueLater=on&plantFloor=6&legTwist=braced`, 2026-12-02T10:50:35.084Z)

**This run's build is `&cueLater=on&plantFloor=6&legTwist=braced&railWet=on&railPlant=wet`, not the baseline's.**

| group | balance falls (now / baseline) | wave | whitewater | lasted 5 s |
| --- | --- | --- | --- | --- |
| tw-catch | 11 / 11 | 0 / 0 | 0 / 0 | 2 / 2 |
| tw-ride | 10 / 13 | 0 / 0 | 0 / 0 | 3 / 0 |
| med | 15 / 16 | 14 / 14 | 3 / 3 | 7 / 6 |
| big | 75 / 52 | 54 / 54 | 5 / 3 | 28 / 53 |

**Regressions: 94.**
- FAIL big:s1:w6:none:left: falls sooner, +2.57 s against +4.78 s (balance)
- FAIL big:s1:w6:none:right: falls sooner, +2.73 s against +4.65 s (balance)
- FAIL big:s1:w6:crouch:left: lasted 5 s in the baseline, now falls at +2.45 s (balance)
- FAIL big:s1:w6:crouch:right: falls sooner, +2.60 s against +4.78 s (balance)
- FAIL big:s1:w6:compress:left: lasted 5 s in the baseline, now falls at +2.88 s (balance)
- FAIL big:s1:w6:compress:right: falls sooner, +2.97 s against +4.68 s (balance)
- FAIL big:s1:w6:snap:left: falls sooner, +2.28 s against +4.70 s (balance)
- FAIL big:s1:w9:none:left: lasted 5 s in the baseline, now falls at +2.18 s (balance)
- FAIL big:s1:w9:compress:left: lowest reserve 0.000, baseline 0.104 (−0.104)
- FAIL big:s1:w9:snap:right: falls sooner, +3.20 s against +3.65 s (balance)
- FAIL big:s1:w11:none:left: falls sooner, +2.48 s against +4.87 s (balance)
- FAIL big:s1:w11:none:right: falls sooner, +2.45 s against +4.85 s (balance)
- FAIL big:s1:w11:crouch:left: lasted 5 s in the baseline, now falls at +2.23 s (balance)
- FAIL big:s1:w11:crouch:right: lasted 5 s in the baseline, now falls at +2.23 s (balance)
- FAIL big:s1:w11:compress:left: lasted 5 s in the baseline, now falls at +2.52 s (balance)
- FAIL big:s1:w11:compress:left: lowest reserve 0.041, baseline 0.337 (−0.295)
- FAIL big:s1:w11:compress:right: lasted 5 s in the baseline, now falls at +2.55 s (balance)
- FAIL big:s1:w11:compress:right: lowest reserve 0.141, baseline 0.337 (−0.196)
- FAIL big:s1:w11:snap:left: falls sooner, +2.25 s against +3.78 s (balance)
- FAIL big:s1:w11:snap:right: falls sooner, +2.28 s against +3.68 s (balance)
- FAIL big:s2:w6:none:left: lasted 5 s in the baseline, now falls at +2.77 s (balance)
- FAIL big:s2:w6:none:right: lasted 5 s in the baseline, now falls at +2.87 s (balance)
- FAIL big:s2:w6:none:right: lowest reserve 0.000, baseline 0.218 (−0.218)
- FAIL big:s2:w6:crouch:left: lasted 5 s in the baseline, now falls at +3.10 s (balance)
- FAIL big:s2:w6:crouch:right: lasted 5 s in the baseline, now falls at +3.52 s (balance)
- FAIL big:s2:w6:compress:left: lasted 5 s in the baseline, now falls at +3.87 s (balance)
- FAIL big:s2:w6:compress:left: lowest reserve 0.203, baseline 0.365 (−0.162)
- FAIL big:s2:w6:compress:right: lasted 5 s in the baseline, now falls at +4.12 s (balance)
- FAIL big:s2:w6:compress:right: lowest reserve 0.000, baseline 0.365 (−0.365)
- FAIL big:s2:w6:snap:left: falls sooner, +2.65 s against +4.43 s (balance)
- FAIL big:s2:w6:snap:right: falls sooner, +2.25 s against +4.08 s (balance)
- FAIL big:s2:w10:none:left: falls sooner, +2.12 s against +2.57 s (balance)
- FAIL big:s2:w10:none:right: falls sooner, +2.18 s against +2.52 s (balance)
- FAIL big:s2:w10:crouch:left: falls sooner, +2.13 s against +3.70 s (balance)
- FAIL big:s2:w10:crouch:right: lasted 5 s in the baseline, now falls at +2.15 s (balance)
- FAIL big:s2:w10:compress:left: falls sooner, +2.17 s against +3.77 s (balance)
- FAIL big:s2:w10:snap:left: falls sooner, +2.03 s against +2.43 s (balance)
- FAIL big:s2:w10:snap:right: falls sooner, +2.05 s against +2.77 s (balance)
- FAIL big:s2:w12:crouch:right: lowest reserve 0.019, baseline 0.129 (−0.109)
- FAIL big:s2:w15:none:left: lasted 5 s in the baseline, now falls at +3.07 s (balance)
- FAIL big:s2:w15:none:left: lowest reserve 0.000, baseline 0.157 (−0.157)
- FAIL big:s2:w15:none:right: lasted 5 s in the baseline, now falls at +2.93 s (balance)
- FAIL big:s2:w15:none:right: lowest reserve 0.000, baseline 0.150 (−0.150)
- FAIL big:s2:w15:snap:left: falls sooner, +2.10 s against +2.87 s (balance)
- FAIL big:s2:w15:snap:right: falls sooner, +2.60 s against +3.60 s (balance)
- FAIL big:s2:w16:crouch:right: lowest reserve 0.028, baseline 0.193 (−0.165)
- FAIL big:s3:w3:crouch:left: lasted 5 s in the baseline, now falls at +4.52 s (whitewater)
- FAIL big:s3:w3:crouch:left: lowest reserve 0.000, baseline 0.242 (−0.242)
- FAIL big:s3:w6:none:left: falls sooner, +2.38 s against +2.82 s (balance)
- FAIL big:s3:w6:none:right: falls sooner, +2.32 s against +2.82 s (balance)
- FAIL big:s3:w6:compress:right: lowest reserve 0.287, baseline 0.395 (−0.108)
- FAIL big:s3:w6:snap:left: falls sooner, +2.23 s against +2.83 s (balance)
- FAIL big:s3:w7:none:left: lasted 5 s in the baseline, now falls at +3.22 s (balance)
- FAIL big:s3:w7:none:left: lowest reserve 0.000, baseline 0.242 (−0.242)
- FAIL big:s3:w7:none:right: lasted 5 s in the baseline, now falls at +3.18 s (balance)
- FAIL big:s3:w7:none:right: lowest reserve 0.000, baseline 0.163 (−0.163)
- FAIL big:s3:w7:compress:left: lowest reserve 0.236, baseline 0.362 (−0.126)
- FAIL big:s3:w7:snap:left: falls sooner, +2.12 s against +3.38 s (balance)
- FAIL big:s3:w7:snap:right: falls sooner, +1.78 s against +4.35 s (balance)
- FAIL big:s3:w9:none:left: lasted 5 s in the baseline, now falls at +2.75 s (balance)
- FAIL big:s3:w9:none:left: lowest reserve 0.000, baseline 0.280 (−0.280)
- FAIL big:s3:w9:none:right: lasted 5 s in the baseline, now falls at +3.08 s (balance)
- FAIL big:s3:w9:none:right: lowest reserve 0.000, baseline 0.183 (−0.183)
- FAIL big:s3:w9:crouch:left: lasted 5 s in the baseline, now falls at +4.22 s (balance)
- FAIL big:s3:w9:compress:left: lasted 5 s in the baseline, now falls at +3.55 s (balance)
- FAIL big:s3:w9:compress:left: lowest reserve 0.000, baseline 0.322 (−0.322)
- FAIL big:s3:w9:snap:right: falls sooner, +2.90 s against +4.32 s (balance)
- FAIL big:s3:w13:none:left: falls sooner, +2.28 s against +2.95 s (balance)
- FAIL big:s3:w13:none:right: falls sooner, +2.30 s against +2.92 s (balance)
- FAIL big:s3:w13:crouch:left: lasted 5 s in the baseline, now falls at +2.23 s (balance)
- FAIL big:s3:w13:crouch:right: lasted 5 s in the baseline, now falls at +2.22 s (balance)
- FAIL big:s3:w13:compress:left: lasted 5 s in the baseline, now falls at +2.33 s (balance)
- FAIL big:s3:w13:compress:left: lowest reserve 0.106, baseline 0.325 (−0.219)
- FAIL big:s3:w13:compress:right: falls sooner, +2.33 s against +4.57 s (balance)
- FAIL big:s3:w13:snap:left: falls sooner, +2.03 s against +4.10 s (balance)
- FAIL big:s3:w13:snap:right: falls sooner, +2.13 s against +4.30 s (balance)
- FAIL med:s1:w6:none:left: falls sooner, +2.45 s against +3.33 s (balance)
- FAIL med:s1:w6:none:right: falls sooner, +2.98 s against +3.65 s (balance)
- FAIL med:s1:w10:none:left: falls sooner, +3.27 s against +3.97 s (balance)
- FAIL med:s2:w2:none:left: falls sooner, +2.73 s against +3.90 s (balance)
- FAIL med:s2:w2:none:right: falls sooner, +2.58 s against +4.47 s (balance)
- FAIL med:s2:w11:none:left: falls sooner, +2.82 s against +3.75 s (balance)
- FAIL med:s2:w11:none:right: falls sooner, +2.78 s against +4.02 s (balance)
- FAIL med:s3:w6:none:left: falls sooner, +2.42 s against +3.15 s (balance)
- FAIL med:s3:w6:none:right: falls sooner, +2.47 s against +4.77 s (balance)
- FAIL med:s3:w12:none:left: falls sooner, +3.42 s against +4.28 s (balance)
- FAIL med:s3:w12:none:right: falls sooner, +3.43 s against +3.82 s (balance)
- FAIL tw-catch:none:left: falls sooner, +2.68 s against +3.82 s (balance)
- FAIL tw-catch:none:right: falls sooner, +2.48 s against +3.60 s (balance)
- FAIL tw-catch:crouch:left: falls sooner, +2.67 s against +3.43 s (balance)
- FAIL tw-catch:crouch:right: falls sooner, +2.67 s against +3.12 s (balance)
- FAIL tw-catch:compress:right: falls sooner, +4.00 s against +4.28 s (balance)
- FAIL tw-ride:compress:right: falls sooner, +2.28 s against +4.82 s (balance)
- FAIL tw-ride:snap:straight: lowest reserve 0.000, baseline 0.111 (−0.111)

**Improvements: 35** (not written into the baseline without `--update-baseline`).
- big:s1:w5:compress:left: lowest reserve 0.140, baseline 0.025
- big:s1:w6:snap:left: lowest reserve 0.117, baseline 0.000
- big:s1:w6:snap:right: falls later, +4.37 s against +3.30 s
- big:s1:w8:crouch:left: lowest reserve 0.302, baseline 0.022
- big:s1:w8:crouch:right: lowest reserve 0.302, baseline 0.022
- big:s1:w11:snap:left: lowest reserve 0.194, baseline 0.021
- big:s1:w11:snap:right: lowest reserve 0.277, baseline 0.061
- big:s2:w5:hisway: falls later, +1.73 s against +1.37 s
- big:s2:w6:snap:left: lowest reserve 0.127, baseline 0.006
- big:s2:w10:compress:right: falls later, +3.58 s against +2.70 s
- big:s2:w12:hisway: falls later, +2.48 s against +2.20 s
- big:s2:w12:snap:left: lowest reserve 0.165, baseline 0.021
- big:s2:w12:snap:left: falls later, +3.67 s against +2.72 s
- big:s2:w16:hisway: falls later, +4.42 s against +3.87 s
- big:s3:w3:none:left: lowest reserve 0.121, baseline 0.000
- big:s3:w3:snap:left: falls later, +3.68 s against +2.92 s
- big:s3:w6:compress:left: fell at +2.55 s in the baseline, now lasts 5 s
- big:s3:w6:snap:left: lowest reserve 0.108, baseline 0.000
- big:s3:w9:snap:left: falls later, +3.88 s against +3.55 s
- big:s3:w10:hisway: falls later, +1.55 s against +1.28 s
- big:s3:w10:snap:left: falls later, +1.28 s against +1.02 s
- big:s3:w10:snap:right: falls later, +1.28 s against +1.02 s
- big:s3:w13:compress:right: lowest reserve 0.120, baseline 0.000
- med:s1:w6:hisway: fell at +4.63 s in the baseline, now lasts 5 s
- med:s1:w10:hisway: lowest reserve 0.367, baseline 0.130
- med:s2:w1:hisway: falls later, +3.67 s against +3.40 s
- med:s2:w2:hisway: lowest reserve 0.135, baseline 0.034
- med:s2:w5:hisway: falls later, +2.65 s against +2.33 s
- tw-catch:snap:left: lowest reserve 0.118, baseline 0.000
- tw-ride:none:straight: falls later, +4.28 s against +2.57 s
- tw-ride:crouch:straight: falls later, +4.72 s against +1.53 s
- tw-ride:crouch:left: falls later, +4.60 s against +3.57 s
- tw-ride:compress:straight: fell at +2.57 s in the baseline, now lasts 5 s
- tw-ride:compress:left: fell at +1.62 s in the baseline, now lasts 5 s
- tw-ride:hisway: fell at +2.57 s in the baseline, now lasts 5 s

**Other changes: 12.**
- big:s2:w5:none:left: falls sooner, +1.62 s against +2.32 s
- big:s2:w5:none:right: falls sooner, +1.62 s against +2.32 s
- big:s2:w12:crouch:right: falls sooner, +2.63 s against +3.47 s
- big:s2:w12:compress:right: falls sooner, +2.78 s against +3.63 s
- big:s3:w3:none:left: falls sooner, +1.88 s against +3.43 s
- big:s3:w3:none:right: falls sooner, +1.62 s against +2.98 s
- big:s3:w3:snap:left: cause balance → whitewater
- big:s3:w10:none:left: falls sooner, +1.47 s against +1.77 s
- big:s3:w10:none:right: falls sooner, +1.47 s against +1.77 s
- med:s2:w6:none:right: falls sooner, +1.90 s against +2.93 s
- med:s3:w5:none:left: falls sooner, +2.43 s against +3.17 s
- med:s3:w5:none:right: falls sooner, +2.30 s against +2.63 s
