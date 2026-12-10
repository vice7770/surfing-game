# Round G3 brief: the crest light's band, and a seabed with detail

*The coordinator (Claude, wave track), about 03:45 UTC, 2026-12-09. Branch `claude/water-look` from `62e3b7a0` (G2 and the
coordinator's check). These are the coordinator's decisions, under his word of 2026-11-28 (plan and run the rounds)
and his standing list of 2026-12-09.*

## His words

- 2026-12-02: "But the wave is really rough, can we work on the way it looks".
- 2026-12-09, about 01:25 UTC, his standing list: "test and work on surfer movement for the new wave. physics on
  paddleling and being in the ocean graphics".

## Starting point

- G2's [README](../water-look-g2/README.md), with the coordinator's check at its end, and the advisor's read beside it
  ([advisor-glow.md](../water-look-g2/advisor-glow.md)).
- Item 2 below is item 5 of the local water-look study. That study is the one README in commit `494252da` on the local
  branch `claude/water-look-study`. It names another game: copy nothing from it into committed text.

## Build

Both items are Rich only, drawing only, and off by default.

1. **The crest light's band** (start here):
   - **Today:** under a low sun behind the waves, the face's crest light draws a cyan band along the Canyon's face,
     with every switch off (G2's "Today's own").
     - The light is `CREST_SCATTER` at `src/scene/waterOptics.ts:292`, and its guard is `CREST_STEEPNESS`, 0.01–0.05,
       at `:141`.
     - Its march is level and its guard is loose. That is the fault the advisor found in G1's glow.
   - **Change:** with `?waterGlow=on`, G2's physical face model replaces the face's crest light instead of adding to
     it. The lips' crest light (`richLip.ts`) and G1's lip glow stay as they are.
   - **Stills, off and on:**
     - Suns: the photo sky's low sun (6° up, seaward), and a higher sun at about 30° and 60°.
     - Cameras: the beach, the water and W1's raised camera at Canyon B Big `vb`, and the pool.
   - **Report:**
     - Δ per still.
     - In plain words, what the face loses where today's crest light shows something real.
     - Whether G2's §4 checks still hold: no band on a swell, and nothing with the sun behind the camera.
2. **A seabed with detail in the shallows:**
   - **Today** the bed has one albedo per cover type and no detail. See `src/scene/SpotSeabed.ts` and `rockBed.ts`, and
     the wet-sand map near `WaterSurface.ts:330`.
   - **Build** a procedural detail behind a new switch, `?bedDetail=on`, the way G1 built its switches
     (`lookSwitches.ts`, and the online pin in `src/main.ts`).
     - On sand: ripples. On rock, and coral where a spot has it: broken texture.
     - Scale it for what a paddler sees, under the existing caustics and bed light.
     - Fade it with distance, so it never shimmers.
     - Procedural only: no downloaded texture, image or asset.
   - **Stills, off and on:**
     - a camera about 0.5 m over the water, as a paddler sees it, at the Canyon's inside and in its lineup;
     - a camera standing in the beach's shallows;
     - one at the Reef's lineup.
     - A motion check: 8 stills 1/30 s apart from a paddler's camera. Look for shimmer.
   - **Nothing on the reef tube.** It waits for the last stage, on Vicente's word.

## Evidence

- **Rule 1:** G1's five seas, with the switches off and on, on your final build. The hashes must equal G1's table.
- **The stills** go in `<scratchpad>/water-look-stills/g3/`. Commit the contact sheets under
  `docs/research/water-look-g3/sheets/`.
- **GPU time per switch,** measured as in G2, with the machine's load noted.
- **Tests:**
  - both `tsc` configs, and the touched tests;
  - for the new switch: it is off by default and pinned off online.
- **A README** at `docs/research/water-look-g3/README.md`. Put "For Vicente" first, in plain short sentences, and tag
  each claim [M] or [I].

## Guards

- **Render only when no `stability-report.mjs` runs,** with one game instance. The turn round runs its reports
  tonight.
- **The browser:** claim your own tab and pass its id on every call. Park it on `/assets/skies/skies.json` when idle.
- **The dev server** is `breakline-water-look`, on port 5197.
- **Committed text:** no local paths, names or e-mail addresses. Never name the local study's comparison game.
- **No change to any default, the solver or the rider.**
