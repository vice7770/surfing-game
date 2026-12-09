# Round G6 brief: see the surfer's hands through the water

*The coordinator (Claude, wave track), about 17:35 UTC, 2026-12-09. Branch `claude/water-look` from the commit that
adds this brief, which also adds the preset survey (`docs/research/water-look-g5/fps/README.md`, second part). Vicente
asked for this round and approved its scope, quoted below.*

## His words

- 2026-12-09, shortly before 17:20 UTC: "also i would like to make the water somehow transparent to be able to see the
  surfer hands and then becoming a bit less visible like in the ocean. IS this possible?"
- The coordinator answered with two versions:
  - the small one draws the rider's and the board's parts under the water through it, faded with depth;
  - the big one makes the whole water see-through.
- 2026-12-09, shortly before 17:28 UTC: "yes build the small version after the test".
- Rule 16, 2026-12-09, shortly before 17:04 UTC: "I think for now the usable beach is Canyon so any test should run on
  that, all settings should be 60 fps for the m4. That is the goal, maybe 60 on lower setting for the m1".

So this round builds the small version only. The water itself stays opaque, and the seabed is drawn as today.

## What is there today

- **The water is opaque.** `src/scene/WaterSurface.ts` draws it with a `MeshPhysicalMaterial` and `onBeforeCompile`
  patches. The water shader paints the seabed itself through the water: `waterBedXZ`, `vWaterDepth`, and `waterUnder`
  in `src/scene/water/richWaterGlsl.ts`, which mixes the water body and the plume before the foam cover goes on top.
  Everything else under the surface stays hidden:
  - the paddling hands and forearms;
  - the legs when lying or sitting;
  - the board's bottom and fins;
  - the whole body after a fall.
- **The water's optics are already in the code and tested.** `src/scene/waterOptics.ts` has:
  - the per-spot optics (`SPOT_OPTICS`), where the Canyon has particle scattering b_p = 1 m⁻¹;
  - `beamAttenuation` (c) and `diffuseAttenuation` (K);
  - `transmittance` (Beer–Lambert);
  - `schlickFresnel`, `refractedCosine`, `deepReflectance` and `shallowReflectance`.

  The shader chunks mirror these functions.
- **The Canyon's numbers.**
  - c is 1.393 / 1.109 / 1.062 m⁻¹ (R/G/B). [M: the advisor checked it]
  - The drawn seabed fades with K ≈ 0.41 / 0.13 / 0.08 m⁻¹ over the light's down-and-up path
    (`waterBodyReflectanceLit`), not with c. Forward-scattered light keeps a broad bed's mean colour, but not a small
    object's image.
  - So a hand fades faster than the bed, and that is physically right.
- **The rider and the board.** The rider is `src/scene/character/SkinnedSurfer.ts` (skinned meshes). The board is
  `src/scene/BoardMesh.ts` (`createBoardMesh`).
- **The water's height.** On the CPU, see the `heightAt` callers in `src/scene/waterOptics.ts` and
  `src/scene/SpillingCurlMesh.ts`. On the GPU, the `heightAt` GLSL over `waterGrid` in `src/scene/CausticMap.ts`.
- **The cameras.** The behind camera sits 6.5 m back and 2.6 m up (`src/scene/SpectatorCamera.ts`). It sees the rider
  at about 22° below the horizontal; the side camera sees him at about 7°.
- **The view from below the surface** has its own fog in `src/main.ts` (`FogExp2(UNDERWATER, 0.035)`). G6 does not
  change it.
  - The advisor finds it far clearer than these optics: 99.5 % contrast at 2 m, against 11 % for the Canyon's green c.
  - The advisor also reports that its colour is not the green decided on 2026-09-29.
  - The coordinator lists that as a later item.

## Build

1. **One new switch, `?seeThrough=on`,** built as G1 built its switches.
   - It lives in `src/scene/water/lookSwitches.ts`, with the typed field in `src/wave/SurfZoneSimulation.ts`.
   - It is off by default and pinned off online in `src/main.ts`.
   - With it off, the game draws exactly as today: the water programs' text and cache keys are unchanged, and no extra
     pass runs.
2. **The method: a rider layer, composited inside the water shader.** This is the advisor's recommendation and the
   coordinator's.
   - Each frame, render only the rider and the board into a small target, at quarter resolution if it still looks
     right. The target holds their colour and the in-water path s.
   - With the switch on, the Rich water shader reads that target and mixes it in at `waterUnder`. This happens before
     the plume, the foam cover and the sky's reflection are applied. Foam, plume, glitter and the Fresnel then come
     out right with no extra work: about 2 cm of foam is fully opaque.
   - The rider's own body hides its own parts inside the layer, by its depth test.
   - **The alternative is not to be used without the coordinator's word:** drawing after the water with blending. An
     alpha blend over the finished pixel erases the sky's reflection (about 80 % of it at 15°) and draws the hand over
     the foam.
3. **The fade.** These follow the advisor's consult below, which wins over this brief on the physics.
   - **Transmittance:** T = e^(−c·s) per channel, with c from `beamAttenuation(SPOT_OPTICS[spot])`.
   - **Inside the break,** add the plume term `PLUME_DENSITY`·air (15·air m⁻¹) to c.
   - **The path:** s = d / cos θₜ, from the vertex's depth d = η − y below the local surface, with
     cos θₜ = √(1 − sin²θᵢ / n²).
     - Take s from d in the layer's vertex shader, not from the depth buffer. The depth difference to an unbent point
       overstates s by 1.9× at 22°.
     - If you use the depth buffer, bend first; then s = n × the screen-ray distance to the bent point.
   - **The composite:** out = F·L_refl + (1 − F)·[T·(t/n²)·L_obj + (1 − T)·L∞].
     - L∞ is `waterDeepReflectance` × the body gain × the light the water body gets, so the image fades toward the
       deep-water colour.
     - Do not fade toward the drawn pixel: over the bar the drawn green is 2.6× L∞, which would leave a pale halo.
     - (1 − F) multiplies T. Schlick's F (`schlickFresnel`) is within 0.06 of the exact Fresnel at these angles.
   - **The light on the submerged parts (version 1 if it fits):**
     - the refracted sun, dimmed by e^(−K·z / cos θ_sun,water);
     - top-down ambient only, so undersides and fins fall to about L∞ instead of staying lit.
   - **Two owner decisions, built as provisional constants** with the physical value as the default:
     - **the n² factor, t/n² ≈ 0.55.** The water body already carries a readability gain of 3, so the hand may read
       too dark beside it;
     - **c on the way up, against a slower 1.5·K.** The slower one keeps the hand visible longer; the literature for
       a small object is thin.

     Show each alternative in one contact sheet for his eye. Do not add URL switches for them.
4. **The bend: a submerged point looks raised.**
   - Raise each submerged vertex along the height-field normal to d′ = d · cos θᵢ / √(n² − sin²θᵢ).
   - Take θᵢ from the camera to the true vertex, then recompute it once from the camera to the raised vertex. The
     advisor puts the error at no more than 5 mm for d ≤ 1 m at the behind camera with the recompute, and 5 cm without.
   - d′ → 0 at the waterline, so the image stays continuous there.
   - At 22° a hand 0.5 m down looks 0.2 m down. At the side camera's 7°, it looks 7 cm down and the surface reflects
     about 47 %.
5. **At every preset,** Low to Ultra, if the cost allows.
   - The Low preset draws the Classic water look, so the composite needs adding there too.
   - Check whether Medium draws the Rich program at the Canyon. The preset survey found the six look switches cost
     nothing there.
   - If a preset cannot carry it, say which one and why, with the numbers.
6. **Out of scope:**
   - the view from below the surface and its fog;
   - other surfers (online pins the switch off);
   - the tube, which is his last stage;
   - the solver, the foam's physics, and the rider's physics or pose;
   - caustics on the body and ripple wobble (version 2);
   - a waterline meniscus and image blur.

   If the effect does something odd in a tube or behind a lip, report it and do not tune it.

## Evidence

- **Rule 1.** Run `docs/research/thrown-lip/bytes-probe.ts` on G1's five seas, with the switch off and on, on your
  final build. The hashes must equal G1's table:
  - Canyon B `vb` `fbbfd48656032a5e`;
  - Canyon C `95ca223f8a7388cb`;
  - Pool ref `d924eb07c66a1e86`;
  - Pool Thrown lip `293bc508b7107f75`;
  - Pool training `05b08eae0bf4139d`.
- **Stills.** Save them in `<scratchpad>/water-look-stills/g6/`, and commit the contact sheets under
  `docs/research/water-look-g6/sheets/`. Everything is at the Canyon (rule 16): Canyon B, Big, `vb`, with the switch off
  and on at the same sea time and camera.
  - paddling, from the behind camera and the side camera: the hands and forearms;
  - sitting or waiting in the lineup: the legs;
  - lying at the take-off: the board's bottom and fins;
  - standing on the face: the fins and any buried rail;
  - a fall, with the body under the water;
  - a pass through whitewater, where the parts must vanish under the foam;
  - the same frames with the six look switches on;
  - one sheet for the two owner decisions: 0.55 against 1, and c against 1.5·K.
- **A depth ladder.** Show something at known depths of about 0.1, 0.3, 0.6, 1 and 2 m: a hand, the board, or a
  dev-only test object. Give its drawn colour against the composite's prediction at each depth. The fade is then
  measured, not judged by eye.
- **Frame rate (rule 16).** Measure every preset at the Canyon, with the switch off and on.
  - Run `scripts/browser/fps-survey.mjs` in preset mode on a production build:
    `--presets=low,medium,high,ultra --spots=Canyon --swell=Big --rideSeconds=15 --width=1512 --height=982`.
  - Set `--url=` to the build's address with `?canyonWaves=true&barBreak=vb`, and again with `&seeThrough=on`.
  - Interleave off and on, and run two reps.
  - Report the frame rate, the GPU ms and the sea's speed (`simulationSecondsPerWallSecond`) for each row, with the
    load average beside each reading.
  - Serve the build with `breakline-water-look-preview` on port 4179 (`vite preview` of this worktree's `dist`).
  - The coordinator's survey just before this round is in `docs/research/water-look-g5/fps/README.md` (its second
    part). Compare against its run-2 rows, which had no other process beside them.
- **Tests:**
  - both `tsc` configs and the touched tests;
  - the new pure functions (the path, the bend, the composite) checked against `waterOptics.ts` and the advisor's
    numbers. At 22° and 0.3 m, T = 0.56 / 0.63 / 0.64. At 0.6 m, T = 0.31 / 0.40 / 0.41;
  - the switch is off by default and pinned off online, and the water programs are unchanged with it off.
- **A README** at `docs/research/water-look-g6/README.md`. Put "For Vicente" first, in plain short sentences. Tag
  each claim [M] or [I]. End with "Not done, or not verified".
- **Effort:** opus at high, because it is an implementation with open choices: the layer, the occlusion, the lighting
  and the bend.
- **Time box:** hand back by about 19:45 UTC. If the fade works but the bend, the lighting or the frame rate is not
  done, hand back what you have and say what is left.

## Guards

- **At most 2 game processes.** The surfer track's round 3.9n runs its benches beside you, headless and CPU only. Leave
  the machine's other dev servers alone; they are not ours.
- **The browser.** Claim your own tab and pass its id on every call. Park it on `/assets/skies/skies.json` when idle.
- **The dev server** is `breakline-water-look`, on port 5197.
- **Committed text** carries no local paths, names or e-mail addresses. Never name the local study's comparison game.
- **No change to any default, the solver, the foam's physics or the rider.** This round is drawing only. Whether the
  switch becomes the default is Vicente's call.
- **Git.** Stage only your own paths, never `git add -A`, and never commit `node_modules`. Push with
  `git push origin HEAD:refs/heads/claude/water-look`. Every commit ends with the trailer
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## The water-physics advisor's consult (2026-12-09, effort high, verbatim)

*The advisor read `claude/water-look` at `5a1900e3`, and `main` at `ef78cb8f` for `main.ts`. Tags: [M] sourced or
measured, [I] inferred or computed by the advisor. The coordinator checked the c and K arithmetic, the Fresnel and the
apparent depth at 22°, the path at 0.3 m and the cited lines, and all hold.*

### Your arithmetic and the fog

- **Your c values are right.** For the Canyon, c = a_w + b_p(1−ω)/ω + b_p = 0.340 + 0.053 + 1 = **1.393** (R),
  1.109 (G) and 1.062 (B) m⁻¹ (`waterOptics.ts:55,82`).
- **The drawn seabed does not fade with c.** It fades with K ≈ a + b_b = 0.411 / 0.128 / 0.082 m⁻¹, over the
  down-and-up path (`waterBodyReflectanceLit`). So reusing c makes a hand fade about 9× faster in green than the seabed
  does.
  - That difference is physically correct. Forward-scattered light keeps a broad sand bed's mean colour, but it does
    not keep a small object's image.
- **The underwater fog is far too clear for these optics.** `FogExp2(UNDERWATER, 0.035)` (`main.ts:185`) keeps 99.5 %
  contrast at 2 m and 61 % at 20 m. The Canyon's c_G gives 11 % at 2 m, with sighting at 4.8/c = 4.3 m.
  - Its teal (#367e83) is also not the green decided on 2026-09-29.
  - G6 does not need to fix this. But a hand seen from below would read clearer than the same hand seen from above.

### Numbers

| Quantity | Use | Range | Source |
|---|---|---|---|
| Image attenuation, lineup | `beamAttenuation(canyon)` = 1.39 / 1.11 / 1.06 m⁻¹ | Effective 1.5·K_d to c; see note 1 | [M] luminance-difference law, Web Book (contrast); [I] fitted to VIIRS K_d490 0.17 m⁻¹ off Nazaré |
| Inside the break | c + 15·air m⁻¹. This is the game's `PLUME_DENSITY` (`richWaterGlsl.ts:19`), which follows c = 3α/(2a) | Sand 5–14 m⁻¹ over a bar, from 1–3 kg/m³ of 0.24 mm sand; young plume 150–450 m⁻¹ | [I] computed from [M] van der Zanden 2016 lab concentrations; KB `underwater.md` |
| Clear reference (Reef, b_p 0.15) | 0.50 / 0.21 / 0.17 m⁻¹ | Pure water 0.34 / 0.058 / 0.014 m⁻¹ | [M] Pope & Fry 1997; Smith & Baker 1981 |
| Light reaching depth z | e^(−K_d z / cosθ_sun,water), K_d = `diffuseAttenuation` | – | [M] Web Book (Secchi page: K_d on the way down, c on the way up) |
| Water-to-air radiance factor | t/n² ≈ 0.98 / 1.777 = 0.55 | – | [M] Web Book, n-squared law |
| Fresnel R at 7 / 15 / 22 / 30 / 45° below horizontal | Exact: 0.47 / 0.21 / 0.11 / 0.060 / 0.028 | Schlick: 0.53 / 0.24 / 0.11 / 0.051 / 0.023 | [I] computed (Fresnel, n = 1.333) |
| Apparent depth / true depth, same angles | 0.14 / 0.28 / 0.39 / 0.49 / 0.63 (0.75 looking straight down) | – | [I] Snell, computed |

**About the camera.** The behind camera sits 6.5 m back and 2.6 m up (`SpectatorCamera.ts:42-43`). It sees the rider
at about **22°** below horizontal, and the side camera at about **7°**. So the near-normal rule d/n is badly wrong here:
at 22° a hand 0.5 m down looks 0.2 m down.

**Fade at 22° with c** [I]. At 0.3 m deep, T = 0.56 / 0.63 / 0.64. At 0.6 m, T = 0.31 / 0.40 / 0.41. At 1 m, T = 0.14 /
0.21 / 0.23.

**Note 1: the literature is thin here.** For large objects, forward scattering keeps an image longer than c predicts.
Lee et al. (2015) replace c on the upward path with 1.5 K_d for the Secchi disk. That would be 0.19 m⁻¹ in green, 6×
slower than c. A hand at under 1 m with fingers is the case c describes, but I found nothing measured for it. **Use c**,
and if he wants the hand to stay longer, keep one provisional knob between 1.5 K_d and c. I found no surf-zone beam
attenuation measured at a named beach break.

### Formulas

For a vertex at depth d below the local surface η(x, z) (d = η − y > 0), where θᵢ is the air ray's angle from the
surface normal (cos θᵢ = sin β):

- **Refraction:** cos θₜ = √(1 − sin²θᵢ / n²).
- **Path in water:** s = d / cos θₜ. Compute it in the vertex shader. It is free once d is known.
- **The bend:** raise the vertex along the normal to d′ = d · cos θᵢ / √(n² − sin²θᵢ) [I, exact for a flat surface
  and parallel rays].
  - Take θᵢ from the camera to the *true* vertex, then recompute it once from the camera to the raised vertex.
  - Checked against the exact finite-camera solution at 2.6 m up and 2.6–14 m away, d ≤ 1 m: error ≤ 5 mm with the
    one recompute, 5 cm without it, and 6 cm (7°) to 13 mm (45°) at d = 1 m.
  - Use the height-field normal on a sloped face. d′ → 0 at the waterline, so the image stays continuous there.
- **Depth-buffer shortcut:** the screen-ray distance from the surface to the *bent* point is exactly s/n, so s = n ×
  that difference.
  - The distance to the *unbent* point overstates s by cos θₜ / cos θᵢ: 1.9× at 22°, 2.7× at 15°, 1.2× at 45°.
  - So the shortcut is acceptable only if you bend first.
- **Composite:** `out = F·L_refl + (1 − F)·[T·(t/n²)·L_obj + (1 − T)·L∞]`, with T = e^(−c·s) per channel, and (1 −
  F) multiplying T.
  - L∞ is `waterDeepReflectance` × the body gain × the light the water body gets. This is the luminance-difference
    law's background: it is what the object fades toward.
  - Fading toward the drawn pixel instead would mix in the bed glow, the sky reflection and the foam. At 2 m over the
    bar the drawn green is 2.6× L∞, which gives a pale halo.
  - **Watch the 0.55 (t/n²).** The body already carries the readability gain of 3. If the hand then reads too dark,
    that is the owner's call.

### Fresnel

Schlick is within 0.06 of the exact value at every angle here, so it is fine. Use `schlickFresnel`.

### Foam and bubbles

- About 2 cm of foam is fully opaque (Koepke 1984, as cited in the KB) [M]. A young plume hides a body within 1–3 cm.
- **"Draw after the water" breaks two things:**
  - An alpha blend over the finished pixel erases the sky reflection, about 80 % of it at 15°.
  - It also draws the hand over the foam cover.
- **Cheaper and correct** [I]: render the submerged parts first, into a quarter-resolution target holding colour and s.
  Then have the Rich water shader read that target and mix it in at `waterUnder` (`richWaterGlsl.ts:114`), before the
  plume, the foam cover and the reflection are applied. Foam, plume, glitter and Fresnel then come out right without
  extra work.
- **If he keeps draw-after:** use alpha = (1 − F) · T · (1 − cover), with cover and air sampled at the crossing point.

### What looks wrong if left out

- **Worth it in version 1:**
  - Light the object with the refracted sun (steeper) dimmed by e^(−K_d z), and top-down ambient only. Undersides and
    fins should fall to about L∞, not stay lit.
  - The plume term.
- **Version 2:**
  - Caustics on the body. This is about free from `CausticMap`, but weak in Canyon water.
  - Ripple wobble, which needs the chop normal in the bend.
- **Not worth it:** a waterline meniscus, and image blur.

### Recommendation

Reuse `beamAttenuation` unchanged for the lineup, and add `15·air` m⁻¹ inside the break. Bend each vertex on the GPU
with one recompute, and take s from d rather than from the depth buffer. Fade toward the deep-water colour, not the
drawn pixel, with (1 − F) outside the fade. Composite inside the water shader so foam and the sky reflection stay on
top.

**What the player would see:** paddling hands clear just under the surface and green-grey by about 0.6 m. Feet are a
shadow at 1 m. Everything vanishes under white water.

**Owner decisions:** whether to use the 0.55 factor, and whether to add the c-to-1.5 K_d knob.

**Sources**

- Ocean Optics Web Book, contrast: https://www.oceanopticsbook.info/view/photometry-and-visibility/level-2/contrast
- Ocean Optics Web Book, Secchi disk (Preisendorfer; Lee et al. 2015):
  https://oceanopticsbook.info/view/photometry-and-visibility/level-2/the-secchi-disk
- Ocean Optics Web Book, n-squared law: https://oceanopticsbook.info/view/surfaces/the-level-sea-surface
- Zaneveld & Pegau 2003, *Optics Express*: https://doi.org/10.1364/OE.11.002997
- van der Zanden et al., ICCE 2016: https://icce-ojs-tamu.tdl.org/icce/article/download/8160/pdf
- Knowledge base: `underwater.md`, `underwater-colour.md`, and `lip-thickness-and-foam-2026-11-13.md` (for Koepke and
  Dierssen).
