# 3.9t gate A (`tools/gatea.py`): `c1a/A0`, Big seeds [1, 2, 3, 4]

## The ride: at each time the rides standing, on the face, ahead of the crest p50 m, ground speed p50 m/s

| arm | rides | 1 s | 2 s | 3 s | 4 s | 6 s | 8 s |
|---|---|---|---|---|---|---|---|
| `hisway:slip0` | 15 | 15, 15, 3.7, 9.3 | 15, 11, 6.1, 11.2 | 15, 4, 10.2, 10.8 | 15, 3, 13.1, 8.9 | 15, 0, 15.3, 5.2 | 7, 0, 11.3, 3.9 |
| `hisway:bank20` | 15 | 15, 15, 3.5, 9.1 | 15, 15, 4.7, 9.9 | 15, 14, 5.9, 9.7 | 14, 13, 5.9, 9.5 | 12, 12, 3.4, 9.4 | 5, 5, 1.8, 9.4 |

## Falls: within 2 s / 4 s / by 8 s, and where each fell (0.25 s before it)

| arm | within 2 s / 4 s / by 8 s | crest falls (aoc <= 1.5 m) | fall times p50 (p25-p75), s | each fall: tS s, aoc m, on the face, ground speed m/s |
|---|---|---|---|---|
| `hisway:slip0` | 0 / 0 / 8 | 0 | 7.52 (7.35-7.76) | 7.90, 10.1, off, 1.2; 7.45, 11.2, off, 2.0; 7.07, 11.6, off, 1.7; 6.68, 10.5, off, 1.9; 7.90, 7.3, off, 0.5; 7.72, 10.7, off, 2.3; 7.48, 10.2, off, 0.5; 7.55, 11.2, off, 1.8 |
| `hisway:bank20` | 0 / 1 / 10 | 10 | 6.66 (5.56-7.33) | 7.45, 0.9, face, 8.0 C; 6.18, 0.7, face, 6.9 C; 6.38, 0.7, face, 8.2 C; 6.93, 0.6, face, 8.0 C; 7.10, 0.7, face, 8.3 C; 4.37, 0.5, face, 7.5 C; 5.35, 0.7, face, 7.3 C; 7.82, 1.0, face, 8.2 C; 3.42, 0.6, face, 6.8 C; 7.40, 0.7, face, 8.4 C |

(C: a crest fall; *: behind the crest.)

## The bank: the target the step ran with against the bank reached (beta), deg, p50 at each time; |beta - target| over tS 0.25 s to the fall or 8 s

| arm | 1 s: target, beta | 2 s: target, beta | 3 s: target, beta | 4 s: target, beta | 6 s: target, beta | 8 s: target, beta | abs(beta - target) p50 / p90 | the holding bank p50 (p10 / p90) | the ask at its clamp (under / over / 25) share | frame invalid share |
|---|---|---|---|---|---|---|---|---|---|---|
| `hisway:slip0` | -, - | -, - | -, - | -, - | -, - | -, - | - / - | - (- / -) | - / - / - | - |
| `hisway:bank20` | 20.0, 19.8 | 20.0, 20.0 | 20.0, 20.1 | 20.0, 20.0 | 20.0, 20.0 | 20.0, 20.0 | 0.21 / 0.74 | - (- / -) | - / - / - | - |

## The moments by arm, standing, tS 0.25 s to the fall or 8 s: p50 (p25 / p75), N m, + toward the top of the face

| arm | the bank hand about t (`qHb`) | the bank hand about the long axis (`qH`, x sign f.t) | the rider's coupling about the long axis | the water about the long axis (+ into the face) |
|---|---|---|---|---|
| `hisway:slip0` | - (- / -) | - (- / -) | -1.1 (-8.7 / 3.0) | 1.1 (-2.7 / 8.5) |
| `hisway:bank20` | 54.9 (37.4 / 74.9) | 46.2 (30.6 / 59.9) | 26.4 (11.9 / 37.5) | -72.9 (-79.7 / -63.1) |

## The water's roll by bank and by ground speed: mean (steps), N m, + into the face; standing on the face, tS 0.25 s to the fall or 8 s, every arm listed pooled

| beta, deg | 6-7 m/s | 7-8 m/s | 8-9 m/s | 9-10 m/s | 10-11 m/s | 11-13 m/s |
|---|---|---|---|---|---|---|
| 0-5 | (3) | (25) | -7 (76) | 8 (338) | 12 (499) | 22 (258) |
| 5-10 | (18) | (14) | -21 (183) | -53 (36) | (1) | - |
| 10-15 | -3 (82) | -46 (30) | -50 (61) | (21) | - | - |
| 15-20 | -28 (55) | -45 (310) | -59 (882) | -74 (1195) | -83 (555) | -85 (115) |
| 20-25 | -35 (65) | -50 (247) | -64 (753) | -74 (1183) | -81 (579) | -84 (81) |
| 25-30 | (7) | (20) | (10) | (12) | - | - |

(Cells with fewer than 30 steps show only their count.)

## The slide and the heading: p50 (p10 / p90) at each time; the slide deg (+ toward the low side), the heading from the wave's travel deg

| arm | 1 s: slide; heading | 2 s: slide; heading | 4 s: slide; heading | 6 s: slide; heading | 8 s: slide; heading | abs(slide) p50 / p90, tS 0.25-6 s | heading change from tS 0.25 s p50 at 2 / 4 / 6 s |
|---|---|---|---|---|---|---|---|
| `hisway:slip0` | 4.1 (2.1 / 4.9); 37.0 | 0.5 (0.3 / 0.8); 19.3 | -0.2 (-0.3 / 0.1); 7.7 | -0.1 (-0.5 / 0.1); 13.0 | -0.1 (-38.8 / 36.0); 27.0 | 0.3 / 2.4 | -18.8 / -30.3 / -25.7 |
| `hisway:bank20` | 1.9 (0.3 / 3.5); 43.4 | 1.9 (0.3 / 2.8); 44.9 | 1.5 (-0.4 / 2.1); 60.8 | 0.5 (-1.4 / 1.0); 69.9 | -0.1 (-0.4 / 0.5); 68.0 | 1.4 / 2.8 | 6.3 / 22.3 / 31.8 |

## Each ride's lowest reserve (`f.res`, standing): p50 (p10 / p90), and the rides under 0.3

| arm | from tS 0 | under 0.3 | from tS 2 s | under 0.3 |
|---|---|---|---|---|
| `hisway:slip0` | 0.021 (0.000 / 0.349) | 10 of 15 | 0.021 (0.000 / 0.444) | 10 of 15 |
| `hisway:bank20` | 0.295 (0.087 / 0.332) | 8 of 15 | 0.414 (0.087 / 0.459) | 7 of 15 |

## §8.3: falls within 2 s by seed pair, against `hisway:bank20`

- seeds 1-2: `hisway:slip0` 0, `hisway:bank20` 0
- seeds 3-4: `hisway:slip0` 0, `hisway:bank20` 0

## The gate (§3): A.1-A.5 on each line arm

