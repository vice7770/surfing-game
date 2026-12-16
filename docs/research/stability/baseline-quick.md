# Stability quick

The address: `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural&canyonMiddle=shifted&bandReach=lens&climbUnder=on&barEdge=soft&frameCap=lock&beachWalk=run&faceLight=midday&walkGait=smooth&fastRail=on&bothHeld=deeper`

26 rides from 27 processes, 49.9 min with 1 at once (re-read from the run's files). Times are seconds after the first standing frame; reserve is `balanceReserve` (red below 0.3); vW is the speed through the water, horizontal, m/s.

### The test wave, lying down (`testWave=catch`)

13 rides; 2 lasted 5 s; 11 fell (balance 11, wave 0, whitewater 0), 1 within 3 s.

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tw-catch:none:straight | 4.96 | 4.43 | balance | 6.86 | 0.00 | 0.000 | 0.18 | 0.18 |  |  |  |
| tw-catch:none:left | 4.96 | 3.50 | balance | 6.86 | 0.00 | 0.000 | 0.30 | 0.20 | 0.02 | -0.4 / 29.6 | 123.0 |
| tw-catch:none:right | 4.96 | 3.35 | balance | 6.86 | 0.00 | 0.000 | 0.32 | 0.20 | 0.03 | -0.7 / 28.4 | 117.7 |
| tw-catch:crouch:straight | 4.96 | 4.70 | balance | 6.86 | 0.00 | 0.000 | 0.12 | 0.12 |  |  |  |
| tw-catch:crouch:left | 4.96 | 3.38 | balance | 6.86 | 0.00 | 0.000 | 0.13 | 0.13 | 0.00 | -0.1 / 12.0 | 69.5 |
| tw-catch:crouch:right | 4.96 | 3.42 | balance | 6.86 | 0.00 | 0.000 | 0.15 | 0.15 | 0.00 | 0.4 / 12.1 | 70.5 |
| tw-catch:compress:straight | 4.96 | > 5 |  | 6.86 |  | 0.000 | 0.55 |  |  |  |  |
| tw-catch:compress:left | 4.96 | 3.50 | balance | 6.86 | 0.00 | 0.038 | 0.15 | 0.12 | 0.00 | -0.9 / 9.7 | 39.7 |
| tw-catch:compress:right | 4.96 | 3.70 | balance | 6.86 | 0.00 | 0.027 | 0.15 | 0.12 | 0.00 | -0.6 / 10.5 | 37.4 |
| tw-catch:snap:straight | 4.96 | 3.55 | balance | 6.86 | 0.00 | 0.000 | 0.12 | 0.12 |  |  |  |
| tw-catch:snap:left | 4.96 | 2.88 | balance | 6.86 | 0.00 | 0.000 | 0.30 | 0.30 | 0.00 | 2.1 / 16.9 | 80.6 |
| tw-catch:snap:right | 4.96 | 3.35 | balance | 6.86 | 0.00 | 0.027 | 0.13 | 0.13 | 0.00 | 1.6 / 10.6 | 40.8 |
| tw-catch:hisway | 4.96 | > 5 |  | 6.86 |  | 0.000 | 0.55 |  |  |  |  |

### The test wave, standing (`testWave=ride`)

13 rides; 1 lasted 5 s; 12 fell (balance 12, wave 0, whitewater 0).

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tw-ride:none:straight | 7.54 | 2.43 | balance | — | 0.00 | 0.000 | 0.32 | 0.28 |  |  |  |
| tw-ride:none:left | 7.54 | 3.72 | balance | — | 0.00 | 0.000 | 0.78 | 0.25 | 0.08 | -15.6 / 3.4 | 57.5 |
| tw-ride:none:right | 7.54 | 3.48 | balance | — | 0.00 | 0.000 | 0.78 | 0.35 | 0.00 | 7.5 / 18.3 | 113.8 |
| tw-ride:crouch:straight | 7.54 | 2.48 | balance | — | 0.00 | 0.000 | 0.22 | 0.15 |  |  |  |
| tw-ride:crouch:left | 7.54 | 1.58 | balance | — | 0.00 | 0.000 | 0.20 | 0.10 | fell | -26.3 / — | 83.3 |
| tw-ride:crouch:right | 7.54 | 2.47 | balance | — | 0.00 | 0.000 | 0.60 | 0.43 | 0.00 | 15.7 / 29.4 | 340.9 |
| tw-ride:compress:straight | 7.54 | 2.22 | balance | — | 0.00 | 0.063 | 0.18 | 0.12 |  |  |  |
| tw-ride:compress:left | 7.54 | 1.62 | balance | — | 0.00 | 0.000 | 0.17 | 0.10 | fell | -23.5 / — | 98.3 |
| tw-ride:compress:right | 7.54 | > 5 |  | — |  | 0.224 | 0.13 |  | 0.00 | 16.7 / 27.1 | 89.4 |
| tw-ride:snap:straight | 7.54 | 1.32 | balance | — | 0.00 | 0.025 | 0.20 | 0.10 |  |  |  |
| tw-ride:snap:left | 7.54 | 1.42 | balance | — | 0.00 | 0.015 | 0.15 | 0.05 | fell | — / — | -48.4 |
| tw-ride:snap:right | 7.54 | 1.47 | balance | — | 0.00 | 0.000 | 0.22 | 0.12 | fell | — / — | 316.6 |
| tw-ride:hisway | 7.54 | 2.22 | balance | — | 0.00 | 0.063 | 0.18 | 0.12 |  |  |  |

