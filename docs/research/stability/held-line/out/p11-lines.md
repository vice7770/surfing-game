# 3.9q phase 11 (a): the fin doses against x1 (amendment S.3-S.4; `tools/p11lines.py`)

A0, Big `vb`, 8 s. x1: `hisway` phase 8's rows, the placed arms phase 9's, the S-line `sl/A0`. Seeds present: x1 [1, 2, 3, 4, 5, 6, 7, 8]; x2 [1, 2, 3, 4, 5, 6, 7, 8]; x4 [1, 2, 3, 4, 5, 6, 7].

## The take-off, per dose (every wave of the seeds present; a fall before the stand by cause)

| script | dose | seeds | waves | popped up | stood | fell before standing (by cause) |
|---|---|---|---|---|---|---|
| `hisway` | x1 | [1, 2, 3, 4, 5, 6, 7, 8] | 115 | 49 | 40 | 15 {'lost board': 15} |
| `hisway` | x2 | [1, 2, 3, 4, 5, 6, 7, 8] | 115 | 50 | 29 | 26 {'lost board': 24, 'impact': 2} |
| `hisway` | x4 | [1, 2, 3, 4, 5, 6, 7, 8] | 115 | 43 | 13 | 40 {'lost board': 38, 'balance': 1, 'foot slip': 1} |
| `hisway:band` | x1 | [1, 2, 3, 4, 5, 6, 7, 8] | 115 | 49 | 40 | 15 {'lost board': 15} |
| `hisway:band` | x2 | [1, 2, 3, 4, 5, 6, 7, 8] | 115 | 50 | 29 | 26 {'lost board': 24, 'impact': 2} |
| `hisway:band` | x4 | [1, 2, 3, 4, 5, 6, 7, 8] | 115 | 43 | 13 | 40 {'lost board': 38, 'balance': 1, 'foot slip': 1} |
| `hisway:hold` | x1 | [1, 2, 3, 4, 5, 6, 7, 8] | 115 | 49 | 40 | 15 {'lost board': 15} |
| `hisway:hold` | x2 | [1, 2, 3, 4, 5, 6, 7, 8] | 115 | 50 | 29 | 26 {'lost board': 24, 'impact': 2} |
| `hisway:hold` | x4 | [1, 2, 3, 4, 5, 6, 7, 8] | 115 | 43 | 13 | 40 {'lost board': 38, 'balance': 1, 'foot slip': 1} |
| `hisway:sline` | x1 | [1, 2, 3, 4, 5] | 71 | 30 | 26 | 4 {'lost board': 4} |
| `hisway:sline` | x2 | [1, 2, 3, 4, 5] | 71 | 29 | 16 | 13 {'lost board': 11, 'impact': 2} |
| `hisway:sline` | x4 | [1, 2, 3, 4, 5] | 71 | 25 | 8 | 19 {'lost board': 17, 'balance': 1, 'foot slip': 1} |
| `hisway:sline1` | x1 | [1, 2, 3, 4, 5] | 71 | 30 | 26 | 4 {'lost board': 4} |
| `hisway:sline1` | x2 | [1, 2, 3, 4, 5] | 71 | 29 | 16 | 13 {'lost board': 11, 'impact': 2} |
| `hisway:sline1` | x4 | [1, 2, 3, 4, 5] | 71 | 25 | 8 | 19 {'lost board': 17, 'balance': 1, 'foot slip': 1} |

(x1 is counted on the seeds the doses have, so the rows compare like with like.)

Paired by wave on his way (`hisway`): of the waves where x1 stood, what the dose did.

| dose | waves x1 stood | stood | popped up, then fell before standing (by cause) | fell before the pop-up | not caught |
|---|---|---|---|---|---|
| x2 | 40 | 23 | 16 {'lost board': 14, 'impact': 2} | 0 | 1 |
| x4 | 40 | 12 | 25 {'lost board': 24, 'balance': 1} | 0 | 3 |

| script | dose | rides standing (placed) | falls within 2 s (by cause) | balance falls by 8 s | on the line at tS 1 / 2 / 4 | nose tS 0.5 / 1 / 1.5 / 2 / 3, deg | yaw rate tS 0.25-2, p50 / p90 of ride p50s, deg/s | slip p50 / p90, deg | slip swing p50, deg |
|---|---|---|---|---|---|---|---|---|---|
| `hisway` | x1 | 40 (-) | 4 {'balance': 4} | 33 | - | 1.9 / 1.9 / 1.6 / 2.2 / 3.6 | 2.3 / 9.1 | 0.2 / 1.3 | 0.9 |
| `hisway` | x2 | 29 (-) | 9 {'balance': 8, 'lost board': 1} | 26 | - | 4.6 / 3.0 / 1.6 / 2.4 / 2.7 | 5.2 / 30.0 | 0.4 / 2.6 | 2.3 |
| `hisway` | x4 | 13 (-) | 3 {'balance': 2, 'lost board': 1} | 9 | - | 4.5 / 4.2 / 2.4 / 2.2 / 2.6 | 3.5 / 23.4 | 0.4 / 2.3 | 2.0 |
| `hisway:band` | x1 | 40 (37) | 25 {'balance': 23, 'lost board': 2} | 34 | 22 / 2 / 0 | 42.5 / 27.3 / 19.2 / 15.6 / 17.3 | 36.6 / 74.5 | 1.5 / 9.3 | 15.0 |
| `hisway:band` | x2 | 29 (26) | 13 {'balance': 13} | 24 | 10 / 1 / 0 | 23.0 / 21.8 / 14.0 / 3.3 / 27.9 | 22.9 / 56.4 | 1.0 / 7.3 | 8.8 |
| `hisway:band` | x4 | 13 (13) | 7 {'balance': 7} | 12 | 6 / 1 / 0 | 40.2 / 28.0 / 18.8 / 16.3 / 20.8 | 27.9 / 63.2 | 1.9 / 8.3 | 8.6 |
| `hisway:hold` | x1 | 40 (37) | 34 {'balance': 33, 'lost board': 1} | 36 | 19 / 1 / 0 | 44.2 / 35.5 / 25.2 / 23.9 / - | 12.6 / 18.5 | 1.4 / 5.5 | 6.8 |
| `hisway:hold` | x2 | 29 (26) | 23 {'balance': 23} | 26 | 9 / 0 / 0 | 28.4 / 25.1 / 12.7 / 16.5 / - | 16.0 / 30.4 | 1.2 / 5.5 | 6.2 |
| `hisway:hold` | x4 | 13 (13) | 13 {'balance': 12, 'lost board': 1} | 12 | 6 / 1 / 0 | 43.6 / 39.5 / 40.8 / 39.3 / - | 14.0 / 29.3 | 1.1 / 5.9 | 6.6 |

## Paired with x1 on the same (seed, wave): the lines (rides in both; placed at both doses on the placed arms)

| script | dose | pairs | on the line at tS 1 / 2 / 4, x1 -> dose | nose tS 0.5 / 1 / 1.5 / 2 / 3, p50 of dose - x1, deg (n at tS 3) | yaw rate p50 of ride p50s, x1 -> dose, deg/s | slip p90, x1 -> dose, deg | swing p50, x1 -> dose, deg |
|---|---|---|---|---|---|---|---|
| `hisway` | x2 | 23 | - | 0.5 / 0.4 / 0.1 / 0.1 / 0.1 (20) | 2.7 -> 4.2 | 1.2 -> 2.0 | 0.9 -> 1.7 |
| `hisway` | x4 | 12 | - | 1.1 / 2.7 / 1.5 / 0.2 / -0.5 (10) | 1.8 -> 3.3 | 1.0 -> 2.1 | 0.8 -> 1.9 |
| `hisway:band` | x2 | 22 | 10 -> 10 / 1 -> 1 / 0 -> 0 | -0.1 / -1.2 / -0.8 / -2.5 / 23.6 (2) | 33.2 -> 23.5 | 7.9 -> 6.9 | 12.7 -> 8.8 |
| `hisway:band` | x4 | 11 | 6 -> 5 / 1 -> 1 / 0 -> 0 | 0.1 / 2.1 / 7.9 / 0.3 / - (0) | 29.8 -> 23.6 | 10.2 -> 7.1 | 15.4 -> 8.4 |
| `hisway:hold` | x2 | 22 | 10 -> 9 / 1 -> 0 / 0 -> 0 | -3.0 / -2.1 / -11.7 / -1.7 / - (0) | 12.5 -> 14.4 | 5.6 -> 4.7 | 6.8 -> 5.7 |
| `hisway:hold` | x4 | 11 | 8 -> 6 / 0 -> 1 / 0 -> 0 | -0.7 / -1.6 / 14.9 / - / - (0) | 12.5 -> 14.0 | 5.2 -> 5.8 | 6.7 -> 6.6 |

## Paired with x1 on the same (seed, wave): falls within 2 s (rides in both; placed at both doses on the placed arms)

| script | dose | pairs | x1 falls | dose falls | fell at x1 only | fell at the dose only |
|---|---|---|---|---|---|---|
| `hisway` | x2 | 23 | 3 | 3 | 0 | 0 |
| `hisway` | x4 | 12 | 0 | 2 | 0 | 2 |
| `hisway:band` | x2 | 22 | 15 | 9 | 8 | 2 |
| `hisway:band` | x4 | 11 | 8 | 5 | 4 | 1 |
| `hisway:hold` | x2 | 22 | 20 | 19 | 2 | 1 |
| `hisway:hold` | x4 | 11 | 10 | 11 | 0 | 1 |

## The S-line's first up turns (`upturn.py` `turn_of`; seeds 1-5)

| dose | first up turns | falls | heading turned at 0.5 / 1.0 / 1.5 s, p50 of those standing, deg (n) | paired with x1 at 0.5 / 1.0 / 1.5 s, p50 of dose - x1 (n) |
|---|---|---|---|---|
| x1 | 42 | 20 | 8.5 (41) / 21.7 (26) / 45.3 (22) | - |
| x2 | 19 | 7 | 10.4 (19) / 26.3 (13) / 50.8 (12) | 1.4 (18) / 2.2 (12) / 7.1 (9) |
| x4 | 8 | 3 | 17.1 (7) / 26.6 (6) / 63.4 (6) | 8.1 (7) / 3.9 (6) / 21.8 (6) |

Paired by turn (the same seed, wave and script at x1 and at the dose): the falls at each.

| dose | turns in both | x1 falls | dose falls | fell at x1 only | fell at the dose only |
|---|---|---|---|---|---|
| x2 | 19 | 9 | 7 | 3 | 1 |
| x4 | 8 | 2 | 3 | 0 | 1 |
