# Canyon steep Snap · Tail rotation and balance

22 December 2026 · `codex/snap` · [Gameplay 11bc58b5c](https://github.com/vice7770/surfing-game/commit/11bc58b5c) · [Game measurements](tail-turns.csv) · [60 Hz samples](tail-pairs.jsonl.gz) · [Earlier balance pass](LIVE.md)

**Ready for Vicente to play.** On seed 12’s steep R44 entry the tail moved outward faster on both RB taps and the rider stayed up. The early tap retained more direction change but cost some speed and balance reserve. We still have a long way to go to get a fast 90° Snap.

## Play the comparison

1. [Try the shoulder lead](<http://127.0.0.1:5198/?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&physical&steepRide=12&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural&canyonMiddle=shifted&bandReach=lens&climbUnder=on&barEdge=soft&frameCap=lock&beachWalk=run&faceLight=midday&walkGait=smooth&bothHeld=deeper&canyonLine=straight&canyonHold=on&canyonPocket=on&foamLayer=steady&fastRail=on&waterPicture=face&standRise=gentle&balanceKnees=off&legPace=feet&comeUp=quick&leanIn=quick&flowW=pocket&snapFace=coil>) with `snapFace=coil`.
2. [Repeat with the previous face balance](<http://127.0.0.1:5198/?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&physical&steepRide=12&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural&canyonMiddle=shifted&bandReach=lens&climbUnder=on&barEdge=soft&frameCap=lock&beachWalk=run&faceLight=midday&walkGait=smooth&bothHeld=deeper&canyonLine=straight&canyonHold=on&canyonPocket=on&foamLayer=steady&fastRail=on&waterPicture=face&standRise=gentle&balanceKnees=off&legPace=feet&comeUp=quick&leanIn=quick&flowW=pocket&snapFace=keep>) with `snapFace=keep`.

Keep RT down from the bottom turn through the climb. Reverse to come down a steep section. Once the new edge starts turning, tap RB for roughly a quarter second. Keep steering into the turn briefly after releasing RB, then centre. On the keyboard use Space for Compress and Q for Snap while standing. Try one ordinary turn without RB too.

**What to report** — Does the tail swing and catch under your feet, or do you feel a hesitation before it turns? Is the extra direction worth the speed at the exit? If you fall, note which link and whether it happens on release, when the tail catches or farther down the face.

Both links start at the normal lineup on Big Canyon B. On the M4, use this branch, run `npm run build` then `npm run preview -- --host 127.0.0.1 --port 5198 --strictPort` and open one link at a time. The seed fixes the sea sequence. A player's paddle, pop-up and line determine which part of the wave they reach.

## What moved

Seed 12, spread 600, placement window 4, pocket flow, 0.2 s R44. The bench started the bottom turn 0.2 s after standing, released it at a projected 44° heading, then reversed on a 35.1° face. The early tap held RB on ticks 25–39 from reversal and the later tap on 37–51. Steering centred at tick 80. RT stayed down. All four rides below stood through +5.1 s.

| Input | Peak outward speed on steep face | Outward travel on steep face | Board turn at 2 s | Rider course change at 2 s | Rider speed at 2 s | Minimum reserve to 2 s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Early, keep | 0.375 m/s | 20.1 cm | 55.8° | 35.7° | 10.85 m/s | 0.370 |
| Early, coil | 0.664 m/s | 27.1 cm | 59.1° | 39.4° | 10.76 m/s | 0.278 |
| Later, keep | 0.358 m/s | 20.1 cm | 48.1° | 31.6° | 10.76 m/s | 0.415 |
| Later, coil | 0.735 m/s | 22.9 cm | 49.9° | 32.9° | 10.78 m/s | 0.415 |

![Matched early taps. The tail moves inward briefly, then swings outward more quickly. The rider turns farther and uses more reserve on exit.](tail-turn.svg)

The early tap with the shoulder lead briefly held the nose back. At tick 58 the tail reached 0.664 m/s outward on a 39.34° face, with 8.00° of local centre-fin attack. At that instant the board's angular motion contributed +1.821 m/s at the fin, centre translation −2.199 m/s and the correction for water at the fin +1.042 m/s. At the old peak, tick 44, the rotational term was +0.969 m/s. The stronger swing is visible in the board's motion as well as the water-relative measurement.

At five seconds the early tap retained 39.1° of rider course change versus 31.7°, at 5.66 versus 6.31 m/s. The later tap retained only 0.4° extra. Zero reserve is the limit. The earlier, stronger turn took the rider closer to it.

## How the control works

The solo `waterPicture=face&snapFace=coil` option includes [face balance](LIVE.md). The default game and online room settings stay as before. [SnapCoil](../../../../../../src/physics/snapCoil.ts) samples the same 60 Hz clock as [the rider controller](../../../../../../src/physics/AttachedRider.ts). It needs a directed press of at least 0.1 s with half or more steering. On RB release the surface under the board must be at least 35°, the rider must lean at least 10° into the turn and the board must already rotate that way about the deck normal.

For up to 0.2 s it asks the shoulders to keep turning ahead of the board, up to 90 N·m at full steer. The opposite reaction initially checks the board. The face planner then takes twist back. Both balance models see the request before the normal grip and motor limits. The request ends on loss of contact, planing, compression, adequate load or capture margin, reaching the twist limit, steering away, a new press or a manual override. The early and late R44 requests lasted 12 and 10 ticks. The fin law, support model, ankle controller and fall limits are unchanged.

## Why this version

- [Pilot measurements](tail-pilots.csv) cover timing, brief fin cuts and hip torques. Removing all fin force for part of the turn lost three of 16 previously stable exits. On R44 early, combining a quarter of normal fin force and damping with a 100 N·m board-turning pulse for 12 ticks produced 32.9° of local attack, then gave back most of the turn. At two seconds the rider had turned 29.5° versus 35.7°. The later tap with that combination fell at +3.33 s. The playable option keeps full fin force and damping.
- **Direction matters.** A shoulder lead begun while the board was still turning away cost two previously stable early taps on the older seed 6 wave. R54 fell at +2.85 s and R55 at +2.97 s in the 90 N·m pilot. The rotation check leaves those taps alone. Both now match the earlier balance build through +5.1 s. This check was selected after seeing those failures, so seed 6 is a regression case.
- **Coverage.** Eight seed 12 approaches reached reversal, plus three on seed 6, placement 2, legacy spread 150. One more seed 12 approach missed the gate. Each reached entry has one steering control and two taps per setting. The 11 no-RB rides matched exactly. The new move fired on five of 16 current taps and three of six legacy taps. All 14 skipped taps matched through the last sample. At two seconds 19 of 22 taps were up versus 17. At +5.1 s both settings retained the same ten exits, five on each sea. These are repeated approaches on two selected waves.
- **Still open.** On seed 12 R45 the later tap reached 93.7° board and 57.3° rider direction by two seconds, then fell at +2.38 s. The earlier tap fell at +2.33 s. Both previously fell at +1.90 s. R46 early fell one frame sooner. On legacy R55 late the rider stayed up but minimum reserve dropped from 0.343 to 0.108. No game pair passed the [registered Snap test](../score.py). Before adding more torque, investigate the catch on R45 and get Vicente's read on the delay and exit speed.

## Measurement and rerun

The game table calls the old setting `new`, `old` and `other` for current selected entries, historical entries and current neighbours. The matched coil rows are `select`, `hold` and `rest`. In the pilot table `f` names a fin ramp, `t` a signed board torque and `m` both together. `tick80` means steering without RB. The numbers in `rb25x15` are the first press tick and length. See [the input definitions](tail.py).

[The probe](tail.inc.py) records centre-fin forward speed, signed transverse translation, rotation and flow correction in m/s at the wet part of the fin. Positive means outward. The analysis requires at least half immersion and 2 m/s forward speed. Peak steep speed uses shore-facing slopes of at least 35° after release through +2 s. Travel sums the positive transverse speed on qualifying steep steps from reversal through +2 s, divided by 60. The axis turns with the board. This is cumulative slip through local water. Board heading and rider horizontal course are unwrapped relative to reversal. Rider speed is horizontal over ground. The registered score retains its original centre-flow angle proxy. The table separately reports local attack and dwell.

The recorder advanced the ordinary placement clock, kept one window per seed and replayed the same water from the paddle. The lens tables matched, no rider left the recorded area, the untouched parent matched its steering copy and the three reference trajectories matched the earlier live archive on all 11 entries. The committed sample file contains the 66 game rides. The 252 pilot rows include repeated references. Recount and redraw with Python from the branch root.

```sh
T=docs/research/stability/recorded-sea/snap/steep
python3 -B "$T/tail_review.py"
python3 -B "$T/tail_chart.py"
```

To regenerate everything, use a checkout with dependencies installed and a fresh `for-codex` scratch directory. Allow roughly 8 GB for the water and logs.

```sh
python3 -B "$T/build.py" --lineup --tail-sea
python3 -B "$T/tail.py" record 12
python3 -B "$T/tail.py" record 6
python3 -B "$T/build.py" --flow --snap --continuity --tail
python3 -B "$T/tail.py"
python3 -B "$T/tail_review.py" --collect --write
python3 -B "$T/tail_chart.py"
```

The production build passed. Both links reached the ride and paddle HUD in headless Chrome at 1280 × 720 with no runtime exceptions. Nine focused test files passed with 327 passing tests and three expected failures. Physical controller feel still needs Vicente's playtest.
