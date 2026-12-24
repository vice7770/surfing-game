# The Canyon foam engine: what is built and measured

*The builder (Claude Opus 5.6), 22 and 23 December 2026, on `claude/foam-engine` from c68227074. The plan is
[2026-12-21-canyon-foam-engine.md](../../superpowers/handoffs/2026-12-21-canyon-foam-engine.md).*

`?foamEngine=on`, off by default. It follows every metre of breaking crest at the Canyon (part 1), works out how much foam has
to lie there (part 5), and moves and draws that foam as single pieces, live on the graphics card (`src/scene/foamLive/`,
[LAWS.md](LAWS.md)). There is no body of foam and no recording. An earlier drawn roller (parts 2 and 3) was closed on
23 December 2026; its code, files and pictures are on `claude/foam-live` only.

All numbers are from held Big Canyon B, seed 4 (the plan's Q24 address), 64 wave components, water stepped on the
processor. A step is 1/60 s, counted from the end of the spin-up (solver time 28 s, sea time 57.86 s).

## Part 5: what the breaking line asks of the live foam

This part is the way from the sea to
those pieces: the door (`breakLine.ts`) and what each of its rows asks for (`foamBirths.ts`). The laws: LAWS.md beside this file.

**The door** has a row for each place on a breaking line, in numbers any wave can give. Three were missing on the Canyon and are read now:
the depth of the water ahead and how far the crest stands over it (`BreakingPower.ahead`, `tall`: the solver's surface as far beyond the foot as
the foot lies from the crest), and where the lip lands (the spilling curl's `landing`). Rolling and landing power are what a section has lost since the last state
the page read, so a page that misses states misses no energy. A landed lip gives up what it held with an e-folding time of 0.25 s.

**The front** (`foamFront`): the foam F that has to lie there follows the roller's balance, dA/dt = P/ρc² − A gβ/c. So it is P/(0.45 ρgcβ) while the power lasts, and builds up
and fades with c/gβ. It stays with the place: a section that changes its number takes over what lay there.

Waves the game doesn't have, through the same code (β = 0.3; thrown pieces seen from 6 m):

| kW a metre | H, pace | F, m³ a metre | length | mean depth | fades by e in | thrown at the landing | in pieces |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0.7 | 0.7 m, 3.8 m/s | 0.14 | 1.2 m | 11 cm | 1.3 s | 0.07 m³ a metre | 161 a metre |
| 2.7 | 1.2 m, 6 m/s | 0.33 | 1.9 m | 17 cm | 2.0 s | 0.16 | 199 |
| 10 | 2 m, 7.5 m/s | 0.98 | 3.3 m | 30 cm | 2.6 s | 0.40 | 284 |
| 20 | 2.6 m, 8.5 m/s | 1.73 | 4.3 m | 40 cm | 2.9 s | 0.61 | 332 |

The account (`foamAccount.test.ts`, a strip of single pieces on the processor that fills up what is missing): 91 to 95 % of F lies there at 0.5, 2.65, 7.6, 10 and
20 kW, and the foam born each second is 0.53, 0.91, 0.93, 0.95 and 1.04 of what the power pays for. At 0.5 kW the mass is only four cells long and its
pieces stay 2.1 s in the place of 1.2.

**With the old reading of the power** (POWER.md has the front's numbers with the new one, 3 to 7 times as much foam). On the Canyon, seed 4, 40 s, one pass (`births.ts`), all rows that hold more than 0.02 m³ a metre:

| | Medium: middle, highest tenth, most | Big: middle, highest tenth, most |
| --- | --- | --- |
| rolling power, kW a metre | 0.43, 1.4, 14.8 | 2.3, 5.9, 28.5 |
| F, m³ a metre | 0.06, 0.13, 0.57 | 0.23, 0.55, 1.7 |
| length, m | 0.8, 1.2, 2.5 | 1.6, 2.5, 4.3 |
| mean depth, cm | 7, 11, 23 | 15, 23, 39 |
| rows | 293, 388, 419 | 542, 678, 709 |
| pieces thrown a second | 17, 78, 447 | 164, 402, 1870 |
| most in one step | 15 | 66 |

- **A number that changes empties nothing:** a place lost more than a fifth of its foam in a step 7 times in 652,543 on Big (663 times if the foam were kept by number), 5 in 216,146 on Medium.
- **Where the account doesn't close:** on Big 22 % of the foam paid for is more than the crest can carry (0.35 H²) and is left out. All but 4 % of that lies where
  the water ahead is under 0.4 m deep, at the slow last bores; over 0.8 m of water it is none (counted over 15 s).
- **Of the foam thrown** 97 % is born as pieces on Big and 93 % on Medium; the rest is over dry sand or left when a section goes. A weak landing far away makes less
  than one piece a metre: what is left goes on to the next metre of crest until it makes one.
- **Cost**, with the machine busy (load 30 to 55), the middle of the steps: the door 0.05 to 0.08 ms, the births 0.15 to 0.28 ms.
- **The front's drops can be switched off** (`births.drops`): the live foam's motion throws the same share of the water itself, and it must not fly twice.

**After a landing** the mass grows (still with the old reading of the rolling power, so today it grows faster; the middle of each group's landings, Big; the strongest tenth has 9.0 kW a metre and Medium's strongest 1.3). A landing lip's own water starts it: the 0.7 that isn't thrown up is there at once (LAWS.md; until 23 December it was counted nowhere, and the middle, the strongest tenth and Medium's strongest stood at 0.04, 0.33 and 0.05 m³ after half a second). The lengths follow from F by the law:

| | at once | 0.5 s | 1 s | 2 s | thrown by then, at 0.5 s and in all |
| --- | --- | --- | --- | --- | --- |
| middle: F, length | 0.01 m³, 0.2 m | 0.07 m³, 0.9 m | 0.10, 1.0 m | 0.15, 1.3 m | 0.045, 0.051 m³ a metre |
| strongest tenth | 0.07, 0.9 m | 0.68, 2.7 m | 0.85, 3.0 m | 0.95, 3.2 m | 0.53, 0.61 |
| Medium, strongest tenth | 0, 0 | 0.06, 0.8 m | 0.10, 1.1 m | 0.14, 1.2 m | 0.030, 0.035 |

## If the pile is sunk into the wave (`sinks: 0.45`, off)

The owner has not chosen it yet. Two pieces of work belong to it, both in `FoamPieces.ts`, none in the motion:

- **Pieces drawn for nothing.** Over a film of 5.5 s, 28 % of the pieces within 40 m lay wholly under the water by their counted
  size, and 14 % (10 to 20) as large as they are drawn; without the sinking 0.3 and 0 %. They must still move, since they carry the
  pile above them. No mark from the motion is needed: the vertex program works out `over`, the piece's height over the water. Do that
  right after `radius`, before the three looks at the pile, and leave when `over < - radius`: the corner already stands outside the
  picture there. A piece that is drawn longer than wide needs its longer half. Not built and not timed.
- **Straight undersides near the eye.** From the surfer's place, small clumps that rise through the surface in front of the wall end in
  a straight cut for some three pictures; from 8 m it can't be seen. Read in the code, not tried: each piece is a flat picture that faces
  the eye, and where it meets the water the cut is a line. In the sunk pile 47 % of the pieces are cut so, against 24 % without. In the
  wall others lie before the cut. A clump by itself lies so deep that the water cuts it near its middle, where it is widest.
  The motion's half of the cure is in (`foamSinks`): only foam half a metre deep or more sinks by the law's whole share, 10 cm of it 1 cm.
  The wall stands as before (37 and 39 cm over the crest, 35 and 37 without it), its foot is fuller, and at the same 13 looks 11 % of the pieces
  lie hidden under the water, as drawn, instead of 17. Clumps with a straight underside are still there: 45 % of the pieces are cut, against
  47 before. So the drawing's half is needed too: a piece that fades over its last few centimetres, along its own torn rim. That
  needs the height over the water as a varying of its own, since `vFpDry` stops at zero.

## The light on the live pieces (24 December 2026)

The pieces take the sun and the sky the flat foam takes, and a thin edge with the sun behind it glows (`LAWS.md`, "Light"). Measured
under the big-wave light (`waterMood=bold`), Canyon seed 4, 1280 x 720, with the page's own tint over the picture hidden; brightness of
the pile out of 255, darkest 5 % / middle / brightest 5 %, one moment each:

| Place | Before | Now | Its upper edge now |
|---|---|---|---|
| 8 m, ordinary crest | 214 / 231 / 237 | 170 / 203 / 231 | 229 |
| 8 m, another ordinary crest | 210 / 230 / 237 | 161 / 200 / 231 | 230 |
| 8 m, big landing | 202 / 219 / 234 | 136 / 184 / 240 | 239 |
| 3 m, ordinary crest | 212 / 231 / 238 | 164 / 200 / 222 | 230 |
| 3 m, big landing | 200 / 214 / 230 | 131 / 156 / 226 | 208 |
| 30 m | 215 / 231 / 237 | 179 / 210 / 235 | 226 |
| Ride | 204 / 224 / 235 | 144 / 189 / 230 | 231 |

It reads no further textures; what it costs in time is not measured.

**Known fault: dark scraps in front of a big landing, seen from 2 to 4 m.** The lowest scraps, up to 25 cm over the water, are darker
and bluer than the flat foam they lie on (which is at about 190). The wall behind them takes their sun; the flat foam is not shaded by
it. A rule by the foam's depth misses most of them, because the pile's map counts 12 to 60 cm of foam there although few pieces are
drawn. A rule by the height over the water lights them, but it also lights the foot of every pile: at 8 m the darkest tenth goes from 157
to 184 and the spread from 64 to 42. So neither cures it, and the scraps stay as they are.

### Softer from piece to piece (24 December 2026, later)

From 2 to 8 m single pieces in a big landing read as torn paper, each with a tone of its own. The cause was the shade in the hollows,
which fell off within 2 cm of height, and the glow of the thin edge beside it: a glowing piece stood right before a darkened hollow. Now
the hollow's shade goes over 7 to 12 cm, the glow hangs on how the pile falls away and only to a fifth on the piece's own height, a
piece's own relief counts half as much, and the depth comes from the soft shade by how much foam lies over a place. Sums and constants
only; the time is not measured.

How often two neighbouring points inside the foam differ by more than 25 and by more than 12 of 255, the same held second in each pair:

| Place | Over 25, before / now | Over 12, before / now |
|---|---|---|
| 8 m, big landing | 4.7 / 2.6 % | 14.7 / 9.7 % |
| 3 m, big landing | 5.8 / 2.8 % | 16.1 / 10.0 % |
| 3 m, a later one | 2.8 / 1.3 % | 11.0 / 6.1 % |
| 8 m, ordinary crest | 1.3 / 0.3 % | 9.0 / 3.5 % |
| Ride | 6.5 / 3.0 % | 20.4 / 11.9 % |

The aim was 1.5 and 7 % in the big landing at 8 m. It is not reached: the versions that got there or near it lost the depth. In the clip
the inside of the pile has 0.0 and 0.2 % (one still, smoothed by the video).

The brightness of the pile, darkest 5 % / middle / brightest 5 %, moved by more than the 5 that had been set as the limit for the three
accepted pictures. They were looked at and taken with that known. The table further up is older than this change.

| Place | Before | Now |
|---|---|---|
| 8 m, ordinary crest | 172 / 205 / 233 | 181 / 201 / 228 |
| 30 m | 182 / 207 / 232 | 179 / 200 / 223 |
| Ride | 140 / 185 / 220 | 150 / 182 / 216 |
| 8 m, big landing | 144 / 189 / 231 | 151 / 187 / 227 |

**Two weak points, for the round that makes the foam cheaper:** at 30 m the front is 7 to 9 darker in its middle and its bright end, a
little greyer; at 8 m the hollows of an ordinary crest are 9 lighter, so its lobes run together a little.

**What is left of the paper look** are the cut rims of single pieces before dark water. A wider soft rim (`rim` 0.05 to 1.0 in place of
0.12 to 0.7) took the landing from 2.6 to 2.1 % over 25, but from 9.7 to 10.3 % over 12, in one picture. It reads nothing more; its cost
in time is not measured. The other way is a softer cover in the sheet itself.

# Part 1: power and the life of a section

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

**Replaced on 23 December 2026** ([POWER.md](POWER.md)). The yardstick below, the eddies' work, is only about half of what a breaking crest loses; the rest goes in the solver's shock scheme.
A jump's power is now **1025 × √(its largest breaking strength) × (the loss of a full bore from the water ahead up to the crest)**, 83 to 92 % of the whole loss on three seas; the root is a fit.
The rule below read about a quarter of it on Big. It stays for one thing, the energy a lip in the air takes up (`BreakingPower.lip`), until the lip has a limit of its own.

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

**What the page is handed** is what `BreakLine` reads, 14 numbers a section; it was 36 while the earlier roller was drawn from them. The changes in
a track's life are written down only where a tool asks for them (`FoamSections.logs`). Old code beside new on the reef sea, 32 s of two seeds:
all 2.8 million rows of the breaking line are the same to the bit. A step's tracks cost 0.45 ms on the processor instead of 0.55, handing them over
0.18 instead of 0.24, reading the breaking cells 0.18 as before; measured side by side in one run, with other work running.

## Unchanged by it

`ride-same.ts`: a surfer put on the face at solver time 31.5 s at x −162, upright 5.2 s along the wave, turned back into the
foam and fell. 961 steps, off against on: water height, both flows, breaking, felt breaking, felt roller, air, its depth,
turbulence, board and rider are the same bits at every step. Drawn every step or every third, the 4014 events are the same.
With the graph hidden, all 24 pictures (six steps, four cameras) are the same pixels as with the switch off.
On the normal page, with the sea in its worker and the water on the graphics card, the sections arrive and are drawn (664 to
730 at once) with no error; whether a ride is the same there was not compared.
One step costs 0.22 ms on the processor, with other work running.

**When code that did nothing is taken out, the pieces are the same to the rounding, not to the bit** (24 December, three switched-off tries
gone; reef sea, seed 4). A build repeats itself to the bit. Old against new, births and pieces are equal to the bit for the first 8 steps; at
step 12 one piece of 1,886 differs, by less than 0.001 mm; at step 80, 56 of 3,762, by 0.03 mm at most. After 300 steps the rounding has grown to
4 mm in the middle, and later to other places of the same pile. The water is the same to the bit at every look. A guess, not shown: the graphics
compiler orders the sums differently. To compare two builds piece by piece: `ring` in a film's shot (`src/dev/foamFilm.ts`).

## To run it again

`trace.ts` (breaking cells and the eddy work), `rules.py` (the table above from it), `sections.ts` (events and tracks), `ride-same.ts`, `births.ts` (part 5's numbers) and `shoot.mjs` say how in
their first lines. Part 1's shot is [shots/section.json](shots/section.json): four cameras, 1280 × 720; the low, rear and above cameras run with the crest at
6.35 m/s, the side camera stands still. The large files are not kept.
