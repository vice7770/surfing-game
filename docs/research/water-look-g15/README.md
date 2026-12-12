# Round G15: the forming face's light at midday (`?faceLight=midday`)

**His ask (2026-12-12, about 17:20 UTC):** when a wave is forming, close to breaking, its face shows "a light and lines vertical and horizontal on the body of the wave". He would like it to look like his photo, which shows a face at midday.

**His photo** is a frame from someone else's footage. It is kept out of this record; only the scratch sheets show it.
- It shows a glassy, steep, hollow face, turquoise in the trough and lighter and green toward the lip.
- The whole face is covered in small sun glints in rows along the crest.
- It has no long stripes and no single bright patch.

**The branch:** `claude/look-g15` from his ride build d8f5142d.

## G15 builder, Claude Opus 5.5 (2026-12-12, 17:24–20:25 UTC, signed)

### Phase 0: what draws the light and the lines [M]

**The moment:**
- Canyon, big swell, his address on High at 1280×720.
- Sea time 353.91 s, held.
- The forming face at x = 110 m: 22.3°, crest 1.98 m, trough −0.8 m.
- Two cameras:
  - **the side view:** 18 m along, 1.8 m up and 30 m shoreward, 24°;
  - **the riding camera:** 5 m back, 9.5 m shoreward and 3.5 m above the face, 52°. It is the camera his ride shows on a face like this.

The midday sun is 48° high, out to sea (azimuth −15°; x = sin a, z = −cos a, +z is the beach).

**One switch off at a time** ([sheet 0, riding camera](sheets/sheet-0-phase0-switches-ride.jpg), [side](sheets/sheet-0-phase0-switches-side.jpg)), on the riding camera. Each row gives the share of pixels that change by more than 4 and by more than 16 levels, and the largest change.

| Off | > 4 | > 16 | Largest |
| --- | --- | --- | --- |
| the glitter | 16.7 % | 4.7 % | 139 |
| `faceStreaks` | 17.4 % | 6.2 % | 216 |
| the ripples | 22.7 % | 6.1 % | 215 |
| `waterGlow` | 0.1 % | — | 33 |
| `tubeShade`, `causticSun`, `bedDetail`, the caustics, `barEdge` | about 0 | — | — |

- **"The light"** is the sun's glitter on the face.
  - The face meets the midday sun's half-vector over a broad patch, so the glitter draws one smooth bright patch.
  - Without the streaks, the patch is a single blob.
- **"The lines"** are `?faceStreaks=on`.
  - It stretches the ripple map 7× along the water's flow, which cuts the patch into long stripes down the face (vertical).
  - Its rows of anchors give the cross bands (horizontal).
- **`?waterGlow=on`'s crest line** is negligible at midday: at most 33 levels, on 0.1 % of the image.
  - At sunset it draws a thin bright line along a sharpening crest. That line is narrower than the 1 m mesh resolves.

**Correction (phase 0's first sheet).** The first phase-0 sheet was shot under the menu's sunset sun, not midday, because `lookStills.start()` ignored its `time`. Under that sun, the glow looked like "the light". The table above is the reshoot at midday. `lookStills` is fixed (below).

**The water-physics advisor's read** names why the game's face draws a patch, not glints:
- **R1, the ripples.** They are added as level slopes, which tilt a face of angle β by only about cos²β along its dip. Their ridges also run up the face: the map spreads about world +x, along the crest.
- **R2, the glitter's spread.** It is a level slope's on any face.
- **R4, the sun's side.** With the sun behind the camera, a facet glints at about 90° − e/2 (66° at e = 48°). With the sun out to sea, it glints at (90° − e)/2, about 21°.

### The switch: `?faceLight=midday`, off by default

`src/scene/water/faceLight.ts`, on the tank's Rich water. The edge band and the barrel-hole fallback take it too, since both are built from the tank's program.

- **Ripples in the face's frame (R1).**
  - **Turned.** The switch reads its own copy of the ripple map's two layers and two flow-map phases, turned a quarter. Its wave vectors run across the crest and its ridges lie along it, as ripples ride a real face.
  - **Grown into the face's frame.** Their slope grows by 1 + s² along the dip and √(1 + s²) across it, for a face of slope s. A ripple therefore tilts a steep face as much as it tilts level water.
  - **Stronger on clean steep water.** On surface slopes 0.1 to 0.3 the ripples are 4× stronger (`FACE_LIGHT.gain`), about 0.1 rms slope per axis on the face. That is inside Cox and Munk's 0.06–0.12 for a light wind. Foam and level water keep today's strength.
- **The glitter's spread in the face's frame (R2).** The ripples' unresolved variance, the glitter's floor and its unresolved slopes all grow by (1 + s²)² along the dip and by (1 + s²) across it.
- **No long stripes.** `?faceStreaks=on`'s layer adds no slope to the tank's water, because the turned ripples now do its job (relief on a steep face).
  - It still adds its unresolved variance (`withoutStreakSlopes`). That is the blur its lines stand for on far faces.
  - Leaving the whole layer out (the first build) cost 0.7–1.3 ms at his pulled-back camera. The cost came from the sharper sky reflection on the far faces, not from the switch's own term (see Frame rate).
  - Keeping the blur changes the riding camera by more than 4 levels on 0.93 % of pixels (at most 42) against leaving the layer out, and the side view on 0.06 %.
  - The swept barrel keeps its own streaks. With faceLight off, faceStreaks is as it is today.
- **No crest line.** `?waterGlow=on`'s sun lobe is eased in over the first 0.35 m of the sun's path into the crest. With faceLight off, waterGlow is as it is today.
- **No pulse.**
  - Phase B is read at round G9's unrelated offset.
  - The phases' sum is held near constant contrast: 0.8 of G9's `ripplePhaseKeep` factor (see the flicker test).
  - `?rippleKeep` does not change it.
- **Drawing only.**
  - The heights and everything the rider meets are untouched.
  - It travels in the sea's config (`SurfZoneConfig.faceLight`), and online rooms pin it absent (`src/main.ts`).
- **Its uniform lives in the water's base uniform set.** A program the cache brings back therefore finds it. See the bug note below.

**The values** (`FACE_LIGHT`):
- gain 4, set by eye against his photo ([sheet 2](sheets/sheet-2-gain-ride.jpg): today, then gains 1, 2.5, 4 and 6. It was drawn before the phases' keep factor, so its last tile, with `&rippleKeep=on`, is the nearest to what ships);
- the steep band 0.1–0.3;
- the rim 0.35 m;
- keep 0.8, measured.

### The sun: today's (his choice) [M]

**The preview** at the phase-0 moment ([sheet 1](sheets/sheet-1-sun-preview.jpg)). The sun was set in every arm; top row side view, bottom row riding camera.
- **(a) Today.**
- **(b) faceLight with today's sun.** The patch becomes separate glints in rows along the crest. The long stripes are gone. Against (a), 44.9 % of pixels change by more than 4 levels on the riding camera.
- **(c) faceLight with the sun on the shore side** (48°, azimuth 165°). The sky photo is turned with it. The face turns a pale, sunlit turquoise with no glints, and the whole sea goes pale.
- **(d) faceLight with a 75° sun on the shore side.** As (c). This one was a preview only: the sky stayed the 48° photo.

**Why (c) and (d) lose the glints:** the game's forming faces are 22–27°. That suits (90° − e)/2 for a sun out to sea, but is far from the 52–66° facets a sun behind the camera needs. His photo's face is hollow and steep, which is why its glints come from a sun on the camera's side.

**`?middaySun=shore`** was built as its own switch: the midday azimuth turned to 165° for solo starts, with the sky photo turned by the game's `applySun`. It was checked through the game's own start. **He declined it at about 18:10 UTC ("Keep today's sun"),** so it is not on this branch. Its sheet stays in scratch.

### Flicker: G8's 1 Hz test [M]

**The method:**
- On a held frame the ripple field repeats every 2 s (`RIPPLE_PERIOD`).
- One frame's sweep therefore mixes the pulse with that frame's sampling of a few hundred glint pixels. Single frames swing 2–9 points whatever the switch, today included.
- The probe ([g15-pulse-probe.js.txt](g15-pulse-probe.js.txt), after [g15-prep-probe.js.txt](g15-prep-probe.js.txt)) instead sweeps 16 faces along the crest, x = 78 to 153 m in 5 m steps, faces of 18–24°.
- On each it steps the water's clock over 2 s in 1/30 s steps, on the riding camera at 640×360.
- It counts the glint pixels (all channels above 235), normalises each sweep by its mean, and averages the sweeps step by step.
- What survives is the pulse locked to the ripple clock. The 1 Hz amplitude is in points of the glint.

| Arm | Glint share | 1 Hz pulse, locked |
| --- | --- | --- |
| today | 1.63 % | 0.35 |
| today + `&rippleKeep=on` | 1.64 % | 0.46 |
| faceLight, phases summed linearly | — | 11.8 (8 faces) |
| faceLight, G9's full factor | 0.75 % | 2.17 (mid-cycle 6 points low) |
| faceLight, 1.5× the factor | 0.68 % | 9.1 |
| faceLight, 0.7 of the factor | 0.81 % | 1.9 (mid-cycle 3.6 high) |
| faceLight, 0.8 of the factor, streak layer left out (first build) | 0.79 % | 0.55 |
| faceLight + `&rippleKeep=on` (first build) | 0.79 % | 0.55 (the same: faceLight's read is its own) |
| **faceLight, 0.8 of the factor, streaks' blur kept (shipped)** | **0.69 %** | **0.12** |

- **G9's full constant-contrast factor over-corrects the glints.** The ripple map's slopes are peaky. The mixed sum of two copies is closer to Gaussian, so at constant rms it has fewer extreme slopes, and the glints thin out at mid-cycle. Below the full factor the mixed sum's glints thin less. 0.8 nulls the pulse.
- **Shipped: 0.12 points, under G8's 0.5 line.** The first build's 0.55 was at the measurement's floor (today 0.35, today with rippleKeep 0.46). Keeping the streaks' blur took it down; that blur's own pulse is linear in the phases and partly offsets the glints'.
- **The 0.5 line is G8's, measured differently.** G8 took the share of the glint the streaks removed, on four held frames. This is the glint pixels' own count, phase-locked over 16 faces. Both are in points of the glint; this one averages out the sampling that makes single frames swing 2–9 points.
- **faceLight does not need `&rippleKeep=on`.**
- **On the side view** the glints cover under 0.1 % of the frame, too few for this test. Today reads 36 points there, faceLight 2.9.

**The motion strip** ([sheet 5](sheets/sheet-5-motion-strip.jpg)): the sea run on 0.1 s per frame for 0.9 s, from a fixed camera at the face. Today's patch is on top, faceLight below. The glints move with the water and keep their rows. No frame pops.

### The other times and spots [M]

**The sheets** (1–5) were drawn with the first build, which left the streaks' layer out. The shipped build keeps its blur, and differs from them on 0.93 % of the riding camera's pixels by more than 4 levels (at most 42), and on 0.06 % of the side view's.

- **Dawn, midday and sunset** ([riding camera](sheets/sheet-3-times-ride.jpg), [side](sheets/sheet-3-times-side.jpg)): today on top, faceLight below, the sun set to each time's.
  - At dawn and sunset faceLight swaps faceStreaks' long stripes for ripples along the crest, with a few low-sun glints near the crest at sunset.
  - Nothing breaks.
- **Beach and Point** ([sheet 4](sheets/sheet-4-spots.jpg)): big swell at midday after 40 s, at the steepest face in view (Point's face 31°). faceLight draws glints in rows on the face and the ripples on the flats, and nothing breaks.

### Switch off: byte for byte [M]

- **The digest:** [g15-digest.test.ts.txt](g15-digest.test.ts.txt) hashes the cache key and both shaders of 192 programs: the tank, the band and the far ocean, over 64 settings.
  - every look switch off, and all on;
  - `?mapEdge`, `?rippleKeep`, `?barEdge` and `?farWater` each off and on;
  - Classic and Rich.

  One sha256 covers them all. It is the same on this branch with faceLight off and on d8f5142d: `b757f7cd…278d4b78`. It is unchanged after `?middaySun` was taken out, and after the streaks' blur was kept.
- **`faceLight.test.ts`** (4 tests):
  - the switch, its config and the room pin;
  - the felt water never reads it;
  - its two rewrites, and its refusals.
  - **Off:** the tank's and the band's programs and keys are today's whatever the switch has been, and its uniform is the water's own. This holds in both looks, with mapEdge, the glow, faceStreaks, rippleKeep, barEdge and farWater on and off.
  - **On:** only the Rich fragment changes. Taking out the switch's own text gives today's program, with faceStreaks on or off; the streaks' return made no slope is part of that text. The far ocean is unchanged.
- **The runs, each file alone under `nice -n 10`:**
  - `faceLight` 4/4;
  - `barEdge` 4/4, `farWater` 8/8, `WaterSurface` 24/24, `PhysicalMode` 130/130;
  - `rippleKeep` 9/9, `faceStreaks` 3/3, `waterGlow` 5/5, `lookSwitches` 6/6;
  - `tsc` clean.

### `lookStills.start()` applies its time's sun

- It now calls the game's sun hook with `TIMES[time]` (midday unless named), as G13b's driver did.
- It then checks that the water's and the far ocean's `waterSunDirection` agree, and that its azimuth is the time's to within 2°. Otherwise it throws.
- Before this, its stills kept the page's first sun (the menu's sunset) whatever `time` said.

**The switch-off digests are unaffected.** This is a dev page that only sets the sun uniform's value through the existing hook. No program text or cache key reads it (digest above).

### A bug in today's default (reported, not changed here)

- **The mechanism.** three.js keeps the uniforms of a material's last compile: `WebGLRenderer.getProgram` sets `materialProperties.uniforms` only when a new program compiles. When a cached program comes back, it takes the uniforms object the material last compiled with.
- **Who it affects.** Switches that add uniforms in `onBeforeCompile` only while on: `waterGlow`'s `faceGlowUniforms`, `bedDetail`, `bedFade`, `?farWater`, the see-through set, and `SpotSeabed`.
- **What it does.** Their programs come back without those uniforms bound after another variant compiled. Solo with the switch on, then a room (off), then solo again would draw those terms with unset uniforms.
- faceLight avoids it by keeping its uniform in the water's base set.
- His answer (about 18:10 UTC): fix it, as its own round (`claude/uniform-keep`).

### Frame rate [M]

**The setup:**
- This branch, built with `vite build` and served by `vite preview` on 5251, with Chrome on CDP 9431.
- AC power, the display at 120 Hz (frame interval 8.3 ms), the game capped at 60 fps.
- The shared GPU-timing lock was held from 19:22 UTC. Nobody was connected to 5193 before or after any run.
- The machine was loaded: four probe processes from another round ran at 100 % CPU during the first runs. The load average is given with each run.

#### Held sea ([g15-held.mjs](g15-held.mjs) with [g15-face-probe.js.txt](g15-face-probe.js.txt), G13b's method)

**The setup:**
- The `lookStills` page at his address plus `&barEdge=soft&frameCap=lock`, the GPU sea held at 298.4 s, the midday sun.
- Arms off and `faceLight`, interleaved ABBA over 8 rounds of 12 frames.
- Sizes: High 2611×1422 and Ultra 3264×1778.
- Ms per frame, p50; "costs" is faceLight minus off.

| Preset | Camera | Glow post | Off | faceLight, shipped | Costs | First build (layer left out) costs |
| --- | --- | --- | --- | --- | --- | --- |
| High | his 23:24 | off | 11.36 | 11.48 | **+0.12** | +0.83 |
| High | his 23:24 | 2× | 12.03 | 12.32 | **+0.29** | +0.82 |
| High | ride | off | 7.62 | 7.70 | +0.08 | +0.13 |
| High | ride | 2× | 7.95 | 8.05 | +0.10 | +0.07 |
| High | face | off | 8.84 | 8.91 | +0.07 | +0.07 |
| High | face | 2× | 9.25 | 9.45 | +0.20 | +0.08 |
| Ultra | his 23:24 | off | 13.91 | 14.02 | **+0.11** | +1.28 |
| Ultra | his 23:24 | 2× | 15.91 | 16.03 | **+0.13** | +1.00 |
| Ultra | ride | off | 10.34 | 10.40 | +0.06 | +0.19 |
| Ultra | ride | 2× | 11.27 | 11.35 | +0.08 | +0.17 |
| Ultra | face | off | 12.23 | 12.33 | +0.11 | +0.23 |
| Ultra | face | 2× | 12.91 | 13.03 | +0.13 | +0.23 |

**The runs:**
- Shipped: 19:55:55–19:56:48 UTC, load 3.9 then 3.0.
- First build: 19:22:27–19:23:27 UTC, load 6.7 then 10.3.
- The face camera found a 20.6° face at (138, −87).

**The first build's extra cost at his camera was the streaks' layer, not the new term.** On the dev page, held at High, his camera:
- off 11.32 ms;
- `faceStreaks` off alone (no faceLight) 12.06;
- faceLight with the layer left out 12.14;
- faceLight with the streaks' blur kept 11.46.

The other experiment variants, all with the layer left out, cost 11.86–12.08: without the face frame, without the rim, with the plain ripple read, unturned. Without the streaks' unresolved variance the far faces are sharper, and the sky reflection's blur (`skyReflection.ts`, σ from `waterRippleVariance`) reads them at a finer level.

**Per-pass GPU timer queries are not used.** G13 found them reading 10–40 ms for passes that change the frame by 1–2 ms on this GPU. The held sample ends with a 1-pixel read, so it is the GPU's time per frame.

#### Live (his address with `&barEdge=soft&frameCap=lock`, off against `&faceLight=midday`; [g15-fps.mjs](g15-fps.mjs))

**The setup:** G13b's flow at medium swell: the ride camera (Surf, Canyon), then his pulled-back camera (Wave Lab at G13's fit of his 23:24 frame). Glow post off and on, 10 s samples, two rounds ABBA, 1512×982 window. Raw data is in [timing/](timing/).

**High** (`live-high.json`, 19:56–20:05 UTC, load 2.9–5.1). All 16 samples drew 60 fps at 2611×1428 with the sea at 0.992–1.008, and the guard never stepped. Frame-gap p95 was 17.4–18.1 ms, with no gap over 25 ms.

| High | Off, fps / sea | faceLight, fps / sea |
| --- | --- | --- |
| ride, glow off | 60 / 1.000, 60 / 1.003 | 60 / 1.000, 60 / 1.000 |
| ride, glow on | 60 / 1.002, 60 / 1.004 | 60 / 1.008, 60 / 1.007 |
| his, glow off | 60 / 1.000, 60 / 1.000 | 60 / 1.000, 60 / 1.000 |
| his, glow on | 60 / 0.998, 60 / 1.000 | 60 / 1.000, 60 / 0.992 |

**Ultra** (`live-ultra.json`, 20:05–20:14 UTC, and `live-ultra-arms-flipped.json`, 20:14–20:23 UTC, with the arms' order reversed; load 2.5–8.0):
- **With the sea guard at 0.85** (2774×1517), every sample of both arms drew 59.9–60 fps with the sea at 0.969–1.007.
- **His camera at Ultra's full 3263×1785, before the guard had stepped, is slow in both arms:**

  | Run | Arm | Glow off: fps / sea / long gaps | Glow on: fps / sea / long gaps |
  | --- | --- | --- | --- |
  | `live-ultra` | faceLight | 59.2 / 0.367 / 6 | 56.9 / 0.336 / 17 |
  | `live-ultra-arms-flipped` | off | 59.6 / 0.359 / 3 | 58.5 / 0.353 / 12 |

  - **This is today's Ultra at his pulled-back camera, not the switch.** Off and faceLight fall alike.
  - In each run, the arm that met his camera first at full size drew it slow. The other arm's guard had already stepped on its ride camera with the glow on, and drew it at 60 fps with the sea at 1.0.
  - The same happened in the first build's run: faceLight 54.9 / 0.28 and 53.9 / 0.28 there, the off arm already stepped.
- **The guard steps to 0.85 on the ride camera with the glow on, but not at his camera:** the sea falls to 0.34–0.37 for the whole 10 s sample without a step. That is worth a look in its own round; it predates this switch.

**First build** (the streaks' layer left out; `live-first-build-*.json`, 19:23–19:41 UTC, load 2.9–10.3): High held 60 fps in every sample (one off sample at the sea 0.91 under load 8). Ultra as above.

**In short:**
- The switch costs 0.06–0.29 ms per frame held. High holds 60 fps with the sea at full rate in every sample.
- At Ultra, his pulled-back camera at full size is today's limit, the same in both arms.
- No number here is close enough to the line to need a re-time, except the Ultra full-size samples, which are slow in both arms.

### What is left

- His eye on the switch, at his address plus `&faceLight=midday`.
- **Not done:**
  - **R3** (High-only light through the upper face): not built.
  - **R5** (the trough-to-lip colour): left. The photo's turquoise-to-green comes with a steep, thin, sunlit lip the game's 22–27° faces do not have.

## Coordinator's review, Claude Opus 5.5 (2026-12-12, about 20:28 UTC, signed)

**Verdict: passes. At his word of about 19:20 UTC ("Yes, if it passes"), it goes into his ride build, and `&faceLight=midday` is added to his address.** His conditions were 60 fps on High and Ultra, and no flicker by G8's 1 Hz line.

- **The look.** `sheet-3-times-ride` shows today's vertical glint stripes on the forming face replaced by ripples along the crest, with one sun patch. That is what his photo shows and what he asked for.
  - The sheet was drawn before 24c2ddd5. That commit kept the streaks' blur and changes the riding camera by more than 4 levels on 0.93 % of pixels.
- **Flicker.** The 1 Hz pulse is 0.12 points. On the same phase-locked count over 16 faces, today reads 0.35.
  - The builder's method differs from G8's four held frames, which swing 2–9 points whatever the switch. So the comparison that holds is against today on one instrument, and the switch pulses less than today.
- **Frame rate.**
  - High: 60 fps in all 16 live samples, sea 0.99–1.01.
  - Ultra with the guard stepped to 0.85: 59.9–60 fps.
  - The switch's held cost is 0.06–0.29 ms.
  - Ultra at his pulled-back camera at full size is slow in both arms alike (sea 0.34–0.37 with, 0.35–0.36 without). That is today's limit, not this switch's, and it is reported to him as its own question.
- **Switch off.** The 192-program digest equals d8f5142d's. The room pins the switch absent (`main.ts`). The `SurfZoneConfig` field is read by nothing, so the felt water is untouched.
- **Merging with uniform-keep:** one conflict, at the tank's cache-key line. Keep this branch's key line, with uniform-keep's two lines before it.
