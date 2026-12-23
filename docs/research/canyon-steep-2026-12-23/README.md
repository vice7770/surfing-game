# The steep face beside the white: how it was built

2026-12-23. The design is `STEEP.md` (branch `claude/canyon-reef`, `docs/research/canyon-reef-2026-12-23/`). This page says what the build changed in it, why, and what was measured. The game's switch is `?canyonFace=steep`: it needs `?canyonLine=reef`, is off by default and stays off online.

- Step 1, the map and what follows the wave: `src/wave/steepMap.ts`, `src/wave/SteepFaceTracker.ts`.
- Step 2, the drawn strip: `src/scene/water/steepGlsl.ts`, `src/scene/SteepStripMesh.ts`.
- The probes are in `probe/`: `record.ts` writes a sea (nothing drawn), `table.ts`, `still.ts` and `mesh.ts` read it, `gpu.ts` compares the shader with the map on the graphics card.

Not built: the board on the new face, foam and lip made for it, the surfer.

## What differs from the design

| The design | The build | Why, with the numbers |
| --- | --- | --- |
| "High for its water" is read under the crest | It is read in the shallower of two places: under the crest and 4 m further in | The white is held until it is 6 m (Medium) or 10 m (Big) over the reef's edge. Just ahead of it the crest is then still over deep water while its face stands on the reef, so the strip was too narrow: the steepest part 4 m ahead of the white was 54 degrees, now 65 (design 65; Medium, seed 1) |
| A lane's share moves at a limited pace | It follows as a weight on a damped spring, never faster than 0.9 a second | At a limited pace alone the share started and stopped in one step, which shook the face's foot by 3 m/s² |
| The own face's length is smoothed | It also grows no faster than 1.5 m/s and shrinks no faster than 4 m/s; the foot's level is read only within that length | On Big the foot jumped from one dip to the next: the length went from 5.6 to 14.8 m in 1.5 s, and the foot shook by 3.5 m/s². Now 1.9 (design's limit for Big: 3.5) |
| The follower may slow down to a stop | Never under 3 m/s | A white that starts in patches held it at x 58 while the wave ran on |
| No rule at the reef's own end | The shape comes in over the first 12 m of the reef | Without it the shape began at once where the reef does |
| A lost wave stops | It comes to rest over 0.4 s | It stopped in one step |
