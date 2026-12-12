# Wave Pool clearance trial

Use `?poolJoin=lead` with solo Wave Pool → Thrown lip. Leave the switch out for the control. The trial places the profile 0.55 times the local foot depth farther along the wave ray before the anchor is smoothed and rate limited. The measured lag at touchdown motivated this approximate distance. The profile still freezes at release. The launch table, gravity and collision rules are unchanged.

This is a diagnostic prototype. It can put the steep face too far ahead at release. Moving the whole profile can separate it from the underlying water without making the lip extend farther from the wall. Keep it off by default.

## Reproduce the comparison

Run from the repository root with seed 1 (the probe default), calm wind, mid tide, CPU stage 2. These are water-only samples at 60 Hz following 20 s of spin-up.

```sh
./node_modules/.bin/rolldown docs/research/thrown-lip/t6-probe.ts -o /tmp/pool.mjs --format esm --platform node
for size in big small; do
  end=60
  if [ "$size" = small ]; then end=45; fi
  node /tmp/pool.mjs --waves thrown --swell "$size" --until "$end" --search '' --sections "/tmp/$size-before.json"
  node /tmp/pool.mjs --waves thrown --swell "$size" --until "$end" --search '?poolJoin=lead' --sections "/tmp/$size-after.json"
done
```

The touchdown reading is the underlying water height minus the intended toe height. Negative values mean the water falls below the target. They do not measure rider headroom.

For each station, the intrusion check takes the largest positive water excess from throat through toe divided by the instantaneous crest-to-toe height H. It includes frames with weight above 0.99 from release through touchdown. Some stations only have partial histories. The JSON captures sections near 0.8 case seconds after release. Each triple gives distance from the anchor along the ray, intended height and underlying water height in metres relative to still water.

## Results relative to 1a4404f1

| Size and run | Median toe difference at touchdown (n) | Peak intrusion/H median, p90 (n) | Median lip reach | Median area/H² at stage 0.8 |
| --- | --- | --- | --- | --- |
| 1.8 m control | +0.69 m (650) | 35.2%, 52.4% (672) | 0.553 m | 0.0287 |
| 1.8 m trial | −0.06 m (654) | 0%, 5.2% (681) | 0.559 m | 0.0283 |
| 1.5 m control | +0.61 m (380) | 39.4%, 56.7% (416) | 0.419 m | 0.0195 |
| 1.5 m trial | −0.17 m (383) | 0%, 0% (415) | 0.438 m | 0.0204 |

Reach is the farthest row centre along the ray minus the throat position in each saved section with rows. It excludes thickness. The area metric is T6's thickness-adjusted estimate. Neither measures rider fit. Trial toe differences still reached +0.23 m and +0.18 m at the 95th percentile respectively. The intrusion and toe samples have different inclusion rules.

The opening remains well below the stage 0.8 reference area of 0.109–0.159 H². Next check the row spacing relative to the moving root through release and flight, and test the resulting usable space against the rider dimensions before changing defaults.
