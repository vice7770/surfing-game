# G14: the foam band drawn on dry sand

The brief is in [BRIEF.md](BRIEF.md). This file is the builder's record.

## The fix: (a) and (b) — *the G14 builder (Claude Opus 5.5), 2026-12-12, about 06:05 UTC*

### The cause [M]

Both faults are in phase 0d's crest memory (`src/wave/drawnBand.ts`, round G11). The solver's foam, the swash and the
felt roller are not involved. With `?foamBody` off, nothing here runs.

1. **The remembered reach grew every build** (the 262 m line).
   - `applyClock` (drawnBand.ts:574 at 2074edf4) sets a piece that takes a crest's clock to reach `its own base + the
     remembered reach`.
   - `remember()` (:416) then stored the crest's reach as `merged toe − the oldest piece's base` (`mergeColumn`, :381).
   - The inheriting piece's base lies up to `mergeReach` (1.5 m) shoreward of the oldest piece's. So each build handed
     back the reach plus that gap. The band builds every step.
   - The CPU probe, from the 370 s sea, x −73.5: 21, 25, 30, 36, 42, 50, 58, 67, 77 m long, 0.2 s apart; 137 m by the
     end. On the GPU sea the same column reached 262 m.
   - 21 of the 29 entries longer than 20 m were still on water: the runaway also drew long streaks over the water.
2. **The remembered reach never shrank** (the comb teeth on the sand).
   - A bore running up the beach shortens its felt lens: from the 350 s sea, x −138.5, from 2.15 m to 0.85 m.
   - The remembered reach held at 8.39 m. The drawn toe ran 5–6 m onto dry sand. Many columns did this at once, at
     about 12 m long: the comb.
   - The call site is `SurfZoneSimulation.writeRollerByCrest` (SurfZoneSimulation.ts:3164–3167 at 2074edf4).

### The fix [M]

Only the band path (`?foamBody=band`) changes. The felt table, the water and the off path are untouched.

- **(a) The reach does not grow.** The memory keeps each crest's reach as the farthest any of its drawn pieces reaches
  below its **own** crest line (`cReach`, set in `mergeColumn`). A piece that took the clock gives back exactly the
  reach it took.
- **(b) Every entry ends at the water's edge.** `clipToWater` runs after the build and before the fray.
  - Each drawn entry's toe is cut at the first solver cell from its crest shoreward whose water is under 2 cm
    (`DRAWN_BAND.dryDepth`), at that cell's face.
  - An entry whose crest is already dry, or that keeps under 5 cm of length, is not drawn.
  - `counts.clipped` counts the cut entries each build.
- **Why 2 cm:** it is where the look's own water ends. The sand shows through below 2.2 cm
  (`WaterSurface.ts:165`, `sandTexture.ts:77`). The solver's wet/dry line is 0.1 mm, a numerical film you cannot see.
  W4's scan also measures its edge at 2 cm.
- **The toe's wander and the fray** cannot push a cut toe back onto the sand:
  - the fray only scales the band along the crest;
  - the shader's toe wanders by 1.5 × the toe's roughness (one standard deviation). For the cut entries the roughness
    is small (median 0.011–0.013 m, largest 0.07 m), so the wander is at most 0.42 m at 4 standard deviations.

### The counts, before and after [M]

The GPU sea in the game's worker, at his full address (High), B, seed 1, stepped 0.2 s at a time over 751 steps. This
is W4's comb scan, unchanged except for an export option (`scripts/comb-scan.mjs`).

- **"Past the water's edge"** follows W4's definition. The edge is the first point from an entry's crest shoreward, by
  half metres, where the water is under 2 cm. A finger is a drawn entry (scale 0.2 or more) whose toe lies 5 m or more
  past that edge.

| Sea | Steps with a finger | Longest finger, m past the edge | Furthest toe, z | Entries drawn |
| --- | ---: | ---: | ---: | ---: |
| Big, before (286–436 s) | 246 (32.8 %) | 181.2 (262.2 m long, 383.91 s, x −73.5) | 192.6 | 263,771 |
| Big, after | **0** | 0 | 28.1 | 263,771 |
| Practice, before (299–449 s) | 24 (3.2 %) | 6.5 (338.01 s, x −141.5) | 21.5 | 178,281 |
| Practice, after | **0** | 0 | 17.1 | 178,281 |

- The before counts match W4's exactly. The same entries are drawn after; only their lengths change.
- At Practice the fingers were at the upcoast bar's run-up, 335–339 s, and 7 at 372 s.
- The full outputs are in `runs/`.

### What changes on water: the pin [M]

The same restored sea was run in node (CPU, `src/wave/probes/foamEdge.probe.test.ts`, `DUMP=1`) on the branch's start,
and on the fix with and without (b) (`NOCLIP=1`). Every drawn entry was compared every 0.2 s, by slot and column. "On
water" means the probe's edge lies 0.5 m or more beyond the toe before the change. The output is
`runs/pin-compare.txt`, made by `scripts/compare.py`.

- **Big, from the 350 s sea, 34 s (74,016 entry-samples):**
  - **(a)** changed 652 entries (0.9 %). 144 of them reached past the water. 508 ended on water:
    - they lost a median of 1.2 m; the largest loss was 62.6 m, a runaway streak; the largest gain was 0.15 m;
    - 158 lost more than 3 m: the runaways, in the bowl (x −74 to −60) and at the downcoast bar (x 94–96);
    - 311 lost 1.5 m or less: crests whose merged pieces had different bases;
    - no scale or crest changed.
  - **(b)** changed 968 entries:
    - 898 reached past the water: a median 3.7 m cut, largest 12.4 m;
    - 70 more ended within 1.4 m of the probe's edge. A solver cell under 2 cm lay under their toe.
  - **After both:** no drawn entry reaches 0.5 m past the probe's edge, except one at exactly 0.5 m.
- **Practice, from the 335 s sea, 40 s (67,461 entry-samples):**
  - (a) changed nothing.
  - (b) cut 442 entries: 347 past the water (median 3.3 m, largest 6.5 m), at the upcoast and downcoast bars; and 95
    within 1.4 m of the edge.
- **Long entries on water that remain:** up to 72 m, at x −37 to −35 in the bowl's end, 108–111 s. They are the same
  before and after. They come from the felt lens itself: its normal turns almost along the shore (`normalZ` 0.13–0.16),
  so its length across the shore is 30–44 m in the felt table too. This is outside this round.

### Pictures from his camera [M]

These are from round G13's fit of his 23:24 frame: eye (−41.9, 120, 130), yaw 158°, pitch −33.5°, fov 56°. They show the
GPU sea at his address, High, midday sun, at the same sea times as W4's frames (`scripts/stills.mjs`).

- `stills/big-366.3-before.jpg` and `stills/big-366.3-fix.jpg`:
  - the downcoast bar's patch on the sand is gone;
  - **the bowl's comb (bottom left) is still there.** Those teeth are on water 2–6 cm deep (below).
- `stills/big-383.9-before.jpg` and `stills/big-383.9-fix.jpg`: both vertical lines up the beach are gone.
- `stills/practice-337.4-before.jpg` and `stills/practice-337.4-fix.jpg`: his Practice sea, when its fingers peak.
  There is no visible difference from his camera.

### The bowl's comb that remains [M]

This is the GPU dump at 366.3 s (`scripts/edge-dump.mjs`), read with the CPU probe's pieces.

- The teeth are at x −105.5 to −72.5. Their toes are in 2–6 cm of water.
- The drawn lengths jump from column to column: 27.7, 13.2, 10.6, 13.1, 24.3, 22.8, 12.7 and 22.8 m.
- The felt lenses there are 2.3–3.3 m long, and the crest's old lens is still drawn. At x −74.5, id 2000075 has not
  taken the clock and its felt length is 2.71 m. The entry is still drawn 11.88 m long, because a younger id on the same
  crest takes the remembered reach.
- So with (a) the reach no longer grows, but it still never shrinks while the bore's own lens shortens in the swash.
- A deeper cut would not remove the teeth. At 10 cm they would stay 6 m proud of their neighbours, because the depth
  along the shore is uneven there.
- The coordinator ruled (about 06:05 UTC) that the fix is (a)+(b). A further step, (c), goes behind its own switch so
  he can judge it apart from the fix. Its record follows once it is measured.
