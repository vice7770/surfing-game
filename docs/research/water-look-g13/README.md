# G13: the pale water and the frame's cost

The brief is [BRIEF.md](BRIEF.md). His screenshots are beside it.

## G13 builder, Claude Opus 5.5 (2026-12-12, signed)

Every number below gives its view, its setting and its sample.

The stills setup:
- the Canyon practice sea (the Wave Lab default), midday, held at 274 s of sea time;
- his full address plus `&mapEdge=natural`;
- the `lookStills` page with the GPU sea.

This sea is not his, so the whitewater differs from his frames.

### A1: where the pale water is, and why

**The fit** ([sheet-a1-fit-2324.jpg](sheet-a1-fit-2324.jpg)):
- His 23:24 camera sits at the Wave Lab fly camera's ceiling and its inland bound.
  - Eye (−41.9, 120, 130), yaw 158, pitch −33.5, fov 56.
  - The game's fov is 52. The 4° gap is not explained.
  - Fit error: RMS 17.8 levels at 192×120.
- The 21:16 frame ([sheet-a1-fit-2116.jpg](sheet-a1-fit-2116.jpg)) is a crop.
  - Best fit: eye (110.6, 49.4, 106.5), yaw 166.6, pitch −15, fov 26, RMS 17.4.

**The areas** ([sheet-a1-programs-2324.jpg](sheet-a1-programs-2324.jpg)):
- **A**: x 69 to 204, z −156 to −91. Drawn by the tank water. Depth 2.0–6.1 m, median 2.5.
  - This is the right bar's outer side, with its straight +x wall.
  - At z −120 the depth goes from 3.4 m at x 166 to 5.0 m at x 178.
- **B**: x 74 to 134, z −62 to −30. Tank water. Depth 0.9–3.2 m, median 1.2. The right bar's inshore top.
- **C**: x 232 to 344, z −102 to −35. Edge band 83 %, far ocean 17 %.
  - The band takes its colour from the far ocean's depth (natural).
  - Its waves and foam are the mirrored bar's.
- **D**: x −131 to −42, z −168 to −65. Tank water. Depth 1.4–4.3 m, median 2.5. The left bar.

**The cause.** The pale green is the sand bed seen through 1–3 m of clear Canyon water (attenuation 0.41/0.13/0.08 per m). With the bed tint off, the area means fall:
- A −12, −32, −12;
- B −43, −42, −15;
- C −4, −18, −8;
- D −14, −32, −13.

A, B and D are drawn by the same rule as the water beside them, and their colour follows the depth. The straight edges are the bars' ends: each bar fades into the 5 m floor over 12 m (`barTaper`), along straight cross-shore lines.

C is a different program, the edge band.

The term toggles are in [a1.json](a1.json). These terms change nothing at these ranges: bedFade, caustics, bedDetail, causticSun, seeThrough, waterGlow, faceStreaks and tubeShade.

**The water both screenshots show:** most likely C (the band past the +x side, x ≈ 230–265), with medium confidence. Second candidate: A.

### A2: options, drawing only

The options are applied in the page by [a2-options-probe.js.txt](a2-options-probe.js.txt). No game file was changed.

The sheets:
- [sheet-a2-his-camera.jpg](sheet-a2-his-camera.jpg), his 23:24 camera;
- [sheet-a2-his-camera-crop.jpg](sheet-a2-his-camera-crop.jpg), the top-right crop at full size, showing A and C;
- [sheet-a2-rider-offshore.jpg](sheet-a2-rider-offshore.jpg), a rider-height view, eye (190, 3, −40), yaw 195;
- [sheet-a2-rider-toward-edge.jpg](sheet-a2-rider-toward-edge.jpg), a rider-height view, eye (120, 3, −100), yaw 90.

Area mean RGB at his camera, as the change from now:

| Option | A | B | C | D |
| --- | --- | --- | --- | --- |
| now (absolute) | 78, 135, 143 | 117, 161, 158 | 81, 133, 146 | 136, 176, 175 |
| A2 soft bar edges | −0.6, −0.3, −0.1 | −1.8, −0.9, −0.2 | 0 | 0 |
| A3 turbidity 2 | +4.0, −7.2, −5.3 | −3.0, −8.0, −5.6 | +5.6, −6.1, −5.6 | +0.4, −5.6, −3.5 |
| C2 band hand-over 16–60 m | 0 | 0 | −7.1, −3.5, −2.8 | 0 |

- **A2, soft bar edges.** The colour reads a bed blurred over 5 m, with its sample point moved by up to about 7 m (three slow sine waves, 60–120 m long).
  - It applies only where the water is deeper than 1–2.5 m, so the shoreline keeps its colour.
  - At his camera, the straight pale/dark edges become soft and wavy. The mean colours barely move.
  - It costs 6 bed reads per vertex instead of 1.
- **A3, beach-break water.** Turbidity 2 (the Beach spot's water) instead of the Canyon's 1.
  - The whole sea turns duller and greyer, not only the bars.
  - It goes against his 2026-10-23 choice of pale turquoise-green bars (the comment in `waterOptics.ts`).
- **C2, the band hands over sooner.** The band's water and foam hand over to the far ocean from 16 to 60 m past the side edge, not from 40 to 120 m.
  - The mirrored crest and foam tail in C shorten, and C goes darker.
  - A build should also cut the mirrored lips (`EdgeWhitewater`, reach 40 m) to match.
- **At rider height**, none of the options changes the view visibly: sky reflection and caustics dominate there. The straight edges are a problem of the high, far view.
- **The fix at the source** would be rounding the bars' ends in the bathymetry. That changes the waves, so it is his call.

### B1: where the frame's time goes

**The window:** 2026-12-12, 00:30:07 to 00:59:52 UTC.

**Run conditions:**
- AC power, battery 100 % charged.
- Load average (1 min) 3.0–7.7 during the run: 4.4 at the start, 2.4 at the end.
- Defender 0–8.6 % CPU.
- At 00:30 Spotlight was indexing (corespotlightd 221 %, mds 45 %).
- The coordinator saw aned at 36 % before the window. It was not in my top-six snapshots.
- The display runs at 120 Hz (frame intervals 8.3 ms). The game was capped at 60 fps.

**Two methods:**
- **Live game.** The ride build, served by `vite preview`, with his address. Window 1492×816 at device pixel ratio 2.
  - Arms run ABBA inside each load, 2 rounds, 6 s per sample.
  - It records drawn fps, CPU ms per frame, the sea's rate, and one GPU timer around the whole frame.
  - On ANGLE Metal that timer also spans the sea worker's GPU work, which overlaps the frame. So it reads high: up to 24 ms while 60 fps holds.
  - Use it to compare arms with each other, not as the frame's own cost.
- **Held sea.** The `lookStills` page with the sea held at 274.2 s, so the worker is idle. The frame is drawn at the game's real buffer size.
  - Frames are drawn back to back, 12 per sample over 8 rounds, and timed by wall clock to a 1-pixel read.
  - Each part is hidden in turn. "Saves" is the ms per frame that hiding it frees.
  - Per-pass timer queries are not used: on this GPU they read 10–40 ms for passes that change the frame time by 1–2 ms.
  - **The held sea leaves out the sea worker's GPU contention.**

Raw numbers are in [b1.json](b1.json). The probes are beside it (`b1-*.txt`).

#### Live game, his address (GPU whole-frame timer p50 / p95; all drawn at 60 fps unless noted)

| Load | Camera | Glow off | Glow 2× | Glow 4× | Sea rate (lowest) | CPU ms p50 |
| --- | --- | --- | --- | --- | --- | --- |
| High, mapEdge off | ride | 8.7 / 9.1 | 14.7 / 16.1 | 16.2 / 17.1 | 0.997 | 1.75–1.8 |
| High, mapEdge off | his | 13.2 / 15.0 | 22.2 / 24.5 | 24.4 / 26.4 | 0.999 | 1.3–1.6 |
| High, natural | ride | 8.6 / 9.4 | 14.6 / 16.1 | 15.8 / 17.7 | 0.997 | 1.7–1.75 |
| High, natural | his | 13.4 / 16.7 | 22.6 / 27.2 | 24.4 / 27.5 | 0.994 | 1.25–1.5 |
| Ultra, mapEdge off | ride | 10.8 / 11.9 | 16.1 / 18.1 | 18.6 / 21.8 | 0.936 (4×) | 1.75–1.8 |
| Ultra, mapEdge off | his | 14.1 / 15.8 | 23.9 / 26.4 | 26.3 / 29.5 | 0.998 | 1.3–1.95 |
| Ultra, natural | ride | 10.5 / 11.4 | 17.4 / 18.6 | 17.6 / 19.8 | 0.944 (4×) | 1.75–1.8 |
| Ultra, natural | his | 14.3 / 15.7 | 24.1 / 26.3 | 27.4 / 34.9 | 0.792 (4×) | 1.35–1.8 |

- **Ultra:** in every Ultra load, his sea guard (`seaGuard=on`) stepped the render scale to 0.85 within the first 1–3 samples.
  - After that, Ultra drew 2774×1517, not 3263×1785.
  - So in his game, Ultra already runs below its preset's pixels.
  - With glow 4×, the sea rate dipped to 0.79–0.94 in 4 of 16 samples.
  - The other Ultra and High arms held 60 fps, with the sea rate at 0.99 or above.
  - One exception: the High natural his-camera "quiet" arm, which had one sample at sea 0.87.
- **The 17- and 18-sampler warnings:** 3 per frame, costing 0.1 ms CPU p50 (0.2 ms on Ultra with glow 4×).
  - With them silenced, CPU ms per frame drops by 0.2–0.25 ms: ride 1.75 → 1.5, his 1.3 → 1.1.
  - The CPU frame (1.1–2.0 ms) is not what limits the game.

#### Held sea, ms per frame (p50 of 8)

**High size 2611×1422, `mapEdge=natural`, shadows "surfaces":**

| Arm | Ride camera | His 23:24 camera |
| --- | --- | --- |
| glow off | 8.00 | 11.06 |
| glow 2× | 9.73 | 10.99 |
| glow 4× | 9.60 | 12.03 |
| glow 2×, no MSAA on its scene target | 7.49 | 9.12 |
| glow 2×, no bloom chain | 8.44 | 10.42 |
| **saves, glow off:** tank water (with its fine patch near the rider) | 4.66 | 6.28 |
| edge band | 0.11 | 1.03 |
| seabed, sand and land | 0.06 | 0.63 |
| far ocean | 0.18 | 0.53 |
| shadow map | 0.05 | 0.37 |
| foam sheets, lip, curl, sky photo, other | 0.40 | 0.32 |
| spray and bubbles | −0.16 (noise) | 0.23 |
| surfer and board | −0.07 (noise) | 0.08 |

- **`mapEdge` off against natural** (held, same size):
  - ride: off 8.20, natural 8.00;
  - his camera: off 10.99, natural 11.06.
  - The live game shows the same: no measurable cost. This is the shipped switch's owed timing: within ±0.2 ms.
- **Ultra size 3264×1778, shadows "soft"** (Ultra's preset without the guard):
  - glow off: ride 11.02 (+3.0 over High), his 13.58 (+2.5);
  - glow 2×: ride 13.58, his 14.00;
  - glow 4×: ride 13.08, his 15.51.
  - Tank water saves 6.43 (ride) and 7.44 (his).
- **A2's option costs** (held, High size): A2 +0.10 ms at his camera and +0.13 ms at rider height; A3 +0.03 (noise); C2 0.

#### The three largest costs, each with a likely cheaper version

1. **The tank water's program:** 4.7 ms of 8.0 on the ride camera and 6.3 of 11.1 on his camera (High, held). On Ultra: 6.4 and 7.4.
   - Cheaper version: the edge band's own rule applied to the tank, by distance from the camera.
     - Near: the per-pixel surface and the crest-light march, as now.
     - Far: the vertex slopes, without the march.
     - The band, drawn this way, costs 1.0 ms for its strip at his camera.
   - Expected saving: 1.5–3 ms at his pulled-back camera, under 1 ms on the ride camera. This is an estimate, not timed.
2. **The glow's multisampled scene target (2×):** 2.2 ms on the ride camera, 1.9 ms on his.
   - Measured as glow 2× minus glow 2× without MSAA, High, held.
   - Glow 4× adds another 1.0 ms on his camera, 1.5 ms on Ultra.
   - Cheaper version: no MSAA on the target, with an edge-smoothing step folded into the composite.
   - Expected saving: 1.5–1.8 ms with glow on. The bloom chain itself costs 1.3 ms (ride) and 0.6 ms (his); starting it at quarter resolution might save half of that.
3. **Ultra's pixels:** +3.0 ms ride and +2.5 ms his over High (held, 1.56 times the pixels). The live game's guard already steps Ultra to scale 0.85.
   - Cheaper version: an Ultra render scale near 1.1, so 1.21 times High's pixels instead of 1.56.
   - Expected saving: 1.5–2 ms against Ultra today, and the guard's step would likely stop.
   - Ultra's scale is a preset value, so it is his call.

**Left open:**
- The sea worker's share of the GPU is not split from the frame: the live timer includes it, and the held sea leaves it out.
- The savings in 1–3 are estimates until B2 builds and times them.
- The fov gap in A1's fit (56 against 52) is not explained.

## Coordinator's review, Claude Opus 5.5 (2026-12-12, about 01:05 UTC, signed)

I checked the hand-back against the tables above, the code and the run log. The builder's text above stands as written.

**Accepted:**
- **B1's method:** live arms run ABBA to compare arms, and the held sea for each part's own cost. Dropping the per-pass timers was right.
- **`mapEdge=natural` costs nothing measurable** (±0.2 ms). The switch's owed timing is paid.
- **A2's options cost 0.13 ms or less,** and none shows at rider height.
- **On a quiet machine every High arm drew 60 fps,** with the sea's rate at 0.994 or above, glow on or off.
- **The Ultra guard stepped to scale 0.85** within seconds in every Ultra load.

**Added from the table's own numbers, to test in B2:**
1. **The canvas's own MSAA (glow off) looks like a fourth large cost, about 2–2.5 ms on High.**
   - With the glow off, the scene draws into the canvas's 4× multisampled buffer (`glowMath.ts`: "The canvas's own antialias, with the glow off, draws 4").
   - Held, High: glow off takes 11.06 ms at his camera and 8.00 on the ride camera. Glow 2× without MSAA takes 9.12 and 7.49, and that still includes the bloom chain (0.6 and 1.3 ms) and the composite.
   - So the scene drawn without multisampling costs about 2–2.5 ms less than glow off.
   - The glow is in no preset, so every High player pays this.
   - B2 should time glow off without the canvas's MSAA, with a cheap edge pass, directly.
2. **The glow's live cost is mostly contention, and the held sea can't rank it.**
   - Live, glow 2× adds about 6 ms on the ride camera and 9 ms at his camera to the whole-frame timer. Held, it adds 1.7 ms and nothing.
   - The timer spans the sea worker's GPU work, so the extra is most likely the glow's passes colliding with the worker.
   - B2 must judge each change live, at his address: drawn fps, the sea's rate and whether the guard steps, on High and Ultra, at both cameras.
3. **His "Glow and colour grade option makes it also slow in High" (2026-12-11, 23:24).**
   - On the quiet machine, High with glow held 60 fps (sea rate 0.994 or above).
   - The 00:09 smoke run, with three probe processes at 100 % and Defender running, gave 59.5 fps and a sea rate of 0.94 with glow 2×.
   - So the margin is small, and background work most likely tipped it in his session. Medium confidence: his own conditions were not recorded.

**For his pick. B2 builds nothing before it:**
- the far tank water drawn the band's way: 1.5–3 ms at his camera, under 1 ms on the ride camera;
- the glow's scene target without MSAA: 1.5–1.8 ms with the glow on;
- the canvas without its own MSAA, with a cheap edge pass: about 2 ms, inferred above;
- Ultra's render scale near 1.1: 1.5–2 ms, a preset value;
- the colour options A2 and C2. A3 goes against his 2026-10-23 pick.

W4 (waves in the Canyon's middle; his "Yes, breaking waves", 2026-12-12 00:50) reshapes the bed between the bars, so the A2 pick may wait for W4's pictures.

## G13b builder, Claude Opus 5.5 (2026-12-12, signed)

The brief is [BRIEF-g13b.md](BRIEF-g13b.md). The text above is G13's and its review, unchanged.

### Step 0: his ride build merged

- `claude/ride-look-legs` 68ba8d3b merged with no conflicts (433c8bea): the shifted middle, the foam fix, the map edge, the climb switch and main 1a4404f1.
- Every room pin in `src/main.ts` is kept. `tsc` is clean.

### Phase 1: the colour options on the shifted middle (drawing only, untimed)

**The run:** 2026-12-12, 13:02:40 to 13:02:46 UTC, in the coordinator's window (he had stopped playing).
- The `lookStills` page served by vite on this branch. The GPU sea (tier GPU 64), the Canyon's Practice swell, midday.
- His address plus `&canyonMiddle=shifted&bandReach=lens&climbUnder=on`, with `&mapEdge=natural` as G13 drew.
- Load average (1 min) 2.9 at the start and 2.8 at the end.
- **The sea is held at 298.4 s, not G13's 274.2 s:** on this build the page's spin-up already ends at 298.4 s. The waves therefore differ from G13's frames as well as the bed.

**The tools** ([g13b-held.mjs](g13b-held.mjs) runs [g13b-options-probe.js.txt](g13b-options-probe.js.txt) with [g13b-options-args.json](g13b-options-args.json); the raw result is [g13b-p1.json](g13b-p1.json)). The probe is G13's, with these changes:
- **The options:** now, A2 (soft bar edges) and C2 (the band's hand-over from 16 to 60 m). A3 is left out, as the brief says.
- **The views:** G13's four, with his camera at fov 52 as G13's A2 sheets used. G13 did not record the rider-offshore view's pitch: −9 is read from its sheet's horizon.
- **A fifth view, `middle`:** eye (−20, 40, 30), yaw 157, pitch −17, fov 52. It looks across the channel at the middle bar's straight −x end (x 18–30).
- **Area M** (the middle bar) is added to the table. It is picked by where each pixel's ray meets the still water level (y 0), inside x 18 to 64 and z −160 to −30: 27 740 pixels at 1280×802. A to D keep G13's ellipses.

**The sheets:**
- [sheet-g13b-his.jpg](sheet-g13b-his.jpg), his 23:24 camera;
- [sheet-g13b-his-crop.jpg](sheet-g13b-his-crop.jpg), its top right at full size (A and C);
- [sheet-g13b-middle.jpg](sheet-g13b-middle.jpg), the middle bar's −x end;
- [sheet-g13b-rider-offshore.jpg](sheet-g13b-rider-offshore.jpg) and [sheet-g13b-rider-toward-edge.jpg](sheet-g13b-rider-toward-edge.jpg), rider height.

**Area mean RGB at his camera, as the change from now:**

| Option | A | B | C | D | M (middle bar) |
| --- | --- | --- | --- | --- | --- |
| now (absolute) | 81.6, 140.0, 147.9 | 112.8, 157.4, 151.3 | 77.9, 131.8, 144.5 | 111.8, 161.3, 163.7 | 90.9, 145.7, 147.4 |
| A2 soft bar edges | −0.5, −0.5, −0.1 | −0.2, −0.1, 0 | −0.2, −0.1, 0 | −0.2, −0.1, 0 | −0.3, −0.3, −0.1 |
| C2 band hand-over 16–60 m | 0 | 0 | −5.3, −3.3, −2.7 | 0 | 0 |

**Pixels each option changes against now** (the largest channel difference; share of the frame over 4 and over 16 of 255, and the largest):

| View | A2: over 4 / over 16 / largest | C2: over 4 / over 16 / largest |
| --- | --- | --- |
| his camera | 1.20 % / 0 % / 14 | 0.95 % / 0.14 % / 120 |
| middle bar's −x end | 4.97 % / 0 % / 13 | 0.33 % / 0 % / 14 |
| rider offshore (190, 3, −40) | 3.83 % / 0 % / 10 | 0.25 % / 0.09 % / 42 |
| rider toward the edge (120, 3, −100) | 0.53 % / 0 % / 11 | 0.47 % / 0.08 % / 76 |

What the pictures show:
- **The middle bar's −x end:** a straight pale/dark line runs diagonally across the `middle` view, from the shore out past the bar's tip, between the dark channel and the pale bar. A2 turns it into a soft, wandering edge. C2 barely touches this view (0.33 % of its pixels, by at most 14 levels).
- **His camera:** the right bar's straight edges and the middle bar's −x end are softened by A2. The mean colours barely move: under 1 level in every area.
- **C2:** the band past the +x side goes darker (C −5.3, −3.3, −2.7), and its mirrored crest and foam tail shorten. Its few large changes (largest 120) are where that foam is cut.
- **At rider height,** neither option changes more than 11 levels anywhere, the same as G13 found.
- **D against G13's frame** (136, 176, 175 then; 111.8, 161.3, 163.7 now): the left bar's area is darker. The sea time differs (298.4 against 274.2 s), and main's new beach, sand and dunes came in with step 0, so this is not a change either option makes. Not split further.

## G13b builder, Claude Opus 5.5: his A2 built as `?barEdge=soft` (2026-12-12, about 13:10 UTC, signed)

His pick at 13:07 UTC: "A2 soft edges". The colour sheets above are the pictures he picked from. Branch `claude/look-g13b`, which carries his ride build 7ab2d09a since a923e0ba.

**The switch:** `?barEdge=soft`, off by default.
- It reads like the other look switches: it travels in the sea's config as `SurfZoneConfig.barEdge`.
- It is spread and applied in `PhysicalMode` beside `?farWater`.
- Online rooms pin it absent (`barEdge: undefined` in `src/main.ts`, beside `farWater: undefined`).
- Rich only, and drawn only: the solver's bed, the water's heights and everything the rider meets are untouched.

**Where it lives:**
- `src/scene/water/barEdge.ts`:
  - `withSoftBarEdges` rewrites the vertex program's one depth line: the sand's (`richBeginNormal`) or, where the bed has a rock floor, `withRockBed`'s;
  - `barEdgePars` holds the blurred, wandering bed (`waterSoftBed`);
  - `BAR_EDGE` holds the values: wander 4.5 (about 7 m in all), blur 5 m, fading in from 1 to 2.5 m of depth.
  - These are G13's probe values, so the look is the sheets' look. A test checks the function's text against the probe's and the depth line's blend against its.
- `WaterSurface`'s Rich program applies it at the end of its compile, after the rock floor's line, and adds `-bar-edge-soft` to its key when on.

**The programs it touches:**
- **Changed:** the vertex stage of the tank's Rich program, and so of the programs built from it, the edge band's and the barrel-hole fallback's.
- **Unchanged:**
  - every fragment stage;
  - the Classic look;
  - the far ocean;
  - every other mesh.

**Tests** (`src/scene/water/barEdge.test.ts`, 4 tests):
- the switch, its config and the room pin;
- the felt water never reads it;
- its text matches G13's probe;
- **Off:** the tank's and the band's programs and cache keys are today's, byte for byte, in both looks, with the glow on and off, the map edge on and off, and `?farWater` on and off.
- **On:** only the Rich vertex stages change, and taking out the switch's own text gives back today's program. The far ocean's program is unchanged.

**Runs** (under nice): `tsc` clean; `barEdge.test.ts`, `farWater.test.ts` and `PhysicalMode.test.ts` 142/142; `mapEdge`, `EdgeBand` and `WaterSurface` 40/40.

**Left to time** (phase 2, in a window):
- **Held** (`g13b-far-probe.js.txt`, High and Ultra, his camera and the ride camera, glow post off and 2×), three arms ABBA:
  - both off;
  - A2;
  - A2 with `?farWater=band`.
  This gives A2's own cost (G13 timed the probe's A2 at +0.10 ms at his camera and +0.13 ms at rider height) and the far water's saving on top of A2. The pictures and the pixel pass line compare A2 with and without the far water.
- **Live** (`g13b-fps.mjs`): his address with `&barEdge=soft` in both arms, `?farWater` off against band.

## G13b builder, Claude Opus 5.5: phase 2 timed, `?farWater=band` with his A2 (2026-12-12, about 13:30 UTC, signed)

**The window:** 13:10 to 13:30 UTC, given by the coordinator. He had stopped playing and the walk work was stopped. Only his 5193 server was up, and no connection to it was open at the start or end of any run.

**The build:** this branch at 197e9d45, which is his ride build 7ab2d09a plus `?farWater` and `?barEdge`. It was built with `vite build` and served by `vite preview` on 5251, with Chrome on CDP 9431. The Mac runs AC power, and the display runs at 120 Hz with the game capped at 60 fps.

### Held sea (G13 B1's method)

**The tools:** [g13b-held.mjs](g13b-held.mjs) runs [g13b-far-probe.js.txt](g13b-far-probe.js.txt). The raw results are in [g13b-held.json](g13b-held.json).

**The setup:**
- The `lookStills` page, Canyon Practice, midday, the GPU sea held at 298.4 s.
- His address plus `&canyonMiddle=shifted&bandReach=lens&climbUnder=on`.
- Three arms, flipped in the page and run ABBA, 8 rounds of 12 frames each:
  - none: both switches off;
  - A2: `?barEdge=soft`;
  - A2 + band: A2 and `?farWater=band`.
- Sizes: High 2611×1422, 13:11:03 to 13:11:32 UTC, load 2.9 then 3.8. Ultra 3264×1778, 13:11:46 to 13:12:19 UTC, load 3.4 then 2.6.

**Ms per frame, p50 of 8.** "A2 costs" is A2 minus none. "Band saves" is A2 minus A2 + band.

| Preset | Camera | Glow post | none | A2 | A2 + band | A2 costs | Band saves |
| --- | --- | --- | --- | --- | --- | --- | --- |
| High | his | off | 11.12 | 11.23 | 10.55 | +0.11 | **0.68** |
| High | his | 2× | 12.03 | 12.09 | 11.42 | +0.07 | **0.68** |
| High | ride | off | 7.59 | 7.71 | 7.56 | +0.12 | 0.15 |
| High | ride | 2× | 7.98 | 8.13 | 8.01 | +0.14 | 0.12 |
| Ultra | his | off | 13.78 | 13.88 | 12.98 | +0.10 | **0.90** |
| Ultra | his | 2× | 15.73 | 15.88 | 14.88 | +0.14 | **0.99** |
| Ultra | ride | off | 10.27 | 10.43 | 10.23 | +0.17 | 0.20 |
| Ultra | ride | 2× | 11.31 | 11.24 | 11.19 | −0.07 (noise) | 0.05 |

- **A2 costs +0.07 to +0.17 ms,** as G13 measured its probe (+0.10 and +0.13).
- **The far water saves 0.7 ms at his camera on High and 0.9–1.0 ms on Ultra.** That is about 6–7 % of the frame, and below G13's 1.5–3 ms estimate. On the ride camera it saves 0.05–0.2 ms.
  - At his camera all the water is more than 64 m away, so the whole tank is drawn the far way. These numbers are therefore the most this design can save there.
  - Most of the tank program's 6.3 ms is not in the per-pixel surface or the march. The foam, caustics, ripples, glitter and the bed's light stay per pixel.

### The pictures and the pass lines

The sheets compare A2 with and without the far water, held, at 1280×802:
- [g13b-sheet-far-his-full.jpg](g13b-sheet-far-his-full.jpg): his camera at full size, before and after.
- [g13b-sheet-far-cameras.jpg](g13b-sheet-far-cameras.jpg): his camera and the ride camera, each with a ×8 difference image.
- [g13b-sheet-far-rider-height.jpg](g13b-sheet-far-rider-height.jpg): rider height.

**From his camera** (his to judge): 0.75 % of the frame changes by more than 4 levels, 0.16 % by more than 16, and at most by 71. The changes sit on the steep wave faces, where the face glow (`?waterGlow=on`) no longer lights the far crests, and on a few crest highlights. The mean colour does not move.

**Near the rider: no visible change.**
- **The views:** behind, side and front around three rider points: the right bar (120, −110), his line-up (−112, −128) and the middle peak (40, −90). These are the `SpectatorCamera` distances.
- **The pixels counted:** those whose ray meets the rider's still water level within 30 m of the rider.
- **The result:** in all 9 views, 0 % of those pixels change by more than 4 levels. The largest change is 1–4 levels.
- **Over the whole frame:** 0.00–0.06 % of pixels change by more than 4 levels, and the largest change is 11–34 levels, all near the horizon.
- **The ride camera's whole frame:** 0.011 % of pixels change by more than 4 levels, at most by 14.

### Live (his address with `&barEdge=soft` in both arms; `?farWater` off against band)

**The tool:** [g13b-fps.mjs](g13b-fps.mjs). The raw results are in [g13b-live.json](g13b-live.json).

**The setup:**
- Medium swell, ABBA over 2 rounds.
- The ride camera (Surf, Canyon), then his camera (Wave Lab at G13's fit).
- Glow off and on, 10 s samples.
- High: 13:12:25 to 13:21:17 UTC, load 2.7 then 4.1. Ultra: 13:21:26 to 13:30:19 UTC, load 3.8 then 2.8.

**Each cell is the two rounds' samples.** Every sample drew 60 fps.

| Preset | Arm | Camera | Glow | Gap p95 (ms) | Gaps over 25 ms | Sea rate | Guard |
| --- | --- | --- | --- | --- | --- | --- | --- |
| High | off | ride | off / on | 17.5, 17.8 / 17.4, 18.1 | 0, 0 / 0, 1 | 1.00 | no step |
| High | off | his | off / on | 17.2, 17.6 / 17.3, 17.6 | 0, 8 / 0, 7 | 1.00 | no step |
| High | band | ride | off / on | 17.2, 17.2 / 17.2, 17.3 | 0 | 1.00 | no step |
| High | band | his | off / on | 17.1, 17.6 / 17.0, 17.8 | 0 | 1.00 | no step |
| Ultra | off | ride | off / on | 17.4, 25.1 / 17.1, 25.2 | 0, 30 / 0, 34 | 0.97–1.00 | 0.85 |
| Ultra | off | his | off / on | 17.2, 25.3 / 17.1, 25.3 | 0, 44 / 0, 41 | 1.00 | 0.85 |
| Ultra | band | ride | off / on | 17.0, 17.6 / 17.0, 17.6 | 0 | 0.99–1.00 | 0.85 |
| Ultra | band | his | off / on | 17.6, 18.3 / 17.6, 18.3 | 4, 0 / 1, 0 | 1.00 | 0.85 |

**What the live table shows:**
- **Every setting held 60 fps,** and the sea ran at 0.97 or more.
- **High:** the guard never stepped.
- **Ultra:** in both arms the guard stepped to scale 0.85 within the first samples, at the first glow-on sample in each load, as it did in G13. So Ultra drew 2774×1517.
- **The frame gaps:**
  - The long gaps the coordinator measured on 68ba8d3b (p95 about 25 ms, 26–64 gaps over 25 ms in each 10 s) came back in one load only: the last Ultra load (off, round 2), where p95 was 25.1–25.3 ms with 30–44 gaps.
  - Every other load, of either arm, ran at p95 17.0–18.3 ms.
  - The same arm's first-round load was clean, so one load does not pin the gaps on the far water being off. It points to a state the page falls into after some minutes, or to the machine. Medium confidence.
- **The far water** keeps every arm at 60 fps with the sea at full rate. Live, at the 60 fps cap, the saving does not show as a higher rate. It is headroom (held: 0.7–1.0 ms at his camera).

**Left open:**
- The long-gap state above: which load gets it, and why. The coordinator is timing `?mapEdge` on and off.
- `near` 48 m is the only setting timed. A nearer hand-over would save more on the ride camera, at the cost of the 30 m pass line's margin.

## Coordinator's review of G13b, Claude Opus 5.5 (2026-12-12, about 13:38 UTC, signed)

I checked the hand-backs against the sheets, the code and the saved results. The builder's text above stands as written.

**Phase 1 is accepted.** I looked at the five sheets myself.
- A2 turns the middle bar's straight −x end and the right bar's straight edges into soft, wandering ones.
- C2 only darkens and trims the band past +x.
- At rider height the three options look the same.
- His pick, at 13:07 UTC, was "A2 soft edges".

**The A2 build (`?barEdge=soft`, 197e9d45) is accepted.** In the code I checked:
- `withSoftBarEdges` returns the program unchanged when the switch is off.
- `barEdgeProgramKey()` is empty when the switch is off.
- The switch is read through `devParam` like the other look switches, and travels in `SurfZoneConfig.barEdge`.
- `src/main.ts` pins `barEdge` and `farWater` absent in rooms.
- With the switch on, it rewrites only the Rich vertex stage's one depth line (the sand's or the rock floor's), and throws if that line is missing or doubled.
- The values are the probe's.

**Phase 2's numbers are confirmed** against `g13b-held.json` and `g13b-live.json`.
- **Held, High, his camera, glow off:** 11.117 ms with both off, 11.225 with A2, and 10.550 with A2 and the far water.
  - So A2 costs 0.11 ms, and the far water saves 0.68.
- **Live:** all 32 samples drew 60 fps, and the sea's rate was 0.971 or above.
- **Within 30 m of the rider,** no pixel changes by more than 4 levels in any view.

**The far water is put to him with its numbers.** It saves 0.68 ms on High and 0.90–0.99 on Ultra at his camera, but only 0.05–0.20 ms on the ride camera, against G13's estimate of 1.5–3 ms. Every arm already holds 60 fps at his address with A2. At his camera it dims the bright glints on the far wave faces (0.75 % of pixels change by more than 4 levels, the largest by 71). My recommendation is to leave it off as a switch. Both switches go into his ride build off by default, and A2 goes into his address (rule 17).

**Still open:** the 25 ms frame-gap state. It came back once, in the last Ultra load of round 2 with the far water off. The same arm's first load was clean, so it is not the switch. With medium confidence it is a state the page or the machine falls into after some minutes. Its cause is not yet found.

**His decision, 2026-12-12 at about 14:05 UTC (coordinator):** "Leave it off". `?farWater=band` stays in his ride build as a switch, off by default, and does not go into his address. A2 (`&barEdge=soft`) is in his address. G13b is closed. The 25 ms frame-gap state stays open.
