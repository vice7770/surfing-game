# The Canyon foam engine: what is built and measured

*The builder (Claude Opus 5.6), 22 and 23 December 2026, on `claude/foam-engine` from c68227074. The plan is
[2026-12-21-canyon-foam-engine.md](../../superpowers/handoffs/2026-12-21-canyon-foam-engine.md).*

`?foamEngine=on`, off by default. It follows every metre of breaking crest at the Canyon (part 1) and lays a rolling head of
foam on it (part 2). `?foamEngine=graph` also draws part 1's plain graph. `?foamHead=made-up` plays the made-up shape
instead of the simulated one. The code is `src/wave/foamEngine/` (sections, pieces), `src/scene/FoamHeadMesh.ts` (the head)
and `src/scene/water/foamHeadAsset.ts` (the baked motion).

All numbers are from held Big Canyon B, seed 4 (the plan's Q24 address), 64 wave components, water stepped on the
processor. A step is 1/60 s, counted from the end of the spin-up (solver time 28 s, sea time 57.86 s).

# Part 2: the rolling head

![Today's foam and the head](pictures/part-2-today-and-head.jpg)

## How it is drawn

- **Place.** One unbroken sheet along each crest, in pieces two columns wide that meet on the same numbers (a test holds
  this). Between the crest and the foot it stands on the water as drawn, so it bends with the crest.
- **Turn.** The frame of the baked motion follows the crest's own place on its way to the beach, so it turns with the distance
  run and stops when the crest stops. No clock moves it, but for a slow drift along the crest (0.23 m/s), which gives the next
  wave another stretch of the form.
- **Size.** The height is the root of the energy in the section's foam, at most the wave's own height. Nothing stands before
  the landing.
- **No two alike.** Smooth seeded curves along the beach choose which stretch of the form stands where, how wide it is
  drawn, how far it is into its turn, how tall and how long it is. Two metres of crest within 12 m of each other differ as
  much as two at random (0.33 and 0.34 head heights, the least alike pair 0.17).
- **Skin.** Round lumps of four sizes (42 to 3 cm) placed in space, so they cannot be drawn out into streaks. The shade is held at
  about 70 % of the lit side on the screen and a little blue; low on its back and in its shade it takes the sea's own foam colour.
- **Foot.** Thin foam lies ahead of it and ends in torn tongues that get more see-through toward their tips.
- **Spray.** Drops and mist on paths worked out from the sea's time alone, thrown by the landing's burst.

## The asset

`public/assets/foam-engine/<name>.json` and `.bin`: 72 points along 6 m of crest by 56 round the section, 90 frames (one 3 s loop,
19.5 m of run). Two textures, a column a point and a row a frame: where the point is (RGBA16F), and its normal with how open
it lies (RGBA8). **4.35 MB on disk and the same on the card.** Sent compressed (gzip) it is 3.2 MB. The Blender study would
fill the same two files; playback and tests would not change.

**Texture units in the page:** 6 of 16 for the head (water heights, place, light, and three's sky, sheen table and shadow), 1 for
the spray. A test counts the head's own three. The water's 16 are not touched.

## The stand-in shape

`slice/tank.c` is a small water simulation: a tank 6 m wide, 8 m long and 3 m high that moves with the bore, cells of 4 cm, about 6 million
particles. `slice/fit.c` reads the foam's outer face from it with rays. `sh slice/make.sh <cache folder>` makes the asset
again from nothing: 4 min 11 s on four threads, 250 MB of cache, and the same bytes as the one in the repo.

What it loses against what the plan asks of Blender:

| | The stand-in | The plan |
| --- | --- | --- |
| Folds | 60 % of the hollow under the lips is closed over by the rays; an overhang is left on 19 % of the section's profiles, 0.33 m deep on average | A fold that goes over the head and under its leading edge |
| Air | None simulated: the front is swelled by 45 % by hand | Foam with its own thickness |
| Small lumps | None in the shape: under about 0.4 m they are drawn by the shader | In the shape down to its cells |
| Spray and droplets | None from the simulation | Broken-off water |
| Forms | One, at one strength; weak and strong only change its height | Five studies, three forms each |
| Landing | Swells from the burst; no baked impact | An impact form of its own |

![A section through the crest](pictures/part-2-section.jpg)

The pictures above cut the crest open at x −150.5 with the spray off. The head leans over its foot and a lip hangs over
the shelf below it, but no picture shows a lip that closes under the leading edge.

## Power

![Weak, measured and strong](pictures/part-2-power.jpg)

One moment, one form, the energy in the foam times 0.25, 1 and 3 (step 330), the spray off and on. At step 426 the measured
energy already brings the head to 1.2 m of the 1.3 m it may have, so three times the energy adds almost nothing there.

## The water's own white

With the head on, the foam painted on the water is held back only from the head's last metre to 4 m ahead of its foot, and
the old band ends under the head. Behind the crest nothing changes. It happens in the arrays about to be uploaded; the sea never sees it.

![With and without the toning](pictures/part-2-toning.jpg)

## Checked

- **Landing.** All 20 landings on the test piece (steps 142 to 892) show their head in the step of the measured touchdown; it
  swells to its full height over a quarter of a second. On the whole beach 381 of 550 stand 12 cm tall in that step or the
  next; the other 169 are weaker and take longer, or never do (4). Nothing stood before its landing (`landing.ts`).
- **The surfer and the water are the same bits** with the switch on and off, at each of 961 steps, in two rides: one upright 5.2 s
  along the landing foam, then turned into it and fallen, and one fallen at 2.1 s (`ride-same.ts`).
- **Switch off:** all 64 pictures of part 1's set (six steps, four cameras, each layer) are the same pixels as before part 2.
  In that set and in the head's own, the water's height and flows are the same bits at steps 204, 330, 426 and 606.
- **Dry sand:** none is white at steps 846, 1000, 1120 and 1240, as the head runs up to the waterline (`shots/shore.json`).
- **Motion:** in 210 steps of the low view no picture changes from the last by more than 1.17 times the usual (today's foam: 1.10).

## Known faults

- The spray is thin: a few drops over the crest and a little mist at the foot, hard to see from the ride.
- Where the head comes up out of the wake its edge can be a straight line for a metre or two, seen from above.
- In the last metres before the sand the low heads break into flat patches.
- Close up, some folds show small pale tears.
- `RollerFrontMesh` (today's raised front) hands three.js no normals, as the head first did; three then shades every
  triangle flat. Read in the code, not tried.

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

`shots/head.json`, `power.json`, `cut.json`, `film.json` and `shore.json` are part 2's shots. `trace.ts` (breaking cells and the eddy work), `rules.py` (the table above from it), `sections.ts` (events and tracks), `ride-same.ts` and `shoot.mjs` say how in
their first lines. Part 1's shot is [shots/section.json](shots/section.json): four cameras, 1280 × 720; the low, rear and above cameras run with the crest at
6.35 m/s, the side camera stands still. The large files are not kept.
