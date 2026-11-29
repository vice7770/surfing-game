# 3.6r gate: arm `filter × [6.552, 0.519, 0.402, 0.460, 0.752, 2.667, 8.000, 8.000, 0.332, 0.125, 0.130, 3.768, 0.256, 1.973]`

*The balance closed on a linear board at a constant speed on flat water; his weights except as the arm says; the 0.1 s line (6 ticks), the muscles and the limits unchanged. Angles and rates toward the steer, deg and deg/s; x_k at k/60 s after the stick goes full; ψ the integral of the board's yaw rate. "Today's" = the shipped controller on the same board.*

## Checks 1–2: the least damping (`closedLoop` with the 0.1 s line, `leastDamping`), ζ (max |z|)

| stance, speed | 1a on R1, rail 0 (≥ 0.2) | 1b on today's, the 12° cap (≥ 0.3) | 2 on today's, rail 0 (> 0) | today's design: 1a / 1b / 2 |
| --- | --- | --- | --- | --- |
| tall 6 | **0.165** (0.9938) | 0.547 (0.9784) | 0.679 (0.9918) | 0.225 / 0.547 / 0.666 |
| tall 7 | **0.043** (0.9944) | 0.555 (0.9782) | 0.688 (0.9894) | 0.388 / 0.555 / 0.689 |
| tall 8 | **-0.099** (1.0143) | 0.520 (0.9765) | 0.652 (0.9864) | 0.135 / 0.520 / 0.664 |
| tall 9.5 | **-0.036** (1.0062) | 0.477 (0.9811) | 0.709 (0.9862) | 0.039 / 0.477 / 0.669 |
| Compress 6 | **0.184** (0.9936) | 0.547 (0.9778) | 0.653 (0.9941) | 0.243 / 0.547 / 0.684 |
| Compress 7 | **0.095** (0.9908) | 0.555 (0.9776) | 0.685 (0.9910) | 0.248 / 0.555 / 0.681 |
| Compress 8 | **-0.013** (1.0021) | 0.535 (0.9760) | 0.690 (0.9881) | 0.072 / 0.535 / 0.692 |
| Compress 9.5 | **-0.060** (1.0120) | 0.531 (0.9799) | 0.685 (0.9870) | -0.032 / 0.531 / 0.677 |
| tuck 6 | 0.247 (0.9950) | 0.542 (0.9765) | 0.673 (0.9954) | 0.219 / 0.542 / 0.673 |
| tuck 7 | 0.284 (0.9912) | 0.557 (0.9764) | 0.666 (0.9915) | 0.178 / 0.557 / 0.669 |
| tuck 8 | 0.265 (0.9880) | 0.572 (0.9754) | 0.670 (0.9886) | 0.018 / 0.572 / 0.675 |
| tuck 9.5 | 0.236 (0.9850) | 0.547 (0.9781) | 0.681 (0.9867) | 0.077 / 0.547 / 0.681 |

## Check 3: today's picture, the schedule's rail, the bench's ask — arm (today's)

| stance, speed | θ(+0.5 s) | ψ(+1.0 s) | least ψ 0–0.5 s (≥ today's − 2°) | most negative r 0–0.5 s | ψ(+1.5 s) | θ(+1.0 s) | lean / heading / wrong way |
| --- | --- | --- | --- | --- | --- | --- | --- |
| tall 6 | 9.32 (9.32) | 17.30 (17.30) | -6.53 (-6.53) | -22.6 (-22.7) | 53.83 (54.31) | 30.82 (30.81) | yes / yes / yes |
| tall 7 | 9.85 (9.85) | 13.42 (13.42) | -5.65 (-5.64) | -18.9 (-19.0) | 49.40 (49.40) | 35.86 (35.85) | yes / yes / yes |
| tall 8 | 10.63 (10.64) | 13.22 (13.22) | -5.21 (-5.21) | -18.1 (-18.2) | 46.55 (46.55) | 37.58 (37.58) | yes / yes / yes |
| tall 9.5 | 11.06 (11.06) | 9.49 (9.49) | -4.35 (-4.35) | -14.8 (-14.8) | 34.53 (34.53) | 38.82 (38.82) | yes / yes / yes |
| Compress 6 | 10.32 (10.31) | 18.72 (18.72) | -4.42 (-4.42) | -17.7 (-17.7) | 49.94 (50.49) | 31.67 (31.67) | yes / yes / yes |
| Compress 7 | 11.19 (11.19) | 15.38 (15.38) | -4.05 (-4.05) | -15.8 (-15.8) | 46.79 (46.79) | 37.66 (37.66) | yes / yes / yes |
| Compress 8 | 11.84 (11.84) | 15.15 (15.15) | -3.90 (-3.91) | -16.2 (-16.2) | 44.24 (44.23) | 38.90 (38.90) | yes / yes / yes |
| Compress 9.5 | 12.77 (12.77) | 10.51 (10.51) | -3.15 (-3.15) | -12.5 (-12.5) | 31.04 (31.04) | 41.03 (41.02) | yes / yes / yes |
| tuck 6 | 11.23 (11.22) | 18.98 (18.97) | -2.98 (-2.97) | -13.7 (-13.7) | 46.70 (47.30) | 32.58 (32.58) | yes / yes / yes |
| tuck 7 | 12.28 (12.28) | 15.78 (15.78) | -3.07 (-3.07) | -13.5 (-13.5) | 44.23 (44.23) | 39.21 (39.21) | yes / yes / yes |
| tuck 8 | 12.52 (12.53) | 15.35 (15.35) | -3.16 (-3.17) | -14.7 (-14.8) | 41.88 (41.87) | 39.76 (39.76) | yes / yes / yes |
| tuck 9.5 | 14.18 (14.18) | 10.42 (10.42) | -2.47 (-2.48) | -11.0 (-11.0) | 28.01 (28.01) | 42.83 (42.82) | yes / yes / yes |

## Check 4: ticks at the ankle's clamp / the twist's clamp / over the feet's bound, arm (today's), over 600 ticks

| stance, speed | today's picture, the schedule's rail | R1, rail 0 | R1 rail 0: θ(+0.5 s) / ψ(+1.0 s) / least ψ 0–0.5 s | ankle / twist / feet |
| --- | --- | --- | --- | --- |
| tall 6 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 60 (0 / 0 / 63) | 12.1 (11.4) / 11.7 (9.1) / -5.88 (-5.08) | yes / yes / yes |
| tall 7 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 0 (0 / 0 / 32) | 13.7 (12.6) / 12.9 (9.9) / -6.53 (-5.54) | yes / yes / yes |
| tall 8 | 0 / 0 / 0 (0 / 0 / 0) | 382 / 328 / 178 (0 / 0 / 0) | 15.4 (13.8) / 11.0 (9.4) / -6.23 (-5.19) | **no** / **no** / **no** |
| tall 9.5 | 0 / 0 / 0 (0 / 0 / 0) | 20 / 0 / 2 (0 / 0 / 0) | 15.9 (15.2) / 8.5 (9.1) / -5.63 (-5.23) | **no** / yes / **no** |
| Compress 6 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 19 (0 / 0 / 16) | 16.0 (15.5) / 15.4 (14.5) / -3.17 (-2.93) | yes / yes / **no** |
| Compress 7 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 0 (0 / 0 / 0) | 16.6 (15.6) / 13.0 (12.0) / -3.90 (-3.42) | yes / yes / yes |
| Compress 8 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 0 (0 / 0 / 0) | 16.5 (14.9) / 9.6 (10.0) / -3.60 (-3.13) | yes / yes / yes |
| Compress 9.5 | 0 / 0 / 0 (0 / 0 / 0) | 261 / 173 / 104 (116 / 109 / 53) | 17.2 (16.2) / 12.0 (13.5) / -3.41 (-3.18) | **no** / **no** / **no** |
| tuck 6 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 22 (0 / 0 / 22) | 13.2 (13.3) / 13.0 (12.6) / -0.49 (-0.51) | yes / yes / yes |
| tuck 7 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 0 (0 / 0 / 0) | 14.8 (14.2) / 11.4 (11.2) / -1.85 (-1.75) | yes / yes / yes |
| tuck 8 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 0 (0 / 0 / 0) | 13.9 (12.8) / 9.5 (9.0) / -2.00 (-1.88) | yes / yes / yes |
| tuck 9.5 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 21 (0 / 0 / 28) | 16.8 (16.3) / 12.2 (12.0) / -1.82 (-1.80) | yes / yes / yes |

## The verdict

| stance, speed | 1a | 1b | 2 | 3 lean / heading / wrong way | 4 ankle / twist / feet | 5 | passes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| tall 6 | **no** | yes | yes | yes / yes / yes | yes / yes / yes | — | no |
| tall 7 | **no** | yes | yes | yes / yes / yes | yes / yes / yes | — | no |
| tall 8 | **no** | yes | yes | yes / yes / yes | **no** / **no** / **no** | — | no |
| tall 9.5 | **no** | yes | yes | yes / yes / yes | **no** / yes / **no** | — | no |
| Compress 6 | **no** | yes | yes | yes / yes / yes | yes / yes / **no** | — | no |
| Compress 7 | **no** | yes | yes | yes / yes / yes | yes / yes / yes | — | no |
| Compress 8 | **no** | yes | yes | yes / yes / yes | yes / yes / yes | — | no |
| Compress 9.5 | **no** | yes | yes | yes / yes / yes | **no** / **no** / **no** | — | no |
| tuck 6 | yes | yes | yes | yes / yes / yes | yes / yes / yes | — | **yes** |
| tuck 7 | yes | yes | yes | yes / yes / yes | yes / yes / yes | — | **yes** |
| tuck 8 | yes | yes | yes | yes / yes / yes | yes / yes / yes | — | **yes** |
| tuck 9.5 | yes | yes | yes | yes / yes / yes | yes / yes / yes | — | **yes** |

**4 of 12 points pass; the arm fails the gate** (merit -382.000, at tall 8 ankle4).

## Reported, deciding nothing: the arm (today's design) closed on other pictures, ζ (max |z|)

| stance, speed | R1 at the 12° cap | 3.6e's fit, rail 0 | 3.6e's fit, the 12° cap |
| --- | --- | --- | --- |
| tall 6 | -0.273 (1.0465) [-0.251] | -1.000 (1.0388) [-1.000] | 0.085 (0.9896) [0.063] |
| tall 7 | -0.190 (1.0324) [-0.175] | -1.000 (1.0279) [-1.000] | -1.000 (1.0190) [-1.000] |
| tall 8 | -0.167 (1.0293) [-0.159] | -1.000 (1.0170) [-1.000] | -1.000 (1.0022) [-1.000] |
| tall 9.5 | 0.034 (0.9945) [0.143] | 0.060 (0.9889) [0.130] | 0.044 (0.9915) [0.142] |
| Compress 6 | -0.230 (1.0416) [-0.207] | -1.000 (1.0267) [-1.000] | -0.169 (1.0408) [-0.088] |
| Compress 7 | -0.054 (1.0100) [-0.023] | -1.000 (1.0097) [-1.000] | -1.000 (1.0160) [-1.000] |
| Compress 8 | 0.018 (0.9964) [0.068] | -1.000 (1.0028) [-1.000] | -1.000 (1.0190) [-1.000] |
| Compress 9.5 | 0.180 (0.9826) [0.182] | 0.099 (0.9916) [0.063] | -0.162 (1.0522) [-0.167] |
| tuck 6 | -0.204 (1.0439) [-0.209] | -1.000 (1.0138) [-1.000] | -0.526 (1.1422) [-0.523] |
| tuck 7 | -0.069 (1.0155) [-0.074] | 0.165 (0.9913) [0.174] | -0.277 (1.0679) [-0.254] |
| tuck 8 | -0.074 (1.0183) [-0.055] | 0.138 (0.9868) [0.082] | -0.183 (1.0452) [-0.134] |
| tuck 9.5 | -1.000 (1.0044) [0.178] | 0.076 (0.9880) [0.115] | 0.102 (0.9834) [0.107] |

*[today's design on the same picture in brackets]*

## The designs at the schedule's 408 knots

0 fail (non-finite, or the LQR loop Φ − ΓK or the filter (I − L Ce) Φe with |z| ≥ 1); the LQR loop's largest |z| 0.9842, the filter's 0.9954.
