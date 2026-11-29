# 3.6r gate: arm `picture`

*The balance closed on a linear board at a constant speed on flat water; his weights except as the arm says; the 0.1 s line (6 ticks), the muscles and the limits unchanged. Angles and rates toward the steer, deg and deg/s; x_k at k/60 s after the stick goes full; ψ the integral of the board's yaw rate. "Today's" = the shipped controller on the same board.*

## Checks 1–2: the least damping (`closedLoop` with the 0.1 s line, `leastDamping`), ζ (max |z|)

| stance, speed | 1a on R1, rail 0 (≥ 0.2) | 1b on today's, the 12° cap (≥ 0.3) | 2 on today's, rail 0 (> 0) | today's design: 1a / 1b / 2 |
| --- | --- | --- | --- | --- |
| tall 6 | 0.690 (0.9849) | 0.480 (0.9801) | 0.203 (0.9911) | 0.225 / 0.547 / 0.666 |
| tall 7 | 0.655 (0.9820) | 0.483 (0.9807) | 0.320 (0.9871) | 0.388 / 0.555 / 0.689 |
| tall 8 | 0.673 (0.9802) | 0.477 (0.9791) | 0.294 (0.9958) | 0.135 / 0.520 / 0.664 |
| tall 9.5 | 0.672 (0.9847) | 0.455 (0.9781) | 0.163 (0.9940) | 0.039 / 0.477 / 0.669 |
| Compress 6 | 0.702 (0.9803) | 0.451 (0.9755) | 0.186 (0.9913) | 0.243 / 0.547 / 0.684 |
| Compress 7 | 0.691 (0.9773) | 0.449 (0.9761) | 0.205 (0.9908) | 0.248 / 0.555 / 0.681 |
| Compress 8 | 0.692 (0.9816) | 0.396 (0.9715) | 0.210 (0.9921) | 0.072 / 0.535 / 0.692 |
| Compress 9.5 | 0.655 (0.9876) | 0.400 (0.9681) | 0.093 (0.9956) | -0.032 / 0.531 / 0.677 |
| tuck 6 | 0.665 (0.9852) | 0.452 (0.9736) | 0.129 (0.9940) | 0.219 / 0.542 / 0.673 |
| tuck 7 | 0.665 (0.9821) | 0.460 (0.9697) | 0.318 (0.9864) | 0.178 / 0.557 / 0.669 |
| tuck 8 | 0.678 (0.9808) | 0.446 (0.9698) | 0.355 (0.9863) | 0.018 / 0.572 / 0.675 |
| tuck 9.5 | 0.660 (0.9871) | 0.463 (0.9674) | 0.120 (0.9899) | 0.077 / 0.547 / 0.681 |

## Check 3: today's picture, the schedule's rail, the bench's ask — arm (today's)

| stance, speed | θ(+0.5 s) | ψ(+1.0 s) | least ψ 0–0.5 s (≥ today's − 2°) | most negative r 0–0.5 s | ψ(+1.5 s) | θ(+1.0 s) | lean / heading / wrong way |
| --- | --- | --- | --- | --- | --- | --- | --- |
| tall 6 | 9.63 (9.32) | 17.83 (17.30) | -6.95 (-6.53) | -23.8 (-22.7) | 61.25 (54.31) | 34.41 (30.81) | yes / yes / yes |
| tall 7 | 10.15 (9.85) | 13.53 (13.42) | -5.89 (-5.64) | -19.5 (-19.0) | 53.67 (49.40) | 39.09 (35.85) | yes / yes / yes |
| tall 8 | 10.88 (10.64) | 13.21 (13.22) | -5.44 (-5.21) | -18.6 (-18.2) | 50.68 (46.55) | 41.10 (37.58) | yes / yes / yes |
| tall 9.5 | 11.20 (11.06) | 9.73 (9.49) | -4.51 (-4.35) | -15.4 (-14.8) | 35.98 (34.53) | 40.14 (38.82) | yes / yes / yes |
| Compress 6 | 10.83 (10.31) | 20.76 (18.72) | -5.24 (-4.42) | -19.8 (-17.7) | 58.83 (50.49) | 36.02 (31.67) | yes / yes / yes |
| Compress 7 | 11.84 (11.19) | 16.81 (15.38) | -4.48 (-4.05) | -16.8 (-15.8) | 50.81 (46.79) | 40.98 (37.66) | yes / yes / yes |
| Compress 8 | 12.68 (11.84) | 16.75 (15.15) | -4.27 (-3.91) | -17.1 (-16.2) | 47.93 (44.23) | 42.54 (38.90) | yes / yes / yes |
| Compress 9.5 | 13.06 (12.77) | 10.97 (10.51) | -3.30 (-3.15) | -12.9 (-12.5) | 32.04 (31.04) | 42.43 (41.02) | yes / yes / yes |
| tuck 6 | 11.59 (11.22) | 21.08 (18.97) | -3.84 (-2.97) | -15.3 (-13.7) | 58.08 (47.30) | 38.71 (32.58) | yes / yes / yes |
| tuck 7 | 12.88 (12.28) | 17.28 (15.78) | -3.50 (-3.07) | -14.1 (-13.5) | 49.65 (44.23) | 44.13 (39.21) | yes / yes / yes |
| tuck 8 | 13.35 (12.53) | 17.13 (15.35) | -3.51 (-3.17) | -15.2 (-14.8) | 47.62 (41.87) | 45.83 (39.76) | yes / yes / yes |
| tuck 9.5 | 14.28 (14.18) | 10.66 (10.42) | -2.54 (-2.48) | -11.0 (-11.0) | 27.50 (28.01) | 42.23 (42.82) | yes / yes / yes |

## Check 4: ticks at the ankle's clamp / the twist's clamp / over the feet's bound, arm (today's), over 600 ticks

| stance, speed | today's picture, the schedule's rail | R1, rail 0 | R1 rail 0: θ(+0.5 s) / ψ(+1.0 s) / least ψ 0–0.5 s | ankle / twist / feet |
| --- | --- | --- | --- | --- |
| tall 6 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 56 (0 / 0 / 63) | 12.4 (11.4) / 6.8 (9.1) / -8.26 (-5.08) | yes / yes / yes |
| tall 7 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 48 (0 / 0 / 32) | 13.0 (12.6) / 9.3 (9.9) / -6.23 (-5.54) | yes / yes / **no** |
| tall 8 | 11 / 0 / 3 (0 / 0 / 0) | 0 / 0 / 37 (0 / 0 / 0) | 13.9 (13.8) / 10.2 (9.4) / -5.47 (-5.19) | **no** / yes / **no** |
| tall 9.5 | 0 / 0 / 3 (0 / 0 / 0) | 0 / 0 / 0 (0 / 0 / 0) | 14.2 (15.2) / 10.2 (9.1) / -5.07 (-5.23) | yes / yes / **no** |
| Compress 6 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 0 (0 / 0 / 16) | 14.9 (15.5) / 12.8 (14.5) / -4.61 (-2.93) | yes / yes / yes |
| Compress 7 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 0 (0 / 0 / 0) | 15.9 (15.6) / 12.8 (12.0) / -3.82 (-3.42) | yes / yes / yes |
| Compress 8 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 0 (0 / 0 / 0) | 16.7 (14.9) / 12.3 (10.0) / -3.41 (-3.13) | yes / yes / yes |
| Compress 9.5 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 0 (116 / 109 / 53) | 17.8 (16.2) / 15.1 (13.5) / -3.03 (-3.18) | yes / yes / yes |
| tuck 6 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 0 (0 / 0 / 22) | 17.0 (13.3) / 12.7 (12.6) / -3.50 (-0.51) | yes / yes / yes |
| tuck 7 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 0 (0 / 0 / 0) | 18.1 (14.2) / 14.2 (11.2) / -2.74 (-1.75) | yes / yes / yes |
| tuck 8 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 0 (0 / 0 / 0) | 18.7 (12.8) / 13.7 (9.0) / -2.41 (-1.88) | yes / yes / yes |
| tuck 9.5 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 0 (0 / 0 / 28) | 18.8 (16.3) / 14.6 (12.0) / -1.96 (-1.80) | yes / yes / yes |

## Check 5 (`picture`): the aim for the bench's largest ask at the schedule's rail — arm (today's blend's slip)

| stance, speed | rail, ask | u_a ref, rad | δ ref, rad | u_t ref, N·m | feet's torque / bound | slip β ref, deg (today's) | holds |
| --- | --- | --- | --- | --- | --- | --- | --- |
| tall 6 | 12.0°, 39.2° | 0.041 | 0.041 | 0.0 | 0.30 | -2.71 (-5.21) | yes |
| tall 7 | 12.0°, 48.0° | 0.059 | 0.059 | 0.0 | 0.50 | -2.17 (-4.70) | yes |
| tall 8 | 12.0°, 50.0° | 0.161 | 0.161 | 0.0 | 0.39 | -2.30 (-4.60) | yes |
| tall 9.5 | 12.0°, 50.0° | 0.110 | 0.110 | 0.0 | 1.09 | -2.94 (-4.33) | **no** (feet) |
| Compress 6 | 12.0°, 39.2° | 0.016 | 0.016 | 0.0 | 0.30 | -2.27 (-4.96) | yes |
| Compress 7 | 12.0°, 48.0° | 0.012 | 0.012 | 0.0 | 0.49 | -1.72 (-4.36) | yes |
| Compress 8 | 12.0°, 50.0° | 0.123 | 0.123 | 0.0 | 0.38 | -1.90 (-4.33) | yes |
| Compress 9.5 | 12.0°, 50.0° | -0.009 | -0.009 | 0.0 | 1.06 | -3.48 (-3.79) | **no** (feet) |
| tuck 6 | 12.0°, 39.2° | -0.033 | -0.033 | 0.0 | 0.26 | -2.27 (-4.71) | yes |
| tuck 7 | 12.0°, 48.0° | -0.063 | -0.063 | 0.0 | 0.45 | -1.72 (-4.05) | yes |
| tuck 8 | 12.0°, 50.0° | 0.043 | 0.043 | 0.0 | 0.36 | -1.88 (-4.07) | yes |
| tuck 9.5 | 12.0°, 50.0° | -0.105 | -0.105 | 0.0 | 1.00 | -3.61 (-3.34) | **no** (feet) |

Beside (deciding nothing): today's own aim at the same rail holds at 10 of 12 points; the arm's aim at rail 0 with the largest ask (a pair the game never reaches: its rail follows the lean asked) holds at 8 of 12.

## The verdict

| stance, speed | 1a | 1b | 2 | 3 lean / heading / wrong way | 4 ankle / twist / feet | 5 | passes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| tall 6 | yes | yes | yes | yes / yes / yes | yes / yes / yes | yes | **yes** |
| tall 7 | yes | yes | yes | yes / yes / yes | yes / yes / **no** | yes | no |
| tall 8 | yes | yes | yes | yes / yes / yes | **no** / yes / **no** | yes | no |
| tall 9.5 | yes | yes | yes | yes / yes / yes | yes / yes / **no** | **no** | no |
| Compress 6 | yes | yes | yes | yes / yes / yes | yes / yes / yes | yes | **yes** |
| Compress 7 | yes | yes | yes | yes / yes / yes | yes / yes / yes | yes | **yes** |
| Compress 8 | yes | yes | yes | yes / yes / yes | yes / yes / yes | yes | **yes** |
| Compress 9.5 | yes | yes | yes | yes / yes / yes | yes / yes / yes | **no** | no |
| tuck 6 | yes | yes | yes | yes / yes / yes | yes / yes / yes | yes | **yes** |
| tuck 7 | yes | yes | yes | yes / yes / yes | yes / yes / yes | yes | **yes** |
| tuck 8 | yes | yes | yes | yes / yes / yes | yes / yes / yes | yes | **yes** |
| tuck 9.5 | yes | yes | yes | yes / yes / yes | yes / yes / yes | **no** | no |

**7 of 12 points pass; the arm fails the gate** (merit -37.000, at tall 8 feet4).

## Reported, deciding nothing: the arm (today's design) closed on other pictures, ζ (max |z|)

| stance, speed | R1 at the 12° cap | 3.6e's fit, rail 0 | 3.6e's fit, the 12° cap |
| --- | --- | --- | --- |
| tall 6 | -0.227 (1.0397) [-0.251] | -1.000 (1.0251) [-1.000] | 0.069 (0.9937) [0.063] |
| tall 7 | -0.150 (1.0264) [-0.175] | -1.000 (1.0282) [-1.000] | -1.000 (1.0010) [-1.000] |
| tall 8 | -0.131 (1.0232) [-0.159] | -1.000 (1.0250) [-1.000] | -1.000 (1.0015) [-1.000] |
| tall 9.5 | 0.154 (0.9781) [0.143] | 0.259 (0.9845) [0.130] | 0.146 (0.9773) [0.142] |
| Compress 6 | -0.189 (1.0340) [-0.207] | -1.000 (1.0255) [-1.000] | -0.028 (1.0077) [-0.088] |
| Compress 7 | -0.007 (1.0013) [-0.023] | -1.000 (1.0098) [-1.000] | -1.000 (1.0002) [-1.000] |
| Compress 8 | 0.094 (0.9813) [0.068] | -1.000 (1.0042) [-1.000] | -1.000 (1.0110) [-1.000] |
| Compress 9.5 | 0.226 (0.9772) [0.182] | 0.262 (0.9876) [0.063] | -0.147 (1.0508) [-0.167] |
| tuck 6 | -0.174 (1.0369) [-0.209] | -1.000 (1.0128) [-1.000] | -0.511 (1.1373) [-0.523] |
| tuck 7 | -0.035 (1.0078) [-0.074] | 0.256 (0.9876) [0.174] | -0.232 (1.0566) [-0.254] |
| tuck 8 | 0.002 (0.9996) [-0.055] | 0.225 (0.9847) [0.082] | -0.093 (1.0225) [-0.134] |
| tuck 9.5 | 0.210 (0.9895) [0.178] | 0.233 (0.9873) [0.115] | 0.116 (0.9852) [0.107] |

*[today's design on the same picture in brackets]*

## The designs at the schedule's 408 knots

0 fail (non-finite, or the LQR loop Φ − ΓK or the filter (I − L Ce) Φe with |z| ≥ 1); the LQR loop's largest |z| 0.9795, the filter's 0.9902.
