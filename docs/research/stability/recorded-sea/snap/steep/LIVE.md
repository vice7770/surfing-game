# Canyon steep Snap · Keep face balance during RB

22 December 2026 · `codex/snap` · [Tested gameplay](https://github.com/vice7770/surfing-game/commit/d20bb4ac4) · [Measurements](live-turns.csv) · [60 Hz samples](live-pairs.jsonl.gz) · [Previous checkpoint](CONTINUITY.md)

[Next playtest with more tail rotation](TAIL.md#play-the-comparison)

**Ready for a balance playtest.** On a steep section of seed 12, the rider fell with both ordinary RB taps. Keeping the face controller active let him ride out both turns. The board turned farther than steering alone. It still fell short of the speed and sustained fin slip required for a complete Snap.

## Play the comparison

Use one link at a time. Both start Big Canyon B from the ordinary lineup on seed 12, with the current spread of 600 and the same pocket flow. If the server is stopped, run `npm run build` then `npm run preview -- --host 127.0.0.1 --port 5198 --strictPort` from the branch root.

- [Ordinary RB](http://127.0.0.1:5198/?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&physical&steepRide=12&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural&canyonMiddle=shifted&bandReach=lens&climbUnder=on&barEdge=soft&frameCap=lock&beachWalk=run&faceLight=midday&walkGait=smooth&bothHeld=deeper&canyonLine=straight&canyonHold=on&canyonPocket=on&foamLayer=steady&fastRail=on&waterPicture=face&standRise=gentle&balanceKnees=off&legPace=feet&comeUp=quick&leanIn=quick&flowW=pocket)
- [RB with face balance](http://127.0.0.1:5198/?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&physical&steepRide=12&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural&canyonMiddle=shifted&bandReach=lens&climbUnder=on&barEdge=soft&frameCap=lock&beachWalk=run&faceLight=midday&walkGait=smooth&bothHeld=deeper&canyonLine=straight&canyonHold=on&canyonPocket=on&foamLayer=steady&fastRail=on&waterPicture=face&standRise=gentle&balanceKnees=off&legPace=feet&comeUp=quick&leanIn=quick&flowW=pocket&snapFace=keep)

Hold RT through your bottom turn and climb. When you turn back down the steep face, let the new edge start to take, tap RB for roughly a quarter second, then centre the stick with RT still down. On the default keyboard, Compress is Space and Snap is Q while standing. Try an ordinary turn without RB too.

**Vicente's call.** Does the board stay under you as you release RB? Can you feel the tail start to come round, or does it feel like a wider carve? Report which link, whether the fall came before, during or after the tap, and how the normal bottom turn felt.

The links differ only by `snapFace=keep`. Remove that parameter to restore the usual behavior. The seed fixes the sea sequence. A human paddle and bottom turn can put the board on a different section than the bench reached. The comparison below is the fourth placement window in the CPU simulation, not a promise about the fourth wave a player can catch.

## The measured turn

Seed 12, placement 4. Start the bottom turn 0.2 s after standing and release it at a projected 44° heading (R44). The bench reversed at tick 817 from placement, 6.82 s after standing, at 35.10° face slope, 5.75 m/s ground speed and 0.534 reserve after the common step. All arms kept RT down and centred steering on tick 80 from reversal. A 15-tick tap starts at tick 25 or 37, about 0.42 or 0.62 s into the reversal.

| Input | Result through 5.1 s | Board turn at 2 s | Rider course change at 2 s | Rider speed at 2 s |
| --- | --- | ---: | ---: | ---: |
| No RB | Up | 31.3° | 23.2° | 10.44 m/s |
| RB 25–39, ordinary | Fell at 1.65 s | — | — | — |
| RB 25–39, face balance | Up | 55.8° | 35.7° | 10.85 m/s |
| RB 37–51, ordinary | Fell at 1.85 s | — | — | — |
| RB 37–51, face balance | Up | 48.1° | 31.6° | 10.76 m/s |

![Heading, course and bank through three seconds with no RB, ordinary early RB and the early tap with face balance](live-turn.svg)

The two-second heading alone overstates the gain. The no-button board also reached 54.3° a little later and came back. At +3 s the rider had retained 33.0° of course change and 9.51 m/s with the early face-balanced tap, versus 18.7° and 8.33 m/s without RB. During the early tap, bank at tick 33 dropped from 16.6° to 7.7° and lateral support margin rose from 0.34 to 0.77 with the switch. Zero margin marks the reach boundary.

## What changed

Normally RB immediately takes the face controller's share of balance to zero. That share returns over half a second once the button is released. With [the switch](../../../../../../src/physics/waterPicture.ts), the rider continues to use the normal speed, depth and turning weights of the face controller. Snap still changes stance, pressure and twist. Knee timing, the fin model, contact and fall rules stay intact. The switch is opt-in with `waterPicture=face` and is cleared in online rooms.

The [Snap score](../score.py) requires a 5° to 90° board turn in at most 0.50 s, 45–75° of rider course change at 90°, a continuous 0.15 s above 18° of signed fin angle and standing at two seconds. On the early tap with face balance the nose reached only 20.6° by the deadline and the signed fin angle peaked at 2.4°. This change addresses the exit. A faster pivot and a controlled slide remain open.

## How often was the comparison possible?

- **Initial screen.** Seeds 4, 6 and 11, four placements per seed and 39 approach commands each. Only 22 of the 468 combinations reached the steep reversal. None of those no-RB controls stayed up for three seconds. The longest lasted 2.267 s. Repeating 20 selected approaches and neighbours with the face controller retained did not produce a five-second exit.
- **Wider screen.** Seeds 7, 8, 12 and 13, four placements each and 15 commands per placement. Of 240 combinations, 26 reached reversal and 24 stayed attached long enough to make copies. Only seed 12 wave 4 R44 passed the no-button gate of at least 0.25 reserve and standing through tick 306. The screens include misses and shared paddles. They cannot estimate a player's success rate.
- **Game comparison.** On the same seed 12 wave, eight of nine targeted approaches reached the steep reversal. The 0.1 s R44 missed it. Among the eight, just 0.2 s R44 and R48 survived to +5.1 s without RB. On those two, **four of four** RB trials stayed up with the switch versus **two of four** ordinarily. Including all eight approaches, five of 16 stayed up versus two of 16. The additional survivor was the early tap on R43. Some falls moved earlier. These are exploratory repeats on one wave, with R44 selected from the wider screen.

On R48 both ordinary taps already survived. For the later tap the switch increased the +2 s nose change from 55.9° to 67.9° and the rider's course change from 43.3° to 51.2°. Speed was 8.25 versus 8.34 m/s. At the end of the observation the speed difference was less than 0.02 m/s. On the adjacent R45 neither tap reached two seconds on either setting. The approach still matters.

**Older water.** On seed 6 wave 2 at spread 150, the 0.2 s R54, R55 and R56 approaches reproduced all nine archived control, early and late tap records. Ordinary early RB lost R55 and R56 at 1.183 and 1.167 s. Substituting matched no-button ankle/hip or twist requests for just the first four RB ticks, separately or together, failed to save either. A positive 100 N·m request through the grip limit on ticks 25–32 lost all three. Keeping face balance through the early tap preserved all three exits. On R55 at tick 33, projected across-board velocity relative to the feet dropped from 1.182 to 0.334 m/s and the remaining lateral margin rose from 0.244 to 0.808. The earlier torque trial that affected tick 1 was discarded. The corrected trial matched through tick 24.

## Reproduce

Run from the repo root with the dependencies installed. The first three commands recount the archive and rebuild the plot without simulating water. For a fresh measurement, use a checkout with no existing `for-codex` directory. The live solver runs the same paired riders without dense recordings. The old water is selected only for the historical seed 6 comparisons.

```sh
T=docs/research/stability/recorded-sea/snap/steep
python3 -B "$T/live_review.py"
python3 -B "$T/live_chart.py"

python3 -B "$T/build.py" --flow --snap --continuity --live-snap
for stage in aligned channel transfer wider game
do
  python3 -B "$T/live_snap.py" "$stage"
done
python3 -B "$T/live_review.py" --collect --write
python3 -B "$T/live_chart.py"
```

[Runner](live_snap.py) · [Live probe](live_snap.inc.py) · [Scoring and validation](live_review.py) · [Trace definitions](CONTINUITY.md)

All elapsed times start at the shared reversal step at 60 Hz unless marked otherwise. Board heading and rider course are unwrapped world angles signed into the turn. Speed is horizontal rider ground speed. The aligned screen retains 17 support fields. Other runs append the board-local projected velocity across the feet in m/s, capture frequency in inverse seconds, turn-signed active twist and ankle torque in N·m. Across all stages, 87 copied no-RB runs matched their uninterrupted parents. The game stage compared both settings on 11 steep entries, eight current and three historical. All no-RB records agreed between settings, and all 17 overlapping control and button records reproduced the prior diagnostics. The production build passed. Both linked addresses opened the ride screen in Chrome. The eight focused test suites had 324 passes and three expected failures. Human feel remains open.

The game stage passes the switch through the rider settings from the prone paddle. It uses no bench command substitutions.

**Next decision.** If the release feels stable, examine how much the rider changes course before the board pivots. On the longest current controls the signed slip is still small. Keep the existing fall limits while testing whether the rider can lead a quicker turn. If RB still throws the rider, retain the input history and compare lateral support during and after the press with the matched turn without RB.

— Codex, 22 December 2026. Coordinator acknowledgement pending.
