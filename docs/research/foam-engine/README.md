# The Canyon foam engine, part 1: power and the life of a section

*The builder (Claude Opus 5.6), 22 and 23 December 2026, on `claude/foam-engine` from c68227074. The plan is
[2026-12-21-canyon-foam-engine.md](../../superpowers/handoffs/2026-12-21-canyon-foam-engine.md); its part 2 is proposed in
[2026-12-23-foam-engine-part-2.md](../../superpowers/handoffs/2026-12-23-foam-engine-part-2.md).*

`?foamEngine=on` follows every metre of breaking crest at the Canyon and draws a plain graph of it over today's foam. It is
off by default and is not a look yet. The code is `src/wave/foamEngine/`, the graph `src/scene/FoamEngineMesh.ts`.

All numbers are from held Big Canyon B, seed 4 (the plan's Q24 address), 64 wave components, water stepped on the
processor. A step is 1/60 s, counted from the end of the spin-up (solver time 28 s, sea time 57.86 s).

## The section

The first wave on the outer arm toward −x, from x −155.5 to −146.5 m (ten columns).

| What | Measured |
| --- | --- |
| Who owns its breaking cells | One wave of the front, id 1000003 (group 1), until it is dropped near the shore; the cells then have no owner and the section goes on as one track |
| First white | Steps 73 to 277, the crest 110 to 88 m from the still waterline |
| Touchdown | Steps 142 (x −146.5) to 343 (x −155.5), 0.65 to 1.5 s after the first white, the crest 103 to 81 m out. At x −150.5: step 201, solver time 31.35 s, 96.5 m out |
| Foot (the last breaking cell; the white drawn today reaches further by step 606) | 4.1 to 4.6 m ahead of the crest while it rolls, 2.5 to 3 m near the shore. It travels from about 92 m out (x −150.5) to the still waterline: some 92 m in 18 s |
| Pace | 6.0 to 6.7 m/s, then 4.1 to 4.7 m/s inside 25 m |
| Power | 1.0 kW/m around touchdown, 3.4 at step 426, 5.2 at step 606 (the most read), 1 or less from step 846 but for 1.5 at the waterline |
| End | The feed stops at step 1264 to 1290, at the waterline; lace from about step 1379 to 1419 |
| Energy let in | 30 to 40 kJ a metre |

It is a good test piece because it stays one crest, lands once a column, in order along the crest but for one, and crosses 90 m of water.

## Which layer makes which white

Steps 330 and 426, each layer switched off in turn (`foamFilm`'s `layers`); the share of the picture that changes by more
than 14 of 255:

| Off | Low, 426 | Above, 330 | Above, 426 |
| --- | --- | --- | --- |
| Clumps | 0.5 % | 0.1 % | 0.8 % |
| Raised surface | 0.8 % | 0.7 % | 8.1 %, and the picture gets lighter |
| Lip | 0.0 % | 1.2 % | 1.5 % |
| All three | 1.1 % | 2.1 % | 10.3 % |

**Nearly all the white on this section is the water's own shading.** Switched off together, the three layers leave the
white where it was. The raised surface comes late: at step 330 it reaches x −139 and at step 426 x −148, 12 m and more
behind the first white, and where it is it greys the white more than it adds. The lip is a separate small shape beside the foam's end, and is missing at step 240.

## The power rule

A jump is a run of breaking cells down one column, joined over gaps up to 2 m. Two jumps in a column were never closer than
4 m, and all but 55 of 92,574 pairs were 12 m or more apart. **Power per metre = 1025 × (the jump's largest breaking strength) ×
(the loss of the whole step, from still water up to its highest breaking cell).**

The yardstick is the work the solver's own breaking eddies take out of the current, `−(q·viscous)/h` summed over the cells.
It cannot drive the foam itself: it swings in sign, is only the last substep's, and the graphics card does not hand it back
(`DEVICE_READBACK`).
Solver time 29 to 43 s, x −190 to 190, z −140 to 0, mean kW over the window; `r` and the middle ratio are per 1 s × 10 m × 10 m:

| Rule | 1 m grid (the game's) | Rows of 0.5 m | Columns of 0.5 m | Ratio to the eddy work, middle | r |
| --- | --- | --- | --- | --- | --- |
| Sum of the cells (as the air is fed) | 1173 | 2614 | 964 | 0.71, 0.81, 0.66 | 0.66 to 0.69 |
| Largest single cell | 703 | 875 | 594 | 0.41, 0.28, 0.37 | 0.66 to 0.67 |
| **Largest strength × the whole step** | **1233** | **1909** | **1038** | **0.81, 0.74, 0.76** | **0.81 to 0.86** |
| The solver's eddy work | 1382 | 2422 | 1217 | 1 | 1 |

- The chosen rule follows the eddy work best on every grid, and its ratio moves least.
- Its watts still change with the grid, because the sea does: with rows of 0.5 m the solver itself loses 75 % more there.
- Taken up to the crest instead of the highest breaking cell, it counts 1.7 times the eddy work, so it is not.
- It counts the breaking behind each front in full (`feltBreaking`). The whitewater's strength, which the air is fed, is
  thinned for the picture while a section is young: those cells keep 66 % of their energy, 14 % of the total.
- Over 34 s the tracks took in 38.43 MJ and missed 0.004 MJ (jumps under 50 W/m); held + thrown + body + spent balances to
  one part in 10¹³. The solver's eddies took 45.3 MJ, the cell sum 33.0 MJ.

`FoamField.boreDissipation`'s comment said m³/s³; it is m⁴/s³ and now says so. The number was right.

## The life

Rules and constants are in `foamSections.ts`. The body's 3 s and the feed's quarter are set by judgement, not measured.
Over 34 s and 400 columns: 1171 formations, 1124 landings, 37 merges, 338 times a head was fed again, and 173 breaks on a
crest that had already landed, taken up without a second landing. 12 formations still followed a collapse on the same crest
within 8 s, all within 9 m of the waterline and none over 0.7 kJ a metre.

The raw power swings by a fifth about its own half second, as the crest crosses the solver's rows. The two stores smooth
it (the body to 0.1 %), so a drawing should read them and not the raw power.

## Unchanged by it

`ride-same.ts`: a surfer put on the face at solver time 31.5 s at x −162, upright 5.2 s along the wave, turned back into the
foam and fell. 961 steps, off against on: water height, both flows, breaking, felt breaking, felt roller, air, its depth,
turbulence, board and rider are the same bits at every step. Drawn every step or every third, the 4014 events are the same.
With the graph hidden, all 24 pictures (six steps, four cameras) are the same pixels as with the switch off.
On the normal page, with the sea in its worker and the water on the graphics card, the sections arrive and are drawn (664 to
730 at once) with no error; whether a ride is the same there was not compared.
One step costs 0.22 ms on the processor, with other work running.

## To run it again

`trace.ts` (breaking cells and the eddy work), `rules.py` (the table above from it), `sections.ts` (events and tracks), `ride-same.ts` and `shoot.mjs` say how in
their first lines. The shot is [shots/section.json](shots/section.json): four cameras, 1280 × 720; the low, rear and above cameras run with the crest at
6.35 m/s, the side camera stands still. The large files are not kept.
