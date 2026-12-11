# 3.9q phase 18: the lean asked toward the face (amendment AA.4; `tools/p18body.py`)

`p21/T10`, Big seeds [1, 2, 3, 4]. U.7's rides; steps standing, tS 0.25-3 s unless said. Leans + toward the face.

## The falls, placed

| script | rides (face side: +1 the board's left up the face) | falls | at the crest / across the face / below the face | capture point leaves up / down the face | each fall: seed/wave, tS s, where, side (cT) |
|---|---|---|---|---|---|
| `hisway:slip0` | 15 ({-1: 15}) | 12 | 0 / 2 / 10 | 8 / 4 | 2/5 6.53 across the face, down (right); 1/11 6.82 below the face, down (right); 1/6 6.83 across the face, down (right); 1/5 6.92 below the face, up (right); 3/13 7.00 below the face, up (right); 2/6 7.08 below the face, up (right); 4/3 7.10 below the face, up (right); 1/9 7.13 below the face, up (right); 2/12 7.18 below the face, up (right); 2/10 7.42 below the face, up (right); 4/1 7.50 below the face, down (right); 3/3 7.70 below the face, up (right) |
| `hisway:lean10` | 15 ({-1: 15}) | 12 | 1 / 11 / 0 | 11 / 1 | 2/12 0.82 across the face, up (right); 1/6 6.30 across the face, up (right); 2/16 6.57 across the face, up (right); 1/11 6.78 across the face, up (right); 2/6 7.05 across the face, up (right); 3/13 7.15 across the face, up (right); 2/10 7.32 across the face, up (right); 4/3 7.43 across the face, up (right); 2/5 7.57 at the crest, down (right); 3/3 7.63 across the face, up (right); 1/9 7.68 across the face, up (right); 4/1 7.88 across the face, up (right) |

## The lean: asked, reached, and the stick, deg toward the face, p50 (p10 / p90)

| script | stick (steer, tS 0.25-3 s) | asked, tS 0.25-3 s | his bank, tS 0.25-3 s | bank less asked | asked, tS 0.5-3 s | his bank, tS 0.5-3 s | bank less asked |
|---|---|---|---|---|---|---|---|
| `hisway:slip0` | 0.000 (0.000 / 0.000) | 0.0 (0.0 / 0.0) | -3.3 (-9.5 / 3.3) | -3.3 (-9.5 / 3.3) | 0.0 (0.0 / 0.0) | -4.0 (-9.9 / 2.3) | -4.0 (-9.9 / 2.3) |
| `hisway:lean10` | 0.200 (0.200 / 0.200) | 10.0 (10.0 / 10.0) | 2.9 (-1.5 / 7.5) | -7.1 (-11.5 / -2.5) | 10.0 (10.0 / 10.0) | 2.8 (-1.7 / 7.7) | -7.2 (-11.7 / -2.3) |

## The yaw hand (U.7's, in the solve): N m

| script | steps | abs p50 / p90 | toward the low side p50 (p10 / p90) |
|---|---|---|---|
| `hisway:slip0` | 2490 | 4.0 / 15.8 | 3.2 (-2.3 / 15.2) |
| `hisway:lean10` | 2358 | 4.8 / 19.6 | 3.4 (-2.8 / 16.3) |

## The pair (Z.0): p50 (p10 / p90), N m

| script | substeps paired / apart / not standing (paired share) | bank hand qH | through the rider about rollAxis | about across | along the leg |
|---|---|---|---|---|---|
| `hisway:slip0` | 0 / 0 / 0 (-) | - (- / -) | - (- / -) | - (- / -) | - (- / -) |
| `hisway:lean10` | 0 / 0 / 0 (-) | - (- / -) | - (- / -) | - (- / -) | - (- / -) |

## The reserve: each ride's lowest, from the stand to the fall or 8 s

| script | p50 (p10 / p90) | under 0.3 | limiter at the last standing step before each fall | against its reference on the same wave: lowest down by more than 0.10 / up by more than 0.10; falls new or 0.25 s or more sooner / gone or 0.25 s or more later |
|---|---|---|---|---|
| `hisway:slip0` | 0.049 (0.012 / 0.330) | 12 of 15 | {'margin': 10, 'posture': 2} | - |
| `hisway:lean10` | 0.013 (0.000 / 0.329) | 12 of 15 | {'margin': 9, 'posture': 2, 'grip': 1} | `hisway:slip0`: 1 / 1; 3 / 5 |

## The body (`bd`), in the face's frame: p50 (p10 / p90)

| script | steps | centre of mass less the uphill rail along s, m | less the feet along s, m | leg lean from the face's normal toward s, deg | from the vertical toward s, deg (tS 0.25-1 s; 1-3 s p50) | ankle aT, N m |
|---|---|---|---|---|---|---|
| `hisway:slip0` | 2490 | 0.140 (0.070 / 0.218) | 0.033 (-0.009 / 0.180) | 3.5 (-0.9 / 16.5) | -9.7 (-15.9 / 0.8) (-8.1; -10.4) | -11 (-46 / 4) |
| `hisway:lean10` | 2358 | 0.160 (0.115 / 0.224) | 0.069 (0.031 / 0.195) | 7.3 (3.3 / 18.5) | -5.4 (-12.4 / 3.0) (-3.8; -6.1) | -36 (-60 / -27) |

- `hisway:lean10` against `hisway:slip0`: his bank toward the face p50 over tS 0.5-3 s +6.9 deg; the lean from the vertical toward s p50 +4.3 deg
