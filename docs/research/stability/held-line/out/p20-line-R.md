# 3.9q phase 19: the lean asked, the body and the force lines (amendment AB.1; `tools/p19line.py`)

Big seeds 1, 2, 3, 4; U.7's rides; standing steps. Angles in deg, + toward the face (plane A, across the heading) or toward the top of the face (plane B, about the face's level axis). p50 (p10 / p90).

## `hisway:slip0` (`p20/R`): 15 rides; the board's heading from straight down the face p50 over tS 0.5-3 s 23.4 deg; `rBank` within 0.1 deg of the ask on 2265 of 2265 steps over tS 0.5-3 s

| quantity | 0-0.5 s (n 435) | 0.5-1 s (n 450) | 1-2 s (n 900) | 2-3 s (n 915) | 0.5-3 s pooled (n 2265) |
|---|---|---|---|---|---|
| A: the lean asked (`ask`) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) |
| A: the balance's target bank (`rBank`) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) |
| A: its reference roll of the board (`rRoll`) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) |
| A: its estimate of the bank (`pBank`) | 4.3 (0.0 / 9.5) | -3.0 (-8.8 / 2.1) | -8.7 (-11.6 / -5.0) | -5.4 (-8.2 / -3.0) | -6.6 (-10.7 / -2.0) |
| A: the body's `bank` (the game's, sway left out) | 3.5 (0.3 / 5.7) | -5.0 (-10.6 / 1.8) | -9.5 (-12.7 / -5.6) | -5.8 (-8.9 / -3.2) | -7.3 (-11.9 / -2.7) |
| A: the leg line (centre of mass less the feet) from the vertical | 3.5 (0.3 / 5.8) | -5.1 (-10.9 / 1.9) | -9.8 (-13.1 / -5.6) | -5.8 (-9.0 / -3.2) | -7.4 (-12.1 / -2.7) |
| A: the rider's own force line (`cf`) | -2.7 (-7.0 / 0.1) | -9.2 (-12.1 / -5.4) | -9.4 (-12.7 / -6.1) | -4.2 (-6.9 / -2.2) | -7.2 (-11.6 / -2.7) |
| A: the system's force line | -2.5 (-7.6 / 0.5) | -9.1 (-12.3 / -5.1) | -9.4 (-12.6 / -6.0) | -4.2 (-6.9 / -2.2) | -7.2 (-11.7 / -2.7) |
| A: of which the path's speed-up | -1.1 (-1.9 / -0.6) | -2.3 (-3.5 / -1.5) | -0.7 (-1.7 / -0.0) | -0.2 (-0.4 / 0.0) | -0.4 (-2.4 / 0.0) |
| A: of which the turn (centripetal) | -1.3 (-6.1 / 1.2) | -6.7 (-10.1 / -2.3) | -8.7 (-11.5 / -5.3) | -4.0 (-6.9 / -1.9) | -6.4 (-10.4 / -2.3) |
| A: the leg line less the rider's force line | 6.2 (3.5 / 9.9) | 3.7 (-0.4 / 9.4) | -0.1 (-2.4 / 1.8) | -1.7 (-2.4 / -0.6) | -0.9 (-2.3 / 4.0) |
| A: the leg line less the system's force line | 6.0 (3.5 / 9.9) | 4.2 (-0.2 / 8.7) | -0.0 (-2.4 / 1.7) | -1.7 (-2.4 / -0.6) | -0.8 (-2.3 / 4.1) |
| A: the ask less the body's `bank` (the shortfall) | -3.5 (-5.7 / -0.3) | 5.0 (-1.8 / 10.6) | 9.5 (5.6 / 12.7) | 5.8 (3.2 / 8.9) | 7.3 (2.7 / 11.9) |
| B: the leg line from the vertical | 6.6 (0.2 / 12.4) | -11.0 (-16.2 / -4.9) | -15.1 (-17.5 / -11.2) | -7.6 (-12.1 / -2.7) | -11.4 (-16.6 / -4.5) |
| B: the rider's own force line | -7.1 (-10.7 / -4.9) | -13.9 (-16.6 / -9.4) | -13.7 (-18.0 / -7.6) | 2.2 (-6.9 / 7.8) | -9.5 (-16.8 / 6.0) |
| B: the system's force line | -6.7 (-11.3 / -3.7) | -14.0 (-16.7 / -10.1) | -13.7 (-18.2 / -7.6) | 2.1 (-7.0 / 7.9) | -9.7 (-17.1 / 6.1) |
| B: of which the path's speed-up | -5.7 (-9.1 / -3.1) | -10.6 (-14.0 / -8.0) | -10.0 (-15.3 / -3.7) | 4.1 (-5.2 / 8.6) | -7.3 (-13.9 / 7.4) |
| B: of which the turn (centripetal) | -0.6 (-3.6 / 0.5) | -2.9 (-6.1 / -0.5) | -3.1 (-5.5 / -1.8) | -1.4 (-2.8 / -0.4) | -2.4 (-5.2 / -0.5) |
| B: the leg line less the rider's force line | 13.4 (8.7 / 19.2) | 1.8 (-1.2 / 6.3) | -0.7 (-6.0 / 1.7) | -9.5 (-13.9 / -3.7) | -2.6 (-12.2 / 3.4) |
| B: the leg line less the system's force line | 13.5 (9.2 / 17.6) | 2.4 (-0.7 / 6.3) | -0.7 (-5.9 / 1.7) | -9.5 (-13.9 / -3.6) | -2.6 (-12.3 / 3.7) |
| the system's acceleration along its path, m/s2 | 1.19 (0.58 / 1.86) | 1.83 (1.16 / 2.76) | 1.90 (0.74 / 2.57) | -1.00 (-1.73 / 0.70) | 1.23 (-1.53 / 2.47) |
| its centripetal part, m/s2 | 1.71 (0.47 / 3.32) | 2.67 (1.56 / 3.56) | 1.66 (1.02 / 2.25) | 1.21 (0.50 / 2.11) | 1.61 (0.66 / 2.70) |
| centre of mass across the deck less the feet, m (+ toward the face rail) | -0.024 (-0.062 / 0.087) | 0.009 (-0.013 / 0.024) | -0.014 (-0.028 / 0.001) | -0.015 (-0.023 / -0.007) | -0.012 (-0.025 / 0.009) |
| centre of mass across the deck less the board's centre, m | -0.024 (-0.062 / 0.087) | 0.009 (-0.013 / 0.024) | -0.014 (-0.028 / 0.001) | -0.015 (-0.023 / -0.007) | -0.012 (-0.025 / 0.009) |
| the rider's roll moment on the board, N m (+ toward the top of the face) | 44 (26 / 67) | 30 (-2 / 64) | 0 (-17 / 13) | -13 (-19 / -4) | -5 (-18 / 30) |
| its lever, the moment over the contact force, m | 0.059 (0.033 / 0.110) | 0.049 (-0.002 / 0.128) | 0.000 (-0.022 / 0.020) | -0.016 (-0.023 / -0.005) | -0.006 (-0.022 / 0.047) |
| the ankle abs aT, N m (the sole 96) | 39 (24 / 58) | 29 (3 / 61) | 9 (2 / 18) | 12 (5 / 18) | 12 (3 / 30) |
| the leg line off the rider's force line, 3-D, deg | 13.9 (9.0 / 20.6) | 5.3 (0.7 / 9.5) | 2.2 (0.9 / 6.0) | 9.8 (5.0 / 13.9) | 5.5 (1.1 / 12.4) |
| the most the sole allows off it, asin(96 / (cf L)), deg | 12.6 (10.3 / 16.9) | 15.0 (11.2 / 18.6) | 14.4 (12.9 / 16.0) | 12.9 (12.0 / 13.8) | 13.5 (12.0 / 16.5) |
| control 3: the contact force over m_r (a_r + g y), magnitudes | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) |

Over tS 0.5-3 s: |aT| p50 12, p90 30 N m; the leg line off the rider's force line p50 5.5 deg, the sole's allowance p50 13.5 deg.

## `hisway:lean10` (`p20/R`): 15 rides; the board's heading from straight down the face p50 over tS 0.5-3 s 27.5 deg; `rBank` within 0.1 deg of the ask on 2133 of 2133 steps over tS 0.5-3 s

| quantity | 0-0.5 s (n 435) | 0.5-1 s (n 439) | 1-2 s (n 840) | 2-3 s (n 854) | 0.5-3 s pooled (n 2133) |
|---|---|---|---|---|---|
| A: the lean asked (`ask`) | 8.3 (0.9 / 10.0) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) |
| A: the balance's target bank (`rBank`) | 7.7 (0.5 / 10.0) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) |
| A: its reference roll of the board (`rRoll`) | 8.0 (0.5 / 10.4) | 10.1 (9.3 / 12.0) | 9.2 (7.8 / 12.2) | 7.6 (6.4 / 8.3) | 8.2 (6.7 / 11.3) |
| A: its estimate of the bank (`pBank`) | 3.6 (0.0 / 10.0) | 3.5 (0.1 / 7.3) | 0.6 (-2.2 / 3.8) | 3.2 (1.1 / 5.0) | 2.4 (-1.1 / 5.3) |
| A: the body's `bank` (the game's, sway left out) | 3.1 (0.2 / 5.6) | 2.0 (-1.1 / 5.8) | -0.7 (-3.6 / 2.5) | 2.2 (-0.1 / 4.3) | 1.2 (-2.5 / 4.3) |
| A: the leg line (centre of mass less the feet) from the vertical | 3.2 (0.2 / 5.7) | 2.0 (-1.1 / 5.9) | -0.8 (-3.7 / 2.5) | 2.2 (-0.1 / 4.3) | 1.2 (-2.5 / 4.4) |
| A: the rider's own force line (`cf`) | -2.7 (-6.8 / -0.0) | -5.8 (-8.0 / -1.6) | -5.9 (-9.6 / -2.5) | -0.6 (-3.4 / 1.6) | -3.7 (-8.3 / 0.9) |
| A: the system's force line | -2.8 (-7.5 / 0.2) | -5.5 (-8.2 / -1.5) | -6.0 (-9.5 / -2.5) | -0.6 (-3.4 / 1.6) | -3.7 (-8.4 / 0.9) |
| A: of which the path's speed-up | -1.1 (-1.9 / -0.6) | -1.9 (-3.0 / -1.1) | -0.9 (-1.8 / -0.1) | -0.1 (-0.4 / 0.1) | -0.5 (-2.1 / -0.0) |
| A: of which the turn (centripetal) | -1.6 (-6.5 / 1.2) | -3.7 (-5.8 / 0.1) | -5.3 (-8.2 / -1.7) | -0.6 (-3.2 / 1.9) | -3.0 (-7.0 / 1.2) |
| A: the leg line less the rider's force line | 5.9 (2.3 / 10.9) | 7.4 (4.6 / 10.8) | 5.1 (3.2 / 7.9) | 2.8 (2.5 / 3.8) | 4.2 (2.6 / 8.5) |
| A: the leg line less the system's force line | 6.1 (3.1 / 9.8) | 7.6 (4.8 / 10.1) | 5.1 (3.4 / 7.6) | 2.8 (2.5 / 3.8) | 4.3 (2.6 / 8.3) |
| A: the ask less the body's `bank` (the shortfall) | 3.7 (-0.6 / 7.9) | 8.0 (4.2 / 11.1) | 10.7 (7.5 / 13.6) | 7.8 (5.7 / 10.1) | 8.8 (5.7 / 12.5) |
| B: the leg line from the vertical | 6.2 (-0.1 / 12.3) | -6.1 (-11.7 / -1.7) | -10.6 (-14.1 / -5.3) | -4.9 (-9.3 / 0.3) | -7.0 (-13.1 / -1.8) |
| B: the rider's own force line | -7.6 (-11.2 / -4.6) | -10.6 (-15.1 / -7.4) | -11.2 (-16.6 / -5.3) | 2.1 (-5.9 / 8.3) | -7.8 (-15.3 / 6.0) |
| B: the system's force line | -7.0 (-11.4 / -4.0) | -11.1 (-15.2 / -7.9) | -11.3 (-16.7 / -5.3) | 2.2 (-5.9 / 8.3) | -8.0 (-15.3 / 5.9) |
| B: of which the path's speed-up | -6.0 (-9.3 / -3.2) | -10.1 (-13.8 / -6.3) | -9.4 (-14.6 / -4.2) | 2.8 (-4.7 / 7.7) | -6.2 (-13.2 / 5.6) |
| B: of which the turn (centripetal) | -0.8 (-3.7 / 0.5) | -1.2 (-3.0 / 0.6) | -2.1 (-3.4 / -0.3) | -0.4 (-1.7 / 0.6) | -1.3 (-2.8 / 0.4) |
| B: the leg line less the rider's force line | 13.4 (7.7 / 20.2) | 4.4 (2.1 / 7.4) | 1.4 (-2.0 / 4.4) | -5.9 (-11.4 / -1.7) | -0.1 (-9.2 / 5.2) |
| B: the leg line less the system's force line | 13.6 (8.4 / 18.5) | 5.0 (2.7 / 7.4) | 1.4 (-1.9 / 4.1) | -5.9 (-11.4 / -1.7) | 0.1 (-9.2 / 5.4) |
| the system's acceleration along its path, m/s2 | 1.23 (0.55 / 1.87) | 1.61 (1.16 / 2.57) | 1.74 (0.87 / 2.47) | -0.58 (-1.53 / 0.91) | 1.19 (-1.22 / 2.31) |
| its centripetal part, m/s2 | 1.77 (0.50 / 3.82) | 2.54 (1.08 / 3.60) | 1.16 (0.66 / 2.14) | 0.82 (0.39 / 1.51) | 1.15 (0.49 / 2.79) |
| centre of mass across the deck less the feet, m (+ toward the face rail) | 0.009 (-0.066 / 0.088) | 0.039 (0.004 / 0.064) | 0.030 (0.017 / 0.050) | 0.024 (0.020 / 0.028) | 0.026 (0.018 / 0.048) |
| centre of mass across the deck less the board's centre, m | 0.009 (-0.066 / 0.088) | 0.039 (0.004 / 0.064) | 0.030 (0.017 / 0.050) | 0.024 (0.020 / 0.028) | 0.026 (0.018 / 0.048) |
| the rider's roll moment on the board, N m (+ toward the top of the face) | 42 (20 / 68) | 57 (35 / 81) | 35 (23 / 58) | 20 (18 / 27) | 30 (19 / 62) |
| its lever, the moment over the contact force, m | 0.057 (0.029 / 0.109) | 0.095 (0.047 / 0.134) | 0.050 (0.032 / 0.085) | 0.026 (0.022 / 0.036) | 0.042 (0.023 / 0.104) |
| the ankle abs aT, N m (the sole 96) | 38 (19 / 61) | 55 (34 / 86) | 35 (23 / 57) | 20 (17 / 26) | 29 (18 / 60) |
| the leg line off the rider's force line, 3-D, deg | 14.2 (8.5 / 21.1) | 7.7 (4.8 / 11.1) | 5.7 (4.0 / 8.3) | 8.4 (5.3 / 13.1) | 7.0 (4.7 / 11.9) |
| the most the sole allows off it, asin(96 / (cf L)), deg | 12.6 (10.2 / 17.7) | 15.2 (11.1 / 18.8) | 14.5 (13.0 / 16.9) | 13.2 (12.3 / 14.1) | 13.7 (12.1 / 17.0) |
| control 3: the contact force over m_r (a_r + g y), magnitudes | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) |

Over tS 0.5-3 s: |aT| p50 29, p90 60 N m; the leg line off the rider's force line p50 7.0 deg, the sole's allowance p50 13.7 deg.

## `hisway:lean15` (`p20/R`): 15 rides; the board's heading from straight down the face p50 over tS 0.5-3 s 29.6 deg; `rBank` within 0.1 deg of the ask on 1861 of 1861 steps over tS 0.5-3 s

| quantity | 0-0.5 s (n 435) | 0.5-1 s (n 409) | 1-2 s (n 720) | 2-3 s (n 732) | 0.5-3 s pooled (n 1861) |
|---|---|---|---|---|---|
| A: the lean asked (`ask`) | 12.5 (1.4 / 15.0) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) |
| A: the balance's target bank (`rBank`) | 11.6 (0.8 / 14.9) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) |
| A: its reference roll of the board (`rRoll`) | 12.2 (0.8 / 15.4) | 15.0 (14.0 / 17.3) | 14.5 (11.9 / 18.6) | 11.4 (9.7 / 13.8) | 13.8 (10.0 / 17.2) |
| A: its estimate of the bank (`pBank`) | 4.7 (0.0 / 10.1) | 6.9 (3.6 / 12.6) | 3.6 (-0.3 / 8.8) | 6.1 (3.1 / 8.6) | 5.5 (1.3 / 9.4) |
| A: the body's `bank` (the game's, sway left out) | 4.0 (0.4 / 6.2) | 5.4 (2.0 / 12.3) | 1.7 (-1.7 / 7.2) | 4.7 (1.3 / 7.5) | 3.8 (-0.8 / 8.2) |
| A: the leg line (centre of mass less the feet) from the vertical | 4.0 (0.4 / 6.3) | 5.5 (2.0 / 12.4) | 1.8 (-1.7 / 7.2) | 4.7 (1.4 / 7.5) | 3.9 (-0.8 / 8.3) |
| A: the rider's own force line (`cf`) | -2.1 (-6.3 / 1.4) | -3.2 (-6.4 / 2.3) | -5.2 (-9.5 / 1.2) | 0.1 (-5.6 / 3.2) | -2.8 (-8.0 / 2.9) |
| A: the system's force line | -2.2 (-7.2 / 1.1) | -3.1 (-6.5 / 2.4) | -5.3 (-9.5 / 1.1) | 0.2 (-5.6 / 3.2) | -2.8 (-8.0 / 3.0) |
| A: of which the path's speed-up | -1.1 (-1.9 / -0.6) | -1.8 (-2.8 / -0.9) | -1.0 (-2.0 / -0.2) | -0.1 (-0.6 / 0.0) | -0.7 (-2.1 / -0.0) |
| A: of which the turn (centripetal) | -1.0 (-5.7 / 1.8) | -1.4 (-4.0 / 3.6) | -4.4 (-8.0 / 2.4) | 0.2 (-5.1 / 3.4) | -1.9 (-6.7 / 3.2) |
| A: the leg line less the rider's force line | 5.9 (1.8 / 10.9) | 8.7 (6.2 / 11.3) | 6.8 (4.4 / 10.2) | 4.6 (4.0 / 6.9) | 6.2 (4.1 / 10.3) |
| A: the leg line less the system's force line | 6.2 (3.0 / 9.9) | 8.7 (6.5 / 11.0) | 6.8 (4.8 / 9.9) | 4.6 (4.0 / 6.7) | 6.3 (4.1 / 9.9) |
| A: the ask less the body's `bank` (the shortfall) | 7.2 (0.6 / 11.5) | 9.6 (2.7 / 13.0) | 13.3 (7.8 / 16.7) | 10.3 (7.5 / 13.7) | 11.2 (6.8 / 15.8) |
| B: the leg line from the vertical | 6.5 (0.1 / 12.4) | -4.1 (-9.6 / 3.7) | -8.6 (-13.4 / -2.4) | -4.1 (-9.4 / 0.2) | -5.4 (-12.2 / 0.3) |
| B: the rider's own force line | -7.2 (-10.8 / -4.0) | -8.6 (-14.1 / -4.1) | -10.9 (-16.3 / -4.9) | -0.8 (-9.2 / 7.9) | -7.8 (-14.7 / 5.7) |
| B: the system's force line | -6.7 (-11.3 / -3.2) | -9.3 (-14.2 / -3.2) | -11.2 (-16.3 / -4.9) | -0.8 (-9.2 / 8.0) | -8.1 (-14.6 / 5.7) |
| B: of which the path's speed-up | -6.0 (-9.2 / -3.0) | -9.4 (-13.0 / -5.2) | -9.6 (-14.3 / -3.9) | -0.4 (-6.5 / 6.8) | -7.0 (-12.8 / 4.3) |
| B: of which the turn (centripetal) | -0.5 (-3.5 / 0.8) | -0.1 (-1.9 / 2.3) | -1.7 (-3.3 / 0.9) | -0.2 (-2.7 / 1.3) | -0.8 (-2.9 / 1.4) |
| B: the leg line less the rider's force line | 13.3 (7.6 / 20.2) | 5.3 (2.7 / 8.4) | 2.3 (-0.8 / 6.1) | -4.3 (-9.9 / 2.1) | 1.7 (-7.4 / 6.7) |
| B: the leg line less the system's force line | 13.6 (8.4 / 18.2) | 5.8 (3.4 / 7.9) | 2.3 (-0.6 / 5.5) | -4.3 (-10.0 / 2.1) | 1.9 (-7.4 / 6.7) |
| the system's acceleration along its path, m/s2 | 1.21 (0.53 / 1.86) | 1.50 (0.97 / 2.25) | 1.74 (0.82 / 2.45) | 0.09 (-1.39 / 1.24) | 1.24 (-0.96 / 2.25) |
| its centripetal part, m/s2 | 1.77 (0.48 / 3.84) | 2.49 (1.02 / 3.50) | 1.11 (0.55 / 2.60) | 0.95 (0.45 / 1.56) | 1.16 (0.54 / 2.87) |
| centre of mass across the deck less the feet, m (+ toward the face rail) | 0.020 (-0.060 / 0.091) | 0.046 (-0.003 / 0.090) | 0.045 (0.013 / 0.075) | 0.037 (0.032 / 0.046) | 0.041 (0.021 / 0.066) |
| centre of mass across the deck less the board's centre, m | 0.019 (-0.060 / 0.091) | 0.046 (-0.003 / 0.090) | 0.045 (0.013 / 0.075) | 0.037 (0.032 / 0.046) | 0.041 (0.021 / 0.066) |
| the rider's roll moment on the board, N m (+ toward the top of the face) | 43 (21 / 69) | 63 (46 / 86) | 47 (31 / 66) | 34 (30 / 47) | 43 (31 / 71) |
| its lever, the moment over the contact force, m | 0.058 (0.030 / 0.113) | 0.115 (0.064 / 0.138) | 0.066 (0.042 / 0.101) | 0.043 (0.037 / 0.066) | 0.061 (0.038 / 0.122) |
| the ankle abs aT, N m (the sole 96) | 38 (19 / 63) | 63 (46 / 190) | 46 (32 / 64) | 33 (29 / 46) | 43 (30 / 71) |
| the leg line off the rider's force line, 3-D, deg | 14.2 (8.8 / 21.1) | 8.9 (6.5 / 11.4) | 7.2 (5.4 / 10.1) | 8.6 (6.1 / 13.1) | 7.9 (6.0 / 12.2) |
| the most the sole allows off it, asin(96 / (cf L)), deg | 12.6 (10.2 / 17.8) | 15.7 (11.3 / 18.7) | 14.6 (12.6 / 17.3) | 13.2 (12.3 / 15.0) | 13.9 (12.1 / 17.2) |
| control 3: the contact force over m_r (a_r + g y), magnitudes | 1.000 (1.000 / 1.000) | 1.000 (0.970 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) |

Over tS 0.5-3 s: |aT| p50 43, p90 71 N m; the leg line off the rider's force line p50 7.9 deg, the sole's allowance p50 13.9 deg.

