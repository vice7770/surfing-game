# 3.9q phase 8 (b): the energy balance frame by frame (`tools/p8energy.py`)

Seeds 1,2,3,4,5,6,7,8, Big, A0, 8 s. Frames in breaking water, counted apart: hisway 267 of 12694, hisway:place 134 of 2344.

Unbroken water only (p50 per cell, m/s^2 unless said):

| script | ahead of the crest, m | track, deg | frames, rides | speed through the water (3D) | measured, the change of the speed through the water | predicted: rise - climb - D | rise g w/v | climb g vb_y/v | D | measured - predicted | slip, deg | vb_y m/s |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| hisway | 2-4 | 0-15 | 449, 17 | 7.5 | 3.64 | 2.58 | 2.92 | -0.99 | 1.30 | 1.32 | 0.5 | -0.76 |
| hisway | 4-6 | 0-15 | 871, 29 | 9.5 | 3.47 | 2.13 | 2.17 | -1.23 | 1.29 | 1.40 | 0.2 | -1.17 |
| hisway | 6-9 | 0-15 | 1508, 35 | 10.7 | 0.92 | -0.14 | 1.04 | -0.66 | 1.77 | 1.08 | 0.1 | -0.72 |
| hisway | 6-9 | 15-30 | 34, 2 | 3.4 | -3.99 | -3.20 | 0.90 | 0.25 | 3.77 | -0.76 | 2.8 | 0.08 |
| hisway | 9- | 0-15 | 7790, 36 | 8.5 | -1.79 | -1.79 | -0.01 | 0.01 | 1.73 | 0.07 | 0.1 | 0.00 |
| hisway | 9- | 15-30 | 1208, 16 | 6.9 | -1.93 | -1.86 | -0.08 | 0.03 | 1.75 | -0.01 | 0.1 | 0.02 |
| hisway | 9- | 30-45 | 411, 7 | 5.4 | -1.95 | -1.99 | -0.13 | -0.03 | 1.98 | -0.00 | 0.2 | -0.02 |
| hisway | 9- | 45-90 | 71, 1 | 4.9 | -1.88 | -2.01 | -0.14 | -0.15 | 2.01 | 0.13 | 0.5 | -0.07 |
| hisway:place | 2-4 | 0-15 | 478, 13 | 6.6 | 2.73 | 2.15 | 2.97 | -0.67 | 1.62 | 0.78 | 2.2 | -0.46 |
| hisway:place | 2-4 | 15-30 | 350, 17 | 7.5 | 4.25 | 2.43 | 3.07 | -0.65 | 1.18 | 1.96 | 3.5 | -0.49 |
| hisway:place | 2-4 | 30-45 | 89, 8 | 7.1 | 4.27 | 2.24 | 3.17 | -0.25 | 1.12 | 2.06 | 1.8 | -0.18 |
| hisway:place | 2-4 | 45-90 | 33, 1 | 4.9 | -0.52 | 0.80 | 4.23 | 1.72 | 1.78 | -1.25 | 2.3 | 0.86 |
| hisway:place | 4-6 | 0-15 | 128, 5 | 9.3 | 2.63 | 1.84 | 2.14 | -1.13 | 1.39 | 0.75 | 2.6 | -1.02 |
| hisway:place | 4-6 | 15-30 | 91, 6 | 9.4 | 0.72 | 0.97 | 2.23 | -1.01 | 1.81 | 0.97 | 2.3 | -0.99 |
| hisway:place | 4-6 | 30-45 | 69, 3 | 7.6 | -0.36 | 0.24 | 1.37 | 0.10 | 1.46 | 0.53 | 1.1 | 0.08 |
| hisway:place | 4-6 | 45-90 | 34, 2 | 4.7 | -1.40 | 0.19 | 4.84 | 2.97 | 2.06 | -0.60 | 0.7 | 1.33 |
| hisway:place | 6-9 | 0-15 | 106, 4 | 9.6 | 0.77 | -0.13 | 1.04 | -0.53 | 1.83 | 0.77 | 2.5 | -0.50 |
| hisway:place | 6-9 | 15-30 | 154, 5 | 9.4 | -0.41 | -0.71 | 0.77 | -0.38 | 2.03 | 0.56 | 2.2 | -0.37 |
| hisway:place | 6-9 | 30-45 | 67, 3 | 6.8 | -1.66 | -1.19 | 0.50 | 0.09 | 1.90 | 0.13 | 1.6 | 0.06 |
| hisway:place | 6-9 | 45-90 | 72, 2 | 6.4 | -1.48 | -1.38 | 1.08 | 0.49 | 2.07 | 0.03 | 3.8 | 0.28 |
| hisway:place | 9- | 15-30 | 36, 3 | 11.4 | 0.04 | -1.13 | 0.46 | -0.21 | 1.84 | 1.08 | 1.1 | -0.24 |
| hisway:place | 9- | 30-45 | 70, 3 | 10.4 | -2.07 | -1.78 | 0.32 | 0.03 | 2.22 | -0.00 | 2.4 | 0.03 |
| hisway:place | 9- | 45-90 | 78, 3 | 9.4 | -2.30 | -2.98 | 0.32 | 0.10 | 3.02 | 0.03 | 5.3 | 0.08 |

- unbroken face frames (share 0.2 or more): 4938; measured - predicted p50 0.72 (p25 -0.22, p75 2.00); correlation of measured and predicted 0.669
- unbroken frames 9 m or more ahead of the crest: 9707; measured - predicted p50 0.04
- hisway:place in breaking water: 134 frames, 4 rides; D p50 5.25; the water's flow along the wave's travel p50 5.67 m/s; measured d|rel|/dt p50 0.93

Means (they add), unbroken water: script, ahead of the crest, track: frames, speed, measured, predicted, rise, g vb_y / v, D, residual

```
hisway 2 4 0 15 449 7.40 4.11 2.51 2.91 -0.95 1.34 1.60
hisway 4 6 0 15 871 9.39 3.58 2.09 2.17 -1.19 1.27 1.50
hisway 6 9 0 15 1508 10.37 0.97 -0.09 1.10 -0.62 1.80 1.06
hisway 6 9 15 30 34 3.33 -3.65 -2.22 1.36 0.40 3.18 -1.43
hisway:place 2 4 0 15 478 6.53 3.21 2.07 3.06 -0.68 1.67 1.14
hisway:place 2 4 15 30 350 7.35 4.77 2.34 3.08 -0.60 1.34 2.43
hisway:place 2 4 30 45 89 6.88 4.81 2.05 3.13 -0.11 1.19 2.76
hisway:place 2 4 45 90 33 4.94 -0.25 0.77 4.19 1.68 1.74 -1.03
hisway:place 4 6 0 15 128 9.11 2.71 1.75 2.11 -1.14 1.50 0.97
hisway:place 4 6 15 30 91 8.53 2.03 0.55 1.79 -0.59 1.83 1.48
hisway:place 4 6 30 45 69 7.68 1.35 0.17 1.59 0.02 1.41 1.18
hisway:place 4 6 45 90 34 5.51 -0.48 -0.30 4.49 2.46 2.33 -0.18
hisway:place 6 9 0 15 106 8.64 -0.14 -0.89 0.95 -0.42 2.26 0.75
hisway:place 6 9 15 30 154 9.10 -0.60 -0.94 0.86 -0.36 2.17 0.34
hisway:place 6 9 30 45 67 7.30 -1.52 -1.36 0.77 0.09 2.05 -0.16
hisway:place 6 9 45 90 72 6.15 -1.86 -1.54 1.40 0.71 2.23 -0.32
```

trace 8 4
```
breaking 1 flow along 2.59 t 0.50 aoc 4.6 ff 0.60 sp 8.29 meas -4.47 pred 2.19 rise 2.85 gvby/v -0.55 D 1.21 track 29 nose 42 slip 4.5 vby -0.47 w 2.41
breaking 1 flow along 3.14 t 0.60 aoc 4.7 ff 0.59 sp 8.03 meas -3.94 pred 1.92 rise 2.96 gvby/v -0.51 D 1.55 track 31 nose 39 slip 3.9 vby -0.42 w 2.42
breaking 1 flow along 3.81 t 0.70 aoc 4.9 ff 0.58 sp 7.48 meas -0.92 pred 2.06 rise 3.16 gvby/v -0.69 D 1.80 track 29 nose 36 slip 6.1 vby -0.52 w 2.41
breaking 1 flow along 4.31 t 0.80 aoc 5.0 ff 0.56 sp 7.26 meas -3.34 pred 1.92 rise 3.23 gvby/v -0.88 D 2.20 track 28 nose 35 slip 7.9 vby -0.65 w 2.39
breaking 1 flow along 4.85 t 0.90 aoc 5.2 ff 0.54 sp 7.22 meas -2.37 pred 0.87 rise 3.20 gvby/v -1.07 D 3.40 track 25 nose 35 slip 8.5 vby -0.78 w 2.36
breaking 1 flow along 5.59 t 1.00 aoc 5.5 ff 0.52 sp 6.61 meas 0.68 pred -1.06 rise 3.43 gvby/v -1.02 D 5.51 track 30 nose 38 slip 17.8 vby -0.69 w 2.31
breaking 1 flow along 6.05 t 1.10 aoc 5.6 ff 0.50 sp 6.39 meas -11.96 pred -1.47 rise 3.51 gvby/v -0.84 D 5.82 track 34 nose 46 slip 21.9 vby -0.55 w 2.29
breaking 1 flow along 6.87 t 1.20 aoc 5.7 ff 0.49 sp 5.92 meas -2.64 pred -2.36 rise 3.73 gvby/v -0.58 D 6.67 track 31 nose 52 slip 22.3 vby -0.35 w 2.25
breaking 1 flow along 7.34 t 1.30 aoc 5.8 ff 0.49 sp 5.53 meas 7.29 pred -2.71 rise 3.88 gvby/v -0.35 D 6.94 track 33 nose 57 slip 26.2 vby -0.20 w 2.19
breaking 1 flow along 7.04 t 1.40 aoc 5.9 ff 0.48 sp 5.87 meas -8.11 pred -2.57 rise 3.57 gvby/v -0.16 D 6.31 track 35 nose 63 slip 18.4 vby -0.10 w 2.14
breaking 1 flow along 7.30 t 1.50 aoc 6.0 ff 0.47 sp 5.57 meas 2.36 pred -1.58 rise 3.70 gvby/v -0.33 D 5.61 track 30 nose 64 slip 14.8 vby -0.19 w 2.10
```
