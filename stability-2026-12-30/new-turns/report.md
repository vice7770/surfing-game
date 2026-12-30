# Stability quick

The address: `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural&canyonMiddle=shifted&bandReach=lens&climbUnder=on&barEdge=soft&frameCap=lock&beachWalk=run&faceLight=midday&walkGait=human&fastRail=on&bothHeld=deeper&waterPicture=face&canyonLine=reef&legPace=feet&standRise=path&balanceKnees=off&foamLayer=steady&comeUp=across&leanIn=quick&slowBoard=square&bodyMoves=clips&waterMood=bold&moodHours=on&climbWater=board&boardGroove=on&grooveFold=out&grooveBank=on&boardDrops=on&backShape=human&fallView=steady&foamEngine=on&rollerToe=stage&foamSlide=mixed&fallUp=on&fallBody=muscles&fallStart=slow&duckDrawn=trail&sprayMist=thin&limbLight=once&boardStep=water&canyonFace=steep&steepPace=half&lipThrow=steep&boardSplash=engine&snapSplash=foam&surfers=new&mediumLight=on&lightThrift=all&steadyMedium=on&poolSea=new&snapshotPace=once&foamPace=picture&lying=body&quickHands=off&menuLook=magazine&glintEdge=soft&foamWake=lies&turnForce=on`

26 rides from 27 processes, 0.0 min with 4 at once (re-read from the run's files). Times are seconds after the first standing frame; reserve is `balanceReserve` (red below 0.3); vW is the speed through the water, horizontal, m/s.

### The test wave, lying down (`testWave=catch`)

13 rides; 0 lasted 5 s; 13 fell (balance 13, wave 0, whitewater 0), 10 within 3 s.

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tw-catch:none:straight | 6.76 | 1.97 | balance | 5.98 | 0.00 | 0.000 | 0.48 | 0.35 |  |  |  |
| tw-catch:none:left | 6.76 | 1.97 | balance | 5.98 | 0.00 | 0.000 | 0.98 | 0.85 | fell | -5.8 / — | 34.5 |
| tw-catch:none:right | 6.76 | 2.08 | balance | 5.98 | 0.00 | 0.000 | 1.08 | 0.95 | fell | 11.5 / 30.3 | 75.5 |
| tw-catch:crouch:straight | 6.76 | 3.25 | balance | 5.98 | 0.00 | 0.000 | 0.53 | 0.02 |  |  |  |
| tw-catch:crouch:left | 6.76 | 2.52 | balance | 5.98 | 0.00 | 0.000 | 1.43 | 1.37 | fell | 4.1 / 30.6 | 95.6 |
| tw-catch:crouch:right | 6.76 | 2.48 | balance | 5.98 | 0.00 | 0.000 | 1.40 | 1.33 | fell | 5.6 / 33.5 | 103.1 |
| tw-catch:compress:straight | 6.76 | 3.13 | balance | 5.98 | 0.00 | 0.000 | 0.48 | 0.48 |  |  |  |
| tw-catch:compress:left | 6.76 | 2.57 | balance | 5.98 | 0.00 | 0.000 | 1.42 | 1.42 | fell | 2.2 / 31.7 | 96.6 |
| tw-catch:compress:right | 6.76 | 2.48 | balance | 5.98 | 0.00 | 0.000 | 1.33 | 1.33 | fell | 4.4 / 34.8 | 106.8 |
| tw-catch:snap:straight | 6.76 | 1.17 | balance | 5.98 | 0.00 | 0.008 | 0.17 | 0.12 |  |  |  |
| tw-catch:snap:left | 6.76 | 1.18 | balance | 5.98 | 0.00 | 0.014 | 0.22 | 0.17 | fell | — / — | -52.8 |
| tw-catch:snap:right | 6.76 | 1.18 | balance | 5.98 | 0.00 | 0.010 | 0.22 | 0.17 | fell | — / — | 98.2 |
| tw-catch:hisway | 6.76 | 3.13 | balance | 5.98 | 0.00 | 0.000 | 0.48 | 0.48 |  |  |  |

### The test wave, standing (`testWave=ride`)

13 rides; 3 lasted 5 s; 10 fell (balance 10, wave 0, whitewater 0).

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tw-ride:none:straight | 6.81 | 2.48 | balance | — | 0.00 | 0.000 | 0.32 | 0.32 |  |  |  |
| tw-ride:none:left | 6.81 | 3.75 | balance | — | 0.00 | 0.000 | 1.65 | 0.27 | 0.00 | 4.3 / 29.1 | 198.1 |
| tw-ride:none:right | 6.81 | 4.35 | balance | — | 0.00 | 0.007 | 1.08 | 0.22 | 0.00 | -11.4 / 2.0 | 63.6 |
| tw-ride:crouch:straight | 6.81 | > 5 |  | — |  | 0.349 | 0.00 |  |  |  |  |
| tw-ride:crouch:left | 6.81 | 4.15 | balance | — | 0.00 | 0.000 | 1.13 | 0.23 | 0.08 | 2.0 / 32.8 | 174.6 |
| tw-ride:crouch:right | 6.81 | 3.88 | balance | — | 0.00 | 0.000 | 2.12 | 1.27 | 0.00 | -5.0 / 16.7 | 78.0 |
| tw-ride:compress:straight | 6.81 | > 5 |  | — |  | 0.336 | 0.00 |  |  |  |  |
| tw-ride:compress:left | 6.81 | 3.90 | balance | — | 0.00 | 0.000 | 1.60 | 0.28 | 0.48 | 3.4 / 42.9 | 171.0 |
| tw-ride:compress:right | 6.81 | 3.43 | balance | — | 0.00 | 0.000 | 1.97 | 1.13 | 0.00 | -2.9 / 17.2 | 80.3 |
| tw-ride:snap:straight | 6.81 | 2.18 | balance | — | 0.00 | 0.028 | 0.18 | 0.12 |  |  |  |
| tw-ride:snap:left | 6.81 | 1.90 | balance | — | 0.00 | 0.001 | 0.20 | 0.15 | fell | 14.0 / — | 188.2 |
| tw-ride:snap:right | 6.81 | 3.17 | balance | — | 0.00 | 0.000 | 0.37 | 0.32 | 0.00 | -17.9 / 9.5 | 92.9 |
| tw-ride:hisway | 6.81 | > 5 |  | — |  | 0.336 | 0.00 |  |  |  |  |

## Against the baseline (quick, 2026-12-30T03:15:46.588Z)

**This run's address is not the baseline's: 2 switches differ.**

| switch | this run | the baseline |
| --- | --- | --- |
| comeUp | across | quick |
| turnForce | on | not set |

| group | balance falls (now / baseline) | wave | whitewater | lasted 5 s |
| --- | --- | --- | --- | --- |
| tw-catch | 13 / 13 | 0 / 0 | 0 / 0 | 0 / 0 |
| tw-ride | 10 / 9 | 0 / 0 | 0 / 0 | 3 / 4 |

**Regressions: 5.**
- FAIL tw-ride:none:left: lasted 5 s in the baseline, now falls at +3.75 s (balance)
- FAIL tw-ride:none:right: falls sooner, +4.35 s against +4.63 s (balance)
- FAIL tw-ride:crouch:left: falls sooner, +4.15 s against +4.85 s (balance)
- FAIL tw-ride:compress:left: lowest reserve 0.000, baseline 0.118 (−0.118)
- FAIL tw-ride:compress:left: falls sooner, +3.90 s against +4.68 s (balance)

**Improvements: 4** (not written into the baseline without `--update-baseline`).
- tw-catch:crouch:right: falls later, +2.48 s against +2.12 s
- tw-catch:compress:right: falls later, +2.48 s against +2.17 s
- tw-ride:crouch:right: falls later, +3.88 s against +3.12 s
- tw-ride:compress:right: falls later, +3.43 s against +3.12 s
