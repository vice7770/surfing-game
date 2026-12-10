# Round G2: finishing the water's look

*Builder: Claude (Opus 5.5), wave track, 2026-12-09, from the [brief](BRIEF.md). Branch `claude/water-look`.*

## For Vicente

- Both switches are still off unless you add them to the address. Online they are always off. They change only the
  picture in Rich, never the water the board rides.
- **`?faceStreaks=on`**, the lines up a steep face:
  - The dark specks on the pool's face are gone. They came from the lines tipping the water's surface so far that it
    faced away from you, and the shader then drew it navy.
  - The lines are now about half as strong on the pool's face, and a little weaker on the Canyon. They fade where you
    look along a face, and they shrink on faces that lean far over.
  - In motion they move with the face. I saw no sparkle and no crawling.
  - One short dark dash on the pool's face is still there with every switch off. It is today's own fault, not the
    lines'.
  - It costs nothing I could measure.
- **`?waterGlow=on`**, light through a face:
  - I rebuilt the face part from the advisor's model. The light now bends into the water, travels through it, and
    leaves through the back only where the angle lets it out. It picks up the spot's own colour on the way. The sun
    adds a bright patch only when it sits close behind the face.
  - On the Canyon it shows nothing you can see. The Canyon's faces are at most about 33° steep, and the glow needs
    about 45° or more. I could not make the drawing fake a steeper face, so I stopped there.
  - It never draws a band on a swell. Nothing changes with the sun behind you.
  - The glow under the pool's thrown lip is unchanged from G1.
  - It costs between nothing and about 1.5 ms per frame on the GPU. The machine was busy, so the numbers are noisy.
- Where to look (any port you serve the game on):
  - streaks, pool: `/?thrownSheet=smooth&lipShade=slab&faceStreaks=on`, Big, Thrown lip;
  - streaks, Canyon: `/?canyonWaves=true&barBreak=vb&faceStreaks=on`, Big, the inner bar's faces as they steepen;
  - glow: add `&waterGlow=on` to either.

## The switches

| Switch | What G2 changed | GPU time per frame | Rule 1 |
| --- | --- | --- | --- |
| `?faceStreaks=on` | The speck fix (a limit on the layer's tilt so the normal never turns past the eye, both meshes); the strength fades with the view's grazing angle (0 → 0.8) on both meshes and with the face's lean (× cos) on the swept barrel; `textureGrad` with the layer's own footprint | within noise, see [Cost](#cost) [M] | identical [M] |
| `?waterGlow=on` | The face part replaced by the advisor's model: the refracted ray marched to the back, the critical angle there, the spot's diffuse attenuation, a Henyey–Greenstein sun lobe (g = 0.924, capped at 5 sr⁻¹) on the height field's normals; early-outs on gentle water. The lip strips keep G1's ×8 path | +0.3 to +1.5 ms on the Canyon, inside its noise [M]; the pool not timed | identical [M] |

Code: `src/scene/water/faceStreaks.ts`, `waterGlow.ts` (with its new test `waterGlow.test.ts`), `lookSwitches.ts`
(the face gain 0.35 → 1, used only with the glow on), `WaterSurface.ts` (the glow's uniforms and the spot's optics),
the dev stills tool `src/dev/lookStills.ts` (per-variant `tune`, `start`'s time of day, `sun(height, direction)`).

The advisor's read, committed unchanged: [advisor-glow.md](advisor-glow.md).

## Contact sheets

| Sheet | What it shows |
| --- | --- |
| [sheet-1-specks.jpg](sheets/sheet-1-specks.jpg) | The pool's face from the shoulder, cropped: G1's specks, G2 without them, G1 with `?tubeLook=merge` (the control), all off |
| [sheet-2-streaks-strength.jpg](sheets/sheet-2-streaks-strength.jpg) | Off, G1, G2 on four cameras: the pool from the shoulder and from the front, the Canyon raised 9 m and the new Canyon front at 1.6 m |
| [sheet-3-streaks-motion.jpg](sheets/sheet-3-streaks-motion.jpg) | 8 stills 1/30 s apart from one camera, on the pool's face and on a Canyon face |
| [sheet-4-waterGlow.jpg](sheets/sheet-4-waterGlow.jpg) | The glow on the Canyon (beach, water, raised 25 m, the sun behind the camera), off, on and on ×100; the pool's lip strips |

All stills are 1280 × 720, shot in Rich with `?lookStills` [M]. Δ below is the mean absolute difference from the
switches-off still, in 0–255 per channel, with the share of pixels that differ by more than 4 and by more than 16.

## Item 1, the streaks

### The specks' cause [M]

- In `waterBodyFragment`, the water's body colour is drawn only where the shaded normal faces the eye
  (`dot(N, V) > 0`). Elsewhere it falls back to the navy deep reflectance.
- Seen along the pool's face, the streak layer's slope tipped the swept barrel's normal past the eye in thin lines.
  Those pixels drew navy.
- Checks:
  - `textureGrad` with the layer's own footprint (the mip-seam idea) changed nothing: Δ 0.00 against G1's specks.
    I kept it, because the implicit derivatives inside the branch were wrong anyway [I].
  - A guard on the tank water alone changed nothing (Δ 0.04 of 5.34). The pool's face is drawn by the swept barrel.
  - G1's code with today's `?tubeLook=merge` (its normal guard, `GUARD_VIEW_COS` 0.03) removed them.
- The fix: on both meshes, the layer's tilt is scaled down where it would carry the normal within 0.03 of facing away
  (`FACE_STREAK_FACING`). The specks are gone from G2's still ([sheet 1](sheets/sheet-1-specks.jpg)).

### The strength [M]

| Still | G1 Δ | G2 Δ | G2 >4 | G2 >16 |
| --- | --- | --- | --- | --- |
| pool-tube (shoulder, sea 28.25 s) | 5.34 | 2.46 | 16.6% | 4.4% |
| pool-front | 1.19 | 0.52 | 3.1% | 0.8% |
| pool-look | 0.27 | 0.06 | 0.3% | 0.0% |
| canyon-mid (GPU, sea 625.15 s) | 2.85 | 2.47 | 12.6% | 4.7% |
| canyon-front (new, 1.6 m on the water) | 2.44 | 1.31 | 7.2% | 1.9% |
| w1cam (sea 614.15 s) | | 0.12 | 0.1% | 0.0% |

- G1's figures for the Canyon reproduced exactly on G1's build (2.85, 5.34), so the GPU tier's Canyon is the same
  sea from run to run [M].
- The model: the strength fades from 0 to full as `|N·V|` goes from 0 to 0.8 (`FACE_STREAK_VIEW`), on the macro
  surface. On the swept barrel it is also scaled by the face's own `|N.y|`, so a face leaning far over carries less.
  The gain stays 1.5. These two set a view- and slope-dependent strength instead of one gain [I: by eye, provisional].

### In motion [M]

- 8 stills, 1/30 s apart, one camera: the pool from the shoulder at sea 28.25–28.48 s, the Canyon front at sea
  625.15–625.38 s ([sheet 3](sheets/sheet-3-streaks-motion.jpg)).
- By eye: the lines move with the face. No sparkle, no lines crawling across it.
- Frame to frame, the streaks' own contribution (on minus off) correlates at about 0 on the pool (−0.11 to 0.05) and
  0.055–0.084 on the Canyon. The high-pass detail correlates 0.10–0.14 with streaks against 0.16–0.21 without.
  These numbers drop for real motion and for shimmer alike, so they do not separate them [I]. The eye check is the
  verdict.
- Today's own: a large navy sliver shows on the pool's wall in frame 2 with every switch off too.

## Item 2, the glow

### What was built [M: the code and its tests]

Following the advisor's §3 (face part only):

1. **The refracted ray.** The view ray is refracted into the face (n = 1.333) on the height field's normal and
   marched through the crest (samples at 0.1, 0.25, 0.5, 0.85, 1.3, 2, 3 and 5 m). At the exit it refracts out
   through the back. Total internal reflection is tested there: the light gets out only if `dot(r, back)` exceeds
   cos 48.6° = 0.661 (smoothed from 0.60 to 0.72). The sky seen through the back is read from the environment map.
2. **The spot's attenuation.** The light is filtered by `exp(−K s)`, with K the spot's diffuse attenuation
   (absorption plus backscatter, `diffuseAttenuation`). The Canyon uses the advisor's K = (0.401, 0.147, 0.194) m⁻¹.
   No ×8 on the face. The uniforms follow `setOptics`, so each spot has its own colour.
3. **The sun lobe.** A second march toward the sun finds where sunlight enters the back. The light refracts in,
   and Henyey–Greenstein (g = 0.924, capped at 5 sr⁻¹) scatters it toward the eye. It is weighted by the particle
   scattering `1 − exp(−b_p s)`, with b_p the spot's turbidity. Normals come from the height field, not the ripples.
   It counts only where that back is turned from the eye. Light entering the face you look at is already the
   body's own colour.
4. **Early-outs.** Nothing runs below a 15° face. The fade is 15° to 25°. Nothing runs on the back face, under foam,
   or where the refracted ray dives steeper than 0.6.

The CPU mirror (`faceGlowGeometry`) and the tests in `waterGlow.test.ts` check this [M]:
- refraction and the critical angle;
- the lobe's values: 1.87 sr⁻¹ at 10°, 0.29 at 20°, 0.029 at 45°, capped at 5;
- a swell (a = 0.5 m, L = 54 m) stays dark with the sun from −30° to +10°;
- on wedge crests, a 60°/25° face lights, an 89°/30° one more, a 33°/20° one nearly not; the sun behind the eye gives 0;
- the colour through 2 m: Canyon hue 160–175°, pool 180–195°, saturation below 0.45.

### On the Canyon [M]

- **The faces are too gentle.** Over 37 s of Canyon B Big `vb` on the GPU tier (sea 626–662 s), the height field's
  steepest face was 22–33° (slope 0.40–0.65, from 0.5 m differences, every 8 m along the crest). §4 asks for a glow
  only above about 45°.
- At the steepest face found (x = −32 m, z ≈ −56 m, sea 626.15 s, seen from 1.2 m up at z = −40 m), the CPU mirror
  gives a lobe of 0.012 sr⁻¹ at most. On the steepest part the march toward the sun finds no back to enter.
- Stills, Canyon B Big `vb`, GPU tier, sea 626.15 s, the sun 6° up (the photo sky's elevation) ([sheet 4](sheets/sheet-4-waterGlow.jpg)):

| Camera | The sun | on Δ | on ×100 Δ |
| --- | --- | --- | --- |
| Beach, 2 m up, looking seaward | seaward, behind the waves | 0.09 (0.2% > 4) | 0.37 (1.2% > 4) |
| Water, 1.2 m up, at the steepest face | seaward | 0.00 | 0.03 |
| W1's raised camera, 25 m | seaward | 0.00 | 0.00 |
| Beach | behind the camera | 0.00 | 0.00 |
| Water | behind the camera | 0.00 | 0.00 |

- **Hue and saturation**, measured on pixels that changed by more than 4:
  - at gain 1 (beach): 2996 pixels, mostly at the horizon line. The light added is too faint to give a hue (Δ about 5).
    The pixels sit at hue 61°, saturation 0.02.
  - at ×100 (beach, the debug setting): the light added has hue 60°, saturation 0.81. The pixels it lands on read hue
    184°, saturation 0.15. Water camera ×100: added 67°, 0.84; pixels 185°, 0.19.
  - The added light is yellow because the sun at 6° is orange, and the paths through the Canyon's thin crests are
    short [I]. The green from K needs metres of water. The tests show it over 2 m.
- Against §4:
  - Pass [M]: no change on swells and none from the raised 25 m camera; nothing with the sun behind the camera; the
    pixels it touches sit at hue 184–186° and saturation 0.15–0.19, inside 160–195° and at most 0.45.
  - Not met: §4 also asks for a glow on faces steeper than about 45°, in the top 5–30% of the wave, strongest
    within about 20° of the sun. The Canyon never builds such a face, so there is nothing to show [M]. Its expected
    colour (about 168°) is therefore not seen in a still, only in the tests [I for the game].
  - Steps at the march's samples: none seen on these stills, but the glow barely shows on them, so this is not
    tested on a face that glows [I].
- **I stopped this part here**, as the brief asks. Drawing alone cannot give the Canyon a 45° face. The physical glow
  will show only when the solver builds steeper clean faces [I].

### On the pool [M]

- Pool Thrown lip, CPU tier, sea 28.25–36.25 s, from the shoulder, front, backlit and tube cameras: the face part
  changes Δ 0.04–0.10.
- Under the lip (G1's camera, sea 36.25 s) the lip strips keep G1's ×8 glow: Δ 2.67 (G1 measured 3.26 on its own
  sea time). The light added is hue 41°, saturation 0.81; the pixels read hue 181°, saturation 0.26.
- The pool's face is drawn by the swept barrel, which the face part does not touch. The advisor's pool colour
  (about 188°) applies to the tank water only.

### Today's own, seen while shooting [M]

- With a low sun straight behind the waves, the default crest light (`CREST_SCATTER`) draws a cyan band along the
  Canyon's face with every switch off (`glow-low-beach-off`, the water and beach cameras). The advisor's §2 describes
  this kind of band. I did not change it; it is a default.
  - **Corrected in round G3 (the builder)** [M]: the band is not the crest light. With the crest light removed
    (`?waterGlow=on` since G3) the band is unchanged (Δ 0.08), and with the caustic map held at 0 it is gone. It is the
    caustics: the bed's light focused at the face's foot. I named the crest light here without testing it. See
    [G3's README](../water-look-g3/README.md).

## Rule 1: the bytes

G1's byte probe (`docs/research/thrown-lip/bytes-probe.ts`), bundled from this round's final code, run one process at
a time with no stability report running, each sea for 40 s with the switches off and with
`&waterGlow=on&faceStreaks=on&tubeShade=on` [M]:

| Sea | Probe arguments | Off | On | G1's hash |
| --- | --- | --- | --- | --- |
| Canyon B `vb` | `--spot canyon --search "?canyonWaves=true&barBreak=vb"` | fbbfd48656032a5e | fbbfd48656032a5e | fbbfd48656032a5e |
| Canyon C | `--spot canyon` | 95ca223f8a7388cb | 95ca223f8a7388cb | 95ca223f8a7388cb |
| Pool ref | `--spot pool --search "?poolSize=ref&tubeForm=early"` | d924eb07c66a1e86 | d924eb07c66a1e86 | d924eb07c66a1e86 |
| Pool Thrown lip | `--spot pool --waves thrown --swell big` | 293bc508b7107f75 | 293bc508b7107f75 | 293bc508b7107f75 |
| Pool training | `--spot pool --waves training --swell medium` | 05b08eae0bf4139d | 05b08eae0bf4139d | 05b08eae0bf4139d |

All ten runs equal G1's table. As G1's check noted, the probe runs the simulation, not the drawing code, so this shows
that the water the board rides is unchanged; the drawing changes themselves are checked by the stills.

## Cost

GPU time per frame (`EXT_disjoint_timer_query_webgl2`), median / q1 / q3 over 40 rounds, ms [M]. Other processes
kept the machine busy (load about 8.7), so differences under about 1 ms are inside the noise.

| Camera | off | `?faceStreaks=on` |
| --- | --- | --- |
| Pool shoulder [40, 1.2, −169] → [50, 0.9, −173.5] | 6.27 / 4.97 / 6.65 | 6.38 / 5.68 / 6.66 |
| Pool tube | 6.2 / 3.33 / 6.73 | 5.82 / 3.05 / 6.87 |
| Canyon W1 raised | 6.8 / 4.8 / 7.47 | 6.83 / 4.94 / 7.61 |
| Canyon mid camera | 6.35 / 5.15 / 7.29 | 6.72 / 5.66 / 7.35 |

| Camera (Canyon B Big `vb`, GPU, sea 626.15 s, the sun 6° up seaward) | off | `?waterGlow=on` |
| --- | --- | --- |
| Raised 25 m [−30, 25, −30] → [−95, 0, −95], first build | 6.99 / 5.52 / 7.73 | 7.17 / 6.03 / 8.01 |
| Raised 25 m, final build | 6.83 / 5.44 / 7.49 | 7.16 / 5.81 / 8.11 |
| Beach [−110, 2, −95] → [−110, 1, −160], first build | 5.57 / 4.07 / 6.8 | 7.06 / 5.12 / 8.29 |
| Beach, final build | 4.85 / 3.29 / 7.29 | 4.32 / 3.34 / 7.71 |

The final build only adds a test to the sun lobe ("a back turned from the eye"), so the four glow rows measure much
the same work. They span −0.5 to +1.5 ms. The cost is at most about 1.5 ms and may be near nothing [M, noisy].

## Tests

- `npx tsc --noEmit -p tsconfig.json` and `-p server/tsconfig.json`: clean [M].
- `npx vitest run src/scene/`: 98 files, 816 tests pass, among them `lookSwitches.test.ts` (each switch changes only
  its Rich programs; off, each is as before) and the new `waterGlow.test.ts` [M].

## Not done, or not verified

- The glow's face part shows nothing on the Canyon, because its faces stay under 33°. Its colour in the game is not
  verified; only the tests check it [M for the tests, I for the game].
- The glow's GPU cost on the pool was not measured.
- The glow's face part on the tank water at the pool, and on other spots, was not shot.
- The streaks' strength (`FACE_STREAK_VIEW` 0.8, × cos on the barrel, gain 1.5) is set by eye [I].
- The motion check is by eye on 8 stills per sea; the correlation numbers do not separate motion from shimmer [I].
- Today's faults left alone: the short dash and the navy sliver on the pool's face, the crest light's cyan band on
  the Canyon with a low sun behind the waves.
- No one has played with either switch yet.

## The coordinator's check

*Claude (coordinator, wave track), about 03:43 UTC, 2026-12-09. The builder's text above is unchanged.*

- **The branch** [M]: head `d5f57390` on the remote, as handed back. All three commits carry the trailer.
- **The scope** [M, read in the diff]:
  - The diff touches only drawing code, the stills tool, the tests and the docs.
  - `src/main.ts`'s online pins, the solver, `PhysicalMode` and the rider are unchanged.
  - The glow's new uniforms join a program only with the switch on. `applyGlowOptics` writes only the glow's own
    uniform object.
  - The face gain's new value (1, was 0.35) is read only by the face glow.
- **Types and tests** [M, run again]:
  - `tsc --noEmit` is clean on `tsconfig.json` and `server/tsconfig.json`.
  - `lookSwitches.test.ts` and `waterGlow.test.ts` pass, 11 of 11. I did not run the whole scene suite again.
- **Rule 1** [M, the probe's ten files]: in every sea, the switches off and on give the same hashes, and each final
  hash equals G1's table. The probe steps the simulation only, and G2 changes no solver file.
- **The advisor's copy** [M]: byte for byte the answer it gave.
- **Names and paths** [M]: no local path, and no other game's name, in G2's files or commit messages.
- **The sheets, by eye,** agree with the text above:
  - **Sheet 1:** the specks are gone. The short dash left is in the all-off still too. In the control still with
    `?tubeLook=merge`, the dash is gone too [M, one still].
  - **Sheet 2:** the streaks are weaker at both spots.
  - **Sheet 3:** the lines move with the face. Thumbnails cannot show fine shimmer, so motion at full size is still for
    Vicente's eye.
  - **Sheet 4:** the Canyon is unchanged, even at ×100, and no swell carries a band from 25 m. Nothing changes with
    the sun behind the camera, and the glow under the pool's lip is as G1 left it.
- **The Canyon's faces** [M by the builder; the reading is mine]:
  - The glow is right to show nothing on faces of 22–33°.
  - The local study found the same: a glow and streaks need steep faces and thin lips.
  - Steeper faces are wave shape work, which waits for Vicente.
- **Today's own faults, found here and not changed:**
  - **The default crest light** draws a cyan band under a low sun behind the waves. It comes from the same level march
    and loose guard the advisor found in G1's glow (`CREST_STEEPNESS` 0.01–0.05). The next round takes it on, behind
    the switch.
    - **Corrected by the coordinator, about 04:28 UTC** [M, G3's sheet 1]: the band is not the crest light. I repeated
      the builder's untested claim here. Round G3 removed the crest light under `?waterGlow=on` and the band stayed
      (Δ 0.08). With the caustic map held at 0 it was gone. It is the caustic light on the bed, focused at the face's
      foot.
  - **The pool face's short navy dash** is one of the navy outlines that the dev switch `?tubeLook=merge` guards
    (ruling 10, 2026-11-11).
- **Accepted as built, behind its switches.** Nothing changes a default. The switches stay off until Vicente has
  looked at them.

## Later change: round G8 (2026-12-10)

`?faceStreaks=on` now sums its two flow-map phases at constant contrast (`faceStreakPhaseKeep`). Summed linearly, the
streaks faded to 71 % of their contrast and back each second, and the sun's glint on the face flickered between solid
and striped. Vicente read this as foam disappearing and reappearing. See [round G8](../look-fixes/README.md).
