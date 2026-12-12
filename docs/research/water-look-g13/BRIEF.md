# G13: the pale colour, and the frame rate on Ultra and with the glow (brief)

Coordinator: Claude Opus 5.5, 2026-12-11, about 23:35 UTC.

## His words

At 23:24 UTC, after looking at `?mapEdge=natural` on 5193 (`claude/map-edge` b7e6f4d6), he sent the screenshot in this
folder (`his-screenshot-2026-12-11-2324.webp`, free camera, Canyon) and wrote:

> "still has this color. The FPS on ultra is low, ok in high when zooming out, Glow and colour grade option makes it
> also slow in High. there is some room for improvements here"

- **"This color"** is the colour he first reported at 21:16 (`../water-look-g12/his-screenshot-2026-12-11.webp`), which
  G12's switch did not change. G12 could not place it: its camera fit put it on the far ocean at x 309–327, and its
  framings by eye put it on the real right bar (`../water-look-g12/README.md`, "His view: mixed").
- **Which area he means is asked.** I sent him `his-screenshot-2026-12-11-2324-marked.jpg` (areas A–D) and asked which
  letter is the wrong colour. His answer comes through me.
- **Assume his address had `&mapEdge=natural`,** but don't rely on it: he may have reloaded without it.

## Who and how

- **Model and effort:** Opus at high effort. Both parts are diagnoses with open causes, then drawing changes.
- **Branch:** `claude/look-g13`, from `claude/map-edge` b7e6f4d6, in the scratch worktree the coordinator made.
  - b7e6f4d6 is his ride build (`claude/ride-look-legs` 2074edf4) plus G12's `?mapEdge=natural` (off by default).
  - It is what 5193 serves.
- **His address**, all on the Canyon (rule 16):

  ```
  ?canyonWaves=true&rider=new&feltFrame=deck&riderBody=two&stanceReach=keep&deepen=on&cueLater=on&plantFloor=6&flows=three&legTwist=braced&deckHollow=dry&barBreak=vb&seeThrough=smooth&bedDetail=on&causticSun=on&thinFoam=on&faceStreaks=on&waterGlow=on&tubeShade=on&seaGuard=on&bedFade=flat&frontPump=legs&reverseDip=sink-pace-compress&foamAlbedo=on&waterLight=half&foamBody=band&mapEdge=natural
  ```

## Part A: the colour

### Phase A1: place it and name its cause

1. **Fit the camera to the 23:24 screenshot.** It looks down from high up, so it has more ground to fit than the 21:16
   one: the channel's outline, the shore's curve and the foam lines on the left bar. Show the fit beside his frame.
2. **Give the world x and z of areas A–D.** Check whether the 21:16 screenshot's pale patch is the same water.
3. **For each area, find what draws it:** which program (tank water, edge band, far ocean, seabed or sand), and which
   term makes the colour. The terms include the bed seen through the water, `bedFade=flat`, `seeThrough`,
   `waterLight=half`, `causticSun` and `bedDetail`, the haze, the sky's reflection and the foam.
   - Use a false-colour render that paints each program its own colour.
   - Then switch the terms on and off one at a time on the same held sea and camera.
4. **Is the colour right for the depth?** Give the depth under each area and say whether the water there is drawn by
   the same rule as the water beside it.

### Phase A2: options, for his pick

Make two or three looks for the area he names, each shown at his camera and at a rider's height. One of them is "as
now". Each option changes the drawing only, and comes with its cost.

**Don't build a switch yet.** He picks from the pictures first. The build after his pick follows the look-switch rules:
off by default and pinned off online (handoff rule 17), with the felt table bit-equal (the 0c/0d method).

## Part B: the frame rate

### What I found, to check

- **Ultra draws 1.56 times High's pixels.**
  - High draws at pixel ratio 1.75 (`MAX_NATIVE_PIXEL_RATIO`, `src/game/Graphics.ts`).
  - Ultra adds `renderScale` 1.25, so its ratio is 1.75 × 1.25 = 2.19.
- **The glow and colour grade** (`src/scene/GlowPass.ts`, setting `glow`) does three things:
  - it draws the scene into a multisampled half-float target (2 samples by default, 4 as an option);
  - it runs bloom mips from half resolution;
  - it composites at full resolution with the AgX grade.
  
  The glow belongs to no preset, so none of the frame-rate runs of 12-10 and 12-11 timed it.
- **Earlier numbers on his M4 Pro:**
  - 12-10: High GPU p50 about 7.95 ms, Ultra about 10.3 ms (seven switches on).
  - 12-11 16:41 (G10): Ultra GPU p95 13.6 ms.
  - G11 0e: Ultra stalled with the band on and with it off (Defender used 21–83 % CPU). The cause is open.
- **Added since:**
  - `foamBody=band`;
  - main's merge: scanned sand, the beach walk, the surfer's fabric, eyes and hair, clearer shallows, draining foam;
  - `mapEdge=natural`, estimated at 0.3–1.4 ms and never timed.
- **Samplers:** the tank water program uses 17 and the edge band 18, against three.js's 16. That gives a console warning
  on every draw. Check whether that costs measurable CPU time.
- **"ok in high when zooming out"** may mean the camera pulled back or the browser zoomed out. Measure both the ride
  camera and his pulled-back camera.

### Phase B1: measure where the time goes

**Per frame:**
- GPU ms per pass, from timer queries, for each large draw: tank water, edge band, far ocean, seabed, sand and land,
  surfer, foam and spray, and shadows;
- for the glow: its scene target and resolve, the bloom chain and the composite;
- the CPU's frame ms;
- the sea's rate.

**The runs:**
- High; High with the glow (2 and 4 samples); Ultra; Ultra with the glow.
- Each with `mapEdge` off and natural. This also gives the shipped switch's owed timing.
- Two cameras: the ride camera on a wave, and his pulled-back camera from A1.
- Run the arms interleaved, at the 60 fps cap, with his address.
- **Power:** record AC power and battery with `pmset -g batt`. If the laptop is on battery, tell me before timing.

**Hand back after B1:** the cost table and the three largest costs, each with a likely cheaper version and the saving
you expect. I show it to him, and he picks what gets built.

### Phase B2: cheaper versions, after his pick

- **The rules:** behind switches, off by default and pinned off online. Presets and defaults are his word; Ultra's
  render scale is a preset value.
- **Proof for each one:**
  - same-view stills against today;
  - the felt table bit-equal;
  - the timing re-run.
- **Leads, not findings:**
  - for the glow: the HDR target's format, its multisample resolve, a bloom starting at quarter resolution, fewer
    mips, or the grade folded into a pass that already runs;
  - for Ultra: supersampling against multisampling;
  - for the water: its samplers, and the work it does per pixel at distance.

## Evidence to return

- **Part A:**
  - the fit beside his frame;
  - A–D's world positions, programs, terms and depths;
  - the option stills.
- **Part B:**
  - the cost table (raw numbers in JSON beside the README);
  - its run conditions: power, load average, Defender's CPU;
  - the B2 stills and timings.
- **Code checks:** tsc, the scene, water and game tests plus your new ones, and the felt table and the off-path digest
  for any switch.
- **A README section** in this folder on your branch, signed.

## Machine rules

**Chrome and the GPU:**
- No Chrome or GPU work until the coordinator's go: he is playing on 5193. Read code and do Node work first.
- Every timing run needs a quiet machine. The surfer track pauses its batches for each window, which I arrange. Tell me
  before you start each window and how long it runs.
- Use your own ports: not 5193–5195. Run one Chrome at a time. Close every browser and server you start, and check
  with ps.

**Tests:** kill every test process you start before you hand back.

**Git:**
- Push with `git push origin "HEAD:refs/heads/claude/look-g13"` and check it with `ls-remote`.
- Trailer: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Never use `git add -A`. `node_modules` is a symlink: never commit it.
- No local paths in committed text.

## Hand-back

- **After A1, an interim message** with the fit and A–D's causes.
- **After B1, a hand-back** with the cost table.
- **Each time:** the commit, the sheets and anything left open.
