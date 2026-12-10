# Round G3: the crest light's band, and a seabed with detail

*Builder: Claude (Opus 5.5), wave track, 2026-12-09, from the [brief](BRIEF.md). Branch `claude/water-look`.*

## For Vicente

- Both switches are off unless you add them to the address. Online they are always off. They change only the
  picture in Rich, never the water the board rides.
- **`?waterGlow=on`** now replaces the face's old crest light instead of adding to it. The lips keep their own light
  and glow.
  - The cyan band you can see at the foot of a Canyon wave, with the sun low behind it, is **not** the crest light. I
    said it was in G2, and I was wrong. It comes from the caustics: the sunlight the wave focuses onto the sand at its
    foot. Turning the crest light off leaves the band as it is. Holding the caustics at zero removes it.
  - So this change shows almost nothing. On the Canyon and the pool the old crest light added almost nothing anyway.
  - Still no band on any swell, and nothing changes with the sun behind you.
  - Its cost is within the noise.
- **`?bedDetail=on`** draws detail on the seabed you see through the water. It is new.
  - On sand: ripples running across the waves' path. They wind, fork and fade out in patches. Near the beach they are
    small, and from about 2 m deep they are wider.
  - On rock: darker and paler patches, fine grain, and thin dark cracks.
  - The Reef's sand and rubble get the patches and grain, but no cracks. The pool's painted floor gets nothing.
  - It is drawn from numbers only. No texture or image is used.
  - It fades with distance, so it does not flicker. In motion the ripples stay put on the sand while the light on
    them moves.
  - It shows best paddling in the Canyon's inside and in its lineup. In the bright shallows at the Beach it is faint.
  - It costs at most about 1 ms per frame on the GPU, and may cost nothing. The machine was busy, so the numbers are
    noisy.
- Where to look (any port you serve the game on):
  - bed: `/?canyonWaves=true&barBreak=vb&bedDetail=on`, paddle in the inside or the lineup; or the Reef, or the Beach;
  - glow: add `&waterGlow=on`.

## The switches

| Switch | What G3 changed | GPU time per frame | Rule 1 |
| --- | --- | --- | --- |
| `?waterGlow=on` | The face's crest light (`CREST_SCATTER` over a level march toward the sun, `CREST_STEEPNESS`'s guard) is replaced by G2's face model, not added to. The lips' crest light (`richLip.ts`) and G1's lip glow stay | within noise, −0.7 to +0.6 ms [M] | identical [M] |
| `?bedDetail=on` (new) | A procedural detail on the bed seen through the tank's water, as a factor on the light the bed returns: sand ripples; rock's (and coral's) broken texture | within noise to about +1.1 ms [M] | identical [M] |

Code:
- `src/scene/water/waterGlow.ts`: `withFaceGlow` cuts the crest light's block and puts the face model in its place.
- `src/scene/water/bedDetail.ts` (new, with `bedDetail.test.ts`): the patterns, each spot's bed (`BED_DETAIL`), and
  the injection after the rock floor.
- `src/scene/water/lookSwitches.ts`: the fourth switch. `SurfZoneSimulation.ts`: its config field.
  `src/main.ts`: online rooms pin it absent. `WaterSurface.ts`: the injection and the spot's bed in `setOptics`.
- `SweptBarrelMesh.ts`: its program key names the three switches it draws, so `?bedDetail` does not recompile it.
- The dev stills tool `src/dev/lookStills.ts`: `start` takes any spot. `sun(height, direction, elevation)` can set
  the water's own sun to any elevation, because the photographed skies have suns at 2°, 6° and 48° only.

## Contact sheets

| Sheet | What it shows |
| --- | --- |
| [sheet-1-crest-light.jpg](sheets/sheet-1-crest-light.jpg) | The band, off and on, and with the caustics held at 0; the beach camera at 6°, 30° and 60°; the water and raised cameras; the pool's front |
| [sheet-2-bed-detail.jpg](sheets/sheet-2-bed-detail.jpg) | Off and on: the Canyon's inside, shallows, rock and lineup; the Reef's lineup and flat; the Beach's shallows and paddling out |
| [sheet-3-bed-motion.jpg](sheets/sheet-3-bed-motion.jpg) | 8 stills 1/30 s apart from a paddler's camera at the Canyon's inside |

All stills are 1280 × 720, shot in Rich with `?lookStills` [M]. Δ is the mean absolute difference from the
switches-off still, 0–255 per channel. The stills and the probe's outputs are in the round's scratch folder, not
committed.

## Item 1, the crest light

### What the stills show [M]

Canyon B Big `vb`, GPU tier, sea 626.15 s, the sun behind the waves (seaward), Δ of `?waterGlow=on` against off:

| Camera | 6° | 30° | 60° |
| --- | --- | --- | --- |
| Beach, 2 m up [−110, 2, −95] → [−110, 1, −160] | 0.10 | 0.01 | 0.00 |
| Water, 1.2 m up at the steepest face [−32, 1.2, −40] → [−32, 0.4, −58] | 0.00 | 0.00 | 0.00 |
| W1's raised camera, 25 m [−30, 25, −30] → [−95, 0, −95] | 0.02 | 0.01 | 0.00 |
| G2's front camera, 1.6 m up [−120, 1.6, −129] → [−120, 1.4, −149] | 0.08 | 0.05 | 0.01 |

- The sun behind the camera, 30°: beach 0.00, water 0.00.
- The pool's Thrown lip, CPU tier, sea 28.25 s:
  - from the shoulder [40, 1.2, −169] → [50, 0.9, −173.5]: 0.01, 0.00, 0.00 at 6°, 30° and 60°;
  - from the front [40, 1.6, −152] → [40, 0.6, −166]: 0.04, 0.09, 0.09. That change is on the lip, where G1's lip glow
    draws, not on the face [I: by where the pixels lie].
- The 30° and 60° suns are the water's own sun only (its body, crest light, glow and caustics). The sky, its
  reflection and the sun's specular stay the 48° photo's.

### The band is the caustics [M]

- G2's front camera at 6°, sea 626.15 s: the band at the face's foot is unchanged with `?waterGlow=on` (Δ 0.08), so
  without the crest light.
- With the caustic map's strength held at 0 (a dev override for one still), the band is gone (sheet 1, top right).
- So the band is the bed's light from the caustic map. A low sun behind the wave is focused through it onto the sand
  at its foot. The map's peak is 16 times the flat light (`CAUSTIC_PEAK`), and the sand bar there is under very little
  water.
- G2's README named the crest light without testing it. Its note now carries a correction.
- This round leaves the caustics alone: they are a default, and the brief did not open them. Whether that focus is too
  strong is a question for the coordinator and the water-physics advisor [I].

### What the face loses [M]

- Almost nothing. At these seas and suns, today's face crest light adds at most Δ 0.10 to any still. Its march finds
  faces too gentle for its guard, or the sun not far enough behind.
- The face model that replaces it shows nothing on the Canyon's 22–33° faces either (G2).

### G2's §4 checks [M]

- No band on a swell: W1's raised camera changes by at most 0.02.
- Nothing with the sun behind the camera: 0.00.

## Item 2, the seabed

### What was built [M: the code and its tests]

- **Where:** on the tank's Rich water, the light the bed returns (`causticLightAt( waterBedXZ )`) is multiplied by
  the detail's factor. It is computed before the water's lit branch, because its fade needs the footprint's
  derivatives.
- **The bed point:** the view refracted through the macro surface (the height field's slope, not the ripples'), down
  to the bed. So the glitter's ripples do not scramble the pattern, and it moves as the bed seen through the swell
  does.
- **Sand, ripples** (`BED_RIPPLES`):
  - Crests along x, across the waves' travel (+z).
  - Two wavelengths: 0.16 m in the shallows, 0.45 m from about 2.2 m deep. They hand over from 0.8 to 2.2 m.
  - An asymmetric profile: a stoss over 0.65 of the wavelength and a lee over 0.35. Its height is 0.15 of a
    wavelength [I: wave ripples stand about 0.1–0.2 steep].
  - Each slope turns the sun's refracted light toward or away from it (Lambert, on the direct share 0.6). The troughs
    are 8% darker.
  - The crests meander (a warp of 1.2 m plus 2.5 wavelengths, over 3.5 m plus 6 wavelengths). Two trains 17% apart
    hand over in patches, so crests fork and end. They rise and fall along their length, and stretches are smooth.
- **Rock and coral, broken texture** (`BED_BROKEN`):
  - Tones ±20% on three scales (2, 0.5 and 0.25 m) over a warped domain.
  - Meandering dark cracks (up to 45% darker) in patches. They draw only on bare rock (the Canyon's rock cover) and on
    a bed wholly of coral (Padang).
  - A 0.12 m speckle, ±12%.
  - The first try used cellular cells. They read as paving, and as the caustics' own network, so they were dropped
    [M, by eye].
- **Each spot's bed** (`BED_DETAIL`):
  - Beach and Canyon: sand, with the Canyon's rock taking the broken texture by its cover;
  - Point: 0.7 sand and 0.3 broken;
  - Reef: 0.6 sand and 0.4 broken, without cracks;
  - Padang: coral;
  - the pool: none.
- **No shimmer by design:**
  - Each layer fades from full to none as the footprint on the bed grows from 0.12 to 0.3 of its size. That is gone
    before a pixel spans a third of a wavelength.
  - The cracks widen and pale with the footprint.
  - Nothing is drawn deeper than 10 m.
- **Constants:** all by eye, provisional [I].
- **Tests:** `bedDetail.test.ts` checks:
  - the ripple's profile: level on average, its steepest stoss 0.35, its lee 0.64;
  - the fade's limits;
  - each spot's weights, and none at the pool;
  - the injection, once, with the rock cover only where the program has one.

### Stills [M]

| Still | Camera | Δ | >4 | >16 |
| --- | --- | --- | --- | --- |
| Canyon inside (GPU, sea 626.15 s), about 2 m of water | 0.5 m over the water at [−60, −35] → [−60, −1.5, −43] | 1.87 | 11.8% | 0.1% |
| Canyon shallows, under 1.3 m | 1.6 m up at [−110, −12] → [−110, −0.7, −20] | 1.02 | 6.0% | 0.3% |
| Canyon rock ledge | 0.5 m up at [−45, −48] → [−40, −1.5, −56] | 1.30 | 5.8% | 0.0% |
| Canyon lineup | 0.5 m up at [−32, −75] → [−27, −1.5, −82] | 1.39 | 7.9% | 0.0% |
| Reef lineup (CPU, sea 253.25 s), about 7 m | 0.5 m up at [0, −52] → [3, −3, −60] | 1.78 | 10.4% | 0.0% |
| Reef flat, 1.5 m | 0.5 m up at [−40, −70] → [−37, −1.5, −78] | 0.81 | 0.3% | 0.0% |
| Beach shallows (CPU, sea 452.37 s) | 1.6 m up at [0, −12] → [0, −0.7, −20] | 0.86 | 0.8% | 0.0% |
| Beach, paddling out | 0.5 m up at [10, −45] → [12, −1.5, −53] | 0.54 | 0.5% | 0.0% |
| Pool (Thrown lip, sea 28.25 s) | 1.6 m up at [40, −152] → [40, −1, −160] | 0.00 | 0.0% | 0.0% |

- Camera heights are over the water at that point, at that time.
- The sun is the 48° photo's, at azimuth 20°: ahead of a paddler facing out, and a little to the right.
- By eye: the ripples read as sand ripples near the paddler (sheet 2). In the bright Beach shallows they are faint
  under the strong caustics. The Reef's lineup shows the soft patches. The rock texture is subtle on the Canyon's dark
  rock.

### In motion [M]

8 stills 1/30 s apart, the Canyon's inside camera, sea 626.15–626.38 s (sheet 3). Here "the detail" is the on still
minus the off still, in luminance:

| Band of the image | Frame-to-frame correlation of the detail | Mean size of the detail | Its change over the 8 frames (std) |
| --- | --- | --- | --- |
| Near (rows 420–720) | 0.968–0.979 | 3.09 | 0.94 |
| Middle (rows 260–420) | 0.869–0.873 | 1.42 | 1.38 |
| Far (rows 200–260) | 0.11–0.15 | 0.04 | 0.09 |

- Near, the pattern holds from frame to frame.
- In the middle it moves as the bed seen through the swell does. The correlation of 0.87 is a smooth shift, not
  flicker [I].
- Far, it has faded out. What is left is JPEG noise.
- By eye: the ripples stay on the sand while the caustics move over them. I saw no sparkle and no crawling.

## Rule 1: the bytes

G1's byte probe (`docs/research/thrown-lip/bytes-probe.ts`), bundled from this round's final code, run one process at
a time with no stability report running, each sea for 40 s with the switches off and with
`&waterGlow=on&faceStreaks=on&tubeShade=on&bedDetail=on` [M]:

| Sea | Probe arguments | Off | On | G1's hash |
| --- | --- | --- | --- | --- |
| Canyon B `vb` | `--spot canyon --search "?canyonWaves=true&barBreak=vb"` | fbbfd48656032a5e | fbbfd48656032a5e | fbbfd48656032a5e |
| Canyon C | `--spot canyon` | 95ca223f8a7388cb | 95ca223f8a7388cb | 95ca223f8a7388cb |
| Pool ref | `--spot pool --search "?poolSize=ref&tubeForm=early"` | d924eb07c66a1e86 | d924eb07c66a1e86 | d924eb07c66a1e86 |
| Pool Thrown lip | `--spot pool --waves thrown --swell big` | 293bc508b7107f75 | 293bc508b7107f75 | 293bc508b7107f75 |
| Pool training | `--spot pool --waves training --swell medium` | 05b08eae0bf4139d | 05b08eae0bf4139d | 05b08eae0bf4139d |

All ten runs equal G1's table. The probe runs the simulation, not the drawing, so this shows that the water the board
rides is unchanged; the drawing is checked by the stills.

## Cost

GPU time per frame (`EXT_disjoint_timer_query_webgl2`), median / q1 / q3 in ms [M]. The machine's load average was
7.5–10 from other processes while these ran (no stability report was running). Differences under about 1 ms are
inside the noise.

| Camera (Canyon B Big `vb`, GPU, sea 626.15 s) | off | on |
| --- | --- | --- |
| `?waterGlow=on`, beach, the sun 6° behind the waves (n 40) | 5.68 / 4 / 7.78 | 6.3 / 3.99 / 7.6 |
| `?waterGlow=on`, W1's raised camera, the same sun (n 30) | 6.89 / 4.61 / 7.67 | 6.18 / 4.2 / 7.07 |
| `?bedDetail=on`, the inside paddler's camera, first run (n 40) | 5.72 / 4.97 / 6.94 | 6.84 / 5.26 / 8.15 |
| `?bedDetail=on`, the same camera, second run (n 40) | 5.81 / 4.02 / 7.09 | 5.82 / 3.98 / 7.86 |
| `?bedDetail=on`, W1's raised camera (n 30) | 6.84 / 6.33 / 7.43 | 7.18 / 6.67 / 8.14 |

The bed's timings were taken one build before its last change, which limited the cracks to rock and coral. On the
Canyon's sand that change runs no new code.

## Tests

- `npx tsc --noEmit -p tsconfig.json` and `-p server/tsconfig.json`: clean [M].
- `npx vitest run src/scene/ src/dev/ src/game/PhysicalMode`: 116 files, 1148 tests pass, 2 expected failures, as
  before [M]. Among them:
  - `lookSwitches.test.ts`: `?bedDetail=on` is read, off by default, pinned absent online, and changes only the tank's
    Rich program; with `?waterGlow=on` the crest light's march is gone from it, and it stays when off;
  - `bedDetail.test.ts` and `waterGlow.test.ts`.

## Not done, or not verified

- The caustics' band is left as it is, a default. Its strength was not judged against a source.
- The crest light's replacement changes nothing visible in these seas. A sea with steeper clean faces would show what
  each draws. None was found.
- The 30° and 60° suns move the water's sun only, not the sky's.
- The bed detail was not shot at the Point or at Padang. Its Padang coral (cracks, no ripples) is unseen.
- The bed detail's GPU cost was not timed at the Reef or the Beach.
- All of the bed's constants are set by eye. The ripples' size and steepness follow the usual range for wave ripples
  [I], not a measured bed.
- The dry beach above the water (`SpotSeabed`) has no detail. The brief asked for the bed seen through the water.
- No one has played with either switch yet.

## The coordinator's check

*Claude (coordinator, wave track), about 04:28 UTC, 2026-12-09. The builder's text above is unchanged.*

- **The branch** [M]: head `c8a250c1` on the remote, as handed back. All three commits carry the trailer.
- **The scope** [M, read in the diff]:
  - The diff touches drawing code, the stills tool, tests and docs, plus three plumbing lines:
    - one typed config field (`SurfZoneConfig.bedDetail`), which the solver never reads;
    - the online pin (`bedDetail: undefined` in `src/main.ts`);
    - a comment in `PhysicalMode.ts`.
  - The swept barrel's program key now names only the three switches it draws. Off, every key is empty as before.
  - Item 1 cuts the crest-light block out only inside `withFaceGlow`, which runs only with `?waterGlow=on`.
- **Types and tests** [M, run again]:
  - `tsc --noEmit` is clean on both configs.
  - `lookSwitches.test.ts`, `waterGlow.test.ts` and `bedDetail.test.ts` pass, 15 of 15. I did not run the wider suite
    again.
- **Rule 1** [M, the probe's files]: in every sea, with all four switches off and on, the final hash equals G1's
  table.
- **Names and paths** [M]: no local path, and no other game's name, in G3's files or commit messages.
- **The sheets, by eye,** agree with the text above:
  - **Sheet 1:** the band stays with the crest light gone and goes with the caustics held at 0. So the band is the
    caustics. That corrects G2's note and my check under it, now marked there. The replacement changes no still
    visibly.
  - **Sheet 2:** the ripples read as fine bands across the sandy bed near the camera, strongest on the Canyon's
    inside. Elsewhere the change is slight at this size. In the thumbnails the ripples look regular; whether they look
    natural is for Vicente's eye.
  - **Sheet 3:** the ripples stay put while the caustics move over them. I saw no crawl.
    - **Corrected by the coordinator, about 07:00 UTC** [M, G4's README]: the moving white web over the ripples is
      not the caustics. G4 found it unchanged with the caustic map held at 0, at this camera and at Padang. What draws
      it is open; the foam's lace or the sun's glitter are guesses [I]. The ripples' steadiness still holds.
- **Open:**
  - **The caustic band.** At the photo skies' low suns (2° and 6°, two of the three), it draws a bright cyan line
    along each face's foot. Whether that focus is real, and how strong it should be, is a question for the
    water-physics advisor.
  - **The coral look** at the Point and Padang is unseen.
- **Accepted as built, behind its switches.** Nothing changes a default. The switches stay off until Vicente has
  looked at them.

## Later change: round G8 (2026-12-10)

A new switch, `?bedFade=on` or `=flat`, works on the Canyon only. It hides the bed this round lights (`on`), or its
pattern (`flat`), past about a metre of depth. It is applied after this switch's rewrite. With `bedFade` off,
nothing here changes. See [round G8](../look-fixes/README.md).
