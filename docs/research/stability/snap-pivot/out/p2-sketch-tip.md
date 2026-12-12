# The lean's own pace (3.9s phase 2, the corrected line: FIT=2; a sketch, not the game)

A body on a loaded leg leans only as fast as its feet move out from under it, and the fins resist that drift. The sketch leaves the board's own mass out, so the lean's rate is the rate at which the fins give what the hull does not: the side force W tan(lean) − M/h, less the hull's share at the rail it has. Flat water, the load at 1, the speed held, the weight 0.55 m from the tail. Each lean starts with a press on the outside rail (60 N m for 0.10 s; the feet's edge is 93 N m).

## 1. What the law is, and what it is not checked against

The law is three things together: the balance line (W tan(lean) − M/h is the side force the water must give, checked against 3.9r's rows in `p1-sketch-validate.md`), the game's fin law (`finlaw.py`), and the feet's sideways speed against the body's, h cos(lean) × the lean's rate. It cannot be checked by running it on measured rails and slips: one degree of fin attack is 10–16°/s of lean, the rows' slip is the board's centre's and not the fins', and the law is unstable by nature (a lean that leads grows), so a run started from a measured lean leaves the rows within 0.2 s. Its times are a sketch's. The probe measures them.

## 2. Why the lean waits, and why it then runs past the ask

The lean's rate (°/s) by the lean, with the rail kept a fixed 4° behind the body (the first climbs' drop holds it 3–5.6° behind, `p1-drop.md`) and the nose on the path. A positive rate tips the body in; a negative one stands it back up. Where the rate changes from + to − going up, the lean waits; where it changes from − to +, it runs away.

| speed m/s | 5° | 10° | 14° | 17° | 20° | 25° | 30° | 35° | 40° | 45° |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 7 | +24 | +17 | +15 | +14 | +14 | +17 | +24 | +45 | +79 | +156 |
| 9.4 | +18 | +7 | -2 | -5 | -7 | -9 | -11 | -8 | +28 | +92 |
| 10.3 | +16 | +4 | -6 | -9 | -11 | -16 | -19 | -20 | +14 | +68 |

The same with the rail as far behind as the ankle's rest goes (0.25 rad and the spring's give):

| speed m/s | 5° | 10° | 14° | 17° | 20° | 25° | 30° | 35° | 40° | 45° |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 7 | +33 | +65 | +95 | +99 | +102 | +111 | +126 | +152 | +196 | +547 |
| 9.4 | +25 | +50 | +71 | +72 | +73 | +77 | +85 | +98 | +119 | +157 |
| 10.3 | +23 | +45 | +65 | +66 | +67 | +69 | +74 | +85 | +103 | +134 |

## 3. What holds the lean at its top

The rail kept at 45° or under (its bite is 48°). What the hull cannot give there the fins must, and the weight must sit where the two make no yaw (the hull's force acts 0.64 m from the tail, the fins' 0.30 m).

| top of the lean ° | speed m/s | rail ° | the hull gives (weights) | the fins must give (weights) | the nose into the turn for that ° | the weight's station m |
| --- | --- | --- | --- | --- | --- | --- |
| 35 | 5 | 40.3 | 0.63 | 0.00 | 0.0 | 0.64 |
| 35 | 7 | 35.1 | 0.58 | 0.00 | 0.3 | 0.64 |
| 35 | 9.4 | 30.7 | 0.52 | 0.00 | 0.3 | 0.64 |
| 35 | 10.3 | 29.3 | 0.50 | 0.00 | 0.2 | 0.64 |
| 40 | 5 | 45.0 | 0.74 | 0.03 | 2.2 | 0.63 |
| 40 | 7 | 43.5 | 0.71 | 0.00 | 0.5 | 0.64 |
| 40 | 9.4 | 38.3 | 0.64 | 0.00 | 0.7 | 0.64 |
| 40 | 10.3 | 36.1 | 0.62 | 0.00 | 0.6 | 0.64 |
| 45 | 5 | 45.0 | 0.74 | 0.18 | past the stall: 35 | 0.57 |
| 45 | 7 | 45.0 | 0.75 | 0.12 | 6.2 | 0.59 |
| 45 | 9.4 | 45.0 | 0.75 | 0.04 | 2.3 | 0.62 |
| 45 | 10.3 | 45.0 | 0.75 | 0.01 | 1.3 | 0.64 |
| 50 | 5 | 45.0 | 0.74 | 0.36 | past the stall: 62 | 0.53 |
| 50 | 7 | 45.0 | 0.75 | 0.29 | past the stall: 34 | 0.54 |
| 50 | 9.4 | 45.0 | 0.75 | 0.21 | 7.8 | 0.57 |
| 50 | 10.3 | 45.0 | 0.75 | 0.17 | 5.7 | 0.58 |

## 4. A lean made at a pace and stopped

The lean is asked for at a pace, eased to nothing at its top over 0.12 s. The rail goes where the hull leaves the fins just the drift of that pace: held back while the body tips, brought in to stop it (at 45°/s at most, the pace the rows show; within the ankle's range; never past 45°). What the rail cannot give yet, the nose may (at 60°/s, within what the legs' 100 N m holds against the fins). 80°/s is the pace today's ask is eased in at (`LEAN_IN_RATE`). "Not held": the lean passes its top by more than 2° or does not stay within 2° of it.

| the way | top ° | pace asked °/s | speed m/s | half the top by s | within 2° of the top by s | fastest lean °/s | the nose, most out / most in ° | held |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| the feet alone: the rail held back, then brought in under the body | 40 | 60 | 5 | 0.09 | 0.13 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 40 | 60 | 7 | 0.30 | 0.43 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 40 | 60 | 9.4 | 0.41 | 0.63 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 40 | 60 | 10.3 | 0.45 | 0.69 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 40 | 80 | 5 | 0.09 | 0.13 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 40 | 80 | 7 | 0.27 | 0.35 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 40 | 80 | 9.4 | 0.39 | 0.56 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 40 | 80 | 10.3 | 0.45 | 0.65 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 45 | 60 | 5 | 0.10 | 0.13 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 45 | 60 | 7 | 0.33 | 0.44 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 45 | 60 | 9.4 | 0.45 | 0.66 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 45 | 60 | 10.3 | 0.50 | 0.73 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 45 | 80 | 5 | 0.10 | 0.13 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 45 | 80 | 7 | 0.29 | 0.36 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 45 | 80 | 9.4 | 0.42 | 0.58 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 45 | 80 | 10.3 | 0.48 | 0.68 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 50 | 60 | 5 | 0.10 | 0.14 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 50 | 60 | 7 | 0.35 | 0.44 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 50 | 60 | 9.4 | 0.49 | 0.68 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 50 | 60 | 10.3 | 0.53 | 0.75 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 50 | 80 | 5 | 0.10 | 0.14 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 50 | 80 | 7 | 0.31 | 0.37 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 50 | 80 | 9.4 | 0.45 | 0.60 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 50 | 80 | 10.3 | 0.52 | 0.71 | runs away | 0.0 / 0.0 | not held |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 40 | 60 | 5 | 0.09 | 0.13 | runs away | 0.0 / 4.2 | not held |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 40 | 60 | 7 | 0.32 | 0.69 | 98 | 0.0 / 7.8 | yes |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 40 | 60 | 9.4 | 0.42 | 0.79 | 62 | 0.0 / 3.5 | yes |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 40 | 60 | 10.3 | 0.46 | 0.83 | 60 | 0.0 / 2.8 | yes |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 40 | 80 | 5 | 0.09 | 0.13 | runs away | 0.0 / 4.2 | not held |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 40 | 80 | 7 | 0.28 | 0.48 | runs away | 0.0 / 12.1 | not held |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 40 | 80 | 9.4 | 0.39 | 0.71 | 80 | 0.0 / 5.2 | yes |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 40 | 80 | 10.3 | 0.45 | 0.78 | 80 | 0.0 / 3.7 | yes |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 45 | 60 | 5 | 0.10 | 0.13 | runs away | 0.0 / 4.2 | not held |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 45 | 60 | 7 | 0.36 | 0.78 | 98 | 0.0 / 12.0 | yes |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 45 | 60 | 9.4 | 0.46 | 0.87 | 62 | 0.0 / 5.2 | yes |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 45 | 60 | 10.3 | 0.50 | 0.91 | 60 | 0.0 / 4.0 | yes |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 45 | 80 | 5 | 0.10 | 0.13 | runs away | 0.0 / 4.2 | not held |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 45 | 80 | 7 | 0.31 | 0.48 | runs away | 0.0 / 11.9 | not held |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 45 | 80 | 9.4 | 0.42 | 0.78 | 80 | 0.0 / 6.7 | yes |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 45 | 80 | 10.3 | 0.48 | 0.84 | 80 | 0.0 / 4.9 | yes |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 50 | 60 | 5 | 0.10 | 0.14 | runs away | 0.0 / 4.2 | not held |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 50 | 60 | 7 | 0.40 | 0.71 | runs away | 0.0 / 12.1 | not held |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 50 | 60 | 9.4 | 0.50 | 0.94 | runs away | 0.0 / 6.7 | not held |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 50 | 60 | 10.3 | 0.54 | 0.99 | runs away | 0.0 / 5.6 | not held |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 50 | 80 | 5 | 0.10 | 0.14 | runs away | 0.0 / 4.2 | not held |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 50 | 80 | 7 | 0.34 | 0.49 | runs away | 0.0 / 11.9 | not held |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 50 | 80 | 9.4 | 0.45 | 0.76 | runs away | 0.0 / 6.7 | not held |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 50 | 80 | 10.3 | 0.52 | 0.85 | runs away | 0.0 / 5.6 | not held |
| the same, and the nose turned out of the turn while the body tips | 40 | 60 | 5 | 0.09 | 0.13 | runs away | 0.0 / 4.2 | not held |
| the same, and the nose turned out of the turn while the body tips | 40 | 60 | 7 | 0.32 | 0.69 | 98 | 0.7 / 7.8 | yes |
| the same, and the nose turned out of the turn while the body tips | 40 | 60 | 9.4 | 0.36 | 0.73 | 62 | 1.8 / 3.5 | yes |
| the same, and the nose turned out of the turn while the body tips | 40 | 60 | 10.3 | 0.37 | 0.74 | 60 | 1.9 / 2.8 | yes |
| the same, and the nose turned out of the turn while the body tips | 40 | 80 | 5 | 0.09 | 0.13 | runs away | 0.0 / 4.2 | not held |
| the same, and the nose turned out of the turn while the body tips | 40 | 80 | 7 | 0.27 | 0.47 | runs away | 1.7 / 12.1 | not held |
| the same, and the nose turned out of the turn while the body tips | 40 | 80 | 9.4 | 0.31 | 0.63 | 80 | 2.7 / 5.2 | yes |
| the same, and the nose turned out of the turn while the body tips | 40 | 80 | 10.3 | 0.31 | 0.63 | 80 | 2.8 / 3.9 | yes |
| the same, and the nose turned out of the turn while the body tips | 45 | 60 | 5 | 0.10 | 0.13 | runs away | 0.0 / 4.2 | not held |
| the same, and the nose turned out of the turn while the body tips | 45 | 60 | 7 | 0.36 | 0.77 | 98 | 0.7 / 12.0 | yes |
| the same, and the nose turned out of the turn while the body tips | 45 | 60 | 9.4 | 0.40 | 0.82 | 62 | 1.8 / 5.2 | yes |
| the same, and the nose turned out of the turn while the body tips | 45 | 60 | 10.3 | 0.41 | 0.83 | 60 | 1.9 / 4.0 | yes |
| the same, and the nose turned out of the turn while the body tips | 45 | 80 | 5 | 0.10 | 0.13 | runs away | 0.0 / 4.2 | not held |
| the same, and the nose turned out of the turn while the body tips | 45 | 80 | 7 | 0.30 | 0.47 | runs away | 1.7 / 11.9 | not held |
| the same, and the nose turned out of the turn while the body tips | 45 | 80 | 9.4 | 0.34 | 0.69 | 80 | 2.7 / 6.7 | yes |
| the same, and the nose turned out of the turn while the body tips | 45 | 80 | 10.3 | 0.34 | 0.70 | 80 | 2.8 / 5.2 | yes |
| the same, and the nose turned out of the turn while the body tips | 50 | 60 | 5 | 0.10 | 0.14 | runs away | 0.0 / 4.2 | not held |
| the same, and the nose turned out of the turn while the body tips | 50 | 60 | 7 | 0.40 | 0.71 | runs away | 0.7 / 12.1 | not held |
| the same, and the nose turned out of the turn while the body tips | 50 | 60 | 9.4 | 0.45 | 0.88 | runs away | 1.8 / 6.7 | not held |
| the same, and the nose turned out of the turn while the body tips | 50 | 60 | 10.3 | 0.46 | 0.91 | runs away | 1.9 / 5.6 | not held |
| the same, and the nose turned out of the turn while the body tips | 50 | 80 | 5 | 0.10 | 0.14 | runs away | 0.0 / 4.2 | not held |
| the same, and the nose turned out of the turn while the body tips | 50 | 80 | 7 | 0.33 | 0.48 | runs away | 1.7 / 11.9 | not held |
| the same, and the nose turned out of the turn while the body tips | 50 | 80 | 9.4 | 0.37 | 0.68 | runs away | 2.7 / 6.7 | not held |
| the same, and the nose turned out of the turn while the body tips | 50 | 80 | 10.3 | 0.38 | 0.71 | runs away | 2.8 / 5.6 | not held |
| the same, and the weight eased back so the fins carry the top without the legs | 40 | 60 | 5 | 0.09 | 0.13 | runs away | 0.0 / 4.2 | not held |
| the same, and the weight eased back so the fins carry the top without the legs | 40 | 60 | 7 | 0.32 | 0.69 | 98 | 0.7 / 7.8 | yes |
| the same, and the weight eased back so the fins carry the top without the legs | 40 | 60 | 9.4 | 0.36 | 0.73 | 62 | 1.8 / 3.5 | yes |
| the same, and the weight eased back so the fins carry the top without the legs | 40 | 60 | 10.3 | 0.37 | 0.74 | 60 | 1.9 / 2.8 | yes |
| the same, and the weight eased back so the fins carry the top without the legs | 40 | 80 | 5 | 0.09 | 0.13 | runs away | 0.0 / 4.2 | not held |
| the same, and the weight eased back so the fins carry the top without the legs | 40 | 80 | 7 | 0.27 | 0.47 | runs away | 1.7 / 12.4 | not held |
| the same, and the weight eased back so the fins carry the top without the legs | 40 | 80 | 9.4 | 0.31 | 0.63 | 80 | 2.7 / 5.2 | yes |
| the same, and the weight eased back so the fins carry the top without the legs | 40 | 80 | 10.3 | 0.31 | 0.63 | 80 | 2.8 / 3.9 | yes |
| the same, and the weight eased back so the fins carry the top without the legs | 45 | 60 | 5 | 0.10 | 0.13 | runs away | 0.0 / 4.2 | not held |
| the same, and the weight eased back so the fins carry the top without the legs | 45 | 60 | 7 | 0.36 | 0.77 | 98 | 0.7 / 12.0 | yes |
| the same, and the weight eased back so the fins carry the top without the legs | 45 | 60 | 9.4 | 0.40 | 0.82 | 62 | 1.8 / 5.2 | yes |
| the same, and the weight eased back so the fins carry the top without the legs | 45 | 60 | 10.3 | 0.41 | 0.83 | 60 | 1.9 / 4.0 | yes |
| the same, and the weight eased back so the fins carry the top without the legs | 45 | 80 | 5 | 0.10 | 0.13 | runs away | 0.0 / 4.2 | not held |
| the same, and the weight eased back so the fins carry the top without the legs | 45 | 80 | 7 | 0.30 | 0.47 | runs away | 1.7 / 11.9 | not held |
| the same, and the weight eased back so the fins carry the top without the legs | 45 | 80 | 9.4 | 0.34 | 0.69 | 80 | 2.7 / 6.8 | yes |
| the same, and the weight eased back so the fins carry the top without the legs | 45 | 80 | 10.3 | 0.34 | 0.70 | 80 | 2.8 / 5.2 | yes |
| the same, and the weight eased back so the fins carry the top without the legs | 50 | 60 | 5 | 0.10 | 0.14 | runs away | 0.0 / 4.2 | not held |
| the same, and the weight eased back so the fins carry the top without the legs | 50 | 60 | 7 | 0.40 | 0.71 | runs away | 0.7 / 12.9 | not held |
| the same, and the weight eased back so the fins carry the top without the legs | 50 | 60 | 9.4 | 0.45 | 0.90 | 62 | 1.8 / 8.4 | yes |
| the same, and the weight eased back so the fins carry the top without the legs | 50 | 60 | 10.3 | 0.46 | 0.91 | 60 | 1.9 / 6.4 | yes |
| the same, and the weight eased back so the fins carry the top without the legs | 50 | 80 | 5 | 0.10 | 0.14 | runs away | 0.0 / 4.2 | not held |
| the same, and the weight eased back so the fins carry the top without the legs | 50 | 80 | 7 | 0.33 | 0.48 | runs away | 1.7 / 11.9 | not held |
| the same, and the weight eased back so the fins carry the top without the legs | 50 | 80 | 9.4 | 0.37 | 0.75 | 80 | 2.7 / 9.1 | yes |
| the same, and the weight eased back so the fins carry the top without the legs | 50 | 80 | 10.3 | 0.38 | 0.76 | 80 | 2.8 / 7.0 | yes |
