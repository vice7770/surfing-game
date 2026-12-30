# Air with the sun in it, at dawn and at sunset

*Claude builder (Opus 5.6), 30 December 2026. Base: 8962ff5d4. Branch: `claude/air-light`. Not in the owner's game then. In the owner’s game and in `main` since 30 December 2026: `air=sun`.*

The question: at dawn and at sunset a warm sky stood straight on a cold blue sea, with a hard line between them. Can the far sea sink into warm air, at almost no price, without the wave near us losing contrast?

![Today and new at the three hours](today-and-new.jpg)

## The answers

- **The switch is `?air=sun`,** off by default, `undefined` in an online room. With it the far sea at the Canyon goes over into the warm colour of the horizon, at dawn and at sunset. The cold strip and the ruler-straight line behind the waves are gone.
- **It is a quiet change.** Where the next wave stands before the sky, its own crest is the line, and that step is as hard as today's.
- **The wave one rides stays clear.** Nearer than 60 m nothing is lost. From 60 to 100 m the detail loses 0.8 % at sunset and 0.5 % at dawn.
- **The waves that come in can still be read.** At sunset a wave about 130 m away keeps two thirds to all of the step in brightness across its line. One 164 m away stands out more than today, because the air behind it is paler.
- **Midday, the Wave Pool and Low graphics do not change.** At midday the programs are the same to the letter. The pool keeps its own photo of the sky. Low has no big-wave light, so it has no air.
- **Off is the game as it is:** six pictures (three hours, the play camera and a high one) are the same byte for byte as those of the version it stands on, and the 100 programs of the page are the same to the letter.
- **Price:** nothing that can be measured. Alone on the machine (30 December, 04:37 UTC, mains power, sunset at a breaking crest, 10 pairs drawn in turn, 1600 x 900): High 9.42 ms today and 9.54 with it, 0.12 more, plus or minus 0.28; Medium 6.43 and 6.35, plus or minus 0.35. With all the night's pieces on, Big waves hold 59.8 pictures a second on High and 60.0 on Medium on the ride, 59.5 and 60.0 at a breaking crest. The air reads no texture (counted in the test).
- **Rides keep their numbers.** Only drawing changes, so there is no stability report. The program texts above are the proof.

## What it does

The haze of today stays as it is. A second one, low over the water, comes on top. It is one function (`airDepth`, `src/scene/water/airSun.ts`), read in the same places as today's haze: the sea near and far, the sand, the foam, the spray, the lip and the surfer.

| | Dawn | Sunset |
| --- | --- | --- |
| Begins, metres from the eye (`clear`) | 230 | 230 |
| Hides what is this far away, m (3.912 / `strength`) | 600 | 600 |
| Thins out upward, to a third over (`height`), m | 10 | 10 |
| Thicker straight toward the sun, times (1 + `glow`) | 2.5 | 2.5 |
| Blue goes before red (`exponent`) | 1.3 | 1.3 |

- **Blue goes first.** Haze takes each colour by a power of its wavelength (Ångström 1929), and what is left falls with distance (Beer and Lambert). At 1.3, blue is lost 1.76 times as fast as red.
- **Thicker toward the sun.** Haze throws light forward (Henyey and Greenstein 1941, with g = 0.5).
- **Low over the water.** The strength falls by e over 10 m upward. The mean along the way from the eye is the usual sum for height fog. From a dune one looks down through it, so the lines of swell stay clearer from there.
- **It begins behind the waves one reads.** Over d metres its depth is multiplied by d⁴ / (d⁴ + `clear`⁴). This is by eye, no law of nature.
- **It heads for the photo's own colour at the horizon,** read from the photo in 32 directions as today. Nothing is added that the photo does not have, so sea and sky meet in every direction.

Three repairs came with it, only under the switch:

- **The photo of the sky keeps the colour of the horizon two degrees under it** (`moodSky.ts`). The drawn sea ends 1.5 km out. From a high camera it stops a little under the horizon, and the photo's dark sea stood there as a line.
- **The lowest 1.2 degrees of the photo go over into the haze's own colours.** The haze knows 32 directions. Beside the sun, and at the foot of a cloud, a faint line of up to 5 of 255 stood where the photo began.
- **The depth is read inside each triangle** (`centroid`). Without that, the far crests had dark dashes over them.

## How much it takes

The share of the horizon's colour in what one sees (green light, computed, eye 3.5 m over the water, level with it):

| Metres | Dawn today | Dawn, away from the sun | Dawn, toward the sun | Sunset today | Sunset, away from the sun | Sunset, toward the sun |
| --- | --- | --- | --- | --- | --- | --- |
| 30 | 1.9 % | 1.9 % | 1.9 % | 1.5 % | 1.5 % | 1.5 % |
| 100 | 6.3 % | 8.2 % | 10.7 % | 4.8 % | 6.7 % | 9.2 % |
| 150 | 9.3 % | 21 % | 34 % | 7.1 % | 19 % | 32 % |
| 200 | 12 % | 43 % | 68 % | 9.3 % | 41 % | 67 % |
| 300 | 18 % | 78 % | 96 % | 14 % | 76 % | 96 % |
| 500 | 28 % | 96 % | 100 % | 22 % | 95 % | 100 % |

## The picture, measured

`->` means from today to the air.

All on High, 1600 x 900, a Big sea at the Canyon.

**The incoming waves, seen by the surfer lying on the board.** One stored ride, the game's own camera, 3 m over the water, ten moments of the wait a second apart. The step in brightness (of 255) across the wave's line: three rows of its front against three rows of what stands behind, the median over the picture's columns.

| Wave, sunset | Today | Beginning at 160 m | 200 m | 230 m (chosen) | 260 m |
| --- | --- | --- | --- | --- | --- |
| 128 m away | 32 | 14 | 16 | 22 | 26 |
| 134 m away | 39 | 24 | 30 | 38 | 42 |
| 164 m away | 25 | 30 | 40 | 44 | 45 |
| 167 m away | 17 | 26 | 32 | 34 | 35 |
| 184 m away | 6 | 18 | 22 | 24 | 22 |

At dawn the wave 128 m away reads 30 today, 19 from 160 m and 27 from 230 m.

**The water near the surfer** (same ride, step 0; the spread of brightness inside blocks of 40 x 10 pixels, by the water's distance):

| Distance | Sunset, 160 m | Sunset, 230 m | Dawn, 160 m | Dawn, 230 m |
| --- | --- | --- | --- | --- |
| 5 to 30 m | +0.4 % | +0.4 % | +0.4 % | +0.4 % |
| 30 to 60 m | -0.4 % | +0.3 % | -0.5 % | +0.1 % |
| 60 to 100 m | -5.8 % | -0.8 % | -3.5 % | -0.5 % |
| 100 to 150 m | -30 % | -10 % | -19 % | -6 % |

**The wave one rides** (step 783 of the same ride, a breaking crest, 230 m, the last commit). At 5 to 30 m the detail is 0.5 % stronger at sunset and 0.4 % at dawn. At 30 to 60 m it changes by +0.2 % and 0.0 %, away from the edge of the foam. With that edge it reads -8.7 % and -6.1 %: the far sea shows there between the pieces of foam, and it is paler now.

**The darks are not lifted.** The darkest hundredth of the picture stands at 30.4 today and 30.1 with the air at sunset, 29.1 and 28.7 at dawn.

**The hardest step at the horizon** (running game, the largest colour step between two rows, 14 columns, 6 moments at each hour): sunset 44 today and 45 with the air, dawn 18 and 20. It is no smaller: it now lies at the crest of the next wave and no longer at the end of the sea. We expected it to fall. From 160 m it did, in another set of 6 moments (sunset 30 today, 20 from 160 m, 28 from 230 m).

**Toward the sun and away from it** (one held moment of the ride, 3.5 m up, looking level; the median of 19 columns). The hardest step at the line, and how far the sea four rows under it is from the sky, of 255:

| Degrees from the sun | Sunset, step | Sunset, apart | Dawn, step | Dawn, apart |
| --- | --- | --- | --- | --- |
| 0 | 35 -> 18 | 65 -> 24 | 45 -> 22 | 76 -> 34 |
| 45 | 28 -> 16 | 34 -> 21 | 43 -> 28 | 77 -> 45 |
| 90 | 21 -> 18 (sand) | 31 -> 30 | 27 -> 15 | 47 -> 27 |
| 180 | 22 -> 22 (sand) | 33 -> 32 | 20 -> 19 (sand) | 29 -> 29 |

Where the sea ends in the sky the step is about halved. Where the beach ends there (marked sand) nothing changes: the sand is near.

**From a high camera** (22 m up, over the beach) the change is largest. Today a dark band stands between the far sea and the sky at every hour. With the air it is gone at dawn and at sunset, and the lines of swell can still be read. At midday it stands as before.

**Switched off, and the other places.** Every line compares two pages that rode the same stored ride to the same step.

| Compared | Pictures (3 hours, 2 cameras) | Programs |
| --- | --- | --- |
| The version it stands on, and this one switched off | 6 of 6 the same byte for byte | 100 and 100, the same to the letter |
| The same, the program texts made in a test (Canyon and pool, with and without the big-wave light, 3 hours) | - | 132 of 132 the same |
| The version it stands on, and this one switched on, at midday | 2 of 2 the same byte for byte | the same to the letter (test) |
| The Wave Pool, switched off and on | 6 of 6 the same byte for byte | 79 and 79, the same |
| Low, switched off and on | 6 of 6 the same byte for byte | 33 and 33, the same |

In the first pair of pages the older version held 94 programs. The six that were missing belong to the people, whose files had not arrived yet. A second pair had 100 and 100.

The pictures in this table, except those at midday, were made one commit before the last. The last commit changes one number, the height of the strip, which only the Canyon's sky reads and only with the switch on. The two texts of programs (the 100 of the page, the 132 of the test) and 510 tests in 33 neighbouring files were run on the last commit.

**Medium** has the big-wave light, so it gets the air. Three moments of the running game at sunset look like High's.

**In motion.** Two stretches of one stored ride at sunset, 181 pictures each at 60 a second: the row of the strongest edge in five columns, from 12 rows over the horizon to 45 under it, with the camera's own movement taken out. In the ride it moves 6.6 rows from picture to picture today and 2.0 with the air. While the surfer waits it moves 5.4 and 4.6. So the horizon is calmer than today.

## What failed

- **A haze in the place of today's,** with a longer sight and the sun in it. The near water changed with it. Today's haze now stays, and the new one comes on top.
- **A thin low haze at midday too** (a sixth of the evening's). It could not be told from today's picture, so midday has none.
- **Softer beginnings** (d² / (d + `clear`) and d² / (d² + `clear`²)). For the same far haze they reach nearer to the eye.
- **Thicker and nearer** (110 m and 400 m, 90 m and 800 m). They melt the horizon most, but the water at 60 to 100 m turned grey.
- **The haze's colour from the row over the horizon,** 0.7 degrees up, as today. It is 3 to 4 of 255 away from the horizon's own, and left a faint line.
- **A strip of three degrees over the horizon** for the photo's last colours. It ate the lower edge of the dawn sun, which stands 2 to 3 degrees up in its photo. It is 1.2 degrees now.
- **A beginning at 160 m** (150 m at dawn). It melted the horizon more, but it veiled the next wave from the surfer who waits for it (the table above).

## What was not checked

- **The M1.** Nothing was run on it. A guess: nothing on Low, which has no air, and at most 0.4 ms on Medium. The trial cannot hide more than about 0.1 ms here, and I take the M1's graphics to be three to four times slower.
- **The pictures of the running game with the last commit.** The first two rows of the sheet, the hardest step, the motion and Medium were made one commit before it, with the strip over the horizon at 3 degrees and not 1.2.
- **Medium's dawn.** Only its sunset was looked at.
- **Rain, fog, night, an online room:** the game has none of these skies, and a room pins the switch off.
- **The Surf School's light** (another branch) is not touched.

## Our notes

- No line of `docs/research/new-rider/how-the-surfer-moves.html` becomes untrue.
- If the switch goes in, `docs/research/mood-hours-2026-12-29/README.md` needs two edits: line 25 (sight in the haze: 6 km at dawn, 8 km at sunset) holds only for the first 100 m, and line 82 (the seam under the horizon) is cured at dawn and at sunset.

## Files

`src/scene/water/airSun.ts` (new, with its test), `horizonHaze.ts`, `richHorizon.ts`, `hazeLand.ts`, `waterMood.ts` (all in `src/scene/water/`), `src/scene/moodSky.ts`, `src/scene/LipSheetMesh.ts`, `src/game/PhysicalMode.ts`, `src/wave/SurfZoneSimulation.ts`, `src/main.ts`.
