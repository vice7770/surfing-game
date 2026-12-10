# Light through a wave's face and crest: the advisor's read

*Water-physics advisor, wave track, 2026-12-09 (about 02:50 UTC). Read-only consult on round G1's `?waterGlow=on`
(`claude/water-look` at `f521ee32`). Tags: [S] sourced, [M] measured from code, [I] inferred or computed by me.*

## Summary

- **The blue band is not a missing particle colour alone.** The shader marches **level**, whatever the view's elevation.
  It multiplies a chord of up to 6 m by 8 and filters it with pure water only. It also lets every unit of light behind
  the crest out toward the eye, with no phase function and no total internal reflection.
  - A level chord exists through the top of every swell, so swells light up.
  - 8 × 1–6 m of pure water removes all red and most green, so the band is saturated blue.
- **A real crest glows in two ways, and the geometry decides both:**
  - **A window.** The sky behind is seen through the crest only where the back of the crest is steep enough to let the
    refracted view ray out. Water's critical angle is 48.6°. From the beach that needs a back slope of more than
    about 41–55°: a thin ridge just before the lip pitches, or the lip sheet itself.
  - **A forward-scattered sun lobe** from particles inside the crest. It is strong only within about 20° of the sun's
    direction in the water, which needs a steep face and a low sun behind it.
  - Unbroken swells meet neither condition from any camera above the water. They stay dark by physics, with no tuned
    guard.
- **Colour.** Over the real paths (0.2–3 m, never ×8), the glow is pale aqua in clear or pool water: hue about 188°,
  saturation 0.04–0.36. With the Canyon's assumed Nazaré terms it is pale sea-green: hue about 168°, saturation
  0.03–0.29. It is never deep blue. Brightness comes from the sun lobe: at 10–20° from the sun it matches or beats white
  foam in sunlight, and it is negligible beyond 45°.
- **The fix.**
  - March the **refracted** view ray, not a level one, and test total internal reflection at the back of the crest.
  - Use the spot's diffuse attenuation, K = a + b_b, with no ×8.
  - Add a Henyey–Greenstein sun lobe weighted by the spot's particle scattering.
  - The cost stays about today's, two marches per pixel, and early-outs skip most of the screen.

## 1. What a real crest looks like with light behind it

### 1a. The water's absorption and scattering [S inputs, I computed]

These values are per metre at 650/550/450 nm. Pure water is from [Pope & Fry 1997](https://omlc.org/spectra/water/data/pope97.txt)
(file in cm⁻¹; checked: 0.0034, 0.000565 and 0.0000922 cm⁻¹; minimum 0.0044 m⁻¹ at 417.5 nm). K is a + b_b, the
diffuse attenuation, after [Gordon 1989](https://misclab.umeoce.maine.edu/ftp/classes/OO2015/Readings/Gordon_L&O1989.pdf)
(Kd/D₀ = 1.0395 (a + b_b)), which is the code's `diffuseAttenuation` (`src/scene/waterOptics.ts:87–89`). The
dissolved and plankton terms are the knowledge base's per-spot table (`docs/research/water-physics/underwater-colour.md`:
Bricaud 1998/2012, satellite chlorophyll). They are provisional, and they are not built into the above-water optics [M:
no such term in `src/`].

| Water | a (R, G, B) | K = a + b_b | Through 1 m | Through 3 m |
| --- | --- | --- | --- | --- |
| Pure water ×8 (the shader as built) | 0.34, 0.057, 0.009 (×8) | n/a | d = 1 m → T = 0.07/0.64/0.93, hue 193°, sat 0.70 | d = 3 m → 0.00/0.26/0.80, hue 204°, sat **1.00** |
| Pool (`turbidity` 0.05) | 0.343, 0.059, 0.012 | 0.344, 0.061, 0.015 | 0.71/0.94/0.99, hue 189°, sat 0.14 | 0.36/0.83/0.96, hue 190°, sat 0.36 |
| Clear tropical (the Reef's row: Chl 0.056, a_g 0.003, b_p 0.15) | 0.341, 0.058, 0.018 | 0.344, 0.061, 0.023 | 0.71/0.94/0.98, hue 188°, sat 0.13 | 0.36/0.83/0.93, hue 188°, sat 0.35 |
| Canyon today (grey b_p = 1, `waterOptics.ts:55`) | 0.393, 0.109, 0.062 | 0.411, 0.128, 0.082 | 0.66/0.88/0.92, hue 189°, sat 0.14 | 0.29/0.68/0.78, hue 190°, sat 0.36 |
| Canyon as Nazaré (KB: Chl 1.7, a_cdm(443) 0.122, grey term replaced) | 0.382, 0.127, 0.174 | 0.401, 0.147, 0.194 | 0.67/0.86/0.82, hue 168°, sat 0.11 | 0.30/0.64/0.56, hue 167°, sat 0.29 |

Hue and saturation are HSV of the sRGB-encoded transmittance, normalised to its brightest channel [I].

- **Over sand.** The bed changes the body colour in shallow water: sand's upwelling makes it turquoise. It does not
  change light crossing the top of a crest, whose path never touches the bed [I].
- **Particles scatter forward.** Petzold's average particle phase function has mean cosine 0.924. Henyey–Greenstein
  (HG) with g = 0.924 matches it, with a backscatter fraction of 0.0170 against Petzold's 0.0183
  ([Ocean Optics Web Book, HG page](https://oceanopticsbook.info/view/scattering/level-2/the-henyey-greenstein-phase-function)) [S].
  - The lobe falls steeply with angle: p(0°) 26.5, p(10°) 1.87, p(20°) 0.29, p(30°) 0.091, p(45°) 0.029 sr⁻¹. A white
    diffuser is 1/π = 0.318 [I computed].
  - The transport mean free path 1/(b(1 − g)) is about 13 m at the Canyon (b = 1) and about 90 m at the Reef. That is
    far more than a crest is thick, so light crosses a clean crest **ballistically**: its path is the geometric path,
    not a multiple of it [I].
- **Bubbles.** Bubble scattering matters optically above a void fraction of about 10⁻⁶. Under breakers, void
  fractions of O(1–10) % make b of "O(1–10) m⁻¹ easily attainable", which their authors call a cautious lower bound
  ([Terrill, Melville & Stramski 2001, JGR 106 C8](https://airsea.ucsd.edu/wp-content/uploads/sites/10/2019/06/2001_Terrill_et_al-Journal_of_Geophysical_Research__Oceans_vol_106.pdf), §3–4) [S].
  - Bubbles scatter forward too: a backscattering ratio of 0.016 for clean bubbles in theory, 0.021 measured, and 0.032
    when coated ([Zhang et al. 2002, L&O 47](https://misclab.umeoce.maine.edu/ftp/classes/OO2013/Labs/Mie_Lab/CoatedParticle_Zhang/ZhangLO2002.pdf)) [S].
  - The clean falling curtain and an unbroken face have a void fraction of about 0. Aerated pile flanks and the roller
    are 0.13–0.4 (`docs/research/water-physics/lip-thickness-and-foam-2026-11-13.md`,
    from Blenkinsopp & Chaplin and Dierssen 2019) [S, via KB].
  - So bubbles make the glow **whiter and diffuse** (multiple scattering, millimetre to centimetre mean free paths)
    only after breaking. They play no part in a clean face's glow [I].

### 1b. The light's path, and the window's limit [I, Snell's law with n = 1.333]

A view ray entering the face bends toward the normal. Its elevation inside the water (+ is up) by face slope and view
elevation:

| Face slope | Raised camera (−30°) | Beach (−15° to 0°) | From the water (+10°, +20°) |
| --- | --- | --- | --- |
| 10–15° (swell) | −45° | −37° to −29° | grazes or misses the face |
| 30° | −38° | −28° to −20° | −15°, −12° |
| 45° | −34° | −23° to −13° | −7°, −2° |
| 60° (pitching) | −30° | −19° to −8° | −1°, +5° |
| 90° (vertical) | −22° | −11° to 0° | +8°, +15° |

For a crest whose top is a wedge (front slope θf, back slope θb), the path from a point z below the top is
z(1 + tan θb / tan θf)/(cos δ tan θb + sin δ), where δ is the refracted ray's elevation:

- **Vertical face, back 30°.** Level view: 0.17/0.52/1.04 m at z = 0.1/0.3/0.6 m. From the water: 0.14/0.43/0.85 m.
- **Pitching face, 60°/25°.** Level view: 0.39/1.18/2.36 m. From the water: 0.28/0.85/1.71 m.
- **Steepening face, 45°/20°.** Level view: 1.05/3.14/6.28 m. From the beach at −15°: the ray never leaves the crest.
- **Shoaled swell, 15°/8°.** The ray never leaves the crest, from any camera at −15° to +10°.
- **The key limit is total internal reflection.** A ray leaves through the back only if it meets that surface within
  48.6° of its normal. That needs θb + δ > 41.4°.
  - Level view on a 60° face (δ = −8°): the back must be steeper than 49°.
  - Vertical face seen from the water (δ = +7.5°): steeper than 34°.
  - A Stokes-limit crest (30°/30°) seen level: total internal reflection, so no window.
  - So the sky shows **through** a crest only at a narrow ridge at its very top, or through the lip sheet.
  - A lip is a near-parallel slab, so a ray that enters always leaves. A crest is a wedge, which mostly reflects the
    ray back into the water, where the eye sees the dark body.

### 1c. The sun lobe, the main glow on a face [I, from the HG phase function above]

- **The limits on the angle.** Sunlight entering the back of the crest travels inside a 48.6° cone about the inward
  normal. On a back slope θb it therefore dips at least 41.4° − θb below the horizontal toward the viewer:
  - 31° for a 10° swell back, 11° for a 30° back, 0° from 41° on.
  - The scattering angle to the eye is at least that dip plus the rise of the in-water view path toward the eye.
- **The radiance.** In-scattered radiance is about E_sun · e^{−K s_sun} · p_HG(θ) · (1 − e^{−b ℓ}), with ℓ the view's
  path inside the crest.
- **The Canyon** (b = 1, ℓ = s_sun = 1.5 m, green channel), against a white diffuser in sunlight:
  - 3.3× at θ = 10°, 0.51× at 20°, 0.16× at 30°, 0.05× at 45°, 0.02× at 60°.
  - The Reef is 0.31× those, and the pool 0.11×.
- **An unbroken swell** puts θ at about 60° or more, so its lobe is 0.02× or less: invisible.
- **The glow is brightest in turbid, greener water and weakest in a pool.** There, the glassy window at the lip
  dominates.

### 1d. What the eye sees

- **From the beach**, looking toward a low sun over the water:
  - A luminous band runs only along faces that have steepened past about 45°, in the top 0.1–0.6 m below the crest. On a
    2 m wave that is the top 5–30 % [I].
  - It is brightest within about 20° of the sun, where it reads near-white with a pale aqua or sea-green rim. Away from
    the sun it is a faint tint [I].
  - Swell crests show only sky reflection and the body colour.
- **From the water** (a surfer at 1.6 m, looking up):
  - The refracted rays rise, the paths shorten (0.3–1.7 m) and the window's limit relaxes.
  - The band reaches further down a pitching face, and the lip tip is the brightest, glassiest part [I].
- **From a raised camera at 25 m**, refracted rays dive 22–45°: nothing glows except near-vertical tops [I].
- **Colour.** The background is the low sky near the horizon, paler than the zenith [I], seen through 0.2–3 m of water:
  - pale aqua, hue 185–190°, in the pool, the Reef or the Canyon's grey water today;
  - pale sea-green, hue about 168°, with the Canyon's Nazaré terms;
  - saturation at most about 0.35 at 3 m;
  - **deep, saturated blue only after about 10 m or more of clear water**, which no crest offers.

## 2. Why the shader gives a saturated blue band

All lines are on `claude/water-look` at `f521ee32`.

1. **A level march, blind to the view's elevation** [M]. The sky march uses `glowAway = -waterV.xz` with y = 0
   (`src/scene/water/waterGlow.ts:54–58`). The sun march is level along the sun's azimuth (`:48–50`).
   - A raised camera's refracted ray really dives 22–45° (§1b), so it never leaves a swell.
   - The level march still finds a chord through the top of every crest.
2. **The guard measures crest curvature, not steepness** [M, I].
   - `rise / thickness` (`:38`) through a crest top is about κx₀/4, with κ the crest curvature and x₀ the half-chord.
   - A 1 m, 54 m-long sinusoidal swell gives 0.0008–0.005 over chords of 1–6 m. A shoaled crest with κ ≥ 0.03 m⁻¹ gives
     0.02 or more at 6 m.
   - So the loosened 0 → 0.02 guard passes swells (smoothstep from 0 gives weight wherever rise > 0). The shipped
     0.12 → 0.3 guard (`lookSwitches.ts:85`) rejects nearly everything on the Canyon.
   - Neither guard tests what decides the glow physically: whether the refracted ray can leave the crest, and how far
     the view is from the sun.
3. **The path is ×8 a chord of up to 6 m, filtered by pure water** [M].
   - `ABSORB = WATER_ABSORPTION * 8` (`waterGlow.ts:26, 31`), applied to the marched thickness (`:52, :64`). The march
     reaches 6 m (`waterOptics.ts:120`).
   - The spot's own uniforms (`waterAttenuation`, `waterDiffuseAttenuation`, `waterOptics.ts:329–330`) are not used, so
     the Canyon glows pure-water blue.
   - The ×8 was ruled for a thin lip sheet of 0.1–0.3 m (consult log, 2026-10-01). On a clean crest the path is
     ballistic (§1a), so the factor has no physical basis there.
   - With it, d = 1 m is already at saturation 0.70 and d = 3 m at 1.00.
4. **A blue source, emitted without a phase function** [M, I].
   - The sky term takes the **irradiance** of a plane facing 45° up and away (`:60–63`). That is weighted toward the
     zenith, so it is bluer than the horizon sky a window would show.
   - It emits E/π · T toward any eye. No particle scattering coefficient, phase function, Fresnel exit or
     total-internal-reflection test enters.
   - So perfectly clear water "glows" as brightly as turbid water.
   - The sun term (`:46–52`) likewise fires wherever the face turns from the sun, with no angular lobe.
5. **The thinnest tips are missed** [M].
   - `waterCrestThickness` returns `OPAQUE` when the first sample at 0.25 m is already out of the water
     (`waterOptics.ts:248`).
   - A ridge thinner than 0.25 m along the march, the brightest part of a real crest, gets no glow.
   - At the other end, the exit between the 2.5 m and 6 m samples is a coarse linear guess.

The builder's inference is half right [I]. Particles and dissolved matter do turn the colour from blue to aqua or green.
But the saturation comes from the ×8 path. The swells come from the level march, and only geometry fixes those.

## 3. A model for the Rich shader

Drawing only, Rich only, behind the same switch. Rule 1 is unaffected.

**Inputs.**
- **Per spot**, as new glow-only uniforms so Classic and the shared optics call stay unchanged:
  - K = `waterDiffuseAttenuation` (exists);
  - b = `turbidity`, the particle scattering in m⁻¹ (exists in `SPOT_OPTICS`);
  - optionally the Canyon's Nazaré a_ph + a_cdm, from the KB table, in K.
- **The normal:** the height field's own normal (`vertexNormals` or central differences), **not** the ripple or streak
  normal, so ripples cannot open windows [I].

**Term 1, the window** (the sky through a thin ridge or lip):
```
r = refract(-V, Ngeo, 1/1.333)
if (r.y > -0.6):                        // early-out: rays diving more than ~37° never leave a crest [I]
  s, Pexit = march(origin, r)           // the existing waterCrestThickness, given the 3D ray (it already handles y)
  nb = heightNormal(Pexit)              // +2 height samples (forward differences)
  cosOut = dot(r, nb)
  open = smoothstep(0.60, 0.72, cosOut) // total internal reflection at 0.661 = cos 48.6°; ~5° softening for forward scatter [I]
  L1 = (1-F(V·Ngeo)) * (1-F_w(cosOut)) * exp(-K*s) * envRadiance(refract(r, nb, 1.333), rough≈0.35) * open
```

**Term 2, the sun lobe** (in-scattering by the spot's particles):
```
l = refract(-L, nb_sun, 1/1.333)        // the sun's direction in the water, through the back; nb_sun is nb, or a mirrored Ngeo when term 1 was skipped [I]
cosθ = dot(l, -r)                       // scattering angle toward the eye
pHG = (1-g²)/(4π (1+g²-2g cosθ)^1.5),  g = 0.924   [S]
if (pHG > 0.05):                        // early-out at θ > ~38° [I]
  s_sun = march(origin, -l)             // replaces the shipped crest light's level march under the switch
  ℓ = min(s, 3.0)                       // the view's path in the crest (3 m if no exit)
  L2 = (1-F(V·Ngeo)) * E_sun * exp(-K*(s_sun + 0.5ℓ)) * pHG * (1 - exp(-b*ℓ))
```

**The final emission and the tip:**
```
emissive += (1 - foam) * (L1 + L2)
```
- First-sample exits: when the first sample is already out, use s = 0.1 m, not `OPAQUE` [I].
- Add a 0.1 m first sample and fade the window from s = 3 to 5 m, so nothing steps at the march's end [I].

**The mask is the physics, not a tuned guard.**
- Swells fail the window: the ray never leaves, or meets total internal reflection.
- Swells also fail the lobe: θ is 60° or more.
- Flat water does the same: a refracted ray from a 5° view dives 37° or more.

A safety guard on the macro slope (the glow fades out below 20°) is optional insurance against solver noise [I].

**Aeration.** Do not lengthen the path on a clean face. Where the aeration or foam field says bubbly, the existing
foam and roller shading owns the look (milky turquoise, KB). The lobe should not add to it, hence the 1 − foam factor
[I].

**The lip strips and the swept barrel.** The ×8 path is optics-unsupported for a clean curtain, whose void fraction is
about 0 [I]. A slab with the spot's K would read paler, like glass. But it is a ruled provisional constant whose look
G1 found acceptable. **Changing it reopens the 2026-10-01 ruling:** the coordinator's or the owner's call, and not
needed to fix the face.

**Cost per pixel** [M today, I proposed].

| | Height samples (4 texel fetches each, `WaterSurface.ts:138`) | Other | GPU time |
| --- | --- | --- | --- |
| Today, G1 face glow | 2 marches × (1 + ≤ 4) = ≤ 10 | 1 IBL irradiance, 2 exp | +1.1–1.5 ms, Canyon, measured |
| Proposed, no early-out | view march (1 + ≤ 5), back normal 2, sun march (1 + ≤ 4) = ≤ 13 | 1 env sample, 2 refract, HG, 2 exp | about +1.4–2 ms [I] |
| Proposed, with early-outs | 0 over most of the screen (flat water, swells, the raised camera's view); ≤ 13 on steep backlit faces only | as above | below today's on W1's raised view [I]; measure |

If the sun march replaces the shipped crest light's march under the switch, one march is saved on every pixel where
the sun is behind.

## 4. What a passing still shows, and what a failing one shows

**The setup.**
- **Sea:** Canyon B Big, `?canyonWaves=true&barBreak=vb`, Rich.
- **The sun:** low, at 10–20° elevation, behind the breaking waves as seen from the camera, so the camera looks toward
  the sun through the wave.
- **Cameras:**
  - (a) W1's raised view at 25 m;
  - (b) a beach view about 2 m above mean sea level, 40–80 m from the inner bar;
  - (c) a water view at 1.6 m in front of a steepening face.
- **A control:** each camera again with the sun behind it.
- **The pool:** the Thrown lip, low under the lip.

**Passing:**
- **On camera (a):** unbroken swells and flat water are unchanged, with mean Δ ≤ 1/255 over their rows. Change shows
  only on faces steeper than about 45°.
- **On camera (b):**
  - A band shows only on faces past about 45°, in the top 5–30 % of the wave.
  - It is strongest where the view lies within about 20° of the sun, where it may read near-white, and it fades to a
    faint tint 45° away from the sun.
  - Band hue is 160–195° (about 168° with the Nazaré terms, 185–190° grey or clear), HSV saturation is at most 0.45,
    and red is at least 0.3 of the brightest channel at the band's core.
- **On camera (c):** the band reaches further down a pitching face, and the crest's thin top or lip tip is the
  brightest part.
- **The control** (sun behind the camera): Δ below 0.1, essentially no change.
- **The pool's lip** stays pale cyan or glassier, and no bluer.
- **On a moving camera:** no step at fixed distances, no grid-aligned stripes, no frame-to-frame flicker.

**Failing:**
- Any band along an unbroken swell crest, from any camera. Any glow on gentle faces from the raised view.
- Hue above 200°, saturation above 0.6, or red below 0.1 of the brightest channel: the signature of a long path through
  pure water.
- A band that looks the same with the sun 60° off the view, or with the sun behind the camera, has no phase function.
- Glow brighter than the sky directly behind the crest anywhere away from the sun's lobe: energy is not conserved.
- A uniform stripe the whole length of a crest regardless of its steepness. Hard edges at 0.25, 2.5 or 6 m.

**Unit tests the builder can add without a browser** [I].
- CPU mirrors of the march along r and the HG lobe on analytic surfaces.
- A sinusoid with a = 0.5 m and L = 54 m gives both terms 0 at view elevations from −30° to +10°.
- A 60°/25° wedge gives a sun lobe above 0 at its top 0.1–0.6 m, with a window only where θb + δ > 41.4°.
- K at s = 2 m gives hue 165–195°.

## Decisions for others, and risks

- **The Canyon's water** [owner]. The question calls it clear tropical. The standing colour decision (2026-09-29)
  made the Canyon Nazaré-like, and green. The glow should take whichever the owner holds. Both are given above.
- **The lip's ×8** [coordinator or owner]. Leave it unless the owner reopens it (§3).
- **Risks.**
  - The total-internal-reflection edge and the lobe can sparkle where the height field is noisy. Use the macro normal
    and the smoothstep softening.
  - The sun lobe near θ = 0 is very bright (p = 26 sr⁻¹) and can blow out exposure. That is real (a sun-glare halo),
    but the HG peak overshoots the measured function at the smallest angles (Web Book). Clamp p at about 5 sr⁻¹ [I].
- **Nothing here touches the solver**, so rule 1 holds.

## Sources

- Pope & Fry 1997, pure-water absorption data: https://omlc.org/spectra/water/data/pope97.txt
- Gordon 1989, L&O 34(8), Kd ≈ 1.0395 (a + b_b): https://misclab.umeoce.maine.edu/ftp/classes/OO2015/Readings/Gordon_L&O1989.pdf
- Ocean Optics Web Book, the Henyey–Greenstein page (g = 0.924, b_b fraction 0.0170 vs 0.0183): https://oceanopticsbook.info/view/scattering/level-2/the-henyey-greenstein-phase-function
- Terrill, Melville & Stramski 2001, JGR 106 C8, bubbles and optical scattering: https://airsea.ucsd.edu/wp-content/uploads/sites/10/2019/06/2001_Terrill_et_al-Journal_of_Geophysical_Research__Oceans_vol_106.pdf
- Zhang, Lewis, Lee, Johnson & Korotaev 2002, L&O 47(5), bubble scattering: https://misclab.umeoce.maine.edu/ftp/classes/OO2013/Labs/Mie_Lab/CoatedParticle_Zhang/ZhangLO2002.pdf
- For contrast, a real-time ocean renderer's subsurface term (an artist tint, a pow(L·−V, 5) sun lobe, weighted by
  "pinch", no thickness): https://raw.githubusercontent.com/crest-ocean/crest/master/crest/Assets/Crest/Crest/Shaders/OceanEmission.hlsl
- The knowledge base: `docs/research/water-physics/underwater-colour.md` (per-spot dissolved and plankton terms),
  `lip-thickness-and-foam-2026-11-13.md` (void fractions), `graphics.md`, the consult log of 2026-10-01 (the ×8 ruling).
