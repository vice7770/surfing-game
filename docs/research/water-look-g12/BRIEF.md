# G12: natural colour at the map's limits (brief)

Coordinator: Claude Opus 5.5, 2026-12-11, about 21:30 UTC.

## His words

At about 21:16 UTC, with the screenshot in this folder (`his-screenshot-2026-12-11.webp`, free camera, Canyon), he
wrote:

> "i dont like the beach havinmg this change in color because of the map limits, make all natural"

"The beach" is the spot: he calls the Canyon "the usable beach" (handoff rule 16).

## Who and how

- **Model and effort:** Opus at high effort. This is a diagnosis with open causes, followed by a drawing change.
- **Branch:** `claude/map-edge`, from `claude/foam-body` a88d68e1.
  - That commit is his ride build (c3409c54) plus `?foamBody=band`, which he accepted today.
  - The merge into `claude/ride-look-legs` follows the frame-rate run now in progress, so a88d68e1 will be an ancestor
    of his ride build.
- **His address**, all on the Canyon (rule 16):

  ```
  ?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band
  ```

## What the screenshot shows (the coordinator's reading: check it, don't trust it)

1. **On the right, at mid-height:** the dark channel water turns pale green at the frame's right edge.
2. **Offshore, at the top:** the sea changes from turquoise to grey-blue in broad bands, with long straight stripes.
3. **At the bottom right:** the sand and the shore water.

Settle first which of these come from the map's limits. The jagged edge of the shore foam (bottom centre) is not his
complaint, so leave it out unless it shares a cause.

## Leads (files to read, not findings)

- `src/scene/EdgeBand.ts`: the band that fades the simulated water at the side and offshore rims, with skirts.
- `src/scene/FarFieldOcean.ts`: the sea beyond the grid.
- `src/scene/SpotSeabed.ts`: the seabed, and what is drawn beyond its data.
- `src/scene/water/bedFade.ts`: his `bedFade=flat`.
- `src/scene/water/hazeLand.ts` and `src/scene/water/shoreline.ts`.

## The task

### Phase 1: find every limit

**Find** every place where the Canyon's water or sand changes colour because the map ends: the sides, offshore, the
ends of the beach, and the seabed beyond its data.

**Record for each one:**
- where it is (world x and z);
- what draws it (file and function);
- why the colour changes there.

**Pictures:**
- his kind of view;
- a top-down view of the whole map from high up, with the limits marked and numbered.

**When phase 1 is done**, send me an interim message with the labelled sheet, because I show it to him. Then go on to
phase 2 without waiting.

### Phase 2: make them natural

**The rules:**
- It changes the drawing only.
- It sits behind one new switch, `?mapEdge=natural` (the name is your call).
- The switch is off by default, and pinned off online like the other look switches (handoff rule 17).

**What "natural" means here:**
- No seam or band is visible at any limit.
- Inside and outside the map, the colours follow the same depth and sand rules.
- The deep channel stays deep until it fades naturally into the offshore blue.
- The far ocean continues the near water's colour, and the beach sand continues along the shore.

**Physics stays untouched:**
- the solver, and the bathymetry the solver uses;
- the felt table, which must be bit-equal with the switch on. Show it.

## Evidence to return

- **Before and after stills:**
  - his view;
  - the top view;
  - a closer view at each side limit and at the offshore limit.
- **The felt table check** with the switch on, and the off path unchanged (the 0c/0d method).
- **Code checks:** tsc, and the scene and water tests plus your new ones. Leave out `SurfZoneSimulation.test.ts`
  unless the solver is touched, and say that you did.
- **Cost:** GPU time per frame with the switch on and off, from the page's timer queries. No frame-rate run: the
  coordinator arranges that.
- **A README section** in this folder, signed.

## Machine rules

**Chrome:**
- No Chrome until the coordinator's go. A frame-rate window runs until about 21:50 UTC, and he is at the machine.
  Every still batch needs his go, which comes through the coordinator.
- Use your own ports: not 5193–5195, and not 4182 (the frame-rate run's).
- Run one Chrome at a time. Close every browser and server you start, and check with ps.

**Tests:** kill every test process you start before you hand back.

**Git:**
- Push with `git push origin "HEAD:refs/heads/claude/map-edge"` and check it with `ls-remote`.
- Trailer: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Never use `git add -A`. `node_modules` is a symlink: never commit it.
- No local paths in committed text.

## Hand-back

- the commit;
- the list of limits, each with its cause;
- the sheets;
- the felt check, the tests and the cost;
- anything left.
