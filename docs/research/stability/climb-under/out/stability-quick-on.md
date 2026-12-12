
> surfing-game@0.1.0 report:stability
> rolldown scripts/stability-ride.ts -o dist/scripts/stability-ride.mjs --format esm --platform node && rolldown scripts/stability-report.ts -o dist/scripts/stability-report.mjs --format esm --platform node && node dist/scripts/stability-report.mjs --jobs 3 --extra &cueLater=on&plantFloor=6&legTwist=braced&climbUnder=on --out <scratch>/39k7/stab/quick-on

<DIR>/stability-ride.mjs  chunk │ size: 3,002.89 kB

✔ rolldown v1.2.11 Finished in 83.93 ms
<DIR>/stability-report.mjs  chunk │ size: 19.93 kB

✔ rolldown v1.2.11 Finished in 6.30 ms
stability quick: 27 processes, 3 at once, build &cueLater=on&plantFloor=6&legTwist=braced&climbUnder=on, into <scratch>/39k7/stab/quick-on
  tw-catch:none:right: done in 94 s
  tw-catch:none:left: done in 96 s
  tw-catch:none:straight: done in 99 s
  tw-catch:crouch:left: done in 95 s
  tw-catch:crouch:straight: done in 100 s
  tw-catch:crouch:right: done in 96 s
  tw-catch:compress:straight: done in 100 s
  tw-catch:compress:left: done in 97 s
  tw-catch:compress:right: done in 97 s
  tw-catch:snap:left: done in 93 s
  tw-catch:snap:right: done in 94 s
  tw-catch:snap:straight: done in 97 s
  tw-ride:none:straight: done in 75 s
  tw-catch:hisway: done in 103 s
  tw-catch:twin: done in 108 s
  tw-ride:none:left: done in 79 s
  tw-ride:none:right: done in 72 s
  tw-ride:crouch:straight: done in 70 s
  tw-ride:crouch:left: done in 76 s
  tw-ride:crouch:right: done in 72 s
  tw-ride:compress:straight: done in 73 s
  tw-ride:compress:left: done in 71 s
  tw-ride:snap:straight: done in 69 s
  tw-ride:compress:right: done in 84 s
  tw-ride:snap:left: done in 70 s
  tw-ride:snap:right: done in 70 s
  tw-ride:hisway: done in 73 s
{"id":"tw-catch:none:straight","group":"tw-catch","script":"none:straight","stood":true,"standSea":62.9,"standVW":5.205,"fell":true,"fellAt":4.6667,"fellWithin3":false,"separation":"balance","cause":"balance","twinVW":6.06,"frothMin":0,"escapeAt":4.5667,"lowest":0,"red":0.1,"warning":0.1,"recovery":null,"recoveryFell":null,"recoveryCensored":null,"course05":null,"course10":null,"course05World":null,"course10World":null,"yawPeak":null,"yawPeakWorld":null,"exposure":4.6667,"cut":false}
{"id":"tw-catch:none:left","group":"tw-catch","script":"none:left","stood":true,"standSea":62.9,"standVW":5.205,"fell":true,"fellAt":3.8167,"fellWithin3":false,"separation":"balance","cause":"balance","twinVW":6.06,"frothMin":0,"escapeAt":3.7,"lowest":0,"red":0.417,"warning":0.217,"recovery":0.067,"recoveryFell":false,"recoveryCensored":null,"course05":-0.52,"course10":28.54,"course05World":-0.52,"course10World":28.54,"yawPeak":117.42,"yawPeakWorld":117.42,"exposure":3.8167,"cut":false}
{"id":"tw-catch:none:right","group":"tw-catch","script":"none:right","stood":true,"standSea":62.9,"standVW":5.205,"fell":true,"fellAt":3.6,"fellWithin3":false,"separation":"balance","cause":"balance","twinVW":6.06,"frothMin":0,"escapeAt":3.4,"lowest":0,"red":0.583,"warning":0.317,"recovery":0.067,"recoveryFell":false,"recoveryCensored":null,"course05":-1.66,"course10":34.8,"course05World":1.66,"course10World":-34.8,"yawPeak":136.59,"yawPeakWorld":-136.59,"exposure":3.6,"cut":false}
{"id":"tw-catch:crouch:straight","group":"tw-catch","script":"crouch:straight","stood":true,"standSea":62.9,"standVW":5.205,"fell":true,"fellAt":4.4,"fellWithin3":false,"separation":"balance","cause":"balance","twinVW":6.06,"frothMin":0,"escapeAt":3.95,"lowest":0.0028,"red":0.367,"warning":0,"recovery":null,"recoveryFell":null,"recoveryCensored":null,"course05":null,"course10":null,"course05World":null,"course10World":null,"yawPeak":null,"yawPeakWorld":null,"exposure":4.4,"cut":false}
{"id":"tw-catch:crouch:left","group":"tw-catch","script":"crouch:left","stood":true,"standSea":62.9,"standVW":5.205,"fell":true,"fellAt":3.4333,"fellWithin3":false,"separation":"balance","cause":"balance","twinVW":6.06,"frothMin":0,"escapeAt":3.1667,"lowest":0.0514,"red":0.383,"warning":0.1,"recovery":0,"recoveryFell":false,"recoveryCensored":null,"course05":-2.36,"course10":9.86,"course05World":-2.36,"course10World":9.86,"yawPeak":60.6,"yawPeakWorld":60.6,"exposure":3.4333,"cut":false}
{"id":"tw-catch:crouch:right","group":"tw-catch","script":"crouch:right","stood":true,"standSea":62.9,"standVW":5.205,"fell":true,"fellAt":3.1167,"fellWithin3":false,"separation":"balance","cause":"balance","twinVW":6.06,"frothMin":0,"escapeAt":2.8833,"lowest":0.0489,"red":0.4,"warning":0.15,"recovery":0,"recoveryFell":false,"recoveryCensored":null,"course05":2.66,"course10":9.82,"course05World":-2.66,"course10World":-9.82,"yawPeak":67.38,"yawPeakWorld":-67.38,"exposure":3.1167,"cut":false}
{"id":"tw-catch:compress:straight","group":"tw-catch","script":"compress:straight","stood":true,"standSea":62.9,"standVW":5.205,"fell":false,"fellAt":null,"fellWithin3":false,"separation":null,"cause":null,"twinVW":6.06,"frothMin":null,"escapeAt":null,"lowest":0,"red":0.467,"warning":null,"recovery":null,"recoveryFell":null,"recoveryCensored":null,"course05":null,"course10":null,"course05World":null,"course10World":null,"yawPeak":null,"yawPeakWorld":null,"exposure":5,"cut":false}
{"id":"tw-catch:compress:left","group":"tw-catch","script":"compress:left","stood":true,"standSea":62.9,"standVW":5.205,"fell":true,"fellAt":3.6667,"fellWithin3":false,"separation":"balance","cause":"balance","twinVW":6.06,"frothMin":0,"escapeAt":3.5667,"lowest":0.0174,"red":0.117,"warning":0.117,"recovery":0,"recoveryFell":false,"recoveryCensored":null,"course05":-0.61,"course10":7.97,"course05World":-0.61,"course10World":7.97,"yawPeak":49.09,"yawPeakWorld":49.09,"exposure":3.6667,"cut":false}
{"id":"tw-catch:compress:right","group":"tw-catch","script":"compress:right","stood":true,"standSea":62.9,"standVW":5.205,"fell":true,"fellAt":4.2833,"fellWithin3":false,"separation":"balance","cause":"balance","twinVW":6.06,"frothMin":0,"escapeAt":4.2667,"lowest":0,"red":0.117,"warning":0.117,"recovery":0,"recoveryFell":false,"recoveryCensored":null,"course05":-1.99,"course10":8.52,"course05World":1.99,"course10World":-8.52,"yawPeak":67.05,"yawPeakWorld":-67.05,"exposure":4.2833,"cut":false}
{"id":"tw-catch:snap:straight","group":"tw-catch","script":"snap:straight","stood":true,"standSea":62.9,"standVW":5.205,"fell":true,"fellAt":3.5167,"fellWithin3":false,"separation":"balance","cause":"balance","twinVW":6.06,"frothMin":0,"escapeAt":3.4667,"lowest":0,"red":0.1,"warning":0.1,"recovery":null,"recoveryFell":null,"recoveryCensored":null,"course05":null,"course10":null,"course05World":null,"course10World":null,"yawPeak":null,"yawPeakWorld":null,"exposure":3.5167,"cut":false}
{"id":"tw-catch:snap:left","group":"tw-catch","script":"snap:left","stood":true,"standSea":62.9,"standVW":5.205,"fell":true,"fellAt":3.1667,"fellWithin3":false,"separation":"balance","cause":"balance","twinVW":6.06,"frothMin":0,"escapeAt":2.9667,"lowest":0,"red":0.367,"warning":0.367,"recovery":0,"recoveryFell":false,"recoveryCensored":null,"course05":-4.2,"course10":13.72,"course05World":-4.2,"course10World":13.72,"yawPeak":103.23,"yawPeakWorld":103.23,"exposure":3.1667,"cut":false}
{"id":"tw-catch:snap:right","group":"tw-catch","script":"snap:right","stood":true,"standSea":62.9,"standVW":5.205,"fell":true,"fellAt":2.7333,"fellWithin3":true,"separation":"balance","cause":"balance","twinVW":6.06,"frothMin":0,"escapeAt":2.5,"lowest":0,"red":0.233,"warning":0.233,"recovery":0,"recoveryFell":false,"recoveryCensored":null,"course05":7.45,"course10":13.86,"course05World":-7.45,"course10World":-13.86,"yawPeak":69.83,"yawPeakWorld":93.06,"exposure":2.7333,"cut":false}
{"id":"tw-catch:hisway","group":"tw-catch","script":"hisway","stood":true,"standSea":62.9,"standVW":5.205,"fell":false,"fellAt":null,"fellWithin3":false,"separation":null,"cause":null,"twinVW":6.06,"frothMin":null,"escapeAt":null,"lowest":0,"red":0.467,"warning":null,"recovery":null,"recoveryFell":null,"recoveryCensored":null,"course05":null,"course10":null,"course05World":null,"course10World":null,"yawPeak":null,"yawPeakWorld":null,"exposure":5,"cut":false}
{"id":"tw-ride:none:straight","group":"tw-ride","script":"none:straight","stood":true,"standSea":62.5167,"standVW":7.532,"fell":true,"fellAt":2.5667,"fellWithin3":null,"separation":"balance","cause":"balance","twinVW":null,"frothMin":0,"escapeAt":2.4833,"lowest":0,"red":0.317,"warning":0.267,"recovery":null,"recoveryFell":null,"recoveryCensored":null,"course05":null,"course10":null,"course05World":null,"course10World":null,"yawPeak":null,"yawPeakWorld":null,"exposure":2.5667,"cut":false}
{"id":"tw-ride:none:left","group":"tw-ride","script":"none:left","stood":true,"standSea":62.5167,"standVW":7.532,"fell":true,"fellAt":4.0333,"fellWithin3":null,"separation":"balance","cause":"balance","twinVW":null,"frothMin":0,"escapeAt":3.8333,"lowest":0,"red":0.65,"warning":0.3,"recovery":0.067,"recoveryFell":false,"recoveryCensored":null,"course05":-13.15,"course10":-0.34,"course05World":-13.15,"course10World":-0.34,"yawPeak":51.56,"yawPeakWorld":-73.75,"exposure":4.0333,"cut":false}
{"id":"tw-ride:none:right","group":"tw-ride","script":"none:right","stood":true,"standSea":62.5167,"standVW":7.532,"fell":true,"fellAt":2.4167,"fellWithin3":null,"separation":"balance","cause":"balance","twinVW":null,"frothMin":0,"escapeAt":2.25,"lowest":0,"red":0.483,"warning":0.017,"recovery":0,"recoveryFell":false,"recoveryCensored":null,"course05":9.12,"course10":28.25,"course05World":-9.12,"course10World":-28.25,"yawPeak":197.21,"yawPeakWorld":-197.21,"exposure":2.4167,"cut":false}
{"id":"tw-ride:crouch:straight","group":"tw-ride","script":"crouch:straight","stood":true,"standSea":62.5167,"standVW":7.532,"fell":true,"fellAt":1.5333,"fellWithin3":null,"separation":"balance","cause":"balance","twinVW":null,"frothMin":0,"escapeAt":1.45,"lowest":0.0677,"red":0.133,"warning":0.033,"recovery":null,"recoveryFell":null,"recoveryCensored":null,"course05":null,"course10":null,"course05World":null,"course10World":null,"yawPeak":null,"yawPeakWorld":null,"exposure":1.5333,"cut":false}
{"id":"tw-ride:crouch:left","group":"tw-ride","script":"crouch:left","stood":true,"standSea":62.5167,"standVW":7.532,"fell":true,"fellAt":3.5667,"fellWithin3":null,"separation":"balance","cause":"balance","twinVW":null,"frothMin":0,"escapeAt":3.35,"lowest":0,"red":0.45,"warning":0.283,"recovery":0,"recoveryFell":false,"recoveryCensored":null,"course05":-31.56,"course10":-16.07,"course05World":-31.56,"course10World":-16.07,"yawPeak":79.61,"yawPeakWorld":-117.61,"exposure":3.5667,"cut":false}
{"id":"tw-ride:crouch:right","group":"tw-ride","script":"crouch:right","stood":true,"standSea":62.5167,"standVW":7.532,"fell":true,"fellAt":2.35,"fellWithin3":null,"separation":"balance","cause":"balance","twinVW":null,"frothMin":0,"escapeAt":2.2667,"lowest":0,"red":0.317,"warning":0.017,"recovery":0,"recoveryFell":false,"recoveryCensored":null,"course05":35.4,"course10":44.85,"course05World":-35.4,"course10World":-44.85,"yawPeak":161.06,"yawPeakWorld":-161.06,"exposure":2.35,"cut":false}
{"id":"tw-ride:compress:straight","group":"tw-ride","script":"compress:straight","stood":true,"standSea":62.5167,"standVW":7.532,"fell":true,"fellAt":2.5667,"fellWithin3":null,"separation":"balance","cause":"balance","twinVW":null,"frothMin":0,"escapeAt":2.4333,"lowest":0.1172,"red":0.25,"warning":0.05,"recovery":null,"recoveryFell":null,"recoveryCensored":null,"course05":null,"course10":null,"course05World":null,"course10World":null,"yawPeak":null,"yawPeakWorld":null,"exposure":2.5667,"cut":false}
{"id":"tw-ride:compress:left","group":"tw-ride","script":"compress:left","stood":true,"standSea":62.5167,"standVW":7.532,"fell":true,"fellAt":1.6167,"fellWithin3":null,"separation":"balance","cause":"balance","twinVW":null,"frothMin":0,"escapeAt":1.4833,"lowest":0,"red":0.217,"warning":0.117,"recovery":null,"recoveryFell":true,"recoveryCensored":null,"course05":-28.21,"course10":null,"course05World":-28.21,"course10World":null,"yawPeak":84.36,"yawPeakWorld":-159.93,"exposure":1.6167,"cut":false}
{"id":"tw-ride:compress:right","group":"tw-ride","script":"compress:right","stood":true,"standSea":62.5167,"standVW":7.532,"fell":true,"fellAt":4.8167,"fellWithin3":null,"separation":"balance","cause":"balance","twinVW":null,"frothMin":0,"escapeAt":4.8,"lowest":0.0252,"red":0.217,"warning":0.117,"recovery":0,"recoveryFell":false,"recoveryCensored":null,"course05":18.91,"course10":30.32,"course05World":-18.91,"course10World":-30.32,"yawPeak":83.27,"yawPeakWorld":-83.27,"exposure":4.8167,"cut":false}
{"id":"tw-ride:snap:straight","group":"tw-ride","script":"snap:straight","stood":true,"standSea":62.5167,"standVW":7.532,"fell":true,"fellAt":1.3,"fellWithin3":null,"separation":"balance","cause":"balance","twinVW":null,"frothMin":0,"escapeAt":1.15,"lowest":0.1111,"red":0.183,"warning":0.067,"recovery":null,"recoveryFell":null,"recoveryCensored":null,"course05":null,"course10":null,"course05World":null,"course10World":null,"yawPeak":null,"yawPeakWorld":null,"exposure":1.3,"cut":false}
{"id":"tw-ride:snap:left","group":"tw-ride","script":"snap:left","stood":true,"standSea":62.5167,"standVW":7.532,"fell":true,"fellAt":1.5,"fellWithin3":null,"separation":"balance","cause":"balance","twinVW":null,"frothMin":0,"escapeAt":1.0667,"lowest":0,"red":0.267,"warning":0.15,"recovery":null,"recoveryFell":true,"recoveryCensored":null,"course05":null,"course10":null,"course05World":null,"course10World":null,"yawPeak":-35.28,"yawPeakWorld":-309.83,"exposure":1.5,"cut":false}
{"id":"tw-ride:snap:right","group":"tw-ride","script":"snap:right","stood":true,"standSea":62.5167,"standVW":7.532,"fell":true,"fellAt":1.4667,"fellWithin3":null,"separation":"balance","cause":"balance","twinVW":null,"frothMin":0,"escapeAt":1.0667,"lowest":0,"red":0.233,"warning":0.117,"recovery":null,"recoveryFell":true,"recoveryCensored":null,"course05":null,"course10":null,"course05World":null,"course10World":null,"yawPeak":350.4,"yawPeakWorld":-350.4,"exposure":1.4667,"cut":false}
{"id":"tw-ride:hisway","group":"tw-ride","script":"hisway","stood":true,"standSea":62.5167,"standVW":7.532,"fell":true,"fellAt":2.5667,"fellWithin3":null,"separation":"balance","cause":"balance","twinVW":null,"frothMin":0,"escapeAt":2.4333,"lowest":0.1172,"red":0.25,"warning":0.05,"recovery":null,"recoveryFell":null,"recoveryCensored":null,"course05":null,"course10":null,"course05World":null,"course10World":null,"yawPeak":null,"yawPeakWorld":null,"exposure":2.5667,"cut":false}

# Stability quick: build `&cueLater=on&plantFloor=6&legTwist=braced&climbUnder=on`

26 rides from 27 processes, 13.1 min with 3 at once. Times are seconds after the first standing frame; reserve is `balanceReserve` (red below 0.3); vW is the speed through the water, horizontal, m/s.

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

13 rides; 0 lasted 5 s; 13 fell (balance 13, wave 0, whitewater 0).

| ride | stand vW (m/s) | fell at (s) | cause | twin vW +0.7 (m/s) | froth min (W) | lowest reserve | red (s) | warning (s) | recovery (s) | course +0.5 / +1.0 (deg, toward the steer) | peak yaw (deg/s, toward) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| tw-ride:none:straight | 7.53 | 2.57 | balance | — | 0.00 | 0.000 | 0.32 | 0.27 |  |  |  |
| tw-ride:none:left | 7.53 | 4.03 | balance | — | 0.00 | 0.000 | 0.65 | 0.30 | 0.07 | -13.2 / -0.3 | 51.6 |
| tw-ride:none:right | 7.53 | 2.42 | balance | — | 0.00 | 0.000 | 0.48 | 0.02 | 0.00 | 9.1 / 28.3 | 197.2 |
| tw-ride:crouch:straight | 7.53 | 1.53 | balance | — | 0.00 | 0.068 | 0.13 | 0.03 |  |  |  |
| tw-ride:crouch:left | 7.53 | 3.57 | balance | — | 0.00 | 0.000 | 0.45 | 0.28 | 0.00 | -31.6 / -16.1 | 79.6 |
| tw-ride:crouch:right | 7.53 | 2.35 | balance | — | 0.00 | 0.000 | 0.32 | 0.02 | 0.00 | 35.4 / 44.9 | 161.1 |
| tw-ride:compress:straight | 7.53 | 2.57 | balance | — | 0.00 | 0.117 | 0.25 | 0.05 |  |  |  |
| tw-ride:compress:left | 7.53 | 1.62 | balance | — | 0.00 | 0.000 | 0.22 | 0.12 | fell | -28.2 / — | 84.4 |
| tw-ride:compress:right | 7.53 | 4.82 | balance | — | 0.00 | 0.025 | 0.22 | 0.12 | 0.00 | 18.9 / 30.3 | 83.3 |
| tw-ride:snap:straight | 7.53 | 1.30 | balance | — | 0.00 | 0.111 | 0.18 | 0.07 |  |  |  |
| tw-ride:snap:left | 7.53 | 1.50 | balance | — | 0.00 | 0.000 | 0.27 | 0.15 | fell | — / — | -35.3 |
| tw-ride:snap:right | 7.53 | 1.47 | balance | — | 0.00 | 0.000 | 0.23 | 0.12 | fell | — / — | 350.4 |
| tw-ride:hisway | 7.53 | 2.57 | balance | — | 0.00 | 0.117 | 0.25 | 0.05 |  |  |  |


## Against the baseline (quick, build `&cueLater=on&plantFloor=6&legTwist=braced`, 2026-12-02T11:18:12.494Z)

**This run's build is `&cueLater=on&plantFloor=6&legTwist=braced&climbUnder=on`, not the baseline's.**

| group | balance falls (now / baseline) | wave | whitewater | lasted 5 s |
| --- | --- | --- | --- | --- |
| tw-catch | 11 / 11 | 0 / 0 | 0 / 0 | 2 / 2 |
| tw-ride | 13 / 13 | 0 / 0 | 0 / 0 | 0 / 0 |

**Regressions: 0.**

**Improvements: 0** (not written into the baseline without `--update-baseline`).

Wall time 13.1 min. Exit 0.
