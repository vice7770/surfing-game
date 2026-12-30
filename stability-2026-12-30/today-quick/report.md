# Stability quick

The address: `?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural&canyonMiddle=shifted&bandReach=lens&climbUnder=on&barEdge=soft&frameCap=lock&beachWalk=run&faceLight=midday&walkGait=human&fastRail=on&bothHeld=deeper&waterPicture=face&canyonLine=reef&legPace=feet&standRise=path&balanceKnees=off&foamLayer=steady&comeUp=quick&leanIn=quick&slowBoard=square&bodyMoves=clips&waterMood=bold&moodHours=on&climbWater=board&boardGroove=on&grooveFold=out&grooveBank=on&boardDrops=on&backShape=human&fallView=steady&foamEngine=on&rollerToe=stage&foamSlide=mixed&fallUp=on&fallBody=muscles&fallStart=slow&duckDrawn=trail&sprayMist=thin&limbLight=once&boardStep=water&canyonFace=steep&steepPace=half&lipThrow=steep&boardSplash=engine&snapSplash=foam&surfers=new&mediumLight=on&lightThrift=all&steadyMedium=on&poolSea=new&snapshotPace=once&foamPace=picture&lying=body&quickHands=off&menuLook=magazine&glintEdge=soft&foamWake=lies`

26 rides from 27 processes, 122.9 min with 2 at once. Times are seconds after the first standing frame; reserve is `balanceReserve` (red below 0.3); vW is the speed through the water, horizontal, m/s.

### The test wave, lying down (`testWave=catch`)

13 rides; 0 lasted 5 s; 13 fell (balance 13, wave 0, whitewater 0), 10 within 3 s.

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tw-catch:none:straight | 6.76 | 1.97 | balance | 5.98 | 0.00 | 0.000 | 0.48 | 0.35 |  |  |  |
| tw-catch:none:left | 6.76 | 2.13 | balance | 5.98 | 0.00 | 0.000 | 0.43 | 0.30 | fell | -19.0 / -19.3 | 45.7 |
| tw-catch:none:right | 6.76 | 2.00 | balance | 5.98 | 0.00 | 0.000 | 0.45 | 0.32 | fell | 9.5 / — | 37.2 |
| tw-catch:crouch:straight | 6.76 | 3.25 | balance | 5.98 | 0.00 | 0.000 | 0.53 | 0.02 |  |  |  |
| tw-catch:crouch:left | 6.76 | 2.35 | balance | 5.98 | 0.00 | 0.000 | 0.13 | 0.07 | 0.00 | 2.3 / 38.4 | 152.8 |
| tw-catch:crouch:right | 6.76 | 2.12 | balance | 5.98 | 0.00 | 0.083 | 0.12 | 0.05 | 0.00 | 4.3 / 39.6 | 132.0 |
| tw-catch:compress:straight | 6.76 | 3.13 | balance | 5.98 | 0.00 | 0.000 | 0.48 | 0.48 |  |  |  |
| tw-catch:compress:left | 6.76 | 2.33 | balance | 5.98 | 0.00 | 0.000 | 0.08 | 0.08 | 0.00 | 6.0 / 54.0 | 137.7 |
| tw-catch:compress:right | 6.76 | 2.17 | balance | 5.98 | 0.00 | 0.000 | 0.05 | 0.05 | 0.00 | 7.6 / 53.9 | 140.9 |
| tw-catch:snap:straight | 6.76 | 1.17 | balance | 5.98 | 0.00 | 0.008 | 0.17 | 0.12 |  |  |  |
| tw-catch:snap:left | 6.76 | 1.18 | balance | 5.98 | 0.00 | 0.018 | 0.13 | 0.08 | fell | — / — | -49.8 |
| tw-catch:snap:right | 6.76 | 1.18 | balance | 5.98 | 0.00 | 0.038 | 0.13 | 0.08 | fell | — / — | 89.0 |
| tw-catch:hisway | 6.76 | 3.13 | balance | 5.98 | 0.00 | 0.000 | 0.48 | 0.48 |  |  |  |

### The test wave, standing (`testWave=ride`)

13 rides; 4 lasted 5 s; 9 fell (balance 9, wave 0, whitewater 0).

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tw-ride:none:straight | 6.81 | 2.48 | balance | — | 0.00 | 0.000 | 0.32 | 0.32 |  |  |  |
| tw-ride:none:left | 6.81 | > 5 |  | — |  | 0.000 | 0.35 |  | 0.00 | 7.4 / 25.7 | 112.8 |
| tw-ride:none:right | 6.81 | 4.63 | balance | — | 0.00 | 0.000 | 0.90 | 0.73 | 0.00 | -14.4 / -0.1 | 68.4 |
| tw-ride:crouch:straight | 6.81 | > 5 |  | — |  | 0.349 | 0.00 |  |  |  |  |
| tw-ride:crouch:left | 6.81 | 4.85 | balance | — | 0.00 | 0.023 | 0.45 | 0.13 | 0.00 | 4.1 / 30.0 | 104.1 |
| tw-ride:crouch:right | 6.81 | 3.12 | balance | — | 0.00 | 0.000 | 0.40 | 0.43 | 0.00 | -4.9 / 16.1 | 82.9 |
| tw-ride:compress:straight | 6.81 | > 5 |  | — |  | 0.336 | 0.00 |  |  |  |  |
| tw-ride:compress:left | 6.81 | 4.68 | balance | — | 0.00 | 0.118 | 0.55 | 0.12 | 0.40 | 5.3 / 36.9 | 103.0 |
| tw-ride:compress:right | 6.81 | 3.12 | balance | — | 0.00 | 0.008 | 0.03 | 0.03 | 0.00 | -2.8 / 15.1 | 82.8 |
| tw-ride:snap:straight | 6.81 | 2.18 | balance | — | 0.00 | 0.028 | 0.18 | 0.12 |  |  |  |
| tw-ride:snap:left | 6.81 | 1.90 | balance | — | 0.00 | 0.000 | 0.27 | 0.03 | fell | 14.0 / — | 195.5 |
| tw-ride:snap:right | 6.81 | 3.17 | balance | — | 0.00 | 0.000 | 0.77 | 0.68 | 0.00 | -17.9 / 9.5 | 92.9 |
| tw-ride:hisway | 6.81 | > 5 |  | — |  | 0.336 | 0.00 |  |  |  |  |

## Against the baseline (quick, 2026-12-15T23:11:57.102Z)

**This run's address is not the baseline's: 47 switches differ.**

| switch | this run | the baseline |
| --- | --- | --- |
| walkGait | human | smooth |
| waterPicture | face | not set |
| canyonLine | reef | not set |
| legPace | feet | not set |
| standRise | path | not set |
| balanceKnees | off | not set |
| foamLayer | steady | not set |
| comeUp | quick | not set |
| leanIn | quick | not set |
| slowBoard | square | not set |
| bodyMoves | clips | not set |
| waterMood | bold | not set |
| moodHours | on | not set |
| climbWater | board | not set |
| boardGroove | on | not set |
| grooveFold | out | not set |
| grooveBank | on | not set |
| boardDrops | on | not set |
| backShape | human | not set |
| fallView | steady | not set |
| foamEngine | on | not set |
| rollerToe | stage | not set |
| foamSlide | mixed | not set |
| fallUp | on | not set |
| fallBody | muscles | not set |
| fallStart | slow | not set |
| duckDrawn | trail | not set |
| sprayMist | thin | not set |
| limbLight | once | not set |
| boardStep | water | not set |
| canyonFace | steep | not set |
| steepPace | half | not set |
| lipThrow | steep | not set |
| boardSplash | engine | not set |
| snapSplash | foam | not set |
| surfers | new | not set |
| mediumLight | on | not set |
| lightThrift | all | not set |
| steadyMedium | on | not set |
| poolSea | new | not set |
| snapshotPace | once | not set |
| foamPace | picture | not set |
| lying | body | not set |
| quickHands | off | not set |
| menuLook | magazine | not set |
| glintEdge | soft | not set |
| foamWake | lies | not set |

| group | balance falls (now / baseline) | wave | whitewater | lasted 5 s |
| --- | --- | --- | --- | --- |
| tw-catch | 13 / 11 | 0 / 0 | 0 / 0 | 0 / 2 |
| tw-ride | 9 / 12 | 0 / 0 | 0 / 0 | 4 / 1 |

**Regressions: 15.**
- FAIL tw-catch:none:straight: falls sooner, +1.97 s against +4.43 s (balance)
- FAIL tw-catch:none:left: falls sooner, +2.13 s against +3.50 s (balance)
- FAIL tw-catch:none:right: falls sooner, +2.00 s against +3.35 s (balance)
- FAIL tw-catch:crouch:straight: falls sooner, +3.25 s against +4.70 s (balance)
- FAIL tw-catch:crouch:left: falls sooner, +2.35 s against +3.38 s (balance)
- FAIL tw-catch:crouch:right: falls sooner, +2.12 s against +3.42 s (balance)
- FAIL tw-catch:compress:straight: lasted 5 s in the baseline, now falls at +3.13 s (balance)
- FAIL tw-catch:compress:left: falls sooner, +2.33 s against +3.50 s (balance)
- FAIL tw-catch:compress:right: falls sooner, +2.17 s against +3.70 s (balance)
- FAIL tw-catch:snap:straight: falls sooner, +1.17 s against +3.55 s (balance)
- FAIL tw-catch:snap:left: falls sooner, +1.18 s against +2.88 s (balance)
- FAIL tw-catch:snap:right: falls sooner, +1.18 s against +3.35 s (balance)
- FAIL tw-catch:hisway: lasted 5 s in the baseline, now falls at +3.13 s (balance)
- FAIL tw-ride:compress:right: lasted 5 s in the baseline, now falls at +3.12 s (balance)
- FAIL tw-ride:compress:right: lowest reserve 0.008, baseline 0.224 (−0.216)

**Improvements: 15** (not written into the baseline without `--update-baseline`).
- tw-ride:none:left: fell at +3.72 s in the baseline, now lasts 5 s
- tw-ride:none:right: falls later, +4.63 s against +3.48 s
- tw-ride:crouch:straight: lowest reserve 0.349, baseline 0.000
- tw-ride:crouch:straight: fell at +2.48 s in the baseline, now lasts 5 s
- tw-ride:crouch:left: falls later, +4.85 s against +1.58 s
- tw-ride:crouch:right: falls later, +3.12 s against +2.47 s
- tw-ride:compress:straight: lowest reserve 0.336, baseline 0.063
- tw-ride:compress:straight: fell at +2.22 s in the baseline, now lasts 5 s
- tw-ride:compress:left: lowest reserve 0.118, baseline 0.000
- tw-ride:compress:left: falls later, +4.68 s against +1.62 s
- tw-ride:snap:straight: falls later, +2.18 s against +1.32 s
- tw-ride:snap:left: falls later, +1.90 s against +1.42 s
- tw-ride:snap:right: falls later, +3.17 s against +1.47 s
- tw-ride:hisway: lowest reserve 0.336, baseline 0.063
- tw-ride:hisway: fell at +2.22 s in the baseline, now lasts 5 s
