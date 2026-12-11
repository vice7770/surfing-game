# Stability quick: build `&cueLater=on&plantFloor=6&legTwist=braced&deckHollow=dry`

26 rides from 27 processes, 20.5 min with 2 at once. Times are seconds after the first standing frame; reserve is `balanceReserve` (red below 0.3); vW is the speed through the water, horizontal, m/s.

### The test wave, lying down (`testWave=catch`)

13 rides; 3 lasted 5 s; 10 fell (balance 10, wave 0, whitewater 0), 2 within 3 s.

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tw-catch:none:straight | 5.12 | > 5 |  | 6.06 |  | 0.000 | 0.08 |  |  |  |  |
| tw-catch:none:left | 5.12 | 3.73 | balance | 6.06 | 0.00 | 0.000 | 0.25 | 0.25 | 0.00 | 0.2 / 24.7 | 91.5 |
| tw-catch:none:right | 5.12 | 3.58 | balance | 6.06 | 0.00 | 0.000 | 0.33 | 0.22 | 0.03 | -0.3 / 27.0 | 96.3 |
| tw-catch:crouch:straight | 5.12 | 4.63 | balance | 6.06 | 0.00 | 0.000 | 0.53 | 0.22 |  |  |  |
| tw-catch:crouch:left | 5.12 | 3.88 | balance | 6.06 | 0.00 | 0.034 | 0.47 | 0.10 | 0.00 | -2.2 / 25.3 | 139.0 |
| tw-catch:crouch:right | 5.12 | 3.93 | balance | 6.06 | 0.00 | 0.015 | 0.45 | 0.13 | 0.00 | 2.8 / 11.2 | 28.4 |
| tw-catch:compress:straight | 5.12 | > 5 |  | 6.06 |  | 0.039 | 0.15 |  |  |  |  |
| tw-catch:compress:left | 5.12 | 3.57 | balance | 6.06 | 0.00 | 0.004 | 0.10 | 0.10 | 0.00 | -0.5 / 10.8 | 50.7 |
| tw-catch:compress:right | 5.12 | 3.62 | balance | 6.06 | 0.00 | 0.040 | 0.08 | 0.08 | 0.00 | -1.8 / 11.5 | 56.4 |
| tw-catch:snap:straight | 5.12 | 3.72 | balance | 6.06 | 0.00 | 0.000 | 0.12 | 0.12 |  |  |  |
| tw-catch:snap:left | 5.12 | 3.00 | balance | 6.06 | 0.00 | 0.000 | 0.22 | 0.22 | 0.00 | -0.1 / 8.2 | 58.8 |
| tw-catch:snap:right | 5.12 | 2.82 | balance | 6.06 | 0.00 | 0.000 | 0.20 | 0.20 | 0.00 | 3.2 / 15.4 | 66.5 |
| tw-catch:hisway | 5.12 | > 5 |  | 6.06 |  | 0.039 | 0.15 |  |  |  |  |

### The test wave, standing (`testWave=ride`)

13 rides; 0 lasted 5 s; 13 fell (balance 13, wave 0, whitewater 0).

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tw-ride:none:straight | 7.53 | 2.18 | balance | — | 0.00 | 0.000 | 0.35 | 0.25 |  |  |  |
| tw-ride:none:left | 7.53 | 4.07 | balance | — | 0.00 | 0.000 | 0.93 | 0.33 | 0.07 | -19.2 / 1.4 | 60.3 |
| tw-ride:none:right | 7.53 | 3.52 | balance | — | 0.00 | 0.000 | 0.73 | 0.28 | 0.00 | 9.5 / 21.8 | 114.4 |
| tw-ride:crouch:straight | 7.53 | 1.47 | balance | — | 0.00 | 0.000 | 0.15 | 0.05 |  |  |  |
| tw-ride:crouch:left | 7.53 | 4.30 | balance | — | 0.00 | 0.061 | 0.67 | 0.18 | 0.22 | -32.9 / -16.9 | 131.8 |
| tw-ride:crouch:right | 7.53 | 4.73 | balance | — | 0.00 | 0.138 | 0.58 | 0.13 | 0.00 | 34.8 / 43.8 | 116.5 |
| tw-ride:compress:straight | 7.53 | 2.02 | balance | — | 0.00 | 0.051 | 0.20 | 0.10 |  |  |  |
| tw-ride:compress:left | 7.53 | 1.60 | balance | — | 0.00 | 0.000 | 0.20 | 0.10 | fell | -27.9 / — | 81.0 |
| tw-ride:compress:right | 7.53 | 4.72 | balance | — | 0.00 | 0.000 | 0.23 | 0.13 | 0.00 | 18.5 / 30.8 | 81.7 |
| tw-ride:snap:straight | 7.53 | 1.28 | balance | — | 0.00 | 0.094 | 0.20 | 0.08 |  |  |  |
| tw-ride:snap:left | 7.53 | 1.30 | balance | — | 0.00 | 0.127 | 0.12 | 0.00 | fell | — / — | -34.7 |
| tw-ride:snap:right | 7.53 | 1.35 | balance | — | 0.00 | 0.098 | 0.13 | 0.02 | fell | — / — | 154.7 |
| tw-ride:hisway | 7.53 | 2.02 | balance | — | 0.00 | 0.051 | 0.20 | 0.10 |  |  |  |

## Against the baseline (quick, build `&cueLater=on&plantFloor=6&legTwist=braced`, 2026-12-02T11:18:12.494Z)

**This run's build is `&cueLater=on&plantFloor=6&legTwist=braced&deckHollow=dry`, not the baseline's.**

| group | balance falls (now / baseline) | wave | whitewater | lasted 5 s |
| --- | --- | --- | --- | --- |
| tw-catch | 10 / 11 | 0 / 0 | 0 / 0 | 3 / 2 |
| tw-ride | 13 / 13 | 0 / 0 | 0 / 0 | 0 / 0 |

**Regressions: 4.**
- FAIL tw-catch:compress:right: falls sooner, +3.62 s against +4.28 s (balance)
- FAIL tw-ride:none:straight: falls sooner, +2.18 s against +2.57 s (balance)
- FAIL tw-ride:compress:straight: falls sooner, +2.02 s against +2.57 s (balance)
- FAIL tw-ride:hisway: falls sooner, +2.02 s against +2.57 s (balance)

**Improvements: 8** (not written into the baseline without `--update-baseline`).
- tw-catch:none:straight: fell at +4.67 s in the baseline, now lasts 5 s
- tw-catch:crouch:left: falls later, +3.88 s against +3.43 s
- tw-catch:crouch:right: falls later, +3.93 s against +3.12 s
- tw-ride:none:right: falls later, +3.52 s against +2.42 s
- tw-ride:crouch:left: falls later, +4.30 s against +3.57 s
- tw-ride:crouch:right: lowest reserve 0.138, baseline 0.000
- tw-ride:crouch:right: falls later, +4.73 s against +2.35 s
- tw-ride:snap:left: lowest reserve 0.127, baseline 0.000
