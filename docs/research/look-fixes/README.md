# Round G8: the face's flicker and the Canyon's seabed

*Builder: Claude (Opus 5.5), wave track, 2026-12-10, branch `claude/look-fixes` from `e2d916a6` (`claude/sea-guard`).
"G8" here is the coordinator's name for this look round. It is not the earlier "G8" of the water look (the Rich
water and its settings), which the code's comments also call G8.*

Vicente's verdict at about 00:40 UTC, after riding `e2d916a6` on the Canyon with the seven look switches:

> "all looks good, graphics looks better. I the wave foam is now bugged disappears and appears while surfing. The
> canyon bottom water should not be visible the bottom is confusing make stange reflects but the rest is good. keep
> all switchs"

## For Vicente

- **The "foam" that comes and goes is the sun's glint on the wave's face, cut up by `?faceStreaks=on`.** [M]
  - Turn off one switch at a time on the same frame, and only `faceStreaks` changes the bright patch.
  - Paint the foam red, and the patch stays white. It is reflected sun, not foam.
  - With the streaks on, the patch turns from one solid white area into broken stripes and back, about once a
    second. Without them, it stays solid.
- **Cause, `src/scene/water/faceStreaks.ts`, `faceStreakSlope`.** The streaks flow by mixing two copies of the same
  ripple map, each restarting every 2 s, half a cycle apart. The mix was a plain weighted sum. Halfway between the
  copies, two unrelated patterns averaged lose about a third of their contrast (×0.71), then regain it. So every
  second the streaks faded, and the glint went solid, then sharpened, and the glint broke into stripes.
- **Fix: the mix keeps a constant contrast** (`faceStreakPhaseKeep`, a factor of 1 to 1.41 on the summed slopes).
  - On held frames, with only the water's clock moving, the once-a-second swing of the glint is cut to a third (1.5
    → 0.5 points of the glint; on the face with the largest glint 3.3 → 0.6). [M]
  - The streaks now show at the same strength all the time, so the glint is a little more broken on average
    (6.0 → 8.3 % of it). [M] It no longer switches between the two looks.
  - The switch stays off by default. With it off, nothing changes.
- **The seabed: one new switch, `?bedFade=`, with two values for you to pick from** (sheet 5). The Canyon only.
  Off unless you add it to the address. Always off online.
  - `?bedFade=on`: the bed fades out over the first metre of depth. Past it, the water is the open sea's own deep
    blue. The bed shows only at the water's edge.
  - `?bedFade=flat`: the bed still tints the water turquoise, but its pattern goes: no caustic network, no sand
    ripples.
  - What you saw: the water at the Canyon is clear, so its bed shows through 5 to 10 m. With every switch off it shows
    the caustics' network of light, strongest at dawn and sunset (sheets 3 and 4). With `bedDetail` on at midday it
    shows the sand's ripples as streaks through the water. [M, by eye]
- **Where to look:** `/?canyonWaves=true&barBreak=vb` plus the seven switches, then add `&bedFade=on` or
  `&bedFade=flat`.

## Question 1: the foam that disappears and appears

### How it was found [M]

Every run below: Chrome driven by a script over its debugging port (`scripts/browser/cdp.mjs`), the worktree served
by Vite on a local port (not 5193), the High preset at the 60 fps cap, the Canyon from the menu
(`?canyonWaves=true&barBreak=vb`), and the ride's autopilot (`?demo=line`). After each of the game's own frames the
probe drew the same frame again, from the same camera, with a different set of switches. Both images were read at
320 × 180, lower three quarters only, the HUD hidden. "White": every channel above 200 and within 40 of each other.
"Lost": white in the reference, not even bright (every channel above 150) in the other image.

1. **All seven against all off** (01:02:56 UTC, 90 s). The white areas differ in places that change from frame to
   frame. Several switches change the water's colour steadily (`thinFoam`, `waterGlow`, `causticSun`). Only the
   changing part needed explaining.
2. **Leave one out** (01:05:38 UTC, 90 s, 3201 frames, about 457 per switch). All seven against all seven minus one,
   the dropped switch taking turns frame by frame. On frames with white:

   | Switch dropped | Lost, median, % of image | Lost, 95th percentile |
   | --- | --- | --- |
   | `faceStreaks` | 0.532 | 1.590 (max 2.167) |
   | each of the other six | 0.000 | 0.22–0.32 |

3. **Red foam** (01:07:59 UTC, 90 s). The reference was drawn with the foam's colour (`waterFoamColor`) set to red.
   The bright patch on the face stayed white. It is the sun's reflection, not foam. It is there with every switch
   off too.
4. **Consecutive frames** (01:12:01 UTC, 70 s; the strip runs from sea time 277.27 to 278.06 s, one game frame
   apart; [sheet 1](sheets/sheet-1-glint-strip.jpg)). Top two rows: all seven. Bottom two rows: all seven minus
   `faceStreaks`. With the streaks the patch is solid for about 20 frames, then breaks into stripes with gaps (frames
   28–44). Without them it stays solid.
5. **Changes between frames** (01:09:50 UTC, 90 s). Pixels that turn white or stop being white from one frame to the
   next: 2.03 % of the image with the streaks, 1.69 % without (×1.21). In the seconds with a glint, ×1.6 to 2.2.

### Why it pulses

`faceStreakSlope` moves the streak map along the water's flow by the usual two-phase method. Two copies, A and B,
each slide for 2 s (`RIPPLE_PERIOD`) and then restart, half a period apart. A copy's weight falls to zero as it
restarts. The weights are w and 1 − w. Summed linearly, two unrelated patterns have an rms of √(w² + (1 − w)²) of
one's. That is 1 when one copy is alone and 0.71 when they are equal, twice per 2 s. The streaks' contrast therefore
fell to 71 % and came back once a second. The glint is a threshold on the surface's slope. Stronger streaks cut it
into bands, and weaker ones let it run together. So the patch flickered between solid and striped. Reading it as
"foam disappearing" is my inference. [I]

The base water's own ripples (`rippleTexture.ts`) mix their phases the same way. Their pulse is in every frame with
every switch off. Changing it would change the game with the switches off, so it is left as it is.
Round G9 fixes it behind `?rippleKeep=on`, off by default ([docs/research/ripple-keep](../ripple-keep/README.md)).

### The fix

In `faceStreakSlope`, the two phases' slopes are multiplied by `keep = 1/√(w² + (1 − w)²)` before they are summed:
`vec4 t = vec4( keep * ( w * ta.xy + ( 1.0 - w ) * tb.xy ), w * ta.zw + ( 1.0 - w ) * tb.zw );`. The unresolved
variance (`zw`, which feeds the glitter's spread) is unchanged. `faceStreakPhaseKeep(w)` is the CPU mirror. A phase
alone is drawn exactly as before (keep = 1 at w = 0 and 1). The swept barrel's streaks do not use the flow and are
unchanged.

### Before and after [M]

The live runs move the camera and the waves, and their glint changes much more from one second to the next than the
streaks do. To isolate the streaks, the last test holds the frame.

- **Held frames, the water's clock swept** (02:01:11 UTC, about 3.5 min). Four frames with a glint were held during
  the ride. On each one the water's clock (`waterTime`) was stepped over 2 s in 1/30 s steps, and the frame was drawn
  at each step: once without the streaks, then with the streaks before the fix, with the fix, with half of it, and
  with a three-phase mix. The "lost" share of the glint is taken at each step. Its once-a-second swing is the 1 Hz
  amplitude.

  | Streaks | Glint lost, mean | 1 Hz swing | Range over 2 s | Step to step |
  | --- | --- | --- | --- | --- |
  | before | 6.0 % | 1.5 | 5.9 | 0.41 |
  | **the fix (constant contrast)** | 8.3 % | **0.5** | 4.6 | 0.39 |
  | half the fix | 7.1 % | 0.8 | 4.9 | 0.39 |
  | three phases, constant contrast | 9.4 % | 0.7 | 6.7 | 0.42 |

  The swing, range and step columns are in points of the glint. On the frame with the largest glint (sea time 230.9
  s), the swing goes from 3.3 to 0.6. [Sheet 2](sheets/sheet-2-held-sweep.jpg) is that frame every 0.2 s. Top row,
  before: solid at 0.4–0.6 s, striped elsewhere. Bottom row, the fix: striped throughout. The three-phase mix does no
  better and costs four more texture reads per pixel, so the fix keeps two phases.
- **Live runs** (01:20–01:53 UTC, 150–180 s each). These were tried first: the glint's share binned by the time
  within the 1 s pulse, both before and with the fix. They did not settle it. In runs where the glint and the
  streaks' phase cannot both have caused the swing (the three-phase run, whose pulse is at 0.67 s, and the
  no-streaks reference), the max/min across bins came out between 1.2 and 2.6. The scene's own changes are as large
  as the effect. They are kept in the runs list below, but the held sweep is the evidence.

## Question 2: the Canyon's seabed

### What shows [M, by eye; sheets 3 and 4]

The rider's camera, waiting at the Canyon's lineup (practice swell, sea time 223.7 s, board at x −124.4, z −134.2),
at dawn, midday and sunset. The base build `e2d916a6`, with every switch off, `bedDetail`, `causticSun`, and all
seven:

- **Every switch off:** the bed shows through the water as the caustics' network of light cells. It is strongest
  under the low sun of dawn and sunset, and it repeats into the distance.
- **`bedDetail`:** the same network with the sand's ripples in it. At midday, all seven together show the ripples as
  long streaks through the water.
- **`causticSun`:** much fainter at dawn and sunset (it weights the caustics by the sun's share), and still visible
  at midday.

The water colour mixes the deep water's reflectance with the bed's, lit by the caustics, by the share of light that
reaches the bed and comes back. That share is e^(−Kd·depth·(1/cos view + 1/cos sun)). The Canyon's water is the
clearest of the spots (turbidity 1: Kd 0.41/0.13/0.08 per m in red/green/blue), so the bed still adds about as much
green as the water itself at 5 m.

### The switch: `?bedFade=on` or `=flat` (`src/scene/water/bedFade.ts`)

Hiding the bed with every switch off would change the game with the switches off, so it is behind a switch. There
are two looks, and which one Vicente means is his call, so the switch has two values
([sheet 5](sheets/sheet-5-bed-fade-values.jpg): each time of day, every switch off and all seven, each without the
fade, `on` and `flat`):

- **`on`:** the share of the bed's light is scaled by 1 − smoothstep(0.25 m, 1.25 m, depth). Past about a metre, the
  water is the deep water's own colour, a deep blue. This is the coordinator's proposal.
- **`flat`:** the bed's light (the caustics, and `bedDetail`'s ripples) goes to flat water's over the same depths.
  The bed still tints the water turquoise, and it has no network or ripples.

The depths are per spot (`BED_FADE_DEPTHS`). Only the Canyon has them. Elsewhere the uniform holds depths no water
reaches, so the colour is unchanged even with the switch on. The rewrite runs on the Rich water's tank, after every
other rewrite of the bed's light, `causticSun`'s per-channel copy included. It does not touch the Classic water (the
Low preset), the swept barrel's wall or the far ocean.

## The switches off: unchanged

- `faceStreaks`' code is added to the Rich program only with `?faceStreaks=on`.
- `?bedFade` adds nothing to the program, or to its cache key, when it is off. `applyBedFade` sets a uniform that no
  program reads.
- **Online it is off, as the seven are.** The address spreads it into the sea's config (`SurfZoneConfig.bedFade`,
  `bedFadeConfig`), and the sea's build applies it next to `applyLookSwitches` (`applyBedFadeConfig`). The online
  room's overrides in `src/main.ts` pin `bedFade: undefined`. Until a sea applies it, it is off.
  - The first commit read the address once when the module loaded. The coordinator's review found that this did not
    turn it off online. It was fixed in the follow-up commit, with a test that a room's config draws it off.
- So with every switch off the programs are byte for byte those of `e2d916a6`. This is shown by construction and by
  tests (`withBedFade(…, 'off')` returns its input; `bedFadeProgramKey('off')` is empty). No pixel comparison was run
  between the two builds.

## Tests

- `faceStreaks.test.ts` (new):
  - The factor is 1 at either end and √2 halfway.
  - Two seeded unrelated fields keep their rms within ±3 % across the cycle, where the linear mix fell to 0.71.
  - The program carries the `keep` lines.
- `bedFade.test.ts` (new):
  - The address values.
  - The Canyon alone fades.
  - The fade is whole at 0.25 m and gone at 1.25 m.
  - Off is the identity.
  - `on` scales every return from the bed (2, or 3 with `causticSun`'s copy). `flat` mixes each overload's light,
    with every mix of `bedDetail` and `causticSun`.
  - A program without the bed term is refused.
  - The address reaches the sea's config. A room's config (`bedFade: undefined`) draws it off. `main.ts` pins it.
- `npx tsc --noEmit` is clean.
- `npx vitest run src/scene`: 103 files, 857 tests passed.
- `src/net/roomSea`, `src/game/OnlinePlay` and `src/game/PhysicalMode` tests: 121 passed.
- The full `vitest run src` was stopped unfinished to keep the machine free.

## Runs (Chrome over CDP, the worktree on a local Vite port, Canyon, High, 60 cap, `demo=line`)

| UTC start | Length | What |
| --- | --- | --- |
| 01:02:56 | 90 s | all seven against all off, same frame |
| 01:05:38 | 90 s | leave one out (the table above) |
| 01:07:59 | 90 s | foam painted red in the reference |
| 01:09:50 | 90 s | changes between frames, streaks on and off |
| 01:12:01 | 70 s | consecutive frames (sheet 1) |
| 01:14:47 | 90 s, 70 s | the same two after the first fix (live, not conclusive) |
| 01:20:32 | 150 s | live, the base build and the fix side by side |
| 01:24:20, 01:27:44 | 150 s, 60 s | live, fix against before on the same frame (and an exaggerated factor, to check the toggle took) |
| 01:29:57, 01:34:24 | 150 s each, two at a time | live, before, static streaks, the fix, three phases |
| 01:38:22, 01:45:40, 01:49:45 | 180 s each | live, three images per frame: no streaks, before, a candidate |
| 01:41:36 | about 3 min | bed stills, base build, three times of day |
| 01:45:40 | about 3 min | bed stills with `bedFade` on and flat |
| 02:01:11 | about 3.5 min | held frames, clock swept (the table above) |

The candidates were compared with a temporary uniform in a local copy of the program. It is not in the branch.

## Frame rate [M]

The quiet window, 02:24:40–02:39:31 UTC, on `5a7f81cb`:
- **Machine:** the M4 Pro, on AC (94–96 %). No surfer-track processes were running.
- **Build:** a production build served by `vite preview` on port 4179.
- **Survey:** `npm run survey:fps` with `--presets=high,ultra --spots=Canyon --swell=Big --rideSeconds=60 --width=1512 --height=982`, as round G7's runs.
- **Address:** `?canyonWaves=true&barBreak=vb` with all seven switches, then `&bedFade=on`, then `&bedFade=flat`.
- **Cap:** each preset's own 60 fps cap. The display runs at 120 Hz.
- **Sample:** a 60 s ride, after 5 s.
- **Raw runs:** `fps/runs/seven.json`, `fade-on.json` and `fade-flat.json`.

| Ride, Canyon | Rendered fps | Frame ms p50 / p95 | GPU ms p50 / p95 | Sea speed |
| --- | --- | --- | --- | --- |
| High, all seven | 60 | 16.7 / 25.0 | 7.94 / 9.20 | 1.000 |
| High, all seven + `bedFade=on` | 60 | 16.7 / 25.0 | 7.99 / 8.94 | 1.000 |
| High, all seven + `bedFade=flat` | 60 | 16.7 / 25.0 | 7.95 / 8.67 | 1.000 |
| Ultra, all seven | 60 | 16.7 / 25.1 | 10.33 / 11.32 | 0.993 |
| Ultra, all seven + `bedFade=on` | 60 | 16.7 / 25.1 | 10.31 / 11.29 | 0.993 |
| Ultra, all seven + `bedFade=flat` | 60 | 16.7 / 25.1 | 10.29 / 11.29 | 0.996 |

- Every row holds 60 fps: 3612–3613 frames drawn in each 60 s sample.
- The p95 of 25 ms is the same in every row, `bedFade` or not.
  - [I] It is one 120 Hz tick late, then one early, at the cap. The count of frames drawn stays at 60 a second.
- `bedFade` costs nothing measurable. Its GPU time is within ±0.05 ms of the seven alone at the median.
- The faceStreaks fix is in all three rows. The GPU step with all seven on is unchanged against round G7's figures
  [I: G7's rows were not re-read here].

## Not done, or not verified

- **`?seaGuard=on` and the 120 Hz limit** were not run with these probes. The guard changes the pixel ratio and the
  frame interval, not the streaks' clock. [I]
- **The held sweep is four frames.** It shows the pulse cut, not gone: the streaks still move, so the glint's edge
  still changes from frame to frame (range 4.6 points over 2 s).
- **Whether the residual looks right in play** is Vicente's ride.
- **Classic (the Low preset)** has neither switch.
