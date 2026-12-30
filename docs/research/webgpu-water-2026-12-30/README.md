# The game's water, drawn by WebGPU: is it the same picture?

*Claude Opus 5.6, begun 30 December 2026, 14:43 UTC, on `claude/webgpu-water` from b827217af. Nothing in the game is changed. The tools lie in `scripts/webgpu-water/`.*

**The question:** can a program translate the finished text of the game's water to WebGPU, so that the picture stays the same and nobody writes it anew by hand, and what does it cost there?

**The answer (16:20 UTC): yes, for three held moments on High.** All of the game's water, the steep wall included, goes from its finished text to WebGPU without one line written by hand, and at least 99.99 of 100 points of the water come out within 1 step of 255. **Not shown:** the water in motion, the other levels and lights, and the rest of the picture. What it costs is in [section 5](#5-what-it-costs).

**Corrected at 18:05 UTC: these three moments are not the water the running game draws.** The film page never turns the Canyon’s shoreline on, so it draws the sea as one whole sheet with its full program; the game draws most of it in tiles with smaller programs. On the game’s own water WebGPU isn’t dearer, it is level or a little cheaper: [section 5b](#5b-the-same-on-the-running-games-own-water-and-why).

## 1. The capture

| | |
|---|---|
| Game | the built game of b827217af with its own 97 switches, `graphics=high`, 2646 x 1718, 4 samples a point |
| Ride | a stored ride on a Big wave at the Canyon, sea 2, midday, drawn by `src/dev/surfMovie.ts` and held |
| Moment (a) | 260 steps (4.33 s) after the stand: the surfer on the face before it breaks |
| Moment (b) | 400 steps (6.67 s) after the stand: a broken crest near the camera with foam and the thrown lip |
| Moment (c) | 70 steps (1.17 s) after the stand, a camera of its own beside the steep wall and a broken crest with foam |

**The stored ride is from 29 December, before the new turns.** Its hand rides another line in today's build than it did that evening. All three are real pictures of today's game, but not that ride.

**The water is six programs in seven draws** in (a) and (b), and seven programs in nine draws in (c):

| Program | Lines, corners / points | Triangles (a) / (b), or as marked | Textures | Uniform values |
|---|---|---|---|---|
| 0: the sea's grid and its deep rows, two draws | 1,310 / 4,071 | 483,264 in both | 17 | 326 |
| 1: the edge band, fine rows where the sea's grid ends (`EdgeBand.ts`) | 1,430 / 4,134 | 20,156 / 21,436 | 18 | 461 |
| 2: the fine water round the board | 1,687 / 4,304 | 1,990 in both | 18 | 637 |
| 3: the far sea | 812 / 2,647 | 51,674 in both | 8 | 231 |
| 4: the thrown lip, back side | 869 / 2,772 | 340 / 170 | 11 | 235 |
| 5: the thrown lip, front side | 868 / 2,771 | 340 / 170 | 11 | 235 |
| only in (c): the steep wall's strip, two draws (`SteepStripMesh.ts`) | 1,310 / 4,075 | 26,240 in (c) | 17 | |

**Corrected on 30 December, 15:55 UTC:** this table first called program 1 "the strip of the steep face". It is the edge band. The steep wall's own strip (`SteepStripMesh.ts`) is drawn in neither (a) nor (b), so a third moment was needed. In (c) it is drawn (26,240 triangles). The surfer is elsewhere, so the camera is one of its own.

Between them lie other things (the ground, the surfer, the foam in front of the roller), so the seven draws stand in rows, and each row is taken with what lay in the picture before it.

**What is kept of each draw:** both finished texts as the browser got them, every active uniform with its value, every texture with all the levels it uses, the corners and their order, and the state. **Of the picture under each row:** the depth and the colour of each of the four samples apart. WebGL 2 gives neither, so the depth is asked for by 31 halvings against the depth test, to the last bit, and the colour by painting the other three samples and reading the card's own average four times. As a check, the four colours add up to the card's picture within its rounding (0.5 of 255) everywhere.

**Size:** about 50 MB of textures and corners a moment, and 530 to 670 MB of pictures and depth. Together 1.9 GB, too large for the repository; [how to make them again](#how-to-repeat-it).

## 2. The replay in plain WebGL 2

`replay-webgl.js`, a page of its own. Compared with the game's own picture after each row of draws, 0 to 255, the largest of red, green and blue counts:

| Moment | Row | Points the water changed | The same | Largest difference |
|---|---|---|---|---|
| (a) | sea and deep rows | 2,377,575 | all | 0 |
| (a) | edge band and fine water | 708,135 | all | 0 |
| (a) | far sea | 31,518 | all | 0 |
| (a) | thrown lip | 0 | | |
| (b) | sea and deep rows | 2,976,823 | all | 0 |
| (b) | edge band and fine water | 61,619 | all | 0 |
| (b) | far sea and thrown lip | 59,461 | all | 0 |
| (c) | sea and deep rows | 489,506 | all | 0 |
| (c) | steep wall, edge band and fine water | 2,305,765 | all | 0 |
| (c) | far sea | 18,873 | all | 0 |
| (c) | thrown lip | 0 | | |

Over the whole picture (4,545,828 points) the difference is 0 in every row as well. So what the WebGPU side is compared with is the game's own water. **The lip changes no point in (a) and (c)**: it is only tested in (b).

## 3. The translation

**three.js's own reader** (`examples/jsm/transpiler`, r186) takes 1 of the 12 finished texts and stops at the others: first at `layout( location = 0 ) out highp vec4 pc_fragColor`, then at lists as parameters. Its writer knows no types, so what it gives for the far sea's corners the card refuses. Nothing of three.js was changed.

**So a translator of our own**, 555 lines with its reader, for the constructs these texts use and no others:

| File | What it does |
|---|---|
| `glsl-words.js` | the preprocessor: `#if`, `#define`, macros |
| `glsl-tree.js` | reads the words into a tree |
| `glsl-to-wgsl.js` | gives every piece its type and writes WGSL, the uniform block's layout and the list of textures |

**It stops with the line on anything it has no rule for.** One command does it: `node scripts/webgpu-water/translate.mjs <the texts> <new folder>`. The same texts give the same bytes each time (tested). Six programs take about 80 ms in the browser. The steep wall's program was not looked at while the translator was written, and went through without a change to it.

**The lines**, all six programs together, only those `main` reaches (the rest is dead text the browser throws away too):

| | Lines | Each different line once |
|---|---|---|
| as they are | 1,459 | 380 |
| only spelled otherwise (type names, a number's `f`, `U_.` before a uniform) | 5,821 | 1,716 |
| by a named rule | 1,433 | 385 |
| by hand | **0** | **0** |
| together | 8,713 | 2,481 |

With (c)'s seventh program: 1,758 as they are, 7,117 spelled otherwise, 1,763 by a rule, 0 by hand.

**The rules**, by how many lines of the sea's program they touch: numbers of another kind (66), a texture read (66), a choice of two values (57), values given back (42), the change from point to point (18), a value kept in a name of its own (17), a parameter that is changed (15), one number for a whole vector (15), functions of one name (14), parts of a vector set (10), other names for the same (7), a choice with work in it (6), `mod` (6), `smoothstep` with known edges turned round (6), a texture handed on (5), and seven that touch 4 lines or fewer.

**What WebGPU wants otherwise, outside the texts:** at most 28 places for what goes from the corners to the points, where the fine water needs 31 (small ones share a place now: 18); at most 8 corner buffers, where the thrown lip has 12 (written side by side into one); corners in steps of four bytes (narrow ones are written out).

**Each rule has its own small program** (`rules.js`, 31 of them, and 16 texts the translator must refuse). `rules.html` draws them with WebGL 2 and with WebGPU and holds both against a value worked out in JavaScript: **31 of 31 right, 30 the same to the last bit**, the last apart by 0.0000013. `rules.test.ts` looks at the text and fails if a rule has no case.

**Where GLSL and WGSL part without saying so:**

| | What happens | What we do |
|---|---|---|
| `dFdx` in a branch that only part of a 2 x 2 block of points takes | GLSL leaves it open. WebGL gives junk (-1.5 where 3 is right), WebGPU the right change | nothing; no such place made a visible difference here |
| `flat` values | WebGL takes a triangle's last corner, WGSL its first | refused; the live text has none |
| `smoothstep( 0.9, 0.2, x )` | WebGL works, WGSL refuses known edges turned round | written out |
| a uniform the browser's WebGL drops as dead (`steepTop`) | WGSL still lists it | set to 0; it stands behind `const bool onSteep = false` |
| `mod` of a negative number, `pow` of one, whole numbers of 32 bits, shifts, a division by nought | the same on both, tested | |

**What the translator or the card refused on the way, and what was done:**

| Refused | Done |
|---|---|
| a whole vector shifted by one number, `ivec2 & int`, `^=` | the number spread over the vector, `^=` written out |
| `list.length()` | worked out while translating |
| `smoothstep` with known edges turned round | written out by its formula |
| 31 values from the corners to the points | small ones share a place |
| 12 corner buffers, corners of 1 or 2 bytes | written side by side, narrow ones widened |
| rules written early that no text of the water uses (the inverse of a matrix, a matrix cut out of a larger one, `isinf`, `^^`, a push to a texture's level) | taken out again: each is a refusal with a test |
| points of a size of their own (`gl_PointSize`) | accepted without a word until 16:16 UTC, although WebGPU draws every point one wide. Now a refusal with a test. The water has none |

None of the water's textures is sRGB: the texts do that arithmetic themselves. So the reading of sRGB textures is not tested here, and the rest of the game has some.

## 4. The replay in WebGPU

`replay-webgpu.js`, against the game's own picture. Same samples, same depth, and the picture kept upside down in memory as WebGL keeps its own:

| Moment | Row | Points of water | The same | Within 1 | Within 3 | Further | Largest |
|---|---|---|---|---|---|---|---|
| (a) | sea and deep rows | 2,377,575 | 98.99 % | 100.000 % | 99.9999 % | 3 | 44 |
| (a) | edge band and fine water | 708,135 | 98.69 % | 99.978 % | 99.9887 % | 80 | 46 |
| (a) | far sea | 31,518 | 80.05 % | 99.984 % | 100 % | 0 | 2 |
| (b) | sea and deep rows | 2,976,823 | 98.01 % | 99.999 % | 99.9997 % | 10 | 32 |
| (b) | edge band and fine water | 61,619 | 92.41 % | 99.809 % | 99.9043 % | 59 | 26 |
| (b) | far sea and thrown lip | 59,461 | 81.26 % | 99.998 % | 100 % | 0 | 2 |
| (c) | sea and deep rows | 489,506 | 92.18 % | 99.998 % | 99.9986 % | 7 | 48 |
| (c) | steep wall, edge band and fine water | 2,305,765 | 98.82 % | 99.992 % | 99.9964 % | 82 | 32 |
| (c) | far sea | 18,873 | 74.92 % | 99.995 % | 100 % | 0 | 2 |

**The goal** was 95 of 100 within 1 and 99.9 of 100 within 3. The middle difference is 0 everywhere, and nothing is to be seen. The pictures (the game today, the two replays, the difference made 60 times stronger and labelled so) are kept outside the repository; step 5 at the end makes them again.

**Where the larger ones come from.** Nearly all of (a)'s belong to program 2, the fine water round the board. Drawn with its surface's direction in place of its colour, one side shows the patch and the other the sea below it, always in whole samples (none, a third, half, two thirds, three quarters of the other side's share). So the colours are not worked out differently. The patch lies exactly on the sea's mesh, and the depth test between the two is decided in the last digit (`gl_Position = projectionMatrix * mvPosition`, line 1,636 of its corner text). The points in the sea's own rows lie along crest lines, the edge between a wave and what is behind it; that is where they lie, not a proven cause.

**The control:** WebGL 2 against itself, with the four depth numbers of the camera's matrices moved by their last bit. It changes *more* points than the step to WebGPU in every row but two:

| Moment, row | Within 1, WebGPU | Within 1, control | Further than 3, WebGPU | Further than 3, control |
|---|---|---|---|---|
| (a) sea and deep rows | 100.000 % | 99.824 % | 3 (most 44) | 104 (most 44) |
| (a) edge band and fine water | 99.978 % | 99.926 % | 80 (most 46) | 95 (most 48) |
| (b) sea and deep rows | 99.999 % | 99.897 % | 10 (most 32) | 133 (most 34) |
| (b) edge band and fine water | 99.809 % | 99.916 % | 59 (most 26) | 16 (most 26) |
| (c) sea and deep rows | 99.998 % | 99.997 % | 7 (most 48) | 7 (most 47) |
| (c) steep wall, edge band and fine water | 99.992 % | 99.844 % | 82 (most 32) | 263 (most 32) |

They are the same kind of place, mostly not the same points: 15 of (a)'s 91 lie beside one the control moves (chance would give 0.7 %).

**Drawing only what lay under the water already differs by 1 at 0.74 % of the points** (measured before (a)'s far sea). So that part comes from laying down and putting together the four samples, not from the water's text.

**WebGPU's own way up** (row 0 is the top) mirrors the card's four sample spots, so edges are smoothed a little differently. All water of the picture together:

| | The same | Within 1 | Within 3 | Further | Largest |
|---|---|---|---|---|---|
| (a) upside down, as WebGL keeps it | 98.69 % | 99.995 % | 99.997 % | 79 | 46 |
| (a) WebGPU's way up | 90.21 % | 99.664 % | 99.900 % | 2,933 | 89 |
| (b) upside down | 97.60 % | 99.995 % | 99.998 % | 63 | 32 |
| (b) WebGPU's way up | 91.89 % | 99.691 % | 99.891 % | 3,374 | 71 |
| (c) upside down | 97.71 % | 99.993 % | 99.997 % | 86 | 48 |
| (c) WebGPU's way up | 89.71 % | 99.604 % | 99.881 % | 3,245 | 79 |

Part of the three rows of WebGPU's way up is the test's own fault: what lay under the water was taken at WebGL's spots. Whoever wants the same picture draws upside down and turns it at the very end.

## 5. What it costs

*Measured by the coordinator on 30 December 2026, 16:33 to 16:35 UTC, on the owner's M4 Pro, on mains, nothing else running (work waiting 3.8 to 4.6): `prices.mjs` of `acbefea42`, 36 pages, two rounds, the order turned.*

One picture of the water, 2646 x 1718, all its rows on a cleared target, in thousandths of a second (middle; in brackets the lowest and highest turn of ten pictures):

| Moment | WebGL 2, 4 samples | WebGPU, 4 samples | dearer by | WebGL 2, 2 samples | WebGPU, no smoothing |
|---|---|---|---|---|---|
| (a) `moment-260` | 9.86 (9.62–10.20) | 11.11 (10.93–11.46) | 1.25, 13 % | 9.34 | 9.63 |
| (b) `moment-400` | 10.53 (9.87–13.06) | 11.84 (11.61–12.10) | 1.31, 12 % | 9.11 | 9.48 |
| (c) `moment-70` | 10.84 (10.56–11.32) | 13.09 (12.56–13.49) | 2.25, 21 % | 10.18 | 11.43 |

| A picture, on the processor | WebGL 2 | WebGPU |
|---|---|---|
| the page's thread, handing over | 0.23 to 0.30 | 0.05 to 0.06 |
| the page, all of it | 0.29 to 0.36 | 0.15 to 0.16 |
| the browser's graphics process | 0.19 to 0.24 | 0.37 to 0.43 |

| A first visit (texts no cache knows; three times each) | WebGL 2 | WebGPU |
|---|---|---|
| programs ready after | 0.45 to 0.47 s | 1.90 to 1.92 s (0.08 of it our translating) |
| the first picture after that | 3.03 to 3.05 s | 0.03 to 0.04 s |
| together | 3.5 s | 1.9 s |

- **The same water costs the graphics card 12 to 21 % more through WebGPU**, on this computer, with the text translated word for word. The cause isn't looked for: the samples are thrown away after the picture, as they should be, so it isn't that. The browser's own guards round every read and the other compiler are the likely places.
- **It costs the page's thread less** (about 0.15 ms a picture) and the browser's graphics process more by the same.
- **A first visit waits about 1.6 s less** for the water, because WebGPU makes its programs beside each other and WebGL makes them at the first picture.
- **The WebGL rows without smoothing don't count** (3.2, 3.1 and 2.4 with turns from 0.24 to 8.6): pictures that are painted over before anybody reads them are dropped there, so not all ten were drawn. They are left out of the table.
- The rows are the water alone. In the game the whole picture takes 14.5 to 15.2 ms on High beside a breaking crest.

So for the picture as it is, WebGPU buys no speed here. What it would buy are things WebGL can't do at all (section 10, step E).

**The table above is the film page’s water, not the game’s. Section 5b holds the prices that count.**

## 5b. The same on the running game's own water, and why

*The coordinator, 30 December 2026, 17:08 to 18:03 UTC, the same computer and size, High. Written after the owner asked whether the extra cost can come from the way it is built.*

**What was wrong with section 5.** `src/dev/surfMovie.ts` starts the scene without a surfer, so `setBeachShoreline('surf')` is never called, the see-through wash is off and the sea’s tiles (`src/scene/water/{deepWater,calmWater,wallTiles}.ts`) stay unused: 408,000 triangles in one program. In a real ride on High the same sheet draws 197,000 to 282,000 of them in 20 to 38 runs with four programs. `capture.mjs … --shore` turns the shoreline on before each hold.

**The translation holds there too:** 11, 11 and 14 programs, none stopped; 99.97, 99.87 and 99.65 % of the water’s points within one step (the replay in plain WebGL 2 of the third moment, whose picture did not stand quite still, 99.97 %).

One picture of the water, thousandths of a second (the middle of each page’s nine turns; every number is one test of two or three pages, the order turned; other work ran on the computer in the first two tests):

| Moment | WebGL 2, 4 samples | WebGPU, 4 samples | WebGPU against it | WebGL 2, 2 samples |
|---|---|---|---|---|
| 260 | 8.52, 9.05, 9.44 | 8.00, 8.87, 8.87 | 2 to 6 % cheaper | 8.42, 8.74 |
| 400 | 8.68, 8.82, 9.07 | 8.02, 8.50, 8.92 | 2 to 8 % cheaper | 7.91, 8.35 |
| 70, beside the steep wall | 8.81 | 8.69 | 1 % cheaper | 8.20 |
| the page’s thread, handing over | 1.05 to 1.86 | 0.20 to 0.32 | about 1 to 1.5 less | the same as with 4 |

So on High WebGPU is level or a little cheaper, and the page is freed of about a millisecond a picture, because the tiles’ many runs cost WebGL a call each. On Medium and Low (2 samples, which WebGPU doesn’t have) it would be 2 to 7 % dearer.

**Why the whole sheet was dearer.** On the film page’s water, the big sheet alone, in both ways:

| | WebGL 2 | WebGPU |
|---|---|---|
| as it is, moments 70 and 260 | 4.10, 4.04 | 5.07, 4.74 |
| without `discard` in its program (a wrong picture) | 4.13, 4.04 | 3.35, 3.28 |
| the browser’s guards round every read left out (`disable_robustness`, for finding out only), all the water | | 0.5 to 0.7 less |

`discard` cuts the holes in which the finer patches lie. In WebGL having it costs nothing here; in WebGPU it costs 1.5 to 1.7 ms on that sheet. Leaving the program right after it saves nothing: having it at all is what costs. The likely reason, not proven: with it the card can’t leave out hidden points beforehand.

**What a tuned version could reach, at best.** On the game’s own water, with every `discard` taken out (a wrong picture, and the points kept by mistake hide water behind them, so this is a ceiling): 7.46 and 7.96 against 9.27 and 9.71 at moment 260, 8.16 against 9.71 at moment 400: 16 to 20 % cheaper than today, where WebGL gains 4 % by the same. Taking it out only where no point is lost (programs 2, 3, 4, 8, 9 and 10) keeps the picture and gains nothing: the big programs 0 and 1 do cut holes. They would have to be cut another way, by tiles.

**Foam.** Twice the living pieces cost the whole picture about a tenth more, eight times about double (24 to 28 ms today, 27.7 to 29.6, 52.7; a broken crest filling the view, everything moved and drawn). WebGPU makes only the moving cheaper (0.26 for 0.59 ms at today’s number, 1.63 for 3.81 at a million). From the game’s own camera the finer foam can hardly be told from today’s; under a strong zoom it is fuller.

## 6. The rest of the picture: which programs go through

One ride of 22 s on a Big wave, High, midday: the game made **91 programs**. They were written out by the translator as it stands, and not drawn.

**60 go through.** They are the water's own, the far sea, the lip, the sky and its light maps, the shadows, the caustics, the spray, the beach and other plain three.js materials, and twelve of the live foam's nineteen passes.

**31 stop, at ten things.** Many need more than one, so the column adds up to more than 31. In a scratch copy with all ten let through, every one of the 91 was written out: nothing further hides behind them.

| What is missing | Programs that need it | Which | Lines, my estimate |
|---|---|---|---|
| values that are the same over a triangle (`flat`) | 12 | the foam's pieces, the splash, the veil, the foam's passes | 10, and a check that all corners give the same |
| a matrix made from one number | 10 | the surfers' bodies, the see-through layers | 2 |
| points with a size (`gl_PointSize`): 3 of size 1, 6 larger | 9 | six of the foam's passes, two kinds of spray, one three.js points material | 3 for size 1; 35 for the larger, each drawn as a small square |
| a matrix cut out of a larger one | 8 | the see-through layers, the curl, the roller | 4 |
| a picture inside the point (`gl_PointCoord`) | 2 | two kinds of spray | comes with the squares |
| a texture with depth (3D) | 3 | the shade where cloth touches the body | 3 |
| a cube of six pictures | 1 | the light of the surroundings, made once | 8, and 15 where it is drawn |
| a push to a texture's level | 1 | the body's skin | 2 |
| `>>=` | 1 | the foam's search | 1 |
| a 2 x 2 matrix from a pair and two numbers | 1 | spray | 3 |

Together **about 90 lines and ten small tests**, for the texts alone; the drawing of the water is estimated in section 8.

**Two warnings.** The wave pool, the other levels, dawn and sunset, the falls and the swimming make further programs, which this ride did not. And a text that goes through is not yet the same picture: only the water's seven were compared.

**The card's compiler has read them since (16:36 UTC, `check.html`):** of the 60 that go through as they stand it takes 54. The other six (programs 2, 3, 10, 11, 55, 56) stop at one thing: their own text already has something called `corner`, the name the translator gives its entry point. One name to change; not done.

## 7. What WebGPU cannot do the same way

| | WebGL 2, today | WebGPU | What it means for the game |
|---|---|---|---|
| Samples a point | 4 on High and Ultra, **2 on Medium and Low** (`PICTURE_SAMPLES` in `steadyMedium.ts`) | 1 or 4, never 2 | High can stay the same. Medium and Low must choose: 4 (as smooth as High, dearer: on an M1 the note in `SmoothedPicture.ts` gives 10.9 ms against 9.8 on a ride, 14.2 against 12.0 at the water's edge, in WebGL) or 1 (8.0 and 9.7, rough edges, some other smoothing would be needed). **Their picture cannot stay exactly today's** |
| The change from point to point (`dFdx`) in a branch | left open; gives junk where only part of a 2 x 2 block takes the branch | the right change | better, not worse. No such place showed in the three moments. Elsewhere a look may have been judged with the junk in it, so foam and splash need the same comparison |
| Which way up the picture lies | the lowest row first | the top row first | The same picture needs to be drawn upside down and turned once at the end: one plain copy a picture. Drawn WebGPU's own way up, 0.3 to 0.4 of 100 points of the water differ by more than 1, on edges |
| Values the same over a triangle | taken from the last corner | taken from the first | nothing, where all corners give the same; must be checked for the 12 programs |
| Points larger than one | any size | always one | drawn as squares (above) |
| Reading a picture back | at once, the game waits | only later | eight places in five files must learn to wait: `gpuCheck.ts` (3), `FoamLive.ts` (2), `moodSky.ts`, `seeThrough.ts` and, for films, `pictureReader.ts` |
| Textures in one program | 18 used | 16 promised, more if the card has them | this Mac gives more. Every machine must be asked, and one that gives 16 stays with WebGL |

## 8. The water alone, live, beside today's picture: what is still to write

The way that keeps the proof honest: the game goes on drawing today's picture, and a tap on its WebGL calls hands the water's draws to a second canvas that draws them with WebGPU. No shader of the game changes. The lines are my estimate, from the 91 dense lines of `replay-webgpu.js` and the 175 of `capture-take.js`:

| Part | What it has to do | Lines |
|---|---|---|
| The tap | follow the state the game sets (program, uniforms, textures, corners, blending, depth) and know the water's draws | 250 |
| Programs | translate and make them when the game makes them, beside the game, without holding it up; one for each state and number of samples | 120 |
| Corners | the same buffers kept up to date; the lip's 12 written side by side each time they change | 100 |
| Textures | 20 for the water: 8 sent by the processor as the sea moves (the surface, the bed, the flow, the air in it, the tube's two, the roller, the paddler), 8 that stay, and **4 the card draws itself for each picture** (caustics, shadow, two see-through layers) | 200, with their smaller levels |
| Those four | either translated too (needs two of section 6's rules, the bodies' shadows included), or carried over by the processor, which is slow | 150 |
| The order | the seven to nine draws in their rows. What lies between (ground, surfer, foam) is not there, so the water stands alone on an empty ground | 80 |
| Comparing in motion | a held step of a ride, both pictures, the table of section 4 | 60 |

Together **about 950 lines and no change in the shader files**.

**The sea's results.** The sea is worked out by WebGPU already, but on the way to the picture it goes through the processor: read back (`GpuBoussinesq.ts`, `mapAsync`), then sent to WebGL as four textures of 401 x 511, 6.6 MB together. With the picture on the same device they could go straight across. The surfer's physics still needs them on the processor, so the reading back stays and only the sending would go. This is the one saving I can name before the prices, and it is not measured.

**Not proven:** anything that moves; a ride's length without a leak or a stutter; the other levels, lights and the wave pool; the glow; the M1; Safari, Firefox and Windows; what happens when the card is lost in the middle of a ride.

## 9. The way into the game

**I would choose the third: a small drawer of our own under three.js.** What the picture is made of today: about 9,300 lines of GLSL in 129 files, 34 files that change three.js's own texts (`onBeforeCompile`), 26 materials of our own, about 60 plain three.js materials, about 17 pictures drawn on the side, and 69 test files that look at shader text.

| Way | What changes in the game | The picture | |
|---|---|---|---|
| 1. three's `WebGPURenderer`, our WGSL handed in as functions | It takes neither `onBeforeCompile` nor `ShaderMaterial`. Each of the 34 + 26 has to be fitted into its nodes by hand, with every uniform, texture and corner value named again; the translated text can be used inside | our own parts could stay the same; three's light and its 60 materials are worked out by other code, so everything is judged again | the maker calls it experimental |
| 2. the same, written out in three's node language (TSL) | all 9,300 lines anew, by hand, and the 69 test files | everything judged again | the whole rewrite |
| **3. a drawer of our own that stands where the browser's WebGL stands** | `WebGLRenderer` takes a `context` from outside (r186, `WebGLRenderer.js` lines 74 and 98; it refuses only the old WebGL 1). One line in `src/main.ts` (386) hands it ours. **None of the 129 shader files changes**, and three.js does not either. The five files that read pictures back must learn to wait | the same by a program, each program comparable as here | the drawer is ours to keep |

**What the third needs:** the translator (555 lines, there), section 6's ten rules (about 90), and the drawer. The game used 98 of WebGL's functions in that ride, at most about 2,300 calls and 125 draws a picture (all of the ride's calls, the start's too, by its 652 film pictures). From section 8 I estimate **1,500 to 2,000 lines** for all of it: state, programs, buffers, textures with their smaller levels, targets and their smoothing, cube and 3D textures, points as squares.

**What speaks against it:** each WebGL call becomes work for the page's own thread, which the browser does in another process today; a new three.js version may call something the drawer does not know (it would stop and say so, like the translator); and the picture's programs have to be made anew, in the browser's other compiler.

## 10. The rest, in steps

Nothing here is started. Each step ends with a comparison like section 4's and a price, and each can be the last.

| Step | What is built | What the player gets |
|---|---|---|
| A. The water alone, live, in a second canvas (section 8, about 950 lines, development only) | the tap, the live textures, the comparison in motion | nothing yet. It shows whether the picture stays the same while it moves, and what the calls cost on the page's thread |
| B. The ten rules, and every one of the game's programs compared the way the water was, moment by moment | about 90 lines, ten tests, captures of the foam, the surfers, the beach, the wave pool, the three lights | nothing yet. After it we know if *the whole picture* can stay the same |
| C. The whole picture through the drawer, behind a switch that is off (`?draw=webgpu`), WebGL 2 as before for everybody else | the rest of the drawer, the five files that wait | the same game, to be tried by the owner. |
| D. The sea's results straight to the picture | the sending through the processor falls away | a little time in each picture, to be measured then |
| E. What only WebGPU can do, one thing at a time | for example the foam's pieces worked out in the way the sea is | the first things one could *see*: more pieces of foam or spray for the same time. Each is a round of its own |

## 11. Open

- **Motion, levels, lights, the wave pool, the rest of the picture**: see sections 6 and 8.
- **The few points on crest lines** in the sea's own rows (3, 10 and 7 in the three moments): the control has as many or more of them, but their cause is not proven.
- **The differences were counted again** by the coordinator with a small reader of their own over the kept pictures: (a) 3,117,228 points of water, 99.995 % within one step, 83 further than three; (b) 3,097,903, 99.995 %, 69; (c) 2,814,144, 99.993 %, 89. The last row of (a) and of (c) paints no visible point.
- **The M1:** `node prices.mjs` from the folder of step 7 gives its prices. It draws High at 2646 x 1718, which that computer does not play; a moment of Medium can be taken there with `capture.mjs` and priced the same way.
- **The time before the first picture** is measured for the water's programs only, not for the 91.

## How to repeat it

1. A built game, and a ride of `scripts/surf-film/scout.ts` with its sea file beside it.
2. `node scripts/webgpu-water/capture.mjs <built game> <ride.json> <capture folder> --holds=260,400` (about four minutes, most of it the run to the moment).
3. `node scripts/webgpu-water/run-page.mjs <capture folder> 'replay.html?m=moment-260&way=webgl&ground=1'` prints the comparison; `&keep=1` with `--out=<folder>` keeps the pictures. `way=webgpu` draws it with the translated text, `&up=1` WebGPU's way up, `&nudge=2,6,10,14` is the control.
4. `node scripts/webgpu-water/run-page.mjs <capture folder> rules.html` holds every rule against a worked-out value; `node_modules/.bin/vitest run scripts/webgpu-water/rules.test.ts` tests the texts.
5. `python3 scripts/webgpu-water/pictures.py <capture folder> <folder of kept pictures> moment-260 out.jpg` puts the pictures side by side.
6. `node scripts/webgpu-water/prices.mjs <capture folder> …` prints the table of prices (about six seconds a page, the machine left alone).
7. For another computer: `node scripts/webgpu-water/pack.mjs <new folder> <capture folder>/moment-400 …` makes one folder (114 MB for the three moments). There, with node 22 and Chrome and nothing else: `node prices.mjs`.
8. `capture.mjs … --view=x,y,z,to x,to y,to z,angle` takes a camera of its own; (c) is `--holds=70 --view=22,3.4,-113,38,1.3,-131,45`.
9. For section 5b add `--shore` to step 2; `&free=all` or `&free=2,3` in a page’s address takes `discard` out of all or of these programs, in both ways.

**A second run gives nearly the same moment, not the same one.** Two runs of step 2 had the same texts, corners and switches, but the camera stood a hair apart (third digit of its turn), and with it the shadow and the sea's last digits. So every comparison here is made within one capture, never between two.
