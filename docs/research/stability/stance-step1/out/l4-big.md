# L4: the Big half of the stability reports, seeds 1 to 3

- the committed baseline's build: `&cueLater=on&plantFloor=6&legTwist=braced`, 2026-12-02
- `fastRail` alone, read again here, equals its saved rides: True
- rides: baseline 162, ref 162, moment 162, height 162; the same ids: True

Streams (seed, wave) whose rows are the same text as with `fastRail` alone, and rides whose every reported value is the same:

| Drive | moment, streams | moment, rides | height, streams | height, rides |
| --- | --- | --- | --- | --- |
| hisway | 42 of 42 | 18 of 18 | 42 of 42 | 18 of 18 |
| none:left | 42 of 42 | 18 of 18 | 42 of 42 | 18 of 18 |
| none:right | 42 of 42 | 18 of 18 | 42 of 42 | 18 of 18 |
| snap:left | 42 of 42 | 18 of 18 | 42 of 42 | 18 of 18 |
| snap:right | 42 of 42 | 18 of 18 | 42 of 42 | 18 of 18 |
| crouch:left | 27 of 42 | 3 of 18 | 27 of 42 | 3 of 18 |
| crouch:right | 27 of 42 | 3 of 18 | 27 of 42 | 3 of 18 |
| compress:left | 27 of 42 | 3 of 18 | 27 of 42 | 3 of 18 |
| compress:right | 27 of 42 | 3 of 18 | 27 of 42 | 3 of 18 |
| twin | 42 of 42 | – | 42 of 42 | – |

## The falls

Balance / wave / whitewater / rides that last 5 s.

| Drive | Rides | baseline | `fastRail` alone | `moment` | `height` |
| --- | --- | --- | --- | --- | --- |
| hisway | 18 | 1 / 6 / 0 / 11 | 1 / 6 / 0 / 11 | 1 / 6 / 0 / 11 | 1 / 6 / 0 / 11 |
| none:left | 18 | 6 / 6 / 1 / 5 | 6 / 6 / 1 / 5 | 6 / 6 / 1 / 5 | 6 / 6 / 1 / 5 |
| none:right | 18 | 7 / 6 / 1 / 4 | 6 / 6 / 1 / 5 | 6 / 6 / 1 / 5 | 6 / 6 / 1 / 5 |
| snap:left | 18 | 12 / 6 / 0 / 0 | 12 / 6 / 0 / 0 | 12 / 6 / 0 / 0 | 12 / 6 / 0 / 0 |
| snap:right | 18 | 11 / 6 / 1 / 0 | 11 / 6 / 1 / 0 | 11 / 6 / 1 / 0 | 11 / 6 / 1 / 0 |
| crouch:left | 18 | 3 / 6 / 0 / 9 | 1 / 6 / 0 / 11 | 4 / 6 / 0 / 8 | 5 / 6 / 1 / 6 |
| crouch:right | 18 | 3 / 6 / 0 / 9 | 2 / 6 / 0 / 10 | 4 / 6 / 0 / 8 | 4 / 6 / 0 / 8 |
| compress:left | 18 | 4 / 6 / 0 / 8 | 1 / 6 / 0 / 11 | 3 / 6 / 0 / 9 | 4 / 6 / 0 / 8 |
| compress:right | 18 | 5 / 6 / 0 / 7 | 2 / 6 / 0 / 10 | 2 / 6 / 0 / 10 | 4 / 6 / 0 / 8 |
| **Compress, both** | 36 | 9 / 12 / 0 / 15 | 3 / 12 / 0 / 21 | 5 / 12 / 0 / 19 | 8 / 12 / 0 / 16 |
| **crouch, both** | 36 | 6 / 12 / 0 / 18 | 3 / 12 / 0 / 21 | 8 / 12 / 0 / 16 | 9 / 12 / 1 / 14 |
| **all** | 162 | 52 / 54 / 3 / 53 | 42 / 54 / 3 / 63 | 49 / 54 / 3 / 56 | 53 / 54 / 4 / 51 |

## The turn: course toward the steer 1 s after the stick, arm less `fastRail` alone, paired

| Drive | Arm | Pairs | Medians | Paired median | Further |
| --- | --- | --- | --- | --- | --- |
| compress | moment | 28 | 5.4 → 6.1 | +0.6 | 23 of 28 |
| compress | height | 28 | 5.4 → 8.8 | +2.5 | 24 of 28 |
| crouch | moment | 28 | 5.4 → 7.3 | +1.2 | 24 of 28 |
| crouch | height | 28 | 5.4 → 9.6 | +2.2 | 25 of 28 |

## Regressions and improvements, by the report's rule (a ride can count twice: a fall and a lower reserve)

| Against | Run | his way | none | snap | crouch | Compress | all |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `fastRail` alone | moment | 0 / 0 | 0 / 0 | 0 / 0 | 7 / 0 | 6 / 0 | **13 / 0** |
| `fastRail` alone | height | 0 / 0 | 0 / 0 | 0 / 0 | 10 / 1 | 16 / 2 | **26 / 3** |
| the baseline | moment | 0 / 0 | 2 / 2 | 2 / 3 | 7 / 3 | 4 / 11 | **15 / 19** |
| the baseline | height | 0 / 0 | 2 / 2 | 2 / 3 | 10 / 3 | 11 / 9 | **25 / 17** |
| the baseline | `fastRail` alone | 0 / 0 | 2 / 2 | 2 / 3 | 0 / 3 | 0 / 12 | **4 / 20** |

### moment against `fastRail` alone

- REGRESSION big:s1:w6:crouch:left: lasted 5 s, now falls at 2.68 s (balance)
- REGRESSION big:s1:w11:crouch:left: lasted 5 s, now falls at 4.82 s (balance)
- REGRESSION big:s2:w6:crouch:left: lasted 5 s, now falls at 2.68 s (balance)
- REGRESSION big:s1:w6:crouch:right: falls sooner, 4.78 → 3.03 s (balance)
- REGRESSION big:s1:w11:crouch:right: lasted 5 s, now falls at 4.98 s (balance)
- REGRESSION big:s2:w6:crouch:right: lasted 5 s, now falls at 2.70 s (balance)
- REGRESSION big:s2:w16:crouch:right: lowest reserve 0.193 → 0.000
- REGRESSION big:s1:w6:compress:left: lasted 5 s, now falls at 4.33 s (balance)
- REGRESSION big:s1:w9:compress:left: lasted 5 s, now falls at 2.70 s (balance)
- REGRESSION big:s1:w9:compress:left: lowest reserve 0.198 → 0.000
- REGRESSION big:s2:w6:compress:left: lowest reserve 0.365 → 0.237
- REGRESSION big:s1:w9:compress:right: falls sooner, 4.87 → 2.27 s (balance)
- REGRESSION big:s2:w6:compress:right: lowest reserve 0.365 → 0.217

The regressed rides, `fastRail` alone → the arm: the fall, the course 1 s after the stick, the peak yaw rate; and the arm's water speed as the stick goes off.

| Ride | stick on | falls | course +1.0 s, deg | peak yaw, deg/s | vW at the release, m/s |
| --- | --- | --- | --- | --- | --- |
| big:s1:w11:crouch:left | 1.00–1.98 | – → 4.82 | 6.9 → 8.2 | 42 → 69 | 9.5 |
| big:s1:w11:crouch:right | 1.00–1.98 | – → 4.98 | 8.1 → 9.2 | 39 → 67 | 9.6 |
| big:s1:w6:compress:left | 1.02–2.00 | – → 4.33 | 10.4 → 12.0 | 61 → 95 | 10.5 |
| big:s1:w6:crouch:left | 1.02–2.00 | – → 2.68 | 7.8 → 9.5 | 57 → 156 | 10.2 |
| big:s1:w6:crouch:right | 1.02–2.00 | 4.78 → 3.03 | 6.1 → 7.3 | 51 → 118 | 10.2 |
| big:s1:w9:compress:left | 1.00–1.98 | – → 2.70 | 1.3 → 0.4 | 90 → 342 | 10.7 |
| big:s1:w9:compress:right | 1.00–1.98 | 4.87 → 2.27 | 2.2 → 1.8 | 155 → 40 | 10.8 |
| big:s2:w16:crouch:right | 1.00–1.98 | 3.42 → 3.42 | 2.5 → 2.3 | 54 → 55 | 7.7 |
| big:s2:w6:compress:left | 1.02–2.00 | – → – | 8.5 → 10.0 | 45 → 70 | 10.6 |
| big:s2:w6:compress:right | 1.02–2.00 | – → – | 7.4 → 8.9 | 48 → 75 | 10.6 |
| big:s2:w6:crouch:left | 1.02–2.00 | – → 2.68 | 7.3 → 8.8 | 45 → 158 | 10.6 |
| big:s2:w6:crouch:right | 1.02–2.00 | – → 2.70 | 7.2 → 8.9 | 43 → 158 | 10.6 |

### height against `fastRail` alone

- REGRESSION big:s1:w6:crouch:left: lasted 5 s, now falls at 2.30 s (balance)
- REGRESSION big:s1:w11:crouch:left: lasted 5 s, now falls at 2.65 s (balance)
- REGRESSION big:s2:w6:crouch:left: lasted 5 s, now falls at 2.25 s (balance)
- REGRESSION big:s2:w10:crouch:left: lasted 5 s, now falls at 2.67 s (balance)
- REGRESSION big:s3:w3:crouch:left: lasted 5 s, now falls at 4.38 s (whitewater)
- REGRESSION big:s3:w3:crouch:left: lowest reserve 0.242 → 0.008
- better big:s2:w16:crouch:left: lowest reserve 0.000 → 0.113
- REGRESSION big:s1:w6:crouch:right: falls sooner, 4.78 → 2.57 s (balance)
- REGRESSION big:s1:w11:crouch:right: lasted 5 s, now falls at 2.73 s (balance)
- REGRESSION big:s2:w6:crouch:right: lasted 5 s, now falls at 2.28 s (balance)
- REGRESSION big:s2:w16:crouch:right: lowest reserve 0.193 → 0.029
- REGRESSION big:s1:w6:compress:left: lasted 5 s, now falls at 2.57 s (balance)
- REGRESSION big:s1:w9:compress:left: lasted 5 s, now falls at 2.20 s (balance)
- REGRESSION big:s1:w9:compress:left: lowest reserve 0.198 → 0.004
- REGRESSION big:s1:w11:compress:left: lasted 5 s, now falls at 3.02 s (balance)
- REGRESSION big:s1:w11:compress:left: lowest reserve 0.337 → 0.000
- REGRESSION big:s2:w6:compress:left: lasted 5 s, now falls at 2.57 s (balance)
- REGRESSION big:s2:w6:compress:left: lowest reserve 0.365 → 0.138
- REGRESSION big:s2:w10:compress:left: lowest reserve 0.242 → 0.000
- REGRESSION big:s3:w3:compress:left: lowest reserve 0.351 → 0.136
- better big:s3:w6:compress:left: lowest reserve 0.000 → 0.395
- better big:s3:w6:compress:left: fell at 2.55 s, now lasts 5 s
- REGRESSION big:s1:w6:compress:right: falls sooner, 4.68 → 4.40 s (balance)
- REGRESSION big:s1:w9:compress:right: falls sooner, 4.87 → 2.20 s (balance)
- REGRESSION big:s1:w11:compress:right: lasted 5 s, now falls at 4.03 s (balance)
- REGRESSION big:s1:w11:compress:right: lowest reserve 0.337 → 0.028
- REGRESSION big:s2:w6:compress:right: lowest reserve 0.365 → 0.253
- REGRESSION big:s3:w13:compress:right: lasted 5 s, now falls at 2.52 s (balance)
- REGRESSION big:s3:w13:compress:right: lowest reserve 0.325 → 0.030

The regressed rides, `fastRail` alone → the arm: the fall, the course 1 s after the stick, the peak yaw rate; and the arm's water speed as the stick goes off.

| Ride | stick on | falls | course +1.0 s, deg | peak yaw, deg/s | vW at the release, m/s |
| --- | --- | --- | --- | --- | --- |
| big:s1:w11:compress:left | 1.00–1.98 | – → 3.02 | 9.6 → 16.2 | 36 → 135 | 9.9 |
| big:s1:w11:compress:right | 1.00–1.98 | – → 4.03 | 9.6 → 17.0 | 36 → 105 | 9.9 |
| big:s1:w11:crouch:left | 1.00–1.98 | – → 2.65 | 6.9 → 16.0 | 42 → 186 | 9.4 |
| big:s1:w11:crouch:right | 1.00–1.98 | – → 2.73 | 8.1 → 15.4 | 39 → 237 | 9.4 |
| big:s1:w6:compress:left | 1.02–2.00 | – → 2.57 | 10.4 → 16.8 | 61 → 248 | 10.4 |
| big:s1:w6:compress:right | 1.02–2.00 | 4.68 → 4.40 | 7.4 → 16.3 | 49 → 61 | 10.3 |
| big:s1:w6:crouch:left | 1.02–2.00 | – → 2.30 | 7.8 → 19.1 | 57 → 152 | 10.4 |
| big:s1:w6:crouch:right | 1.02–2.00 | 4.78 → 2.57 | 6.1 → 14.4 | 51 → 225 | 10.2 |
| big:s1:w9:compress:left | 1.00–1.98 | – → 2.20 | 1.3 → 0.0 | 90 → 66 | 10.5 |
| big:s1:w9:compress:right | 1.00–1.98 | 4.87 → 2.20 | 2.2 → 0.2 | 155 → 58 | 10.6 |
| big:s2:w10:compress:left | 1.00–1.98 | – → – | 5.9 → 7.6 | 64 → 92 | 11.6 |
| big:s2:w10:crouch:left | 1.00–1.98 | – → 2.67 | 5.6 → 9.7 | 37 → 57 | 11.6 |
| big:s2:w16:crouch:right | 1.00–1.98 | 3.42 → 3.10 | 2.5 → 2.4 | 54 → 103 | 7.2 |
| big:s2:w6:compress:left | 1.02–2.00 | – → 2.57 | 8.5 → 13.9 | 45 → 269 | 10.5 |
| big:s2:w6:compress:right | 1.02–2.00 | – → – | 7.4 → 15.1 | 48 → 68 | 10.6 |
| big:s2:w6:crouch:left | 1.02–2.00 | – → 2.25 | 7.3 → 15.1 | 45 → 104 | 10.4 |
| big:s2:w6:crouch:right | 1.02–2.00 | – → 2.28 | 7.2 → 14.3 | 43 → 118 | 10.5 |
| big:s3:w13:compress:right | 1.00–1.98 | – → 2.52 | 5.2 → 12.3 | 46 → 73 | 11.3 |
| big:s3:w3:compress:left | 1.00–1.98 | – → – | 9.0 → 10.7 | 36 → 33 | 5.0 |
| big:s3:w3:crouch:left | 1.00–1.98 | – → 4.38 | 8.7 → 9.8 | 36 → 37 | 4.6 |

### moment against the baseline

- REGRESSION big:s1:w9:none:left: lasted 5 s, now falls at 2.45 s (balance)
- better big:s3:w13:none:left: fell at 2.95 s, now lasts 5 s
- REGRESSION big:s3:w13:none:right: falls sooner, 2.92 → 2.33 s (balance)
- better big:s1:w5:none:right: fell at 2.27 s, now lasts 5 s
- REGRESSION big:s3:w13:snap:left: falls sooner, 4.10 → 3.83 s (balance)
- better big:s1:w5:snap:left: falls later, 2.08 → 4.15 s
- REGRESSION big:s1:w9:snap:right: falls sooner, 3.65 → 2.80 s (balance)
- better big:s1:w5:snap:right: falls later, 2.23 → 4.97 s
- better big:s2:w10:snap:right: falls later, 2.77 → 3.70 s
- REGRESSION big:s1:w6:crouch:left: lasted 5 s, now falls at 2.68 s (balance)
- REGRESSION big:s1:w11:crouch:left: lasted 5 s, now falls at 4.82 s (balance)
- REGRESSION big:s2:w6:crouch:left: lasted 5 s, now falls at 2.68 s (balance)
- better big:s1:w5:crouch:left: fell at 2.15 s, now lasts 5 s
- better big:s2:w10:crouch:left: fell at 3.70 s, now lasts 5 s
- REGRESSION big:s1:w6:crouch:right: falls sooner, 4.78 → 3.03 s (balance)
- REGRESSION big:s1:w11:crouch:right: lasted 5 s, now falls at 4.98 s (balance)
- REGRESSION big:s2:w6:crouch:right: lasted 5 s, now falls at 2.70 s (balance)
- REGRESSION big:s2:w16:crouch:right: lowest reserve 0.193 → 0.000
- better big:s1:w5:crouch:right: fell at 2.13 s, now lasts 5 s
- REGRESSION big:s1:w6:compress:left: lasted 5 s, now falls at 4.33 s (balance)
- REGRESSION big:s1:w9:compress:left: lowest reserve 0.104 → 0.000
- REGRESSION big:s2:w6:compress:left: lowest reserve 0.365 → 0.237
- better big:s1:w5:compress:left: lowest reserve 0.025 → 0.384
- better big:s1:w5:compress:left: fell at 2.25 s, now lasts 5 s
- better big:s1:w9:compress:left: falls later, 2.23 → 2.70 s
- better big:s2:w10:compress:left: lowest reserve 0.000 → 0.204
- better big:s2:w10:compress:left: fell at 3.77 s, now lasts 5 s
- REGRESSION big:s2:w6:compress:right: lowest reserve 0.365 → 0.217
- better big:s1:w5:compress:right: lowest reserve 0.163 → 0.384
- better big:s1:w5:compress:right: fell at 2.23 s, now lasts 5 s
- better big:s2:w10:compress:right: lowest reserve 0.050 → 0.327
- better big:s2:w10:compress:right: fell at 2.70 s, now lasts 5 s
- better big:s3:w13:compress:right: lowest reserve 0.000 → 0.325
- better big:s3:w13:compress:right: fell at 4.57 s, now lasts 5 s

### height against the baseline

- REGRESSION big:s1:w9:none:left: lasted 5 s, now falls at 2.45 s (balance)
- better big:s3:w13:none:left: fell at 2.95 s, now lasts 5 s
- REGRESSION big:s3:w13:none:right: falls sooner, 2.92 → 2.33 s (balance)
- better big:s1:w5:none:right: fell at 2.27 s, now lasts 5 s
- REGRESSION big:s3:w13:snap:left: falls sooner, 4.10 → 3.83 s (balance)
- better big:s1:w5:snap:left: falls later, 2.08 → 4.15 s
- REGRESSION big:s1:w9:snap:right: falls sooner, 3.65 → 2.80 s (balance)
- better big:s1:w5:snap:right: falls later, 2.23 → 4.97 s
- better big:s2:w10:snap:right: falls later, 2.77 → 3.70 s
- REGRESSION big:s1:w6:crouch:left: lasted 5 s, now falls at 2.30 s (balance)
- REGRESSION big:s1:w11:crouch:left: lasted 5 s, now falls at 2.65 s (balance)
- REGRESSION big:s2:w6:crouch:left: lasted 5 s, now falls at 2.25 s (balance)
- REGRESSION big:s2:w10:crouch:left: falls sooner, 3.70 → 2.67 s (balance)
- REGRESSION big:s3:w3:crouch:left: lasted 5 s, now falls at 4.38 s (whitewater)
- REGRESSION big:s3:w3:crouch:left: lowest reserve 0.242 → 0.008
- better big:s1:w5:crouch:left: fell at 2.15 s, now lasts 5 s
- better big:s2:w16:crouch:left: lowest reserve 0.000 → 0.113
- REGRESSION big:s1:w6:crouch:right: falls sooner, 4.78 → 2.57 s (balance)
- REGRESSION big:s1:w11:crouch:right: lasted 5 s, now falls at 2.73 s (balance)
- REGRESSION big:s2:w6:crouch:right: lasted 5 s, now falls at 2.28 s (balance)
- REGRESSION big:s2:w16:crouch:right: lowest reserve 0.193 → 0.029
- better big:s1:w5:crouch:right: fell at 2.13 s, now lasts 5 s
- REGRESSION big:s1:w6:compress:left: lasted 5 s, now falls at 2.57 s (balance)
- REGRESSION big:s1:w11:compress:left: lasted 5 s, now falls at 3.02 s (balance)
- REGRESSION big:s1:w11:compress:left: lowest reserve 0.337 → 0.000
- REGRESSION big:s2:w6:compress:left: lasted 5 s, now falls at 2.57 s (balance)
- REGRESSION big:s2:w6:compress:left: lowest reserve 0.365 → 0.138
- REGRESSION big:s3:w3:compress:left: lowest reserve 0.351 → 0.136
- better big:s1:w5:compress:left: lowest reserve 0.025 → 0.364
- better big:s1:w5:compress:left: fell at 2.25 s, now lasts 5 s
- better big:s2:w10:compress:left: fell at 3.77 s, now lasts 5 s
- better big:s3:w6:compress:left: lowest reserve 0.000 → 0.395
- better big:s3:w6:compress:left: fell at 2.55 s, now lasts 5 s
- REGRESSION big:s1:w6:compress:right: falls sooner, 4.68 → 4.40 s (balance)
- REGRESSION big:s1:w11:compress:right: lasted 5 s, now falls at 4.03 s (balance)
- REGRESSION big:s1:w11:compress:right: lowest reserve 0.337 → 0.028
- REGRESSION big:s2:w6:compress:right: lowest reserve 0.365 → 0.253
- REGRESSION big:s3:w13:compress:right: falls sooner, 4.57 → 2.52 s (balance)
- better big:s1:w5:compress:right: lowest reserve 0.163 → 0.384
- better big:s1:w5:compress:right: fell at 2.23 s, now lasts 5 s
- better big:s2:w10:compress:right: lowest reserve 0.050 → 0.249
- better big:s2:w10:compress:right: fell at 2.70 s, now lasts 5 s

### ref against the baseline

- REGRESSION big:s1:w9:none:left: lasted 5 s, now falls at 2.45 s (balance)
- better big:s3:w13:none:left: fell at 2.95 s, now lasts 5 s
- REGRESSION big:s3:w13:none:right: falls sooner, 2.92 → 2.33 s (balance)
- better big:s1:w5:none:right: fell at 2.27 s, now lasts 5 s
- REGRESSION big:s3:w13:snap:left: falls sooner, 4.10 → 3.83 s (balance)
- better big:s1:w5:snap:left: falls later, 2.08 → 4.15 s
- REGRESSION big:s1:w9:snap:right: falls sooner, 3.65 → 2.80 s (balance)
- better big:s1:w5:snap:right: falls later, 2.23 → 4.97 s
- better big:s2:w10:snap:right: falls later, 2.77 → 3.70 s
- better big:s1:w5:crouch:left: fell at 2.15 s, now lasts 5 s
- better big:s2:w10:crouch:left: fell at 3.70 s, now lasts 5 s
- better big:s1:w5:crouch:right: fell at 2.13 s, now lasts 5 s
- better big:s1:w5:compress:left: lowest reserve 0.025 → 0.384
- better big:s1:w5:compress:left: fell at 2.25 s, now lasts 5 s
- better big:s1:w9:compress:left: fell at 2.23 s, now lasts 5 s
- better big:s2:w10:compress:left: lowest reserve 0.000 → 0.242
- better big:s2:w10:compress:left: fell at 3.77 s, now lasts 5 s
- better big:s1:w5:compress:right: lowest reserve 0.163 → 0.384
- better big:s1:w5:compress:right: fell at 2.23 s, now lasts 5 s
- better big:s1:w9:compress:right: falls later, 2.13 → 4.87 s
- better big:s2:w10:compress:right: lowest reserve 0.050 → 0.322
- better big:s2:w10:compress:right: fell at 2.70 s, now lasts 5 s
- better big:s3:w13:compress:right: lowest reserve 0.000 → 0.325
- better big:s3:w13:compress:right: fell at 4.57 s, now lasts 5 s
