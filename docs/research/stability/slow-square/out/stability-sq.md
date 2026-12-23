# Stability full

The address: `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural&canyonMiddle=shifted&bandReach=lens&climbUnder=on&barEdge=soft&frameCap=lock&beachWalk=run&faceLight=midday&walkGait=smooth&fastRail=on&bothHeld=deeper&waterPicture=face&canyonLine=straight&canyonHold=on&legPace=feet&standRise=gentle&balanceKnees=off&foamLayer=steady&comeUp=quick&leanIn=quick&slowBoard=square`

203 rides from 33 processes, 0.0 min with 4 at once (re-read from the run's files). Times are seconds after the first standing frame; reserve is `balanceReserve` (red below 0.3); vW is the speed through the water, horizontal, m/s.

### The test wave, lying down (`testWave=catch`)

13 rides; 3 lasted 5 s; 10 fell (balance 10, wave 0, whitewater 0), 1 within 3 s.

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tw-catch:none:straight | 4.98 | > 5 |  | 6.82 |  | 0.000 | 0.25 |  |  |  |  |
| tw-catch:none:left | 4.98 | 4.10 | balance | 6.82 | 0.00 | 0.000 | 0.05 | 0.05 | 0.00 | -2.6 / 22.2 | 89.9 |
| tw-catch:none:right | 4.98 | 4.00 | balance | 6.82 | 0.00 | 0.000 | 0.07 | 0.07 | 0.00 | -2.6 / 22.2 | 89.2 |
| tw-catch:crouch:straight | 4.98 | 4.98 | balance | 6.82 | 0.00 | 0.000 | 0.27 | 0.27 |  |  |  |
| tw-catch:crouch:left | 4.98 | 3.82 | balance | 6.82 | 0.00 | 0.040 | 0.07 | 0.07 | 0.00 | 1.3 / 29.4 | 95.8 |
| tw-catch:crouch:right | 4.98 | 3.67 | balance | 6.82 | 0.00 | 0.005 | 0.08 | 0.08 | 0.00 | 1.5 / 29.7 | 96.7 |
| tw-catch:compress:straight | 4.98 | > 5 |  | 6.82 |  | 0.000 | 0.42 |  |  |  |  |
| tw-catch:compress:left | 4.98 | 3.47 | balance | 6.82 | 0.00 | 0.060 | 0.15 | 0.07 | 0.00 | 4.2 / 32.2 | 95.5 |
| tw-catch:compress:right | 4.98 | 4.12 | balance | 6.82 | 0.00 | 0.000 | 0.67 | 0.60 | 0.00 | 4.7 / 31.4 | 91.1 |
| tw-catch:snap:straight | 4.98 | 3.67 | balance | 6.82 | 0.00 | 0.000 | 0.12 | 0.12 |  |  |  |
| tw-catch:snap:left | 4.98 | 3.15 | balance | 6.82 | 0.00 | 0.070 | 0.08 | 0.08 | 0.00 | 0.8 / 8.5 | 53.9 |
| tw-catch:snap:right | 4.98 | 2.82 | balance | 6.82 | 0.00 | 0.000 | 0.28 | 0.28 | 0.00 | 3.0 / 14.3 | 90.4 |
| tw-catch:hisway | 4.98 | > 5 |  | 6.82 |  | 0.000 | 0.42 |  |  |  |  |

### The test wave, standing (`testWave=ride`)

13 rides; 7 lasted 5 s; 6 fell (balance 6, wave 0, whitewater 0).

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tw-ride:none:straight | 7.57 | 2.40 | balance | — | 0.00 | 0.000 | 0.60 | 0.57 |  |  |  |
| tw-ride:none:left | 7.57 | > 5 |  | — |  | 0.210 | 0.37 |  | 0.00 | -11.3 / 2.1 | 59.5 |
| tw-ride:none:right | 7.57 | > 5 |  | — |  | 0.283 | 0.03 |  | 0.00 | 5.2 / 33.0 | 82.2 |
| tw-ride:crouch:straight | 7.57 | > 5 |  | — |  | 0.229 | 0.07 |  |  |  |  |
| tw-ride:crouch:left | 7.57 | 3.02 | balance | — | 0.00 | 0.000 | 0.62 | 0.37 | 0.00 | -4.1 / 16.5 | 86.6 |
| tw-ride:crouch:right | 7.57 | > 5 |  | — |  | 0.229 | 0.27 |  | 0.10 | 4.4 / 32.8 | 84.8 |
| tw-ride:compress:straight | 7.57 | > 5 |  | — |  | 0.226 | 0.07 |  |  |  |  |
| tw-ride:compress:left | 7.57 | 4.60 | balance | — | 0.00 | 0.000 | 0.28 | 0.12 | 0.00 | -0.9 / 13.3 | 75.4 |
| tw-ride:compress:right | 7.57 | > 5 |  | — |  | 0.226 | 0.37 |  | 0.00 | 5.1 / 33.1 | 73.3 |
| tw-ride:snap:straight | 7.57 | 1.28 | balance | — | 0.00 | 0.000 | 0.23 | 0.13 |  |  |  |
| tw-ride:snap:left | 7.57 | 1.27 | balance | — | 0.00 | 0.069 | 0.13 | 0.03 | fell | — / — | -58.2 |
| tw-ride:snap:right | 7.57 | 1.28 | balance | — | 0.00 | 0.000 | 0.15 | 0.05 | fell | — / — | 98.0 |
| tw-ride:hisway | 7.57 | > 5 |  | — |  | 0.226 | 0.07 |  |  |  |  |

### Canyon B Medium, organic seeds 1–3

42 rides; 27 lasted 5 s; 15 fell (balance 13, wave 2, whitewater 0), 0 within 3 s.

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| med:s1:w6:hisway | 3.96 | > 5 |  | 4.18 |  | 0.405 | 0.00 |  |  |  |  |
| med:s1:w6:none:left | 3.96 | > 5 |  | 4.18 |  | 0.300 | 0.02 |  | 0.00 | 1.0 / 16.6 | 93.8 |
| med:s1:w6:none:right | 3.96 | > 5 |  | 4.18 |  | 0.113 | 0.25 |  | 0.00 | -9.3 / 12.6 | 93.2 |
| med:s1:w10:hisway | 4.41 | > 5 |  | 5.51 |  | 0.395 | 0.00 |  |  |  |  |
| med:s1:w10:none:left | 4.41 | > 5 |  | 5.51 |  | 0.284 | 0.07 |  | 0.00 | -1.7 / 20.7 | 63.9 |
| med:s1:w10:none:right | 4.41 | > 5 |  | 5.51 |  | 0.303 | 0.00 |  | 0.00 | -3.5 / 16.6 | 59.4 |
| med:s1:w11:hisway | 7.01 | > 5 |  | 7.60 |  | 0.131 | 0.17 |  |  |  |  |
| med:s1:w11:none:left | 7.01 | 4.68 | balance | 7.60 | 0.00 | 0.038 | 0.22 | 0.03 | 0.00 | -2.7 / 20.3 | 69.3 |
| med:s1:w11:none:right | 7.01 | 4.67 | balance | 7.60 | 0.00 | 0.214 | 0.20 | 0.00 | 0.00 | -2.6 / 19.6 | 63.0 |
| med:s2:w1:hisway | 6.94 | > 5 |  | 7.28 |  | 0.000 | 0.55 |  |  |  |  |
| med:s2:w1:none:left | 6.94 | 4.02 | balance | 7.28 | 0.00 | 0.000 | 0.13 | 0.13 | 0.00 | -2.7 / 21.0 | 89.6 |
| med:s2:w1:none:right | 6.94 | 4.08 | balance | 7.28 | 0.00 | 0.079 | 0.03 | 0.03 | 0.00 | -2.9 / 21.2 | 99.4 |
| med:s2:w2:hisway | 5.56 | > 5 |  | 6.32 |  | 0.341 | 0.00 |  |  |  |  |
| med:s2:w2:none:left | 5.56 | > 5 |  | 6.32 |  | 0.322 | 0.00 |  | 0.00 | -3.2 / 16.1 | 51.5 |
| med:s2:w2:none:right | 5.56 | > 5 |  | 6.32 |  | 0.328 | 0.00 |  | 0.00 | -2.7 / 16.9 | 53.6 |
| med:s2:w5:hisway | 3.90 | > 5 |  | 3.82 |  | 0.399 | 0.00 |  |  |  |  |
| med:s2:w5:none:left | 3.90 | > 5 |  | 3.82 |  | 0.393 | 0.00 |  | 0.00 | -4.5 / 1.1 | 75.5 |
| med:s2:w5:none:right | 3.90 | > 5 |  | 3.82 |  | 0.393 | 0.00 |  | 0.00 | -2.1 / 4.7 | 73.3 |
| med:s2:w6:hisway | 5.06 | > 5 |  | 6.58 |  | 0.370 | 0.00 |  |  |  |  |
| med:s2:w6:none:left | 5.06 | 4.77 | balance | 6.58 | 0.00 | 0.100 | 0.17 | 0.03 | 0.00 | -2.0 / 18.3 | 53.4 |
| med:s2:w6:none:right | 5.06 | > 5 |  | 6.58 |  | 0.263 | 0.17 |  | 0.00 | -3.1 / 16.5 | 53.5 |
| med:s2:w10:hisway | 6.77 | > 5 |  | 7.33 |  | 0.238 | 0.13 |  |  |  |  |
| med:s2:w10:none:left | 6.77 | 4.80 | balance | 7.33 | 0.00 | 0.135 | 0.22 | 0.05 | 0.00 | -1.6 / 19.0 | 60.8 |
| med:s2:w10:none:right | 6.77 | 4.87 | balance | 7.33 | 0.00 | 0.228 | 0.20 | 0.00 | 0.00 | -3.1 / 17.2 | 58.1 |
| med:s2:w11:hisway | 5.87 | > 5 |  | 6.68 |  | 0.226 | 0.05 |  |  |  |  |
| med:s2:w11:none:left | 5.87 | 4.42 | balance | 6.68 | 0.00 | 0.024 | 0.05 | 0.05 | 0.00 | -2.5 / 19.9 | 72.9 |
| med:s2:w11:none:right | 5.87 | 4.43 | balance | 6.68 | 0.00 | 0.067 | 0.03 | 0.03 | 0.00 | -2.7 / 19.4 | 74.4 |
| med:s3:w2:hisway | 6.85 | > 5 |  | 7.21 |  | 0.151 | 0.22 |  |  |  |  |
| med:s3:w2:none:left | 6.85 | 4.27 | balance | 7.21 | 0.00 | 0.081 | 0.13 | 0.03 | 0.00 | -2.4 / 20.1 | 85.6 |
| med:s3:w2:none:right | 6.85 | 4.50 | balance | 7.21 | 0.00 | 0.249 | 0.17 | 0.00 | 0.00 | -3.9 / 17.7 | 81.9 |
| med:s3:w3:hisway | 6.61 | > 5 |  | 2.93 |  | 0.000 | 0.52 |  |  |  |  |
| med:s3:w3:none:left | 6.61 | 4.38 | wave | 2.93 | -0.02 | 0.000 | 0.10 | 0.05 | 0.00 | -3.3 / 20.4 | 67.4 |
| med:s3:w3:none:right | 6.61 | 4.35 | wave | 2.93 | -0.02 | 0.036 | 0.23 | 0.08 | 0.00 | -2.8 / 20.1 | 59.3 |
| med:s3:w5:hisway | 4.29 | > 5 |  | 4.38 |  | 0.403 | 0.00 |  |  |  |  |
| med:s3:w5:none:left | 4.29 | > 5 |  | 4.38 |  | 0.223 | 0.17 |  | 0.00 | -4.5 / 16.6 | 104.0 |
| med:s3:w5:none:right | 4.29 | > 5 |  | 4.38 |  | 0.317 | 0.00 |  | 0.00 | -3.5 / 14.1 | 90.4 |
| med:s3:w8:hisway | 6.68 | > 5 |  | 6.67 |  | 0.000 | 0.47 |  |  |  |  |
| med:s3:w8:none:left | 6.68 | 4.30 | balance | 6.67 | 0.00 | 0.123 | 0.03 | 0.03 | 0.00 | -2.6 / 19.9 | 65.3 |
| med:s3:w8:none:right | 6.68 | 4.22 | balance | 6.67 | 0.00 | 0.000 | 0.05 | 0.05 | 0.00 | -3.5 / 18.6 | 66.6 |
| med:s3:w11:hisway | 4.54 | > 5 |  | 5.61 |  | 0.418 | 0.00 |  |  |  |  |
| med:s3:w11:none:left | 4.54 | > 5 |  | 5.61 |  | 0.299 | 0.02 |  | 0.00 | -1.8 / 19.0 | 60.5 |
| med:s3:w11:none:right | 4.54 | > 5 |  | 5.61 |  | 0.305 | 0.00 |  | 0.00 | -3.8 / 15.2 | 61.9 |

### Canyon B at the Big swell (Hs 2.4 m, Tp 14 s), organic seeds 1–3

135 rides; 76 lasted 5 s; 59 fell (balance 41, wave 18, whitewater 0), 37 within 3 s.

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| big:s1:w6:hisway | 4.35 | > 5 |  | 5.58 |  | 0.366 | 0.00 |  |  |  |  |
| big:s1:w6:none:left | 4.35 | > 5 |  | 5.58 |  | 0.191 | 0.23 |  | 0.00 | -3.4 / 17.0 | 55.4 |
| big:s1:w6:none:right | 4.35 | > 5 |  | 5.58 |  | 0.214 | 0.20 |  | 0.00 | -3.1 / 16.1 | 50.4 |
| big:s1:w6:crouch:left | 4.35 | > 5 |  | 5.58 |  | 0.231 | 0.15 |  | 0.00 | 0.1 / 23.1 | 66.0 |
| big:s1:w6:crouch:right | 4.35 | > 5 |  | 5.58 |  | 0.241 | 0.15 |  | 0.00 | 0.0 / 22.4 | 62.1 |
| big:s1:w6:compress:left | 4.35 | > 5 |  | 5.58 |  | 0.222 | 0.40 |  | 0.03 | 1.6 / 26.0 | 63.1 |
| big:s1:w6:compress:right | 4.35 | > 5 |  | 5.58 |  | 0.230 | 0.28 |  | 0.00 | 1.3 / 22.5 | 63.9 |
| big:s1:w6:snap:left | 4.35 | 4.52 | balance | 5.58 | 0.00 | 0.011 | 0.23 | 0.15 | 0.00 | -0.3 / 16.1 | 49.8 |
| big:s1:w6:snap:right | 4.35 | 4.62 | balance | 5.58 | 0.00 | 0.000 | 0.30 | 0.12 | 0.00 | 1.1 / 9.3 | 53.7 |
| big:s1:w8:hisway | 4.05 | 2.70 | wave | 3.46 | 0.00 | 0.045 | 0.08 | 0.08 |  |  |  |
| big:s1:w8:none:left | 4.05 | 2.18 | wave | 3.46 | 0.00 | 0.000 | 0.20 | 0.20 | fell | 0.3 / 5.4 | 62.5 |
| big:s1:w8:none:right | 4.05 | 2.50 | wave | 3.46 | 0.00 | 0.000 | 0.48 | 0.48 | 0.00 | -4.1 / -0.1 | 52.5 |
| big:s1:w8:crouch:left | 4.05 | 2.48 | wave | 3.46 | 0.00 | 0.000 | 0.28 | 0.28 | 0.00 | 1.6 / 17.9 | 116.1 |
| big:s1:w8:crouch:right | 4.05 | 2.57 | wave | 3.46 | 0.00 | 0.000 | 0.25 | 0.25 | 0.00 | -1.1 / 5.7 | 120.5 |
| big:s1:w8:compress:left | 4.05 | 2.53 | wave | 3.46 | 0.00 | 0.000 | 0.27 | 0.27 | 0.00 | 3.3 / 23.4 | 100.7 |
| big:s1:w8:compress:right | 4.05 | 2.57 | wave | 3.46 | 0.00 | 0.000 | 0.23 | 0.23 | 0.00 | 0.0 / 18.3 | 113.3 |
| big:s1:w8:snap:left | 4.05 | 1.60 | wave | 3.46 | 0.00 | 0.000 | 0.22 | 0.22 | fell | -9.1 / — | 35.5 |
| big:s1:w8:snap:right | 4.05 | 1.57 | wave | 3.46 | 0.00 | 0.000 | 0.23 | 0.23 | fell | 10.6 / — | 54.7 |
| big:s1:w9:hisway | 6.80 | > 5 |  | 7.79 |  | 0.363 | 0.00 |  |  |  |  |
| big:s1:w9:none:left | 6.80 | > 5 |  | 7.79 |  | 0.140 | 0.22 |  | 0.00 | -1.3 / 12.0 | 61.7 |
| big:s1:w9:none:right | 6.80 | > 5 |  | 7.79 |  | 0.153 | 0.22 |  | 0.00 | -0.9 / 12.2 | 60.9 |
| big:s1:w9:crouch:left | 6.80 | > 5 |  | 7.79 |  | 0.325 | 0.00 |  | 0.00 | 0.9 / 17.1 | 51.7 |
| big:s1:w9:crouch:right | 6.80 | > 5 |  | 7.79 |  | 0.324 | 0.00 |  | 0.00 | 1.3 / 17.7 | 53.3 |
| big:s1:w9:compress:left | 6.80 | > 5 |  | 7.79 |  | 0.274 | 0.27 |  | 0.00 | 2.4 / 19.5 | 57.5 |
| big:s1:w9:compress:right | 6.80 | > 5 |  | 7.79 |  | 0.281 | 0.25 |  | 0.00 | 2.7 / 20.4 | 56.6 |
| big:s1:w9:snap:left | 6.80 | 4.03 | balance | 7.79 | 0.00 | 0.163 | 0.50 | 0.33 | 0.00 | 2.2 / 5.3 | 62.3 |
| big:s1:w9:snap:right | 6.80 | 3.93 | balance | 7.79 | 0.00 | 0.023 | 0.28 | 0.13 | 0.00 | -1.1 / 4.4 | 58.1 |
| big:s1:w11:hisway | 4.40 | > 5 |  | 5.69 |  | 0.386 | 0.00 |  |  |  |  |
| big:s1:w11:none:left | 4.40 | > 5 |  | 5.69 |  | 0.194 | 0.20 |  | 0.00 | -1.9 / 17.7 | 49.9 |
| big:s1:w11:none:right | 4.40 | > 5 |  | 5.69 |  | 0.167 | 0.22 |  | 0.00 | -3.4 / 16.9 | 53.1 |
| big:s1:w11:crouch:left | 4.40 | > 5 |  | 5.69 |  | 0.222 | 0.15 |  | 0.00 | 1.3 / 23.8 | 63.3 |
| big:s1:w11:crouch:right | 4.40 | > 5 |  | 5.69 |  | 0.215 | 0.17 |  | 0.00 | 0.9 / 23.9 | 66.0 |
| big:s1:w11:compress:left | 4.40 | > 5 |  | 5.69 |  | 0.230 | 0.32 |  | 0.00 | 2.6 / 27.3 | 59.5 |
| big:s1:w11:compress:right | 4.40 | > 5 |  | 5.69 |  | 0.220 | 0.23 |  | 0.00 | 2.5 / 26.0 | 63.0 |
| big:s1:w11:snap:left | 4.40 | > 5 |  | 5.69 |  | 0.250 | 0.17 |  | 0.00 | 2.7 / 10.0 | 56.8 |
| big:s1:w11:snap:right | 4.40 | 4.82 | balance | 5.69 | 0.00 | 0.005 | 0.52 | 0.12 | 0.00 | -0.9 / 14.0 | 84.2 |
| big:s1:w13:hisway | 3.98 | 2.28 | wave | 3.47 | 0.00 | 0.022 | 0.10 | 0.08 |  |  |  |
| big:s1:w13:none:left | 3.98 | 1.78 | wave | 3.47 | 0.00 | 0.000 | 0.22 | 0.22 | fell | 6.8 / — | 48.3 |
| big:s1:w13:none:right | 3.98 | 1.95 | wave | 3.47 | 0.00 | 0.000 | 0.30 | 0.30 | fell | -4.2 / — | 49.4 |
| big:s1:w13:crouch:left | 3.98 | 2.15 | wave | 3.47 | 0.00 | 0.000 | 0.12 | 0.12 | 0.00 | 2.3 / 6.9 | 16.9 |
| big:s1:w13:crouch:right | 3.98 | 2.15 | wave | 3.47 | 0.00 | 0.000 | 0.12 | 0.12 | 0.00 | -2.3 / -6.9 | -1.0 |
| big:s1:w13:compress:left | 3.98 | 2.20 | wave | 3.47 | 0.00 | 0.000 | 0.25 | 0.22 | fell | 5.5 / 13.3 | 118.3 |
| big:s1:w13:compress:right | 3.98 | 2.13 | wave | 3.47 | 0.00 | 0.014 | 0.10 | 0.07 | 0.00 | 0.5 / 12.7 | 59.9 |
| big:s1:w13:snap:left | 3.98 | 1.72 | wave | 3.47 | 0.00 | 0.000 | 0.30 | 0.30 | fell | 7.4 / — | 146.9 |
| big:s1:w13:snap:right | 3.98 | 1.70 | wave | 3.47 | 0.00 | 0.000 | 0.32 | 0.32 | fell | -3.1 / — | 27.3 |
| big:s2:w6:hisway | 5.08 | > 5 |  | 6.21 |  | 0.399 | 0.00 |  |  |  |  |
| big:s2:w6:none:left | 5.08 | > 5 |  | 6.21 |  | 0.156 | 0.23 |  | 0.00 | -2.6 / 17.7 | 51.2 |
| big:s2:w6:none:right | 5.08 | > 5 |  | 6.21 |  | 0.153 | 0.23 |  | 0.00 | -3.6 / 16.1 | 50.1 |
| big:s2:w6:crouch:left | 5.08 | > 5 |  | 6.21 |  | 0.252 | 0.15 |  | 0.00 | 0.5 / 23.0 | 62.8 |
| big:s2:w6:crouch:right | 5.08 | > 5 |  | 6.21 |  | 0.263 | 0.12 |  | 0.00 | 0.3 / 21.9 | 59.5 |
| big:s2:w6:compress:left | 5.08 | > 5 |  | 6.21 |  | 0.230 | 0.35 |  | 0.00 | 1.9 / 26.6 | 63.3 |
| big:s2:w6:compress:right | 5.08 | > 5 |  | 6.21 |  | 0.247 | 0.40 |  | 0.00 | 1.6 / 25.0 | 75.2 |
| big:s2:w6:snap:left | 5.08 | > 5 |  | 6.21 |  | 0.113 | 0.22 |  | 0.00 | 3.3 / 11.1 | 78.6 |
| big:s2:w6:snap:right | 5.08 | 4.95 | balance | 6.21 | 0.00 | 0.012 | 0.48 | 0.12 | 0.00 | -2.1 / 10.7 | 87.0 |
| big:s2:w9:hisway | 4.44 | > 5 |  | 3.75 |  | 0.348 | 0.00 |  |  |  |  |
| big:s2:w9:none:left | 4.44 | 2.37 | balance | 3.75 | 0.00 | 0.013 | 0.15 | 0.05 | 0.00 | -2.0 / 7.9 | 84.4 |
| big:s2:w9:none:right | 4.44 | 2.33 | balance | 3.75 | 0.00 | 0.018 | 0.18 | 0.05 | 0.00 | -4.8 / 6.6 | 84.1 |
| big:s2:w9:crouch:left | 4.44 | > 5 |  | 3.75 |  | 0.411 | 0.00 |  | 0.00 | -0.2 / 6.0 | 36.1 |
| big:s2:w9:crouch:right | 4.44 | > 5 |  | 3.75 |  | 0.450 | 0.00 |  | 0.00 | -0.6 / 4.5 | 27.9 |
| big:s2:w9:compress:left | 4.44 | 2.40 | balance | 3.75 | 0.00 | 0.052 | 0.03 | 0.03 | 0.00 | -1.3 / 14.0 | 69.5 |
| big:s2:w9:compress:right | 4.44 | 2.20 | balance | 3.75 | 0.00 | 0.059 | 0.03 | 0.03 | 0.00 | -1.3 / 12.2 | 64.7 |
| big:s2:w9:snap:left | 4.44 | 3.05 | balance | 3.75 | 0.00 | 0.000 | 0.77 | 0.38 | 0.30 | -4.0 / 19.9 | 240.8 |
| big:s2:w9:snap:right | 4.44 | 2.82 | balance | 3.75 | 0.00 | 0.000 | 0.22 | 0.22 | 0.00 | 1.0 / 8.3 | 45.2 |
| big:s2:w10:hisway | 4.64 | > 5 |  | 5.31 |  | 0.388 | 0.00 |  |  |  |  |
| big:s2:w10:none:left | 4.64 | > 5 |  | 5.31 |  | 0.134 | 0.25 |  | 0.00 | -3.2 / 12.8 | 67.8 |
| big:s2:w10:none:right | 4.64 | > 5 |  | 5.31 |  | 0.164 | 0.22 |  | 0.00 | -4.1 / 11.6 | 58.9 |
| big:s2:w10:crouch:left | 4.64 | > 5 |  | 5.31 |  | 0.232 | 0.18 |  | 0.00 | 0.5 / 13.2 | 82.0 |
| big:s2:w10:crouch:right | 4.64 | > 5 |  | 5.31 |  | 0.290 | 0.07 |  | 0.00 | 0.6 / 12.0 | 73.5 |
| big:s2:w10:compress:left | 4.64 | > 5 |  | 5.31 |  | 0.190 | 0.23 |  | 0.12 | 1.9 / 14.7 | 65.8 |
| big:s2:w10:compress:right | 4.64 | > 5 |  | 5.31 |  | 0.233 | 0.15 |  | 0.05 | 1.7 / 13.6 | 59.5 |
| big:s2:w10:snap:left | 4.64 | 2.45 | balance | 5.31 | 0.00 | 0.000 | 0.33 | 0.12 | 0.10 | -0.5 / 17.1 | 89.2 |
| big:s2:w10:snap:right | 4.64 | 3.23 | balance | 5.31 | 0.00 | 0.000 | 0.77 | 0.33 | 0.18 | -1.0 / 10.9 | 108.8 |
| big:s2:w15:hisway | 5.96 | > 5 |  | 5.83 |  | 0.340 | 0.00 |  |  |  |  |
| big:s2:w15:none:left | 5.96 | > 5 |  | 5.83 |  | 0.206 | 0.20 |  | 0.00 | -3.3 / 9.0 | 53.5 |
| big:s2:w15:none:right | 5.96 | > 5 |  | 5.83 |  | 0.212 | 0.20 |  | 0.00 | -2.6 / 9.8 | 52.3 |
| big:s2:w15:crouch:left | 5.96 | > 5 |  | 5.83 |  | 0.325 | 0.00 |  | 0.00 | -0.1 / 13.4 | 74.8 |
| big:s2:w15:crouch:right | 5.96 | > 5 |  | 5.83 |  | 0.332 | 0.00 |  | 0.00 | 0.1 / 14.2 | 71.5 |
| big:s2:w15:compress:left | 5.96 | > 5 |  | 5.83 |  | 0.326 | 0.00 |  | 0.00 | 1.0 / 13.9 | 52.1 |
| big:s2:w15:compress:right | 5.96 | > 5 |  | 5.83 |  | 0.340 | 0.00 |  | 0.00 | 1.3 / 14.8 | 49.8 |
| big:s2:w15:snap:left | 5.96 | 2.87 | balance | 5.83 | 0.00 | 0.000 | 0.40 | 0.40 | 0.00 | -0.4 / 9.1 | 41.6 |
| big:s2:w15:snap:right | 5.96 | 3.70 | balance | 5.83 | 0.00 | 0.094 | 0.07 | 0.05 | 0.00 | 0.3 / 5.7 | 45.4 |
| big:s2:w16:hisway | 7.41 | > 5 |  | 7.67 |  | 0.276 | 0.12 |  |  |  |  |
| big:s2:w16:none:left | 7.41 | 4.32 | balance | 7.67 | 0.00 | 0.002 | 0.30 | 0.10 | 0.00 | -1.5 / 21.5 | 90.6 |
| big:s2:w16:none:right | 7.41 | 4.75 | balance | 7.67 | 0.00 | 0.000 | 0.57 | 0.33 | 0.00 | -2.2 / 20.5 | 87.1 |
| big:s2:w16:crouch:left | 7.41 | 4.00 | balance | 7.67 | 0.00 | 0.008 | 0.15 | 0.05 | 0.00 | 1.6 / 28.1 | 110.9 |
| big:s2:w16:crouch:right | 7.41 | 4.23 | balance | 7.67 | 0.00 | 0.092 | 0.08 | 0.05 | 0.00 | 1.3 / 27.3 | 90.5 |
| big:s2:w16:compress:left | 7.41 | 3.57 | balance | 7.67 | 0.00 | 0.050 | 0.42 | 0.08 | 0.00 | 3.3 / 32.6 | 97.1 |
| big:s2:w16:compress:right | 7.41 | 4.08 | balance | 7.67 | 0.00 | 0.071 | 0.43 | 0.10 | 0.00 | 3.0 / 31.5 | 99.7 |
| big:s2:w16:snap:left | 7.41 | 2.98 | balance | 7.67 | 0.00 | 0.000 | 0.62 | 0.38 | 0.00 | -0.3 / 14.3 | 163.9 |
| big:s2:w16:snap:right | 7.41 | 2.92 | balance | 7.67 | 0.00 | 0.000 | 0.57 | 0.40 | 0.00 | 0.3 / 12.3 | 136.6 |
| big:s3:w3:hisway | 5.34 | > 5 |  | 6.18 |  | 0.388 | 0.00 |  |  |  |  |
| big:s3:w3:none:left | 5.34 | > 5 |  | 6.18 |  | 0.072 | 0.25 |  | 0.00 | -2.4 / 12.8 | 52.5 |
| big:s3:w3:none:right | 5.34 | > 5 |  | 6.18 |  | 0.067 | 0.27 |  | 0.00 | -1.8 / 14.0 | 66.3 |
| big:s3:w3:crouch:left | 5.34 | > 5 |  | 6.18 |  | 0.251 | 0.30 |  | 0.00 | 0.6 / 18.8 | 59.4 |
| big:s3:w3:crouch:right | 5.34 | 2.18 | balance | 6.18 | 0.00 | 0.077 | 0.43 | 0.05 | 0.00 | 1.8 / 19.8 | 74.8 |
| big:s3:w3:compress:left | 5.34 | > 5 |  | 6.18 |  | 0.221 | 0.32 |  | 0.00 | 1.9 / 20.7 | 64.5 |
| big:s3:w3:compress:right | 5.34 | > 5 |  | 6.18 |  | 0.120 | 0.50 |  | 0.00 | 3.7 / 22.8 | 82.6 |
| big:s3:w3:snap:left | 5.34 | 2.37 | balance | 6.18 | 0.00 | 0.106 | 0.50 | 0.32 | 0.00 | -1.2 / 0.4 | 118.3 |
| big:s3:w3:snap:right | 5.34 | 3.13 | balance | 6.18 | 0.00 | 0.000 | 0.58 | 0.32 | 0.12 | 5.1 / 19.7 | 118.7 |
| big:s3:w6:hisway | 4.54 | > 5 |  | 4.61 |  | 0.412 | 0.00 |  |  |  |  |
| big:s3:w6:none:left | 4.54 | > 5 |  | 4.61 |  | 0.260 | 0.10 |  | 0.00 | -3.3 / 8.1 | 77.1 |
| big:s3:w6:none:right | 4.54 | > 5 |  | 4.61 |  | 0.344 | 0.00 |  | 0.00 | -2.3 / 9.0 | 65.9 |
| big:s3:w6:crouch:left | 4.54 | > 5 |  | 4.61 |  | 0.412 | 0.00 |  | 0.00 | -1.2 / 10.4 | 45.1 |
| big:s3:w6:crouch:right | 4.54 | > 5 |  | 4.61 |  | 0.412 | 0.00 |  | 0.00 | -1.4 / 9.4 | 41.6 |
| big:s3:w6:compress:left | 4.54 | > 5 |  | 4.61 |  | 0.364 | 0.00 |  | 0.00 | -0.7 / 18.1 | 72.7 |
| big:s3:w6:compress:right | 4.54 | > 5 |  | 4.61 |  | 0.394 | 0.00 |  | 0.00 | -1.2 / 16.7 | 70.5 |
| big:s3:w6:snap:left | 4.54 | 3.20 | balance | 4.61 | 0.00 | 0.000 | 0.60 | 0.60 | 0.00 | 1.5 / 8.5 | 62.8 |
| big:s3:w6:snap:right | 4.54 | 3.55 | balance | 4.61 | 0.00 | 0.000 | 0.57 | 0.38 | 0.10 | -4.1 / 18.3 | 111.5 |
| big:s3:w9:hisway | 5.49 | > 5 |  | 5.81 |  | 0.352 | 0.00 |  |  |  |  |
| big:s3:w9:none:left | 5.49 | > 5 |  | 5.81 |  | 0.229 | 0.17 |  | 0.00 | -3.4 / 11.5 | 51.4 |
| big:s3:w9:none:right | 5.49 | > 5 |  | 5.81 |  | 0.222 | 0.17 |  | 0.00 | -2.8 / 12.6 | 54.5 |
| big:s3:w9:crouch:left | 5.49 | > 5 |  | 5.81 |  | 0.334 | 0.00 |  | 0.00 | 0.3 / 15.8 | 64.5 |
| big:s3:w9:crouch:right | 5.49 | > 5 |  | 5.81 |  | 0.347 | 0.00 |  | 0.00 | 0.1 / 15.5 | 68.9 |
| big:s3:w9:compress:left | 5.49 | > 5 |  | 5.81 |  | 0.352 | 0.00 |  | 0.00 | 1.5 / 16.8 | 53.6 |
| big:s3:w9:compress:right | 5.49 | > 5 |  | 5.81 |  | 0.352 | 0.00 |  | 0.00 | 1.4 / 17.2 | 55.1 |
| big:s3:w9:snap:left | 5.49 | 4.10 | balance | 5.81 | 0.00 | 0.000 | 0.37 | 0.37 | 0.00 | -0.0 / 3.9 | 58.3 |
| big:s3:w9:snap:right | 5.49 | 4.23 | balance | 5.81 | 0.00 | 0.020 | 0.12 | 0.08 | 0.00 | 0.6 / 9.7 | 54.7 |
| big:s3:w12:hisway | 6.53 | > 5 |  | 4.38 |  | 0.127 | 0.23 |  |  |  |  |
| big:s3:w12:none:left | 6.53 | 1.70 | balance | 4.38 | 0.00 | 0.014 | 0.12 | 0.12 | fell | -0.6 / — | 37.9 |
| big:s3:w12:none:right | 6.53 | 1.62 | balance | 4.38 | 0.00 | 0.011 | 0.12 | 0.12 | fell | -2.2 / — | 40.5 |
| big:s3:w12:crouch:left | 6.53 | 1.62 | balance | 4.38 | 0.00 | 0.062 | 0.17 | 0.05 | fell | 2.8 / — | 59.9 |
| big:s3:w12:crouch:right | 6.53 | 1.62 | balance | 4.38 | 0.00 | 0.000 | 0.17 | 0.05 | fell | 2.1 / — | 62.4 |
| big:s3:w12:compress:left | 6.53 | 1.63 | balance | 4.38 | 0.00 | 0.032 | 0.23 | 0.05 | fell | 3.8 / — | 83.6 |
| big:s3:w12:compress:right | 6.53 | 1.63 | balance | 4.38 | 0.00 | 0.049 | 0.22 | 0.05 | fell | 3.5 / — | 76.7 |
| big:s3:w12:snap:left | 6.53 | 4.28 | balance | 4.38 | 0.00 | 0.000 | 0.32 | 0.17 | 0.00 | 3.7 / 9.1 | 76.6 |
| big:s3:w12:snap:right | 6.53 | 1.77 | balance | 4.38 | 0.00 | 0.000 | 0.23 | 0.20 | fell | 2.0 / — | 107.1 |
| big:s3:w13:hisway | 5.84 | > 5 |  | 6.29 |  | 0.359 | 0.00 |  |  |  |  |
| big:s3:w13:none:left | 5.84 | > 5 |  | 6.29 |  | 0.071 | 0.30 |  | 0.00 | -4.3 / 14.3 | 63.9 |
| big:s3:w13:none:right | 5.84 | > 5 |  | 6.29 |  | 0.098 | 0.27 |  | 0.00 | -1.8 / 16.5 | 61.6 |
| big:s3:w13:crouch:left | 5.84 | > 5 |  | 6.29 |  | 0.243 | 0.17 |  | 0.00 | 0.0 / 19.0 | 65.2 |
| big:s3:w13:crouch:right | 5.84 | > 5 |  | 6.29 |  | 0.254 | 0.10 |  | 0.00 | 1.0 / 20.3 | 63.6 |
| big:s3:w13:compress:left | 5.84 | > 5 |  | 6.29 |  | 0.229 | 0.27 |  | 0.00 | 1.2 / 20.9 | 60.0 |
| big:s3:w13:compress:right | 5.84 | > 5 |  | 6.29 |  | 0.226 | 0.28 |  | 0.00 | 2.1 / 21.9 | 58.3 |
| big:s3:w13:snap:left | 5.84 | 2.62 | balance | 6.29 | 0.00 | 0.060 | 0.30 | 0.30 | 0.00 | -0.8 / 13.3 | 101.2 |
| big:s3:w13:snap:right | 5.84 | 3.95 | balance | 6.29 | 0.00 | 0.007 | 0.10 | 0.12 | 0.00 | 0.4 / 11.9 | 66.5 |

## Against the baseline (full, 2026-12-23T01:49:14.799Z)

**This run's address is not the baseline's: 1 switches differ.**

| switch | this run | the baseline |
| --- | --- | --- |
| slowBoard | square | not set |

| group | balance falls (now / baseline) | wave | whitewater | lasted 5 s |
| --- | --- | --- | --- | --- |
| tw-catch | 10 / 9 | 0 / 0 | 0 / 0 | 3 / 4 |
| tw-ride | 6 / 6 | 0 / 0 | 0 / 0 | 7 / 7 |
| med | 13 / 16 | 2 / 2 | 0 / 0 | 27 / 24 |
| big | 41 / 41 | 18 / 18 | 0 / 0 | 76 / 76 |

**Regressions: 1.**
- FAIL tw-catch:crouch:straight: lasted 5 s in the baseline, now falls at +4.98 s (balance)

**Improvements: 21** (not written into the baseline without `--update-baseline`).
- big:s2:w16:none:left: falls later, +4.32 s against +4.05 s
- big:s2:w16:none:right: falls later, +4.75 s against +4.30 s
- med:s1:w6:none:left: lowest reserve 0.300, baseline 0.052
- med:s1:w11:none:right: lowest reserve 0.214, baseline 0.000
- med:s2:w1:hisway: fell at +4.32 s in the baseline, now lasts 5 s
- med:s2:w1:none:right: falls later, +4.08 s against +3.82 s
- med:s2:w2:none:left: lowest reserve 0.322, baseline 0.000
- med:s2:w2:none:left: fell at +5.00 s in the baseline, now lasts 5 s
- med:s2:w2:none:right: lowest reserve 0.328, baseline 0.000
- med:s2:w6:none:left: lowest reserve 0.100, baseline 0.000
- med:s2:w6:none:right: lowest reserve 0.263, baseline 0.000
- med:s2:w10:none:left: lowest reserve 0.135, baseline 0.000
- med:s2:w10:none:right: lowest reserve 0.228, baseline 0.000
- med:s3:w2:hisway: lowest reserve 0.151, baseline 0.046
- med:s3:w2:none:right: lowest reserve 0.249, baseline 0.000
- med:s3:w8:none:left: lowest reserve 0.123, baseline 0.000
- med:s3:w11:none:left: lowest reserve 0.299, baseline 0.000
- med:s3:w11:none:left: fell at +4.97 s in the baseline, now lasts 5 s
- med:s3:w11:none:right: lowest reserve 0.305, baseline 0.064
- tw-catch:compress:right: falls later, +4.12 s against +3.50 s
- tw-ride:compress:left: falls later, +4.60 s against +4.33 s
