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

![Today's foam and the head](pictures/part-2b-today-and-head.jpg)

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
  much as two at random (0.33 and 0.34 head heights, the least alike pair 0.17; measured on the first shape, by rays).
- **Skin.** The mesh keeps its lumps, but the light sees a third of their slope. In its place: grain at every size from 2 to 16 cm,
  dark specks in the water's hue and a few glints, all from one small baked noise (`slice/grain.mjs`), so nothing is computed in a ride.
- **Coat.** Torn bits all over the skin, single ones 0.8 to 2 cm wide and tufts of them 9 to 20 cm wide, each thrown a few centimetres
  off the baked skin and back (`FOAM_COAT`). They run through the skin's own light, are brighter on the sun's side, drawn out by the way
  they go in 1/60 s, and get finer and thinner as they fly. Up to half as many again leave the hollows, where they fall; low at the front
  they are thrown ahead of the foot, and at the crest's open end out past it. Each is one point of the card, so its place is
  worked out once and not at four corners. Three sets by distance: to 12 m, 25 m and 50 m.
- **Foot.** A hem of thin foam, 5 to 35 cm, lies ahead of it, and the head's own front ends torn a hand over the water, by the same
  grain its skin has. The thin foam ahead and behind overlap under the head, or a tear in it shows bare water.
- **Torn edges.** Within 22 m the head's solid part is drawn first and its half see-through edges after it, without depth, like the
  thin foam: an edge that wrote depth hid the foam behind it and showed as a dark rim. The open end breaks off at every height
  somewhere else.
- **Hollows.** Wet dark patches of 20 to 40 cm with glints run down their walls. The grain is read at the place in the world and
  no longer at the height over the water, which sheared it on a steep face and drew every speck out one way, like fur.
- **Back.** Where it comes up out of the wake (the asset holds that place) torn foam lies 1 to 2 m out behind it, in the wake's
  own colour at its end, and the head's colour runs into it over 1.7 m.
- **Spray.** Drops, torn bits and mist, on paths worked out from the sea's time alone: over the crest at a landing, a low
  fringe along the top and the front while it rolls. How much and how high follows the power.
- **A landing** may stand 1.3 wave heights tall in its first second; after that one is the most.
- **Near the sand** it stands less and less on waves from 0.68 m down to 0.36 m, and the water's own foam takes over.
- **Before its first frame** its two programs are compiled beside the frames and its textures sent; until then today's foam is drawn.

## The asset

`public/assets/foam-engine/<name>.json` and `.bin`: 72 points along 6 m of crest by 56 round the section, 90 frames (one 3 s loop,
19.5 m of run). Two textures, a column a point and a row a frame: where the point is (RGBA16F), and its normal with how open
it lies (RGBA8). **4.35 MB on disk and the same on the card.** Sent compressed (gzip) it is 3.3 MB. The grain is
0.52 MB more, 0.60 MB on the card (64 x 64 x 64 points with their smaller copies). The Blender study would
fill the same two files; playback and tests would not change.

**Texture units in the page:** 7 of 16 for the head and 7 for its coat (water heights, place, light, grain, and three's sky, sheen
table and shadow), 1 for the spray. A test counts the four of the head's and the coat's own. The water's 16 are not touched.

## The stand-in shape

`slice/tank.c` is a small water simulation: a tank 6 m wide, 8 m long and 3 m high that moves with the bore, cells of 4 cm, about 6 million
particles. `slice/outline.c` reads the foam's outline from it: in each column a line of 56 points shrinks onto the water, from the
back over the top, round the lip, into the hollow under it and down to the toe, and then follows it from frame to frame,
held even along itself and to the next columns' lines. `sh slice/make.sh <cache folder>` makes the asset again from nothing.

The first reading used rays, and closed over most hollows. Both on the same simulation, both measured on the asset:

| | Rays | Outline |
| --- | --- | --- |
| Profiles with a lip more than 0.1 m deep | 25 % | 51 % |
| Profiles where the leading edge hangs over 0.1 m or more of air | 15 % | 51 % |
| Their mean depth | 0.26 m | 0.26 m, at most 0.82 m |

![The simulation and the line](pictures/part-2b-fold.jpg)

Followed more closely (`stiff=0.04 side=0.04`) it keeps a lip on 65 % of the profiles, but the lips come out as sharp plates.

What the stand-in still loses against what the plan asks of Blender:

| | The stand-in | The plan |
| --- | --- | --- |
| Air | None simulated: the front is swelled by 45 % by hand | Foam with its own thickness |
| Small billows | None in the shape under about 0.4 m: the shader shades them, and the outline stays too smooth | In the shape down to its cells |
| Thin lips | End in a clean edge | Break into threads and drops |
| Spray | Made by the shader | Broken-off water from the simulation |
| Forms | One, at one strength | Five studies, three forms each |
| Landing | Swells from the burst; no baked impact | An impact form of its own |

![A section through the crest](pictures/part-2b-section.jpg)

## The simulated particles (`?foamBits=blender`, off by default)

*[The order](../../superpowers/handoffs/2026-12-23-canyon-foam-from-blender.md) has the format of the files.* The roller that gives
the head its body also gives it what flies off it. With the switch those particles take the place of the made-up **spray** above;
`?foamBits=only` takes the coat away as well. Today they are a **stand-in**: the tank's own loose particles, not Blender's.

- **Place.** Each particle goes through the same steps as the body (`slice/pack.mjs`) and through the head's own stretching in the
  page (`BIT_ON_HEAD` in `FoamBitsMesh.ts`), on the same clock. `pack.mjs` checks the first on every run with the body's own points; a test
  runs the head's shader lines and the particles' side by side, so a change to the head's foot or height fails there.
- **How many.** The power the fast store empties with, by the power the simulated roller loses (`foamBitStrips.ts`). That is what the wave
  lost over the last half second, and a landing's burst, by one rule. The last 16 slots grow in and out by size.
- **Drawing.** One draw of points. The slab is cut into strips half a metre wide; a strip belongs to the piece its middle stands on,
  and only the slots that show are drawn, eight at a time.
- **To make them:** `slice/loose.mjs` (the tank with numbered particles, five minutes on four threads), `slice/standin.mjs` (which of them
  are drops, clumps and mist; made up), `slice/pack.mjs`, and `slice/sheet.mjs` for the made-up sprites.

## Power

![Weak, measured and strong](pictures/part-2b-power.jpg)

One moment, one form, the energy in the foam times 0.25, 1 and 3. At step 426 "strong" shows as well now, in the landings of the
last second; the head that has rolled for longer is already one wave height tall and gains nothing. Weak throws almost no spray.

## The water's own white

With the head on, the foam painted on the water is held back from the nearest the drawn foot stands (0.74 of the section's foot) to
2.2 m ahead of it whole, and out to 4.8 m less and less, and
the old band ends under the head. (It began at the section's own foot before; the drawn one stands up to a quarter further back,
and the old foam showed there as a pale veil with the round holes of its lace.) Behind the crest nothing changes, and near the sand the white comes back before the head is gone. It happens in the arrays about to be uploaded; the sea never sees it.

![With and without the toning](pictures/part-2b-toning.jpg)

## Checked

![A landing from 7 m](pictures/part-2b-landing-close.jpg)

- **Landing.** All 20 landings on the test piece (steps 142 to 892) show their head in the step of the measured touchdown. On the
  whole beach 328 of 550 stand 12 cm tall in that step or the next. 96 never do: weak ones, and those near the sand that
  are now left to the water's own foam. Nothing stood before its landing (`landing.ts`).
- **The surfer and the water are the same bits** with the switch on and off, at each of 961 steps, in two rides: one upright 5.2 s
  along the landing foam, then turned into it and fallen, and one fallen at 2.1 s (`ride-same.ts`).
- **Switch off:** all 64 pictures of part 1's set (six steps, four cameras, each layer) are the same pixels as before part 2.
- **Dry sand:** none is white at steps 846, 1000, 1120 and 1240 (`shots/shore.json`).
- **Motion:** in 210 steps no picture changes from the last by more than 1.07 times the usual in the low view and 1.04 in the side
  view (today's foam: 1.04 and 1.04).
- **Not measured yet:** frame times, and the longest frame at the first landing with and without the programs made ready.

The surfer, switch-off and landing checks were run just before the last fixes to the head's shader (its end, the thin foam's edges, the
white near the sand). None of them touches the sea or the surfer.

## Part 2c so far: the skin (changes 1 and 2 of [its order](../../superpowers/handoffs/2026-12-23-foam-engine-part-2c.md))

![At 5, 8 and 15 m, and 8 m beside part 2b](pictures/part-2c-skin.jpg)

`tools/whitewater.py` on the stills at 8 m (`shots/skin.json`; the pictures above of part 2b are from before this):

| Step | 220, before | 220 | 260, before | 260 | 326, before | 326 | Wanted |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Largest contrast over smallest, 3.5 to 56 cm | 3.0 | 2.0 | 3.6 | 1.6 | 2.1 | 1.5 | at most 1.8 |
| Darker than 0.7 of the lit | 9 % | 16 % | 9 % | 16 % | 7 % | 25 % | 20 to 40 % |
| 1.25 times what is round it | 0.6 % | 2.0 % | 0.4 % | 3.1 % | 0.1 % | 5.3 % | 2 to 10 % |
| Outline fades over | 6 cm | 10 cm | 6 cm | 16 cm | - | - | 15 cm and more |
| Outline over its smoothed self | 3.3 | 10.4 | 3.7 | 12.7 | 5.3 | 9.7 | 3 to 7 |
| Loose bits a metre | 16 | 24 | 21 | 47 | 8 | 11 | 15 to 35 |
| Lit colour (red, green, blue over brightness) | 0.84 1.04 1.04 | 0.93 1.02 1.02 | 0.84 1.04 1.04 | 0.92 1.02 1.03 | 0.86 1.04 1.04 | 0.94 1.02 1.02 | near 1 1 1 |

At 326 the box holds the crest's slanting end, whose fade says nothing of the bits (40 cm before and after).

## Part 2c, change 3: the foot, the undersides and the open end

![5 m left, 8 m right; the last row 15 m and 8 m](pictures/part-2c-foot.jpg)

The same measure at 8 m (the boxes are the same; the outline has moved in them):

| Step | 220 | 260 | 326 | Wanted |
| --- | --- | --- | --- | --- |
| Largest contrast over smallest, 3.5 to 56 cm | 2.1 | 1.9 | 1.6 | at most 1.8 |
| Darker than 0.7 of the lit | 16 % | 20 % | 28 % | 20 to 40 % |
| 1.25 times what is round it | 2.1 % | 3.2 % | 6.2 % | 2 to 10 % |
| Outline fades over | 7 cm | 19 cm | - | 15 cm and more |
| Outline over its smoothed self | 7.5 | 8.7 | 12.6 | 3 to 7 |
| Loose bits a metre | 14 | 20 | 17 | 15 to 35 |

![A landing at 8 m: steps 240, 244, 247, 250, 260 and 285](pictures/part-2c-landing.jpg)

**In motion** (`shots/landing-film.json`, steps 200 to 322, every step; judged on single pictures in a row and by measure):

- The landing reads well: bits come down first, foam patches open among them, and in about a tenth of a second they close into one mass.
- No picture changes from the last by more than 1.09 times the usual at 8 m (step 249, that landing) and 1.03 from the ride's view
  (today's foam 1.02 and 1.02).
- **The grain boils** (mended by change 4). A patch of 24 by 24 points followed from one picture to the next (steps 284 to 304, the tool's first form) is alike to
  0.36 at 8 m (1 is the same pattern, moved). Part 2b, without grain or coat, had 0.67; today's foam has 0.97. From the ride's view it is 0.88.
  The pattern stands in space and the skin moves through it. Without the pattern's own drift (`creep` 0) it is 0.48, so most of
  it is the skin's own motion and the bits. The cure is change 4: grain that stays on the skin and is born and dies there.

**Cost, counted and not timed.** At 8 m about 35,000 bits are laid out (21,000 near, 12,000 to 25 m, 2,400 beyond). A bit reads 24 to 26 texels
once, 16 of them the water's height; it was 24 at each of four corners, so about 0.9 million in that view and no longer 3.4. The
torn edges draw the pieces within 26 m of the eye a second time (1,425 points a piece, 20 texels a point). A pixel of the skin reads the grain 3 times, 4 close by; a pixel of a tuft twice.

## Part 2c, change 4: grain and bits that live and die

![5 m left, 8 m right, at step 260 and 326; the last row 15 m at 326 and 8 m at 310](pictures/part-2c-grain.jpg)

**The skin carries its grain.** It is read twice, at the place each point of the skin had, or will have, half way through that copy's life
(0.47 s, half a life apart, unseen as it starts again). The sections hold that place, foot and height from the start of the life to its end
(`FoamSections.hold`, `FOAM_HELD`): worked out again each step from place and pace they slipped by a centimetre, another cut through the
pattern in space showed, and it boiled. Where the skin is drawn out more than twice, and in the tears of the front, a copy that stands in the
crest's frame takes over. The drawn crest and foot follow the track once more (`steady`): the measured ones jerk 5 to 17 cm a step.

**A bit is one thing from birth to end**: its place of departure, shape, size and turn stay the same, it grows out of the skin and sinks back.
A tuft lasts about 0.45 s. On the face they go with the skin; at the crown, the foot and the open end they fly free.

How much of the pattern lasts from one picture to the next (`tools/follow.py`, 16 by 16 points, found again to a quarter of a point;
the same picture moved and saved again gives 0.97, two that share nothing about 0.42). The 8 m box is the body of the face:

| | Skin without bits | Bits without grain | Whole | Change 3 | Today's foam | Wanted |
| --- | --- | --- | --- | --- | --- | --- |
| 8 m, steps 284 to 296 | 0.92 | 0.95 | 0.88 | 0.48 | 0.97 | 0.90 |
| 8 m, steps 310 to 322 | 0.89 * | 0.95 * | 0.84 | 0.48 | 0.96 | 0.90 |
| Ride view, steps 284 to 296 | 0.94 | 0.97 | 0.94 | 0.90 | - | 0.95 |
| Ride view, steps 310 to 322 | - | - | 0.92 | 0.89 | - | 0.95 |

(* steps 310 to 318, with half the bits on the face, a try that gained nothing and was taken out again. The first row's split is from a run
with darker specks (0.6, now 0.5).) The two were first split in this change's first version, which already read two copies: 0.61 for the skin
without bits, 0.81 for the bits without grain (patches of 24 points), so mostly the grain boiled. The aim at 8 m is missed by 0.02 to 0.06; with
the foot and the open end in the box, where the foam does change, the run with darker specks gave 0.85. This is measured, not seen: a person has to judge the film.

| At 8 m, step | 220 | 260 | 326 | Wanted |
| --- | --- | --- | --- | --- |
| Largest contrast over smallest, 3.5 to 56 cm | 1.1 | 1.4 | 1.6 | at most 1.8 |
| Darker than 0.7 of the lit | 29 % | 30 % | 59 % (the box now lies on a hollow) | 20 to 40 % |
| 1.25 times what is round it | 9 % | 8 % | 14 % | 2 to 10 % |
| Outline fades over | 17 cm | 24 cm | 51 cm | 15 cm and more |
| Outline over its smoothed self | 10.7 | 11.4 | 13.4 | 3 to 7 |
| Loose bits a metre | 22 | 31 | 23 | 15 to 35 |

The largest change from one picture to the next is 1.10 times the usual at 8 m (step 249, a landing) and 1.03 from the ride view.
The dark slot behind a new landing (steps 250 to 260) is down to a torn hole of about 15 cm for some six steps.

**Cost, counted and not timed.** A point of the skin reads 10 texels more, 30 with the water's height; a pixel of the skin reads the grain
6 times, 8 close by, and 3 more in the front's tears and where it is drawn out (it was 3 and 4). A piece is 52 numbers, it was 28. The bits are as many as before.

**Timed once with the machine busy** (23 December 2026, before the cheaper skin below; the wave solver and other programs were running, load 9 to 13).
High, 1280 × 720 really drawn, Canyon Big, the same 26 s of the same sea; milliseconds, the middle of three rounds in changing order:

| | Graphics, median | Graphics, 95th percentile | Page, median | Its own work on the page, mean |
| --- | --- | --- | --- | --- |
| Waiting in the lineup, engine off | 7.3 | 8.8 | 2.2 | 0 |
| Waiting, engine on | 7.3 | 10.9 | 2.9 | 0.47 |
| Waiting, the owner's build | 7.2 | 9.1 | 2.4 | 0 |
| In the foam, engine off | 8.1 | 9.4 | 2.4 | 0 |
| In the foam, engine on | 10.6 | 12.6 | 3.1 | 0.54 |
| In the foam, the owner's build | 7.8 | 9.0 | 2.6 | 0 |

In the foam it took 2.2 to 2.6 ms more at the median and 2.3 to 3.4 ms at the 95th percentile, a little over the 3 ms aimed at. The graphics timer
also counts the wave solver where the two overlap, so the differences say more than the totals. All ran at 60 pictures a second. The sea guard was
off in all three (`seaGuard`): on this busy machine it had cut the picture to 640 × 360. All used `canyonSwell=legacy`, so they had the same waves.

**A cheaper skin, the same picture.** Past 22 to 28 m (`oneCopy`) the skin reads one copy of its grain and lumps, the one that stands in the crest's
frame. Its lumps are worked out only for what is drawn; the torn edges skip every point where the solid skin has just been drawn (`LessDepth`); the
flat foam no longer reads two copies that weigh nothing there. Before and after, the mean of steps 260, 285 and 310, on foam at the far end:

| | Brightness (0 to 255) | Fine contrast |
| --- | --- | --- |
| From 8 m | 181.3, 180.9 | 11.7, 11.8 |
| Ride view | 181.4, 181.3 | 10.8, 10.8 |
| From 25 m | 187.1, 187.6 | 9.4, 9.4 |
| From 32 m | 183.5, 184.1 | 8.7, 8.6 |
| From 45 m | 180.3, 180.8 | 8.6, 8.5 |

The grain lasts as long as before from one picture to the next (25 m 0.98 and 0.98, 32 m 0.98 and 0.97, ride view 0.92 and 0.91). Its cost is in the next table.

**Timed on a quiet machine, with the cheaper skin** (23 December 2026; `bench/`: 90 s of the same sea, three rounds in changing order, High, 1280 × 720 really
drawn, sea guard off). All twelve ran at 60 pictures a second with the sea at 1.00. Graphics time in ms, the middle of the three rounds and their range:

| | Median | 95th percentile | 99th percentile | Page, median |
| --- | --- | --- | --- | --- |
| Waiting in the lineup, engine off | 7.4 (7.3 to 8.6) | 10.2 (9.2 to 11.0) | 12.4 (10.4 to 12.7) | 1.8 |
| Waiting, engine on | 8.1 (7.6 to 8.3) | 10.2 (10.0 to 11.0) | 11.5 (11.0 to 12.9) | 2.3 |
| In the foam, engine off | 7.9 (7.9 to 8.0) | 10.3 (9.2 to 10.8) | 11.7 (10.2 to 12.0) | 1.9 |
| In the foam, engine on | 10.0 (9.9 to 10.2) | 13.2 (11.9 to 14.3) | 15.3 (13.0 to 16.0) | 2.4 |

From one picture to the next it took 16.7 ms at the median, 16.7 to 16.8 at the 95th percentile and 16.8 at the 99th; one picture in all twelve came late (33.4 ms, engine off).
In the foam the engine takes 2.0 to 2.1 ms more at the median and 2.5 to 4.0 at the 95th percentile, round by round. The foam was in the picture for 97 % of
the looks in the foam rides and 42 to 43 % of the waiting ones, within 15 m for 54 to 56 % and 19 to 20 %.

A short test before it (26 s, engine on against off) had shown less: 1.5 to 1.9 ms at the median, 1.4 to 1.7 at the 95th percentile. It was shorter and the
machine was busy; which of the two made the difference isn't known.

**Five single samples, ridden after the main run.** One each, so read them as a check and no more:

| | Median | 95th | 99th | Page |
| --- | --- | --- | --- | --- |
| In the foam, sea guard on, engine off | 7.9 | 10.0 | 11.3 | 1.9 |
| In the foam, sea guard on, engine on | 10.1 | 15.1 | 17.9 | 2.5 |
| In the foam, sea guard on, the owner's build | 7.7 | 10.4 | 11.8 | 2.2 |
| In the foam, sea guard off, the owner's build | 8.6 | 11.7 | 13.6 | 2.1 |
| Waiting, sea guard off, the owner's build | 8.5 | 14.9 | 17.7 | 2.1 |

All at 60 pictures a second and 1280 × 720 throughout: the sea guard cut nothing. The owner's build reached 14.9 at the 95th percentile while waiting, without the engine.

**To film or time it without a screen**, give Chrome `--disable-backgrounding-occluded-windows`: once the display sleeps it takes its window for
hidden and slows its timers to about one a second; `--disable-background-timer-throttling` and `--disable-renderer-backgrounding` alone don't prevent it.

## Part 3a: the foot, the dark ovals, water through thin places ([its order](../../superpowers/handoffs/2026-12-23-foam-engine-part-3.md))

*This part was stopped before its last pictures: on 23 December the owner decided against a body of foam, for many single particles decided by this engine.
The head stays behind its switch as it stands here.*

**All three faults came at least partly from the baked shape,** so another simulation read by `outline.c` can bring them back.

| Fault | Where it came from | Cure |
| --- | --- | --- |
| The foot jumps from one column to the next | The baked toe lies anywhere from 0.75 to 1.22 of the reach, and changes within a metre of crest; the seeded `feet` curve (0.76 to 1.10) went on top. The section's own foot is smooth: at most 0.1 m between columns behind the landing. | `slice/settle.mjs` evens the toe (0.95 to 1.04); `feet` is now 0.9 to 1.02 over 5.3 m |
| The foot hangs like a curtain | The shape has no foot: under the lip its front drops straight down, or back under itself, into the water | In the vertex program: what stood as a wall under the lip (`apron`) lies out over the face in tongues of uneven length (`runs`), thinning to nothing |
| Dark ovals | The baked openness falls to almost nothing in pits and under overhangs. They show the same without the bits, so it isn't the coat | `slice/settle.mjs` leaves a pit a third of its shade, and lays one soft, broken band under the lip where the front is hollow |

**`slice/settle.mjs` is the last step of the bake,** after `outline.c` (`slice/make.sh` runs it; that script was not run whole again, only this step on the shape as it was).
`toe=0` leaves the reach alone, for a shape that plays once. Dark points of the shape: 5.2 % before, 0.7 % after.

How far the drawn mass reaches, columns 1 m apart, steps 280 to 330, x -152.5 to -118.5, behind the landing (the vertex program worked out again on the
sections; not read off the picture, and that script is not kept). The tongues are on top of it and are meant to differ:

| | Median | 95th percentile | Most | Over the line |
| --- | --- | --- | --- | --- |
| Next column, before | 0.22 m | 0.56 m | 1.18 m | 42 % over 0.25 m |
| Next column | 0.08 m | 0.24 m | 0.38 m | 4 % |
| Next step, before | 0.02 m | 0.06 m | 0.17 m | 0.2 % over 0.15 m |
| Next step | 0.01 m | 0.03 m | 0.11 m | none |

So the line of 0.25 m is kept in 96 of 100 places and not in all.

**Water through thin places** (`glass`): where the baked thickness is small, high on the front and at the open end, patches of the water's own turquoise show. They ride on the skin
as its grain does, and each grows and fades over about a quarter of a second.

On ten stills from the front over one full turn (steps 240 to 420) the water covers 6 to 17 % of the front, 11 % in the mean, at 0.69 to 0.74 of the lit white
(wanted: 10 to 15 %, at 0.6 to 0.7). Some patches run together to more than the 60 cm wanted.

**Dark patches on the same ten stills**, over 0.3 m wide, darker than 0.55 of the lit white and less than three times as long as high. The order's line says none:

| | Before | Shade cured, no water | As it is |
| --- | --- | --- | --- |
| Patches, by the picture's own values | 15 | 3 | 3 |
| Patches, by light (values to the power 2.2) | 25 | 16 | 42, the turquoise ones among them |
| Of the head darker than 0.55, by light | 24 % | 12 % | 14 % |
| Of the head darker than 0.7, by light | 39 % | 21 % | 26 % |

So the ovals are much fewer and the line is not met. Whether two of them look alike within 6 m was not measured.

**A combed strip beside a new landing** was older than this part and in no list: about a metre wide, some 8 steps long (280 to 284 at 8 m). A lip still falling had nothing
to hold its grain to yet, so the metre between it and its landed neighbour was drawn out over the 88 m to z = 0. A new track now holds its own place from its first step
(`FoamSections`; a test fails without it).

**In motion** (steps 240 to 360): no picture changes from the last by more than 1.19 times the usual at 8 m (step 331, where a new stretch lands) and 1.04 from the
ride's view. The pattern lasts 0.84 from one picture to the next at 8 m (0.88 in change 4) and 0.93 from the ride's view (0.94), steps 284 to 296.

**Cost against the head as pushed before** (`5011b90b9`). Page beside page said nothing: on a busy machine the same head read 10.0 ms in the morning and 12.8 to 14.5 at noon, for
the timer also counts other programs' work on the card. So both heads were put in one page and one ride, half a second each with half seconds of no head between, every change of
the three equally often, the first six pictures after a change left out (`bench/swap.sh`; 90 s, 58 pairs, `bench/swap-result.json`):

| Graphics time | Difference | 95 of 100 redraws |
| --- | --- | --- |
| This head less the pushed one, median of a half second | -0.23 ms | -1.00 to +0.20 |
| The same, 95th percentile within a half second (24 pictures: about the second slowest) | -1.4 ms | -2.6 to -0.5 |
| The same, 95th percentile of the whole ride | +0.15 ms | -5.1 to +5.3: it can't be read |
| This head less none, median of a half second | +3.9 ms | +3.1 to +5.2 |
| The pushed head less none, median of a half second | +4.3 ms | +3.4 to +5.8 |

This head is no dearer at the median. For the head against no head the swapped ride supports about 4 ms and not the 2.1 of the quiet morning, but it ran beside heavy work (load 31, the
sea at 0.58 of its pace, 14 late pictures). It was not run on a quiet machine, so the 2.1 is neither confirmed nor overturned. That it holds 60 pictures a second was not shown again.

**Left open:** seen along the crest, far off, the foot's tongues look like feathers; the bits that should lead the foot by 0.3 to 1 m (particles are to do that).

## Part 5: what the breaking line asks of the live foam

The foam body of parts 2 and 3a is closed: the foam is made of single pieces from here on. This part is the way from the sea to
those pieces: the door (`breakLine.ts`) and what each of its rows asks for (`foamBirths.ts`). Nothing draws it yet. The laws: LAWS.md beside this file (brought here from `claude/foam-live` with two lines and one table added).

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

## Beside real foam

Looked at in the browser, by eye; nothing of them is kept here.

- **Rolling Foam** (University of South Florida, waves knee high, 4 and 5.8 s): the real front is a row of billows a third of its height across,
  beads and threads break off all along it, and its foot is ragged. Ours is one closed skin with a clean lip and few billows.
- **Spilling breakers** (YouTube P3l8PH6jrck; 256 points wide, seen from afar): the real white is broken into separate patches with
  water between them, bright on top and grey below. Ours is one unbroken band of one white.
- **Spilling Breakers and Surfactants** (Liu, Diorio and Duncan; 15 cm of laboratory wave): the foam starts as a small bulge at the crest
  and grows down the face. Ours starts at the landing at a quarter of a second to full height; the weak onset is not drawn.
- **The owner's Abu Dhabi photo:** the landing is a soft bank of spray and mist without an outline, about as tall as the wave, with fine
  drops hanging well above it. Ours has a hard outline, and its spray is a few dozen drops.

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

## Two savings of the movement, both off until they are timed

`once` (`FoamForces`): the lumps and their slope from the same looks. `together` (`FoamPile`): the pile and its push in one pass.
`?foamClears=on` empties the foam's pictures before they are drawn over; pieces and pictures stay the same to the bit with it.
With both savings off the pieces don't repeat those of 13ef8844d exactly (84,689 against 84,667 at the first look), though the lumps
stand in the same places and the measures agree. We take that for rounding in a program compiled anew; it is not proved.

## Known faults

- At 8 m one hollow opens and closes within about 8 steps (film 12.55 to 12.68 s, the left end of the mass). Look here first if somebody sees a dark blink.
- Thin lips end in a clean edge; the slice has nothing thinner than its 4 cm cells to break them with.
- Within some 10 m a little less of the grain lasts from picture to picture than wanted (change 4, above).
- The outline is still more ragged against its smoothed self than in photographs (11 to 13, wanted 3 to 7).
- Between a new landing and the head behind it a torn hole of about 15 cm shows the dark water for some six steps (254 to 260 of the film).
- At 5 m the tufts before dark water still read as flakes, though smaller, and the skin between the bits is a little blurred.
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

## Unchanged by it

`ride-same.ts`: a surfer put on the face at solver time 31.5 s at x −162, upright 5.2 s along the wave, turned back into the
foam and fell. 961 steps, off against on: water height, both flows, breaking, felt breaking, felt roller, air, its depth,
turbulence, board and rider are the same bits at every step. Drawn every step or every third, the 4014 events are the same.
With the graph hidden, all 24 pictures (six steps, four cameras) are the same pixels as with the switch off.
On the normal page, with the sea in its worker and the water on the graphics card, the sections arrive and are drawn (664 to
730 at once) with no error; whether a ride is the same there was not compared.
One step costs 0.22 ms on the processor, with other work running.

## To run it again

`shots/head.json`, `power.json`, `cut.json`, `film.json` and `shore.json` are part 2's shots. `trace.ts` (breaking cells and the eddy work), `rules.py` (the table above from it), `sections.ts` (events and tracks), `ride-same.ts`, `births.ts` (part 5's numbers) and `shoot.mjs` say how in
their first lines. Part 1's shot is [shots/section.json](shots/section.json): four cameras, 1280 × 720; the low, rear and above cameras run with the crest at
6.35 m/s, the side camera stands still. The large files are not kept.
