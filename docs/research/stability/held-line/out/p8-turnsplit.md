# 3.9q phase 8 (c): the first second at full lock, split (read only; `tools/turnsplit.py`)

kappa (the world heading against the S-lines' pH): +1 (187 frames agree, 16 disagree)

## The rides

- 1a hisway:sline: 26 rides at full lock; the heading reaches 15 deg under the stick on 21; t0 at tS 0.50 (0.50-0.50); the rest: the heading at the release or the fall 14.4 (8.1-15.7) deg, after 1.17 (1.12-1.27) s
- 1a hisway:sline1: 25 rides at full lock; the heading reaches 15 deg under the stick on 17; t0 at tS 1.00 (1.00-1.00); the rest: the heading at the release or the fall 13.0 (-6.8-14.1) deg, after 1.11 (0.85-1.18) s
- hw hisway:left: 18 rides at full lock; the heading reaches 15 deg under the stick on 0; t0 at tS 1.00 (1.00-1.00); the rest: the heading at the release or the fall 8.2 (7.3-9.9) deg, after 0.98 (0.98-0.98) s
- hw hisway:right: 18 rides at full lock; the heading reaches 15 deg under the stick on 0; t0 at tS 1.00 (1.00-1.00); the rest: the heading at the release or the fall 8.2 (5.3-9.2) deg, after 0.98 (0.98-0.98) s
- hw hisway:rev: 18 rides at full lock; the heading reaches 15 deg under the stick on 0; t0 at tS 1.00 (1.00-1.00); the rest: the heading at the release or the fall 8.2 (7.3-9.9) deg, after 0.98 (0.98-0.98) s
- hw hisway:revR: 18 rides at full lock; the heading reaches 15 deg under the stick on 0; t0 at tS 1.00 (1.00-1.00); the rest: the heading at the release or the fall 8.2 (5.3-9.2) deg, after 0.98 (0.98-0.98) s

## The chain at fixed times after full lock (every ride still at full lock then; deg toward the side, p50)

| bench, script | +s | rides | ask | body bank | rail | heading |
| --- | --- | --- | --- | --- | --- | --- |
| 1a hisway:sline | 0.25 | 26 | 21.4 | 4.6 | 1.8 | -1.9 |
| 1a hisway:sline | 0.5 | 25 | 41.4 | 10.6 | 6.8 | -0.3 |
| 1a hisway:sline | 0.75 | 25 | 49.9 | 17.4 | 14.1 | 3.8 |
| 1a hisway:sline | 1.0 | 23 | 50.0 | 23.2 | 17.0 | 6.7 |
| 1a hisway:sline1 | 0.25 | 25 | 21.4 | 4.1 | 1.7 | -1.9 |
| 1a hisway:sline1 | 0.5 | 25 | 41.4 | 11.0 | 5.9 | -0.4 |
| 1a hisway:sline1 | 0.75 | 24 | 49.9 | 22.4 | 16.4 | 2.5 |
| 1a hisway:sline1 | 1.0 | 22 | 50.0 | 28.3 | 21.0 | 8.3 |
| hw hisway:left | 0.25 | 18 | 21.4 | 4.4 | 1.9 | -1.9 |
| hw hisway:left | 0.5 | 17 | 41.4 | 12.5 | 6.9 | -0.8 |
| hw hisway:left | 0.75 | 15 | 49.9 | 23.9 | 16.9 | 2.6 |
| hw hisway:right | 0.25 | 18 | 21.4 | 4.1 | 1.7 | -1.8 |
| hw hisway:right | 0.5 | 18 | 41.4 | 11.6 | 6.6 | -0.2 |
| hw hisway:right | 0.75 | 18 | 49.9 | 22.4 | 17.0 | 2.8 |
| hw hisway:rev | 0.25 | 18 | 21.4 | 4.4 | 1.9 | -1.9 |
| hw hisway:rev | 0.5 | 17 | 41.4 | 12.5 | 6.9 | -0.8 |
| hw hisway:rev | 0.75 | 15 | 49.9 | 23.9 | 16.9 | 2.6 |
| hw hisway:revR | 0.25 | 18 | 21.4 | 4.1 | 1.7 | -1.8 |
| hw hisway:revR | 0.5 | 18 | 41.4 | 11.6 | 6.6 | -0.2 |
| hw hisway:revR | 0.75 | 18 | 49.9 | 22.4 | 17.0 | 2.8 |

## The split to a heading of 15 deg, by half-rise (rides that reach it under the stick; s, p50 (p25-p75))

| group | rides | t0 to 15 deg, s | 1 stick to ask | 2 ask to bank | 3 bank to heading | shares 1 / 2 / 3 (of the summed time) | B15 bank, deg | R15 rail, deg | 3a the bank half-way to the rail half-way / 3b the rail half-way to 15 deg (n) | the wrong-way swing: least heading, deg; back to 0 at +s | speed at t0 / ask / bank / 15 deg, m/s | face share at t0 / ask / bank / 15 deg | yaw rate in 3b, deg/s; per degree of rail |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1a hisway:sline, all seeds | 21 | 1.38 (1.17-1.52) | 0.30 (0.30-0.30) | 0.32 (0.27-0.57) | 0.60 (0.45-0.77) | 0.22 / 0.33 / 0.45 | 34.2 (29.5-43.5) | 26.5 (22.9-31.3) | 0.05 / 0.51 (18) | -2.5; 0.60 | 7.07 / 8.30 / 10.21 / 10.59 | 0.67 / 0.55 / 0.23 / 0.06 | 24.4; 1.22 |
| 1a hisway:sline, seed 1 | 4 | 1.18 (1.12-1.30) | 0.30 (0.30-0.30) | 0.36 (0.29-0.43) | 0.54 (0.39-0.73) | 0.24 / 0.29 / 0.46 | 38.4 (31.4-46.5) | 29.4 (25.3-34.1) | 0.07 / 0.47 (4) | -3.0; 0.60 | 7.83 / 9.45 / 10.63 / 11.50 | 0.53 / 0.38 / 0.19 / 0.05 | 28.8; 1.30 |
| 1a hisway:sline, seed 2 | 6 | 1.33 (1.18-1.49) | 0.30 (0.30-0.30) | 0.32 (0.27-0.52) | 0.62 (0.51-0.81) | 0.22 / 0.30 / 0.48 | 32.8 (30.2-44.0) | 26.4 (22.7-30.5) | 0.03 / 0.58 (4) | -2.5; 0.56 | 7.81 / 9.30 / 10.12 / 10.61 | 0.54 / 0.40 / 0.24 / 0.04 | 21.8; 1.18 |
| 1a hisway:sline, seed 3 | 6 | 1.37 (1.03-1.64) | 0.30 (0.30-0.30) | 0.35 (0.22-0.64) | 0.48 (0.45-0.57) | 0.22 / 0.34 / 0.44 | 31.2 (25.1-37.2) | 28.6 (23.0-29.6) | 0.07 / 0.35 (6) | -2.4; 0.64 | 6.85 / 7.93 / 10.03 / 10.00 | 0.70 / 0.61 / 0.37 / 0.18 | 32.5; 1.45 |
| 1a hisway:sline, seed 4 | 2 | 1.64 (1.58-1.70) | 0.30 (0.30-0.30) | 0.89 (0.80-0.99) | 0.45 (0.42-0.48) | 0.18 / 0.54 / 0.27 | 39.6 (37.7-41.6) | 28.9 (27.1-30.7) | 0.05 / 0.47 (1) | -2.2; 0.58 | 6.07 / 7.42 / 11.02 / 11.46 | 0.77 / 0.66 / 0.20 / 0.05 | 29.5; 1.33 |
| 1a hisway:sline, seed 5 | 3 | 1.38 (1.32-1.47) | 0.30 (0.30-0.30) | 0.32 (0.30-0.32) | 0.77 (0.72-0.85) | 0.22 / 0.22 / 0.57 | 30.5 (30.0-32.3) | 23.1 (23.0-24.3) | 0.03 / 0.73 (3) | -2.6; 0.47 | 7.15 / 8.30 / 9.27 / 10.57 | 0.60 / 0.48 / 0.34 / 0.06 | 20.9; 1.19 |
| 1a hisway:sline1, all seeds | 17 | 1.23 (1.20-1.38) | 0.30 (0.30-0.30) | 0.35 (0.32-0.40) | 0.67 (0.47-0.77) | 0.23 / 0.26 / 0.51 | 34.2 (30.3-43.6) | 30.1 (22.5-33.1) | 0.05 / 0.55 (17) | -2.3; 0.65 | 8.92 / 9.91 / 10.29 / 10.64 | 0.47 / 0.31 / 0.18 / 0.04 | 24.6; 1.25 |
| 1a hisway:sline1, seed 1 | 2 | 1.23 (1.22-1.23) | 0.30 (0.30-0.30) | 0.31 (0.29-0.33) | 0.62 (0.59-0.64) | 0.24 / 0.25 / 0.50 | 34.3 (32.8-35.7) | 27.9 (26.5-29.3) | 0.05 / 0.57 (2) | -2.2; 0.57 | 9.42 / 10.07 / 10.35 / 10.08 | 0.34 / 0.21 / 0.11 / 0.06 | 26.0; 1.28 |
| 1a hisway:sline1, seed 2 | 4 | 1.18 (1.12-1.30) | 0.30 (0.30-0.30) | 0.33 (0.32-0.36) | 0.53 (0.46-0.65) | 0.24 / 0.28 / 0.48 | 36.1 (32.6-40.5) | 30.3 (27.6-32.3) | 0.06 / 0.48 (4) | -2.0; 0.59 | 9.75 / 10.33 / 10.13 / 10.67 | 0.31 / 0.22 / 0.18 / 0.12 | 30.0; 1.25 |
| 1a hisway:sline1, seed 3 | 5 | 1.38 (1.17-1.47) | 0.30 (0.30-0.30) | 0.37 (0.37-0.47) | 0.72 (0.42-0.85) | 0.22 / 0.22 / 0.56 | 42.0 (31.3-51.4) | 31.9 (24.7-34.2) | 0.05 / 0.53 (5) | -1.9; 0.65 | 8.00 / 8.57 / 10.29 / 11.34 | 0.61 / 0.55 / 0.38 / 0.11 | 23.2; 1.18 |
| 1a hisway:sline1, seed 4 | 4 | 1.34 (1.30-1.44) | 0.30 (0.30-0.30) | 0.43 (0.36-0.50) | 0.62 (0.47-0.83) | 0.21 / 0.30 / 0.48 | 37.0 (29.9-45.9) | 27.8 (21.6-35.1) | 0.03 / 0.60 (4) | -3.5; 0.73 | 7.46 / 8.77 / 10.47 / 11.17 | 0.65 / 0.51 / 0.27 / 0.04 | 26.9; 1.20 |
| 1a hisway:sline1, seed 5 | 2 | 1.27 (1.25-1.28) | 0.30 (0.30-0.30) | 0.28 (0.27-0.30) | 0.68 (0.68-0.68) | 0.24 / 0.22 / 0.54 | 30.9 (30.0-31.8) | 23.7 (23.1-24.3) | 0.05 / 0.63 (2) | -1.9; 0.56 | 8.77 / 9.56 / 10.03 / 10.06 | 0.44 / 0.32 / 0.21 / 0.08 | 23.9; 1.27 |
| hw hisway:left, all seeds | 0 | - | - | - | - | - | - | - | - | - | - | - | - |
| hw hisway:left, seed 1 | 0 | - | - | - | - | - | - | - | - | - | - | - | - |
| hw hisway:left, seed 2 | 0 | - | - | - | - | - | - | - | - | - | - | - | - |
| hw hisway:left, seed 3 | 0 | - | - | - | - | - | - | - | - | - | - | - | - |
| hw hisway:right, all seeds | 0 | - | - | - | - | - | - | - | - | - | - | - | - |
| hw hisway:right, seed 1 | 0 | - | - | - | - | - | - | - | - | - | - | - | - |
| hw hisway:right, seed 2 | 0 | - | - | - | - | - | - | - | - | - | - | - | - |
| hw hisway:right, seed 3 | 0 | - | - | - | - | - | - | - | - | - | - | - | - |
| hw hisway:rev, all seeds | 0 | - | - | - | - | - | - | - | - | - | - | - | - |
| hw hisway:rev, seed 1 | 0 | - | - | - | - | - | - | - | - | - | - | - | - |
| hw hisway:rev, seed 2 | 0 | - | - | - | - | - | - | - | - | - | - | - | - |
| hw hisway:rev, seed 3 | 0 | - | - | - | - | - | - | - | - | - | - | - | - |
| hw hisway:revR, all seeds | 0 | - | - | - | - | - | - | - | - | - | - | - | - |
| hw hisway:revR, seed 1 | 0 | - | - | - | - | - | - | - | - | - | - | - | - |
| hw hisway:revR, seed 2 | 0 | - | - | - | - | - | - | - | - | - | - | - | - |
| hw hisway:revR, seed 3 | 0 | - | - | - | - | - | - | - | - | - | - | - | - |
| every ride | 38 | 1.27 (1.18-1.50) | 0.30 (0.30-0.30) | 0.35 (0.27-0.47) | 0.60 (0.45-0.77) | 0.22 / 0.30 / 0.48 | 34.2 (29.6-43.6) | 27.2 (22.6-32.2) | 0.05 / 0.55 (35) | -2.4; 0.64 | 7.81 / 8.95 / 10.26 / 10.63 | 0.60 / 0.47 / 0.22 / 0.05 | 24.6; 1.22 |

- rides whose bank reached half of B15 before the ask reached 25 deg (part 2 negative): 1
