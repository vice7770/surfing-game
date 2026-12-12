# 3.9t gate A (`tools/gatea.py`): `armsa/A0`, Big seeds [1, 2, 3, 4]

## The ride: at each time the rides standing, on the face, ahead of the crest p50 m, ground speed p50 m/s

| arm | rides | 1 s | 2 s | 3 s | 4 s | 6 s | 8 s |
|---|---|---|---|---|---|---|---|
| `hisway:slip0` | 15 | 15, 15, 3.7, 9.3 | 15, 11, 6.1, 11.2 | 15, 4, 10.2, 10.8 | 15, 3, 13.1, 8.9 | 15, 0, 15.3, 5.2 | 7, 0, 11.3, 3.9 |
| `hisway:bank20` | 15 | 15, 15, 3.5, 9.1 | 15, 15, 4.7, 9.9 | 15, 14, 5.9, 9.7 | 14, 13, 5.9, 9.5 | 12, 12, 3.4, 9.4 | 5, 5, 1.8, 9.4 |
| `hisway:lineA2` | 15 | 8, 8, 3.8, 9.0 | 5, 5, 5.0, 9.8 | 5, 5, 5.7, 10.3 | 5, 5, 6.0, 9.8 | 5, 5, 6.1, 10.0 | 5, 5, 6.5, 9.6 |
| `hisway:lineA3` | 15 | 8, 8, 3.8, 9.0 | 5, 5, 4.9, 9.3 | 5, 5, 5.2, 9.8 | 5, 5, 5.3, 9.9 | 5, 5, 5.2, 10.2 | 5, 5, 5.6, 9.6 |
| `hisway:lineA4` | 15 | 4, 4, 4.0, 9.4 | 1, 1, 5.1, 8.9 | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - |
| `hisway:lineA5` | 15 | 8, 8, 3.8, 9.0 | 5, 5, 4.9, 9.3 | 5, 5, 5.2, 9.8 | 5, 5, 5.2, 9.7 | 5, 5, 4.7, 10.4 | 5, 5, 6.0, 9.8 |

## Falls: within 2 s / 4 s / by 8 s, and where each fell (0.25 s before it)

| arm | within 2 s / 4 s / by 8 s | crest falls (aoc <= 1.5 m) | fall times p50 (p25-p75), s | each fall: tS s, aoc m, on the face, ground speed m/s |
|---|---|---|---|---|
| `hisway:slip0` | 0 / 0 / 8 | 0 | 7.52 (7.35-7.76) | 7.90, 10.1, off, 1.2; 7.45, 11.2, off, 2.0; 7.07, 11.6, off, 1.7; 6.68, 10.5, off, 1.9; 7.90, 7.3, off, 0.5; 7.72, 10.7, off, 2.3; 7.48, 10.2, off, 0.5; 7.55, 11.2, off, 1.8 |
| `hisway:bank20` | 0 / 1 / 10 | 10 | 6.66 (5.56-7.33) | 7.45, 0.9, face, 8.0 C; 6.18, 0.7, face, 6.9 C; 6.38, 0.7, face, 8.2 C; 6.93, 0.6, face, 8.0 C; 7.10, 0.7, face, 8.3 C; 4.37, 0.5, face, 7.5 C; 5.35, 0.7, face, 7.3 C; 7.82, 1.0, face, 8.2 C; 3.42, 0.6, face, 6.8 C; 7.40, 0.7, face, 8.4 C |
| `hisway:lineA2` | 10 / 10 / 10 | 0 | 0.45 (0.43-1.10) | 0.98, 3.9, face, 9.9; 1.18, 3.2, face, 8.2; 0.45, 3.5, face, 8.4; 0.43, 3.1, face, 7.8; 0.43, 3.6, face, 8.4; 0.37, 4.4, face, 9.7; 0.42, 3.5, face, 8.9; 0.45, 2.4, face, 8.1; 1.50, 3.4, face, 7.3; 1.13, 3.1, face, 8.8 |
| `hisway:lineA3` | 10 / 10 / 10 | 0 | 0.45 (0.43-1.10) | 0.98, 3.9, face, 9.9; 1.67, 4.1, face, 8.9; 0.45, 3.5, face, 8.4; 0.43, 3.1, face, 7.8; 0.43, 3.6, face, 8.4; 0.37, 4.4, face, 9.7; 0.42, 3.5, face, 8.9; 0.45, 2.4, face, 8.1; 1.52, 3.4, face, 7.5; 1.13, 3.1, face, 8.8 |
| `hisway:lineA4` | 14 / 15 / 15 | 0 | 0.93 (0.88-1.06) | 0.88, 3.7, face, 9.4; 0.58, 2.5, face, 8.5; 0.87, 4.0, face, 9.0; 2.27, 5.1, face, 8.8; 1.17, 4.5, face, 9.8; 0.90, 3.3, face, 8.3; 0.87, 3.4, face, 8.7; 0.42, 4.5, face, 9.2; 1.45, 4.1, face, 10.6; 0.97, 4.0, face, 9.9; 0.93, 2.8, face, 9.0; 0.92, 4.0, face, 8.2; 0.93, 3.2, face, 8.6; 0.97, 2.7, face, 8.0; 1.15, 3.1, face, 8.1 |
| `hisway:lineA5` | 10 / 10 / 10 | 0 | 0.45 (0.43-1.10) | 0.98, 3.9, face, 9.9; 1.67, 4.1, face, 8.9; 0.45, 3.5, face, 8.4; 0.43, 3.1, face, 7.8; 0.43, 3.6, face, 8.4; 0.37, 4.4, face, 9.7; 0.42, 3.5, face, 8.9; 0.45, 2.4, face, 8.1; 1.52, 3.4, face, 7.5; 1.13, 3.1, face, 8.8 |

(C: a crest fall; *: behind the crest.)

## The bank: the target the step ran with against the bank reached (beta), deg, p50 at each time; |beta - target| over tS 0.25 s to the fall or 8 s

| arm | 1 s: target, beta | 2 s: target, beta | 3 s: target, beta | 4 s: target, beta | 6 s: target, beta | 8 s: target, beta | abs(beta - target) p50 / p90 | the holding bank p50 (p10 / p90) | the ask at its clamp (under / over / 25) share | frame invalid share |
|---|---|---|---|---|---|---|---|---|---|---|
| `hisway:slip0` | -, - | -, - | -, - | -, - | -, - | -, - | - / - | - (- / -) | - / - / - | - |
| `hisway:bank20` | 20.0, 19.8 | 20.0, 20.0 | 20.0, 20.1 | 20.0, 20.0 | 20.0, 20.0 | 20.0, 20.0 | 0.21 / 0.74 | - (- / -) | - / - / - | - |
| `hisway:lineA2` | 24.6, 25.6 | 19.8, 19.1 | 18.4, 18.6 | 15.2, 16.1 | 13.6, 14.6 | 11.2, 12.0 | 0.66 / 1.32 | 11.8 (7.6 / 17.2) | 0.00 / 0.04 / 0.10 | 0.00 |
| `hisway:lineA3` | 23.8, 24.8 | 21.3, 20.4 | 20.3, 20.4 | 16.1, 16.3 | 14.3, 13.2 | 12.6, 12.9 | 0.55 / 1.21 | 12.2 (8.8 / 17.2) | 0.00 / 0.12 / 0.17 | 0.00 |
| `hisway:lineA4` | 24.9, 24.1 | 22.3, 22.8 | -, - | -, - | -, - | -, - | 0.79 / 2.06 | 16.2 (11.5 / 18.4) | 0.01 / 0.10 / 0.40 | 0.00 |
| `hisway:lineA5` | 23.8, 24.8 | 21.3, 20.4 | 20.3, 20.4 | 17.2, 17.3 | 10.3, 9.6 | 13.1, 13.4 | 0.56 / 1.28 | 12.3 (8.9 / 17.2) | 0.01 / 0.14 / 0.18 | 0.00 |

## The moments by arm, standing, tS 0.25 s to the fall or 8 s: p50 (p25 / p75), N m, + toward the top of the face

| arm | the bank hand about t (`qHb`) | the bank hand about the long axis (`qH`, x sign f.t) | the rider's coupling about the long axis | the water about the long axis (+ into the face) |
|---|---|---|---|---|
| `hisway:slip0` | - (- / -) | - (- / -) | -1.1 (-8.7 / 3.0) | 1.1 (-2.7 / 8.5) |
| `hisway:bank20` | 54.9 (37.4 / 74.9) | 46.2 (30.6 / 59.9) | 26.4 (11.9 / 37.5) | -72.9 (-79.7 / -63.1) |
| `hisway:lineA2` | 52.1 (11.8 / 96.2) | 36.0 (8.6 / 67.8) | 24.0 (-5.7 / 56.4) | -65.8 (-76.9 / -51.7) |
| `hisway:lineA3` | 55.3 (16.7 / 91.6) | 39.5 (12.2 / 66.2) | 27.3 (0.3 / 53.8) | -70.1 (-82.2 / -58.0) |
| `hisway:lineA4` | 76.5 (11.6 / 131.4) | 36.9 (5.3 / 69.2) | -9.6 (-42.7 / 39.8) | -39.5 (-56.6 / -18.5) |
| `hisway:lineA5` | 55.9 (16.8 / 93.7) | 40.6 (12.3 / 67.1) | 26.3 (-1.7 / 54.2) | -70.3 (-82.4 / -57.7) |

## The water's roll by bank and by ground speed: mean (steps), N m, + into the face; standing on the face, tS 0.25 s to the fall or 8 s, every arm listed pooled

| beta, deg | 6-7 m/s | 7-8 m/s | 8-9 m/s | 9-10 m/s | 10-11 m/s | 11-13 m/s |
|---|---|---|---|---|---|---|
| 0-5 | (5) | -6 (47) | -11 (113) | 7 (347) | 10 (526) | 22 (258) |
| 5-10 | 1 (56) | -24 (206) | -32 (454) | -49 (316) | -47 (140) | - |
| 10-15 | -2 (96) | -15 (111) | -42 (375) | -55 (1215) | -66 (558) | -83 (57) |
| 15-20 | -25 (63) | -38 (384) | -56 (1203) | -70 (2503) | -79 (1680) | -86 (329) |
| 20-25 | -35 (65) | -46 (317) | -64 (1050) | -77 (2034) | -84 (1118) | -86 (152) |
| 25-30 | (7) | -41 (31) | -66 (107) | -86 (329) | -93 (76) | - |

(Cells with fewer than 30 steps show only their count.)

## The slide and the heading: p50 (p10 / p90) at each time; the slide deg (+ toward the low side), the heading from the wave's travel deg

| arm | 1 s: slide; heading | 2 s: slide; heading | 4 s: slide; heading | 6 s: slide; heading | 8 s: slide; heading | abs(slide) p50 / p90, tS 0.25-6 s | heading change from tS 0.25 s p50 at 2 / 4 / 6 s |
|---|---|---|---|---|---|---|---|
| `hisway:slip0` | 4.1 (2.1 / 4.9); 37.0 | 0.5 (0.3 / 0.8); 19.3 | -0.2 (-0.3 / 0.1); 7.7 | -0.1 (-0.5 / 0.1); 13.0 | -0.1 (-38.8 / 36.0); 27.0 | 0.3 / 2.4 | -18.8 / -30.3 / -25.7 |
| `hisway:bank20` | 1.9 (0.3 / 3.5); 43.4 | 1.9 (0.3 / 2.8); 44.9 | 1.5 (-0.4 / 2.1); 60.8 | 0.5 (-1.4 / 1.0); 69.9 | -0.1 (-0.4 / 0.5); 68.0 | 1.4 / 2.8 | 6.3 / 22.3 / 31.8 |
| `hisway:lineA2` | -4.1 (-10.7 / 1.1); 34.0 | 4.2 (0.1 / 5.5); 49.0 | 0.8 (0.1 / 1.0); 53.2 | 0.6 (0.1 / 1.7); 56.0 | 0.8 (0.1 / 1.1); 57.0 | 1.5 / 4.3 | 12.5 / 16.3 / 22.4 |
| `hisway:lineA3` | -4.1 (-9.7 / -0.0); 34.0 | 2.7 (0.5 / 3.9); 46.9 | 0.9 (0.4 / 2.0); 54.0 | 1.4 (0.3 / 1.8); 57.7 | 1.3 (-0.1 / 1.9); 58.8 | 1.6 / 4.1 | 13.4 / 18.9 / 23.5 |
| `hisway:lineA4` | -0.5 (-15.3 / 2.8); 39.9 | -0.6 (-0.6 / -0.6); 50.8 | - (- / -); - | - (- / -); - | - (- / -); - | 5.7 / 12.6 | 3.8 / - / - |
| `hisway:lineA5` | -4.1 (-9.7 / -0.0); 34.0 | 2.7 (0.5 / 3.9); 46.9 | 2.3 (0.8 / 2.9); 57.1 | 0.9 (0.6 / 1.6); 55.8 | 1.1 (-0.2 / 2.2); 56.9 | 1.8 / 4.1 | 13.4 / 21.3 / 22.1 |

## `hisway:lineA5`: the height asked stepped (4 m, 3 m from tS 3 s, 5 m from tS 5.5 s)

- step to 3 m at tS 3.0 s: 0 rides reached within 0.5 m, after p50 - s (p25 - / p75 -); 5 did not by 5.5 s or fell first; 10 had fallen before the step.
- step to 5 m at tS 5.5 s: 5 rides reached within 0.5 m, after p50 0.00 s (p25 0.00 / p75 0.00); 0 did not by 8.0 s or fell first; 10 had fallen before the step.
- H 4 m, tS 2-3 s: ahead of the crest p50 5.2 m (p25 4.8 / p75 5.6); ground speed p50 9.8 m/s
- H 3 m, tS 4.5-5.5 s: ahead of the crest p50 4.9 m (p25 4.7 / p75 5.1); ground speed p50 9.9 m/s
- H 5 m, tS 7-8 s: ahead of the crest p50 5.5 m (p25 5.3 / p75 5.7); ground speed p50 10.3 m/s

## Each ride's lowest reserve (`f.res`, standing): p50 (p10 / p90), and the rides under 0.3

| arm | from tS 0 | under 0.3 | from tS 2 s | under 0.3 |
|---|---|---|---|---|
| `hisway:slip0` | 0.021 (0.000 / 0.349) | 10 of 15 | 0.021 (0.000 / 0.444) | 10 of 15 |
| `hisway:bank20` | 0.295 (0.087 / 0.332) | 8 of 15 | 0.414 (0.087 / 0.459) | 7 of 15 |
| `hisway:lineA2` | 0.072 (0.000 / 0.339) | 11 of 15 | 0.412 (0.353 / 0.438) | 0 of 5 |
| `hisway:lineA3` | 0.072 (0.000 / 0.339) | 11 of 15 | 0.443 (0.368 / 0.444) | 0 of 5 |
| `hisway:lineA4` | 0.012 (0.000 / 0.076) | 15 of 15 | 0.055 (0.055 / 0.055) | 1 of 1 |
| `hisway:lineA5` | 0.072 (0.000 / 0.339) | 11 of 15 | 0.435 (0.368 / 0.443) | 0 of 5 |

## §8.3: falls within 2 s by seed pair, against `hisway:bank20`

- seeds 1-2: `hisway:slip0` 0, `hisway:bank20` 0, `hisway:lineA2` 7 (STOP: 3 or more over the control), `hisway:lineA3` 7 (STOP: 3 or more over the control), `hisway:lineA4` 9 (STOP: 3 or more over the control), `hisway:lineA5` 7 (STOP: 3 or more over the control)
- seeds 3-4: `hisway:slip0` 0, `hisway:bank20` 0, `hisway:lineA2` 3 (STOP: 3 or more over the control), `hisway:lineA3` 3 (STOP: 3 or more over the control), `hisway:lineA4` 5 (STOP: 3 or more over the control), `hisway:lineA5` 3 (STOP: 3 or more over the control)

## The gate (§3): A.1-A.5 on each line arm

- `hisway:lineA2`:
  - A.1 on the face at 4 / 6 / 8 s: 5 / 5 / 5 (13 / 12 / 11 needed): MISSED
  - A.2 ground speed p50 at 4 / 6 / 8 s: 9.78 / 10.00 / 9.58 m/s (9.0 / 9.0 / 8.5 needed): met
  - A.3 ahead of the crest p50 at 2 / 3 / 4 / 6 / 8 s: 5.01 / 5.75 / 5.95 / 6.14 / 6.49 m (2-6 needed): MISSED
  - A.4 crest falls: 0 of 15 (at most 1): met
  - A.5 falls within 2 s: 10 against `hisway:bank20`'s 0: MISSED
  - all five: FAIL
- `hisway:lineA3`:
  - A.1 on the face at 4 / 6 / 8 s: 5 / 5 / 5 (13 / 12 / 11 needed): MISSED
  - A.2 ground speed p50 at 4 / 6 / 8 s: 9.89 / 10.17 / 9.65 m/s (9.0 / 9.0 / 8.5 needed): met
  - A.3 ahead of the crest p50 at 2 / 3 / 4 / 6 / 8 s: 4.93 / 5.25 / 5.25 / 5.22 / 5.63 m (2-6 needed): met
  - A.4 crest falls: 0 of 15 (at most 1): met
  - A.5 falls within 2 s: 10 against `hisway:bank20`'s 0: MISSED
  - all five: FAIL
- `hisway:lineA4`:
  - A.1 on the face at 4 / 6 / 8 s: 0 / 0 / 0 (13 / 12 / 11 needed): MISSED
  - A.2 ground speed p50 at 4 / 6 / 8 s: - / - / - m/s (9.0 / 9.0 / 8.5 needed): MISSED
  - A.3 ahead of the crest p50 at 2 / 3 / 4 / 6 / 8 s: 5.11 / - / - / - / - m (2-6 needed): MISSED
  - A.4 crest falls: 0 of 15 (at most 1): met
  - A.5 falls within 2 s: 14 against `hisway:bank20`'s 0: MISSED
  - all five: FAIL
- `hisway:lineA5`:
  - A.1 on the face at 4 / 6 / 8 s: 5 / 5 / 5 (13 / 12 / 11 needed): MISSED
  - A.2 ground speed p50 at 4 / 6 / 8 s: 9.65 / 10.37 / 9.84 m/s (9.0 / 9.0 / 8.5 needed): met
  - A.3 ahead of the crest p50 at 2 / 3 / 4 / 6 / 8 s: 4.93 / 5.25 / 5.16 / 4.66 / 5.95 m (2-6 needed): met
  - A.4 crest falls: 0 of 15 (at most 1): met
  - A.5 falls within 2 s: 10 against `hisway:bank20`'s 0: MISSED
  - all five: FAIL
