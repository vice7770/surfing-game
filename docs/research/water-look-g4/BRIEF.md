# Round G4 brief: caustics that follow the sun

*The coordinator (Claude, wave track), about 04:45 UTC, 2026-12-09. Branch `claude/water-look` from the commit that
adds this brief (after G3 and the coordinator's check at `bdb36d16`). These are the coordinator's decisions, under his
word of 2026-11-28 (plan and run the rounds) and his standing list of 2026-12-09.*

## His words

- 2026-12-02: "But the wave is really rough, can we work on the way it looks".
- 2026-12-09, about 01:25 UTC, his standing list: "test and work on surfer movement for the new wave. physics on
  paddleling and being in the ocean graphics".

## What G3 and the advisor found

- **G3** ([README](../water-look-g3/README.md), sheet 1): under a low sun behind the waves, today's default look draws a
  bright cyan line along each face's foot at Canyon B Big. It is the caustic map: it stays with the crest light
  removed and goes with the map held at 0. The photo skies' suns sit at 2°, 6° and 48°, so two of the three can show
  it.
- **The water-physics advisor's read** ([advisor-caustics.md](advisor-caustics.md), unchanged; the coordinator checked
  its code lines):
  - **In the map** (`src/scene/CausticMap.ts`), every ray carries the full sun with no Fresnel transmission. Faces
    turned away from the sun still refract rays steeply onto the bed under the face, where they fold with the back's
    rays.
  - **The lookup** (`causticLightAt`, used in `waterBodyReflectanceLit` in `src/scene/waterOptics.ts`) multiplies the
    whole bed term, sky light included. So the line's contrast ignores the sun's height.
  - **Real focusing** falls sharply below a 20° sun.

## Build

All of it goes behind one new switch, `?causticSun=on`. Build it the way G1 built its switches (`lookSwitches.ts`, and
the online pin in `src/main.ts`). It is Rich only, drawing only, and off by default.

1. **The fix, from the advisor's §3:**
   - The map writes a second channel. It is weighted by exact Fresnel transmission, and zero for faces turned from the
     sun. Classic keeps reading the first channel unchanged.
   - The Rich lookup becomes `1 + s·(C − 1)`, where s is the direct sun's share of the bed's light per channel, from
     the sky's measured sun and sky values.
   - The cap of 16 stays, as the round-5 ruling has it.
   - If a step cannot be built as the advisor wrote it, say so, and say what you built instead.
2. **Stills, off and on:**
   - Suns: the photo skies' 2°, 6° and 48°.
   - Cameras: G3's front camera at Canyon B Big `vb` (the line), the beach, the water and W1's raised camera, and the
     Canyon's inside paddler camera at 48° (the midday net).
   - Add a still at 6° with the caustics held at 0, as the reference for "no band".
   - Measure the advisor's §4 numbers, and judge by them:
     - at 6°: mean Δ ≤ 1 against the map held at 0;
     - at 2°: no change;
     - at 48°: the net's correlation ≥ 0.9, its contrast 0.55–0.8 of today's, and its mean within ±3 %.
   - A fail is any of these:
     - a band that persists;
     - a dark stripe under the faces;
     - a hard edge where a face's slope passes the sun's elevation;
     - a flattened 48° net.
   - In motion: 8 stills 1/30 s apart from the paddler camera at 48°. Look for crawl.
3. **A small add-on:** shoot `?bedDetail=on`, off and on, at the Point and at Padang, whose coral G3 did not see.

## Evidence

- **Rule 1:** G1's five seas, with all five switches off and on, on your final build. The hashes must equal G1's
  table.
- **The stills** go in `<scratchpad>/water-look-stills/g4/`. Commit the contact sheets under
  `docs/research/water-look-g4/sheets/`.
- **GPU time,** off and on, measured as in G2 and G3, with the machine's load noted. The map pass and the water pass
  are timed separately if you can.
- **Tests:**
  - both `tsc` configs, and the touched tests;
  - for the new switch: it is off by default, pinned off online, and Classic's program is unchanged.
- **A README** at `docs/research/water-look-g4/README.md`. Put "For Vicente" first, in plain short sentences, and tag
  each claim [M] or [I].

## Guards

- **Render only when no `stability-report.mjs` runs,** with one game instance. The turn round runs its reports.
- **The browser:** claim your own tab and pass its id on every call. Park it on `/assets/skies/skies.json` when idle.
- **The dev server** is `breakline-water-look`, on port 5197.
- **Committed text:** no local paths, names or e-mail addresses. Never name the local study's comparison game.
- **No change to any default, the solver or the rider.** Whether the softer midday net and the plainer sunset water
  become the default is Vicente's call.
