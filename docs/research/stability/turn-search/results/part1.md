# 3.6x Part 1

## Per case (README §0.6)

| kind | case | ride | lasts / falls (tS, cause) | H tS 1.0 → 2.5 (target) | largest to 3.0 | V at 2.5 (guard) | lowest reserve | ankle / hip / twist / knees bind (share of tS 1.0–3.0) | exists |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Compress | `big:s1:w5:compress:left` | today | falls at 1.52 (balance) | - (35.4) | - | - (6.82) | 0.000 | 13 % / 0 % / 0 % / 0 % |  |
| Compress | `big:s1:w5:compress:left` | best plan | lasts | 42.0 (35.4) | 43.9 | 9.75 (6.82) | 0.142 | 0 % / 0 % / 23 % / 0 % | **yes** |
| Compress | `big:s2:w6:compress:left` | today | falls at 4.28 (balance) | 48.5 (54.7) | 53.4 | 9.14 (7.67) | 0.000 | 0 % / 0 % / 0 % / 12 % |  |
| Compress | `big:s2:w6:compress:left` | best plan | lasts | 67.2 (54.7) | 71.2 | 8.18 (7.67) | 0.000 | 10 % / 0 % / 0 % / 5 % | **yes** |
| Compress | `big:s3:w6:compress:left` | today | falls at 2.65 (balance) | 22.4 (35.5) | - | 8.38 (4.56) | 0.000 | 20 % / 0 % / 14 % / 0 % |  |
| Compress | `big:s3:w6:compress:left` | best plan | lasts | 72.3 (35.5) | 72.3 | 6.08 (4.56) | 0.069 | 14 % / 0 % / 3 % / 0 % | **yes** |
| Compress | `big:s1:w5:compress:right` | today | falls at 1.78 (balance) | - (35.4) | - | - (6.82) | 0.000 | 15 % / 0 % / 0 % / 0 % |  |
| Compress | `big:s1:w5:compress:right` | best plan | lasts | 44.8 (35.4) | 45.2 | 9.72 (6.82) | 0.000 | 0 % / 0 % / 0 % / 2 % | **yes** |
| Compress | `big:s2:w10:compress:right` | today | falls at 1.88 (balance) | - (35.4) | - | - (6.82) | 0.000 | 9 % / 0 % / 0 % / 0 % |  |
| Compress | `big:s2:w10:compress:right` | best plan | lasts | 40.0 (35.4) | 40.5 | 8.20 (6.82) | 0.000 | 33 % / 0 % / 35 % / 12 % | **yes** |
| Compress | `big:s3:w6:compress:right` | today | falls at 2.65 (balance) | 5.5 (41.4) | - | 7.60 (4.23) | 0.000 | 28 % / 0 % / 22 % / 0 % |  |
| Compress | `big:s3:w6:compress:right` | best plan | lasts | 64.9 (41.4) | 65.1 | 5.46 (4.23) | 0.217 | 4 % / 0 % / 0 % / 0 % | **yes** |
| Crouch | `big:s1:w5:crouch:left` | today | falls at 1.97 (balance) | - (35.4) | - | - (6.82) | 0.077 | 0 % / 0 % / 0 % / 0 % |  |
| Crouch | `big:s1:w5:crouch:left` | best plan | lasts | 47.1 (35.4) | 53.3 | 10.44 (6.82) | 0.000 | 0 % / 0 % / 0 % / 6 % | **yes** |
| Crouch | `big:s1:w5:crouch:right` | today | falls at 1.88 (balance) | - (35.4) | - | - (6.82) | 0.077 | 6 % / 0 % / 0 % / 0 % |  |
| Crouch | `big:s1:w5:crouch:right` | best plan | lasts | 35.9 (35.4) | 37.5 | 10.24 (6.82) | 0.000 | 0 % / 0 % / 2 % / 8 % | **yes** |
| Control | `big:s3:w3:compress:left` | today | lasts | 10.6 (24.0) | 15.2 | 3.19 (6.43) | 0.350 | 0 % / 0 % / 0 % / 0 % |  |
| Control | `big:s3:w3:compress:left` | best plan | lasts | 36.5 (24.0) | 38.9 | 9.23 (6.43) | 0.000 | 17 % / 0 % / 5 % / 8 % | **yes** |
| Control | `big:s1:w11:compress:right` | today | lasts | 25.5 (60.2) | 27.9 | 8.61 (6.08) | 0.242 | 0 % / 0 % / 0 % / 0 % |  |
| Control | `big:s1:w11:compress:right` | best plan | lasts | 58.7 (60.2) | 67.3 | 8.06 (6.08) | 0.000 | 5 % / 0 % / 0 % / 0 % | no |

## Each search: the best score against the rides it took (README §0.4: lasting with the guard 4000 + H, lasting under it 2000 + H, a fall 100 × tS)

| case | generator seed | rides | best at 25 / 50 / 100 / 200 / 300 / 400 rides | the final best (set at ride) | rides that lasted | a ride that meets all three |
| --- | --- | --- | --- | --- | --- | --- |
| `big:s1:w5:compress:left` | 1 | 400 | 4018.9 / 4019.1 / 4033.4 / 4033.4 / 4033.4 / 4033.4 | 4033.43 (60) | 42 % | no |
| `big:s1:w5:compress:left` | 2 | 400 | 4033.9 / 4033.9 / 4033.9 / 4033.9 / 4033.9 / 4042.0 | 4042.04 (375) | 51 % | yes |
| `big:s2:w6:compress:left` | 1 | 400 | 4042.0 / 4042.0 / 4057.1 / 4059.1 / 4059.1 / 4067.2 | 4067.22 (367) | 57 % | yes |
| `big:s2:w6:compress:left` | 2 | 400 | 4041.1 / 4041.4 / 4041.4 / 4048.4 / 4049.9 / 4052.9 | 4052.88 (399) | 55 % | no |
| `big:s3:w6:compress:left` | 1 | 400 | 4033.6 / 4051.9 / 4065.1 / 4071.2 / 4071.2 / 4072.3 | 4072.29 (307) | 52 % | yes |
| `big:s3:w6:compress:left` | 2 | 400 | 4022.1 / 4036.7 / 4050.8 / 4050.8 / 4059.6 / 4063.8 | 4063.82 (339) | 52 % | yes |
| `big:s1:w5:compress:right` | 1 | 400 | 290.0 / 4019.7 / 4035.8 / 4035.8 / 4035.8 / 4035.8 | 4035.83 (69) | 31 % | yes |
| `big:s1:w5:compress:right` | 2 | 400 | 4040.1 / 4044.8 / 4044.8 / 4044.8 / 4044.8 / 4044.8 | 4044.84 (42) | 36 % | yes |
| `big:s2:w10:compress:right` | 1 | 400 | 391.7 / 4019.4 / 4022.5 / 4033.8 / 4040.0 / 4040.0 | 4040.03 (240) | 17 % | yes |
| `big:s2:w10:compress:right` | 2 | 400 | 4021.6 / 4021.6 / 4021.6 / 4024.5 / 4030.9 / 4035.8 | 4035.81 (384) | 27 % | yes |
| `big:s3:w6:compress:right` | 1 | 400 | 4031.1 / 4056.1 / 4060.4 / 4064.9 / 4064.9 / 4064.9 | 4064.89 (165) | 43 % | yes |
| `big:s3:w6:compress:right` | 2 | 400 | 4037.8 / 4037.8 / 4038.3 / 4056.7 / 4056.7 / 4062.1 | 4062.12 (335) | 30 % | yes |
| `big:s1:w5:crouch:left` | 1 | 400 | 4024.8 / 4024.8 / 4024.8 / 4032.8 / 4032.8 / 4047.1 | 4047.09 (367) | 52 % | yes |
| `big:s1:w5:crouch:left` | 2 | 400 | 4023.8 / 4025.9 / 4034.2 / 4034.2 / 4034.4 / 4044.4 | 4044.43 (305) | 56 % | yes |
| `big:s1:w5:crouch:right` | 1 | 400 | 4025.1 / 4025.1 / 4025.1 / 4025.1 / 4029.0 / 4035.9 | 4035.95 (353) | 54 % | yes |
| `big:s1:w5:crouch:right` | 2 | 400 | 4018.4 / 4021.0 / 4024.2 / 4032.6 / 4032.6 / 4032.6 | 4032.62 (115) | 54 % | no |
| `big:s3:w3:compress:left` | 1 | 400 | 2008.8 / 4026.2 / 4027.3 / 4031.0 / 4032.5 / 4033.0 | 4033.03 (353) | 68 % | yes |
| `big:s3:w3:compress:left` | 2 | 400 | 4020.8 / 4020.8 / 4020.8 / 4034.0 / 4036.5 / 4036.5 | 4036.46 (259) | 65 % | yes |
| `big:s1:w11:compress:right` | 1 | 400 | 4050.8 / 4050.8 / 4050.8 / 4058.7 / 4058.7 / 4058.7 | 4058.75 (189) | 44 % | no |
| `big:s1:w11:compress:right` | 2 | 400 | 4046.3 / 4046.3 / 4046.3 / 4046.8 / 4049.5 / 4054.0 | 4054.00 (392) | 51 % | no |

## What the plans do (README §0.6; deciding nothing)

| case | ride | least heading tS 1.0–1.6 (wrong way first?) | twist half-peak tS / bank half-peak tS (lead, s) | peak bank (tS) | lean asked: peak / mean (today's ask: peak / mean) |
| --- | --- | --- | --- | --- | --- |
| `big:s1:w5:compress:left` | today | -12.9 (yes) | 1.12 / 1.47 (0.35) | 16.7 (1.50) | 40.1 / 20.1 (40.1 / 20.1) |
| `big:s1:w5:compress:left` | best plan | -12.1 (yes) | 1.18 / 1.45 (0.27) | 49.9 (2.07) | 50.0 / 21.3 (50.0 / 25.0) |
| `big:s2:w6:compress:left` | today | -2.8 (yes) | 1.62 / 1.70 (0.08) | 51.4 (2.33) | 50.0 / 25.0 (50.0 / 25.0) |
| `big:s2:w6:compress:left` | best plan | -7.7 (yes) | 1.23 / 1.35 (0.12) | 50.8 (1.98) | 50.0 / 22.2 (50.0 / 25.0) |
| `big:s3:w6:compress:left` | today | -2.5 (yes) | 2.28 / 1.53 (-0.75) | 23.4 (2.02) | 47.9 / 27.9 (47.9 / 27.9) |
| `big:s3:w6:compress:left` | best plan | -6.4 (yes) | 1.62 / 1.58 (-0.03) | 43.0 (2.28) | 50.0 / 33.7 (47.6 / 23.2) |
| `big:s1:w5:compress:right` | today | -4.1 (yes) | 1.70 / 1.38 (-0.32) | 43.3 (1.77) | 49.9 / 29.4 (49.9 / 29.4) |
| `big:s1:w5:compress:right` | best plan | -4.9 (yes) | 1.98 / 1.35 (-0.63) | 40.6 (2.28) | 43.4 / 21.1 (50.0 / 25.0) |
| `big:s2:w10:compress:right` | today | -7.9 (yes) | 1.45 / 1.50 (0.05) | 44.4 (1.87) | 50.0 / 32.7 (50.0 / 32.7) |
| `big:s2:w10:compress:right` | best plan | -8.9 (yes) | 1.42 / 1.48 (0.07) | 43.4 (2.30) | 50.0 / 23.8 (50.0 / 25.0) |
| `big:s3:w6:compress:right` | today | -3.8 (yes) | 2.40 / 1.58 (-0.82) | 24.3 (2.10) | 45.7 / 27.0 (45.7 / 27.0) |
| `big:s3:w6:compress:right` | best plan | -6.8 (yes) | 1.65 / 1.55 (-0.10) | 41.6 (1.97) | 49.5 / 33.3 (49.1 / 23.7) |
| `big:s1:w5:crouch:left` | today | -4.9 (yes) | 1.42 / 1.75 (0.33) | 56.9 (1.95) | 50.0 / 33.3 (50.0 / 33.3) |
| `big:s1:w5:crouch:left` | best plan | -4.2 (yes) | 1.08 / 1.83 (0.75) | 60.1 (2.35) | 47.4 / 9.4 (50.0 / 25.0) |
| `big:s1:w5:crouch:right` | today | -1.6 (yes) | 1.62 / 1.65 (0.03) | 55.5 (1.87) | 50.0 / 31.8 (50.0 / 31.8) |
| `big:s1:w5:crouch:right` | best plan | -0.8 (no) | 1.65 / 1.73 (0.08) | 48.6 (2.33) | 49.5 / 10.7 (50.0 / 25.0) |
| `big:s3:w3:compress:left` | today | -3.9 (yes) | 1.23 / 1.52 (0.28) | 20.6 (1.93) | 36.4 / 16.4 (36.4 / 16.4) |
| `big:s3:w3:compress:left` | best plan | -3.4 (yes) | 2.85 / 2.02 (-0.83) | 41.2 (2.32) | 32.7 / 7.9 (35.8 / 16.4) |
| `big:s1:w11:compress:right` | today | -2.6 (yes) | 1.65 / 1.62 (-0.03) | 32.5 (1.88) | 50.0 / 25.0 (50.0 / 25.0) |
| `big:s1:w11:compress:right` | best plan | -3.0 (yes) | 2.82 / 1.62 (-1.20) | 47.2 (2.22) | 50.0 / 25.7 (50.0 / 25.0) |

## The best plans' values (toward the steer; knots at tS 1.4 / 1.8 / 2.2 / 2.6)

| case | ankle (rad) | twist (N·m) | lean (deg) | twist asked (rad) |
| --- | --- | --- | --- | --- |
| `big:s1:w5:compress:left` | -0.059 / -0.175 / -0.25 / -0.25 | -89.7 / -62.8 / -73.7 / -24.8 | 35 / -8.81 / -38.3 / 5.64 | -0.86 / 0.87 / -0.252 / -0.074 |
| `big:s2:w6:compress:left` | 0.167 / -0.169 / -0.188 / -0.0533 | -4.61 / 14.4 / -29.6 / 100 | 49.7 / 29.7 / -31.4 / -12.7 | 0.578 / 0.27 / -0.296 / -0.442 |
| `big:s3:w6:compress:left` | 0.0899 / -0.11 / 0.0747 / -0.0245 | -26.5 / -10.8 / -42.9 / 99.8 | 41.7 / 28 / 44.3 / 19.7 | 0.497 / 0.336 / 0.87 / 0.217 |
| `big:s1:w5:compress:right` | -0.0478 / -0.0163 / -0.0636 / 0.0148 | -9.55 / -11.6 / -14.9 / 3.22 | 10 / -33.8 / 8.79 / -4.68 | -0.00412 / 0.35 / -0.108 / 0.623 |
| `big:s2:w10:compress:right` | -0.0145 / -0.25 / -0.116 / -0.0177 | -89.7 / -39.5 / -100 / 23.2 | -20.1 / 13.2 / 10.6 / 0.706 | -0.127 / -0.323 / 0.468 / -0.132 |
| `big:s3:w6:compress:right` | 0.00724 / 0.0438 / -0.145 / 0.116 | -67.5 / -20.6 / -81 / 20.4 | 6.33 / 39.6 / 31 / 36.6 | 0.174 / 0.256 / -0.00715 / 0.0607 |
| `big:s1:w5:crouch:left` | -0.023 / -0.0715 / 0.00491 / 0.0298 | 44.5 / -8.12 / -50.7 / -38.7 | 10.5 / -13.1 / -29.3 / -46.4 | -0.484 / 0.163 / -0.153 / -0.0402 |
| `big:s1:w5:crouch:right` | -0.0148 / 0.0403 / -0.064 / -0.154 | 26.1 / 73 / 15.9 / 10.9 | -11.4 / -0.423 / -50 / -9.55 | 0.592 / 0.306 / -0.629 / -0.301 |
| `big:s3:w3:compress:left` | 0.114 / 0.176 / -0.0677 / -0.139 | 13.3 / 31.3 / -66.3 / -19.4 | -22.8 / -1.37 / 6.06 / -32.8 | 0.211 / -0.514 / -0.267 / 0.0126 |
| `big:s1:w11:compress:right` | 0.134 / 0.0462 / 0.00025 / 0.0329 | 22.8 / -10.8 / -20.9 / 0.304 | 9.46 / 13.8 / -0.42 / -6.33 | 0.152 / 0.314 / 0.349 / 0.00183 |

## The decision for Compress (README §0.6)

A plan meets all three (lasts, the target, the guard) in **6 of 6** falling Compress cases (big:s1:w5:compress:left, big:s2:w6:compress:left, big:s3:w6:compress:left, big:s1:w5:compress:right, big:s2:w10:compress:right, big:s3:w6:compress:right) by the best plans' rows; **possible in Compress** (subject to the replays and to two searches per case where none is found).
