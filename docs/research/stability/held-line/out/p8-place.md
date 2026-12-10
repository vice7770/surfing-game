# 3.9q phase 8 (b): the placed trim beside his way (amendment P; `tools/placeread.py`)

Seeds 1,2,3,4,5,6,7,8, Big, A0, 8 s. The placed start is not natural (amendment P.6): the board is turned onto the line in one step and the rider re-mounted plumb, so the balance restarts.

## The dose (P.3)

- placed rides: 40 (his way on the same waves: 40); placed: 40; cos k clamped: 6
- D1 (nose within 3 deg of the keep-pace heading at tS 0): 40 of 40; |nose - k| p50 0.02 (0.01-0.03) deg; |track - acos(cs/|vG|)| 0.04 (0.02-0.07) deg
- the keep-pace heading at the stand k: 39.7 (26.2-47.9) deg; the speed through the water placed: 5.82 (4.68-6.61) m/s; the face share before: 0.78 (0.70-0.85); ahead of the crest before: 3.0 (2.3-3.5) m
- standing at tS 2: 10; D2 (0.35-0.65 at tS 1 and 2): 1; on the line (D1 and D2): 1 of 10; dose NOT delivered (at least half needed)
  - the controller's shift at tS 0: +15 0, 0 40, -15 0
  - the controller's shift at tS 0.5: +15 0, 0 8, -15 32
  - the controller's shift at tS 1: +15 0, 0 10, -15 21
  - the controller's shift at tS 2: +15 3, 0 4, -15 3
  - the controller's shift at tS 3: +15 4, 0 0, -15 1

## The lines (amendment O, P.4)

| script | rides | balance falls by 8 s | O1 at >= 6 m/s | O2 stalls | other causes | first drop under 6: dropped / fell first / stood 8 s without / never at 6 | O3 time to it, s | vW at tS 3, m/s (n) | at tS 5 | at tS 8 |
|---|---|---|---|---|---|---|---|---|---|---|
| hisway | 40 | 33 | 0 | 33 | 1 | 36 / 0 / 0 / 4 | 4.98 (4.80-5.49) | 9.58 (8.79-10.39) (36) | 6.03 (5.60-6.95) (35) | 2.61 (1.72-3.83) (6) |
| hisway:place | 40 | 35 | 28 | 7 | 4 | 7 / 24 / 0 / 9 | 1.02 (0.94-3.25) | 9.29 (9.25-11.20) (5) | 5.30 (5.15-5.46) (2) | 4.36 (4.36-4.36) (1) |
| hisway:place, on the line | 1 | 1 | 0 | 1 | 0 | 1 / 0 / 0 / 0 | 0.97 (0.97-0.97) | - (0) | - (0) | - (0) |
| hisway, the same waves as the on-the-line rides | 1 | 1 | 0 | 1 | 0 | 1 / 0 / 0 / 0 | 5.48 (5.48-5.48) | 7.24 (7.24-7.24) (1) | 6.59 (6.59-6.59) (1) | - (0) |

- O3 paired (placed - his way, both drop): p50 -4.12 (-4.22--0.02) s, n 7; on the line: -4.52 (-4.52--4.52) s, n 1
- placed: at 6 m/s or more at tS 5: 0 of 40 (2 standing); at 8 or more: 0
- on the line: at 6 m/s or more at tS 5: 0 of 1 (0 standing); at 8 or more: 0

## Over time (p50 over the rides standing then; angles from the wave's travel, unsigned)

| script | tS | standing | vW, m/s | face share | ahead of the crest, m | nose, deg | track, deg | keep-pace track acos(cs/vG), deg | keep-pace heading, deg |
|---|---|---|---|---|---|---|---|---|---|
| hisway | 0 | 40 | 5.82 | 0.78 | 3.0 | 3 | 3 | 33 | 40 |
| hisway | 0.5 | 40 | 7.04 | 0.65 | 4.0 | 2 | 2 | 42 | 48 |
| hisway | 1 | 39 | 8.97 | 0.45 | 5.5 | 2 | 2 | 51 | 54 |
| hisway | 1.5 | 38 | 10.46 | 0.21 | 7.5 | 2 | 2 | 52 | 53 |
| hisway | 2 | 36 | 10.73 | 0.06 | 9.7 | 2 | 2 | 51 | 51 |
| hisway | 3 | 36 | 9.58 | 0.01 | 12.9 | 4 | 2 | 44 | 43 |
| hisway | 4 | 36 | 8.01 | 0.03 | 14.8 | 6 | 7 | 31 | 30 |
| hisway | 5 | 35 | 6.03 | 0.03 | 14.7 | 8 | 8 | 0 | 0 |
| hisway | 6 | 30 | 4.41 | 0.01 | 13.2 | 10 | 11 | 0 | 0 |
| hisway | 8 | 6 | 2.61 | 0.05 | 8.8 | 11 | 22 | 0 | 0 |
| hisway:place | 0 | 40 | 5.82 | 0.78 | 3.0 | 40 | 27 | 27 | 40 |
| hisway:place | 0.5 | 40 | 5.72 | 0.77 | 3.0 | 43 | 27 | 27 | 37 |
| hisway:place | 1 | 32 | 7.03 | 0.73 | 3.7 | 23 | 18 | 43 | 50 |
| hisway:place | 1.5 | 20 | 7.62 | 0.58 | 4.3 | 13 | 7 | 44 | 50 |
| hisway:place | 2 | 10 | 7.76 | 0.43 | 5.9 | 14 | 12 | 42 | 52 |
| hisway:place | 3 | 5 | 9.29 | 0.08 | 9.0 | 30 | 26 | 49 | 49 |
| hisway:place | 4 | 3 | 7.47 | 0.12 | 9.1 | 79 | 76 | 42 | 39 |
| hisway:place | 5 | 2 | 5.30 | 0.27 | 6.9 | 85 | 74 | 5 | 19 |
| hisway:place | 6 | 2 | 5.12 | 0.58 | 4.4 | 43 | 29 | 1 | 18 |
| hisway:place | 8 | 1 | 4.36 | 0.98 | 0.9 | 26 | 19 | 22 | 32 |
| place, on the line | 0 | 1 | 7.20 | 0.57 | 4.7 | 46 | 36 | 36 | 46 |
| place, on the line | 0.5 | 1 | 7.78 | 0.60 | 4.6 | 42 | 29 | 42 | 52 |
| place, on the line | 1 | 1 | 5.89 | 0.52 | 5.5 | 38 | 30 | 45 | 73 |
| place, on the line | 1.5 | 1 | 5.08 | 0.47 | 6.0 | 64 | 30 | 42 | 92 |
| place, on the line | 2 | 1 | 2.40 | 0.44 | 6.5 | 43 | 17 | 26 | 87 |
| place, on the line | 3 | 0 | - | - | - | - | - | - | - |
| place, on the line | 4 | 0 | - | - | - | - | - | - | - |
| place, on the line | 5 | 0 | - | - | - | - | - | - | - |
| place, on the line | 6 | 0 | - | - | - | - | - | - | - |
| place, on the line | 8 | 0 | - | - | - | - | - | - | - |

## The placed rides' falls in their first 2 s

- placed: 30 of 40 (his way: 4 of 40); causes ['balance', 'lost board']; at tS 1.32 (0.99-1.58) s; speed 8.24 (7.13-8.87) m/s; lean rate toward the fall 0.25 s before 40 (-116-117) deg/s
  - balance at tS 0.53, 8.38 m/s, lean rate 110 deg/s, k 52.0 deg, face before 0.69; stick toward the open side over the last 0.5 s: mean -0.62, largest -1.00; shifts in the last 1 s [-15, 0]; inside
  - balance at tS 0.53, 7.20 m/s, lean rate 119 deg/s, k 48.6 deg, face before 0.70; stick toward the open side over the last 0.5 s: mean -0.58, largest -1.00; shifts in the last 1 s [-15, 0]; inside
  - balance at tS 0.62, 6.96 m/s, lean rate 152 deg/s, k 45.4 deg, face before 0.77; stick toward the open side over the last 0.5 s: mean -0.57, largest -1.00; shifts in the last 1 s [-15, 0]; inside
  - balance at tS 0.63, 7.11 m/s, lean rate 174 deg/s, k 49.1 deg, face before 0.71; stick toward the open side over the last 0.5 s: mean -0.64, largest -1.00; shifts in the last 1 s [-15, 0]; inside
  - balance at tS 0.65, 6.71 m/s, lean rate 85 deg/s, k 41.9 deg, face before 0.76; stick toward the open side over the last 0.5 s: mean -0.67, largest -1.00; shifts in the last 1 s [-15, 0]; inside
  - balance at tS 0.75, 8.06 m/s, lean rate 99 deg/s, k 52.4 deg, face before 0.69; stick toward the open side over the last 0.5 s: mean -0.57, largest -1.00; shifts in the last 1 s [-15, 0]; inside
  - balance at tS 0.83, 1.29 m/s, lean rate 61 deg/s, k 0.0 deg, face before 1.00; stick toward the open side over the last 0.5 s: mean -0.46, largest -0.71; shifts in the last 1 s [-15, 0]; outside
  - balance at tS 0.98, 8.48 m/s, lean rate -131 deg/s, k 51.9 deg, face before 0.57; stick toward the open side over the last 0.5 s: mean 0.34, largest 1.00; shifts in the last 1 s [0]; inside
  - balance at tS 1.00, 6.68 m/s, lean rate -128 deg/s, k 51.3 deg, face before 0.56; stick toward the open side over the last 0.5 s: mean 0.34, largest 1.00; shifts in the last 1 s [0]; inside
  - balance at tS 1.03, 9.18 m/s, lean rate -136 deg/s, k 48.9 deg, face before 0.53; stick toward the open side over the last 0.5 s: mean 0.50, largest 1.00; shifts in the last 1 s [0]; inside
  - balance at tS 1.25, 8.92 m/s, lean rate -84 deg/s, k 44.8 deg, face before 0.71; stick toward the open side over the last 0.5 s: mean 1.00, largest 1.00; shifts in the last 1 s [-15, 0]; inside
  - balance at tS 1.27, 8.32 m/s, lean rate -166 deg/s, k 38.8 deg, face before 0.77; stick toward the open side over the last 0.5 s: mean 0.88, largest 1.00; shifts in the last 1 s [-15, 0]; inside
  - lost board at tS 1.28, 6.71 m/s, lean rate 310 deg/s, k 39.6 deg, face before 0.73; stick toward the open side over the last 0.5 s: mean 0.57, largest 1.00; shifts in the last 1 s [-15, 0]; outside
  - balance at tS 1.30, 8.41 m/s, lean rate -136 deg/s, k 47.9 deg, face before 0.60; stick toward the open side over the last 0.5 s: mean 0.81, largest 1.00; shifts in the last 1 s [0]; inside
  - balance at tS 1.32, 7.37 m/s, lean rate -127 deg/s, k 36.6 deg, face before 0.79; stick toward the open side over the last 0.5 s: mean 0.47, largest 0.98; shifts in the last 1 s [-15]; inside
  - balance at tS 1.32, 8.46 m/s, lean rate -158 deg/s, k 48.1 deg, face before 0.65; stick toward the open side over the last 0.5 s: mean 0.76, largest 1.00; shifts in the last 1 s [0]; inside
  - balance at tS 1.40, 8.88 m/s, lean rate 154 deg/s, k 34.2 deg, face before 0.78; stick toward the open side over the last 0.5 s: mean 0.93, largest 1.00; shifts in the last 1 s [-15, 0]; inside
  - balance at tS 1.42, 7.29 m/s, lean rate 19 deg/s, k 43.5 deg, face before 0.84; stick toward the open side over the last 0.5 s: mean 0.83, largest 1.00; shifts in the last 1 s [-15, 0]; inside
  - balance at tS 1.42, 9.11 m/s, lean rate 155 deg/s, k 41.4 deg, face before 0.71; stick toward the open side over the last 0.5 s: mean 1.00, largest 1.00; shifts in the last 1 s [-15, 0, 15]; inside
  - balance at tS 1.43, 8.29 m/s, lean rate -8 deg/s, k 34.2 deg, face before 0.85; stick toward the open side over the last 0.5 s: mean 0.81, largest 1.00; shifts in the last 1 s [-15, 0]; inside
  - balance at tS 1.57, 7.55 m/s, lean rate -19 deg/s, k 42.8 deg, face before 0.78; stick toward the open side over the last 0.5 s: mean 0.56, largest 1.00; shifts in the last 1 s [-15]; inside
  - balance at tS 1.57, 9.20 m/s, lean rate -37 deg/s, k 0.0 deg, face before 0.88; stick toward the open side over the last 0.5 s: mean 1.00, largest 1.00; shifts in the last 1 s [-15, 0]; inside
  - balance at tS 1.58, 8.86 m/s, lean rate -9 deg/s, k 30.0 deg, face before 0.87; stick toward the open side over the last 0.5 s: mean 0.95, largest 1.00; shifts in the last 1 s [-15, 0]; inside
  - balance at tS 1.62, 9.99 m/s, lean rate -186 deg/s, k 55.5 deg, face before 0.58; stick toward the open side over the last 0.5 s: mean 0.69, largest 1.00; shifts in the last 1 s [0]; outside
  - balance at tS 1.75, 2.46 m/s, lean rate 108 deg/s, k 0.0 deg, face before 0.95; stick toward the open side over the last 0.5 s: mean -0.98, largest -1.00; shifts in the last 1 s [-15]; outside
  - balance at tS 1.80, 9.50 m/s, lean rate 80 deg/s, k 40.2 deg, face before 0.75; stick toward the open side over the last 0.5 s: mean 1.00, largest 1.00; shifts in the last 1 s [0, 15]; inside
  - balance at tS 1.85, 8.18 m/s, lean rate -50 deg/s, k 14.7 deg, face before 0.86; stick toward the open side over the last 0.5 s: mean 1.00, largest 1.00; shifts in the last 1 s [-15, 0]; inside
  - lost board at tS 1.87, 7.46 m/s, lean rate 422 deg/s, k 34.8 deg, face before 0.81; stick toward the open side over the last 0.5 s: mean 1.00, largest 1.00; shifts in the last 1 s [-15, 0]; inside
  - lost board at tS 1.90, 9.74 m/s, lean rate 249 deg/s, k 33.9 deg, face before 0.81; stick toward the open side over the last 0.5 s: mean 1.00, largest 1.00; shifts in the last 1 s [-15, 0, 15]; inside
  - balance at tS 1.93, 6.90 m/s, lean rate 100 deg/s, k 36.0 deg, face before 0.81; stick toward the open side over the last 0.5 s: mean 0.68, largest 1.00; shifts in the last 1 s [-15, 0]; inside
- in the last 0.5 s the stick turned toward the open side (mean > 0.1) on 22 of 30, down the face (mean < -0.1) on 8; sides: inside 26, outside 4, upright 0

## The face's rise, the drag and the implied trim (both scripts, standing `b` rows from tS 0.5 s, valid frame) [M rows, I the trim]

The drag D: the water's forces on board and rider along the through-water velocity (vb - w), over the total mass. The implied trim: v = g w / D(v), the board staying at the band while the water under it rises at w (the energy balance in the water's frame, its acceleration left out [I]).

D by the speed through the water, all bands: 3.5: 3.28, 4.5: 2.19, 5.5: 1.97, 6.5: 1.74, 7.5: 1.62, 8.5: 1.58, 9.5: 1.61, 10.5: 1.73, 11.5: 1.92, 12.5: 2.10 m/s^2

| face band | frames (rides) | rise w, m/s p50 (p25-p75) | w p90 | speed through the water p50 | D at its speeds p50, m/s^2 | the band's own D curve | implied trim at w p50 / p75 / p90, m/s | crest speed c p50 | surface slope p50, deg | w / (c tan beta) p50 |
|---|---|---|---|---|---|---|---|---|---|---|
| 0.2-0.4 | 2274 | 0.98 (0.17-1.66) | 2.01 | 9.21 | 1.67 | 3.5: 3.07, 4.5: 2.35, 5.5: 2.07, 6.5: 1.70, 7.5: 1.65, 8.5: 1.60, 9.5: 1.53, 10.5: 1.55, 11.5: 1.69 | 3.1 / 10.5 / 11.7 | 6.71 | 9.0 | 0.95 |
| 0.4-0.6 | 1489 | 2.25 (1.88-2.47) | 2.59 | 8.99 | 1.36 | 4.5: 2.77, 5.5: 4.81, 6.5: 1.69, 7.5: 1.57, 8.5: 1.21, 9.5: 1.35, 10.5: 1.29 | over 14 / over 14 / over 14 | 6.75 | 18.9 | 0.98 |
| 0.6-0.8 | 1648 | 2.27 (1.93-2.46) | 2.61 | 7.57 | 1.42 | 3.5: 5.40, 4.5: 2.32, 5.5: 1.60, 6.5: 1.46, 7.5: 1.38, 8.5: 1.26, 9.5: 1.33 | over 14 / over 14 / over 14 | 6.80 | 18.6 | 0.98 |
| 0.8-1.0 | 1084 | 1.24 (0.69-1.94) | 2.21 | 4.79 | 2.19 | 3.5: 2.75, 4.5: 2.25, 5.5: 1.94, 6.5: 1.52, 7.5: 1.30 | 9.4 / over 14 / over 14 | 6.71 | 9.9 | 1.00 |

- a trim at 6 m/s needs D(6) 1.86 m/s^2, so a rise of 1.13 m/s; with the crest at 6.68 m/s (p50) that is a face slope of 9.6 deg (w = c tan beta)

- a trim at 8 m/s needs D(8) 1.60 m/s^2, so a rise of 1.31 m/s; with the crest at 6.68 m/s (p50) that is a face slope of 11.1 deg (w = c tan beta)

- hisway: frames by band 0.2-0.4: 1979, 0.4-0.6: 801, 0.6-0.8: 555, 0.8-1.0: 309; under 0.2: 10116
- hisway:place: frames by band 0.2-0.4: 295, 0.4-0.6: 688, 0.6-0.8: 1093, 0.8-1.0: 775; under 0.2: 482

**The rise by band and by time since the stand** (w p50 m/s; slope p50 deg; crest speed p50 m/s; frames):

| face band | tS 0.5-1.5 | 1.5-3 | 3-5 | 5-8 |
|---|---|---|---|---|
| 0.2-0.4 | 1.74; 15.0; 6.74; 667 | 1.06; 9.2; 6.69; 633 | -0.03; 5.1; 6.92; 581 | 0.33; 3.6; 6.67; 393 |
| 0.4-0.6 | 2.35; 19.4; 6.77; 1017 | 1.85; 15.9; 6.79; 365 | 0.88; 11.0; 6.28; 70 | 0.61; 6.0; 6.32; 37 |
| 0.6-0.8 | 2.28; 18.7; 6.79; 1415 | 1.80; 14.4; 6.98; 204 | (2) | 2.22; 18.4; 6.65; 27 |
| 0.8-1.0 | 1.49; 12.3; 6.72; 688 | 0.43; 5.3; 6.57; 265 | (0) | 1.17; 9.3; 6.82; 131 |

**On the face (0.2 or more): the measured speed change by band and track** (dvW/dt p50 m/s^2, at vW p50, w p50; frames; none within 0.5 s of a fall), and the implied trim at that w:

| face band | track 0-15 deg | 15-30 | 30-45 | 45-60 | 60+ |
|---|---|---|---|---|---|
| 0.2-0.4 | 0.75 at 9.3 m/s, w 1.01; 1831; trim 4.5 | -1.26 at 8.2 m/s, w 0.92; 131; trim 2.8 | 0.02 at 5.4 m/s, w 1.15; 21; trim 6.5 | -1.07 at 5.3 m/s, w 0.98; 16; trim 2.9 | -3.03 at 5.3 m/s, w 1.82; 25; trim 10.4 |
| 0.4-0.6 | 3.26 at 8.5 m/s, w 2.09; 883; trim 11.1 | -0.25 at 8.7 m/s, w 2.40; 66; trim 11.9 | 2.68 at 7.3 m/s, w 2.30; 86; trim 11.6 | -1.44 at 8.5 m/s, w 2.48; 15; trim 12.1 | -2.56 at 4.6 m/s, w 2.34; 12; trim 11.7 |
| 0.6-0.8 | 2.76 at 6.9 m/s, w 2.22; 831; trim 11.4 | 3.03 at 7.0 m/s, w 2.32; 321; trim 11.7 | 0.72 at 7.3 m/s, w 1.20; 88; trim 7.0 | -0.53 at 4.8 m/s, w 2.22; 27; trim 11.4 | (0) |
| 0.8-1.0 | 1.20 at 4.3 m/s, w 1.47; 655; trim 9.0 | 1.27 at 5.3 m/s, w 2.05; 138; trim 11.0 | 0.33 at 4.9 m/s, w 1.46; 109; trim 9.0 | -0.51 at 4.7 m/s, w 1.99; 12; trim 10.8 | (0) |

**By the distance ahead of the crest** (w p50 m/s; slope p50 deg; face share p50; face height p50 m; D p50 m/s^2; implied trim at w p50, m/s; frames):

| ahead of the crest, m | tS 0.5-1.5 | 1.5-3 | 3-5 | 5-8 | all |
|---|---|---|---|---|---|
| 0-2 | 0.95; 7.4; 0.97; 2.22; 2.80; 2.8; 267 | 0.42; 3.8; 1.00; 2.31; 2.57; under 2; 101 | (0) | 1.02; 8.3; 0.97; 2.62; 2.02; 4.6; 105 | 0.93; 7.1; 0.98; 2.26; 2.58; 2.8; 473 |
| 2-4 | 2.24; 19.2; 0.74; 2.44; 1.39; 11.5; 1522 | 2.14; 18.5; 0.73; 2.15; 1.52; 11.2; 163 | (2) | 2.02; 17.0; 0.81; 2.51; 1.81; 10.9; 47 | 2.23; 19.0; 0.74; 2.40; 1.44; 11.5; 1734 |
| 4-6 | 2.28; 18.4; 0.52; 2.56; 1.34; 11.6; 1397 | 1.93; 16.7; 0.48; 2.31; 1.37; 10.7; 404 | 2.58; 20.1; 0.47; 2.49; 2.29; 12.3; 41 | 1.85; 18.6; 0.34; 2.33; 2.01; 10.5; 67 | 2.19; 18.2; 0.51; 2.51; 1.37; 11.4; 1909 |
| 6-9 | 1.35; 11.5; 0.24; 2.55; 1.73; 8.4; 822 | 0.97; 8.5; 0.18; 2.43; 1.87; 2.9; 1019 | 0.79; 7.1; 0.17; 2.16; 2.40; 2.4; 192 | 0.84; 9.1; 0.11; 2.15; 2.83; 2.5; 220 | 1.08; 9.5; 0.20; 2.45; 1.87; 5.2; 2253 |
| 9-12 | 0.62; 5.1; 0.08; 2.59; 1.94; under 2; 141 | 0.23; 2.3; 0.03; 2.42; 1.82; under 2; 1448 | 0.28; 3.1; 0.06; 2.28; 1.80; under 2; 489 | 0.06; 0.9; 0.01; 2.16; 3.68; under 2; 812 | 0.18; 2.0; 0.03; 2.37; 1.94; under 2; 2890 |
| 12- | (0) | 0.02; 0.7; 0.01; 2.50; 1.74; under 2; 937 | -0.06; 1.2; 0.02; 2.37; 1.66; -; 3945 | -0.03; 1.0; 0.01; 2.25; 2.02; -; 2875 | -0.04; 1.0; 0.02; 2.34; 1.73; -; 7757 |

**The trim with 3.9g's correction** [I]: today's rise against the rise 0.5 and 0.7 m/s lower (3.9g measured today's upward flow 0.5-0.7 m/s too large at the stand); all times from tS 0.5, all bands' D curve:

| ahead of the crest, m | frames | w p50 (p25-p75), m/s | trim at w | at w - 0.5 | at w - 0.7 |
|---|---|---|---|---|---|
| 0-2 | 473 | 0.93 (0.62-1.08) | 2.8 | under 2 | under 2 |
| 2-4 | 1734 | 2.23 (1.98-2.45) | 11.5 | 10.1 | 9.3 |
| 4-6 | 1909 | 2.19 (1.83-2.44) | 11.4 | 9.9 | 9.1 |
| 6-9 | 2253 | 1.08 (0.71-1.47) | 5.2 | under 2 | under 2 |
| 9-12 | 2890 | 0.18 (0.05-0.39) | under 2 | - | - |

**The measured speed change by the distance ahead of the crest and the track** (dvW/dt p50 m/s^2 at vW p50; frames, rides; none within 0.5 s of a fall; from tS 0.5):

| script | ahead of the crest, m | track 0-15 deg | 15-30 | 30-45 | 45-60 | 60+ |
|---|---|---|---|---|---|---|
| hisway | 0-2 | -0.53 at 3.5; 85, 2 | (0) | (0) | (0) | (0) |
| hisway | 2-4 | 3.37 at 7.4; 485, 18 | (0) | (0) | (0) | (0) |
| hisway | 4-6 | 3.91 at 9.4; 928, 32 | (6) | (7) | (0) | (0) |
| hisway | 6-9 | 1.37 at 10.6; 1617, 36 | -3.72 at 2.8; 51, 5 | 0.24 at 1.7; 13, 4 | -2.72 at 1.5; 10, 4 | -3.71 at 1.1; 12, 3 |
| hisway | 9- | -1.78 at 8.4; 7881, 36 | -1.94 at 6.9; 1216, 17 | -1.95 at 5.4; 414, 8 | -1.88 at 5.0; 67, 2 | (7) |
| hisway:place | 0-2 | 0.06 at 3.5; 183, 3 | -0.77 at 4.8; 40, 1 | 0.12 at 5.0; 63, 1 | (0) | (0) |
| hisway:place | 2-4 | 2.59 at 6.6; 504, 14 | 3.62 at 7.5; 350, 17 | 3.96 at 7.1; 89, 8 | -0.63 at 4.9; 33, 1 | (0) |
| hisway:place | 4-6 | 3.30 at 9.1; 147, 6 | 0.46 at 7.4; 126, 8 | -0.15 at 7.6; 118, 5 | -0.76 at 5.0; 21, 2 | -2.27 at 4.7; 16, 1 |
| hisway:place | 6-9 | 0.99 at 9.6; 106, 4 | 0.06 at 9.4; 154, 5 | -1.42 at 6.7; 69, 4 | -1.01 at 6.6; 47, 1 | -3.53 at 5.8; 45, 3 |
| hisway:place | 9- | 0.84 at 9.5; 13, 2 | 0.17 at 11.4; 36, 3 | -2.06 at 10.4; 70, 3 | -1.47 at 9.8; 42, 3 | -4.66 at 8.5; 66, 2 |

**The wave's face at the tracked crest point (`pf`)**, p50 over the waves: tW 0: 2.51 m (40); tW 1: 2.49 m (39); tW 2: 2.39 m (37); tW 3: 2.36 m (36); tW 4: 2.29 m (36); tW 5: 2.24 m (35); tW 6: 2.18 m (30); tW 7: 2.18 m (14); tW 8: 2.06 m (7)

## The peel prints (on each ride's side)

| script | tS | prints | breaking found on the ride's side (to the edge) | within 50 m | distance to it p50, m | the other side: found / within 50 m | open shoulder's end (face under half) p50, m | the peel rate p50 (n), m/s | face height H0 p50, m |
|---|---|---|---|---|---|---|---|---|---|
| hisway | 0 | 40 | 2 | 1 | 176 | 1 / 1 | 166 (22) | - (0) | 2.52 |
| hisway | 1 | 39 | 3 | 1 | 66 | 1 / 1 | 132 (18) | 2.68 (3) | 2.49 |
| hisway | 2 | 36 | 2 | 0 | 229 | 5 / 3 | 92 (14) | -3.82 (2) | 2.40 |
| hisway | 3 | 36 | 6 | 3 | 122 | 6 / 4 | 100 (13) | 12.38 (4) | 2.37 |
| hisway:place | 0 | 40 | 1 | 1 | 15 | 2 / 1 | 76 (14) | - (0) | 2.52 |
| hisway:place | 1 | 31 | 1 | 1 | 20 | 2 / 0 | 72 (9) | 14.96 (1) | 2.46 |
| hisway:place | 2 | 10 | 0 | 0 | - | 2 / 0 | 64 (3) | - (0) | 2.32 |
| hisway:place | 3 | 5 | 1 | 1 | 1 | 2 / 1 | 59 (2) | - (0) | 2.35 |

**Per wave, the breaking along the crest (`pf`)**: total breaking length (m) and the nearest breaking each side of the tracked crest point, at tW 0 / 2 / 4 / 6 / 8 s.

| seed, wave | tW 0 | 2 | 4 | 6 | 8 | crest walk length (both sides), m |
|---|---|---|---|---|---|---|
| 1, 5 | 0 m; none / none | 0 m; none / none | 15 m; -35 / 64 | 47 m; 0 / 0 | - | 400 |
| 1, 6 | 0 m; none / none | 0 m; none / none | 0 m; none / none | - | - | 400 |
| 1, 8 | 0 m; none / none | 0 m; none / none | - | - | - | 400 |
| 1, 9 | 0 m; none / none | 0 m; none / none | 0 m; none / none | 0 m; none / none | - | 400 |
| 1, 11 | 0 m; none / none | 0 m; none / none | 0 m; none / none | 48 m; none / 237 | - | 400 |
| 1, 13 | 0 m; none / none | - | - | - | - | 400 |
| 2, 5 | 0 m; none / none | 8 m; none / 13 | 34 m; none / 1 | - | - | 400 |
| 2, 6 | 0 m; none / none | 0 m; none / none | 0 m; none / none | 11 m; none / 17 | - | 400 |
| 2, 9 | 0 m; none / none | - | - | - | - | 400 |
| 2, 10 | 0 m; none / none | 0 m; none / none | 16 m; none / 63 | 36 m; none / 18 | - | 400 |
| 2, 12 | 0 m; none / none | 0 m; none / none | 0 m; none / none | 3 m; -52 / 62 | - | 400 |
| 2, 15 | 0 m; none / none | 0 m; none / none | 2 m; none / 64 | 21 m; none / 63 | - | 400 |
| 2, 16 | 0 m; none / none | 0 m; none / none | 0 m; none / none | 0 m; none / none | 65 m; 0 / 0 | 400 |
| 3, 3 | 8 m; none / 303 | 1 m; -13 / none | 67 m; none / 64 | 90 m; none / 1 | - | 400 |
| 3, 6 | 0 m; none / none | 0 m; none / none | 0 m; none / none | 0 m; none / none | 32 m; 0 / 0 | 400 |
| 3, 7 | 0 m; none / none | 0 m; none / none | 0 m; none / none | 0 m; none / none | - | 400 |
| 3, 9 | 0 m; none / none | 0 m; none / none | 0 m; none / none | 31 m; 0 / 0 | 83 m; 0 / 0 | 400 |
| 3, 10 | 0 m; none / none | 2 m; none / 51 | 4 m; none / 63 | 6 m; none / 63 | - | 400 |
| 3, 13 | 0 m; none / none | 14 m; none / 238 | 53 m; none / 210 | 6 m; none / 6 | 24 m; -5 / 2 | 400 |
| 4, 1 | 0 m; none / none | 0 m; none / none | 0 m; none / none | 0 m; none / none | 19 m; -4 / 10 | 400 |
| 4, 3 | 0 m; none / none | 0 m; none / none | 0 m; none / none | 2 m; none / 65 | - | 400 |
| 4, 8 | 0 m; none / none | 0 m; none / none | 0 m; none / none | 1 m; none / 43 | - | 400 |
| 4, 11 | 0 m; none / none | 0 m; none / none | 0 m; none / none | 15 m; none / 64 | - | 400 |
| 5, 9 | 0 m; none / none | 0 m; none / none | 0 m; none / none | 85 m; none / 190 | - | 400 |
| 5, 14 | 0 m; none / none | 0 m; none / none | 0 m; none / none | 0 m; none / none | - | 400 |
| 5, 15 | 0 m; none / none | 0 m; none / none | 1 m; none / 61 | - | - | 400 |
| 6, 2 | 0 m; none / none | 0 m; none / none | 0 m; none / none | 3 m; none / 1 | - | 400 |
| 6, 3 | 0 m; none / none | 0 m; none / none | 0 m; none / none | 33 m; 0 / 0 | - | 400 |
| 6, 4 | 3 m; -15 / 47 | - | - | - | - | 400 |
| 6, 7 | 0 m; none / none | 0 m; none / none | 21 m; 0 / 0 | 69 m; 0 / 0 | 92 m; 0 / 0 | 400 |
| 6, 13 | 0 m; none / none | 8 m; none / 226 | 46 m; 0 / 0 | - | - | 400 |
| 6, 14 | 0 m; none / none | 0 m; none / none | 0 m; none / none | 21 m; none / 221 | - | 400 |
| 6, 16 | 0 m; none / none | 0 m; none / none | 0 m; none / none | 0 m; none / none | - | 400 |
| 7, 1 | 0 m; none / none | 0 m; none / none | 0 m; none / none | 5 m; -8 / 16 | 35 m; -1 / 2 | 400 |
| 7, 10 | 0 m; none / none | 0 m; none / none | 13 m; -28 / 61 | 23 m; -48 / 12 | - | 400 |
| 8, 1 | 0 m; none / none | 0 m; none / none | 0 m; none / none | - | - | 400 |
| 8, 3 | 0 m; none / none | 0 m; none / none | 0 m; none / none | 0 m; none / none | - | 400 |
| 8, 4 | 0 m; none / none | 13 m; none / 64 | 37 m; none / 63 | 129 m; none / 5 | - | 400 |
| 8, 5 | 0 m; none / none | 1 m; -25 / none | 5 m; none / 62 | - | - | 400 |
| 8, 6 | 0 m; none / none | 0 m; none / none | 0 m; none / none | 2 m; none / 62 | - | 400 |
