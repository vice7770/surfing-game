# A step of the sea in less of the processor · 2026-12-24

Branch `claude/sea-step`, from `447e33803` (the owner's build). The sea steps 60 times a second, so a step must stay under
16.7 ms or the sea runs in slow motion. At the owner's address (`address.txt`), Big, on a ride, it takes 13.4 to 14.9 ms on
the M4 Pro. The aim: 10.5 ms at the middle and 13 at the 95th, with every bit of the ride and of the snapshot the same.

## 1. Where the time goes

**In the page** (measured by the coordinator on the quiet machine, 24 December, 02:16 to 02:50 UTC; middle values, ms a step):

| Part | First stretch | 40 s later |
|---|---|---|
| the snapshot (of it the fields) | 4.3–4.4 (3.9–4.0) | 4.6–4.9 (4.1–4.4) |
| the foam field | 2.8 | 3.1–3.2 |
| the air field | 1.5 | 1.6–1.7 |
| the board and the rider | 1.1 | 1.0–1.1 |
| the breaking / the roller | 0.8 / 0.6 | 0.9–1.0 / 0.7 |
| the water's copy from the card / the CFL scan / spray / summary | 0.6 / 0.4 / 0.3 / 0.3 | 0.7 / 0.4 / 0.4 / 0.3 |
| **a step in all** | **13.4–13.6** | **14.0–14.9** |

**Inside the parts** (measured: `node --cpu-prof` on `m1-cpu-bench.ts`, Big, 1,220 steps, on a full machine, so its times
read about 1.4 times too long and only their shares count):

- The snapshot is one function: two loops, over 180,400 cells and then 204,911 render nodes. The lens tops are 0.4 of its
  5.8, the roar 0.55.
- The foam is one loop (4.2) and the scan of how far each row's water has run (0.4). The air is one loop (2.5).
- So three loops are about 60 % of the step, and no single thing inside them stands out. Nothing waits: the work is
  64-bit arithmetic, one number at a time. JavaScript can't do two at once.

## 2. Three ways

| | What | Should give (guessed before building) | Risk |
|---|---|---|---|
| **A** | **The three loops as WebAssembly SIMD, two cells at a time**, on the same thread and on the same arrays, laid out in one memory. Add, subtract, multiply, divide, square root, min, max and floor give JavaScript's bits; `Math.exp` stays JavaScript's own | 5 to 6 ms | A second language in the project, for about 300 lines. Without SIMD the JavaScript runs as today |
| **B** | **A second worker** for the foam and the air, or for half of the snapshot's lines | 3 to 4 ms of the step's length, none of the work: the processor does as much or more | Shared memory needs two headers on every host the game is served from, and a fall back. The air needs the foam's result, and the snapshot both. On a full machine the step waits for the slower of two threads |
| **C** | **Do less:** lines of the snapshot the camera can't see, fields nothing draws at this setting; the loops in JavaScript tidied once more | 1 to 2 ms from skipped lines; under 0.5 from the loops, as the last two rounds took what was there | Skipped lines change what the page is handed, and it reads heights outside the view too (`SurfZoneHost`), so they are not the same bits |

**A is built first.** It needs no headers and it makes the work smaller instead of moving it. B can still follow on top, as
the arrays would already lie in one memory. C's skipped lines are not built: they break the rule of the same bits.

## 3. Way A as built

| File | What it is |
|---|---|
| `src/wave/kernels/seaKernels.c` | The loops: the snapshot's cells and nodes, a row of foam, a row of air, and the scans (longest stable step, rows with foam, how far a row's water runs, cells that break) |
| `scripts/build-sea-kernels.mjs` | Builds it, by hand only: `node scripts/build-sea-kernels.mjs`. Built with Apple clang 21.0.0 (clang-2100.3.34.2), which came with Apple's command line tools. Building the game needs no C compiler |
| `src/wave/kernels/seaKernelsWasm.ts` | The finished module (10 KB) as text, with the compiler's name and the SHA-256 of the C and of the module |
| `src/wave/kernels/SeaFields.ts` | The one memory the sea's fields lie in, side by side, 59 MB on the Canyon (40 fields, of which about 30 are used). They are plain `Float64Array`s to everything else |

- **Off:** `?seaKernels=off` runs the JavaScript loops in the same build. They also run where WebAssembly SIMD is missing, and
  they are the reference: a change to one of these loops is made in both.
- **The same bits:** the same operations in the same order, two cells at a time. `min` and `max` are the ones that treat NaN and
  -0 as `Math.min` and `Math.max` do. No fused multiply-add, no relaxed SIMD. `Math.exp` is called from JavaScript.
  A NaN stays a NaN, but its hidden bits are not compared: no reader looks at them.
- **The hand-over:** a WebAssembly memory can't be given away to the page, so the snapshot is worked out 16 lines at a time and
  copied into the page's own arrays. The copy costs 0.1 ms a step (measured alone in Node, 95th 0.2) and lies inside the
  snapshot's time below.
- **When they step aside:** if one of the snapshot's three arrays shares bytes with another, or lies on the sea's own fields,
  the JavaScript writes it, as its order of writing then decides the result. Nothing in the game does this; a test does.
- **The check:** `seaKernels.test.ts` steps the foam and the air on scrambled water beside the JavaScript (dry cells, -0,
  denormals, NaN, infinity, an odd number of columns) and holds the C and the module to their checksums. It found one
  difference while this was built: a row holding only -0. With a kernel changed on purpose it fails (tried on four).

## 4. The same bits on the real sea, and the gain

447e33803 beside this branch in one process (`scripts/m1-cpu-ab.ts --address address.txt`), every snapshot, every count, the
status and the final state compared. All measured, with the module as committed:

| Sea | Steps | A surfer standing | Differences |
|---|---|---|---|
| Big, from 28 s | 1,200 | no step | none |
| Big, from 78.5 s (`--drive stand`) | 500 | 183 steps | none |
| Medium, from 62 s (`--drive place`) | 620 | 616 steps | none |
| Medium, the organic ride of 444 lines at the older address (`stability-ride.ts`; no snapshot is drawn in it) | over 6,000 | yes | none |

**Every other spot of the menu**, at the same address, in the same way (measured on `91f75d62e`, seas 30 to 44 s old, 520 steps
in each run). Water broke in every step of every run, and the foam, the air and the snapshot ran on the kernels in every step:

| Spot | Cells | Most drawn points with foam | A surfer standing, run 1 / run 2 | Differences |
|---|---|---|---|---|
| Wave Pool, Training, Medium | 280 x 359 | 59,069 | no step / 516 steps | none / none |
| Wave Pool, Peeling tube, Big | 280 x 374 | 7,203 | 84 steps / not run | none |
| Beach, Medium | 160 x 233 | 16,416 | no step / 517 | none / none |
| Point, Medium | 160 x 233 | 7,447 | no step / 517 | none / none |
| Reef, Medium | 160 x 266 | 12,494 | no step / 517 | none / none |
| Padang, Medium | 160 x 617 | 17,040 | no step / 518 | none / none |

In run 1 the surfer paddles for the waves himself (`--drive stand`), in run 2 he is put on one (`--drive place`). The Peeling
tube never asks for the longest stable step, as its water comes from the pool's own wave. Each spot was tried at one size, in
one sea.

What a step costs in that second run, middle values in ms. The machine was full, so the ratios count and the times don't:

| Part | Old | New | New / old |
|---|---|---|---|
| the snapshot | 7.32 | 2.65 | 0.36 |
| the foam | 4.67 | 2.13 | 0.46 |
| the air | 1.88 | 0.94 | 0.50 |
| the summary | 0.43 | 0.24 | 0.55 |
| the board and the rider | 3.22 | 3.08 | 0.96 |
| the breaking | 1.36 | 1.39 | 1.02 |
| the spray | 0.79 | 0.78 | 0.98 |
| the roller | 0.77 | 0.77 | 1.01 |
| bubbles, air sources, lip | 0.33 | 0.32 | - |
| **all the processor's stages** | **26.8** | **16.7** | **0.62** |

**In the page** (measured by the coordinator, 24 December, 05:55 to 06:07 UTC: the owner's address, High, Big, a window of
2646 x 1718, the sea guard on, a surfer standing all the time). Three rides of other work ran beside every page, so the machine
was calm but not quiet. A step of the sea in ms, the 95th of 100 in brackets, two fresh pages of each build:

| Build | First stretch | 40 s later |
|---|---|---|
| the owner's game (447e33803) | 16.1 (17.6) and 15.7 (17.3) | 16.9 (18.3) and 16.7 (18.1) |
| **this branch (a65df1454)** | **8.7 (11.6) and 8.7 (12.1)** | **9.6 (22.5) and 9.4 (28.0)** |
| this branch with `?seaKernels=off` | 15.5 (17.7) and 15.6 (22.8) | 16.4 (18.3) and 16.6 (18.0) |

- **The aim for the middle (10.5) is met.** Its parts in the first stretch, old and new: the snapshot 5.4 and 1.7, the foam 3.2
  and 1.3, the air 1.8 and 0.6, the longest stable step 0.5 and 0.2, the summary 0.3 and 0.1.
- **The aim for the 95th (13) is met in the first stretch and missed in the second.** The long steps wait for the card (section 6).
- In a trial build together with the picture's savings, looking at a breaking crest: 9.1 to 9.3 ms, the sea at full speed in
  three stretches of four and at 0.95 in the other.

**Memory:** 59 MB for each sea. Ten starts in one page: after each there was one sea worker with one living memory, never two,
and the page's process stayed between 838 and 876 MB. With nothing forcing a clean-up it was 880 to 969 MB, and flat from the
sixth start on (measured).

## 5. What is largest now, and the next millisecond

By reading the code and the profile of part 1; nothing here is built, and it isn't needed for the aim. The times are guesses
made before the page was measured: the page's own times from part 1, or the profile's divided by 1.4.

| What is left | About, ms | Of it |
|---|---|---|
| the snapshot | 1.7 | the lens tops 0.6 to 0.9, still JavaScript: each point under a roller asks four slots for the same column's numbers again |
| the foam | 1.4 | the uneven white of the straight map (`wanderWhitewater`) 0.7, still JavaScript, new since the straight waves |
| the board and the rider | 1.1 | many small parts, none over 0.3 in the profile, where the surfer was mostly lying down; a standing one costs more and isn't split up yet |
| the breaking | 0.9 | `SpillingFront.update` nearly all: it asks all 180,400 cells whether they break, and few do |
| the air | 0.8 | the exponentials and the look-ups |
| the roller | 0.7 | reading a section of the sea round each lens |
| the water's copy from the card | 0.7 | nine fields widened from 32 to 64 bits |

**One more millisecond** would come from the first two rows and the breaking, in this order (gains guessed):

1. **The lens tops: 0.3 to 0.5.** Work out each column's numbers once and reuse them down the column. Plain JavaScript, the same
   bits, about 60 lines.
2. **The front: 0.2 to 0.3.** Let the kernel that already lists the breaking cells list them here too. About 20 lines, no new C.
3. **The uneven white: 0.2 to 0.4.** Skip the rows with no white by the kernel's scan (small), then write its row loop with less
   repeated work (the larger part, not yet looked at closely).

None of it needs headers or a second worker. **The board and the
rider** are the wrong place to look: no large part is known, and it is the physics that must not move. **The copy** can only shrink by
fetching fewer fields, which changes who may read what; its widening itself takes about 0.25 of the 0.7.

## 6. The long steps

Measured on 24 December in pages at the owner's address, High and Big, 2646 x 1718, the sea guard on. The recorder hooks the
page and the worker from outside; no build is changed for it.

**Every long step is one that waited for the card.** In 12,357 steps of the ride (09:07 to 09:12 UTC) none that was sent ahead was
thrown away, and never was more than one asked for at once. Our own work stays at 7 to 11 ms in them. The wait was 64 ms in the
middle at 2646 wide, 16 to 25 at 2249, 2.6 at 1911.

**The wait is a queue of pictures.** The next step can only be sent once the one before is worked out, so it lies on the card
behind every picture sent by then. When a picture and a step take longer than 16.7 ms together, the page still sends 60 a
second, three or four pictures pile up, and each step waits 70 to 80 ms for them: the sea falls to a fifth of real time, and the
guard lowers the sharpness. With the queue kept short the same sizes ran at 0.7 to 0.99.

**`?pictureHold=step|fence|both`** (`src/game/pictureHold.ts`), off unless the live foam is on (section 8), leaves a picture out: `step` when no new step has
come back since the last picture, `fence` while two pictures are unfinished on the card, `both` for either. Never two in a row. The
guard counts each one as time the sea lost, and the locked frame cap lets the display's next frame draw.

On the next version, with the picture's savings in (11:21 to 11:26 UTC, a quiet machine, one stretch each, the last 20 s):

| At a breaking crest | Drawn at | The sea's pace | Pictures left out | Screen frames the sea stood still | Steps over 16.7 ms |
|---|---|---|---|---|---|
| switch off, without the recorder's fences | 2249, 4 s at 2646 | 0.942 | 0 | 6.9 % | 12.1 % |
| switch off, with them | 2249 | 1.002 | 0 | 0.8 % | 1.3 % |
| `step` | 2249 | 1.001 | 0.6 % | 0.6 % | 6.8 % |
| `both` | 2249 | 0.997 | 1.9 % | 1.9 % | 3.5 % |

On the ride all four stayed at 2646. **The switch gains no size here.** It shortens the fall when the card is over its time: over the
whole 34 s at the crest the sea lost 1.18 and 0.53 s with it off, 0.27 with `step`, 0.07 with `both`. The two stretches with it off
differ from each other more than the forms do. With the new foam on: part 8.

**The sea stays the same to the bit.** Two pages from the same step on, one with the switch off and one with `both`, a surfer set
down three times at the same steps: all 2348 snapshots the page was handed are equal in 32 arrays and values each (step times left
aside), while the switch left out 1449 pictures on a busy machine.

**Open:** with a short queue a step lies on the card for either 2 to 3 ms or 9 to 11 ms, for many seconds at one size. It isn't the
card's clock: the picture takes longer exactly where the step is quick.

## 7. The guard's tries upward

After ten good seconds the sea guard tries one size up again, and judges the try from the change itself. **Two steps lost in a
second of 60 are 0.967, under its 0.97.** So a try can end after 1.0 s although it loses nothing more, and the smaller size is
then held for 60 s. Of 16 failed tries recorded on 24 December, 12 kept losing steps; 4 lost 2 to 6 in the first 0.6 s and none
after that until they were cut. Whether those four would have held is not known.

**`?guardTry=late`** (`SEA_GUARD.lateTrialS`), off by default: the first 0.5 s after a step up aren't counted, then it is judged
as today. Fed with the recorded pictures (28 stretches), the guard with the switch off takes the same 178 decisions as before.
With it on, none of the four is cut at 1.0 s, and a try that keeps failing ends at most 0.5 s later than today. A recording stops
where the try was cut; past that point the sea is taken to go on at the pace of its last half second, which is an assumption. A
page that ran with it: part 8. It failed there.

What does not tell a good try from a bad one: the card's time for a picture and a step before the try, grown by the pixels. It is
over 16.7 ms for all of them, the good ones too.

## 8. With the new foam: the verdicts

**The tests of the build measured here, 5e1f486b2, are green:** types clean, 34 test files with 433 tests passed (25 December, 01:08
UTC): the ones for the foam, its lace, the groove, the back, the lip's drops. The whole suite ran on an earlier join, 876dc2905: 197 files
passed, 2 are probes that are skipped. With the foam off, the comparison rides of that join were the same in all 444 and all 1,727 steps;
they were not repeated on 5e1f486b2. That one is a local join of the owner's build e1f6fa2df with the live foam (71ca9aeb4) and this
branch; neither is pushed.

Quiet window, 25 December, 02:28 to 02:51 UTC, no page error. High, Big, 2646 x 1718, the owner's address, the guard on where a size is
given. The owner's build was priced just before, from 02:17, while the tube's water run (one core, low priority) was still
awake; it slept from 02:28:09 on, for all the rest.

| What | Measured | Verdict |
|---|---|---|
| `?guardTry=late`, foam off, at the crest, five minutes each | at 2646 for 85 s against 84; the sea lost 5.50 s against 4.19; slowest ten seconds 0.832 against 0.867 | **fails** two of the three conditions written down before, and meets the third by one second. Closed, stays off |
| `?pictureHold=step`, foam on, at the crest, two stretches each of 34 s | the sea lost 0.60 and 0.03 s against 2.75 and 3.03; slowest ten seconds 0.935 and 0.997 against 0.768 and 0.803; mean width 2004 and 2213 against 1994 and 2216; 2.6 % of the pictures left out | **a use, not a pass**: no rule for it was written before the window. Repeated below, and accepted |
| the same on the ride | the sea lost 0.00 and -0.02 s against 0.17 and 0.57; mean width 2573 and 2286 against 2548 and 2531 | open: one of two stretches was drawn smaller |
| `?pictureHold=both`, foam on | at the crest 0.00 and -0.03 s lost, width 1751 and 2030; on the ride 0.43 and 0.02 s, width 2284 and 2281 | no better than `step`, and smaller. Not followed up |
| The foam's look of 25 December against 0a95523b2, held picture | "ride", the broken wave close by, 18.1 against 18.4 ms; crest 11.4 against 11.4 | costs nothing. The crest had only 25,600 pieces, see below |
| The live foam against the owner's build, held picture of a broken wave close by (the place called "ride"), sea 300.4, 87,300 pieces | 18.1 against 12.9 ms | **5.2 ms for the drawing alone**; split below |

**What the 5.2 ms are.** Not a usual ride: the scripted places are from before the straight waves, and the picture shows the wall of a
broken wave a few metres off, no surfer in it, with pieces over 28 % of the picture. In the running stretches of a ride five of six ended with 560 to
3,900 pieces alive, one with 36,000. So it is a price for the foam filling the picture, and a ride with a surfer is in the split below.

Same scripted ride, same second, same size, same tool; two builds on two pages. The addresses differ in
`canyonHold=on`, which the straight waves don't read. The sea is held, so the pieces don't move and none are born: the picture holds the drawing
of the pieces, the light on the pile and the lace on the water. The movement, the births, the white under the pieces and the sea's own step come
on top. The 2.7 to 2.9 ms given before are another place and another sum: a crest 5 m away, 1.0 to 1.2 ms for the drawing and 1.7 for one step
of the movement (`docs/research/foam-engine/COST.md` on the foam's branch).

**A fault in the crest's prices.** The camera went to the crest after the sea was held. The pieces are made round the eye, so they still stood for the
ride's: 25,600, where the running stretches at a crest had 43,000 to 117,000. The two looks were compared with the same pieces, so that row stands as a comparison; it is no price
of the foam at a crest.

**A rule for `pictureHold=step`, written now for a repeat:** foam on, crest and ride, four stretches of each way in turn. It wins if at both places the
sea loses less in every pair of neighbours, the mean width over the four is no more than 2 % smaller, and no more than 5 % of the pictures are left out.

**The split.** Quiet window, 25 December, 03:42 to 03:50 UTC; ms a held picture at 2646 x 1718, mean of two pages each way, which agree within
0.3 ms. `ride` is the broken wave close by, `white` a breaking crest with the camera there 5 s before, `surfer` 1.5 s into a ride beside the break.

| Place | Foam on | Off | The foam | Pieces not drawn saves | Corners only saves | No light saves | Shade not worked out saves | Lace off saves | One step of movement on top |
|---|---|---|---|---|---|---|---|---|---|
| `ride` | 18.25 | 12.80 | 5.45 | 5.28 | 3.71 | 1.42 | 1.40 | 0.05 | 1.14 |
| `white` | 13.61 | 11.59 | 2.02 | 2.45 | 0.89 | 0.52 | 1.28 | 0.00 | 1.55 |
| `surfer` | 14.70 | 11.83 | 2.87 | 3.53 | 1.99 | 0.90 | 1.21 | 0.10 | 1.50 |

**A running picture, and the wait for the shade.** Quiet window, from 04:59 UTC, foam on, off, off, on; ms at the same three places with the wind
chop and one step of the pieces in every picture. "Before" reads the pile's shade, or all of the pieces' state, from the picture before, so
the card needn't wait for the passes just ahead of the pieces.

| Place | Foam on | Off | Held: shade not worked out saves | Held: shade before saves | Running: shade before saves | Running: all before saves | Running: pieces not drawn saves |
|---|---|---|---|---|---|---|---|
| `ride` | 20.94 | 14.95 | 0.91 | 0.86 | -0.16 | 0.04 | 4.29 |
| `white` | 16.67 | 13.45 | 0.93 | 0.89 | 0.04 | -0.08 | 1.75 |
| `surfer` | 17.56 | 13.87 | 0.80 | 0.68 | 0.01 | -0.02 | 2.52 |

So the shade's price in a held picture is a wait, and in a running picture there is nothing to win by it. Drawing from the picture
before (`?foamAhead`) is closed and out of the source; it stood in 22b95580b.

**The corners.** 23 to 33 % of the living pieces are outside the picture or behind the eye. They leave after two texture reads, before the
pile and the shade. Smaller than 4 pixels in radius: none at `ride` and `white`, 1,224 of 102,960 at `surfer`. No cheap saving there.

**`pictureHold=step` by the rule above.** 25 December, the window's second half, foam on, four stretches of 28 s each way in turn.

| | The sea lost without it, s | With it, s | Mean width without | With | Pictures left out |
|---|---|---|---|---|---|
| Crest | 2.77, 7.70, 3.68, 2.98 | 1.13, 0.40, 0.43, 0.22 | 2021 | 2072 | 5.8 % |
| Ride | 0.02, 1.33, 0.42, 0.43 | 0, 0.07, 0.13, 0 | 2498 | 2458 | 1.7 % |

The sea loses less in every pair, and the width holds. The crest leaves out more than the 5 % written down: nearly all of it in the first 4
to 8 s, while the size is still too large, never two pictures in a row, and 0 to 1 % once settled. **Accepted by the coordinator with that
reason:** with the live foam on it is on by itself, `?pictureHold=off` to compare; without the foam it stays off.

**The size at the crest:** 2567 without the foam (one stretch), 2072 with it and `step`. On the ride no difference was read.

**The straight line from above** is gone: the white behind a crest reaches back only as far as the wave has gone since that front first
carried foam (`FoamBirths.carried`). Counted from the front's breaking it only got shorter.

**Seen, and kept so:** with the new foam on, the white of the board's groove is grey white in place of pale green, opens into crumbs and ends sooner.
