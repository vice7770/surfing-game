# Stability quick: build `&cueLater=on&plantFloor=6&legTwist=braced&deckHollow=dry&flowW=kinematic`

26 rides from 27 processes, 19.1 min with 2 at once. Times are seconds after the first standing frame; reserve is `balanceReserve` (red below 0.3); vW is the speed through the water, horizontal, m/s.

### The test wave, lying down (`testWave=catch`)

13 rides; 0 lasted 5 s; 13 fell (balance 0, wave 13, whitewater 0), 13 within 3 s.

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tw-catch:none:straight | 2.64 | 0.50 | wave | 3.55 | 0.00 | 0.000 | 0.18 | 0.18 |  |  |  |
| tw-catch:none:left | 2.64 | 0.50 | wave | 3.55 | 0.00 | 0.000 | 0.18 | 0.18 | fell | — / — | — |
| tw-catch:none:right | 2.64 | 0.50 | wave | 3.55 | 0.00 | 0.000 | 0.18 | 0.18 | fell | — / — | — |
| tw-catch:crouch:straight | 2.64 | 0.52 | wave | 3.55 | 0.00 | 0.000 | 0.13 | 0.13 |  |  |  |
| tw-catch:crouch:left | 2.64 | 0.52 | wave | 3.55 | 0.00 | 0.000 | 0.13 | 0.13 | fell | — / — | — |
| tw-catch:crouch:right | 2.64 | 0.52 | wave | 3.55 | 0.00 | 0.000 | 0.13 | 0.13 | fell | — / — | — |
| tw-catch:compress:straight | 2.64 | 0.52 | wave | 3.55 | 0.00 | 0.000 | 0.13 | 0.13 |  |  |  |
| tw-catch:compress:left | 2.64 | 0.52 | wave | 3.55 | 0.00 | 0.000 | 0.13 | 0.13 | fell | — / — | — |
| tw-catch:compress:right | 2.64 | 0.52 | wave | 3.55 | 0.00 | 0.000 | 0.13 | 0.13 | fell | — / — | — |
| tw-catch:snap:straight | 2.64 | 0.52 | wave | 3.55 | 0.00 | 0.000 | 0.13 | 0.13 |  |  |  |
| tw-catch:snap:left | 2.64 | 0.52 | wave | 3.55 | 0.00 | 0.000 | 0.13 | 0.13 | fell | — / — | — |
| tw-catch:snap:right | 2.64 | 0.52 | wave | 3.55 | 0.00 | 0.000 | 0.13 | 0.13 | fell | — / — | — |
| tw-catch:hisway | 2.64 | 0.50 | wave | 3.55 | 0.00 | 0.000 | 0.12 | 0.12 |  |  |  |

### The test wave, standing (`testWave=ride`)

13 rides; 0 lasted 5 s; 13 fell (balance 13, wave 0, whitewater 0).

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tw-ride:none:straight | 7.54 | 2.28 | balance | — | 0.00 | 0.000 | 0.48 | 0.22 |  |  |  |
| tw-ride:none:left | 7.54 | 2.73 | balance | — | 0.00 | 0.000 | 1.18 | 0.23 | 0.25 | -26.7 / 15.2 | 162.3 |
| tw-ride:none:right | 7.54 | 1.73 | balance | — | 0.00 | 0.000 | 0.42 | 0.07 | fell | 24.3 / — | 103.2 |
| tw-ride:crouch:straight | 7.54 | 4.70 | balance | — | 0.00 | 0.017 | 0.55 | 0.08 |  |  |  |
| tw-ride:crouch:left | 7.54 | 1.27 | balance | — | 0.00 | 0.000 | 0.43 | 0.32 | fell | — / — | -65.5 |
| tw-ride:crouch:right | 7.54 | 1.28 | balance | — | 0.00 | 0.000 | 0.47 | 0.33 | fell | — / — | 165.3 |
| tw-ride:compress:straight | 7.54 | 4.88 | balance | — | 0.00 | 0.017 | 0.38 | 0.12 |  |  |  |
| tw-ride:compress:left | 7.54 | 1.58 | balance | — | 0.00 | 0.000 | 0.43 | 0.10 | fell | -31.2 / — | 114.8 |
| tw-ride:compress:right | 7.54 | 1.42 | balance | — | 0.00 | 0.000 | 0.38 | 0.12 | fell | — / — | 103.3 |
| tw-ride:snap:straight | 7.54 | 1.45 | balance | — | 0.00 | 0.000 | 0.33 | 0.08 |  |  |  |
| tw-ride:snap:left | 7.54 | 2.45 | balance | — | 0.00 | 0.000 | 1.12 | 0.08 | 0.00 | -42.7 / -13.4 | 283.3 |
| tw-ride:snap:right | 7.54 | 2.95 | balance | — | 0.00 | 0.000 | 1.12 | 0.30 | 0.00 | 35.0 / 43.8 | 273.1 |
| tw-ride:hisway | 7.54 | 4.88 | balance | — | 0.00 | 0.017 | 0.38 | 0.12 |  |  |  |

## Against the baseline (quick, build `&cueLater=on&plantFloor=6&legTwist=braced`, 2026-12-02T11:18:12.494Z)

**This run's build is `&cueLater=on&plantFloor=6&legTwist=braced&deckHollow=dry&flowW=kinematic`, not the baseline's.**

| group | balance falls (now / baseline) | wave | whitewater | lasted 5 s |
| --- | --- | --- | --- | --- |
| tw-catch | 0 / 11 | 13 / 0 | 0 / 0 | 0 / 2 |
| tw-ride | 13 / 13 | 0 / 0 | 0 / 0 | 0 / 0 |

**Regressions: 11.**
- FAIL tw-catch:compress:straight: lasted 5 s in the baseline, now falls at +0.52 s (wave)
- FAIL tw-catch:hisway: lasted 5 s in the baseline, now falls at +0.50 s (wave)
- FAIL tw-ride:none:straight: falls sooner, +2.28 s against +2.57 s (balance)
- FAIL tw-ride:none:left: falls sooner, +2.73 s against +4.03 s (balance)
- FAIL tw-ride:none:right: falls sooner, +1.73 s against +2.42 s (balance)
- FAIL tw-ride:crouch:left: falls sooner, +1.27 s against +3.57 s (balance)
- FAIL tw-ride:crouch:right: falls sooner, +1.28 s against +2.35 s (balance)
- FAIL tw-ride:compress:straight: lowest reserve 0.017, baseline 0.117 (−0.100)
- FAIL tw-ride:compress:right: falls sooner, +1.42 s against +4.82 s (balance)
- FAIL tw-ride:snap:straight: lowest reserve 0.000, baseline 0.111 (−0.111)
- FAIL tw-ride:hisway: lowest reserve 0.017, baseline 0.117 (−0.100)

**Improvements: 5** (not written into the baseline without `--update-baseline`).
- tw-ride:crouch:straight: falls later, +4.70 s against +1.53 s
- tw-ride:compress:straight: falls later, +4.88 s against +2.57 s
- tw-ride:snap:left: falls later, +2.45 s against +1.50 s
- tw-ride:snap:right: falls later, +2.95 s against +1.47 s
- tw-ride:hisway: falls later, +4.88 s against +2.57 s

**Other changes: 22.**
- tw-catch:none:straight: falls sooner, +0.50 s against +4.67 s
- tw-catch:none:straight: cause balance → wave
- tw-catch:none:left: falls sooner, +0.50 s against +3.82 s
- tw-catch:none:left: cause balance → wave
- tw-catch:none:right: falls sooner, +0.50 s against +3.60 s
- tw-catch:none:right: cause balance → wave
- tw-catch:crouch:straight: falls sooner, +0.52 s against +4.40 s
- tw-catch:crouch:straight: cause balance → wave
- tw-catch:crouch:left: falls sooner, +0.52 s against +3.43 s
- tw-catch:crouch:left: cause balance → wave
- tw-catch:crouch:right: falls sooner, +0.52 s against +3.12 s
- tw-catch:crouch:right: cause balance → wave
- tw-catch:compress:left: falls sooner, +0.52 s against +3.67 s
- tw-catch:compress:left: cause balance → wave
- tw-catch:compress:right: falls sooner, +0.52 s against +4.28 s
- tw-catch:compress:right: cause balance → wave
- tw-catch:snap:straight: falls sooner, +0.52 s against +3.52 s
- tw-catch:snap:straight: cause balance → wave
- tw-catch:snap:left: falls sooner, +0.52 s against +3.17 s
- tw-catch:snap:left: cause balance → wave
- tw-catch:snap:right: falls sooner, +0.52 s against +2.73 s
- tw-catch:snap:right: cause balance → wave
