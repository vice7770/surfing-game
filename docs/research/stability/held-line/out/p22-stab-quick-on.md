# Stability quick: build `&cueLater=on&plantFloor=6&legTwist=braced&facePicture=on`

26 rides from 27 processes, 0.0 min with 4 at once (re-read from the run's files). Times are seconds after the first standing frame; reserve is `balanceReserve` (red below 0.3); vW is the speed through the water, horizontal, m/s.

### The test wave, lying down (`testWave=catch`)

13 rides; 2 lasted 5 s; 11 fell (balance 11, wave 0, whitewater 0), 1 within 3 s.

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tw-catch:none:straight | 5.21 | 4.67 | balance | 6.06 | 0.00 | 0.000 | 0.10 | 0.10 |  |  |  |
| tw-catch:none:left | 5.21 | 3.82 | balance | 6.06 | 0.00 | 0.000 | 0.42 | 0.22 | 0.07 | -0.5 / 28.5 | 117.4 |
| tw-catch:none:right | 5.21 | 3.60 | balance | 6.06 | 0.00 | 0.000 | 0.58 | 0.32 | 0.07 | -1.7 / 34.8 | 136.6 |
| tw-catch:crouch:straight | 5.21 | 4.40 | balance | 6.06 | 0.00 | 0.003 | 0.37 | 0.00 |  |  |  |
| tw-catch:crouch:left | 5.21 | 3.43 | balance | 6.06 | 0.00 | 0.051 | 0.38 | 0.10 | 0.00 | -2.4 / 9.9 | 60.6 |
| tw-catch:crouch:right | 5.21 | 3.12 | balance | 6.06 | 0.00 | 0.049 | 0.40 | 0.15 | 0.00 | 2.7 / 9.8 | 67.4 |
| tw-catch:compress:straight | 5.21 | > 5 |  | 6.06 |  | 0.000 | 0.47 |  |  |  |  |
| tw-catch:compress:left | 5.21 | 3.67 | balance | 6.06 | 0.00 | 0.017 | 0.12 | 0.12 | 0.00 | -0.6 / 8.0 | 49.1 |
| tw-catch:compress:right | 5.21 | 4.28 | balance | 6.06 | 0.00 | 0.000 | 0.12 | 0.12 | 0.00 | -2.0 / 8.5 | 67.0 |
| tw-catch:snap:straight | 5.21 | 3.52 | balance | 6.06 | 0.00 | 0.000 | 0.10 | 0.10 |  |  |  |
| tw-catch:snap:left | 5.21 | 3.17 | balance | 6.06 | 0.00 | 0.000 | 0.37 | 0.37 | 0.00 | -4.2 / 13.7 | 103.2 |
| tw-catch:snap:right | 5.21 | 2.73 | balance | 6.06 | 0.00 | 0.000 | 0.23 | 0.23 | 0.00 | 7.5 / 13.9 | 69.8 |
| tw-catch:hisway | 5.21 | > 5 |  | 6.06 |  | 0.000 | 0.47 |  |  |  |  |

### The test wave, standing (`testWave=ride`)

13 rides; 1 lasted 5 s; 12 fell (balance 12, wave 0, whitewater 0).

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tw-ride:none:straight | 7.53 | 2.75 | balance | — | 0.00 | 0.108 | 0.32 | 0.27 |  |  |  |
| tw-ride:none:left | 7.53 | 3.98 | balance | — | 0.00 | 0.000 | 0.62 | 0.27 | 0.07 | -13.2 / -0.1 | 52.0 |
| tw-ride:none:right | 7.53 | 2.48 | balance | — | 0.00 | 0.000 | 0.62 | 0.08 | 0.00 | 9.1 / 28.4 | 157.7 |
| tw-ride:crouch:straight | 7.53 | 1.57 | balance | — | 0.00 | 0.071 | 0.13 | 0.03 |  |  |  |
| tw-ride:crouch:left | 7.53 | 3.57 | balance | — | 0.00 | 0.000 | 0.45 | 0.28 | 0.00 | -31.6 / -16.1 | 79.6 |
| tw-ride:crouch:right | 7.53 | 2.35 | balance | — | 0.00 | 0.000 | 0.32 | 0.02 | 0.00 | 35.4 / 44.9 | 161.1 |
| tw-ride:compress:straight | 7.53 | 4.53 | balance | — | 0.00 | 0.025 | 0.42 | 0.37 |  |  |  |
| tw-ride:compress:left | 7.53 | 1.62 | balance | — | 0.00 | 0.000 | 0.22 | 0.12 | fell | -28.2 / — | 84.4 |
| tw-ride:compress:right | 7.53 | > 5 |  | — |  | 0.021 | 0.38 |  | 0.00 | 18.9 / 30.3 | 83.3 |
| tw-ride:snap:straight | 7.53 | 1.30 | balance | — | 0.00 | 0.111 | 0.18 | 0.07 |  |  |  |
| tw-ride:snap:left | 7.53 | 1.50 | balance | — | 0.00 | 0.000 | 0.27 | 0.15 | fell | — / — | -35.3 |
| tw-ride:snap:right | 7.53 | 1.47 | balance | — | 0.00 | 0.000 | 0.23 | 0.12 | fell | — / — | 341.3 |
| tw-ride:hisway | 7.53 | 4.53 | balance | — | 0.00 | 0.025 | 0.42 | 0.37 |  |  |  |

## Against the baseline (quick, build `&cueLater=on&plantFloor=6&legTwist=braced`, 2026-12-02T11:18:12.494Z)

**This run's build is `&cueLater=on&plantFloor=6&legTwist=braced&facePicture=on`, not the baseline's.**

| group | balance falls (now / baseline) | wave | whitewater | lasted 5 s |
| --- | --- | --- | --- | --- |
| tw-catch | 11 / 11 | 0 / 0 | 0 / 0 | 2 / 2 |
| tw-ride | 12 / 13 | 0 / 0 | 0 / 0 | 1 / 0 |

**Regressions: 0.**

**Improvements: 4** (not written into the baseline without `--update-baseline`).
- tw-ride:none:straight: lowest reserve 0.108, baseline 0.000
- tw-ride:compress:straight: falls later, +4.53 s against +2.57 s
- tw-ride:compress:right: fell at +4.82 s in the baseline, now lasts 5 s
- tw-ride:hisway: falls later, +4.53 s against +2.57 s
