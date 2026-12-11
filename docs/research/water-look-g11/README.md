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
