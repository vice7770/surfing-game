# 3.9q phase 18: the lean asked toward the face (amendment AA.4; `tools/p18body.py`)

`p20/R`, Big seeds [1, 2, 3, 4]. U.7's rides; steps standing, tS 0.25-3 s unless said. Leans + toward the face.

## The falls, placed

| script | rides (face side: +1 the board's left up the face) | falls | at the crest / across the face / below the face | capture point leaves up / down the face | each fall: seed/wave, tS s, where, side (cT) |
|---|---|---|---|---|---|
| `hisway:slip0` | 15 ({-1: 15}) | 3 | 0 / 1 / 2 | 3 / 0 | 2/5 7.15 across the face, up (right); 3/13 7.28 below the face, up (left); 4/3 7.98 below the face, up (right) |
| `hisway:lean10` | 15 ({-1: 15}) | 9 | 0 / 6 / 3 | 9 / 0 | 2/12 0.82 across the face, up (right); 1/6 6.73 across the face, up (right); 2/16 7.12 across the face, up (right); 2/5 7.22 across the face, up (right); 1/5 7.33 below the face, up (right); 1/11 7.52 across the face, up (right); 2/6 7.52 across the face, up (right); 3/13 7.53 below the face, up (right); 4/3 7.67 below the face, up (right) |
| `hisway:lean15` | 15 ({-1: 15}) | 10 | 0 / 8 / 2 | 10 / 0 | 2/12 0.58 across the face, up (right); 1/11 0.82 across the face, up (right); 2/16 0.92 across the face, up (right); 1/6 6.53 across the face, up (right); 1/9 7.15 below the face, up (right); 4/3 7.23 below the face, up (right); 2/6 7.25 across the face, up (right); 3/13 7.30 across the face, up (right); 2/10 7.42 across the face, up (right); 1/5 7.88 across the face, up (right) |

## The lean: asked, reached, and the stick, deg toward the face, p50 (p10 / p90)

| script | stick (steer, tS 0.25-3 s) | asked, tS 0.25-3 s | his bank, tS 0.25-3 s | bank less asked | asked, tS 0.5-3 s | his bank, tS 0.5-3 s | bank less asked |
|---|---|---|---|---|---|---|---|
| `hisway:slip0` | 0.000 (0.000 / 0.000) | 0.0 (0.0 / 0.0) | -6.8 (-11.7 / 1.2) | -6.8 (-11.7 / 1.2) | 0.0 (0.0 / 0.0) | -7.3 (-11.9 / -2.7) | -7.3 (-11.9 / -2.7) |
| `hisway:lean10` | 0.200 (0.200 / 0.200) | 10.0 (10.0 / 10.0) | 1.5 (-2.4 / 4.4) | -8.5 (-12.4 / -5.5) | 10.0 (10.0 / 10.0) | 1.2 (-2.5 / 4.3) | -8.8 (-12.5 / -5.7) |
| `hisway:lean15` | 0.300 (0.300 / 0.300) | 15.0 (15.0 / 15.0) | 3.9 (-0.6 / 8.0) | -11.0 (-15.6 / -7.0) | 15.0 (15.0 / 15.0) | 3.8 (-0.8 / 8.2) | -11.2 (-15.8 / -6.8) |

## The yaw hand (U.7's, in the solve): N m

| script | steps | abs p50 / p90 | toward the low side p50 (p10 / p90) |
|---|---|---|---|
| `hisway:slip0` | 2490 | 4.1 / 15.8 | 3.5 (-1.3 / 15.5) |
| `hisway:lean10` | 2358 | 5.0 / 19.9 | 3.7 (-2.7 / 17.0) |
| `hisway:lean15` | 2086 | 6.1 / 23.3 | 4.4 (-5.8 / 18.3) |

## The pair (Z.0): p50 (p10 / p90), N m

| script | substeps paired / apart / not standing (paired share) | bank hand qH | through the rider about rollAxis | about across | along the leg |
|---|---|---|---|---|---|
| `hisway:slip0` | 0 / 0 / 0 (-) | - (- / -) | - (- / -) | - (- / -) | - (- / -) |
| `hisway:lean10` | 0 / 0 / 0 (-) | - (- / -) | - (- / -) | - (- / -) | - (- / -) |
| `hisway:lean15` | 0 / 0 / 0 (-) | - (- / -) | - (- / -) | - (- / -) | - (- / -) |

## The reserve: each ride's lowest, from the stand to the fall or 8 s

| script | p50 (p10 / p90) | under 0.3 | limiter at the last standing step before each fall | against its reference on the same wave: lowest down by more than 0.10 / up by more than 0.10; falls new or 0.25 s or more sooner / gone or 0.25 s or more later |
|---|---|---|---|---|
| `hisway:slip0` | 0.088 (0.000 / 0.349) | 10 of 15 | {'margin': 2, 'grip': 1} | - |
| `hisway:lean10` | 0.018 (0.000 / 0.337) | 12 of 15 | {'margin': 7, 'grip': 2} | `hisway:slip0`: 4 / 1; 7 / 1 |
| `hisway:lean15` | 0.019 (0.002 / 0.235) | 13 of 15 | {'margin': 10} | `hisway:slip0`: 5 / 0; 9 / 1 |

## The body (`bd`), in the face's frame: p50 (p10 / p90)

| script | steps | centre of mass less the uphill rail along s, m | less the feet along s, m | leg lean from the face's normal toward s, deg | from the vertical toward s, deg (tS 0.25-1 s; 1-3 s p50) | ankle aT, N m |
|---|---|---|---|---|---|---|
| `hisway:slip0` | 2490 | 0.133 (0.055 / 0.217) | 0.024 (-0.027 / 0.180) | 2.5 (-2.8 / 16.5) | -10.8 (-16.5 / -0.7) (-8.1; -11.4) | 4 (-46 / 17) |
| `hisway:lean10` | 2358 | 0.155 (0.110 / 0.225) | 0.060 (0.017 / 0.195) | 6.4 (1.7 / 18.5) | -6.3 (-12.9 / 1.7) (-3.8; -7.3) | -30 (-60 / -18) |
| `hisway:lean15` | 2086 | 0.165 (0.126 / 0.264) | 0.084 (0.036 / 0.241) | 8.9 (3.8 / 24.3) | -4.7 (-11.9 / 4.7) (-1.1; -6.2) | -42 (-69 / -29) |

- `hisway:lean10` against `hisway:slip0`: his bank toward the face p50 over tS 0.5-3 s +8.5 deg; the lean from the vertical toward s p50 +4.5 deg
- `hisway:lean15` against `hisway:slip0`: his bank toward the face p50 over tS 0.5-3 s +11.2 deg; the lean from the vertical toward s p50 +6.2 deg
