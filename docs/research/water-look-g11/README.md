# G11: foam that matches realism (`?foamBody=`)

*Builder: Claude Opus 5.5, high effort. Branch `claude/foam-body`, from his ride build `claude/ride-look-legs` c3409c54.
The brief is `docs/research/water-look-g11/BRIEF.md` on `claude/ride-everything`.*

Tags: **[M]** measured here. **[S]** read in the code. **[I]** inferred.

## Phase 0b: the foam cut across the middle of the face (2026-12-11, about 17:55 UTC)

His words, about 17:38 UTC: "the foam is bugged see how it stands in the middle of the wave picture and is cute in the
middle of th wave. This doesnt happen". The picture is the advisor's crop `crops/mid-side-on-roller.jpg`.

Nothing in the game was changed.

### For Vicente

1. The white patch on the face is the **roller band**, the white drawn from each breaking crest down to its toe. With
   the band turned off, the face in that picture has no foam at all. [M]
2. The crest in the picture is breaking along its whole length. The band is drawn in **separate blocks** with clear
   water between them. Each block ends in a straight cut down the face. [M]
3. **Why:** each time the same crest starts breaking again, the game counts it as a **new wave**. One crest then holds
   3 or 4 "waves". The band's table has only 4 places per metre of shore. The copies of one crest fill them, and the
   rest of the crest is left out. Where a piece is left out, the face shows clear water and the block ends in a cut. [M, S]
4. Over 20 s of this sea, the band covers only **38 %** of the breaking face. 25 % is left out for lack of a place, and
   35 % has no band at all. [M]
5. A second effect of the same counting: when a "new wave" starts on a crest that is already white, its band starts again
   as a thin strip lower on the face. For half a second there is clear water between the crest and the strip. [M, S]
6. **The fix I propose:** draw the band **by crest, not by wave number**, behind `?foamBody=`. All copies of one crest
   become one band, so nothing is left out. The water you ride is unchanged. It does need a change in the worker's
   drawing copy, so it needs your word. [I]

### The pictures [M]

Same sea as G10's sheets: Canyon B, Big, `vb`, GPU tier, sea 654.58 s, midday. His full address with `waterLight=half`.

- `phase0b/side-band-runs.jpg`: G10's side camera, cropped as the advisor's crop.
  - Top left: as drawn.
  - Top right: the band removed. The face has no foam.
  - Middle and bottom: the band kept in one stretch of shore at a time.
  - The left patch of his crop is the band at x −112…−89. The right patch is the band at x −89…−76.
  - The clear strip between them is x −90…−86, where the band is missing.
- `phase0b/top-with-band.jpg` and `phase0b/top-without-band.jpg`: the same moment from 70 m up, shore at the top.
  - With the band: square-cut white blocks with gaps between them, on one crest.
  - Without it: the foam field alone. It lies on the crest and behind it.
- `phase0b/front-with-band.jpg`: the same crest from the shore. The blocks and their straight ends show from the front too.
- `phase0b/columns-654s.txt`: the restored sea read column by column (probe below).
- `phase0b/stats-20s.json`: the 20 s count.

### What each link does

**The band is the only white on the face [M].**
- In the side camera, removing the band removes every white pixel on the face (`side-band-runs.jpg`, top right).
- Removing the roller front mesh leaves the frame byte-identical. Removing the curl mesh changes it only slightly; the face foam stays.
- So the see-through layer, the masks and the cap do not end the foam here.

**The source: taken mid-face, but not what he sees [S, M].**
- Kennedy breaking is set by the surface's rise rate, `src/wave/BoussinesqSolver.ts` lines 521–539. The rise rate peaks
  on the steep face and is zero at the crest.
- In this sea the strongest breaking on the big crest is 5 m ahead of the crest: z −128.5, with the crest at z −133.5.
- The foam field's cover is made there (`src/wave/FoamField.ts` lines 150–155 and 214–217).

**The carrying: the field foam ends up on the crest [S, M].**
- The cover is carried with the depth-averaged current (`FoamField.ts` line 175). That current is slower than the bore,
  so the foam falls back over the crest.
- Section at x −100, from the page's snapshot:
  - the crest is at z −133.3;
  - the cover is 0.22 at z −136, 0.59–1.0 from −134 to −130, and 0.47 at −128;
  - it is under 0.02 from z −126 to the trough at −118.
- So the foam field covers the crest and the top third of the face. It never reaches the toe.
- Where the band is missing, the face is clear except a pale line at the crest. That is the right-hand side of his crop.

**The roller band: the cause [M, S].** The sea was exported from the stills page and restored in the probe.
- **One crest, many wave numbers.**
  - An onset in a column the wave has already broken in may not join it (`src/wave/SpillingFront.ts` line 317). It
    starts a new wave (line 343).
  - In this sea, the big crest at z −133 holds ids 2000185–2000195 and 1000206–1000223.
  - At x −106.5, all four lens places hold that one crest under four ids: 2000185, 2000186, 2000192 and 2000193.
- **Four places per column.**
  - The table seats each id's run in one of 4 slots (`src/wave/SpillingRoller.ts` lines 1175–1290).
  - A run that finds no slot is dropped: `counts.crowded`, line 1264.
  - A run shorter than 4 m is dropped: line 1247.
  - Where two runs meet, the older wave's column is emptied (`alongCrest`, lines 569–590).
  - At x −79.5 to −60.5, the crest's lenses are alive, but all 4 slots hold two copies each of two crests further in.
    The band stops at x −77.5. That is the cut at the right end of his right patch.
- **Holes.**
  - At x −89.5 to −86.5, the solver breaks on the face: B 0.25, felt whitewater 0.25.
  - But no front wave owns that crest there. So there is no lens, no drawn whitewater and no band.
  - That is the clear strip between his two patches.
- **The young strip.**
  - In the drawing copy, each id's clock starts when its own front reached or joined the column (`src/wave/SpillingCurl.ts` line 574).
  - Before its curl lands, the band is zeroed (lines 584–586).
  - For the next 0.5 s it is drawn only from the landing line down, about 0.75 H below the crest (lines 208 and 600).
  - In this sea, at x −118.5 to −115.5, the only band seated is a strip 0.1–1.8 m long, 1–2 m down the face.
- **The run ends are hard.**
  - `alongCrest` ramps a run's ends by 0.2 per metre.
  - The drawing copy then raises every landed column to full scale (`SpillingCurl.ts` lines 588–589, the landing flash).
  - So most ends rise from 0 to 1 in 2–3 columns.

**The count over time [M].**
- The probe steps the restored sea on the CPU for 20 s and reads it every 0.25 s.
- It counts the face cells where the felt whitewater is 0.1 or more:

| Of the breaking face | Share |
| --- | --- |
| covered by the drawn band (0.5 or more) | 38.3 % |
| bare: a live lens, but no slot in the table | 24.8 % |
| bare: no lens at all | 34.8 % |
| bare: the felt band cut back by the drawing copy | 2.1 % |
| bare of band but under field foam of 0.5 or more | 18.8 % |

- The roller's counters over those 20 s: 77 742 lens-steps crowded out; 9 730 masked; 1 219 born; 483 shed.
- The covered share holds between 0.28 and 0.45 at every sample.
- [I] Part of "no lens" may be correct: inner bores whose lens has shed (Fr₁ below 1.3). The crowded share is not.

**How the probe ran [M].**
- `src/wave/probes/foamBodyBug.probe.test.ts`, opt-in.
- The sea comes from `exportState` on the stills page at sea 654.58 s (solver time 103.45 s).
- It is rebuilt with the page's own config, `compute: 'cpu'`, and stepped 1/60 s.
- After one step its table matches the page's snapshot to the printed digits. For example, x −106.5 slot 1 reads
  −133.2 / 10.1 / 1.00, landed 3.1 s ago.
- Commands:
  - `PROBE=1 SEA=<sea.bin> CONFIG=<config.json> STEPS=1 OUT=<out.json> npx vitest run src/wave/probes/foamBodyBug`
  - add `STATS=1 SECONDS=20 -t counts` for the count.

### One cause or two

- **One root:** one physical crest is split into many wave numbers, and the band is kept and drawn per number.
- **It shows two ways:**
  - **the cut** across the face: pieces of the crest left out of the 4-slot table, plus holes no wave owns;
  - **the patch standing mid-face** with clear water above it: a new number on an already-white crest restarts its curl
    clock, so its band starts as a strip at the landing line.
- In his crop the cut dominates. The young strip is at the far left, near the horizon.

### The fix proposed (not built)

The fix goes behind `?foamBody=` only. It changes the drawn copy of the band; the felt table stays as it is.

1. **Draw by crest.**
   - In the drawing copy (`SurfZoneSimulation.writeRoller` with `SpillingCurl.drawBand`), build the band from the
     roller's live lenses, not from the felt table's 4 seats.
   - In each column, lenses whose crests lie within about 1.5 m of each other are one crest: the largest scale, the
     union of their spans, and the clock of the oldest landed lens.
   - Seat the merged crests. The measured need is at most 4 per column (SpillingRoller's header).
   - This removes the crowding and keeps a white crest white when a new onset starts on it.
2. **Bridge holes where the water breaks.**
   - Join two runs of one crest across a gap of up to 6 m where the felt whitewater on the face is above 0.1.
3. **Soft ends.**
   - Apply the along-crest ramp after the landing flash, so a band's end fades over about 5 m instead of a 1–2 m cut.

What it touches:

- **The worker's drawing code** (`SurfZoneSimulation.writeRoller`, `SpillingCurl.drawBand`). It runs in the worker
  and fills the snapshot's `roller` buffer. **This needs his word.**
- **Not the solver.** Not the felt roller table the rider meets. Not the snapshot's layout. Not the foam field.
- **The switch has to reach the worker's config**, as `barBreak` does. It stays off by default and pinned off online.
  With it off, the worker runs the same code as today (P12).
- A page-only fix is not possible. The page receives only the 4-slot table, after the pieces were dropped.
  Softening the band's ends in the shader alone would leave the gaps.
- A fix at the source, letting the onset join its own wave (`SpillingFront.ts` line 317), would change the felt
  whitewater and the lenses the rider meets. I do not propose it under a look switch.

Suggested value for his first look: `?foamBody=band`, the fix alone. `shade` and `on` would include it.

### The coordinator's check (Claude Opus 5.5, 2026-12-11, about 17:58 UTC)

I checked the phase 0b chain against the source at c3409c54 and against the pictures. Each point below matches the
builder's account.

- **The join rule** (`src/wave/SpillingFront.ts:317`): a wave skips any column it has already joined. An onset there
  goes on to make a new wave (the record at line 343) with a new id. One crest can therefore carry many ids.
- **The table's seats** (`src/wave/SpillingRoller.ts`): `ROLLER_SLOTS` is 4 (line 35).
  - A run shorter than `gap` takes no seat (lines 1246–1248).
  - A run that finds no free slot is skipped and counted as crowded (lines 1250–1266).
- **The drawn band** (`src/wave/SpillingCurl.ts:568–601`):
  - The scale is zero until that wave's curl lands (`since < 0`).
  - The landing flash then lifts the scale to at least `since / flashSeconds`, which overrides the along-crest ramp.
  - The band is drawn from the landing line (`drawnReach`).
- **The pictures:**
  - `phase0b/side-band-runs.jpg`: his two patches are the band runs x −112…−89 and −89…−76. With the band removed, the face
    has no patch.
  - `phase0b/top-with-band.jpg`: square-cut blocks with gaps along one crest.
- **Not settled here:** without the band (`phase0b/top-without-band.jpg`), the field foam along the crest also comes in
  blocks with gaps. Some gaps may be crest that has not broken yet, which is right for a peeling wave. The fix round should
  say which gaps are real.
- **A correction to my relay:** his go for still batches came at 17:41 UTC ("Yes, go ahead"), not about 17:50 as my
  message to the builder said. The still batch ran 17:44–17:50 UTC, inside his go.

## Phase 0c: the band fix (2026-12-11, about 18:40 UTC)

*Builder: Claude Opus 5.5, high effort. His word, 18:01 UTC: "Yes, build it". Built from df92976d.*

The switch is `?foamBody=band`. It is off by default and pinned off in online rooms. Nothing the rider meets changes.

### For Vicente

1. With the switch on, the band is drawn **by crest**. All the copies of one crest make one band, so no piece is left out
   for lack of a place. Over the same 20 s of his sea, the band covers **51 %** of the breaking face instead of **38 %**. [M]
2. The square cuts are gone. Each band end fades in over about 5 m. A gap of up to 6 m is filled where the water breaks
   across it. [M]
3. **The water you ride is the same, bit for bit.** Over 1,200 steps (20 s), the water, the felt whitewater, the breaking,
   the roller's felt table and the foam field were identical with the switch on and off. [M]
4. **No new flicker.** In the first 2 s, the band changes as much from frame to frame as before. Sudden jumps are fewer:
   7.0 a frame against 9.7. With the switch off, the band on the face vanishes within about 0.4 s around 1.0–1.4 s into the
   motion sheet. With the switch on, it stays. [M]
5. **One cut is left.** It is a V-shaped notch about 3 m wide at x −118 to −115 (`top-70m.jpg`, `front.jpg`). There, every
   lens on the crest belongs to a crest that restarted. The older wave's lenses in those metres were pushed out of the
   roller's own table, so no piece there has landed yet. The fix that needs your word is below. [M, S]
6. **The rest of the bare face has no lens to draw.** On 31 % of the breaking face, the solver breaks but no front wave
   owns the crest. The field foam gaps from 70 m have the same main cause (below). [M]

### What changed [S]

- `src/wave/drawnBand.ts` (new) is the builder: merge, chain, bridge, seat, ramp. It writes only the drawn copy.
  - **Merge** (`mergeColumn`, line 242): in each column, pieces whose crests lie within 1.5 m are one crest. The crest
    takes the largest scale and the union of their spans down the face. It also takes the oldest landed piece's clock,
    crest line and water.
  - **Chain** (`chain`, line 295): column to column, a crest joins the run whose last crest lies within 2 m.
  - **Bridge** (`bridge`, line 336): a run's end joins the nearest later run across a gap of up to 6 m, if:
    - their crests lie within 3 m;
    - the felt whitewater on the face reaches 0.1 in every gap column.

    The gap is filled linearly between the two ends.
  - **Seat and ramp** (`rampRun`, line 384): each bridged chain takes the lowest free slot. Its scale then rises from
    each end by at most 0.2 per metre. The ramp comes after the landing flash, so the flash no longer squares the ends.
- `SpillingRoller.lensEntry` (line 971) reads any live lens's entry, seated or not, as `writeTable` would write it.
- `SpillingCurl.drawEntry` (line 633) cuts one entry to its curl's white with `drawBand`'s own rule.
- `SurfZoneSimulation.writeRoller` (line 3124) calls `writeRollerByCrest` (line 3146) only when
  `config.foamBody === 'band'`.
  - It feeds every live lens to the builder, then frays the result as today.
  - It writes only the drawn copy, its look, and the curl's band ages (the fray's input, which `drawBand` also writes).
- The switch:
  - `src/scene/water/foamBody.ts` reads it;
  - `PhysicalMode` spreads it into the sea's config (line 562), which carries it to the worker;
  - `src/main.ts` pins `foamBody: undefined` in rooms (line 643).

### P12 and the felt table [M, S]

- **Off:** the only change on the off path is one test in `writeRoller` that fails, after which today's code runs. The page's
  programs are untouched; no shader changed in this phase.
  - `drawnBand.test.ts` steps a Canyon sea (Hs 1.4 m, Tp 11 s) for 22 s.
  - Every 1/3 s, the off copy equals today's chain rebuilt by hand, bit for bit: the felt table, `drawBand`, `frayBand`.
- **On:** in the same test, the felt quantities are bit-equal between off and on every 1/3 s: the roller table, `h`,
  `qx`, `qz`, the felt whitewater, the breaking, the felt breaking and the foam field.
- **The probe** (`foamBodyBug.probe.test.ts`, `PAIR=1`) runs his sea from 654.58 s for 20 s, off and on side by side.
  After every one of the 1,200 steps, those quantities, except the felt breaking, were identical (`phase0c/pair-20s.json`:
  `mismatches: 0`).

### Tests [M]

- `tsc --noEmit` is clean.
- `npx vitest run src/wave src/scene src/game/SurfZoneHost.test.ts`, leaving out `src/wave/SurfZoneSimulation.test.ts`:
  218 files and 2,113 tests passed; 38 files and 47 tests skipped (the opt-in probes). It took 202 s.
- `src/wave/drawnBand.test.ts` is new. It has 11 plain-code tests for the merge, the bridge and the soft ends. It also has
  the whole-sea P12 and felt-table test, and the switch's address and room pin.
- `src/wave/SurfZoneSimulation.test.ts` was not run to the end. It takes 1–2 h alone, and no solver code changed. A run
  left orphaned after 63 min was killed.

### The 20 s count [M]

The sea is his sea from 654.58 s, for 20 s, sampled every 0.25 s. A cell is breaking face where the felt whitewater is 0.1
or more (154,889 cell-samples). It is covered where the shader's band rule gives 0.5 or more.

| Breaking face | Off | On (`band`) |
| --- | ---: | ---: |
| Covered by the band | 38.3 % | **51.2 %** |
| Bare: a live lens the table had no seat for (crowded, or a short run dropped) | 24.8 % | 0 (no run dropped in any build) |
| Bare: no live lens there | 34.8 % | 33.9 % |
| – of which no front wave owns the crest within 12 m seaward | | 30.8 % |
| – of which a wave owns it, its lens is gone | | 3.2 % |
| Bare: cut by the drawing copy, felt band there (off) | 2.1 % | |
| Bare: every lens there before its curl lands (on) | | 3.1 % |
| Bare: the lens's white has not reached the cell (landing line or toe still moving) (on) | | 4.1 % |
| Bare: a bright piece lost in the build (ramp, fray, merge) (on) | | 3.4 % |
| Bare: piece fainter than 0.5 (young flash, faint lens) (on) | | 4.3 % |
| Bare of band but under field foam of 0.5 or more | 18.8 % | 10.7 % |

- Each build seats 14–34 runs and bridges 3–14 gaps, 5–31 columns in all. In 80 samples, no run was dropped.
- **The bare share with the switch on is 48.8 %.** Its main part, 30.8 %, is breaking with no front wave owning the crest.
  - There is no lens there to draw.
  - The band cannot invent one without the felt chain. The field foam covers part of it.
  - Fixing it means joining the front to that breaking, which changes the felt water. It is not proposed under a look
    switch.

### Motion [M]

- **Data, first 2 s, every 1/60 s step.** I compared the band value per cell from one step to the next. The probe takes
  the shader's rule without its noise. Off and on use the same steps.
  - The mean change per band cell is 0.027 off and 0.026 on.
  - Cells that jump by 0.5 or more in one step: 9.7 a step off, 7.0 on. On has more band, 2,346 cells against 1,881.
- **Pixels, `motion-side.jpg`.** The side camera is held still from 654.58 s, 50 frames at 1/30 s. I counted the white
  height on screen in each image column.
  - The relative change per frame is the same: 0.137 off, 0.140 on.
  - Off shows a burst at frames 31–42, when 400–840 columns jump every frame as its band vanishes from the face.
  - With the switch on, the jumps rise steadily as the wave nears the camera.
  - This pixel measure also counts the foam texture's own sparkle, which grows with the band's size on screen, so it is
    the weaker of the two. The numbers are in `phase0c/motion-pixels.json`.

### The stills (his go 17:41 UTC; batches 18:17–18:35 UTC, one Chrome, closed after each)

- `phase0c/side-654s.jpg`: the side camera at sea 654.58 s, his address against his address + `&foamBody=band`.
- `phase0c/top-70m.jpg`: from 70 m, off and on. The image's x falls to the right.
- `phase0c/front.jpg`: the front view, off and on.
- `phase0c/motion-side.jpg`: every 1/3 s for 1.67 s, off on top and on below.

### The field foam's own gaps, report only [M]

`top-without-band.jpg`, his sea at 654.58 s. I read the window x −183 … −39 along the crest near z −133, at 1 m columns.
A gap is a column where the field foam's cover within 4 m of the crest is under 0.5. The data is in
`phase0c/field-gaps-654s.json`.

| Columns | Count | What the solver and the front show | Real? |
| --- | ---: | --- | --- |
| x −182.5 … −163.5 and −56.5 … −39.5 | 38 | No breaking (B = 0): crest not broken yet | **Yes**, a peeling wave's unbroken shoulder |
| x −162.5 … −136.5, −130.5 … −125.5 | 33 | B 0.11–0.28; no front wave owns it, and the shoulder rule clears the drawn share | No |
| x −135.5, −124.5, −89.5 … −86.5, −63.5 … −61.5 | 9 | B 0.2–0.28; no front wave owns it | No |
| x −117.5 … −114.5, −109.5, −60.5 | 6 | B 0.28; the column's youngest curl restarted 0.3–0.6 s ago and has not landed, while its neighbours' landed 3 s ago | No (the restart) |
| x −107.5 … −105.5, −85.5 … −84.5, −57.5 | 6 | The curl landed, but the cover is still building (0.04–0.41) | Partly: it fills in |
| covered | 52 | | |

- The field foam's source is breaking × the drawn share, and the drawn share is zero where no front wave owns a column.
- **Only 38 of the 92 bare columns are crest that has not broken.**
- The other 54 sit on a crest the solver breaks along. Most of those are breaking that no front wave owns: the same 31 %
  as in the count above.

### Needs his word

1. **The notch (point 5).** Proposal: the drawn copy keeps, per column, the time each crest first drew white. A new id on
   a crest already white takes that clock. This is drawn only: one small array in the worker, and the felt chain is
   untouched. I have not built it.
2. **Breaking that no front wave owns** (31 % of the breaking face, 42 of the 92 bare columns from 70 m). It can only be
   drawn if the front joins that breaking, or if the drawn band also reads the solver's breaking. The first changes the
   felt water. The second would draw white where the felt chain sees none. Both are a separate round.

## Phase 0d: the notch (2026-12-11, about 20:40 UTC)

*Builder: Claude Opus 5.5, high effort. His word, 19:56 UTC: "Yes, fix it". Built from 98be5665. Behind the same
`?foamBody=band`.*

### For Vicente

1. **The V-shaped notch at x −118 to −115 is closed.** In `phase0d/top-654s.jpg` and `phase0d/front-654s.jpg`, the
   band runs from x −123.5 to −64.5 as one band. The page's drawn band there now has full white (scale 1.0) from the
   crest, where 0c had 0.21–0.32 in a strip. [M]
2. **What is left there:** a small step in the band's far edge. At x −117.5 to −115.5, the white reaches 6.1–7.4 m down
   the face, against 10 m on either side. That is how far the older wave's own lens reached there. [M]
3. **`phase0d/top-70m-labelled.jpg`** marks every bare stretch along that crest, with its x range and cause. Of 144 m:
   - 38 m are crest that has not broken yet (bare is correct);
   - 38 m are breaking that no front wave owns (the later round);
   - 1 m is a curl that has not landed;
   - 1 m is foam cover still building;
   - the other 66 m are covered.
4. **Nothing you ride changes, and the switch off is the game as before.** [M]

### What changed [S]

- **The band's memory** (`src/wave/drawnBand.ts`). `DrawnBandBuilder` remembers, per column, each crest it drew white:
  - its crest line and speed;
  - when its white landed and when its front reached the column;
  - how white it was drawn, and how far down the face.

  The memory works like this:
  - `remember` (line 429) stores it after each build.
  - A remembered crest is carried at its speed.
  - It is forgotten `memoryHold` = 0.5 s after it was last drawn (line 56). That is longer than a build's gap and far
    shorter than a wave period.
  - Time going back, as when a sea is restored, forgets it all.
- **Since G14** (`claude/foam-edge`, merged into the ride build at his word on 2026-12-12; added by the coordinator at the merge):
  - the remembered reach is measured below each piece's own crest line (`cReach`), so it no longer grows build by build;
  - `clipToWater` cuts each drawn entry at the first cell shallower than `DRAWN_BAND.dryDepth` (2 cm, the look's sand
    line), so the band ends on water;
  - `?bandReach=lens` is optional (off by default, pinned off online). It reaches only as far as the pieces the crest
    drew itself, which clears the bowl's comb on very shallow water.
- **Looking up and taking the clock:**
  - `clock` (line 216) finds the oldest white remembered within 1.5 m of a piece's crest.
  - `SpillingCurl.drawEntry` (line 638) takes it as `older`. Where it is older than the piece's own curl, the piece is cut
    by it: no wait for landing, no flash, no strip at the landing line.
  - `applyClock` (line 605) then draws the piece at least as white and as far down the face as the crest was drawn. This
    is needed because a new lens's felt scale and length start small and grow with its travel.
  - Only a piece younger than the white it joins takes the clock. A crest that stops breaking still fades.
- **The wiring:** `SurfZoneSimulation.writeRollerByCrest` (line 3166) looks the clock up for every piece. The off path
  and the felt table are untouched.

### The felt table and P12 [M]

- **The pair probe** (`PAIR=1`, his sea from 654.58 s, 20 s): compared after each of the 1,200 steps, with the switch
  off and on. The roller table, `h`, `qx`, `qz`, the felt whitewater, the breaking and the foam field were identical
  (`phase0d/pair-20s-memory.json`: `mismatches: 0`).
- **The plain test** (`drawnBand.test.ts`, a Canyon sea for 22 s): the felt quantities are bit-equal off against on
  every 1/3 s. The off copy is today's chain rebuilt by hand, bit for bit (P12).

### The 20 s count [M]

The same sea and sampling as 0c. The "0c" column is the same build with the memory turned off in the probe
(`NOMEMORY=1`), so both columns share one harness.

| Breaking face (154,889 cell-samples) | Off | 0c | **0d** |
| --- | ---: | ---: | ---: |
| Covered by the band | 38.3 % | 51.2 % | **52.6 %** |
| Bare: crowded or dropped | 24.8 % | 0 | 0 |
| Bare: no lens there | 34.8 % | 33.9 % | 33.9 % |
| – no front wave owns the crest | | 30.8 % | 30.8 % |
| Bare: every lens there before its curl lands | | 3.1 % | 3.0 % |
| Bare: the white has not reached the cell | | 4.1 % | 3.9 % |
| Bare: lost in the build (ramp, fray, merge) | | 3.4 % | 3.3 % |
| Bare: piece fainter than 0.5 | | 4.3 % | **3.3 %** |
| Bare of band but under field foam ≥ 0.5 | 18.8 % | 10.7 % | 10.2 % |

- **The fix mainly moved the "fainter than 0.5" row**, by 1.0 point: the young lenses on a white crest are now as white
  as the crest.
- It also moved the "not reached" row by 0.2 points. The "before landing" and build rows moved by under 0.1 each.
- In all, 1.4 points more of the breaking face is covered.
- 260–490 pieces a build take an older clock.
- The memory is empty when the sea is restored, so the probe's first builds draw as 0c did.

### Motion: no flash or pop at a restart [M]

- **Data, all 20 s, every 1/60 s step.** I compared the band value per cell from one step to the next.

  | Per step | Off | 0c | 0d |
  | --- | ---: | ---: | ---: |
  | Mean change per band cell | 0.020 | 0.023 | **0.020** |
  | Cells that jump ≥ 0.5, per 1,000 band cells | 1.25 | 1.92 | **1.78** |
  | Cells that brighten ≥ 0.5 (a flash), per 1,000 band cells | 0.58 | 0.91 | **0.76** |

  0d draws more band (3,770 cells a step, against 3,106 in 0c). Against its size, it flickers and flashes less than 0c.
  It is still above the switch off, which draws a smaller band that mostly stays still.
- **Pixels, `phase0d/motion-side.jpg`.** The side camera is held still from 654.58 s, 50 frames at 1/30 s. I counted
  pixels below the horizon that brighten by more than 60 luma in one frame.
  - Frames 1–30, before the wave reaches the camera: 38 a frame with the band (most 179), against 92 off (most 283).
  - Frames 31–50, as the wave passes the camera: 5,115 a frame with the band (most 16,593), against 5,697 off (most 58,927).

  Off's biggest jump is the moment its band vanishes from the face. The band shows no such frame.

### Tests [M]

- `tsc --noEmit` is clean.
- `npx vitest run src/wave src/scene src/game/SurfZoneHost.test.ts --exclude src/wave/SurfZoneSimulation.test.ts`:
  218 files and 2,119 tests passed; 38 files and 47 tests skipped (the opt-in probes). It took 254 s, and no test process is left.
- `src/wave/SurfZoneSimulation.test.ts` was left out, as in 0c. It takes 1–2 h and no solver code changed.
- **New tests:**
  - in `drawnBand.test.ts`, the memory: the clock carried at the crest's speed, the hold and forgetting, nothing remembered
    before landing, the oldest white, time going back, and `applyClock`;
  - in `SpillingCurl.test.ts`, `drawEntry`: it equals `drawBand` without a clock; with an older clock it draws the whole
    white; a younger clock changes nothing.

### The stills (his go 20:17 UTC; batch 20:17–20:26 UTC, one Chrome at a time, ports 5213, 5214 and 9381, all closed after)

- `phase0d/side-654s.jpg`, `phase0d/top-654s.jpg`, `phase0d/front-654s.jpg`: his address, then + band in 0c (before),
  then + band in 0d (after).
- `phase0d/top-70m-labelled.jpg`: the after-fix top view with every bare stretch along the crest numbered, with its
  x range and cause in plain words. The causes come from the solver and the front, column by column
  (`phase0d/top-labels-654s.json`), and the band from the page's own drawn copy (`phase0d/page-band-654s.json`).
- `phase0d/motion-side.jpg`: his address against band 0d, every 1/3 s for 1.67 s.
- The band page was loaded three times, because the code changed twice during the batch: first the scale carry, then
  the reach carry. The committed band stills are from the last load, on the committed code.

## Phase 0e: the frame rate (rule 16) (G11 builder, Claude Opus 5.5, 2026-12-11, about 21:50 UTC)

**The one result short of the line: Ultra at the 60 cap, row set A run 2, settled the sea at 0.953 at 59.9 fps.**

- The guard stepped down twice there, to scale 0.72, about 56 s into the ride.
- [M] **The cause is not the band.** In the interleaved Ultra control, both band-off runs stalled at the same point in
  the ride. Both band-on runs held 1.000 with no step.
- Every other row passes.

**The window and the machine:**

- **The window:** his "run the fps check now and merge i checked its good" (21:11 UTC). Then "just start it now, dont
  wait" (about 21:15 UTC) and the coordinator's go. The runs took 21:16–21:48 UTC.
- **The machine:**
  - [M] It was on AC, charging from 86 % to 99 %. Every sample records its own power.
  - [M] The surfer track's five node probes were stopped throughout (state T, 0.0 % CPU).
  - [M] Load at A-r1's start was 10.5 and still falling. From A-r2 on it was 3.0–6.6.
  - [M] Microsoft Defender's agents used 21–83 % CPU in the ps samples (`fps/runs/run-log.txt`).
- **The build:** a production build (`vite build`) of `claude/foam-body` a88d68e1, served by `vite preview` on port 4182.
  That tree is his ride build's plus 0c's band and 0d's notch fix.
- **The method:** G10's (`claude/look-g10` d59bfc12), unchanged (`fps/run.sh`; the raw runs are in `fps/runs/`):
  - `npm run survey:fps`, Canyon, Big, 1512 × 982, a 60 s ride sample, the display at 120 Hz;
  - his full address plus `&foamBody=band`;
  - row set A: the four presets at the 60 cap, two runs;
  - row set B: "Display cap: screen" (High's values), two runs.
- **The control:**
  - [M] It replaced the planned full A-off run, at the coordinator's word after A-r1 and A-r2's Ultra rows (`fps/loop.sh`).
  - It ran Ultra alone at the 60 cap, interleaved band on, off, off, on (`U-on-1`, `U-1-off`, `U-2-off`, `U-on-2`).
    Interleaving spreads the falling load and Defender across both sides.
  - It used the same build, preview and address.
- **The reference:** G10's band-off runs at d59bfc12, on battery, are quoted below for comparison.

| Row | Run | Band | Rendered fps | GPU ms p50 / p95 | Sea speed (sample) | Guard down / up | Settled | Load at start | Pass |
| --- | --- | --- | ---: | ---: | ---: | ---: | --- | ---: | --- |
| Low, 60 cap | r1 / r2 | on | 60.0 / 60.0 | 4.34 / 5.62, 3.35 / 6.03 | 1.000 / 1.000 | 0 / 0 | — | 9.9 / 4.2 | yes |
| Medium, 60 cap | r1 / r2 | on | 60.0 / 60.0 | 5.83 / 6.91, 5.65 / 9.79 | 1.000 / 1.000 | 0 / 0 | — | | yes |
| High, 60 cap | r1 / r2 | on | 60.0 / 60.0 | 8.66 / 9.92, 8.64 / 9.78 | 1.000 / 1.000 | 0 / 0 | — | | yes |
| Ultra, 60 cap | r1 | on | 60.0 | 11.21 / 13.20 | 0.986 | 2 / 1 | 0.991 at 60.0 fps, scale 0.85 (last 23 s) | 9.9 | yes, at the line |
| | r2 | on | 60.0 | 11.71 / 14.20 | 0.976 | 2 / 0 | **0.953** at 59.9 fps, scale 0.72 (last 9 s) | 4.2 | **no** |
| Screen cap (120 Hz) | r1 | on | 61.2 | 8.77 / 10.17 | 0.984 | 2 / 1 | 0.990 at 60.8 fps, scale 1.00 | 3.8 | yes |
| | r2 | on | 61.2 | 8.71 / 9.97 | 0.984 | 2 / 1 | 0.991 at 60.8 fps, scale 1.00 | 6.4 | yes |

The Ultra control:

| Run | Band | GPU ms p50 / p95 | Sea speed (sample) | Lowest sea (guard's reading) | Dip at (page time) | Guard | Settled | Defender CPU, start / end |
| --- | --- | ---: | ---: | ---: | ---: | --- | --- | ---: |
| U-on-1 | on | 11.72 / 13.44 | 1.000 | — | — | no step | 1.000 at 60.0 fps | 67 / 53 % |
| U-1-off | off | 12.50 / 13.81 | 0.996 | 0.95 | 108.4 s | down 1, scale 0.85 | 0.995 at 60.0 fps (last 9 s) | 53 / 83 % |
| U-2-off | off | 13.21 / 14.45 | 0.984 | 0.773 | 107.4 s | down 1, scale 0.85 | 0.994 at 59.9 fps (last 10 s) | 83 / 27 % |
| U-on-2 | on | 11.70 / 13.64 | 1.000 | — | — | no step | 1.000 at 60.0 fps | 63 / 42 % |

For comparison, A-r1's Ultra dipped to 0.759 at 106.9 s, and A-r2's to 0.577 at 109.6 s.

**The stall, read:**

- [M] **The same moment in the ride.** All four Ultra dips fall at 106.9–109.6 s of page time. That is 53.6–56.4 s after
  the sea started. A-r1 also took an earlier step at 42.5 s (0.933), which it stepped back up from at 52.5 s. The guard's sample runs 57–58 s to 118–119 s, so the dips fall in
  its last 10 s, and the "settled" values of those rows cover only the last 9–23 s, dip included.
- [M] **The band on or off.** Two of four band-on runs stalled, and both band-off runs. The off runs read as deep as the
  on runs: 0.773 against 0.759.
- [M] **What stalls.** Take A-r2's 2 s windows (`simulationTimeline`):
  - at 108.6 s, 73 snapshots against 120;
  - the worker's water GPU work at 12.3 ms p50 against 5.2;
  - its readback wait (`deviceMap`) at 19.2 against 9.4 ms;
  - its step at 21.8 against 11.9 ms.

  The worker waits on the GPU, shared with the render. That reads as GPU contention.
- [I] **Not the band's work.**
  - The band (`writeRollerByCrest`) runs in the worker only, on the CPU. It writes the same-size table as the felt copy
    (`nx × ROLLER_SLOTS`), so there is no mesh regrow, no buffer growth and no main-thread work.
  - The band-on rows' worker times match G10's within about 0.1 ms: Ultra p50 step 11.3–12.0 against 11.9–12.1, foam 2.3
    against 2.3, roller 0.7 against 0.7.
  - What in the ride or the view at that moment loads the GPU was not found; Defender's load at the time is the other
    candidate.
- [M] **The reference held.** G10's band-off Ultra rows at d59bfc12 never stepped. Those were on battery, at load 4–6, with
  no Defender samples taken.
  - [I] So today's machine stalls Ultra about 56 s into this ride, band or no band. A quiet-machine rerun would show
    whether it was Defender.

**Against G10's band-off rows (d59bfc12):**

- [M] **Low, Medium and High:** GPU p95 5.6–6.0, 6.9–9.8 and 9.8–9.9 ms, against 5.3–5.7, 6.65–9.69 and 9.58–10.28 ms:
  the same within run-to-run spread.
- [M] **Ultra:** p95 13.2–14.2 band on, 13.8–14.5 band off today, against 13.62–13.64.
- [M] **The screen's cap:** p95 9.97–10.17 against 10.11–10.25 ms. The sea settled at 0.990–0.991 against 0.988–0.991,
  at 60.8 fps in both.
- [I] The band costs no measurable frame time.

**Files:** `fps/run.sh` (G10's, with U-cases for the control), `fps/loop.sh` (the follow-on order and the Defender
samples), `fps/runs/*.json` (the raw surveys), `fps/runs/run-log.txt` (each run's load, power and Defender CPU).
