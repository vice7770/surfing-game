# 3.9t gate A (`tools/gatea.py`): `c1b/A0`, Big seeds [1, 2, 3, 4]

## The ride: at each time the rides standing, on the face, ahead of the crest p50 m, ground speed p50 m/s

| arm | rides | 1 s | 2 s | 3 s | 4 s | 6 s | 8 s |
|---|---|---|---|---|---|---|---|
| `hisway:slip0` | 14 | 14, 14, 3.3, 9.1 | 14, 10, 5.9, 10.8 | 14, 4, 10.0, 10.4 | 14, 3, 12.8, 8.7 | 14, 0, 15.1, 5.3 | 6, 0, 11.8, 4.0 |
| `hisway:bank20` | 14 | 14, 14, 3.4, 8.8 | 13, 13, 4.6, 9.5 | 13, 13, 5.3, 9.5 | 11, 10, 5.4, 9.4 | 10, 10, 3.4, 9.3 | 5, 5, 1.8, 8.7 |

## Falls: within 2 s / 4 s / by 8 s, and where each fell (0.25 s before it)

| arm | within 2 s / 4 s / by 8 s | crest falls (aoc <= 1.5 m) | fall times p50 (p25-p75), s | each fall: tS s, aoc m, on the face, ground speed m/s |
|---|---|---|---|---|
| `hisway:slip0` | 0 / 0 / 8 | 0 | 7.37 (7.17-7.68) | 7.43, 11.1, off, 2.2; 7.30, 10.9, off, 1.4; 6.77, 10.0, off, 1.8; 7.92, 7.3, off, 0.5; 6.95, 10.8, off, 1.7; 7.98, 9.7, off, 1.2; 7.25, 11.9, off, 1.6; 7.60, 11.2, off, 1.7 |
| `hisway:bank20` | 1 / 3 / 9 | 8 | 6.38 (3.92-7.00) | 6.38, 0.7, face, 7.0 C; 7.15, 0.7, face, 8.3 C; 6.38, 0.7, face, 8.2 C; 7.00, 0.6, face, 7.9 C; 3.92, 0.5, face, 7.3 C; 5.45, 0.8, face, 7.2 C; 7.82, 1.0, face, 8.2 C; 3.10, 0.6, face, 6.8 C; 1.40, 2.7, face, 8.7 |

(C: a crest fall; *: behind the crest.)

## The bank: the target the step ran with against the bank reached (beta), deg, p50 at each time; |beta - target| over tS 0.25 s to the fall or 8 s

| arm | 1 s: target, beta | 2 s: target, beta | 3 s: target, beta | 4 s: target, beta | 6 s: target, beta | 8 s: target, beta | abs(beta - target) p50 / p90 | the holding bank p50 (p10 / p90) | the ask at its clamp (under / over / 25) share | frame invalid share |
|---|---|---|---|---|---|---|---|---|---|---|
| `hisway:slip0` | -, - | -, - | -, - | -, - | -, - | -, - | - / - | - (- / -) | - / - / - | - |
| `hisway:bank20` | 20.0, 19.8 | 20.0, 19.9 | 20.0, 20.0 | 20.0, 20.1 | 20.0, 20.0 | 20.0, 19.8 | 0.21 / 0.72 | - (- / -) | - / - / - | - |

## The moments by arm, standing, tS 0.25 s to the fall or 8 s: p50 (p25 / p75), N m, + toward the top of the face

| arm | the bank hand about t (`qHb`) | the bank hand about the long axis (`qH`, x sign f.t) | the rider's coupling about the long axis | the water about the long axis (+ into the face) |
|---|---|---|---|---|
| `hisway:slip0` | - (- / -) | - (- / -) | -0.9 (-9.1 / 3.4) | 0.9 (-3.2 / 9.2) |
| `hisway:bank20` | 52.6 (35.8 / 69.9) | 43.8 (28.8 / 56.0) | 27.0 (14.4 / 37.8) | -70.8 (-77.6 / -61.4) |

## The water's roll by bank and by ground speed: mean (steps), N m, + into the face; standing on the face, tS 0.25 s to the fall or 8 s, every arm listed pooled

| beta, deg | 6-7 m/s | 7-8 m/s | 8-9 m/s | 9-10 m/s | 10-11 m/s | 11-13 m/s |
|---|---|---|---|---|---|---|
| 0-5 | (2) | (25) | -6 (114) | 10 (349) | 13 (519) | 18 (236) |
| 5-10 | (29) | -15 (99) | -30 (122) | (16) | - | - |
| 10-15 | -6 (70) | -47 (40) | -48 (49) | (11) | - | - |
| 15-20 | -32 (101) | -47 (332) | -61 (825) | -74 (1094) | -82 (372) | (12) |
| 20-25 | -34 (63) | -51 (290) | -65 (724) | -74 (1071) | -81 (347) | (3) |
| 25-30 | (16) | (19) | (5) | - | - | - |

(Cells with fewer than 30 steps show only their count.)

## The slide and the heading: p50 (p10 / p90) at each time; the slide deg (+ toward the low side), the heading from the wave's travel deg

| arm | 1 s: slide; heading | 2 s: slide; heading | 4 s: slide; heading | 6 s: slide; heading | 8 s: slide; heading | abs(slide) p50 / p90, tS 0.25-6 s | heading change from tS 0.25 s p50 at 2 / 4 / 6 s |
|---|---|---|---|---|---|---|---|
| `hisway:slip0` | 3.6 (2.0 / 4.8); 36.6 | 0.6 (0.2 / 0.8); 19.3 | -0.1 (-0.3 / 0.0); 6.7 | -0.1 (-0.4 / 0.1); 14.8 | -0.1 (-3.9 / 45.0); 24.5 | 0.3 / 2.5 | -18.1 / -27.5 / -22.5 |
| `hisway:bank20` | 1.5 (-0.6 / 3.1); 42.2 | 1.6 (0.8 / 2.2); 44.3 | 1.0 (0.6 / 2.3); 58.9 | 0.9 (-0.9 / 1.0); 67.6 | -0.3 (-0.5 / 0.7); 62.6 | 1.3 / 2.5 | 7.6 / 22.3 / 33.9 |

## Each ride's lowest reserve (`f.res`, standing): p50 (p10 / p90), and the rides under 0.3

| arm | from tS 0 | under 0.3 | from tS 2 s | under 0.3 |
|---|---|---|---|---|
| `hisway:slip0` | 0.055 (0.011 / 0.340) | 9 of 14 | 0.055 (0.011 / 0.437) | 9 of 14 |
| `hisway:bank20` | 0.299 (0.022 / 0.332) | 7 of 14 | 0.363 (0.050 / 0.461) | 5 of 13 |

## §8.3: falls within 2 s by seed pair, against `hisway:bank20`

- seeds 1-2: `hisway:slip0` 0, `hisway:bank20` 0
- seeds 3-4: `hisway:slip0` 0, `hisway:bank20` 1

## The gate (§3): A.1-A.5 on each line arm

