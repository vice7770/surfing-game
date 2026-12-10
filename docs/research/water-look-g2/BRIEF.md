# Round G2 brief: the water's look, finishing G1's two items

*The coordinator (Claude, wave track), about 02:40 UTC, 2026-12-09. Branch `claude/water-look` from `b84f67b9` (G1 and
the coordinator's check). These are the coordinator's decisions under his 2026-11-28 word: plan and run the rounds, and
judge them by the system in place.*

## His words

- 2026-12-02: "But the wave is really rough, can we work on the way it looks".
- 2026-12-09, about 01:25 UTC, his standing list: "test and work on surfer movement for the new wave. physics on
  paddleling and being in the ocean graphics".

## What G1 left

From G1's [README](../water-look-g1/README.md):
- **`?faceStreaks=on` works,** but it has a fault and needs tuning:
  - a short line of dark specks mid-face on the pool's Thrown lip, seen along the face;
  - on that face the streaks read strong, like brushed lines;
  - there is no Canyon front still at the final gain, and no check in motion.
- **`?waterGlow=on` shows nothing on the Canyon's face.** Loosening its guard draws a saturated blue band on every crest.
  The water-physics advisor is reading the colour model now, read-only. Its answer comes to you through the coordinator.

## Build

Both items stay behind their G1 switches: off by default, pinned off online, Rich only, drawing only.

1. **The streaks** (start here):
   - Find the specks' cause, and fix it.
   - Make the strength fit both the Canyon's faces and the pool's steep face. For example, scale with the face's slope
     or the view, rather than one gain.
   - Shoot a Canyon front still at the final setting.
   - Check in motion: at least 8 stills 1/30 s apart from one camera on the pool's face and on a Canyon face. Look
     for shimmer or crawling lines, and report what you see.
2. **The glow,** once the advisor's answer arrives:
   - Build its colour and brightness model behind `?waterGlow=on`.
   - It must show on a steep, clean, thin Canyon face, and never as a band on unbroken swells.
   - If the answer needs something drawing cannot give, say so and stop that item.

## Evidence

- **Rule 1:** G1's five seas, each with the switches off and on, on your final build. The hashes must equal G1's table.
- **A/B stills** with G1's cameras and settings (`?lookStills`), plus the new front and motion stills, in
  `<scratchpad>/water-look-stills/g2/`, with contact sheets committed under `docs/research/water-look-g2/sheets/`.
- **GPU time per switch,** as G1 measured it.
- **Tests:** both `tsc` configs, and the touched tests.
- **A README** at `docs/research/water-look-g2/README.md`, with "For Vicente" first, in plain short sentences, and
  claims tagged [M] or [I].

## Guards

- **Render only when no `stability-report.mjs` runs,** with one game instance. The surfer track's turn round runs
  reports tonight.
- **The browser:** claim your own tab, pass its id on every call, and park it on `/assets/skies/skies.json` when idle.
- **The dev server** is `breakline-water-look` on port 5197.
- **No local paths, names or e-mail addresses** in committed text. Never name the local study's comparison game.
- **No change to any default,** the solver or the rider.
