# The riding view: what a picture costs while somebody stands on the wave

*M1 session (Claude Opus 5.6), 26 December 2026, 13:12 to 13:45 UTC. Quiet card, the night rides asleep, fixed processor sum 11 ms. Medium at 30 pictures, 1440 x 810 points, the Canyon, Medium swell, wave 7232.*

**All earlier ride numbers on this branch had a lying surfer in the line-up.** `long.mjs` clicked "Paddle out" and pressed nothing. There a picture costs the card 10 to 12 ms and the sea keeps its pace. As soon as a surfer stands on the wave, the camera rides near the breaking water, and the same settings cost two to four times as much. In the running game (`--stand`, `claude/m1-next` 14e0f95c6 without the guard): sea at 0.36 of real time, 25.6 pictures a second, over the sea seconds 171 to 196.

`stand.mjs` puts a standing surfer on a clean face beside the white water (the game's own `mode.place`, with the test wave's heading and speed on the reef). `long.mjs --stand` does it again a second after each fall; `moments.mjs --stand` does it 0.8 s before each held moment.

## One held picture by itself, ms

| Sea second | What is seen | today (`claude/wall-go-in` 80dd4056a) | `claude/m1-next` | less |
|---|---|---|---|---|
| 177 | fallen beside the white | 37.9 | 25.3 | 33 % |
| 182 | fallen in the white | 43.8 | 33.0 | 25 % |
| 186 | standing, clean face | 29.6 | 18.4 | 38 % |
| 190 | fallen | 36.3 | 25.2 | 31 % |

The card works out two steps of the water beside each picture, about 9 ms. So a picture may cost about 20 ms at most, better 17.

## What it is made of (`claude/m1-next`; ms saved when the part is left out; parts overlap)

| Part | 177 | 182 | 186 |
|---|---|---|---|
| all | 27.0 | 31.5 | 18.2 |
| the steep wall, both of its meshes | 10.1 | 13.0 | 4.6 |
| ... its pixels alone (a one-line pixel program) | 9.1 | 8.8 | 8.4 |
| ... its early ends (`discard`) | 1.5 | 1.7 | 1.2 |
| ... three of four of its triangles | 1.3 | 1.7 | 1.1 |
| the foam pieces | 6.3 to 6.7 | 8.7 to 9.4 | 2.2 to 2.5 |
| the small helper pictures (the foam's tables and motion, what is seen through the water, the spray) | 6.1 | 6.6 | 2.7 |
| the surfer and the board | 3.0 | 3.5 | 0.8 |
| all the ordinary sea's solid tiles | 3.3 | 2.9 | 2.1 |

(The wall left out shows the sea behind it, which then costs something too; that is why its pixels alone can save more than the whole wall at 186.)

**So the wall's pixels come first.** The sea is sorted into cheap and dear tiles (`calmWater.ts`), the wall is not: it runs the whole water program everywhere, also where it is clean.

## The rest of the card's work for one picture (13:50 to 13:57 UTC, same moments)

| ms | 177 | 182 | 186 |
|---|---|---|---|
| the picture | 25 to 27 | 27 to 33 | 17 to 18 |
| two steps of the live foam (`foam-step.js`; at 30 pictures a second there are two for each) | 8.2 | 7.8 | 5.4 |
| two steps of the sea | 8 | 8 | 8 |
| together, of 33.3 | 41 to 43 | 43 to 49 | 30 to 31 |

Of the helper pictures drawn inside a picture only two cost something: the surfer's parts under the water (192 to 320 points square, 4 samples: 0.5 ms standing, 1.5 to 4.5 fallen) and the light on the foam's pile (256 x 256: 0.3 to 1.4).

## How this card orders pictures and sea steps (`card-order.js`)

A made-up step of 4 ms, sent beside the game's own picture:

| | sea second 177 (picture 32.7 ms) | 186 (21.2 ms) |
|---|---|---|
| one picture is on its way: the step is back after | 8.7 | 9.5 |
| **two pictures are on their way: the step is back after** | **65.8** | **41.6** |
| steps without a pause beside pictures, each sent when the last is finished: a second | 69 steps, 23.5 pictures | 83 steps, 32.2 pictures |

**A second test (14:02 UTC, `card-order-2.js`) corrects the first line:** with one picture on its way the step came back after 9 to 10 ms in some runs and after 35 ms, the picture's end, in others. Behind two pictures it always waits for both. Only a step that is sent before the picture is sure to be quick (5 ms, and the picture is not later).

**One picture at most in the queue, tried in the running game** (`long.mjs --stand --page=hold-one.js`, one ride, processor disturbed up to 17.7 ms): a sea step takes 18 ms in place of 40, its wait falls from 33 to 10 ms, the sea rises from 0.36 to 0.51, and the pictures fall from 25.6 to 18.1 a second. So it moves the shortage from the sea to the pictures. It doesn't end it: with the sea at full speed (60 steps of the sea and of the foam, about 480 ms of each second) the card has time for 19 pictures of 27 ms. **The pictures and the foam's steps have to get cheaper; the order of the work comes after that.**

Between two steps the worker also waits for the page: each snapshot has to be taken by the page before the next step is asked for (`WorkerSurfZone.flush`). In that ride the steps alone would have allowed a sea of 0.9.

## The picture's size

| ms, one held picture | 177 | 182 | 186 |
|---|---|---|---|
| full width (1440 x 810) | 26.8 | 31.5 | 18.3 |
| 85 % | 24.1 | 28.9 | 15.8 |
| 70 % | 21.8 | 26.2 | 14.1 |
| 50 %, a quarter of the pixels | 19.0 | 24.2 | 11.7 |

**Two thirds of the price do not depend on the size** (about 16, 22 and 9 ms). That is why the sea guard goes down to half the width and the sea still stays at 0.55. What it is: corners (the foam's pieces, the sea's grids, the surfer) and the helper pictures.

## At half the width: what stays

Every part left out once more in a picture of 720 x 405 (`results/riding-view/half-size.txt`), ms saved:

| | 177, fallen | 182, fallen | 186, riding |
|---|---|---|---|
| all | 18.4 | 23.9 | 11.9 |
| the steep wall, both meshes | 7.7 | 11.2 | 2.8 |
| the foam pieces | 6.4 | 9.6 | 2.4 |
| the surfer's parts under water (a helper picture) | 2.0 | 4.1 | 1.1 |
| the surfer in the picture itself, without that | 0.4 | 0 | 0.1 |
| the light on the foam's pile | 0.9 | 0.8 | 0.4 |

**The foam pieces cost the same at a quarter of the pixels: it is all corners.**

## The pieces: which of the wall's water stands here, and what else a corner works out

The wall moves the water sideways, so whoever knows a place in the picture has to search for the water that stands there (`steepOwnOf`, `steepGlsl.ts`): ten halvings, each the whole shape of the wall. Every corner of every piece asks it twice, eight times for a piece. The foam's motion asks it for every piece too, and the surfer's parts under water for each corner.

**A quicker search with a better answer** is built (`claude/two-small-cuts` adcf6865a): the shape has three parts whose ends are known without a search, and inside each the shape's own slope leads there in three steps. On the 123 walls of a ride it is at most 0.11 mm off, on 5,000 made-up walls 2.2 mm; the ten halvings 7.9 and 17.5 mm.

The question alone, on the card, with the real walls and pieces (`wall-search/bench.mjs`, ms for the 524,288 corners of all pieces, 0.3 of it an empty program):

| | 177 | 182 | 190 |
|---|---|---|---|
| ten halvings | 1.17 | 1.08 | 0.93 |
| **three steps** | **0.60** | **0.58** | **0.53** |

In the running game (`quick-wall.js`, 14:27 UTC) the quicker search saves 1.3 / 2.0 / 0.0 / 0.8 ms of a picture at 177 / 182 / 186 / 190, and 0.0 to 0.5 ms of a foam step.

**A correction (14:50 UTC).** Here stood "the same pieces, but they don't ask for the wall, save 4.8 and 4.3 ms". That was too much: without the question the pieces on the wall lie under the grid's water and are not drawn at all. The question costs about 1.8 ms of the pieces' 6.5 to 9.6.

**The larger part is empty places.** The card ran the corners of 131,072 places, and 40 to 93 in a hundred of them held no piece, or one out of the picture. Now three small passes write down which places are drawn, and the pieces come one behind the other (`claude/foam-near` 53e714182 and 825a660fe; `foamStand.ts`). ms over a picture without pieces, the quicker search in both (one run, middle of 5 rounds, readings 0.3 to 1.2 apart, fixed sum 11 ms):

| | 177 | 182 | 186 | 190 |
|---|---|---|---|---|
| every place, every corner by itself | 6.56 | 8.18 | 2.32 | 4.14 |
| **the drawn pieces only, what stands round a piece found once** | **3.40** | **4.02** | **1.02** | **2.66** |
| pieces drawn, of the living | 28,327 of 57,977 | 32,689 of 64,321 | 1,500 of 8,913 | 16,407 of 22,150 |
| points of 1,166,400 that differ | 0 | 0 | 1, by one step | 1, by one step |

What is left of the corners' own sums is small: the rest of what a piece works out four times is 0.6 ms at most (so it stays as it is), and what goes on places behind the end of the list is 0.4 to 0.8 ms (here stood 0.8 to 1.2; measured by itself since, see the section on the foam's steps).

## The surfer's parts under water are drawn from 50,778 corners

The water shows what is under it from a small picture drawn before (`SeeThroughLayer`, half as sharp). The whole surfer goes into it: the full body, the clothes and 18,408 corners of single hairs, each corner bent by the water on its own. With the game's own simple body (`LOD1`, 1,916 corners) in that small picture only (`layer.js`):

| | 177, fallen | 182, fallen | 186, riding |
|---|---|---|---|
| ms saved | 2.2 | 2.8 | 0.6 |
| points of 1,166,400 that differ | 4, by one step | 2 to 4 more than between two pictures of today | 177, 34 of them by more than 8 of 255 |

Both cuts are being built (`orders/two-small-cuts.md`).

## Settings in the riding view, whole rides with a standing surfer (sea seconds 171 to 240)

| | sea | pictures a second | slowest 1 % | width |
|---|---|---|---|---|
| Low, 60 | 0.97 | 59.9 | 51.8 | 100 % for 42 % of the time, never under 52 % |
| Low, 30 | 0.98 | 30.0 | 29.4 | 100 % for 68 %, never under 61 % |
| Medium, 30, sea guard | 0.52 to 0.55 | 28.2 | 17.8 | 50 % for three quarters of the time |
| Medium, 30, full width | 0.36 | 25.6 | 12.0 | 100 % |
| Medium, 30, sea guard, "Foam: simple" | 0.53 | 27.6 | 15.2 | 50 % for 70 % of the time. The row doesn't touch the new foam (that is "New foam"), so nothing is won |
| Medium, 30, sea guard, three quarters of the picture's width from the start | 0.59 | 28.5 | 17.6 | 50 % for 65 % of the time (one ride, to second 199) |
| Medium, 30, sea guard, "New foam" off | 0.86 | 29.9 | 22.5 | 50 % for 58 % of the time (one ride, to second 212, processor disturbed) |
| **Medium, 30, sea guard, "Water look: Classic"** | **0.99** | **30.0** | **27.4** | 100 % for 63 %, 85 % for the rest. It takes the new foam and the water round the board away too: Low's water with more points |

## How the classic water looks beside it (15:00 to 15:18 UTC)

Held pictures at 177 and 186 with the classic water, 1440 x 810: the owner's version of today (c0b697233), the steep wall alone (`claude/wall-go-in` 80dd4056a) and `claude/m1-next` 14e0f95c6 look alike. Nothing of the savings is seen, but for one thing:

**Dark dashes on the crests, one pixel high.** An old fault of the simple water: along a crest the shading normal can tip a little past the eye, on water that is in view, and the simple water then falls back to the deep water's navy. (Here stood another cause, "the light is worked out at a point outside the triangle". That was a guess of mine, and it was wrong.) At half the width, where the sea guard sends a weak computer, the whole crest was a dashed line. Every Low picture has this water. The rich water has had a cure for long; now the simple one has it too (`claude/two-small-cuts` 52e63b5e7, `TWO-SMALL-CUTS.md`). At the horizon some short lines stay.

(All the settings rides above were ridden with `claude/m1-next`, the steep wall in it.)

## The owner's version of today on this Mac (c0b697233, no steep wall, none of our savings; 15:29 to 15:58 UTC)

30 pictures a second, sea guard on, a standing surfer put on the wave again after each fall, sea seconds 171 to 197 of the same ride (`rides.py`); fixed processor sum 11 to 14.8 ms.

| | sea | pictures a second | slowest 1 % | width |
|---|---|---|---|---|
| **Low** | **1.00** | 30.0 | 29.4 | 100 % |
| Medium, "Water look: Classic" | 0.95 | 30.0 | 26.3 | 100 % for 18 % of the time, 85 % for 16 %, 72 % for 11 %, 61 % for 55 % |
| Medium | 0.66 | 29.8 | 16.9 | 50 to 52 % all the time |

The same seconds with `claude/m1-next` 14e0f95c6 (the steep wall and the savings, before today's cuts): Low 1.00, Medium classic 1.00 at the full width, Medium 0.57 at half the width.

So on a Mac like this one **Low at 30 is the setting for the version of today**; Medium with the classic water gets small when the waves break.

## All cuts together, in whole rides (16:00 to 16:48 UTC)

Build: `claude/m1-next` with both small cuts and the list of foam pieces (without the wall's tiles). One held picture takes 18.9 / 20.8 / 16.1 / 20.1 ms at 177 / 182 / 186 / 190; the version of this morning, read in the same hour, 25.2 / 32.0 / 18.6 / 25.9.

Whole rides at Medium, 30 pictures a second, sea guard on, a standing surfer put on the wave again after each fall, sea seconds 171 to 197 (`rides.py`), one ride each:

| | sea | pictures a second | late | a step, ms (its wait for the card) |
|---|---|---|---|---|
| this morning's version | 0.57 | 28.4 | 10 % | 29.5 (20.3) |
| **with the cuts** | **0.76** | **29.8** | 1 % | 17.1 (9.4) |
| ... at the full width, no guard (disturbed, to be ridden again) | 0.45 | 26.1 | 29 % | 36.3 (25.1) |
| ... and `foamPace=picture` | 0.77 | 29.6 | 2 % | 16.1 (8.6) |
| ... and `snapshotPace=once` | 0.75 | 26.0 | 30 % | 19.9 (10.0) |
| **... and both** | **0.875** | 27.6 | 16 % | 16.5 (5.3) |

**Neither switch helps alone, both together do,** and in each stretch of six sea seconds, not only on the whole:

| sea seconds | cuts | `foamPace` | `once` | both |
|---|---|---|---|---|
| 173 to 179 | 0.65 | 0.61 | 0.66 | 0.75 |
| 179 to 185 | 0.70 | 0.72 | 0.70 | 0.84 |
| 185 to 191 | 0.81 | 0.89 | 0.77 | 0.95 |
| 191 to 197 | 0.85 | 0.84 | 0.80 | 0.96 |
| 197 to 203 | 0.68 | 0.69 | 0.69 | 0.87 |
| 203 to 209 | 0.69 | 0.78 | 0.72 | 0.94 |

What I take from it (not proven): with `once` a pair of steps is one chain, and its second water is asked for just when the page's foam steps and picture reach the card, so it waits behind them. With one foam step fewer the wait halves (10.0 to 5.3 ms). So the second water has to be asked for sooner, and that is the worker's own time before it. Hence [orders/pair-in-time.md](orders/pair-in-time.md).

## Every draw of a picture, one by one (17:10 UTC)

`draws.js` leaves out each draw of a held picture by itself. Build: all cuts together, without the wall's tiles; Medium, full width, ms, mean of two readings, noise about 0.4 (`results/riding-view/draws-17h.txt`):

| | 177, fallen | 182, fallen | 186, riding | 190, fallen |
|---|---|---|---|---|
| the whole picture | 21.6 | 20.9 | 16.5 | 19.4 |
| **the steep wall, its solid part** (13,100 triangles) | **7.8** | **7.5** | **6.3** | **7.9** |
| the steep wall, its see-through part (2,000 triangles) | 2.0 | 0.7 | 1.4 | 1.1 |
| all the other solid sea, 50 to 60 draws | 4.9 | 2.8 | 2.5 | 3.5 |
| the foam pieces | 3.2 | 2.3 | 1.4 | 1.6 |
| the band at the edge of the water | 0.8 | 0.5 | 0.8 | 0.6 |
| the sand floor (278,000 triangles) | 0.8 | 0.5 | 0.4 | 0.5 |
| anything else, each | under 0.8 | under 0.7 | under 0.7 | under 0.8 |

**The wall is still the dearest thing in the picture, two to three times all the other solid sea.** Its tiles take about 2.5 of it. Whatever else one could leave out wins less than a millisecond a piece.

Once more at 177 with the picture cut to one point, so that only the corners are left (fixed sum 15.7, a little disturbed; `draws-corners-177.txt`): **7.5 of the 22.0 ms don't depend on the picture's size.** The wall is nearly all points of the picture (7.35, of it 0.45 by its corners), the foam's pieces mostly corners (3.25, of it 2.0).

## Where a standing surfer's time goes in the sea's worker (first table, 16:40 UTC, `claude/standing-cost`)

Chrome's profiler in the sea's worker, sea seconds 171 to 197, one ride with a standing surfer and one without. The machine was not quiet and the profiler slows the worker, so the shares count, not the ms.

| part, with what it calls (ms a step in this run) | standing | no surfer |
|---|---|---|
| all the worker's own work | 31.5 | 17.7 |
| the board's step | 9.9 | 0.8 |
| in it: asking the water (`sampleAt`) | 6.1 | 0.4 |
| of that: the steep wall worked out (`SteepPatch.touch`) | 3.2 | 0 |
| of that: the sea's own water | 2.0 | 0.5 |
| in it: the rider made ready, the lean's plan with it | 2.9 | 0.2 |
| in it: the fins | 2.0 | 0.2 |

**Correction, 17:30 UTC: that table shows the first rides after loading, not the lasting cost.** A browser runs new code slowly, measures it, compiles it, and throws that away again when something new comes by (the first wall, the first turn, the first fall). In node, in one and the same still sea with the surfer on the wall:

| ms a step | before | with the cheaper questions |
|---|---|---|
| the first ten steps on his feet | 60 | 26 |
| warm, standing (after 150 to 250 steps) | 3.6 | 3.1 |
| warm, fallen | 1.25 | 1.1 |

The whole rides on this page show it too: `trial-medium` needs 25.4, 25.5, 19.3, 21.3 and 22.8 ms a step in the five fifths of the time in which somebody stands, and 19 to 20 late in the ride with nobody on his feet. So a standing surfer costs 5 to 10 ms a step in his first 5 to 10 seconds, and 1 to 4 after that. All rides here are read from sea second 171 on, just when the surfer first stands: they show the hardest part of a first ride.

## The steep wall in tiles: the cut was free, a list sent in part was not (`claude/wall-pixels`)

160 tiles a wave, each with the program that fits what lies on its water. Beside the quicker search the first form saved only 0.3 / -0.4 / 1.3 / 0.7 ms at 177 / 182 / 186 / 190, and tiles with nothing but the whole program cost a millisecond MORE than the wall in one piece. The reason was not the cut: the list of cells at the board was sent to the card in part for each picture, and that costs 1.5 ms. Sent whole (`wall/price-E.json`, 5 rounds, fixed sum 11 ms):

| ms, one held picture | 177 | 182 | 186 | 190 |
|---|---|---|---|---|
| the wall in one piece | 23.37 | 27.38 | 17.33 | 21.20 |
| **tiles, the list sent whole** | **21.07** | **25.00** | **14.72** | **18.58** |
| no wall at all | 16.93 | 19.20 | 13.67 | 16.13 |

The final price (17:25 UTC, fixed sum 11 to 11.5, five rounds): the tiles save **2.3 / 2.4 / 3.1 / 2.9 ms**; without their white program 1.1 / 1.3 / 0.3 / 0.5 ms are lost, so it stays.

**Others send parts of lists for each picture too, and one of them is dear: the index of the curl** (`SpillingCurlMesh.ts`). Counted in a running ride, the last lists sent again at the held picture (fixed sums 15.8 / 16.0 / 14.6 / 16.3: only 177 and 186 count fully):

| ms more than sending nothing | in part, as today | whole |
|---|---|---|
| the curl's index alone (12 to 30 KB of 32) | **+1.2 / 1.3 / 1.5 / 1.2** | -0.1 / 0.1 / 0.2 / 0.0 |
| all lists of points together (spray, bubbles, sheets, fan, crest spray) | -0.2 / 0.0 / 0.0 / 0.0 | -0.2 / 0.0 / 0.0 / 0.0 |
| all textures (the wave's data) | +0.5 / 0.6 / 0.5 / 0.7 | they always go whole |

three.js sends the points before the first draw of a picture, but an index at its own draw, in the middle. A held picture doesn't show this cost, so it comes on top of all held prices on this page.

## The labels' blur: why Chrome's graphics process stood still (18:15 to 18:50 UTC)

`trace.py … threads` on a ride showed it first: at every picture Chrome's graphics process stands still for 10 to 15 ms in `IOSurfaceImageBacking::WaitForCommandsToBeScheduled`. That process carries the commands of WebGL (the picture) and of WebGPU (the sea) alike, so in that time nothing of the game goes on.

**The cause is `backdrop-filter: blur()` on any label over the canvas.** Without it Chrome hands the game's picture to the screen as it is. With it Chrome has to mix the page itself, and waits for the card to finish the game's picture first. In a ride `.hud-prompt` and `.hud-pause` are always there. The small page `swap/` has only a picture of 14 ms, a worker with two water steps a hand-over, and one label:

| label over the canvas | hand-over, first wait, second wait (ms) | the graphics process stands still, in 1.2 s |
|---|---|---|
| none | 27.1 / 0.6 / 9.0 | 1 ms |
| flat ground | 27.0 / 0.4 / 9.1 | 1 ms |
| round, half clear ground | 27.3 / 0.9 / 8.9 | 1 ms |
| round, its text changing all the time | 26.6 / 0.4 / 8.7 | 2 ms |
| **with the blur** | **33.3 / 10.9 / 4.9** | **472 ms (35 times 13.5)** |
| blur, its text changing | 33.6 / 10.5 / 5.6 | 474 ms |

In a visible window it is the same: 484 and 477 ms with the blur, 1 to 2 without. So this is no matter of the tests' hidden browser.

In whole rides, Medium at 30, sea seconds 171 to 197, one ride a line:

| build | with the blur | without (`no-blur.js`) |
|---|---|---|
| everything joined and `snapshotPace=once` | 0.859, 0.851 (27 pictures, 21 to 23 % late) | **0.956, 0.931** (28.6 pictures, 9 to 10 % late; machine not quiet) |
| everything joined, one step a hand-over | 0.784 | 0.805 |
| main's game (ebcb99a7c) | 0.473 | 0.617 (both machine not quiet) |

`backdrop-filter` is in `src/ui/ui.css` since 26 September. The order for labels without it: [orders/plain-labels.md](orders/plain-labels.md).

## The wall that was missing in every second snapshot (18:20 to 18:50 UTC)

The page and the sea's worker hand two sets of arrays to and fro. The page's own set (`emptyLike`, `src/game/WorkerSurfZone.ts`) had no room for the steep wall, so every second snapshot came without it. In those steps the drawn wall stays where it was, and the foam, the white on the water, the falling lip, the board's groove and the camera take the sea without a wall. One line mends it (`claude/wall-every-snapshot` b6d4a119c).

`every-step.js`, one sea step for one picture, Medium, sea seconds 177 to 179.5, a camera beside the clean part of the wall:

| | main | with the line |
|---|---|---|
| the drawn crest's way in two pictures | 0 and 17 cm | 9 and 9 cm |
| points of the picture that change, from the picture before | 21.3 % | 12.4 % |
| the same, from the one before that | 19.4 % | 17.9 % |

On main a picture is more like the last but one than like the last: it flickers. [wall-flicker-main.jpg](wall-flicker-main.jpg), [wall-flicker-both.jpg](wall-flicker-both.jpg), [wall-flicker.mp4](wall-flicker.mp4).

What it means for the numbers on this page: they were all taken with the fault in. With `snapshotPace=once` or two steps a picture it depends on which of the two sets is shown whether the wall is there at all. Held pictures are right as they are (the drawn wall keeps the lanes of the step before), but the foam has then been born on the wall in half the steps only, so there are somewhat fewer pieces on it than there will be with the line.

**What the line costs the card** (`moments.mjs`, main's game with and without it, Medium at 30, four rounds): at 182, 186 and 190 a held picture takes 37.0 / 21.3 / 28.6 ms without and 37.1 / 22.3 / 29.9 with it, so 0 to 1.3 ms more. (At 177 the two rides had parted: one surfer stood, the other had fallen, so 27.8 and 35.1 ms can't be compared.)

**Low at 30 still holds with the line** (19:46 UTC, one ride, main's game with it): sea 0.992 in the seconds 171 to 197, 30.0 pictures a second, full width; without it 0.998.

## The way to Medium at 30 on this Mac (rides of 15:00 to 20:13 UTC, one each but for the last line)

Medium, 30 pictures a second, 1440 x 810, the Canyon, Medium swell, a standing surfer, sea seconds 171 to 197, sea guard on. Each line has everything of the lines above it.

| build | sea | pictures a second | late | the picture's width |
|---|---|---|---|---|
| the owner's game of the morning (c0b697233, no steep wall) | 0.66 | 29.8 | 1 % | 50 to 52 % all the time |
| main's game today (ebcb99a7c, with the steep wall; machine not quiet) | 0.47 | 27.3 | 19 % | 50 % for three quarters of the time |
| every saving that leaves the picture as it is, and `steadyMedium` (`trial2`) | 0.78 | 29.9 | 1 % | 100 to 50 % |
| ... the sea's two steps in one errand (`snapshotPace=once`) | 0.86, 0.85 | 27.0 | 22 % | 100 to 50 % |
| ... labels without blur (`no-blur.js`) | 0.96, 0.93 | 28.6 | 9 % | 100 to 52 % |
| **... the foam moved once a picture (`foamPace=picture`)** | **0.996, 0.994** | **29.5, 29.3** | **3, 5 %** | **100 to 85 %; 100 to 61 %** |
| the last line without `steadyMedium` | 0.944 | 28.6 | 9 % | 100 to 52 % |

**So it held twice of twice on a quiet machine** (fixed sum 11.3 to 14.5 and 11.2 to 13.7; over the whole ride 0.999 both times). A third ride was disturbed by my own deleting of 7 GB (sum up to 23.7): 0.912, 28.0 pictures. It doesn't count, but it says how little room there is. The ride without `steadyMedium` began on a busy machine and was quiet in the seconds counted (11.5 to 15.9).

In the first of these rides the card finishes a picture 26 ms after its last command (nine of ten: 37 ms) and a hand-over to the sea's worker takes 24 ms (31 ms) of the 33. So it holds, with a tenth of the time to spare, not more.

**Low at 30 on main today:** sea 0.998, 30.0 pictures a second, full width. **A new player on main** (the game chooses: Low at 60): sea 0.98, 56 pictures a second, but the picture at 72 % of its width in calm water and 61 to 50 % while the wave breaks. So for this Mac a limit of 30 gives the sharper picture and the steadier sea.

**A weaker computer** (processor 1.4 times slower, card 1.25 times weaker, about a common laptop), Low at 30: this morning's savings 0.79 and 0.81, with `once` 0.87, everything joined and `once` **0.98** with 30.0 pictures, still with the labels' blur.

**Half as fast in both** (`--as=2x2`, about a laptop of 2018 to 2020), Low at 30, everything joined, `once`, no blur: pictures 29.9 a second, but the sea at **0.80**, and 0.65 while somebody stands. There the processor is the limit, not the card: the card finishes a picture in 13.5 ms, and a hand-over to the sea's worker takes 40 ms where 33 are there (the two bodies 12.3 and 12.2, the waits for the water 2.0 and 7.9, the rest 5.5). The guard makes the picture small all the same, down to half its width, and wins nothing by it (`autoThirty` has the rule against that). What would hold there is work taken off that one worker: the part that is only drawn, about 10 of the 40 ms, in a worker of its own.

## Twelve minutes without a stop: heat takes nothing away (22:27 to 22:39 UTC, `long.mjs --stand --seconds=720`)

The third package on Medium at 30, Medium waves, sea seconds 143 to 865, on a Mac without a fan that had measured all evening. The surfer is put on a wave again after each fall (205 times) and stands 16 % of the time.

**Real FPS over the whole ride 29.3; nine seconds in ten reach 27.6; 21 of 723 seconds are below 25.**

| Minute | real FPS | nine seconds in ten reach | pictures | sea | the picture's width, middle | control sum, ms |
|---:|---:|---:|---:|---:|---:|---:|
| 1 | 29.2 | 27.1 | 29.6 | 0.99 | 100 % | 11.2 to 16.9 |
| 2 | 27.7 | 22.7 | 28.9 | 0.96 | 50 % | 13.3 to 16.3 |
| 3 | 29.4 | 28.0 | 29.7 | 1.00 | 50 % | 11.2 to 20 |
| 4 | 29.1 | 27.1 | 29.6 | 0.99 | 61 % | 12.4 to 14.5 |
| 5 | 29.7 | 29.0 | 29.8 | 1.00 | 52 % | 11.5 to 14.5 |
| 6 | 29.3 | 27.1 | 29.5 | 0.99 | 72 % | 11.2 to 15.8 |
| 7 | 29.8 | 29.0 | 29.8 | 1.00 | 61 % | 11.3 to 14.4 |
| 8 | 29.3 | 27.1 | 29.6 | 0.99 | 100 % | 11.1 to 20 |
| 9 | 29.7 | 29.0 | 29.7 | 1.00 | 72 % | 13.2 to 14.5 |
| 10 | 29.3 | 28.0 | 29.6 | 1.00 | 100 % | 13 to 15.7 |
| 11 | 29.0 | 26.2 | 29.4 | 0.99 | 85 % | 13.1 to 15.8 |
| 12 | 29.5 | 28.0 | 29.7 | 0.99 | 85 % | 11.2 to 20 |

The worst minute is the second (sea seconds 202 to 260), not one of the last. The control sum (11.2 ms = 3.2 GHz) goes up and down all the time and does not climb. The price is sharpness: for most of minutes 2 and 3 the guard keeps the picture at half its width.

## The beach walk in the owner's game (22:40 to 22:42 UTC, `walk-pace.mjs`, c6440fe61 with the new panel)

The panel's FPS over the first 12 s of the walk at the Canyon, once in every 1.5 s. It was the same as my own count each time (pictures times the sea's pace).

| | FPS on the panel | pictures | sea |
|---|---|---:|---|
| Low, limit 30 | 30, 30, 30, 30, 30, 30, 30 | 30 | 0.99 to 1.01 |
| Medium, limit 30 | 21, 21, 26, 30, 30, 30, 30 | 30 | 0.64, 0.71, 0.88, then 1.00 |
| High, limit 60 | 1, 1, 2, 3, 4, 4, 4 | 16 to 36 | 0.07 to 0.13 |

On Medium the first five seconds are too slow: the sea guard finds the picture's width step by step. `?guardFind=quick` is made for that. High is far too much for this Mac.

## Big waves: Medium does not hold yet (19:41 UTC, `--waves=Big`)

The same build as the last line of the table above, Big waves, 69 s, 47 times put on a wave (macOS was busy with work of its own, fixed sum 14.4 to 17.7): sea **0.89**, 27.5 pictures a second, the picture at half its width nearly all the time. It is slowest at the sea seconds 268 to 272 (0.66 and 0.76), and while somebody stands (0.79; not standing 0.92).

**Here the processor is the limit, not the card.** The card finishes half of the pictures within 20 ms of their last command, but a hand-over to the sea's worker takes 32 ms in the middle and 44 ms in the slowest tenth: the two bodies 9.5 and 9.6 (in Medium waves 6.9 and 7.1), the waits for the water 1.6 and 6.8, the rest 4.7. So the guard takes the sharpness away for nothing, as on the slow computer.

**Low at 30 on main's game, Big waves** (19:59 UTC, sum 11.1 to 15.7): sea 0.95 in the seconds 225 to 285 (standing 0.83), 30.0 pictures a second, 72 to 50 % of the width.

**A part of it is waiting for the page.** `mailbox.py` works a recorded ride out once more, with the next order already in the worker's mailbox: Big 0.877 → 0.921, the disturbed Medium ride 0.900 → 0.947, `once` alone 0.856 → 0.886 (the model gives 0.877, 0.900 and 0.856 for today, the rides gave 0.893, 0.912 and 0.851). It is built as `?seaOrders=two` (`claude/sea-orders` 837b30430), with a better rule than this model's: an order goes ahead only at a picture's begin, with the input just read, and while it waits it takes the newest input at every picture's begin. Sent as soon as an answer came, as here, it would lie there with an old stick.

## The right ocean on Medium (20:10 to 21:00 UTC, `mood-parts.js`, `sea-detail.js`)

The owner wants High's ocean on Medium too ("Yes, we need to find optimisation tecnics for this", about 20:10 UTC). The version is everything of `claude/m1-for-next-build-3` with `steadyMedium`, `snapshotPace=once` and `foamPace=picture`, full width, one ride held at the same sea second, quiet machine (fixed sum 10.9 to 11 ms).

**The whole of it**, ms a picture; absolute values move with the card's clock from run to run, the differences less so:

| | 170 s | 177 s | 186 s | 195 s |
|---|---:|---:|---:|---:|
| the settings' row "Sea detail" from Standard to Rich | +3.7 | +6.4 | +5.1 | +6.5 |
| `&glitter=on`, five runs | | +4.9 to +6.4 | +3.9 to +5.4 | |

**Its parts** (what `&glitter=on` saves without them; the middle of three in each run, all runs):

| Left out or changed | 177 s | 186 s | What one sees |
|---|---|---|---|
| all ripples | 4.1, 3.2, 4.4 | 2.4, 2.0 | a flat sea |
| ripples: one reading for two | 2.0, 1.3, 2.4 | 0.9, 1.0 | nothing in a still; in motion the pattern would jump once each period |
| ripples: two layers for three | 1.5, 1.1, 2.3 | 0.9, 1.3 | fewer fine glints near |
| ripples: filter at 2 for 8 | 1.2, 1.2, 0.6, -0.1, 1.5 | 0.9, 0.6, 1.0, 1.0, 0.7 | a little smoother in the middle distance |
| ripples in 8 bits for 16 | 0.0 | (picture wrong) | nothing, and nothing won |
| the light sums at the corners | 1.9, 1.6, 1.7, 1.3 | 1.5, 1.6, 1.1 | no glow |
| ... the heights kept, the sums left out | 1.2 | 1.4 | no glow |
| ... one ray for two | 0.6, 0.7 | 0.7, 0.5 | the glow in the next wave's crest is gone |
| ... nothing asked past 80 m | 0.7 | 0.5 | wrong as tried: the varyings start at 1, and `vMoodBack` at 1 is a full glow, so the far sea turned light blue |
| ... level water below a slope of 0.02, 0.05, 0.1 | 0.0, 0.2, 0.5 | 0.0, 0.3, 0.6 | at 0.1 the green of the next crest is gone (a slope of 0.1 is 17 % of the light with the sun at 30°) |
| ... three steps for five | 0.3 | 0.1 | not worth it |
| no wave in the mirror | 0.9, 1.0, 0.6, 0.6, 0.9 | 0.5, 0.5, 0.5, 0.4 | |
| the mirror asked at the corners | 0.7, 0.2 | 0.0, -0.1 | not worth it |
| no wind chop near | 0.5, 0.4, 1.2 | 0.4, -0.4 | |
| no part of the glitter by the screen's points | 0.6, 0.4, 0.1, 0.1 | 0.2, 0.1, 0.2, -0.4 | |

**The cheaper ways of the builder on the M4 Pro** (`claude/medium-ocean` 2813f09ab, `?mediumLight=on`, `lightThrift=`; 21:30 to 21:34 UTC). One held picture at each second, Medium 30 with `steadyMedium`, `once` and `foamPace=picture`, 1440 x 810, three rounds of six pictures each, fixed sum 11.0 to 11.6. Two readings of the same picture differ by 0.1 to 0.25 ms, so a saving below 0.25 is not a saving. In ms:

| Second | Medium as it is | the whole light | `filter` | `level` | `mirror` | `baked` | `filter,baked` | `all` | what `all` still costs |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 170, paddling | 4.9 | +2.0 | -0.2 | -0.2 | 0.0 | -0.5 | -0.6 | -0.8 | **+1.2** |
| 177, breaking wave, standing | 11.0 | +4.0 | -0.6 | 0.0 | -0.4 | -0.9 | -1.2 | -1.4 | **+2.6** |
| 186, standing | 10.3 | +3.2 | -0.4 | -0.1 | -0.1 | -0.5 | -1.1 | -1.0 | **+2.3** |
| 195, fallen | 11.1 | +3.9 | -0.3 | +0.2 | +0.2 | -0.7 | -1.0 | -0.9 | **+2.9** |

So the two ways with the ripples save about 1 ms together, a quarter to a third of the light's price, and the two with the sums at the corners nothing that can be told from the spread. The light is cheaper here than in the table above (4.0 in place of 6.1 at 177): the camera stands farther from the wave this time, and today's picture costs 11.0 in place of 20.1.

The joined map at 512 and at 256 points a side takes the same time as at 1024 (`baked-size.js`, four rounds at 177 and 186: 17.95, 18.20, 17.97 and 12.52, 12.47, 12.43 ms). At 512 it cannot be told from the large one, at 256 it can. So its size is not what it costs.

A first run of the same (21:24 UTC) was thrown away: my build had come from a worktree without `public/`, so it had another sky and black water. The tools refuse such a build now.

**Whole rides** (`long.mjs --stand`, sea seconds 171 to 197, the same build): without the ocean sea 0.997, 29.6 pictures a second, 100 and 85 % of the width. With `&glitter=on` 0.929 and 0.926, 28.4 and 28.3 pictures, 61 to 50 % of the width for half of the time. Both rides with the ocean were disturbed by macOS (fixed sum up to 20.7 and 20.0; without it 11.2 to 13.7), so the true loss is a little smaller. With the settings' row on Rich, which also makes the sea of 64 waves, the whole ride before was 0.967 on a quiet machine.

**Three traps, all mine.** A program that does not run draws no water, which looked like a saving of 11 ms: the script asks the card now whether each one runs. A part was counted only when its program was built fresh, so at the second moment everything was "not found". And the switch alone does not bring the low sun: until 21:00 the pictures showed the green water under the day's sky.

### What the cheaper light still costs: what the corners hand on (21:50 to 22:12 UTC, `thrift-parts.js`)

With all four ways on, held, Medium at 30 with `steadyMedium`, `once`, `foamPace=picture`; ms saved when a part is left out. Two runs, the camera at another place in each, so the runs differ; within a run two readings of one picture differ by 0.1.

| Left out | 177 s, run 1 | 186 s, run 1 | 177 s, run 2 | 186 s, run 2 |
|---|---:|---:|---:|---:|
| the picture with all of it | 14.4 | 12.7 | 23.7 | 12.6 |
| the whole light (today's Medium) | 3.0 | 2.3 | 3.6 | 2.5 |
| nothing handed on from the corners (21 numbers, and so none of their sums) | 2.6 | 2.3 | 2.9 | 2.2 |
| the same, read from a small map in the points instead: 3 readings | | | 2.6 | 1.9 |
| 5 readings | | | 2.5 | 1.7 |
| the corners' sums only | 1.2 | 1.1 | 1.6 | 1.0 |
| no ripples at all | 0.55 | 0.2 | | |
| the tilted slope: 6 of the numbers and a third of the sums | 0.4 | 0.3 | | |
| no wind chop near | 0.3 | 0.0 | | |
| no far ripples | 0.0 | 0.0 | | |
| one reading of the ripples for two | 0.1 | -0.1 | | |

So the colours' sums in the point are nearly free, and the ripples too by now. Half of the price is the work at the corners, the other half that 21 numbers more go from each corner to the points: 0.06 ms a number in one picture. A small map of the corners' light, made once a picture and read by the points, takes both away. Its making isn't in the table. The pictures of the test: the light in the wave is gone or in wrong colours, as meant, and everything else stands.

What the water's programs hand on today (Medium, without the light): 30 numbers on the sea, 37 on the steep wall, 47 round the board. The largest are the haze (4), the shade in the tube (6), the eye's place (3) and the world's (3).

**Handing on fewer of the 21 does not do it** (`thrift-parts.js --cuts=fewer`, 22:23 to 22:27 UTC, four rounds, control sum 11.0 ms; ms saved):

| | 177 s: 15.1 ms | 186 s: 12.5 ms |
|---|---:|---:|
| 4 fewer: the wave's four heights not handed on | 0.1 | 0.0 |
| 8 fewer: the eye's place and the fog's depth too | 0.0 | 0.0 |
| 12 fewer: the two tilted colours as one number each | 0.3 | 0.3 |
| 18 fewer: no shade in the tube too | 1.0 | 1.0 |
| all 21 gone, and their sums | 2.5 | 2.2 |
| the whole light off | 2.7 | 2.7 |

So trimming wins little until nearly all of it is gone. Only the small map takes it whole.

**More numbers cost, fewer save nothing** (`varyings.js`, today's Medium without the light, 22:17 to 22:20 UTC, four rounds, control sum 11.0 and 11.2 ms):

| | 177 s: 17.65 ms | 186 s: 10.8 ms |
|---|---:|---:|
| 4 fewer: the eye's place and the fog's depth worked out in the point | +0.1 | -0.1 |
| 6 fewer: no shade in the tube | +0.1 | 0.0 |
| both | +0.1 | +0.2 |
| 8 more | +0.7 | +0.5 |
| 16 more | +1.1 | +1.2 |
| 24 more | +1.85 | +1.85 |

A number more costs 0.07 to 0.09 ms a picture, but below today's 30 nothing is won: today's water stands just under a step in the card's price. So this is no saving for today's Medium, Low or High, and that idea is closed. It is one for the light: what it hands on beyond the 30 is dear, and numbers taken away elsewhere make room for it. The eye's place and the fog's depth can go with the same picture (0 points off at 186 s; at 177 s the picture itself moved a little between two shots, 0.24 % with every test alike).

## First visits (17:00 to 18:20 UTC, one each, machine not quiet)

Medium settings, the Canyon in the menu, then 40 s of a ride (`claude/ready-programs`' tool): the time from the click to the third picture, and every standstill over 100 ms after it.

| build | waves | to the third picture | standstills |
|---|---|---|---|
| main's game (ebcb99a7c) | Medium | 28.0 s | 12.2, 2.1, 5.2, 0.13 s |
| with our two packages (bc83f96ae) | Medium | 32.6 s | none |
| main's game | Big | 52.3 s | 2.1, 4.1, 0.10, 1.4 s |
| with our two packages | Big | 43.6 s | one picture of 0.10 s, no new program in it |

One visit each doesn't say which of the two is ready sooner. It does say that the next version cures the standstills.

## The foam's steps, the empty squares and one long step (`claude/foam-near`; 16:38 to 20:05 UTC)

**The steps.** Two steps of the foam for one picture at 30 a second, held at the moment, one run a line, 9 rounds of 8. The script reads a number of the ring back, so it waits for the steps. Fixed sum 11 to 15 ms except where marked:

| ms for one picture | 177 | 182 | 186 | 190 |
|---|---|---|---|---|
| c34709b07 with the quicker search, two steps | 8.64 | 8.45 | 5.85 | 7.34 |
| `claude/foam-near`, two steps | 8.23 (disturbed, 17.6) | 7.76 | 5.46 | 6.65 |
| **... one long step (`foamPace=picture`, off)** | **4.81** (disturbed) | **4.61** | **3.33** | **4.01** |
| `claude/foam-pile` 78ac7696d (without the quicker search), two steps | 9.80 | 9.86 | 5.96 | 7.66 |
| ... `foamPile=two` | 9.15 | 8.79 | 5.40 | 6.93 (disturbed, 17.1) |

Only "two steps" and "one long step" of `claude/foam-near` were read in one page. The others are different rides with different numbers of pieces (50,000 to 69,000 living at 182), so small differences between lines say little. `foamPile=two` and `foamPace=picture` save the same work, so they don't add up.

**A correction: the cheaper steps give the same numbers only in node.** There all 1,572,864 numbers of the ring are equal. On the card, 4 steps from the same state at each of the four moments: no birth differs and the count is equal, but places differ by up to 0.46 mm and speeds by up to 2.7 cm/s. How far two runs of the old steps differ was not measured.

**A correction: `foam-step.js` is wrong on builds since e92745724.** Since then a step wipes the ring's new picture and draws the pieces into it. Left out, "motion" therefore leaves the ring empty, and every reading after that is of a sea without foam. For c34709b07 and older it holds, so the table of 13:50 UTC above stands.

**The empty squares: 0.4 to 0.8 ms, and we leave them.** The list is short, but a square is still drawn for every place of the rows in use, 131,072 at all four moments of this run. Real pieces in the picture: 28,125 / 30,115 / 1,543 / 10,840. Drawing exactly so many saves 0.42 / 0.50 / 0.76 / 0.50 ms with the same picture (fixed sum 15.8 at 177, 11 to 12.4 else). But only the card knows the number. Asking it costs 0.2 to 0.4 ms, and room is needed for what is born until the answer is there: then 0.32 ms is left at 186, 0.24 at 190 and nothing at 177 and 182. Built, measured, left out.

**One long step beside two, the same ride.** Seed 7232, sea seconds 175 to 190, 451 moments an arm, two cameras, 1280 x 720. The sea is worked out in the page (`?inpage`), so every moment of it has the wall's lanes; in the running game every second snapshot came without them until b6d4a119c. White points 0.97 to 1.04 of today's in stretches of 80 steps; the change from picture to picture is equal to 1 of 255 in the middle and to 12 of 255 in the worst tenth. The lumps and the gaps between them lie in other places. Up to 80 m from the eye the foam is the same to within a few per cent.

**From 80 to 160 m the long step holds less foam, and that is its own doing.** Foam there as a share of today's, in stretches of 2.5 s from second 175 on (45 moments; "today again" is a second run of today's foam, begun one second later):

| | 175 | 177.5 | 180 | 182.5 | 185 | 187.5 |
|---|---|---|---|---|---|---|
| today again | 0.93 | 0.99 | 1.02 | 1.06 | 1.01 | 1.01 |
| `foamPace=picture` | 0.99 | 0.86 | 0.84 | 0.86 | 0.98 | 0.93 |

It is not seen in the still pictures compared. The likely cause: a far front has few empty places that look for a birth, in one step half as many look as in two, and a chance can't go over one. Tested since:

**The cause, and the cure (`claude/foam-far`).** A chance that wants to be over one is the whole cause, and only a nearly full ring shows it. Counted in node at a front 32 m wide, 90 m before the eye, from the same state of the ring; births there for one picture, 60 pictures a line, ± the error of the mean:

| | two steps of 1/60 s | one of 1/30 s, before | one of 1/30 s, cured |
|---|---|---|---|
| fronts need 178,000 pieces, front 85 % full | 5.23 ± 0.31 | 5.13 ± 0.34 | not counted |
| the same, front empty | 11.78 ± 0.48 | 11.10 ± 0.54 | 11.95 ± 0.42 |
| fronts need 326,000 pieces, front 85 % full | 6.18 ± 0.34 | **4.03 ± 0.35** | 6.40 ± 0.35 |
| the same, front empty | 8.75 ± 0.43 | **5.88 ± 0.38** | 9.05 ± 0.43 |

In the last line's case 62 % of the long step's looks at that front want a chance over one, and still 39 % of a short step's: there today's foam, too, is born later than it is asked for. (The film's fronts need up to 270,000.) The cure is in the long step only: from 80 m on a front counts twice when the looks are given out, from 40 m on a part of that. The same ride again, foam from 80 to 160 m as a share of today's, the same 45 moments:

| | 175 | 177.5 | 180 | 182.5 | 185 | 187.5 | all |
|---|---|---|---|---|---|---|---|
| today again | 0.93 | 1.00 | 1.02 | 1.06 | 1.01 | 1.01 | 1.01 |
| before | 0.99 | 0.86 | 0.84 | 0.86 | 0.98 | 0.93 | 0.90 |
| **cured** | **0.98** | **1.03** | **1.00** | **1.03** | **1.01** | **0.99** | **1.01** |

Nearer than 80 m nothing moved: 10 to 20 m 0.97 of today's before and after, 20 to 40 m 0.99 and 0.99, 40 to 80 m 0.99 and 1.01. The price, read in one page, 9 rounds of 8: 4.57 ms against 4.51 without the cure at 177 (65,900 living pieces), 5.34 against 5.31 at 182 (65,800; fixed sum 11 at both). In the same page today's two steps cost 7.65 and 8.65.
