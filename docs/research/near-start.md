# A start nearer to the reef's corner (`?canyonStart=near`)

**Off by default. The start moves only at the owner's word.** The owner was told on 28 December 2026: "You'll get both starts to try, and nothing moves until you choose."

## Why

The steep wall (55 degrees and more) stands only at the reef's corner: on the Big sea at crest z −138 to −144. From today's start a surfer meets it 9 to 10 seconds after standing up, and most rides have ended by then. The turn straight up the wave needs that wall.

## What it does

From Medium up the surfer waits 24 m further along and 30 m further in: on Big at x 81, z −195 in place of x 105, z −225. On Small nothing changes, the start is at the corner already; between Small and Medium it moves in proportion. Online rooms and every other map and spot keep today's start.

Code: `CANYON_TERRACE.nearer` and `canyonTerraceStart(height, near)` in `src/wave/Bathymetry.ts`; `canyonStartSwitch` in `src/game/PhysicalMode.ts`. The whole difference is where the surfer lies when the session starts and after each relaunch.

## What was counted

On the bench, with the kept sea and the build of 26 December: every wave of eleven periods, a surfer who paddles when the wave comes, eight pairs of hands from the stand on, 14 seconds each. "Meets the wall" means a face of 55 degrees under the board. Waves differ from start to start, so small differences say nothing.

**Big, three seas**

| Start | Waves stood up on, of tried | Rides | Down by 2 s | Down by 5 s | Middle ride | Rides that meet the wall | First wall after the stand | Still up at 14 s |
|---|---|---|---|---|---|---|---|---|
| Today | 13 of 40 | 104 | 22 | 53 | 4.9 s | 32 % | 10.0 s | 22 |
| 20 m nearer, 22 along | 11 of 41 | 88 | 12 | 25 | 6.3 s | 39 % | 7.0 s | 2 |
| 30 m nearer, 33 along | 8 of 42 | 64 | 2 | 25 | 5.5 s | 41 % | 5.4 s | 4 |
| **30 m nearer, 24 along** | **12 of 41** | **96** | **10** | **45** | **5.3 s** | **40 %** | **5.4 s** | **11** |
| 40 m nearer, 43 along | 14 of 46 | 112 | 53 | 97 | 2.05 s | 21 % | 4.6 s | 0 |
| 40 m nearer, 35 along | 14 of 45 | 112 | 23 | 83 | 4.3 s | 41 % | 4.3 s | 4 |

The nearer start gives the wall after 5 seconds in place of 10 on about as many waves. It costs length: half as many rides last to the end. 40 m nearer is too near.

**Medium, three seas**

| Start | Waves stood up on, of tried | Rides | Down by 2 s | Down by 5 s | Middle ride | Rides that meet the wall | First wall after the stand | Still up at 14 s |
|---|---|---|---|---|---|---|---|---|
| Today | 16 of 32 | 128 | 16 | 70 | 4.8 s | 26 % | 9.0 s | 15 |
| 20 m nearer, 22 along | 14 of 33 | 112 | 9 | 49 | 5.2 s | 46 % | 5.6 s | 6 |
| **30 m nearer, 24 along** | **14 of 33** | **112** | **14** | **56** | **5.1 s** | **53 %** | **4.4 s** | **1** |

On Medium twice as many rides meet the wall from the nearer start, and almost none lasts to the end. The wave has run out by then.

## Waiting there

In the running game, Big, the surfer left alone for about two minutes: they drift towards the reef at 0.2 to 0.25 m/s, from z −195 to −165, as they do from today's start (−225 to −188). No wave throws them and no white water reaches them in that time. On Medium the same, over a little more than two minutes: from the nearer start the surfer stays between z −168 and −177, from today's between −184 and −200, and nobody is thrown.
