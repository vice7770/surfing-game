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

**Its lines, the steep part off** (Practice seeds 1, 2 and 3 and Big seed 1, 120 s each, the straight bed with the break free beside it;
the design's probe and readers, `canyon-straight-2026-12-15/build/`):

| | Practice 1 | Practice 2 | Practice 3 | Big 1 | |
| --- | --- | --- | --- | --- | --- |
| H2, the white along the start peak's −x arm, m/s (today's bed in brackets) | 9.6 → **5.0** (4.4) | 6.2 → **5.0** (4.6) | 5.7 → **5.0** (6.6) | 5.6 → **4.2** (4.6) | **Pass** |
| …along the far peak's +x arm | 5.0 → 5.0 | 4.1 → 4.2 | 4.7 → 5.0 | 11.6 → 5.0 | |
| H3, off the line, m | 1.7 → 1.6 | 2.1 → 2.0 | 1.8 → 1.9 | 3.2 → 4.3 | See below |
| …the tilt | 3.5 → 3.5° | 3.7 → 3.7° | 1.9 → 2.7° | 6.4 → 6.7° | See below |
| …the −x end ahead at 90 / 70 / 50 m out, m | 7.5 / 7.0 / 7.0, the same | 4.4 / 3.5 / 3.4 → 4.5 / 3.5 / 3.4 | 2.8 / 2.8 / 4.6 → 2.8 / 2.5 / 4.6 | 3.0 / 5.4 / 2.0 → 2.5 / 3.2 / 1.8 | Pass |
| H4, white on the crest 60 to 80 m out | 99 → 100 % | 98 → 98 % | 82 → 86 % | 79 → 81 % | **Pass**, no limit needed |
| The height at the peak / 40 m along, m | 1.92 / 1.84, the same | 1.91 / 1.82 → 1.91 / 1.89 | 2.47 / 2.25 → 2.37 / 2.30 | 2.13 / 2.38 → 2.15 / 2.19 | |
| White joined to the tip 1 s after the first break: today's bed / straight / held (median, and the most), m | 28 (42) / 24 (28) / **14 (14)** | 20 (28) / 14 (24) / **12 (14)** | 24 (32) / 20 (24) / **14 (14)** | 10 (36) / 0 (30) / **5 (14)** | |
| The water's volume swings; the fastest water; non-finite cells | 1.6 %; 4.4 m/s; 0 | 1.6 %; 3.8 m/s; 0 | 1.7 %; 4.3 m/s; 0 | 3.0 %; 5.2 m/s; 0 | |

- **H3 by the letter misses twice, and both are the reader's window, not the wave.** The reader takes each wave's worst reading from
  its first foam on, and the hold moves a wave's first foam.
  - Practice seed 3's tilt: the held run counts one wave more. Over the eight waves both count it is 1.95 → 2.05°.
  - Big seed 1's "off the line": five of the six waves are the same within 0.5 m. The sixth reads 1.8 → 5.4 m because its window
    starts earlier; followed moment by moment its line is the same in both runs (2.0 m growing to 7.0 m as it runs in, the tilt within
    0.6°). Read where the crest at the tip is 90, 70 and 50 m from the beach, the same places on both runs, Big seed 1 is 1.9 → 1.9,
    2.1 → 2.1 and 2.0 → 2.0 m off the line, and tilted 6.0 → 6.1, 5.9 → 6.1 and 5.0 → 5.3° (`build/waves.py`).
  - Big seeds 2 and 3, the waves both runs count: seed 2, eight waves, every one the same within 0.3 m and 0.6°; seed 3, nine waves,
    eight the same within 0.4 m and 1°, one 4.3 → 5.7 m and 13.7 → 18.2°. At the fixed places seed 2 reads 1.3 → 1.5, 1.5 → 1.5 and
    1.4 → 1.2 m, seed 3 1.6 → 1.7, 2.7 → 3.0 and 2.9 → 3.1 m; the tilt is within 0.5° everywhere. The −x end's lead at 50 m out
    grows from 6.0 to 9.0 m on seed 3 and nowhere else. The coordinator settled the line at Big on these; 6 m/s was not run.
- **Why Big's pace is under the hold's 5 m/s.** The hold only delays. Column to column along the arm, 68 % of the steps take one
  tick of the hold (0.15 to 0.25 s), and 17 % take longer because the crest there is not yet breaking when its column is freed. On
  Practice seed 1 it is 95 % and none. That is the sea's own.
- **"Today 4.4 m/s" on seed 1 is not a steady pace.** Today's white runs 28 m in its first second and 34 m in two, then crawls and
  stops at the channel (39, 42, 44, 46, 48, 50 m after 3 to 8 s). Held, it walks: 14, 18, 24, 28, 34, 38, 44, 48 m.
- **The take-off section stops closing out:** a second after the first break 12 to 14 m of white are joined to the tip at Practice
  (14 m at most), where today it is 20 to 28 m (up to 42 m). At Big 5 m (14 at most) against 10 m (up to 36 m).

**The face the hold leaves unbroken ahead of the white,** on the start peak's −x arm (the steepest 2 m of the face, and the crest's
height over its still depth; `build/ahead.py`):

| Metres ahead of the white | 3 | 5 | 9 | 13 | 21 | 41 |
| --- | --- | --- | --- | --- | --- | --- |
| Practice 1: typical (one reading in ten over; the most) | 25.2° (28.9; 31.7) | 24.9° (29.1; 31.1) | 24.8° (28.5; 31.2) | 23.9° (27.9; 30.0) | 21.6° (27.4; 28.3) | 17.0° (24.0; 27.8) |
| Practice 2 | 21.1° (26.6; 29.6) | 20.6° (26.5; 30.2) | 19.5° (25.6; 30.5) | 18.5° (25.1; 29.3) | 15.9° (23.5; 28.9) | 11.0° (17.0; 25.2) |
| Practice 3 | 25.4° (29.8; 31.7) | 25.1° (29.9; 31.5) | 24.3° (29.5; 31.1) | 23.3° (28.8; 31.0) | 20.8° (27.6; 29.8) | 14.8° (23.7; 28.7) |
| Big 1 | 21.4° (28.9; 31.2) | – | 20.5° (28.9; 31.9) | – | 18.6° (28.0; 32.8) | 16.5° (26.6; 29.4) |
| Height over depth, typical (the most): Practice 1; Big 1 | 0.90 (1.03); 0.89 (1.34) | 0.90 (1.03) | 0.90 (1.02); 0.87 (1.11) | 0.87 (0.98) | 0.80 (0.94); 0.75 (1.04) | 0.67 (0.92); 0.68 (1.01) |

So the steep face stands right beside the white: 21 to 25° over the first 10 m, easing to 11 to 17° at 40 m. The steepest reading
on that arm is 31.7° at Practice and 32.8° at Big. Today's bed reads 17° five metres ahead of its white (the design's
screen). Where a column finally breaks, its steepest face reads 28.3° on seed 1 (22.4° with the break free).

**On today's bed** (`canyonLine` off, the hold on; Practice, seed 1, 60 s): the white does not stop where the crest bends. It walks at
5.0 m/s, 14, 18, 22, 28, 32, 38, 42 and 48 m joined to the tip after 1 to 8 s, and the crest is white 100 % of the time 60 to 80 m out.

**The white that goes out at Big, and the rule added for it.** The share of the time a broken crest stays white on the start peak's
arm, by its distance from the beach (the reader counts a breaking strength over 0.3):

| | 140 to 120 m | 120 to 100 m | 100 to 80 m | 80 to 60 m | 60 to 40 m |
| --- | --- | --- | --- | --- | --- |
| Big 1: free → held as first pushed → held with the rule | 92 → 99 → 100 % | 95 → 98 → 98 % | 97 → 97 → 96 % | 79 → 81 → 74 % | 81 → 78 → 79 % |
| Big 2: free → held as first pushed → held with the rule | 96 → 98 → 98 % | 90 → 86 → 86 % | 90 → 78 → **78 %** | 76 → 61 → **77 %** | 78 → 65 → **75 %** |
| Big 3: free → held as first pushed → held with the rule | 84 → 65 → **65 %** | 98 → 75 → **75 %** | 98 → 88 → 90 % | 89 → 85 → 85 % | 74 → 75 → 75 % |

- **The rule** (`CANYON_HOLD.keep`): a column the white has come to stays free for that crest for 2 s after its own white was last
  seen, over where the crest can be by then (it runs in at 4 to 8 m/s; 2 m of slack behind it, 8 m ahead). As first pushed, a broken
  crest whose white dipped under 0.15 for a moment was held again and could not break again until its neighbour's white freed it.
- **It mends seed 2 from 80 m in** (61 → 77 % and 65 → 75 %, the free sea's 76 and 78 %). **It does not mend seed 2 at 100 to 80 m
  (78 % against 90 %) or seed 3 from 140 to 100 m (65 and 75 % against 84 and 98 %).** That is a miss of the "no more than 10 points"
  line at Big, where the owner rides. At Practice the line holds on all three seeds.
  **Corrected in "The crest followed" below: in those rows the white does not go out. The reader's line of 0.3 sits on a weak break
  of 0.22 to 0.29 that is there in the free sea as well, and the coordinator withdrew this line for judging a keeping rule.**
- **What is left, as I read it [inferred, not tested; wrong, see the correction above]:** out wide at Big a first break often dies and the wave stands up again. Free,
  it breaks again wherever it steepens. Held, every column is held again 2 s after its white went, so the wave can only break again
  from the tip, at the hold's pace. A longer wait in the same band would let the next crest in (the band widens 4 m a second). The
  rule that would fit is to follow that crest itself, column by column, and keep it free for good. Not built.
- **The two checks the coordinator asked for:**
  - *Nothing runs ahead of the pace.* The white joined to the tip after 1 to 8 s is the same with the rule as without it: Big 2
    6, 15, 22, 26, 29, 32, 34, 37 m (36 at 8 s before), Big 3 0, 7, 20, 24, 28, 30, 31, 32 m (the same), Big 1 5, 5, 8, 11, 12, 13,
    14, 16 m (5, 5, 8, 10, 12, 12, 14, 17 before). Column to column, the steps shorter than a tick go from 13 to 20 % on Big 1, from
    7 to 10 % on Big 2 and from 4 to 7 % on Big 3, and a column before its neighbour from 3 to 6 %, 3 to 4 % and 3 to 3 %
    (`build/steps.py`). **So on Big seed 1 more columns break sooner than a tick with the rule than without it,** though the white
    joined to the tip does not run ahead. The pace there reads 3.6 m/s over 6 waves (4.2 before, 5.6 free).
  - *The next crest.* Two crests 0.6 m high or more follow one another in an arm's column at 42 to 48 m at the median at Big, at
    18 to 21 m for one pair in ten, at 10 to 12 m for one in a hundred, and at 5.5 to 7.5 m at the least (`build/gaps.py`; Practice:
    69 to 74 m, least 14 m). The kept band moves in with its crest, so the next crest comes inside it only if it follows within
    2 m plus the 4 m/s it can gain for 2 s, 10 m: one pair in a hundred at Big, none at Practice. So "never" does not hold at Big;
    "one pair in a hundred, and then only where the crest ahead has lost its white" does. With the 3 s and the fixed 8 m I first
    built it would have been one pair in five, which is why I changed it before measuring.

**On the graphics card** (the sea in the game's own worker, a real browser, `&compute=gpu`; Practice, seed 1, 45 s of sea; the drawn
foam's run along the start peak's arm read from the snapshot every 0.2 s; the page's console: no error):

| Seconds into the read | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Held, on the card: metres of foam from the tip | 27 | 32 | 37 | 42 | 47 | 52 | 57 | 62 |
| Held, on the processor in the same worker | 27 | 32 | 37 | 42 | 47 | 52 | 57 | 62 |
| Free, on the card (a later wave: 29 to 36 s) | 9 | 15 | 19 | 25 | 39 | 63 | 72 | 86 |

- **Held, the card and the processor read the same at every second of the 45 s** (the foam's run to the metre and the crest's place
  to the metre), and the white walks at 5.0 m/s: 5 m a second on each of the five waves.
- **The read-back is not late.** The device takes the held cells before its next step and the step's result is copied back before the
  hold reads it; a step prepared before a change is thrown away and made again. The pace on the card is the processor's.
- Free, the card's white runs 14 to 24 m in a second on that wave. The processor's free sea in the same worker was not run
  (the round closed first), so "equal without the hold" is not shown.

**H1, every other combination of switches, bit for bit: pass.** With no switch at all, every hash of the off-probe (the sea's state,
the surface, flow and air, the roller's table and its look, the curls, the felt water; 600 steps) equals the owner's build 6d5a163c at
the Canyon on his address, at today's Canyon, at the pool and at the reef. With `canyonLine=straight` alone, `canyonPocket=on` alone,
both together, and `canyonPocket=cap`, every hash at the Canyon on his address equals the code before the hold (8f502f10), on the
final code.

## The crest followed (the coordinator's rule 2)

**The order** (the coordinator, 2026-12-16, after e67c8e589): once a column's crest has broken, that crest is free there until it has
passed the beach, however long its white is gone; the next crest behind it is held from the start. It is followed by its own place in
the column (the highest water near where it was, moving in), not by a time and a band. About an hour for it; if it is not sound by
then, e67c8e589's rule stays and what stopped it is written down.

**The lines, registered at 05:18 UTC before any run of it** (Big, seeds 1, 2 and 3, 120 s, the straight bed, the steep part off; the
free sea and e67c8e589 beside it):
- **F1.** The share of the time a broken crest stays white on the start peak's arm is no more than 5 points under the free sea's in
  every row from 140 to 40 m from the beach (`persist.py`, its five rows 140 to 120, 120 to 100, 100 to 80, 80 to 60, 60 to 40 m).
- **F2.** The white joined to the tip after 1 to 8 s is unchanged, within 2 m at every second, against the hold as first pushed
  (`joined.py`, the medians).
- **F3.** No crest is freed before its own white. Read in the probe at every tick of the hold: a crest 0.3 m or more over the trough
  ahead of it that has never had white on it in that column, whose own cells are not held, with no white within 8 m of it in its own
  column or its neighbour's on the peak's side (the hold's first rule), in water deeper than 0.5 m. The line is none; what is counted
  is the crests and the crest-seconds.
- Then the bit-for-bit check on no switch and on `canyonLine=straight` alone.

**The result: it does not pass, and the game's code is back on e67c8e589's rule (free for 2 s after the white was last seen).** The
build and its test are in 87113b213 (`CanyonHold.follow`: up to eight crests a column, each moved in at every tick to the highest
crest from where it was to as far as it can have run, never seaward; let go in the shallows or after three ticks with no crest).
Big, 120 s, the straight bed, the steep part off; free / the hold as first pushed / the 2 s rule / the crest followed:

| F1, the sea's white on a broken crest (`persist.py`, strength over 0.3) | 140 to 120 m | 120 to 100 m | 100 to 80 m | 80 to 60 m | 60 to 40 m | |
| --- | --- | --- | --- | --- | --- | --- |
| Big 1 | 92 / 99 / 100 / 100 % | 95 / 98 / 98 / 98 % | 97 / 97 / 96 / 96 % | 79 / 81 / 74 / 74 % | 81 / 78 / 79 / 79 % | Pass, at the line (5 under at 80 to 60 m) |
| Big 2 | 96 / 98 / 98 / 98 % | 90 / 86 / 86 / 86 % | 90 / 78 / 78 / **78 %** | 76 / 61 / 77 / 77 % | 78 / 65 / 75 / 76 % | **Miss** (12 under at 100 to 80 m) |
| Big 3 | 84 / 65 / 65 / **69 %** | 98 / 75 / 75 / **81 %** | 98 / 88 / 90 / **90 %** | 89 / 85 / 85 / 85 % | 74 / 75 / 75 / 75 % | **Miss** (15, 17 and 8 under) |

- **F2, the white joined to the tip after 1 to 8 s, against the hold as first pushed:** Big 2 within 1 m, Big 3 the same. **Big 1
  misses at 7 and 8 s:** 5, 5, 8, 12, 13, 14, 20, 22 m against 5, 5, 8, 10, 12, 12, 14, 17 m. That is more of the crest staying
  white, not white ahead of the pace: the free sea reads 0, 0, 16, 18, 22, 26, 26, 26 m there, and 5 m/s allows 35 m by 7 s.
- **F3, crests freed before their own white: not none.** Big 1: 50 crests, 27 crest-seconds; Big 2: 123 and 263; Big 3: 29 and 13
  (of about 14,000 crests the probe follows a run, crests it loses and finds again counted twice).
  - One case read tick by tick (Big 2, the far arm, 99 to 102 s; `build/dbg.py`): one crest with two tops 6 to 8 m apart. The rear
    top had broken and was followed; its free rows reach 8 m ahead of it and covered the front top for 0.8 s before the front top's
    own white. **That is a real case: the 8 m ahead of a followed crest reaches a second top.** Then the probe lost the rear top for
    0.6 s and counted it again as a crest never white, for 10 s: that part is the probe's fault, and most of that case's seconds.
  - So the counts are an upper bound, and I have not separated the rest.

**What the F1 reading measures, which no rule of this kind can pass.** Drawn as a map (`build/whitemap.py`: a line a reading, a letter a
column of the arm), the readings that lower the share are columns ahead of the solid white that read white once and never again. One
of them read row by row, Big seed 2, 20 m off the tip, the wave first seen at 28 s (`FREEDEBUG` and `DEBUG` of `build/probe-hold.ts`):
- **Free:** the crest there breaks from 46.2 s on at a strength of 0.22 to 0.29, steadily, for the 4 s read. The reader's line is
  0.3, so it says the column has not broken until 50.5 s, and does not count it.
- **Held:** the column is released at 46.8 s and breaks at 0.34 for one tick, then at 0.26 to 0.28, steadily. The reader sees one
  white reading, starts its count there, and counts every reading after it as "no white".
- **So in those rows the white does not go out: the crest breaks as hard as in the free sea, a little under the reader's line.** The
  hold's release gives it one stronger tick, which starts the count. I showed it on one column of one wave; the maps of Big seed 3's
  waves at 39 and 72 s and Big seed 2's at 28 s have the same pattern (single white readings running out along the arm at the
  hold's pace, ahead of the solid white). [The cause for the other waves is inferred from the pattern, not read row by row.]
- **What was real is mended by either rule:** Big seed 2 from 80 m in, 61 → 77 % and 65 → 75 % (76 with the crest followed), where
  a broken crest was held again.
- **This also corrects what I wrote above** for e67c8e589 ("it does not mend seed 2 at 100 to 80 m or seed 3 from 140 to 100 m",
  and my reading that a first break dies out wide and can only restart from the tip): those rows are this reading, not a break that
  died.

**The drawn white on the same crests and moments** (what is seen and felt; `build/persist-drawn.py`, the drawn whitewater over 0.3),
free / first pushed / the 2 s rule / the crest followed:

| | 140 to 120 m | 120 to 100 m | 100 to 80 m | 80 to 60 m | 60 to 40 m |
| --- | --- | --- | --- | --- | --- |
| Big 1 | 67 / 61 / 69 / 69 % | 63 / 73 / 87 / 85 % | 78 / 78 / 86 / 86 % | 68 / 70 / 68 / 69 % | 65 / 65 / 74 / 75 % |
| Big 2 | 37 / 42 / 54 / 54 % | 50 / 55 / 59 / 59 % | 66 / 56 / 58 / 58 % | 60 / 54 / 72 / 73 % | 64 / 63 / 70 / 70 % |
| Big 3 | 32 / 41 / 42 / 46 % | 49 / 54 / 58 / 63 % | 64 / 73 / 77 / 77 % | 59 / 69 / 70 / 70 % | 62 / 59 / 57 / 56 % |

With the 2 s rule the drawn white is on the crest as much as in the free sea or more in 13 of the 15 rows; it is under it on Big 2
at 100 to 80 m (58 against 66 %) and on Big 3 at 60 to 40 m (57 against 62 %).

**What stopped rule 2,** in short: its line F1 measures a weak break against a line of 0.3, which no keeping rule changes; where the
loss was real the 2 s rule already mends it as well; the followed crest's free rows reach a second top 8 m ahead (F3); and on one
sea it leaves 5 to 6 m more white joined to the tip late in the wave (F2). Nothing was gained over e67c8e589 for the lines, so its
rule stays.

**The same F3 count on the 2 s rule** (Big seed 2, the same probe, 120 s): 76 crests and 65 crest-seconds, against the followed
crest's 123 and 263. A flagged crest is free with no white near it for 0.6 s at the median and 2.0 s at the most, which is the rule's
own limit: 31 of the 76 for 1 s or more, 7 for the whole 2 s. 17 of them are over 1 m high and 19 are within 40 m of the beach. The
longest are the second top of the same wave on the far arm that the followed crest freed. Of the 464,000 crest-ticks the probe
judged, 0.07 % are flagged. The probe's double counting is in this number as well. Not mended (the coordinator's word).

**The coordinator's decision on these:** the 2 s rule is the held break; F1 is withdrawn as a line, and the drawn white on the same
crests is the reading that counts.

**Not done:** the reader at the hold's own line of 0.15 on both seas (the rows hold only 0.3; the coordinator does not need it);
rule 2 with less than 8 m ahead of a followed crest.

## The drawn foam under the hold

**The coordinator's finding** (the real game, Big): under the hold the sea's white ran at 5 m/s and the drawn foam at about 3, so the
foam was drawn 8 to 16 m short of the sea's white and the steep part sat on the lagging front. On the bench, the hold as first
pushed (Practice, seed 1, 40 s, both switches; `front-probe.ts`, `front.py`): the drawn front within 2 m of the sea's white 15 % of
the time on the start peak's arm, a median 5.5 m short, with up to 16 pieces of foam on one crest.

**What was wrong, and what is changed, under the hold only:**
1. **One crest made many pieces.** A report in a column a wave had already joined started a new wave with its front back at that
   column. Now a report on a joined column's own crest is the same break (`SpillingGroup.sameBreak`).
2. **The front could not make up ground.** It was held to the hold's own pace. Now it may run a fifth faster, and a metre a second more
   for each metre it is behind (`HELD_FRONT_SLACK`, `SpillingFront.update`). With no limit it would jump a metre at each tick.
3. **The foam heard of a column only from a break of 0.3,** where the hold calls 0.15 white, and not at all off the bar. Now the hold
   tells the foam front where its white is, once a tick (`CanyonHold.onWhite`): each column joins the arm's wave whose crest it
   lies on. White at the tip and in the arm's first three columns, further out than 40 m from the beach, may start a crest's foam:
   a crest whose tip broke weakly had no foam at all until a stronger column far along started it (seed 2: 24 % of readings short
   by more than 2 m, 13 m at most, before this).

**The line** (from 1 s after a wave's first white: the drawn front within 2 m of the sea's white 90 % of the time; the steep part's
front within 2 m of the drawn one):

| | Start peak's −x arm | Far peak's +x arm |
| --- | --- | --- |
| As first pushed, Practice 1, 40 s | 15 %; 5.5 m short at the median, 13.4 m at most; 5 pieces a crest, 16 at most | 21 %; 5.7 m; 9 pieces, 13 at most |
| After 1 and 2 and the hold's own white, Practice 1, 100 s | **100 %**; 0.2 m; one piece | **92 %**, 6 % short by more than 2 m (one wave whose foam started late) |
| …Practice 2, 45 s, with the start from the arm's first columns | **97 %**, never short by more than 2 m | **99 %** |
| The steep part's front within 2 m of the drawn one | 100 % | 100 % |

**On the final code** (e67c8e589's rule, both switches, 100 s each; the share of readings with the drawn front within 2 m of the
sea's white, a reading with no foam drawn counted against):

| | Start peak's −x arm | Far peak's +x arm | |
| --- | --- | --- | --- |
| Practice 1 | 100 %; 0.4 m at the median, 1.9 m at most | 97 % | **Pass** |
| Practice 2 | 96 % | 96 % | **Pass** |
| Practice 3 | 100 % | 99 % | **Pass** |
| Big 1 | 92 % | **82 %** | Start arm passes; **the far arm misses** |
| The steep part's front within 2 m of the drawn one, all four seas | 100 % | 100 % | **Pass** |
| The steep part beside water that is not white (its front past the sea's white by more than 2 m): Practice 1, 2, 3; Big 1 | 0, 2, 0 %; 5 % | 2, 4, 0 %; 11 % | |

- **Big's far arm:** the drawn front is short of the white by more than 2 m in 1 % of readings, no foam is drawn in 4 %, and in 11 %
  the drawn front is past the sea's white, by up to 52 m. It is mostly three of that arm's eight waves (at 44, 80 and 110 s); on the
  start arm four of ten (6 % of readings). [Inferred, not read tick by tick: the weak break at Big (0.15 to 0.3) opens gaps of over 6 m in
  the sea's white along the crest, where the probe stops following it, while the foam once drawn stays.] At Practice it is 0 to 3 %.
- **Today's game, the hold off** (Practice 1, 100 s; nothing changed there): the drawn front is within 2 m of the sea's white 50 % of
  the time on the start arm (2.0 m short at the median, 8.2 m for one reading in ten, 3 pieces a crest, 19 at most) and 64 % on the
  far arm. With the steep part on, on today's bed: 22 % and 45 % (5.2 and 2.7 m short at the median). So the old case has the same
  flaw, and under the hold it is gone at Practice.
- **Where the white body starts behind the drawn front** (the drawn table, the median): under the hold with the steep part on, the
  first foam 5 m back, half strength and the whole raised body 7 m back, on all four seas (Big's far arm 6 and 8 m). Today's game:
  2 m and 4 m. Today's bed with the steep part on: 3 m, and 5 to 6 m. So measured, the body starts about a metre further back than on
  today's wave with the steep part on, and 3 m further back than in today's game. (The lip's flight alone gave me 4.1 to 4.6 m
  against 3.7 m; the steep part's own foam rules add the rest. The coordinator has left this.)
- **The clear lip behind the drawn front** (its slices within 10 m of the front): under the hold at Practice it is missing in 0 to
  2 % of readings (1.0 s at the longest); at Big seed 1 in 10 % on the start arm (1.7 s at the longest) and 6 % on the far arm
  (2.4 s). Today's game at Practice: 3 % (1.0 s) and 10 % (2.4 s). So today's wave drops the lip as well, and Big drops it more. Which
  condition drops it is not looked into (the coordinator: not now).

## The steep part on top of the hold

Practice, seed 1, 120 s, the start peak's right arm, the final code, `canyonPocket=on&canyonLine=straight&canyonHold=on` (5 m/s);
checkpoint 1's probe and readers, [pieces.py](pieces.py) and [forms.py](forms.py). Today's bed without the hold beside it (the
approved shape, foam at 3.8 m/s).

| | Today's bed, no hold | Straight bed, no hold | Straight bed, held at 5 m/s |
| --- | --- | --- | --- |
| The face beside the leading foam, 0 / 2 / 4 / 6 m ahead, after its first 3 s | 40.8 / 39.9 / 34.4 / 28.1° | 22.9 / 22.4 / 22.1 / 21.8° | **37.6 / 35.4 / 30.6 / 27.0°** |
| At 2 m: 25 % of the height, half-way, 80 % | 31.5 / 39.9 / 33.7° | – | 25.4 / 35.4 / 32.1° |
| The bottom's radius at 2 m and at 4 m | 1.73 m, 2.48 m | – | 3.16 m, 4.37 m |
| A crest carries one piece of foam | 37 % of readings | 12 % | **100 %** |
| The steepest section within 3 m ahead of the foam; behind it | 64 %; 26 % | – | 64 %; 11 % |
| S7, the longest stretch with the steepest metre over 1 m behind, crest by crest | 0.30, 0.05, 0, 0.05, 1.30, 0.45, 0, 0.60 s | – | 0.05, 0.20, 0, 0, 0, 0, 0, 0 s |
| S1, the change in 0.05 s at 0 / 2 / 4 m, 95th percentile | 1.3 / 1.3 / 1.4° | – | 1.6 / 1.8 / 1.8° |
| S2, rises again within 12 m: median, 90th percentile | 0.3°, 3.4° | – | 0.9°, 3.5° |
| The face 2 m ahead reaches 28 / 30 / 35°, seconds after a crest's first moving foam (median of 8 crests) | 1.5 / 1.6 / 2.1 s | – | 1.7 / 1.8 / 2.3 s |
| …and from 3 s on: median (lowest tenth, highest tenth) | 38.6° (22.4, 40.1) | – | 35.2° (21.1, 38.4) |
| The steepest reading anywhere | 45.5° | 45.6° | 44.9° |

- **At 5 m/s the steep part forms as fast and stands beside the foam all the time,** on one piece of foam. It is about 4° lower at
  the foam and 2 m ahead (37.6 and 35.4° against 40.8 and 39.9°) and has a rounder bottom (3.2 m against 1.7 m at 2 m). Its angles
  and squeeze were not retuned: the curve is the approved one. It grows at the same rate a second while the foam passes it faster
  [inferred from the rule; not measured apart].
- **A shape that looks different goes to the owner with a picture before it replaces the approved one** (the coordinator). The film
  of this run was made before the last two rules (`pocket3/film-hold-pocket/` in the scratch folder); no still of it is on the branch.
- **At 3.8 m/s on seed 1** (what the pace costs the shape): not run. The coordinator put the steep part's own list after the
  straight, held wave, and the round closed first.
- The coordinator's rides (Big, sea 4) put the steep part after the straight, held wave: the surfer falls on 25° and more with today's
  balance. The shape stays as approved.

## What the films of the held wave show

Seed 1, Practice, the hold on, the steep part off, a real browser, the page's console read (no error; `pocket3/look-hold`,
`pocket3/film-hold`). They were filmed before the last two rules (the tip's own columns, the kept-free rule), which matter little at
Practice.

- **The white's edge steps.** From the film's nearer cameras, 15 to 25 m from the edge at 3 to 4 m above the water, the edge holds
  for 4 to 6 film frames (30 a second) and then moves on about a metre, at the hold's beat
  ([twelve frames in a row](film/held-edge-twelve-frames.jpg)). I read frames, not motion, so I cannot say how it looks at full speed.
  **From the game's own camera with the rider waiting at the start, no foam is in view at all** (he sits outside the break and the
  camera looks out to sea), and I did not ride, so there is no picture from 8 to 15 m beside a rider. The cure, if the owner sees
  it, belongs in what is drawn: a column's foam lights over 0.15 s and the next column follows 0.2 s later, so a lighting time of
  one tick would let one column rise as the last one finishes. Not built.
- **The white body starts behind the drawn front by the lip's flight:** a column turns white 0.6 √H s after the front reaches it
  (0.83 s at 1.9 m, 0.93 s at 2.4 m). At 5 m/s that is 4.1 to 4.6 m; at today's 4.4 m/s it is 3.7 m. The coordinator has left it.
- **The clear lip that goes and comes** (the coordinator's film, 10.4 to 11.6 s): counted in "The drawn foam under the hold" above
  (it is missing in up to 10 % of readings at Big, and on today's wave as well); which condition drops it is not looked into.
- **The film from above at Big,** today's wave over the straight, held one, the same sea and waves at real speed, 22.5 s, the steep
  part off: `pocket3/asmg-out/held-wave-from-above-big.mp4` in the scratch folder, [four moments of it](film/from-above-today-and-held-big.jpg),
  its [recipe](film/lookbig-ride.json) and [cut](film/held-wave-from-above-big-cut.json). **It was filmed on e67c8e589's rule:** its
  held half between 05:10 and 05:13 UTC on the code committed at 05:04, before rule 2 was begun at 05:18. Both pages' consoles: no
  error. What the frames show: the crest lines are straighter on the held side, most clearly on the left peak, where today's V is
  gone; the foam patches sit at the same places and are about as long. From 190 m up the way the white runs along the wave is hard
  to tell apart. I read frames, not motion.

## What a person would see at Big: today against `canyonLine=straight&canyonHold=on`

Big, seed 1, 120 s, the steep part off, the 2 s rule (the only Big sea run on today's bed; the film above is this sea).

| | Today | Straight, and the break held |
| --- | --- | --- |
| **The start peak's wave from above:** off a straight line, with its crest 90 / 70 / 50 m out | 3.2 / 4.5 / 5.0 m | **1.8 / 2.1 / 2.0 m** |
| …its open end ahead of the peak (the V) | 11 / 13 / 14 m | **2 / 2 / 0 m** |
| …its steepest 15 m against the beach | 21.8° | 16.7° |
| **The far peak's wave:** off the line; tilt; steepest 15 m | 3.5 m; 6.0°; 18.4° | **2.5 m; 3.8°; 13.1°** |
| **The middle peak's wave:** off the line; tilt; steepest 15 m | 3.1 m; 7.8°; 23.4° | 3.6 m; 5.8°; 21.8° |
| **How the start peak's wave breaks toward the open side:** white joined to the tip after 1, 2, 3, 5 and 8 s | 10, 14, 34, 36, 36 m: 34 m of it goes white inside 3 s (36 m in the first second at the most), then it stops | 5, 5, 8, 12, 16 m: it walks, 14 m in the first second at the most. On seeds 2 and 3: 6, 15, 22, 29, 37 m and 0, 7, 20, 28, 32 m |
| **The drawn white on a broken crest,** 140 to 40 m out in five rows of 20 m | 69, 68, 66, 58, 75 % of the time | 69, 87, 86, 68, 74 % |

**Not good yet:**
- **The middle peak is not straightened.** Nothing was changed there. On this sea it tilts 5.8° at the median and 22° over its worst
  15 m; the design's reading is a lean of 8 to 10° toward the channel beside the bowl.
- **On this sea the held white walks slowly,** 16 m in 8 s, because the wave breaks weakly there (a strength of 0.22 to 0.29). On
  seeds 2 and 3 it walks 32 to 37 m in 8 s.
- **The white's edge moves on in steps of about a metre at the hold's beat.** Seen in frames at Practice from 15 to 25 m; not judged
  in motion, at Big, or beside a rider.
- **The drawn foam on the far peak's arm** is within 2 m of the sea's white 82 % of the time, under its line of 90 %.
- **The clear lip behind the front** is missing in up to 10 % of readings, for up to 2.4 s at a time.
- The steep part is off in all of this.

## The held break: tests, and what is not checked

- `tsc -b`: clean.
- `src/wave/CanyonHold.test.ts` (3): the rule column by column, the pace as the tick, the kept-free band and its 2 s, the limit, and
  what it tells the foam front. `src/wave/BoussinesqSolver.test.ts`, "held" (2): the two fields rewritten and restored, the cells
  listed for a device, and a held stretch of bed that does not break until it is freed. `src/wave/gpu/GpuBoussinesq.traffic.test.ts`:
  the device reads the solver's two fields at every step, as runs, with no whole layout sent. `src/wave/SpillingFront.test.ts`: one
  wave a crest on a held arm, a break off the bar joined and not started, the front closing a gap. `src/game/PhysicalMode.test.ts`:
  the switch, its pace, its limit and its pin.
- With them, all passing: the device's four test files, `boussinesqWgsl`, `pocketBand`, `PhysicalMode` whole.

**Not checked, or open:**
- **At Big the drawn front misses its line on the far arm** (82 % on seed 1), and the 2 s rule frees a crest before its own white
  for up to 2 s (76 crests in 120 s on seed 2). Neither is mended.
- Not run: the steep part at 3.8 m/s; the processor's free sea in the worker beside the card's; the drawn front on Big seeds 2
  and 3; today's game at Big for the drawn front and the lip.
- Written down for later, at the coordinator's word: the middle peak's lean (the design's shallower channel, 0.8 m below the bars,
  5 to 7° in the linear screen, never run in the solver), and which condition drops the clear lip behind the front.
- Seeds 4 and 5 were not run or read. No ride. No frame rate: the hold walks two arms' columns five times a second and the device
  sends a few hundred cells each time.
- The far peak's arm is in the numbers and not in a film. Medium was not run with the hold.
- A sea taken over or restored keeps the cells it held until the next tick (a fifth of a second).
