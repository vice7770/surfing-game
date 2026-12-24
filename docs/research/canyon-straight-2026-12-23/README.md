# The Canyon's straight map with one slanted reef (`?canyonLine=reef`)

Off by default. The design is the water-physics advisor's (`docs/research/canyon-reef-2026-12-23/DESIGN.md` on `claude/canyon-reef`), built mirrored: the wave runs to a surfer's right, toward -x. Without the switch the game's sea is today's.

What the switch brings, all together:

- **The floor** (`CANYON_TERRACE` in `src/wave/Bathymetry.ts`): the same all along the beach, except one reef that lies slanted across it, 150 m out at x +55 and 60 m out at x -45. No sandbars, no channel, no bowl.
- **The swell:** nearly one direction (`spreading` 6000).
- **Where it breaks** (`CanyonRun` in `src/wave/CanyonHold.ts`): over one line on the map (`canyonRunLineZ`). It goes straight from the start patch (x +126 to +144, 210 m out) to the reef's corner and on along the reef's edge, 6 m over it on Practice and Medium and 10 m on Big. Seaward of the line no wave may break, shoreward of it any wave may, so a straight wave turns white from one end to the other. Past x -60 nothing breaks but the shore break: the way out. On the start's other side the white frays out (`canyonRunFray`): its end is each wave's own, up to 25 m past x 144, not one straight cut.
- **The solver's step** (`sharpCrests`): the water's faces across shore to third order, so a wave that waits keeps its top.

![From above, today beside new](A-above.jpg)

The picture is worked out by the game's own water on the processor and coloured by `probe/above.py`; it is not the game's renderer. "Today" ran on 2 m columns, "new" on 1 m columns.

## Does the white meet the reef

`probe/edge.py`, 1 m columns, 50 s of sea after the spin-up (Big, seed 2: from 60 s on). A wave passes when its crest is 0 to 10 m over the reef's edge, as its white comes by, from x +45 to -30. A wave counts from 0.9 m of height on the reef (Medium) and 1.4 m (Big), if the recording holds it from end to end.

| Sea | Waves that count | Pass | Height on the reef | Over the edge at x 45 / 20 / 0 / -30 |
|---|---|---|---|---|
| Medium, seed 1 | 3 | 3 | 1.12 to 1.37 m | 4 to 6 / 5 / 3 to 5 / 1 to 7 m |
| Medium, seed 2 | 1 | 1 | 1.09 m | 6 / 6 / 6 / 7 m |
| Big, seed 1 | 3 | 3 | 1.85 to 2.07 m | 8 to 9 / 3 to 10 / 4 to 10 / 3 to 10 m |
| Big, seed 2 | 2 | 2 | 2.04 and 2.13 m | 8 to 9 / 8 to 9 / 8 / 8 to 9 m |

Waves lower than that break later and come over the reef 50 to 100 m past its edge, close to the beach.

The rule this replaced asked every wave for one pace (6 and 7 m/s). A smaller wave ran slower than that and was 12 to 35 m past the edge when its white came: none of the 4 waves that counted on seed 1 passed. It is still in the code for comparison (`canyonRun: 'clock'` in the sea's config, `RUN=clock` for `screen.ts`); no switch sets it.

The lines stay as straight as before. Bend of the whole line, middle value and nine in ten: seed 1, Medium 6 and 8 m at 100 m out, 10 and 13 m at 60 m; Big 6 and 8 m, 10 and 14 m; seed 2, Medium 6 and 11 m, 8 and 14 m; Big 7 and 14 m, 10 and 16 m.

## What the waves of a set do

`probe/parts.py`, the two seas of seed 1, for the waves seen from the start on. Heights are measured where the surfer waits, 195 to 225 m out, before the wave turns white. The beach part is x +144 to +55, the reef x +55 to -45.

| Sea | Wave | Height | White ran | Pace along the wave | On the beach part | On the reef |
|---|---|---|---|---|---|---|
| Medium | small | 0.94 m | 105 m | 4.3 m/s | 5 m | 100 m |
| Medium | middle | 1.26 m | 100 m | 5.7 m/s | 0 m | 95 m, and 5 m past it |
| Medium | large | 1.62 m | 130 m | 6.3 m/s | 75 m | 55 m when the recording ended |
| Big | small | 1.27 m | 90 m | 6.0 m/s | 5 m | 85 m |
| Big | middle | 2.20 m | 190 m | 6.8 m/s | 75 m | 100 m, and 15 m past it |
| Big | middle | 2.47 m | 185 m | 7.3 m/s | 75 m | 100 m, and 10 m past it |

- **A small wave breaks first at the reef's corner**, not at the start patch: the line only lets a crest break, it does not make it, and on the beach part a low crest is not steep enough. It then runs along the whole reef, slower than a large one.
- **A large wave** breaks from the start patch on and runs along both parts.
- **Medium waves under 0.4 m and Big waves under 0.8 m** did not break before the shore.
- **The large Big waves (3.1 m and more)** came at the end of the recording, so how far they run is not known from it.

## The graphics card against the processor

`gpu-check.html?mode=sea&against=1`, the owner's address with `canyonLine=reef`, Medium, seed 1: after the spin-up a second sea starts on the same water on the processor, each with its own rule for the white. After 20 s of breaking sea the two are 1.3 mm apart where they differ most, 0.009 % of the waves' height taken over the whole sea, and no cell breaks in one and not in the other. (Both this and the next run had the white by the clock, the harder case for the card: with the line the held cells never change.)

Again on the final source (8fa810b0a), seed 1, 20 s, the white along its line and its end frayed. The largest difference in height at any of the 26 looks, none of them with a bad cell:

| Sea | Largest | When, where | At 20 s | Over the whole sea at 20 s |
|---|---|---|---|---|
| Medium, the earlier run | 2.4 mm | 19 s, x -13.5, 84 m out | 1.3 mm | 0.009 % |
| Small | 3.2 mm | 14 s, x -76.5, 12 m out, in the shore break | 1.3 mm | 0.007 % |
| Big | 17.9 mm | 12 s, x -21.5, 79 m out, just past the reef | 1.2 mm | 0.015 % |

Big's peaks (12, 14 and 15 s: 17.9, 12.8 and 10.9 mm) lie on one path in toward the beach, just past the reef (x -21 to -31, 79 to 64 m out). At 12 s one cell broke in one of the two seas and not in the other. After that the difference falls back to 1 to 4 mm; it does not grow.

Three minutes of Big on the card alone, seed 1 (read every ten seconds): no cell went bad, the highest water was 2.9 m, the fastest flow 4.4 m/s.

Two seas only start alike if both hold the waiting waves from the first step. `CanyonRun.reset` now does that when a sea is taken over; before, the copy stepped once with nothing held and its crest 186 m out turned white along the whole beach.

## Does the surfer catch it, and stand

`probe/catch.ts`, 1 m columns, 11 wave periods, the owner's address: for every wave of 0.3 Hs and more one surfer lies at each start, all with the same inputs on both maps (paddle, sprint 2 s before the crest, up at the game's cue, Compress, then straight on). "Lifted": the game's cue came or the wave threw them first. The slope is the steepest water under them while they lay, on those waves.

All the seeds of a size together, with today's body. Up after 5 s: going straight / along the wave (the stick toward -x from 1 s after the stand).

| Size | Map, start | Seeds | Waves | Lifted | Stood | Up after 5 s |
|---|---|---|---|---|---|---|
| Small | today, x -122, 103 m out | 1, 2 | 21 | 5 | 5 | 0 / 0 |
| | **new, x 60, 155 m** | 1 | 12 | 8 | 8 | 0 / 0 |
| | new, x 105, 215 m | 1 | 11 | 1 | 1 | 1 / 0 |
| Practice | today, x -122, 134 m | 1 | 10 | 6 | 4 | 4 / 0 |
| | **new, x 105, 215 m** | 1 | 11 | 6 | 4 | 4 / 2 |
| Medium | today, x -122, 134 m | 1, 2, 3 | 31 | 13 | 13 | 12 / 4 |
| | **new, x 105, 215 m** | 1, 2, 3 | 32 | 17 | 16 | 13 / 5 |
| Big | today, x -122, 184 m | 1, 2, 3 | 38 | 18 | 11 | 10 / 8 |
| | new, x 105, 215 m | 1, 2, 3 | 38 | 18 | 12 | 9 / 7 |
| | **new, x 105, 225 m** | 1, 2, 3 | 40 | 17 | 13 | 11 / 6 |
| | new, x 105, 235 m | 1, 2, 3 | 39 | 12 | 10 | 6 / 3 |

The bold rows are the starts that are set (`CANYON_TERRACE.starts`). Medium's third sea (today 10 waves, 4 stood, 4 / 1 up; new 10 waves, 3 stood, 2 / 0 up) was complete on 24 December. The new map at 215 m on Big, seed 1, ran before the white's end frayed out; at 235 m that seed gave one more surfer standing before than after.

- **Big, along the wave, is where the new map is weaker:** 6 of 13 still up after 5 s against 8 of 11, within chance (p about 0.24). Four of the seven that fell stood up at 8.8 to 10.4 m/s on faces of 16 to 29 degrees; `first-turn-rides.jsonl` has these four rides, each beside the same wave ridden straight. On all four the surfer who turns is down first.
- **Big from 235 m:** four surfers stood up on waves still flat (1 to 5 degrees under the board) and were off within 1.6 s.
- **Small has its own start.** Its waves are 5 to 7 degrees steep at x 105, 215 m out (sea 1), and first get steep, 14 to 18 degrees, at the reef's corner. Nobody was lifted at x 105 from 175 or 190 m, nor at x 85 from 170 m; from x 70, 165 m 3 of 12 stood, from x 50, 155 m 6, from x 50, 148 m 7, from x 40, 145 m 7 of 13, from x 30, 138 m 6 of 12.
- **On Small more surfers stand up, and the rides look shorter, within chance:** going straight 2.4 to 4.5 s, middle value 3.0 (8 rides), against 2.3 to 4.7, middle value 4.0 (5 rides), p 0.28; along 2.0 to 2.6 s against 2.2 to 3.1, p 0.14. A reading, not a cause shown: today's map lifts the surfer only on the biggest waves of a set, the new one on smaller ones too, and those carry less far.

One wave more or less in 40 is chance, and the starts were compared on the same waves, so the best of them looks a little better than it is.

Seed 1 alone, with the slope under the waiting surfer:

| Sea | Map, start | Waves | Lifted | Stood | Up after 5 s, straight | Median time up | Slope: middle value (all) |
|---|---|---|---|---|---|---|---|
| Medium | today, x -122, 134 m out | 11 | 3 | 3 | 3 | 6.2 s | 17.7° (16 to 24) |
| | new, x 105, 215 m | 9 | 5 | 5 | 5 | 6.2 s | 17.8° (13 to 19) |
| Big | today, x -122, 184 m out | 12 | 5 | 4 | 3 | 6.3 s | 18.8° (15 to 20) |
| | new, x 105, 215 m | 12 | 6 | 3 | 2 | 7.0 s | 25.5° (19 to 30) |
| | new, x 105, 225 m | 13 | 5 | 3 | 3 | 7.5 s | 24.0° (17 to 29) |
| | new, x 105, 235 m | 12 | 4 | 3 | 2 | 7.7 s | 19.5° (16 to 22) |
| | new, x 105, 245 m | 10 | 3 | 3 | 2 | 8.5 s | 19.1° (15 to 20) |

### Why Big is steep where the surfer waits

`catch.ts` with `FACE=105`, `face.py`: the five Big waves that lift the surfer, the same sea with the rule for where waves break and without it (`HOLD=off`). The steepest metre of the wave's front when its crest is 215 m out, at x 105:

| Wave (250 m out at) | With the rule | Without | Difference | Height with / without |
|---|---|---|---|---|
| 40 s | 19° | 13° | 6° | 2.59 / 2.08 m |
| 55 s | 24° | 11° | 13° | 3.21 / 2.32 m |
| 69 s | 27° | 16° | 11° | 3.22 / 2.42 m |
| 82 s | 30° | 14° | 16° | 3.54 / 2.10 m |
| 98 s | 25° | 18° | 7° | 2.78 / 2.41 m |

So the rule makes these waves steeper by 6 to 16 degrees (middle value 11). Four of the five would already be white 245 m out, the fifth from 225 m on: the difference is there before the wave reaches the surfer. The waves too low to break out there are at most 4 degrees steeper with the rule than without. Without the rule the whole line turns white at once: 3 of 8 waves were stood up on from 215 m, and nobody was up after 5 s.

**The line to pass** (the coordinator's, 2026-12-23): the map goes into the owner's game only when at least as many surfers get to their feet as on today's map, on Medium and on Big, over all the seeds ridden, and about as many are still up after 5 s. Medium passes on the two seeds counted on both maps, Big passes from 225 m (13 stood against 11), along the wave 2 short.

**For the repeat with the new body:** the seeds and starts above and these on the new map, seed 1: Medium x 115 at 208, 215 and 222 m, x 105 at 208, x 95 at 208 and 215, x 80 at 195, x 65 at 175 (they stood on 6, 5, 5, 7, 7, 6, 4 and 4 waves of 9 or 10); Big the same eight (1, 4, 1, 3, 3, 2, 4 and 2 of 12 to 14).

## Strips of foam with straight sides

On this map a small wave can break in a short piece, and it does so in the same columns all the way in: at x 55 to 66 on Small (the reef's faded end), at x 27 to 39 on Medium. Its white and the foam it leaves then make a strip 9 to 12 m wide, up to 24 m long, with both sides straight, like a road to the beach. Such a piece now draws back unevenly from both its ends, each by its own noise (`DRAWN_WANDER`, `wanderRow` in `drawnEdges.ts`). White that is 15 m long or more along the crest keeps all of it. The clearing of old foam ahead of the next wave, which ended in a hard edge 30 m ahead of the front, now fades and ends raggedly (`raggedShoulder`). Both are drawn only, and only with `canyonLine=reef`.

Measured on the page, the foam from above about twice a second, seed 3743, x -30 to 130, from the first second the player sees, before (51d72acfa) and after:

| Sea (picture level) | Sea seconds | White, before and after | Looks with a straight side of 14 m or more |
|---|---|---|---|
| Small (Medium) | 292 to 390 | 1503, 1392 m2 (-7.4 %) | 13.4, 6.7 % |
| Small, a second sea (High) | 159 to 270 | 2516, 2292 m2 (-8.9 %) | 38.1, 15.8 % |
| Practice (High) | 115 to 164 | 5557, 5567 m2 (+0.2 %) | 17.4, 14.3 % |
| Medium (High) | 236 to 295 | 5306, 5186 m2 (-2.3 %) | 26.4, 13.8 % |
| Big (High) | 313 to 372 | 4588, 4497 m2 (-2.0 %) | 14.7, 7.4 % |

With the seconds behind the loading screen counted in, the white is 8.2 and 9.4 % (Small's two seas), 1.8 % (Practice), 4.3 % (Medium) and 2.2 % (Big) less: the first small waves break in short pieces. The straight sides that are left belong to long fronts. A form that drew every end back left 1.2 % of them on Small, but took 19 % of the white.

The strips on Small (370 to 376 s) and on Medium (243 to 248 s) are thin torn lines after the change; on Small's second sea a search for narrow straight strips finds 27 looks before and 4 after, those inside wide foam. Nothing the surfer feels reads any of it: on Small, seed 1, 60 s, the water, the breaking, the felt white and one surfer are the same to the bit with and without it (`same.ts` with `FELT=1`, against `PLAIN=1`).

The number of waves caught on Small was not counted again: nothing the surfer feels had changed.

**Stills need a fixed picture level** (`&graphics=high`). A fresh browser runs the game's own speed test and may choose Low on a busy machine: flat water, white without lace, square holes in it. High also adds wave components, so one seed gives another sea there than at Low and Medium.

## For the foam builders

The white has square gaps and square edges in the middle of a wave, on today's map as on this one. Likely cause, read in the code and not measured here: white that comes back in a column its wave has already broken in starts a new wave number with its own piece of the drawn roller (`SpillingFront.observeOnset`, `drawnBand.ts`), the new piece starts as a short strip, and only gaps of up to 6 m are bridged (`DRAWN_BAND.bridgeGap`).

## Off means off

`same.ts`, 1 m columns, 60 s of sea, seed 1, the source with the start by size against the build this branch started from (f15a9c592): Medium and Big at the owner's address and Medium at the plain address are the same to the bit, with the surfer's start and one caught wave. The digests, once a second, are in `off-same.txt`. Again with the strips' change (30645acfc): Medium and Big at the owner's address are still the same to the bit, every line; the plain address was not run again.

## The tools in `probe/`

All read the game's own code; `rolldown <file> --platform node --format esm` makes a script of each `.ts`.

- `screen.ts` runs a sea and writes its crests and pictures (with x's sign changed, so the design's readers read it); `read.py` the bend of the lines, `rides.py` and `sum.py` the runs of the white, `edge.py` and `parts.py` the two tables above, `above.py` the pictures.
- `catch.ts` and `catch.py`: does the surfer catch the wave, stand up and ride along it; `line.py` the counts by start, `ends.py` what became of each ride; `wait.py` the waves of a `screen.ts` run at one place along the beach; `face.py` the slope of the waves at one place.
- `same.ts`: two builds compared to the bit, the sea, the start and one surfer.
- `strip.ts`: the foam from above on the processor, and how far the drawn white reaches.
- `gpu-check.html?mode=sea&spot=canyon&size=big&canyonLine=reef` runs the sea on the graphics card; `&against=1` beside the processor.

## The long test file, 24 December, 07:37 UTC

`SurfZoneSimulation.test.ts` whole, 111 tests: 109 passed in one run through the night. Two ran out of their own time (they had been put to sleep for the measuring) and passed when run again alone: "links the breaking crests into fronts whose clocks run on" and "keeps the shoulder ahead of each front at the take-off clean green water at Medium".
