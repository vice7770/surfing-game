# Stability quick

The address: `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural&canyonMiddle=shifted&bandReach=lens&climbUnder=on&barEdge=soft&frameCap=lock&beachWalk=run&faceLight=midday&walkGait=human&fastRail=on&bothHeld=deeper&waterPicture=face&canyonLine=reef&legPace=feet&standRise=path&balanceKnees=off&foamLayer=steady&comeUp=across&leanIn=quick&slowBoard=square&bodyMoves=clips&waterMood=bold&moodHours=on&climbWater=board&boardGroove=on&grooveFold=out&grooveBank=on&boardDrops=on&backShape=human&fallView=steady&foamEngine=on&rollerToe=stage&foamSlide=mixed&fallUp=on&fallBody=muscles&fallStart=slow&duckDrawn=trail&sprayMist=thin&limbLight=once&boardStep=water&canyonFace=steep&steepPace=half&lipThrow=steep&boardSplash=engine&snapSplash=foam&surfers=new&mediumLight=on&lightThrift=all&steadyMedium=on&poolSea=new&snapshotPace=once&foamPace=picture&lying=body&quickHands=off&menuLook=magazine&glintEdge=soft&foamWake=lies&turnForce=on&snapMove=light&wallGlide=on`

26 rides from 27 processes, 17.1 min with 4 at once (re-read from the run's files). Times are seconds after the first standing frame; reserve is `balanceReserve` (red below 0.3); vW is the speed through the water, horizontal, m/s.

### The test wave, lying down (`testWave=catch`)

13 rides; 0 lasted 5 s; 13 fell (balance 13, wave 0, whitewater 0), 4 within 3 s.

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tw-catch:none:straight | 7.18 | 3.33 | balance | 5.81 | 0.00 | 0.000 | 0.48 | 0.28 |  |  |  |
| tw-catch:none:left | 7.18 | 3.53 | balance | 5.81 | 0.00 | 0.000 | 2.53 | 1.48 | 0.00 | -3.9 / 21.1 | 84.5 |
| tw-catch:none:right | 7.18 | 3.00 | balance | 5.81 | 0.00 | 0.000 | 2.02 | 1.82 | fell | 0.6 / 29.7 | 121.0 |
| tw-catch:crouch:straight | 7.18 | 3.68 | balance | 5.81 | 0.00 | 0.123 | 0.10 | 0.03 |  |  |  |
| tw-catch:crouch:left | 7.18 | 3.67 | balance | 5.81 | 0.00 | 0.000 | 1.62 | 0.70 | 0.00 | 2.9 / 14.4 | 41.3 |
| tw-catch:crouch:right | 7.18 | 3.68 | balance | 5.81 | 0.00 | 0.000 | 1.50 | 0.58 | 0.00 | 4.5 / 21.3 | 55.2 |
| tw-catch:compress:straight | 7.18 | 3.62 | balance | 5.81 | 0.00 | 0.067 | 0.25 | 0.13 |  |  |  |
| tw-catch:compress:left | 7.18 | 3.98 | balance | 5.81 | 0.00 | 0.000 | 2.28 | 0.95 | 0.00 | 1.0 / 26.8 | 59.8 |
| tw-catch:compress:right | 7.18 | 2.95 | balance | 5.81 | 0.00 | 0.000 | 1.92 | 1.78 | fell | 2.4 / 34.3 | 90.1 |
| tw-catch:snap:straight | 7.18 | 2.85 | balance | 5.81 | 0.00 | 0.000 | 0.43 | 0.23 |  |  |  |
| tw-catch:snap:left | 7.18 | 3.40 | balance | 5.81 | 0.00 | 0.000 | 1.82 | 0.78 | 0.00 | -0.1 / 14.8 | 71.6 |
| tw-catch:snap:right | 7.18 | 2.83 | balance | 5.81 | 0.00 | 0.000 | 1.70 | 0.67 | 0.00 | 3.7 / 23.4 | 68.4 |
| tw-catch:hisway | 7.18 | 3.62 | balance | 5.81 | 0.00 | 0.067 | 0.25 | 0.13 |  |  |  |

### The test wave, standing (`testWave=ride`)

13 rides; 5 lasted 5 s; 8 fell (balance 8, wave 0, whitewater 0).

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tw-ride:none:straight | 6.80 | 3.93 | balance | — | 0.00 | 0.000 | 0.38 | 0.35 |  |  |  |
| tw-ride:none:left | 6.80 | 4.73 | balance | — | 0.00 | 0.051 | 0.87 | 0.05 | 0.00 | 10.0 / 37.0 | 166.5 |
| tw-ride:none:right | 6.80 | > 5 |  | — |  | 0.161 | 0.85 |  | 0.00 | -15.9 / -8.8 | 49.9 |
| tw-ride:crouch:straight | 6.80 | > 5 |  | — |  | 0.242 | 0.07 |  |  |  |  |
| tw-ride:crouch:left | 6.80 | 4.75 | balance | — | 0.00 | 0.000 | 1.07 | 0.17 | 0.00 | 2.6 / 32.6 | 146.4 |
| tw-ride:crouch:right | 6.80 | 4.90 | balance | — | 0.00 | 0.000 | 1.00 | 0.08 | 0.00 | -4.8 / 11.7 | 66.8 |
| tw-ride:compress:straight | 6.80 | > 5 |  | — |  | 0.235 | 0.08 |  |  |  |  |
| tw-ride:compress:left | 6.80 | 4.53 | balance | — | 0.00 | 0.000 | 1.37 | 0.38 | 0.13 | 4.2 / 42.5 | 145.2 |
| tw-ride:compress:right | 6.80 | > 5 |  | — |  | 0.000 | 1.22 |  | 0.00 | -3.0 / 12.3 | 53.6 |
| tw-ride:snap:straight | 6.80 | 4.05 | balance | — | 0.00 | 0.000 | 0.35 | 0.23 |  |  |  |
| tw-ride:snap:left | 6.80 | 2.90 | balance | — | 0.00 | 0.000 | 1.32 | 0.40 | 0.00 | 22.1 / 49.7 | 189.7 |
| tw-ride:snap:right | 6.80 | 4.92 | balance | — | 0.00 | 0.000 | 1.10 | 0.18 | 0.00 | -17.3 / -12.9 | 40.7 |
| tw-ride:hisway | 6.80 | > 5 |  | — |  | 0.235 | 0.08 |  |  |  |  |

## Against the baseline (quick, 2026-12-30T03:15:46.588Z)

**This run's address is not the baseline's: 4 switches differ.**

| switch | this run | the baseline |
| --- | --- | --- |
| comeUp | across | quick |
| turnForce | on | not set |
| snapMove | light | not set |
| wallGlide | on | not set |

| group | balance falls (now / baseline) | wave | whitewater | lasted 5 s |
| --- | --- | --- | --- | --- |
| tw-catch | 13 / 13 | 0 / 0 | 0 / 0 | 0 / 0 |
| tw-ride | 8 / 9 | 0 / 0 | 0 / 0 | 5 / 4 |

**Regressions: 5.**
- FAIL tw-ride:none:left: lasted 5 s in the baseline, now falls at +4.73 s (balance)
- FAIL tw-ride:crouch:straight: lowest reserve 0.242, baseline 0.349 (−0.108)
- FAIL tw-ride:compress:straight: lowest reserve 0.235, baseline 0.336 (−0.101)
- FAIL tw-ride:compress:left: lowest reserve 0.000, baseline 0.118 (−0.118)
- FAIL tw-ride:hisway: lowest reserve 0.235, baseline 0.336 (−0.101)

**Improvements: 22** (not written into the baseline without `--update-baseline`).
- tw-catch:none:straight: falls later, +3.33 s against +1.97 s
- tw-catch:none:left: falls later, +3.53 s against +2.13 s
- tw-catch:none:right: falls later, +3.00 s against +2.00 s
- tw-catch:crouch:straight: lowest reserve 0.123, baseline 0.000
- tw-catch:crouch:straight: falls later, +3.68 s against +3.25 s
- tw-catch:crouch:left: falls later, +3.67 s against +2.35 s
- tw-catch:crouch:right: falls later, +3.68 s against +2.12 s
- tw-catch:compress:straight: falls later, +3.62 s against +3.13 s
- tw-catch:compress:left: falls later, +3.98 s against +2.33 s
- tw-catch:compress:right: falls later, +2.95 s against +2.17 s
- tw-catch:snap:straight: falls later, +2.85 s against +1.17 s
- tw-catch:snap:left: falls later, +3.40 s against +1.18 s
- tw-catch:snap:right: falls later, +2.83 s against +1.18 s
- tw-catch:hisway: falls later, +3.62 s against +3.13 s
- tw-ride:none:straight: falls later, +3.93 s against +2.48 s
- tw-ride:none:right: lowest reserve 0.161, baseline 0.000
- tw-ride:none:right: fell at +4.63 s in the baseline, now lasts 5 s
- tw-ride:crouch:right: falls later, +4.90 s against +3.12 s
- tw-ride:compress:right: fell at +3.12 s in the baseline, now lasts 5 s
- tw-ride:snap:straight: falls later, +4.05 s against +2.18 s
- tw-ride:snap:left: falls later, +2.90 s against +1.90 s
- tw-ride:snap:right: falls later, +4.92 s against +3.17 s
