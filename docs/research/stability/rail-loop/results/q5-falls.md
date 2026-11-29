# 3.6v Q5 item 2: the bench's falls against the swing at the steer's start (deciding nothing)

*Off: `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad/36j/scr/off`; on (`deepPicture=on`, 3.6t): `/private/tmp/claude-501/-Users-vicentealmeida-Documents-Codex-surfing-game/7f68bd0b-0784-4918-a0d6-f8978afbced6/scratchpad/36t/scr/deep`. The bench: `compress|crouch:left|right`, Big seeds 1-3 and the test wave's eight (80 / 80 rides). A fall: the report's cause `balance`, at tS >= 1.0 s. The delay: the fall's tS - 1.0 s (the steer's start). The swing: max - min of the board's yaw rate about the world's up (`f` rows, deg/s) over tS 0.5-1.0 s.*

## Table 1: per configuration

| configuration | falls | swing at the start, median [25-75 %] deg/s | delay, median [25-75 %] s |
| --- | --- | --- | --- |
| off | 47 | 30.6 [15.2, 47.5] | 0.90 [0.67, 1.55] |
| on | 38 | 22.3 [15.7, 45.9] | 1.41 [1.06, 2.65] |
| off, every bench ride (beside) | 80 rides | 26.8 | — |
| on, every bench ride (beside) | 80 rides | 21.2 | — |

Per tercile of the swing (terciles over both configurations' falls: < 19.8, 19.8-42.9, >= 42.9 deg/s):

| tercile | off: falls, median delay s | on: falls, median delay s |
| --- | --- | --- |
| low | 17, 1.13 | 11, 2.10 |
| middle | 12, 0.85 | 17, 1.12 |
| high | 18, 0.88 | 10, 1.78 |

## Table 2: the rides falling in both, paired

*35 rides fall (balance, tS >= 1.0) in both. k = swing off / swing on; Δ = delay on - delay off (s). The hypothesis: Δ ≈ ln k / rate, rate 1.3-1.9 per second.*

| | pairs | median k | median ln k | median Δ, s | the band ln k / 1.9 … ln k / 1.3 at the median ln k, s | Δ inside its own band | Δ > 0 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| all | 35 | 1.04 | 0.04 | +0.27 | +0.02 … +0.03 | 3 of 35 | 27 of 35 |
| the start calmer on (k > 1) | 22 | 1.33 | 0.28 | +0.25 | +0.15 … +0.22 | 1 of 22 | 17 of 22 |

Spearman's rank correlation of ln k and Δ over the 35 pairs: +0.10 (the hypothesis predicts > 0).

| ride | swing off / on, deg/s | k | delay off / on, s | Δ, s | ln k / 1.9 … ln k / 1.3, s |
| --- | --- | --- | --- | --- | --- |
| `big:s1:w11:compress:left` | 25.8 / 22.7 | 1.14 | 2.77 / 3.88 | +1.12 | +0.07 … +0.10 |
| `big:s1:w11:crouch:right` | 14.6 / 21.6 | 0.68 | 3.68 / 3.43 | -0.25 | -0.21 … -0.30 |
| `big:s1:w5:compress:left` | 85.3 / 64.2 | 1.33 | 0.52 / 1.10 | +0.58 | +0.15 … +0.22 |
| `big:s1:w5:compress:right` | 85.3 / 64.2 | 1.33 | 0.78 / 1.25 | +0.47 | +0.15 … +0.22 |
| `big:s1:w5:crouch:left` | 55.2 / 31.9 | 1.73 | 0.97 / 1.12 | +0.15 | +0.29 … +0.42 |
| `big:s1:w5:crouch:right` | 55.2 / 31.9 | 1.73 | 0.88 / 1.08 | +0.20 | +0.29 … +0.42 |
| `big:s1:w6:compress:right` | 6.9 / 8.5 | 0.82 | 3.65 / 3.00 | -0.65 | -0.11 … -0.15 |
| `big:s1:w6:crouch:right` | 30.6 / 12.9 | 2.38 | 1.28 / 3.23 | +1.95 | +0.46 … +0.67 |
| `big:s2:w10:compress:left` | 44.6 / 24.9 | 1.79 | 0.58 / 1.10 | +0.52 | +0.31 … +0.45 |
| `big:s2:w10:compress:right` | 44.6 / 24.9 | 1.79 | 0.88 / 1.15 | +0.27 | +0.31 … +0.45 |
| `big:s2:w10:crouch:left` | 19.7 / 16.0 | 1.23 | 0.55 / 1.07 | +0.52 | +0.11 … +0.16 |
| `big:s2:w10:crouch:right` | 19.7 / 16.1 | 1.22 | 1.13 / 0.97 | -0.17 | +0.11 … +0.15 |
| `big:s2:w15:crouch:right` | 5.9 / 7.8 | 0.77 | 0.67 / 1.92 | +1.25 | -0.14 … -0.21 |
| `big:s2:w6:crouch:left` | 24.8 / 23.8 | 1.04 | 1.15 / 1.22 | +0.07 | +0.02 … +0.03 |
| `big:s3:w13:compress:left` | 47.5 / 26.5 | 1.79 | 0.58 / 1.12 | +0.53 | +0.31 … +0.45 |
| `big:s3:w13:crouch:left` | 15.3 / 19.9 | 0.77 | 0.90 / 0.75 | -0.15 | -0.14 … -0.20 |
| `big:s3:w13:crouch:right` | 15.3 / 19.9 | 0.77 | 0.62 / 0.98 | +0.37 | -0.14 … -0.20 |
| `big:s3:w6:compress:left` | 46.2 / 45.9 | 1.01 | 1.65 / 2.37 | +0.72 | +0.00 … +0.00 |
| `big:s3:w6:compress:right` | 46.2 / 45.9 | 1.01 | 1.65 / 1.47 | -0.18 | +0.00 … +0.00 |
| `big:s3:w6:crouch:left` | 46.0 / 46.0 | 1.00 | 1.53 / 1.35 | -0.18 | +0.00 … +0.00 |
| `big:s3:w6:crouch:right` | 46.0 / 46.0 | 1.00 | 1.22 / 1.48 | +0.27 | +0.00 … +0.00 |
| `big:s3:w7:compress:left` | 28.1 / 20.9 | 1.35 | 0.83 / 0.93 | +0.10 | +0.16 … +0.23 |
| `big:s3:w7:compress:right` | 28.1 / 20.9 | 1.35 | 0.55 / 0.58 | +0.03 | +0.16 … +0.23 |
| `big:s3:w7:crouch:left` | 12.7 / 14.9 | 0.85 | 0.72 / 0.73 | +0.02 | -0.08 … -0.12 |
| `big:s3:w7:crouch:right` | 12.7 / 14.9 | 0.85 | 0.85 / 1.03 | +0.18 | -0.08 … -0.12 |
| `big:s3:w9:crouch:left` | 33.7 / 21.8 | 1.55 | 0.75 / 0.72 | -0.03 | +0.23 … +0.34 |
| `big:s3:w9:crouch:right` | 33.7 / 21.8 | 1.55 | 0.52 / 0.75 | +0.23 | +0.23 … +0.34 |
| `tw-catch:compress:left` | 13.1 / 13.3 | 0.99 | 2.65 / 2.85 | +0.20 | -0.00 … -0.01 |
| `tw-catch:compress:right` | 13.1 / 13.3 | 0.99 | 2.10 / 2.55 | +0.45 | -0.00 … -0.01 |
| `tw-catch:crouch:left` | 15.2 / 13.3 | 1.14 | 0.80 / 2.10 | +1.30 | +0.07 … +0.10 |
| `tw-catch:crouch:right` | 15.2 / 13.3 | 1.14 | 2.30 / 2.15 | -0.15 | +0.07 … +0.10 |
| `tw-ride:compress:left` | 68.9 / 72.0 | 0.96 | 0.70 / 2.08 | +1.38 | -0.02 … -0.03 |
| `tw-ride:compress:right` | 68.9 / 72.0 | 0.96 | 0.48 / 2.58 | +2.10 | -0.02 … -0.03 |
| `tw-ride:crouch:left` | 68.9 / 72.5 | 0.95 | 0.67 / 2.87 | +2.20 | -0.03 … -0.04 |
| `tw-ride:crouch:right` | 68.9 / 72.5 | 0.95 | 0.92 / 2.85 | +1.93 | -0.03 … -0.04 |
