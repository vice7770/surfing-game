# The steep face beside the white: part 2

The water advisor (Claude, Opus 5.6), 2026-12-23, after the owner's words of 13:26 and 13:33 UTC: a wave sharp enough for the board to stand up on it and turn quickly at the top. The tube comes after it.

The reef is the one of `DESIGN.md`: 42 degrees, 135 m of edge, the wave running to the surfer's right. The coordinator reported at about 14:21 UTC that the owner said yes to that layout.

**The owner said yes to the wall's look** on 2026-12-24 at about 22:14 UTC (reported by the coordinator), to the film of four moments (commit 9c4149899) and the question "Apart from the wall that sinks for a second: is this the steep wall you want on the Canyon?". It settles the shape, the height, the way it comes down, and the foam and lace on it. What changes any of these in its good moments needs a new film for the owner first. It is not yet a word for the game, and the wall that sinks is cured apart from it (f811d7233). That film showed the sea of 24 wave parts, simpler than the game's 64. Since the rule for a wave that another runs up on (README of `canyon-steep-2026-12-23`, `BEHIND`), one wall of that sea that was in no moment of the film runs about 5 m further: Big 2, 58.8 to 63.6 s, x 4 to -36.

Everything here is a trial on recorded seas of the game's own solver (the turned map of `DESIGN.md`; unless another is named seed 1, Medium 26 to 44 s, Big 48 to 72 s, 20 pictures a second). The code is `probe/steep.ts`. Nothing in the game uses it and nobody has ridden it.

## The idea

The solver keeps one height for each place on one-metre cells, so its own face stands at 17 to 32 degrees. Beside the white we move the points of that face across the shore, each at its own height, toward a target shape. December's map (`pocketMap.ts`) did the same with one squeeze for the whole face; a squeeze keeps the round top round, and stopped at 41 degrees. Here every height has its own place, so the top can stand.

One lane every 2 m along the shore carries eight numbers, all read from the solver each step: the crest's place, the own face's length and half-way place, the crest's and the foot's level, the crest's step forward, the share of the new shape, and the wave's pace. Between lanes they are blended by a cubic B-spline; then one short formula gives place and height. A point `u` m ahead of the sea's own crest goes to

`crest + forward + target(height)^share x u^(1 - share)`

so with share 0 the sea is untouched, to the last digit.

## The shape

Two arcs that meet in one tangent: an even hollow bend up to 80 degrees, and a small round shoulder in the top 8 % of the height. The even bend is the kindest foot that this height and this steepness allow: its radius is 1.11 heights, 2.4 m on a face of 2.2 m. It is the same curve as `round` in the test face of `claude/vertical-turn` (`SteepFace.ts`), so what a surfer does there counts here. Its thirds are 32, 56 and 74 degrees and its steepest 80. The clip was read as 15-35, 50-75 and 85 or more at the lip, 60-80 at 2 to 4 m; the order was 75-85 for the top. So the low and the middle third fit, and the top is at the gentle end: a steeper lip is the thin lip's work, not the face's.

A face of 2.2 m whose own is 9 m long (worked out from the formula):

| Ahead of the white | Share | Degrees at 15 / 30 / 50 / 70 / 85 % of the height | Tightest bend of the lower half | Foot ahead of the crest | Crest moved forward |
| --- | --- | --- | --- | --- | --- |
| 0 to 1 m | 1.00 | 30 / 43 / 57 / 68 / 76 | 2.4 m | 1.9 m | 1.7 m |
| 2 m | 0.96 | 29 / 41 / 55 / 66 / 75 | 2.5 m | 2.0 m | 1.6 m |
| 4 m | 0.82 | 26 / 37 / 49 / 60 / 68 | 2.9 m | 2.4 m | 1.5 m |
| 6 m | 0.65 | 22 / 31 / 41 / 51 / 57 | 4.0 m | 3.1 m | 1.4 m |
| 8 m | 0.45 | 19 / 26 / 33 / 40 / 42 | 5.9 m | 4.1 m | 1.1 m |
| 10 m | 0.26 | 16 / 22 / 27 / 30 / 29 | 7.6 m | 5.3 m | 0.7 m |
| 14 m | 0.00 | 14 / 17 / 19 / 19 / 16 | 10.2 m | 7.6 m | 0 |

**Changed while it was built (2026-12-23, asked for by the coordinator): the top is less steep on a low face.** At 80 degrees a face of 1.2 m has a foot of 0.9 m radius on the recorded sea, too tight for a board. The steepest angle is now 65 degrees up to 1.2 m of height, 80 from 1.8 m, and a straight line between; both angles are on the address (`canyonFaceTop=65,80`). The table above holds from 1.8 m up. For lower faces (worked out from the formula):

| Ahead of the white | Share | Face of 1.2 m (own 7 m long): degrees at 15 / 30 / 50 / 70 / 85 % | Tightest bend | Face of 1.5 m (own 7.5 m): degrees | Tightest bend |
| --- | --- | --- | --- | --- | --- |
| 0 to 1 m | 1.00 | 25 / 36 / 47 / 56 / 62 | 1.9 m | 27 / 39 / 52 / 62 / 69 | 2.0 m |
| 2 m | 0.96 | 24 / 34 / 45 / 54 / 60 | 2.0 m | 26 / 38 / 50 / 60 / 67 | 2.1 m |
| 4 m | 0.82 | 21 / 30 / 39 / 47 / 52 | 2.6 m | 23 / 33 / 44 / 53 / 59 | 2.5 m |
| 6 m | 0.65 | 17 / 25 / 32 / 38 / 40 | 3.8 m | 19 / 28 / 36 / 44 / 48 | 3.7 m |
| 8 m | 0.45 | 14 / 20 / 25 / 29 / 29 | 5.6 m | 16 / 23 / 29 / 34 / 35 | 5.5 m |
| 10 m | 0.26 | 12 / 16 / 20 / 21 / 20 | 7.9 m | 14 / 19 / 23 / 25 / 24 | 7.6 m |

Along the crest the slope under a surfer who stays at one height changes by at most 2.8 degrees a metre at 30 % of the height, 4.0 at half way and 7.3 at 85 %. Seen from above the foot's line bends with a radius of 11 m or more, the crest's with 35 m or more.

What that means for a surfer: only their pace along the crest against the white counts. Over the ground at 7 to 9 m/s, with 5.3 m/s of it toward the beach (Medium), they make 4.6 to 7.3 m/s along. Against a white of 6.7 m/s that is 2.1 lost to 0.6 won each second.

Measured on the recordings, over a quarter second, for riders who hold one height (15 / 30 / 50 / 85 % of it):

| Rider | Medium: usual | Medium: one in ten more than | Big: usual | Big: one in ten more than |
| --- | --- | --- | --- | --- |
| Along at 4.6 m/s | 2 / 3 / 4 / 4 | 8 / 11 / 12 / 16 degrees a second | 4 / 6 / 8 / 8 | 10 / 14 / 19 / 26 |
| Along at 7.3 m/s | 1 / 1 / 2 / 3 | 4 / 5 / 7 / 12 | 2 / 4 / 4 / 5 | 9 / 12 / 15 / 21 |
| Turned back, 5 m/s toward the white | 11 / 15 / 15 / 18 | 26 / 40 / 58 / 77 | 15 / 22 / 31 / 42 | 28 / 42 / 57 / 81 |

The wall that threw the riders in the test face came at 100 degrees a second (0 to 25 in a quarter second). Riding straight UP the face is another matter: there the slope changes with speed over radius, some 150 degrees a second at the foot (6.3 m/s on 2.4 m), and the feet carry about 2.5 times the body's weight at 15 % of the height (worked out, on the water's own speed). No shape with this height and 80 degrees at the top does better; a higher wave does.

**The one number, how hard it breaks here.** It is the floor's climb along the wave's own way: the depth 14 m out from the crest less the depth 4 m in, over 18 m. None of the shape at 1:60 and gentler, all of it at 1:28 and steeper. The terrace (1:180) keeps the sea's own face, the reef reads 1:14 to 1:26. Mead and Black's table for real breaks puts "steep faced, but rarely tubing" at 1:30 to 1:35, "hollow, pitching" at 1:21 to 1:26 and "very hollow" at 1:17 to 1:21 (their Table 6.2 through their equation, vortex ratio = 0.065 X + 0.821). So the same number, past 1:26, is what opens the tube later. The step from their contour measure to our 18 m is a guess.

**And the wave must be high for its water.** The floor alone gave a weak wave of 0.96 m (Big seed 2, in a run whose white I had started 29 m too far along), whose own face stood at 10 degrees in twice its depth, a wall of 77. So a second condition: the wave's height over the still depth under its crest, none of the shape at 0.65, all at 0.9. On the reef the waves that break hard here stand at 0.9 to 1.3, that weak one at 0.4 to 0.55. The two limits are mine, set round the 0.78 that Mead and Black use for breaking.

## On the recorded sea

The main wave of each recording, seed 1. The middle number of the wave's life on the reef; angles of the low, middle and top third, and the steepest.

| | Medium, 26-44 s | Big, 48-72 s |
| --- | --- | --- |
| Whole shape beside the white | 10.0 s, 66 m of reef | 13.3 s, 101 m of reef |
| Pace of the white along the reef | 6.7 m/s | 7.5 m/s |
| 0 m ahead | 1.32 m high; 31 / 54 / 72, 79; foot 1.2 m | 1.85 m; 31 / 55 / 74, 79; foot 1.6 m |
| 2 m ahead | 1.39 m; 29 / 51 / 67, 76; foot 1.4 m | 1.89 m; 29 / 52 / 70, 77; foot 1.8 m |
| 4 m ahead | 1.46 m; 24 / 44 / 59, 65; foot 1.8 m | 1.94 m; 24 / 45 / 63, 68; foot 2.3 m |
| 8 m ahead | 1.56 m; 15 / 23 / 25, 27; foot 4.4 m | 2.05 m; 15 / 27 / 34, 37; foot 4.9 m |
| Radius of the foot at 0 / 2 / 4 / 6 / 8 m | 1.1 / 1.4 / 2.0 / 4.7 / 7.8 m | 1.7 / 1.9 / 2.5 / 4.9 / 8.5 m |
| The sea's own steepest beside the white | 29 | 30 |

**Changed while it was built (2026-12-23, asked for by the coordinator): the wall is longer along the wave, and it stays up longer.** A surfer who goes up, turns at the top and stays ahead of the white needs 65 degrees 5 to 6 m ahead of it on Big. The shape is now whole up to 4.3 m ahead of the white (first 2 m), and the reef's climb is read under the wave and 3 m further in, the steeper of the two, so that the wall starts 15 to 18 m ahead of the white (first 12 to 18). The first change alone gave only 4.8 and 4.5 m on the two largest waves: a face of 12 m asks its foot to come back by 0.78 m for each metre along the shore, more than the 0.75 allowed. The builder's figure on paper, 0.62, was too low. As built, 99 of 100 places have 0.63 to 0.65.

| Middle value while the shape is whole | First | Now |
| --- | --- | --- |
| 65 degrees reach, Big 1 and 2, five waves | 3.3 to 4.5 m | 5.3 to 6.5 m |
| 55 degrees reach, Medium 1 to 3, seven waves | 3.0 to 3.5 m | 5.3 to 6.0 m |
| Steepest at 4 m ahead, Medium 1 / Big 1 | 50 / 62 | 64 / 75 |
| Steepest at 8 m ahead, Medium 1 / Big 1 | 24 / 34 | 40 / 50 |

"High for its water" has two marks now: the wall comes at 0.65 to 0.9 of the depth, and once whole it stays down to 0.5 and is gone at 0.4, over 1.5 s or more, and not again on that wave. Two waves of 1.3 m (Big 3) so keep theirs for 12.3 and 20.6 s, 3.7 and 1.5 before.

No place where the surface crosses itself. Two things fall short of the order:

- **Big's white runs at 7.5 m/s, over the 5 to 7 asked.** The pace that meets this reef's edge is the wave's own pace in, divided by the slope of its 42 degrees. A more slanted reef would slow it, but that is another reef than the one agreed.
- **The foot is 1.2 to 2.3 m ahead of the crest beside the white, not 2 to 3.5.** The distance goes with the height (0.86 of it at full shape). The wave in the clip looks about 2.9 m high (read by eye), where this shape gives 2.5 m. Beside the white these two waves are 1.3 to 1.9 m high.

## The white has to meet the reef

The steep face can only stand where the white is over the reef's edge. With one fixed pace for all waves it often isn't: the waves come in at 3.3 to 7.2 m/s, the white asks 6 or 7 along. On Big seed 2 a wave of 1.84 m ran 16 m past the edge along the whole reef and got nothing; on Medium the white ran ahead and left the edge half way.

A cure that keeps the reef, the start and the way it runs: **open each column by place and not by time.** One line on the map, straight from the start (x 135, 210 m out) to the reef's corner and then along its edge, a few metres over it. Toward the sea of the line no wave may break; each wave's own speed then sets the pace of its white. In the trial it is `LINE` in `screen.ts`, a few lines in place of the clock.

| Sea | Hold | Waves with the whole shape | Its time | The main wave beside the white | Along |
| --- | --- | --- | --- | --- | --- |
| Medium 1, 24-50 s (clock: 26-44 s) | clock | 1 | 10.0 s | 1.32 m | 6.7 m/s |
| | line 6 m over the edge | 3 | 14.7, 11.1, 7.5 s | 1.20 m | 5.9, 5.1, 3.9 |
| | line 10 m over | 2 | 14.4, 12.7 s | 1.08 m | 5.9, 5.3 |
| Medium 2, 24-50 s | clock | 1 | 7.5 s | 1.05 m | 6.6 |
| | line 4 m over | 2 | 11.9, 6.7 s | 1.11 m | 4.6, 5.3 |
| | line 10 m over | 3 | 14.3, 6.3, 2.9 s | 1.02 m | 5.2, 4.5 |
| Big 1, 48-72 s (line: to 74 s) | clock | 1 | 13.3 s | 1.85 m | 7.5 |
| | line 10 m over | 3 | 13.4, 5.0, 3.8 s | 1.90 m | 7.6, 6.0, 8.2 |
| Big 2, 70-100 s | clock | 1 | 5.0 s | 1.87 m | 7.5 |

Times under 7 s are mostly waves that the recording cut off. The price is on Medium: held longer over the shallow reef, the wave loses height, 0.12 m at 6 m and 0.24 at 10. At 4 and 6 m the strip is narrower (share 0.4 to 0.7 at 4 m ahead, in place of 0.8), because the crest just ahead is still off the reef. My choice: 6 m on Practice and Medium, 10 on Big. Not tried: Practice, 6 m on Medium 2, the line on Big 2, and any of it in the game.

## How it comes in, and what moves

Each wave has its own growth: at least 2.5 s from none to all, and it goes out in 1.5 s. The strip then travels with the white. Without the slow growth the whole shape would last 0.7 to 0.8 s longer.

**A known small thing, accepted on 25 December:** where one crest runs past another, the order in which the waves are laid over each other turns round in that step. At Big 3, 102.47 s, x 29, a thin dark line shows for two pictures, 5 m ahead of the white; the water goes 0.46 m in that step, with shares of 0.2 and 0.33. Not looked for on other seas than the five of the count.

As it comes in, the face turns about a point near 80 % of the height. On a face of 2.2 m (worked out, for `keep` 0.5) the crest goes 1.2 to 1.7 m toward the beach; half way up the wall draws back 1.8 m, at 15 % 3.4 m; with `keep` 1 the crest goes twice as far, and the whole face stands that same 1.2 to 1.7 m nearer to the beach than these figures. A surfer high on the face hardly notices; one at the foot finds more flat water in front of the wall. An earlier note of mine said that half way up nothing moves: that was wrong.

All of what the face loses goes into the crest (`keep` 1, since 26 December; half of it before). The crest goes forward by 2 m in the middle and 5.6 m at most, and the wall's half height stays where the sea has it. With half of it the wall stood 1.2 m further out than the wave beside it, and the wave's body went round a corner there. None would make the wave visibly thinner. The solver is never written to, so its water, its power and its breaking stay as they are; the volume is only the picture's and the board's.

The foam, its flow and its sprites keep their own place in the solver and are moved by the same map, so they stay on the face.

## What the board feels

At each contact point the nearest point of the drawn surface, never the one straight above: past 60 degrees that is the wrong distance.

- **Depth** square to the surface, as the contact `square` on `claude/vertical-turn`.
- **Water** along the surface: the wave's pace along the slope, less `sqrt((c - u)^2 - 2 g h)`, with c the wave's pace, u the sea's own flow ahead of the foot and h the height over the foot; never under 0.1 c. Square to the surface it moves exactly as the drawn surface does. The solver's rule (all of the surface's rise as upward flow) gives 41 m/s at 80 degrees and must be off here.
- **The bend's press:** speed squared times the bend. Measured, in weights: 1.4 at 30 % of the height, 0.9 at 60 %, 0.5 at 85 %, 1 m from the white on Medium; 1.5 / 1.1 / 0.5 on Big. The slope's own share comes on top.
- **Into the sea:** by the share, over the last 3 m ahead of the foot and 2 m behind the crest. There depth, slope and water are all blended with the solver's.

Measured 4 m from the white at 30 / 60 / 85 % of the height, Medium: up 2.4 / 3.0 / 2.7 m/s, toward the beach 0.9 / 2.6 / 4.0. Big: up 3.1 / 3.7 / 3.5, toward the beach 1.9 / 4.1 / 5.9.

**How still it is** for somebody who rides with it (20 readings a second, root mean square): up and down 0.2 to 1.3 m/s2 on both; across 0.5 to 2.1 on Medium and 0.9 to 3.5 on Big, the most at the foot beside the white. Before the trough's level was held to 0.6 m/s, one jump of it at the reef's end gave 4.4 up and down.

**What it costs** (a trial on a busy machine, so an upper limit): the exact contact is 9 us a point, too dear for the 700 to 800 points a riding surfer asks for in a step. A small table under the board, 5 stations by 96 rows at the start and the end of the step, costs 0.25 to 0.3 ms to build and 0.6 us a point: about 0.75 ms a step. Against the exact one it is 0.5 to 0.8 mm off in depth on average (worst 123 mm, on Big), 0.4 to 0.7 degrees in slope and 0.03 to 0.07 m/s in the water. The worst cases need a look before the build is accepted.

**As it was built (2026-12-23), decided by the coordinator:**
- **The limits are met on Big.** No place's slope is more than 2 degrees from the drawn surface over a ruler of 1 cm. (Over a ruler of 4 cm the most is 4.8 degrees, where the top bends within those 4 cm; that number says nothing about the wall.) The water is never more than 0.9 m/s faster than the wall's own travel, and in the lower two thirds of the height always slower. Table: [the build's README](../canyon-steep-2026-12-23/README.md).
- **The cost of a step while a surfer stands may be up to 1 ms** for the first rides, only while the board is within the steep part's reach, and nothing when it is far away or the switch is off. The aim for the owner's game stays 0.3 to 0.5 ms.
- **The pace c of the law** above, behind `?steepPace=half` (off by default): the travel of the wall's half height, over 0.2 s, in place of the crest's own. At the reef's edge the crest runs forward over its own face, and that is no travel of the wave. It takes 0.5 to 1.0 m/s off the water through the crest (numbers in the build's README). `?steepPace=face` (off by default too) holds that pace to what a real face runs over the same water: the flow at the foot plus the root of g times all the water under the crest.
- **The cheaper follower against the old one** (2026-12-24, the same water): where the wall stands (share over 0.3) their crests are within 3.4 mm on Medium 1 (24 to 50 s) and 28 mm on Big 2 (68 to 92 s). They are furthest apart on Medium 1 at 40 s, x 51, where the wall's share is about 0: 78 mm in the crest's place, 277 mm in the face's length.

## What is drawn

The same lanes and the same formula, sent with the picture as December's pocket sends its own (two vec4 a lane in place of one).

One-metre rows are far too coarse here: 42 to 47 degrees between two pieces of the face, still 32 to 35 at half a metre. So the strip gets a mesh of its own: 40 rows on the face, closer at the shoulder (10 degrees between pieces, 2 mm off), 14 behind the crest, 20 ahead, a station every half metre over 30 m: about 4,500 points a wave. The sea's grid leaves a hole there. That mesh can also hang over, which the tube will need. The cost a frame is not measured; it has to be, on the target machine, with the strip filling the picture.

## The white beside it, and the lip

**The front's lower edge** follows its own rule and not the solver's cells: by distance behind the breaking point, in heights of the wave, 0 / 0.35 / 0.7 / 1.05 / 1.4, the white covers 0 / 48 / 75 / 90 / 100 % of the face from the top. That is 35 degrees on average seen from the beach, and it meets the trough 1.4 heights behind (2.6 m at 1.85, 4 m at 2.9). The clip gives 35 to 53 degrees and 2.6 to 4 m.

**How much foam.** 0.35 H2 of water a metre is right for a grown roller: Martins and others (2018) measured 0.364 +- 0.059, times the density ratio, over 38 waves in the inner surf zone. Beside the breaking point a front has not had the time to hold so much. **Corrected at 15:36 UTC:** I had written 0.2 H2 of water at 1.4 heights behind; that was the volume of the foam, not its water. A layer 0.3 to 0.4 m thick (guessed from the picture, which shows the front from ahead and not its thickness) on the clip's wave is about 0.2 H2 of foam, and at the engine's 0.45 that is 0.1 H2 of water (0.08 to 0.13). It is something to compare with, not a limit to build: the growth of the front brings the foam, and 0.35 H2 stays the only limit.

The front's length, 3.3 times the root of its foam, lies ALONG the face (1.7 H from crest to trough), and its thickness is measured square to it: `t(s) = k (1 - s/L)^0.75 / max(0.3, sin(slope at s))`, k so that it adds up to the foam. So it is thin on the steep top and thick at the trough, as in the clip. The law was measured on slopes of 10 to 15 degrees (Duncan 1981, as given by Carini and others 2015); for 60 to 80 it is my inference.

**The lip** (worked out, not seen): 0.15 m thick on a face of 2.4 m, leaves the crest 1.3 m/s faster than the crest itself, lands after 0.55 s about 0.7 m ahead of it at 38 % of the height. Its own limit is 0.05 H2, about 0.3 m3 a metre, whatever the solver's power says; a real tube may take up to 0.2 H2.

## The steps

All behind `?canyonFace=steep`, which needs `?canyonLine=reef` and refuses `canyonPocket`. Off, every program and every number stays as it is, to the byte.

| Step | Files | Picture | Passes when |
| --- | --- | --- | --- |
| 0. The line in the hold | the hold of `?canyonLine=reef` | from above: the white's end on the reef's edge, wave by wave | the crest 0 to 10 m over the edge from x 45 to -30, for 3 waves in 4 of 0.9 m and more on Medium, 1.4 on Big |
| 1. The map and the tracker | new `src/wave/steepMap.ts`, `src/wave/SteepFaceTracker.ts`; built, stepped and sent where `CanyonPocket` is (`SurfZoneSimulation.ts`) | sections at 0, 2, 4, 8 m beside the still | seeds 1 to 3, Medium and Big: the table above within 3 degrees, 6 s or more whole, no crossing, shaking as above; switch off: byte for byte today's |
| 2. The drawn strip | new `src/scene/SteepStripMesh.ts`, `src/scene/water/steepGlsl.ts`; the hole in `WaterSurface.ts`; the sprites and the front moved with it | from the beach and along the wave, off beside on | mesh and map agree within 5 mm; no seam at the hole; frame time reported on and off |
| 3. The board on it | new `src/physics/SteepPatch.ts`; a branch in `PhysicalSurfWater.sampleAt` where the pool's is | the contact points drawn on the strip | drawn = felt within 1 cm; water never faster than the wave's pace plus 1 m/s; board at rest far off: unchanged |
| 4. The front and the lip | the foam engine's births; `PlungingLip.ts` for the thin lip | beside the still | the lower edge 35 to 53 degrees, the trough at 1.2 to 1.6 heights |
| 5. The surfer | none in the wave | film of the best and of the usual ride | the same search as on the test face, plus the stability report's ordinary rides on the reef, on beside off. **Ridden 24 and 25 December, closed with today's riding: our surfer doesn't get up this wall.** The whole ride needs 6.5 m/s at the wall's foot, with the nose and the place right. 1 of 1,075 rides on Medium has that and 0 of 924 on Big (the fastest at the foot 5.9 m/s, 6.1 with the right foot forward). Scaled by the root of each wall's own height, for the 6.5 were set on a wall of 2.4 m, it is 3 rides on 2 waves on Medium and none on Big, and none of them is a whole one. The wall stays as it is (`claude/steep-rides`, 26578bf06, `docs/research/stability/steep-rides/`) |

Steps 0 to 2 can start now. Step 3 should wait for the fair ride on `claude/vertical-turn`: if that asks for a gentler foot, only the target's two arcs change.

**Not online yet.** What the board touches must be the same for everybody. The lanes come out of each machine's own solver, so until they travel in the shared record the switch stays off online, as December's pocket did.

**Then the tube.** The same map can put the middle of the target behind its crest. The one number above opens it, past 1:26.
