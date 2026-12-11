# 3.9q phase 18: the lean asked toward the face (amendment AA.4; `tools/p18body.py`)

`p19/A0`, Big seeds [1, 2, 3, 4]. U.7's rides; steps standing, tS 0.25-3 s unless said. Leans + toward the face.

## The falls, placed

| script | rides (face side: +1 the board's left up the face) | falls | at the crest / across the face / below the face | capture point leaves up / down the face | each fall: seed/wave, tS s, where, side (cT) |
|---|---|---|---|---|---|
| `hisway:slip0` | 15 ({-1: 15}) | 8 | 0 / 0 / 8 | 8 / 0 | 2/5 6.68 below the face, up (right); 1/11 7.07 below the face, up (right); 1/9 7.45 below the face, up (right); 3/13 7.48 below the face, up (right); 4/3 7.55 below the face, up (right); 2/12 7.72 below the face, up (right); 1/5 7.90 below the face, up (right); 2/6 7.90 below the face, up (right) |
| `hisway:lean10` | 15 ({-1: 15}) | 9 | 0 / 1 / 8 | 9 / 0 | 2/5 6.83 across the face, up (right); 1/11 7.07 below the face, up (right); 3/13 7.23 below the face, up (right); 1/9 7.27 below the face, up (right); 2/6 7.30 below the face, up (right); 4/3 7.38 below the face, up (right); 1/5 7.48 below the face, up (right); 2/10 7.60 below the face, up (right); 3/3 7.95 below the face, up (right) |
| `hisway:lean15` | 15 ({-1: 15}) | 11 | 0 / 5 / 6 | 11 / 0 | 2/12 0.77 across the face, up (right); 1/6 6.63 across the face, up (right); 2/5 6.73 across the face, up (right); 1/5 7.08 below the face, up (right); 2/16 7.10 across the face, up (right); 2/6 7.15 below the face, up (right); 3/13 7.18 below the face, up (right); 4/3 7.27 below the face, up (right); 1/11 7.37 across the face, up (right); 4/1 7.67 below the face, up (right); 3/3 7.80 below the face, up (right) |

## The lean: asked, reached, and the stick, deg toward the face, p50 (p10 / p90)

| script | stick (steer, tS 0.25-3 s) | asked, tS 0.25-3 s | his bank, tS 0.25-3 s | bank less asked | asked, tS 0.5-3 s | his bank, tS 0.5-3 s | bank less asked |
|---|---|---|---|---|---|---|---|
| `hisway:slip0` | 0.000 (0.000 / 0.000) | 0.0 (0.0 / 0.0) | -10.4 (-19.0 / 3.9) | -10.4 (-19.0 / 3.9) | 0.0 (0.0 / 0.0) | -10.9 (-19.5 / -1.0) | -10.9 (-19.5 / -1.0) |
| `hisway:lean10` | 0.200 (0.200 / 0.200) | 10.0 (10.0 / 10.0) | -1.7 (-7.2 / 2.9) | -11.7 (-17.2 / -7.0) | 10.0 (10.0 / 10.0) | -2.3 (-7.4 / 2.2) | -12.3 (-17.4 / -7.8) |
| `hisway:lean15` | 0.300 (0.300 / 0.300) | 15.0 (15.0 / 15.0) | 0.0 (-5.4 / 4.3) | -14.9 (-20.4 / -10.5) | 15.0 (15.0 / 15.0) | -0.3 (-5.6 / 4.3) | -15.3 (-20.6 / -10.7) |

## The yaw hand (U.7's, in the solve): N m

| script | steps | abs p50 / p90 | toward the low side p50 (p10 / p90) |
|---|---|---|---|
| `hisway:slip0` | 2490 | 4.1 / 17.4 | 3.3 (-2.9 / 16.9) |
| `hisway:lean10` | 2490 | 4.9 / 23.2 | 2.8 (-5.0 / 20.3) |
| `hisway:lean15` | 2355 | 4.9 / 23.4 | 2.4 (-6.2 / 20.0) |

## The pair (Z.0): p50 (p10 / p90), N m

| script | substeps paired / apart / not standing (paired share) | bank hand qH | through the rider about rollAxis | about across | along the leg |
|---|---|---|---|---|---|
| `hisway:slip0` | 0 / 0 / 0 (-) | - (- / -) | - (- / -) | - (- / -) | - (- / -) |
| `hisway:lean10` | 0 / 0 / 0 (-) | - (- / -) | - (- / -) | - (- / -) | - (- / -) |
| `hisway:lean15` | 0 / 0 / 0 (-) | - (- / -) | - (- / -) | - (- / -) | - (- / -) |

## The reserve: each ride's lowest, from the stand to the fall or 8 s

| script | p50 (p10 / p90) | under 0.3 | limiter at the last standing step before each fall | against its reference on the same wave: lowest down by more than 0.10 / up by more than 0.10; falls new or 0.25 s or more sooner / gone or 0.25 s or more later |
|---|---|---|---|---|
| `hisway:slip0` | 0.021 (0.000 / 0.349) | 10 of 15 | {'margin': 5, 'grip': 2, 'posture': 1} | - |
| `hisway:lean10` | 0.045 (0.004 / 0.349) | 11 of 15 | {'margin': 9} | `hisway:slip0`: 2 / 1; 5 / 1 |
| `hisway:lean15` | 0.029 (0.004 / 0.309) | 13 of 15 | {'margin': 10, 'grip': 1} | `hisway:slip0`: 4 / 1; 9 / 2 |

## The body (`bd`), in the face's frame: p50 (p10 / p90)

| script | steps | centre of mass less the uphill rail along s, m | less the feet along s, m | leg lean from the face's normal toward s, deg | from the vertical toward s, deg (tS 0.25-1 s; 1-3 s p50) | ankle aT, N m |
|---|---|---|---|---|---|---|
| `hisway:slip0` | 2490 | 0.129 (0.048 / 0.238) | 0.015 (-0.037 / 0.206) | 1.6 (-4.0 / 19.6) | -11.4 (-18.4 / 1.1) (-4.6; -12.6) | 17 (-53 / 42) |
| `hisway:lean10` | 2490 | 0.144 (0.081 / 0.215) | 0.041 (-0.001 / 0.182) | 4.3 (-0.1 / 17.1) | -8.3 (-14.7 / 0.4) (-5.7; -9.5) | -14 (-55 / -2) |
| `hisway:lean15` | 2355 | 0.150 (0.102 / 0.223) | 0.050 (0.010 / 0.189) | 5.3 (1.1 / 18.0) | -7.2 (-14.1 / 1.8) (-4.6; -8.6) | -21 (-58 / -10) |

- `hisway:lean10` against `hisway:slip0`: his bank toward the face p50 over tS 0.5-3 s +8.6 deg; the lean from the vertical toward s p50 +3.1 deg
- `hisway:lean15` against `hisway:slip0`: his bank toward the face p50 over tS 0.5-3 s +10.6 deg; the lean from the vertical toward s p50 +4.2 deg
