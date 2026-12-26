# What the live foam costs, and what the game costs without it

Claude Opus 5.6, 23 December 2026, 20:09 to 20:38 UTC. Canyon, Big, seed 4, High, midday, the owner's full address, the laptop
on its charger with nothing else running, headless Chrome with the picture rate locked to the screen's 60. Build 50c770f19.
"Off" is the same address without `foamEngine=on`; "thick" is the engine as it is by default.

**Which waves these are.** Every table made with the tools here, the quiet window of 24 December at 01:53 UTC too, was measured on the
address of 23 December, 13:33 (`bench/address.txt` as it was then): the older Canyon line (`canyonLine=straight`), without the big-wave light
(`waterMood=bold`). The owner's game has had the new straight waves (`canyonLine=reef`) and that light since 23:57 UTC on 23 December, so
the window's numbers are not that game's. On the new waves these tools have measured only the crest close by, below. The coordinator's
table at the owner's size was not made with this file. Since 24 December, 07:20 UTC, the address is the present one, and every result
says which waves and light it was taken on.

Two places, the same seconds of the same sea in every page: **the ride** (sea 284 to 311 s, the game's own camera behind the
surfer) and **8 m** (315 to 339 s, a camera 8 m before the broken crest). About 90,000 pieces are alive in both.

"Graphics" is the time a picture's work takes on the graphics card, by its own timer. "Sea step" is the time from handing a step
of the sea in until its answer is back, waiting included: it is not pure work on the card.

## The limit: 1280 x 720, two rounds

The aim is +2.0 ms in the middle and +3.0 at the 95th percentile. Graphics ms, first round / second round:

| Place | | Off | Thick | More | |
| --- | --- | --- | --- | --- | --- |
| Ride | middle | 9.8 / 9.1 | 13.2 / 13.8 | +3.3 / +4.7 | missed |
| Ride | 95th | 12.2 / 11.3 | 17.5 / 18.4 | +5.3 / +7.1 | missed |
| 8 m | middle | 11.0 / 10.6 | 12.5 / 12.8 | +1.4 / +2.2 | met on average |
| 8 m | 95th | 15.6 / 14.1 | 16.5 / 16.1 | +0.9 / +2.0 | met |

60 pictures a second everywhere, no late picture, the sea at full speed. A sea step takes 13.1 to 13.7 ms off and 13.5 to 14.4
thick (95th percentile 14.2 to 15.0 and 15.1 to 15.6).

The same evening before the savings (1d8d56886) it was +8.2 ms on the ride and +7.2 at 8 m in the middle; with the movement
and the corners cheaper (231db1499) +3.8 at both, two rounds each; the third saving, hidden pieces thrown away before they are
worked out, helped at 8 m and not on the ride.

## The owner's size with the sea guard: 1512 x 982 at density 2, two rounds

High draws 2646 x 1718 there; the guard (`seaGuard=on`) makes that smaller until the sea keeps up.

| Page | Part | Scale, start to end | Sea | Sea step, middle / 95th | Graphics, middle / 95th | Late pictures |
| --- | --- | --- | --- | --- | --- | --- |
| Off, 1st | ride | 0.85 to 0.72 | 0.99 | 13.6 / 20.2 | 13.7 / 24.8 | 0 |
| | 8 m | 0.72 to 0.61 | 0.98 | 14.0 / 22.9 | 15.5 / 22.9 | 0 |
| Thick, 1st | ride | 0.85 to 0.61 | 0.93 | 14.0 / 31.3 | 17.1 / 20.8 | 0.06 % |
| | 8 m | 0.61 to 0.61 | 1.00 | 14.1 / 15.6 | 14.6 / 18.4 | 0 |
| Thick, 2nd | ride | 0.72 to 0.52 | 0.95 | 13.7 / 24.1 | 17.2 / 26.7 | 0.3 % |
| | 8 m | 0.52 to 0.52 | 1.00 | 14.0 / 15.1 | 13.0 / 17.6 | 0 |
| Off, 2nd | ride | 0.85 to 0.72 | 0.94 | 13.1 / 24.4 | 13.8 / 17.2 | 0.06 % |
| | 8 m | 0.72 to 0.52 | 0.94 | 13.7 / 20.6 | 13.7 / 17.7 | 0.5 % |

59.7 to 60 pictures a second in every page. Off and thick end at the same scales, 0.61 once and 0.52 once; with the engine the guard gets
there on the ride, without it at 8 m. Each page was started twice, because the tool took the slow sea at the start for a disturbance;
the table has the second starts.

## The owner's size without the guard, one round

| | Pictures a second | Sea | Sea step, middle / 95th | Graphics, middle / 95th | Late pictures |
| --- | --- | --- | --- | --- | --- |
| Off, ride | 56 | 0.22 | 75 / 87 | 17.2 / 18.8 | 7.5 % |
| Off, 8 m | 44 | 0.17 | 93 / 119 | 20.1 / 25.4 | 37 % |
| Thick, ride (from the log only: the page was stopped after it) | 52 | 0.23 | 74 / 89 | 18.6 / 24.7 | 15 % |
| Thick, 8 m | not measured | | | | |

- Today's game without the engine does not keep the sea going at this size. On 10 December it was noted at 1.00; whether that was
  measured in the same way has not been checked.
- This is not the engine's price: at a fifth of the sea's speed the movement runs in about every fifth picture.
- From 1280 x 720 to this size a picture costs about 2.1 to 2.6 ms more for each million pixels, and about 7.5 to 8.4 ms whatever
  its size. That is worked out from two sizes only, and the timer may hold a share of the sea's own time.

## What the ride pays for: 1280 x 720, the sea running

One page, the engine as it is and with one thing left out, changed every half second at random; each block against its neighbours.
The middle of the comparisons, and the range it lies in with 95 % likelihood (drawn anew 2,000 times from the same comparisons).

| Left out | ms saved | Range | Comparisons |
| --- | --- | --- | --- |
| The movement | 3.1 | 2.4 to 3.4 | 14 |
| The pieces' corners | 1.1 | 0.4 to 1.2 | 13 |
| The pieces' pixels | 0.4 | -0.1 to 0.5 | 13 |
| All three | 4.2 | 3.0 to 4.9 | 13 |

A second page, without the pieces drawn, left out one part of the movement at a time, 23 to 24 comparisons each:

| Part | ms saved | Range |
| --- | --- | --- |
| Moving the pieces (`move`) | 1.3 | 0.9 to 2.3 |
| Counting them into the pile (`count`) | 0.9 | -0.2 to 1.6 |
| Smoothing the pile and its push (`pile`, `smooth`, `push`) | 0.4 | 0.1 to 1.1 |
| The water's rise (`water`) | 0.2 | -0.4 to 0.6 |
| The map of the fronts (`face`, `map`) | -0.5 | -0.9 to 0.0 |

With the sea held still, on the same quiet machine an hour before, one step of the movement cost 0.93 ms back to back, 0.94 after a
rest of 14 ms, and 1.3 ms in pictures at 60 a second. So the card's clock is not what makes it dear.

**What the split does not show**

- **Why the movement costs two to three times as much with the sea running.** The sea is worked out on the same card, and the timer
  may count its time as the foam's. That fits, but it is a guess. Off against thick with the picture rate not limited will tell.
- The single passes to better than about one millisecond: they scatter too much, one comes out below nothing, and together they make
  2.3 of the 3.1.
- Anything but the ride, on one page each, once.
- The processor's share: 0.9 ms a picture on the ride and 1.2 at 8 m in the page's own thread, on top of the above.
- Another card, another browser, a warm or an unplugged laptop. Where `EXT_conservative_depth` is missing, the hidden pieces are
  worked out as before, and the drawing costs what it did on 231db1499.

## The look since then (24 December): what it adds, and what of that is measured

All of this is only there with `foamEngine=on`.

| What | On what | Price |
| --- | --- | --- |
| The white under the pieces (`foamUnder.ts`) opens over 2.4 s behind a crest where it was cut off after 1.1 s | the processor, once a step of the sea | measured in the game on a full machine, ms a step, middle and 95th. The sea's seconds up to 321, five runs of 2814 to 3712 steps: before 0.5 to 0.7 and 0.6 to 1.0, now 0.7 to 1.0 and 1.0 to 1.5. Seconds 321 to 334, with more broken crests, three runs of about 780 steps: before 0.9 to 1.0 and 1.1 to 1.2, now 1.4 to 1.5 and 1.6 to 1.8. So 0.2 to 0.3 ms more a step, and 0.4 to 0.5 where more is broken |
| Where it raises the air for the lace, the plume's depth comes down for the water's glow, at the nodes beside too (`FoamUnder.keepGlow`) | the processor, the page's main thread, once a step of the sea | **0.07 ms** a step more for the whole of `write`: in the running game, both versions doing the same work in each step, on a full machine, the mean of 2,008 steps 1.08 ms against 1.01 (standard error 0.002; 0.07 in the first half and in the second). The pass by itself takes 0.12; the rest of `write` got faster. In Node 0.04 ms more (five moments, turn about, the mean of the lower nine tenths: 1.01 against 0.97) |
| The flat foam's net is read at two sizes where a pixel is long: up to four reads in place of two (`foamLace.ts`) | the card, over all the water in the picture | 0.12 ms a picture, sea held; within the scatter |
| What stands clear over the pile is drawn as flecks (`FoamPieces.ts`) | the card, the pieces' corners | 0.1 ms a picture, sea held; within the scatter |
| The net's cells say what foam is old, in place of the air alone | the card, a few sums more a pixel | **not measured** |
| The flat foam's own light on the pieces, and the bright thin edge (10af4b307, newer than the window below; softer since e4712897a) | the card, a few sums more a corner and a pixel, no further texture reads | **not measured** |

Two tries to win the processor's time back: only the nodes of the slanted strip are visited, not those of the box round it (the same to
the bit), and the sums behind 1.1 s are left out. Beside each other on a bench of 60 random seas the strip takes 1.66 ms and the
box 1.81; in the game the two versions were never run beside each other, and the price against the old, shorter strip stayed at 0.2 to
0.5 ms. Kept, because it costs nothing.

`live.mjs rate` counts pictures and steps of the sea with the card full, in place of timing them: a half second is so many pictures at
their price and so many steps at theirs. It has an arm of its own for the flecks (`bare`), for the net at its own size only (`single`), for
the pieces drawn but not moved (`still`) and for none (`undrawn`). `live-rate.py` reads it.

### A quiet window, 24 December 2026, 01:53 to 02:01 UTC, build 88ab099fc, one round

Against the limit, 1280 x 720, 60 pictures a second, no late picture, the sea at full speed, about 89,000 and 97,000 pieces. Graphics ms:

| Place | | Off | Thick | More | |
| --- | --- | --- | --- | --- | --- |
| Ride | middle / 95th | 9.1 / 10.9 | 13.0 / 16.1 | +3.9 / +5.2 | missed |
| 8 m | middle / 95th | 10.4 / 12.1 | 12.7 / 16.3 | +2.3 / +4.2 | missed |

The page's own thread takes 1.2 ms a picture more on the ride and 1.6 at 8 m (0.9 and 1.2 on 23 December). One round: at 8 m the new look
can't be told from the scatter between two rounds.

Pictures counted with the card full, the sea held, 5 to 6 blocks of half a second each (29 without the engine), ms a picture:

| | Middle | Lowest to highest |
| --- | --- | --- |
| Without the engine | 7.63 | 7.59 to 7.68 |
| With it, not drawn, not moved | 7.64 | 6.63 to 7.70 |
| Drawn | 8.33 | 8.05 to 8.74 |
| Drawn, without the flecks | 8.23 | 8.15 to 8.54 |
| Drawn, the net at its own size only | 8.21 | 8.07 to 8.46 |
| Drawn, and one step of the movement each picture | 8.71 | 8.41 to 9.26 |

So the drawing is 0.7 ms and a step of the movement 0.4. With the sea running the same two are 3.9 on the ride: why is still open. The
same count with the sea running was to tell, but with the card full the sea ran at 6 % of its pace, and its numbers are of no use.

### The whole build at the owner's size, 24 December 2026, the window that ended at 06:43 UTC

Measured by the coordinator, not with the tools here, on a trial build that joins the savings, the faster sea, the new light (10af4b307)
and the blunter front. High, Big, full picture 2646 x 1718, the guard on, **with three rides running beside it**, so not a quiet machine.
Two passes. The size is the one the guard settled on, the sea its share of full speed:

| | Foam off | Foam on |
| --- | --- | --- |
| Ride, size | 2646 x 1718, twice | 2249 x 1460, twice |
| Ride, sea | 0.955 and 0.998 | 0.929 and 0.992 |
| Breaking crest, size | 2249 x 1460, twice | 1911 x 1241, then 1624 x 1055 |
| Breaking crest, sea | 1.000, twice | 0.952 and 0.959 |

On the ride the foam costs one step of sharpness, which is the limit set for this size. At a breaking crest it costs one to two steps, and
the sea runs 4 to 5 % slow. The softer light (e4712897a) is newer than these numbers; whether the torn foot of the pieces (f82b49658) is
in them is not noted. What the drawing costs at a crest close by is the next part.

### A crest 5 m away, 24 December 2026: the drawing's price is closed

New straight waves, big-wave light, 2646 x 1718, no guard, the sea held still at a crest that has just broken (sea second 318) and at a
tall one (346), x = 104. Foam covers half the picture; 94,000 to 95,000 pieces live. Measured in two ways, and they do not agree:

- **The scene alone:** the scene is drawn ten times in a row by itself and waited for, 15 rounds, a quiet machine (load 2 to 3).
- **The page's own pictures:** the game draws as it always does, half a second of one version, half a second of today's, and so on; 14 to
  15 half seconds each, load 9 and 20.

Against today, ms, first crest / second crest:

| | The scene alone | The page's own pictures | Foam pixels off by more than 5 % |
| --- | --- | --- | --- |
| Box round each piece, light read where the whole square's corners are | -1.00 / -1.11 | **+0.16 / +0.17** | 0.1 to 0.2 % |
| Box, light read at its own corners | -1.07 / -1.18 | not measured | 5 % |
| Outline with six corners, light as the first | -0.98 / -1.10 | not measured | 1.6 % |
| Second sheet read only where there is foam | +0.17 / +0.19 | not measured | 0 |
| The sky's light worked out once | not measured | -0.04 / -0.04 | 0 |
| Box, and the sky once | not measured | +0.11 / +0.09 | 0.1 to 0.2 % |
| The light's sums left out (no usable picture) | -2.66 / -2.82 | not measured | over 90 % |
| No pieces | +4.44 / +4.09 | **-1.02 / -1.20** | |
| Pieces also moved, one step a picture | not measured | **+1.73 / +1.66** | |

The scatter in the page's own pictures is 0.03 to 0.09 ms to either side (95 %).

**Only the page's own pictures count.** The guard answers to them, and the scene alone showed a millisecond for the box that is not
there. Why it does is not known.

**"No pieces" is not the same scene less the pieces:** without them the costly water they hide has to be drawn, so neither number is the
pieces' own price, and the two must not be added to anything.

What follows:

- **All pieces together cost 1.0 to 1.2 ms a picture here, their movement 1.7 ms a step.** What was looked for in the drawing is done.
- **Closed, not built:** the box (it costs 0.16 ms, probably its three reads of the light a corner in place of one), the outline (no faster than the box
  even in the scene alone), the later read of the second sheet (slower), the sky once (0.04 ms is scatter, and it would need a pass of its own).
- **Hidden pieces can't be left out:** even those under 20 cm of loose foam on the eye's way change 63 to 82 % of the foam's pixels by
  more than 12 %.
- **Four fifths of what is drawn is the empty rim of the squares:** 95 to 104 squares lie over each other in a pixel with foam, 18 to 20 of
  them are foam there. In boxes it is 56 to 61, in outlines 44 to 49. In the page's own pictures that is worth nothing.

## On the Wave Pool's Peeling tube (26 December): the savings

Big, 2646 x 1718 on High, the first ride's hands, held at 26.0 and 28.2 s of the sea's clock. **By the clock:** from a card with nothing
to do to a card with nothing to do, many short readings by turns, the lowest tenth and quarter of them, on a busy machine (load 11 to 18).

**The card's timer (`EXT_disjoint_timer_query_webgl2`) adds up work that overlaps. It must not be used for a total, nor for
`?foamPile=two`:** on the Canyon it said that switch costs 8 to 9 ms, while the clock says it saves. It called one step of the tube's foam 3.2 to 3.9 ms; by the clock it is 1.4 to 1.9.

| What | Saved, ms a picture | The picture |
| --- | --- | --- |
| Only the tiles of the water that the eye can see (`waterTiles.ts`) | light and foam 0.95 to 1.25; the light alone 0.75 to 1.0 | the same to the bit, from the front and under water |
| `?foamPile=two` in the tube (off by default) | about 0.5 to 0.95, one short reading at 28.3 s; to be read on a quiet machine | see below |
| A cheaper count of the pieces (its layer weighed once a cell) | 0.3 to 0.6 a step; with `?foamPile=two`, which counts every second step, at most half of it | not built: under the 0.4 asked for |
| A table of the wave for the pieces; pieces nobody sees left out; one water pass for the whole pool | 0.3 at most, each by the timer | not built |

**`?foamPile=two` in the tube, the look:** 120 pictures in a row (27.3 to 29.3 s) from the front, the lip and the shoulder, two starts of
today's foam 30 steps apart against two of the switch. Stirring as above, today's = 1, only where the pictures of two runs differ:

| | Today against today | With the switch |
| --- | --- | --- |
| Front: middle, worst tenth | 1.00 to 1.01, 0.99 to 1.01 | 1.06 to 1.08, 1.06 to 1.09 |
| Lip | 0.99 to 1.02, 0.96 to 1.01 | 0.98 to 1.01, 0.95 to 1.02 |
| Shoulder | 0.99 to 1.02, 0.99 to 1.00 | 0.99 to 1.03, 0.98 to 1.02 |

The line of 1.10 holds, in the front view only just (there only the same starts are compared: the game's camera differs a little between two). Start by start the foam is as bright as today's within 0.6 of 255,
and changes over six pictures by as much within 2 %.
The view from inside the tube says nothing about this: it shows no pieces before it goes under water.

## The files

- `bench/live-results.json`: every page and part of the first two tables and of the two measurements before them, without the lists
  picture by picture; and the crest 5 m away, both ways.
- `bench/live.mjs` runs it, `bench/live.py`, `bench/live-split.py` and `bench/live-rate.py` read it. The limit: `AGAIN=2 PARTS=ride,close node live.mjs run
  off,thick 2 <name>`; the owner's size: `OWNER=1` before it, and `GUARD=off` for the guard; the split: `PARTS=ride node live.mjs
  split thick 1 <name>`, `PASSES=1` for the single passes.
- The crest 5 m away: `python3 live-boxes.py live-boxes.json`, then `SIZE=owner VERSIONS=1 BOXES=<that file, whole path> AT=fresh,full node live.mjs
  price thick 1 <name>` for the scene alone; with `FRAMES=75 ONLY="box same,sky once,box and sky"` before it the page's own pictures.
  `node live.mjs discover` and `live-plan.py` find the crests again when the waves change.
- The raw lists (`live-limit2`, `live-own2`, `live-ownfree2`, `live-splitquiet`, `live-passesquiet`, up to 0.5 MB each) are not in the
  repository. `live-ownfree2.json` holds "off" only; the thick ride stands in `ownfree2.log`.

## The next try, for the movement's file

**Built on 25 December as `?foamPile=two`, off; its price held its last line on 26 December.** It counts in one step of the foam and sums, smooths and pushes in the next.
Against the plan below it draws the fronts' map new in every step, counts each piece where it will be half way through the steps that read it, and moves
the smoothed pile and the rows on by the foam's own speed; so nothing has to be kept twice but the map the count stands on.

- **Without the switch** the pictures are the same to the byte (12 of 12), and every foam test passes.
- **How the look is measured:** pictures in a row at a crest, |f(t-1) - 2 f(t) + f(t+1)| of the brightness, today's = 1, at most 1.10 allowed at every place, in the
  middle and in the worst tenth. Two runs of today's foam, one started 30 steps later, against two of the switch: four pairings.
- **As first built it failed** at a crest 8 m away (first stretch, 120 pictures): the pile stirred more.
- **The cause, measured:** with a push worked out new in every step and only the smoothed pile as late as with the switch, all ten values were back at
  0.96 to 1.06. The push that comes late is the cause.
- **The cure:** the push up and down is the stiffest. So the motion leaves each piece's height for the moment the next count is for, by its speed over the
  water's own rise, as the count already did along the water. No pass, no texture read, no constant to tune.

| First stretch, four pairings | Today against today | As first built | With the height ahead |
| --- | --- | --- | --- |
| The toe, front and lip: middle | 1.04, 1.01 | 0.97 to 1.03 | 0.95 to 1.03 |
| The toe, front and lip: worst tenth | 0.97, 1.01 | 1.00 to 1.07 | 0.99 to 1.02 |
| The pile from the front: middle | 1.05 | 0.97 to 1.08 | 0.95 to 1.03 |
| The pile from the front: worst tenth | 1.04 | **1.12 to 1.18** | 1.01 to 1.08, **one of four 1.12** |
| The pile at the lip: middle | 0.98 | **1.11 to 1.16** | 1.03 to 1.06 |
| The pile at the lip: worst tenth | 0.98 | **1.05 to 1.12** | 1.06 to 1.08 |
| The pile from behind: middle | 0.99 | 1.02 to 1.04 | 1.01 to 1.02 |
| The pile from behind: worst tenth | 1.00 | 1.04 to 1.06 | 1.03 to 1.05 |

- **So most of it is cured, not all:** the pile still stirs a few per cent more than today's, and one value of 40 is over the line.
- **A second stretch** (another sea, 240 pictures, a crest 1.4 m high, chosen and its bands set from today's foam alone) was to decide. With the height ahead all
  its values lie within 0.99 to 1.02. **But the switch as first built passes there too** (one run, 1.00 to 1.04), so this stretch cannot show the fault, and its pass does
  not prove the cure. Why it is blind to it is not known; a guess is that at its lip the brightness changes three times as much by itself.
- **The foam's amount is the same:** 1.00 and 1.01 of today's on the first stretch, 0.99 and 1.00 on the second.
- **Its price with the height ahead, compared in one page on a busy machine, sea held, a running picture, ms saved:** white water 0.98 (2646 to 1744 wide) and, on
  a second page at 2240, 0.92; ride 0.93 and 1.08; at the surfer 1.55 and 0.83. A run before it at a load of 17 to 25 gave 2.40 and 1.47 at white; it was too
  uneven to count and its second page ran out of time. The line was 0.5 at white on both pages.
- **A first quiet reading missed that line** (25 December, 14:32 to 14:40 UTC, four and five rounds): 0.93 and 0.03 at white. The pile does not fall back to whole steps there:
  counted in the tool, all 36 blocks of six pictures held three counting and three smoothing steps. Single rounds of both ways jump by about 0.9 ms. One cause is
  the browser cleaning its memory in a block's first timed picture (2 of 72 blocks in the count); the rest of the jumps is not explained. Five rounds were too few.
- **The last reading, with its line written before it ran.** The line: white and surfer at 2060 x 1338, two pages, 40 rounds each; in each of the four the mean of
  today's minus the switch's is at least 0.50 ms a picture and the lower end of its 95 in 100 range is above 0.25; every round counts, one miss closes the switch.
  The memory is cleaned before every block, for both ways. Quiet machine, 26 December, 05:38 to 05:42 UTC, build ee49f272d, sea held, a running picture:

| | Mean, ms saved | Lower end | |
| --- | --- | --- | --- |
| Page 1, white water | 0.67 | 0.62 | holds |
| Page 1, at the surfer | 0.68 | 0.61 | holds |
| Page 2, white water | 0.62 | 0.56 | holds |
| Page 2, at the surfer | 0.78 | 0.61 | holds |

- **What the held sea can't show:** when the eye moves, a counting step often draws the fronts' map twice, once on the readers' cells and once on its own. Counted for a
  minute each in the running game on 25 December: 1,178 of 1,706 counting steps on the ride, 222 of 1,764 at a breaking crest. What that takes off the saving is
  not measured. Whole steps are rare there: 6 of 3,413 and 53 of 3,562, all where the measuring page moved the eye by more than 4 m at once.
- **Not measured since it was joined** with the steep wall and the shorter push of `?rollerToe=stage` (26 December): neither its price nor its look with them.

The plan as it stood:

Closed for now by the coordinator on 24 December: the movement's savings are not opened again before the sea's own waiting is looked at.

Three smaller savings of the movement were timed on 24 December and came out again: 0.05 to 0.07 ms a picture each, no more than the noise
(366116dcd). The one below is not tried.

**Every picture moves the pieces; the pile is worked out over two pictures.** One picture lays the fronts and counts the pieces
(`face`, `map`, `count`), the next one smooths them and works out the push (`pile`, `smooth`, `push`, and the light on it,
`foamShade.ts`). `water` and `move` stay in every picture. That is six passes a picture in place of nine or ten. Counting everything in
every second picture instead would leave that picture as dear as today: the mean would fall, the 95th percentile would not.

- **What is older:** the pile the pieces move by, by one to two pictures. A front at 8 m/s runs 13 to 27 cm in that time and the
  finest cell is 25 cm, so whoever reads the pile has to look where the front was: at the place less the foam's speed there times
  the pile's age. That goes for the movement, the births and the drawing.
- **What must not be mixed:** `count` lays the grid round the eye anew (`foamPileFrom`). What the first picture writes may only be read
  together with what the second one makes of it, so the rows, the map and the fronts' targets are needed twice, and change over with the
  corners of the grid.
- **What to look at:** the toe of the front (pieces that stand outside the pile are taken for single ones: torn, small, bright, or a
  shimmer in every second picture); how much foam there is after two seconds (a gap is filled for up to two pictures longer than it
  is there); lumps that begin to tremble, because the push comes late.
- **What it can bring:** the six passes of the pile are 0.56 of the 0.93 ms a step costs with the sea held. If the price with the sea
  running falls alike, about 0.9 of the 3.1 ms. That alone does not bring the ride under the limit.
