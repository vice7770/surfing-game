# 3.6y Parts 2 and 3: the transfer matrix and the chooser

*Matrix waves read: 18 of 18; cases with rides: 36; kept plans: 23; planned rides read: 828 (expected 828).*

**The no-plan controls against 3.6j's labels:** 36 of 36 equal (outcome, fall time, cause, lowest reserve)

## The matrix

| plan of | own case (diagonal) | other waves' cases: lasts / meets | balance falls caused on other waves' cases that last today |
| --- | --- | --- | --- |
| `big:s1:w5:compress:left` | lasts, H 33.4 | 8 / 0 of 34 | 0 |
| `big:s1:w5:compress:right` | lasts, H 35.8 | 2 / 0 of 34 | 4 |
| `big:s1:w6:compress:left` | lasts, H 62.1 | 3 / 0 of 34 | 2 |
| `big:s1:w6:compress:right` | lasts, H 42.9 | 2 / 0 of 34 | 3 |
| `big:s1:w9:compress:left` | lasts, H 7.3 | 6 / 0 of 34 | 2 |
| `big:s1:w9:compress:right` | lasts, H 22.2 | 5 / 1 of 34 | 2 |
| `big:s1:w11:compress:left` | lasts, H 60.4 | 4 / 0 of 34 | 2 |
| `big:s1:w11:compress:right` | lasts, H 58.7 | 1 / 0 of 34 | 3 |
| `big:s2:w6:compress:left` | lasts, H 67.2 | 9 / 2 of 34 | 2 |
| `big:s2:w6:compress:right` | lasts, H 64.6 | 0 / 0 of 34 | 4 |
| `big:s2:w10:compress:right` | lasts, H 40.0 | 13 / 0 of 34 | 2 |
| `big:s2:w12:compress:right` | lasts, H 29.6 | 6 / 4 of 34 | 4 |
| `big:s2:w15:compress:left` | lasts, H 52.4 | 1 / 0 of 34 | 3 |
| `big:s2:w15:compress:right` | lasts, H 65.2 | 2 / 0 of 34 | 3 |
| `big:s3:w3:compress:left` | lasts, H 33.0 | 0 / 0 of 34 | 3 |
| `big:s3:w3:compress:right` | lasts, H 48.6 | 0 / 0 of 34 | 3 |
| `big:s3:w6:compress:left` | lasts, H 72.3 | 5 / 0 of 34 | 4 |
| `big:s3:w6:compress:right` | lasts, H 64.9 | 0 / 0 of 34 | 5 |
| `big:s3:w7:compress:left` | lasts, H 31.0 | 15 / 0 of 34 | 1 |
| `big:s3:w7:compress:right` | lasts, H 29.3 | 4 / 0 of 34 | 4 |
| `big:s3:w9:compress:left` | lasts, H 55.3 | 3 / 2 of 34 | 4 |
| `big:s3:w9:compress:right` | lasts, H 47.2 | 3 / 0 of 34 | 4 |
| `big:s3:w13:compress:right` | lasts, H 41.2 | 6 / 2 of 34 | 5 |

| case | today | other waves' plans that last / meet | best ride (plan, outcome, H) |
| --- | --- | --- | --- |
| `big:s1:w11:compress:left` | balance at 3.77 | 2 / 0 of 21 | #18 lasts, H 19.5 |
| `big:s1:w11:compress:right` | lasts | 5 / 0 of 21 | #4 lasts, H 56.3 |
| `big:s1:w13:compress:left` | wave at 1.45 | 0 / 0 of 23 | #7 wave at 1.48, H - |
| `big:s1:w13:compress:right` | wave at 1.50 | 0 / 0 of 23 | #16 wave at 1.72, H - |
| `big:s1:w5:compress:left` | balance at 1.52 | 3 / 0 of 21 | #36 lasts, H 26.9 |
| `big:s1:w5:compress:right` | balance at 1.78 | 1 / 0 of 21 | #18 lasts, H 25.2 |
| `big:s1:w6:compress:left` | balance at 4.77 | 1 / 0 of 21 | #9 lasts, H 49.9 |
| `big:s1:w6:compress:right` | balance at 4.65 | 2 / 0 of 21 | #22 lasts, H 38.6 |
| `big:s1:w8:compress:left` | wave at 1.72 | 0 / 0 of 23 | #36 wave at 1.75, H - |
| `big:s1:w8:compress:right` | wave at 1.72 | 0 / 0 of 23 | #15 wave at 1.83, H - |
| `big:s1:w9:compress:left` | balance at 1.55 | 1 / 1 of 21 | #36 lasts, H 25.5 |
| `big:s1:w9:compress:right` | balance at 1.95 | 1 / 0 of 21 | #29 lasts, H 24.8 |
| `big:s2:w10:compress:left` | balance at 1.58 | 1 / 0 of 22 | #29 lasts, H 20.8 |
| `big:s2:w10:compress:right` | balance at 1.88 | 2 / 0 of 22 | #15 lasts, H 13.9 |
| `big:s2:w12:compress:left` | wave at 2.83 | 0 / 0 of 22 | #8 wave at 3.17, H 13.8 |
| `big:s2:w12:compress:right` | wave at 3.23 | 0 / 0 of 22 | #2 wave at 4.28, H 9.0 |
| `big:s2:w15:compress:left` | balance at 2.55 | 9 / 4 of 21 | #31 lasts, H 27.7 |
| `big:s2:w15:compress:right` | lasts | 6 / 0 of 21 | #1 lasts, H 26.3 |
| `big:s2:w16:compress:left` | wave at 3.73 | 0 / 0 of 23 | #7 wave at 3.35, H 2.1 |
| `big:s2:w16:compress:right` | wave at 4.02 | 0 / 0 of 23 | #25 wave at 3.75, H 23.7 |
| `big:s2:w5:compress:left` | wave at 1.60 | 0 / 0 of 23 | #28 wave at 1.60, H - |
| `big:s2:w5:compress:right` | wave at 1.60 | 0 / 0 of 23 | #26 wave at 1.63, H - |
| `big:s2:w6:compress:left` | balance at 4.28 | 4 / 0 of 21 | #9 lasts, H 51.5 |
| `big:s2:w6:compress:right` | lasts | 10 / 0 of 21 | #20 lasts, H 42.3 |
| `big:s3:w10:compress:left` | wave at 1.23 | 0 / 0 of 23 | #1 wave at 1.23, H - |
| `big:s3:w10:compress:right` | wave at 1.23 | 0 / 0 of 23 | #1 wave at 1.23, H - |
| `big:s3:w13:compress:left` | balance at 1.58 | 1 / 0 of 22 | #29 lasts, H 22.4 |
| `big:s3:w13:compress:right` | balance at 1.90 | 4 / 1 of 22 | #31 lasts, H 39.6 |
| `big:s3:w3:compress:left` | lasts | 3 / 0 of 21 | #29 lasts, H 7.5 |
| `big:s3:w3:compress:right` | lasts | 12 / 0 of 21 | #21 lasts, H 25.0 |
| `big:s3:w6:compress:left` | balance at 2.65 | 8 / 1 of 21 | #20 lasts, H 42.4 |
| `big:s3:w6:compress:right` | balance at 2.65 | 5 / 1 of 21 | #20 lasts, H 48.4 |
| `big:s3:w7:compress:left` | balance at 1.83 | 0 / 0 of 21 | #36 balance at 2.42, H - |
| `big:s3:w7:compress:right` | balance at 1.55 | 4 / 0 of 21 | #36 lasts, H 11.7 |
| `big:s3:w9:compress:left` | balance at 1.55 | 7 / 2 of 21 | #20 lasts, H 51.8 |
| `big:s3:w9:compress:right` | balance at 1.83 | 6 / 1 of 21 | #8 lasts, H 34.1 |

Per plan, the share of other waves' cases it lasts on: median 9%; meets target and guard: median 0%.

## The three lines

| | today | chooser (leave one wave out) | oracle (other waves) | chooser (leave one seed out) |
| --- | --- | --- | --- | --- |
| 1. balance falls (line <= 9) | 19 | 15 (fail) | 1 (pass) | 15 (fail) |
| 2. paired H tS 1.0 -> 2.5, median (line >= 0) | - | 15.05 (mean 17.06; 13 pairs, 13 up / 0 down; pass) | 9.52 (mean 7.35; 16 pairs, 11 up / 5 down; pass) | 16.21 (mean 18.12; 11 pairs, 11 up / 0 down; pass) |
| 3. lasting rides lost (line 0) | - | 3 (fail: big:s1:w11:compress:right, big:s2:w15:compress:right, big:s3:w3:compress:left) | 0 (pass) | 3 (fail: big:s1:w11:compress:right, big:s2:w15:compress:right, big:s3:w3:compress:left) |
| wave falls (beside) | 12 | 12 | 12 | 12 |
| rides that last | 5 | 8 | 23 | 8 |

**The decision (registered): Transfers, not chosen.**

| case | today (H) | chooser: plan (distance) -> ride (H) | oracle: plan -> ride (H) | leave one seed out: plan -> ride (H) |
| --- | --- | --- | --- | --- |
| #9 `big:s1:w11:compress:left` | balance at 3.77 (52.8) | #15 (1.80) -> balance at 2.52 (76.9) | #18 -> lasts (19.5) | #15 (1.80) -> balance at 2.52 (76.9) |
| #10 `big:s1:w11:compress:right` | lasts (25.5) | #15 (1.80) -> balance at 2.78 (40.5) | #4 -> lasts (56.3) | #15 (1.80) -> balance at 2.78 (40.5) |
| #11 `big:s1:w13:compress:left` | wave at 1.45 (-) | #29 (4.53) -> wave at 1.47 (-) | #7 -> wave at 1.48 (-) | #29 (4.53) -> wave at 1.47 (-) |
| #12 `big:s1:w13:compress:right` | wave at 1.50 (-) | #29 (4.53) -> wave at 1.47 (-) | #16 -> wave at 1.72 (-) | #29 (4.53) -> wave at 1.47 (-) |
| #1 `big:s1:w5:compress:left` | balance at 1.52 (-) | #7 (2.40) -> balance at 2.32 (-) | #36 -> lasts (26.9) | #27 (3.98) -> balance at 1.60 (-) |
| #2 `big:s1:w5:compress:right` | balance at 1.78 (-) | #7 (2.40) -> balance at 1.67 (-) | #18 -> lasts (25.2) | #27 (3.98) -> balance at 1.28 (-) |
| #3 `big:s1:w6:compress:left` | balance at 4.77 (45.8) | #15 (1.18) -> balance at 4.90 (62.0) | #9 -> lasts (49.9) | #15 (1.18) -> balance at 4.90 (62.0) |
| #4 `big:s1:w6:compress:right` | balance at 4.65 (23.9) | #15 (1.18) -> lasts (26.0) | #22 -> lasts (38.6) | #15 (1.18) -> lasts (26.0) |
| #5 `big:s1:w8:compress:left` | wave at 1.72 (-) | #3 (4.30) -> wave at 1.52 (-) | #36 -> wave at 1.75 (-) | #15 (4.38) -> wave at 1.52 (-) |
| #6 `big:s1:w8:compress:right` | wave at 1.72 (-) | #3 (4.30) -> wave at 1.75 (-) | #15 -> wave at 1.83 (-) | #15 (4.38) -> wave at 1.83 (-) |
| #7 `big:s1:w9:compress:left` | balance at 1.55 (-) | #1 (2.40) -> balance at 1.85 (-) | #36 -> lasts (25.5) | #31 (2.60) -> balance at 1.63 (-) |
| #8 `big:s1:w9:compress:right` | balance at 1.95 (-) | #1 (2.40) -> balance at 1.87 (-) | #29 -> lasts (24.8) | #31 (2.60) -> balance at 1.40 (-) |
| #17 `big:s2:w10:compress:left` | balance at 1.58 (-) | #36 (0.69) -> balance at 2.48 (-) | #29 -> lasts (20.8) | #36 (0.69) -> balance at 2.48 (-) |
| #18 `big:s2:w10:compress:right` | balance at 1.88 (-) | #36 (0.69) -> balance at 2.37 (-) | #15 -> lasts (13.9) | #36 (0.69) -> balance at 2.37 (-) |
| #19 `big:s2:w12:compress:left` | wave at 2.83 (19.7) | #27 (1.99) -> wave at 1.53 (-) | #8 -> wave at 3.17 (13.8) | #27 (1.99) -> wave at 1.53 (-) |
| #20 `big:s2:w12:compress:right` | wave at 3.23 (16.1) | #27 (1.99) -> wave at 2.77 (49.9) | #2 -> wave at 4.28 (9.0) | #27 (1.99) -> wave at 2.77 (49.9) |
| #21 `big:s2:w15:compress:left` | balance at 2.55 (16.1) | #25 (1.47) -> balance at 1.95 (-) | #31 -> lasts (27.7) | #25 (1.47) -> balance at 1.95 (-) |
| #22 `big:s2:w15:compress:right` | lasts (14.2) | #25 (1.47) -> balance at 2.10 (-) | #1 -> lasts (26.3) | #25 (1.47) -> balance at 2.10 (-) |
| #23 `big:s2:w16:compress:left` | wave at 3.73 (12.6) | #20 (1.59) -> wave at 2.98 (21.1) | #7 -> wave at 3.35 (2.1) | #27 (1.66) -> wave at 2.17 (-) |
| #24 `big:s2:w16:compress:right` | wave at 4.02 (14.0) | #20 (1.59) -> wave at 3.42 (27.8) | #25 -> wave at 3.75 (23.7) | #27 (1.66) -> wave at 2.17 (-) |
| #13 `big:s2:w5:compress:left` | wave at 1.60 (-) | #20 (8.14) -> wave at 1.37 (-) | #28 -> wave at 1.60 (-) | #27 (8.41) -> wave at 1.38 (-) |
| #14 `big:s2:w5:compress:right` | wave at 1.60 (-) | #20 (8.14) -> wave at 1.57 (-) | #26 -> wave at 1.63 (-) | #27 (8.41) -> wave at 1.47 (-) |
| #15 `big:s2:w6:compress:left` | balance at 4.28 (48.5) | #3 (1.18) -> balance at 4.90 (59.1) | #9 -> lasts (51.5) | #3 (1.18) -> balance at 4.90 (59.1) |
| #16 `big:s2:w6:compress:right` | lasts (23.0) | #3 (1.18) -> lasts (24.7) | #20 -> lasts (42.3) | #3 (1.18) -> lasts (24.7) |
| #33 `big:s3:w10:compress:left` | wave at 1.23 (-) | #20 (13.76) -> wave at 1.23 (-) | #1 -> wave at 1.23 (-) | #20 (13.76) -> wave at 1.23 (-) |
| #34 `big:s3:w10:compress:right` | wave at 1.23 (-) | #20 (13.76) -> wave at 1.23 (-) | #1 -> wave at 1.23 (-) | #20 (13.76) -> wave at 1.23 (-) |
| #35 `big:s3:w13:compress:left` | balance at 1.58 (-) | #18 (0.69) -> balance at 3.17 (13.1) | #29 -> lasts (22.4) | #18 (0.69) -> balance at 3.17 (13.1) |
| #36 `big:s3:w13:compress:right` | balance at 1.90 (-) | #18 (0.69) -> balance at 2.72 (47.1) | #31 -> lasts (39.6) | #18 (0.69) -> balance at 2.72 (47.1) |
| #25 `big:s3:w3:compress:left` | lasts (10.6) | #21 (1.47) -> whitewater at 3.98 (34.1) | #29 -> lasts (7.5) | #21 (1.47) -> whitewater at 3.98 (34.1) |
| #26 `big:s3:w3:compress:right` | lasts (15.8) | #21 (1.47) -> lasts (25.0) | #21 -> lasts (25.0) | #21 (1.47) -> lasts (25.0) |
| #27 `big:s3:w6:compress:left` | balance at 2.65 (22.4) | #20 (1.99) -> lasts (42.4) | #20 -> lasts (42.4) | #20 (1.99) -> lasts (42.4) |
| #28 `big:s3:w6:compress:right` | balance at 2.65 (5.5) | #20 (1.99) -> lasts (48.4) | #20 -> lasts (48.4) | #20 (1.99) -> lasts (48.4) |
| #29 `big:s3:w7:compress:left` | balance at 1.83 (-) | #36 (2.33) -> balance at 2.42 (-) | #36 -> balance at 2.42 (-) | #18 (2.59) -> balance at 1.72 (-) |
| #30 `big:s3:w7:compress:right` | balance at 1.55 (-) | #36 (2.33) -> lasts (11.7) | #36 -> lasts (11.7) | #18 (2.59) -> lasts (9.4) |
| #31 `big:s3:w9:compress:left` | balance at 1.55 (-) | #15 (1.73) -> lasts (41.5) | #20 -> lasts (51.8) | #15 (1.73) -> lasts (41.5) |
| #32 `big:s3:w9:compress:right` | balance at 1.83 (-) | #15 (1.73) -> lasts (5.9) | #8 -> lasts (34.1) | #15 (1.73) -> lasts (5.9) |
