# Canyon on the Snap branch

19 December 2026 · [Playtest links](RECOVERY.md#play-on-the-m4) · [M4 rider and RB results](CONTINUITY.md)

The two Big Canyon B playtest links now have a narrower range of incoming wave directions. The normal Surf menu, other swell sizes, Wave Lab, rider controls and fall rules keep their previous behaviour. For the original waves append `&canyonSwell=legacy` to either link. The [offline runner](run.py) does this automatically so the old timing comparisons remain reproducible.

## Parallel to the beach

The mean direction was already square to the beach. The individual directions and the V-shaped bars still bent the crest. On the left shoulder where the seed 4 rider takes off, the median angle to the beach through the breaking area fell from **5.15° to 1.92°**. The typical difference between the nearest and furthest points on a 60 m stretch fell from 5 to 2.5 m. The median crest height above the trough on that arm fell from 1.87 to 1.70 m. This changes which wave the rider can catch and when.

| Sample | Median tilt, previous | Median tilt, current | Current median arm height |
|---|---:|---:|---:|
| Seed 4, break | 5.15° | 1.92° | 1.70 m |
| Seed 6, break | 2.86° | 5.74° | 1.45 m |
| Seed 11, break | 5.27° | 5.13° | 1.55 m |
| All, break | 4.56° | 4.13° | 1.53 m |
| All, farther out | 3.60° | 3.38° | 1.55 m |
| All, inside | 4.90° | 4.10° | 1.26 m |

![Crest lines at equal scale for seeds 4, 6 and 11 before and after the change](crest-lines.svg)

**Choice and limits.** The incoming spreading exponent goes from 150 to 600 on the Big preset with Canyon B's straight line and held break. Height setting 2.4 m, period 14 s, seed, phases, bar geometry and the playtest's 5 m/s hold stay fixed. Explicit spread overrides take precedence. Seed 6 got worse in the break and seed 4 got worse inside (2.45° to 3.87°). Even on the improved seed 4 break, the median steepest local angle over any 15 m section is 5.71°. A perfectly parallel wave across the whole beach remains out of reach with these settings.

- [Spread sweep](crest-sweep.csv). Going to 2400 cut some local angles further. It gave 2.74° on the seed 4 break, 4.18° pooled, and smaller arm heights of 1.51 and 1.39 m respectively.
- [Outer bar experiment](crest-15deg.csv). In a scratch build at 600, the two outside arms alone were set to 15° in `canyonBarDepth` instead of 40°. Pooled break tilt fell to 2.86°, but on seed 4 the tilt went up to 2.30° and the arm height fell to 1.31 m. The live bed retains the V from the [straight-wave design](../../../../canyon-straight-2026-12-15/REVIEW.md).
- [Scripted pilot](canyon-pilot.csv). One ordinary-lineup R55 approach, 0.2 s, no RB, pocket flow on seed 4 over four peak periods. The old water gave two stands in five placements, one held through 16 s and one lost at +2.33 s. The new water gave two in four, lost at +5.27 and +3.57 s. At 2400 the two stands in four lasted +8.65 and through 16 s. No steep order fired. Placement times differ across seas. These few trials cannot establish that the revised wave is easier to surf. Establish new full-exit controls before recommending a tap.

## Foam seen from behind

The tan slit along the back of the foam was the sand showing through. The front and the transparent water shared draw order −1. The camera could sort the front first because the bounds used for sorting precede displacement. Its fading edge then blended with sand and wrote depth, blocking the water behind it. Hiding the sand exposed sky in the same slit. Making the water opaque closed it.

The [front](../../../../../../src/scene/RollerFrontMesh.ts) now draws after the water and its patch, before the curl. The textures, depth settings, spray and foam coverage stay in place. The comparison below holds the camera and simulated water still and changes only the order. The top crop shows the old order. The bottom shows the fix. Both rendered 12 draws without WebGL errors in the isolated check.

![Back of the breaking wave with sand visible through the foam above and continuous water below](canyon-foam.png)

### Returning to a cached water view

A separate failure reproduced on the original build. Even without visiting the pool, compiling water with tube shading off could replace the sea's shadow data with the pool's unused array. Three reuses the most recent uniform dictionary when restoring a cached program. The [pool shader](../../../../../../src/scene/water/poolShade.ts) now uses its own name for that array. The original on/off/on test passes, and a second check covers pool → sea → pool bindings. In the production browser build, switching Rich → Classic → Rich in one frozen Canyon view changed the image and returned exactly the first PNG, with zero WebGL errors. The timings below predate this separate cache fix.

## Performance

Two costs showed up independently.

1. With rich water and smooth transparency, the water and its edge used 17 and 18 distinct sampler slots. Three r186 compared that shared index with the 16-slot fragment limit. The [renderer](../../../../../../src/scene/rendererTextureUnits.ts) now uses the device's combined limit for allocation on creation and context restoration. The [shader tests](../../../../../../src/scene/textureUnits.test.ts) check the vertex and fragment limits separately as well. In a matched browser run the counts of these warnings across startup and capture went from 4,677 to zero.
2. [Water snapshots](../../../../../../src/wave/SurfZoneSimulation.ts) skip the curl air calculation where the plume has no reach. On Big B seed 11 at the original spread, 32,932 of 204,911 nodes had positive reach at the warm start. Across 36 sea advances and 180 timed writes per version, the surface, flow and aeration arrays matched byte for byte. Median time fell from 4.616 to 4.102 ms (11.1%), and p95 from 5.099 to 4.710 ms.

### Browser check

Chrome on an M5 Pro with Metal, High, 1280 × 720, GPU water, 180,400 cells, 64 components, 60 FPS cap, sea guard enabled. Production builds, link B with diagnostics, normal ride camera without gamepad input. Each sample ran for 20 s after a 5 s warmup. The simulation rate is seconds of sea time per real second. Worker times are medians.

| Build and water | FPS | Frame p95 | Simulation rate | Snapshot | Worker total | Final resolution |
|---|---:|---:|---:|---:|---:|---:|
| Previous, 150 | 59.9 | 16.7 ms | 0.999 | 3.7 ms | 10.8 ms | 1280 × 720 |
| Final, 150 | 60.0 | 16.7 ms | 1.000 | 3.4 ms | 10.5 ms | 1280 × 720 |
| Final, 600 | 60.0 | 16.7 ms | 1.000 | 3.5 ms | 10.7 ms | 1280 × 720 |

An earlier sequence under concurrent simulation load ran previous, patched, patched, previous at 150. It held 59.8–60 FPS but the sea advanced at 0.916, 0.922, 0.985 and 0.871 respectively. Adaptive resolution fell as low as 640 × 360. Snapshot medians were 6.3, 5.7, 5.5 and 6.5 ms. The cap can hide slow water updates. These observations show less snapshot work and no repeat warning flood. They leave frame pacing during an active turn on the player's hardware unverified.

## Repeat the crest check

From the repository root with Node 23.10+ and Python 3.11+, run the following. The nine CPU recordings can take several minutes each. To check the actual preset on seed 4 omit `SPREAD`. Add `&canyonSwell=legacy` to the query for the old preset.

```sh
T=docs/research/stability/recorded-sea/snap/steep
R=docs/research/canyon-straight-2026-12-15
D=$(mktemp -d)
./node_modules/.bin/rolldown "$R/crest-line.ts" -o "$D/crest.mjs" --format esm --platform node
query=$(python3 -c 'import sys; print("?"+next(l for l in open(sys.argv[1]) if "[B · Corrected water]" in l).split("?",1)[1].split(")",1)[0])' "$T/RECOVERY.md")
for seed in 4 6 11
do
  for spread in 150 600 2400
  do
    SEARCH="$query" SWELL=big SEED="$seed" SPREAD="$spread" FROM=28 TO=84 EVERY=0.5 \
      OUT="$D/line-$seed-$spread.jsonl" node "$D/crest.mjs"
  done
done
python3 -B "$T/crest_review.py" "$D"/line-*.jsonl --plot "$D/crest-lines.svg" | diff - "$T/crest-sweep.csv"
diff "$D/crest-lines.svg" "$T/crest-lines.svg"
```

[The reader](crest_review.py) follows crests using the original line tracker. It keeps heights of at least 0.7 m at x = −110 m with all 13 columns present from x = −175 to −115 m. Tilt is the absolute angle of a least-squares line fitted to z versus x, relative to the shoreline. Arm height is measured at x = −145 m. The outer, breaking and inside bins use z at the tip from −190 to −130, −130 to −70 and −70 to −50 m respectively. Each includes its lower bound. Counts are repeated crest observations on a 0.5 m cross-shore grid at half-second intervals. Consecutive observations can follow the same wave. Pooled medians give each observation equal weight.

— Codex, 19 December 2026
