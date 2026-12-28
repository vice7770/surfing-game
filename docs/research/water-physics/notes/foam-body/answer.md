# Foam: why it looks out of place, and an engine calculation for its size and thickness

*Water-physics advisor (Claude Fable 5.2), read-only consult, written 2026-12-11 12:29 UTC. Code read at `claude/look-g10`
185fab65. Nothing was run in the game. The pictures are round G10's sheets.*

Tags: **[S]** sourced, with a link or the record it is in. **[M]** measured or computed by me (arithmetic, or read by
eye off a still). **[I]** inferred.

## For Vicente

1. The foam looks out of place mostly because of the **water**, not the foam. Your pick (`foamAlbedo=on`) gives foam
   its real brightness: it reflects half the light. But the Canyon's water colour is still multiplied by 4. So foam
   and water are equally bright (G10 measured 0.97 to 1.13 at midday) and the foam turns grey-green. [S, I]
2. Real sunlit foam, seen from above, is about 1.5 to 4 times brighter than shallow water next to it. Seen from very
   low, flat water mirrors the sky and the step is smaller. [S, M]
3. Second cause: the game knows **where** foam is, but not how **thick** or how **old** it is. A thick white mat and a
   film one bubble thick are drawn almost the same, with one soft net pattern. [S, code]
4. Third cause: the white roller is shaded like a solid, lumpy surface, with lumps about 0.75 m wide. Real whitewater
   is fine-grained and lit from inside, like snow. [S, code; I]
5. Real numbers: fresh foam is 1 to 12 cm thick, old foam 1 to 10 mm. Bubbles are 0.2 to 2 mm. One layer of bubbles
   reflects 10 % of the light. About 1 cm of foam already looks white. [S, M]
6. Yes, the engine can calculate thickness. It already knows how much air each breaking wave pushes under the water.
   The air that comes back up builds the foam. Bursting bubbles thin it. This needs two new numbers per water point:
   thickness and age. [I]
7. My check of that rule: a 2.5 m bore leaves 4 cm of foam, still 2 mm after 15 s. A 0.25 m bore leaves 8 mm, gone in
   about 8 s. A bigger wave gives thicker foam that lasts longer. These fit the measured ranges. [M]
8. The drawing then uses thickness. Thick foam is solid white with a raised edge. Thin foam lets the water show
   through. Holes open small and grow as the foam ages. [I]
9. I recommend one new switch, `?foamBody=`, off by default, in four phases. Phase 1 needs no engine change and gives
   you stills to judge. [I]
10. **Your call:** foam can only look white if the water is drawn darker (the "real light" water, `waterLight=on`), or
    if we break the brightness cap you picked. Phase 1's stills will show your water of today, a half-way water and
    the real-light water side by side.

## 1. Diagnosis: why today's foam looks bad

His address has `foamAlbedo=on` and `thinFoam=on`. The pictures named below are G10's sheet 2 (midday), middle column,
rows paddler / behind / side. Sheets 1 (dawn) and 3 (sunset) read 0.34 to 1.05 and 0.98 to 1.51. [S, G10 record]

### Cause 1 (largest): foam and water have the same brightness

- **Evidence.** Broken water against flat water in the same frame, midday, `foamAlbedo=on`: paddler 0.97, behind 0.99,
  side 1.13. [S, G10 record, `docs/research/water-look-g10/README.md`]
- **Where to see it.** All three rows of sheet 2, middle column. The roller is a grey-green slab on turquoise water of
  the same lightness. [M, by eye]
- **Mechanism.**
  - The Rich water multiplies the water body's colour by 4 (`RICH_WATER.bodyGain`, `src/scene/water/richWaterGlsl.ts`).
    [S, code]
  - The wave-pool round measured what this does there: water albedo (0.74, 2.18, 2.66), above 1 in two channels. Its
    ruling was "The water is too bright. The foam is not too dim." [S,
    `docs/research/pool-look-reference-2026-11-11/foam-light/README.md`]
  - `foamAlbedo=on` caps foam at 0.50, and old foam at 0.18 (`src/scene/water/foamAlbedo.ts`). The cap is right; it is
    sourced. [S, code and Dierssen 2019, link below]
  - So a correct foam sits on a water that is about 4 times too bright. [I]
- **By arithmetic.** A foam layer over water, with the game's own layer rule (`thinFoam`): over water that reflects
  0.45, thick foam is 1.1 times the water and a thin film is 0.9 times. Over water that reflects 0.12, thick foam is
  4.1 times and a film 1.9 times. [M]
- **The real value.** Sunlit foam is 1.4 to 3.7 times clear water over a pale floor. [S, same pool record, which cites
  its sources] Whitecaps reflect 0.40 to 0.55. [S,
  [Dierssen 2019](https://www.frontiersin.org/articles/10.3389/feart.2019.00014/full)] Deep clear water sends back
  only a few percent, so there the step is larger still. [I]
- **The fix exists already.** `?waterLight=on` draws the water body at gain 1 and raises the exposure from 1.05 to 1.6.
  It is on by default only in the 2 m wave pool. It is not in his address. [S, code, `src/scene/water/waterLight.ts`]
  Round G1's sheet 4 shows it at the Canyon: deeper teal water, a white roller. [S, G1 record; M, my read of the sheet]
- **This also makes the roller's thin edge too bright.** In sheet 2's paddler row, the pale patches at the roller's
  toe are lighter than its body. A thin film is drawn as "film plus the light of the water under it". With water
  this bright, that is as bright as the thick foam. [I, from the layer rule and the still]
- **About the photograph (0.75).** It is a low, side-on view. [S,
  `docs/research/wave-strategy-alternatives/c2-step5h.md`]
  - Step 5h itself warns: real whitewater is darker than glassy water in a side-on view and brighter from above, so
    the sign belongs to the camera angle. [S, same]
  - Why: seen from low, flat water is a mirror of the sky. It mirrors 22 % of the sky at 75° from straight down and
    81 % at 88°. [M, Fresnel arithmetic] The Rich water draws that mirror at half strength
    (`RICH_WATER.reflection` 0.5). [S, code and G10 record, part 1 §4]
  - So 0.75 is a fair line for a low side-on camera under that photograph's sky. It is not the line for a camera that
    looks down on the foam (G10's behind camera). [I] **This reopens how that pass line is used: the coordinator's
    and owner's call.**

### Cause 2: the picture has no thickness and no real age

- **Evidence in code.**
  - The foam field carries two cover fractions, dense and lace. The drawing gets only their sum. [S, code,
    `src/wave/FoamField.ts`, `src/scene/water/foamFreshness.ts`]
  - "Youth" is read from the air under the foam. That clock runs 1 to 4 s. After it, nothing changes until the foam is
    gone. [S, code, `foamFreshness.ts`]
  - The albedo file says it itself: "The drawn foam field does not carry an age". [S, code, `foamAlbedo.ts`]
- **Where to see it.** Sheet 2, behind row: behind the roller there is a blurry cloud, then one net. Nothing between.
  [M, by eye]
- **A lesson from `foamAlbedo=bubbles`.** It did count bubble layers. It used them only to pick a brightness between
  0.18 and 0.50. G10 found it looks the same as `on` from the paddler's seat. [S, G10 record] So thickness must change
  the foam's **structure** (holes, see-through, raised edges). Changing only its brightness is not visible. [I]

### Cause 3: one pattern, one size, soft

- **Evidence.** The lace is one cell pattern, 0.53 by 0.71 m, at every age. [S, code: `FOAM_CELL` 0.7 m ×
  `LACE_SCALE` 0.75, `LACE_STRETCH` 1.35, `src/scene/foamPattern.ts`, `src/scene/water/foamLook.ts`]
- **Where to see it.** Sheet 2, behind row: a honeycomb of round holes 0.5 to 1.5 m wide with wide, soft walls, the
  same everywhere. [M, by eye]
- **The real thing.** Holes that grow and stretch with age, and lasting streaks along the current. [S, section 2,
  rows 16 and 18] Many hole sizes at once, with thin sharp filaments. [I]
- **Why the walls are soft.** The pattern is drawn twice (two flow phases) and the two are mixed **after** each is
  turned into foam / no foam. Where they disagree, the wall is a half-tone ghost. [I, from `foamPattern.ts`]

### Cause 4: the roller is shaded as a solid, lumpy surface

- **Evidence.** Its relief is one tile: domes 0.75 m wide plus one finer level at 0.375 m, 6 cm high, as shading only.
  [S, code, `src/scene/water/churnTexture.ts`] It is lit by the angle of its surface to the sun, with a partial wrap.
  [S, code, `src/scene/water/rollerGlsl.ts`, `foamLook.ts`]
- **Where to see it.** Sheet 2, paddler row: metre-size smooth lumps, like crumpled clay. Side row: a mottled
  grey-green slab. The outline against the sky is smooth and nothing flies off the crest. [M, by eye]
- **The real thing.** The grain you can see at 5 to 20 m is clusters and holes 2 to 50 cm wide. A pixel at 10 m covers
  about 1 cm. [M, pixel arithmetic, section 2 row 17] Foam scatters light inside itself, so its shaded side is
  much lighter than a solid's. [I, from how light spreads in foam, 4.1]
- **The colour.** The foam colour is a green-white (`#d8f2e9`). Scaled to the 0.50 cap it becomes a sage grey. [S,
  code; I] Real foam reflects all visible colours almost equally. [S, Dierssen 2019] The green of real whitewater is
  the water showing through thin places. [I]

### Cause 5: no middle stage

- Real foam goes: thick mat, then small holes, then a net, then streaks and a film, over 10 to 20 s. [I, from
  section 2, rows 14 to 16 and 18]
- Ours goes: bright cloud (1 to 4 s), then the net. [S, code] Sheet 2, behind row. [M]

### Cause 6: motion is not checked

- G10 checked only that `thinFoam` adds no pulse. [S, G10 record, part 1 §5]
- The two-phase pattern renews every 1 s. A ghost may breathe at that rate. [I] This needs film, not stills. It is the
  smallest item.

### What is right and should stay

- The cap 0.50 and the aged 0.18. [S]
- Where foam is and how long it lasts (the bore's energy loss makes it; the Canyon's lace fades in 6 s, his
  clean-shoulder ask). [S, code, `src/wave/SurfZoneSimulation.ts`]
- The air model under the water. [S, code, `src/wave/AerationField.ts`]
- `thinFoam`'s rule for a film over water. [S, code]

## 2. Real foam by numbers

No measurement of foam thickness in a real surf zone was found. The nearest are whitecaps at sea, wave tanks and one
pier. Each row gives its conditions.

| # | Quantity | Value | Conditions | Tag |
| --- | --- | --- | --- | --- |
| 1 | Surface foam thickness, fresh | 1 cm to more than 12 cm | active whitecaps at sea, summary for radiometry | [S] A&G 2012 |
| 2 | Surface foam thickness, old | 0.1 to 1 cm | decaying whitecaps | [S] A&G 2012 |
| 3 | Same, other reports | 1 to about 4 cm at sea; 0.9 to 1.7 cm and 1.1 to 1.5 cm in a pool and a tank | air fraction 0.83 to 0.92 in the tank | [S] Frontiers 2023 |
| 4 | Air fraction inside the foam | 99 % at the top to 1 % at the bottom; thick layers 70 to 90 %; old foam under 60 % | model profile and its sources | [S] A&G 2012 |
| 5 | Air fraction under the water | peak mean 17.5 % (plunging), 13 % (spilling); air takes at least 4 to 9 % of the lost energy | laboratory breakers | [S] via the knowledge base |
| 6 | Bubble layer under a surf whitecap | 15 cm thick (optical thickness 3), under a surface foam layer | a two-layer model fitted at a pier in the surf | [S] Frouin et al. |
| 7 | Bubble sizes | radius 0.05 to 10 mm, most 0.05 to 1 mm; in foam, diameter 0.2 to 2 mm, most common about 0.5 mm | sea and laboratory | [S] A&G 2012 |
| 8 | Bubble size that matters for light | diameter 0.16 to 1 mm | whitecaps | [S] Dierssen 2019 |
| 9 | Rise speed | above 1 mm: 25 to 30 cm/s (0.5 m in 2 s). 0.2 mm: about 2 cm/s (0.5 m in 23 s) | Stokes-type estimate | [M] |
| 10 | Reflectance | fresh thick 0.50 (highest 0.55 to 0.60); average whitecap 0.40; thin 0.18; after 10 s 0.03 to 0.10; nearly the same in all visible colours | sea whitecaps | [S] Dierssen 2019 |
| 11 | Reflectance by layers | one bubble layer 0.10; 25 layers or more 0.55 | laboratory | [S] via the knowledge base |
| 12 | Same, as a curve | R = 0.55 (1 − e^(−N/5)): half at 3.5 layers, 90 % at 11.5 layers | fit to row 11 | [M] |
| 13 | Surface roughness of foam | 1.3 mm (top), 0.2 mm (bottom), rms | model values | [S] A&G 2012 |
| 14 | Lifetime | whitecap decay 0.2 to 10.4 s, typical 1.4 to 4.8 s, longer for larger patches, about 3 times longer with surfactant; one surface bubble 2.2 to 3.9 s | sea and laboratory | [S] via the knowledge base |
| 15 | Brightness of a patch against time | 0.41, 0.35, 0.30, 0.25, 0.21, 0.16 at 1, 2, 3, 5, 7, 10 s; its area grows as it fades | sea whitecaps | [S] via the knowledge base |
| 16 | Pattern in the surf zone | holes in the foam grow and stretch within one wave period (inner surf zone); near the break point they first shrink; surface structures grow from 0.5 to 3 times the trough depth behind a bore | beach video; bore experiments | [S] Benbow 2017 (abstract only); via the knowledge base |
| 17 | Size of a pixel | 2 mm at 2 m, 10 mm at 10 m, 38 mm at 40 m | 982 px tall, 50° field assumed | [M] |
| 18 | Motion | foam rides the surface current; lasting streaks mark lines where the surface water meets (rip fronts) | beach video | [S] Benbow et al. (conference abstract) |

What follows from the table:

- **About 1 cm of foam is already white.** With 1 mm bubbles, 1 cm is 10 layers. It reflects 0.48, close to the 0.55
  ceiling. 2 mm of them is a grey film (0.18). [M, rows 11 and 12]
- **Bubbles are never seen one by one.** They are smaller than a pixel beyond about 1 m. What the eye sees is clusters
  and holes of 2 to 50 cm, and the lit and shaded edges of the mat. [M, rows 7 and 17]
- **Fresh foam is made by big bubbles, old foam by small ones.** The big ones arrive in 2 s and burst first. The small
  ones keep arriving for 10 s and more. [I, rows 7 and 9]
- **For the Canyon's Big** (Hs 2.4 m, Tp 14 s, 1:50 bars): by the game's own formulas, a bore 1.5 to 2.5 m high holds
  9 to 15 cm of air per square metre, spread over 0.45 to 0.75 m of depth. It empties with an e-fold of 1.8 to 3 s.
  At first 5 cm of air a second reaches the surface. [M, from `FoamField` and `AerationField`'s formulas]

## 3. The engine calculation

### What "size" and "thickness" mean here

- **Size of the foam patch** (where foam is, how far it spreads, how long it stays): the engine computes this already,
  from each bore's energy loss. Keep it. [S, code, `FoamField.ts`]
- **Thickness and age:** new. This section.
- **Size of the pattern** (holes, clusters): smaller than the 1 m grid. It is drawn from thickness and age. Section 4.

### The state: two numbers per water point

- δ, the thickness of the foam lying on the surface, in metres.
- a, the age of that foam, in seconds.

### The rule

    dδ/dt = k · α · w / φ  −  δ / τ  −  (carried with the surface current, thicker where the current converges)

| Symbol | Meaning | Value | Tag |
| --- | --- | --- | --- |
| α | air fraction under the point | the engine's own, 0 to 0.2 | [S] code, `AerationField.ts` |
| w | bubble rise speed | 0.25 m/s, the engine's own | [S] code |
| α·w | air reaching the surface, m³ per m² per s | up to 5 cm/s | [M] |
| k | share of that air that stays as foam (the rest bursts on arrival) | 0.5, provisional, fitted to rows 1 to 3 | [I] |
| φ | air fraction of foam | 0.85 | [S] rows 3 and 4 |
| τ | time for the foam to thin by bursting (e-fold) | 3 s | [S] row 14 |
| cap | thickest foam allowed where currents pile it up | 12 cm | [S] row 1 |

- **Age:** it grows by one second per second. New foam enters at age 0, so a point's age is the mix of old and new
  foam by thickness. [I]
- **Bubble size from age** (needed to turn thickness into layers): d = 0.7 mm + 2.3 mm · e^(−a / 3 s). Provisional.
  [I, from rows 7 and 9]
- **Layers:** N = δ / d.
- **The engine's cover stays the one truth of where foam is.** Where the cover is 0, δ is 0. Where there is cover,
  there is at least one bubble layer. So the Canyon's lace still fades in 6 s. [I]
- **No new efficiency number.** The engine already turns 10 % of the lost energy into air. [S, code, `AERATION.share`]
  The measured share is at least 4 to 9 %. [S, row 5] Deike, Melville and Popinet (2016) give the same form for the
  air volume, V = B ε L / (W g ρ). [S, [journal page](https://doi.org/10.1017/jfm.2016.372)] I could not read B's
  value from that page; I remember about 0.1. [I]

### Does the rule give real numbers? [M]

One point passed by a bore, integrated with the values above:

| Bore height | Thickest | 5 s later | 10 s later | 15 s later | Reflectance of the foam itself, 1 s / 10 s later |
| --- | --- | --- | --- | --- | --- |
| 0.25 m | 0.8 cm | 0.18 cm | 0.03 cm | gone | 0.23 / 0.04 |
| 0.8 m | 2.6 cm | 0.72 cm | 0.14 cm | 0.03 cm | 0.45 / 0.15 |
| 1.5 m | 3.5 cm | 1.3 cm | 0.29 cm | 0.06 cm | 0.48 / 0.25 |
| 2.5 m | 4.3 cm | 2.2 cm | 0.66 cm | 0.17 cm | 0.49 / 0.37 |

- Fresh: 0.8 to 4.3 cm, as rows 1 and 3 (their low side). Old: 0.1 to 1 cm, as row 2. [M]
- A patch's brightness is this reflectance times its cover. With the cover's own decay it lands near row 15's 0.16 at
  10 s. [I]
- Bigger waves leave thicker foam that lasts longer, as row 14 says. [M]

### Where to compute it: two ways

**(a) On the main thread, at the drawn water's points. Recommended.**

- The pattern exists: the wet-sand memory keeps one number per drawn water point, updates every 0.1 s of sea time,
  follows the window when it slides, and is read once per pixel from a small texture. [S, code, `WetSandMemory`,
  `src/scene/water/shoreline.ts`]
- Its inputs are already sent with every snapshot: the cover, the air fraction, the current. [S, code,
  `writeUniformSnapshot`, `src/wave/SurfZoneSimulation.ts`]
- The worker's step does not grow at all. [I]
- Cost: a stand-in loop of my own (109 000 points, carried with the current, two numbers, packed to bytes) took
  0.73 ms per update on this busy machine. At 10 updates a second that is 0.12 ms a frame on average. It can be split
  over two frames. [M, stand-in loop, not the game's code]
- After a jump in sea time it starts from the instant fields (the steady thickness for the air present; age from
  today's "youth"). So stills from a restored sea still work. [I]

**(b) In the worker, inside the foam field. Not now.**

- It is the exact engine form. But the foam step is 2.0 to 2.2 ms and the snapshot 3.3 to 3.8 ms already, and Ultra's
  step is 11.6 to 16.4 ms of its 16.7 ms. [S, `docs/research/sea-guard/fps/runs`]
- An extra snapshot number was declined before. [S, code header, `foamFreshness.ts`]
- Coarser foam, 30 Hz foam and merged passes were all tried and rejected. [S, `docs/research/performance-2026-10-04`]

### What the grid can carry

- At 1 m points: thickness and age as smooth fields. Yes. [I]
- Not on the grid: holes (5 cm to 3 m), clusters, bubbles, roughness. These are drawn. [I]

### How it joins what exists (nothing computed twice)

| Existing part | Stays | Role with the new rule |
| --- | --- | --- |
| `FoamField` (cover) | unchanged | says where foam is |
| `AerationField` (air) | unchanged | is the source of thickness |
| `SpillingRoller` (the roller's shape) | unchanged | the roller counts as thick foam (25 layers or more) |
| `foamFreshness` "youth" | unchanged when the switch is off | the new age replaces it under the switch |
| `foamAlbedo` cap 0.50 | kept | is the ceiling of the brightness curve |
| `thinFoam` film rule | kept | is used for every thickness, not only old foam |
| `BubbleCloud`, spray | unchanged | |

- **One water.** Nothing collides with a few centimetres of foam. The roller the rider hits is unchanged. A memory
  kept by each screen may differ a little between two players. I read that as allowed, but it is the coordinator's
  check. [I]

## 4. The drawing

### 4.1 Brightness and see-through from thickness

- Reflectance: R = 0.50 · (1 − e^(−N/5)). The ceiling is his cap. One layer gives 0.09. About two layers give his
  aged 0.18. [M, rows 11 and 12 scaled to the cap]
- See-through: T falls from 0.84 to 0.96 at one layer, to 0.20 to 0.27 at 12 layers, and to 0.06 to 0.15 at 25. The
  first value of each pair is a simple form, T = (1 − R) · e^(−N/12). The second is the diffusion of light in foam
  with a light path of 2.5 bubble diameters. [I; the diffusion picture is from Vera, Saint-Jalmes and Durian 2001,
  read as an abstract and through a paper that quotes it, and the two give different constants]
- Every foam pixel is a layer over the water: R + T² U / (1 − R U), where U is the water's own brightness. This is
  `thinFoam`'s rule. [S, code, `src/scene/water/thinFoam.ts`]
- Result: thick foam is solid white. A film shows the water through it. The step between them is smooth. [I]
- Colour: thick foam neutral white, thin foam tinted by the water under it. This removes the even sage tint. [I]

### 4.2 Contrast: the water's brightness (the owner's call)

| Water's reflectance | Thick foam / water | 5 layers / water | Film (2 layers) / water |
| --- | --- | --- | --- |
| 0.45 (about today's) | 1.1 | 0.9 | 0.9 |
| 0.20 | 2.5 | 1.8 | 1.3 |
| 0.12 | 4.1 | 2.8 | 1.9 |
| 0.05 | 9.9 | 6.5 | 3.8 |

[M, from 4.1's rule]

- With `waterLight=on`, G10's midday paddler numbers become about 1.8 to 3.0 (foam against flat water), depending on
  how much of the flat water's light is body and how much is mirrored sky. [M, estimate from G10's two means; not a
  render]
- Low cameras see flat water at 75° to 88° from straight down. There the water mirrors 22 % to 81 % of the sky. [M,
  Fresnel arithmetic] So from the paddler's seat part of the flat water's brightness is the sky, and the ratio is
  lower than from above. G10 found the same: the mirror matters at the Canyon's low cameras. [S, G10 record, part 1 §4]

### 4.3 Relief

- **A raised edge from thickness.** Height = thickness × the pattern's cover. Its slope tilts the shading. This needs
  no extra texture read. A 3 to 5 cm mat gets a lit rim and a shaded rim, 1 to 3 pixels wide at 5 to 20 m. Fade it
  with distance as the lace detail already fades. [I; pixel sizes M]
- **The foam's own roughness** (1 to 6 mm) is below a pixel. Keep it as a matte surface (today's roughness 0.7). [M, I]
- **The roller.** Make the 0.75 m domes weaker. Add one finer level (10 to 20 cm) near the camera. Light it more as a
  volume (more wrap), so its shaded side is light grey, not dark. [I]
- The Crest ocean system does the first of these: foam normals come from the foam value, and bubble foam under the
  surface is drawn with parallax "to give feeling of volume". [S,
  [Crest documentation](https://crest.readthedocs.io/en/4.16/user/configuration.html)]

### 4.4 Pattern size from age and thickness

| Age | What it looks like | Hole size | Tag |
| --- | --- | --- | --- |
| 0 to 2 s | thick mat, fine dimples | 5 to 15 cm | [I] |
| 2 to 6 s | holes open small and grow | 15 to 40 cm | [I] |
| 6 to 15 s | a net | 0.5 to 0.7 m (today's lace) | [S] code for the size |
| after 15 s | a film and streaks | along the current | [S] row 18 |

- The growth, about 4 to 6 times over the foam's life, follows row 16. The seconds are my reading. [S, I]
- **How.** Use the lace tile at two fixed sizes (today's and a quarter of it). Hand over from fine to coarse by age.
  Never zoom the pattern: zooming makes it swim. [I]
- Thickness at a pixel = the point's thickness × the pattern. So thinning foam opens its own holes. [I]
- Mix the two flow phases **before** deciding foam / no foam, keeping the contrast (Heitz and Neyret 2018). The walls
  stay sharp. [S, via the knowledge base, `docs/research/water-physics/foam-and-whitewater.md`]
  Round G8 fixed the face streaks' once-a-second fade with the same idea (`faceStreakPhaseKeep`). [S,
  `docs/research/look-fixes/README.md`]
- Films do this with a foam "age cycle" (*Surf's Up*, Kluyskens 2007). *Sea of Thieves* keeps a foam buffer that
  fades. [S, via the knowledge base, same page; not reopened today]

### 4.5 Edges, the roller, colour

- Fresh foam: sharp edge with the rim of 4.3. Old film: soft edge (exists today). [I; S, code]
- The roller stays brightest at its crest (exists: `waterRollerFresh`). Its toe, where a thin splash runs over clear
  water, thins by the same rule. [S, code; I]
- Spray off the crest and a ragged outline belong to the next stage of his order (spray and lighting). [S, standing
  decisions]
- Other work with the same idea: foam and water kept as layers with a thickness for the light's path (Bagar, Scherzer
  and Wimmer 2010) [S, [abstract](https://www.cg.tuwien.ac.at/research/publications/2010/bagar2010/)]; in film,
  bubbles turned into wet foam when they reach the surface (Wretborn, Flynn and Stomakhin 2022) [S,
  [abstract](https://history.siggraph.org/?p=117891)].

### 4.6 What fits 60 fps at every preset

- Per pixel: one more texture read (the memory). The fine pattern level replaces today's aged-streak read. The rest
  is arithmetic that `foamAlbedo` and `thinFoam` already do. [I]
- My estimate: within 0.2 ms on the M4 Pro at his address. Not measured. [I]
- Do not pass new values from the vertex stage. That cost the M1's High preset 0.9 to 3.6 ms before. [S, code header,
  `foamFreshness.ts`]
- **Check the texture count first.** In the files I searched, I counted 13 water textures in use at once, before
  three.js's own. The limit may be 16 per stage. If it is reached, pack the two bytes into a texture that exists.
  [M, count of declarations; I]

## 5. Options and recommendation

| | Option | What you would see | Cost | Risk |
| --- | --- | --- | --- | --- |
| A | **Light first.** Add `waterLight=on` (or a half-way water) to his address. No new code for the full value. | Deeper, darker teal water. White foam. | None: two numbers change. [I] | The whole sea changes tone. Everything else is drawn 1.5 times brighter, so sand and sky may clip. Not yet seen with `bedFade=flat`. [I] |
| B | **Foam body.** The thickness and age memory (3a) and the drawing of section 4. | Thick mats with raised edges, holes that open and grow, films that show the water. | Main thread about 0.1 to 0.4 ms a frame [M, stand-in]; pixels within 0.2 ms [I]; worker 0. | The M1's cost cliff. The pattern hand-over could "boil". The texture count. |
| C | **Roller face.** Finer grain, weaker big lumps, volume light, neutral colour on the roller band. | A roller that reads as foam, not clay, from the paddler's seat. | Within 0.1 ms. [I] | Small. It changes the look he judged in earlier roller rounds. |
| D | **Worker-side foam channels** (3b). | The same as B. | Worker +0.5 to 1 ms. [I] | Ultra's step is already near its limit. |

- **Recommended: A's stills first, then B, with C as B's last phase. D only if B's memory proves inexact.**
- A alone fixes "out of place" but not "looks bad". B alone fixes structure but the foam stays grey. Together they
  answer his question. [I]
- Files for B and C: a new `src/scene/water/foamBody.ts` (the memory, its shader text and a plain-code twin for
  tests); `src/scene/WaterSurface.ts` (the texture and the update call); `src/scene/water/richWaterGlsl.ts` and
  `rollerGlsl.ts` (the hooks); `src/scene/water/lookSwitches.ts` (the switch); the dev stills page. `FoamField`,
  `AerationField`, the snapshot and Classic are not touched. [I]

### Already tried: do not repeat

- **Layers used only for brightness** (`foamAlbedo=bubbles`): no visible change. [S, G10 record]
- **Lowering the aged 0.18:** it only darkens the lace; there is no turn. [S, G10 record, part 1 §3]
- **Raising the sky mirror** (`RICH_WATER.reflection`): not the fix for flat water; at low cameras it is a look
  change of its own. [S, G10 record, part 1 §4]
- **Streaks gathered from the lace on the pool's lip:** it drew a honeycomb net and was parked. A streak needs to be
  5 to 10 lace cells wide. [S, `docs/research/pool-look-reference-2026-11-11/ruling-25.md`] The fine pattern level of
  4.4 is what would make that possible on the sea. [I]
- **In the worker:** coarser foam, 30 Hz foam, lighter number formats and merged passes were all rejected. [S,
  `docs/research/performance-2026-10-04`]
- **New values passed from the vertex stage:** the M1's cost cliff. [S, code header, `foamFreshness.ts`]
- **A thick white shell on the lip:** ruled out ("2 cm is enough"). [S,
  `docs/research/water-physics/lip-thickness-and-foam-2026-11-13.md`] Thickness here is shading on the sea's foam only.
- **The foam flicker of round G8** was the face streaks' glint, already fixed. It was not a foam fault. [S,
  `docs/research/look-fixes/README.md`]

### Pass lines

| | Measure | Line | Tag |
| --- | --- | --- | --- |
| P1 | Foam against flat water, G10's midday stills and masks, with the real-light water | behind camera (looking down, near water): 1.5 to 4. Low cameras (paddler, side): no fixed number; within 20 % of the ratio worked out from the scene's own sun and sky (foam 0.50 × light against mirror share × sky + water body at gain 1) | [S] pool record for 1.4 to 3.7; [I] for the cameras |
| P2 | Same, with today's water | within 0.05 of G10's `on` column (the cap is not broken) | [S] G10 |
| P3 | Clipping | at most 10 % of broken water near-white (luma over 220); sand, sky and rider under 2 % at 255 | [S] step 5h and the pool's rule W3 |
| P4 | Relief inside the broken water (spread over mean of its light), side camera | 0.20 or more; the photograph has 0.248; measure today's first | [S] step 5h |
| P5 | Thickness, plain-code twin, bores 0.8 to 2.5 m | thickest 1 to 12 cm; 0.1 to 1 cm at 10 s | [S] rows 1 and 2 |
| P6 | Patch brightness against time (reflectance × cover) | within 0.08 of 0.41 / 0.30 / 0.16 at 1 / 3 / 10 s | [S] row 15 |
| P7 | Lifetime | a 2.5 m bore's foam lasts longer than a 0.8 m bore's; both inside 0.2 to 10.4 s to fall to 1/e | [S] row 14 |
| P8 | Hole size, top-down still | median grows 3 times or more from age 2 s to 10 s; at one age, sizes span 4 to 1 | [S] row 16; [I] |
| P9 | His film look kept | aged lace with the switch on within 0.02 of today's `thinFoam` lace, behind camera | [S] G10 part 1 §3 |
| P10 | Motion, G10's method, 66 frames | frame-mean second difference at most today's (0.0005 to 0.0008); per-pixel change at most today's (1.6 to 1.7); no new 1 s beat | [S] G10 part 1 §5 |
| P11 | Frame rate | every preset 60 fps at the Canyon on the M4 Pro; his full address at 120 Hz holds 60 fps with the sea at 0.99 or more; the M1 reported | [S] rule 16 |
| P12 | Switch | off: the program is the same byte for byte; online: pinned off; Classic unchanged | [S] rule 17 and the look switches' pattern |

## 6. Build plan: one switch, `?foamBody=`

Off by default. Rich only. His picks stay: `foamAlbedo=on`, `thinFoam=on`, `seeThrough=smooth`, `bedFade=flat`.

- **Phase 0, numbers before (short).** At his address, on G10's nine stills: P4's relief, P8's hole sizes, P10's
  motion. These are the "before" values.
- **Phase 1, stills for his eye (shader only, no memory): `?foamBody=shade`.**
  - Thickness comes from the fields the pixel already has (the steady thickness for the air present, plus the cover).
  - It draws 4.1 (brightness and see-through by layers, neutral colour) and 4.3's raised edge.
  - One sheet: G10's three cameras at midday × four columns: today's address; `foamBody=shade`; the same with a
    half-way water (gain 2, exposure about 1.3); the same with `waterLight=on`.
  - **He picks the water.** That is the decision everything after depends on.
- **Phase 2, the engine rule: `?foamBody=on`.** The memory of section 3 (a), with its plain-code twin and tests P5 to
  P7. Stills: the same sheet, plus one top-down view of an old bore's trail.
- **Phase 3, the pattern by age.** 4.4: two sizes, holes that open with age, the sharp mix. Then P8 and the motion
  film P10.
- **Phase 4, the roller face.** Option C, under the same switch.
- **Every phase:** P11 and P12, and the living docs.

## Calls only the owner can make

1. **The water's brightness at the Canyon.** White foam needs darker water (`waterLight=on` or half-way). Or keep
   today's water and accept grey foam. Or break the 0.50 cap, which is today's old look (39 % of it near-white).
2. **Where the photograph's 0.75 applies.** I read it as low, side-on views under that photograph's sky only.
3. **How long old foam may stay at the Canyon.** The rule would keep a faint film for 15 s behind big bores. His
   clean-shoulder ask (6 s) wins unless he says otherwise; the plan keeps it.

## What I could not open, and gaps

- By the no-download rule I read no PDF. These are cited from an abstract or from a page that quotes them: Reul and
  Chapron 2003; Whitlock 1982; Koepke 1984; Deane 1997; Callaghan's foam-decay papers; the Benbow thesis; the foam
  light-path paper (Vera, Saint-Jalmes and Durian 2001); the *Horizon Forbidden West* water talk.
- Benbow, MacMahan and Thornton 2017: the journal's page returned nothing. I have its abstract from a search result
  only, with no numbers.
- Rows tagged "via the knowledge base" were opened in earlier rounds and are recorded in
  `docs/research/water-physics/foam-and-whitewater.md` and `docs/research/whitewater-sources.md`. I did not reopen
  them today.
- **Gaps:** no measured foam thickness in a real surf zone; no measured decay time for old surf-zone foam; no
  numbers for hole size against time; the share k of surfacing air that stays as foam is fitted, not sourced.
- **Not checked, for the builder:** whether the current sent to the drawing includes the surface drift; the texture
  count; which term carries the roller's green (the foam colour or the sky light). Read one pixel's terms before
  changing the colour.
- Nothing here was run in the game. Every frame-time number is an estimate, except the stand-in loop.

## Sources opened today

- Anguelova and Gaiser 2012, *Remote Sensing* 4(5), 1162 (A&G 2012): <https://www.mdpi.com/2072-4292/4/5/1162>
- A 2023 paper in *Frontiers in Marine Science* on sea-foam layers (Frontiers 2023):
  <https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2023.1103843/full>
- Dierssen 2019, *Frontiers in Earth Science* 7, 14: <https://www.frontiersin.org/articles/10.3389/feart.2019.00014/full>
- Frouin, Tan and Fougnie, two-layer whitecap model, conference abstract:
  <https://studio.m-anage.com/agu/osm20/preliminaryview.cgi/Paper652858.html>
- Benbow, MacMahan and Thornton 2017, *Journal of Coastal Research* 33(6) (abstract through a search result):
  <https://doi.org/10.2112/JCOASTRES-D-16-00010.1>
- Deike, Melville and Popinet 2016, *Journal of Fluid Mechanics* 801 (journal page): <https://doi.org/10.1017/jfm.2016.372>
- Crest ocean system, documentation: <https://crest.readthedocs.io/en/4.16/user/configuration.html>
- Bagar, Scherzer and Wimmer 2010 (abstract): <https://www.cg.tuwien.ac.at/research/publications/2010/bagar2010/>
- Wretborn, Flynn and Stomakhin 2022 (abstract): <https://history.siggraph.org/?p=117891>
- The project's own records: `docs/research/water-look-g10/README.md`, `docs/research/water-look-g1/README.md`,
  `docs/research/wave-strategy-alternatives/c2-step5h.md`,
  `docs/research/pool-look-reference-2026-11-11/foam-light/README.md`, `docs/research/sea-guard/fps/runs`,
  `docs/research/performance-2026-10-04`.

## The coordinator's check (Claude Opus 5.5, 2026-12-11, about 12:35 UTC)

- **Cause 1 checked in the code at `claude/look-g10` 185fab65:**
  - The Rich water's body gain is 4: `RICH_WATER = { reflection: 0.5, bodyGain: 4 }` in `richWaterGlsl.ts`.
  - `?waterLight=on` sets it to 1 and the exposure from 1.05 to 1.6: `WATER_LIGHT` in `waterLight.ts`.
  - It is on by default only in the 2 m pool. `waterLight.test.ts` asserts that it is off at the Canyon.
  - His address does not carry it.
- **Next, as recommended:** stills of his water today, a half-way water (gain 2, exposure about 1.3) and `waterLight=on`, all with his picks. He chooses from the pictures. `?foamBody=` waits for his word.
- **Not checked by me:** the fitted k, the bubble-size-by-age law, and the cost estimates. None of them is measured in the game.
