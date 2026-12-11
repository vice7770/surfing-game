# 3.9q phase 19: the lean asked, the body and the force lines (amendment AB.1; `tools/p19line.py`)

Big seeds 1, 2, 3, 4; U.7's rides; standing steps. Angles in deg, + toward the face (plane A, across the heading) or toward the top of the face (plane B, about the face's level axis). p50 (p10 / p90).

## `hisway:slip0` (`p19/A0`): 15 rides; the board's heading from straight down the face p50 over tS 0.5-3 s 23.3 deg; `rBank` within 0.1 deg of the ask on 2265 of 2265 steps over tS 0.5-3 s

| quantity | 0-0.5 s (n 435) | 0.5-1 s (n 450) | 1-2 s (n 900) | 2-3 s (n 915) | 0.5-3 s pooled (n 2265) |
|---|---|---|---|---|---|
| A: the lean asked (`ask`) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) |
| A: the balance's target bank (`rBank`) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) |
| A: its reference roll of the board (`rRoll`) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) |
| A: its estimate of the bank (`pBank`) | 5.8 (0.0 / 9.8) | 0.3 (-9.2 / 6.2) | -12.2 (-20.6 / -5.6) | -9.9 (-16.1 / -4.2) | -10.3 (-18.3 / 0.3) |
| A: the body's `bank` (the game's, sway left out) | 4.4 (0.8 / 7.2) | -1.0 (-10.8 / 5.6) | -12.8 (-21.6 / -5.9) | -10.7 (-17.1 / -4.4) | -10.9 (-19.5 / -1.0) |
| A: the leg line (centre of mass less the feet) from the vertical | 4.5 (0.8 / 7.3) | -1.1 (-11.0 / 5.6) | -13.1 (-22.0 / -5.9) | -10.8 (-17.1 / -4.5) | -11.0 (-19.8 / -1.1) |
| A: the rider's own force line (`cf`) | -1.8 (-6.3 / 1.3) | -8.3 (-12.7 / -2.8) | -10.8 (-15.0 / -6.5) | -7.4 (-11.7 / -3.5) | -8.7 (-14.2 / -3.9) |
| A: the system's force line | -1.6 (-7.0 / 1.3) | -8.2 (-12.7 / -2.7) | -10.9 (-15.1 / -6.5) | -7.4 (-11.6 / -3.5) | -8.7 (-14.3 / -3.9) |
| A: of which the path's speed-up | -1.0 (-1.8 / -0.5) | -2.2 (-3.3 / -1.5) | -0.8 (-2.0 / -0.0) | -0.2 (-0.4 / 0.0) | -0.5 (-2.3 / -0.0) |
| A: of which the turn (centripetal) | -0.3 (-5.6 / 2.1) | -6.1 (-10.1 / -0.5) | -9.9 (-14.4 / -5.7) | -7.2 (-11.4 / -3.3) | -8.0 (-13.4 / -3.2) |
| A: the leg line less the rider's force line | 6.4 (3.9 / 9.8) | 7.0 (-1.0 / 10.3) | -2.9 (-7.0 / 0.3) | -3.4 (-5.4 / -1.1) | -2.8 (-5.8 / 7.1) |
| A: the leg line less the system's force line | 6.2 (3.6 / 9.8) | 6.9 (-0.6 / 9.7) | -2.9 (-6.9 / 0.3) | -3.4 (-5.4 / -1.1) | -2.7 (-5.7 / 6.9) |
| A: the ask less the body's `bank` (the shortfall) | -4.4 (-7.2 / -0.8) | 1.0 (-5.6 / 10.8) | 12.8 (5.9 / 21.6) | 10.7 (4.4 / 17.1) | 10.9 (1.0 / 19.5) |
| B: the leg line from the vertical | 7.1 (0.6 / 12.9) | -9.0 (-16.5 / -1.6) | -17.1 (-20.8 / -12.1) | -8.5 (-13.6 / -3.2) | -12.0 (-18.5 / -4.2) |
| B: the rider's own force line | -6.6 (-10.0 / -4.1) | -11.8 (-16.5 / -7.6) | -14.3 (-18.2 / -9.1) | 0.8 (-7.9 / 7.8) | -9.8 (-16.9 / 5.1) |
| B: the system's force line | -6.2 (-10.7 / -2.8) | -11.9 (-16.7 / -8.5) | -14.3 (-18.2 / -9.1) | 0.8 (-8.0 / 7.8) | -9.9 (-17.2 / 5.1) |
| B: of which the path's speed-up | -5.7 (-8.9 / -2.9) | -9.3 (-13.3 / -7.1) | -10.2 (-15.3 / -4.7) | 3.8 (-6.0 / 8.8) | -7.5 (-13.6 / 7.3) |
| B: of which the turn (centripetal) | -0.2 (-3.0 / 1.0) | -2.4 (-6.1 / 0.3) | -3.6 (-7.3 / -1.7) | -2.1 (-4.6 / -0.4) | -2.8 (-6.3 / -0.4) |
| B: the leg line less the rider's force line | 13.4 (9.1 / 18.9) | 4.1 (-1.6 / 7.3) | -2.1 (-6.9 / 0.6) | -9.9 (-13.7 / -3.3) | -3.9 (-12.1 / 4.7) |
| B: the leg line less the system's force line | 13.5 (9.8 / 17.2) | 4.1 (-0.9 / 7.5) | -1.9 (-6.8 / 0.6) | -9.9 (-13.7 / -3.2) | -3.6 (-12.2 / 4.8) |
| the system's acceleration along its path, m/s2 | 1.15 (0.58 / 1.81) | 1.68 (1.08 / 2.60) | 1.88 (0.92 / 2.57) | -0.93 (-1.75 / 0.85) | 1.24 (-1.53 / 2.39) |
| its centripetal part, m/s2 | 1.66 (0.45 / 3.12) | 2.60 (1.45 / 3.31) | 1.84 (1.10 / 2.83) | 1.70 (0.74 / 2.70) | 1.89 (0.94 / 3.03) |
| centre of mass across the deck less the feet, m (+ toward the face rail) | -0.018 (-0.044 / 0.087) | 0.000 (-0.019 / 0.015) | -0.031 (-0.061 / -0.005) | -0.031 (-0.047 / -0.012) | -0.027 (-0.050 / 0.002) |
| centre of mass across the deck less the board's centre, m | -0.018 (-0.044 / 0.087) | 0.000 (-0.019 / 0.015) | -0.031 (-0.061 / -0.005) | -0.031 (-0.047 / -0.012) | -0.027 (-0.050 / 0.002) |
| the rider's roll moment on the board, N m (+ toward the top of the face) | 46 (27 / 69) | 51 (-4 / 72) | -19 (-48 / 3) | -25 (-42 / -1) | -18 (-44 / 51) |
| its lever, the moment over the contact force, m | 0.062 (0.035 / 0.112) | 0.082 (-0.005 / 0.130) | -0.026 (-0.065 / 0.006) | -0.030 (-0.053 / -0.001) | -0.024 (-0.055 / 0.083) |
| the ankle abs aT, N m (the sole 96) | 41 (27 / 61) | 49 (11 / 69) | 20 (2 / 49) | 25 (8 / 41) | 24 (6 / 54) |
| the leg line off the rider's force line, 3-D, deg | 13.8 (9.5 / 20.0) | 7.4 (1.5 / 10.3) | 3.4 (1.0 / 8.2) | 10.2 (4.9 / 13.7) | 7.1 (1.6 / 12.0) |
| the most the sole allows off it, asin(96 / (cf L)), deg | 12.8 (10.3 / 16.5) | 14.8 (11.1 / 17.8) | 14.4 (12.8 / 16.2) | 12.8 (11.9 / 13.8) | 13.5 (11.9 / 16.4) |
| control 3: the contact force over m_r (a_r + g y), magnitudes | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) |

Over tS 0.5-3 s: |aT| p50 24, p90 54 N m; the leg line off the rider's force line p50 7.1 deg, the sole's allowance p50 13.5 deg.

## `hisway:slip0` (`p22/P1`): 15 rides; the board's heading from straight down the face p50 over tS 0.5-3 s 23.6 deg; `rBank` within 0.1 deg of the ask on 2265 of 2265 steps over tS 0.5-3 s

| quantity | 0-0.5 s (n 435) | 0.5-1 s (n 450) | 1-2 s (n 900) | 2-3 s (n 915) | 0.5-3 s pooled (n 2265) |
|---|---|---|---|---|---|
| A: the lean asked (`ask`) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) |
| A: the balance's target bank (`rBank`) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) |
| A: its reference roll of the board (`rRoll`) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) |
| A: its estimate of the bank (`pBank`) | 5.8 (0.0 / 9.8) | 0.3 (-9.2 / 6.2) | -12.0 (-19.1 / -5.6) | -6.7 (-10.9 / -3.5) | -8.3 (-16.4 / 0.3) |
| A: the body's `bank` (the game's, sway left out) | 4.4 (0.8 / 7.2) | -1.0 (-10.8 / 5.6) | -12.4 (-19.9 / -5.9) | -7.0 (-11.2 / -3.4) | -8.8 (-17.2 / -0.9) |
| A: the leg line (centre of mass less the feet) from the vertical | 4.5 (0.8 / 7.3) | -1.1 (-11.0 / 5.6) | -12.7 (-20.1 / -5.9) | -7.1 (-11.4 / -3.4) | -8.9 (-17.5 / -1.0) |
| A: the rider's own force line (`cf`) | -1.8 (-6.3 / 1.3) | -8.3 (-12.7 / -2.8) | -10.6 (-14.3 / -6.5) | -5.0 (-8.5 / -2.2) | -7.7 (-13.4 / -2.8) |
| A: the system's force line | -1.6 (-7.0 / 1.3) | -8.2 (-12.7 / -2.7) | -10.6 (-14.3 / -6.4) | -5.0 (-8.5 / -2.2) | -7.8 (-13.5 / -2.8) |
| A: of which the path's speed-up | -1.0 (-1.8 / -0.5) | -2.2 (-3.3 / -1.5) | -0.8 (-2.0 / -0.0) | -0.1 (-0.4 / 0.0) | -0.4 (-2.3 / 0.0) |
| A: of which the turn (centripetal) | -0.3 (-5.6 / 2.1) | -6.1 (-10.1 / -0.5) | -9.6 (-13.4 / -5.7) | -4.8 (-8.4 / -2.0) | -7.0 (-12.4 / -2.2) |
| A: the leg line less the rider's force line | 6.4 (3.9 / 9.8) | 7.0 (-1.0 / 10.3) | -2.7 (-6.3 / 0.3) | -2.1 (-3.2 / -0.7) | -1.9 (-4.7 / 7.1) |
| A: the leg line less the system's force line | 6.2 (3.6 / 9.8) | 6.9 (-0.6 / 9.7) | -2.6 (-6.3 / 0.3) | -2.1 (-3.1 / -0.7) | -1.9 (-4.6 / 6.9) |
| A: the ask less the body's `bank` (the shortfall) | -4.4 (-7.2 / -0.8) | 1.0 (-5.6 / 10.8) | 12.4 (5.9 / 19.9) | 7.0 (3.4 / 11.2) | 8.8 (0.9 / 17.2) |
| B: the leg line from the vertical | 7.1 (0.6 / 12.9) | -9.0 (-16.5 / -1.6) | -16.8 (-20.5 / -12.0) | -8.1 (-12.8 / -3.0) | -11.8 (-18.3 / -3.9) |
| B: the rider's own force line | -6.6 (-10.0 / -4.1) | -11.8 (-16.5 / -7.6) | -14.3 (-18.2 / -8.9) | 1.4 (-7.8 / 7.9) | -9.6 (-16.9 / 5.4) |
| B: the system's force line | -6.2 (-10.7 / -2.8) | -11.9 (-16.7 / -8.5) | -14.2 (-18.2 / -8.9) | 1.4 (-8.0 / 7.9) | -9.8 (-17.2 / 5.5) |
| B: of which the path's speed-up | -5.7 (-8.9 / -2.9) | -9.3 (-13.3 / -7.1) | -10.2 (-15.3 / -4.4) | 3.7 (-5.9 / 8.6) | -7.4 (-13.6 / 7.1) |
| B: of which the turn (centripetal) | -0.2 (-3.0 / 1.0) | -2.4 (-6.1 / 0.3) | -3.4 (-6.8 / -1.7) | -1.7 (-3.4 / -0.4) | -2.6 (-6.0 / -0.4) |
| B: the leg line less the rider's force line | 13.4 (9.1 / 18.9) | 4.1 (-1.6 / 7.3) | -2.1 (-6.5 / 0.6) | -9.6 (-13.8 / -3.3) | -3.7 (-11.9 / 4.6) |
| B: the leg line less the system's force line | 13.5 (9.8 / 17.2) | 4.1 (-0.9 / 7.5) | -1.9 (-6.3 / 0.5) | -9.6 (-13.7 / -3.2) | -3.6 (-11.9 / 4.8) |
| the system's acceleration along its path, m/s2 | 1.15 (0.58 / 1.81) | 1.68 (1.08 / 2.60) | 1.88 (0.90 / 2.57) | -0.90 (-1.71 / 0.85) | 1.24 (-1.50 / 2.39) |
| its centripetal part, m/s2 | 1.66 (0.45 / 3.12) | 2.60 (1.45 / 3.31) | 1.82 (1.10 / 2.62) | 1.38 (0.53 / 2.31) | 1.75 (0.72 / 2.86) |
| centre of mass across the deck less the feet, m (+ toward the face rail) | -0.018 (-0.044 / 0.087) | 0.000 (-0.019 / 0.015) | -0.028 (-0.054 / -0.005) | -0.019 (-0.028 / -0.008) | -0.019 (-0.037 / 0.002) |
| centre of mass across the deck less the board's centre, m | -0.018 (-0.044 / 0.087) | 0.000 (-0.019 / 0.015) | -0.028 (-0.054 / -0.005) | -0.019 (-0.028 / -0.008) | -0.019 (-0.037 / 0.002) |
| the rider's roll moment on the board, N m (+ toward the top of the face) | 46 (27 / 69) | 51 (-4 / 72) | -17 (-41 / 3) | -16 (-25 / -4) | -13 (-33 / 51) |
| its lever, the moment over the contact force, m | 0.062 (0.035 / 0.112) | 0.082 (-0.005 / 0.130) | -0.024 (-0.057 / 0.006) | -0.020 (-0.032 / -0.006) | -0.018 (-0.044 / 0.083) |
| the ankle abs aT, N m (the sole 96) | 41 (27 / 61) | 49 (11 / 69) | 18 (2 / 42) | 15 (5 / 24) | 18 (5 / 53) |
| the leg line off the rider's force line, 3-D, deg | 13.8 (9.5 / 20.0) | 7.4 (1.5 / 10.3) | 3.3 (1.0 / 7.5) | 9.9 (4.7 / 13.7) | 6.7 (1.6 / 11.9) |
| the most the sole allows off it, asin(96 / (cf L)), deg | 12.8 (10.3 / 16.5) | 14.8 (11.1 / 17.8) | 14.4 (12.9 / 16.2) | 12.8 (11.9 / 13.8) | 13.5 (12.0 / 16.4) |
| control 3: the contact force over m_r (a_r + g y), magnitudes | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) |

Over tS 0.5-3 s: |aT| p50 18, p90 53 N m; the leg line off the rider's force line p50 6.7 deg, the sole's allowance p50 13.5 deg.

## `hisway:slip0` (`p22/P2`): 15 rides; the board's heading from straight down the face p50 over tS 0.5-3 s 23.6 deg; `rBank` within 0.1 deg of the ask on 2265 of 2265 steps over tS 0.5-3 s

| quantity | 0-0.5 s (n 435) | 0.5-1 s (n 450) | 1-2 s (n 900) | 2-3 s (n 915) | 0.5-3 s pooled (n 2265) |
|---|---|---|---|---|---|
| A: the lean asked (`ask`) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) |
| A: the balance's target bank (`rBank`) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) |
| A: its reference roll of the board (`rRoll`) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) | 0.0 (0.0 / 0.0) |
| A: its estimate of the bank (`pBank`) | 5.9 (0.0 / 9.8) | 0.3 (-9.2 / 6.2) | -11.5 (-16.1 / -5.6) | -5.3 (-9.5 / -2.4) | -6.9 (-14.2 / 0.3) |
| A: the body's `bank` (the game's, sway left out) | 4.4 (0.8 / 7.2) | -1.0 (-10.8 / 5.6) | -11.9 (-16.8 / -5.9) | -5.3 (-9.8 / -2.3) | -7.3 (-14.7 / -0.9) |
| A: the leg line (centre of mass less the feet) from the vertical | 4.5 (0.8 / 7.3) | -1.1 (-11.0 / 5.6) | -12.1 (-17.2 / -5.9) | -5.3 (-9.9 / -2.3) | -7.5 (-15.0 / -1.0) |
| A: the rider's own force line (`cf`) | -1.8 (-6.3 / 1.3) | -8.3 (-12.7 / -2.8) | -10.1 (-13.1 / -6.2) | -4.0 (-7.4 / -1.7) | -7.2 (-12.6 / -2.3) |
| A: the system's force line | -1.6 (-7.0 / 1.3) | -8.2 (-12.7 / -2.7) | -10.2 (-13.2 / -6.1) | -4.0 (-7.5 / -1.7) | -7.2 (-12.6 / -2.3) |
| A: of which the path's speed-up | -1.0 (-1.8 / -0.5) | -2.2 (-3.3 / -1.5) | -0.8 (-2.0 / -0.0) | -0.1 (-0.4 / 0.1) | -0.4 (-2.3 / 0.0) |
| A: of which the turn (centripetal) | -0.3 (-5.6 / 2.1) | -6.1 (-10.0 / -0.5) | -9.2 (-12.5 / -5.6) | -3.9 (-7.4 / -1.5) | -6.4 (-11.6 / -1.7) |
| A: the leg line less the rider's force line | 6.4 (3.9 / 9.8) | 7.0 (-1.0 / 10.3) | -2.1 (-4.7 / 0.3) | -1.3 (-2.7 / -0.3) | -1.2 (-3.4 / 7.2) |
| A: the leg line less the system's force line | 6.2 (3.6 / 9.8) | 6.9 (-0.6 / 9.7) | -2.0 (-4.5 / 0.3) | -1.3 (-2.6 / -0.3) | -1.3 (-3.3 / 6.9) |
| A: the ask less the body's `bank` (the shortfall) | -4.4 (-7.2 / -0.8) | 1.0 (-5.6 / 10.8) | 11.9 (5.9 / 16.8) | 5.3 (2.3 / 9.8) | 7.3 (0.9 / 14.7) |
| B: the leg line from the vertical | 7.1 (0.6 / 12.9) | -9.0 (-16.5 / -1.6) | -16.3 (-19.5 / -11.9) | -7.7 (-12.5 / -2.7) | -11.5 (-18.0 / -3.6) |
| B: the rider's own force line | -6.6 (-10.0 / -4.1) | -11.8 (-16.4 / -7.6) | -14.2 (-18.0 / -8.5) | 1.6 (-7.4 / 7.7) | -9.5 (-16.7 / 5.5) |
| B: the system's force line | -6.2 (-10.7 / -2.8) | -11.9 (-16.6 / -8.5) | -14.2 (-18.1 / -8.6) | 1.7 (-7.4 / 7.7) | -9.7 (-17.0 / 5.5) |
| B: of which the path's speed-up | -5.7 (-8.9 / -2.9) | -9.3 (-13.3 / -7.0) | -10.1 (-15.2 / -4.5) | 3.6 (-5.7 / 8.3) | -7.4 (-13.5 / 6.9) |
| B: of which the turn (centripetal) | -0.2 (-3.0 / 1.0) | -2.4 (-6.1 / 0.3) | -3.4 (-6.3 / -1.7) | -1.5 (-3.0 / -0.4) | -2.4 (-5.6 / -0.4) |
| B: the leg line less the rider's force line | 13.4 (9.1 / 18.9) | 4.1 (-1.6 / 7.3) | -2.0 (-5.7 / 0.6) | -9.1 (-13.6 / -3.2) | -3.4 (-11.8 / 4.5) |
| B: the leg line less the system's force line | 13.5 (9.8 / 17.2) | 4.1 (-0.9 / 7.5) | -1.9 (-5.6 / 0.5) | -9.1 (-13.5 / -3.2) | -3.3 (-11.9 / 4.6) |
| the system's acceleration along its path, m/s2 | 1.15 (0.59 / 1.81) | 1.68 (1.08 / 2.60) | 1.88 (0.91 / 2.56) | -0.88 (-1.71 / 0.84) | 1.24 (-1.47 / 2.39) |
| its centripetal part, m/s2 | 1.66 (0.45 / 3.12) | 2.59 (1.45 / 3.31) | 1.77 (1.10 / 2.37) | 1.21 (0.49 / 2.10) | 1.66 (0.64 / 2.69) |
| centre of mass across the deck less the feet, m (+ toward the face rail) | -0.018 (-0.043 / 0.087) | 0.000 (-0.019 / 0.015) | -0.023 (-0.042 / -0.005) | -0.014 (-0.023 / -0.005) | -0.015 (-0.031 / 0.002) |
| centre of mass across the deck less the board's centre, m | -0.018 (-0.043 / 0.087) | 0.000 (-0.019 / 0.015) | -0.023 (-0.042 / -0.005) | -0.014 (-0.023 / -0.005) | -0.015 (-0.031 / 0.002) |
| the rider's roll moment on the board, N m (+ toward the top of the face) | 46 (27 / 69) | 51 (-4 / 72) | -13 (-30 / 3) | -10 (-21 / -2) | -9 (-24 / 51) |
| its lever, the moment over the contact force, m | 0.062 (0.035 / 0.112) | 0.082 (-0.005 / 0.130) | -0.019 (-0.043 / 0.006) | -0.013 (-0.026 / -0.002) | -0.012 (-0.032 / 0.083) |
| the ankle abs aT, N m (the sole 96) | 41 (27 / 61) | 49 (11 / 69) | 15 (2 / 32) | 10 (3 / 20) | 14 (3 / 52) |
| the leg line off the rider's force line, 3-D, deg | 13.8 (9.5 / 20.0) | 7.5 (1.5 / 10.3) | 3.2 (1.0 / 6.6) | 9.5 (4.6 / 13.7) | 6.0 (1.6 / 11.9) |
| the most the sole allows off it, asin(96 / (cf L)), deg | 12.8 (10.3 / 16.5) | 14.7 (11.1 / 17.8) | 14.4 (12.9 / 16.2) | 12.9 (12.0 / 13.8) | 13.5 (12.0 / 16.4) |
| control 3: the contact force over m_r (a_r + g y), magnitudes | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) |

Over tS 0.5-3 s: |aT| p50 14, p90 52 N m; the leg line off the rider's force line p50 6.0 deg, the sole's allowance p50 13.5 deg.

## `hisway:lean10` (`p19/A0`): 15 rides; the board's heading from straight down the face p50 over tS 0.5-3 s 25.8 deg; `rBank` within 0.1 deg of the ask on 2265 of 2265 steps over tS 0.5-3 s

| quantity | 0-0.5 s (n 435) | 0.5-1 s (n 450) | 1-2 s (n 900) | 2-3 s (n 915) | 0.5-3 s pooled (n 2265) |
|---|---|---|---|---|---|
| A: the lean asked (`ask`) | 8.3 (0.9 / 10.0) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) |
| A: the balance's target bank (`rBank`) | 7.7 (0.5 / 10.0) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) |
| A: its reference roll of the board (`rRoll`) | 8.0 (0.5 / 10.3) | 10.0 (9.3 / 12.2) | 8.5 (7.8 / 11.8) | 7.5 (6.4 / 8.2) | 8.1 (6.6 / 11.1) |
| A: its estimate of the bank (`pBank`) | 3.9 (0.0 / 9.7) | 1.3 (-4.3 / 4.9) | -3.9 (-9.2 / 0.0) | 0.4 (-3.1 / 2.8) | -1.1 (-6.5 / 2.9) |
| A: the body's `bank` (the game's, sway left out) | 3.3 (0.1 / 5.5) | -0.3 (-5.5 / 3.5) | -5.0 (-9.5 / -1.2) | -0.2 (-3.6 / 2.4) | -2.3 (-7.4 / 2.2) |
| A: the leg line (centre of mass less the feet) from the vertical | 3.3 (0.1 / 5.6) | -0.3 (-5.7 / 3.5) | -5.2 (-9.7 / -1.2) | -0.2 (-3.6 / 2.4) | -2.3 (-7.5 / 2.2) |
| A: the rider's own force line (`cf`) | -3.0 (-7.1 / -0.4) | -7.2 (-9.8 / -3.9) | -7.5 (-12.3 / -4.1) | -1.6 (-4.4 / 0.7) | -5.3 (-10.2 / -0.2) |
| A: the system's force line | -2.9 (-7.6 / 0.1) | -7.0 (-10.0 / -3.7) | -7.5 (-11.8 / -4.2) | -1.6 (-4.5 / 0.8) | -5.4 (-10.3 / -0.1) |
| A: of which the path's speed-up | -1.1 (-1.9 / -0.6) | -2.0 (-3.1 / -1.3) | -0.8 (-1.8 / -0.0) | -0.1 (-0.4 / 0.1) | -0.5 (-2.2 / 0.0) |
| A: of which the turn (centripetal) | -1.6 (-6.6 / 1.0) | -5.1 (-7.4 / -1.4) | -6.9 (-10.5 / -3.8) | -1.5 (-4.4 / 1.0) | -4.5 (-9.1 / 0.3) |
| A: the leg line less the rider's force line | 6.1 (3.3 / 10.8) | 6.4 (2.1 / 9.8) | 2.7 (-0.9 / 5.6) | 1.4 (0.6 / 2.0) | 1.8 (0.3 / 7.4) |
| A: the leg line less the system's force line | 6.3 (3.5 / 9.8) | 6.8 (2.4 / 9.2) | 2.7 (-0.4 / 5.0) | 1.4 (0.7 / 1.9) | 1.8 (0.4 / 7.2) |
| A: the ask less the body's `bank` (the shortfall) | 3.8 (-0.5 / 8.1) | 10.3 (6.5 / 15.5) | 15.0 (11.2 / 19.5) | 10.2 (7.6 / 13.6) | 12.3 (7.8 / 17.4) |
| B: the leg line from the vertical | 6.1 (-0.0 / 12.2) | -7.7 (-13.8 / -3.7) | -13.1 (-16.0 / -8.3) | -5.8 (-10.4 / -0.7) | -9.1 (-14.9 / -3.0) |
| B: the rider's own force line | -7.7 (-11.0 / -5.0) | -11.7 (-15.8 / -8.6) | -12.8 (-17.6 / -7.3) | 2.4 (-6.6 / 8.1) | -8.9 (-16.0 / 6.1) |
| B: the system's force line | -7.2 (-11.5 / -3.9) | -11.8 (-16.0 / -9.4) | -12.9 (-17.5 / -7.3) | 2.4 (-6.6 / 8.1) | -9.2 (-16.1 / 6.1) |
| B: of which the path's speed-up | -6.1 (-9.3 / -3.2) | -10.1 (-13.7 / -7.0) | -9.6 (-15.1 / -4.2) | 3.4 (-4.8 / 7.9) | -6.8 (-13.6 / 6.4) |
| B: of which the turn (centripetal) | -1.0 (-3.9 / 0.4) | -2.1 (-3.9 / -0.2) | -2.7 (-4.8 / -1.2) | -0.7 (-2.1 / 0.2) | -1.8 (-4.1 / 0.0) |
| B: the leg line less the rider's force line | 13.4 (8.2 / 19.9) | 3.8 (1.0 / 6.7) | 0.3 (-4.3 / 3.5) | -7.4 (-12.2 / -2.7) | -1.8 (-10.1 / 4.5) |
| B: the leg line less the system's force line | 13.6 (8.9 / 18.1) | 4.3 (1.2 / 6.8) | 0.4 (-4.2 / 3.2) | -7.3 (-12.2 / -2.6) | -1.6 (-10.2 / 4.5) |
| the system's acceleration along its path, m/s2 | 1.23 (0.59 / 1.88) | 1.73 (1.16 / 2.64) | 1.81 (0.88 / 2.53) | -0.79 (-1.63 / 0.81) | 1.20 (-1.38 / 2.39) |
| its centripetal part, m/s2 | 1.74 (0.46 / 3.70) | 2.77 (1.24 / 3.77) | 1.47 (0.87 / 2.24) | 0.91 (0.40 / 1.68) | 1.36 (0.52 / 2.90) |
| centre of mass across the deck less the feet, m (+ toward the face rail) | -0.003 (-0.060 / 0.087) | 0.020 (-0.009 / 0.034) | 0.011 (-0.006 / 0.027) | 0.012 (0.004 / 0.017) | 0.013 (-0.001 / 0.026) |
| centre of mass across the deck less the board's centre, m | -0.003 (-0.060 / 0.087) | 0.020 (-0.009 / 0.034) | 0.011 (-0.006 / 0.027) | 0.012 (0.004 / 0.017) | 0.012 (-0.001 / 0.026) |
| the rider's roll moment on the board, N m (+ toward the top of the face) | 44 (21 / 69) | 53 (19 / 76) | 18 (-6 / 41) | 9 (2 / 14) | 13 (1 / 56) |
| its lever, the moment over the contact force, m | 0.058 (0.028 / 0.112) | 0.090 (0.022 / 0.134) | 0.026 (-0.009 / 0.061) | 0.012 (0.003 / 0.018) | 0.017 (0.001 / 0.094) |
| the ankle abs aT, N m (the sole 96) | 38 (18 / 62) | 50 (19 / 76) | 19 (3 / 42) | 9 (5 / 13) | 13 (5 / 54) |
| the leg line off the rider's force line, 3-D, deg | 14.3 (8.8 / 21.0) | 6.9 (2.3 / 10.0) | 3.9 (2.3 / 6.8) | 8.7 (4.8 / 13.1) | 6.0 (2.7 / 11.6) |
| the most the sole allows off it, asin(96 / (cf L)), deg | 12.6 (10.2 / 17.1) | 15.2 (10.9 / 18.9) | 14.4 (12.9 / 16.7) | 13.0 (12.2 / 13.8) | 13.5 (12.0 / 17.0) |
| control 3: the contact force over m_r (a_r + g y), magnitudes | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) |

Over tS 0.5-3 s: |aT| p50 13, p90 54 N m; the leg line off the rider's force line p50 6.0 deg, the sole's allowance p50 13.5 deg.

## `hisway:lean10` (`p22/P1`): 15 rides; the board's heading from straight down the face p50 over tS 0.5-3 s 25.8 deg; `rBank` within 0.1 deg of the ask on 2265 of 2265 steps over tS 0.5-3 s

| quantity | 0-0.5 s (n 435) | 0.5-1 s (n 450) | 1-2 s (n 900) | 2-3 s (n 915) | 0.5-3 s pooled (n 2265) |
|---|---|---|---|---|---|
| A: the lean asked (`ask`) | 8.3 (0.9 / 10.0) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) |
| A: the balance's target bank (`rBank`) | 7.7 (0.5 / 10.0) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) |
| A: its reference roll of the board (`rRoll`) | 8.0 (0.5 / 10.3) | 10.0 (9.3 / 12.2) | 8.7 (8.1 / 11.8) | 8.0 (6.9 / 8.5) | 8.4 (7.1 / 11.1) |
| A: its estimate of the bank (`pBank`) | 3.9 (0.0 / 9.7) | 1.3 (-4.3 / 4.9) | -3.8 (-8.9 / 0.0) | 0.6 (-2.8 / 2.8) | -0.9 (-6.4 / 2.9) |
| A: the body's `bank` (the game's, sway left out) | 3.3 (0.1 / 5.5) | -0.3 (-5.5 / 3.6) | -4.9 (-9.2 / -1.2) | -0.1 (-3.2 / 2.4) | -2.1 (-7.2 / 2.2) |
| A: the leg line (centre of mass less the feet) from the vertical | 3.3 (0.1 / 5.6) | -0.3 (-5.7 / 3.7) | -5.1 (-9.4 / -1.2) | -0.1 (-3.3 / 2.4) | -2.1 (-7.4 / 2.2) |
| A: the rider's own force line (`cf`) | -3.0 (-7.1 / -0.4) | -7.2 (-9.8 / -3.8) | -7.4 (-12.3 / -3.9) | -1.5 (-4.2 / 0.7) | -5.2 (-10.2 / -0.1) |
| A: the system's force line | -2.9 (-7.6 / 0.1) | -7.0 (-10.0 / -3.7) | -7.5 (-11.8 / -4.0) | -1.5 (-4.3 / 0.8) | -5.2 (-10.2 / -0.1) |
| A: of which the path's speed-up | -1.1 (-1.9 / -0.6) | -2.0 (-3.1 / -1.3) | -0.8 (-1.8 / -0.0) | -0.1 (-0.4 / 0.1) | -0.5 (-2.2 / 0.0) |
| A: of which the turn (centripetal) | -1.6 (-6.6 / 1.0) | -5.1 (-7.4 / -1.4) | -6.8 (-10.4 / -3.7) | -1.4 (-4.3 / 1.0) | -4.5 (-9.0 / 0.3) |
| A: the leg line less the rider's force line | 6.1 (3.3 / 10.8) | 6.4 (2.1 / 9.9) | 2.7 (-0.9 / 5.7) | 1.5 (0.8 / 2.0) | 1.9 (0.5 / 7.4) |
| A: the leg line less the system's force line | 6.3 (3.5 / 9.8) | 6.8 (2.4 / 9.2) | 2.8 (-0.3 / 5.1) | 1.4 (0.9 / 1.9) | 1.9 (0.6 / 7.2) |
| A: the ask less the body's `bank` (the shortfall) | 3.8 (-0.5 / 8.1) | 10.3 (6.4 / 15.5) | 14.9 (11.2 / 19.2) | 10.1 (7.6 / 13.2) | 12.1 (7.8 / 17.2) |
| B: the leg line from the vertical | 6.1 (-0.0 / 12.2) | -7.7 (-13.8 / -3.7) | -13.0 (-15.9 / -8.2) | -5.7 (-10.3 / -0.7) | -9.0 (-14.8 / -3.0) |
| B: the rider's own force line | -7.7 (-11.0 / -5.0) | -11.7 (-15.8 / -8.6) | -12.8 (-17.6 / -7.2) | 2.4 (-6.6 / 8.1) | -8.9 (-16.0 / 6.1) |
| B: the system's force line | -7.2 (-11.5 / -3.9) | -11.8 (-16.0 / -9.4) | -12.8 (-17.5 / -7.2) | 2.5 (-6.5 / 8.1) | -9.2 (-16.1 / 6.1) |
| B: of which the path's speed-up | -6.1 (-9.3 / -3.2) | -10.1 (-13.7 / -7.0) | -9.7 (-15.1 / -4.2) | 3.4 (-4.9 / 7.9) | -6.8 (-13.6 / 6.3) |
| B: of which the turn (centripetal) | -1.0 (-3.9 / 0.4) | -2.1 (-3.9 / -0.2) | -2.6 (-4.8 / -1.2) | -0.7 (-2.0 / 0.3) | -1.8 (-4.1 / 0.0) |
| B: the leg line less the rider's force line | 13.4 (8.2 / 19.9) | 3.8 (1.0 / 6.7) | 0.3 (-4.2 / 3.4) | -7.3 (-12.2 / -2.6) | -1.7 (-10.1 / 4.5) |
| B: the leg line less the system's force line | 13.6 (8.9 / 18.1) | 4.3 (1.2 / 6.8) | 0.4 (-4.1 / 3.2) | -7.3 (-12.2 / -2.6) | -1.5 (-10.2 / 4.5) |
| the system's acceleration along its path, m/s2 | 1.23 (0.59 / 1.88) | 1.73 (1.16 / 2.64) | 1.81 (0.88 / 2.53) | -0.79 (-1.62 / 0.81) | 1.20 (-1.37 / 2.39) |
| its centripetal part, m/s2 | 1.74 (0.46 / 3.70) | 2.77 (1.24 / 3.78) | 1.45 (0.86 / 2.24) | 0.91 (0.40 / 1.66) | 1.34 (0.52 / 2.89) |
| centre of mass across the deck less the feet, m (+ toward the face rail) | -0.003 (-0.060 / 0.087) | 0.019 (-0.009 / 0.034) | 0.012 (-0.005 / 0.027) | 0.013 (0.006 / 0.017) | 0.013 (-0.000 / 0.026) |
| centre of mass across the deck less the board's centre, m | -0.003 (-0.060 / 0.087) | 0.019 (-0.009 / 0.034) | 0.012 (-0.005 / 0.027) | 0.013 (0.006 / 0.017) | 0.013 (-0.000 / 0.026) |
| the rider's roll moment on the board, N m (+ toward the top of the face) | 44 (21 / 69) | 53 (19 / 76) | 19 (-6 / 43) | 10 (4 / 14) | 13 (3 / 56) |
| its lever, the moment over the contact force, m | 0.058 (0.028 / 0.112) | 0.090 (0.022 / 0.134) | 0.027 (-0.008 / 0.061) | 0.013 (0.005 / 0.019) | 0.018 (0.004 / 0.094) |
| the ankle abs aT, N m (the sole 96) | 38 (18 / 62) | 50 (19 / 76) | 20 (4 / 43) | 10 (7 / 13) | 14 (6 / 54) |
| the leg line off the rider's force line, 3-D, deg | 14.3 (8.8 / 21.0) | 6.9 (2.3 / 10.0) | 4.0 (2.3 / 6.8) | 8.7 (4.7 / 13.1) | 6.1 (2.7 / 11.6) |
| the most the sole allows off it, asin(96 / (cf L)), deg | 12.6 (10.2 / 17.1) | 15.2 (10.9 / 18.9) | 14.4 (12.9 / 16.7) | 13.0 (12.2 / 13.8) | 13.5 (12.0 / 17.0) |
| control 3: the contact force over m_r (a_r + g y), magnitudes | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) |

Over tS 0.5-3 s: |aT| p50 14, p90 54 N m; the leg line off the rider's force line p50 6.1 deg, the sole's allowance p50 13.5 deg.

## `hisway:lean10` (`p22/P2`): 15 rides; the board's heading from straight down the face p50 over tS 0.5-3 s 25.8 deg; `rBank` within 0.1 deg of the ask on 2265 of 2265 steps over tS 0.5-3 s

| quantity | 0-0.5 s (n 435) | 0.5-1 s (n 450) | 1-2 s (n 900) | 2-3 s (n 915) | 0.5-3 s pooled (n 2265) |
|---|---|---|---|---|---|
| A: the lean asked (`ask`) | 8.3 (0.9 / 10.0) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) |
| A: the balance's target bank (`rBank`) | 7.7 (0.5 / 10.0) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) | 10.0 (10.0 / 10.0) |
| A: its reference roll of the board (`rRoll`) | 8.0 (0.5 / 10.3) | 10.0 (9.3 / 12.2) | 8.6 (8.1 / 11.8) | 7.9 (6.9 / 8.4) | 8.4 (7.1 / 11.1) |
| A: its estimate of the bank (`pBank`) | 3.9 (0.0 / 9.7) | 1.3 (-4.3 / 4.9) | -3.8 (-9.3 / 0.0) | 0.6 (-2.7 / 2.8) | -0.9 (-6.5 / 2.9) |
| A: the body's `bank` (the game's, sway left out) | 3.3 (0.1 / 5.5) | -0.3 (-5.5 / 3.5) | -4.9 (-9.2 / -1.2) | -0.0 (-3.1 / 2.4) | -2.0 (-7.3 / 2.1) |
| A: the leg line (centre of mass less the feet) from the vertical | 3.3 (0.1 / 5.6) | -0.3 (-5.7 / 3.5) | -5.0 (-9.4 / -1.2) | -0.0 (-3.1 / 2.4) | -2.0 (-7.5 / 2.2) |
| A: the rider's own force line (`cf`) | -3.0 (-7.1 / -0.4) | -7.2 (-9.8 / -3.9) | -7.4 (-12.3 / -3.9) | -1.5 (-4.2 / 0.7) | -5.2 (-10.2 / -0.1) |
| A: the system's force line | -2.9 (-7.6 / 0.1) | -7.0 (-10.0 / -3.7) | -7.5 (-11.8 / -4.0) | -1.5 (-4.3 / 0.7) | -5.2 (-10.2 / -0.1) |
| A: of which the path's speed-up | -1.1 (-1.9 / -0.6) | -2.0 (-3.1 / -1.3) | -0.8 (-1.8 / -0.0) | -0.1 (-0.4 / 0.1) | -0.4 (-2.2 / 0.0) |
| A: of which the turn (centripetal) | -1.7 (-6.6 / 1.0) | -5.1 (-7.4 / -1.4) | -6.8 (-10.5 / -3.6) | -1.4 (-4.2 / 1.0) | -4.5 (-9.0 / 0.3) |
| A: the leg line less the rider's force line | 6.1 (3.3 / 10.8) | 6.4 (2.1 / 9.9) | 2.7 (-1.0 / 5.8) | 1.5 (0.9 / 2.0) | 1.9 (0.5 / 7.5) |
| A: the leg line less the system's force line | 6.3 (3.5 / 9.8) | 6.8 (2.4 / 9.2) | 2.8 (-0.3 / 5.1) | 1.5 (0.9 / 2.0) | 1.9 (0.7 / 7.2) |
| A: the ask less the body's `bank` (the shortfall) | 3.8 (-0.5 / 8.1) | 10.3 (6.5 / 15.5) | 14.9 (11.2 / 19.2) | 10.0 (7.6 / 13.1) | 12.0 (7.9 / 17.3) |
| B: the leg line from the vertical | 6.1 (-0.0 / 12.2) | -7.7 (-13.8 / -3.7) | -12.9 (-15.9 / -8.1) | -5.7 (-10.2 / -0.6) | -9.0 (-14.8 / -3.0) |
| B: the rider's own force line | -7.7 (-11.0 / -5.0) | -11.7 (-15.8 / -8.6) | -12.8 (-17.6 / -7.2) | 2.4 (-6.5 / 8.1) | -8.9 (-16.0 / 6.1) |
| B: the system's force line | -7.2 (-11.5 / -3.9) | -11.8 (-16.0 / -9.4) | -12.8 (-17.5 / -7.2) | 2.5 (-6.4 / 8.1) | -9.2 (-16.2 / 6.1) |
| B: of which the path's speed-up | -6.1 (-9.3 / -3.2) | -10.1 (-13.7 / -7.0) | -9.7 (-15.1 / -4.2) | 3.4 (-4.8 / 7.9) | -6.8 (-13.6 / 6.3) |
| B: of which the turn (centripetal) | -1.0 (-3.9 / 0.4) | -2.1 (-3.9 / -0.2) | -2.6 (-4.7 / -1.1) | -0.7 (-2.0 / 0.3) | -1.7 (-4.1 / 0.0) |
| B: the leg line less the rider's force line | 13.4 (8.2 / 19.9) | 3.8 (1.0 / 6.7) | 0.3 (-4.2 / 3.4) | -7.3 (-12.2 / -2.6) | -1.8 (-10.1 / 4.5) |
| B: the leg line less the system's force line | 13.6 (8.9 / 18.1) | 4.3 (1.2 / 6.8) | 0.5 (-4.0 / 3.2) | -7.3 (-12.2 / -2.6) | -1.6 (-10.2 / 4.5) |
| the system's acceleration along its path, m/s2 | 1.23 (0.59 / 1.88) | 1.73 (1.16 / 2.64) | 1.81 (0.88 / 2.53) | -0.79 (-1.62 / 0.80) | 1.20 (-1.37 / 2.39) |
| its centripetal part, m/s2 | 1.74 (0.46 / 3.70) | 2.75 (1.24 / 3.78) | 1.45 (0.86 / 2.24) | 0.90 (0.39 / 1.66) | 1.34 (0.51 / 2.88) |
| centre of mass across the deck less the feet, m (+ toward the face rail) | -0.003 (-0.060 / 0.087) | 0.019 (-0.009 / 0.034) | 0.012 (-0.006 / 0.027) | 0.013 (0.006 / 0.017) | 0.013 (-0.001 / 0.026) |
| centre of mass across the deck less the board's centre, m | -0.003 (-0.060 / 0.087) | 0.019 (-0.009 / 0.034) | 0.012 (-0.006 / 0.027) | 0.013 (0.006 / 0.017) | 0.013 (-0.001 / 0.026) |
| the rider's roll moment on the board, N m (+ toward the top of the face) | 44 (21 / 69) | 53 (19 / 76) | 19 (-7 / 43) | 10 (4 / 14) | 13 (3 / 56) |
| its lever, the moment over the contact force, m | 0.058 (0.028 / 0.112) | 0.090 (0.022 / 0.134) | 0.027 (-0.011 / 0.061) | 0.013 (0.005 / 0.019) | 0.018 (0.003 / 0.094) |
| the ankle abs aT, N m (the sole 96) | 38 (19 / 61) | 50 (19 / 76) | 20 (4 / 43) | 10 (6 / 14) | 14 (6 / 54) |
| the leg line off the rider's force line, 3-D, deg | 14.3 (8.8 / 21.0) | 6.9 (2.3 / 10.0) | 4.0 (2.3 / 7.0) | 8.7 (4.8 / 13.1) | 6.2 (2.8 / 11.6) |
| the most the sole allows off it, asin(96 / (cf L)), deg | 12.6 (10.2 / 17.1) | 15.2 (10.9 / 18.9) | 14.4 (12.9 / 16.7) | 13.0 (12.1 / 13.8) | 13.5 (12.0 / 17.0) |
| control 3: the contact force over m_r (a_r + g y), magnitudes | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) |

Over tS 0.5-3 s: |aT| p50 14, p90 54 N m; the leg line off the rider's force line p50 6.2 deg, the sole's allowance p50 13.5 deg.

## `hisway:lean15` (`p19/A0`): 15 rides; the board's heading from straight down the face p50 over tS 0.5-3 s 25.9 deg; `rBank` within 0.1 deg of the ask on 2130 of 2130 steps over tS 0.5-3 s

| quantity | 0-0.5 s (n 435) | 0.5-1 s (n 436) | 1-2 s (n 840) | 2-3 s (n 854) | 0.5-3 s pooled (n 2130) |
|---|---|---|---|---|---|
| A: the lean asked (`ask`) | 12.5 (1.4 / 15.0) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) |
| A: the balance's target bank (`rBank`) | 11.6 (0.8 / 14.9) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) |
| A: its reference roll of the board (`rRoll`) | 12.2 (0.8 / 15.2) | 14.9 (14.0 / 17.9) | 13.5 (11.6 / 18.0) | 11.3 (9.6 / 12.2) | 12.2 (9.9 / 16.8) |
| A: its estimate of the bank (`pBank`) | 3.3 (0.0 / 9.8) | 2.4 (-2.2 / 6.6) | -1.9 (-6.5 / 1.3) | 2.5 (-1.1 / 5.5) | 0.7 (-4.6 / 5.2) |
| A: the body's `bank` (the game's, sway left out) | 3.0 (0.2 / 5.5) | 0.9 (-3.5 / 5.2) | -3.4 (-7.4 / 0.1) | 1.8 (-1.9 / 4.9) | -0.3 (-5.6 / 4.3) |
| A: the leg line (centre of mass less the feet) from the vertical | 3.0 (0.1 / 5.6) | 1.0 (-3.6 / 5.2) | -3.5 (-7.6 / 0.1) | 1.8 (-1.9 / 4.9) | -0.4 (-5.8 / 4.3) |
| A: the rider's own force line (`cf`) | -3.1 (-6.9 / -0.7) | -6.2 (-9.0 / -2.1) | -6.8 (-10.6 / -3.6) | -0.6 (-3.8 / 2.0) | -4.5 (-9.2 / 1.1) |
| A: the system's force line | -3.0 (-7.7 / -0.3) | -6.2 (-8.8 / -2.1) | -6.8 (-10.6 / -3.6) | -0.6 (-3.8 / 2.0) | -4.5 (-9.2 / 1.1) |
| A: of which the path's speed-up | -1.1 (-1.9 / -0.6) | -1.9 (-2.9 / -1.2) | -0.9 (-1.8 / -0.1) | -0.1 (-0.4 / 0.1) | -0.5 (-2.1 / 0.0) |
| A: of which the turn (centripetal) | -1.8 (-6.7 / 0.7) | -4.4 (-6.5 / 0.3) | -6.1 (-9.1 / -2.7) | -0.6 (-3.8 / 2.3) | -3.7 (-7.9 / 1.3) |
| A: the leg line less the rider's force line | 6.1 (2.3 / 11.0) | 7.0 (3.0 / 10.6) | 3.5 (0.5 / 6.4) | 2.4 (1.8 / 3.2) | 2.9 (1.4 / 7.9) |
| A: the leg line less the system's force line | 6.1 (3.3 / 9.7) | 7.2 (3.4 / 9.5) | 3.5 (0.8 / 6.0) | 2.4 (1.8 / 3.2) | 2.9 (1.6 / 7.5) |
| A: the ask less the body's `bank` (the shortfall) | 8.1 (0.6 / 13.0) | 14.1 (9.8 / 18.5) | 18.4 (14.9 / 22.4) | 13.2 (10.1 / 16.9) | 15.3 (10.7 / 20.6) |
| B: the leg line from the vertical | 5.9 (-0.5 / 12.1) | -6.7 (-13.0 / -3.4) | -12.1 (-15.2 / -7.2) | -5.2 (-9.8 / 0.5) | -8.1 (-14.2 / -2.3) |
| B: the rider's own force line | -7.8 (-11.0 / -4.9) | -10.9 (-15.4 / -8.0) | -12.1 (-17.3 / -6.9) | 2.5 (-5.7 / 8.4) | -8.3 (-15.6 / 6.5) |
| B: the system's force line | -7.4 (-11.4 / -4.3) | -11.2 (-15.6 / -8.6) | -12.0 (-17.3 / -6.8) | 2.6 (-5.7 / 8.5) | -8.5 (-15.9 / 6.4) |
| B: of which the path's speed-up | -6.2 (-9.3 / -3.3) | -10.1 (-13.7 / -6.5) | -9.9 (-15.0 / -4.4) | 3.2 (-4.4 / 7.8) | -6.5 (-13.5 / 6.0) |
| B: of which the turn (centripetal) | -1.0 (-3.9 / 0.3) | -1.7 (-3.5 / 0.5) | -2.4 (-4.1 / -1.1) | -0.4 (-1.9 / 0.8) | -1.5 (-3.4 / 0.5) |
| B: the leg line less the rider's force line | 13.4 (7.7 / 20.1) | 4.0 (1.5 / 7.2) | 0.7 (-3.6 / 3.5) | -6.6 (-11.8 / -2.4) | -1.2 (-9.6 / 4.7) |
| B: the leg line less the system's force line | 13.6 (8.4 / 18.3) | 4.6 (1.7 / 7.0) | 0.9 (-3.5 / 3.2) | -6.7 (-11.8 / -2.4) | -1.0 (-9.6 / 4.9) |
| the system's acceleration along its path, m/s2 | 1.24 (0.58 / 1.88) | 1.67 (1.15 / 2.59) | 1.80 (0.93 / 2.50) | -0.71 (-1.59 / 0.84) | 1.19 (-1.32 / 2.37) |
| its centripetal part, m/s2 | 1.75 (0.49 / 3.78) | 2.65 (1.18 / 3.71) | 1.36 (0.79 / 2.17) | 0.85 (0.41 / 1.61) | 1.28 (0.54 / 2.89) |
| centre of mass across the deck less the feet, m (+ toward the face rail) | 0.007 (-0.062 / 0.088) | 0.025 (-0.006 / 0.041) | 0.018 (0.004 / 0.034) | 0.021 (0.014 / 0.028) | 0.020 (0.006 / 0.034) |
| centre of mass across the deck less the board's centre, m | 0.007 (-0.062 / 0.088) | 0.025 (-0.006 / 0.041) | 0.018 (0.004 / 0.034) | 0.021 (0.014 / 0.028) | 0.020 (0.006 / 0.034) |
| the rider's roll moment on the board, N m (+ toward the top of the face) | 43 (20 / 69) | 55 (26 / 80) | 24 (4 / 51) | 17 (11 / 22) | 21 (9 / 59) |
| its lever, the moment over the contact force, m | 0.056 (0.027 / 0.113) | 0.097 (0.033 / 0.135) | 0.034 (0.005 / 0.072) | 0.022 (0.014 / 0.030) | 0.028 (0.012 / 0.102) |
| the ankle abs aT, N m (the sole 96) | 38 (17 / 65) | 53 (26 / 94) | 23 (5 / 50) | 17 (11 / 22) | 20 (10 / 57) |
| the leg line off the rider's force line, 3-D, deg | 14.0 (8.5 / 21.1) | 7.3 (3.1 / 10.9) | 4.5 (2.3 / 7.2) | 8.5 (4.8 / 13.4) | 6.3 (3.1 / 11.9) |
| the most the sole allows off it, asin(96 / (cf L)), deg | 12.6 (10.2 / 17.3) | 15.2 (11.0 / 19.1) | 14.5 (13.1 / 16.9) | 13.1 (12.2 / 13.9) | 13.6 (12.1 / 17.1) |
| control 3: the contact force over m_r (a_r + g y), magnitudes | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) |

Over tS 0.5-3 s: |aT| p50 20, p90 57 N m; the leg line off the rider's force line p50 6.3 deg, the sole's allowance p50 13.6 deg.

## `hisway:lean15` (`p22/P1`): 15 rides; the board's heading from straight down the face p50 over tS 0.5-3 s 25.9 deg; `rBank` within 0.1 deg of the ask on 2130 of 2130 steps over tS 0.5-3 s

| quantity | 0-0.5 s (n 435) | 0.5-1 s (n 436) | 1-2 s (n 840) | 2-3 s (n 854) | 0.5-3 s pooled (n 2130) |
|---|---|---|---|---|---|
| A: the lean asked (`ask`) | 12.5 (1.4 / 15.0) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) |
| A: the balance's target bank (`rBank`) | 11.6 (0.8 / 14.9) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) |
| A: its reference roll of the board (`rRoll`) | 12.2 (0.8 / 15.2) | 14.9 (14.0 / 17.9) | 13.7 (12.1 / 18.0) | 11.9 (10.3 / 12.6) | 12.6 (10.6 / 16.8) |
| A: its estimate of the bank (`pBank`) | 3.3 (0.0 / 9.7) | 2.4 (-2.2 / 6.7) | -1.9 (-6.5 / 1.4) | 2.6 (-0.9 / 5.3) | 0.8 (-4.4 / 5.1) |
| A: the body's `bank` (the game's, sway left out) | 3.0 (0.2 / 5.5) | 0.9 (-3.5 / 5.2) | -3.3 (-7.2 / 0.1) | 1.9 (-1.6 / 4.7) | -0.3 (-5.6 / 4.1) |
| A: the leg line (centre of mass less the feet) from the vertical | 3.0 (0.1 / 5.6) | 1.0 (-3.6 / 5.2) | -3.3 (-7.4 / 0.1) | 1.9 (-1.6 / 4.7) | -0.3 (-5.7 / 4.2) |
| A: the rider's own force line (`cf`) | -3.1 (-6.9 / -0.6) | -6.2 (-9.0 / -1.7) | -6.7 (-10.6 / -3.5) | -0.6 (-3.7 / 1.9) | -4.4 (-9.2 / 1.0) |
| A: the system's force line | -3.0 (-7.7 / -0.3) | -6.2 (-8.8 / -1.8) | -6.8 (-10.6 / -3.6) | -0.6 (-3.7 / 1.9) | -4.4 (-9.2 / 1.0) |
| A: of which the path's speed-up | -1.1 (-1.9 / -0.6) | -1.9 (-2.9 / -1.2) | -0.9 (-1.8 / -0.1) | -0.1 (-0.4 / 0.1) | -0.5 (-2.1 / 0.0) |
| A: of which the turn (centripetal) | -1.8 (-6.7 / 0.7) | -4.4 (-6.5 / 0.5) | -6.1 (-9.0 / -2.7) | -0.5 (-3.7 / 2.1) | -3.7 (-7.9 / 1.3) |
| A: the leg line less the rider's force line | 6.1 (2.3 / 11.0) | 7.0 (3.0 / 10.6) | 3.5 (0.6 / 6.5) | 2.5 (1.9 / 3.1) | 2.9 (1.6 / 7.9) |
| A: the leg line less the system's force line | 6.1 (3.3 / 9.8) | 7.2 (3.4 / 9.5) | 3.5 (0.9 / 6.0) | 2.4 (1.9 / 3.1) | 2.9 (1.7 / 7.5) |
| A: the ask less the body's `bank` (the shortfall) | 8.1 (0.6 / 13.0) | 14.1 (9.8 / 18.5) | 18.3 (14.9 / 22.2) | 13.1 (10.3 / 16.6) | 15.3 (10.8 / 20.6) |
| B: the leg line from the vertical | 5.9 (-0.5 / 12.1) | -6.7 (-13.0 / -3.4) | -12.0 (-15.2 / -7.2) | -5.1 (-9.7 / 0.4) | -8.1 (-14.2 / -2.3) |
| B: the rider's own force line | -7.8 (-11.0 / -4.9) | -10.9 (-15.4 / -8.0) | -12.1 (-17.3 / -6.9) | 2.6 (-5.7 / 8.4) | -8.3 (-15.6 / 6.4) |
| B: the system's force line | -7.4 (-11.4 / -4.2) | -11.2 (-15.6 / -8.5) | -12.0 (-17.3 / -6.7) | 2.6 (-5.7 / 8.4) | -8.5 (-15.9 / 6.4) |
| B: of which the path's speed-up | -6.2 (-9.3 / -3.3) | -10.1 (-13.7 / -6.5) | -9.9 (-15.0 / -4.4) | 3.3 (-4.4 / 7.7) | -6.5 (-13.5 / 6.0) |
| B: of which the turn (centripetal) | -1.0 (-3.9 / 0.3) | -1.6 (-3.5 / 0.5) | -2.4 (-4.0 / -1.1) | -0.4 (-1.9 / 0.7) | -1.5 (-3.4 / 0.4) |
| B: the leg line less the rider's force line | 13.4 (7.7 / 20.1) | 4.0 (1.5 / 7.2) | 0.7 (-3.5 / 3.5) | -6.6 (-11.8 / -2.4) | -1.2 (-9.5 / 4.7) |
| B: the leg line less the system's force line | 13.6 (8.4 / 18.3) | 4.6 (1.7 / 7.0) | 0.9 (-3.4 / 3.2) | -6.6 (-11.7 / -2.4) | -1.0 (-9.5 / 4.9) |
| the system's acceleration along its path, m/s2 | 1.24 (0.58 / 1.88) | 1.67 (1.15 / 2.59) | 1.80 (0.93 / 2.50) | -0.72 (-1.59 / 0.84) | 1.19 (-1.32 / 2.37) |
| its centripetal part, m/s2 | 1.75 (0.49 / 3.80) | 2.65 (1.18 / 3.72) | 1.35 (0.78 / 2.17) | 0.85 (0.41 / 1.60) | 1.27 (0.54 / 2.90) |
| centre of mass across the deck less the feet, m (+ toward the face rail) | 0.007 (-0.062 / 0.088) | 0.025 (-0.006 / 0.041) | 0.019 (0.005 / 0.034) | 0.021 (0.015 / 0.027) | 0.021 (0.007 / 0.033) |
| centre of mass across the deck less the board's centre, m | 0.007 (-0.062 / 0.088) | 0.025 (-0.006 / 0.041) | 0.019 (0.005 / 0.034) | 0.021 (0.015 / 0.027) | 0.021 (0.007 / 0.033) |
| the rider's roll moment on the board, N m (+ toward the top of the face) | 43 (20 / 69) | 55 (26 / 81) | 24 (4 / 51) | 17 (11 / 22) | 21 (10 / 59) |
| its lever, the moment over the contact force, m | 0.056 (0.027 / 0.114) | 0.097 (0.033 / 0.135) | 0.035 (0.006 / 0.072) | 0.022 (0.015 / 0.030) | 0.027 (0.013 / 0.102) |
| the ankle abs aT, N m (the sole 96) | 38 (17 / 65) | 53 (26 / 94) | 24 (6 / 51) | 17 (12 / 21) | 20 (11 / 57) |
| the leg line off the rider's force line, 3-D, deg | 14.0 (8.5 / 21.1) | 7.3 (3.1 / 10.9) | 4.5 (2.3 / 7.2) | 8.5 (4.9 / 13.3) | 6.3 (3.1 / 11.9) |
| the most the sole allows off it, asin(96 / (cf L)), deg | 12.6 (10.2 / 17.3) | 15.2 (11.0 / 19.1) | 14.5 (13.1 / 16.9) | 13.1 (12.2 / 13.9) | 13.6 (12.0 / 17.1) |
| control 3: the contact force over m_r (a_r + g y), magnitudes | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) |

Over tS 0.5-3 s: |aT| p50 20, p90 57 N m; the leg line off the rider's force line p50 6.3 deg, the sole's allowance p50 13.6 deg.

## `hisway:lean15` (`p22/P2`): 15 rides; the board's heading from straight down the face p50 over tS 0.5-3 s 25.9 deg; `rBank` within 0.1 deg of the ask on 2130 of 2130 steps over tS 0.5-3 s

| quantity | 0-0.5 s (n 435) | 0.5-1 s (n 436) | 1-2 s (n 840) | 2-3 s (n 854) | 0.5-3 s pooled (n 2130) |
|---|---|---|---|---|---|
| A: the lean asked (`ask`) | 12.5 (1.4 / 15.0) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) |
| A: the balance's target bank (`rBank`) | 11.6 (0.8 / 14.9) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) | 15.0 (15.0 / 15.0) |
| A: its reference roll of the board (`rRoll`) | 12.2 (0.8 / 15.3) | 14.9 (14.0 / 17.9) | 13.7 (11.9 / 18.0) | 11.7 (10.2 / 12.5) | 12.4 (10.6 / 16.8) |
| A: its estimate of the bank (`pBank`) | 3.3 (0.0 / 9.8) | 2.4 (-2.2 / 6.6) | -1.8 (-6.6 / 1.4) | 2.6 (-0.8 / 5.4) | 0.8 (-4.4 / 5.1) |
| A: the body's `bank` (the game's, sway left out) | 3.0 (0.2 / 5.5) | 0.9 (-3.5 / 5.2) | -3.2 (-7.2 / 0.1) | 1.9 (-1.5 / 4.7) | -0.2 (-5.6 / 4.2) |
| A: the leg line (centre of mass less the feet) from the vertical | 3.0 (0.1 / 5.6) | 1.0 (-3.6 / 5.2) | -3.3 (-7.4 / 0.1) | 1.9 (-1.6 / 4.7) | -0.2 (-5.7 / 4.2) |
| A: the rider's own force line (`cf`) | -3.1 (-6.9 / -0.7) | -6.2 (-9.0 / -1.7) | -6.7 (-10.7 / -3.5) | -0.5 (-3.7 / 1.9) | -4.4 (-9.2 / 1.0) |
| A: the system's force line | -3.1 (-7.7 / -0.3) | -6.2 (-8.8 / -1.8) | -6.8 (-10.5 / -3.6) | -0.5 (-3.7 / 1.9) | -4.3 (-9.2 / 1.1) |
| A: of which the path's speed-up | -1.1 (-1.9 / -0.6) | -1.9 (-2.9 / -1.2) | -0.9 (-1.8 / -0.1) | -0.1 (-0.4 / 0.1) | -0.5 (-2.1 / 0.0) |
| A: of which the turn (centripetal) | -1.8 (-6.7 / 0.7) | -4.4 (-6.5 / 0.5) | -6.1 (-9.0 / -2.7) | -0.5 (-3.6 / 2.1) | -3.7 (-7.8 / 1.3) |
| A: the leg line less the rider's force line | 6.1 (2.2 / 11.0) | 7.0 (3.0 / 10.6) | 3.5 (0.6 / 6.5) | 2.5 (1.9 / 3.2) | 2.9 (1.6 / 7.9) |
| A: the leg line less the system's force line | 6.1 (3.3 / 9.7) | 7.2 (3.4 / 9.5) | 3.6 (1.0 / 5.9) | 2.5 (1.9 / 3.1) | 2.9 (1.7 / 7.5) |
| A: the ask less the body's `bank` (the shortfall) | 8.1 (0.6 / 13.0) | 14.1 (9.8 / 18.5) | 18.2 (14.9 / 22.2) | 13.1 (10.3 / 16.5) | 15.2 (10.8 / 20.6) |
| B: the leg line from the vertical | 5.9 (-0.5 / 12.1) | -6.7 (-13.0 / -3.4) | -12.0 (-15.1 / -7.2) | -5.1 (-9.7 / 0.4) | -8.0 (-14.2 / -2.3) |
| B: the rider's own force line | -7.8 (-11.0 / -4.9) | -10.9 (-15.4 / -8.0) | -12.1 (-17.3 / -6.9) | 2.6 (-5.8 / 8.4) | -8.3 (-15.6 / 6.4) |
| B: the system's force line | -7.4 (-11.4 / -4.3) | -11.2 (-15.6 / -8.5) | -12.0 (-17.3 / -6.7) | 2.6 (-5.7 / 8.4) | -8.5 (-15.8 / 6.4) |
| B: of which the path's speed-up | -6.2 (-9.3 / -3.3) | -10.1 (-13.7 / -6.5) | -9.9 (-15.0 / -4.4) | 3.3 (-4.4 / 7.8) | -6.5 (-13.5 / 6.0) |
| B: of which the turn (centripetal) | -1.0 (-3.9 / 0.3) | -1.6 (-3.5 / 0.5) | -2.4 (-4.0 / -1.1) | -0.4 (-1.9 / 0.7) | -1.5 (-3.4 / 0.4) |
| B: the leg line less the rider's force line | 13.4 (7.7 / 20.1) | 4.0 (1.5 / 7.2) | 0.7 (-3.4 / 3.5) | -6.6 (-11.8 / -2.4) | -1.2 (-9.5 / 4.8) |
| B: the leg line less the system's force line | 13.6 (8.4 / 18.3) | 4.6 (1.7 / 7.0) | 0.9 (-3.4 / 3.2) | -6.7 (-11.8 / -2.3) | -1.0 (-9.5 / 4.9) |
| the system's acceleration along its path, m/s2 | 1.24 (0.58 / 1.88) | 1.67 (1.15 / 2.59) | 1.80 (0.93 / 2.51) | -0.72 (-1.59 / 0.84) | 1.19 (-1.31 / 2.37) |
| its centripetal part, m/s2 | 1.75 (0.49 / 3.80) | 2.65 (1.18 / 3.72) | 1.35 (0.78 / 2.17) | 0.84 (0.41 / 1.59) | 1.27 (0.54 / 2.90) |
| centre of mass across the deck less the feet, m (+ toward the face rail) | 0.007 (-0.062 / 0.088) | 0.025 (-0.006 / 0.041) | 0.019 (0.005 / 0.034) | 0.022 (0.015 / 0.027) | 0.021 (0.007 / 0.033) |
| centre of mass across the deck less the board's centre, m | 0.007 (-0.062 / 0.088) | 0.025 (-0.006 / 0.041) | 0.019 (0.005 / 0.034) | 0.022 (0.015 / 0.027) | 0.021 (0.007 / 0.033) |
| the rider's roll moment on the board, N m (+ toward the top of the face) | 43 (20 / 69) | 55 (26 / 81) | 24 (4 / 51) | 18 (11 / 22) | 21 (10 / 59) |
| its lever, the moment over the contact force, m | 0.056 (0.027 / 0.113) | 0.097 (0.033 / 0.135) | 0.035 (0.006 / 0.072) | 0.022 (0.015 / 0.030) | 0.028 (0.014 / 0.102) |
| the ankle abs aT, N m (the sole 96) | 38 (17 / 64) | 53 (26 / 94) | 24 (6 / 51) | 17 (12 / 22) | 21 (11 / 57) |
| the leg line off the rider's force line, 3-D, deg | 14.0 (8.5 / 21.1) | 7.3 (3.1 / 10.9) | 4.5 (2.4 / 7.2) | 8.5 (4.9 / 13.3) | 6.3 (3.2 / 11.9) |
| the most the sole allows off it, asin(96 / (cf L)), deg | 12.6 (10.2 / 17.3) | 15.2 (11.0 / 19.1) | 14.5 (13.1 / 16.9) | 13.1 (12.2 / 13.9) | 13.6 (12.0 / 17.1) |
| control 3: the contact force over m_r (a_r + g y), magnitudes | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) | 1.000 (1.000 / 1.000) |

Over tS 0.5-3 s: |aT| p50 21, p90 57 N m; the leg line off the rider's force line p50 6.3 deg, the sole's allowance p50 13.6 deg.

