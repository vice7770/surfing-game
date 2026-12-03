# Stability full: build `&cueLater=on&plantFloor=6&legTwist=braced&entryPace=compress`

227 rides from 33 processes, 72.3 min with 2 at once. Times are seconds after the first standing frame; reserve is `balanceReserve` (red below 0.3); vW is the speed through the water, horizontal, m/s.

### The test wave, lying down (`testWave=catch`)

13 rides; 2 lasted 5 s; 11 fell (balance 11, wave 0, whitewater 0), 1 within 3 s.

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tw-catch:none:straight | 5.21 | 4.67 | balance | 6.06 | 0.00 | 0.000 | 0.10 | 0.10 |  |  |  |
| tw-catch:none:left | 5.21 | 3.82 | balance | 6.06 | 0.00 | 0.000 | 0.42 | 0.22 | 0.07 | -0.5 / 28.5 | 117.4 |
| tw-catch:none:right | 5.21 | 3.60 | balance | 6.06 | 0.00 | 0.000 | 0.58 | 0.32 | 0.07 | -1.7 / 34.8 | 136.6 |
| tw-catch:crouch:straight | 5.21 | 4.40 | balance | 6.06 | 0.00 | 0.003 | 0.37 | 0.00 |  |  |  |
| tw-catch:crouch:left | 5.21 | 3.43 | balance | 6.06 | 0.00 | 0.051 | 0.38 | 0.10 | 0.00 | -2.4 / 9.9 | 60.6 |
| tw-catch:crouch:right | 5.21 | 3.12 | balance | 6.06 | 0.00 | 0.049 | 0.40 | 0.15 | 0.00 | 2.7 / 9.8 | 67.4 |
| tw-catch:compress:straight | 5.21 | > 5 |  | 6.06 |  | 0.000 | 0.47 |  |  |  |  |
| tw-catch:compress:left | 5.21 | 3.78 | balance | 6.06 | 0.00 | 0.011 | 0.27 | 0.15 | 0.00 | 1.6 / 15.3 | 94.2 |
| tw-catch:compress:right | 5.21 | 3.57 | balance | 6.06 | 0.00 | 0.000 | 0.55 | 0.32 | 0.00 | 2.7 / 19.9 | 151.5 |
| tw-catch:snap:straight | 5.21 | 3.52 | balance | 6.06 | 0.00 | 0.000 | 0.10 | 0.10 |  |  |  |
| tw-catch:snap:left | 5.21 | 3.17 | balance | 6.06 | 0.00 | 0.000 | 0.37 | 0.37 | 0.00 | -4.2 / 13.7 | 103.2 |
| tw-catch:snap:right | 5.21 | 2.73 | balance | 6.06 | 0.00 | 0.000 | 0.23 | 0.23 | 0.00 | 7.5 / 13.9 | 69.8 |
| tw-catch:hisway | 5.21 | > 5 |  | 6.06 |  | 0.000 | 0.47 |  |  |  |  |

### The test wave, standing (`testWave=ride`)

13 rides; 0 lasted 5 s; 13 fell (balance 13, wave 0, whitewater 0).

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tw-ride:none:straight | 7.53 | 2.57 | balance | — | 0.00 | 0.000 | 0.32 | 0.27 |  |  |  |
| tw-ride:none:left | 7.53 | 4.03 | balance | — | 0.00 | 0.000 | 0.65 | 0.30 | 0.07 | -13.2 / -0.3 | 51.6 |
| tw-ride:none:right | 7.53 | 2.42 | balance | — | 0.00 | 0.000 | 0.48 | 0.02 | 0.00 | 9.1 / 28.3 | 197.2 |
| tw-ride:crouch:straight | 7.53 | 1.53 | balance | — | 0.00 | 0.068 | 0.13 | 0.03 |  |  |  |
| tw-ride:crouch:left | 7.53 | 3.57 | balance | — | 0.00 | 0.000 | 0.45 | 0.28 | 0.00 | -31.6 / -16.1 | 79.6 |
| tw-ride:crouch:right | 7.53 | 2.35 | balance | — | 0.00 | 0.000 | 0.32 | 0.02 | 0.00 | 35.4 / 44.9 | 161.1 |
| tw-ride:compress:straight | 7.53 | 2.57 | balance | — | 0.00 | 0.117 | 0.25 | 0.05 |  |  |  |
| tw-ride:compress:left | 7.53 | 4.53 | balance | — | 0.00 | 0.001 | 0.40 | 0.13 | 0.00 | -9.4 / 1.6 | 115.9 |
| tw-ride:compress:right | 7.53 | 3.58 | balance | — | 0.00 | 0.000 | 1.00 | 0.55 | 0.00 | 19.9 / 44.1 | 120.5 |
| tw-ride:snap:straight | 7.53 | 1.30 | balance | — | 0.00 | 0.111 | 0.18 | 0.07 |  |  |  |
| tw-ride:snap:left | 7.53 | 1.50 | balance | — | 0.00 | 0.000 | 0.27 | 0.15 | fell | — / — | -35.3 |
| tw-ride:snap:right | 7.53 | 1.47 | balance | — | 0.00 | 0.000 | 0.23 | 0.12 | fell | — / — | 350.4 |
| tw-ride:hisway | 7.53 | 2.57 | balance | — | 0.00 | 0.117 | 0.25 | 0.05 |  |  |  |

### Canyon B Medium, organic seeds 1–3

39 rides; 6 lasted 5 s; 33 fell (balance 16, wave 14, whitewater 3), 17 within 3 s.

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| med:s1:w6:hisway | 4.90 | 4.63 | balance | 6.21 | 0.00 | 0.000 | 0.12 | 0.12 |  |  |  |
| med:s1:w6:none:left | 4.90 | 3.33 | balance | 6.21 | 0.00 | 0.000 | 0.73 | 0.37 | 0.08 | -2.3 / 31.2 | 129.8 |
| med:s1:w6:none:right | 4.90 | 3.65 | balance | 6.21 | 0.00 | 0.000 | 0.57 | 0.47 | 0.05 | 0.1 / 24.2 | 103.4 |
| med:s1:w8:hisway | 3.76 | 0.92 | wave | 0.97 | -0.10 | 0.000 | 0.17 | 0.17 |  |  |  |
| med:s1:w8:none:left | 3.76 | 0.93 | wave | 0.97 | -0.10 | 0.000 | 0.23 | 0.23 | fell | — / — | — |
| med:s1:w8:none:right | 3.76 | 0.93 | wave | 0.97 | -0.10 | 0.000 | 0.23 | 0.23 | fell | — / — | — |
| med:s1:w10:hisway | 4.47 | > 5 |  | 5.07 |  | 0.130 | 0.07 |  |  |  |  |
| med:s1:w10:none:left | 4.47 | 3.97 | balance | 5.07 | -0.02 | 0.000 | 0.68 | 0.43 | 0.17 | 0.3 / 20.7 | 98.1 |
| med:s1:w10:none:right | 4.47 | 4.42 | balance | 5.07 | -0.01 | 0.000 | 0.20 | 0.20 | 0.00 | -2.2 / 16.0 | 67.4 |
| med:s2:w1:hisway | 4.83 | 3.40 | wave | 1.95 | -0.09 | 0.016 | 0.15 | 0.15 |  |  |  |
| med:s2:w1:none:left | 4.83 | 2.87 | wave | 1.95 | -0.11 | 0.000 | 0.22 | 0.17 | 0.00 | 2.8 / 8.9 | 194.0 |
| med:s2:w1:none:right | 4.83 | 2.63 | wave | 1.95 | -0.11 | 0.037 | 0.05 | 0.05 | 0.00 | 2.5 / 8.3 | 172.5 |
| med:s2:w2:hisway | 6.20 | > 5 |  | 6.51 |  | 0.034 | 0.10 |  |  |  |  |
| med:s2:w2:none:left | 6.20 | 3.90 | balance | 6.51 | 0.00 | 0.000 | 0.25 | 0.25 | 0.00 | -0.3 / 20.6 | 80.2 |
| med:s2:w2:none:right | 6.20 | 4.47 | balance | 6.51 | 0.00 | 0.000 | 0.37 | 0.22 | 0.15 | 0.0 / 21.3 | 88.0 |
| med:s2:w5:hisway | 4.10 | 2.33 | whitewater | 3.92 | -0.11 | 0.000 | 0.25 | 0.25 |  |  |  |
| med:s2:w5:none:left | 4.10 | 2.42 | balance | 3.92 | -0.06 | 0.000 | 0.33 | 0.33 | 0.00 | -13.1 / -8.7 | 32.7 |
| med:s2:w5:none:right | 4.10 | 2.23 | balance | 3.92 | -0.04 | 0.000 | 0.47 | 0.47 | fell | 9.8 / 11.5 | 41.6 |
| med:s2:w6:hisway | 5.21 | > 5 |  | 4.05 |  | 0.000 | 0.37 |  |  |  |  |
| med:s2:w6:none:left | 5.21 | 1.93 | whitewater | 4.05 | -0.14 | 0.028 | 0.05 | 0.05 | fell | 0.9 / — | 42.5 |
| med:s2:w6:none:right | 5.21 | 2.93 | whitewater | 4.05 | -0.14 | 0.000 | 0.60 | 0.38 | 0.00 | 0.1 / 11.2 | 157.4 |
| med:s2:w10:hisway | 4.32 | 0.95 | wave | 0.92 | -0.36 | 0.046 | 0.08 | 0.08 |  |  |  |
| med:s2:w10:none:left | 4.32 | 0.72 | wave | 0.92 | -0.25 | 0.000 | 0.17 | 0.17 | fell | — / — | — |
| med:s2:w10:none:right | 4.32 | 0.72 | wave | 0.92 | -0.25 | 0.000 | 0.17 | 0.17 | fell | — / — | — |
| med:s2:w11:hisway | 6.23 | 4.78 | balance | 6.72 | 0.00 | 0.000 | 0.43 | 0.43 |  |  |  |
| med:s2:w11:none:left | 6.23 | 3.75 | balance | 6.72 | 0.00 | 0.000 | 0.57 | 0.40 | 0.10 | -1.0 / 25.4 | 96.8 |
| med:s2:w11:none:right | 6.23 | 4.02 | balance | 6.72 | 0.00 | 0.000 | 0.38 | 0.22 | 0.12 | -0.2 / 24.8 | 94.6 |
| med:s3:w5:hisway | 5.48 | > 5 |  | — |  | 0.000 | 0.47 |  |  |  |  |
| med:s3:w5:none:left | 5.48 | 3.17 | wave | — | 0.00 | 0.059 | 0.32 | 0.07 | 0.25 | -1.0 / 24.4 | 180.2 |
| med:s3:w5:none:right | 5.48 | 2.63 | wave | — | 0.00 | 0.000 | 0.52 | 0.12 | 0.20 | -1.1 / 33.1 | 218.8 |
| med:s3:w6:hisway | 4.36 | > 5 |  | 4.68 |  | 0.448 | 0.00 |  |  |  |  |
| med:s3:w6:none:left | 4.36 | 3.15 | balance | 4.68 | 0.00 | 0.000 | 0.83 | 0.47 | 0.00 | -3.8 / 16.4 | 154.0 |
| med:s3:w6:none:right | 4.36 | 4.77 | balance | 4.68 | 0.00 | 0.000 | 0.65 | 0.33 | 0.00 | -4.1 / 15.7 | 146.3 |
| med:s3:w9:hisway | 4.34 | 0.80 | wave | 2.91 | -0.16 | 0.000 | 0.15 | 0.15 |  |  |  |
| med:s3:w9:none:left | 4.34 | 0.77 | wave | 2.91 | -0.16 | 0.000 | 0.13 | 0.13 | fell | — / — | — |
| med:s3:w9:none:right | 4.34 | 0.77 | wave | 2.91 | -0.16 | 0.000 | 0.13 | 0.13 | fell | — / — | — |
| med:s3:w12:hisway | 4.45 | > 5 |  | 5.33 |  | 0.367 | 0.00 |  |  |  |  |
| med:s3:w12:none:left | 4.45 | 4.28 | balance | 5.33 | -0.04 | 0.000 | 0.32 | 0.18 | 0.00 | -0.9 / 14.5 | 80.3 |
| med:s3:w12:none:right | 4.45 | 3.82 | balance | 5.33 | -0.02 | 0.000 | 0.83 | 0.42 | 0.33 | -3.3 / 14.4 | 123.8 |

### Canyon B at the Big swell (Hs 2.4 m, Tp 14 s), organic seeds 1–3

162 rides; 53 lasted 5 s; 109 fell (balance 51, wave 54, whitewater 4), 71 within 3 s.

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| big:s1:w5:hisway | 5.86 | > 5 |  | 7.13 |  | 0.384 | 0.00 |  |  |  |  |
| big:s1:w5:none:left | 5.86 | 2.25 | balance | 7.13 | 0.00 | 0.111 | 0.33 | 0.23 | 0.00 | -1.2 / 10.6 | 61.4 |
| big:s1:w5:none:right | 5.86 | 2.27 | balance | 7.13 | 0.00 | 0.066 | 0.42 | 0.23 | 0.00 | 1.5 / 14.4 | 104.3 |
| big:s1:w5:crouch:left | 5.86 | 2.15 | balance | 7.13 | 0.00 | 0.074 | 0.25 | 0.03 | 0.00 | -0.4 / 7.8 | 46.4 |
| big:s1:w5:crouch:right | 5.86 | 2.13 | balance | 7.13 | 0.00 | 0.074 | 0.23 | 0.02 | 0.00 | -0.7 / 8.1 | 47.1 |
| big:s1:w5:compress:left | 5.86 | 1.98 | balance | 7.13 | 0.00 | 0.083 | 0.18 | 0.18 | fell | -1.1 / — | 76.4 |
| big:s1:w5:compress:right | 5.86 | > 5 |  | 7.13 |  | 0.284 | 0.07 |  | 0.00 | 3.6 / 10.2 | 55.9 |
| big:s1:w5:snap:left | 5.86 | 2.08 | balance | 7.13 | 0.00 | 0.116 | 0.03 | 0.03 | 0.00 | -1.2 / 7.9 | 50.7 |
| big:s1:w5:snap:right | 5.86 | 2.23 | balance | 7.13 | 0.00 | 0.026 | 0.05 | 0.05 | 0.00 | -0.3 / 9.8 | 55.4 |
| big:s1:w6:hisway | 5.13 | 4.63 | balance | 6.15 | 0.00 | 0.027 | 0.10 | 0.10 |  |  |  |
| big:s1:w6:none:left | 5.13 | 4.78 | balance | 6.15 | 0.00 | 0.000 | 0.60 | 0.45 | 0.00 | 0.7 / 15.7 | 73.5 |
| big:s1:w6:none:right | 5.13 | 4.65 | balance | 6.15 | 0.00 | 0.000 | 0.48 | 0.35 | 0.00 | 0.2 / 14.8 | 70.7 |
| big:s1:w6:crouch:left | 5.13 | > 5 |  | 6.15 |  | 0.067 | 0.35 |  | 0.00 | 0.5 / 7.8 | 56.9 |
| big:s1:w6:crouch:right | 5.13 | 4.78 | balance | 6.15 | 0.00 | 0.000 | 0.48 | 0.00 | 0.00 | -0.5 / 6.1 | 51.2 |
| big:s1:w6:compress:left | 5.13 | 4.22 | balance | 6.15 | 0.00 | 0.000 | 0.80 | 0.28 | 0.05 | 2.5 / 18.8 | 103.6 |
| big:s1:w6:compress:right | 5.13 | 4.60 | balance | 6.15 | 0.00 | 0.002 | 0.28 | 0.13 | 0.00 | 4.2 / 8.2 | 54.0 |
| big:s1:w6:snap:left | 5.13 | 4.70 | balance | 6.15 | 0.00 | 0.000 | 0.35 | 0.12 | 0.00 | 3.9 / 13.6 | 77.8 |
| big:s1:w6:snap:right | 5.13 | 3.30 | balance | 6.15 | 0.00 | 0.000 | 0.48 | 0.12 | 0.00 | -2.4 / 7.0 | 105.0 |
| big:s1:w8:hisway | 3.96 | 1.53 | wave | 3.07 | 0.00 | 0.029 | 0.32 | 0.32 |  |  |  |
| big:s1:w8:none:left | 3.96 | 1.48 | wave | 3.07 | 0.00 | 0.000 | 0.20 | 0.20 | fell | — / — | 7.9 |
| big:s1:w8:none:right | 3.96 | 1.48 | wave | 3.07 | 0.00 | 0.000 | 0.20 | 0.20 | fell | — / — | 115.5 |
| big:s1:w8:crouch:left | 3.96 | 1.52 | wave | 3.07 | 0.00 | 0.022 | 0.23 | 0.23 | fell | 6.6 / — | 28.1 |
| big:s1:w8:crouch:right | 3.96 | 1.52 | wave | 3.07 | 0.00 | 0.022 | 0.23 | 0.23 | fell | -6.6 / — | 77.1 |
| big:s1:w8:compress:left | 3.96 | 1.47 | wave | 3.07 | 0.00 | 0.075 | 0.28 | 0.28 | fell | — / — | 35.5 |
| big:s1:w8:compress:right | 3.96 | 1.47 | wave | 3.07 | 0.00 | 0.075 | 0.28 | 0.28 | fell | — / — | 62.0 |
| big:s1:w8:snap:left | 3.96 | 1.57 | wave | 3.07 | 0.00 | 0.000 | 0.38 | 0.38 | fell | -1.3 / — | 264.0 |
| big:s1:w8:snap:right | 3.96 | 1.57 | wave | 3.07 | 0.00 | 0.000 | 0.37 | 0.37 | fell | 3.0 / — | 160.7 |
| big:s1:w9:hisway | 6.39 | > 5 |  | 7.32 |  | 0.243 | 0.08 |  |  |  |  |
| big:s1:w9:none:left | 6.39 | > 5 |  | 7.32 |  | 0.000 | 0.42 |  | 0.00 | -0.7 / 8.7 | 121.4 |
| big:s1:w9:none:right | 6.39 | 2.30 | balance | 7.32 | 0.00 | 0.000 | 0.33 | 0.12 | 0.00 | -0.1 / 8.0 | 117.1 |
| big:s1:w9:crouch:left | 6.39 | 2.22 | balance | 7.32 | 0.00 | 0.059 | 0.48 | 0.08 | 0.00 | -0.6 / 1.0 | 39.3 |
| big:s1:w9:crouch:right | 6.39 | 2.25 | balance | 7.32 | 0.00 | 0.059 | 0.40 | 0.03 | 0.00 | 0.1 / 2.2 | 35.0 |
| big:s1:w9:compress:left | 6.39 | 2.20 | balance | 7.32 | 0.00 | 0.000 | 0.38 | 0.18 | 0.00 | -0.7 / 1.1 | 90.1 |
| big:s1:w9:compress:right | 6.39 | > 5 |  | 7.32 |  | 0.148 | 0.10 |  | 0.00 | 2.5 / 15.4 | 74.4 |
| big:s1:w9:snap:left | 6.39 | 2.38 | balance | 7.32 | 0.00 | 0.037 | 0.58 | 0.62 | fell | -1.0 / 16.2 | 102.7 |
| big:s1:w9:snap:right | 6.39 | 3.65 | balance | 7.32 | 0.00 | 0.000 | 1.15 | 0.13 | 0.00 | -0.7 / 7.4 | 98.2 |
| big:s1:w11:hisway | 5.85 | > 5 |  | 6.90 |  | 0.337 | 0.00 |  |  |  |  |
| big:s1:w11:none:left | 5.85 | 4.87 | balance | 6.90 | 0.00 | 0.000 | 0.35 | 0.18 | 0.00 | 1.1 / 15.8 | 64.8 |
| big:s1:w11:none:right | 5.85 | 4.85 | balance | 6.90 | 0.00 | 0.000 | 0.37 | 0.18 | 0.00 | 0.4 / 15.8 | 65.7 |
| big:s1:w11:crouch:left | 5.85 | > 5 |  | 6.90 |  | 0.030 | 0.28 |  | 0.00 | 0.3 / 6.9 | 41.8 |
| big:s1:w11:crouch:right | 5.85 | > 5 |  | 6.90 |  | 0.030 | 0.28 |  | 0.00 | 1.0 / 8.1 | 38.9 |
| big:s1:w11:compress:left | 5.85 | 5.00 | balance | 6.90 | 0.00 | 0.000 | 0.55 | 0.32 | 0.03 | 2.4 / 18.8 | 61.8 |
| big:s1:w11:compress:right | 5.85 | > 5 |  | 6.90 |  | 0.129 | 0.25 |  | 0.00 | 5.8 / 9.0 | 59.3 |
| big:s1:w11:snap:left | 5.85 | 3.78 | balance | 6.90 | 0.00 | 0.021 | 0.37 | 0.15 | 0.22 | 2.0 / 15.0 | 88.5 |
| big:s1:w11:snap:right | 5.85 | 3.68 | balance | 6.90 | 0.00 | 0.061 | 0.23 | 0.23 | 0.00 | -0.1 / 11.2 | 49.1 |
| big:s1:w13:hisway | 4.04 | 1.48 | wave | 3.38 | 0.00 | 0.011 | 0.15 | 0.15 |  |  |  |
| big:s1:w13:none:left | 4.04 | 1.68 | wave | 3.38 | 0.00 | 0.000 | 0.42 | 0.42 | fell | 0.8 / — | 39.5 |
| big:s1:w13:none:right | 4.04 | 1.68 | wave | 3.38 | 0.00 | 0.000 | 0.42 | 0.42 | fell | -0.8 / — | 89.1 |
| big:s1:w13:crouch:left | 4.04 | 1.53 | wave | 3.38 | 0.00 | 0.000 | 0.20 | 0.20 | fell | 9.8 / — | 25.4 |
| big:s1:w13:crouch:right | 4.04 | 1.57 | wave | 3.38 | 0.00 | 0.014 | 0.23 | 0.23 | fell | -10.6 / — | 65.0 |
| big:s1:w13:compress:left | 4.04 | 1.47 | wave | 3.38 | 0.00 | 0.008 | 0.22 | 0.22 | fell | — / — | 31.9 |
| big:s1:w13:compress:right | 4.04 | 1.48 | wave | 3.38 | 0.00 | 0.017 | 0.22 | 0.22 | fell | — / — | 41.0 |
| big:s1:w13:snap:left | 4.04 | 1.72 | wave | 3.38 | 0.00 | 0.000 | 0.38 | 0.38 | fell | 8.6 / — | 244.1 |
| big:s1:w13:snap:right | 4.04 | 1.73 | wave | 3.38 | 0.00 | 0.000 | 0.37 | 0.37 | fell | -11.0 / — | 125.8 |
| big:s2:w5:hisway | 3.78 | 1.37 | wave | — | -0.19 | 0.007 | 0.12 | 0.12 |  |  |  |
| big:s2:w5:none:left | 3.78 | 2.32 | wave | — | -0.19 | 0.000 | 0.43 | 0.43 | fell | -3.6 / -4.4 | 59.9 |
| big:s2:w5:none:right | 3.78 | 2.32 | wave | — | -0.19 | 0.000 | 0.43 | 0.43 | fell | 3.6 / 4.4 | 26.7 |
| big:s2:w5:crouch:left | 3.78 | 1.48 | wave | — | -0.21 | 0.014 | 0.03 | 0.00 | fell | — / — | 56.8 |
| big:s2:w5:crouch:right | 3.78 | 1.48 | wave | — | -0.21 | 0.014 | 0.03 | 0.00 | fell | — / — | 24.9 |
| big:s2:w5:compress:left | 3.78 | 1.58 | wave | — | -0.19 | 0.114 | 0.25 | 0.25 | fell | 2.5 / — | 36.0 |
| big:s2:w5:compress:right | 3.78 | 1.58 | wave | — | -0.19 | 0.114 | 0.25 | 0.25 | fell | -2.5 / — | 18.4 |
| big:s2:w5:snap:left | 3.78 | 1.30 | wave | — | -0.18 | 0.000 | 0.18 | 0.18 | fell | — / — | 18.5 |
| big:s2:w5:snap:right | 3.78 | 1.30 | wave | — | -0.18 | 0.000 | 0.18 | 0.18 | fell | — / — | 19.8 |
| big:s2:w6:hisway | 5.66 | > 5 |  | 6.42 |  | 0.365 | 0.00 |  |  |  |  |
| big:s2:w6:none:left | 5.66 | > 5 |  | 6.42 |  | 0.000 | 0.43 |  | 0.00 | 1.0 / 14.9 | 91.9 |
| big:s2:w6:none:right | 5.66 | > 5 |  | 6.42 |  | 0.218 | 0.17 |  | 0.00 | 0.1 / 14.4 | 89.2 |
| big:s2:w6:crouch:left | 5.66 | > 5 |  | 6.42 |  | 0.000 | 0.20 |  | 0.00 | 0.2 / 7.3 | 45.4 |
| big:s2:w6:crouch:right | 5.66 | > 5 |  | 6.42 |  | 0.000 | 0.20 |  | 0.00 | 0.3 / 7.2 | 43.4 |
| big:s2:w6:compress:left | 5.66 | 4.60 | balance | 6.42 | 0.00 | 0.000 | 0.58 | 0.27 | 0.00 | 1.7 / 16.2 | 100.0 |
| big:s2:w6:compress:right | 5.66 | > 5 |  | 6.42 |  | 0.241 | 0.12 |  | 0.00 | 4.0 / 8.0 | 54.7 |
| big:s2:w6:snap:left | 5.66 | 4.43 | balance | 6.42 | 0.00 | 0.006 | 0.30 | 0.12 | 0.18 | 2.4 / 13.4 | 77.3 |
| big:s2:w6:snap:right | 5.66 | 4.08 | balance | 6.42 | 0.00 | 0.000 | 0.48 | 0.35 | 0.00 | -1.6 / 8.6 | 71.8 |
| big:s2:w10:hisway | 5.75 | > 5 |  | 6.08 |  | 0.271 | 0.07 |  |  |  |  |
| big:s2:w10:none:left | 5.75 | 2.57 | balance | 6.08 | 0.00 | 0.000 | 0.57 | 0.58 | 0.07 | -0.6 / 9.1 | 141.9 |
| big:s2:w10:none:right | 5.75 | 2.52 | balance | 6.08 | 0.00 | 0.000 | 0.62 | 0.55 | 0.18 | -0.8 / 9.6 | 148.1 |
| big:s2:w10:crouch:left | 5.75 | 3.70 | balance | 6.08 | 0.00 | 0.000 | 0.88 | 0.03 | 0.00 | -1.6 / 3.8 | 107.1 |
| big:s2:w10:crouch:right | 5.75 | > 5 |  | 6.08 |  | 0.000 | 0.60 |  | 0.00 | -0.8 / 4.4 | 87.0 |
| big:s2:w10:compress:left | 5.75 | 2.53 | balance | 6.08 | 0.00 | 0.000 | 0.35 | 0.35 | 0.00 | -1.4 / 5.9 | 130.1 |
| big:s2:w10:compress:right | 5.75 | > 5 |  | 6.08 |  | 0.313 | 0.00 |  | 0.00 | 1.0 / 4.6 | 82.9 |
| big:s2:w10:snap:left | 5.75 | 2.43 | balance | 6.08 | 0.00 | 0.000 | 0.25 | 0.25 | 0.00 | -0.8 / 7.7 | 197.6 |
| big:s2:w10:snap:right | 5.75 | 2.77 | balance | 6.08 | 0.00 | 0.000 | 0.45 | 0.02 | 0.00 | 0.5 / 7.3 | 137.7 |
| big:s2:w12:hisway | 5.66 | 2.20 | wave | 3.27 | -0.37 | 0.038 | 0.13 | 0.13 |  |  |  |
| big:s2:w12:none:left | 5.66 | 0.95 | wave | 3.27 | -0.13 | 0.000 | 0.37 | 0.37 | fell | — / — | — |
| big:s2:w12:none:right | 5.66 | 0.95 | wave | 3.27 | -0.13 | 0.000 | 0.37 | 0.37 | fell | — / — | — |
| big:s2:w12:crouch:left | 5.66 | 2.33 | wave | 3.27 | -0.37 | 0.000 | 0.23 | 0.05 | 0.00 | -1.2 / 0.3 | 114.6 |
| big:s2:w12:crouch:right | 5.66 | 3.47 | wave | 3.27 | -0.35 | 0.129 | 0.45 | 0.30 | 0.00 | 2.0 / 20.1 | 85.8 |
| big:s2:w12:compress:left | 5.66 | 2.53 | wave | 3.27 | -0.37 | 0.000 | 0.05 | 0.05 | 0.00 | -0.1 / 1.1 | 119.4 |
| big:s2:w12:compress:right | 5.66 | 3.57 | wave | 3.27 | -0.35 | 0.079 | 0.27 | 0.27 | 0.00 | 5.3 / 17.4 | 57.2 |
| big:s2:w12:snap:left | 5.66 | 2.72 | wave | 3.27 | -0.28 | 0.021 | 0.73 | 0.68 | 0.00 | -6.1 / 25.4 | 129.1 |
| big:s2:w12:snap:right | 5.66 | 2.63 | wave | 3.27 | -0.28 | 0.033 | 0.08 | 0.08 | 0.00 | 5.7 / 11.3 | 34.8 |
| big:s2:w15:hisway | 5.75 | > 5 |  | 5.74 |  | 0.305 | 0.00 |  |  |  |  |
| big:s2:w15:none:left | 5.75 | > 5 |  | 5.74 |  | 0.157 | 0.25 |  | 0.18 | -1.1 / 8.3 | 69.0 |
| big:s2:w15:none:right | 5.75 | > 5 |  | 5.74 |  | 0.150 | 0.22 |  | 0.18 | -1.1 / 8.3 | 58.6 |
| big:s2:w15:crouch:left | 5.75 | > 5 |  | 5.74 |  | 0.047 | 0.15 |  | 0.00 | -1.5 / 2.8 | 21.1 |
| big:s2:w15:crouch:right | 5.75 | > 5 |  | 5.74 |  | 0.047 | 0.15 |  | 0.00 | -1.1 / 3.5 | 22.7 |
| big:s2:w15:compress:left | 5.75 | > 5 |  | 5.74 |  | 0.305 | 0.00 |  | 0.00 | -1.7 / 6.0 | 44.5 |
| big:s2:w15:compress:right | 5.75 | > 5 |  | 5.74 |  | 0.305 | 0.00 |  | 0.00 | -0.3 / 7.5 | 35.4 |
| big:s2:w15:snap:left | 5.75 | 2.87 | balance | 5.74 | 0.00 | 0.011 | 0.23 | 0.23 | 0.00 | -0.5 / 8.3 | 114.4 |
| big:s2:w15:snap:right | 5.75 | 3.60 | balance | 5.74 | 0.00 | 0.018 | 0.27 | 0.27 | 0.00 | -0.3 / 7.2 | 52.7 |
| big:s2:w16:hisway | 4.94 | 3.87 | wave | 2.59 | -0.05 | 0.000 | 0.13 | 0.13 |  |  |  |
| big:s2:w16:none:left | 4.94 | 3.42 | wave | 2.59 | -0.06 | 0.000 | 0.28 | 0.28 | 0.00 | 1.1 / 4.9 | 99.6 |
| big:s2:w16:none:right | 4.94 | 3.60 | wave | 2.59 | -0.06 | 0.000 | 0.38 | 0.38 | 0.00 | 3.1 / 5.1 | 65.3 |
| big:s2:w16:crouch:left | 4.94 | 3.52 | wave | 2.59 | -0.05 | 0.000 | 0.28 | 0.18 | 0.00 | 1.6 / 2.6 | 32.2 |
| big:s2:w16:crouch:right | 4.94 | 3.42 | wave | 2.59 | -0.06 | 0.193 | 0.30 | 0.17 | 0.00 | 0.3 / 2.5 | 53.9 |
| big:s2:w16:compress:left | 4.94 | 3.50 | wave | 2.59 | -0.05 | 0.035 | 0.12 | 0.12 | 0.00 | 1.9 / 1.8 | 35.1 |
| big:s2:w16:compress:right | 4.94 | 3.60 | wave | 2.59 | -0.05 | 0.028 | 0.12 | 0.12 | 0.00 | 2.9 / 3.0 | 60.0 |
| big:s2:w16:snap:left | 4.94 | 3.12 | wave | 2.59 | -0.04 | 0.000 | 0.27 | 0.15 | 0.00 | -0.9 / 4.3 | 99.9 |
| big:s2:w16:snap:right | 4.94 | 3.03 | wave | 2.59 | -0.04 | 0.000 | 0.12 | 0.12 | 0.00 | 0.6 / 14.8 | 87.9 |
| big:s3:w3:hisway | 5.07 | > 5 |  | 3.80 |  | 0.351 | 0.00 |  |  |  |  |
| big:s3:w3:none:left | 5.07 | 3.43 | whitewater | 3.80 | -0.25 | 0.000 | 0.13 | 0.13 | 0.00 | -2.4 / 7.2 | 50.5 |
| big:s3:w3:none:right | 5.07 | 2.98 | whitewater | 3.80 | -0.23 | 0.000 | 0.67 | 0.27 | 0.00 | 0.6 / 14.0 | 127.3 |
| big:s3:w3:crouch:left | 5.07 | > 5 |  | 3.80 |  | 0.242 | 0.10 |  | 0.00 | -1.3 / 8.7 | 35.9 |
| big:s3:w3:crouch:right | 5.07 | > 5 |  | 3.80 |  | 0.242 | 0.10 |  | 0.00 | 1.1 / 10.4 | 32.8 |
| big:s3:w3:compress:left | 5.07 | 4.45 | whitewater | 3.80 | -0.13 | 0.000 | 0.27 | 0.27 | 0.00 | -0.3 / 12.8 | 41.0 |
| big:s3:w3:compress:right | 5.07 | > 5 |  | 3.80 |  | 0.344 | 0.00 |  | 0.00 | 0.9 / 15.3 | 51.0 |
| big:s3:w3:snap:left | 5.07 | 2.92 | balance | 3.80 | -0.10 | 0.000 | 0.65 | 0.35 | 0.22 | -5.5 / 18.0 | 142.4 |
| big:s3:w3:snap:right | 5.07 | 2.87 | whitewater | 3.80 | -0.11 | 0.000 | 0.63 | 0.22 | 0.00 | 3.9 / 13.5 | 115.6 |
| big:s3:w6:hisway | 4.50 | > 5 |  | 4.30 |  | 0.395 | 0.00 |  |  |  |  |
| big:s3:w6:none:left | 4.50 | 2.82 | balance | 4.30 | 0.00 | 0.000 | 0.42 | 0.15 | 0.00 | -5.0 / 6.0 | 180.4 |
| big:s3:w6:none:right | 4.50 | 2.82 | balance | 4.30 | 0.00 | 0.000 | 0.28 | 0.05 | 0.00 | -0.4 / 10.6 | 167.4 |
| big:s3:w6:crouch:left | 4.50 | > 5 |  | 4.30 |  | 0.174 | 0.13 |  | 0.00 | -0.2 / 2.8 | 25.6 |
| big:s3:w6:crouch:right | 4.50 | > 5 |  | 4.30 |  | 0.174 | 0.13 |  | 0.00 | -0.0 / 4.1 | 17.0 |
| big:s3:w6:compress:left | 4.50 | > 5 |  | 4.30 |  | 0.395 | 0.00 |  | 0.00 | -3.6 / 7.5 | 49.3 |
| big:s3:w6:compress:right | 4.50 | > 5 |  | 4.30 |  | 0.395 | 0.00 |  | 0.00 | 1.1 / 5.6 | 37.3 |
| big:s3:w6:snap:left | 4.50 | 2.83 | balance | 4.30 | 0.00 | 0.000 | 0.23 | 0.17 | 0.00 | 1.9 / 11.9 | 151.3 |
| big:s3:w6:snap:right | 4.50 | 2.05 | balance | 4.30 | 0.00 | 0.057 | 0.10 | 0.10 | fell | -5.0 / 10.9 | 210.6 |
| big:s3:w7:hisway | 4.65 | > 5 |  | 4.92 |  | 0.362 | 0.00 |  |  |  |  |
| big:s3:w7:none:left | 4.65 | > 5 |  | 4.92 |  | 0.242 | 0.12 |  | 0.00 | 0.4 / 9.2 | 57.4 |
| big:s3:w7:none:right | 4.65 | > 5 |  | 4.92 |  | 0.163 | 0.25 |  | 0.13 | -2.0 / 8.6 | 77.0 |
| big:s3:w7:crouch:left | 4.65 | > 5 |  | 4.92 |  | 0.155 | 0.20 |  | 0.00 | -5.8 / 4.7 | 69.7 |
| big:s3:w7:crouch:right | 4.65 | > 5 |  | 4.92 |  | 0.155 | 0.17 |  | 0.00 | 1.3 / 3.0 | 39.8 |
| big:s3:w7:compress:left | 4.65 | > 5 |  | 4.92 |  | 0.348 | 0.00 |  | 0.00 | 0.8 / 4.1 | 53.3 |
| big:s3:w7:compress:right | 4.65 | > 5 |  | 4.92 |  | 0.339 | 0.00 |  | 0.00 | -3.2 / 7.9 | 74.2 |
| big:s3:w7:snap:left | 4.65 | 3.38 | balance | 4.92 | 0.00 | 0.051 | 0.37 | 0.20 | 0.00 | -0.9 / 4.7 | 154.4 |
| big:s3:w7:snap:right | 4.65 | 4.35 | balance | 4.92 | 0.00 | 0.000 | 0.58 | 0.13 | 0.00 | 2.0 / 10.8 | 80.0 |
| big:s3:w9:hisway | 6.09 | > 5 |  | 5.99 |  | 0.322 | 0.00 |  |  |  |  |
| big:s3:w9:none:left | 6.09 | > 5 |  | 5.99 |  | 0.280 | 0.12 |  | 0.00 | 0.3 / 9.6 | 70.6 |
| big:s3:w9:none:right | 6.09 | > 5 |  | 5.99 |  | 0.183 | 0.30 |  | 0.20 | -1.5 / 7.7 | 69.3 |
| big:s3:w9:crouch:left | 6.09 | > 5 |  | 5.99 |  | 0.056 | 0.20 |  | 0.00 | 0.4 / 1.8 | 35.3 |
| big:s3:w9:crouch:right | 6.09 | > 5 |  | 5.99 |  | 0.056 | 0.20 |  | 0.00 | -1.4 / 2.2 | 33.1 |
| big:s3:w9:compress:left | 6.09 | > 5 |  | 5.99 |  | 0.322 | 0.00 |  | 0.00 | -1.0 / 5.1 | 40.5 |
| big:s3:w9:compress:right | 6.09 | > 5 |  | 5.99 |  | 0.322 | 0.00 |  | 0.00 | 0.7 / 7.4 | 79.0 |
| big:s3:w9:snap:left | 6.09 | 3.55 | balance | 5.99 | 0.00 | 0.083 | 0.05 | 0.05 | 0.00 | 0.8 / 4.2 | 48.2 |
| big:s3:w9:snap:right | 6.09 | 4.32 | balance | 5.99 | 0.00 | 0.021 | 0.52 | 0.25 | 0.00 | 0.4 / 9.1 | 93.3 |
| big:s3:w10:hisway | 3.23 | 1.28 | wave | 0.87 | -0.36 | 0.046 | 0.12 | 0.12 |  |  |  |
| big:s3:w10:none:left | 3.23 | 1.77 | wave | 0.87 | -0.38 | 0.000 | 0.37 | 0.37 | fell | 6.5 / — | 162.4 |
| big:s3:w10:none:right | 3.23 | 1.77 | wave | 0.87 | -0.38 | 0.000 | 0.37 | 0.37 | fell | -6.5 / — | 31.2 |
| big:s3:w10:crouch:left | 3.23 | 1.43 | wave | 0.87 | -0.37 | 0.000 | 0.15 | 0.15 | fell | — / — | 19.9 |
| big:s3:w10:crouch:right | 3.23 | 1.43 | wave | 0.87 | -0.37 | 0.000 | 0.15 | 0.15 | fell | — / — | 31.1 |
| big:s3:w10:compress:left | 3.23 | 1.53 | wave | 0.87 | -0.37 | 0.039 | 0.27 | 0.27 | fell | -1.8 / — | 11.6 |
| big:s3:w10:compress:right | 3.23 | 1.53 | wave | 0.87 | -0.37 | 0.039 | 0.27 | 0.27 | fell | 1.8 / — | 71.3 |
| big:s3:w10:snap:left | 3.23 | 1.02 | wave | 0.87 | -0.37 | 0.002 | 0.12 | 0.12 | fell | — / — | 8.3 |
| big:s3:w10:snap:right | 3.23 | 1.02 | wave | 0.87 | -0.37 | 0.002 | 0.12 | 0.12 | fell | — / — | -8.8 |
| big:s3:w13:hisway | 5.30 | > 5 |  | 5.95 |  | 0.325 | 0.00 |  |  |  |  |
| big:s3:w13:none:left | 5.30 | 2.95 | balance | 5.95 | 0.00 | 0.062 | 0.47 | 0.03 | 0.13 | -1.4 / 7.6 | 106.8 |
| big:s3:w13:none:right | 5.30 | 2.92 | balance | 5.95 | 0.00 | 0.027 | 0.43 | 0.03 | 0.17 | -0.2 / 11.2 | 123.0 |
| big:s3:w13:crouch:left | 5.30 | > 5 |  | 5.95 |  | 0.000 | 0.22 |  | 0.00 | -1.6 / 4.4 | 48.8 |
| big:s3:w13:crouch:right | 5.30 | > 5 |  | 5.95 |  | 0.000 | 0.53 |  | 0.00 | -0.4 / 4.9 | 54.3 |
| big:s3:w13:compress:left | 5.30 | 2.92 | balance | 5.95 | 0.00 | 0.021 | 0.27 | 0.03 | 0.00 | 0.6 / 7.5 | 61.2 |
| big:s3:w13:compress:right | 5.30 | > 5 |  | 5.95 |  | 0.325 | 0.00 |  | 0.00 | -0.0 / 4.3 | 44.5 |
| big:s3:w13:snap:left | 5.30 | 4.10 | balance | 5.95 | 0.00 | 0.000 | 0.63 | 0.30 | 0.00 | -0.5 / 8.6 | 99.6 |
| big:s3:w13:snap:right | 5.30 | 4.30 | balance | 5.95 | 0.00 | 0.055 | 0.62 | 0.22 | 0.00 | 0.3 / 6.5 | 91.3 |

## Against the baseline (full, build `&cueLater=on&plantFloor=6&legTwist=braced`, 2026-12-02T10:50:35.084Z)

**This run's build is `&cueLater=on&plantFloor=6&legTwist=braced&entryPace=compress`, not the baseline's.**

| group | balance falls (now / baseline) | wave | whitewater | lasted 5 s |
| --- | --- | --- | --- | --- |
| tw-catch | 11 / 11 | 0 / 0 | 0 / 0 | 2 / 2 |
| tw-ride | 13 / 13 | 0 / 0 | 0 / 0 | 0 / 0 |
| med | 16 / 16 | 14 / 14 | 3 / 3 | 6 / 6 |
| big | 51 / 52 | 54 / 54 | 4 / 3 | 53 / 53 |

**Regressions: 16.**
- FAIL big:s1:w5:compress:left: falls sooner, +1.98 s against +2.25 s (balance)
- FAIL big:s1:w6:compress:left: lasted 5 s in the baseline, now falls at +4.22 s (balance)
- FAIL big:s1:w9:compress:left: lowest reserve 0.000, baseline 0.104 (−0.104)
- FAIL big:s1:w11:compress:left: lasted 5 s in the baseline, now falls at +5.00 s (balance)
- FAIL big:s1:w11:compress:left: lowest reserve 0.000, baseline 0.337 (−0.337)
- FAIL big:s1:w11:compress:right: lowest reserve 0.129, baseline 0.337 (−0.208)
- FAIL big:s2:w6:compress:left: lasted 5 s in the baseline, now falls at +4.60 s (balance)
- FAIL big:s2:w6:compress:left: lowest reserve 0.000, baseline 0.365 (−0.365)
- FAIL big:s2:w6:compress:right: lowest reserve 0.241, baseline 0.365 (−0.124)
- FAIL big:s2:w10:compress:left: falls sooner, +2.53 s against +3.77 s (balance)
- FAIL big:s3:w3:compress:left: lasted 5 s in the baseline, now falls at +4.45 s (whitewater)
- FAIL big:s3:w3:compress:left: lowest reserve 0.000, baseline 0.351 (−0.351)
- FAIL big:s3:w13:compress:left: lasted 5 s in the baseline, now falls at +2.92 s (balance)
- FAIL big:s3:w13:compress:left: lowest reserve 0.021, baseline 0.325 (−0.304)
- FAIL tw-catch:compress:right: falls sooner, +3.57 s against +4.28 s (balance)
- FAIL tw-ride:compress:right: falls sooner, +3.58 s against +4.82 s (balance)

**Improvements: 11** (not written into the baseline without `--update-baseline`).
- big:s1:w5:compress:right: lowest reserve 0.284, baseline 0.163
- big:s1:w5:compress:right: fell at +2.23 s in the baseline, now lasts 5 s
- big:s1:w9:compress:right: lowest reserve 0.148, baseline 0.027
- big:s1:w9:compress:right: fell at +2.13 s in the baseline, now lasts 5 s
- big:s2:w10:compress:right: lowest reserve 0.313, baseline 0.050
- big:s2:w10:compress:right: fell at +2.70 s in the baseline, now lasts 5 s
- big:s3:w6:compress:left: lowest reserve 0.395, baseline 0.000
- big:s3:w6:compress:left: fell at +2.55 s in the baseline, now lasts 5 s
- big:s3:w13:compress:right: lowest reserve 0.325, baseline 0.000
- big:s3:w13:compress:right: fell at +4.57 s in the baseline, now lasts 5 s
- tw-ride:compress:left: falls later, +4.53 s against +1.62 s
