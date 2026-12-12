# 3.9t gate A (`tools/gatea.py`): `armse/A0`, Big seeds [1, 2, 3, 4]

## The ride: at each time the rides standing, on the face, ahead of the crest p50 m, ground speed p50 m/s

| arm | rides | 1 s | 2 s | 3 s | 4 s | 6 s | 8 s |
|---|---|---|---|---|---|---|---|
| `hisway:slip0` | 15 | 15, 15, 3.7, 9.3 | 15, 11, 6.1, 11.2 | 15, 4, 10.2, 10.8 | 15, 3, 13.1, 8.9 | 15, 0, 15.3, 5.2 | 7, 0, 11.3, 3.9 |
| `hisway:bank20` | 15 | 15, 15, 3.5, 9.1 | 15, 15, 4.7, 9.9 | 15, 14, 5.9, 9.7 | 14, 13, 5.9, 9.5 | 12, 12, 3.4, 9.4 | 5, 5, 1.8, 9.4 |
| `hisway:lineA3e` | 15 | 15, 15, 3.5, 9.1 | 14, 14, 4.4, 9.8 | 14, 14, 5.0, 10.0 | 13, 13, 5.1, 10.1 | 13, 13, 4.8, 10.1 | 13, 13, 5.2, 9.6 |
| `hisway:lineA4e` | 15 | 15, 15, 3.5, 9.1 | 8, 8, 4.6, 9.4 | 2, 2, 4.3, 9.3 | 1, 1, 4.5, 9.8 | 1, 1, 4.6, 9.2 | 1, 1, 4.2, 8.2 |

## Falls: within 2 s / 4 s / by 8 s, and where each fell (0.25 s before it)

| arm | within 2 s / 4 s / by 8 s | crest falls (aoc <= 1.5 m) | fall times p50 (p25-p75), s | each fall: tS s, aoc m, on the face, ground speed m/s |
|---|---|---|---|---|
| `hisway:slip0` | 0 / 0 / 8 | 0 | 7.52 (7.35-7.76) | 7.90, 10.1, off, 1.2; 7.45, 11.2, off, 2.0; 7.07, 11.6, off, 1.7; 6.68, 10.5, off, 1.9; 7.90, 7.3, off, 0.5; 7.72, 10.7, off, 2.3; 7.48, 10.2, off, 0.5; 7.55, 11.2, off, 1.8 |
| `hisway:bank20` | 0 / 1 / 10 | 10 | 6.66 (5.56-7.33) | 7.45, 0.9, face, 8.0 C; 6.18, 0.7, face, 6.9 C; 6.38, 0.7, face, 8.2 C; 6.93, 0.6, face, 8.0 C; 7.10, 0.7, face, 8.3 C; 4.37, 0.5, face, 7.5 C; 5.35, 0.7, face, 7.3 C; 7.82, 1.0, face, 8.2 C; 3.42, 0.6, face, 6.8 C; 7.40, 0.7, face, 8.4 C |
| `hisway:lineA3e` | 1 / 2 / 2 | 0 | 2.38 (1.88-2.88) | 3.38, 6.0, face, 11.0; 1.38, 2.7, face, 7.5 |
| `hisway:lineA4e` | 7 / 14 / 14 | 0 | 1.99 (1.50-2.45) | 1.48, 4.7, face, 9.5; 2.25, 3.7, face, 8.5; 2.08, 5.7, face, 8.9; 2.52, 5.0, face, 9.0; 1.48, 3.5, face, 9.5; 1.65, 3.8, face, 9.9; 1.35, 5.1, face, 11.0; 2.90, 4.3, face, 10.8; 2.63, 5.1, face, 9.8; 1.90, 3.9, face, 10.0; 3.98, 4.5, face, 9.9; 2.17, 4.2, face, 10.3; 1.48, 2.7, face, 7.5; 1.55, 3.1, face, 9.7 |

(C: a crest fall; *: behind the crest.)

## The bank: the target the step ran with against the bank reached (beta), deg, p50 at each time; |beta - target| over tS 0.25 s to the fall or 8 s

| arm | 1 s: target, beta | 2 s: target, beta | 3 s: target, beta | 4 s: target, beta | 6 s: target, beta | 8 s: target, beta | abs(beta - target) p50 / p90 | the holding bank p50 (p10 / p90) | the ask at its clamp (under / over / 25) share | frame invalid share |
|---|---|---|---|---|---|---|---|---|---|---|
| `hisway:slip0` | -, - | -, - | -, - | -, - | -, - | -, - | - / - | - (- / -) | - / - / - | - |
| `hisway:bank20` | 20.0, 19.8 | 20.0, 20.0 | 20.0, 20.1 | 20.0, 20.0 | 20.0, 20.0 | 20.0, 20.0 | 0.21 / 0.74 | - (- / -) | - / - / - | - |
| `hisway:lineA3e` | 20.0, 19.9 | 24.0, 24.1 | 19.8, 19.7 | 18.7, 19.4 | 14.7, 14.7 | 6.9, 6.9 | 0.51 / 1.09 | 13.4 (6.5 / 16.6) | 0.01 / 0.09 / 0.12 | 0.00 |
| `hisway:lineA4e` | 20.0, 19.9 | 19.4, 19.4 | 14.4, 15.9 | 13.2, 12.7 | 14.9, 16.1 | -0.7, 2.1 | 0.62 / 1.68 | 13.3 (8.9 / 17.7) | 0.03 / 0.11 / 0.25 | 0.00 |

## The moments by arm, standing, tS 0.25 s to the fall or 8 s: p50 (p25 / p75), N m, + toward the top of the face

| arm | the bank hand about t (`qHb`) | the bank hand about the long axis (`qH`, x sign f.t) | the rider's coupling about the long axis | the water about the long axis (+ into the face) |
|---|---|---|---|---|
| `hisway:slip0` | - (- / -) | - (- / -) | -1.1 (-8.7 / 3.0) | 1.1 (-2.7 / 8.5) |
| `hisway:bank20` | 54.9 (37.4 / 74.9) | 46.2 (30.6 / 59.9) | 26.4 (11.9 / 37.5) | -72.9 (-79.7 / -63.1) |
| `hisway:lineA3e` | 48.3 (15.7 / 84.0) | 37.2 (12.4 / 66.6) | 28.5 (3.2 / 51.8) | -70.8 (-83.5 / -57.3) |
| `hisway:lineA4e` | 27.8 (-2.0 / 78.1) | 19.2 (-1.3 / 54.8) | 35.2 (0.2 / 65.8) | -59.7 (-75.9 / -46.1) |

## The water's roll by bank and by ground speed: mean (steps), N m, + into the face; standing on the face, tS 0.25 s to the fall or 8 s, every arm listed pooled

| beta, deg | 6-7 m/s | 7-8 m/s | 8-9 m/s | 9-10 m/s | 10-11 m/s | 11-13 m/s |
|---|---|---|---|---|---|---|
| 0-5 | (3) | -8 (33) | -4 (126) | 7 (357) | 11 (574) | 22 (258) |
| 5-10 | (18) | -12 (31) | -23 (431) | -40 (269) | -45 (74) | (1) |
| 10-15 | -3 (82) | -44 (56) | -44 (268) | -55 (785) | -65 (355) | (29) |
| 15-20 | -26 (117) | -46 (520) | -58 (1382) | -71 (2283) | -80 (1375) | -87 (394) |
| 20-25 | -35 (99) | -50 (419) | -65 (1220) | -76 (2115) | -85 (1446) | -87 (248) |
| 25-30 | (7) | (21) | -58 (72) | -78 (284) | -87 (189) | (8) |

(Cells with fewer than 30 steps show only their count.)

## The slide and the heading: p50 (p10 / p90) at each time; the slide deg (+ toward the low side), the heading from the wave's travel deg

| arm | 1 s: slide; heading | 1.5 s: slide; heading | 2 s: slide; heading | 3 s: slide; heading | 4 s: slide; heading | 6 s: slide; heading | 8 s: slide; heading | abs(slide) p50 / p90, tS 0.25-6 s | abs(slide) p50 / p90 from tS 1 s to the fall or 8 s | heading change from tS 0.25 s p50 at 2 / 4 / 6 s |
|---|---|---|---|---|---|---|---|---|---|---|
| `hisway:slip0` | 4.1 (2.1 / 4.9); 37.0 | 1.1 (0.3 / 2.1); 25.7 | 0.5 (0.3 / 0.8); 19.3 | -0.2 (-0.5 / 0.1); 11.5 | -0.2 (-0.3 / 0.1); 7.7 | -0.1 (-0.5 / 0.1); 13.0 | -0.1 (-38.8 / 36.0); 27.0 | 0.3 / 2.4 | 0.2 / 1.8 | -18.8 / -30.3 / -25.7 |
| `hisway:bank20` | 1.9 (0.3 / 3.5); 43.4 | 1.6 (-0.4 / 2.7); 43.8 | 1.9 (0.3 / 2.8); 44.9 | 1.7 (-0.0 / 2.5); 50.8 | 1.5 (-0.4 / 2.1); 60.8 | 0.5 (-1.4 / 1.0); 69.9 | -0.1 (-0.4 / 0.5); 68.0 | 1.4 / 2.8 | 1.2 / 2.7 | 6.3 / 22.3 / 31.8 |
| `hisway:lineA3e` | 1.9 (0.3 / 3.5); 43.4 | 2.2 (-0.3 / 3.2); 46.4 | 1.8 (-1.4 / 3.6); 49.4 | 1.9 (-0.5 / 2.8); 54.2 | 0.8 (-0.2 / 1.7); 56.4 | 0.2 (-0.3 / 1.2); 58.4 | 0.9 (-0.2 / 2.0); 57.8 | 1.5 / 3.2 | 1.3 / 3.0 | 9.1 / 15.3 / 20.6 |
| `hisway:lineA4e` | 1.9 (0.3 / 3.5); 43.4 | 1.5 (-3.6 / 5.8); 48.0 | 0.2 (-7.0 / 5.5); 45.3 | -3.9 (-5.2 / -2.5); 45.6 | 1.4 (1.4 / 1.4); 57.5 | -1.5 (-1.5 / -1.5); 51.9 | -1.5 (-1.5 / -1.5); 54.3 | 2.0 / 6.4 | 2.7 / 7.2 | 7.0 / 12.0 / 6.5 |

## The ankle's |aT|, N m: p50 / p90 over tS 0-0.5 s and 0.9-1.5 s (standing steps)

| arm | tS 0-0.5 s | tS 0.9-1.5 s |
|---|---|---|
| `hisway:slip0` | 41 / 61 (n 465) | 17 / 50 (n 555) |
| `hisway:bank20` | 39 / 120 (n 465) | 33 / 95 (n 555) |
| `hisway:lineA3e` | 39 / 120 (n 465) | 36 / 109 (n 547) |
| `hisway:lineA4e` | 39 / 120 (n 465) | 50 / 263 (n 539) |

## Each ride's lowest reserve (`f.res`, standing): p50 (p10 / p90), and the rides under 0.3

| arm | from tS 0 | under 0.3 | from tS 2 s | under 0.3 |
|---|---|---|---|---|
| `hisway:slip0` | 0.021 (0.000 / 0.349) | 10 of 15 | 0.021 (0.000 / 0.444) | 10 of 15 |
| `hisway:bank20` | 0.295 (0.087 / 0.332) | 8 of 15 | 0.414 (0.087 / 0.459) | 7 of 15 |
| `hisway:lineA3e` | 0.318 (0.132 / 0.331) | 5 of 15 | 0.390 (0.338 / 0.436) | 1 of 14 |
| `hisway:lineA4e` | 0.032 (0.001 / 0.160) | 15 of 15 | 0.043 (0.012 / 0.229) | 8 of 8 |

## §8.3: falls within 2 s by seed pair, against `hisway:bank20`

- seeds 1-2: `hisway:slip0` 0, `hisway:bank20` 0, `hisway:lineA3e` 0, `hisway:lineA4e` 4 (STOP: 3 or more over the control)
- seeds 3-4: `hisway:slip0` 0, `hisway:bank20` 0, `hisway:lineA3e` 1, `hisway:lineA4e` 3 (STOP: 3 or more over the control)

## The gate (§3): A.1-A.5 on each line arm

- `hisway:lineA3e`:
  - A.1 on the face at 4 / 6 / 8 s: 13 / 13 / 13 (13 / 12 / 11 needed): met
  - A.2 ground speed p50 at 4 / 6 / 8 s: 10.09 / 10.15 / 9.64 m/s (9.0 / 9.0 / 8.5 needed): met
  - A.3 ahead of the crest p50 at 2 / 3 / 4 / 6 / 8 s: 4.38 / 5.01 / 5.11 / 4.85 / 5.20 m (2-6 needed): met
  - A.4 crest falls: 0 of 15 (at most 1): met
  - A.5 falls within 2 s: 1 against `hisway:bank20`'s 0: MISSED
  - all five: FAIL
- `hisway:lineA4e`:
  - A.1 on the face at 4 / 6 / 8 s: 1 / 1 / 1 (13 / 12 / 11 needed): MISSED
  - A.2 ground speed p50 at 4 / 6 / 8 s: 9.80 / 9.16 / 8.18 m/s (9.0 / 9.0 / 8.5 needed): MISSED
  - A.3 ahead of the crest p50 at 2 / 3 / 4 / 6 / 8 s: 4.59 / 4.33 / 4.51 / 4.58 / 4.18 m (2-6 needed): met
  - A.4 crest falls: 0 of 15 (at most 1): met
  - A.5 falls within 2 s: 7 against `hisway:bank20`'s 0: MISSED
  - all five: FAIL
