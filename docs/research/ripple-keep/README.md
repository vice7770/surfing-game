# Round G9: the base water's ripples at constant contrast (`?rippleKeep=on`)

*Builder: Claude (Opus 5.5), wave track, 2026-12-10, branch `claude/ripple-keep` from `claude/look-fixes` `0a6c99ac`
(the look line with G1–G8). Drawing only. Measured in node only, on the CPU; no browser was opened.*

## For Vicente

- **What you saw** (2026-12-10, about 00:40 UTC, riding the seven look switches): "I the wave foam is now bugged
  disappears and appears while surfing."
- **What G8 found and fixed:** the sun's glint on the wave face, cut into bands by `?faceStreaks=on`. The streaks
  mix two copies of a ripple pattern, and the plain mix lost about a third of its contrast every second. G8 fixed the
  streaks.
- **What was left:** the water's own ripples, in every frame with every switch off, mix their two copies the same
  way. Their contrast drops by the same amount once a second. Your go, 10:10 UTC: "Yes, go".
- **The fix, behind a new switch, `?rippleKeep=on`:** the ripples keep one contrast through the cycle. On clean water
  with the default wind, the once-a-second swing of the surface's fine slope falls from +28 % to +4 %. [M, CPU]
- **What changes on average:** the near ripples no longer dip, so on average they are a little stronger (about +14 %
  in slope on clean water) and the small glints from them are a little more frequent. The far sea's sparkle is
  unchanged. [M, CPU]
- **Where to look:** your ride address on the Canyon with `&rippleKeep=on` added. The switch is off by default and
  always off online.

## The cause

`waterRippleSlopeAt` (`src/scene/water/rippleTexture.ts`) draws the ripples as two layers of one 256² slope map, a
4 m tile and a 1.3 m tile at 0.6. It carries them on the current by the usual two-phase flow map:

- two copies, A and B, each slide for 2 s (`RIPPLE_PERIOD`) and restart, half a period apart;
- B is read at an offset from A, `vec2( 7.13, 3.31 )` m, plus the current times half a period;
- the copies' weights are w and 1 − w, with w = 1 − |2a − 1|.

Summed linearly, two unrelated patterns have an rms of √(w² + (1 − w)²) of one's: 1 when one copy is alone, 0.71
halfway. So the ripples washed out and sharpened again once a second. A glint is a threshold on the slope, so the tail
of the slope's spread matters most, and the tail swings much more than the rms (table 1).

**A second, smaller cause, found here [M]:** at today's offset the map is not unrelated to itself. With no current,
B is A moved by (7.13, 3.31) m alone, and the two copies' slopes correlate at 0.22 (the 4 m tile 0.22, the 1.3 m tile
0.20; computed from the map's 48 components, and 0.221 measured on the points). The rms halfway is then
√(½·(1 + 0.22)) = 0.78, not 0.71. This holds for the far ocean, the curl and the swept barrel, which all call
`waterRippleSlopeAt( vWaterWorld.xz, vec2( 0.0 ) )`, and for slack water in the tank.

## The fix (`src/scene/water/rippleKeep.ts`)

With `?rippleKeep=on`, `withRippleKeep` rewrites two lines of `waterRippleSlopeAt` in each program:

1. **G8's factor.** The summed slope is multiplied by `keep = 1/√(w² + (1 − w)²)` (`ripplePhaseKeep`, the same as
   `faceStreakPhaseKeep`): 1 when a copy is alone, √2 halfway.
2. **An unrelated offset for B,** `vec2( 6.94, 6.36 )` m (`RIPPLE_KEEP_OFFSET`). G8's factor assumes the two copies are
   unrelated. At today's offset, with no current, the factor alone overshoots: the ripples go from −22 % halfway to
   +11 %, sharper halfway than at the ends. The new offset was chosen by a search of the map's own spectrum, over an
   8 m square on a 0.02 m grid. Among the offsets where both tiles' correlation is within ±0.02, it has the lowest
   score: three times the still correlation, plus the mean correlation over currents of 0.05 to 4 m/s, 16 headings.
   There both tiles are within ±0.011.

Nothing else changes. The rewrite refuses a program that lacks either line, or has it twice.

**Why the offset, and its limit [M]:** in a running current, B's offset moves by the current times 1 s, and the
correlation wanders, typically ±0.1, whichever offset is used (table 2). The offset fixes the still and slack case; it
cannot fix the running case. Making the factor exact for every current would need the map's correlation at each
pixel's offset, for example a small 128² lookup texture and two more reads per pixel. That is not built. [I]

**G8's streaks have the same limit [M]:** at the tank's sample current (0.4, 0.15) m/s, G8's kept streaks still swing
+17.5 % in rms (table 1). Their mask needs a running current, so the still case does not arise for them. They are
unchanged here.

### The variance and the glitter: left as they are

`waterRippleSlopeAt` also sets two things from the footprint's unresolved slope:

- `waterRippleVariance`, read by the specular's anti-aliasing (`richRoughness`) and the sky reflection's blur;
- `waterRippleCov`, the same per axis, read by the sun's glitter.

Both blend the copies' variances linearly, w·Va + (1 − w)·Vb. That is already the variance of the kept sum: for two
unrelated copies of equal variance V, keep²·(w²·V + (1 − w)²·V) = V = w·V + (1 − w)·V. So the far sea's sparkle never
pulsed. Only the resolved ripples did. The fix makes the near ripples agree with it.

Measured over the cycle, sqrt(E|resolved slope|² + E[unresolved variance]), both tiles, no current (table 3):

- **Today:** +28 % swing where the pixel resolves the ripples (2 mm), +14 % at 10 cm, +3 % at 30 cm, none at 1 m.
- **The switch, variance left linear:** +0.0 to +0.7 % at every footprint.
- **The variance scaled by keep² as well:** +4 % at 3 cm, +18 % at 10 cm, +34 % at 30 cm, +41 % at 1 m. This would make the far
  sparkle pulse where it never did, and brighten it on average.
- **The variance as keep²·(w²·Va + (1 − w)²·Vb):** the same as leaving it, to 0.1 %.

So both are left as they are, as G8 left the streaks' `zw`. The CPU mirror `rippleVariance` and its tests are
unchanged and still match the program, and a test checks that the rewrite leaves those lines byte for byte.

## The switch

- **`?rippleKeep=on`.** Anything else, or no value: off. It follows `bedFade`'s pattern from G8 (`5a7f81cb`):
  - the address is spread into the sea's config, `SurfZoneConfig.rippleKeep` (`rippleKeepConfig`, in
    `switchedConfigFor`);
  - the sea's build applies it next to `applyBedFadeConfig` (`applyRippleKeepConfig`);
  - `src/main.ts`'s online room pins `rippleKeep: undefined`, so a room draws it off whatever the address says;
  - until a sea applies it, it is off. `window.breaklineRippleKeep('on' | 'off')` toggles it in a dev page.
- **The programs, as one look.** Every program that includes `waterRipplePars` takes it, Rich only:
  - the tank (`WaterSurface`);
  - the far ocean (`FarFieldOcean`);
  - the curl (`SpillingCurlMesh`);
  - the swept barrel (`SweptBarrelMesh`). The brief listed three programs; the swept barrel includes the ripples
    too, through `richFarNormal`.
  Each adds `-ripple-keep` to its cache key only when on, and compiles again when the switch changes. The Classic
  water (the Low preset) has no ripples and never changes.
- **With `?faceStreaks=on`:** the streaks' line (`RICH_RIPPLE_LINE`) is added right after the call to
  `waterRippleSlopeAt` and is not touched. The rewrite is inside the function, so the two compose in either order. A
  test compiles the tank with all seven look switches and the switch, and finds both factors.
- **His address:** his ride address as served on 5193, with `&rippleKeep=on` added. Its look part is
  `?canyonWaves=true&barBreak=vb&waterGlow=on&faceStreaks=on&tubeShade=on&bedDetail=on&causticSun=on&thinFoam=on&seeThrough=on&bedFade=flat&seaGuard=on&rippleKeep=on`.
  The rider's switches in his address are unchanged.

## The switch off: byte for byte

The programs were compiled in node at `0a6c99ac` and at this branch, on three's physical shader sources, and their
fragment and vertex shaders hashed (SHA-256) along with their cache keys:

- **192 programs:** the tank, the curl, the swept barrel and the far ocean; Classic and Rich; the tank's cubic and
  roller sources; the tank's seam for a swept barrel on and off; vertex normals on and off; every switch off, all seven look
  switches on, and all seven with `bedFade=flat`.
- **With `rippleKeep` off:** all 192 identical to `0a6c99ac`'s.
- **With it on:** exactly the Rich fragment shaders and keys of the four meshes change. No vertex shader and no
  Classic program changes.

The script was a scratch test, not committed. In the branch the same holds by construction: `withRippleKeep(…, 'off')`
returns its input, `rippleKeepProgramKey('off')` is empty, and a test compiles the four meshes off, on and off again.

## Numbers [M]

**The sample** (`scripts/ripple-keep-report.ts`; its output is [report.txt](report.txt)):

- **The map:** `rippleSlope` at the 256² texel centres, as `rippleTexture` builds it, kept in doubles rather than half
  floats. It is box-filtered into mip levels as WebGL's `generateMipmaps` does, and read bilinearly, repeating.
- **The blend:** `waterRippleSlopeAt` mirrored line for line, with the tank's two tiles (4 m at 1, 1.3 m at 0.6).
- **The clock:** one period, 2 s, in 240 steps of 8.3 ms.
- **The points:** 20,000, seeded, over an 8 m square, the same at every step.
- **The reference:** σ, the rms slope of one copy alone (t = 1 s, w = 1). Today and the switch draw that instant alike.
- **Currents:** (0.4, 0.15) m/s for the tank's table; none for the far ocean, the curl, the swept barrel and slack water.
- **The run:** one node process, 10:26:55–10:28:05 UTC. The run before it gave the same output.

The swing is max/min over the cycle, and in percent.

### Table 1: the rms of the summed slope, resolved

| Case | Today (linear) | G8's factor alone | The switch (factor + offset) |
| --- | --- | --- | --- |
| Tank, 4 m tile alone | 1.405 (+40.5 %) | 1.028 (+2.8 %) | 1.128 (+12.8 %) |
| Tank, 1.3 m tile alone | 1.621 (+62.1 %) | 1.148 (+14.8 %) | 1.243 (+24.3 %) |
| **Tank, both tiles** | **1.438 (+43.8 %)** | 1.021 (+2.1 %) | **1.050 (+5.0 %)** |
| **No current, both tiles** | **1.283 (+28.3 %)** | 1.108 (+10.8 %, sharper halfway) | **1.006 (+0.6 %)** |
| G8's `faceStreaks` layer, one anchor, tank current | 1.504 (+50.4 %), before G8 | 1.175 (+17.5 %), G8 | — |

- **In the shading, the tank at its current:** the default chop's rms slope is 0.033 (six analytic waves at wind
  0.25). With it, on clean water (ripple gain 0.35): today 1.281 (+28.1 %), the switch 1.037 (+3.7 %). In thin foam
  (foam 0.25, gain 0.84): 1.399 (+39.9 %) → 1.047 (+4.7 %).
- **On a steep clean face with `?faceStreaks=on`:** before G8 1.473 (+47.3 %); G8 1.162 (+16.2 %); G8 with the
  switch 1.159 (+15.9 %). There the streaks' slope is about twelve times the ripples' in variance, so the switch
  changes little. What remains is the streaks' own wander (above).
- **The glint proxies,** tank current, both tiles, the share of points per step:

  | Proxy | Today | The switch |
  | --- | --- | --- |
  | \|slope\| > 1.5 σ | 0.017–0.116 (×6.9) | 0.091–0.118 (×1.30) |
  | \|slope\| > 2 σ | 0.0008–0.029 (×36) | 0.015–0.028 (×1.85) |
  | \|slope\| in 1.5 ± 0.25 σ (a sun from any heading) | 0.046–0.152 (×3.3) | 0.133–0.154 (×1.16) |
  | \|slope\| in 2 ± 0.25 σ | 0.004–0.046 (×10.8) | 0.035–0.050 (×1.42) |

  With no current the switch's ratios are ×1.05, ×1.18, ×1.07 and ×1.17. The tails swing more than the rms, because a
  copy alone is not exactly Gaussian, and the share past a fixed slope depends on which copy is showing.

### Table 2: the tank at other currents

2,000 points, 60 steps of 33 ms, 16 headings. Each cell is max/min of the rms, mean / worst over the headings.

| Current, m/s | Today | G8's factor alone | The switch |
| --- | --- | --- | --- |
| 0 | 1.288 / 1.288 | 1.122 / 1.122 | 1.038 / 1.038 |
| 0.05 | 1.317 / 1.327 | 1.125 / 1.130 | 1.031 / 1.043 |
| 0.1 | 1.355 / 1.389 | 1.103 / 1.124 | 1.033 / 1.045 |
| 0.25 | 1.386 / 1.424 | 1.067 / 1.087 | 1.094 / 1.142 |
| 0.5 | 1.446 / 1.540 | 1.074 / 1.103 | 1.122 / 1.254 |
| 1 | 1.485 / 1.632 | 1.125 / 1.196 | 1.117 / 1.173 |
| 2 | 1.508 / 1.697 | 1.123 / 1.205 | 1.115 / 1.211 |
| 4 | 1.404 / 1.473 | 1.107 / 1.157 | 1.096 / 1.167 |

- The switch cuts today's swing at every current: from +29 to +51 % on the mean, to +3 to +12 %.
- Against G8's factor alone, the new offset wins with no current or a slack one (up to 0.1 m/s), and at 1 to 4 m/s on
  the mean. It loses at 0.25 to 0.5 m/s, where today's offset happens to sit in a quieter part of the map's
  correlation. Dropping the offset would keep G8's exact factor but leave the far ocean, the curl and the swept
  barrel at +11 to +12 %, sharper halfway.

### Table 3: what the specular and the glitter see

See "The variance and the glitter" above, and the last section of [report.txt](report.txt).

### On average

The near ripples stay at one copy's strength all the time, which today they reach only at the cycle's ends. [M]

- **Their mean rms:** 0.133 → 0.161, +21 %, ripples alone, tank current.
- **With the default chop on clean water:** 0.057 → 0.065, +14 %.
- **Small glints:** the mean share past 2 σ is 0.007 → 0.023.
- **The unresolved variance:** unchanged, so pixels that do not resolve the ripples are unchanged. At a 1 m footprint
  the total is 0.1648 → 0.1649.

G8's streaks made the same trade (the glint lost on average 6.0 → 8.3 %). Whether the steadier, slightly busier
ripples look right is Vicente's eye.

## Tests

- **`src/scene/water/rippleKeep.test.ts` (new, 9 tests):**
  - the address values;
  - the sea's config and a room's pin, and `main.ts`'s pin;
  - the listener and the key;
  - the factor, equal to G8's;
  - the offsets' correlations, on the exact map: today's > 0.18, the switch's < 0.03;
  - the kept rms within ±3 % across the cycle with no current, where today's falls below 0.8 and the factor alone
    overshoots past 1.06;
  - the rewrite: off is the identity, the two lines are replaced, the variance and covariance lines are unchanged,
    and a program without the lines, or with them twice, is refused;
  - the CPU mirror of the variance agrees with the kept sum's variance;
  - the four meshes off, on and off again, Classic and Rich, with every look switch off and with all seven on; only
    the Rich fragments and keys change, and `faceStreaks` composes.
- **Run with `npx vitest run`, 2 workers:**
  - `src/scene/water/`: `rippleKeep` 9, `rippleTexture` 7, `faceStreaks` 3, `bedFade` 15, `lookSwitches` 6,
    `glitter` 14, `specular` 3, `skyReflection` 10, `tubeLook` 5;
  - `src/scene/`: `waterLooks` 30 (its Classic snapshots unchanged), `WaterSurface` 21, `FarFieldOcean` 4,
    `SpillingCurlMesh` 11, `waterOptics` 15, `barrel/SweptBarrelMesh` 19;
  - `src/game/PhysicalMode` 109, `src/game/OnlinePlay` 8, `src/net/roomSea` 4.
  - **In all:** 18 files, 293 tests passed.
- **`npx tsc --noEmit -p .`:** clean. The report script, outside `src`, also type-checks clean against the same
  options.

## Not done, or not verified

- **No browser:** no stills, no frame rate. The coordinator plans both for tonight on the Canyon: a G8-style still
  sheet with his full address, `rippleKeep` off and on, at dawn, midday and sunset, and a frame-rate run.
- **The cost** [I]: two more multiplies and an `inversesqrt` per pixel in four programs, and no more texture reads.
  It should not show in the frame rate.
- **The CPU measure is the slope, not the picture.** The glint's real threshold depends on the sun, the view and
  the chop. The proxies bracket it.
- **The running-current wander** (±0.1 correlation, up to +25 % worst heading at 0.5 m/s) remains. An exact factor
  would need the correlation lookup above.
- **The FFT chop (the WebGPU tier)** was not modelled. It replaces the six analytic waves, so the ripples' share of the
  fine slope, and the swing in the shading, may differ. [I]

## The stills, in the browser (the coordinator, Claude Opus 5.5), 2026-12-10, about 14:20 UTC

- **The build:** his ride build, `claude/ride-look-legs` `a8cabeee` (this round merged at his "Yes, add it"), served by
  Vite on a local port, not 5193.
- **The page:** the Canyon, Big, at dawn, midday and sunset, through the stills tool (`?inpage&lookStills&diagnostics&compute=gpu`).
  - **The address:** his full ride address, without `seaGuard`, which reacts to the stills' manual stepping.
  - **The frames:** 25 s of sea, then the ride camera at 1280 × 720. The same frame is drawn with `rippleKeep` off and
    then on, switched in the page with `setRippleKeep`. The program key read `-ripple-keep` when on and empty when off.
- **The pulse, measured in the picture** [M]:
  - **The sweep:** the water's clock was swept over one flow-map period (2 s, 60 steps of 1/30 s), off and then on.
  - **The measure:** the near water's fine contrast, the mean luminance step between neighbouring pixels, in two
    patches beside the rider (x 3–31 % and 69–97 %, y 66–96 % of the canvas).
  - **Swing:** (max − min) ÷ mean over the period.

| Time | Off: swing | On: swing | On against off, mean contrast |
| --- | ---: | ---: | ---: |
| Dawn | 35.3 % | 3.7 % | +22 % |
| Midday | 28.3 % | 9.8 % | +17 % |
| Sunset | 33.9 % | 3.1 % | +21 % |

- **So the fix holds in the real picture.** The CPU model gave +43.8 % → +5.0 % for the slope. The picture gives
  28–35 % → 3–10 %, and the ripples read about a fifth stronger on average. That matches the CPU report's "about 21 %".
- **Midday keeps more swing (9.8 %).** Its left patch holds a large sun glint and foam. The foam lace moves on the same
  2 s flow period and is not part of this switch. [I]
- **The files:** `stills/sheet.jpg` (the three times, off and on), the six frames, each time's sweep
  (`stills/<time>-sweep.json`) and the script (`stills/stills.mjs`).
- **Not done yet:** the frame rate on the Canyon. It waits for a quiet machine.

## The frame rate, and the 120 Hz check of his full address (the coordinator, Claude Opus 5.5), 2026-12-10, 19:36–20:02 UTC

- **The window:** his word "Run speed checks now". The surfer track was stopped from 19:35, and nothing of it ran
  during any ride. The machine was on AC.
- **The build:** a production build of his ride build `a8cabeee`, served by `vite preview` on port 4179.
- **The method:** round G7's (`docs/research/sea-guard/REGISTRATION.md`): `npm run survey:fps`, Canyon, Big,
  1512 × 982, a 60 s ride sample after 5 s. The display runs at 120 Hz.
- **The address:** his full ride address, `seaGuard=on` included, with `&rippleKeep=on` for "on". Off and on were run
  in turn, two of each (`fps/run.sh`; the raw runs are in `fps/runs/`). [M]

| Ride, Canyon | Fix | Rendered fps | GPU ms p50 / p95 | Sea speed | Guard steps down / up | Settled |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| The screen's cap (120 Hz), High's values | off r1 | 61.2 | 8.67 / 9.97 | 0.984 | 2 / 1 | 0.991 at 60.7 fps |
| | off r2 | 61.3 | 8.70 / 10.17 | 0.984 | 2 / 1 | 0.99 at 60.8 fps |
| | on r1 | 60.8 | 8.71 / 9.85 | 0.992 | 1 / 1 | 0.992 at 60.8 fps |
| | on r2 | 61.2 | 8.82 / 10.06 | 0.984 | 2 / 1 | 0.99 at 60.8 fps |
| High, 60 cap | off r1 / r2 | 60 / 60 | 8.46 / 9.69, 8.01 / 9.04 | 1.001 / 1.001 | 0 / 0 | — |
| | on r1 / r2 | 60 / 60 | 8.46 / 9.73, 7.91 / 9.23 | 1.000 / 1.000 | 0 / 0 | — |
| Ultra, 60 cap | off r1 / r2 | 60 / 60 | 10.40 / 11.67, 10.61 / 11.77 | 1.001 / 0.999 | 0 / 0 | — |
| | on r1 / r2 | 60 / 60 | 10.52 / 11.77, 10.73 / 11.84 | 1.001 / 1.000 | 0 / 0 | — |

- **The 120 Hz check of his full address passes G7's line A:**
  - the guard steps down to 60 fps, and the sea settles at 0.99–0.992 (the line is 0.98);
  - the render scale stays at 1.00;
  - the sample's 0.984 includes the guard's once-a-minute retry of 120 fps (one step up and back down).
- **Against G7's seven-switch rides,** his full address costs about 0.7 ms more GPU at the screen's cap: 8.7 against
  7.95 ms at the median. That is the new rider, the seabed fade and the leg press. It is still far under the 16.7 ms
  of a 60 fps frame. [M; I: the cause]
- **The ripple fix costs nothing that matters:**
  - High: −0.1 to 0.0 ms at the median;
  - Ultra: +0.1 ms;
  - the screen's cap: +0.04 to +0.12 ms, inside the run-to-run spread of 0.3–0.5 ms;
  - every setting holds 60 fps with the sea at real time. Rule 16 holds with it on.
