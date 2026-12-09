# Round G6: the surfer's hands through the water

*Builder: Claude (Opus 5.5), wave track, 2026-12-09, from the [brief](BRIEF.md). Branch `claude/water-look`. Tags: [M]
measured, [I] inferred.*

## For Vicente

- **One new switch: `?seeThrough=on`.** It is off unless you add it to the address, and always off online. It works at
  every setting, Low included. [M]
- **What it does.** The parts of the surfer and the board under the water now show through it. [M, sheets 1–5]
  - The paddling arm, the legs while lying or sitting, the board's bottom, and the whole body after a fall.
  - They fade with depth: clear just under the surface, blue-green by about half a metre, a dark shadow at a metre.
  - Foam stays on top. Under the foam's lace the body shows only between the strands (sheet 4).
  - From the low side camera they are faint, because the surface mirrors the sky there. That is right. [I]
- **The water itself stays as it is.** Only the surfer and the board are drawn through it.
- **The fade is measured, not guessed.** A grey card at 0.1, 0.3, 0.6, 1 and 2 m is drawn within 0.003 of the
  colour the physics predicts at each depth. [M, table below]
- **Two things are your call** (sheet 6, details below):
  1. how bright a part right under the surface looks (0.55 is the physics; 1 is brighter);
  2. how fast it fades (the physics' c fades it fast; the slower 1.5·K keeps it visible longer).
- **The cost:** 60 fps at every preset with it on, the sea at real time; about +0.7 ms of GPU at Ultra (see "Frame rate" below).
- **Where to look:** `/?canyonWaves=true&barBreak=vb&seeThrough=on`. Paddle out, sit in the lineup, then fall.
  Whether the switch becomes the default is your call.

## How it is built

`src/scene/water/seeThrough.ts` (with `seeThrough.test.ts`), wired in `WaterSurface.ts` and `main.ts`. [M: the code]

1. **A rider layer.** Each frame, with the switch on, the rider and the board are drawn again into a small target: half
   the canvas's width and height (a quarter of its pixels), half-float colour plus a depth texture. It is drawn with
   the layer's own material, swapped in for the draw and back (the same albedo, map, outfit colours and skinning).
   - The rider's own body hides its own parts by the layer's depth test. Parts above the water write depth but no
     colour, so they hide what is behind them and add nothing.
   - The layer and its pass are made the first time the switch is on. Off, nothing is made and nothing runs.
2. **The bend, in the layer's vertex shader.** Each submerged vertex is raised along the surface's normal from its depth
   d to d′ = d · cos θᵢ / √(n² − sin² θᵢ), with θᵢ from the camera to the true vertex, then once more from the camera to
   the raised one. d′ → 0 at the waterline. The surface and its slope are the water's own Catmull-Rom heights
   (`waterCubic`), read from the water's textures.
3. **The path,** s = d / cos θₜ, also in the vertex shader (not from the depth buffer).
4. **The light on the submerged parts (version 1).** The layer's colour is the albedo times the light under the water,
   as a share of the light on the water's surface (the water's program then lights it as it lights its body):
   - the refracted sun, dimmed by e^(−K·z / cos θ_sun,water), on the sun's share of the surface's light;
   - the sky from above only, dimmed by e^(−K·z), with the water's own R∞ from below, on the rest. Undersides and fins
     fall dark.
   - The sun's share is the photographed sky's measured sun and sky (`skies.json`, as G4's caustics read them): 0.65 at
     the 48° sky, 0.13 at the 6° sky. Before the photo loads, the painted sky's lights.
5. **The composite, inside the water's program.** Where the water mixes its body colour (`waterBody * waterBodyGain`),
   before the plume, the foam and the sky's reflection:
   `body → mix( body, T · k · L_obj + (1 − T) · R∞ · gain, cover )`, T = e^(−(c + 15·air)·s) per channel.
   - L∞ = R∞ × the body gain: the image fades toward the deep-water colour, not toward the drawn pixel.
   - The foam, the plume, the glitter and the Fresnel are applied after, by the program as before.
   - Rich reads the plume's air (`vWaterAir`); Classic (the Low preset) has none.
   - The four layer texels around the pixel are weighed as a bilinear filter that skips empty ones.
   - A depth check: a layer point more than 0.3 m in front of the water's pixel is not under it (skipped). If the water
     in view is a nearer surface (a crest in front), the path is the longer one, n × the distance, less 0.3 m.
6. **The two owner decisions** are one shared uniform (`waterSeeThroughKnobs`: x the factor k, y 0 for c or 1 for
   1.5·K), the physics the default. There is no URL switch for them; a dev page sets them
   (`breaklineSeeThrough.uniforms.waterSeeThroughKnobs.value`).

The edge band (the tank's water past its open sides) shares the program, so it takes the same mix. The far ocean, the
spilling curl, the swept barrel and the lip sheets do not. [M: the compiled programs]

**A finding on the way** [M]: three.js keeps, per material, the uniforms of the program it compiled last. When a
program comes back from its cache (the switch on, then off, then on again in one page), it binds the last map, which
had none of the switch's uniforms. G6 avoids it by putting the layer's uniforms in the water's shared map. G1's
`waterGlow` and G3's `bedDetail` add their uniforms only when on, so they can hit the same thing in a dev page that
compiles "on" before "off". [I: not tried] The game itself never toggles them.

## Rule 1: the bytes [M]

G1's byte probe (`docs/research/thrown-lip/bytes-probe.ts`), bundled from `802d8923`, one process at a time, each sea
40 s, with the switch off and with `&seeThrough=on` added to the probe's search. The surfer track's benches ran beside
it (load 8–12); the probe is deterministic.

| Sea | Probe arguments | Off | On | G1's hash |
| --- | --- | --- | --- | --- |
| Canyon B `vb` | `--spot canyon --search "?canyonWaves=true&barBreak=vb"` | fbbfd48656032a5e | fbbfd48656032a5e | fbbfd48656032a5e |
| Canyon C | `--spot canyon` | 95ca223f8a7388cb | 95ca223f8a7388cb | 95ca223f8a7388cb |
| Pool ref | `--spot pool --search "?poolSize=ref&tubeForm=early"` | d924eb07c66a1e86 | d924eb07c66a1e86 | d924eb07c66a1e86 |
| Pool Thrown lip | `--spot pool --waves thrown --swell big` | 293bc508b7107f75 | 293bc508b7107f75 | 293bc508b7107f75 |
| Pool training | `--spot pool --waves training --swell medium` | 05b08eae0bf4139d | 05b08eae0bf4139d | 05b08eae0bf4139d |

All ten runs equal G1's table. The probe runs the simulation, not the drawing; the stills check the drawing.

## The depth ladder [M]

A dev-only ladder (`breaklineSeeThrough.setLadder(x, z)`): five grey cards (albedo 0.5, facing up) held at 0.1, 0.3,
0.6, 1 and 2 m under the local surface, drawn into the layer only. The water's program was then drawn into a float
target with its mixed colour written out, unlit (`waterSeeThroughDebug`), and read at each card. The prediction is the
module's CPU functions (`bendPoint`, `submergedLight`, `seeThroughComposite`) for the same camera, sun and optics.

Canyon B, Big, `vb`, GPU tier, sea 581.15 s, the 48° sky (the sun's share 0.648), the behind camera (6.5 m back, 2.6 m
up); albedo-space colour, R / G / B. L∞ (the deep water) is 0.060 / 0.198 / 0.330.

| Depth | Angle below horizontal | Path s (m) | Predicted | Drawn |
| --- | --- | --- | --- | --- |
| 0.1 m | 17.1° | 0.143 | 0.2238 / 0.2579 / 0.2780 | 0.2230 / 0.2576 / 0.2781 |
| 0.3 m | 19.2° | 0.425 | 0.1583 / 0.2372 / 0.2883 | 0.1571 / 0.2367 / 0.2886 |
| 0.6 m | 19.6° | 0.848 | 0.1054 / 0.2183 / 0.3004 | 0.1042 / 0.2178 / 0.3008 |
| 1 m | 20.2° | 1.408 | 0.0761 / 0.2060 / 0.3114 | 0.0754 / 0.2057 / 0.3120 |
| 2 m | 22.8° | 2.769 | 0.0613 / 0.1983 / 0.3242 | 0.0612 / 0.1982 / 0.3245 |

- Every drawn value is within 0.0013 of its prediction. The 0.1 m row is from the first placement (2.4 m to the
  rider's side); in the second it shared its texels with the rider's own parts at the same path, so it was read from
  the first.
- The same cards with k = 1, and with 1.5·K, are in `ladder.json`; they agree within 0.0025.
- The unit tests check the advisor's numbers: at 22°, T = 0.56 / 0.63 / 0.64 at 0.3 m, 0.31 / 0.40 / 0.41 at 0.6 m and
  0.14 / 0.21 / 0.23 at 1 m; the apparent depth 0.14 / 0.28 / 0.39 / 0.49 / 0.63 / 0.75 of the true one at 7 / 15 / 22
  / 30 / 45 / 90°; and the bend within 5 mm of the exact refraction for a camera 2.6 m up at 2.6–14 m, d ≤ 1 m.
- Sheet 7 shows the ladder: the cards read as dark grey shapes against the bright shallow water, as the advisor's
  "fade toward L∞, not the drawn pixel" says they should. [I]

## The contact sheets [M]

All at the Canyon (B, Big, `vb`, GPU tier, the 48° sky, sun azimuth 20°), sea 581–600 s, 1280 × 720, off and on at the
same sea time and camera, from `src/dev/lookStills.ts` (`?inpage&lookStills`, which now takes the rider's input). The
behind camera is 6.5 m behind the board and 2.6 m over the water; the side camera 6.5 m to the side and 0.85 m up.

| Sheet | What it shows |
| --- | --- |
| [1](sheets/sheet-1-paddle.jpg) | Paddling (a swell over the rider): the reaching arm and hand, the legs and the board under the water; the side camera's view at a low angle. |
| [2](sheets/sheet-2-sit-catch.jpg) | Sitting in the lineup (the legs hanging under the board); lying at the take-off (the legs); the take-off from the side. |
| [3](sheets/sheet-3-stand-fall.jpg) | Standing just after the pop-up (the legs below the board's spray); the fall; the board and body under the water after it. |
| [4](sheets/sheet-4-foam.jpg) | The body under the foam's lace: it shows only between the strands. |
| [5](sheets/sheet-5-six-switches.jpg) | The same frames with the six look switches on, without and with `?seeThrough=on`. |
| [6](sheets/sheet-6-owner-decisions.jpg) | The owner decisions on one frame: off; k 0.55 with c (the default); k 1 with c; k 0.55 with 1.5·K; k 1 with 1.5·K. |
| [7](sheets/sheet-7-ladder.jpg) | The depth ladder, off and on. |

The stills' Δ against off: 0.1–0.6 of 255 on average, over 0.2–0.9 % of the pixels (the rider's area). The side
camera's 0.03–0.11.

## The two owner decisions

Sheet 6, the body and the board 1–3 s after the fall:

- **0.55 against 1** (the water-to-air factor t/n²). At 1 the submerged parts are about 1.8 times as bright just under the
  surface. On the black suit the difference is small; on skin and the white board it is plain. The water around
  already carries a readability gain of 4, so 0.55 can read dark beside it. [M: the ladder; I: the reading]
- **c against 1.5·K** (how fast the image fades on the way up). With 1.5·K the image fades 6–9 times more slowly in green and blue
  (2.3 times in red): the body stays a crisp dark shape at 1–2 m, where with c it melts into the water's colour. The advisor found
  nothing measured for a hand-sized object; c is what the physics says for one. [M: the ladder; I: the reading]

## Frame rate (rule 16)

Measured on the M4 Pro on Wednesday 9 December 2026, 18:07–18:33 UTC, with `npm run benchmark:presets` against the
production build of `802d8923` on port 4179: `--presets=low,medium,high,ultra --spots=Canyon --swell=Big
--rideSeconds=15 --width=1512 --height=982`, at `?canyonWaves=true&barBreak=vb`, with `&seeThrough=on` added for the
"on" runs. The runs alternate off, on, off, on. The rider idles in the lineup, lying on the board, so his arms, legs and
the board's underside are in the water and the layer draws every frame. No other game process of mine ran during them. [M]

**The Canyon ride** (Big, `vb`):

| Preset | Canvas (device px) | See-through | Run | Load at the run's start | FPS | Frame time p95 / p99 (ms) | GPU ms, median / p95 | Sea speed |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: |
| Low | 1119 × 612 | off | 1 | 11.8 | 60.0 | 17.5 / 17.6 | 4.14 / 5.49 | 1.00 |
| Low | 1119 × 612 | on | 1 | 9.0 | 60.0 | 17.5 / 24.8 | 4.30 / 5.38 | 1.00 |
| Low | 1119 × 612 | off | 2 | 7.2 | 60.0 | 17.3 / 21.6 | 4.85 / 5.75 | 1.00 |
| Low | 1119 × 612 | on | 2 | 6.4 | 60.0 | 17.5 / 17.6 | 4.49 / 5.11 | 1.00 |
| Medium | 1492 × 816 | off | 1 | 11.8 | 59.9 | 17.6 / 17.7 | 4.73 / 6.96 | 0.99 |
| Medium | 1492 × 816 | on | 1 | 9.0 | 60.0 | 17.3 / 22.0 | 5.37 / 8.92 | 1.00 |
| Medium | 1492 × 816 | off | 2 | 7.2 | 60.0 | 17.4 / 17.6 | 6.19 / 9.17 | 1.00 |
| Medium | 1492 × 816 | on | 2 | 6.4 | 60.0 | 17.0 / 17.5 | 5.22 / 5.61 | 1.00 |
| High | 2611 × 1428 | off | 1 | 11.8 | 60.0 | 17.4 / 17.6 | 6.89 / 9.49 | 1.00 |
| High | 2611 × 1428 | on | 1 | 9.0 | 60.1 | 17.4 / 22.0 | 7.06 / 9.59 | 1.00 |
| High | 2611 × 1428 | off | 2 | 7.2 | 60.0 | 17.6 / 17.7 | 6.60 / 8.51 | 1.00 |
| High | 2611 × 1428 | on | 2 | 6.4 | 60.0 | 17.6 / 17.7 | 7.00 / 7.59 | 1.00 |
| Ultra | 3263 × 1785 | off | 1 | 11.8 | 60.0 | 17.3 / 17.5 | 9.07 / 9.60 | 0.99 |
| Ultra | 3263 × 1785 | on | 1 | 9.0 | 60.0 | 17.7 / 18.1 | 9.30 / 9.74 | 1.00 |
| Ultra | 3263 × 1785 | off | 2 | 7.2 | 60.0 | 17.5 / 17.7 | 8.64 / 9.05 | 1.00 |
| Ultra | 3263 × 1785 | on | 2 | 6.4 | 60.0 | 17.6 / 17.7 | 9.74 / 10.12 | 1.00 |

The loads are the one-minute averages at each run's start; at the end of the last run it was 6.5. [M]

- **Every preset holds 60 fps with the switch on, and the sea runs at real time** (0.99–1.00) in all sixteen rows. [M]
- **The cost.** Averaged over the two pairs, the GPU median moves by −0.1 ms at Low, −0.2 ms at Medium, +0.3 ms at
  High and +0.7 ms at Ultra (+0.2 and +1.1 ms in the two pairs). Below Ultra the change is inside the run-to-run
  spread: the same switch-off setting moved by 0.7 ms at Low and 1.5 ms at Medium between runs 1 and 2. At Ultra the
  layer is the extra draws (70 against 47 counted) plus one half-size target; the highest GPU p95 is 10.1 ms. [M; I: that
  the Ultra cost is the layer's draws and its fill]
- **Beside G5's run 2** (all six look switches on, load 4.4): Ultra 9.72 / 10.57 ms there, 9.74 / 10.12 ms here with
  only the see-through on. The two were not measured together. [M: both tables; I: the comparison]
- **The menus and the Wave Lab** ran at 60 fps in every run (the pause menu at its own 2 fps, as before). The Wave Lab has
  no rider, so the switch changes nothing there; its sea ran at 0.98–1.00 except in the first run's Ultra (0.71, GPU p95
  31 ms, switch off, load about 9–12). [M; I: that the 0.71 is the load, since the same row read 1.00 in the next three
  runs]
- **Not measured:** the see-through with all six other look switches on together, and the M1. [M]

The raw files are in `fps/runs/presets-{off,on}-r{1,2}.json`. [M]

## Tests [M]

- `npx tsc --noEmit -p tsconfig.json` and `-p server/tsconfig.json`: clean.
- `npx vitest run src/scene/ src/dev/ src/game/PhysicalMode`: 118 files, 1167 passed, 2 expected failures.
- `seeThrough.test.ts`: the path, the bend, the composite and the light against `waterOptics.ts` and the advisor's
  numbers; the switch read only from `?seeThrough=on`, absent by default and pinned off online; the tank's water
  (Rich and Classic, with and without the spilling roller) unchanged in text and key with the switch off, even with a
  layer given, and mixed in before the plume with it on.
- `lookSwitches.test.ts`: the seventh switch in the room's pins and the state; with no layer given, no program changes.

## Not done, or not verified

- **No dense whitewater shot.** The body under the foam's lace is shot (sheet 4); a fresh white-water bore rolling over
  the rider is not. The program mixes the layer before the foam cover, so fresh foam covers it as it covers the bed.
  [I]
- **Standing on the face: the fins and the buried rail are barely in view** from the behind camera; the frame after the
  pop-up shows the legs below the spray.
- **The layer is half size,** so a thin part's edge shows a stair-step of about 2 pixels (sheet 1, the side camera).
  A full-size layer would cost about 4 times the layer's pixels. [I]
- **The sky's light on the submerged parts** comes from the photographed sky's measured share. The environment map's
  own light on the water is not counted apart. [I]
- **The tube, a lip over the rider, and the view from below** were not shot. The far ocean, the spilling curl and the
  swept barrel do not draw the layer.
- **Other surfers online:** the switch is pinned off there.
- **Caustics on the body and ripple wobble** are version 2.

## The coordinator's check

*Claude (coordinator, wave track), about 18:39 UTC, 2026-12-09, on `57c28bb2`. The builder's text above is kept as
written. Tags: [M] checked by the coordinator, [I] the coordinator's reading.*

- **Accepted behind `?seeThrough=on`:** off by default, and pinned off online (`seeThrough: undefined` in the room's
  overrides) [M]. It does what he asked: the paddling arm, the legs, the board and the fallen body show through the
  water, they fade with depth, and the foam stays on top (sheets 1–4) [M: the sheets]. Whether it becomes the default
  is his call.
- **Drawing only, checked:**
  - The switch is read in the render path of `src/main.ts`, in the water's program patch in `WaterSurface.ts`, and in
    `seeThrough.ts` [M: a search of `src/`].
  - The solver and the rider never read it. `SurfZoneConfig.seeThrough` is only typed, and `PhysicalMode.ts` changed a
    comment only [M: the diff].
  - So rule 1 holds by construction, as the builder's ten probe runs show [M: its table].
- **Tests, re-run here:**
  - `tsc` with both configs is clean [M].
  - `npx vitest run src/scene/ src/dev/ src/game/PhysicalMode`: 118 files pass, with 1167 tests passed and 2
    "expected fail" [M].
  - **Correction to the hand-back:** those two are vitest's expected-fail markers, not failures.
- **Frame rate, recomputed from the four raw runs:**
  - The GPU medians match the table above. Every preset holds 60 fps, with the sea at 0.99–1.00 [M].
  - **Two corrections to the hand-back:**
    - The layer adds 12 draws at every preset: Low 24 → 36, Medium 47 → 59, High and Ultra 59 → 71. The hand-back
      said 70 against 47 [M: `renderedDrawCalls`].
    - The runs' own load averages at their start were 13.0, 10.6, 7.2 and 7.5 [M: `loadAverage`].
  - Against the coordinator's survey just before the round (`../water-look-g5/fps/`, run 2, quieter machine), the
    switch-off rows agree within run-to-run spread [M].
- **The water's gain:** the Rich water's body gain is 4 (`RICH_WATER.bodyGain`), and Classic's is 3
  (`WATER_BODY_GAIN`). The "4" above is right for Rich. The advisor's "3" was Classic's [M].
- **A flaw he will see** [M: sheets 1, 2 and 6]. The half-size layer leaves a stair-step about 2 px wide on the body's
  outline at 1280 × 720.
  - The candidates are a smoother upsample, or a full-size layer at High and Ultra.
  - The layer costs at most about 1 ms at Ultra now, so there is room to try either [I].
- **A finding for the surfer track** [M: sheet 1]. Paddling as a swell passes over the rider, the board and most of
  the body draw under the drawn surface. The opaque water hid this until now. It was passed to the surfer track's
  ocean round as an observation: whether the board rides below the drawn surface, or the drawn surface differs from
  the physics one. Not measured.
  - **Answered, about 18:41 UTC:** it is the physics' float.
    - **The surfer track's own rows:** 3.9k K0, Canyon B Big `vb`, 12,661 prone rows. While paddling, the board's
      bottom sits at +17 / −1 / −14 / −22 / −28 cm from nose to tail against the physics surface, pitched +13° nose-up.
      It follows a passing swell to within a few cm at the middle [M: their rows, relayed].
    - **My code read:** the drawn water's height is the surface the board samples. `PhysicalSurfWater.surfaceAt` is a
      Catmull-Rom over the render nodes, the values the renderer uploads. The Rich water draws that same Catmull-Rom
      (`cubicSurface.ts` imports the physics' own weights) at its 0.5 m patch vertices, and the Classic water
      interpolates the same nodes bilinearly. The FFT chop only shades; it moves no vertex [M: `PhysicalSurfWater.ts`,
      `cubicSurface.ts`, `richWaterGlsl.ts`, `WaterSurface.ts`].
    - So sheet 1 shows the float as the physics has it. The low torso and the nose-up pitch are the surfer track's,
      for its ocean round.
- **A nit:** `src/main.ts` passes `this.water.causticSource as never` to the layer, whose constructor takes a uniform
  map. The cast hides the type; it works because that source carries the water's height uniforms [I].
- **Waiting on Vicente:**
  - his eye on sheets 1–6, and a ride with `?canyonWaves=true&barBreak=vb&seeThrough=on`;
  - the two decisions on sheet 6: 0.55 against 1, and c against 1.5·K.
