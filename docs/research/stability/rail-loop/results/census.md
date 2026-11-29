# 3.6v: the controls and the census (build off; off_s1.jsonl, off_s2.jsonl; opened 2026-11-29T06:34:31.736Z)

## Controls

- **The probe at identity (switch off):** seed 1's base `f` rows of `<stance>:left|right` against 3.6q's pilot: 5698 identical, 0 differing, 0 missing on one side; the straight scripts' `f` rows against 3.6d's twin runs (seeds 1, 2): 5502 identical, 0 differing, 0 missing on one side.
- **The zero twins:** 96 bit for bit (`maxDiff` 0, the same last frame), 0 not.
- **The closed sets:** 960; complete 762, `pre` 762, `held` 762.

## The rail sets (closed twins, δ × ¼; rail at the kick ≥ 8°, ≥ 4 m/s at the kick)

| stance | kick tS | rail sets | rail at the kick, median ° | speed at the kick, median [min, max] m/s | bins 0 / 1 / 2 | fall < 15 ticks | mask | linearity | slow in the window | **readable W 20** | W 30 | W 40 | W 60 | W 90 | literal mask, W 20 / 60 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Compress | 1.4 | 32 | 12.0 | 10.23 [4.13, 11.99] | 4 / 6 / 22 | 6 | 6 | 5 | 4 | **11 / 32 (34 %)** | 5 / 32 (16 %) | 4 / 32 (13 %) | 0 / 32 (0 %) | 0 / 32 (0 %) | 17 / 2 |
| Compress | 1.6 | 24 | 12.0 | 10.13 [4.00, 12.01] | 4 / 8 / 12 | 2 | 12 | 1 | 2 | **7 / 24 (29 %)** | 7 / 24 (29 %) | 3 / 24 (13 %) | 0 / 24 (0 %) | 0 / 24 (0 %) | 15 / 3 |
| Compress | 1.8 | 26 | 12.0 | 10.28 [4.53, 11.04] | 8 / 4 / 14 | 4 | 14 | 0 | 0 | **8 / 26 (31 %)** | 4 / 26 (15 %) | 3 / 26 (12 %) | 1 / 26 (4 %) | 1 / 26 (4 %) | 16 / 5 |
| Compress | 2.2 | 22 | 12.0 | 9.08 [6.58, 10.03] | 6 / 16 / 0 | 0 | 10 | 2 | 2 | **8 / 22 (36 %)** | 6 / 22 (27 %) | 5 / 22 (23 %) | 4 / 22 (18 %) | 4 / 22 (18 %) | 15 / 5 |
| Compress | all | 104 | 12.0 | 10.01 [4.00, 12.01] | 22 / 34 / 48 | 12 | 42 | 8 | 8 | **34 / 104 (33 %)** | 22 / 104 (21 %) | 15 / 104 (14 %) | 5 / 104 (5 %) | 5 / 104 (5 %) | 63 / 15 |
| tuck | 1.4 | 32 | 12.0 | 9.94 [4.08, 11.63] | 4 / 14 / 14 | 2 | 16 | 1 | 4 | **9 / 32 (28 %)** | 6 / 32 (19 %) | 2 / 32 (6 %) | 0 / 32 (0 %) | 0 / 32 (0 %) | 18 / 4 |
| tuck | 1.6 | 26 | 12.0 | 10.10 [8.24, 12.15] | 2 / 10 / 14 | 2 | 18 | 1 | 0 | **5 / 26 (19 %)** | 3 / 26 (12 %) | 2 / 26 (8 %) | 1 / 26 (4 %) | 2 / 26 (8 %) | 19 / 8 |
| tuck | 1.8 | 24 | 12.0 | 10.53 [7.65, 12.31] | 4 / 2 / 18 | 10 | 8 | 1 | 0 | **5 / 24 (21 %)** | 3 / 24 (13 %) | 3 / 24 (13 %) | 1 / 24 (4 %) | 1 / 24 (4 %) | 7 / 3 |
| tuck | 2.2 | 10 | 12.0 | 9.66 [9.38, 10.03] | 0 / 8 / 2 | 2 | 2 | 2 | 0 | **4 / 10 (40 %)** | 2 / 10 (20 %) | 2 / 10 (20 %) | 2 / 10 (20 %) | 2 / 10 (20 %) | 5 / 5 |
| tuck | all | 92 | 12.0 | 10.03 [4.08, 12.31] | 10 / 34 / 48 | 16 | 44 | 5 | 4 | **23 / 92 (25 %)** | 14 / 92 (15 %) | 9 / 92 (10 %) | 4 / 92 (4 %) | 5 / 92 (5 %) | 49 / 20 |
| tall | 1.4 | 28 | 12.0 | 10.08 [8.88, 11.83] | 4 / 16 / 8 | 0 | 10 | 8 | 0 | **10 / 28 (36 %)** | 6 / 28 (21 %) | 3 / 28 (11 %) | 0 / 28 (0 %) | 0 / 28 (0 %) | 11 / 0 |
| tall | 1.6 | 28 | 12.0 | 10.41 [8.39, 12.41] | 8 / 6 / 14 | 0 | 18 | 2 | 0 | **8 / 28 (29 %)** | 6 / 28 (21 %) | 2 / 28 (7 %) | 0 / 28 (0 %) | 0 / 28 (0 %) | 16 / 2 |
| tall | 1.8 | 32 | 12.0 | 10.37 [4.40, 12.75] | 8 / 8 / 16 | 2 | 22 | 2 | 0 | **6 / 32 (19 %)** | 0 / 32 (0 %) | 0 / 32 (0 %) | 0 / 32 (0 %) | 0 / 32 (0 %) | 18 / 5 |
| tall | 2.2 | 26 | 12.0 | 9.22 [6.64, 9.97] | 12 / 14 / 0 | 0 | 26 | 0 | 0 | **0 / 26 (0 %)** | 0 / 26 (0 %) | 0 / 26 (0 %) | 0 / 26 (0 %) | 0 / 26 (0 %) | 21 / 8 |
| tall | all | 114 | 12.0 | 10.05 [4.40, 12.75] | 32 / 44 / 38 | 2 | 76 | 12 | 0 | **24 / 114 (21 %)** | 12 / 114 (11 %) | 5 / 114 (4 %) | 0 / 114 (0 %) | 0 / 114 (0 %) | 66 / 15 |

## What the mask meets (rail sets stopped by the mask at W = 20)

| stance | sets | bit: sets meeting it (the base meets it; only a twin; the base at it on the kick frame) | first lag any bit is met, median [min, max] ticks |
| --- | --- | --- | --- |
| Compress | 42 | 1 rest at the room: 22 (22; 0; 2); 2 past the hip's share: 40 (40; 0; 10); 16 twist range: 10 (10; 0; 0); 32 controller clamp: 22 (22; 0; 2) | 7 [0, 18] |
| tuck | 44 | 1 rest at the room: 22 (22; 0; 4); 2 past the hip's share: 44 (44; 0; 8); 4 rotor torque: 2 (2; 0; 0); 32 controller clamp: 22 (22; 0; 4) | 7 [0, 18] |
| tall | 76 | 1 rest at the room: 38 (38; 0; 4); 2 past the hip's share: 38 (38; 0; 10); 4 rotor torque: 6 (6; 0; 0); 16 twist range: 46 (46; 0; 8); 32 controller clamp: 36 (36; 0; 4); 64 kicked twist past limit: 1 (0; 1; 0) | 6 [0, 20] |

## Beside: the off-rail sets (the straight scripts, and the turns' kicks before the rail builds), readable at W 20 / 60

| stance | script | kick tS | sets | readable W 20 | W 60 |
| --- | --- | --- | --- | --- | --- |
| Compress | turn | 1 | 36 | 26 / 36 (72 %) | 1 / 36 (3 %) |
| Compress | turn | 2.2 | 2 | 0 / 2 (0 %) | 0 / 2 (0 %) |
| Compress | straight | 1 | 18 | 16 / 18 (89 %) | 12 / 18 (67 %) |
| Compress | straight | 1.4 | 16 | 14 / 16 (88 %) | 10 / 16 (63 %) |
| Compress | straight | 1.6 | 14 | 11 / 14 (79 %) | 10 / 14 (71 %) |
| Compress | straight | 1.8 | 14 | 13 / 14 (93 %) | 12 / 14 (86 %) |
| Compress | straight | 2.2 | 16 | 14 / 16 (88 %) | 10 / 16 (63 %) |
| tuck | turn | 1 | 36 | 32 / 36 (89 %) | 4 / 36 (11 %) |
| tuck | turn | 2.2 | 8 | 4 / 8 (50 %) | 0 / 8 (0 %) |
| tuck | straight | 1 | 18 | 16 / 18 (89 %) | 14 / 18 (78 %) |
| tuck | straight | 1.4 | 16 | 14 / 16 (88 %) | 11 / 16 (69 %) |
| tuck | straight | 1.6 | 14 | 14 / 14 (100 %) | 12 / 14 (86 %) |
| tuck | straight | 1.8 | 14 | 14 / 14 (100 %) | 11 / 14 (79 %) |
| tuck | straight | 2.2 | 16 | 16 / 16 (100 %) | 9 / 16 (56 %) |
| tall | turn | 1 | 32 | 30 / 32 (94 %) | 0 / 32 (0 %) |
