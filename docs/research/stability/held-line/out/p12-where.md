## `hisway:band`: where the side loads act (post hoc)

Sliding steps: 1236. Side force signed so + pushes toward the side the board slides to; moment signed so + turns the nose toward it. Lever: m from the board's centre of mass (0.833 m from the tail), + forward.

| load | side force, pooled mean N | moment about the board's up, pooled mean N m | effective lever, pooled (m) | per-step lever p50 (p25 / p75), steps with abs(F) > 20 N |
|---|---|---|---|---|
| fins | -43.1 | 24.4 | -0.57 | -0.58 (-0.60 / -0.56), 942 |
| hull | -27.1 | 8.6 | -0.32 | -0.30 (-0.34 / -0.23), 704 |
| rails | -10.7 | 1.0 | -0.09 | -0.01 (-0.08 / 0.01), 212 |
| rest | -7.6 | 3.5 | -0.46 | -0.30 (-0.39 / -0.27), 104 |
| the water, all | -88.5 | 37.5 | -0.42 | -0.45 (-0.49 / -0.37), 1133 |
| the feet (the rider's contact: R_f and the board's side balance) | 113.2 | -26.3 | -0.23 | -0.22 (-0.24 / -0.19), 1152 |

- The water's moment about the board's up against the slip (every window step, 2571; OLS through the origin): 228 N m per rad of slip (R2 0.56), + turning the nose into the slide; speed through the water p50 7.4 m/s, so 178 N m/rad scaled by the square of the speed to 6.5 m/s.

- From the tail (the `p` rows, p50 over the same steps): the feet's normal-load centre 0.60 m (that is -0.23 m from the centre of mass); the hull's lift centre 0.66 m; the wetted span 0.00-1.04 m. The board's centre of mass is 0.833 m from the tail; the side fins -0.553 m and the centre fin -0.743 m from it.

## `hisway`: where the side loads act (post hoc)

Sliding steps: 89. Side force signed so + pushes toward the side the board slides to; moment signed so + turns the nose toward it. Lever: m from the board's centre of mass (0.833 m from the tail), + forward.

| load | side force, pooled mean N | moment about the board's up, pooled mean N m | effective lever, pooled (m) | per-step lever p50 (p25 / p75), steps with abs(F) > 20 N |
|---|---|---|---|---|
| fins | -4.9 | 2.7 | -0.55 | -0.64 (-0.65 / -0.63), 41 |
| hull | -23.9 | 3.0 | -0.13 | -0.13 (-0.25 / 0.06), 68 |
| rails | -4.6 | -0.3 | 0.06 | 0.44 (0.44 / 0.44), 1 |
| rest | -15.1 | 6.0 | -0.40 | -0.20 (-0.31 / -0.20), 74 |
| the water, all | -48.5 | 11.4 | -0.24 | -0.05 (-0.16 / 0.07), 88 |
| the feet (the rider's contact: R_f and the board's side balance) | 46.7 | -7.3 | -0.16 | -0.13 (-0.16 / -0.05), 85 |

- The water's moment about the board's up against the slip (every window step, 2969; OLS through the origin): 57 N m per rad of slip (R2 0.15), + turning the nose into the slide; speed through the water p50 9.0 m/s, so 30 N m/rad scaled by the square of the speed to 6.5 m/s.

- From the tail (the `p` rows, p50 over the same steps): the feet's normal-load centre 0.65 m (that is -0.18 m from the centre of mass); the hull's lift centre 0.69 m; the wetted span 0.00-1.19 m. The board's centre of mass is 0.833 m from the tail; the side fins -0.553 m and the centre fin -0.743 m from it.

