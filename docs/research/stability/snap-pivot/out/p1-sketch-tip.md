# The lean's own pace (3.9s phase 1; a sketch, not the game)

A body on a loaded leg leans only as fast as its feet move out from under it, and the fins resist that drift. The sketch leaves the board's own mass out, so the lean's rate is the rate at which the fins give what the hull does not: the side force W tan(lean) − M/h, less the hull's share at the rail it has. Flat water, the load at 1, the speed held, the weight 0.55 m from the tail. Each lean starts with a press on the outside rail (60 N m for 0.10 s; the feet's edge is 93 N m).

## 1. What the law is, and what it is not checked against

The law is three things together: the balance line (W tan(lean) − M/h is the side force the water must give, checked against 3.9r's rows in `p1-sketch-validate.md`), the game's fin law (`finlaw.py`), and the feet's sideways speed against the body's, h cos(lean) × the lean's rate. It cannot be checked by running it on measured rails and slips: one degree of fin attack is 10–16°/s of lean, the rows' slip is the board's centre's and not the fins', and the law is unstable by nature (a lean that leads grows), so a run started from a measured lean leaves the rows within 0.2 s. Its times are a sketch's. The probe measures them.

## 2. Why the lean waits, and why it then runs past the ask

The lean's rate (°/s) by the lean, with the rail kept a fixed 4° behind the body (the first climbs' drop holds it 3–5.6° behind, `p1-drop.md`) and the nose on the path. A positive rate tips the body in; a negative one stands it back up. Where the rate changes from + to − going up, the lean waits; where it changes from − to +, it runs away.

| speed m/s | 5° | 10° | 14° | 17° | 20° | 25° | 30° | 35° | 40° | 45° |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 7 | +22 | +6 | -4 | -8 | -9 | -4 | +8 | +37 | +79 | +127 |
| 9.4 | +16 | +5 | -3 | -7 | -9 | -7 | +2 | +24 | +58 | +90 |
| 10.3 | +16 | +4 | -4 | -7 | -8 | -8 | +2 | +22 | +51 | +84 |

The same with the rail as far behind as the ankle's rest goes (0.25 rad and the spring's give):

| speed m/s | 5° | 10° | 14° | 17° | 20° | 25° | 30° | 35° | 40° | 45° |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 7 | +33 | +65 | +95 | +98 | +98 | +104 | +118 | +141 | +183 | +520 |
| 9.4 | +25 | +50 | +71 | +72 | +73 | +77 | +87 | +102 | +126 | +166 |
| 10.3 | +23 | +45 | +65 | +66 | +67 | +71 | +79 | +94 | +114 | +152 |

## 3. What holds the lean at its top

The rail kept at 45° or under (its bite is 48°). What the hull cannot give there the fins must, and the weight must sit where the two make no yaw (the hull's force acts 0.64 m from the tail, the fins' 0.30 m).

| top of the lean ° | speed m/s | rail ° | the hull gives (weights) | the fins must give (weights) | the nose into the turn for that ° | the weight's station m |
| --- | --- | --- | --- | --- | --- | --- |
| 35 | 5 | 39.4 | 0.52 | 0.00 | 0.1 | 0.64 |
| 35 | 7 | 37.7 | 0.52 | 0.00 | 0.1 | 0.64 |
| 35 | 9.4 | 37.1 | 0.52 | 0.00 | 0.0 | 0.64 |
| 35 | 10.3 | 37.1 | 0.52 | 0.00 | 0.0 | 0.64 |
| 40 | 5 | 45.0 | 0.61 | 0.05 | 3.3 | 0.61 |
| 40 | 7 | 45.0 | 0.65 | 0.01 | 0.5 | 0.63 |
| 40 | 9.4 | 45.0 | 0.66 | 0.00 | 0.1 | 0.64 |
| 40 | 10.3 | 45.0 | 0.66 | 0.00 | 0.1 | 0.64 |
| 45 | 5 | 45.0 | 0.61 | 0.22 | past the stall: 30 | 0.55 |
| 45 | 7 | 45.0 | 0.65 | 0.18 | 5.3 | 0.57 |
| 45 | 9.4 | 45.0 | 0.66 | 0.16 | 2.7 | 0.57 |
| 45 | 10.3 | 45.0 | 0.66 | 0.16 | 2.3 | 0.57 |
| 50 | 5 | 45.0 | 0.61 | 0.41 | past the stall: 51 | 0.50 |
| 50 | 7 | 45.0 | 0.65 | 0.37 | 11.6 | 0.52 |
| 50 | 9.4 | 45.0 | 0.66 | 0.35 | 5.9 | 0.52 |
| 50 | 10.3 | 45.0 | 0.66 | 0.35 | 4.9 | 0.52 |

## 4. A lean made at a pace and stopped

The lean is asked for at a pace, eased to nothing at its top over 0.12 s. The rail goes where the hull leaves the fins just the drift of that pace: held back while the body tips, brought in to stop it (at 45°/s at most, the pace the rows show; within the ankle's range; never past 45°). What the rail cannot give yet, the nose may (at 60°/s, within what the legs' 100 N m holds against the fins). 80°/s is the pace today's ask is eased in at (`LEAN_IN_RATE`). "Not held": the lean passes its top by more than 2° or does not stay within 2° of it.

| the way | top ° | pace asked °/s | speed m/s | half the top by s | within 2° of the top by s | fastest lean °/s | the nose, most out / most in ° | held |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| the feet alone: the rail held back, then brought in under the body | 40 | 60 | 5 | 0.09 | 0.13 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 40 | 60 | 7 | 0.32 | 0.51 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 40 | 60 | 9.4 | 0.41 | 0.63 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 40 | 60 | 10.3 | 0.45 | 0.68 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 40 | 80 | 5 | 0.09 | 0.13 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 40 | 80 | 7 | 0.27 | 0.38 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 40 | 80 | 9.4 | 0.39 | 0.56 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 40 | 80 | 10.3 | 0.45 | 0.64 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 45 | 60 | 5 | 0.10 | 0.13 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 45 | 60 | 7 | 0.35 | 0.52 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 45 | 60 | 9.4 | 0.45 | 0.66 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 45 | 60 | 10.3 | 0.49 | 0.71 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 45 | 80 | 5 | 0.10 | 0.13 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 45 | 80 | 7 | 0.29 | 0.39 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 45 | 80 | 9.4 | 0.42 | 0.59 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 45 | 80 | 10.3 | 0.48 | 0.67 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 50 | 60 | 5 | 0.10 | 0.14 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 50 | 60 | 7 | 0.39 | 0.53 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 50 | 60 | 9.4 | 0.49 | 0.68 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 50 | 60 | 10.3 | 0.53 | 0.74 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 50 | 80 | 5 | 0.10 | 0.14 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 50 | 80 | 7 | 0.32 | 0.39 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 50 | 80 | 9.4 | 0.45 | 0.60 | runs away | 0.0 / 0.0 | not held |
| the feet alone: the rail held back, then brought in under the body | 50 | 80 | 10.3 | 0.51 | 0.69 | runs away | 0.0 / 0.0 | not held |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 40 | 60 | 5 | 0.09 | 0.13 | runs away | 0.0 / 4.3 | not held |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 40 | 60 | 7 | 0.32 | 0.69 | 98 | 0.0 / 6.4 | yes |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 40 | 60 | 9.4 | 0.42 | 0.79 | 62 | 0.0 / 3.7 | yes |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 40 | 60 | 10.3 | 0.46 | 0.83 | 60 | 0.0 / 3.2 | yes |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 40 | 80 | 5 | 0.09 | 0.13 | runs away | 0.0 / 4.3 | not held |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 40 | 80 | 7 | 0.28 | 0.60 | 98 | 0.0 / 9.8 | yes |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 40 | 80 | 9.4 | 0.39 | 0.71 | 80 | 0.0 / 5.2 | yes |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 40 | 80 | 10.3 | 0.45 | 0.77 | 80 | 0.0 / 4.1 | yes |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 45 | 60 | 5 | 0.10 | 0.13 | runs away | 0.0 / 4.3 | not held |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 45 | 60 | 7 | 0.36 | 0.78 | 98 | 0.0 / 10.0 | yes |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 45 | 60 | 9.4 | 0.46 | 0.87 | 62 | 0.0 / 5.5 | yes |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 45 | 60 | 10.3 | 0.50 | 0.92 | 60 | 0.0 / 4.6 | yes |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 45 | 80 | 5 | 0.10 | 0.13 | runs away | 0.0 / 4.3 | not held |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 45 | 80 | 7 | 0.31 | 0.52 | runs away | 0.0 / 11.6 | not held |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 45 | 80 | 9.4 | 0.42 | 0.77 | 80 | 0.0 / 6.7 | yes |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 45 | 80 | 10.3 | 0.48 | 0.84 | 80 | 0.0 / 5.5 | yes |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 50 | 60 | 5 | 0.10 | 0.14 | runs away | 0.0 / 4.3 | not held |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 50 | 60 | 7 | 0.41 | 0.74 | runs away | 0.0 / 12.1 | not held |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 50 | 60 | 9.4 | 0.50 | 0.93 | runs away | 0.0 / 6.7 | not held |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 50 | 60 | 10.3 | 0.54 | 0.97 | runs away | 0.0 / 5.6 | not held |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 50 | 80 | 5 | 0.10 | 0.14 | runs away | 0.0 / 4.3 | not held |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 50 | 80 | 7 | 0.34 | 0.53 | runs away | 0.0 / 11.6 | not held |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 50 | 80 | 9.4 | 0.46 | 0.76 | runs away | 0.0 / 6.7 | not held |
| the feet, and the nose turned into the turn to slow and hold the lean (the fins catch it) | 50 | 80 | 10.3 | 0.51 | 0.83 | runs away | 0.0 / 5.6 | not held |
| the same, and the nose turned out of the turn while the body tips | 40 | 60 | 5 | 0.09 | 0.13 | runs away | 0.0 / 4.3 | not held |
| the same, and the nose turned out of the turn while the body tips | 40 | 60 | 7 | 0.32 | 0.69 | 98 | 0.7 / 6.4 | yes |
| the same, and the nose turned out of the turn while the body tips | 40 | 60 | 9.4 | 0.36 | 0.73 | 62 | 1.8 / 3.7 | yes |
| the same, and the nose turned out of the turn while the body tips | 40 | 60 | 10.3 | 0.37 | 0.74 | 60 | 1.9 / 3.2 | yes |
| the same, and the nose turned out of the turn while the body tips | 40 | 80 | 5 | 0.09 | 0.13 | runs away | 0.0 / 4.3 | not held |
| the same, and the nose turned out of the turn while the body tips | 40 | 80 | 7 | 0.27 | 0.59 | 98 | 1.7 / 9.7 | yes |
| the same, and the nose turned out of the turn while the body tips | 40 | 80 | 9.4 | 0.31 | 0.63 | 80 | 2.8 / 5.2 | yes |
| the same, and the nose turned out of the turn while the body tips | 40 | 80 | 10.3 | 0.31 | 0.63 | 80 | 2.8 / 4.3 | yes |
| the same, and the nose turned out of the turn while the body tips | 45 | 60 | 5 | 0.10 | 0.13 | runs away | 0.0 / 4.3 | not held |
| the same, and the nose turned out of the turn while the body tips | 45 | 60 | 7 | 0.36 | 0.77 | 98 | 0.7 / 10.0 | yes |
| the same, and the nose turned out of the turn while the body tips | 45 | 60 | 9.4 | 0.41 | 0.82 | 62 | 1.8 / 5.5 | yes |
| the same, and the nose turned out of the turn while the body tips | 45 | 60 | 10.3 | 0.41 | 0.83 | 60 | 1.9 / 4.6 | yes |
| the same, and the nose turned out of the turn while the body tips | 45 | 80 | 5 | 0.10 | 0.13 | runs away | 0.0 / 4.3 | not held |
| the same, and the nose turned out of the turn while the body tips | 45 | 80 | 7 | 0.30 | 0.51 | runs away | 1.7 / 11.6 | not held |
| the same, and the nose turned out of the turn while the body tips | 45 | 80 | 9.4 | 0.34 | 0.68 | runs away | 2.8 / 6.7 | not held |
| the same, and the nose turned out of the turn while the body tips | 45 | 80 | 10.3 | 0.34 | 0.69 | 80 | 2.8 / 5.6 | yes |
| the same, and the nose turned out of the turn while the body tips | 50 | 60 | 5 | 0.10 | 0.14 | runs away | 0.0 / 4.3 | not held |
| the same, and the nose turned out of the turn while the body tips | 50 | 60 | 7 | 0.40 | 0.74 | runs away | 0.7 / 12.1 | not held |
| the same, and the nose turned out of the turn while the body tips | 50 | 60 | 9.4 | 0.45 | 0.88 | runs away | 1.8 / 6.7 | not held |
| the same, and the nose turned out of the turn while the body tips | 50 | 60 | 10.3 | 0.46 | 0.89 | runs away | 1.9 / 5.6 | not held |
| the same, and the nose turned out of the turn while the body tips | 50 | 80 | 5 | 0.10 | 0.14 | runs away | 0.0 / 4.3 | not held |
| the same, and the nose turned out of the turn while the body tips | 50 | 80 | 7 | 0.33 | 0.52 | runs away | 1.7 / 11.6 | not held |
| the same, and the nose turned out of the turn while the body tips | 50 | 80 | 9.4 | 0.37 | 0.67 | runs away | 2.8 / 6.7 | not held |
| the same, and the nose turned out of the turn while the body tips | 50 | 80 | 10.3 | 0.38 | 0.69 | runs away | 2.8 / 5.6 | not held |
| the same, and the weight eased back so the fins carry the top without the legs | 40 | 60 | 5 | 0.09 | 0.13 | runs away | 0.0 / 4.3 | not held |
| the same, and the weight eased back so the fins carry the top without the legs | 40 | 60 | 7 | 0.32 | 0.69 | 98 | 0.7 / 6.4 | yes |
| the same, and the weight eased back so the fins carry the top without the legs | 40 | 60 | 9.4 | 0.36 | 0.73 | 62 | 1.8 / 3.7 | yes |
| the same, and the weight eased back so the fins carry the top without the legs | 40 | 60 | 10.3 | 0.37 | 0.74 | 60 | 1.9 / 3.2 | yes |
| the same, and the weight eased back so the fins carry the top without the legs | 40 | 80 | 5 | 0.09 | 0.13 | runs away | 0.0 / 4.3 | not held |
| the same, and the weight eased back so the fins carry the top without the legs | 40 | 80 | 7 | 0.27 | 0.59 | 98 | 1.7 / 9.7 | yes |
| the same, and the weight eased back so the fins carry the top without the legs | 40 | 80 | 9.4 | 0.31 | 0.63 | 80 | 2.8 / 5.2 | yes |
| the same, and the weight eased back so the fins carry the top without the legs | 40 | 80 | 10.3 | 0.31 | 0.63 | 80 | 2.8 / 4.3 | yes |
| the same, and the weight eased back so the fins carry the top without the legs | 45 | 60 | 5 | 0.10 | 0.13 | runs away | 0.0 / 4.3 | not held |
| the same, and the weight eased back so the fins carry the top without the legs | 45 | 60 | 7 | 0.36 | 0.77 | 98 | 0.7 / 10.0 | yes |
| the same, and the weight eased back so the fins carry the top without the legs | 45 | 60 | 9.4 | 0.41 | 0.82 | 62 | 1.8 / 5.5 | yes |
| the same, and the weight eased back so the fins carry the top without the legs | 45 | 60 | 10.3 | 0.41 | 0.83 | 60 | 1.9 / 4.6 | yes |
| the same, and the weight eased back so the fins carry the top without the legs | 45 | 80 | 5 | 0.10 | 0.13 | runs away | 0.0 / 4.3 | not held |
| the same, and the weight eased back so the fins carry the top without the legs | 45 | 80 | 7 | 0.30 | 0.51 | runs away | 1.7 / 11.6 | not held |
| the same, and the weight eased back so the fins carry the top without the legs | 45 | 80 | 9.4 | 0.34 | 0.69 | 80 | 2.8 / 6.9 | yes |
| the same, and the weight eased back so the fins carry the top without the legs | 45 | 80 | 10.3 | 0.34 | 0.70 | 80 | 2.8 / 5.7 | yes |
| the same, and the weight eased back so the fins carry the top without the legs | 50 | 60 | 5 | 0.10 | 0.14 | runs away | 0.0 / 4.3 | not held |
| the same, and the weight eased back so the fins carry the top without the legs | 50 | 60 | 7 | 0.40 | 0.74 | runs away | 0.7 / 12.2 | not held |
| the same, and the weight eased back so the fins carry the top without the legs | 50 | 60 | 9.4 | 0.45 | 0.90 | 62 | 1.8 / 8.0 | yes |
| the same, and the weight eased back so the fins carry the top without the legs | 50 | 60 | 10.3 | 0.46 | 0.91 | 60 | 1.9 / 6.8 | yes |
| the same, and the weight eased back so the fins carry the top without the legs | 50 | 80 | 5 | 0.10 | 0.14 | runs away | 0.0 / 4.3 | not held |
| the same, and the weight eased back so the fins carry the top without the legs | 50 | 80 | 7 | 0.33 | 0.52 | runs away | 1.7 / 11.6 | not held |
| the same, and the weight eased back so the fins carry the top without the legs | 50 | 80 | 9.4 | 0.37 | 0.75 | 80 | 2.8 / 9.2 | yes |
| the same, and the weight eased back so the fins carry the top without the legs | 50 | 80 | 10.3 | 0.38 | 0.76 | 80 | 2.8 / 7.6 | yes |
