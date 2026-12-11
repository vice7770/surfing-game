# 3.9q phase 19: the lean asked, the body and the force lines (amendment AB.1; `tools/p19line.py`)

Big seeds 1, 2, 3, 4; U.7's rides; standing steps. Angles in deg, + toward the face (plane A, across the heading) or toward the top of the face (plane B, about the face's level axis). p50 (p10 / p90).

## `hisway:lean10` (`p20/RY`): 15 rides; the board's heading from straight down the face p50 over tS 0.5-3 s 27.4 deg; `rBank` within 0.1 deg of the ask on 1307 of 1307 steps over tS 0.5-3 s

| quantity | 0-0.5 s (n 418) | 0.5-1 s (n 302) | 1-2 s (n 517) | 2-3 s (n 488) | 0.5-3 s pooled (n 1307) |
|---|---|---|---|---|---|
| A: the lean asked (`ask`) | 7.7 (0.9 / 10.0) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) |
| A: the balance's target bank (`rBank`) | 7.1 (0.5 / 9.9) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) |
| A: its reference roll of the board (`rRoll`) | 7.7 (0.4 / 10.5) | 9.8 (9.3 / 11.5) | 9.5 (8.0 / 12.4) | 7.7 (6.4 / 8.3) | 9.2 (6.7 / 11.6) |
| A: its estimate of the bank (`pBank`) | 3.0 (0.0 / 9.7) | 5.3 (1.3 / 11.2) | 2.3 (-1.8 / 5.7) | 3.6 (2.2 / 5.2) | 3.5 (0.1 / 6.9) |
| A: the body's `bank` (the game's, sway left out) | 2.5 (0.1 / 5.7) | 4.2 (0.4 / 9.6) | 0.7 (-3.0 / 4.0) | 2.5 (1.0 / 4.4) | 2.1 (-1.2 / 5.5) |
| A: the leg line (centre of mass less the feet) from the vertical | 2.6 (0.1 / 5.8) | 4.3 (0.4 / 9.7) | 0.7 (-3.1 / 4.1) | 2.5 (1.1 / 4.4) | 2.1 (-1.2 / 5.5) |
| A: the rider's own force line (`cf`) | -2.8 (-7.1 / 2.0) | -4.4 (-7.5 / 0.6) | -4.7 (-9.1 / -0.8) | -0.6 (-2.9 / 1.6) | -2.8 (-7.3 / 1.1) |
| A: the system's force line | -2.9 (-8.4 / 1.3) | -4.3 (-7.4 / 0.5) | -4.7 (-9.0 / -0.6) | -0.6 (-2.9 / 1.6) | -2.8 (-7.3 / 1.1) |
| A: of which the path's speed-up | -1.1 (-1.9 / -0.6) | -1.8 (-2.8 / -1.2) | -1.0 (-1.9 / -0.2) | -0.1 (-0.5 / 0.0) | -0.8 (-2.1 / -0.0) |
| A: of which the turn (centripetal) | -1.8 (-7.0 / 2.0) | -2.6 (-5.2 / 2.2) | -3.8 (-7.5 / 0.7) | -0.6 (-2.6 / 1.8) | -2.1 (-5.9 / 1.7) |
| A: the leg line less the rider's force line | 5.8 (0.6 / 11.0) | 7.9 (5.3 / 11.4) | 5.6 (2.5 / 8.5) | 3.1 (2.7 / 4.4) | 4.9 (2.7 / 9.7) |
| A: the leg line less the system's force line | 5.8 (1.6 / 9.9) | 8.0 (5.4 / 11.8) | 5.5 (2.8 / 7.9) | 3.1 (2.7 / 4.4) | 4.9 (2.7 / 9.3) |
| A: the ask less the body's `bank` (the shortfall) | 3.4 (-0.5 / 8.8) | 5.8 (0.4 / 9.6) | 9.3 (6.0 / 13.0) | 7.5 (5.6 / 9.0) | 7.9 (4.5 / 11.2) |
| B: the leg line from the vertical | 6.0 (0.1 / 12.0) | -6.0 (-10.4 / -0.8) | -9.8 (-14.2 / -5.2) | -4.9 (-8.7 / -1.7) | -7.0 (-12.6 / -2.5) |
| B: the rider's own force line | -7.7 (-11.1 / -4.3) | -9.8 (-14.9 / -7.0) | -10.7 (-16.2 / -6.8) | 0.7 (-6.2 / 8.2) | -8.2 (-15.0 / 5.0) |
| B: the system's force line | -7.1 (-11.2 / -4.1) | -10.2 (-15.0 / -7.4) | -10.8 (-16.3 / -6.9) | 0.7 (-6.2 / 8.2) | -8.2 (-15.0 / 5.0) |
| B: of which the path's speed-up | -6.1 (-9.3 / -3.1) | -10.6 (-14.0 / -7.1) | -9.4 (-14.4 / -5.8) | 1.3 (-5.1 / 7.7) | -7.6 (-13.6 / 4.9) |
| B: of which the turn (centripetal) | -0.9 (-3.9 / 0.6) | -0.5 (-2.3 / 1.7) | -1.5 (-3.0 / 0.4) | -0.4 (-1.2 / 0.6) | -0.8 (-2.3 / 0.7) |
| B: the leg line less the rider's force line | 13.6 (6.5 / 20.6) | 4.5 (0.9 / 8.1) | 1.7 (-1.9 / 4.2) | -5.5 (-11.2 / -0.5) | 0.7 (-8.6 / 5.6) |
| B: the leg line less the system's force line | 13.7 (7.3 / 18.6) | 5.1 (1.9 / 7.9) | 1.7 (-1.4 / 3.9) | -5.6 (-11.2 / -0.5) | 1.0 (-8.7 / 5.7) |
| the system's acceleration along its path, m/s2 | 1.25 (0.52 / 1.89) | 1.67 (1.17 / 2.53) | 1.73 (1.08 / 2.48) | -0.28 (-1.51 / 0.98) | 1.34 (-1.02 / 2.32) |
| its centripetal part, m/s2 | 1.83 (0.55 / 3.83) | 2.50 (1.01 / 3.67) | 1.06 (0.56 / 2.28) | 0.76 (0.40 / 1.52) | 1.09 (0.48 / 2.87) |
| centre of mass across the deck less the feet, m (+ toward the face rail) | 0.017 (-0.074 / 0.092) | 0.039 (-0.005 / 0.100) | 0.033 (0.009 / 0.063) | 0.026 (0.021 / 0.032) | 0.028 (0.010 / 0.061) |
| centre of mass across the deck less the board's centre, m | 0.017 (-0.074 / 0.092) | 0.039 (-0.005 / 0.100) | 0.033 (0.009 / 0.063) | 0.026 (0.021 / 0.032) | 0.028 (0.010 / 0.061) |
| the rider's roll moment on the board, N m (+ toward the top of the face) | 40 (16 / 68) | 57 (37 / 83) | 39 (22 / 62) | 22 (19 / 30) | 34 (20 / 68) |
| its lever, the moment over the contact force, m | 0.054 (0.023 / 0.105) | 0.102 (0.055 / 0.134) | 0.056 (0.031 / 0.090) | 0.028 (0.024 / 0.042) | 0.048 (0.025 / 0.113) |
| the ankle abs aT, N m (the sole 96) | 36 (13 / 64) | 56 (37 / 269) | 39 (23 / 61) | 22 (19 / 30) | 34 (19 / 69) |
| the leg line off the rider's force line, 3-D, deg | 14.5 (8.5 / 21.6) | 8.5 (5.6 / 11.5) | 5.9 (3.8 / 9.0) | 8.5 (5.1 / 13.5) | 6.9 (4.8 / 12.1) |
| the most the sole allows off it, asin(96 / (cf L)), deg | 12.4 (10.1 / 17.7) | 15.2 (11.2 / 19.1) | 14.7 (12.9 / 17.3) | 13.2 (12.3 / 14.1) | 13.8 (12.1 / 17.3) |
| control 3: the contact force over m_r (a_r + g y), magnitudes | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) |

Over tS 0.5-3 s: |aT| p50 34, p90 69 N m; the leg line off the rider's force line p50 6.9 deg, the sole's allowance p50 13.8 deg.

## `hisway:lean15` (`p20/RY`): 15 rides; the board's heading from straight down the face p50 over tS 0.5-3 s 31.4 deg; `rBank` within 0.1 deg of the ask on 1115 of 1115 steps over tS 0.5-3 s

| quantity | 0-0.5 s (n 418) | 0.5-1 s (n 268) | 1-2 s (n 420) | 2-3 s (n 427) | 0.5-3 s pooled (n 1115) |
|---|---|---|---|---|---|
| A: the lean asked (`ask`) | 11.5 (1.4 / 14.9) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) |
| A: the balance's target bank (`rBank`) | 10.6 (0.8 / 14.9) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) |
| A: its reference roll of the board (`rRoll`) | 11.6 (0.7 / 15.4) | 14.5 (13.9 / 17.0) | 15.0 (12.1 / 18.4) | 12.0 (9.8 / 14.8) | 14.0 (11.2 / 17.4) |
| A: its estimate of the bank (`pBank`) | 4.4 (0.0 / 10.1) | 8.6 (4.5 / 13.3) | 5.7 (2.2 / 9.6) | 6.4 (5.1 / 8.4) | 6.5 (3.5 / 9.9) |
| A: the body's `bank` (the game's, sway left out) | 3.8 (0.3 / 6.3) | 7.6 (3.1 / 12.2) | 4.0 (0.3 / 8.4) | 4.9 (3.4 / 7.3) | 4.9 (1.7 / 9.0) |
| A: the leg line (centre of mass less the feet) from the vertical | 3.8 (0.3 / 6.5) | 7.8 (3.1 / 12.4) | 4.1 (0.3 / 8.4) | 4.9 (3.4 / 7.3) | 4.9 (1.8 / 9.1) |
| A: the rider's own force line (`cf`) | -1.9 (-6.5 / 2.7) | -1.6 (-5.1 / 3.2) | -3.6 (-8.0 / 1.7) | -0.3 (-2.7 / 3.1) | -1.9 (-5.9 / 3.0) |
| A: the system's force line | -2.0 (-7.6 / 1.8) | -1.5 (-5.1 / 3.4) | -3.8 (-7.9 / 1.8) | -0.2 (-2.7 / 3.1) | -1.9 (-6.0 / 3.0) |
| A: of which the path's speed-up | -1.1 (-1.8 / -0.5) | -1.7 (-2.6 / -1.0) | -1.1 (-2.0 / -0.4) | -0.1 (-0.5 / 0.0) | -0.9 (-2.0 / -0.0) |
| A: of which the turn (centripetal) | -1.0 (-6.6 / 2.7) | 0.2 (-3.4 / 5.2) | -2.7 (-6.7 / 3.0) | -0.1 (-2.2 / 3.1) | -1.2 (-4.6 / 3.6) |
| A: the leg line less the rider's force line | 5.8 (1.3 / 11.0) | 8.8 (6.3 / 11.5) | 7.5 (5.7 / 9.7) | 5.0 (4.1 / 6.5) | 6.7 (4.4 / 10.4) |
| A: the leg line less the system's force line | 5.8 (2.1 / 9.9) | 8.8 (6.3 / 11.9) | 7.5 (5.9 / 9.4) | 5.0 (4.1 / 6.5) | 6.8 (4.4 / 10.0) |
| A: the ask less the body's `bank` (the shortfall) | 6.5 (0.5 / 12.0) | 7.4 (2.8 / 11.9) | 11.0 (6.6 / 14.7) | 10.1 (7.7 / 11.6) | 10.1 (6.0 / 13.3) |
| B: the leg line from the vertical | 6.7 (0.4 / 12.3) | -3.6 (-8.7 / 1.3) | -7.1 (-12.6 / -2.3) | -3.9 (-8.6 / -1.4) | -4.7 (-10.5 / -0.3) |
| B: the rider's own force line | -7.2 (-10.7 / -3.8) | -8.2 (-12.9 / -4.6) | -9.8 (-15.2 / -5.2) | -2.2 (-7.3 / 6.2) | -7.0 (-12.9 / 2.7) |
| B: the system's force line | -6.6 (-10.8 / -3.2) | -8.8 (-12.9 / -4.9) | -9.8 (-15.2 / -5.3) | -2.3 (-7.4 / 6.1) | -7.2 (-13.1 / 2.7) |
| B: of which the path's speed-up | -5.9 (-9.3 / -2.8) | -9.6 (-13.2 / -5.7) | -8.6 (-13.4 / -5.1) | -1.8 (-6.5 / 5.0) | -7.0 (-12.2 / 2.1) |
| B: of which the turn (centripetal) | -0.5 (-3.7 / 0.8) | 0.4 (-1.1 / 2.7) | -1.1 (-2.3 / 1.0) | -0.2 (-1.0 / 1.2) | -0.5 (-1.8 / 1.5) |
| B: the leg line less the rider's force line | 13.4 (7.2 / 20.4) | 5.0 (1.0 / 8.6) | 2.8 (1.0 / 5.0) | -2.8 (-9.2 / 1.6) | 2.1 (-4.9 / 5.9) |
| B: the leg line less the system's force line | 13.7 (7.9 / 18.4) | 5.6 (2.5 / 8.6) | 2.8 (1.2 / 4.9) | -2.8 (-9.1 / 1.6) | 2.2 (-4.8 / 6.3) |
| the system's acceleration along its path, m/s2 | 1.22 (0.50 / 1.88) | 1.46 (1.07 / 2.30) | 1.57 (0.98 / 2.26) | 0.37 (-1.02 / 1.23) | 1.26 (-0.44 / 2.10) |
| its centripetal part, m/s2 | 1.80 (0.50 / 3.89) | 2.46 (1.00 / 3.67) | 0.90 (0.39 / 2.13) | 0.76 (0.30 / 1.50) | 0.94 (0.36 / 2.77) |
| centre of mass across the deck less the feet, m (+ toward the face rail) | 0.025 (-0.066 / 0.095) | 0.049 (0.008 / 0.133) | 0.047 (0.016 / 0.078) | 0.039 (0.031 / 0.049) | 0.043 (0.021 / 0.076) |
| centre of mass across the deck less the board's centre, m | 0.024 (-0.066 / 0.095) | 0.049 (0.008 / 0.133) | 0.047 (0.016 / 0.078) | 0.039 (0.031 / 0.049) | 0.042 (0.021 / 0.076) |
| the rider's roll moment on the board, N m (+ toward the top of the face) | 41 (18 / 69) | 62 (46 / 81) | 51 (37 / 62) | 35 (31 / 44) | 46 (32 / 68) |
| its lever, the moment over the contact force, m | 0.056 (0.026 / 0.107) | 0.102 (0.067 / 0.133) | 0.072 (0.054 / 0.093) | 0.047 (0.039 / 0.062) | 0.065 (0.041 / 0.115) |
| the ankle abs aT, N m (the sole 96) | 37 (16 / 63) | 62 (46 / 388) | 50 (37 / 61) | 35 (31 / 43) | 46 (32 / 70) |
| the leg line off the rider's force line, 3-D, deg | 14.5 (8.9 / 21.4) | 9.1 (7.1 / 11.8) | 7.6 (5.9 / 9.7) | 7.6 (6.2 / 12.1) | 7.9 (6.1 / 11.2) |
| the most the sole allows off it, asin(96 / (cf L)), deg | 12.4 (10.2 / 17.6) | 15.4 (11.1 / 19.1) | 14.7 (13.2 / 16.7) | 13.3 (12.3 / 14.5) | 14.0 (12.1 / 16.8) |
| control 3: the contact force over m_r (a_r + g y), magnitudes | 1.000 (1.000 / 1.000) | 1.000 (0.998 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) |

Over tS 0.5-3 s: |aT| p50 46, p90 70 N m; the leg line off the rider's force line p50 7.9 deg, the sole's allowance p50 14.0 deg.

