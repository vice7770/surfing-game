# Round G10: fresh foam ready for his ride, and the see-through water's soft edge

Branch `claude/look-g10`, base `claude/ride-look-legs` a8cabeee. Brief: [BRIEF.md](BRIEF.md).
Tags: [M] measured here, [I] inferred from code or measurements, [S] from a source or an earlier record.

## For Vicente

**Foam (nothing new to build; two switches you have never ridden).** The sheets put today's foam beside the two fixes,
at dawn, midday and sunset, from the paddler's, behind and side cameras:

- [sheet 1, dawn](sheets/sheet-1-foam-dawn.jpg), [sheet 2, midday](sheets/sheet-2-foam-midday.jpg) and
  [sheet 3, sunset](sheets/sheet-3-foam-sunset.jpg).
- Each still's caption gives two numbers. The first is how bright the broken water is against the flat water in the same
  frame. Your own photograph reads 0.75. The second is how much of the broken water is near-white.
- Today's foam reads 1.45–2.3 and is up to 39 % near-white at midday. Both fixes bring it to about 1.0 and close to no
  near-white. That is still brighter than your photograph, but by about a third, where today's is twice as bright.
- `bubbles` is a touch brighter than `on` on the far foam. From the paddler's seat the two look the same.
- Expect the foam to look grey-green rather than white. Step 5h predicted that first impression.

Ride addresses (your full address; only the last part changes):

```
?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=on&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on
?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=on&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=bubbles
```

**The see-through water's stair-steps (new, off unless you ask for it).** `?seeThrough=smooth` in place of
`?seeThrough=on` draws your arms, legs and board under the water with a soft outline instead of the 2-pixel staircase.

- [Sheet 5](sheets/sheet-5-see-smooth-1280.jpg) shows it at 1280 × 720 and [sheet 6](sheets/sheet-6-see-smooth-1512.jpg)
  at your screen's size.
- The scenes are lying in the lineup, paddling and after a fall, from G6's behind and side cameras.
- The columns are the full frame, then zoomed crops of `on`, `smooth`, a full-size layer (not built) and the reference.
- To ride it, use your full address with `seeThrough=smooth` in place of `seeThrough=on`:

```
?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress
```

The frame rate with `smooth` is **not measured yet**. The coordinator is holding that run until the machine is quiet.
Until then, treat `smooth` as a look to judge, not a setting cleared for 60 fps.

**His pick (2026-12-11, about 11:50 UTC):** "foamAlbedo=on". The fresh foam uses the cap (C2 step 5i), and
`=bubbles` is not used. The switch stays off by default until he names a default (handoff rule 17). His ride
address now ends with `&foamAlbedo=on`, and the frame-rate run below uses it.

**His second pick (2026-12-11, about 11:52 UTC):** "Yes, smooth is better". His ride address now has
`seeThrough=smooth` in place of `seeThrough=on`. The switch stays off by default (handoff rule 17). Rule 16's
frame-rate check is still owed and runs with that address. If it fails, he hears that first.

## Part 1: the foam

### 1. Do the switches still draw as steps 5i and 5j recorded? [M]

Step 5j's command was re-run on this build: the pool, sea 72 s, the record's four cameras, and the record's own
within-frame script, with the same masks. `thinFoam` was off, as in the record. The cells give broken/flat, then the
record's figure.

| Camera | off | `on` | `bubbles` | flat water (off leg) |
| --- | --- | --- | --- | --- |
| side | 1.322 (1.310) | 1.110 (1.102) | 1.154 (1.146) | 0.6053 (0.6089) |
| front | 1.911 (1.861) | 1.747 (1.682) | 1.762 | |
| above | 1.655 (1.616) | 1.381 (1.316) | 1.393 | 0.5277 (unchanged between legs) |
| bore-face | 1.317 (1.358) | 1.009 (1.021) | 1.087 | |

- [M] Both switches still do what the records say. `on` and `bubbles` keep their order and roughly their size of change
  against off, on every camera.
- [M] There is a small drift, up to 0.07 on a ratio, in the **broken** water only. The flat water in `above` is
  byte-for-byte the same mean in every leg. In `side` it moved 0.6 %.
- [I] So the foam's own shape and brightness have changed a little since 2026-11-15, under every leg. The switches have
  not. The commit that did it was not bisected.
- [M] With `thinFoam=on`, the side camera reads 1.309 / 1.137 / 1.157 (off / `on` / `bubbles`). The order is the same;
  `thinFoam` narrows the gap between `on` and off by about a tenth.

### 2. The comparison sheets [M]

- **The scene:** Canyon B, Big, `vb`, GPU tier, sea 654.58 s, his full ride address (with `thinFoam=on`).
- **The light:** each time of day was set on the same frozen sea.
- **The cameras:**
  - paddler: 0.5 m over the water, looking at the broken wave;
  - behind: 2.6 m up, behind the whitewater;
  - side: 0.85 m up, side-on.
- **Masks, per still, from the "today" leg (no hand-drawn boxes):**
  - Foam share = (today − a leg with the foam drawn black) / today.
  - Broken water: share ≥ 0.5.
  - Flat water: pixels that move when `waterReflection` is raised (so water, not sky or sand), with share < 0.02.
- **Light units:** linear light (the sRGB curve undone), Rec. 709 luminance.
- **Near-white:** code-value luma above 220, as in step 5h.

Broken/flat ratio (near-white share of the broken water):

| Time | Camera | today | `foamAlbedo=on` | `foamAlbedo=bubbles` |
| --- | --- | --- | --- | --- |
| dawn | paddler | 1.75 (0.1 %) | 1.05 (0 %) | 1.05 (0 %) |
| dawn | behind | 0.49 (0 %) | 0.34 (0 %) | 0.36 (0 %) |
| dawn | side | 1.07 (0 %) | 0.70 (0 %) | 0.70 (0 %) |
| midday | paddler | 1.48 (39.3 %) | 0.97 (0.8 %) | 0.97 (0.8 %) |
| midday | behind | 1.45 (16.9 %) | 0.99 (0 %) | 1.07 (0 %) |
| midday | side | 1.70 (20.7 %) | 1.13 (0 %) | 1.15 (0 %) |
| sunset | paddler | 2.28 (20.9 %) | 1.45 (0.4 %) | 1.45 (0.4 %) |
| sunset | behind | 1.49 (1.5 %) | 0.98 (0 %) | 1.04 (0 %) |
| sunset | side | 2.32 (16.3 %) | 1.51 (0.1 %) | 1.53 (0.1 %) |

Notes:

- [S] The photograph's figure is 0.748 (broken 0.5672, flat 0.7582; step 5h).
- [M] The behind camera's "flat" set is the far water past the wave. The wave's back falls in the lace band. So its
  ratio is below the others at dawn, when the far water catches the low sky.
- [I] From the paddler's seat `bubbles` equals `on`. The broken face there is the roller front, which carries no layer
  count of its own, so `bubbles` has nothing to grade.
- [M] One leg is not followed by the in-page switch: the far ocean beyond the tank, which takes the foam colour when it
  is built. It lies outside every mask.

### 3. The aged end below 0.18: no turn [M]

[Sheet 4](sheets/sheet-4-aged-end.jpg). `foamAlbedo=on`, midday, the same frame. `FOAM_REFLECTANCE.aged` was patched in
the page's program only, at 0.18, 0.14, 0.10, 0.07, 0.05, 0.03, 0.01 and 0. No constant was changed.

| Camera | `thinFoam` | lace at 0.18 | at 0.05 | at 0 | lace's spread (sd) 0.18 → 0 |
| --- | --- | --- | --- | --- | --- |
| behind | on | 0.3599 | 0.3444 | 0.3387 | 0.031 → 0.024 |
| behind | off | 0.3148 | 0.2869 | 0.2765 | 0.038 → 0.082 |
| side | on | 0.3531 | 0.3397 | 0.3351 | 0.093 → 0.098 |
| side | off | 0.3296 | 0.3091 | 0.3012 | 0.096 → 0.105 |

- [M] Lowering the aged end darkens the lace every step of the way, to 0, with both `thinFoam` settings. Nowhere does
  lowering it make the lace brighter.
- [M] With `thinFoam=on` the darkening slows and the lace's spread shrinks. The adding-method layer
  (R + T²U / (1 − RU)) floors at the water under it, so the web fades into the water.
- [M] With `thinFoam=off` the opaque web keeps darkening and its spread doubles: a dark net (sheet 4, second row).
- [I] Step 5j saw a turn (lower → brighter). Its comparison must have changed more than the aged value. The brief's
  "find the turn" has no turn to find in this build. The floor is the `thinFoam` water itself.

### 4. Is `RICH_WATER.reflection` why the flat water reads 0.80 of the photograph? No, not at the photograph's camera [M]

Legs on the `foamAlbedo=on` build, with reflection at 0.5 (today), 0.75 and 1.0. This was a page-only uniform change.

- **Pool, step 5j's side camera** (the photograph's geometry), `thinFoam` off:
  - the flat foreground moves only from 0.6001 to 0.6026, which is 0.791 → 0.795 of the photograph's 0.7582;
  - the broken water brightens more, so broken/flat worsens from 1.110 to 1.138.
- **Canyon, low cameras:** the reflection matters far more.
  - Dawn paddler flat: 0.226 → 0.261 → 0.296, +31 % at 1.0, and the ratio falls 1.05 → 0.92 → 0.82.
  - Midday paddler flat: 0.459 → 0.485 → 0.510.
  - The sheets' rows hold every camera at 0.75 and 1.0.
- [I] Raising the reflection is not the fix for the photograph's flat water, which is seen from above and lit by the
  sun. It does move grazing views a lot, so any change to it would be a look change of its own.

### 5. `thinFoam=on` in motion: no pulsing or crawling [M]

- **Where:** the Canyon inside, G5's inside-paddler camera (0.5 m over the water), midday.
- **Frames:** 66 frames at 1/30 s, with `thinFoam` off and on, the same frames.
- **Two windows:** from sea 654.6 s and from sea 658.75 s.
- **Two measures:**
  - the frame's mean linear luminance, frame to frame; a pulse shows as a high second difference;
  - the mean absolute code-value change per pixel; crawl shows as a higher change with `thinFoam` on.

| Window | second-difference RMS, off / on | per-pixel change, off / on |
| --- | --- | --- |
| from 654.6 s | 0.00082 / 0.00050 | 2.39 / 1.70 |
| from 658.75 s | 0.00081 / 0.00081 | 2.37 / 1.57 |

- [M] `thinFoam=on` changes less from frame to frame than off, and adds no pulse.
- [M] The mean drifts smoothly as the foam ages.

## Part 2: `?seeThrough=smooth`

### The fix

- [I] **Why not an edge-aware upsample:** it needs a full-size guide that knows where the submerged body is, and none
  exists.
  - The water hides the submerged outline.
  - The frame's depth is the water's surface, not the body.
  - So the only picture of the outline is the half-size layer itself.
- [M] **What it does instead:** the layer stays at half size (`LAYER_SCALE` 0.5) but takes **4 samples a texel**
  (`SMOOTH_SAMPLES`, WebGL2 MSAA; his machine's `MAX_SAMPLES` is 4).
  - It writes two targets.
  - Colour: (colour, 1).
  - Path: (path in the water, eye distance, 0, 1).
  - Both are averaged over the samples when resolved. Each texel so holds its covered share and the share-weighted
    values.
- [M] **How the water reads it:** it weighs each of its four texels by bilinear weight × covered share. A texel half
  covered gives half its colour to the mix, so the outline falls between texels instead of on the grid.
  - The depth slack (`DEPTH_SLACK`) uses the stored eye distance in place of the depth texture.
  - Writing the eye distance into colour is needed because three resolves a multisampled depth buffer with NEAREST.
- [M] **The waterline:** the layer also softens where a limb leaves the water. Each texel's share comes from the
  path's own footprint, `clamp(0.5 + path / fwidth(path))`.
- **The switch:**
  - [M] Off by default.
  - [M] Read like `on` (dev tools only).
  - [M] Pinned off online by the room's existing `seeThrough: undefined`.
  - [M] Switching it on, or between `on` and `smooth`, recompiles the water, Rich and Classic.
  - [I] The multisampled target is made on first use, so nothing is allocated with the switch off or on `on`.
- [M] **Files:** `src/scene/water/seeThrough.ts` holds the smooth shaders, pars and target. The rest is
  `lookSwitches.ts`, `WaterSurface.ts`, `SurfZoneSimulation.ts` (type and doc), `PhysicalMode.ts` (comment) and
  `src/dev/lookStills.ts` (the dev page's variant).
- [M] **Dev only:** `breaklineSeeThrough.scaleOverride` sets the layer's size for reference stills. It is never set by
  the game.

### The step's width, measured [M]

- **The scene:** Canyon B, Big, `vb`, midday, sea 599.15 s (lying), 600.75 s (after 1.6 s of paddling) and 603.85 s
  (after a pop-up fall).
- **The cameras:** G6's behind (6.5 m back, 2.6 m up) and side (6.5 m to the side, 0.85 m up).
- **What is measured:** the water was drawn a second time with its debug output, which writes the layer's cover into
  alpha. The reference is the layer at full size with 4 samples.
- **The figure:** for every row and column crossing of the reference's half-cover line (cover = 0.5), the distance to
  the same crossing in each variant, in screen pixels, sub-pixel. Outlines every variant draws alike are left out (the
  body above the water).
- [I] A stair-step moves the crossing by up to the step; a soft edge keeps it in place. Mean / 95th percentile, px:

| Size | Scene | Camera | `on` | `smooth` | full-size layer, 1 sample (not built) |
| --- | --- | --- | --- | --- | --- |
| 1280 × 720 | lying | behind | 0.52 / 1.17 | 0.28 / 0.82 | 0.23 / 0.50 |
| 1280 × 720 | lying | side | 0.48 / 1.00 | 0.18 / 0.50 | 0.19 / 0.50 |
| 1280 × 720 | paddling | behind | 0.48 / 1.83 | 0.39 / 1.45 | 0.22 / 0.56 |
| 1280 × 720 | paddling | side | 0.58 / 1.67 | 0.33 / 1.17 | 0.20 / 0.50 |
| 1280 × 720 | fallen | behind | 0.59 / 1.50 | 0.33 / 1.17 | 0.26 / 0.53 |
| 1280 × 720 | fallen | side | 0.55 / 1.24 | 0.35 / 1.00 | 0.22 / 0.59 |
| 1512 × 982 | lying | behind | 0.50 / 1.17 | 0.27 / 0.78 | 0.27 / 0.50 |
| 1512 × 982 | lying | side | 0.50 / 1.00 | 0.20 / 0.50 | 0.24 / 0.50 |
| 1512 × 982 | paddling | behind | 0.54 / 2.00 | 0.39 / 1.67 | 0.22 / 0.58 |
| 1512 × 982 | paddling | side | 0.55 / 1.67 | 0.36 / 1.91 | 0.21 / 0.50 |
| 1512 × 982 | fallen | behind | 0.57 / 1.50 | 0.33 / 1.16 | 0.26 / 0.51 |
| 1512 × 982 | fallen | side | 0.56 / 1.17 | 0.33 / 1.07 | 0.24 / 0.60 |

**Reading the table:**

- [M] `smooth` roughly halves the mean offset at both sizes: 0.18–0.39 px against `on`'s 0.48–0.59.
- [M] Lying, `smooth` is as close to the reference as a full-size layer.
- [M] Paddling and fallen, a full-size layer is closer still: about 0.2 px mean, 0.5–0.6 px p95.
- [M] `on`'s 95th percentile is 1.0–2.0 px. That is the 2-px stair-step: a half-size texel spans 2 screen pixels.
- [M] One p95 gets worse: paddling, side, at 1512 × 982 (1.91 against 1.67). The mean still falls, 0.36 against 0.55.
  - [I] The tail there is the waterline along the board seen at a grazing angle. Below a texel's size, the share taken
    from the path's footprint is coarser than the real crossing.
- [M] **The crops (sheets 5 and 6):** `on` shows the staircase on the board's nose, the arms and the fallen board's
  rail. `smooth` shows soft edges with no steps. It is a little softer than the reference, because it is still a
  half-size picture.
- [I] The brief's order was the upsample first, a full-size layer at High and Ultra only if the upsample cannot remove
  the steps. `smooth` removes the visible steps, so no full-size layer was built.
  - The full-size column measures what one would add.
  - That full-size layer has 1 sample. On the sheets it shows its own 1-px stair-step, which a full-size layer with
    samples (the reference) would not.

## Checks

- **Rule 1, the simulation** [M]: G1's byte probe, bundled from this branch (96abbf3e), 40 s per sea:

  | Sea | Probe arguments | off | `on` | `smooth` | G1's hash |
  | --- | --- | --- | --- | --- | --- |
  | Canyon B `vb` | `--spot canyon --search "?canyonWaves=true&barBreak=vb"` | fbbfd48656032a5e | fbbfd48656032a5e | fbbfd48656032a5e | fbbfd48656032a5e |

  [M] All three equal G1's hash. The other four seas were stopped before they ran, to lighten the shared machine.
  [I] The simulation reads no part of the switch: the change to `SurfZoneSimulation.ts` is a type and a comment.

- **Rule 1, the drawing:**
  - [M] With the switch off, the water's program text and key are today's. The tests check this
    (`seeThrough.test.ts`, "changes the tank's water ... off, the programs are today's").
  - [M] With `?seeThrough=on`, the program text is byte-identical to the base a8cabeee. A one-off test compared this
    branch's `withSeeThrough` against the base file's, for Rich and Classic and both air terms. It also compared the
    layer's own programs, uniform list and GLSL version. All matched. The one-off test was then deleted.
  - [M] The shared uniform map gains one entry, `waterSeeThroughPath`. With `on`, the program has no such uniform.
  - [I] three uploads only the uniforms a program declares, so `on` draws the same pixels.
- **Types:** [M] `tsc` (both configs) exit 0.
- **Tests:**
  - [M] `npx vitest run src/scene/ src/dev/`: 121 files, 1094 passed, 2 expected fail (vitest's own markers).
  - [M] The new tests in `seeThrough.test.ts` cover these points:
    - `smooth` is read;
    - it is off by default;
    - it sets the layer on with its smooth reading;
    - a room pins both off;
    - the key gains `-smooth` only with the layer on;
    - `on`'s text is unchanged;
    - the smooth shaders are the rewrites;
    - Rich and Classic compile again on the change.
  - [M] `lookSwitches.test.ts` covers the address, the config and the room pin for `smooth`.
- **Frame rate (rule 16): not done.**
  - [M] The coordinator held the run because the machine was loaded (load average 20–30 on 14 cores).
  - The plan: `npm run survey:fps` against a production build on `vite preview` port 4181, by the `claude/ripple-keep`
    3fd6fda7 method.
  - It runs every preset on the Canyon at 1512 × 982 with `seeThrough=smooth` against `on`, then his full address with
    `smooth` at the screen's cap.
  - [I] The cost to expect: the layer's draws are the same 12. The target is 4× the samples of G6's half-size layer,
    in two targets, and adds a resolve per frame. G6 measured its layer at about +0.7 ms at Ultra.

## What turned out different from the brief

- [M] **The aged end has no turn below 0.18** in today's build (Part 1, item 3).
- [M] **`RICH_WATER.reflection` is not the flat water's cause** at the photograph's camera (item 4).
- [M] **A small drift since steps 5i and 5j,** in the broken water only (item 1).
- [I] **An edge-aware upsample has no full-size guide** in this renderer, so the fix multisamples the half-size layer.
- **Sheets are JPEG,** as G5's and G6's are, at 1920 px wide. The brief said PNG, but PNG would be about 3 MB per sheet.

## Not done

- The frame-rate run (waiting on the coordinator's quiet window).
- A motion check of `smooth`'s outline while paddling. [I] An MSAA outline should not crawl the way a stair-step does
  as the body moves, but this was not filmed.
- A bisect of the small foam drift since 2026-11-15.

## Builder's hand-back (G10 builder, Claude Opus 5.5), Friday 11 December 2026, 11:41 UTC

Parts 1 and 2 are done, except the frame rate, which waits for the coordinator. No physics and no defaults were
touched, there is no new foam switch, and nothing was merged into his ride build.

## The coordinator's check (Claude Opus 5.5, 2026-12-11, about 11:43 UTC)

- **Head checked:** `claude/look-g10` 3116537f (code 96abbf3e), on the remote.
- **Scope:**
  - `src/wave/SurfZoneSimulation.ts` changes only a type (`seeThrough?: 'on' | 'smooth'`) and a comment.
  - `src/game/PhysicalMode.ts` changes only a comment.
  - The rest is drawing code (`seeThrough.ts`, `lookSwitches.ts`, `WaterSurface.ts`) and its tests.
  - With the switch read as before, `?seeThrough=on` takes the same path, so the solver reads nothing new.
- **My reruns:**
  - `tsc --noEmit -p tsconfig.json`: exit 0.
  - `tsc -p server/tsconfig.json`: exit 0.
  - `seeThrough.test.ts` and `lookSwitches.test.ts`: 16 of 16 pass.
- **The sheets:** I looked at sheet 2 (midday foam) and sheet 6 (the edges at 1512 × 982).
  - **Foam:** both fixes take the white off the broken water. It reads grey-green, as step 5h predicted.
  - **Edges:** `smooth` removes the visible staircase. Its outline is softer than the full-size reference.
  - **A mismatch, corrected here:** my first line above quoted sheet 6's captions as section 2's figures. They differ.
    - For paddling-side at 1512 × 982, section 2's table gives a p95 of 1.91 for `smooth` against 1.67 for `on`.
    - Sheet 6's captions give 2.16 against 1.73, and its paddling-behind and full-size captions also differ a little from the table.
    - So the sheet and the table come from different captures. Both show the same direction: the means fall everywhere, and one p95 rises.
    - The builder should say which capture is the record.
- **A correction to "For Vicente":** "Today's foam reads 1.45–2.3" is the midday and sunset range, plus dawn from the paddler's seat. At dawn, the behind and side cameras read 0.49 and 1.07 today, and 0.34–0.70 with either fix. The cause is the low sky on the far flat water (the table's note). So "about 1.0 with either fix" holds at midday and sunset only.
- **Still open:**
  - the frame-rate run with `smooth`, held by me until the machine is quiet;
  - the foam's small drift since steps 5i and 5j (not bisected);
  - a motion check of `smooth`'s outline.

## The water light for the foam: sheets 7–10 (G10 builder, Claude Opus 5.5, Friday 11 December 2026, 12:54 UTC)

He said the foam "needs more work kinda looks bad and to out of place". The water-physics advisor
(`docs/research/water-physics/notes/foam-body/answer.md` on `claude/ride-everything` fc8f1ec7) traced the main cause to
the water: the Rich body gain of 4 makes foam capped at 0.50 read as bright as the water. `?waterLight=on` sets
gain 1 and exposure 1.6, but it changes the whole sea's tone. These sheets let him choose from pictures. They are
pictures only; no code changed.

**For Vicente:** each sheet has three columns.

- **Today:** gain 4, exposure 1.05.
- **Half-way:** gain 2, exposure 1.3. This one has no switch; it was set for the stills only.
- **`waterLight=on`:** gain 1, exposure 1.6. To ride it, add `&waterLight=on` to your address.

The sheets:

- [Sheet 7, dawn](sheets/sheet-7-light-dawn.jpg), [sheet 8, midday](sheets/sheet-8-light-midday.jpg) and
  [sheet 9, sunset](sheets/sheet-9-light-sunset.jpg): the paddler, behind and side cameras of sheets 1–3.
- [Sheet 10](sheets/sheet-10-light-wide.jpg): the whole Canyon at midday, with sea, beach, sky and the wave, one column
  above the next.
  - The water goes from bright turquoise to a deeper teal, and the wave's foam stands out white.
  - The sky and the sand barely change.

**How [M]:**

- **The build:** this branch at 185fab65, the same tree as his ride build. His address with `seeThrough=smooth` and
  `foamAlbedo=on`, Canyon B, Big, `vb`, sea 654.58 s, the foam cameras of sheets 1–3.
- **Setting each column:** the sea was restarted per column with `?waterLight=on` set or removed in the page's address.
  For the half-way column, the page's own `WATER_LIGHT` object was patched to gain 2 and exposure 1.3 before the start,
  so the game's own `applyWaterLight` set the gain, the canvas's exposure and the far field's gain.
  - [M] The page read back gain 4 / 2 / 1 and exposure 1.05 / 1.3 / 1.6.
  - [I] 1.3 is about the geometric mean of 1.05 and 1.6.
- **Masks:** the broken and flat masks come from the today column (foam drawn black; reflection raised), and every
  column is read on the same pixels. They are drawn with today's `foamAlbedo=on` foam. So today's numbers differ a
  little from sheets 1–3's `foamAlbedo=on` column, whose masks came from the old foam.
- [M] **The frame repeats across restarts:** the today column at midday was restarted and shot again. Broken/flat
  matched within 0.0006 on every camera, and the mask pixel counts within 6 of about 23 000–79 000. The bytes are not
  identical; the GPU sea is not bit-exact between starts.
- [I] **One limit:** the stills page draws without the glow pass (`glow()` is undefined there). Where his preset draws
  the glow, the grade's exposure is scaled by the same ratio (`waterLightState`), but those pictures are not on these
  sheets.

**Captions [M]:** broken/flat in linear light (near-white share of the broken water). Step 5h's photograph reads 0.748.

| Time | Camera | today (4, 1.05) | half-way (2, 1.3) | `waterLight=on` (1, 1.6) |
| --- | --- | --- | --- | --- |
| dawn | paddler | 1.05 (0 %) | 1.51 (0 %) | 1.91 (0.1 %) |
| dawn | behind | 0.41 (0 %) | 0.47 (0 %) | 0.54 (0 %) |
| dawn | side | 0.68 (0 %) | 0.85 (0 %) | 1.00 (0 %) |
| midday | paddler | 0.97 (0.6 %) | 1.63 (5.5 %) | 2.42 (37.4 %) |
| midday | behind | 1.06 (0.1 %) | 1.57 (1.1 %) | 2.09 (18.0 %) |
| midday | side | 1.09 (0 %) | 1.91 (0.4 %) | 2.98 (14.6 %) |
| sunset | paddler | 1.46 (0.4 %) | 2.08 (2.8 %) | 2.54 (13.6 %) |
| sunset | behind | 1.31 (0.1 %) | 1.51 (0.5 %) | 1.62 (1.8 %) |
| sunset | side | 1.55 (0.1 %) | 2.11 (0.7 %) | 2.50 (9.5 %) |

**Reading the table:**

- [M] The water light makes the flat water darker and the foam brighter. At midday from the paddler's seat, the flat
  water falls from 0.459 to 0.338 (half-way) and 0.278 (on), while the broken water rises from 0.443 to 0.552 and
  0.672.
- [M] So broken/flat rises: midday's 0.97–1.09 today becomes 1.57–1.91 half-way and 2.09–2.98 with `waterLight=on`.
- [I] The foam stops reading as part of the water and stands out as white water. That is the advisor's point. It also
  moves the frame further from the photograph's 0.748, which is a backlit, sun-on-water picture.
- [M] With the light on, near-white returns at midday (15–37 %). The 0.50 cap still holds in the albedo; it is the
  exposure that lifts the foam toward white.
- [M] At dawn every column stays without near-white, and the change is mostly a darker, greyer flat water.

## `?waterLight=half` built (G10 builder, Claude Opus 5.5, Friday 11 December 2026, 13:03 UTC)

He picked "Half-way" at about 12:57 UTC, after sheets 8 and 10. It is now a switch value: add `&waterLight=half` to his
address.

- [M] **The values:** `WATER_LIGHT_HALF` in `src/scene/water/waterLight.ts`, gain 2 and exposure 1.3, the values of
  sheets 7–10's half-way column.
- [M] **The path is `on`'s:**
  - `waterLightLevel` reads the config (off / on / half).
  - `waterLightState` gives the Rich body gain, the canvas's exposure and the glow's (AgX) exposure. The glow is
    scaled by 1.3 / 1.05, as `on` uses 1.6 / 1.05.
  - `setWaterLight` takes the state's gain.
  - `main.ts` keeps the level in place of the old flag.
- [M] **Classic is unchanged:** in the Classic look (the Low preset's), `half`, like `on`, changes neither the gain nor
  the exposure.
  - [S] This follows `on`'s step 17 rule, "Rich only", in `waterLight.ts`.
  - [I] The coordinator's brief asked for Classic "scaled by the same ratio". `on` does not scale Classic: only the
    glow's exposure is scaled by the ratio. So `half` follows `on`.
- **Off by default, and pinned off online** by the room's existing `waterLight: undefined`.
- [M] **`on`, `off` and absent give the same values as before** (`waterLightState('on' | true, …)`, and
  `setWaterLight(on)` with its default gain).
  - [I] The programs' text does not change: the gain and the exposures are uniforms and settings.
- **Checks:**
  - [M] `tsc` on both configs exits 0.
  - [M] `npx vitest run src/scene/water/ --maxWorkers=2`: 31 files, 255 tests passed.
  - [M] The new test in `waterLight.test.ts` covers the parse, the default off, the room pin, the half values (Rich;
    Classic as off; the glow's ratio), on and off unchanged, and the gain setter.
- [M] **The still check:** midday, his address with the real `&waterLight=half` and no page patch, on sheet 8's masks
  (the today column, restarted the same way). The mask counts were identical to sheet 8's. Broken/flat:

| Camera | `waterLight=half` | sheet 8, half-way |
| --- | --- | --- |
| paddler | 1.6330 (0.552 / 0.338) | 1.6330 |
| behind | 1.5668 | 1.5668 |
| side | 1.9065 | 1.9065 |

The frame-rate run, in the quiet window on the coordinator's word, now covers `seeThrough=smooth` and `waterLight=half`
together at his full address, as well as the presets.

## The frame rate with `smooth` and `half` (rule 16) (G10 builder, Claude Opus 5.5, Friday 11 December 2026, 16:43 UTC)

**The one result short of the line:** at the screen's cap, run 2 settled the sea at **0.988**, under the 0.99 line.

- A third run settled it at 0.990, and run 1 at 0.991.
- The 12-10 record on AC read 0.99–0.992.
- [I] So the screen's cap sits right at the line, within about 0.002. Every other row passes.

**The window and the machine:**

- **The window:** his "Yes, run it now" (about 16:04 UTC) and the coordinator's "go", with the surfer track quiet since
  16:16 UTC. The runs took 16:17–16:41 UTC.
- **The machine:**
  - [M] It was on battery, power mode Automatic, from 60 % down to 35 %. Every sample records its own charge.
  - [M] Load at the start was 6.2 / 4.5 / 4.3. His own apps were open.
- **The build:** a production build of `claude/look-g10` 05974c9a, the same tree as his ride build (c3409c54). It was
  served by `vite preview` on port 4181.
- **The method:** ripple-keep 3fd6fda7's (`fps/run.sh`; the raw runs are in `fps/runs/`):
  - `npm run survey:fps`, Canyon, Big, 1512 × 982, a 60 s ride sample, the display at 120 Hz;
  - his full address, which carries `seeThrough=smooth`, `foamAlbedo=on` and `waterLight=half`;
  - row set A: the four presets at the 60 cap, two runs;
  - row set B: "Display cap: screen" (High's values), three runs; the third was added to read run 2's 0.988.

| Row | Run | Rendered fps | GPU ms p50 / p95 | Sea speed (sample) | Guard down / up | Settled | Battery | Pass |
| --- | --- | ---: | ---: | ---: | ---: | --- | ---: | --- |
| Low, 60 cap | r1 / r2 | 60.0 / 60.0 | 4.64 / 5.72, 4.52 / 5.32 | 1.000 / 1.000 | 0 / 0 | — | 59 / 47 % | yes |
| Medium, 60 cap | r1 / r2 | 60.0 / 60.0 | 6.22 / 9.69, 5.92 / 6.65 | 1.000 / 1.000 | 0 / 0 (r1: up 1) | — | 57 / 45 % | yes |
| High, 60 cap | r1 / r2 | 60.0 / 60.0 | 8.65 / 9.58, 8.77 / 10.28 | 1.001 / 1.000 | 0 / 0 | — | 55 / 42 % | yes |
| Ultra, 60 cap | r1 / r2 | 60.0 / 60.0 | 11.76 / 13.62, 11.71 / 13.64 | 1.000 / 0.999 | 0 / 0 | — | 51 / 39 % | yes |
| Screen cap (120 Hz) | r1 | 61.3 | 8.70 / 10.11 | 0.985 | 2 / 1 | 0.991 at 60.8 fps, scale 1.00 | 49 % | yes |
| | r2 | 61.2 | 8.67 / 10.25 | 0.981 | 2 / 1 | **0.988** at 60.8 fps, scale 1.00 | 37 % | **no (0.002 short)** |
| | r3 | 61.3 | 8.72 / 10.22 | 0.984 | 2 / 1 | 0.990 at 60.8 fps, scale 1.00 | 35 % | yes |

**Against the 12-10 record** (a8cabeee: `seeThrough=on`, no foam or water-light switches, on AC):

- [M] **High:** p95 9.58–10.28 against 9.04–9.73 ms, so about +0.5 ms. The median is +0.2–0.8 ms.
- [M] **Ultra:** p95 13.62–13.64 against 11.67–11.84 ms, so **about +1.9 ms**. The median is 11.7 against 10.5 ms,
  +1.2 ms. Still 3 ms under a 60 fps frame.
- [M] **The screen's cap:** p95 10.1–10.25 against 9.97–10.17 ms, about +0.1 ms. The sea settled at 0.988–0.991
  against 0.99–0.992.
- [I] **Where the cost comes from:** `waterLight=half` changes a uniform and the exposure, so it should cost nothing.
  The added cost is `smooth`'s multisampled layer.
  - It grows with the canvas: Ultra draws 3263 × 1785 pixels, so the layer is about 1630 × 890 texels at 4 samples,
    in two targets, plus a resolve.
  - That is why Ultra pays most and the screen's cap (High's 2611 × 1428) little.
  - The switches were not isolated one at a time, so this split is inferred.
- [I] **The battery:** these runs were on battery and the 12-10 runs on AC. Whether that moves the GPU times was not
  measured.

## Smooth's outline in motion [M]

- **The setup:** his address with `waterLight=half`, the dev page, Canyon B Big, midday, 1512 × 982.
- **The frames:** 60 frames of paddling at 1/30 s (sea 600.18–602.15 s), on G6's behind and side cameras.
- **The measure:** per frame, the outline's offset from the full-size, 4-sample reference (as in Part 2). The summary
  is in `fps/smooth-motion.json`.

| Camera | Mode | Mean offset over frames (sd) | Frame-to-frame change: mean / max | p95: mean / max |
| --- | --- | --- | --- | --- |
| behind | `on` | 0.418 (0.087) px | 0.041 / 0.181 px | 1.46 / 2.17 px |
| behind | `smooth` | 0.289 (0.052) px | 0.034 / 0.085 px | 1.12 / 1.82 px |
| side | `on` | 0.615 (0.096) px | 0.033 / 0.116 px | 2.11 / 3.17 px |
| side | `smooth` | 0.417 (0.127) px | 0.036 / 0.108 px | 2.03 / 3.60 px |

- [M] `smooth`'s outline stays about a third closer to the reference than `on`'s in every frame. From frame to frame
  it moves no more than `on`'s: at most 0.11 px, against `on`'s jumps of up to 0.18 px behind.
- [I] So nothing in the measure shows it crawling or flickering as the body moves.
- [M] On the side camera the tail (p95) is no better than `on`'s. That is the waterline along the board at a grazing
  angle, as in the stills.
- No film was made; the check is the measure.

**Housekeeping:** the preview on 4181, the dev server on 5198 and the one Chrome are all closed. Port 5193 was not
touched.
