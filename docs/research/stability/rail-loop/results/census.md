# 3.6v: the controls and the census (build off; off_s1.jsonl, off_s2.jsonl, off_s3.jsonl; opened 2026-11-29T07:35:51.681Z)

## Controls

- **The probe at identity (switch off):** seed 1's base `f` rows of `<stance>:left|right` against 3.6q's pilot: 5698 identical, 0 differing, 0 missing on one side; the straight scripts' `f` rows against 3.6d's twin runs (seeds 1, 2, 3): 8663 identical, 0 differing, 0 missing on one side.
- **The zero twins:** 144 bit for bit (`maxDiff` 0, the same last frame), 0 not.
- **The closed sets:** 1440; complete 1132, `pre` 1132, `held` 1132.

## The rail sets (closed twins, δ × ¼; rail at the kick ≥ 8°, ≥ 4 m/s at the kick)

| stance | kick tS | rail sets | rail at the kick, median ° | speed at the kick, median [min, max] m/s | bins 0 / 1 / 2 | fall < 15 ticks | mask | linearity | slow in the window | **readable W 20** | W 30 | W 40 | W 60 | W 90 | literal mask, W 20 / 60 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Compress | 1.4 | 52 | 12.0 | 9.93 [4.13, 11.99] | 18 / 10 / 24 | 12 | 12 | 7 | 4 | **17 / 52 (33 %)** | 11 / 52 (21 %) | 5 / 52 (10 %) | 1 / 52 (2 %) | 0 / 52 (0 %) | 28 / 6 |
| Compress | 1.6 | 38 | 12.0 | 9.48 [4.00, 12.01] | 14 / 10 / 14 | 6 | 14 | 5 | 2 | **11 / 38 (29 %)** | 8 / 38 (21 %) | 3 / 38 (8 %) | 0 / 38 (0 %) | 0 / 38 (0 %) | 20 / 4 |
| Compress | 1.8 | 40 | 12.0 | 9.52 [4.53, 11.04] | 18 / 6 / 16 | 10 | 16 | 1 | 0 | **13 / 40 (33 %)** | 5 / 40 (13 %) | 3 / 40 (8 %) | 1 / 40 (3 %) | 1 / 40 (3 %) | 22 / 5 |
| Compress | 2.2 | 30 | 12.0 | 8.87 [4.24, 10.03] | 14 / 16 / 0 | 0 | 14 | 2 | 6 | **8 / 30 (27 %)** | 6 / 30 (20 %) | 5 / 30 (17 %) | 4 / 30 (13 %) | 4 / 30 (13 %) | 17 / 7 |
| Compress | all | 160 | 12.0 | 9.32 [4.00, 12.01] | 64 / 42 / 54 | 28 | 56 | 15 | 12 | **49 / 160 (31 %)** | 30 / 160 (19 %) | 16 / 160 (10 %) | 6 / 160 (4 %) | 5 / 160 (3 %) | 87 / 22 |
| tuck | 1.4 | 52 | 12.0 | 9.83 [4.08, 11.63] | 20 / 18 / 14 | 6 | 24 | 3 | 4 | **15 / 52 (29 %)** | 10 / 52 (19 %) | 4 / 52 (8 %) | 0 / 52 (0 %) | 0 / 52 (0 %) | 30 / 7 |
| tuck | 1.6 | 44 | 12.0 | 9.71 [5.49, 12.15] | 14 / 12 / 18 | 10 | 22 | 2 | 0 | **10 / 44 (23 %)** | 6 / 44 (14 %) | 2 / 44 (5 %) | 1 / 44 (2 %) | 2 / 44 (5 %) | 28 / 10 |
| tuck | 1.8 | 36 | 12.0 | 10.11 [5.07, 12.31] | 12 / 4 / 20 | 14 | 10 | 1 | 0 | **11 / 36 (31 %)** | 5 / 36 (14 %) | 3 / 36 (8 %) | 1 / 36 (3 %) | 1 / 36 (3 %) | 13 / 3 |
| tuck | 2.2 | 18 | 12.0 | 9.38 [4.12, 10.03] | 8 / 8 / 2 | 4 | 4 | 2 | 4 | **4 / 18 (22 %)** | 2 / 18 (11 %) | 2 / 18 (11 %) | 2 / 18 (11 %) | 2 / 18 (11 %) | 5 / 5 |
| tuck | all | 150 | 12.0 | 9.71 [4.08, 12.31] | 54 / 42 / 54 | 34 | 60 | 8 | 8 | **40 / 150 (27 %)** | 23 / 150 (15 %) | 11 / 150 (7 %) | 4 / 150 (3 %) | 5 / 150 (3 %) | 76 / 25 |
| tall | 1.4 | 48 | 12.0 | 10.00 [4.68, 11.83] | 20 / 20 / 8 | 0 | 14 | 16 | 0 | **18 / 48 (38 %)** | 11 / 48 (23 %) | 5 / 48 (10 %) | 0 / 48 (0 %) | 0 / 48 (0 %) | 21 / 2 |
| tall | 1.6 | 48 | 12.0 | 9.75 [4.75, 12.41] | 24 / 6 / 18 | 0 | 30 | 2 | 0 | **16 / 48 (33 %)** | 10 / 48 (21 %) | 2 / 48 (4 %) | 0 / 48 (0 %) | 0 / 48 (0 %) | 32 / 4 |
| tall | 1.8 | 52 | 12.0 | 9.94 [4.40, 12.75] | 16 / 16 / 20 | 2 | 38 | 2 | 0 | **10 / 52 (19 %)** | 0 / 52 (0 %) | 0 / 52 (0 %) | 0 / 52 (0 %) | 0 / 52 (0 %) | 28 / 10 |
| tall | 2.2 | 46 | 12.0 | 9.22 [6.64, 11.02] | 22 / 20 / 4 | 4 | 38 | 1 | 0 | **3 / 46 (7 %)** | 3 / 46 (7 %) | 3 / 46 (7 %) | 3 / 46 (7 %) | 3 / 46 (7 %) | 34 / 14 |
| tall | all | 194 | 12.0 | 9.64 [4.40, 12.75] | 82 / 62 / 50 | 6 | 120 | 21 | 0 | **47 / 194 (24 %)** | 24 / 194 (12 %) | 10 / 194 (5 %) | 3 / 194 (2 %) | 3 / 194 (2 %) | 115 / 30 |

## What the mask meets (rail sets stopped by the mask at W = 20)

| stance | sets | bit: sets meeting it (the base meets it; only a twin; the base at it on the kick frame) | first lag any bit is met, median [min, max] ticks |
| --- | --- | --- | --- |
| Compress | 56 | 1 rest at the room: 36 (36; 0; 2); 2 past the hip's share: 54 (54; 0; 16); 4 rotor torque: 6 (6; 0; 0); 16 twist range: 18 (18; 0; 0); 32 controller clamp: 36 (36; 0; 2) | 6 [0, 18] |
| tuck | 60 | 1 rest at the room: 36 (36; 0; 4); 2 past the hip's share: 60 (60; 0; 12); 4 rotor torque: 8 (8; 0; 0); 16 twist range: 4 (4; 0; 0); 32 controller clamp: 36 (36; 0; 4) | 6 [0, 18] |
| tall | 120 | 1 rest at the room: 50 (50; 0; 6); 2 past the hip's share: 62 (62; 0; 10); 4 rotor torque: 10 (10; 0; 2); 16 twist range: 76 (76; 0; 16); 32 controller clamp: 48 (48; 0; 6); 64 kicked twist past limit: 1 (0; 1; 0) | 7 [0, 20] |

## Beside: the off-rail sets (the straight scripts, and the turns' kicks before the rail builds), readable at W 20 / 60

| stance | script | kick tS | sets | readable W 20 | W 60 |
| --- | --- | --- | --- | --- | --- |
| Compress | turn | 1 | 56 | 39 / 56 (70 %) | 2 / 56 (4 %) |
| Compress | turn | 2.2 | 2 | 0 / 2 (0 %) | 0 / 2 (0 %) |
| Compress | straight | 1 | 28 | 26 / 28 (93 %) | 20 / 28 (71 %) |
| Compress | straight | 1.4 | 26 | 24 / 26 (92 %) | 16 / 26 (62 %) |
| Compress | straight | 1.6 | 24 | 19 / 24 (79 %) | 16 / 24 (67 %) |
| Compress | straight | 1.8 | 24 | 21 / 24 (88 %) | 18 / 24 (75 %) |
| Compress | straight | 2.2 | 26 | 22 / 26 (85 %) | 16 / 26 (62 %) |
| tuck | turn | 1 | 56 | 47 / 56 (84 %) | 7 / 56 (13 %) |
| tuck | turn | 2.2 | 8 | 4 / 8 (50 %) | 0 / 8 (0 %) |
| tuck | straight | 1 | 28 | 26 / 28 (93 %) | 24 / 28 (86 %) |
| tuck | straight | 1.4 | 26 | 24 / 26 (92 %) | 19 / 26 (73 %) |
| tuck | straight | 1.6 | 24 | 24 / 24 (100 %) | 20 / 24 (83 %) |
| tuck | straight | 1.8 | 24 | 24 / 24 (100 %) | 17 / 24 (71 %) |
| tuck | straight | 2.2 | 26 | 24 / 26 (92 %) | 14 / 26 (54 %) |
| tall | turn | 1 | 52 | 45 / 52 (87 %) | 2 / 52 (4 %) |
