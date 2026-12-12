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
  he can judge it apart from the fix (next section).

## (c) behind `?bandReach=lens` — *the G14 builder (Claude Opus 5.5), 2026-12-12, about 07:00 UTC*

### What it does [S]

- `?bandReach=lens`, read only with `?foamBody=band`, off by default, pinned off online (`main.ts`'s online pin).
  Off, the branch draws exactly (a)+(b): the CPU pins at Big and Practice were bit-equal entry by entry.
- With it on, the memory stores a crest's reach from its pieces that did **not** take the clock this build, while any is
  drawn (`DrawnBandBuilder`'s `ownReach`; `BandLook.inherited`). Only a crest drawn by nothing but newer ids (phase 0d's
  notch) carries the old reach on.
- So where the crest's own lens shortens (a bore up the swash, a dying bore), the band shortens with it, as the off path
  draws it. With it off, a reach is held at its longest while the crest is drawn.

### The bowl's comb [M]

`stills/big-366.3-before.jpg`, `stills/big-366.3-fix.jpg` and `stills/big-366.3-lens.jpg`: the same sea and camera.
- With (c) the comb at the bowl's shore is gone: two short teeth are left of about ten.
- (c) also trims the saw teeth along the far edge of the inner bores (the downcoast bar and the middle).
- `stills/big-366.3-fix-vs-lens.png` marks in red every pixel that differs by more than 24 levels: 1.0 % of the frame,
  two thirds of it in the bowl's comb.
- At 383.9 s (`stills/big-383.9-lens.jpg`), 0.16 % of the frame differs.

### The notch at his 654.58 s sea [M]

- **CPU, his G11 sea, 3 s:** on the notch's crest (crest z ≈ −133, x −124 to −64) every column's drawn entry is the same
  with (c) on and off, every 0.25 s. The notch's columns (x −119.5 to −113.5) carry the old reach as before.
- **G11's pair probe** (`PAIR=1`, 20 s, `BANDREACH=lens` added): the felt table and the water stay bit-equal
  (0 mismatches). The breaking face's cover is 52.48 % with (c) off (the same as at
  the branch's start) and 52.45 % on. The rows phase 0d moved do not move back: "before its curl lands" 3.01 % both,
  "fainter than 0.5" 3.41 % against 3.42 %. Jumps a frame in the first 2 s: 7.38 off, 7.19 on.
- The page's sea at 654.58 s is not G11's (its history differs), so the GPU check of the notch is the CPU one above.

### Its changes on water [M]

The same pins as (a)+(b)'s: the fix with (c) off and on, every drawn entry (scale 0.2 or more) every 0.2 s
(`runs/pin-c.txt`, `scripts/classify.py`). By the still water's depth under the crest:

| Big, 350 s, 34 s (74,016) | Changed | Length lost, median / largest | Share of the entry lost, median | White lost in that stretch |
| --- | ---: | ---: | ---: | ---: |
| Run-up (crest above the still line) | 1,989 (13 %) | 2.7 / 14.2 m | 49 % | 20.0 % |
| Swash and inner surf, 0–0.5 m | 2,290 (27 %) | 2.6 / 22.0 m | 42 % | 21.9 % |
| Inner surf, 0.5–1.5 m | 8,994 (35 %) | 3.4 / 21.7 m | 42 % | 23.4 % |
| Surf zone, 1.5–3 m | 3,098 (13 %) | 1.6 / 19.9 m | 18 % | 4.5 % |
| Outer, over 3 m | 2 (0 %) | 0.03 m | 0 % | 0 % |

| Practice, 335 s, 40 s (67,461) | Changed | Length lost, median / largest | Share of the entry lost, median | White lost in that stretch |
| --- | ---: | ---: | ---: | ---: |
| Run-up | 840 (10 %) | 0.7 / 5.6 m | 33 % | 5.2 % |
| Swash and inner surf, 0–0.5 m | 1,676 (19 %) | 2.3 / 5.6 m | 43 % | 13.3 % |
| Inner surf, 0.5–1.5 m | 11,681 (35 %) | 2.0 / 5.1 m | 29 % | 14.0 % |
| Surf zone, 1.5–3 m | 3,079 (18 %) | 0.6 / 2.7 m | 8 % | 2.2 % |

- "White" is length × scale. Over the whole band, (c) takes 14.5 % of the drawn white at Big and 9.8 % at Practice.
  Scale and crest never change; no entry gets longer by more than 0.5 m.
- **Plainly: (c) thins the band away from the swash.** Most of the change is in the inner surf, 0.5–1.5 m deep, where
  bores' own lenses shorten as they die. Out where waves break (over 1.5 m) it is small.
- From his camera at his Practice sea the change is a thin trim of the bores' far edges: 0.11 % of the frame at 337.4 s
  and 0.02 % at 345.0 s (`stills/practice-337.4-fix-vs-lens.png`). By eye the pairs look the same.

### Cost [M]

- **writeRoller (CPU, Big from 350 s, 600 steps, two passes each):** 0.64–0.74 ms without the clip, 0.71–0.72 ms with it,
  0.70–0.72 ms with (c). The clip and (c) are within the run-to-run noise (about 0.05 ms).
- **Live, his full address, High, 60 fps cap, the GPU sea** (06:29–06:40 UTC, quiet machine, 2 rounds ABBA, the ride
  camera and his camera; `runs/fps-3arms.json`):

| Arm | Ride camera fps | His camera fps | Sea rate | Main thread ms a frame (median) |
| --- | ---: | ---: | ---: | ---: |
| Before (branch start) | 60.1, 60.0 | 60.0, 60.0 | 0.996–1.005 | 1.4–1.8 |
| (a)+(b) | 60.0, 60.0 | 60.0, 60.1 | 1.000–1.005 | 1.4–1.8 |
| (a)+(b)+(c) | 60.0, 60.0 | 60.0, 60.0 | 1.002–1.007 | 1.4–1.8 |

- The sea guard never stepped. The band is built in the worker, so its cost shows in the sea rate, which held at 1.00.

## Does the cut flicker? — *the G14 builder (Claude Opus 5.5), 2026-12-12, about 07:00 UTC*

The coordinator asked whether the water's-edge cut blinks or jumps as the swash's edge moves step to step.

### The numbers, CPU pin [M]

`FLICKER=1` in `src/wave/probes/foamEdge.probe.test.ts` restores the sea, warms the band's memory, then reads every step
(1/60 s) for 3 s. Big starts from 366.3 s after 1 s of warm-up; Practice starts from 335 s after 2 s.
- **Counted:** drawn entries with scale 0.2 or more, each matched to the step before's entry in its column by the
  nearest crest within 0.6 m.
- **A toggle** is an entry with no match one step to the next.
- **"Edge"** means the crest lies within 3 m of the column's first cell under 2 cm.

The outputs are in `runs/flicker/`.

| Sea, arm | Drawn a step: edge / water | Toggles a step: edge (most in a step) | Toggles a step: water (most) | Cut a step | Cut toe's step-to-step jump: median / 95 % / largest | Turns back by a cell right after a cell's move |
| --- | --- | --- | --- | --- | --- | --- |
| Big, no cut | 97.8 / 363.8 | 1.83 (9) | 1.77 (14) | 0 | | |
| Big, (a)+(b) | 97.8 / 363.8 | **1.83 (9)** | 1.77 (14) | 2.0 | 0 / 0.81 / 1.43 m | **0** of 379 |
| Big, (a)+(b)+(c) | 97.5 / 363.8 | 1.90 (11) | 1.77 (14) | 0 | 0.49 / 0.58 / 0.58 m | 0 of 3 |
| Practice, no cut | 16.4 / 253.2 | 0.66 (8) | 1.19 (13) | 0 | | |
| Practice, (a)+(b) | 16.4 / 253.2 | **0.66 (8)** | 1.19 (13) | 6.3 | 0 / 0.49 / 1.43 m | **0** of 1,143 |
| Practice, (a)+(b)+(c) | 16.1 / 253.2 | 0.56 (6) | 1.19 (13) | 0.7 | 0 / 0.67 / 1.31 m | 0 of 136 |

- **The cut adds no toggles.** At the edge the count with the cut equals the count without it, step for step. Those
  toggles are bores being born and dying, at the same rate as on the water.
- **A cut toe moves with the swash.** Most steps it does not move at all. When it moves, it moves at most one grid cell
  (the grid is about 1 m across the shore there). It never moves a cell and straight back.

### The picture [M]

`stills/big-366.3-strip-sheet.jpg` and `stills/practice-337.4-strip-sheet.jpg` show 9 frames 1/30 s apart on the GPU
sea from his camera, cropped to the run-ups. Each crop has the start of the branch above the fix.
- Big: the bowl and the right bar. Practice: the left run-up and the right bar.
- The remaining teeth in the bowl hold still from frame to frame. They change only when the next bore arrives (frames
  7–8), in both rows alike.
- The share of a crop's pixels changing by more than 24 levels per frame (`scripts/strip-sheet.mjs`):

| Crop | Before | Fix |
| --- | --- | --- |
| Big, bowl | 1.86 % | 1.85 % |
| Big, right bar | 0.79 % | 0.39 % |
| Practice, left run-up | 0.48 % | 0.48 % |
| Practice, right bar | 0.04 % | 0.04 % |

### Verdict

The cut does not flicker. No entry blinks in or out because of it, and no toe jumps a cell back and forth.


## Coordinator's review, Claude Opus 5.5 (2026-12-12, about 07:02 UTC, signed)

**Accepted for his pick:** the fix (a)+(b), and step (c) behind `?bandReach=lens`. Nothing changes in his game until
he picks; this branch is not merged into his ride build.

**Checked against the source** (7c7caa80, 522abd8f and af330353, against 2074edf4):
- **(a):** `remember()` stores `cReach`, the farthest any piece reaches below its own base. It no longer measures
  below the oldest piece's base.
- **(b):** `clipToWater` runs in the band's call site after the build. It cuts each drawn entry at the first cell
  under `DRAWN_BAND.dryDepth` (0.02 m) from its crest shoreward. An entry whose crest is dry, or that would keep under
  5 cm, is not drawn.
- **(c):** `ownReach` is set only by `bandReach: 'lens'`. With it off, the branch draws (a)+(b).
- **The room:** online rooms pin `bandReach: undefined` in `src/main.ts`.
- **What changed:** only the band's path, its switch, the room pin, and its tests and probes.

**Checked in the pictures:**
- **Big, 366.3 s:**
  - The fix clears the right bar's patch on the sand.
  - The bowl's comb stays with the fix alone. Its teeth stand on 2–6 cm of water, and from his camera they read as
    foam on the beach.
  - (c) clears the comb to two small teeth and trims the bores' saw teeth.
- **Big, 383.9 s:** the two streaks up the beach are gone with the fix.
- **Practice, 337.4 s:** (c)'s difference is a few small bits at the bores' far edges.
- **The strip sheets:** the cut holds still from frame to frame. The bowl's teeth change only when the next bore
  comes, and alike in both rows.

**My three refinements, closed:**
1. **The dry line is the look's own sand line** (2 cm: `WaterSurface.ts:165`, `sandTexture.ts:77`), not the solver's
   0.1 mm film. The cut does not flicker:
   - the toggles near the edge are the same with and without the cut;
   - no cut toe moved a cell and straight back.
2. **The fray and the toe's wander can't put a cut toe back on the sand.** The wander is at most 0.42 m at 4 standard
   deviations, and the fray only scales.
3. **(a)'s changes on water are reported apart:**
   - At Big, 0.7 % of entries change, by a median of 1.2 m. The largest, 62.6 m, are the runaways.
   - At Practice, none change.

**For him: "Use the foam fix?" My recommendation is the fix with (c).**
- (c) is what clears the comb he would see at Big. At his Practice sea it changes the picture by a few small bits.
- **Its cost, said plainly:**
  - 14.5 % less drawn white at Big, and 9.8 % at Practice.
  - Most of it is in the inner surf, 0.5–1.5 m deep: 23 % and 14 % there.
  - Where waves break, the loss is 4.5 % and 2.2 %.
- **The frame rate** is the same on all three arms: 60 fps at his address, sea 1.00.

**At the merge, if he picks it:**
- Apply the edit to G11's record on the ride build in the same merge. Phase 0d's "What changed" then says:
  - the reach is measured below each piece's own crest line;
  - `clipToWater` cuts at `DRAWN_BAND.dryDepth`;
  - `?bandReach=lens` is optional.
- If he picks (c), add `&bandReach=lens` to his address.

**Living docs:** none is concerned until he accepts. The pickup records the round.
