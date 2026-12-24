# What a picture costs, and where the time went (2026-12-23)

The question: on the owner's screen (2646 x 1718) the sea guard shrinks today's picture (d3db6830c); on 10 December (a8cabeee) it did not. Is that the game or the way it was measured, which change did it, what is one picture made of, and what can be saved without changing it?

Rig, unless a line says otherwise: Canyon, Big, midday, calm, High, seed 4, production build (`vite build`, `vite preview`), headless Chrome on Metal, the owner's address without the sea guard. "Held" means the sea stands still and only pictures are drawn, several in a row, until the card is done. The two places are the ride (sea second 300) and a crest at 8 m (second 325).

## The answer

- Today's picture is dearer because of the game, not because of the way it was measured. The largest part is the see-through water with the beach's wash (1b05df076).
- Three savings take a held picture of the owner's build from 14.35 to 9.33 ms on the ride and from 14.70 to 9.78 ms at a broken wave (2646 x 1718).
- **On the ride the aim is met in the second window's fresh pages:** 2646 x 1718, 60 pictures a second, the sea at 0.997 to 1.00. Without the savings the sea guard draws the same ride at 1911 x 1241.
- **At a breaking crest the aim is not met.** With the savings alone the guard went from 2249 x 1460 down to 1323 x 859 (third window). There the sea's step is the limit: 15.6 to 16.6 of the 16.7 ms. With the faster sea of the next build as well, the crest draws at 2249 x 1460 with the sea at 1.00 in three of four stretches. One step of the guard is missing (0.85 of the size each way).
- In the first 40 s of a page the guard can still step down once (sea 0.93 to 0.97), also with the savings.

## The second window (24 December, 01:26 to 02:56 UTC, load 2.3 to 5, single pages up to 7)

The owner's build here is 447e33803 (straight waves on the reef, big-wave light), with all of this branch on top. `price.mjs` is this round's own tool; `coord-sea.mjs` is the coordinator's copy of its guard run, which also reads every part of the sea's step. Both stay with the round's notes and are not in the repository.

### Held pictures (15 rounds in random order, two equal pictures read at most 0.1 ms apart at 2646 x 1718)

| Owner's build, 2646 x 1718, ms | Ride | Broken wave |
|---|---|---|
| With the three savings | 9.33 | 9.78 |
| All undone | 14.35 | 14.70 |
| Deep water undone | 12.92 | 14.72 |
| of that, only the fine water round the camera | 11.23 | 12.92 |
| Rider's box undone | 10.63 | 9.78 |
| Glow undone | 9.32 | 9.78 |

| d3db6830c (the build before it), ms saved | Ride 2646 x 1718 | Crest 2646 x 1718 | Ride 1280 x 720 | Crest 1280 x 720 |
|---|---|---|---|---|
| Whole picture before | 15.45 | 14.60 | 6.85 | 6.37 |
| All three savings | 3.80 | 4.25 | 1.53 | 1.30 |
| Deep water | 2.28 | 3.57 | 1.10 | 1.10 |
| Rider's box | 1.35 | 0.37 | 0.37 | 0.03 |
| Glow | 0.03 | 0.05 | -0.03 | 0.03 |
| Not built: every second line of the water's mesh, without the savings | 3.02 | 2.75 | 1.72 | 1.60 |

### The parts of 1b05df076 (d3db6830c, 2646 x 1718, ms saved)

| Taken away | Ride | Crest |
|---|---|---|
| The whole change | 3.15 | 5.97 |
| See-through and the wash's code, both | 3.15 | 5.98 |
| See-through and only the wash's early end of a pixel | 2.28 | 5.48 |
| Only the wash's code | 0.90 | 0.77 |
| Only the see-through | -1.43 | 3.00 |
| The bed that nobody sees | 0.42 | 1.12 |
| The foam's repair (its cost) | -0.23 | -0.30 |

So the two halves explain the whole change, and only together. Solid water that may still end a pixel early is dearer on the ride than see-through water. My guess: the card cannot drop hidden water before its shader has run. That is why the deep water is drawn solid, first and without the wash.

### Code or switches

One held picture at 2646 x 1718, ride / crest:

- The 10 December build: 9.8 / 6.8 ms (first window).
- Today's code (d3db6830c) with December's address: 13.98 / 13.75. With the water as before 1b05df076 as well: 10.63 / 7.68.
- Today's code with its own address: 15.45 / 14.60.

So the switches added since cost about 1.5 / 0.9 ms, the see-through water 3.4 / 6.1, and about 0.8 / 0.9 stays untraced. The first number comes from another window.

### The game running, with the surfer on the wave

Without the guard, each size once forwards and once back in one page:

| Size | Savings undone: pictures a second, sea | Savings in |
|---|---|---|
| 2646 x 1718 | 50.1 and 55.9, sea 0.21 and 0.19 | 60.0 and 60.0, sea 1.00 and 1.00 |
| 2250 x 1461 | 60.0 and 60.0, sea 0.70 and 0.94 | 60.1 and 60.0, sea 1.00 and 1.00 |
| 1911 x 1241 | 60.1 and 59.9, sea 1.00 and 1.00 | 60.0 and 59.9, sea 1.00 and 1.00 |

With the sea guard on, fresh pages, the size drawn most in the second stretch of 20 s that was read (`coord-sea.mjs`):

| Page | Drawn at | Sea |
|---|---|---|
| Owner's build, savings in, two pages | 2646 x 1718 | 0.997, 0.997 |
| Owner's build, savings undone, two pages | 1911 x 1241 | 1.003, 1.000 |
| New waves, light off, savings undone, two pages | 2249 x 1460 | 1.000, 1.000 |
| Old waves, light on, savings undone, two pages | 1624 x 1055 and 1911 x 1241 | 0.997, 0.981 |
| Old waves, light off, savings undone, two pages | 2249 x 1460 | 0.995, 1.000 |
| d3db6830c, two pages | 1911 x 1241 | 0.986, 1.000 |

So the big-wave light costs about one step of the guard, and the savings win back more than that. In the first stretch the pages with the savings drew mostly at 2646 x 1718 with the sea at 0.96.

### The sea's step

- With nothing drawn at all a step takes 13.2 and 13.3 ms of the 16.7 there are. That is the processor's work.
- When the card has time, the step hardly waits for it (`water` 0.6 ms, about the copying of the result alone). When the picture is too dear, it waits a lot: 64 and 69 ms a step at full size with the savings undone.
- In between, a few stretches wait about 3 ms for the card, with the savings in or not (sea seconds 447 to 487 of the run without the guard; one stretch of a page of the coordinator's, step 16.5 ms). Why is not known.
- **One run does not fit.** My first page of the window (01:26 UTC) read steps of 16.2 to 17.4 ms and a sea at 0.94 to 0.97 down to 1323 x 859, with the savings in and out. The same address at the same sea second took 13.4 to 13.6 ms in two later pages. The parts of the step were not recorded, so the cause is not known. Its sizes are not used here, and it was the only running look at a crest.

## The third window (24 December, 05:50 to 06:43 UTC, load 5.9 to 8.6)

**Three rides of another session ran beside these pages.** Compare within a table, not with the second window. The owner's build is 447e33803 with the savings; "faster sea" is the coordinator's trial of the next build, with a cheaper sea step on top.

### The crest with the game running (sea guard on, full size 2646 x 1718, 60 pictures a second in every row)

Two stretches of 20 s a page:

| Page | First stretch: drawn at, sea, step | Second stretch |
|---|---|---|
| Savings in, page 1 | 2249 x 1460, 1.000, 15.6 ms | 1381 x 897, 0.984, 16.4 ms |
| Savings in, page 2 | 2249 x 1460, 0.988, 16.4 ms | 1323 x 859, 0.978, 16.2 ms |
| Savings undone | 1911 x 1241, 0.989, 15.9 ms | 1323 x 859, 0.982, 16.6 ms |
| Savings and faster sea, page 1 | 2249 x 1460, 1.000, 9.1 ms | 2249 x 1460, 1.000, 9.2 ms |
| Savings and faster sea, page 2 | 2249 x 1460, 0.951, 9.2 ms | 2249 x 1460, 1.000, 9.3 ms |
| The same on the ride, page 1 | 2249 x 1460, 0.954, 8.4 ms | 2646 x 1718, 1.000, 9.4 ms |
| The same on the ride, page 2 | 2646 x 1718, 0.959, 8.8 ms | 2646 x 1718, 0.966, 10.3 ms |

- In the first three pages the step itself fills the time there is, and it hardly waits for the card (`water` 0.7 ms). A smaller picture can't help there, so the guard goes to its floor for nothing.
- With the faster sea the crest holds at 0.85, not at the full size: the guard tried the full size and went back ("held").

### Fewer lines in the water's mesh (held pictures, 2646 x 1718, ms saved)

| Left out | Ride (of 10.88 ms) | Broken wave (of 11.02 ms) |
|---|---|---|
| Three of four lines, all the water | 5.05 | 2.92 |
| Every second line, all the water | 3.72 | 2.23 |
| Every second line, coarse water only | 2.55 | 1.37 |
| Every second line, fine patch only | 1.13 | 0.90 |
| Nothing (noise) | -0.08 | 0.00 |

These arms change the picture. They say how much there is to win, not what can be had.

### Three smaller things

- **The water's two programs on a quieter machine.** With the savings, none of 3,783 pictures took longer than 20 ms (longest 16.8). Without them 30 of 4,032 did: 83.2 ms for the very first picture read, then 49.9 and 33.4 ms. The first forced change of program takes 109 ms with the savings, 90 of them on the processor, and 15 ms without; later ones 10 and 14 ms.
- **The cure of the texture-unit warnings (6081210b5) costs nothing:** 0.02 and -0.02 ms.
- **Ten changes of level leave the sea as fast** (1ba85452c, 1280 x 720): pace 1.001, step 8.5 ms, against 1.000 and 8.4 ms in a fresh page. Textures go from 48 to 91 and programs from 82 to 154, and stay there.

### Three questions

- **When does the 109 ms change of program happen in a real game?** Only when the level or the light is changed in the menu. There was none in a minute of play, in any page. So it is left as it is.
- **Why does the first stretch of a ride read 0.93 to 0.97 in every build?** Not shown. Reading the guard explains why a slow start lasts: it needs 2 s of a slow sea to step down and 10 s of a good one to step up again. Why the sea is slow at the start was not measured.
- **Does anything speak against the texture-unit cure as its own commit?** No, but not the whole of 6081210b5: it also holds a change of the foam's drawing order and one in the sea's own step. The cure is `rendererTextureUnits.ts`, its test and two lines in `main.ts`.

## The deep water the camera does not see (24 December)

In the third window a water mesh with fewer lines was much cheaper. Two steps came out of it, and a third on paper. The fourth window priced them.

### What the fourth window showed (24 December, 09:03 to 09:05 UTC, load 2.1 to 2.9)

447e33803 with the savings, 2646 x 1718, the sea held, 15 rounds in random order, ms a picture. Two equal pictures read at most 0.03 ms apart.

| Place | Deep rows left out | Bands in view | Every band drawn | The bands win | Wider lines too | They win more |
|---|---|---|---|---|---|---|
| Ride | 40 of 472 | 9.38 | 9.40 | 0.02, nothing | 8.37 | 1.00 |
| Close to a crest | 106 of 474 | 10.55 | 10.72 | 0.18 | 9.50 | 1.07 |
| Broken wave | 101 of 469 | 9.63 | 9.72 | 0.08 | 9.00 | 0.62 |
| Ride, the camera behind | 384 of 470 | 6.78 | 7.13 | 0.35 | 6.80 | -0.03, nothing |

- **The bands stay.** They are exact and win a little, most with the camera behind the surfer.
- **Water out of view is cheap: the far water's cost is not in working out its corners.** 384 rows win 0.35 ms, so all 470 would cost about 0.4. Fewer lines on the water that is in view win more than that. So what is dear is the many lines of the water in view. My guess: its many small triangles on the screen. Which part of the card's work it is was not measured.
- **The blocks across are closed.** The line was 1.3 ms with the camera behind; it is 0.35. At that price their 119 rows more would win about 0.1 ms on the ride, not 0.4.
- **The wider lines would win 0.6 to 1.1 ms and stay off for good,** because they change the picture.
- **What the choice costs the processor:** one look at the bands under 0.001 ms, once a pass; their new boxes 0.11 ms a snapshot, measured before the one walk below. The wider lines' choice takes up to 0.06 ms a picture.

### Only the bands in view (12992f932, no switch)

The coarse water is one mesh of 400 by 510 cells of 1 m. The card worked out all its corners, also behind the camera, and then threw those triangles away. Now its solid deep rows are drawn in bands of 16, and a band wholly outside the camera's view is not drawn.

- **Why no picture can change.** A band's box holds all its corners: its lowest and highest water, read from the array the card gets, each time it gets one, and half a metre more. Nothing else moves a corner of this mesh: the chop and the lenses are in the pixels, the skirt belongs to the fine patch. A test sets 300 random cameras in, over and under a sea of up to 12 m, in windows from narrow to six times as wide as high. No cell that could be seen is left out.
- **Which camera.** The bands are chosen once in every pass, just before the draw, for the camera that draws. The passes that draw the sea's mesh are the picture and the glow's, both from the view's own camera. The see-through pass, the mirror on wet sand and the seabed's light do not draw it, and the water casts no shadow.
- **What is left out depends on the game's camera.** The usual one, "front", stands on the beach side and looks out to sea, so nearly all the rows are in its view. Standing on the wave, in the moving pictures below and their second run (2646 x 1718):

| Game camera | Pictures | Deep rows left out, average | Middle picture |
|---|---|---|---|
| Front (the default) | 1,063 | 8 % | 1 % |
| Overview | 136 | 11 % | 11 % |
| Side | 202 | 32 % | 31 % |
| Behind | 211 | 84 % | 83 % |

- **So it wins little in the usual view** (0.02 to 0.18 ms), and 0.35 ms with the camera behind the surfer. Paddling out leaves out 36 %.
- **One walk for the deep rows and the bands' boxes.** Both were read from the same heights, one after the other; now one walk gives both. The same rows and boxes to the bit on 140 snapshots of seven saved seas (the Canyon twice at Big and once at Medium, and four other spots), each as the sea writes it and with the dry nodes filled at the shore's edge. On the Canyon a snapshot costs 0.26 ms instead of 0.38 to 0.40 (in Node, load about 13).
- **Not touched:** the fine patch, the shallow rows, the edge band and the far ocean. On the beach walk the solid deep rows are off, so nothing is won there.

**Held pictures** (447e33803 with the savings, 2646 x 1718): 0 of 4,545,828 pixels change at 16 of 16 views. They are the ride, a crest, two broken waves, paddling out, after a fall, a duck dive, the camera under, cut by, over and inside the water, and five views of crests and out to sea. The first four are from the final build, the other twelve from the build before the bands were chosen once a pass.

**Moving pictures.** Ten times ten seconds with the sea running, each picture right after one with the camera turned the other way round, so a band that came a picture late would show:

| Camera | Pictures | Different from every band drawn | Most pixels, largest step of 255 |
|---|---|---|---|
| Game camera, riding | 442 | 5 | 508, 1 |
| Game camera, riding, window 600 x 1718 | 254 | 0 | 0 |
| Game camera, riding, window 2646 x 600 | 294 | 0 | 0 |
| Game camera, falling | 383 | 0 | 0 |
| Game camera, key C every second | 388 | 2 | 8, 1 |
| Right round once a second, 1.5 m over the water | 393 | 3 | 3, 29 |
| Right round at the water, rolling | 395 | 5 | 22, 1 |
| Anywhere, window 600 x 1718 | 330 | 0 | 0 |
| Anywhere, window 2646 x 600 | 321 | 3 | 130, 2 |
| Anywhere, over and under water | 269 | 0 | 0 |

**The 18 pictures that differ do not come from this step, as far as the runs can show.**

- In the five of the ride every row was drawn, so nothing was left out, and still up to 508 pixels differ by one step.
- A second run drew each moment also with every band all the time. In the turning camera the same six of 308 pictures differ without the step as with it, with the same number of pixels (7 to 1,475) and the same largest step (3 to 38). So the first picture after a sharp turn keeps something of the one before; what it is was not looked for.
- In that run one more picture of 1,219 differs only with the step (11 pixels by one). There, too, every row was drawn.
- For the few pixels of the rolling camera, of key C and of the very wide window there is no such proof: the second run showed no case in the first two, and did not hold the third. They stay unexplained. A missing band would be thousands of pixels.

### Fewer lines far out (d1c27a95e, `?farLines=on`, off for good)

A band in view draws every second or fourth line where no point of its surface moves by more than a quarter of a pixel and there is no foam. So not a distance decides but what would be seen. The rims of a band keep every corner, so there are no cracks.

**It is off because the picture is not the same.** Pixels changed of 4,545,828, at three thresholds (each cell: by more than 2, by more than 8, largest step):

| View | 0.05 pixel | 0.25 pixel | 0.5 pixel |
|---|---|---|---|
| Ride | 0, 0, 0 | 0, 0, 0 | 8,059, 1,538, 62 |
| Crest | 0, 0, 0 | 0, 0, 0 | 0, 0, 0 |
| First broken wave | 0, 0, 0 | 0, 0, 0 | 0, 0, 0 |
| Second broken wave | 0, 0, 2 | 57, 0, 6 | 57, 0, 6 |
| Paddling out | 89, 3, 34 | 9,728, 508, 28 | 9,726, 508, 28 |
| A crest from in front | 0, 0, 0 | 0, 0, 0 | 15,635, 3,641, 54 |
| From 240 m above | 60, 1, 9 | 9,238, 4, 33 | 23,716, 21, 33 |

- Paddling out, the changed pixels lie in a strip along the horizon, where far crests stand against the sky. Many of the zeros only mean that a nearer wave hides the changed rows, as on the ride, where the camera looks out to sea and they are in its view.
- Ten seconds of moving pictures were not made for it: it had already failed on the held ones.
- With the switch on, a quarter of the bands is looked at anew in each picture, and at once a band the camera has come nearer to. In a bench on a busy machine (load about 60) that takes 0.12 to 0.2 ms, against 0.7 to 1.1 ms for all of them (load 43).

### Blocks across as well (closed on paper, not built)

**Closed by the fourth window:** the bands win 0.35 ms with the camera behind, and the line was 1.3. What follows is how it was judged and how it would have been built.

The front camera sees nearly every row, but only part of each. So a band could also be cut across, and a block wholly outside the view left out. Counted on 3,177 moving pictures (24 December, 08:19 to 08:27 UTC), the shape of the 2646 x 1718 window, the surfer near x -150. As a check, the same count with whole bands gave the game's own choice in every picture. Deep cells wholly outside the view, average / middle picture, %:

| Game camera | Bands of 16 rows (today) | Blocks 25 cells wide | 50 wide | 100 wide |
|---|---|---|---|---|
| Front, standing | 8 / 8 | 35 / 37 | 33 / 34 | 29 / 31 |
| Front, paddling out | 21 / 22 | 53 / 52 | 50 / 49 | 46 / 46 |
| Side, standing | 31 / 33 | 60 / 64 | 58 / 62 | 53 / 57 |
| Side, paddling out | 7 / 7 | 47 / 46 | 44 / 43 | 37 / 37 |
| Overview, standing | 12 / 12 | 66 / 66 | 63 / 63 | 61 / 61 |
| Overview, paddling out | 13 / 13 | 67 / 67 | 64 / 64 | 61 / 61 |
| Behind, standing | 79 / 82 | 95 / 96 | 93 / 95 | 93 / 95 |
| Behind, paddling out | 17 / 23 | 61 / 64 | 58 / 61 | 54 / 57 |

- The most pieces a picture needs: 31, 29 and 23 if the index goes band after band; 16, 8 and 4 if it goes strip after strip, from offshore in.
- **The line.** Standing with the front camera, blocks 50 wide leave out about 119 rows' worth more than the bands. To win 0.4 ms there, a deep row must cost at least 3.4 thousandths of a millisecond. The camera behind the surfer gives that price: it leaves out 384 of 469 rows, so the bands must win 1.3 ms or more there. This takes a row to cost the same wherever it lies.

**How it would be built**

1. Blocks of 16 rows by 50 cells: 8 strips, at most 8 pieces.
2. The deep mesh gets an index of its own, strip after strip, made once (about 4.8 MB). The see-through rest keeps today's.
3. One piece a strip, from its first to its last block in view. A gap between them would be drawn too, so nothing can be missing.
4. The end of the deep rows only shortens a strip's last piece, so the index is never uploaded again.
5. three's own groups, 8 of them. Not its multi-draw, which it keeps for `BatchedMesh`, with a program of its own.
6. The bands' lowest and highest water serve as they are: boxes of a block's own water leave out the same share within a point.
7. A look tests about 240 boxes instead of 30: by a guess about 0.01 ms, once a pass. What the 8 draws cost the processor is not known.
8. The triangles come in another order, so it needs the picture proof below.

**Where the new order could show.** From reading the code, not from a run:

- *At the see-through rest: nowhere by itself.* The rest begins on the shore side of the last deep row, not far out. It is drawn after all the solid water and held against the nearest solid depth, and the nearest depth is the same in any order. So at a strip's end the rest wins or loses exactly as today.
- *Inside the solid water, only where two of its triangles have the same depth at a pixel's sample*: then the later one gives the colour. Two triangles change places only if they lie in different strips and in different rows. Such a pair shares no edge, at most a corner on one of the 7 lines between strips.
- *So the places to look at* are the 7 lines where a crest's outline crosses them: there the front and the back of the crest meet at nearly the same depth. Far out most of all, as the depths get coarse (with 24 bits and the camera's near plane at 0.1 m, steps of 2 cm at 200 m). Seen through the rest, such a pixel could also show in the first see-through rows.
- *The proof*: both orders with every block drawn, then with blocks left out, at the held views (the front camera, crests from in front, out to sea with the far lens) and in the moving cameras. Pixels within 2 of the 7 lines and of the row where the rest begins are counted apart from all others.

### Where the next search for milliseconds starts

The build that is lined up after the next one is 44774adfe (24 December, local, not in the owner's game yet).

**In it, from this round:**

- the glow only where the foam leaves some, the rider's layer only in his box, the deep water solid and first
- the seabed that nobody sees left out, and the foam drawn after the water (the yellow band)
- the pool's shade with names of its own, so that Low and back to High draws again
- three's texture warning compared with the right limit
- only the bands in view, and the one walk for rows and boxes

**In it, from other rounds:** the cheaper step of the sea, and the repairs of the big-wave light.

**Not in it:**

- the wider lines: a switch on this branch only, off for good
- the blocks across: closed, never built
- the wash worked out only in shallow water: no gain measured
- `farWater=band`: in the code but off, declined by the owner

**Still open:**

- The water's shading is about four fifths of a picture (first window, before the savings). A large saving has to come from there or from the water in view, not from water out of view.
- At a breaking crest the full size was not reached in the third window, also with the faster sea: the guard held 2249 x 1460, one step below.
- One program for both water meshes would end the long picture after a change of level (109 ms). It changes the picture a little, so it needs the owner's word.

## What the first window showed (23 December, 21:48 to 22:06 UTC, every other program of ours paused)

### 1. It is the game, not the way it was measured

December's own survey, unchanged, on both builds on one machine: Ride, 2611 x 1422, 60 s (40 s without the guard). Load is the one-minute figure at the start and end of the run.

| Run | Load | Guard | Drawn at | GPU, middle / slow end | Sea's pace |
|---|---|---|---|---|---|
| 10 Dec, first | 4.0 to 4.4 | on | 2611 x 1422 | 9.1 / 10.4 ms | 1.00 |
| Today, first | 4.4 to 4.2 | on | 2611 x 1422 | 13.0 / 13.9 ms | 0.99 |
| Today, second | 6.0 to 13.0 | on | 2219 x 1209 (shrunk) | 10.6 / 13.7 ms | 0.99 |
| 10 Dec, second | 13.0 to 7.0 | on | 2611 x 1422 | 9.0 / 11.0 ms | 1.00 |
| Today | 7.0 to 5.5 | off | 2611 x 1422 | 12.3 / 14.6 ms | 0.97 |
| 10 Dec | 5.5 to 5.6 | off | 2611 x 1422 | 8.6 / 9.7 ms | 1.00 |

All pictures came at 60 a second. Something raised the load during the second pair, and I do not know what; today's build was shrunk there and December's was not.

One held picture at the owner's 2646 x 1718, each build with its own address:

| Place | 10 Dec | Today |
|---|---|---|
| Ride | 9.8 ms | 16.6 and 16.9 ms (two runs) |
| Crest at 8 m | 6.8 ms | 15.9 ms |
| Ride, 1280 x 720 | 4.7 ms | 7.3 ms (8.0 in a run under load 10) |
| Crest, 1280 x 720 | 3.2 ms | 6.8 ms |

The two addresses differ in about 25 switches, the straight wave among them. So this compares the two games as they were played. It does not yet separate the code from the switches.

### 2. Which change

Taking the water back to how it was before 1b05df076 (13 December: see-through, with the beach's wash) saves, at 2646 x 1718:

- **Ride:** 3.2 ms (9 of 9 rounds) and 3.4 ms (7 of 7), about half of the gap.
- **Crest:** 6.3 ms (7 of 7), about two thirds of the gap.

It saves less at smaller sizes: 2.6 ms at 2250 x 1461, 1.2 to 1.4 ms at 1280 x 720 on the ride.

**Which part of that change costs was not known here** (the second window settled it, see above). Each part alone did not explain it:

- The wash's code taken out, the water still see-through: 0.25 and 0.4 ms on the ride, -0.15 at the crest. That is inside the noise.
- The water opaque, the wash's code still in: 2.7 ms saved at the crest, but 1.9 to 2.3 ms DEARER on the ride.
- Not tried: the wash's code out together with its look-up of the seabed, and both parts out in turn.

The rest of the gap, about 3.5 ms on the ride and 2.8 at the crest, was not traced here.

### 3. The sea's step

The middle step was 11.3 and 12.0 ms (December, guard on), 16.5 (December, guard off), and 16.3 to 16.5 in all three of today's runs. December's build shows both values, and 16.5 is close to one picture at 60 a second, so the number seems to include waiting for the picture. It does not show that the sea's own work grew.

### 4. What one picture is made of (today, 2646 x 1718, 7 rounds)

How far two equal pictures read apart in this list: up to about 0.6 ms, and single lines stray to about 1.2. Lines below 1 ms are not findings. With 64 lines, a few will look like a gain by chance.

| Taken away | Ride | Crest |
|---|---|---|
| All of the water's shading (one flat colour) | 13.2 | 12.4 |
| Water as before 1b05df076 | 3.4 | 6.3 |
| The rider seen through the water (`seeThrough`) | 2.6 | 2.4 |
| The glow in the water (cut from the program) | 1.8 | 1.5 |
| The seabed mesh | 1.0 | 1.1 |
| Whole picture | 16.9 | 15.9 |

Declined, so not a saving: the switch `farWater` set to `band` (1.5 and 1.5 ms). The owner chose on 12 December to leave it off.

The lines overlap and must not be added up. The water's shading is about four fifths of the picture. No single body, board, spray or foam mesh stood out of the noise.

### 5. Full size on the owner's screen

The same page let go, without the guard: at 2646 x 1718 the sea ran at 0.17 to 0.21 with 46 to 52 pictures a second; at 1911 x 1241 it ran at 1.00 with 60. With the water as before it was better in each of the four neighbouring pairs (0.84, 0.53, 0.30, 0.23), but that number fell all through the run while the load was up, so its size is not a result.

## Facts from trial runs on a busy machine (pictures only, no times)

- One held picture draws in four passes: the caustics (512 x 512), the rider under water twice (half size, 4 samples), and the scene straight into the canvas. The glow is off on High.
- The same held picture drawn twice is the same in every pixel, so a comparison of two versions can be exact.
- **The bed that nobody sees.** (Its gain: ride 0.07 and 0.45 ms, inside the noise; crest 1.45 ms, 7 of 7 rounds, one run.) With `bedFade` nothing of the caustics and the bed's detail is left below 1.25 m, yet both are worked out there. Left out: 0 of 4,545,828 pixels change on the ride at 2646 x 1718.
- **A yellow band along the foam: a fault in the game, repaired on this branch.** The ride's water has been a see-through mesh since 1b05df076 (13 December). The roller's raised foam is see-through too and had the same draw order (-1), so three drew the one whose origin is farther from the camera first. Where that was the foam, its soft edge lay over the sand instead of the water.
  - In the untouched game, player's camera, ten moments between 282 and 312 s: the band was there at one (295.6 s, the surfer down in the white near the beach), and that was the only one where the foam came before the fine water around the camera.
  - The foam now draws after the water (-0.5). At the same moment the band is gone: `yellow-edge-before.jpg`, `yellow-edge-after.jpg`. The surfer lies a little differently, because the two pages did not run in the same steps.
  - It is worse from other places. On the two held pictures of this report (a fixed camera, not the player's) broad bands lie under and beside the broken foam. There the new order changes 75,224 pixels of 921,600 by more than one step of 255 on the ride and 28,327 at the crest (1280 x 720, build d3db6830c, the order switched in the running page): `yellow-ride-before.jpg`, `yellow-ride-after.jpg`, `yellow-crest-before.jpg`, `yellow-crest-after.jpg`. So how often it shows depends on where the camera stands. How often it shows in play has not been counted.
  - The same fault lies on the beach. Walking into the water at the Canyon (Big, sunset, the game's own camera), a strip of bare sand with straight edges covers the shallow water. Switched in the running page it is there with the old order, gone with the new, and back with the old: `yellow-beach-before.jpg`, `yellow-beach-after.jpg`.
  - It changes the picture only where the order was wrong. Its cost: -0.4 and -0.55 ms on the ride and -0.3 at the crest, so perhaps a little dearer, inside the noise.
- **The wash in deep water.** From 0.38 m down nothing of the beach's wash is left. Worked out only above that: 0 of 921,600 pixels change at both places at 1280 x 720. Its gain: none measured (0.03 and -0.05 ms on the ride, -0.1 at the crest), so it was tried and left out: this branch does not have it.

## The three savings on this branch, and what they do to the picture

Their gain is in the second window's tables. Each was compared with itself undone, on a sea that stands still, at 1280 x 720 and 2646 x 1718, in the owner's build 447e33803 with the reef's straight waves.

- **The glow only where the foam leaves some** (39dd67317): 0 pixels change at every place.
- **The rider's layer drawn only in the box he fills** (7e834e9b4): 0 pixels in six of eight comparisons with the light on; on the ride 37 of 4,545,828 (and 1 of 921,600), by one step of 255. In the build before it (d3db6830c) at most 55, by one step.
- **The deep water solid and first** (dde3f47d9 for the coarse water, 14cea4d0c for the fine water round the camera, f2a0309eb the repair below). It needs the foam's repair 37e3d83fa. With the big-wave light on, at the ride, the crest and two broken waves: at 2646 x 1718 at most 104 of 4,545,828 pixels change, up to 15 of them by more than one step (the largest by 18); at 1280 x 720 at most 29 of 921,600, up to 3 by more than one step (the largest by 43). At the crest at 1280 x 720, first void because the sea still moved, the second run changes 2 pixels by one step. With the light off, the same places and sizes: at 2646 x 1718 at most 58 pixels change, up to 6 by more than one step (the largest by 24); at 1280 x 720 at most 30, up to 4 by more than one step (the largest by 6). Those 4 come from the rider's box on the ride, the others from the deep water. The other moments of the game are in the table below.

**Other moments of the game** (447e33803 with the savings, a held sea, 2646 x 1718 = 4,545,828 pixels, all savings undone against all in):

| Moment | Pixels changed | By more than one step | Largest, of 255 |
|---|---|---|---|
| Paddling out | 69 and 28 | 14 and 5 | 17 and 5 |
| Lying still on the board | 51 | 2 | 38 |
| Sitting (the pose set by hand) | 213 | 17 | 29 |
| After a fall | 64 | 1 | 10 |
| After a fall, far out (z -400 m) | 229 | 21 | 44 |
| Swimming, the board on its leash | 55 | 8 | 34 |
| Duck dive | 39 | 11 | 52 |
| Camera under water, cut by it, just over it, inside the face (placed by hand) | 1, 11, 16, 5 | 0 | 1 |
| From 240 m above | 446 | 159 | 9 |
| Walking on the beach, two places | 0 | 0 | 0 |
| Medium | 53 | 10 | 29 |
| Ultra | 31 | 15 | 42 |
| Low | 57 | 0 | 1 |
| Light off: paddling out | 80 | 2 | 23 |
| Light off: after a fall, far out | 115 | 9 | 37 |
| Light off: swimming | 133 | 0 | 1 |

- On the beach and on Low the deep mesh is not made at all.
- The game's own camera never went under water in the duck dives; those pictures come from a camera placed there.
- On Big the surfer never sits up by himself: he drifts faster than the game allows for sitting. So the pose was set.
- **Where the larger steps lie.** From above, 139 of the 159 lie on one straight line, the seam between the deep rows and the rest, where the two meshes do not share every corner point. The other 20 come from the rider's box. In the other moments their place was not looked up. Sharing the corner points along the seam would be a small later piece.
- Changing the level over a held sea (High to Medium, Medium to High, High to Ultra, Ultra to High), the first picture after the change differs from the picture with the savings undone in at most 3 pixels by one step. So the deep water follows at once.

With the big-wave light on (High and Ultra, the owner's game since 23:57 UTC on 23 December) the glow is not drawn, and the seabed that nobody sees is already left out. So the first saving above and the seabed's help only a player who turns that light off or plays below High.

**Why the deep water needed a repair.** At the first places it matched the old picture to within 52 pixels. At broken waves it did not: up to 203,728 of 4,545,828 pixels changed, most by one step, a few by up to 34. The coarse water and the fine water share one material, and three makes two programs for it: one for a mesh with normals and one for a mesh without. Both meshes draw with whichever was made or fetched last. The deep rows always took the first. With the water's own material on the deep rows the difference was 0, so it was neither the cut nor the order. They now take the program the water has.

**The game itself has these two pictures of the same water,** with the savings and without them:

- The two differ in about 275,000 of 4,545,828 pixels on one held ride, 37,000 of them by more than one step. The larger steps are the outline of the surfer's shadow and thin lines along the far crests: one program looks up the shadow 2 cm along the water's normal, the other does not.
- **It never changes in play.** Three pages of one minute of the sea each (a ride, falls, three duck dives; 9,631 and 4,906 pictures with the savings, 12,949 without) show no change of program. A page starts with the program without normals.
- It changes when the graphics level or the big-wave light is switched, and then stays. The deep water had the same program as the rest in the first picture after each of six switches.
- The first change in a page takes one long picture with the savings: 132 and 182 ms, of which 112 and 173 ms are the processor making the deep water's two programs (busy machine). Without the savings it was 35 ms. Later changes take no longer than any other picture. On a quieter machine: 109 ms with the savings, 15 ms without (third window).
- In the comparisons above, "glow undone" alone changed up to 350,000 pixels the first time it was used in a page and none later. That was this change of program, not the glow: the arm makes the water's program anew, and with the light on the glow is not in it at all.

One program for both meshes would end it. That changes the picture a little for every player, so it is left as it is.

**An older fault, seen on the way and not repaired here.** At the end of a breaking wave a pale, half see-through patch with straight edges can lie in front of the foam's foot (sea second 336.79). It is the same with the foam in its old order and the savings undone, so it comes from neither. It goes when the churn clouds are hidden (`canyonWhitewater.ts`). The cause: a cloud is a flat picture that stands across the water's surface. Its lower half lies under the water, so the water cuts it straight through its middle, where it is thickest. A fade above the cut (over a quarter and over half of the cloud's height, tried in the running page) makes the patch weaker but does not remove it, so a missing fade is not the whole cure. Nothing was changed: the new foam is meant to take the place of these clouds on the Canyon.

**A thin dark line far out, not looked into.** With the surfer 400 m offshore (z -400 m) a thin dark line crosses the whole sea a little under the horizon, with the savings and without. It does not show in the pictures from the line-up on Medium and Big.

## What proves the seabed saving

The pixels were compared with the change made in the running page, on a sea that stands still. The built game's water program was then compared with the program before, word for word: only the tested lines differ (that build also had the wash's lines, since left out). The two changes on this branch touch drawing files only; no file of the sea or of the ride is changed. No ride was run to check that.
