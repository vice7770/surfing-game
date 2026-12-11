# 3.9q phase 18: the lean asked toward the face (amendment AA.4; `tools/p18body.py`)

`p22/P1`, Big seeds [1, 2, 3, 4]. U.7's rides; steps standing, tS 0.25-3 s unless said. Leans + toward the face.

## The falls, placed

| script | rides (face side: +1 the board's left up the face) | falls | at the crest / across the face / below the face | capture point leaves up / down the face | each fall: seed/wave, tS s, where, side (cT) |
|---|---|---|---|---|---|
| `hisway:slip0` | 15 ({-1: 15}) | 7 | 0 / 1 / 6 | 7 / 0 | 2/5 6.80 below the face, up (right); 1/11 7.15 below the face, up (right); 4/3 7.55 below the face, up (right); 1/9 7.65 below the face, up (right); 3/13 7.65 below the face, up (right); 2/12 7.77 below the face, up (right); 2/6 7.98 across the face, up (right) |
| `hisway:lean10` | 15 ({-1: 15}) | 9 | 0 / 1 / 8 | 9 / 0 | 2/5 6.83 across the face, up (right); 1/11 7.07 below the face, up (right); 3/13 7.23 below the face, up (right); 1/9 7.27 below the face, up (right); 2/6 7.30 below the face, up (right); 4/3 7.38 below the face, up (right); 1/5 7.50 below the face, up (right); 2/10 7.65 below the face, up (right); 3/3 7.97 below the face, up (right) |
| `hisway:lean15` | 15 ({-1: 15}) | 11 | 0 / 4 / 7 | 11 / 0 | 2/12 0.77 across the face, up (right); 1/6 6.65 across the face, up (right); 2/5 6.75 across the face, up (right); 1/11 6.98 below the face, up (right); 1/5 7.10 below the face, up (right); 2/16 7.10 across the face, up (right); 2/6 7.17 below the face, up (right); 3/13 7.18 below the face, up (right); 4/3 7.27 below the face, up (right); 4/1 7.68 below the face, up (right); 3/3 7.82 below the face, up (right) |

## The lean: asked, reached, and the stick, deg toward the face, p50 (p10 / p90)

| script | stick (steer, tS 0.25-3 s) | asked, tS 0.25-3 s | his bank, tS 0.25-3 s | bank less asked | asked, tS 0.5-3 s | his bank, tS 0.5-3 s | bank less asked |
|---|---|---|---|---|---|---|---|
| `hisway:slip0` | 0.000 (0.000 / 0.000) | 0.0 (0.0 / 0.0) | -7.9 (-16.7 / 3.9) | -7.9 (-16.7 / 3.9) | 0.0 (0.0 / 0.0) | -8.8 (-17.2 / -0.9) | -8.8 (-17.2 / -0.9) |
| `hisway:lean10` | 0.200 (0.200 / 0.200) | 10.0 (10.0 / 10.0) | -1.5 (-7.0 / 2.9) | -11.5 (-17.0 / -7.0) | 10.0 (10.0 / 10.0) | -2.1 (-7.2 / 2.2) | -12.1 (-17.2 / -7.8) |
| `hisway:lean15` | 0.300 (0.300 / 0.300) | 15.0 (15.0 / 15.0) | 0.1 (-5.4 / 4.2) | -14.8 (-20.4 / -10.6) | 15.0 (15.0 / 15.0) | -0.3 (-5.6 / 4.1) | -15.3 (-20.6 / -10.8) |

## The yaw hand (U.7's, in the solve): N m

| script | steps | abs p50 / p90 | toward the low side p50 (p10 / p90) |
|---|---|---|---|
| `hisway:slip0` | 2490 | 3.9 / 17.4 | 3.1 (-2.7 / 16.8) |
| `hisway:lean10` | 2490 | 5.2 / 24.3 | 3.0 (-6.2 / 20.7) |
| `hisway:lean15` | 2355 | 5.2 / 23.8 | 2.4 (-6.6 / 20.1) |

## The pair (Z.0): p50 (p10 / p90), N m

| script | substeps paired / apart / not standing (paired share) | bank hand qH | through the rider about rollAxis | about across | along the leg |
|---|---|---|---|---|---|
| `hisway:slip0` | 0 / 0 / 0 (-) | - (- / -) | - (- / -) | - (- / -) | - (- / -) |
| `hisway:lean10` | 0 / 0 / 0 (-) | - (- / -) | - (- / -) | - (- / -) | - (- / -) |
| `hisway:lean15` | 0 / 0 / 0 (-) | - (- / -) | - (- / -) | - (- / -) | - (- / -) |

## The reserve: each ride's lowest, from the stand to the fall or 8 s

| script | p50 (p10 / p90) | under 0.3 | limiter at the last standing step before each fall | against its reference on the same wave: lowest down by more than 0.10 / up by more than 0.10; falls new or 0.25 s or more sooner / gone or 0.25 s or more later |
|---|---|---|---|---|
| `hisway:slip0` | 0.016 (0.001 / 0.349) | 10 of 15 | {'margin': 5, 'grip': 2} | - |
| `hisway:lean10` | 0.023 (0.006 / 0.349) | 11 of 15 | {'margin': 9} | `hisway:slip0`: 2 / 1; 6 / 1 |
| `hisway:lean15` | 0.016 (0.000 / 0.319) | 13 of 15 | {'margin': 11} | `hisway:slip0`: 4 / 1; 9 / 1 |

## The body (`bd`), in the face's frame: p50 (p10 / p90)

| script | steps | centre of mass less the uphill rail along s, m | less the feet along s, m | leg lean from the face's normal toward s, deg | from the vertical toward s, deg (tS 0.25-1 s; 1-3 s p50) | ankle aT, N m |
|---|---|---|---|---|---|---|
| `hisway:slip0` | 2490 | 0.130 (0.052 / 0.236) | 0.015 (-0.030 / 0.206) | 1.6 (-3.1 / 19.6) | -11.0 (-18.2 / 0.5) (-4.6; -12.1) | 12 (-53 / 32) |
| `hisway:lean10` | 2490 | 0.144 (0.083 / 0.215) | 0.041 (0.000 / 0.182) | 4.3 (0.0 / 17.1) | -8.2 (-14.7 / 0.4) (-5.7; -9.5) | -14 (-55 / -3) |
| `hisway:lean15` | 2355 | 0.150 (0.102 / 0.225) | 0.050 (0.011 / 0.189) | 5.3 (1.1 / 18.0) | -7.2 (-14.1 / 1.9) (-4.6; -8.5) | -21 (-57 / -10) |

- `hisway:lean10` against `hisway:slip0`: his bank toward the face p50 over tS 0.5-3 s +6.7 deg; the lean from the vertical toward s p50 +2.8 deg
- `hisway:lean15` against `hisway:slip0`: his bank toward the face p50 over tS 0.5-3 s +8.5 deg; the lean from the vertical toward s p50 +3.8 deg
