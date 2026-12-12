# Round uniform-keep: a cached program finds its own uniforms

**The ask:** round G15 found a bug in today's default and reported it. His answer (2026-12-12, about 18:10 UTC) was to fix it as its own round.

**The branch:** `claude/uniform-keep` from his ride build d8f5142d, so it merges on its own.

## Builder, Claude Opus 5.5 (2026-12-12, 18:25–19:25 UTC, signed)

### The cause (three.js 0.186.1)

`WebGLRenderer.getProgram` (`three/src/renderers/WebGLRenderer.js`) keeps one uniforms object per material.

- **Line 2253**, `materialProperties.uniforms = parameters.uniforms;`, runs only in the branch that compiles a new program, right after `material.onBeforeCompile( parameters, _this )` (line 2248).
- When a cache key comes back whose program the material already holds, line 2257 (`const uniforms = materialProperties.uniforms;`) hands that program the object of the material's last compile.

So a program whose compile added a uniform only while a switch was on finds the uniform missing when it comes back after a compile with the switch off. three skips it, and the program draws with the last value the GL program held. A sampler keeps the unit it had, whatever texture sits on that unit now. Values that change while the program is away (a spot's optics, a slider) never reach it.

### The audit

**These compiles add uniforms only under a switch, a look or a route:**

| Material | What it adds under a condition |
| --- | --- |
| the tank (`WaterSurface`) | Rich: `lookTuneUniforms`, the haze; `?waterGlow` (`faceGlowUniforms`), `?bedDetail`, `?bedFade`, `?tubeShade`, `?farWater`, the rock floor |
| the barrel-hole fallback | the same, through the tank's compile |
| the edge band (`EdgeBand`) | the same, through the tank's compile |
| `SpotSeabed` (both materials) | the haze route; the sand texture (`sandTide`, `canyonSandDetail`) |
| `FarFieldOcean` | the haze, by look |
| `SweptBarrelMesh` | the haze route; `?tubeShade` |
| `SpillingCurlMesh` | the haze route; the rock floor |
| `RollerFrontMesh` | the haze route |
| `LipSheetMesh` (Rich and slab) | the haze route |
| `SpraySheetMesh` | its Rich set |
| `hazeMaterial` (`hazeLand.ts`) | the haze, for every scenery material it wraps |

**Already safe:**
- The see-through set, which round G6 had put into the tank's shared map.
- G15's `?faceLight`, on its own branch, whose uniform sits in the base set.

### The fix

`src/scene/water/keptUniforms.ts`, `keepCompiledUniforms(material)`:
- It wraps the material's `onBeforeCompile`.
- After each compile it adds every uniform an earlier compile was handed that this one was not.
- The last compile's object therefore holds every uniform any of the material's programs needs, so whichever program comes back finds its own.

**What it does not change:** no shader text, and no cache key. A program ignores the uniforms it does not declare. Where two compiles hand the same name, the newer object is kept; the materials hand each name one shared object.

**Where it is applied:** at each material above, after its own `onBeforeCompile` is set. For `hazeMaterial` it is applied after the haze's wrapper, so the haze's uniforms are kept too.

This is the one generic change rather than moving each set into each material's base uniforms. It covers every condition in the table, including the look's and the haze routes, and any switch added later.

### Evidence [M]

- **The bug, as three's rule:** [keptUniforms.test.ts](../../../src/scene/water/keptUniforms.test.ts).
  - The test compiles on, then off, then on again with the same material. It checks that every uniform the `on` program declares and was handed is in the last compile's object, as the same object.
  - It covers the tank, the band and the fallback, for `?waterGlow`, `?bedDetail`, `?tubeShade`, `?bedFade` and `?farWater`, and the look (Rich after Classic).
  - **Without the fix** (the helper made a no-op), it fails: `waterGlow tank: [ 'waterGlowAttenuation', … ]` missing.
  - **With the fix:** 3/3.
  - A source check counts the helper at every site in the table.
- **Shader source and keys unchanged:** [digest.test.ts.txt](digest.test.ts.txt) hashes the key and both shaders of 192 programs: the tank, band and far ocean, over 64 settings (every look switch off and on; `?mapEdge`, `?rippleKeep`, `?barEdge`, `?farWater`; Classic and Rich). The sha256 is the same as d8f5142d's: `b757f7cd…278d4b78`.
- **His address's look, one held frame, byte for byte** ([held-hash-probe.js.txt](held-hash-probe.js.txt) after [prep-probe.js.txt](prep-probe.js.txt)).
  - The setup:
    - the `lookStills` page at his address, High;
    - Canyon big, sea 353.91 s, the midday sun;
    - 1280×720, the RGBA bytes hashed;
    - three cameras: the side view, his riding camera at the forming face, and his 23:24 camera.
  - **The same three hashes before and after the fix, twice each:**
    - side `58e801ae…`;
    - ride `4720ad36…`;
    - his `da7d6c39…`.
  - The two trees were served in turn on the same port and page, alternating base, fix, base, fix.
- **Live toggles** (on, off, on again, in the page):
  - The fix and the base give the same hashes for `?waterGlow`, `?bedDetail` and `?bedFade`.
  - The GL program keeps the last values it was given, so with static values the stale program draws the same frame.
  - A live change of the glow's or the fade's values at these midday views did not change the frame, even without a swap. The live demonstration is therefore not shown at these views. The unit test above is the evidence for the mechanism.
- **The tests touched,** each file alone under `nice -n 10`:
  - `EdgeBand` 11, `FarFieldOcean` 4, `LipSheetMesh` 13, `RollerFrontMesh` 8, `SpillingCurlMesh` 11;
  - `SpotSeabed` 4, `SpraySheetMesh` 3, `WaterSurface` 24, `SweptBarrel` 12, `SweptBarrelMesh` 19;
  - `barEdge` 4, `bedFade` 15, `farWater` 8, `hazeLand` 10, `mapEdge` 5, `waterGlow` 5;
  - `waterLooks` 30, `textureUnits` 4, `richHorizon` 5, `rippleKeep` 9, `foamFreshness` 12, `lookSwitches` 6, `seeThrough` 10;
  - `waterLight` 5, `rockBed` 13, `foamLook` 11, `foamAlbedo` 23, `surferMaterial` 4;
  - `keptUniforms` 3;
  - all passing, and `tsc` clean.
- **One test changed:** `farWater.test.ts` compared the whole compile, uniforms included, after on and off. Off again now also carries the far water's uniforms, which it keeps for a cached program and does not declare. The test now checks that the program and key are today's and that today's uniforms are all there.

### Merging with G15

`claude/look-g15` adds `faceLightUniforms` to the tank's base set and its cache key after `barEdgeProgramKey()`. The two branches touch different lines of `WaterSurface.ts`: the fix adds one call before the tank's cache-key line, and one before the fallback's.

## Coordinator's review, Claude Opus 5.5 (2026-12-12, about 20:28 UTC, signed)

**Verdict: passes. It goes into his ride build at his word of about 19:20 UTC ("Yes, if it passes").**

- **The cause** is three's rule as cited: `getProgram` sets `materialProperties.uniforms` only when it compiles (line 2253). A program that comes back from the material's cache draws with the last compile's object (2257). `uniformsList` is then rebuilt from that object by `seqWithValue`, so a uniform the object lacks is never uploaded.
- **The fix is sound.**
  - The wrapper only adds names the current compile lacks, so three's own uniforms (a fresh clone each compile) are never replaced.
  - A program uploads only the uniforms it declares, so the extra entries cost nothing per frame.
- **The cache key holds.** Wrapping `onBeforeCompile` changes its `toString()`, which is three's default program key (`Material.customProgramCacheKey`).
  - Every wrapped material sets its own `customProgramCacheKey`.
  - `hazeMaterial` captures the original source before it wraps, so no key moves.
  - No two materials can share a program through the wrapper's source.
  - Checked at every site in the table.
- **The evidence stands:**
  - the unit test fails with the helper made a no-op;
  - 192 programs keep the same key and shader digest;
  - his address's held frames are byte-identical at three cameras.
- **Not shown live,** as the builder says. The mechanism's evidence is the unit test.
