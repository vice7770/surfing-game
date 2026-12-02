# Stability full: build `&cueLater=on&plantFloor=6&legTwist=braced&deckHollow=dry`

227 rides from 33 processes, 71.0 min with 2 at once. Times are seconds after the first standing frame; reserve is `balanceReserve` (red below 0.3); vW is the speed through the water, horizontal, m/s.

### The test wave, lying down (`testWave=catch`)

13 rides; 3 lasted 5 s; 10 fell (balance 10, wave 0, whitewater 0), 2 within 3 s.

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tw-catch:none:straight | 5.12 | > 5 |  | 6.06 |  | 0.000 | 0.08 |  |  |  |  |
| tw-catch:none:left | 5.12 | 3.73 | balance | 6.06 | 0.00 | 0.000 | 0.25 | 0.25 | 0.00 | 0.2 / 24.7 | 91.5 |
| tw-catch:none:right | 5.12 | 3.58 | balance | 6.06 | 0.00 | 0.000 | 0.33 | 0.22 | 0.03 | -0.3 / 27.0 | 96.3 |
| tw-catch:crouch:straight | 5.12 | 4.63 | balance | 6.06 | 0.00 | 0.000 | 0.53 | 0.22 |  |  |  |
| tw-catch:crouch:left | 5.12 | 3.88 | balance | 6.06 | 0.00 | 0.034 | 0.47 | 0.10 | 0.00 | -2.2 / 25.3 | 139.0 |
| tw-catch:crouch:right | 5.12 | 3.93 | balance | 6.06 | 0.00 | 0.015 | 0.45 | 0.13 | 0.00 | 2.8 / 11.2 | 28.4 |
| tw-catch:compress:straight | 5.12 | > 5 |  | 6.06 |  | 0.039 | 0.15 |  |  |  |  |
| tw-catch:compress:left | 5.12 | 3.57 | balance | 6.06 | 0.00 | 0.004 | 0.10 | 0.10 | 0.00 | -0.5 / 10.8 | 50.7 |
| tw-catch:compress:right | 5.12 | 3.62 | balance | 6.06 | 0.00 | 0.040 | 0.08 | 0.08 | 0.00 | -1.8 / 11.5 | 56.4 |
| tw-catch:snap:straight | 5.12 | 3.72 | balance | 6.06 | 0.00 | 0.000 | 0.12 | 0.12 |  |  |  |
| tw-catch:snap:left | 5.12 | 3.00 | balance | 6.06 | 0.00 | 0.000 | 0.22 | 0.22 | 0.00 | -0.1 / 8.2 | 58.8 |
| tw-catch:snap:right | 5.12 | 2.82 | balance | 6.06 | 0.00 | 0.000 | 0.20 | 0.20 | 0.00 | 3.2 / 15.4 | 66.5 |
| tw-catch:hisway | 5.12 | > 5 |  | 6.06 |  | 0.039 | 0.15 |  |  |  |  |

### The test wave, standing (`testWave=ride`)

13 rides; 0 lasted 5 s; 13 fell (balance 13, wave 0, whitewater 0).

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tw-ride:none:straight | 7.53 | 2.18 | balance | — | 0.00 | 0.000 | 0.35 | 0.25 |  |  |  |
| tw-ride:none:left | 7.53 | 4.07 | balance | — | 0.00 | 0.000 | 0.93 | 0.33 | 0.07 | -19.2 / 1.4 | 60.3 |
| tw-ride:none:right | 7.53 | 3.52 | balance | — | 0.00 | 0.000 | 0.73 | 0.28 | 0.00 | 9.5 / 21.8 | 114.4 |
| tw-ride:crouch:straight | 7.53 | 1.47 | balance | — | 0.00 | 0.000 | 0.15 | 0.05 |  |  |  |
| tw-ride:crouch:left | 7.53 | 4.30 | balance | — | 0.00 | 0.061 | 0.67 | 0.18 | 0.22 | -32.9 / -16.9 | 131.8 |
| tw-ride:crouch:right | 7.53 | 4.73 | balance | — | 0.00 | 0.138 | 0.58 | 0.13 | 0.00 | 34.8 / 43.8 | 116.5 |
| tw-ride:compress:straight | 7.53 | 2.02 | balance | — | 0.00 | 0.051 | 0.20 | 0.10 |  |  |  |
| tw-ride:compress:left | 7.53 | 1.60 | balance | — | 0.00 | 0.000 | 0.20 | 0.10 | fell | -27.9 / — | 81.0 |
| tw-ride:compress:right | 7.53 | 4.72 | balance | — | 0.00 | 0.000 | 0.23 | 0.13 | 0.00 | 18.5 / 30.8 | 81.7 |
| tw-ride:snap:straight | 7.53 | 1.28 | balance | — | 0.00 | 0.094 | 0.20 | 0.08 |  |  |  |
| tw-ride:snap:left | 7.53 | 1.30 | balance | — | 0.00 | 0.127 | 0.12 | 0.00 | fell | — / — | -34.7 |
| tw-ride:snap:right | 7.53 | 1.35 | balance | — | 0.00 | 0.098 | 0.13 | 0.02 | fell | — / — | 154.7 |
| tw-ride:hisway | 7.53 | 2.02 | balance | — | 0.00 | 0.051 | 0.20 | 0.10 |  |  |  |

### Canyon B Medium, organic seeds 1–3

39 rides; 7 lasted 5 s; 32 fell (balance 16, wave 14, whitewater 2), 11 within 3 s.

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| med:s1:w6:hisway | 4.90 | 4.78 | balance | 6.21 | 0.00 | 0.025 | 0.13 | 0.13 |  |  |  |
| med:s1:w6:none:left | 4.90 | 3.42 | balance | 6.21 | 0.00 | 0.000 | 0.42 | 0.12 | 0.08 | -1.5 / 24.6 | 96.8 |
| med:s1:w6:none:right | 4.90 | 3.82 | balance | 6.21 | 0.00 | 0.000 | 0.32 | 0.32 | 0.00 | 0.2 / 22.1 | 88.2 |
| med:s1:w8:hisway | 3.76 | 0.90 | wave | 0.97 | -0.10 | 0.018 | 0.15 | 0.15 |  |  |  |
| med:s1:w8:none:left | 3.76 | 0.92 | wave | 0.97 | -0.10 | 0.000 | 0.22 | 0.22 | fell | — / — | — |
| med:s1:w8:none:right | 3.76 | 0.92 | wave | 0.97 | -0.10 | 0.000 | 0.22 | 0.22 | fell | — / — | — |
| med:s1:w10:hisway | 4.40 | > 5 |  | 5.07 |  | 0.361 | 0.00 |  |  |  |  |
| med:s1:w10:none:left | 4.40 | 4.70 | balance | 5.07 | -0.02 | 0.000 | 0.68 | 0.42 | 0.17 | 0.0 / 22.0 | 91.4 |
| med:s1:w10:none:right | 4.40 | 4.88 | balance | 5.07 | -0.00 | 0.000 | 0.40 | 0.23 | 0.05 | -2.2 / 19.8 | 94.9 |
| med:s2:w1:hisway | 4.75 | 3.75 | wave | 1.95 | -0.07 | 0.018 | 0.10 | 0.10 |  |  |  |
| med:s2:w1:none:left | 4.75 | 3.18 | wave | 1.95 | -0.08 | 0.000 | 0.87 | 0.00 | 0.00 | 2.8 / 12.7 | 214.0 |
| med:s2:w1:none:right | 4.75 | 3.28 | wave | 1.95 | -0.08 | 0.000 | 0.50 | 0.18 | 0.00 | 3.2 / 14.6 | 117.0 |
| med:s2:w2:hisway | 6.20 | > 5 |  | 6.51 |  | 0.313 | 0.00 |  |  |  |  |
| med:s2:w2:none:left | 6.20 | > 5 |  | 6.51 |  | 0.094 | 0.05 |  | 0.00 | -0.5 / 17.4 | 71.9 |
| med:s2:w2:none:right | 6.20 | 4.43 | balance | 6.51 | 0.00 | 0.000 | 0.35 | 0.17 | 0.00 | -0.6 / 17.7 | 75.2 |
| med:s2:w5:hisway | 4.05 | 3.17 | whitewater | 3.92 | -0.14 | 0.015 | 0.15 | 0.15 |  |  |  |
| med:s2:w5:none:left | 4.05 | 2.25 | balance | 3.92 | -0.09 | 0.000 | 0.47 | 0.47 | fell | -3.1 / -0.7 | 42.1 |
| med:s2:w5:none:right | 4.05 | 2.33 | balance | 3.92 | -0.10 | 0.000 | 0.32 | 0.32 | 0.00 | -0.5 / 6.7 | 33.6 |
| med:s2:w6:hisway | 5.10 | > 5 |  | 4.05 |  | 0.215 | 0.05 |  |  |  |  |
| med:s2:w6:none:left | 5.10 | 4.62 | balance | 4.05 | -0.09 | 0.000 | 0.12 | 0.12 | 0.00 | 0.4 / 14.0 | 63.2 |
| med:s2:w6:none:right | 5.10 | 3.35 | whitewater | 4.05 | -0.10 | 0.000 | 0.57 | 0.28 | 0.00 | -0.4 / 14.8 | 117.8 |
| med:s2:w10:hisway | 4.22 | 0.88 | wave | 0.92 | -0.36 | 0.060 | 0.13 | 0.13 |  |  |  |
| med:s2:w10:none:left | 4.22 | 0.73 | wave | 0.92 | -0.24 | 0.000 | 0.15 | 0.15 | fell | — / — | — |
| med:s2:w10:none:right | 4.22 | 0.73 | wave | 0.92 | -0.24 | 0.000 | 0.15 | 0.15 | fell | — / — | — |
| med:s2:w11:hisway | 6.22 | 4.93 | balance | 6.72 | 0.00 | 0.000 | 0.15 | 0.15 |  |  |  |
| med:s2:w11:none:left | 6.22 | 3.32 | balance | 6.72 | 0.00 | 0.000 | 0.48 | 0.17 | 0.23 | -1.2 / 20.7 | 99.2 |
| med:s2:w11:none:right | 6.22 | 3.25 | balance | 6.72 | 0.00 | 0.000 | 0.48 | 0.17 | 0.00 | -1.0 / 19.2 | 97.6 |
| med:s3:w5:hisway | 5.41 | > 5 |  | — |  | 0.000 | 0.23 |  |  |  |  |
| med:s3:w5:none:left | 5.41 | 3.27 | wave | — | 0.00 | 0.000 | 0.62 | 0.30 | 0.17 | -1.2 / 26.1 | 164.7 |
| med:s3:w5:none:right | 5.41 | 3.40 | wave | — | 0.00 | 0.000 | 0.62 | 0.33 | 0.13 | -2.4 / 32.4 | 172.1 |
| med:s3:w6:hisway | 4.32 | > 5 |  | 4.68 |  | 0.425 | 0.00 |  |  |  |  |
| med:s3:w6:none:left | 4.32 | 3.77 | balance | 4.68 | 0.00 | 0.000 | 0.72 | 0.33 | 0.33 | -3.1 / 16.8 | 126.2 |
| med:s3:w6:none:right | 4.32 | 3.25 | balance | 4.68 | 0.00 | 0.000 | 0.92 | 0.50 | 0.23 | -4.0 / 14.1 | 98.3 |
| med:s3:w9:hisway | 4.34 | 0.80 | wave | 2.91 | -0.16 | 0.000 | 0.15 | 0.15 |  |  |  |
| med:s3:w9:none:left | 4.34 | 0.77 | wave | 2.91 | -0.16 | 0.000 | 0.13 | 0.13 | fell | — / — | — |
| med:s3:w9:none:right | 4.34 | 0.77 | wave | 2.91 | -0.16 | 0.000 | 0.13 | 0.13 | fell | — / — | — |
| med:s3:w12:hisway | 4.41 | > 5 |  | 5.33 |  | 0.367 | 0.00 |  |  |  |  |
| med:s3:w12:none:left | 4.41 | 4.90 | balance | 5.33 | -0.01 | 0.000 | 0.45 | 0.35 | 0.05 | -1.2 / 15.1 | 70.9 |
| med:s3:w12:none:right | 4.41 | 3.72 | balance | 5.33 | -0.01 | 0.000 | 0.52 | 0.17 | 0.27 | -3.4 / 14.0 | 143.2 |

### Canyon B at the Big swell (Hs 2.4 m, Tp 14 s), organic seeds 1–3

162 rides; 58 lasted 5 s; 104 fell (balance 49, wave 54, whitewater 1), 73 within 3 s.

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| big:s1:w5:hisway | 5.86 | > 5 |  | 7.13 |  | 0.384 | 0.00 |  |  |  |  |
| big:s1:w5:none:left | 5.86 | 2.18 | balance | 7.13 | 0.00 | 0.110 | 0.30 | 0.18 | 0.12 | -1.4 / 10.6 | 61.8 |
| big:s1:w5:none:right | 5.86 | 2.22 | balance | 7.13 | 0.00 | 0.027 | 0.28 | 0.15 | 0.00 | 1.3 / 13.9 | 79.0 |
| big:s1:w5:crouch:left | 5.86 | 2.12 | balance | 7.13 | 0.00 | 0.074 | 0.25 | 0.03 | 0.00 | -0.5 / 7.8 | 53.5 |
| big:s1:w5:crouch:right | 5.86 | 2.10 | balance | 7.13 | 0.00 | 0.074 | 0.23 | 0.02 | 0.00 | -0.7 / 8.1 | 52.9 |
| big:s1:w5:compress:left | 5.86 | 2.17 | balance | 7.13 | 0.00 | 0.033 | 0.05 | 0.05 | 0.00 | -2.4 / 6.9 | 38.9 |
| big:s1:w5:compress:right | 5.86 | 2.17 | balance | 7.13 | 0.00 | 0.007 | 0.05 | 0.05 | 0.00 | -0.2 / 8.3 | 38.1 |
| big:s1:w5:snap:left | 5.86 | 2.03 | balance | 7.13 | 0.00 | 0.089 | 0.03 | 0.03 | fell | -1.4 / 6.4 | 58.2 |
| big:s1:w5:snap:right | 5.86 | 2.18 | balance | 7.13 | 0.00 | 0.124 | 0.03 | 0.03 | 0.00 | -0.1 / 9.7 | 56.6 |
| big:s1:w6:hisway | 5.20 | 4.70 | balance | 6.15 | 0.00 | 0.000 | 0.12 | 0.12 |  |  |  |
| big:s1:w6:none:left | 5.20 | 4.52 | balance | 6.15 | 0.00 | 0.000 | 0.70 | 0.43 | 0.00 | 0.5 / 15.2 | 94.4 |
| big:s1:w6:none:right | 5.20 | 4.95 | balance | 6.15 | 0.00 | 0.000 | 0.62 | 0.43 | 0.00 | -0.0 / 13.8 | 70.8 |
| big:s1:w6:crouch:left | 5.20 | > 5 |  | 6.15 |  | 0.029 | 0.42 |  | 0.00 | 0.5 / 7.8 | 63.3 |
| big:s1:w6:crouch:right | 5.20 | 4.77 | balance | 6.15 | 0.00 | 0.000 | 0.42 | 0.13 | 0.00 | -0.2 / 6.5 | 49.7 |
| big:s1:w6:compress:left | 5.20 | > 5 |  | 6.15 |  | 0.295 | 0.05 |  | 0.00 | 0.2 / 10.1 | 62.0 |
| big:s1:w6:compress:right | 5.20 | 4.78 | balance | 6.15 | 0.00 | 0.009 | 0.12 | 0.12 | 0.00 | -1.7 / 7.2 | 52.7 |
| big:s1:w6:snap:left | 5.20 | 4.82 | balance | 6.15 | 0.00 | 0.000 | 0.35 | 0.12 | 0.00 | 4.3 / 12.9 | 77.0 |
| big:s1:w6:snap:right | 5.20 | 3.70 | balance | 6.15 | 0.00 | 0.000 | 0.55 | 0.18 | 0.00 | -2.9 / 9.5 | 94.7 |
| big:s1:w8:hisway | 3.89 | 1.27 | wave | 3.07 | 0.00 | 0.048 | 0.12 | 0.12 |  |  |  |
| big:s1:w8:none:left | 3.89 | 1.47 | wave | 3.07 | 0.00 | 0.000 | 0.28 | 0.28 | fell | — / — | 13.3 |
| big:s1:w8:none:right | 3.89 | 1.47 | wave | 3.07 | 0.00 | 0.000 | 0.28 | 0.28 | fell | — / — | 89.1 |
| big:s1:w8:crouch:left | 3.89 | 1.43 | wave | 3.07 | 0.00 | 0.000 | 0.15 | 0.18 | fell | — / — | 60.3 |
| big:s1:w8:crouch:right | 3.89 | 1.43 | wave | 3.07 | 0.00 | 0.000 | 0.15 | 0.18 | fell | — / — | 56.0 |
| big:s1:w8:compress:left | 3.89 | 1.30 | wave | 3.07 | 0.00 | 0.009 | 0.13 | 0.13 | fell | — / — | 18.0 |
| big:s1:w8:compress:right | 3.89 | 1.30 | wave | 3.07 | 0.00 | 0.009 | 0.13 | 0.13 | fell | — / — | 21.6 |
| big:s1:w8:snap:left | 3.89 | 1.72 | wave | 3.07 | 0.00 | 0.000 | 0.35 | 0.35 | fell | 1.3 / — | 61.5 |
| big:s1:w8:snap:right | 3.89 | 1.63 | wave | 3.07 | 0.00 | 0.000 | 0.25 | 0.25 | fell | -10.6 / — | 168.8 |
| big:s1:w9:hisway | 6.39 | > 5 |  | 7.32 |  | 0.196 | 0.10 |  |  |  |  |
| big:s1:w9:none:left | 6.39 | > 5 |  | 7.32 |  | 0.000 | 0.35 |  | 0.00 | -0.8 / 10.8 | 120.8 |
| big:s1:w9:none:right | 6.39 | 2.82 | balance | 7.32 | 0.00 | 0.000 | 0.78 | 0.22 | 0.00 | -0.2 / 9.7 | 283.2 |
| big:s1:w9:crouch:left | 6.39 | 2.28 | balance | 7.32 | 0.00 | 0.059 | 0.45 | 0.05 | 0.00 | -0.6 / 1.1 | 39.1 |
| big:s1:w9:crouch:right | 6.39 | 2.27 | balance | 7.32 | 0.00 | 0.059 | 0.42 | 0.05 | 0.00 | 0.0 / 2.4 | 36.9 |
| big:s1:w9:compress:left | 6.39 | 2.22 | balance | 7.32 | 0.00 | 0.073 | 0.23 | 0.08 | 0.00 | -2.3 / 2.8 | 51.2 |
| big:s1:w9:compress:right | 6.39 | 2.12 | balance | 7.32 | 0.00 | 0.201 | 0.20 | 0.07 | 0.00 | -0.6 / 2.4 | 54.6 |
| big:s1:w9:snap:left | 6.39 | 2.25 | balance | 7.32 | 0.00 | 0.027 | 0.42 | 0.22 | 0.00 | -1.2 / 14.3 | 118.5 |
| big:s1:w9:snap:right | 6.39 | 3.07 | balance | 7.32 | 0.00 | 0.000 | 0.87 | 0.50 | 0.00 | -0.6 / 9.6 | 106.5 |
| big:s1:w11:hisway | 6.04 | > 5 |  | 6.90 |  | 0.324 | 0.00 |  |  |  |  |
| big:s1:w11:none:left | 6.04 | > 5 |  | 6.90 |  | 0.243 | 0.17 |  | 0.00 | 1.0 / 15.4 | 68.7 |
| big:s1:w11:none:right | 6.04 | > 5 |  | 6.90 |  | 0.241 | 0.15 |  | 0.00 | 0.6 / 15.7 | 72.6 |
| big:s1:w11:crouch:left | 6.04 | > 5 |  | 6.90 |  | 0.000 | 0.20 |  | 0.00 | 0.6 / 8.1 | 45.0 |
| big:s1:w11:crouch:right | 6.04 | > 5 |  | 6.90 |  | 0.000 | 0.20 |  | 0.00 | 1.0 / 8.8 | 43.8 |
| big:s1:w11:compress:left | 6.04 | > 5 |  | 6.90 |  | 0.324 | 0.00 |  | 0.00 | -0.6 / 8.8 | 42.9 |
| big:s1:w11:compress:right | 6.04 | > 5 |  | 6.90 |  | 0.324 | 0.00 |  | 0.00 | -0.8 / 8.8 | 42.4 |
| big:s1:w11:snap:left | 6.04 | 4.55 | balance | 6.90 | 0.00 | 0.037 | 0.28 | 0.12 | 0.15 | 1.5 / 13.5 | 71.8 |
| big:s1:w11:snap:right | 6.04 | 4.17 | balance | 6.90 | 0.00 | 0.000 | 0.35 | 0.35 | 0.00 | -0.1 / 13.0 | 44.9 |
| big:s1:w13:hisway | 3.97 | 1.72 | wave | 3.38 | 0.00 | 0.030 | 0.15 | 0.13 |  |  |  |
| big:s1:w13:none:left | 3.97 | 1.73 | wave | 3.38 | 0.00 | 0.000 | 0.28 | 0.28 | fell | -1.2 / — | 31.3 |
| big:s1:w13:none:right | 3.97 | 1.73 | wave | 3.38 | 0.00 | 0.000 | 0.28 | 0.28 | fell | 1.2 / — | 77.3 |
| big:s1:w13:crouch:left | 3.97 | 1.68 | wave | 3.38 | 0.00 | 0.030 | 0.27 | 0.22 | fell | 4.5 / — | 30.6 |
| big:s1:w13:crouch:right | 3.97 | 1.77 | wave | 3.38 | 0.00 | 0.038 | 0.28 | 0.23 | fell | 2.0 / — | 75.4 |
| big:s1:w13:compress:left | 3.97 | 1.83 | wave | 3.38 | 0.00 | 0.016 | 0.17 | 0.17 | fell | 0.7 / — | 16.2 |
| big:s1:w13:compress:right | 3.97 | 2.45 | wave | 3.38 | 0.00 | 0.000 | 0.48 | 0.48 | fell | -2.2 / 8.1 | 195.9 |
| big:s1:w13:snap:left | 3.97 | 1.67 | wave | 3.38 | 0.00 | 0.000 | 0.28 | 0.28 | fell | 11.2 / — | 139.8 |
| big:s1:w13:snap:right | 3.97 | 1.67 | wave | 3.38 | 0.00 | 0.000 | 0.30 | 0.30 | fell | -1.3 / — | 28.4 |
| big:s2:w5:hisway | 3.77 | 1.37 | wave | — | -0.23 | 0.000 | 0.25 | 0.25 |  |  |  |
| big:s2:w5:none:left | 3.77 | 2.02 | wave | — | -0.19 | 0.000 | 0.47 | 0.47 | fell | -0.6 / 0.7 | 27.6 |
| big:s2:w5:none:right | 3.77 | 2.02 | wave | — | -0.19 | 0.000 | 0.47 | 0.47 | fell | 0.6 / -0.7 | 12.6 |
| big:s2:w5:crouch:left | 3.77 | 1.57 | wave | — | -0.23 | 0.017 | 0.03 | 0.00 | fell | 4.1 / — | 52.6 |
| big:s2:w5:crouch:right | 3.77 | 1.57 | wave | — | -0.23 | 0.017 | 0.03 | 0.00 | fell | -4.1 / — | 17.1 |
| big:s2:w5:compress:left | 3.77 | 1.35 | wave | — | -0.22 | 0.047 | 0.10 | 0.10 | fell | — / — | 48.5 |
| big:s2:w5:compress:right | 3.77 | 1.35 | wave | — | -0.22 | 0.047 | 0.10 | 0.10 | fell | — / — | -8.3 |
| big:s2:w5:snap:left | 3.77 | 1.48 | wave | — | -0.18 | 0.000 | 0.25 | 0.25 | fell | — / — | 12.3 |
| big:s2:w5:snap:right | 3.77 | 1.42 | wave | — | -0.18 | 0.000 | 0.20 | 0.20 | fell | — / — | 35.1 |
| big:s2:w6:hisway | 5.75 | > 5 |  | 6.42 |  | 0.364 | 0.00 |  |  |  |  |
| big:s2:w6:none:left | 5.75 | > 5 |  | 6.42 |  | 0.221 | 0.18 |  | 0.00 | 1.0 / 13.7 | 88.4 |
| big:s2:w6:none:right | 5.75 | > 5 |  | 6.42 |  | 0.221 | 0.20 |  | 0.00 | -0.1 / 12.9 | 83.3 |
| big:s2:w6:crouch:left | 5.75 | > 5 |  | 6.42 |  | 0.000 | 0.30 |  | 0.00 | 0.2 / 7.4 | 50.4 |
| big:s2:w6:crouch:right | 5.75 | > 5 |  | 6.42 |  | 0.000 | 0.25 |  | 0.00 | 0.2 / 7.4 | 47.5 |
| big:s2:w6:compress:left | 5.75 | > 5 |  | 6.42 |  | 0.364 | 0.00 |  | 0.00 | -0.4 / 8.3 | 51.0 |
| big:s2:w6:compress:right | 5.75 | > 5 |  | 6.42 |  | 0.355 | 0.00 |  | 0.00 | -1.6 / 7.0 | 55.2 |
| big:s2:w6:snap:left | 5.75 | > 5 |  | 6.42 |  | 0.000 | 0.42 |  | 0.00 | 2.7 / 12.4 | 76.3 |
| big:s2:w6:snap:right | 5.75 | > 5 |  | 6.42 |  | 0.174 | 0.18 |  | 0.00 | -2.2 / 10.1 | 79.0 |
| big:s2:w10:hisway | 5.74 | > 5 |  | 6.08 |  | 0.233 | 0.10 |  |  |  |  |
| big:s2:w10:none:left | 5.74 | 2.68 | balance | 6.08 | 0.00 | 0.000 | 0.67 | 0.57 | 0.05 | -0.6 / 9.3 | 124.0 |
| big:s2:w10:none:right | 5.74 | 2.80 | balance | 6.08 | 0.00 | 0.000 | 0.53 | 0.00 | 0.43 | -0.8 / 9.0 | 133.0 |
| big:s2:w10:crouch:left | 5.74 | 2.62 | balance | 6.08 | 0.00 | 0.000 | 0.58 | 0.12 | 0.00 | -1.9 / 3.5 | 120.6 |
| big:s2:w10:crouch:right | 5.74 | > 5 |  | 6.08 |  | 0.000 | 0.72 |  | 0.00 | -0.8 / 4.2 | 90.5 |
| big:s2:w10:compress:left | 5.74 | 2.62 | balance | 6.08 | 0.00 | 0.000 | 0.22 | 0.00 | 0.00 | -3.6 / 4.5 | 104.3 |
| big:s2:w10:compress:right | 5.74 | 3.07 | balance | 6.08 | 0.00 | 0.000 | 0.42 | 0.05 | 0.00 | -0.6 / 4.1 | 106.7 |
| big:s2:w10:snap:left | 5.74 | 2.63 | balance | 6.08 | 0.00 | 0.000 | 0.47 | 0.47 | 0.00 | -0.8 / 7.0 | 177.7 |
| big:s2:w10:snap:right | 5.74 | 4.05 | balance | 6.08 | 0.00 | 0.000 | 0.67 | 0.07 | 0.00 | 0.5 / 6.8 | 148.7 |
| big:s2:w12:hisway | 5.66 | 2.22 | wave | 3.27 | -0.35 | 0.103 | 0.17 | 0.17 |  |  |  |
| big:s2:w12:none:left | 5.66 | 0.95 | wave | 3.27 | -0.14 | 0.000 | 0.35 | 0.35 | fell | — / — | — |
| big:s2:w12:none:right | 5.66 | 0.95 | wave | 3.27 | -0.14 | 0.000 | 0.35 | 0.35 | fell | — / — | — |
| big:s2:w12:crouch:left | 5.66 | 2.47 | wave | 3.27 | -0.35 | 0.032 | 0.27 | 0.12 | 0.00 | -1.5 / 4.2 | 102.8 |
| big:s2:w12:crouch:right | 5.66 | 3.22 | wave | 3.27 | -0.33 | 0.025 | 0.30 | 0.12 | 0.00 | 1.9 / 15.6 | 74.3 |
| big:s2:w12:compress:left | 5.66 | 2.67 | wave | 3.27 | -0.37 | 0.022 | 0.33 | 0.13 | 0.00 | -4.7 / 1.1 | 145.6 |
| big:s2:w12:compress:right | 5.66 | 3.27 | wave | 3.27 | -0.35 | 0.023 | 0.12 | 0.12 | 0.00 | 4.8 / 20.1 | 52.5 |
| big:s2:w12:snap:left | 5.66 | 2.33 | wave | 3.27 | -0.24 | 0.000 | 0.45 | 0.45 | fell | -6.4 / 28.1 | 150.4 |
| big:s2:w12:snap:right | 5.66 | 2.58 | wave | 3.27 | -0.24 | 0.000 | 0.23 | 0.23 | 0.00 | 5.4 / 16.4 | 57.9 |
| big:s2:w15:hisway | 5.77 | > 5 |  | 5.74 |  | 0.305 | 0.00 |  |  |  |  |
| big:s2:w15:none:left | 5.77 | > 5 |  | 5.74 |  | 0.136 | 0.23 |  | 0.18 | -1.1 / 8.6 | 66.7 |
| big:s2:w15:none:right | 5.77 | > 5 |  | 5.74 |  | 0.138 | 0.22 |  | 0.17 | -1.1 / 8.5 | 57.6 |
| big:s2:w15:crouch:left | 5.77 | > 5 |  | 5.74 |  | 0.022 | 0.17 |  | 0.00 | -1.5 / 2.8 | 19.4 |
| big:s2:w15:crouch:right | 5.77 | > 5 |  | 5.74 |  | 0.022 | 0.17 |  | 0.00 | -1.1 / 3.4 | 23.0 |
| big:s2:w15:compress:left | 5.77 | > 5 |  | 5.74 |  | 0.305 | 0.00 |  | 0.00 | -3.3 / 4.0 | 41.8 |
| big:s2:w15:compress:right | 5.77 | > 5 |  | 5.74 |  | 0.305 | 0.00 |  | 0.00 | -1.5 / 4.4 | 28.3 |
| big:s2:w15:snap:left | 5.77 | 2.85 | balance | 5.74 | 0.00 | 0.054 | 0.22 | 0.22 | 0.00 | -0.5 / 8.3 | 95.6 |
| big:s2:w15:snap:right | 5.77 | 3.67 | balance | 5.74 | 0.00 | 0.136 | 0.12 | 0.05 | 0.00 | -0.3 / 7.1 | 51.4 |
| big:s2:w16:hisway | 4.84 | 4.43 | wave | 2.59 | -0.04 | 0.000 | 0.47 | 0.40 |  |  |  |
| big:s2:w16:none:left | 4.84 | 3.98 | wave | 2.59 | -0.05 | 0.000 | 0.43 | 0.18 | 0.00 | 0.7 / 0.9 | 105.3 |
| big:s2:w16:none:right | 4.84 | 3.87 | wave | 2.59 | -0.05 | 0.000 | 0.50 | 0.23 | 0.00 | 2.6 / 1.8 | 90.8 |
| big:s2:w16:crouch:left | 4.84 | 4.35 | wave | 2.59 | -0.04 | 0.015 | 0.53 | 0.32 | 0.00 | 1.2 / 4.2 | 29.2 |
| big:s2:w16:crouch:right | 4.84 | 4.10 | wave | 2.59 | -0.04 | 0.000 | 0.32 | 0.18 | 0.00 | 0.6 / 3.2 | 32.5 |
| big:s2:w16:compress:left | 4.84 | 4.20 | wave | 2.59 | -0.04 | 0.000 | 0.38 | 0.33 | 0.00 | 0.3 / -0.7 | 78.5 |
| big:s2:w16:compress:right | 4.84 | 4.00 | wave | 2.59 | -0.04 | 0.021 | 0.20 | 0.13 | 0.00 | 0.9 / 0.7 | 49.9 |
| big:s2:w16:snap:left | 4.84 | 3.08 | wave | 2.59 | -0.03 | 0.000 | 0.80 | 0.57 | 0.00 | -0.1 / 3.8 | 119.3 |
| big:s2:w16:snap:right | 4.84 | 3.08 | wave | 2.59 | -0.03 | 0.000 | 0.57 | 0.45 | 0.00 | -0.9 / 11.6 | 99.0 |
| big:s3:w3:hisway | 5.01 | > 5 |  | 3.80 |  | 0.291 | 0.02 |  |  |  |  |
| big:s3:w3:none:left | 5.01 | > 5 |  | 3.80 |  | 0.000 | 0.33 |  | 0.00 | -2.9 / 6.7 | 64.7 |
| big:s3:w3:none:right | 5.01 | 3.88 | whitewater | 3.80 | -0.19 | 0.000 | 0.68 | 0.38 | 0.00 | 0.0 / 14.6 | 95.8 |
| big:s3:w3:crouch:left | 5.01 | > 5 |  | 3.80 |  | 0.188 | 0.28 |  | 0.00 | -1.2 / 7.6 | 30.4 |
| big:s3:w3:crouch:right | 5.01 | > 5 |  | 3.80 |  | 0.188 | 0.30 |  | 0.00 | 0.8 / 9.9 | 31.8 |
| big:s3:w3:compress:left | 5.01 | > 5 |  | 3.80 |  | 0.289 | 0.02 |  | 0.00 | -1.4 / 9.4 | 43.4 |
| big:s3:w3:compress:right | 5.01 | > 5 |  | 3.80 |  | 0.292 | 0.03 |  | 0.00 | -0.3 / 11.5 | 39.4 |
| big:s3:w3:snap:left | 5.01 | 3.72 | balance | 3.80 | -0.07 | 0.000 | 0.63 | 0.32 | 0.18 | -5.3 / 18.4 | 103.1 |
| big:s3:w3:snap:right | 5.01 | 2.87 | balance | 3.80 | -0.07 | 0.000 | 0.47 | 0.17 | 0.00 | 4.8 / 10.8 | 122.7 |
| big:s3:w6:hisway | 4.43 | > 5 |  | 4.30 |  | 0.395 | 0.00 |  |  |  |  |
| big:s3:w6:none:left | 4.43 | > 5 |  | 4.30 |  | 0.000 | 0.32 |  | 0.00 | -4.0 / 10.0 | 165.1 |
| big:s3:w6:none:right | 4.43 | 2.45 | balance | 4.30 | 0.00 | 0.146 | 0.28 | 0.17 | 0.00 | -1.4 / 12.6 | 143.4 |
| big:s3:w6:crouch:left | 4.43 | > 5 |  | 4.30 |  | 0.166 | 0.15 |  | 0.00 | -0.3 / 2.8 | 111.0 |
| big:s3:w6:crouch:right | 4.43 | > 5 |  | 4.30 |  | 0.166 | 0.15 |  | 0.00 | -0.6 / 3.9 | 75.8 |
| big:s3:w6:compress:left | 4.43 | > 5 |  | 4.30 |  | 0.162 | 0.08 |  | 0.00 | -3.9 / 5.9 | 132.0 |
| big:s3:w6:compress:right | 4.43 | > 5 |  | 4.30 |  | 0.126 | 0.08 |  | 0.00 | 1.4 / 5.0 | 159.5 |
| big:s3:w6:snap:left | 4.43 | 3.32 | balance | 4.30 | 0.00 | 0.002 | 0.08 | 0.08 | 0.00 | 2.3 / 10.9 | 60.6 |
| big:s3:w6:snap:right | 4.43 | 2.07 | balance | 4.30 | 0.00 | 0.118 | 0.03 | 0.03 | 0.00 | -4.9 / 10.7 | 226.5 |
| big:s3:w7:hisway | 4.58 | > 5 |  | 4.92 |  | 0.354 | 0.00 |  |  |  |  |
| big:s3:w7:none:left | 4.58 | > 5 |  | 4.92 |  | 0.214 | 0.15 |  | 0.00 | 0.3 / 8.9 | 55.5 |
| big:s3:w7:none:right | 4.58 | > 5 |  | 4.92 |  | 0.150 | 0.27 |  | 0.15 | -1.9 / 8.7 | 78.6 |
| big:s3:w7:crouch:left | 4.58 | > 5 |  | 4.92 |  | 0.151 | 0.17 |  | 0.00 | -5.7 / 3.9 | 62.9 |
| big:s3:w7:crouch:right | 4.58 | > 5 |  | 4.92 |  | 0.151 | 0.17 |  | 0.00 | 1.8 / 3.2 | 31.3 |
| big:s3:w7:compress:left | 4.58 | > 5 |  | 4.92 |  | 0.354 | 0.00 |  | 0.00 | 1.1 / 1.8 | 64.9 |
| big:s3:w7:compress:right | 4.58 | > 5 |  | 4.92 |  | 0.260 | 0.03 |  | 0.00 | -7.0 / 6.0 | 100.1 |
| big:s3:w7:snap:left | 4.58 | 4.55 | balance | 4.92 | 0.00 | 0.000 | 0.43 | 0.07 | 0.00 | -0.9 / 4.9 | 105.9 |
| big:s3:w7:snap:right | 4.58 | 3.32 | balance | 4.92 | 0.00 | 0.041 | 0.45 | 0.45 | 0.00 | 2.1 / 10.9 | 91.6 |
| big:s3:w9:hisway | 6.09 | > 5 |  | 5.99 |  | 0.322 | 0.00 |  |  |  |  |
| big:s3:w9:none:left | 6.09 | > 5 |  | 5.99 |  | 0.300 | 0.00 |  | 0.00 | 0.1 / 10.0 | 76.0 |
| big:s3:w9:none:right | 6.09 | > 5 |  | 5.99 |  | 0.162 | 0.28 |  | 0.20 | -1.5 / 8.2 | 63.8 |
| big:s3:w9:crouch:left | 6.09 | > 5 |  | 5.99 |  | 0.040 | 0.18 |  | 0.00 | 0.3 / 2.1 | 34.3 |
| big:s3:w9:crouch:right | 6.09 | > 5 |  | 5.99 |  | 0.040 | 0.18 |  | 0.00 | -1.1 / 2.1 | 32.8 |
| big:s3:w9:compress:left | 6.09 | > 5 |  | 5.99 |  | 0.322 | 0.00 |  | 0.00 | -2.1 / 3.7 | 35.7 |
| big:s3:w9:compress:right | 6.09 | > 5 |  | 5.99 |  | 0.322 | 0.00 |  | 0.00 | -2.7 / 4.0 | 43.4 |
| big:s3:w9:snap:left | 6.09 | 4.25 | balance | 5.99 | 0.00 | 0.000 | 0.42 | 0.42 | 0.00 | 0.7 / 4.5 | 54.6 |
| big:s3:w9:snap:right | 6.09 | 4.28 | balance | 5.99 | 0.00 | 0.000 | 0.45 | 0.45 | 0.00 | 0.1 / 9.3 | 53.6 |
| big:s3:w10:hisway | 3.23 | 1.35 | wave | 0.87 | -0.36 | 0.030 | 0.13 | 0.13 |  |  |  |
| big:s3:w10:none:left | 3.23 | 1.77 | wave | 0.87 | -0.38 | 0.000 | 0.22 | 0.22 | fell | -2.1 / — | 130.1 |
| big:s3:w10:none:right | 3.23 | 1.77 | wave | 0.87 | -0.38 | 0.000 | 0.22 | 0.22 | fell | 2.1 / — | 29.6 |
| big:s3:w10:crouch:left | 3.23 | 1.55 | wave | 0.87 | -0.37 | 0.088 | 0.02 | 0.00 | fell | -1.9 / — | 18.6 |
| big:s3:w10:crouch:right | 3.23 | 1.55 | wave | 0.87 | -0.37 | 0.088 | 0.02 | 0.00 | fell | 1.9 / — | 55.0 |
| big:s3:w10:compress:left | 3.23 | 1.42 | wave | 0.87 | -0.37 | 0.024 | 0.12 | 0.12 | fell | — / — | 14.3 |
| big:s3:w10:compress:right | 3.23 | 1.42 | wave | 0.87 | -0.37 | 0.024 | 0.12 | 0.12 | fell | — / — | 14.8 |
| big:s3:w10:snap:left | 3.23 | 1.03 | wave | 0.87 | -0.37 | 0.000 | 0.12 | 0.12 | fell | — / — | 24.9 |
| big:s3:w10:snap:right | 3.23 | 1.03 | wave | 0.87 | -0.37 | 0.000 | 0.12 | 0.12 | fell | — / — | -14.5 |
| big:s3:w13:hisway | 5.33 | > 5 |  | 5.95 |  | 0.324 | 0.00 |  |  |  |  |
| big:s3:w13:none:left | 5.33 | 2.90 | balance | 5.95 | 0.00 | 0.138 | 0.45 | 0.03 | 0.15 | -1.3 / 7.7 | 83.3 |
| big:s3:w13:none:right | 5.33 | 2.85 | balance | 5.95 | 0.00 | 0.000 | 0.47 | 0.05 | 0.18 | -0.2 / 10.7 | 124.2 |
| big:s3:w13:crouch:left | 5.33 | 2.77 | balance | 5.95 | 0.00 | 0.000 | 0.47 | 0.37 | 0.00 | -1.9 / 4.0 | 81.4 |
| big:s3:w13:crouch:right | 5.33 | 2.72 | balance | 5.95 | 0.00 | 0.000 | 0.55 | 0.40 | 0.00 | -0.5 / 4.8 | 90.2 |
| big:s3:w13:compress:left | 5.33 | > 5 |  | 5.95 |  | 0.324 | 0.00 |  | 0.00 | -0.9 / 5.2 | 43.4 |
| big:s3:w13:compress:right | 5.33 | 2.88 | balance | 5.95 | 0.00 | 0.197 | 0.17 | 0.02 | 0.00 | -2.8 / 4.1 | 68.3 |
| big:s3:w13:snap:left | 5.33 | 2.37 | balance | 5.95 | 0.00 | 0.051 | 0.03 | 0.03 | 0.00 | -0.6 / 8.3 | 99.2 |
| big:s3:w13:snap:right | 5.33 | 2.75 | balance | 5.95 | 0.00 | 0.000 | 0.63 | 0.63 | 0.00 | 0.4 / 5.9 | 136.6 |

## Against the baseline (full, build `&cueLater=on&plantFloor=6&legTwist=braced`, 2026-12-02T10:50:35.084Z)

**This run's build is `&cueLater=on&plantFloor=6&legTwist=braced&deckHollow=dry`, not the baseline's.**

| group | balance falls (now / baseline) | wave | whitewater | lasted 5 s |
| --- | --- | --- | --- | --- |
| tw-catch | 10 / 11 | 0 / 0 | 0 / 0 | 3 / 2 |
| tw-ride | 13 / 13 | 0 / 0 | 0 / 0 | 0 / 0 |
| med | 16 / 16 | 14 / 14 | 2 / 3 | 7 / 6 |
| big | 49 / 52 | 54 / 54 | 1 / 3 | 58 / 53 |

**Regressions: 22.**
- FAIL big:s1:w5:compress:right: lowest reserve 0.007, baseline 0.163 (−0.156)
- FAIL big:s1:w6:none:left: falls sooner, +4.52 s against +4.78 s (balance)
- FAIL big:s1:w9:snap:right: falls sooner, +3.07 s against +3.65 s (balance)
- FAIL big:s2:w10:crouch:left: falls sooner, +2.62 s against +3.70 s (balance)
- FAIL big:s2:w10:compress:left: falls sooner, +2.62 s against +3.77 s (balance)
- FAIL big:s2:w12:crouch:right: lowest reserve 0.025, baseline 0.129 (−0.104)
- FAIL big:s2:w16:crouch:right: lowest reserve 0.000, baseline 0.193 (−0.193)
- FAIL big:s3:w6:none:right: falls sooner, +2.45 s against +2.82 s (balance)
- FAIL big:s3:w6:compress:right: lowest reserve 0.126, baseline 0.395 (−0.269)
- FAIL big:s3:w7:snap:right: falls sooner, +3.32 s against +4.35 s (balance)
- FAIL big:s3:w13:crouch:left: lasted 5 s in the baseline, now falls at +2.77 s (balance)
- FAIL big:s3:w13:crouch:right: lasted 5 s in the baseline, now falls at +2.72 s (balance)
- FAIL big:s3:w13:compress:right: falls sooner, +2.88 s against +4.57 s (balance)
- FAIL big:s3:w13:snap:left: falls sooner, +2.37 s against +4.10 s (balance)
- FAIL big:s3:w13:snap:right: falls sooner, +2.75 s against +4.30 s (balance)
- FAIL med:s2:w11:none:left: falls sooner, +3.32 s against +3.75 s (balance)
- FAIL med:s2:w11:none:right: falls sooner, +3.25 s against +4.02 s (balance)
- FAIL med:s3:w6:none:right: falls sooner, +3.25 s against +4.77 s (balance)
- FAIL tw-catch:compress:right: falls sooner, +3.62 s against +4.28 s (balance)
- FAIL tw-ride:none:straight: falls sooner, +2.18 s against +2.57 s (balance)
- FAIL tw-ride:compress:straight: falls sooner, +2.02 s against +2.57 s (balance)
- FAIL tw-ride:hisway: falls sooner, +2.02 s against +2.57 s (balance)

**Improvements: 63** (not written into the baseline without `--update-baseline`).
- big:s1:w6:none:right: falls later, +4.95 s against +4.65 s
- big:s1:w6:compress:left: lowest reserve 0.295, baseline 0.049
- big:s1:w6:snap:right: falls later, +3.70 s against +3.30 s
- big:s1:w9:none:right: falls later, +2.82 s against +2.30 s
- big:s1:w9:compress:right: lowest reserve 0.201, baseline 0.027
- big:s1:w11:none:left: lowest reserve 0.243, baseline 0.000
- big:s1:w11:none:left: fell at +4.87 s in the baseline, now lasts 5 s
- big:s1:w11:none:right: lowest reserve 0.241, baseline 0.000
- big:s1:w11:none:right: fell at +4.85 s in the baseline, now lasts 5 s
- big:s1:w11:snap:left: falls later, +4.55 s against +3.78 s
- big:s1:w11:snap:right: falls later, +4.17 s against +3.68 s
- big:s1:w13:compress:left: falls later, +1.83 s against +1.43 s
- big:s1:w13:compress:right: falls later, +2.45 s against +1.48 s
- big:s2:w6:none:left: lowest reserve 0.221, baseline 0.000
- big:s2:w6:snap:left: fell at +4.43 s in the baseline, now lasts 5 s
- big:s2:w6:snap:right: lowest reserve 0.174, baseline 0.000
- big:s2:w6:snap:right: fell at +4.08 s in the baseline, now lasts 5 s
- big:s2:w10:none:right: falls later, +2.80 s against +2.52 s
- big:s2:w10:compress:right: falls later, +3.07 s against +2.70 s
- big:s2:w10:snap:right: falls later, +4.05 s against +2.77 s
- big:s2:w12:compress:left: falls later, +2.67 s against +2.40 s
- big:s2:w15:snap:right: lowest reserve 0.136, baseline 0.018
- big:s2:w16:hisway: falls later, +4.43 s against +3.87 s
- big:s2:w16:none:left: falls later, +3.98 s against +3.42 s
- big:s2:w16:none:right: falls later, +3.87 s against +3.60 s
- big:s2:w16:crouch:left: falls later, +4.35 s against +3.52 s
- big:s2:w16:crouch:right: falls later, +4.10 s against +3.42 s
- big:s2:w16:compress:left: falls later, +4.20 s against +3.28 s
- big:s2:w16:compress:right: falls later, +4.00 s against +3.67 s
- big:s3:w3:none:left: fell at +3.43 s in the baseline, now lasts 5 s
- big:s3:w3:none:right: falls later, +3.88 s against +2.98 s
- big:s3:w3:snap:left: falls later, +3.72 s against +2.92 s
- big:s3:w6:none:left: fell at +2.82 s in the baseline, now lasts 5 s
- big:s3:w6:none:right: lowest reserve 0.146, baseline 0.000
- big:s3:w6:compress:left: lowest reserve 0.162, baseline 0.000
- big:s3:w6:compress:left: fell at +2.55 s in the baseline, now lasts 5 s
- big:s3:w6:snap:left: falls later, +3.32 s against +2.83 s
- big:s3:w7:snap:left: falls later, +4.55 s against +3.38 s
- big:s3:w9:snap:left: falls later, +4.25 s against +3.55 s
- big:s3:w13:compress:right: lowest reserve 0.197, baseline 0.000
- med:s1:w10:hisway: lowest reserve 0.361, baseline 0.130
- med:s1:w10:none:left: falls later, +4.70 s against +3.97 s
- med:s1:w10:none:right: falls later, +4.88 s against +4.42 s
- med:s2:w1:hisway: falls later, +3.75 s against +3.40 s
- med:s2:w1:none:left: falls later, +3.18 s against +2.87 s
- med:s2:w1:none:right: falls later, +3.28 s against +2.63 s
- med:s2:w2:hisway: lowest reserve 0.313, baseline 0.034
- med:s2:w2:none:left: fell at +3.90 s in the baseline, now lasts 5 s
- med:s2:w5:hisway: falls later, +3.17 s against +2.33 s
- med:s2:w6:hisway: lowest reserve 0.215, baseline 0.000
- med:s2:w6:none:left: falls later, +4.62 s against +1.93 s
- med:s2:w6:none:right: falls later, +3.35 s against +2.93 s
- med:s3:w5:none:right: falls later, +3.40 s against +2.63 s
- med:s3:w6:none:left: falls later, +3.77 s against +3.15 s
- med:s3:w12:none:left: falls later, +4.90 s against +4.28 s
- tw-catch:none:straight: fell at +4.67 s in the baseline, now lasts 5 s
- tw-catch:crouch:left: falls later, +3.88 s against +3.43 s
- tw-catch:crouch:right: falls later, +3.93 s against +3.12 s
- tw-ride:none:right: falls later, +3.52 s against +2.42 s
- tw-ride:crouch:left: falls later, +4.30 s against +3.57 s
- tw-ride:crouch:right: lowest reserve 0.138, baseline 0.000
- tw-ride:crouch:right: falls later, +4.73 s against +2.35 s
- tw-ride:snap:left: lowest reserve 0.127, baseline 0.000

**Other changes: 7.**
- big:s1:w8:hisway: falls sooner, +1.27 s against +1.53 s
- big:s2:w5:none:left: falls sooner, +2.02 s against +2.32 s
- big:s2:w5:none:right: falls sooner, +2.02 s against +2.32 s
- big:s2:w12:compress:right: falls sooner, +3.27 s against +3.63 s
- big:s2:w12:snap:left: falls sooner, +2.33 s against +2.72 s
- big:s3:w3:snap:right: cause whitewater → balance
- med:s2:w6:none:left: cause whitewater → balance
