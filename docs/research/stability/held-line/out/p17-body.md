# 3.9q phase 17: the bank made by the rider (amendment Z.4; `tools/p17body.py`)

`p17/A0`, Big seeds [1, 2, 3, 4]. U.7's rides; steps standing, tS 0.25-3 s. + toward the top of the face.

## The falls, placed

| script | rides | falls | at the crest / across the face / below the face | capture point leaves up / down the face | each fall: seed, wave, tS s, where, side (cT) |
|---|---|---|---|---|---|
| `hisway:bank20` | 15 | 10 | 9 / 1 / 0 | 2 / 8 | 3/9 3.42 at the crest, down (right); 2/15 4.37 at the crest, up (nose); 2/16 5.35 at the crest, down (right); 1/6 6.18 at the crest, up (tail); 2/5 6.38 at the crest, down (right); 2/6 6.93 at the crest, down (right); 2/12 7.10 at the crest, down (right); 4/3 7.40 at the crest, down (right); 1/5 7.45 at the crest, down (right); 3/3 7.82 across the face, down (right) |
| `hisway:bank20b` | 15 | 15 | 0 / 15 / 0 | 6 / 9 | 2/15 0.42 across the face, down (left); 2/12 0.43 across the face, up (right); 4/1 0.57 across the face, down (nose); 2/16 0.58 across the face, up (right); 3/3 0.58 across the face, up (right); 1/9 0.63 across the face, up (right); 1/11 0.63 across the face, up (right); 2/5 0.63 across the face, up (right); 3/9 0.80 across the face, down (left); 1/6 0.85 across the face, down (left); 4/3 0.88 across the face, down (left); 2/10 0.95 across the face, down (nose); 3/13 0.97 across the face, down (left); 1/5 1.00 across the face, down (left); 2/6 1.00 across the face, down (left) |
| `hisway:bank20h` | 15 | 12 | 7 / 5 / 0 | 3 / 9 | 2/12 0.60 across the face, up (right); 4/1 1.00 across the face, up (right); 1/9 1.68 across the face, up (right); 3/9 3.42 at the crest, down (right); 2/15 4.50 at the crest, down (right); 2/16 5.32 at the crest, down (right); 1/6 6.13 at the crest, down (right); 2/5 6.22 at the crest, down (right); 2/6 6.78 at the crest, down (right); 1/5 7.08 across the face, down (left); 4/3 7.35 at the crest, down (right); 3/3 7.67 across the face, down (right) |

## The pair (Z.0, Z.2 control 2): p50 (p10 / p90), N m

| script | substeps paired / apart / not standing (paired share) | bank hand qH | through the rider about rollAxis | about across | along the leg (board alone) | the board's felt hand less M: roll / pitch / yaw | abs F p50, N |
|---|---|---|---|---|---|---|---|
| `hisway:bank20` | 0 / 0 / 0 (-) | 39.8 (0.8 / 73.8) | - (- / -) | - (- / -) | - (- / -) | - / - / - | - |
| `hisway:bank20b` | 4580 / 2316 / 0 (0.664) | 18.6 (-65.0 / 299.9) | 0.0 (-64.0 / 279.1) | 0.0 (-86.7 / 395.7) | 5.9 (-6.9 / 83.4) | 0.00 / 0.00 / 0.00 | 109.3 |
| `hisway:bank20h` | 33043 / 1261 / 0 (0.963) | 76.0 (4.0 / 125.7) | 38.3 (0.0 / 63.6) | 33.4 (0.0 / 63.2) | 28.6 (0.5 / 61.5) | 1.66 / 1.53 / 4.33 | 93.0 |

## The pair over the steps wholly paired (added after the first read): p50 (p10 / p90), N m

| script | steps | bank hand qH | through the rider about rollAxis | about across | felt hand less M: roll / pitch / yaw p50 | abs eq / abs qH, p50 of the ratio | abs F p50, N |
|---|---|---|---|---|---|---|---|
| `hisway:bank20` | 0 | - (- / -) | - (- / -) | - (- / -) | - / - / - | - | - |
| `hisway:bank20b` | 266 | 48.0 (-85.0 / 315.3) | 48.3 (-85.7 / 319.4) | 54.0 (-98.7 / 436.7) | 1.21 / -2.79 / -5.26 | 0.046 | 303.2 |
| `hisway:bank20h` | 2048 | 78.3 (11.9 / 126.7) | 39.4 (6.0 / 64.0) | 35.1 (5.5 / 63.7) | 1.71 / 1.59 / 4.57 | 0.023 | 97.0 |

## The limiter of the reserve at the last standing step before each fall (added after the first read)

- `hisway:bank20`: {'margin': 6, 'knee': 3, 'grip': 1}
- `hisway:bank20b`: {'margin': 15}
- `hisway:bank20h`: {'margin': 10, 'knee': 2}

## The reserve: each ride's lowest, p50 (p10 / p90), and the rides under 0.3

| script | from the stand to the fall or 8 s | under 0.3 | from tS 0.25 s | under 0.3 | each ride from the stand |
|---|---|---|---|---|---|
| `hisway:bank20` | 0.295 (0.087 / 0.332) | 8 of 15 | 0.295 (0.087 / 0.338) | 8 of 15 | 0.16, 0.33, 0.31, 0.32, 0.20, 0.09, 0.33, 0.00, 0.33, 0.23, 0.09, 0.29, 0.33, 0.33, 0.26 |
| `hisway:bank20b` | 0.002 (0.000 / 0.127) | 15 of 15 | 0.002 (0.000 / 0.127) | 15 of 15 | 0.00, 0.00, 0.10, 0.11, 0.10, 0.04, 0.00, 0.14, 0.00, 0.15, 0.00, 0.00, 0.02, 0.00, 0.00 |
| `hisway:bank20h` | 0.234 (0.024 / 0.325) | 8 of 15 | 0.234 (0.024 / 0.365) | 8 of 15 | 0.04, 0.37, 0.05, 0.33, 0.06, 0.07, 0.23, 0.02, 0.31, 0.31, 0.32, 0.32, 0.31, 0.01, 0.03 |

## The body (`bd`), in the face's frame: p50 (p10 / p90)

| script | steps | centre of mass less the uphill rail along s, m | less the feet along s, m | height along n, m | leg lean from the face's normal toward s, deg | from the vertical toward s, deg | ankle aT, N m | bank angle, deg |
|---|---|---|---|---|---|---|---|---|
| `hisway:bank20` | 2490 | 0.194 (0.133 / 0.270) | 0.184 (0.164 / 0.223) | 0.509 (0.492 / 0.588) | 19.9 (17.8 / 22.0) | 2.2 (-2.5 / 8.2) | -29 (-67 / 0) | -9.6 (-12.7 / -4.4) |
| `hisway:bank20b` | 431 | 0.273 (-0.035 / 0.375) | 0.234 (-0.103 / 0.349) | 0.586 (0.526 / 0.649) | 22.6 (-8.4 / 35.3) | 3.0 (-25.6 / 15.2) | -41 (-382 / 433) | -5.4 (-12.3 / 7.0) |
| `hisway:bank20h` | 2144 | 0.143 (0.102 / 0.273) | 0.139 (0.102 / 0.221) | 0.512 (0.494 / 0.600) | 15.4 (11.5 / 21.5) | -2.4 (-8.1 / 7.3) | 9 (-61 / 53) | -10.1 (-14.6 / -3.5) |

The lean from the vertical toward s by window (added after the first read), p50 (p10 / p90), deg:

- `hisway:bank20`: tS 0.25-1 s 1.2 (-2.8 / 11.3) (690 steps); 1-3 s 2.5 (-2.1 / 7.7) (1800 steps)
- `hisway:bank20b`: tS 0.25-1 s 3.0 (-25.6 / 15.2) (431 steps); 1-3 s - (- / -) (0 steps)
- `hisway:bank20h`: tS 0.25-1 s -1.2 (-7.2 / 11.5) (664 steps); 1-3 s -3.4 (-8.4 / 5.7) (1480 steps)

- `hisway:bank20b`: lean from the vertical toward s p50 3.0 deg against the control's 2.2 -> does not lean into the face by Z.4's rule (+0.8 deg)
- `hisway:bank20h`: lean from the vertical toward s p50 -2.4 deg against the control's 2.2 -> does not lean into the face by Z.4's rule (-4.6 deg)
