# Stability quick: build `&plantFloor=6&canyonPocket=on`

20 rides from 1 processes, 9.7 min with 1 at once. Times are seconds after the first standing frame; reserve is `balanceReserve` (red below 0.3); vW is the speed through the water, horizontal, m/s.

### Canyon B Practice, organic seed 1

20 rides; 6 lasted 5 s; 14 fell (balance 2, wave 12, whitewater 0), 10 within 3 s.

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| practice:s1:w1:hisway | 4.57 | > 5 |  | 3.51 |  | 0.398 | 0.00 |  |  |  |  |
| practice:s1:w1:none:right | 4.57 | 5.02 | wave | 3.51 | -0.01 | 0.000 | 0.22 | 0.22 | 0.00 | 0.9 / 10.7 | 49.4 |
| practice:s1:w1:compress:right | 4.57 | > 5 |  | 3.51 |  | 0.353 | 0.00 |  | 0.00 | -1.1 / 6.9 | 55.0 |
| practice:s1:w1:none:left | 4.57 | 4.98 | wave | 3.51 | -0.01 | 0.000 | 0.17 | 0.17 | 0.00 | 1.3 / 16.5 | 67.7 |
| practice:s1:w1:compress:left | 4.57 | > 5 |  | 3.51 |  | 0.054 | 0.08 |  | 0.00 | 0.6 / 14.9 | 48.9 |
| practice:s1:w2:hisway | 4.63 | > 5 |  | 4.86 |  | 0.364 | 0.00 |  |  |  |  |
| practice:s1:w2:none:right | 4.63 | 4.83 | balance | 4.86 | -0.04 | 0.000 | 0.43 | 0.43 | 0.00 | -0.6 / 11.9 | 73.4 |
| practice:s1:w2:compress:right | 4.63 | > 5 |  | 4.86 |  | 0.364 | 0.00 |  | 0.00 | -0.8 / 8.1 | 48.9 |
| practice:s1:w2:none:left | 4.63 | 4.58 | balance | 4.86 | -0.04 | 0.000 | 0.30 | 0.30 | 0.00 | 0.5 / 13.5 | 67.8 |
| practice:s1:w2:compress:left | 4.63 | > 5 |  | 4.86 |  | 0.364 | 0.00 |  | 0.00 | -0.3 / 10.4 | 40.1 |
| practice:s1:w3:hisway | 4.95 | 1.35 | wave | 2.91 | -0.42 | 0.003 | 0.08 | 0.08 |  |  |  |
| practice:s1:w3:none:right | 4.95 | 1.22 | wave | 2.91 | -0.44 | 0.000 | 0.05 | 0.05 | fell | — / — | 8.9 |
| practice:s1:w3:compress:right | 4.95 | 1.35 | wave | 2.91 | -0.43 | 0.009 | 0.08 | 0.08 | fell | — / — | 13.9 |
| practice:s1:w3:none:left | 4.95 | 1.22 | wave | 2.91 | -0.44 | 0.000 | 0.05 | 0.05 | fell | — / — | 6.0 |
| practice:s1:w3:compress:left | 4.95 | 1.35 | wave | 2.91 | -0.43 | 0.009 | 0.08 | 0.08 | fell | — / — | 11.0 |
| practice:s1:w4:hisway | 4.03 | 1.40 | wave | 0.24 | -0.03 | 0.137 | 0.33 | 0.33 |  |  |  |
| practice:s1:w4:none:right | 4.03 | 1.48 | wave | 0.24 | -0.03 | 0.000 | 0.47 | 0.47 | fell | — / — | -32.9 |
| practice:s1:w4:compress:right | 4.03 | 1.38 | wave | 0.24 | -0.03 | 0.095 | 0.32 | 0.32 | fell | — / — | -14.8 |
| practice:s1:w4:none:left | 4.03 | 1.48 | wave | 0.24 | -0.03 | 0.000 | 0.47 | 0.47 | fell | — / — | 130.7 |
| practice:s1:w4:compress:left | 4.03 | 1.38 | wave | 0.24 | -0.03 | 0.095 | 0.32 | 0.32 | fell | — / — | 142.9 |

## Against the baseline (quick, build `&plantFloor=6`, 2026-12-15T18:15:36.037Z)

**This run's build is `&plantFloor=6&canyonPocket=on`, not the baseline's.**

| group | balance falls (now / baseline) | wave | whitewater | lasted 5 s |
| --- | --- | --- | --- | --- |
| practice | 2 / 2 | 12 / 11 | 0 / 0 | 6 / 7 |

**Regressions: 1.**
- FAIL practice:s1:w1:none:right: lasted 5 s in the baseline, now falls at +5.02 s (wave)

**Improvements: 2** (not written into the baseline without `--update-baseline`).
- practice:s1:w4:none:right: falls later, +1.48 s against +1.07 s
- practice:s1:w4:none:left: falls later, +1.48 s against +1.07 s
