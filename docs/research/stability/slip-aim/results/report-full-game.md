# Stability full: build `&cueLater=on&plantFloor=6&slipAim=game`

227 rides from 33 processes, 65.2 min with 2 at once. Times are seconds after the first standing frame; reserve is `balanceReserve` (red below 0.3); vW is the speed through the water, horizontal, m/s.

### The test wave, lying down (`testWave=catch`)

13 rides; 2 lasted 5 s; 11 fell (balance 11, wave 0, whitewater 0), 6 within 3 s.

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tw-catch:none:straight | 5.21 | 4.80 | balance | 6.06 | 0.00 | 0.000 | 0.18 | 0.18 |  |  |  |
| tw-catch:none:left | 5.21 | 2.57 | balance | 6.06 | 0.00 | 0.000 | 0.65 | 0.13 | 0.17 | -0.2 / 36.5 | 185.3 |
| tw-catch:none:right | 5.21 | 2.58 | balance | 6.06 | 0.00 | 0.000 | 0.60 | 0.13 | 0.17 | 0.1 / 34.8 | 184.2 |
| tw-catch:crouch:straight | 5.21 | 4.18 | balance | 6.06 | 0.00 | 0.038 | 0.32 | 0.00 |  |  |  |
| tw-catch:crouch:left | 5.21 | 1.83 | balance | 6.06 | 0.00 | 0.000 | 0.50 | 0.20 | fell | -5.3 / — | 275.6 |
| tw-catch:crouch:right | 5.21 | 2.95 | balance | 6.06 | 0.00 | 0.044 | 0.38 | 0.08 | 0.00 | 0.1 / 15.1 | 114.1 |
| tw-catch:compress:straight | 5.21 | > 5 |  | 6.06 |  | 0.000 | 0.48 |  |  |  |  |
| tw-catch:compress:left | 5.21 | 3.30 | balance | 6.06 | 0.00 | 0.010 | 0.18 | 0.12 | 0.00 | 0.3 / 21.2 | 119.4 |
| tw-catch:compress:right | 5.21 | 3.47 | balance | 6.06 | 0.00 | 0.000 | 0.55 | 0.12 | 0.00 | -3.8 / 11.2 | 166.4 |
| tw-catch:snap:straight | 5.21 | 3.67 | balance | 6.06 | 0.00 | 0.000 | 0.12 | 0.12 |  |  |  |
| tw-catch:snap:left | 5.21 | 2.17 | balance | 6.06 | 0.00 | 0.000 | 0.27 | 0.15 | 0.00 | 11.2 / 23.2 | 238.0 |
| tw-catch:snap:right | 5.21 | 2.35 | balance | 6.06 | 0.00 | 0.152 | 0.13 | 0.13 | 0.00 | 1.7 / 2.2 | 118.1 |
| tw-catch:hisway | 5.21 | > 5 |  | 6.06 |  | 0.000 | 0.48 |  |  |  |  |

### The test wave, standing (`testWave=ride`)

13 rides; 0 lasted 5 s; 13 fell (balance 13, wave 0, whitewater 0).

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tw-ride:none:straight | 7.53 | 2.48 | balance | — | 0.00 | 0.000 | 0.40 | 0.23 |  |  |  |
| tw-ride:none:left | 7.53 | 4.27 | balance | — | 0.00 | 0.000 | 0.85 | 0.35 | 0.10 | -14.5 / -0.1 | 40.2 |
| tw-ride:none:right | 7.53 | 2.32 | balance | — | 0.00 | 0.003 | 0.52 | 0.25 | 0.00 | 7.4 / 27.3 | 255.4 |
| tw-ride:crouch:straight | 7.53 | 4.50 | balance | — | 0.00 | 0.000 | 0.38 | 0.15 |  |  |  |
| tw-ride:crouch:left | 7.53 | 1.67 | balance | — | 0.00 | 0.000 | 0.23 | 0.08 | fell | -4.3 / — | 110.7 |
| tw-ride:crouch:right | 7.53 | 3.35 | balance | — | 0.00 | 0.000 | 0.70 | 0.33 | 0.07 | 0.7 / 38.2 | 217.6 |
| tw-ride:compress:straight | 7.53 | 4.82 | balance | — | 0.00 | 0.000 | 0.62 | 0.00 |  |  |  |
| tw-ride:compress:left | 7.53 | 1.82 | balance | — | 0.00 | 0.000 | 0.37 | 0.22 | fell | 0.0 / — | 129.2 |
| tw-ride:compress:right | 7.53 | 1.48 | balance | — | 0.00 | 0.000 | 0.27 | 0.12 | fell | — / — | 50.8 |
| tw-ride:snap:straight | 7.53 | 1.35 | balance | — | 0.00 | 0.000 | 0.47 | 0.25 |  |  |  |
| tw-ride:snap:left | 7.53 | 1.37 | balance | — | 0.00 | 0.000 | 0.42 | 0.20 | fell | — / — | 13.7 |
| tw-ride:snap:right | 7.53 | 1.25 | balance | — | 0.00 | 0.000 | 0.30 | 0.08 | fell | — / — | 30.1 |
| tw-ride:hisway | 7.53 | 4.82 | balance | — | 0.00 | 0.000 | 0.62 | 0.00 |  |  |  |

### Canyon B Medium, organic seeds 1–3

39 rides; 8 lasted 5 s; 31 fell (balance 14, wave 14, whitewater 3), 24 within 3 s.

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| med:s1:w6:hisway | 4.90 | > 5 |  | 6.21 |  | 0.000 | 0.42 |  |  |  |  |
| med:s1:w6:none:left | 4.90 | 2.63 | balance | 6.21 | 0.00 | 0.000 | 0.73 | 0.17 | 0.22 | 0.2 / 30.1 | 168.0 |
| med:s1:w6:none:right | 4.90 | 2.70 | balance | 6.21 | 0.00 | 0.000 | 0.67 | 0.15 | 0.23 | 1.1 / 29.4 | 179.5 |
| med:s1:w8:hisway | 3.76 | 1.13 | wave | 0.97 | -0.10 | 0.000 | 0.35 | 0.35 |  |  |  |
| med:s1:w8:none:left | 3.76 | 0.90 | wave | 0.97 | -0.10 | 0.000 | 0.22 | 0.22 | fell | — / — | — |
| med:s1:w8:none:right | 3.76 | 0.90 | wave | 0.97 | -0.10 | 0.000 | 0.22 | 0.22 | fell | — / — | — |
| med:s1:w10:hisway | 4.47 | > 5 |  | 5.07 |  | 0.377 | 0.00 |  |  |  |  |
| med:s1:w10:none:left | 4.47 | 3.02 | balance | 5.07 | -0.01 | 0.003 | 0.40 | 0.10 | 0.13 | 1.0 / 27.0 | 138.5 |
| med:s1:w10:none:right | 4.47 | 3.97 | balance | 5.07 | -0.02 | 0.000 | 0.62 | 0.37 | 0.05 | -0.8 / 21.5 | 108.4 |
| med:s2:w1:hisway | 4.83 | 3.63 | wave | 1.95 | -0.09 | 0.000 | 0.28 | 0.28 |  |  |  |
| med:s2:w1:none:left | 4.83 | 2.60 | wave | 1.95 | -0.10 | 0.000 | 0.17 | 0.08 | 0.00 | 4.9 / 18.9 | 155.2 |
| med:s2:w1:none:right | 4.83 | 2.55 | wave | 1.95 | -0.10 | 0.033 | 0.12 | 0.08 | 0.00 | 3.7 / 17.4 | 158.0 |
| med:s2:w2:hisway | 6.20 | > 5 |  | 6.51 |  | 0.149 | 0.05 |  |  |  |  |
| med:s2:w2:none:left | 6.20 | 2.48 | balance | 6.51 | 0.00 | 0.000 | 0.57 | 0.10 | 0.28 | 0.4 / 27.6 | 190.9 |
| med:s2:w2:none:right | 6.20 | 2.37 | balance | 6.51 | 0.00 | 0.000 | 0.55 | 0.05 | 0.22 | 0.8 / 27.2 | 229.4 |
| med:s2:w5:hisway | 4.10 | 2.68 | whitewater | 3.92 | -0.12 | 0.031 | 0.12 | 0.12 |  |  |  |
| med:s2:w5:none:left | 4.10 | 2.40 | balance | 3.92 | -0.09 | 0.000 | 0.37 | 0.37 | 0.00 | -14.3 / -6.7 | 61.5 |
| med:s2:w5:none:right | 4.10 | 2.27 | balance | 3.92 | -0.04 | 0.000 | 0.48 | 0.48 | fell | 4.9 / 7.7 | 53.8 |
| med:s2:w6:hisway | 5.21 | > 5 |  | 4.05 |  | 0.000 | 0.37 |  |  |  |  |
| med:s2:w6:none:left | 5.21 | 3.25 | whitewater | 4.05 | -0.14 | 0.000 | 0.72 | 0.33 | 0.00 | 1.1 / 7.3 | 182.9 |
| med:s2:w6:none:right | 5.21 | 4.03 | whitewater | 4.05 | -0.15 | 0.000 | 0.55 | 0.42 | 0.00 | 3.4 / 13.5 | 99.8 |
| med:s2:w10:hisway | 4.32 | 0.95 | wave | 0.92 | -0.36 | 0.030 | 0.10 | 0.08 |  |  |  |
| med:s2:w10:none:left | 4.32 | 0.72 | wave | 0.92 | -0.25 | 0.000 | 0.17 | 0.17 | fell | — / — | — |
| med:s2:w10:none:right | 4.32 | 0.72 | wave | 0.92 | -0.25 | 0.000 | 0.17 | 0.17 | fell | — / — | — |
| med:s2:w11:hisway | 6.23 | > 5 |  | 6.72 |  | 0.000 | 0.48 |  |  |  |  |
| med:s2:w11:none:left | 6.23 | 2.30 | balance | 6.72 | 0.00 | 0.020 | 0.48 | 0.05 | 0.17 | -0.4 / 32.1 | 197.8 |
| med:s2:w11:none:right | 6.23 | 2.30 | balance | 6.72 | 0.00 | 0.000 | 0.47 | 0.07 | 0.15 | -0.1 / 32.6 | 204.7 |
| med:s3:w5:hisway | 5.48 | > 5 |  | — |  | 0.000 | 0.45 |  |  |  |  |
| med:s3:w5:none:left | 5.48 | 2.27 | wave | — | 0.00 | 0.000 | 0.52 | 0.07 | 0.12 | 0.8 / 36.6 | 216.7 |
| med:s3:w5:none:right | 5.48 | 2.37 | wave | — | 0.00 | 0.000 | 0.57 | 0.10 | 0.15 | 0.5 / 37.7 | 217.1 |
| med:s3:w6:hisway | 4.36 | > 5 |  | 4.68 |  | 0.443 | 0.00 |  |  |  |  |
| med:s3:w6:none:left | 4.36 | 2.97 | balance | 4.68 | 0.00 | 0.000 | 0.75 | 0.37 | 0.25 | -3.4 / 25.5 | 173.5 |
| med:s3:w6:none:right | 4.36 | 2.67 | balance | 4.68 | 0.00 | 0.000 | 0.63 | 0.15 | 0.35 | -3.1 / 23.1 | 170.6 |
| med:s3:w9:hisway | 4.34 | 0.92 | wave | 2.91 | -0.16 | 0.000 | 0.15 | 0.15 |  |  |  |
| med:s3:w9:none:left | 4.34 | 0.92 | wave | 2.91 | -0.16 | 0.000 | 0.18 | 0.18 | fell | — / — | — |
| med:s3:w9:none:right | 4.34 | 0.92 | wave | 2.91 | -0.16 | 0.000 | 0.18 | 0.18 | fell | — / — | — |
| med:s3:w12:hisway | 4.45 | > 5 |  | 5.33 |  | 0.363 | 0.00 |  |  |  |  |
| med:s3:w12:none:left | 4.45 | 3.22 | balance | 5.33 | 0.00 | 0.000 | 0.63 | 0.28 | 0.28 | -1.0 / 19.5 | 134.1 |
| med:s3:w12:none:right | 4.45 | 3.20 | balance | 5.33 | 0.00 | 0.000 | 0.47 | 0.10 | 0.27 | -1.4 / 23.4 | 133.1 |

### Canyon B at the Big swell (Hs 2.4 m, Tp 14 s), organic seeds 1–3

162 rides; 22 lasted 5 s; 140 fell (balance 82, wave 54, whitewater 4), 124 within 3 s.

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| big:s1:w5:hisway | 5.86 | > 5 |  | 7.13 |  | 0.391 | 0.00 |  |  |  |  |
| big:s1:w5:none:left | 5.86 | 1.82 | balance | 7.13 | 0.00 | 0.000 | 0.40 | 0.25 | fell | -1.3 / — | 91.8 |
| big:s1:w5:none:right | 5.86 | 1.90 | balance | 7.13 | 0.00 | 0.000 | 0.43 | 0.22 | fell | 2.6 / — | 92.5 |
| big:s1:w5:crouch:left | 5.86 | 1.97 | balance | 7.13 | 0.00 | 0.068 | 0.25 | 0.03 | fell | -3.4 / — | 75.7 |
| big:s1:w5:crouch:right | 5.86 | 1.80 | balance | 7.13 | 0.00 | 0.076 | 0.25 | 0.03 | fell | 2.2 / — | 76.8 |
| big:s1:w5:compress:left | 5.86 | 1.52 | balance | 7.13 | 0.00 | 0.000 | 0.07 | 0.07 | fell | -12.6 / — | 81.8 |
| big:s1:w5:compress:right | 5.86 | 1.93 | balance | 7.13 | 0.00 | 0.000 | 0.45 | 0.12 | fell | 6.8 / — | 123.4 |
| big:s1:w5:snap:left | 5.86 | 2.03 | balance | 7.13 | 0.00 | 0.123 | 0.20 | 0.23 | fell | -6.7 / 9.6 | 87.3 |
| big:s1:w5:snap:right | 5.86 | 1.87 | balance | 7.13 | 0.00 | 0.087 | 0.35 | 0.22 | fell | 0.3 / — | 108.0 |
| big:s1:w6:hisway | 5.13 | 4.70 | balance | 6.15 | 0.00 | 0.000 | 0.15 | 0.15 |  |  |  |
| big:s1:w6:none:left | 5.13 | 2.28 | balance | 6.15 | 0.00 | 0.000 | 0.60 | 0.35 | 0.23 | 0.4 / 23.9 | 243.1 |
| big:s1:w6:none:right | 5.13 | 2.37 | balance | 6.15 | 0.00 | 0.000 | 0.63 | 0.28 | 0.00 | 0.2 / 19.3 | 278.0 |
| big:s1:w6:crouch:left | 5.13 | > 5 |  | 6.15 |  | 0.076 | 0.45 |  | 0.00 | -1.0 / 14.1 | 71.5 |
| big:s1:w6:crouch:right | 5.13 | 2.40 | balance | 6.15 | 0.00 | 0.000 | 0.52 | 0.03 | 0.13 | 1.4 / 16.7 | 144.3 |
| big:s1:w6:compress:left | 5.13 | 2.70 | balance | 6.15 | 0.00 | 0.000 | 0.48 | 0.02 | 0.18 | 1.8 / 17.2 | 283.3 |
| big:s1:w6:compress:right | 5.13 | 2.85 | balance | 6.15 | 0.00 | 0.000 | 0.72 | 0.07 | 0.18 | 0.9 / 17.0 | 237.0 |
| big:s1:w6:snap:left | 5.13 | 2.15 | balance | 6.15 | 0.00 | 0.000 | 0.27 | 0.10 | 0.00 | 3.2 / 8.3 | 83.7 |
| big:s1:w6:snap:right | 5.13 | 2.00 | balance | 6.15 | 0.00 | 0.000 | 0.37 | 0.03 | fell | 4.8 / — | 117.6 |
| big:s1:w8:hisway | 3.96 | 1.75 | wave | 3.07 | 0.00 | 0.019 | 0.38 | 0.38 |  |  |  |
| big:s1:w8:none:left | 3.96 | 1.70 | wave | 3.07 | 0.00 | 0.000 | 0.13 | 0.13 | fell | -3.0 / — | 68.9 |
| big:s1:w8:none:right | 3.96 | 1.70 | wave | 3.07 | 0.00 | 0.000 | 0.13 | 0.13 | fell | 3.0 / — | -1.9 |
| big:s1:w8:crouch:left | 3.96 | 1.82 | wave | 3.07 | 0.00 | 0.000 | 0.17 | 0.18 | fell | -13.3 / — | 61.9 |
| big:s1:w8:crouch:right | 3.96 | 1.82 | wave | 3.07 | 0.00 | 0.000 | 0.17 | 0.18 | fell | 13.3 / — | 82.8 |
| big:s1:w8:compress:left | 3.96 | 1.72 | wave | 3.07 | 0.00 | 0.021 | 0.35 | 0.35 | fell | -5.9 / — | 13.6 |
| big:s1:w8:compress:right | 3.96 | 1.72 | wave | 3.07 | 0.00 | 0.021 | 0.35 | 0.35 | fell | 5.9 / — | 205.0 |
| big:s1:w8:snap:left | 3.96 | 1.90 | wave | 3.07 | 0.00 | 0.000 | 0.17 | 0.00 | fell | 1.0 / — | 146.3 |
| big:s1:w8:snap:right | 3.96 | 1.60 | wave | 3.07 | 0.00 | 0.112 | 0.27 | 0.27 | fell | -10.7 / — | 30.3 |
| big:s1:w9:hisway | 6.39 | > 5 |  | 7.32 |  | 0.251 | 0.07 |  |  |  |  |
| big:s1:w9:none:left | 6.39 | 2.22 | balance | 7.32 | 0.00 | 0.000 | 0.73 | 0.62 | 0.12 | -0.2 / 28.7 | 192.8 |
| big:s1:w9:none:right | 6.39 | 2.18 | balance | 7.32 | 0.00 | 0.000 | 0.65 | 0.43 | 0.08 | 0.9 / 22.4 | 125.4 |
| big:s1:w9:crouch:left | 6.39 | 2.27 | balance | 7.32 | 0.00 | 0.000 | 0.55 | 0.07 | 0.07 | -4.6 / 15.7 | 170.5 |
| big:s1:w9:crouch:right | 6.39 | 1.95 | balance | 7.32 | 0.00 | 0.000 | 0.38 | 0.17 | fell | 2.4 / — | 204.5 |
| big:s1:w9:compress:left | 6.39 | 1.55 | balance | 7.32 | 0.00 | 0.000 | 0.07 | 0.07 | fell | -10.4 / — | 77.0 |
| big:s1:w9:compress:right | 6.39 | 1.98 | balance | 7.32 | 0.00 | 0.000 | 0.28 | 0.20 | fell | 6.3 / — | 168.7 |
| big:s1:w9:snap:left | 6.39 | 2.28 | balance | 7.32 | 0.00 | 0.000 | 0.52 | 0.52 | fell | -5.0 / 24.0 | 157.2 |
| big:s1:w9:snap:right | 6.39 | 2.15 | balance | 7.32 | 0.00 | 0.000 | 0.42 | 0.42 | fell | -0.5 / 32.7 | 149.3 |
| big:s1:w11:hisway | 5.85 | > 5 |  | 6.90 |  | 0.330 | 0.00 |  |  |  |  |
| big:s1:w11:none:left | 5.85 | 2.28 | balance | 6.90 | 0.00 | 0.000 | 0.52 | 0.20 | 0.00 | 1.6 / 21.0 | 315.5 |
| big:s1:w11:none:right | 5.85 | 2.30 | balance | 6.90 | 0.00 | 0.000 | 0.53 | 0.22 | 0.00 | 1.8 / 21.1 | 303.1 |
| big:s1:w11:crouch:left | 5.85 | 4.32 | balance | 6.90 | 0.00 | 0.011 | 0.83 | 0.00 | 0.05 | 0.8 / 16.8 | 87.3 |
| big:s1:w11:crouch:right | 5.85 | 4.08 | balance | 6.90 | 0.00 | 0.008 | 0.82 | 0.00 | 0.05 | 1.2 / 17.3 | 94.5 |
| big:s1:w11:compress:left | 5.85 | 2.23 | balance | 6.90 | 0.00 | 0.000 | 0.27 | 0.03 | 0.10 | -0.9 / 15.6 | 348.9 |
| big:s1:w11:compress:right | 5.85 | 1.92 | balance | 6.90 | 0.00 | 0.060 | 0.15 | 0.07 | fell | 3.1 / — | 87.4 |
| big:s1:w11:snap:left | 5.85 | 1.93 | balance | 6.90 | 0.00 | 0.009 | 0.42 | 0.03 | fell | 6.8 / — | 133.8 |
| big:s1:w11:snap:right | 5.85 | 2.03 | balance | 6.90 | 0.00 | 0.023 | 0.12 | 0.12 | fell | 3.1 / 2.1 | 40.9 |
| big:s1:w13:hisway | 4.04 | 1.63 | wave | 3.38 | 0.00 | 0.000 | 0.32 | 0.32 |  |  |  |
| big:s1:w13:none:left | 4.04 | 1.52 | wave | 3.38 | 0.00 | 0.000 | 0.33 | 0.33 | fell | -0.9 / — | 22.1 |
| big:s1:w13:none:right | 4.04 | 1.52 | wave | 3.38 | 0.00 | 0.000 | 0.33 | 0.33 | fell | 0.9 / — | 64.0 |
| big:s1:w13:crouch:left | 4.04 | 1.57 | wave | 3.38 | 0.00 | 0.043 | 0.20 | 0.20 | fell | 9.4 / — | 25.6 |
| big:s1:w13:crouch:right | 4.04 | 1.60 | wave | 3.38 | 0.00 | 0.022 | 0.23 | 0.23 | fell | -8.8 / — | 61.9 |
| big:s1:w13:compress:left | 4.04 | 1.45 | wave | 3.38 | 0.00 | 0.000 | 0.17 | 0.17 | fell | — / — | 56.8 |
| big:s1:w13:compress:right | 4.04 | 1.50 | wave | 3.38 | 0.00 | 0.000 | 0.20 | 0.20 | fell | — / — | 60.1 |
| big:s1:w13:snap:left | 4.04 | 1.63 | wave | 3.38 | 0.00 | 0.000 | 0.33 | 0.33 | fell | 0.3 / — | 157.9 |
| big:s1:w13:snap:right | 4.04 | 1.62 | wave | 3.38 | 0.00 | 0.000 | 0.33 | 0.33 | fell | 13.8 / — | 191.1 |
| big:s2:w5:hisway | 3.78 | 1.50 | wave | — | -0.20 | 0.000 | 0.25 | 0.25 |  |  |  |
| big:s2:w5:none:left | 3.78 | 1.48 | wave | — | -0.19 | 0.000 | 0.50 | 0.50 | fell | — / — | 44.4 |
| big:s2:w5:none:right | 3.78 | 1.48 | wave | — | -0.19 | 0.000 | 0.50 | 0.50 | fell | — / — | 29.3 |
| big:s2:w5:crouch:left | 3.78 | 1.35 | wave | — | -0.20 | 0.074 | 0.03 | 0.03 | fell | — / — | -36.5 |
| big:s2:w5:crouch:right | 3.78 | 1.35 | wave | — | -0.20 | 0.074 | 0.03 | 0.03 | fell | — / — | 79.0 |
| big:s2:w5:compress:left | 3.78 | 1.60 | wave | — | -0.19 | 0.000 | 0.43 | 0.43 | fell | -7.4 / — | 51.0 |
| big:s2:w5:compress:right | 3.78 | 1.60 | wave | — | -0.19 | 0.000 | 0.43 | 0.43 | fell | 7.4 / — | 49.9 |
| big:s2:w5:snap:left | 3.78 | 1.25 | wave | — | -0.19 | 0.000 | 0.30 | 0.30 | fell | — / — | 42.2 |
| big:s2:w5:snap:right | 3.78 | 1.25 | wave | — | -0.19 | 0.000 | 0.30 | 0.30 | fell | — / — | 28.3 |
| big:s2:w6:hisway | 5.66 | > 5 |  | 6.42 |  | 0.365 | 0.00 |  |  |  |  |
| big:s2:w6:none:left | 5.66 | 2.25 | balance | 6.42 | 0.00 | 0.000 | 0.63 | 0.52 | 0.22 | 1.9 / 19.5 | 393.9 |
| big:s2:w6:none:right | 5.66 | 2.23 | balance | 6.42 | 0.00 | 0.000 | 0.58 | 0.22 | 0.00 | 1.1 / 19.8 | 367.6 |
| big:s2:w6:crouch:left | 5.66 | > 5 |  | 6.42 |  | 0.000 | 0.60 |  | 0.05 | -0.9 / 12.9 | 99.7 |
| big:s2:w6:crouch:right | 5.66 | > 5 |  | 6.42 |  | 0.000 | 0.58 |  | 0.10 | 2.0 / 12.7 | 104.5 |
| big:s2:w6:compress:left | 5.66 | 2.48 | balance | 6.42 | 0.00 | 0.000 | 0.43 | 0.17 | 0.17 | 1.2 / 15.0 | 350.5 |
| big:s2:w6:compress:right | 5.66 | > 5 |  | 6.42 |  | 0.004 | 0.58 |  | 0.17 | 1.2 / 15.8 | 133.5 |
| big:s2:w6:snap:left | 5.66 | 1.90 | balance | 6.42 | 0.00 | 0.000 | 0.32 | 0.33 | fell | 5.7 / — | 98.9 |
| big:s2:w6:snap:right | 5.66 | 2.08 | balance | 6.42 | 0.00 | 0.079 | 0.10 | 0.10 | fell | -0.2 / 2.4 | 63.8 |
| big:s2:w10:hisway | 5.75 | > 5 |  | 6.08 |  | 0.283 | 0.03 |  |  |  |  |
| big:s2:w10:none:left | 5.75 | 2.08 | balance | 6.08 | 0.00 | 0.000 | 0.62 | 0.43 | fell | 0.4 / 21.1 | 217.3 |
| big:s2:w10:none:right | 5.75 | 2.08 | balance | 6.08 | 0.00 | 0.000 | 0.60 | 0.50 | fell | -1.0 / 25.4 | 176.3 |
| big:s2:w10:crouch:left | 5.75 | 1.55 | balance | 6.08 | 0.00 | 0.000 | 0.28 | 0.05 | fell | -11.6 / — | 62.1 |
| big:s2:w10:crouch:right | 5.75 | 2.20 | balance | 6.08 | 0.00 | 0.000 | 0.45 | 0.02 | 0.12 | 1.9 / 9.4 | 113.0 |
| big:s2:w10:compress:left | 5.75 | 1.58 | balance | 6.08 | 0.00 | 0.000 | 0.05 | 0.05 | fell | -3.5 / — | 110.7 |
| big:s2:w10:compress:right | 5.75 | 1.97 | balance | 6.08 | 0.00 | 0.035 | 0.25 | 0.05 | fell | -1.6 / — | 125.2 |
| big:s2:w10:snap:left | 5.75 | 1.97 | balance | 6.08 | 0.00 | 0.000 | 0.17 | 0.17 | fell | 0.5 / — | 45.8 |
| big:s2:w10:snap:right | 5.75 | 1.90 | balance | 6.08 | 0.00 | 0.005 | 0.23 | 0.18 | fell | 4.3 / — | 110.8 |
| big:s2:w12:hisway | 5.66 | 2.12 | wave | 3.27 | -0.38 | 0.005 | 0.20 | 0.20 |  |  |  |
| big:s2:w12:none:left | 5.66 | 0.93 | wave | 3.27 | -0.13 | 0.000 | 0.35 | 0.35 | fell | — / — | — |
| big:s2:w12:none:right | 5.66 | 0.93 | wave | 3.27 | -0.13 | 0.000 | 0.35 | 0.35 | fell | — / — | — |
| big:s2:w12:crouch:left | 5.66 | 2.82 | wave | 3.27 | -0.36 | 0.128 | 0.42 | 0.25 | 0.00 | -0.8 / -1.3 | 87.7 |
| big:s2:w12:crouch:right | 5.66 | 2.78 | wave | 3.27 | -0.35 | 0.041 | 0.55 | 0.38 | 0.00 | 1.5 / 14.8 | 110.6 |
| big:s2:w12:compress:left | 5.66 | 2.83 | wave | 3.27 | -0.38 | 0.051 | 0.07 | 0.07 | 0.00 | -3.3 / 5.0 | 98.2 |
| big:s2:w12:compress:right | 5.66 | 2.97 | wave | 3.27 | -0.37 | 0.022 | 0.13 | 0.13 | 0.00 | 3.4 / 15.9 | 62.1 |
| big:s2:w12:snap:left | 5.66 | 2.58 | wave | 3.27 | -0.28 | 0.000 | 0.32 | 0.32 | 0.00 | -2.3 / 15.6 | 96.1 |
| big:s2:w12:snap:right | 5.66 | 2.52 | wave | 3.27 | -0.28 | 0.000 | 0.28 | 0.28 | 0.00 | 1.0 / 18.6 | 76.5 |
| big:s2:w15:hisway | 5.75 | > 5 |  | 5.74 |  | 0.305 | 0.00 |  |  |  |  |
| big:s2:w15:none:left | 5.75 | 2.27 | balance | 5.74 | 0.00 | 0.000 | 0.67 | 0.32 | 0.22 | 0.5 / 19.7 | 290.9 |
| big:s2:w15:none:right | 5.75 | 2.25 | balance | 5.74 | 0.00 | 0.000 | 0.68 | 0.62 | fell | 0.4 / 21.4 | 313.5 |
| big:s2:w15:crouch:left | 5.75 | > 5 |  | 5.74 |  | 0.047 | 0.50 |  | 0.00 | -2.5 / 5.1 | 128.5 |
| big:s2:w15:crouch:right | 5.75 | 1.65 | balance | 5.74 | 0.00 | 0.047 | 0.32 | 0.17 | fell | -9.6 / — | 98.2 |
| big:s2:w15:compress:left | 5.75 | > 5 |  | 5.74 |  | 0.032 | 0.42 |  | 0.00 | -4.2 / 7.8 | 99.2 |
| big:s2:w15:compress:right | 5.75 | 1.67 | balance | 5.74 | 0.00 | 0.002 | 0.10 | 0.10 | fell | -1.9 / — | 48.6 |
| big:s2:w15:snap:left | 5.75 | 2.20 | balance | 5.74 | 0.00 | 0.000 | 0.32 | 0.32 | fell | 1.3 / -6.8 | 66.8 |
| big:s2:w15:snap:right | 5.75 | 2.58 | balance | 5.74 | 0.00 | 0.000 | 0.37 | 0.05 | 0.32 | 1.8 / 24.1 | 216.9 |
| big:s2:w16:hisway | 4.94 | 3.93 | wave | 2.59 | -0.05 | 0.000 | 0.13 | 0.13 |  |  |  |
| big:s2:w16:none:left | 4.94 | 3.45 | wave | 2.59 | -0.05 | 0.000 | 0.48 | 0.38 | 0.00 | 4.1 / 4.0 | 129.0 |
| big:s2:w16:none:right | 4.94 | 3.37 | wave | 2.59 | -0.05 | 0.000 | 0.65 | 0.35 | 0.00 | 3.2 / 2.0 | 145.1 |
| big:s2:w16:crouch:left | 4.94 | 3.78 | wave | 2.59 | -0.05 | 0.045 | 0.30 | 0.00 | 0.00 | 0.5 / 6.2 | 33.3 |
| big:s2:w16:crouch:right | 4.94 | 3.80 | wave | 2.59 | -0.05 | 0.041 | 0.28 | 0.00 | 0.00 | 0.0 / 4.7 | 37.4 |
| big:s2:w16:compress:left | 4.94 | 3.40 | wave | 2.59 | -0.05 | 0.025 | 0.13 | 0.12 | 0.00 | 1.0 / 0.7 | 134.7 |
| big:s2:w16:compress:right | 4.94 | 3.75 | wave | 2.59 | -0.05 | 0.077 | 0.08 | 0.08 | 0.00 | 1.1 / 0.8 | 122.3 |
| big:s2:w16:snap:left | 4.94 | 2.85 | wave | 2.59 | -0.04 | 0.000 | 0.13 | 0.13 | 0.00 | 4.3 / 5.6 | 202.1 |
| big:s2:w16:snap:right | 4.94 | 2.68 | wave | 2.59 | -0.04 | 0.000 | 0.45 | 0.37 | 0.00 | 3.3 / 9.6 | 143.9 |
| big:s3:w3:hisway | 5.07 | > 5 |  | 3.80 |  | 0.350 | 0.00 |  |  |  |  |
| big:s3:w3:none:left | 5.07 | 4.40 | whitewater | 3.80 | -0.27 | 0.000 | 0.42 | 0.42 | 0.00 | -3.4 / 6.6 | 53.1 |
| big:s3:w3:none:right | 5.07 | 4.13 | whitewater | 3.80 | -0.24 | 0.000 | 0.85 | 0.48 | 0.00 | 2.9 / 15.8 | 82.4 |
| big:s3:w3:crouch:left | 5.07 | > 5 |  | 3.80 |  | 0.236 | 0.10 |  | 0.00 | -2.4 / 7.5 | 55.3 |
| big:s3:w3:crouch:right | 5.07 | > 5 |  | 3.80 |  | 0.236 | 0.10 |  | 0.00 | 1.6 / 10.0 | 41.3 |
| big:s3:w3:compress:left | 5.07 | > 5 |  | 3.80 |  | 0.119 | 0.23 |  | 0.00 | -2.2 / 9.5 | 59.5 |
| big:s3:w3:compress:right | 5.07 | > 5 |  | 3.80 |  | 0.350 | 0.00 |  | 0.00 | 0.5 / 12.6 | 41.2 |
| big:s3:w3:snap:left | 5.07 | 3.63 | whitewater | 3.80 | -0.10 | 0.000 | 0.42 | 0.20 | 0.00 | 0.1 / 14.6 | 73.8 |
| big:s3:w3:snap:right | 5.07 | 2.57 | whitewater | 3.80 | -0.11 | 0.000 | 0.55 | 0.55 | 0.00 | 3.2 / 20.8 | 141.3 |
| big:s3:w6:hisway | 4.50 | > 5 |  | 4.30 |  | 0.394 | 0.00 |  |  |  |  |
| big:s3:w6:none:left | 4.50 | 2.77 | balance | 4.30 | 0.00 | 0.000 | 0.67 | 0.30 | 0.00 | -1.1 / 15.6 | 260.4 |
| big:s3:w6:none:right | 4.50 | 2.67 | balance | 4.30 | 0.00 | 0.000 | 0.60 | 0.62 | 0.00 | -3.0 / 15.6 | 269.1 |
| big:s3:w6:crouch:left | 4.50 | 3.70 | balance | 4.30 | 0.00 | 0.073 | 0.58 | 0.03 | 0.00 | 0.8 / 3.4 | 118.6 |
| big:s3:w6:crouch:right | 4.50 | 2.52 | balance | 4.30 | 0.00 | 0.000 | 0.10 | 0.10 | 0.00 | -0.4 / 3.3 | 145.4 |
| big:s3:w6:compress:left | 4.50 | 3.00 | balance | 4.30 | 0.00 | 0.000 | 0.30 | 0.15 | 0.00 | -1.9 / 7.0 | 189.0 |
| big:s3:w6:compress:right | 4.50 | 2.63 | balance | 4.30 | 0.00 | 0.000 | 0.28 | 0.13 | 0.00 | -1.0 / 6.1 | 153.2 |
| big:s3:w6:snap:left | 4.50 | 2.18 | balance | 4.30 | 0.00 | 0.044 | 0.15 | 0.15 | 0.00 | -0.3 / 28.9 | 269.8 |
| big:s3:w6:snap:right | 4.50 | 2.05 | balance | 4.30 | 0.00 | 0.088 | 0.03 | 0.03 | 0.00 | -1.3 / 20.2 | 254.3 |
| big:s3:w7:hisway | 4.65 | > 5 |  | 4.92 |  | 0.362 | 0.00 |  |  |  |  |
| big:s3:w7:none:left | 4.65 | 2.17 | balance | 4.92 | 0.00 | 0.000 | 0.67 | 0.52 | fell | 1.1 / 16.5 | 283.3 |
| big:s3:w7:none:right | 4.65 | 2.32 | balance | 4.92 | 0.00 | 0.000 | 0.58 | 0.38 | 0.27 | -2.2 / 16.3 | 123.7 |
| big:s3:w7:crouch:left | 4.65 | 1.73 | balance | 4.92 | 0.00 | 0.000 | 0.38 | 0.22 | fell | -13.8 / — | 98.8 |
| big:s3:w7:crouch:right | 4.65 | > 5 |  | 4.92 |  | 0.163 | 0.17 |  | 0.00 | -5.1 / 6.9 | 109.7 |
| big:s3:w7:compress:left | 4.65 | 1.83 | balance | 4.92 | 0.00 | 0.000 | 0.27 | 0.25 | fell | 6.0 / — | 133.5 |
| big:s3:w7:compress:right | 4.65 | 1.55 | balance | 4.92 | 0.00 | 0.000 | 0.12 | 0.12 | fell | -13.4 / — | 62.1 |
| big:s3:w7:snap:left | 4.65 | 2.33 | balance | 4.92 | 0.00 | 0.000 | 0.60 | 0.07 | 0.15 | 1.4 / 41.5 | 218.3 |
| big:s3:w7:snap:right | 4.65 | 2.02 | balance | 4.92 | 0.00 | 0.000 | 0.17 | 0.17 | fell | 2.6 / -5.0 | 40.4 |
| big:s3:w9:hisway | 6.09 | > 5 |  | 5.99 |  | 0.322 | 0.00 |  |  |  |  |
| big:s3:w9:none:left | 6.09 | 2.32 | balance | 5.99 | 0.00 | 0.000 | 0.70 | 0.38 | 0.27 | 0.6 / 21.2 | 281.6 |
| big:s3:w9:none:right | 6.09 | 2.28 | balance | 5.99 | 0.00 | 0.000 | 0.62 | 0.37 | 0.23 | -0.9 / 23.6 | 268.2 |
| big:s3:w9:crouch:left | 6.09 | 1.77 | balance | 5.99 | 0.00 | 0.000 | 0.43 | 0.23 | fell | -6.9 / — | 107.3 |
| big:s3:w9:crouch:right | 6.09 | 1.52 | balance | 5.99 | 0.00 | 0.000 | 0.28 | 0.08 | fell | -10.1 / — | 50.4 |
| big:s3:w9:compress:left | 6.09 | 1.55 | balance | 5.99 | 0.00 | 0.000 | 0.07 | 0.07 | fell | -10.8 / — | 67.4 |
| big:s3:w9:compress:right | 6.09 | 1.87 | balance | 5.99 | 0.00 | 0.000 | 0.18 | 0.05 | fell | 3.3 / — | 84.4 |
| big:s3:w9:snap:left | 6.09 | 3.10 | balance | 5.99 | 0.00 | 0.000 | 0.83 | 0.37 | 0.00 | 4.4 / 19.9 | 169.0 |
| big:s3:w9:snap:right | 6.09 | 2.27 | balance | 5.99 | 0.00 | 0.000 | 0.37 | 0.37 | fell | 3.0 / -3.1 | 311.3 |
| big:s3:w10:hisway | 3.23 | 1.28 | wave | 0.87 | -0.36 | 0.000 | 0.23 | 0.23 |  |  |  |
| big:s3:w10:none:left | 3.23 | 1.33 | wave | 0.87 | -0.37 | 0.000 | 0.42 | 0.42 | fell | — / — | 52.2 |
| big:s3:w10:none:right | 3.23 | 1.33 | wave | 0.87 | -0.37 | 0.000 | 0.42 | 0.42 | fell | — / — | -9.2 |
| big:s3:w10:crouch:left | 3.23 | 1.22 | wave | 0.87 | -0.36 | 0.027 | 0.17 | 0.17 | fell | — / — | -6.8 |
| big:s3:w10:crouch:right | 3.23 | 1.22 | wave | 0.87 | -0.36 | 0.027 | 0.17 | 0.17 | fell | — / — | 59.2 |
| big:s3:w10:compress:left | 3.23 | 1.23 | wave | 0.87 | -0.36 | 0.000 | 0.25 | 0.25 | fell | — / — | 56.4 |
| big:s3:w10:compress:right | 3.23 | 1.23 | wave | 0.87 | -0.36 | 0.000 | 0.25 | 0.25 | fell | — / — | 2.8 |
| big:s3:w10:snap:left | 3.23 | 1.07 | wave | 0.87 | -0.37 | 0.040 | 0.13 | 0.13 | fell | — / — | -60.4 |
| big:s3:w10:snap:right | 3.23 | 1.08 | wave | 0.87 | -0.37 | 0.003 | 0.15 | 0.15 | fell | — / — | 77.2 |
| big:s3:w13:hisway | 5.30 | > 5 |  | 5.95 |  | 0.325 | 0.00 |  |  |  |  |
| big:s3:w13:none:left | 5.30 | 2.10 | balance | 5.95 | 0.00 | 0.000 | 0.57 | 0.47 | fell | -0.7 / 22.7 | 166.8 |
| big:s3:w13:none:right | 5.30 | 2.13 | balance | 5.95 | 0.00 | 0.000 | 0.67 | 0.48 | fell | 0.5 / 21.7 | 233.8 |
| big:s3:w13:crouch:left | 5.30 | 2.10 | balance | 5.95 | 0.00 | 0.000 | 0.28 | 0.05 | 0.00 | -3.4 / 6.1 | 91.2 |
| big:s3:w13:crouch:right | 5.30 | 1.62 | balance | 5.95 | 0.00 | 0.000 | 0.23 | 0.07 | fell | -5.3 / — | 56.7 |
| big:s3:w13:compress:left | 5.30 | 1.58 | balance | 5.95 | 0.00 | 0.000 | 0.10 | 0.05 | fell | -4.5 / — | 119.5 |
| big:s3:w13:compress:right | 5.30 | 4.67 | balance | 5.95 | 0.00 | 0.000 | 0.97 | 0.22 | 0.15 | 0.0 / 26.7 | 121.1 |
| big:s3:w13:snap:left | 5.30 | 2.02 | balance | 5.95 | 0.00 | 0.000 | 0.13 | 0.13 | fell | 1.9 / -2.6 | 66.2 |
| big:s3:w13:snap:right | 5.30 | 1.92 | balance | 5.95 | 0.00 | 0.057 | 0.22 | 0.17 | fell | 4.0 / — | 136.7 |

## Against the baseline (full, build `&cueLater=on&plantFloor=6`, 2026-11-25T14:16:30.940Z)

**This run's build is `&cueLater=on&plantFloor=6&slipAim=game`, not the baseline's.**

| group | balance falls (now / baseline) | wave | whitewater | lasted 5 s |
| --- | --- | --- | --- | --- |
| tw-catch | 11 / 11 | 0 / 0 | 0 / 0 | 2 / 2 |
| tw-ride | 13 / 13 | 0 / 0 | 0 / 0 | 0 / 0 |
| med | 14 / 14 | 14 / 14 | 3 / 3 | 8 / 8 |
| big | 82 / 77 | 54 / 54 | 4 / 4 | 22 / 27 |

**Regressions: 52.**
- FAIL big:s1:w5:none:left: falls sooner, +1.82 s against +2.17 s (balance)
- FAIL big:s1:w6:none:left: falls sooner, +2.28 s against +3.15 s (balance)
- FAIL big:s1:w6:none:right: falls sooner, +2.37 s against +4.32 s (balance)
- FAIL big:s1:w6:compress:left: falls sooner, +2.70 s against +4.77 s (balance)
- FAIL big:s1:w6:compress:right: falls sooner, +2.85 s against +4.65 s (balance)
- FAIL big:s1:w9:none:left: falls sooner, +2.22 s against +2.95 s (balance)
- FAIL big:s1:w9:none:right: falls sooner, +2.18 s against +3.48 s (balance)
- FAIL big:s1:w9:snap:right: falls sooner, +2.15 s against +2.95 s (balance)
- FAIL big:s1:w11:none:left: falls sooner, +2.28 s against +3.60 s (balance)
- FAIL big:s1:w11:none:right: falls sooner, +2.30 s against +3.77 s (balance)
- FAIL big:s1:w11:crouch:left: lasted 5 s in the baseline, now falls at +4.32 s (balance)
- FAIL big:s1:w11:crouch:right: falls sooner, +4.08 s against +4.68 s (balance)
- FAIL big:s1:w11:compress:left: falls sooner, +2.23 s against +3.77 s (balance)
- FAIL big:s1:w11:compress:right: lasted 5 s in the baseline, now falls at +1.92 s (balance)
- FAIL big:s1:w11:compress:right: lowest reserve 0.060, baseline 0.242 (−0.182)
- FAIL big:s2:w6:none:left: falls sooner, +2.25 s against +3.05 s (balance)
- FAIL big:s2:w6:none:right: falls sooner, +2.23 s against +3.67 s (balance)
- FAIL big:s2:w6:compress:left: falls sooner, +2.48 s against +4.28 s (balance)
- FAIL big:s2:w6:compress:right: lowest reserve 0.004, baseline 0.265 (−0.261)
- FAIL big:s2:w10:none:left: falls sooner, +2.08 s against +2.48 s (balance)
- FAIL big:s2:w15:none:left: lasted 5 s in the baseline, now falls at +2.27 s (balance)
- FAIL big:s2:w15:none:right: lasted 5 s in the baseline, now falls at +2.25 s (balance)
- FAIL big:s2:w15:compress:right: lasted 5 s in the baseline, now falls at +1.67 s (balance)
- FAIL big:s2:w15:compress:right: lowest reserve 0.002, baseline 0.187 (−0.185)
- FAIL big:s2:w15:snap:right: falls sooner, +2.58 s against +2.98 s (balance)
- FAIL big:s2:w16:crouch:left: lowest reserve 0.045, baseline 0.160 (−0.115)
- FAIL big:s3:w3:compress:left: lowest reserve 0.119, baseline 0.350 (−0.231)
- FAIL big:s3:w6:none:left: lasted 5 s in the baseline, now falls at +2.77 s (balance)
- FAIL big:s3:w6:snap:right: falls sooner, +2.05 s against +2.37 s (balance)
- FAIL big:s3:w7:none:left: lasted 5 s in the baseline, now falls at +2.17 s (balance)
- FAIL big:s3:w7:none:right: lasted 5 s in the baseline, now falls at +2.32 s (balance)
- FAIL big:s3:w9:none:left: lasted 5 s in the baseline, now falls at +2.32 s (balance)
- FAIL big:s3:w9:none:left: lowest reserve 0.000, baseline 0.138 (−0.138)
- FAIL big:s3:w9:none:right: lasted 5 s in the baseline, now falls at +2.28 s (balance)
- FAIL big:s3:w9:snap:left: falls sooner, +3.10 s against +3.68 s (balance)
- FAIL med:s1:w6:none:left: falls sooner, +2.63 s against +3.55 s (balance)
- FAIL med:s1:w6:none:right: falls sooner, +2.70 s against +3.72 s (balance)
- FAIL med:s1:w10:none:left: falls sooner, +3.02 s against +3.88 s (balance)
- FAIL med:s1:w10:none:right: falls sooner, +3.97 s against +4.62 s (balance)
- FAIL med:s2:w2:none:left: falls sooner, +2.48 s against +3.18 s (balance)
- FAIL med:s2:w2:none:right: falls sooner, +2.37 s against +3.12 s (balance)
- FAIL med:s2:w11:none:left: falls sooner, +2.30 s against +3.00 s (balance)
- FAIL med:s2:w11:none:right: falls sooner, +2.30 s against +2.98 s (balance)
- FAIL med:s3:w6:none:left: falls sooner, +2.97 s against +3.90 s (balance)
- FAIL med:s3:w6:none:right: falls sooner, +2.67 s against +4.27 s (balance)
- FAIL med:s3:w12:none:left: falls sooner, +3.22 s against +4.02 s (balance)
- FAIL med:s3:w12:none:right: falls sooner, +3.20 s against +4.02 s (balance)
- FAIL tw-catch:none:left: falls sooner, +2.57 s against +3.50 s (balance)
- FAIL tw-catch:none:right: falls sooner, +2.58 s against +3.78 s (balance)
- FAIL tw-catch:crouch:right: falls sooner, +2.95 s against +3.30 s (balance)
- FAIL tw-catch:compress:left: falls sooner, +3.30 s against +3.65 s (balance)
- FAIL tw-ride:none:right: falls sooner, +2.32 s against +4.57 s (balance)

**Improvements: 18** (not written into the baseline without `--update-baseline`).
- big:s1:w6:crouch:left: fell at +4.87 s in the baseline, now lasts 5 s
- big:s1:w9:crouch:left: falls later, +2.27 s against +1.87 s
- big:s2:w6:crouch:left: fell at +2.15 s in the baseline, now lasts 5 s
- big:s2:w15:crouch:left: fell at +2.02 s in the baseline, now lasts 5 s
- big:s2:w15:compress:left: fell at +2.55 s in the baseline, now lasts 5 s
- big:s3:w3:none:right: falls later, +4.13 s against +3.67 s
- big:s3:w3:snap:left: falls later, +3.63 s against +3.15 s
- big:s3:w6:crouch:left: falls later, +3.70 s against +2.53 s
- big:s3:w6:crouch:right: falls later, +2.52 s against +2.22 s
- big:s3:w6:compress:left: falls later, +3.00 s against +2.65 s
- big:s3:w7:crouch:right: lowest reserve 0.163, baseline 0.000
- big:s3:w7:crouch:right: fell at +1.85 s in the baseline, now lasts 5 s
- big:s3:w7:snap:left: falls later, +2.33 s against +2.07 s
- big:s3:w13:compress:right: falls later, +4.67 s against +1.90 s
- tw-catch:compress:right: falls later, +3.47 s against +3.10 s
- tw-catch:snap:left: falls later, +2.17 s against +1.90 s
- tw-ride:none:left: falls later, +4.27 s against +3.67 s
- tw-ride:crouch:right: falls later, +3.35 s against +1.92 s

**Other changes: 6.**
- big:s2:w12:compress:right: falls sooner, +2.97 s against +3.23 s
- big:s2:w16:compress:left: falls sooner, +3.40 s against +3.73 s
- big:s2:w16:compress:right: falls sooner, +3.75 s against +4.02 s
- big:s3:w3:snap:right: falls sooner, +2.57 s against +3.50 s
- med:s3:w5:none:left: falls sooner, +2.27 s against +2.98 s
- med:s3:w5:none:right: falls sooner, +2.37 s against +3.03 s
