# Canyon steep Snap · Staying up through 90°

22 December 2026 · `codex/snap` · [Gameplay 3c9a1f056](https://github.com/vice7770/surfing-game/commit/3c9a1f056) · [Previous shoulder lead](TAIL.md) · [Paired turns](catch-turns.csv) · [60 Hz samples](catch-pairs.jsonl.gz)

## Play the quarter turn

1. [Ride with the catch](<http://127.0.0.1:5198/?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&physical&steepRide=12&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural&canyonMiddle=shifted&bandReach=lens&climbUnder=on&barEdge=soft&frameCap=lock&beachWalk=run&faceLight=midday&walkGait=smooth&bothHeld=deeper&canyonLine=straight&canyonHold=on&canyonPocket=on&foamLayer=steady&fastRail=on&waterPicture=face&standRise=gentle&balanceKnees=off&legPace=feet&comeUp=quick&leanIn=quick&flowW=pocket&snapFace=catch>).
2. [Compare the shoulder lead alone](<http://127.0.0.1:5198/?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&physical&steepRide=12&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural&canyonMiddle=shifted&bandReach=lens&climbUnder=on&barEdge=soft&frameCap=lock&beachWalk=run&faceLight=midday&walkGait=smooth&bothHeld=deeper&canyonLine=straight&canyonHold=on&canyonPocket=on&foamLayer=steady&fastRail=on&waterPicture=face&standRise=gentle&balanceKnees=off&legPace=feet&comeUp=quick&leanIn=quick&flowW=pocket&snapFace=coil>).

Both links start at the normal lineup on Big Canyon B. On another machine, pull `codex/snap`, run `npm run build` then `npm run preview -- --host 127.0.0.1 --port 5198 --strictPort`. The seed repeats the sea. Your paddle, pop-up and line still decide which section you hit.

Hold RT through the bottom turn and climb. Reverse on the steep face. Once the new edge takes, tap RB for roughly a quarter second. Keep steering for another half second, then centre the stick. Keep RT down and leave trim neutral as you ride out. In the measured example the tap started 0.62 s into the reversal and the stick centred at 1.33 s. On the keyboard Space compresses and Q asks for Snap while standing. The keyboard ramps differ from pad input.

**Vicente** — Can you feel the tail come back under you as the board passes sideways? Does it hold without a second correction? If it falls, please note whether you were still steering, had just centred or were already riding away. A clip with controls would help match the line.

## The turn that used to end in a fall

Seed 12, placement 4. The bottom turn began 0.2 s after standing and released at a projected 45° heading (R45). The reversal began on a 35.35° face. On the quarter-second tap starting at tick 37 the face was 40.02° at RB release and 38.42° at stick centre. The board passed 90° about 1.77 s after reversal, down on the flatter part of the face, at roughly 20°. The peak came at tick 117. The board went on to unwind as the rider exited.

With the previous shoulder lead the board already turned far enough. The rider's projected balance point went outside lateral reach, then outside fore–aft reach. The rider fell at +2.38 s. With the catch the nose peaked at **93.11°**, remained past 90° for **0.282 s** and was still at **92.45° at +2 s**. The rider's direction of travel had changed 57.26° at crossing. By +5 s the rider retained 42.95° of course change and 5.38 m/s over ground.

![The reference rider loses reach and falls. With the catch both margins stay positive through the exit.](catch-turn.svg)

The table compares board and rider motion relative to reversal on R45. `rb37x15` means RB begins on tick 37 for 15 ticks. `k37at78` uses that same press and centres the stick on tick 78. A dash means the board did not cross 90° by two seconds. Shown margins are fractions of reach remaining.

| Setting | Tap | Centre | Peak by 2 s | Board at 2 s | Rider at 90° | Time above 90° | Min across | Min along | Rider at 5 s |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Shoulders | rb25x15 | 80 | 89.71° | 84.36° | — | 0.000 s | -0.074 | 0.537 | Fall at 2.33 s |
| Catch | rb25x15 | 80 | 89.55° | 86.62° | — | 0.000 s | 0.074 | 0.496 | 44.25° |
| Shoulders | rb37x15 | 80 | 94.72° | 93.68° | 56.86° | 0.284 s | -0.147 | -0.174 | Fall at 2.38 s |
| Catch | rb37x15 | 80 | 93.11° | 92.45° | 57.26° | 0.282 s | 0.215 | 0.117 | 42.95° |
| Catch | k37at78 | 78 | 91.49° | 89.24° | 57.95° | 0.186 s | 0.164 | 0.467 | 18.94° |
| Catch | k37at79 | 79 | 92.47° | 91.18° | 57.47° | 0.243 s | 0.178 | 0.183 | 42.58° |
| Catch | k37at81 | 81 | 92.50° | 92.10° | 57.66° | 0.279 s | 0.288 | -0.338 | Fall at 2.37 s |
| Catch | rb37x12 | 80 | 90.35° | 87.93° | 59.44° | 0.069 s | 0.217 | 0.572 | 46.74° |

## Where the catch still fails

- **Primary comparison.** On 22 matched taps the rider stayed up to +5.1 s on 12 with the catch and 10 with shoulders alone. Only R45's two taps changed. All 11 steering controls and the 20 other taps matched the earlier traces exactly. R44 and R48 kept their exits. R46 still lost both.
- **Timing on R45.** The extra pairs retained 13 of 32 exits versus five. All 15 previously standing taps across both sets survived. Four of the new setting's 25 standing exits reached 90° within two seconds, all on the same entry. All four had positive measured margins in both directions. The three consecutive centre timings cover only 33 ms from first to last. At 78 the angle comes back early and the rider retains less direction. At 81 the fore–aft margin goes negative and the rider falls. In the 34–48 tap both settings fell, earlier with the catch at +2.35 s versus +4.42 s.
- **Balance still has a cost.** On the main late tap the knee force reached its cap on ticks 96–119, 24 consecutive samples at 60 Hz. That took total reserve to zero. Grip, posture, flight and the two direction margins stayed positive. Keeping reach in this replay does not guarantee a safe exit for a player.
- **The registered Snap remains open.** The main tap took 0.698 s from 5° to 90° versus the required 0.50 s. The score's slip proxy peaked at 9.35° versus the required time above 18° of 0.15 s. No trial in the paired runs passed. Keep the existing fall and fin rules. Next check a player's release timing and course after the turn, especially on a later release. Then try the same controls on a fresh approach and the opposite edge before changing any default.

## What changed in the game

The solo combination `waterPicture=face&snapFace=catch` keeps the [shoulder lead](TAIL.md#how-the-control-works). Only a successful lead can arm [the catch](../../../../../../src/physics/snapCatch.ts). The rider tests the first stick centre within 0.75 s of the last shoulder request. The bank must still be at least 48° into the turn. The total force under the feet must be increasing and between 1 and 1⅓ body weights. A miss at centre leaves the ordinary balance controller in charge.

The rider requests forward trim for 0.5 s, extended to 0.6 s when the load at centre is under 1.2 body weights. The pressure **target** moves 6.3 cm forward on this stance. The actual pressure still comes from the foot solver. From 8 to 18 ticks after centre, with the last tick excluded, the planner asks for another 30 N·m of twist in the direction of the shoulder lead. [AttachedRider](../../../../../../src/physics/AttachedRider.ts) restores the plan after the controller call. Steering again, manual trim, a new Snap, a rotation override, releasing compression below half, losing contact or coming off plane cancels the move. The game still uses the original steering, grip, fin forces and fall thresholds. It never sets a target heading. Default and online rides keep their previous settings.

**Why these limits** — The first trial with 0.5 s of trim lost two previously standing R45 variations, an early tap with centre at 86 and a 12-tick tap beginning at 34. One was already unloading and the other already heavily loaded. A shallower legacy R55 control also briefly went outside lateral reach. The final gate leaves those three alone. A second trial with 0.3 s forward then 22 ticks of half rear trim gave a strong 93.2° exit at centre 80 but lost the same tap at 78 and 79. Sustaining the forward request on lighter entries kept those two exits. These thresholds are experimental.

## How to check it

The main comparison reuses the 11 matched approaches from [the shoulder test](TAIL.md#measurement-and-rerun). Eight are on seed 12, spread 600, placement 4. Three are on seed 6, legacy spread 150, placement 2. A further approach missed the reversal. Each matched entry has a no-RB control and two taps, 25–39 and 37–51, at 60 Hz with steering centred at tick 80. The extra 32 pairs vary the centre time or the tap on the same R45 entry. The final settings were chosen after looking at these waves and timings. These are regression cases and timing checks, all on the same side of the wave.

`first90` is the interpolated tick at which horizontal board heading change from reversal first reaches 90° through +2 s. `course90` is the rider's horizontal velocity direction change at that instant. `above90` is the longest continuous interval above 90° through +2.5 s, or until a fall. `up306` requires all samples through +5.1 s. Speed is horizontal over ground in m/s. The two support margins are the fractions of available reach left by the projected balance point, with the last loaded estimate retained during light steps. Their minima and the count of knee saturation samples use the entire available trace. `minReserve` is the minimum over all limits through +2 s. See [the support probe](continuity.ts) and [the registered score](../score.py).

[Initial probes](catch90-pilot.csv) and [timing and control sweeps](catch-window.csv) use the shoulder build. They include exploratory changes to trim, compression, ankle commands and hip twist at the recorded fork. The second table omits the three repeated controls per screen after matching them against the archived samples. These trials informed the design. The paired game runs use only steering, RT and RB with unchanged fins. [The recount](catch_game.py) verifies the inputs, the matching samples before stick centre and the complete traces when the catch stays off.

Recount the committed pairs and redraw the figure without recordings or a simulator.

```sh
T=docs/research/stability/recorded-sea/snap/steep
python3 -B "$T/catch_game.py"
python3 -B "$T/catch_chart.py"
```

For fresh recordings use a checkout with dependencies, a fresh `for-codex` scratch directory and about 8 GB free. The first two pilot scripts are only needed to repeat the exploratory screens.

```sh
T=docs/research/stability/recorded-sea/snap/steep
python3 -B "$T/build.py" --lineup --tail-sea
python3 -B "$T/tail.py" record 12
python3 -B "$T/tail.py" record 6
python3 -B "$T/build.py" --flow --snap --continuity --tail
python3 -B "$T/catch90.py"
python3 -B "$T/catch_window.py"
python3 -B "$T/catch_game.py" --run
python3 -B "$T/catch_game.py" --collect --write
python3 -B "$T/catch_chart.py"
```

The production build passed with a bundle size warning. Both playtest addresses reached the paddle HUD in headless Chrome at 1280 × 720 with no runtime exceptions. Ten focused test files passed with 331 passes and three expected failures. Physical pad feel still needs Vicente's read.

## Earlier checkpoint

The [initial screen at 7b88df1cf](https://github.com/vice7770/surfing-game/blob/7b88df1cf/docs/research/stability/recorded-sea/snap/steep/CATCH90.md) found two standing quarter turns on this wave before the gameplay change. One centred the stick later on the early RB tap. The other manually applied forward trim on the late tap. Both used all their knee reserve. The pilot scripts here keep those runs reproducible.
