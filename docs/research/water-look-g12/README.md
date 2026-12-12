# G12: natural colour at the map's limits

Work order: [BRIEF.md](BRIEF.md). His complaint (about 21:16 UTC, 2026-12-11, with `his-screenshot-2026-12-11.webp`):
"i dont like the beach havinmg this change in color because of the map limits, make all natural".

## Builder's report (Claude Opus 5.5, G12 look builder, signed 2026-12-11, 23:11 UTC)

### What shipped

`?mapEdge=natural` on `claude/map-edge`. It is off by default and pinned off in online rooms (`src/main.ts`), like
the other look switches. It changes drawing only: no solver, host or worker reads it (tested), and the felt table is
bit-equal with it on (66 of 66 checks, `src/wave/mapEdgeFelt.test.ts`). Off, every program the game compiles has the
same text as the base (the off-path digest below). The dev hook `window.breaklineMapEdge('natural' | 'off')` switches it
at runtime; the seabed's reach needs a reload.

The branch merges his ride build with Codex's main (2074edf4: the Canyon's scanned sand). The natural wet sand covers
main's `sandTextureFragment` too: both read the same texel, and the natural build replaces every read.

### The limits, their causes and the fixes

The play area (the tank, the simulated water) is x -200 to +200, z -480 to +30. The focus is x -112, z -180.

| # | Where | What he sees (off) | Cause | With the switch |
| --- | --- | --- | --- | --- |
| 1 | x +200 to +320 | a pale phantom bar past the right edge | the edge band draws the tank mirrored past the side, and its depth comes from the mirrored bed, so the bar at x +80 to +160 reappears at x +240 to +320 | the band's depth becomes the real (far ocean's) depth within 16 m of the edge (`EdgeBand.ts`, `naturalDepthBlock`) |
| 2 | x -200 to -320 | the same at the left edge | the same mirror | the same |
| 3 | x = +-320, at the shore | a straight-edged foam strip where the far ocean takes over | the far ocean's breaking proxy is one even lace from where its cap starts to cut the waves to the shore | the foam gathers on the far ocean's breaking crests (`farCrestFoam`, a quarter of the lace kept); the band's far foam with it |
| 4 | z = -480 | the sun glitter and fine shading stop on a straight line | read below: not settled | nothing shipped (see "Offshore seam") |
| 5 | z < -560 and \|x\| > 390 | long straight stripes and broad bands in the far ocean | phase 1 named the far mesh's 40 m rows; NOT CONFIRMED (see below) | nothing shipped: a 10 m mesh was tried and withdrawn |
| 6 | x -712 and +488 | the sand ends along shore; beyond it a grey strip of the far ocean's dry water, and the sky's mirror | the seabed is built only within 600 m of the focus | the seabed runs to the far ocean's reach (1500 m), with holes over the far sea so it adds no hidden triangles there |
| 7 | z +60 (+30 past limit 6) | the land ends; the sky photo's lower half shows behind it | the seabed ends 30 m behind the shore | the land runs 1500 m inland, levelling off 4 m up |
| 8 | past x +-200 and past z +30 | straight dark wet-sand streaks | the wet-sand memory's read clamps at the tank's edge texels, so the edge column is smeared outward | the read folds along shore (as the band mirrors the water) and is dry inland (`withNaturalWetSand`, `shoreline.ts`) |

Phase 1's labelled top views of the eight limits are `sheet-top-near-labelled.jpg` and `sheet-top-map-labelled.jpg`.

### Before and after

Four sheets, off on the left and natural on the right, same camera in both columns:

- `sheet-g12-beach.jpg`: the two ends of the beach, behind the beach, and the wet sand past the play area (limits 6-8).
- `sheet-g12-sides.jpg`: the side edges (limits 1-3), and the line where the far ocean takes over at the shore, which
  stays.
- `sheet-g12-offshore.jpg`: offshore, the far ocean's corner, the whole map and the spot from above (limits 4-5).
- `sheet-g12-his-view.jpg`: views like his.

Stills: his full address plus `&foamBody=band`, the Canyon, `?inpage&lookStills`, GPU water, 1280x720, after the
first sets have formed. "Haze off" stills hide the horizon haze for clarity only.

### His view: mixed, stated plainly

The coordinator's reading of his screenshot named three areas. Where each comes from:

- **Offshore bands and stripes (top):** not a limit that the switch changes. The 10 m far mesh changed at most 0.05 %
  of pixels in the views measured (below), and the long straight bands near the horizon look the same in both columns
  of every view of his kind. They are the swell's crests as the far ocean draws them, not the mesh's rows.
- **Sand and shore water (bottom right):** limits 6-8 when the camera looks along the beach past the play area.
- **The pale green on the right at mid-height:** not settled. Two methods disagree:
  - Eye-matched framings put the pale patch on the real right bar (x +80 to +165), which is the seabed showing through
    the shallow water over the bar, not a limit.
  - A camera fitted to the screenshot's landmarks (`fitcam.js`: eye about -250, 105, 70, yaw 28, fov 47) does not
    reproduce his frame well (the beach sits at the bottom right corner and the horizon at about 19 %). At his patch
    (30 % down the right edge) it sees the far ocean at x 309-327, z -313 to -324. That pixel's brightness is unchanged
    by the switch (49-53 levels lower when the far ocean is hidden). The region diff, off against natural, is 0 except
    at the lower left (up to 21 levels: the left band near the shore) and one row at up to 1.4.

  In neither reproduction does the pale green change with the fix. If it is the real bar, it is not a map limit; if it
  is the far ocean past x +320, the switch does not change its colour there. Only his eye on the switch can settle it.

### Offshore seam (limit 4): measured, not fixed

- **Brightness across z -480** (sun path, mean/max, the far side against the tank side): 115.8/124 against 114/152.
  Beside the sun path the far side is brighter (109 against 96.5); I did not find the cause.
- The tank's ripple foam gain (`waterRippleFoamGain`) cuts the tank's glitter near its offshore edge. Matching the far
  ocean's ripples to it (x1 or x0.35) and matching its clock and foam pattern changed nothing that closes the gap.
- I built a natural variant that gave the far ocean the tank's offshore ripple foam. The row profiles across the seam
  were identical with it on and off, so I withdrew it: it is not on the branch.
- A row profile across the seam in the offshore view (`seamprof`) shows no step: a dip of about 6 levels for 3 rows
  on the sun path, and a smooth fall from 104 to 96 beside it, identical off and natural.
- The waterTime lead is ruled out: at render both meshes had the same time (654.5845); the earlier difference was read
  before the first render.
- The tank's slope variance near z -480 (CPU probe) is about 0.00097 against a linear expectation of 0.00082: the swell
  does not change there.
- A hairline remains at grazing angles on the left of the offshore view. It is probably the offshore skirt, where the
  far ocean's rim cells sit a little under the tank's edge; unconfirmed.

### The 10 m far mesh: tried and withdrawn (limit 5)

Phase 1 put the far ocean's stripes on its coarse mesh (rows up to 40 m apart). The natural stills were shot with a
10 m mesh. Off against natural, the share of pixels that changed by more than 8 levels (of 255) was:

| View | Changed |
| --- | --- |
| The far ocean past the outer right corner (`corner-right`) | 0.02 % |
| Offshore across z -480 (`offshore`, `seam-base`) | 0.05 % |
| Offshore from above (`zoom-offshore`) | 0 |
| His kind of view: `his-a`, `his-c` | 0.05 %, 0.02 % |
| `his-b` (the switch's band change at the right edge included) | 0.8 % |

It cost 0.8-1.8 ms of GPU a frame (the far ocean's share, below), so I withdrew it: the far mesh is the same with the
switch on and off (tested). The natural stills in `sheet-g12-offshore.jpg` row 2 still show the 10 m mesh, and say so.
The far ocean's straight bands that remain in his views are the same in both columns.

### What stays

- **The hand-over at x = +-320 at the shore:** the band's swash stops, its foam turns to lace and its shading changes on
  a straight line. Two different water programs meet there. The switch softens the foam and fixes the sand below it,
  not this line. Fixing it means the far ocean drawing a swash, which is a larger change.
- **The wet strip's stepped edge** past the play area: the wet-sand memory's texels (nearest filtering), the same as on
  the tank's own beach.

### Sighting: sand-coloured patches at the break (unconfirmed; not the map edge)

In the beach-walk smoke frames, two straight-edged, sand-coloured patches appeared for one frame at the break, left and
right: the two bar peaks, about x -112 and +120. They are not a map limit, and they are not the bed exposed (the bars are
3.2-4.6 m deep at the break).

**Hypothesis, unconfirmed:** the tank's barrel-mask discard (`WATER_BARREL_DISCARD`, on the mask grid) cuts the water
there in a frame where the tube meshes do not cover the cut, so the sand bed shows through. No capture was made: it is
outside G12's scope.

### Evidence

- **Off-path digest:** every program compiled with the switch off, text-identical to the base before the merge
  (d87b8192) and after it (2074edf4), rerun on the final code. This covers the tank, band, far ocean, seabed (with the wet sand and main's sand
  texture), foam, tubes and seabed programs.
- **Felt check:** 66 of 66 checks bit-equal with the switch on (`mapEdgeFelt.test.ts`).
- **Tests:** `mapEdge.test.ts`, 5 tests (switch parsing and pin; no read in solver, host or worker; band, far ocean and
  seabed programs on and off; far mesh unchanged; grid holes). The scene, wave and game suites pass (2706 pass, 0 fail, 2 skipped), except
  `SurfZoneSimulation.test.ts`, which was left out because the solver is not touched. tsc is clean.
- **Texture samplers** (linked programs, read from the GPU, the same off and natural): tank 17, band 18, far ocean 8,
  seabed 4. three.js's budget is 16. The switch adds no sampler. Correction to the round's earlier note: the 18 belongs
  to the band's program, not the far ocean's. Both 17 and 18 predate this round and main.
- **GPU time:** measured on his go ("Yes, time it now", 22:57:51 UTC).

  - **Method:** the GPU timer query (`EXT_disjoint_timer_query_webgl2`) around one frame, at 1280x720, his full
    address plus `&foamBody=band`, after the first sets formed. There were 40 rounds per view and variant, and 4 loads
    interleaved off, natural, off, natural (22:59-23:05 UTC).
  - **The machine was busy:** part 7's three game processes and the coordinator's test rerun (nice 19) were running.
    The 1-minute load average was 19.8, 10.0, 8.8 and 7.5 at the four loads.
  - **"Far ocean's share"** is the base frame minus the frame with the far ocean hidden.
  - The table is the median per load, with the interquartile range for the base.

  | View | Off frame, ms | Natural frame, ms | Off far share | Natural far share |
  | --- | --- | --- | --- | --- |
  | Fitted to his screenshot | 6.30 [6.26-6.45], 6.30 [6.25-6.53] | 7.69 [7.09-8.79], 7.56 [7.03-9.52] | 1.49, 1.57 | 2.31, 2.36 |
  | his-c (from the beach) | 5.49 [5.23-5.76], 5.35 [5.28-5.58] | 7.73 [6.12-9.11], 8.38 [6.20-9.40] | 1.01, 0.95 | 2.28, 2.14 |
  | Offshore | 4.45 [3.67-5.07], 4.78 [4.18-5.61] | 7.07 [5.17-8.11], 7.26 [4.81-8.99] | 1.23, 1.19 | 2.95, 3.02 |
  | Beach end | 3.24 [2.80-6.68], 3.12 [2.78-5.40] | 4.26 [3.60-7.46], 4.24 [3.24-8.56] | 1.55, 1.42 | 2.28, 2.26 |

  - **Result:** with the 10 m mesh, the switch cost 1.1-2.6 ms a frame (mean of each pair). The far ocean's share grew by 0.8-1.8 ms of
    that, about half to three quarters. The rest, 0.3-1.4 ms, is the seabed's reach (sand and land to 1500 m) and the
    programs.
  - **The withdrawal:** I then withdrew the 10 m mesh. The shipped switch's cost should be the rest (0.3-1.4 ms), but I
    did not time it again. It needs one interleaved pair of loads when a window allows.
  - **A variant I could not use:** switching the natural programs on at runtime inside the off loads measured +0.5 to
    +3.4 ms. That does not fit the natural loads' totals. A program change makes three.js compile again, so the first
    frames after a switch are probably counted.
  - The natural loads' spread is wider than the off loads' in both pairs.

- **Files:** `gpu/load-*.json` (each load's medians and quartiles), `gpu/load-average.txt`, `pixel-diffs.json` (off
  against natural for every view).

### Overlap with main

- `PhysicalMode.ts`: the seabed call sits beside main's `useSandTexture`.
- `SpotSeabed.ts`: the end of `useCaustics` and its program key (main's `-sand-texture` and the natural wet sand both
  in it).
- `setDepthOnGrid`'s new `holes` parameter; `buildGridGeometry` takes one hole or a list.
