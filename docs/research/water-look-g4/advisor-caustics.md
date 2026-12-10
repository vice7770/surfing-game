# The caustic line at the face's foot: cause, the real light, and a fix

*Water-physics advisor, read-only consult for the wave-track coordinator, 2026-12-09. Code read on `origin/main` ef78cb8f; G3's README and sheet 1 on `origin/claude/water-look` bdb36d16.*

## Summary

- **The line is the caustic map's macro-wave fold, lit at full strength.** At a 6° sun the map sends sun rays in through the backlit faces as well as the backs, gives every ray the same weight, and multiplies all of the bed's light by up to 16. That includes the sky light, which is about 87 % of the light at that sun. [M]
- **Two faults make the fold:**
  - Faces steeper than the sun's elevation face away from it, so no sunlight enters them. The map still refracts a ray through them, through the wrong side, and that ray drops steeply onto the bed under the face. [M]
  - The light that does enter near the crest arrives almost grazing and should mostly reflect. The map counts it in full. [M]
- **What the brightness and the colour follow:**
  - The line's brightness against its surroundings does not change with the sun's height. Its geometry is actually worse at a low sun.
  - Its colour is the sand seen through the water, not the sun's colour. [M]
- **The real light at 6°.** The direct sun is about 13 % of the light reaching the water. Only 48 % of it gets through the surface, and it is orange-red. A realistic 2× focus would raise the bed's light by about 5 % in green and 14 % in red, which no one would see as a line. Field measurements show that focusing collapses below about a 20° sun. [S, M]
- **At the 48° sun, today's look is close to right.** The proposed fix leaves its pattern, its places and its mean as they are. It changes two things:
  - the brightest lines drop from 16 to about 11 times flat water;
  - the dark gaps rise from black to about a third of flat water, which is what the sky's light does in real water. [S, M, I]
- **Fix, behind one Rich-only switch:**
  - the map weights each ray by its Fresnel transmission, and rays through faces turned from the sun carry nothing;
  - the lookup lets the caustic modulate only the direct sun's share of the bed's light, per channel, from the sky's own measured sun and sky irradiance.
  - The per-pixel cost is about 3 extra operations, and the map pass costs about the same as today. [I]
- **No earlier ruling is contradicted.** The 16× cap stays.

## Earlier ruling

- **The cap.** Round 5's underwater notes, §3.3 (`docs/research/water-physics/notes/round5-underwater/underwater.md:214-219`), judged it, inferred and not measured: *"16× is generous but not wrong for the shallows"* at the map's 9.4 cm texels. They called caustics under foam "the bigger error".
  - That ruling compared the cap with field flashes at a high sun. It did not consider the sun's height or the direct share. This answer keeps the cap.
  - It adds one point: the field ratios are ratios of total irradiance, sky light included. So the quantity to compare with them is the bed's total light, 1 + s·(C − 1). With the fix, that is about 11× at 48°, close to the measured 5–13× (§2 below).
- **The tube.** The 2026-10-01 rulings (consult log, the colour agent's row, and W3's follow-up) already set the bed light to 1 where the lip shadows the sun inside the tube. The fault here is the same kind of error: the map lights the bed with sun that the wave's own geometry blocks.

## 1. Why the line forms

**How the map is built** [M]:
- **The rays.** A 384 × 384 grid of rays covers a 48 m window and draws into a 512² half-float target, so rays fall every 0.125 m and texels are 0.094 m. The window sits a third of its width ahead of the camera (`src/scene/CausticMap.ts:16-21`; `src/main.ts:1061-1073`).
- **The surface normal** is the solver's slope, a central difference over ±1 m on bilinear heights, plus the chop (`CausticMap.ts:100-109`).
- **The refraction** is GLSL `refract` (`:110-111`).
- **The landing point** on the bed is `xz + ray.xz · column / −ray.y`. The column is the water at the entry point, so the bed is taken as flat (`:113-116`).
- **The brightness** is each triangle's flat-water area over its landed area, capped at 16 per triangle (`:131-137`).
- **Folds add up.** Folded triangles from both faces add through `DoubleSide` and additive blending (`:161-163`). The lookup then clamps at 16 (`:57`).
- **What is missing:** a sun disc, any blur beyond bilinear filtering, mipmaps and shadowing.
- **The lookup.** It returns `mix(1, min(C, 16), strength·fade)` with strength 1 (`:57`, `:193`). The Rich body multiplies the bed's albedo by it in `waterBodyReflectanceLit`: `R∞(1 − e) + A·bedLight·e` (`src/scene/waterOptics.ts:222-226`, `:274-278`).
- **The light on the bed.** That body is a diffuse colour, multiplied by `waterBodyGain` 3 (`waterOptics.ts:126`). three.js then lights it with the sun, through the water surface's own N·L, and with the sky.

**What it ignores** [M]:
- **Fresnel transmission.** Every ray weighs `vSunlit = incident.y < 0 ? 1 : 0` (`:119`), whatever its incidence.
- **The face turned from the sun.** Where the local slope exceeds the sun's elevation, N·L < 0. GLSL `refract` still returns a ray there. At a 25° face and a 6° sun it heads down at about 70° below the horizontal, not 42°.
  - The test `causticMath.test.ts` never covers a normal on the wrong side.
- **The slant path's attenuation.** None in the map. The body's `reach` applies the diffuse K along the sun's slant to the whole bed term, caustic included (`waterOptics.ts:223-225`).
- **The bed's cosine and the direct share.** The map's ratio is per horizontal area, so under flat water it is 1 at any sun. The cos falloff of the direct sun is therefore not in the map. It reaches the bed only through three's N·L on the water surface.
  - The multiplier applies to the whole bed light, the sky's included.
  - On a face turned from the sun, three's direct term is 0. So the brightest focus lands exactly where the game's own lighting says no sun arrives, and it multiplies sky light instead.
- **The seabed outside the tank.** `SpotSeabed` does limit the caustic to a fixed direct share of 0.6 with a slant-path Beer–Lambert (`src/scene/SpotSeabed.ts:11`, `:94-98`). The tank's Rich water does not.

**Why the light gathers at the foot** [M from the code's maths; I, a 1-D toy model]:
- **Throw at 6°.** The flat-water ray at 6° travels 1.12 m sideways per metre of water. At 48° it travels 0.58 m.
- **Throw across the wave.** A ray entering the back (slope −10°) throws 1.49 m per metre, under a column of crest height plus depth. A ray entering the face throws 0.37 m per metre, through the wrong side, under a thin column.
- **The fold.** Rays from the back and crest therefore land on top of the face's rays, 2–3 m shoreward of the crest. The map folds there.
- **How you see it.** The refracted view from shore sees that strip of bed through the face's foot. It runs the length of every crest.
- **The toy model's numbers.** The model used sech² waves with H 1.5–2.5 m, faces 22–40° and a trough column of 0.6–1.5 m, built on the shader's 1 m bilinear grid, its slope and its cap, at 0.094 m bins.
  - **Today's map at 6°:** peaks of 6.5–10 times flat water per texel, 2.5–4× averaged over 1 m, in a band 0.3–1.2 m wide above 2×.
  - **With the face shadowed and Fresnel transmission:** 2–7× per texel and 1.6–1.9× over 1 m, in a band only 0.1–0.2 m wide above 2×.
  - **At 48° the two agree within 5 %:** 1.4–4.3× per texel.
- **Why the line saturates.** The lookup applies the value to the whole bed term, times the gain of 3. So the line saturates [M, I].

**Brightness and colour against the sun's height** [M]:
- **The ratio does not follow the sun.** Its geometry is worse when the sun is low:
  - the throws are longer;
  - faces turn their backs to the sun only when it is lower than their slope.
- **The absolute brightness** follows only the scene exposure, `0.4 + 0.6·√sin h` (`src/scene/PhotoSky.ts:74-85`). That is 0.60 of midday at 6° and 0.51 at 2°.
- **The colour** is the bed albedo times the two-way water transmission, times the sky light that lights the face.
  - For the Canyon (turbidity 1 m⁻¹, A = 0.24/0.20/0.13) at 1 m and a 3 m two-way path: e^(−K·path) = 0.29/0.68/0.78. That is ×16 → 3.4/6.5/4.9 after the gain, a saturated cyan-green.
  - The sun's own colour at sunset, 1 : 0.34 : 0.02 (`public/assets/skies/skies.json`), never enters it.

## 2. What real caustics do

**Low sun** [S, M]:
- **Field data.** Dera & Stramski (1986) measured flashes at 1 m in the Baltic, at sun altitudes of 11–58°. They found *"a sharp decrease in intensity of light fluctuations … for low sun altitudes (<20°)"* and for diffuseness above 80 %. Below a 30° sun the effect was sensitive enough that they excluded those records.
- **Turbid water.** In turbid shallow water (K_d(525) > 0.8 m⁻¹) they saw *no flashes even at 1 m* (measured). [Dera & Stramski 1986, *Oceanologia* 23](http://www.iopan.gda.pl/oceanologia/OC_23/OC_23_15-42.pdf)
- **The game's own skies** [M from `skies.json`]:

  | Sky | Sun elevation | Direct share of horizontal light | Fresnel transmission, flat water |
  | --- | --- | --- | --- |
  | Dawn | 2.1° | 0.1 % | 0.20 |
  | Sunset | 6.1° | 12.6 % | 0.48 |
  | Midday | 47.9° | 64.8 % | 0.97 |

  - Fresnel transmission is computed from the [Fresnel equations](https://www.oceanopticsbook.info/view/surfaces/level-surfaces/fresnel-equations) for n = 1.333. A uniform sky's light transmits 0.934 (computed).
  - **The direct share at the bed, per channel R/G/B:**
    - dawn: 0.0007/0.0001/0;
    - sunset: 0.14/0.05/0.003;
    - midday: 0.66/0.66/0.64.
  - So at 6° even a 16× focus could raise the bed's green light only to 1.8×. A realistic 2× focus raises it about 5 %.
- **What a real low sun leaves.** The light is orange, and most of a wave's face and trough lie in the crest's shadow, which reaches about H/tan h ≈ 9.5 H along the surface at 6°. [I, computed]

**High sun under a steep face on a bar** [S, I]:
- **The wave as a lens.** At a high sun the wave itself is a weak cylindrical lens: 1.4–2.3× over 1 m in the toy model.
- **The fine net comes from the chop.** Dera & Stramski measured flashes above 1.5× the mean up to about 200 a minute at 1 m, with the strongest more than five times the mean.
- **Model peaks.** Hieronymi, Macke & Zielinski (2012) modelled peaks of about 8× at 1 m, falling with depth. The KB's §3.3 also cites 13× at 0.86 m with a millimetre sensor.
  - Hieronymi's model treats each facet with Fresnel transmission and lets diffuse sky light through unfocused. That is the structure proposed below. [Ocean Sci. 8, 103](https://os.copernicus.org/articles/8/103/2012/os-8-103-2012.pdf)
- **Under a breaking face.** Bubbles and suspended sand diffuse the light. [I, and Dera & Stramski's turbid case]

**Sharpness** [computed]:
- **The sun's 0.53°** maps into water as about 0.4° near normal incidence. At a 6° sun, refraction narrows it to 0.06° in elevation.
- **So the sun is not the limit.** The blur is about 1 cm at 1.5 m of path, finer than the 9.4 cm texel. The limits are the chop's slopes, the texel and scattering.
- **The chop's blur at a low sun.** An rms slope of 0.08 alone smears the macro fold by about 0.5 m at 3 m of water. [I]

**Colour** [S for the absorption, computed for the rest]:
- **Caustics carry the direct sun's colour,** filtered by the slant path (Pope & Fry, already `WATER_ABSORPTION`).
- **At midday,** after 1.5 m of path: 0.60/0.92/0.99, white with a faint cyan.
- **At sunset:** the sun's 1 : 0.34 : 0.02 becomes a dim amber.
- **The verdict:** a cyan caustic under a 6° sun is the wrong colour as well as the wrong strength.

**What the eye sees** [I, Fresnel computed]:
- **From the beach toward a low sun,** at 1.6–2 m eye height and 20 m out, the view meets the water at about 85°. The water reflects about 60 % of the light there, so the sea is a mirror of the glowing horizon with the glitter path. The backlit faces are darker teal, the thin crest glows, and no bed light is drawn on the face's foot.
- **From the water, at a high sun:** moving nets on the sand in clear knee-to-waist-deep water, softer with depth. Under a breaking face they are gone in the sand and bubbles.
- **At dawn and sunset:** no net is visible.

## 3. The fix for Rich, behind a new switch

Suggested name `?causticSun=on`, off by default and pinned absent online. Classic keeps today's bytes. Owner's call to make it a default.

**A. The map's weights** (`CausticMap.ts`, the same pass):
- **Output.** Write a second channel: `gl_FragColor.g = vWeight · flatArea / max(litArea, flatArea/16)`. The red channel stays today's, so Classic and switch-off read `.r` unchanged.
- **The weight, in the vertex shader:**
  - `cosI = dot(normal, −incident)`;
  - `vWeight = vSunlit · (cosI > 0 ? T(cosI) / T(sinh) : 0)`, with sinh = −incident.y.
- **T is the exact unpolarised Fresnel transmission** for n = 1.333:
  - `st = sqrt(1 − c²)/n`;
  - `ct = sqrt(1 − st²)`;
  - `rs = (c − n·ct)/(c + n·ct)`;
  - `rp = (n·c − ct)/(n·c + ct)`;
  - `T = 1 − (rs² + rp²)/2`.
- **No seam.** T → 0 at grazing incidence, so the weight runs smoothly to zero at the face's terminator.
- **Keep the cap of 16.**
- **Reference and tests.** Mirror the change in `causticMath.ts` and test it:
  - a normal on the wrong side transmits 0;
  - a 6° sech² wave's 1 m peak is at most 2× flat;
  - at 48° it matches today's profile within 5 %.

**B. The direct share at the lookup** (Rich programs only):
- **Formula.** `bedLight = 1 + s·(min(C.g, 16) − 1)·fade`, a vec3, with `s_c = D_c / (D_c + 0.934·S_c)`.
- **D_c** is `E_sun,c · sinh · T(sinh)`, from the loaded sky's measured sun irradiance and the water's own sun elevation. That way the dev tool's `sun()` works too.
- **S_c** is the sky's horizontal irradiance. Today `skies.json` holds one grey value; RGB from the asset script would be better [I].
- **For the painted sky,** use the same ratio from its sunlight and its ambient and fill intensities [I].
- **Code.** Add a `vec3 bedLight` overload of `waterBodyReflectanceLit`.
- **Under the switch,** `SpotSeabed`'s fixed 0.6 becomes s, so the share is not counted twice.
- **A scalar shortcut.** Setting `causticStrength = s_luminance` (0.07 at sunset, 0.66 at midday) gives B without the colour, at zero cost. It is a fallback if A slips. Alone it leaves a 2× sliver at the fold.

**Optional, provisional C.** March the map's rays toward the sun, 5 samples out to 20 m, to shadow troughs behind crests.
- At 6° this dims the bed by at most 1 − s, about 5–14 %.
- It is low payoff; I would leave it out [I].
- I would not add depth damping of the contrast, e^(−(c−K)z): at the Canyon it would cut the 48° net to about a third. The Canyon's K(green) of 0.13 m⁻¹ is Baltic-clear, where Dera & Stramski saw strong flashes at 1 m [I].

**Cost** [I, not timed]:
- **Per water pixel:** the same single fetch, now `.g`, plus about 3 ALU for the vec3 multiply-add.
- **The map pass:** about 25 ALU more per vertex × 147k vertices, and one more blended channel. That should be well under 0.05 ms on an M4 Pro, inside G3's noise.
- **On the CPU:** s is recomputed only when the sky or the sun changes.

**At the 48° sun:**
- **The map.** No chop facet faces away from the sun, and T varies by ±2 % over the chop, so `.g` ≈ `.r`.
- **The look.** s ≈ 0.66, so the net keeps its places and its mean. Its bright lines go from 16 to about 10.9 times flat water, and its darkest cells from 0 to 0.34. That is about two-thirds of today's contrast.
- **This change is sourced in direction:** sky light fills the gaps (Hieronymi's diffuse treatment; Dera & Stramski on diffuseness). Its size rests on the HDR's split.
- **The water's own sun at other heights,** with the 48° photo kept: s = 0.55 at 30° and 0.69 at 60°.

## 4. What the stills should show

Same cameras and seas as G3 (Canyon B Big `vb`, GPU tier, sea 626.15 s), with Δ as G3 defines it.

**Passing:**
- **G2's front camera, 1.6 m, at the 6° sunset sky:**
  - no cyan band;
  - the switch-on still against "caustics held at 0": mean Δ ≤ 1;
  - no 16-px block on the band's rows more than about 8 % brighter than the row's median;
  - any residual warm (red ≥ green in the excess);
  - the near water's cyan mottling mostly gone.
- **The 2° dawn sky:** Δ ≤ 0.3 against caustics at 0.
- **The 25 m raised camera at 6°:** no line along any face's foot.
- **The beach camera at 48°:**
  - the net is still there, in the same places: the high-passed luminance correlates ≥ 0.9 with today's;
  - its standard deviation is 0.55–0.8 of today's;
  - mean luminance is within ±3 %;
  - the gaps are grey, not black.
- **Classic stills:** Δ 0 with the switch on.
- **Rule 1's probe:** the hashes are unchanged.
- **8 frames, 1/30 s apart, at 48°:** frame-to-frame correlation as today's.

**Failing:**
- **The band persists**, cyan or white. Rich is still reading `.r`, or s is still 1.
- **A dark stripe under the faces**, darker than caustics at 0 by more than 1 − s (above 14 % red or 5 % green at 6°). The share or the shadow is wrong.
- **A hard edge** where the face's slope passes the sun's elevation. A step test has replaced the Fresnel taper.
- **At 48°, a flattened net** (std below 0.5 of today's), a moved pattern (correlation below 0.9) or a mean shift above 5 %.
- **Any change** to Classic or to the hashes.

**For the owner:**
- whether the softer midday net is acceptable;
- whether sunset water without its mottling looks too plain;
- whether the switch becomes the default.
