# 3.9q phase 16, amendment Y.1: the mechanism test (`tools/p16mech.py`)

A constant 10 N m into the face from the first held step, kicked on the bare board (`applyImpulse`, as phases 13-15) or added to the solve's right-hand side (`HANDS=push`). p50 (p10 / p90) over the paired rides; tS 0-0.05 s; + into the face.

| run | rides | heel about f, deg: rail10 | less slip0 | beta change, deg: rail10 | less slip0 | added mass, ledger N m: rail10 | less slip0 | (less slip0) / push | C implicit, less slip0 | C entry (explicit + implicit), less slip0 | D plate, less slip0 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| kicked (`p16m-imp/A0`) | 15 | 17.18 (16.17 / 18.03) | 14.98 (13.85 / 16.68) | 11.69 (10.31 / 13.84) | 9.32 (8.09 / 10.59) | 168.2 (159.6 / 186.5) | 257.2 (248.4 / 263.7) | 25.72 (24.84 / 26.37) | 275.6 (261.8 / 289.0) | -17.2 (-29.1 / -13.2) | 0.0 (0.0 / 0.0) |
| in the solve (`p16m-sol/A0`) | 15 | 1.96 (1.38 / 3.06) | 0.23 (0.21 / 0.26) | 2.56 (2.16 / 3.69) | 0.14 (0.11 / 0.19) | -92.5 (-104.8 / -66.7) | -4.2 (-4.9 / -3.8) | -0.42 (-0.49 / -0.38) | -3.9 (-4.5 / -3.3) | -0.4 (-0.7 / -0.1) | 0.0 (0.0 / 0.0) |

Y.1's rule: the kicked heel (less slip0) 14.98 deg is 66.6 x the in-solve 0.23 (needs >= 4); the kicked ledger ratio 25.72 (needs >= 8); the in-solve -0.42 (needs < 2): the advisor holds.

Control 1: slip0's rows at tS <= 1 s of the kinds phase 15 wrote (b, f, lc, o, p, pl, pt, r, sh, w): 12681 equal, 0 different (first None), 0 missing in `p16m-imp/A0`.
