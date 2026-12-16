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
