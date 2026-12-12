# Round G15: the forming face's light at midday (`?faceLight=midday`)

**His ask (2026-12-12, about 17:20 UTC):** when a wave is forming, close to breaking, its face shows "a light and lines vertical and horizontal on the body of the wave". He would like it to look like his photo, which shows a face at midday.

**His photo** is a frame from someone else's footage. It is kept out of this record; only the scratch sheets show it.
- It shows a glassy, steep, hollow face, turquoise in the trough and lighter and green toward the lip.
- The whole face is covered in small sun glints in rows along the crest.
- It has no long stripes and no single bright patch.

**The branch:** `claude/look-g15` from his ride build d8f5142d.

## G15 builder, Claude Opus 5.5 (2026-12-12, 17:24–18:30 UTC, signed)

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
- **No long stripes.** `?faceStreaks=on`'s layer is left off the tank's water, because the turned ripples now do its job (relief on a steep face). The swept barrel keeps its own streaks. With faceLight off, faceStreaks is as it is today.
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
| **faceLight, 0.8 of the factor (shipped)** | **0.79 %** | **0.55** |
| faceLight + `&rippleKeep=on` | 0.79 % | 0.55 (the same: faceLight's read is its own) |

- **G9's full constant-contrast factor over-corrects the glints.** The ripple map's slopes are peaky. The mixed sum of two copies is closer to Gaussian, so at constant rms it has fewer extreme slopes, and the glints thin out at mid-cycle. Below the full factor the mixed sum's glints thin less. 0.8 nulls the pulse.
- **0.55 points** is at the measurement's floor: today reads 0.35 and today with rippleKeep reads 0.46.
- **faceLight does not need `&rippleKeep=on`.**
- **On the side view** the glints cover under 0.1 % of the frame, too few for this test. Today reads 36 points there, faceLight 2.9.

**The motion strip** ([sheet 5](sheets/sheet-5-motion-strip.jpg)): the sea run on 0.1 s per frame for 0.9 s, from a fixed camera at the face. Today's patch is on top, faceLight below. The glints move with the water and keep their rows. No frame pops.

### The other times and spots [M]

- **Dawn, midday and sunset** ([riding camera](sheets/sheet-3-times-ride.jpg), [side](sheets/sheet-3-times-side.jpg)): today on top, faceLight below, the sun set to each time's.
  - At dawn and sunset faceLight swaps faceStreaks' long stripes for ripples along the crest, with a few low-sun glints near the crest at sunset.
  - Nothing breaks.
- **Beach and Point** ([sheet 4](sheets/sheet-4-spots.jpg)): big swell at midday after 40 s, at the steepest face in view (Point's face 31°). faceLight draws glints in rows on the face and the ripples on the flats, and nothing breaks.

### Switch off: byte for byte [M]

- **The digest:** [g15-digest.test.ts.txt](g15-digest.test.ts.txt) hashes the cache key and both shaders of 192 programs: the tank, the band and the far ocean, over 64 settings.
  - every look switch off, and all on;
  - `?mapEdge`, `?rippleKeep`, `?barEdge` and `?farWater` each off and on;
  - Classic and Rich.

  One sha256 covers them all. It is the same on this branch with faceLight off and on d8f5142d: `b757f7cd…278d4b78`. It is unchanged after `?middaySun` was taken out.
- **`faceLight.test.ts`** (4 tests):
  - the switch, its config and the room pin;
  - the felt water never reads it;
  - its two rewrites, and its refusals.
  - **Off:** the tank's and the band's programs and keys are today's whatever the switch has been, and its uniform is the water's own. This holds in both looks, with mapEdge, the glow, faceStreaks, rippleKeep, barEdge and farWater on and off.
  - **On:** only the Rich fragment changes. Taking out the switch's own text gives today's program; with faceStreaks on, the streak layer is the one thing left out. The far ocean is unchanged.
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

### Frame rate

**Pending.** The Mac was on battery from 18:20 UTC. The tools are ready:
- **[g15-held.mjs](g15-held.mjs) with [g15-face-probe.js.txt](g15-face-probe.js.txt)** (G13b's held method).
  - Arms: off and faceLight, run ABBA.
  - Cameras: his 23:24 camera, the ride camera, and a camera filled by the steepest forming face.
  - Glow post off and 2×, on High and on Ultra ([g15-held-args-high.json](g15-held-args-high.json), [g15-held-args-ultra.json](g15-held-args-ultra.json)).
- **[g15-fps.mjs](g15-fps.mjs)** (G13b's live flow): his address with `&barEdge=soft&frameCap=lock`, off against `&faceLight=midday`.
- **What it changes per pixel:** the tank's fragment program reads the ripple map's 4 taps through the switch's copy in place of `waterRippleSlopeAt` (the same count), adds the face-frame arithmetic, and drops faceStreaks' layer when that switch is on.

### What is left

- Timing, on AC power.
- His eye on the switch, at his address plus `&faceLight=midday`.
- **Not done:**
  - **R3** (High-only light through the upper face): not built.
  - **R5** (the trough-to-lip colour): left. The photo's turquoise-to-green comes with a steep, thin, sunlit lip the game's 22–27° faces do not have.
