# Round G4: caustics that follow the sun

*Builder: Claude (Opus 5.5), wave track, 2026-12-09, from the [brief](BRIEF.md) and the water-physics advisor's
[answer](advisor-caustics.md) (§3 built, §4 measured). Branch `claude/water-look`.*

## For Vicente

- One new switch, **`?causticSun=on`**. It is off unless you add it to the address, and always off online. It changes
  only the picture in Rich, never the water the board rides. Classic looks the same with it on.
- **At sunset (6°)** the bright cyan line at the foot of each Canyon wave is gone. [M]
  - A faint yellow-green trace of it is left in the same place. It is much weaker: about a seventh of today's line in
    green, and almost none of its blue. [M]
  - The cyan mottling on the near water is gone too, so the sunset water looks plainer. [M]
  - The advisor's three strict numbers for this view miss by a little. I list them below. [M]
- **At dawn (2°)** the switch changes nothing you can see. Today's line is there with the switch off, and gone with it
  on. [M]
- **At midday (48°)** the light net on the sand stays where it was. It is about two-thirds as strong, and its dark gaps
  are less dark. The water is just as bright overall. [M]
- **Its cost is within the noise.** [M]
- Where to look (any port you serve the game on): `/?canyonWaves=true&barBreak=vb&causticSun=on`, with the sun low
  behind the waves, then high. Whether the softer midday net and the plainer sunset water should become the default is
  your call.
- **The add-on:** the bed's detail (`?bedDetail=on`) at the Point and Padang. Padang's coral shows thin dark cracks,
  which in the lineup read as loose rings. The Point's sand shows faint patches. [M, by eye]

## What was built

All of it is behind `?causticSun=on`, built as G1 built its switches: `lookSwitches.ts`, the config field
`SurfZoneConfig.causticSun`, the online pin in `src/main.ts`, and the programs' cache keys. Off, every program is
today's: the map's two programs and the seabed's were compared with the base commit's, string for string. [M]

**A. The map's weights** (`src/scene/CausticMap.ts`, the advisor's §3A), as written:
- The map writes a second channel, green. Red stays today's, so Classic and every reader without the switch read the
  same light. [M]
- Each ray's weight is T(N·L) / T(sin h), with T the exact unpolarised Fresnel transmission (n = 1.333). It is 0
  through a facet turned from the sun (N·L ≤ 0). [M]
- The cap of 16 stays. [M]
- **One addition, not the advisor's:** dry land and water under 2 cm keep weight 1, rising to the full weight by 15 cm.
  It keeps the shoreline fix's rule that the waterline is never dark [I]. Without it the 6° band measured the same
  (Δ 1.05 against 1.03). [M]
- The reference `causticMath.ts` has `fresnelTransmission`, `causticWeight` and a weighted `causticProfile`. Tests
  check:
  - a facet turned from the sun transmits 0, and the weight tapers to 0 at the terminator with no step;
  - T at 6.1° is 0.48 and at 47.9° is 0.97, as in the advisor's table;
  - four sech² waves (faces 22–32°, back 8–12 m, flat beds 0.8–1.5 m deep): at 6° the 1 m peak is 1.65–1.69 times flat
    water (today's per-bin peaks are 2.9–5.7); at 48° the weighted profile is within 5 % of today's (its RMS difference
    is 0.9–2.2 %). [M]

**B. The direct share at the lookup** (the advisor's §3B), as written:
- In the Rich programs that see the bed through water (the tank's, the curl's and the swept barrel's), the bed's light
  is `1 + s·(min(C.g, 16) − 1)·fade`, a vec3, through a vec3 overload of `waterBodyReflectanceLit`. [M]
  - The overload copies the scalar function as the program has it, so the rock's albedo carries over. The first try
    wrote it fresh and broke the curl's rock bed in the page; a test now covers it. [M]
- `s_c = D_c / (D_c + 0.934·S_c)`, with `D_c = E_sun,c · sin h · T(sin h)`. [M]
  - E_sun is the loaded photo's measured sun (`skies.json`), S its grey sky irradiance, and h the water's own sun.
  - The map recomputes s each frame from the water's sun, so the stills tool's `sun()` override moves it too.
  - Measured in the page: sunset 0.139 / 0.053 / 0.003, dawn 0.0007 / 0.0001 / 0, midday 0.656 / 0.659 / 0.639. These
    match the advisor's table. [M]
- **The painted sky** (before a photo loads): s from its sunlight and its ambient and fill lights [I, not measured;
  no still was taken under it].
- **The seabed mesh** (`SpotSeabed`), in Rich with the switch: its fixed share of 0.6 becomes s, and it reads the
  green channel. [M: the code; no still isolates it]
- The advisor's optional C (shadowing toward the sun) was not built. The leftover line is focused through the lit
  backs and crests, so C would not touch it [I].

**The stills tool** (`src/dev/lookStills.ts`): a variant can hold the caustic map's strength (`causticsHeld: 0`), which
gives the "caustics held at 0" reference still.

## Contact sheets

| Sheet | What it shows |
| --- | --- |
| [sheet-1-low-sun.jpg](sheets/sheet-1-low-sun.jpg) | 6°: the front, beach, water and raised cameras; then 2° from the front. Off, caustics held at 0, on |
| [sheet-2-band-crop.jpg](sheets/sheet-2-band-crop.jpg) | 6°, the front camera, the band's rows at full size: off, held at 0, on |
| [sheet-3-midday.jpg](sheets/sheet-3-midday.jpg) | 48°: front, beach, inside paddler and raised. Off, held at 0, on. Last row: Classic off and on at 48°, and Classic on at 6° |
| [sheet-4-motion.jpg](sheets/sheet-4-motion.jpg) | 8 stills 1/30 s apart, inside paddler camera, 48°: off (rows 1–2), on (rows 3–4) |
| [sheet-5-bed-point-padang.jpg](sheets/sheet-5-bed-point-padang.jpg) | The add-on: `?bedDetail=on` off and on at the Point and Padang, then on, cropped at full size |

All stills are 1280 × 720, shot in Rich with `?lookStills`, at Canyon B Big `vb`, GPU tier, sea 626.15 s, unless named.
The sun is the photo sky's own, seaward (azimuth 0), except the inside paddler's (azimuth 20°, as G3). Δ is the mean
absolute difference, 0–255 per channel, on the raw pixels (the tool's own). The other numbers are from the saved JPEGs,
in luminance. The stills are in the round's scratch folder, not committed.

Cameras, as G3's: front [−120, 1.6, −129] → [−120, 1.4, −149]; beach [−110, 2, −95] → [−110, 1, −160]; water
[−32, 1.2, −40] → [−32, 0.4, −58]; raised [−30, 25, −30] → [−95, 0, −95]; inside paddler 0.5 m over the water at
[−60, −35] → [−60, −1.5, −43].

## §4's numbers

### Low sun [M]

| Still | Today against held at 0 | On against held at 0 | §4 | Result |
| --- | --- | --- | --- | --- |
| Front, 6° | Δ 10.84 | Δ 1.03 (>4: 4.2 %, >16: 1.1 %) | Δ ≤ 1 | **fail, narrowly** |
| Beach, 6° | 1.97 | 0.19 | — | — |
| Water, 6° | 2.65 | 0.47 | — | — |
| Raised, 6° | 0.35 | 0.07 | no line along a face's foot | pass (and by eye, sheet 1) |
| Front, 2° | 12.44 | 0.01 | Δ ≤ 0.3 | pass |
| Beach, 2° | 2.13 | 0.00 | Δ ≤ 0.3 | pass |

The front camera at 6°, rows 576–688 (the band's), in 16-px blocks and pixels [M]:

| Measure | Today | Held at 0 | On | §4 | Result |
| --- | --- | --- | --- | --- | --- |
| Brightest block over its row's median, per block row | 1.32, 1.71, 1.18, 1.08, 1.11, 1.51, 1.19 | 1.08, 1.06, 1.07, 1.08, 1.08, 1.05, 1.05 | 1.06, 1.06, 1.09, 1.13, 1.10, 1.16, 1.05 | none above about 1.08 | **fail** (1.16) |
| The excess over held at 0, mean R / G / B, where it is over 2 | 35.9 / 66.9 / 68.2 | — | 8.2 / 9.5 / 0.8 | red ≥ green | **fail, narrowly**: yellow-green, not cyan |
| The darkest block, on over held at 0, R / G | — | — | 0.926 / 0.978 | not below 1 − s: 0.861 / 0.947 | pass: no dark stripe |

- The same darkest-block test on the other 6° cameras: water 0.949 / 0.979, raised 0.940 / 0.978, beach 0.989 /
  0.994. All pass. [M]
- No hard edge where a face passes the sun's height, by eye in sheet 2. [M, by eye]
- The near water's cyan mottling is gone (sheet 1, the front and water rows). [M, by eye]
- **Why a trace is left** [I]: at 6° green's share s is 0.053. The map's green channel still gathers the rays through
  the lit backs and crests under the face's foot. There a back that faces the sun more squarely than flat water passes
  more light (T(N·L) / T(sin h) up to about 1.6–2). Per texel the fold can still reach the cap, and 0.053 × 15 lifts
  green by up to 0.8. The advisor's §2 gives the same bound ("a 16× focus could raise the bed's green light only to
  1.8×"). His §4 expected the blocks to stay under 8 %. Here they reach 16 %.

### Midday, 48° [M]

"The net" is the still minus the still with the caustics held at 0. The mask is where today's net is over about 1 level
(blurred over 33 px), below the label.

| Camera | Δ, today against held at 0 | Δ, on against today | Net: correlation, high-passed / unfiltered | Net: std, on over today, high-passed / unfiltered | Mean luminance, on over today | Gaps (net's 5th percentile), today → on | Peaks (99th), today → on |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Front | 3.97 | 1.37 | 0.976 / 0.991 | 0.688 / 0.694 | 0.992 | −12.1 → −9.2 | 35.3 → 23.8 |
| Beach | 1.04 | 0.41 | 0.839 / 0.897 | 0.749 / 0.713 | 1.000 | −4.9 → −3.4 | 6.6 → 4.8 |
| Inside paddler | 1.40 | 0.60 | 0.800 / 0.935 | 0.796 / 0.694 | 1.001 | −4.6 → −3.0 | 5.4 → 3.9 |
| Raised | 0.12 | 0.11 | — | — | — | — | — |

- High-passed luminance of the whole still, on against today, in the same mask: correlation 0.986 / 0.994 / 0.991, std
  0.95 / 0.99 / 1.00 (front, beach, inside).
- **Against §4:**
  - The net is in the same places: pass at the front (0.976–0.991). At the beach and inside the net is only 2–5 levels,
    so JPEG noise holds its correlation down (0.80–0.94) [I]. The whole still correlates at 0.99.
  - Its std is 0.69–0.80 of today's, inside 0.55–0.8: pass.
  - Its mean is within ±3 % (−0.8 % to +0.1 %): pass.
  - Its gaps are less dark (5th percentile 24–35 % nearer zero): pass in direction. By eye the change is slight at
    these cameras.
  - Not flattened (no std under 0.5): pass.
- s here is 0.66, so the advisor expected the bright lines to fall from 16 to about 11 times flat water. The peaks
  above fall by 26–33 %. [M]
- **Rule 1:** all ten probe runs equal G1's hashes (below): pass. [M]
- **Classic:** Δ 0.00 with the switch on, at 48° from the front and the beach and at 6° from the front: pass. [M]
- **A finding:** the bright white web on the shallow sand at 48° (sheet 3's inside row, and Padang's reef) is not the
  caustic map. It stays, unchanged, with the map held at 0. At Padang's reef and inside, the map adds only Δ 0.30 and
  0.64. What draws the web was not found [I: likely the sun's specular glitter]. G3 wrote that its bed detail was
  "faint under the strong caustics" at the Beach. That attribution may be wrong too. I did not test the Beach.

### In motion, 48° [M]

8 stills 1/30 s apart, the inside paddler camera, sea 626.15–626.38 s (sheet 4). The net, rows 420–720:

| | Frame-to-frame correlation of the net | The net's std per frame |
| --- | --- | --- |
| Today | 0.910–0.927 | 2.36–2.49 |
| On | 0.852–0.877 | 1.59–1.68 |

- The lower correlation is what JPEG noise of about 0.7 levels does to a net two-thirds the size [I: with that noise,
  both are about 1 when uncorrected]. By eye neither crawls.

## Rule 1: the bytes

G1's byte probe (`docs/research/thrown-lip/bytes-probe.ts`), bundled from this round's final code. It ran one process at
a time with no stability report and no game page running. Each sea ran for 40 s with the switches off and with
`&waterGlow=on&faceStreaks=on&tubeShade=on&bedDetail=on&causticSun=on` [M]:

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

GPU time per frame (`EXT_disjoint_timer_query_webgl2`), median / q1 / q3 in ms, the caustic map's pass included [M].
The load average was 7–8.5 from other processes (no stability report running), so differences under about 1 ms are
noise.

| Camera | Sun | off | on |
| --- | --- | --- | --- |
| Front (n 40) | 6° | 4.24 / 3.27 / 6.96 | 4.71 / 3.36 / 7.38 |
| Raised (n 30) | 48° | 6.74 / 6.32 / 7.51 | 6.69 / 6.27 / 7.23 |

The map's pass was not timed apart from the water's: the tool times whole frames.

## The add-on: `?bedDetail=on` at the Point and Padang [M]

| Still (48°, azimuth 20°, 0.5 m over the water, looking 8 m ahead and 3 m right) | Sea | Δ | >4 | >16 |
| --- | --- | --- | --- | --- |
| Point lineup [0, −123] | 465.43 s | 1.55 | 8.1 % | 0.0 % |
| Point, shallower [0, −70] | 465.43 s | 0.80 | 1.3 % | 0.0 % |
| Padang lineup [−50, −217] | 215.47 s | 1.87 | 9.8 % | 1.3 % |
| Padang reef [−50, −150] | 215.47 s | 0.44 | 0.3 % | 0.0 % |
| Padang inside [−50, −90] | 215.47 s | 1.09 | 3.3 % | 0.1 % |

- Both spots ran on the GPU tier (GPU 24), medium swell.
- By eye (sheet 5):
  - Padang's lineup shows the coral's dark cracks as thin loops, some closing into rings. They may read as drawn
    rather than as coral.
  - On Padang's shallow reef the detail is faint under the bright web.
  - The Point's lineup shows faint patches.
- A third Point camera at [0, −35] stood on dry sand. It shows nothing and is left out.

## Tests

- `npx tsc --noEmit -p tsconfig.json` and `-p server/tsconfig.json`: clean. [M]
- `npx vitest run src/scene/ src/dev/ src/game/PhysicalMode`: 116 files, 1154 tests pass, 2 expected failures. G3 had
  1148 and 2. [M] The new tests:
  - `lookSwitches.test.ts`:
    - `?causticSun=on` is read, off by default, and pinned absent online;
    - it changes only the tank's, the curl's and the barrel's Rich programs;
    - Classic's programs are unchanged with it on.
  - `CausticMap.test.ts`:
    - the map's weighted channel exists only when on, and off its programs return byte for byte;
    - the share matches the advisor's table from `skies.json`;
    - the share follows the water's sun each frame;
    - the overload keeps the rock's albedo.
  - `causticMath.test.ts`: Fresnel transmission, the terminator, and the sech² profiles above.

## Not done, or not verified

- **§4 misses at 6° from the front:** Δ 1.03 against ≤ 1, a block at 1.16 against about 1.08, and a residual that is
  yellow-green (R 8.2, G 9.5) rather than warm. A faint line is left where today's cyan one was (sheet 2). Possible next
  steps, none built:
  - a lower cap for the green channel;
  - a blur of the map at low suns (the advisor puts the chop's blur at about 0.5 m);
  - a narrower share.
- The painted sky's share is set but was not shot.
- The seabed mesh's change has no still of its own.
- The map's pass was not timed apart from the water's.
- The 48° net's correlation at the beach and inside is held down by JPEG noise. Raw-pixel nets were not taken.
- The Beach was not shot. G3's note about its "strong caustics" is unverified (see the finding above).
- No one has played with the switch yet.

## The coordinator's check

*Claude (coordinator, wave track), about 07:00 UTC, 2026-12-09. The builder's text above is unchanged.*

- **The branch** [M]: head `7d5f9d5f` on the remote, as handed back. Both commits carry the trailer.
- **The scope** [M, read in the diff]:
  - Every new shader part is added only under `lookSwitchState.causticSun`.
  - The curl's and the swept barrel's program keys gain the switch's name only when it is on. The map's programs
    compile again only when the switch changes.
  - `src/main.ts` pins `causticSun: undefined` online.
  - The two new `setSkyLight` calls in `src/main.ts` only set the share's uniform, which no program reads with the
    switch off. The caustic map is always built, so neither call can fail.
  - The solver gains one typed config field, which it never reads.
- **Types and tests** [M, run again]:
  - `tsc --noEmit` is clean on both configs.
  - The five touched test files pass, 26 of 26: the caustic map's, the caustic maths', and the look switches', bed
    detail's and glow's. I did not run the wider suite again.
- **Rule 1** [M, the probe's files]: in every sea, with all five switches off and on, the final hash equals G1's table.
- **Names and paths** [M]: no local path, and no other game's name, in G4's files or commit messages.
- **The sheets, by eye,** agree with the text above:
  - **Sheet 1:** the cyan line along the face's foot is gone at 2°. At 6° a faint green trace stays in its place.
  - **Sheet 2:** shows that trace up close. It is faint, but plain to see.
  - **Sheet 3:** the 48° net keeps its places, a little softer. Classic is unchanged with the switch on.
  - **Sheet 5:** at Padang's lineup the coral cracks draw as dark rings. They read as drawn lines.
- **The §4 misses at 6°** stand as the builder measured them: three checks fail narrowly, from the front camera. The
  band is about a tenth of today's (Δ 1.03 against 10.84). Whether to fix the trace is the coordinator's next call,
  and I have not made it yet. The builder listed three options: a lower cap on the sun's channel, a blur at a low
  sun, or a smaller share.
- **The white web** on shallow water at 48° is not the caustics, as the builder found. My G3 check said otherwise,
  and is corrected there.
- **Accepted as built, behind its switch.** Nothing changes a default. The switch stays off until Vicente has looked
  at it.

## Later change: round G8 (2026-12-10)

A new switch, `?bedFade=on` or `=flat`, works on the Canyon only. It hides the bed this round lights (`on`), or its
pattern (`flat`), past about a metre of depth. It is applied after this switch's rewrite. With `bedFade` off,
nothing here changes. See [round G8](../look-fixes/README.md).
