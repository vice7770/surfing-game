# The probe (yaw arm): 42 first climbs of the on arm's first pass

## P1: each probe ride against its first-pass on-arm ride, until the hand starts [M]

| variant | rides | equal throughout | first difference after the label (k > k0) | against the rule | first difference, steps after the label: min–max |
|---|---|---|---|---|---|
| on | 42 | 42 | 0 | 0 | — |
| d00 | 42 | 0 | 42 | 0 | 1–1 |
| d06 | 42 | 2 | 40 | 0 | 1–1 |
| d10 | 42 | 4 | 38 | 0 | 1–1 |

## The count: `replay.py`'s `measured()` on the probe's own rows, back within 6 m of the crest at 8 m/s or more within 4 s of the label [M]

The line is 9.

| variant | sooner by s | arrived | at 8 m/s or more | against the line | vW at the arrival p50 | stalled | neither | stood 4 s from the label | at 8+ among those | L1's form (≤ 6 m of the crest at ≥ 8 m/s, 4 s after the stand) | missing |
|---|---|---|---|---|---|---|---|---|---|---|---|
| on | — (first pass again) | 0 | 0 | under | — | 25 | 17 | 2 | 0 | 0 | 0 |
| d00 | 0.0 | 0 | 0 | under | — | 11 | 31 | 0 | 0 | 0 | 0 |
| d06 | 0.6 | 0 | 0 | under | — | 2 | 40 | 0 | 0 | 0 | 0 |
| d10 | 1.0 | 0 | 0 | under | — | 7 | 35 | 0 | 0 | 0 | 0 |

## P2: d00 (the hand on the ride's own heading) against the on arm [M]

The count: on 0 at 8 m/s or more (0 arrived), d00 0 (0): within one ride. Stood 4 s: on 2, d00 0.

| s after the label | standing on / d00 | vW p50 on / d00, each arm's own standers | vW p50 on / d00, standing on both | difference of the medians (standing on both) | paired | paired difference p50 | p10 – p90 | rides over 0.2 m/s apart | 0.2 m/s |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 40 / 38 | 10.49 / 10.41 | 10.41 / 10.41 | -0.01 | 38 | 0.011 | -0.045 – 0.088 | 2 | within |
| 2 | 30 / 13 | 8.38 / 8.08 | 8.11 / 8.08 | -0.03 | 13 | -0.097 | -1.620 – 0.271 | 9 | within |
| 3 | 15 / 0 | 5.71 / — | — / — | — | 0 | — | — – — | 0 | OUT: no ride stands on both |

**P2 FAILS.** By the coordinator's condition 1, d06 and d10 below are readings only, not a decision.

## The hand [M]

| variant | rides held | gap at the label p50 ° (p10–p90) | hand |yy| N m p50 / p90 | the rider's own |yRider| over the same steps p50 / p90 (first pass) | steps held p50 | lapsed by: record / 4 s / not standing | saturated steps |
|---|---|---|---|---|---|---|---|
| d00 | 42 | 0.0 (0.0 – 0.0) | 4.0 / 43.4 | 34.7 / 84.4 | 94.5 | 4 / 0 / 38 | 4 |
| d06 | 40 | -10.2 (-14.1 – -0.3) | 76.4 / 135.6 | 20.6 / 44.9 | 39.0 | 3 / 0 / 37 | 6 |
| d10 | 38 | -18.5 (-25.4 – -8.6) | 95.3 / 158.5 | 21.0 / 44.7 | 26.0 | 1 / 0 / 37 | 19 |

**The slip through the forced turn** (|β|, deg; per ride the median over the forced turn, against the first pass at the same phase of the turn, step i + S) [M]

| variant | rides | probe p50 over rides | own p50 over rides | probe − own | paired difference p50 (p10–p90) | over 3° (the bank arm's condition) |
|---|---|---|---|---|---|---|
| d00 | 42 | 0.8 | 0.8 | 0.1 | 0.0 (-0.1 – 0.3) | no |
| d06 | 40 | 2.6 | 0.9 | 1.8 | 1.7 (0.4 – 2.9) | no |
| d10 | 37 | 2.2 | 1.1 | 1.1 | 1.5 (0.3 – 2.1) | no |

## Amendment A.2: the snap at the label [M]

| variant | rides | peak |yaw rate| in the closing window p50 / max °/s | the ride's own peak (first pass, label to 4 s) p50 | the carve's rate v / 4.0 m at the peak p50 °/s | over the carve's rate |
|---|---|---|---|---|---|
| d00 | 42 | 28 / 154 | 145 | 151 | 1 |
| d06 | 40 | 64 / 95 | 145 | 153 | 0 |
| d10 | 38 | 105 / 227 | 145 | 153 | 5 |

d00, over the carve's rate: 5/hisway:climb/5 154 °/s (carve 56, own peak 153, gap 0.0°)

d10, over the carve's rate: 1/hisway:climb/6 167 °/s (carve 151, own peak 205, gap -27.5°); 3/hisway:climb/6 227 °/s (carve 87, own peak 225, gap -39.8°); 4/hisway:climb/1 162 °/s (carve 136, own peak 133, gap -18.5°); 4/hisway:climb/8 182 °/s (carve 157, own peak 153, gap -24.1°); 5/hisway:climb/9 152 °/s (carve 140, own peak 145, gap -26.1°)

## Amendment A.3: split at the median gap at the label [M]

| variant | median |gap| ° | small-gap half: rides / at 8+ | large-gap half: rides / at 8+ |
|---|---|---|---|
| d00 | 0.0 | 42 / 0 | 0 / 0 |
| d06 | 10.2 | 20 / 0 | 20 / 0 |
| d10 | 18.5 | 19 / 0 | 19 / 0 |

## Amendment A.4: new falls (fell within 4 s of the label, against stood the 4 s) [M]

- **d00:** probe falls where the on arm stood: 2 (2/hisway:climb/15 at 2.48 s; 5/hisway:climb1/15 at 2.28 s). On-arm falls where the probe stood: 0.
  Both fell: 41; the probe's fall minus the on arm's, p50 -0.87 s (p10 -1.73, p90 -0.02); sooner by 0.25 s or more: 32, later by 0.25 s or more: 0.
- **d06:** probe falls where the on arm stood: 2 (2/hisway:climb/15 at 0.67 s; 5/hisway:climb1/15 at 0.80 s). On-arm falls where the probe stood: 0.
  Both fell: 41; the probe's fall minus the on arm's, p50 -1.95 s (p10 -2.73, p90 -0.55); sooner by 0.25 s or more: 39, later by 0.25 s or more: 0.
- **d10:** probe falls where the on arm stood: 2 (2/hisway:climb/15 at 0.50 s; 5/hisway:climb1/15 at 0.48 s). On-arm falls where the probe stood: 0.
  Both fell: 41; the probe's fall minus the on arm's, p50 -2.32 s (p10 -3.00, p90 -0.98); sooner by 0.25 s or more: 37, later by 0.25 s or more: 0.

## The decision on the yaw arm

**P2 fails: d10's 0 is a reading only, not a decision.** d06: 0.
