# The steep wave, checkpoint 2: the foam's wall and the straight bed

*The wave builder (Claude, Fable 5.2), 2026-12-16. Branch `claude/canyon-pocket`. The order is [ORDER.md](ORDER.md).*

## The pass lines, written before any 60 s result was read

Registered 2026-12-16 01:02 UTC. The three seeds' 60 s runs were started before this was written and none had been read. What had
been read by then: 12 s of seed 1 (the coordinator's lead, reproduced) and the two film passes.

**Part A, the foam's wall.**

| Line | What is read | Pass |
| --- | --- | --- |
| A1 | With `?canyonPocket=on`: how far the drawn foam's lower edge (an entry's crest line plus its reach down the face, as the page gets the table) steps between two neighbouring columns that both carry foam in one slot, both inside one of the steep part's two arms, on crests further out than z −40. Every 1/60 s step for 60 s, on each of seeds 1, 2 and 3 (`toe-probe.ts`) | No reading over 1.0 m |
| A2 | The film of `rides/wavelip.json`, seed 1, frames 118 to 170, in a real browser | No wall |
| A3 | With the switch off: the roller's table, its look and the rest of the off-probe's hashes against the owner's build 6d5a163c, on the four places | Every hash the same |
| A4 | The long foam's own leading end beside the steep part, a still 3.3 s into the film, before and after | No change to see |
| A5 | The page's console with every film | No error, and no program refused |

Read beside them, not lines: the same steps off the arms (today's game draws them; they are not touched), the entries that are drawn,
missing for one reading and drawn again, and the entries whose strength falls by 0.25 or more in one reading.

## Part A: what the wall is, and what was built

**The coordinator's fix for the raised foam (d6c61f5e), read first as ordered.** I would do it the same way. The shift is taken
inside the block that knows the patch's place and kept outside it, and `afterLine` throws at build time where a line of a program
has gone, so a mesh can no longer be left undrawn in silence. One thing the test cannot do is compile: it checks names. The page's
console with every film stays the real check.

**The lead was right about the cause and wrong about the place.** The foam's lower edge does step by 4.1 to 4.3 m between two
neighbouring columns (x −153.5 and −152.5, 32.87 to 33.57 s on seed 1), as the order said. The wall itself stands in the raised
foam's mesh, not in the water's own surface:

- With the raised foam switched off (`?rollerFront=off`) there is no wall and no block, only the flat painted band
  ([picture](film/wall-with-and-without-raised-foam.jpg)).
- The felt roller raises the sea's surface by 1 to 6 cm at those columns.
- The film tool's "raised foam off" picture still had the raised foam in it: it hid the mesh, and `drawRollerFront` shows the
  mesh again in every draw. The probe now uses the foam's own switch, and also draws a frame without the clumps.

The raised foam is one mesh that joins neighbouring columns of the drawn table in straight lines. Where two columns differ a lot,
its side stands exposed between them. On the steep part's arms the foam is held to 3.8 m/s and the sea breaks ahead of it, so a
piece that broke a second ago stands beside the column the old foam has only just reached.

**Proved with a film before anything else was built:** the same frames with only the lower edge eased
([picture](film/lead-lower-edge-eased-alone.jpg)). From frame 136 to 154 the wall is gone. At frames 126 to 134 a block with
straight sides stayed where the new piece stands alone.

**What is built** (`src/wave/pocketBand.ts`, `easeToe` in `src/wave/drawnBand.ts`; drawn only, only with `?canyonPocket=on`, only
on the steep part's two arms; `?pocketBand=old` leaves the foam as it was, to compare). After the band's builder has written the
drawn table, in this order:

1. **Carry.** A column whose reach down the face, age or strength drops from one reading to the next takes the drop over about
   0.3 s. That is the hand-over: the column at x −152.5 read 1.1 s old with a reach of 2.9 m, then 0.1 s and 0.1 m.
2. **Linger.** A gap of up to 6 m between two pieces that the builder bridged a moment ago stays filled for 0.3 s, fading. The
   bridge switched on and off from one step to the next as the white in the gap crossed its line.
3. **Body.** A piece's raised body grows with the piece's own length along the wave: none at 1 m, whole at 6 m. A column's share
   changes by 1.5 a second at most, rises by 0.25 a metre at most along the wave, and is no more than its foam's reach down the
   face allows (whole from 2 m). Two pieces meet where the age along the run dips: the older foam's young front. Only the raised
   mesh reads the share; the foam painted on the water is not touched by it.
4. **Ease.** Along a run the age rises by 0.3 s a metre at most and the strength by 0.2.
5. **The lower edge** steps by 0.9 m a metre at most, and a run's own end slopes to its crest line. It only ever cuts a reach.

## Part A: the lines

| Line | Result | |
| --- | --- | --- |
| A1, the lower edge on the arms, 60 s, every step | Seeds 1, 2, 3: the largest step **0.90, 0.90, 0.90 m**; none over 1.0 m in 177,378, 108,196 and 188,508 pairs of columns. As it was: 6.30, 6.11 and 6.51 m, with 4.1, 4.7 and 4.4 % of the pairs over 1.0 m | **Pass** |
| A2, no wall in the film | From frame 132 to 154 there is no wall. **At frames 124 to 130 (about a fifth of a second) the piece that broke ahead still shows as a low flat sheet with a hard, straight front edge.** As it was, the wall stands from frame 124 to 154, a second | **Miss at frames 124 to 130, pass after** |
| A3, off is today's | The sea's state, the surface, flow and air, the roller's table and its look, the curls and the felt water: every hash the same as the owner's build 6d5a163c at the Canyon on his address, at today's Canyon, at the pool and at the reef (600 steps each) | **Pass** |
| A4, the long foam's own leading end | A still 3.3 s into the film, before and after: no change I can see ([picture](film/leading-end-at-3.3s-before-and-after.jpg)) | **Pass** |
| A5, the page's console | Three films and two probe runs: no error. The only lines are the two old texture-unit warnings (17 and 18 units on a 16-unit card, 808 and 404 times a film). The probe lists 14 programs, all linked ([logs](film/console/)) | **Pass** |

**The film:** [foam-wall.mp4](film/foam-wall.mp4), the foam as it was above and eased below, at real speed, six times slower, and
from the wave's open side. **Stills:** [before and after, six frames](film/wall-before-and-after.jpg).

**What is left at frames 124 to 130, and why** ([picture](film/what-is-left-frame-124.jpg)). The piece's raised body is lowered
to a fifth to a third there, and it still reads as a slab. The raised mesh is opaque down to no thickness: lowered, it becomes a
flat white sheet with a hard edge, where the painted foam under it has a soft one. The lumps that break up the long foam's edge
shrink with the body, so the sheet is also smoother than the foam beside it. The clumps along its edge are cut by a straight line
where they meet the water; the foam as it was shows the same cut (frames 126 to 130, the upper film).

**What would remove it, not built** (it would be a third pass, and the order said two): let the raised mesh fade into the painted
foam where its body's share is low. The mesh's program has no value to fade by today. It needs the share as a value of its own
(the table's eight values and the look's two are all taken), or a change to the raised foam's program with the steep part on.
Either is drawn only and behind the switch.

**Read beside the lines** (60 s, every step, on the arms; eased against as it was):

| | Seed 1 | Seed 2 | Seed 3 |
| --- | --- | --- | --- |
| Strength falling by 0.25 or more in one step | 5 against 128 | 3 against 84 | 11 against 145 |
| A slot's entry missing for one step, then back | 6 against 19 | 165 against 169 | 46 against 62 |
| A column with foam on a crest, then none within 3 m of it in any slot for one step, then foam again (the blink) | 0 against 13 | 0 against 4 | 0 against 16 |
| The lower edge off the arms, the largest step (not touched: today's game draws it) | 6.41 m | 7.42 m | 7.17 m |
| The upper edge (the crest line), 99th percentile and largest step, the same both ways | 0.80, 1.86 m | 0.71, 1.66 m | 0.78, 1.91 m |

The slot's count on seed 2 is mostly a run changing slot for a step, which draws the same foam: counted by crest, no column on the
arms blinks any more in these three minutes.

## Part A: tests and checks

- `tsc -b`: clean.
- `src/wave/pocketBand.test.ts` (6): the carry and its 0.3 s; a short piece's lower body and its growth; two pieces told apart by
  the dip in age, both ways along the shore; the lingering gap; the easing inside its own stretch only.
- `src/wave/drawnBand.test.ts`, "easeToe" (2); `src/game/PhysicalMode.test.ts`, the steep pocket's switch with `?pocketBand=old`.
- With them, all passing: `drawnBand`, `drawnEdges`, `CanyonPocket`, `pocketMap`, `pocketGlsl`, `pocketPrograms`,
  `PhysicalMode`, `WorkerSurfZone`, `SurfZoneHost` (10 files, 234 tests).
- The tools: `toe-probe.ts` (this folder), `second-pass/off-probe.ts` (it now hashes the look too), and the film tool brought
  from `claude/surfer-film` (`src/dev/surferFilm.ts`, `src/dev/assembleFilm.ts`, `film-assemble.html`).

## Part A: not checked

- Seeds 4 and 5 were not run or read.
- The sea on the graphics card: the rules run where the table is written, the same code on both, but only the processor's sea
  was measured and filmed.
- The frame rate and the step's cost were not timed. The rules walk the arms' columns in four slots a few times a reading.
- The far peak's arm was measured (it is one of the two arms in A1) but not filmed.
- Only this one meeting of two pieces was filmed (seed 1, 32.3 to 33.5 s). The numbers cover every meeting in 60 s on three
  seas; the look of the others is not seen.
- The carry also holds a reach for about 0.1 s where a bore's foam is cut at the water's edge on the sand. I did not look at the
  beach's wash on the arms.

## Part B, the straight wave's bed: the pass lines, written before any line run was read

Registered 2026-12-16 01:47 UTC. Read by then: the bytes (L6), which passed, and the bed's depths in the unit test. No sea on the new
bed had been read; the first two line runs were still running.

The lines are the order's ([BRIEF.md](../../canyon-straight-2026-12-15/BRIEF.md)), as the review settled them
([REVIEW.md](../../canyon-straight-2026-12-15/REVIEW.md)), read with the design's own probe and readers. Practice seeds 1, 2 and 3,
120 s each; Medium and Big on seed 1 (Big is reported). Today's bed beside each, on the same sea.

| Line | What is read | Pass |
| --- | --- | --- |
| L1, straight | From the first foam until the crest is 50 m from the waterline, each wave's worst reading, then the median over the waves: how far the crest is off a fitted straight line; that line's tilt; the steepest 15 m. Start peak x −167 to −72, far peak 76 to 166. The middle peak is reported | Off the line 4 m or less; the tilt 5° or less over the pooled waves of the three Practice seeds; the steepest 15 m 10° or less |
| L2, it still peels | Waves whose white starts within 15 m of the tip; the white's pace along the wave; waves white over more than 60 m within a second | As many starts as today; the pace within 15 % of today's or inside 6 to 9 m/s; no more 60 m waves than today. The review accepts one miss ahead of the run: the outer arm's pace on Practice seed 1 |
| L3, the same size | The height where the wave breaks, at the peak and 40 m along its arms | Within 10 % of today's |
| L4, it still spills | ξb at the break; the steepest face | ξb no more than 0.05 above today's; the face no more than 3° above |
| L5, one direction | Crest readings whose outer thirds lean opposite ways by more than 5° each | As written: none. Read beside today's count |
| L6, off is today's | The off-probe's hashes against the owner's build 6d5a163c, the four places | Every hash the same |
| L7, the cost | Not mine: the coordinator times it | |
| The look | His whole address, the new bed beside today's, from above and from the rider's height, and each map edge | Nothing ends in a cut at an edge; no error in the page's console |

Read beside them, not lines (the order's part 5 and the coordinator's note of 01:06): with the steep part on, on seed 1, with and
without the straight line: the face's angle at 0, 2, 4 and 6 m ahead of the foam; how many pieces of foam a crest carries; how
far the sea breaks ahead of the foam. If the last two get worse, that is said at the checkpoint.

## Part B: the straight bed, built and measured

**The build and its lines are written up on its own branch:** [BUILD.md](../../canyon-straight-2026-12-15/BUILD.md)
(`claude/straight-wave` 54ff5752, merged here). In short:

- One switch, `?canyonLine=straight`, two lengths in the bed. Off is today's game, hash for hash, on the four places (L6).
- **L1 passes** on the start and far peaks (Practice, the three seeds pooled): the start peak is 1.7 m off a straight line (4.0 today),
  tilted 3.3° (7.2°), its steepest 15 m at 7.6° (16.7°). The side he rode has its end 7.0, 3.5 and 2.8 m ahead at 70 m from the beach,
  where it was 20.8, 14.9 and 14.0 m.
- **L3 and L4 pass.** L5: two-sided crest readings fall from 81, 100 and 2 to 0, 17 and 0.
- **The misses:** the white's pace on the outer arm on seed 1 (9.6 m/s, 4.4 today; accepted ahead of the run); the far peak's starts
  on seed 3 (1 of 6 within 15 m of the tip, 3 of 6 today); the start peak at Medium is still outside L1; the middle peak is as today.
- **The look:** no cut at either map edge, no error in the page's console. The owner's two films are in the scratch folder
  (`pocket3/asmb-out/`), their stills and recipes on the branch.

## Part B, the order's part 5: the steep part on the straight bed

**With the straight line on, the steep part mostly does not form.** `canyonPocket=on`, with and without `canyonLine=straight`;
Practice, seed 1, 120 s (24 to 144 s), the start peak's right arm, the processor's sea; checkpoint 1's probe and readers
(`second-pass/along-probe.ts`, `lead.py`) and [pieces.py](pieces.py).

| | Today's bed | Straight line |
| --- | --- | --- |
| The face beside the leading foam, 0 / 2 / 4 / 6 m ahead of it, after its first 3 s | 40.8 / 39.9 / 34.4 / 28.1° | **22.9 / 22.4 / 22.1 / 21.8°** |
| The squeeze 2 m ahead of the leading foam: median, and the share of readings over 0.2 | 0.42, 63 % | **0.00, 31 %** |
| A crest carries two or more pieces of foam | 63 % of readings | **88 %** |
| …three or more | 24 % | **67 %** |
| From the old foam to the leading piece, where there are two or more: median, 90th percentile | 2.2 m, 22.7 m | **14.1 m, 34.8 m** |
| The sea itself breaking 6 m or more ahead of even the leading piece | 48 % | 55 % |

- **Today's bed on the merged code gives checkpoint 1's rows again, number for number** (2,233 readings of a crest, the same angles),
  so the merge changed nothing there.
- **Why.** On the filled lane the sea's own break runs along the outer arm at 9.6 m/s (4.4 today) and the foam is held to 3.8. New
  pieces keep starting 14 to 35 m ahead of the old foam. The steep part needs 1.5 to 3.4 s to form beside a piece and is cut short
  wherever another piece lies further along, so it never gets going.
- **The film** shows it ([stills](film/steep-part-on-both-beds.jpg); the film is in the scratch folder,
  `pocket3/asmc-out/steep-part-on-both-beds.mp4`; console: no error): at the moment the steep part stands beside the foam on today's
  bed, the same wave on the straight bed is dark, unbroken-looking water with its foam still back near the peak. The sea is breaking
  there (the solver's break runs ahead), but the foam that is drawn and felt is held behind it.
- **A correction to my word of 02:27 UTC to the coordinator.** I gave the straight bed's column as 120 s; the run had reached 102 s
  of sea when I read it. The whole run reads as above: 22.9 / 22.4 / 22.1 / 21.8° (I had said 22.9 / 22.2 / 21.8 / 21.6°), 88 % and
  67 % (86 % and 65 %), 14.1 and 34.8 m (12.5 and 38.0 m), 55 % (57 %). The finding stands.
- **So the held break comes first,** on this bed, as the coordinator ordered on seeing these numbers. It follows this part.

## The held break (`?canyonHold=on`), after checkpoint 2's parts A and B

**What it is.** Along version B's two outer arms a wave may not start breaking ahead of its own white. The white then runs along the
wave at one pace, 5 m/s (`CANYON_HOLD.pace` in `src/wave/CanyonHold.ts`, the one number), and the crest ahead of it stands unbroken
until the white arrives. Once every fifth of a second, column by column outward from each arm's tip, a cell is free where white lies
within 8 m across shore of it in its own column or in its neighbour on the peak's side; within 6 m of the tip and in water under 0.5 m
deep every cell is free; every other cell of the arm is held. A held cell's onset is out of reach and no breaking age passes into it
from the side: two per-cell fields the solver already reads, rewritten on the processor (`BoussinesqSolver.holdBreak`). A sea on the
graphics card takes the changed cells before its next step.

**Which switch carries it:** its own, `?canyonHold=on` (a number in its place, 2 to 12, is the pace, for A/Bs; `&holdLimit=<ratio>`
adds a limit on a crest's height over its depth, off by default). It works with `canyonPocket` off and on, and with or without
`canyonLine`. With the steep part on, the part's foam runs at the hold's pace in place of its own 3.8 m/s. Online rooms pin it off.

**The reach I picked, and why.** One column (1 m) along the wave: the white has to arrive next door before a column may break, so
nothing can start ahead of it. 8 m across shore: the face ahead of a crest is 5 to 8 m long and the crest line slants by a
fraction of a metre a column, so the neighbour's white frees the whole face it is about to reach and no other crest (the next one is 60 m off).

**The lines are the coordinator's, set before any run** (the messages after part 5). Written here after seed 1's first run had been
read, so they are not mine to have registered first:

| Line | What is read | Pass |
| --- | --- | --- |
| H1 | Every other combination of switches, bit for bit against the code before the hold | The same hashes |
| H2 | The white's pace along the start peak's −x arm, the steep part off: Practice seeds 1, 2 and 3, and Big on one seed | 3.5 to 6.5 m/s on each; 5 is the aim |
| H3 | Off the line, the tilt, and the −x end's lead, against the straight bed without the hold | No worse than 10 % |
| H4 | The share of the crest that is white 60 to 80 m out, seeds 1 to 3, against the same bed with the break free | No more than 10 points lower on any seed |
| H5 | The steep part on top: checkpoint 1's rows again (the angles, the squeeze, the pieces), seed 1, at 5 m/s and at 3.8 | Reported |

Reported with them: the steepest unbroken face the hold leaves and its height over depth; where along the crest that face stands; the
metres of white joined to the tip a second after the first break, on every sea.

**The first run** (Practice, seed 1, 120 s, the steep part off, the straight bed without the hold beside it):

| | Straight bed | Held at 5 m/s | |
| --- | --- | --- | --- |
| H2, the white along the start peak's −x arm | 9.6 m/s | **5.0 m/s** | Pass |
| H3, off the line; tilt; the −x end ahead at 90 / 70 / 50 m out | 1.7 m; 3.5°; 7.5 / 7.0 / 7.0 m | 1.6 m; 3.5°; 7.5 / 7.0 / 7.0 m | Pass |
| H4, white on the crest 60 to 80 m out | 99 % | 100 % | Pass |
| The height at the peak and 40 m along | 1.92 / 1.84 m | 1.92 / 1.84 m | |
| The steepest 15 m of the line | 7.6° | 9.5° | |
| The steepest face where a column breaks | 22.4° | 28.3° | |

The face the hold leaves unbroken, 5 m ahead of the white: 21.0° typically, over 27.6° one reading in ten, 31.1° at most, at a height
of 0.80 of the still depth (0.96 one in ten, 1.03 at most). The steepest unbroken face anywhere on the arms: 31.7°. No cell went
non-finite; the water's volume swings 1.6 %, as without it.

Seeds 2 and 3, Big, the steep part on top, the films and H1 are running. They come in the next commit.
