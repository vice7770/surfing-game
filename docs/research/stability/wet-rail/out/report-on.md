# Stability full

The address: `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural&canyonMiddle=shifted&bandReach=lens&climbUnder=on&barEdge=soft&frameCap=lock&beachWalk=run&faceLight=midday&walkGait=smooth&fastRail=on&bothHeld=deeper&waterPicture=face&canyonLine=straight&canyonHold=on&legPace=feet&standRise=gentle&balanceKnees=off&foamLayer=steady&comeUp=quick&leanIn=quick&railWet=on`

203 rides from 33 processes, 0.0 min with 4 at once (re-read from the run's files). Times are seconds after the first standing frame; reserve is `balanceReserve` (red below 0.3); vW is the speed through the water, horizontal, m/s.

### The test wave, lying down (`testWave=catch`)

13 rides; 4 lasted 5 s; 9 fell (balance 9, wave 0, whitewater 0), 1 within 3 s.

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tw-catch:none:straight | 4.96 | > 5 |  | 6.82 |  | 0.000 | 0.25 |  |  |  |  |
| tw-catch:none:left | 4.96 | 3.93 | balance | 6.82 | 0.00 | 0.000 | 0.08 | 0.08 | 0.00 | -2.3 / 23.1 | 92.0 |
| tw-catch:none:right | 4.96 | 3.83 | balance | 6.82 | 0.00 | 0.000 | 0.08 | 0.08 | 0.00 | -2.4 / 22.7 | 90.3 |
| tw-catch:crouch:straight | 4.96 | > 5 |  | 6.82 |  | 0.000 | 0.28 |  |  |  |  |
| tw-catch:crouch:left | 4.96 | 3.73 | balance | 6.82 | 0.00 | 0.063 | 0.07 | 0.07 | 0.00 | 2.0 / 31.0 | 109.6 |
| tw-catch:crouch:right | 4.96 | 3.58 | balance | 6.82 | 0.00 | 0.062 | 0.07 | 0.07 | 0.00 | 1.9 / 30.8 | 110.3 |
| tw-catch:compress:straight | 4.96 | > 5 |  | 6.82 |  | 0.015 | 0.33 |  |  |  |  |
| tw-catch:compress:left | 4.96 | 3.45 | balance | 6.82 | 0.00 | 0.004 | 0.18 | 0.08 | 0.00 | 5.3 / 32.0 | 92.0 |
| tw-catch:compress:right | 4.96 | 3.42 | balance | 6.82 | 0.00 | 0.028 | 0.18 | 0.08 | 0.00 | 5.8 / 32.9 | 84.1 |
| tw-catch:snap:straight | 4.96 | 3.28 | balance | 6.82 | 0.00 | 0.000 | 0.27 | 0.27 |  |  |  |
| tw-catch:snap:left | 4.96 | 3.27 | balance | 6.82 | 0.00 | 0.025 | 0.12 | 0.12 | 0.00 | 1.0 / 14.2 | 54.2 |
| tw-catch:snap:right | 4.96 | 2.87 | balance | 6.82 | 0.00 | 0.000 | 0.27 | 0.27 | 0.00 | 1.4 / 17.1 | 76.2 |
| tw-catch:hisway | 4.96 | > 5 |  | 6.82 |  | 0.015 | 0.33 |  |  |  |  |

### The test wave, standing (`testWave=ride`)

13 rides; 6 lasted 5 s; 7 fell (balance 7, wave 0, whitewater 0).

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tw-ride:none:straight | 7.57 | 2.70 | balance | — | 0.00 | 0.000 | 0.45 | 0.40 |  |  |  |
| tw-ride:none:left | 7.57 | 4.28 | balance | — | 0.00 | 0.000 | 0.52 | 0.23 | 0.00 | -9.5 / 6.0 | 84.0 |
| tw-ride:none:right | 7.57 | > 5 |  | — |  | 0.265 | 0.05 |  | 0.00 | 2.9 / 27.4 | 80.0 |
| tw-ride:crouch:straight | 7.57 | > 5 |  | — |  | 0.223 | 0.12 |  |  |  |  |
| tw-ride:crouch:left | 7.57 | 2.92 | balance | — | 0.00 | 0.000 | 0.77 | 0.37 | 0.00 | -3.7 / 18.3 | 106.3 |
| tw-ride:crouch:right | 7.57 | > 5 |  | — |  | 0.223 | 0.32 |  | 0.17 | 4.1 / 31.7 | 85.9 |
| tw-ride:compress:straight | 7.57 | > 5 |  | — |  | 0.223 | 0.12 |  |  |  |  |
| tw-ride:compress:left | 7.57 | 4.15 | balance | — | 0.00 | 0.040 | 0.35 | 0.12 | 0.00 | -0.8 / 15.5 | 79.7 |
| tw-ride:compress:right | 7.57 | > 5 |  | — |  | 0.168 | 0.43 |  | 0.32 | 5.5 / 31.7 | 78.4 |
| tw-ride:snap:straight | 7.57 | 1.27 | balance | — | 0.00 | 0.065 | 0.20 | 0.10 |  |  |  |
| tw-ride:snap:left | 7.57 | 1.37 | balance | — | 0.00 | 0.108 | 0.20 | 0.10 | fell | — / — | -35.9 |
| tw-ride:snap:right | 7.57 | 1.35 | balance | — | 0.00 | 0.118 | 0.13 | 0.03 | fell | — / — | 160.3 |
| tw-ride:hisway | 7.57 | > 5 |  | — |  | 0.223 | 0.12 |  |  |  |  |

### Canyon B Medium, organic seeds 1–3

42 rides; 19 lasted 5 s; 23 fell (balance 21, wave 2, whitewater 0), 1 within 3 s.

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| med:s1:w6:hisway | 3.92 | > 5 |  | 4.18 |  | 0.391 | 0.00 |  |  |  |  |
| med:s1:w6:none:left | 3.92 | 4.47 | balance | 4.18 | 0.00 | 0.000 | 0.68 | 0.52 | 0.00 | 1.6 / 24.8 | 114.4 |
| med:s1:w6:none:right | 3.92 | 4.70 | balance | 4.18 | 0.00 | 0.000 | 0.47 | 0.18 | 0.00 | -10.5 / 9.3 | 103.7 |
| med:s1:w10:hisway | 4.39 | > 5 |  | 5.51 |  | 0.394 | 0.00 |  |  |  |  |
| med:s1:w10:none:left | 4.39 | > 5 |  | 5.51 |  | 0.000 | 0.25 |  | 0.00 | -1.7 / 21.6 | 79.3 |
| med:s1:w10:none:right | 4.39 | > 5 |  | 5.51 |  | 0.196 | 0.05 |  | 0.00 | -3.0 / 17.9 | 69.4 |
| med:s1:w11:hisway | 6.92 | > 5 |  | 7.60 |  | 0.030 | 0.22 |  |  |  |  |
| med:s1:w11:none:left | 6.92 | 4.57 | balance | 7.60 | 0.00 | 0.000 | 0.35 | 0.08 | 0.00 | -2.6 / 21.8 | 80.1 |
| med:s1:w11:none:right | 6.92 | 4.53 | balance | 7.60 | 0.00 | 0.000 | 0.47 | 0.22 | 0.00 | -2.6 / 21.0 | 75.0 |
| med:s2:w1:hisway | 6.99 | 4.25 | balance | 7.28 | 0.00 | 0.002 | 0.23 | 0.08 |  |  |  |
| med:s2:w1:none:left | 6.99 | 3.87 | balance | 7.28 | 0.00 | 0.000 | 0.07 | 0.07 | 0.00 | -2.6 / 21.6 | 74.3 |
| med:s2:w1:none:right | 6.99 | 3.83 | balance | 7.28 | 0.00 | 0.000 | 0.12 | 0.12 | 0.00 | -2.0 / 22.7 | 108.1 |
| med:s2:w2:hisway | 5.54 | > 5 |  | 6.32 |  | 0.345 | 0.00 |  |  |  |  |
| med:s2:w2:none:left | 5.54 | 5.02 | balance | 6.32 | 0.00 | 0.000 | 0.22 | 0.22 | 0.00 | -2.9 / 16.4 | 51.9 |
| med:s2:w2:none:right | 5.54 | > 5 |  | 6.32 |  | 0.000 | 0.20 |  | 0.00 | -2.4 / 17.1 | 56.1 |
| med:s2:w5:hisway | 3.88 | > 5 |  | 3.82 |  | 0.392 | 0.00 |  |  |  |  |
| med:s2:w5:none:left | 3.88 | 2.72 | balance | 3.82 | 0.00 | 0.000 | 0.23 | 0.23 | 0.00 | -1.2 / 7.8 | 93.7 |
| med:s2:w5:none:right | 3.88 | > 5 |  | 3.82 |  | 0.350 | 0.00 |  | 0.00 | -5.2 / -0.8 | 52.9 |
| med:s2:w6:hisway | 5.12 | > 5 |  | 6.58 |  | 0.371 | 0.00 |  |  |  |  |
| med:s2:w6:none:left | 5.12 | 4.63 | balance | 6.58 | 0.00 | 0.000 | 0.17 | 0.15 | 0.00 | -1.5 / 19.2 | 54.1 |
| med:s2:w6:none:right | 5.12 | > 5 |  | 6.58 |  | 0.000 | 0.25 |  | 0.00 | -3.2 / 16.6 | 51.8 |
| med:s2:w10:hisway | 6.75 | > 5 |  | 7.33 |  | 0.244 | 0.13 |  |  |  |  |
| med:s2:w10:none:left | 6.75 | 4.72 | balance | 7.33 | 0.00 | 0.000 | 0.38 | 0.27 | 0.00 | -1.3 / 20.0 | 57.8 |
| med:s2:w10:none:right | 6.75 | 4.75 | balance | 7.33 | 0.00 | 0.000 | 0.30 | 0.10 | 0.00 | -2.9 / 17.8 | 54.3 |
| med:s2:w11:hisway | 5.96 | > 5 |  | 6.68 |  | 0.094 | 0.10 |  |  |  |  |
| med:s2:w11:none:left | 5.96 | 4.18 | balance | 6.68 | 0.00 | 0.000 | 0.08 | 0.08 | 0.00 | -2.0 / 20.8 | 71.2 |
| med:s2:w11:none:right | 5.96 | 4.18 | balance | 6.68 | 0.00 | 0.000 | 0.08 | 0.08 | 0.00 | -2.3 / 20.3 | 72.8 |
| med:s3:w2:hisway | 6.70 | 4.93 | balance | 7.21 | 0.00 | 0.020 | 0.23 | 0.07 |  |  |  |
| med:s3:w2:none:left | 6.70 | 4.18 | balance | 7.21 | 0.00 | 0.000 | 0.22 | 0.22 | 0.00 | -1.6 / 22.0 | 77.7 |
| med:s3:w2:none:right | 6.70 | 4.30 | balance | 7.21 | 0.00 | 0.000 | 0.37 | 0.12 | 0.00 | -4.3 / 18.4 | 77.9 |
| med:s3:w3:hisway | 6.58 | > 5 |  | 2.93 |  | 0.000 | 0.47 |  |  |  |  |
| med:s3:w3:none:left | 6.58 | 4.25 | wave | 2.93 | -0.01 | 0.000 | 0.12 | 0.07 | 0.00 | -2.6 / 23.4 | 89.5 |
| med:s3:w3:none:right | 6.58 | 4.20 | wave | 2.93 | -0.01 | 0.000 | 0.27 | 0.15 | 0.00 | -3.0 / 22.3 | 76.0 |
| med:s3:w5:hisway | 4.19 | > 5 |  | 4.38 |  | 0.398 | 0.00 |  |  |  |  |
| med:s3:w5:none:left | 4.19 | > 5 |  | 4.38 |  | 0.222 | 0.23 |  | 0.00 | -7.5 / 12.5 | 104.5 |
| med:s3:w5:none:right | 4.19 | > 5 |  | 4.38 |  | 0.307 | 0.00 |  | 0.00 | -0.9 / 21.0 | 107.4 |
| med:s3:w8:hisway | 6.73 | 4.68 | balance | 6.67 | 0.00 | 0.023 | 0.20 | 0.07 |  |  |  |
| med:s3:w8:none:left | 6.73 | 4.10 | balance | 6.67 | 0.00 | 0.000 | 0.08 | 0.08 | 0.00 | -2.0 / 20.8 | 62.8 |
| med:s3:w8:none:right | 6.73 | 4.00 | balance | 6.67 | 0.00 | 0.000 | 0.08 | 0.08 | 0.00 | -3.0 / 19.6 | 68.5 |
| med:s3:w11:hisway | 4.46 | > 5 |  | 5.61 |  | 0.419 | 0.00 |  |  |  |  |
| med:s3:w11:none:left | 4.46 | 5.00 | balance | 5.61 | 0.00 | 0.000 | 0.15 | 0.15 | 0.00 | -2.2 / 19.1 | 71.1 |
| med:s3:w11:none:right | 4.46 | > 5 |  | 5.61 |  | 0.347 | 0.00 |  | 0.00 | -2.6 / 16.7 | 69.2 |

### Canyon B at the Big swell (Hs 2.4 m, Tp 14 s), organic seeds 1–3

135 rides; 79 lasted 5 s; 56 fell (balance 38, wave 18, whitewater 0), 37 within 3 s.

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| big:s1:w6:hisway | 4.34 | > 5 |  | 5.58 |  | 0.365 | 0.00 |  |  |  |  |
| big:s1:w6:none:left | 4.34 | > 5 |  | 5.58 |  | 0.200 | 0.22 |  | 0.00 | -3.3 / 17.8 | 57.9 |
| big:s1:w6:none:right | 4.34 | > 5 |  | 5.58 |  | 0.219 | 0.17 |  | 0.00 | -3.3 / 16.7 | 56.2 |
| big:s1:w6:crouch:left | 4.34 | > 5 |  | 5.58 |  | 0.173 | 0.22 |  | 0.00 | -0.1 / 24.2 | 71.7 |
| big:s1:w6:crouch:right | 4.34 | > 5 |  | 5.58 |  | 0.181 | 0.28 |  | 0.00 | -0.1 / 23.2 | 67.4 |
| big:s1:w6:compress:left | 4.34 | > 5 |  | 5.58 |  | 0.208 | 0.27 |  | 0.00 | 2.0 / 27.0 | 65.2 |
| big:s1:w6:compress:right | 4.34 | > 5 |  | 5.58 |  | 0.214 | 0.25 |  | 0.00 | 1.7 / 25.1 | 61.4 |
| big:s1:w6:snap:left | 4.34 | 4.45 | balance | 5.58 | 0.00 | 0.000 | 0.85 | 0.25 | 0.00 | -1.9 / 19.3 | 115.1 |
| big:s1:w6:snap:right | 4.34 | 4.37 | balance | 5.58 | 0.00 | 0.011 | 0.42 | 0.12 | 0.00 | 1.8 / 12.3 | 83.6 |
| big:s1:w8:hisway | 3.99 | 2.15 | wave | 3.46 | 0.00 | 0.000 | 0.10 | 0.10 |  |  |  |
| big:s1:w8:none:left | 3.99 | 2.07 | wave | 3.46 | 0.00 | 0.000 | 0.40 | 0.40 | fell | 4.8 / 13.3 | 44.9 |
| big:s1:w8:none:right | 3.99 | 2.38 | wave | 3.46 | 0.00 | 0.000 | 0.42 | 0.42 | fell | -4.2 / -4.3 | 68.9 |
| big:s1:w8:crouch:left | 3.99 | 2.33 | wave | 3.46 | 0.00 | 0.000 | 0.20 | 0.20 | 0.00 | 5.0 / 23.6 | 133.1 |
| big:s1:w8:crouch:right | 3.99 | 2.38 | wave | 3.46 | 0.00 | 0.001 | 0.12 | 0.12 | 0.00 | -3.0 / -2.7 | 20.2 |
| big:s1:w8:compress:left | 3.99 | 2.33 | wave | 3.46 | 0.00 | 0.000 | 0.27 | 0.27 | 0.00 | 7.8 / 24.0 | 120.8 |
| big:s1:w8:compress:right | 3.99 | 2.22 | wave | 3.46 | 0.00 | 0.075 | 0.05 | 0.05 | 0.00 | -0.5 / 11.9 | 56.5 |
| big:s1:w8:snap:left | 3.99 | 1.57 | wave | 3.46 | 0.00 | 0.022 | 0.07 | 0.07 | fell | -8.1 / — | 18.3 |
| big:s1:w8:snap:right | 3.99 | 1.52 | wave | 3.46 | 0.00 | 0.095 | 0.05 | 0.05 | fell | 10.4 / — | 53.9 |
| big:s1:w9:hisway | 6.87 | > 5 |  | 7.79 |  | 0.361 | 0.00 |  |  |  |  |
| big:s1:w9:none:left | 6.87 | > 5 |  | 7.79 |  | 0.154 | 0.22 |  | 0.00 | -0.9 / 12.8 | 60.8 |
| big:s1:w9:none:right | 6.87 | > 5 |  | 7.79 |  | 0.177 | 0.18 |  | 0.00 | -0.4 / 13.1 | 60.7 |
| big:s1:w9:crouch:left | 6.87 | > 5 |  | 7.79 |  | 0.326 | 0.00 |  | 0.00 | 1.2 / 18.3 | 50.8 |
| big:s1:w9:crouch:right | 6.87 | > 5 |  | 7.79 |  | 0.327 | 0.00 |  | 0.00 | 1.6 / 19.2 | 52.2 |
| big:s1:w9:compress:left | 6.87 | > 5 |  | 7.79 |  | 0.259 | 0.20 |  | 0.00 | 2.8 / 21.7 | 56.2 |
| big:s1:w9:compress:right | 6.87 | > 5 |  | 7.79 |  | 0.238 | 0.22 |  | 0.00 | 3.2 / 22.6 | 59.7 |
| big:s1:w9:snap:left | 6.87 | 4.53 | balance | 7.79 | 0.00 | 0.000 | 0.47 | 0.10 | 0.00 | 1.0 / 5.4 | 47.5 |
| big:s1:w9:snap:right | 6.87 | > 5 |  | 7.79 |  | 0.094 | 0.10 |  | 0.00 | 0.2 / 12.7 | 66.7 |
| big:s1:w11:hisway | 4.40 | > 5 |  | 5.69 |  | 0.379 | 0.00 |  |  |  |  |
| big:s1:w11:none:left | 4.40 | > 5 |  | 5.69 |  | 0.214 | 0.22 |  | 0.00 | -2.0 / 18.8 | 55.5 |
| big:s1:w11:none:right | 4.40 | > 5 |  | 5.69 |  | 0.203 | 0.22 |  | 0.00 | -3.1 / 18.3 | 57.8 |
| big:s1:w11:crouch:left | 4.40 | > 5 |  | 5.69 |  | 0.176 | 0.22 |  | 0.00 | 1.3 / 25.1 | 67.8 |
| big:s1:w11:crouch:right | 4.40 | > 5 |  | 5.69 |  | 0.176 | 0.20 |  | 0.00 | 1.0 / 25.5 | 70.0 |
| big:s1:w11:compress:left | 4.40 | > 5 |  | 5.69 |  | 0.218 | 0.30 |  | 0.08 | 3.2 / 28.5 | 64.9 |
| big:s1:w11:compress:right | 4.40 | > 5 |  | 5.69 |  | 0.213 | 0.28 |  | 0.00 | 3.0 / 28.9 | 65.8 |
| big:s1:w11:snap:left | 4.40 | 4.82 | balance | 5.69 | 0.00 | 0.000 | 0.50 | 0.15 | 0.00 | 3.6 / 11.3 | 90.0 |
| big:s1:w11:snap:right | 4.40 | 2.23 | balance | 5.69 | 0.00 | 0.000 | 0.28 | 0.03 | 0.00 | -3.0 / 19.7 | 106.2 |
| big:s1:w13:hisway | 3.94 | 2.30 | wave | 3.47 | 0.00 | 0.071 | 0.03 | 0.03 |  |  |  |
| big:s1:w13:none:left | 3.94 | 1.93 | wave | 3.47 | 0.00 | 0.000 | 0.45 | 0.45 | fell | -3.2 / — | 27.8 |
| big:s1:w13:none:right | 3.94 | 1.93 | wave | 3.47 | 0.00 | 0.000 | 0.45 | 0.45 | fell | 3.1 / — | 73.5 |
| big:s1:w13:crouch:left | 3.94 | 2.15 | wave | 3.47 | 0.00 | 0.000 | 0.12 | 0.12 | 0.00 | -0.1 / 3.8 | 14.9 |
| big:s1:w13:crouch:right | 3.94 | 2.15 | wave | 3.47 | 0.00 | 0.000 | 0.12 | 0.12 | 0.00 | 0.1 / -3.8 | 6.5 |
| big:s1:w13:compress:left | 3.94 | 2.15 | wave | 3.47 | 0.00 | 0.000 | 0.23 | 0.22 | fell | 5.1 / 11.9 | 120.3 |
| big:s1:w13:compress:right | 3.94 | 2.08 | wave | 3.47 | 0.00 | 0.079 | 0.07 | 0.05 | 0.00 | 1.1 / 12.4 | 57.1 |
| big:s1:w13:snap:left | 3.94 | 1.63 | wave | 3.47 | 0.00 | 0.000 | 0.30 | 0.30 | fell | 6.3 / — | 121.7 |
| big:s1:w13:snap:right | 3.94 | 1.62 | wave | 3.47 | 0.00 | 0.000 | 0.32 | 0.32 | fell | 3.5 / — | 65.6 |
| big:s2:w6:hisway | 5.19 | > 5 |  | 6.21 |  | 0.391 | 0.00 |  |  |  |  |
| big:s2:w6:none:left | 5.19 | > 5 |  | 6.21 |  | 0.173 | 0.25 |  | 0.00 | -3.0 / 18.7 | 58.0 |
| big:s2:w6:none:right | 5.19 | > 5 |  | 6.21 |  | 0.184 | 0.25 |  | 0.00 | -3.3 / 17.8 | 57.3 |
| big:s2:w6:crouch:left | 5.19 | > 5 |  | 6.21 |  | 0.187 | 0.20 |  | 0.00 | 0.1 / 24.4 | 70.5 |
| big:s2:w6:crouch:right | 5.19 | > 5 |  | 6.21 |  | 0.198 | 0.20 |  | 0.00 | 0.0 / 23.7 | 67.5 |
| big:s2:w6:compress:left | 5.19 | > 5 |  | 6.21 |  | 0.214 | 0.52 |  | 0.03 | 2.0 / 28.3 | 66.3 |
| big:s2:w6:compress:right | 5.19 | > 5 |  | 6.21 |  | 0.226 | 0.42 |  | 0.03 | 1.9 / 27.5 | 66.3 |
| big:s2:w6:snap:left | 5.19 | 3.50 | balance | 6.21 | 0.00 | 0.000 | 0.72 | 0.15 | 0.00 | 4.8 / 10.3 | 147.1 |
| big:s2:w6:snap:right | 5.19 | 4.70 | balance | 6.21 | 0.00 | 0.000 | 0.65 | 0.13 | 0.00 | -2.5 / 15.0 | 112.3 |
| big:s2:w9:hisway | 4.35 | > 5 |  | 3.75 |  | 0.346 | 0.00 |  |  |  |  |
| big:s2:w9:none:left | 4.35 | 2.30 | balance | 3.75 | 0.00 | 0.151 | 0.18 | 0.02 | 0.00 | -1.1 / 13.7 | 109.5 |
| big:s2:w9:none:right | 4.35 | > 5 |  | 3.75 |  | 0.171 | 0.23 |  | 0.00 | -7.6 / 7.7 | 85.4 |
| big:s2:w9:crouch:left | 4.35 | > 5 |  | 3.75 |  | 0.425 | 0.00 |  | 0.00 | -0.4 / 7.9 | 45.4 |
| big:s2:w9:crouch:right | 4.35 | > 5 |  | 3.75 |  | 0.427 | 0.00 |  | 0.00 | -0.5 / 6.9 | 31.1 |
| big:s2:w9:compress:left | 4.35 | > 5 |  | 3.75 |  | 0.386 | 0.00 |  | 0.00 | -0.7 / 16.6 | 76.8 |
| big:s2:w9:compress:right | 4.35 | > 5 |  | 3.75 |  | 0.406 | 0.00 |  | 0.00 | -0.7 / 14.8 | 73.1 |
| big:s2:w9:snap:left | 4.35 | 1.95 | balance | 3.75 | 0.00 | 0.000 | 0.10 | 0.03 | fell | -8.0 / — | 196.2 |
| big:s2:w9:snap:right | 4.35 | 2.40 | balance | 3.75 | 0.00 | 0.000 | 0.37 | 0.03 | 0.08 | 2.7 / 40.0 | 186.2 |
| big:s2:w10:hisway | 4.64 | > 5 |  | 5.31 |  | 0.387 | 0.00 |  |  |  |  |
| big:s2:w10:none:left | 4.64 | > 5 |  | 5.31 |  | 0.141 | 0.27 |  | 0.00 | -3.0 / 15.5 | 65.7 |
| big:s2:w10:none:right | 4.64 | > 5 |  | 5.31 |  | 0.161 | 0.27 |  | 0.00 | -3.8 / 13.4 | 54.5 |
| big:s2:w10:crouch:left | 4.64 | > 5 |  | 5.31 |  | 0.225 | 0.32 |  | 0.00 | 0.0 / 15.0 | 85.1 |
| big:s2:w10:crouch:right | 4.64 | > 5 |  | 5.31 |  | 0.252 | 0.23 |  | 0.00 | 0.1 / 13.9 | 74.8 |
| big:s2:w10:compress:left | 4.64 | > 5 |  | 5.31 |  | 0.234 | 0.20 |  | 0.07 | 1.7 / 16.6 | 62.7 |
| big:s2:w10:compress:right | 4.64 | > 5 |  | 5.31 |  | 0.265 | 0.17 |  | 0.07 | 1.6 / 15.3 | 58.5 |
| big:s2:w10:snap:left | 4.64 | 2.47 | balance | 5.31 | 0.00 | 0.000 | 0.37 | 0.08 | 0.13 | 0.2 / 25.0 | 114.8 |
| big:s2:w10:snap:right | 4.64 | 3.27 | balance | 5.31 | 0.00 | 0.000 | 0.77 | 0.38 | 0.20 | -1.5 / 11.2 | 120.1 |
| big:s2:w15:hisway | 6.19 | > 5 |  | 5.83 |  | 0.334 | 0.00 |  |  |  |  |
| big:s2:w15:none:left | 6.19 | > 5 |  | 5.83 |  | 0.227 | 0.20 |  | 0.00 | -2.9 / 10.3 | 54.1 |
| big:s2:w15:none:right | 6.19 | > 5 |  | 5.83 |  | 0.236 | 0.20 |  | 0.00 | -2.4 / 10.9 | 52.7 |
| big:s2:w15:crouch:left | 6.19 | > 5 |  | 5.83 |  | 0.334 | 0.00 |  | 0.00 | -0.4 / 14.7 | 70.2 |
| big:s2:w15:crouch:right | 6.19 | > 5 |  | 5.83 |  | 0.334 | 0.00 |  | 0.00 | -0.1 / 15.4 | 67.4 |
| big:s2:w15:compress:left | 6.19 | > 5 |  | 5.83 |  | 0.313 | 0.00 |  | 0.00 | 1.1 / 15.7 | 52.6 |
| big:s2:w15:compress:right | 6.19 | > 5 |  | 5.83 |  | 0.320 | 0.00 |  | 0.00 | 1.5 / 16.4 | 54.3 |
| big:s2:w15:snap:left | 6.19 | 4.83 | balance | 5.83 | 0.00 | 0.000 | 0.37 | 0.37 | 0.00 | -1.1 / 10.2 | 50.1 |
| big:s2:w15:snap:right | 6.19 | 4.98 | balance | 5.83 | 0.00 | 0.006 | 0.18 | 0.18 | 0.00 | 0.5 / 7.1 | 41.5 |
| big:s2:w16:hisway | 6.72 | > 5 |  | 7.67 |  | 0.290 | 0.10 |  |  |  |  |
| big:s2:w16:none:left | 6.72 | 4.10 | balance | 7.67 | 0.00 | 0.000 | 0.37 | 0.10 | 0.00 | -1.5 / 20.9 | 119.1 |
| big:s2:w16:none:right | 6.72 | 4.38 | balance | 7.67 | 0.00 | 0.000 | 0.42 | 0.12 | 0.00 | -1.8 / 20.1 | 114.6 |
| big:s2:w16:crouch:left | 6.72 | 3.98 | balance | 7.67 | 0.00 | 0.000 | 0.25 | 0.12 | 0.00 | 1.7 / 27.8 | 128.1 |
| big:s2:w16:crouch:right | 6.72 | 4.18 | balance | 7.67 | 0.00 | 0.040 | 0.20 | 0.08 | 0.00 | 1.4 / 26.9 | 118.4 |
| big:s2:w16:compress:left | 6.72 | 3.62 | balance | 7.67 | 0.00 | 0.003 | 0.45 | 0.10 | 0.00 | 3.8 / 33.9 | 114.9 |
| big:s2:w16:compress:right | 6.72 | 3.92 | balance | 7.67 | 0.00 | 0.055 | 0.40 | 0.07 | 0.00 | 3.7 / 32.8 | 109.5 |
| big:s2:w16:snap:left | 6.72 | 3.02 | balance | 7.67 | 0.00 | 0.000 | 0.77 | 0.38 | 0.00 | 0.6 / 16.8 | 211.9 |
| big:s2:w16:snap:right | 6.72 | 2.95 | balance | 7.67 | 0.00 | 0.000 | 0.50 | 0.38 | 0.00 | -0.8 / 14.4 | 165.3 |
| big:s3:w3:hisway | 5.56 | > 5 |  | 6.18 |  | 0.354 | 0.00 |  |  |  |  |
| big:s3:w3:none:left | 5.56 | > 5 |  | 6.18 |  | 0.037 | 0.28 |  | 0.00 | -3.4 / 12.7 | 61.5 |
| big:s3:w3:none:right | 5.56 | > 5 |  | 6.18 |  | 0.094 | 0.23 |  | 0.00 | -0.7 / 15.2 | 62.5 |
| big:s3:w3:crouch:left | 5.56 | > 5 |  | 6.18 |  | 0.139 | 0.50 |  | 0.00 | 0.9 / 18.0 | 67.1 |
| big:s3:w3:crouch:right | 5.56 | 2.08 | balance | 6.18 | 0.00 | 0.025 | 0.52 | 0.05 | 0.00 | 2.0 / 20.3 | 82.1 |
| big:s3:w3:compress:left | 5.56 | > 5 |  | 6.18 |  | 0.122 | 0.30 |  | 0.00 | 2.5 / 23.1 | 66.9 |
| big:s3:w3:compress:right | 5.56 | > 5 |  | 6.18 |  | 0.000 | 0.45 |  | 0.00 | 3.8 / 25.8 | 86.7 |
| big:s3:w3:snap:left | 5.56 | 2.28 | balance | 6.18 | 0.00 | 0.000 | 0.55 | 0.25 | 0.00 | -5.3 / 0.1 | 96.7 |
| big:s3:w3:snap:right | 5.56 | 2.50 | balance | 6.18 | 0.00 | 0.000 | 0.65 | 0.55 | fell | 11.2 / 28.1 | 185.6 |
| big:s3:w6:hisway | 4.46 | > 5 |  | 4.61 |  | 0.398 | 0.00 |  |  |  |  |
| big:s3:w6:none:left | 4.46 | > 5 |  | 4.61 |  | 0.211 | 0.15 |  | 0.00 | -4.7 / 9.5 | 86.3 |
| big:s3:w6:none:right | 4.46 | > 5 |  | 4.61 |  | 0.265 | 0.10 |  | 0.00 | -2.4 / 11.5 | 84.5 |
| big:s3:w6:crouch:left | 4.46 | > 5 |  | 4.61 |  | 0.398 | 0.00 |  | 0.00 | -1.0 / 12.0 | 46.4 |
| big:s3:w6:crouch:right | 4.46 | > 5 |  | 4.61 |  | 0.398 | 0.00 |  | 0.00 | -1.3 / 11.0 | 45.2 |
| big:s3:w6:compress:left | 4.46 | > 5 |  | 4.61 |  | 0.336 | 0.00 |  | 0.00 | -0.0 / 20.3 | 76.8 |
| big:s3:w6:compress:right | 4.46 | > 5 |  | 4.61 |  | 0.353 | 0.00 |  | 0.00 | -0.2 / 19.2 | 73.6 |
| big:s3:w6:snap:left | 4.46 | 3.77 | balance | 4.61 | 0.00 | 0.002 | 0.30 | 0.30 | 0.00 | 3.3 / 10.6 | 73.8 |
| big:s3:w6:snap:right | 4.46 | 2.27 | balance | 4.61 | 0.00 | 0.000 | 0.30 | 0.30 | fell | -7.2 / 21.1 | 349.3 |
| big:s3:w9:hisway | 5.62 | > 5 |  | 5.81 |  | 0.347 | 0.00 |  |  |  |  |
| big:s3:w9:none:left | 5.62 | > 5 |  | 5.81 |  | 0.251 | 0.15 |  | 0.00 | -3.0 / 12.4 | 54.9 |
| big:s3:w9:none:right | 5.62 | > 5 |  | 5.81 |  | 0.242 | 0.18 |  | 0.00 | -2.4 / 13.4 | 57.2 |
| big:s3:w9:crouch:left | 5.62 | > 5 |  | 5.81 |  | 0.347 | 0.00 |  | 0.00 | 0.3 / 18.1 | 65.1 |
| big:s3:w9:crouch:right | 5.62 | > 5 |  | 5.81 |  | 0.347 | 0.00 |  | 0.00 | -0.3 / 17.5 | 67.4 |
| big:s3:w9:compress:left | 5.62 | > 5 |  | 5.81 |  | 0.335 | 0.00 |  | 0.00 | 2.0 / 18.6 | 57.3 |
| big:s3:w9:compress:right | 5.62 | > 5 |  | 5.81 |  | 0.347 | 0.00 |  | 0.00 | 1.7 / 18.6 | 58.0 |
| big:s3:w9:snap:left | 5.62 | 4.40 | balance | 5.81 | 0.00 | 0.044 | 0.37 | 0.12 | 0.00 | -0.5 / 6.9 | 75.6 |
| big:s3:w9:snap:right | 5.62 | 4.53 | balance | 5.81 | 0.00 | 0.000 | 0.23 | 0.23 | 0.00 | 0.4 / 12.4 | 55.3 |
| big:s3:w12:hisway | 6.48 | > 5 |  | 4.38 |  | 0.116 | 0.23 |  |  |  |  |
| big:s3:w12:none:left | 6.48 | 1.67 | balance | 4.38 | 0.00 | 0.065 | 0.08 | 0.08 | fell | 1.1 / — | 32.1 |
| big:s3:w12:none:right | 6.48 | 1.62 | balance | 4.38 | 0.00 | 0.044 | 0.13 | 0.13 | fell | -3.3 / — | 31.9 |
| big:s3:w12:crouch:left | 6.48 | 1.83 | balance | 4.38 | 0.00 | 0.000 | 0.37 | 0.25 | fell | 3.0 / — | 59.8 |
| big:s3:w12:crouch:right | 6.48 | 1.80 | balance | 4.38 | 0.00 | 0.079 | 0.35 | 0.23 | fell | 1.2 / — | 61.0 |
| big:s3:w12:compress:left | 6.48 | 1.70 | balance | 4.38 | 0.00 | 0.000 | 0.30 | 0.12 | fell | 3.7 / — | 83.9 |
| big:s3:w12:compress:right | 6.48 | 1.70 | balance | 4.38 | 0.00 | 0.004 | 0.27 | 0.08 | fell | 1.9 / — | 76.9 |
| big:s3:w12:snap:left | 6.48 | 1.50 | balance | 4.38 | 0.00 | 0.000 | 0.13 | 0.13 | fell | — / — | 37.8 |
| big:s3:w12:snap:right | 6.48 | 1.55 | balance | 4.38 | 0.00 | 0.000 | 0.27 | 0.20 | fell | 14.1 / — | 212.2 |
| big:s3:w13:hisway | 5.96 | > 5 |  | 6.29 |  | 0.355 | 0.00 |  |  |  |  |
| big:s3:w13:none:left | 5.96 | 2.23 | balance | 6.29 | 0.00 | 0.029 | 0.35 | 0.07 | 0.00 | -3.7 / 16.0 | 65.8 |
| big:s3:w13:none:right | 5.96 | > 5 |  | 6.29 |  | 0.116 | 0.27 |  | 0.00 | -1.7 / 17.4 | 66.2 |
| big:s3:w13:crouch:left | 5.96 | > 5 |  | 6.29 |  | 0.237 | 0.33 |  | 0.00 | 0.3 / 21.7 | 67.2 |
| big:s3:w13:crouch:right | 5.96 | > 5 |  | 6.29 |  | 0.236 | 0.30 |  | 0.00 | 1.1 / 22.4 | 65.6 |
| big:s3:w13:compress:left | 5.96 | > 5 |  | 6.29 |  | 0.175 | 0.53 |  | 0.00 | 1.5 / 22.9 | 62.8 |
| big:s3:w13:compress:right | 5.96 | > 5 |  | 6.29 |  | 0.196 | 0.53 |  | 0.00 | 2.3 / 23.6 | 60.0 |
| big:s3:w13:snap:left | 5.96 | > 5 |  | 6.29 |  | 0.086 | 0.55 |  | 0.00 | -1.9 / 9.6 | 79.4 |
| big:s3:w13:snap:right | 5.96 | > 5 |  | 6.29 |  | 0.147 | 0.22 |  | 0.03 | 0.9 / 16.3 | 73.3 |

## Against the baseline (full, 2026-12-23T01:49:14.799Z)

**This run's address is not the baseline's: 1 switches differ.**

| switch | this run | the baseline |
| --- | --- | --- |
| railWet | on | not set |

| group | balance falls (now / baseline) | wave | whitewater | lasted 5 s |
| --- | --- | --- | --- | --- |
| tw-catch | 9 / 9 | 0 / 0 | 0 / 0 | 4 / 4 |
| tw-ride | 7 / 6 | 0 / 0 | 0 / 0 | 6 / 7 |
| med | 21 / 16 | 2 / 2 | 0 / 0 | 19 / 24 |
| big | 38 / 41 | 18 / 18 | 0 / 0 | 79 / 76 |

**Regressions: 27.**
- FAIL big:s1:w9:snap:left: lowest reserve 0.000, baseline 0.163 (−0.163)
- FAIL big:s1:w11:snap:left: lasted 5 s in the baseline, now falls at +4.82 s (balance)
- FAIL big:s1:w11:snap:left: lowest reserve 0.000, baseline 0.250 (−0.250)
- FAIL big:s1:w11:snap:right: falls sooner, +2.23 s against +4.82 s (balance)
- FAIL big:s2:w6:snap:left: lasted 5 s in the baseline, now falls at +3.50 s (balance)
- FAIL big:s2:w6:snap:left: lowest reserve 0.000, baseline 0.113 (−0.113)
- FAIL big:s2:w9:snap:left: falls sooner, +1.95 s against +3.05 s (balance)
- FAIL big:s2:w9:snap:right: falls sooner, +2.40 s against +2.82 s (balance)
- FAIL big:s3:w3:crouch:left: lowest reserve 0.139, baseline 0.251 (−0.111)
- FAIL big:s3:w3:compress:right: lowest reserve 0.000, baseline 0.123 (−0.123)
- FAIL big:s3:w3:snap:left: lowest reserve 0.000, baseline 0.106 (−0.106)
- FAIL big:s3:w3:snap:right: falls sooner, +2.50 s against +3.13 s (balance)
- FAIL big:s3:w6:snap:right: falls sooner, +2.27 s against +3.55 s (balance)
- FAIL big:s3:w12:snap:left: falls sooner, +1.50 s against +4.28 s (balance)
- FAIL big:s3:w13:none:left: lasted 5 s in the baseline, now falls at +2.23 s (balance)
- FAIL med:s1:w6:none:left: lasted 5 s in the baseline, now falls at +4.47 s (balance)
- FAIL med:s1:w6:none:right: lasted 5 s in the baseline, now falls at +4.70 s (balance)
- FAIL med:s1:w6:none:right: lowest reserve 0.000, baseline 0.113 (−0.113)
- FAIL med:s1:w10:none:left: lowest reserve 0.000, baseline 0.255 (−0.255)
- FAIL med:s1:w11:hisway: lowest reserve 0.030, baseline 0.131 (−0.101)
- FAIL med:s2:w5:none:left: lasted 5 s in the baseline, now falls at +2.72 s (balance)
- FAIL med:s2:w5:none:left: lowest reserve 0.000, baseline 0.393 (−0.393)
- FAIL med:s3:w2:hisway: lasted 5 s in the baseline, now falls at +4.93 s (balance)
- FAIL med:s3:w8:hisway: lasted 5 s in the baseline, now falls at +4.68 s (balance)
- FAIL tw-catch:snap:straight: falls sooner, +3.28 s against +3.67 s (balance)
- FAIL tw-ride:none:left: lasted 5 s in the baseline, now falls at +4.28 s (balance)
- FAIL tw-ride:none:left: lowest reserve 0.000, baseline 0.111 (−0.111)

**Improvements: 20** (not written into the baseline without `--update-baseline`).
- big:s1:w9:snap:left: falls later, +4.53 s against +4.03 s
- big:s1:w9:snap:right: fell at +3.93 s in the baseline, now lasts 5 s
- big:s2:w9:none:left: lowest reserve 0.151, baseline 0.013
- big:s2:w9:none:right: lowest reserve 0.171, baseline 0.018
- big:s2:w9:none:right: fell at +2.33 s in the baseline, now lasts 5 s
- big:s2:w9:compress:left: lowest reserve 0.386, baseline 0.052
- big:s2:w9:compress:left: fell at +2.40 s in the baseline, now lasts 5 s
- big:s2:w9:compress:right: lowest reserve 0.406, baseline 0.059
- big:s2:w9:compress:right: fell at +2.20 s in the baseline, now lasts 5 s
- big:s2:w15:snap:left: falls later, +4.83 s against +2.87 s
- big:s2:w15:snap:right: falls later, +4.98 s against +3.70 s
- big:s3:w6:snap:left: falls later, +3.77 s against +3.20 s
- big:s3:w9:snap:left: falls later, +4.40 s against +4.10 s
- big:s3:w9:snap:right: falls later, +4.53 s against +4.23 s
- big:s3:w13:snap:left: fell at +2.62 s in the baseline, now lasts 5 s
- big:s3:w13:snap:right: lowest reserve 0.147, baseline 0.007
- big:s3:w13:snap:right: fell at +3.95 s in the baseline, now lasts 5 s
- med:s3:w11:none:right: lowest reserve 0.347, baseline 0.064
- tw-ride:none:straight: falls later, +2.70 s against +2.40 s
- tw-ride:snap:right: lowest reserve 0.118, baseline 0.000

**Other changes: 2.**
- big:s1:w8:hisway: falls sooner, +2.15 s against +2.70 s
- big:s1:w8:compress:right: falls sooner, +2.22 s against +2.57 s
