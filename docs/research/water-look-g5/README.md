# Round G5: the white web, the low-sun trace, the coral rings

*Builder: Claude (Opus 5.5), wave track, 2026-12-09, from the [brief](BRIEF.md). Branch `claude/water-look`.*

## For Vicente

- **The white web is foam, not light.** [M]
  - It is the foam's lace pattern. The foam left behind after the waves break is drawn as a white net.
  - Turn the lace off and the web is gone. Turn off the caustics, the sun's glitter, the sun's shine or the sky's
    reflection, and the web stays. [M]
- **It is too bright.** [M, with sourced numbers]
  - The game paints that old foam almost white (it reflects 84 % of the light).
  - Real old foam is a thin film of bubbles. It reflects about 10–18 %. The water under it still shows through. [S,
    the numbers already in `foamAlbedo.ts`]
  - So over bright shallow water, real old foam is faint. Ours is a hard white web. This is wrong. [I]
- **One new switch: `?thinFoam=on`.** Off unless you add it to the address. Always off online. Rich only. Classic is
  unchanged.
  - It draws old foam as a thin film over the water. Fresh white water stays as it was.
  - The web becomes a faint lace (sheet 2). At the Canyon's inside it keeps about 40 % of its contrast. At the Beach
    about half, and the Point a third. [M]
  - At Padang's reef the net is young foam (air still under it), so the switch changes it only a little. [M]
  - Its cost is within the noise. [M]
- **The sunset trace (`?causticSun=on`): nothing kept.** [M]
  - I tried the three ideas from G4. All of them make the trace fainter. None removes its yellow-green colour, so none
    passes all of the advisor's checks. The rules said: then keep none.
  - The best was a small blur of the light at a low sun. By eye it almost hides the trace (sheet 3).
- **The coral rings (`?bedDetail=on`): fixed.** [M, by eye]
  - The dark cracks are now cut into short arcs, with changing width and darkness. They no longer close into rings
    (sheets 4 and 5).
  - The Point's sand is unchanged, pixel for pixel. [M]
- **Where to look:** `/?canyonWaves=true&barBreak=vb&thinFoam=on` at a high sun, on the inside or near the beach. Then
  Padang with `&bedDetail=on`. Whether `?thinFoam=on` becomes the default is your call.

## Item 1: the white web

### How it was found [M]

Each row of [sheet 1](sheets/sheet-1-web-layers.jpg) is one held frame, drawn again with one layer turned off. The
layers were turned off in a local, uncommitted copy of the tank's program (a dev hook in `WaterSurface` that edits
the compiled Rich fragment). The hook is not in the branch.

"Web" below is measured on the today still: the pixels whose luminance stands more than 6 levels over its 49-px box
mean. **webHP** is the mean of that high-pass luminance over the web's pixels (today's web: 8–19 levels). A layer that
draws the web takes webHP to about 0 when it is off.

| Layer turned off | Canyon inside | Canyon beach camera | Padang reef | Beach, paddling out | Beach shallows |
| --- | --- | --- | --- | --- | --- |
| today (nothing off) | **13.9** | **19.3** | **13.4** | **9.2** | **7.6** |
| caustics held at 0 | 13.8 | 18.9 | 13.4 | 8.9 | 7.5 |
| the sun's glitter | 8.5 | 14.7 | 11.3 | 8.7 | 2.7 |
| the sun's direct specular (glitter included) | 6.4 | 12.6 | 10.1 | 8.0 | −0.4 |
| the sky's reflection | 15.6 | 20.5 | 14.8 | 10.7 | 8.8 |
| the bed's albedo (set to deep water) | 31.2 | — | 15.5 | — | — |
| **the foam's lace** (its cover set to 0) | **1.1** | **1.0** | **0.8** | **0.7** | 2.8 |
| Foam simple (the field as a plain tint, no pattern) | 1.0 | 1.1 | 0.6 | 0.8 | 1.3 |

- Rows of the image measured: Canyon inside 230–720; Canyon beach 440–720; the others 200–720. The web is 10 %, 21 %,
  22 %, 11 % and 0.9 % of those rows.
- Cameras, all at a 48° sun, the photo's sky:
  - Canyon B Big `vb`, GPU tier, sea 626.15 s. The inside paddler, as G3 and G4 (0.5 m over the water at [−60, −35] →
    [−60, −1.5, −43], sun azimuth 20°). The beach camera, as G4 ([−110, 2, −95] → [−110, 1, −160], azimuth 0).
  - Padang medium, GPU, sea 215.47 s: the reef, 0.5 m over the water at [−50, −150] → [−47, −1.5, −158], azimuth 20°.
  - The Beach medium, GPU, sea 452.37 s (G4 did not shoot it): paddling out, 0.5 m up at [10, −45] → [12, −1.5, −53];
    the shallows, 1.6 m up at [0, −12] → [0, −0.7, −20]; azimuth 20°.
- Each still's own repeat at the end of its row (off again) differs by Δ 0.00–0.03.

**What draws it:** the foam's lace, `waterFoamCover` / `waterFreshFoamCover` (`foamPattern.ts`, `foamFreshness.ts`),
drawn in `waterFoamColor` by the Rich foam's line `diffuseColor.rgb = mix( waterUnder, foam colour, waterCover )`
(`richWaterGlsl.ts`). [M]
- The sun's glitter and specular add to it (the lace is rough, so it catches a broad sun lobe): off, the web keeps
  45–90 % of its contrast. [M]
- The Beach shallows are the exception: there the bright marks are the sun's glints on the ripples (the specular off
  takes them to 0). That is a real glint. [M]

**The foam under the web** (the foam field and the air drawn straight to the screen in the same frame) [M]:

| Place | Foam cover | Air (void fraction) | Depth | The foam's age to the drawing |
| --- | --- | --- | --- | --- |
| Canyon inside | 0.105, even across the view | not read | 1.0 m | aged [I: the switch below changes it fully] |
| Padang reef | 0.40–0.47 | 0.039–0.042 | 1.2–1.4 m | young (youth about 0.9) |
| Beach, paddling out | 0.45–0.56 | 0.003 | 1.6 m | aged |
| Beach shallows | 0.31–0.36 | 0 | 1.0 m | aged |

So the web is the foam field's cover, drawn as G4 of the plan drew it (§2.4: a cellular network whose covered share
equals the foam value). The foam field is physics (the solver's breaking and its two decays). I did not touch it.

### Right or wrong

- **The pattern is right in kind.** Foam left by breaking does lie as a lace with holes. [I]
- **The brightness is wrong for the aged foam.** [I, from sourced values]
  - `waterFoamColor` (`#d8f2e9`) has a linear luminance of 0.84. It is used directly as the albedo, and the Rich foam
    mixes it over the water as if it were opaque (aged foam at 80 % opacity, `foamFreshness.ts`).
  - Measured whitewater reflects about 0.50 at an active whitecap, 0.18 for thin foam, 0.10 for one bubble layer and
    0.03–0.10 after ten seconds [S: Dierssen 2019; Koepke 1984; Whitlock et al. 1982; through `foamAlbedo.ts`].
  - The foam under the web is aged: no air left under it at the Beach (and, inferred, the Canyon's inside). Drawn at
    0.84 × 0.8 = 0.67, it is about 4 to 20 times as bright as real foam of that age (0.03–0.18).
  - A thin layer also lets the water's own light through. The opaque mix takes that light away. Over bright shallow
    water this turns a faint film into a hard white net.
- **Padang's reef is young foam** (air still under it). A bright, dense lace there is closer to right. It is still
  brighter than the sourced 0.50. `?foamAlbedo=on` (step 5i) already addresses that, and turns it grey (sheet 2).
- **What would settle it fully:** a photograph from a paddler's height over a sandy inside, 10–30 s after a set, with
  the sun high. [not done]

### The fix: `?thinFoam=on` [M: the code; the stills]

`src/scene/water/thinFoam.ts`, run on the tank's Rich program after every other foam rewrite:
- The aged share of the cover is 1 − the foam's youth (`foamYouth`: the drawing's own clock, from the air and the
  cover), and not the spilling roller's band.
- That share is drawn as a thin, non-absorbing layer of reflectance R = `FOAM_REFLECTANCE.aged` = 0.18 (the sourced
  thin-foam value already in the code) and transmission T = 1 − R over the water's albedo U, added as two layers
  add: **R + T²·U / (1 − R·U)**, per channel, in the foam colour's hue.
- Its gloss and the glitter's foam spread count only as far as the layer stops light, 1 − T² = 0.33. The rest of the
  pixel keeps the water's gloss. Measured on the prototype at the Beach, paddling out: with only the colour changed,
  webHP fell from 9.2 to 6.0; with the gloss and the glitter weighed too, to 4.8 (and to 2.0 with no foam gloss at
  all, which a layer of bubbles would not have [I]).
- Young foam (air under it, or a cover near saturation) is drawn as before.
- Nothing new is read or carried. The foam field, its youth and the physics are untouched. Off, the program is
  today's (test below).

The web with the switch [M] (webHP, today → on; and the rows' mean luminance):

| Camera | webHP | Mean luminance |
| --- | --- | --- |
| Canyon inside | 13.9 → 5.5 | 194.7 → 192.6 |
| Canyon beach camera | 19.3 → 5.2 | 183.3 → 177.0 |
| Beach, paddling out | 9.2 → 4.8 | 223.0 → 208.5 |
| Beach shallows (glints) | 7.6 → 5.2 | 228.4 → 227.9 |
| Padang reef (young foam) | 13.4 → 11.8 | 209.1 → 204.0 |
| The Point's lineup (sea 460.43 s, [0, −123]) | 12.9 → 4.0 | 198.4 → 189.6 |

Elsewhere at the Canyon (Δ against off) [M]:
- front camera: 0.12 at 48°, 0.05 at 6°. The wave's white water is young, and unchanged.
- raised camera: 2.23 at 48°, 1.82 at 6°. By eye the breaking band is unchanged, and the lace behind it is softer.

By eye (sheet 2): the inside, the Canyon's beach and the Beach read as clear water with a faint film of old foam. The
two other ways to draw it are shown beside it:
- Foam simple: a flat whitish tint, no structure.
- `?foamAlbedo=on`: a grey or dark web. Its file says why: under an opaque mix, an albedo below the water's own
  brightness turns the foam darker than the water.

## Item 2: the low-sun trace under `?causticSun=on` [M]

Front camera, 6° sun (sea 626.15 s), against the same frame with the caustics held at 0. The measures are G4's: Δ on
the raw pixels; per 16-px block row of rows 576–688, the brightest block over the row's median; the mean excess
R / G / B where the luminance excess is over 2. The held-at-0 still's own blocks reach 1.08.

| Option (inside `?causticSun=on`) | Δ (≤ 1) | Brightest block (about 1.08) | Excess R / G / B (red ≥ green) | 48°: the net's std, front / beach (0.55–0.8) |
| --- | --- | --- | --- | --- |
| as G4 built it | 1.03 | 1.158 | 8.4 / 9.6 / 0.6 | 0.67 / 0.67 |
| a. share × 0.7 | 0.77 | 1.110 | 7.1 / 8.0 / 0.5 | — |
| a. share × 0.5 | 0.56 | 1.086 | 6.1 / 6.8 / 0.4 | **0.35 / 0.35: fails** |
| b. the sun channel's cap 16 → 8 | 0.94 | 1.108 | 6.9 / 7.8 / 0.5 | 0.67 / 0.67 (no change) |
| b. cap 16 → 4 | 0.78 | 1.088 | 4.6 / 5.2 / 0.3 | 0.67 / 0.67 (no change) |
| c. blur at a low sun, σ 0.08 | 0.92 | 1.084 | 5.9 / 6.7 / 0.4 | 0.62 / 0.65 |
| c. blur, σ 0.12 | 0.88 | 1.075 | 5.2 / 5.8 / 0.3 | — |
| c. blur, σ 0.16 | 0.83 | 1.073 | 4.6 / 5.2 / 0.3 | — |

- **The blur** (c): the map's sun channel averaged over a 9-tap disc whose radius is the chop's smear of the refracted
  sun: σ · depth · (1 − cos i / (n cos t)) · sec² t. That is about 0.16 × depth at 6° and 0.04 × depth at 48° for
  σ 0.08, the advisor's rms slope (his §2: about 0.5 m at 3 m of water). Taps are skipped under half a texel.
- At 48° the blur kept the net: correlation 0.990 / 0.983, mean luminance 0.992 / 1.000 of today's. At 2° the trace
  stays gone (Δ 0.011). The cap did not change the 48° net at all, so no texel there passes 4 in these views [I].
- The darkest block stays above 1 − s in every option (0.95–0.96 red, 0.98 green).
- **None passes all three 6° checks.** Every option fails the colour check. The cap 4 and the blur also sit at the
  block limit (1.088 and 1.084).
- **Why the colour cannot pass this way:** all three options scale the sun's channel the same in red, green and blue.
  The residual's hue is fixed by the share and the water, not by its size.
  - In linear light the residual adds 0.013 / 0.038 / 0.003 over a base of 0.038 / 0.216 / 0.314. Against the base it
    is warm: red rises 33 %, green 18 %, blue 1 %. That fits an amber sun.
  - But the teal water's own green is six times its red, so in absolute terms the excess is green-dominant. It reads
    as yellow-green on teal.
  - So "red ≥ green" may not be reachable by any option that keeps the sun's colour. [I]
- **Kept: none**, as the brief says. `?causticSun=on` is unchanged.
- **The closest:** the blur at σ 0.08. It is sourced (the advisor's chop slope), passes Δ, passes 2° and 48°, sits at
  the block limit, and by eye almost hides the trace ([sheet 3](sheets/sheet-3-low-sun-trace.jpg)). The cap 4 is
  next. Whether the colour check should be "red ≥ green" or "warm against its own base" is the coordinator's call.

## Item 3: the coral rings under `?bedDetail=on`

**Cause** [M, the code]: each crack is a level set of one smooth value noise (|n − 0.5| < width). A level set of
smooth noise closes around every peak and every hollow, so the cracks draw as thin loops and rings.

**Change** (`bedDetail.ts`, `BED_CRACKS`, inside the existing switch) [the constants: I, by eye]:
- a second warp of the crack's domain (0.5 m over 1.1 m), which bends the loops;
- a gate of value noise over 0.9 m, open between levels 0.42 and 0.62, which cuts each loop into arcs;
- the width swinging by ±50 % over 0.6 m, and the darkness falling to 40 % of itself over 1.3 m.

**Stills** (48° sun, azimuth 20°, 0.5 m over the water, looking 8 m ahead and 3 m right) [M]:

| Still | Δ, G3's cracks against off | Δ, G5's cracks against off |
| --- | --- | --- |
| Padang lineup [−50, −217], sea 215.47 s | 2.09 (>16: 1.6 %) | 1.66 (>16: 0.3 %) |
| Padang reef [−50, −150] | 0.47 | 0.42 |
| Padang inside [−50, −90] | 1.13 | 1.07 |
| The Point's lineup [0, −123], sea 460.43 s | — | G5 against G3: **0 pixels differ** |
| The Point, shallower [0, −70] | — | G5 against G3: Δ 0.02, shot as the first still of its call (not drawn again) |

- "G3's cracks" were drawn by restoring the old line in the same program (a local hook, not in the branch).
- **By eye** ([sheet 4](sheets/sheet-4-coral.jpg), [sheet 5](sheets/sheet-5-coral-crop.jpg)): at Padang's lineup, the
  rings are gone. The cracks read as broken, uneven dark grooves. Some short arcs still curve, but none closes. On the
  shallow reef and inside, the foam covers most of the bed, as before.
- **The Point's sand**: its bed is 0.3 broken and never cracked, so the change multiplies a zero there. Drawn again
  after the program had compiled once, G5 against G3 differ in 0 pixels.
- **The stills tool's first still:** the first variant shot in a call can differ from later draws of the same program
  (here up to 64 levels in about 23 000 pixels at the Point). Two later draws of either program are identical. So the
  Point was compared on later draws. [M]
- The Canyon's rock is cracked too, so it takes the same change. It was not shot.

## Rule 1: the bytes

G1's byte probe (`docs/research/thrown-lip/bytes-probe.ts`), bundled from this round's final code. It ran one process
at a time, with no stability report and no game page running. Each sea ran 40 s with the switches off and with
`&waterGlow=on&faceStreaks=on&tubeShade=on&bedDetail=on&causticSun=on&thinFoam=on` [M]:

| Sea | Probe arguments | Off | On | G1's hash |
| --- | --- | --- | --- | --- |
| Canyon B `vb` | `--spot canyon --search "?canyonWaves=true&barBreak=vb"` | fbbfd48656032a5e | fbbfd48656032a5e | fbbfd48656032a5e |
| Canyon C | `--spot canyon` | 95ca223f8a7388cb | 95ca223f8a7388cb | 95ca223f8a7388cb |
| Pool ref | `--spot pool --search "?poolSize=ref&tubeForm=early"` | d924eb07c66a1e86 | d924eb07c66a1e86 | d924eb07c66a1e86 |
| Pool Thrown lip | `--spot pool --waves thrown --swell big` | 293bc508b7107f75 | 293bc508b7107f75 | 293bc508b7107f75 |
| Pool training | `--spot pool --waves training --swell medium` | 05b08eae0bf4139d | 05b08eae0bf4139d | 05b08eae0bf4139d |

All ten runs equal G1's table.

The probe runs the simulation, not the drawing, so this shows that the water the board rides is unchanged. The stills
check the drawing.

## Cost

GPU time per frame (`EXT_disjoint_timer_query_webgl2`), median (q1–q3) in ms, n 30 each, the variants interleaved
round by round [M]. The surfer track's speed probes had ended; the load average was 2.8–5.6, and no stability report
ran. Differences under about 1 ms are noise here.

| Camera (48°) | off | `?thinFoam=on` | `?bedDetail=on`, G3's cracks | `?bedDetail=on`, G5's cracks |
| --- | --- | --- | --- | --- |
| The Point's lineup | 5.83 (4.67–7.22) | 5.85 (4.64–7.48) | — | — |
| Padang's lineup | 5.88 (4.83–7.23) | 5.29 (4.34–6.11) | 7.42 (6.26–8.90) | 7.33 (5.99–8.78) |

## Tests [M]

- `npx tsc --noEmit -p tsconfig.json` and `-p server/tsconfig.json`: clean.
- `npx vitest run src/scene/ src/dev/ src/game/PhysicalMode`: 117 files, 1159 tests pass, 2 expected failures. G4 had
  116 files and 1154.
- New and changed tests:
  - `lookSwitches.test.ts`: `?thinFoam=on` is read, off by default (`?thinFoam`, `=fix`, `?shallowWeb=fix` are not
    read), reaches the config, and is pinned absent online. With it on, only the tank's Rich program changes: the
    curl's, the barrel's and the lip's do not, and Classic's programs are unchanged. Off, every program is as before.
    The roller's band stays opaque.
  - `thinFoam.test.ts`: the layer's sourced reflectance; R over black water; brighter than the water, below its 0.84
    paint, never past white; only the aged share; the rewrite once, and a throw without the foam's line.
  - `bedDetail.test.ts`: the cracks' gate and constants are in the program, and every new term multiplies the crack,
    which is 0 on an uncracked bed.

## Files

- New: `src/scene/water/thinFoam.ts`, `thinFoam.test.ts`.
- `lookSwitches.ts` (the sixth switch), `SurfZoneSimulation.ts` (its config field), `src/main.ts` (the online pin),
  `PhysicalMode.ts` (a comment), `WaterSurface.ts` (the rewrite on the tank's Rich program).
- `bedDetail.ts` (`BED_CRACKS`), `bedDetail.test.ts`.
- The name: the brief suggested `?shallowWeb=fix`. The fix is not about shallow water, but about how aged foam is
  drawn anywhere, and the other look switches take `=on`. So it is `?thinFoam=on`.

## Not done, or not verified

- **Item 2 keeps nothing.** The closest option, the blur at σ 0.08, is not in the branch. Its prototype is a local
  shader edit only.
- No photograph was compared for the aged foam's look (what would settle item 1's judgment).
- `?thinFoam=on` is drawn on the tank only. The far ocean's lace, the curl's foam and the swept barrel's foam keep
  today's drawing.
- The Canyon's air under the inside web was not read. "Aged" there is inferred from the switch changing it fully.
- No motion check of `?thinFoam=on` (stills only).
- The Canyon's cracked rock under `?bedDetail=on` was not shot with the new cracks.
- GPU noise is large (q1–q3 about 2.5 ms wide). Small costs cannot be ruled out.
- No one has played with the switch yet.

## The coordinator's check

*Claude (coordinator, wave track), about 15:58 UTC, 2026-12-09. The builder's text above is unchanged.*

- **The branch** [M]: head `0a43d4a4` on the remote, as handed back. One commit, with the trailer.
- **The scope** [M, read in the diff]:
  - The thin layer is added only under `lookSwitchState.thinFoam`, after every other foam rewrite in `WaterSurface.ts`.
  - The cracks' change is inside the bed detail's program, which compiles only with `?bedDetail=on`.
  - `src/main.ts` pins `thinFoam: undefined` online.
  - The solver gains one typed config field, which it never reads. `PhysicalMode.ts` changes a comment only.
- **The maths** [M, read]: the shader's line and its CPU mirror are the adding method for a non-absorbing layer over
  the water's albedo, R + T²·U / (1 − R·U) with T = 1 − R. R is `FOAM_REFLECTANCE.aged` (0.18), sourced in
  `foamAlbedo.ts`.
- **Types and tests** [M, run again]: `tsc --noEmit` exits 0 on both configs. The three touched test files pass, 15 of
  15. I did not run the wider suite again.
- **Rule 1** [M, the table above against G1's]: every sea's hash equals G1's, off and with every switch on. The probe
  steps the solver only, so this shows the new config field is inert there.
- **Names and paths** [M]: no local path, personal name or e-mail, and no other game's name, in G5's diff or commit
  message.
- **The sheets, by eye:**
  - **Sheet 2:** with `?thinFoam=on` the white web fades to a faint trace at the Canyon's inside camera, the Canyon's
    beach camera and the Beach paddling out. Padang's reef keeps its web: its foam is young, as the builder reports.
    The Beach shallows do not change: their marks are the sun's glints.
  - **Sheet 5:** the coral's closed rings are gone at Padang's lineup. Short, fainter arcs are left.
- **My call on §4's colour check (item 2):** read it as warm against its own base.
  - The check means red rises at least as much as green, in proportion to the base under it.
  - The advisor's own numbers for a realistic focus at 6° are relative: red up 14 %, green up 5 %.
  - Seen through teal water, whose green is about six times its red, any warm light adds more green than red in
    absolute terms. So "red ≥ green in the excess" cannot be met by a residual of the right colour.
  - On that reading, today's residual is warm (red up 33 %, green up 18 %). The blur at σ 0.08 passes all three checks
    at 6°: Δ 0.92, the brightest block 1.084 (the limit is about 1.08), and the colour. It keeps 2° and 48°.
  - So the blur is to be built inside `?causticSun=on`, as round G5b.
- **Open, not for this round:**
  - Young foam is still painted at 0.84, where the sourced reflectance of fresh foam is 0.50. That is why Padang's
    reef keeps a bright web.
  - No photograph has been compared, and there is no motion check of `?thinFoam=on`.
- **Accepted as built, behind its switches.** Nothing changes a default. The switches stay off until Vicente has
  looked at them.

## G5b: the blur under `?causticSun=on`

*Builder: Claude (Opus 5.5), 2026-12-09, on the coordinator's call above: §4's colour check read as warm against its
own base.*

**For Vicente:** at a low sun, the yellow-green line on the water under `?causticSun=on` is now a soft, faint glow.

### What changed [M: the code]

- `CausticMap.ts`, `causticSunBlurPars`: inside `?causticSun=on` only, the bed's light reads the map's sun channel
  through a 9-tap disc. Its radius is the chop's smear of the refracted sun on a bed that deep:
  σ · depth · (1 − cos i / (n cos t)) · sec² t, with σ = `CAUSTIC_SUN_CHOP_SLOPE` = 0.08 (the advisor's rms slope).
  - About 0.48 m at 3 m of water and a 6° sun; about 0.11 m at 48°; 0.06 m overhead.
  - Under half a map texel (0.047 m) the map is read once, as G4 read it.
- The call is `causticSunLightAt( waterBedXZ, vWaterDepth, waterSunDirection.y )`, in every Rich program `?causticSun=on`
  already rewrites (the tank's, the curl's, the barrel's). The prototype in item 2 changed only the tank's; at the front
  camera the two give the same blocks and colour (below).
- The sand's own caustics (`SpotSeabed`) and Classic are unchanged. With the switch off, every program is today's.

### §4 on the final build [M]

Canyon B Big `vb`, GPU, sea 626.15 s, the photo sky's sun seaward. "G4" is the same program with the blur undone in
the tank's program (a local hook, not in the branch), shot in the same call.

| Check | G4 (before) | G5b (after) | Pass |
| --- | --- | --- | --- |
| 6° front against held at 0: Δ (≤ 1) | 1.05 | 0.95 | yes |
| 6°: the brightest block (about 1.08) | 1.158 | 1.084 | at the limit |
| 6°: excess R / G / B, sRGB levels | 8.4 / 9.6 / 0.6 | 5.9 / 6.7 / 0.4 | — |
| 6°: excess in linear light | 0.0126 / 0.0379 / 0.0028 | 0.0083 / 0.0254 / 0.0018 | — |
| 6°: the rise against its own base (0.038 / 0.217 / 0.315) | +33.1 % / +17.6 % / +0.9 % | +21.7 % / +11.7 % / +0.6 % | yes: red ≥ green |
| 2° front against held at 0: Δ (≤ 0.3) | 0.01 | 0.01 | yes |
| 48° front: correlation / contrast / mean | 0.997 / 0.673 / 0.992 | 0.990 / 0.616 / 0.992 | yes |
| 48° beach: correlation / contrast / mean | 0.985 / 0.665 / 1.000 | 0.983 / 0.649 / 1.000 | yes |

- The 6° measures are G4's: rows 576–688, 16-px blocks; the excess over pixels whose luminance rises more than 2
  levels (56 254 before, 77 145 after: the trace is spread wider and fainter). The 48° net is against today's net
  (switch off minus held at 0), the high-passed correlation and std ratio and the mean, as in item 2.
- The darkest block: 0.957 red, 0.982 green (G4: 0.950, 0.981).
- Item 2's table gave Δ 0.92 for this blur. Here it is 0.95, every other figure the same. The difference is the
  reference still: this call shot a warm-up still first (see item 3's note on the first still).
- GPU time at 6° from the front, 30 frames interleaved, median (q1–q3): G4 4.06 (3.25–5.42) ms, G5b 3.76
  (3.14–5.89) ms. No cost shows above the noise. Load average about 7.

Sheets: [sheet 6](sheets/sheet-6-g5b-blur-6deg.jpg) (6° and 48° from the front: held at 0 or off, G4, G5b) and
[sheet 7](sheets/sheet-7-g5b-band-crop.jpg) (the band's rows at full size).

### Rule 1 and tests [M]

- G1's byte probe, bundled from this build, one process at a time: all ten runs (five seas, every switch off, and
  with `&waterGlow=on&faceStreaks=on&tubeShade=on&bedDetail=on&causticSun=on&thinFoam=on`) equal G1's table:
  fbbfd48656032a5e, 95ca223f8a7388cb, d924eb07c66a1e86, 293bc508b7107f75, 05b08eae0bf4139d.

- `npx tsc --noEmit` on both configs: clean. `npx vitest run src/scene/ src/dev/ src/game/PhysicalMode`: 117 files, 1160
  tests pass, 2 expected failures.
- `CausticMap.test.ts`: the radius (about 0.5 m at 3 m and 6°, about 0.11 m at 48°, falling as the sun climbs, under
  half a texel at 48° over 1 m) and the program's blur. `lookSwitches.test.ts`: the three Rich programs read the
  blurred light; off, none changes.

### Not done, or not verified

- The blurred trace's block sits at the limit (1.084 against about 1.08). The held-at-0 still's own blocks reach 1.08.
- Only the front camera was measured at 6°. The beach, water and raised cameras were not shot again.
- No motion check: the radius follows `vWaterDepth`, which moves with the waves.

## The coordinator's check of G5b

*Claude (coordinator, wave track), about 16:21 UTC, 2026-12-09. The builder's G5b text above is unchanged.*

- **The branch** [M]: head `898200fe` on the remote, one commit on top of my G5 check, with the trailer. My G5 check
  is unchanged.
- **The scope** [M, read in the diff]: the blur is added only inside `withCausticSun`, the rewrite the switch applies.
  So it reaches the tank, the curl and the barrel only with `?causticSun=on`. The rest is CPU-side constants, a helper
  and tests.
- **The radius** [M, by hand]: σ·depth·(1 − cos i / (n cos t))·sec² t is the refracted ray's turn for a surface tilt,
  carried down to the bed. With σ 0.08 and 3 m of water I get 0.48 m at a 6° sun, 0.11 m at 48° and 0.06 m overhead,
  as the builder states.
- **Types and tests** [M, run again]: `tsc --noEmit` exits 0 on both configs. The four touched or G5 test files pass,
  22 of 22.
- **Rule 1** [M, the section above against G1's table]: the five hashes equal G1's.
- **Names and paths** [M]: none in G5b's diff or commit message.
- **Sheet 7, by eye:** at 6° G4's green band is plain. G5b's is a faint, broad shade, close to the still with the
  caustics held at 0.
- **The numbers on my reading of the colour check:** Δ 0.95, the brightest block 1.084 (the held-at-0 still's own
  blocks reach 1.08), red up 21.7 % against green up 11.7 % over its own base. 2° and 48° keep G4's values within
  0.06. All of §4 passes.
- **Accepted behind `?causticSun=on`.** Nothing changes a default.
