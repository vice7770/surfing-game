# Round G5 brief: three look faults (the white web, the low-sun trace, the coral rings)

*The coordinator (Claude, wave track), about 15:11 UTC, 2026-12-09. Branch `claude/water-look` from the commit that
adds this brief (after G4 and the coordinator's check at `7403e29b`). These are the coordinator's decisions, under his
word of 2026-11-28 (plan and run the rounds) and his standing list of 2026-12-09.*

## His words

- 2026-12-09, about 01:25 UTC, his standing list: "test and work on surfer movement for the new wave. physics on
  paddleling and being in the ocean graphics".
- 2026-12-09, 01:10 UTC: "after step 3. can you do the 4. each is fixes you dont need my feedback".
- 2026-12-09, about 15:09 UTC, while the surfer track's round 3.9m (a bigger board) runs: "any work can be done at the
  same time as this, all but the wave work it is the heaviest".

So this round fixes the look only. It changes nothing in the wave, the water the board rides, or the rider.

## What G4 left open ([README](../water-look-g4/README.md), the builder's text and the coordinator's check)

1. **The white web.** Under a 48° sun, a bright white web lies over shallow sand and reef: Canyon B's inside paddler
   camera (G4's sheet 3, the inside row) and Padang's reef (sheet 5). It is **not** the caustic map: it stays, unchanged,
   with the map held at 0, and there the map adds only Δ 0.30–0.64. What draws it was not found [I: G4 guessed the sun's
   glitter]. Two older leads:
   - G1's check: a lace net shows when the water is lit deeper (`?waterLight=on`), and `?foamAlbedo=on` fades it.
   - The lip look round (2026-12-02): the sea's 0.7 m foam lace is the foam pattern; Foam simple removes it.
   This web is in **today's default look**, with every switch off.
2. **The low-sun trace under `?causticSun=on`.** At a 6° sun, a faint yellow-green line stays where today's cyan line
   was (sheet 2). The advisor's §4 misses narrowly from the front camera: Δ 1.03 against ≤ 1, a block at 1.16 against
   about 1.08, and a yellow-green residual (R 8.2, G 9.5). G4 listed three options, none built: a lower cap on the
   sun's channel, a blur of the map at a low sun (the advisor puts the chop's blur at about 0.5 m), or a smaller share.
3. **The coral rings under `?bedDetail=on`.** At Padang's lineup the coral's dark cracks draw as thin loops, some
   closing into rings (sheet 5). They read as drawn lines, not coral.

## Build, in this order

1. **The white web: the cause first.**
   - Reproduce G4's 48° stills with every switch off: Canyon B Big `vb`, the inside paddler camera, and Padang's reef,
     at G4's sea times. Add the Beach at 48° (G4 did not shoot it).
   - Turn off, one at a time, each layer that can draw white over shallow water, at the same sea time and camera: the
     sun's glitter and specular terms, the foam and its lace (Foam simple, `?foamAlbedo=on`), the whitewater, the seabed's
     albedo and texture, the shallow water's tint and transmission, and the sky's reflection.
   - Name the layer that draws the web [M], with Δ over the web's pixels for each A/B.
   - Then judge whether it is right. A real glint path or real foam under that sun is right. A pattern that real water
     would not show there, or one far too strong, is wrong. If you cannot tell, say what would settle it. Do not guess.
   - **Fix it only if it is wrong and the fix is drawing-only.** Put the fix behind one new switch (suggested
     `?shallowWeb=fix`), built as G1 built its switches: Rich only, off by default, pinned off online.
   - If the cause sits in the foam's physics, the solver or shared code that the board reads, stop there and report.
2. **The low-sun trace, inside the existing `?causticSun=on`.** Try G4's three options one at a time, the smallest
   change first: a smaller share, then a lower cap on the sun's channel, then a blur at a low sun.
   - Keep the first one that passes §4 at 6° from the front: Δ ≤ 1 against the map held at 0, no block above about
     1.08, and no coloured residual.
   - 2° and 48° must still pass G4's numbers. At 48° that means the net's correlation ≥ 0.9, its contrast 0.55–0.8 of
     today's, and its mean within ±3 %.
   - If none passes all of them, keep none, report the closest, and say why.
3. **The coral rings, inside the existing `?bedDetail=on`.** Make Padang's cracks stop closing into thin rings. For
   example: break the loops, vary their width and darkness, warp the pattern, or fade the cracks with distance.
   - Judge by eye at Padang's lineup and reef.
   - The Point's sand must not change beyond that.

## Evidence

- **Rule 1:** G1's five seas, with every switch off and on (six switches if you add one), on your final build. The
  hashes must equal G1's table.
- **The stills** go in `<scratchpad>/water-look-stills/g5/`. Commit the contact sheets under
  `docs/research/water-look-g5/sheets/`: the web's A/B per layer, the 6° trace before and after, and the coral
  before and after.
- **GPU time,** off and on, measured as in G2–G4. 3.9m's four probe processes run beside you, so take the base and
  the switch interleaved, at the same time, and note the load.
- **Tests:**
  - both `tsc` configs, and the touched tests;
  - for a new switch: it is off by default, pinned off online, and Classic's program is unchanged.
- **A README** at `docs/research/water-look-g5/README.md`. Put "For Vicente" first, in plain short sentences. Tag each
  claim [M] or [I]. End with "Not done, or not verified".
- **Effort:** opus at high, because the web is a diagnosis with an open cause.
- **Time box:** hand back by about 18:00 UTC. If the web's cause takes longer, hand back what you have, with the
  layers you have ruled out.

## Guards

- **At most 2 game processes.** The surfer track's round 3.9m holds 4 speed probes. Leave the machine's other dev
  servers alone; they are not ours.
- **Render only when no `stability-report.mjs` or `stability-ride` runs.** If one starts, pause the stills until it
  ends.
- **The browser:** claim your own tab and pass its id on every call. Park it on `/assets/skies/skies.json` when idle.
- **The dev server** is `breakline-water-look`, on port 5197.
- **Committed text:** no local paths, names or e-mail addresses. Never name the local study's comparison game.
- **No change to any default, the solver, the foam's physics or the rider.** Drawing only. Whether any fix becomes
  the default is Vicente's call.
- **Git:** stage only your own paths, never `git add -A`, and never commit `node_modules`. Push with
  `git push origin HEAD:refs/heads/claude/water-look`. Every commit ends with the trailer
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
