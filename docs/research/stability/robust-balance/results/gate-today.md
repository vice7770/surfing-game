# 3.6r gate: arm `today`

*The balance closed on a linear board at a constant speed on flat water; his weights except as the arm says; the 0.1 s line (6 ticks), the muscles and the limits unchanged. Angles and rates toward the steer, deg and deg/s; x_k at k/60 s after the stick goes full; ψ the integral of the board's yaw rate. "Today's" = the shipped controller on the same board.*

## Checks 1–2: the least damping (`closedLoop` with the 0.1 s line, `leastDamping`), ζ (max |z|)

| stance, speed | 1a on R1, rail 0 (≥ 0.2) | 1b on today's, the 12° cap (≥ 0.3) | 2 on today's, rail 0 (> 0) | today's design: 1a / 1b / 2 |
| --- | --- | --- | --- | --- |
| tall 6 | 0.225 (0.9829) | 0.547 (0.9781) | 0.666 (0.9804) | 0.225 / 0.547 / 0.666 |
| tall 7 | 0.388 (0.9779) | 0.555 (0.9791) | 0.689 (0.9744) | 0.388 / 0.555 / 0.689 |
| tall 8 | **0.135** (0.9763) | 0.520 (0.9776) | 0.664 (0.9726) | 0.135 / 0.520 / 0.664 |
| tall 9.5 | **0.039** (0.9930) | 0.477 (0.9753) | 0.669 (0.9698) | 0.039 / 0.477 / 0.669 |
| Compress 6 | 0.243 (0.9897) | 0.547 (0.9737) | 0.684 (0.9825) | 0.243 / 0.547 / 0.684 |
| Compress 7 | 0.248 (0.9870) | 0.555 (0.9739) | 0.681 (0.9778) | 0.248 / 0.555 / 0.681 |
| Compress 8 | **0.072** (0.9855) | 0.535 (0.9689) | 0.692 (0.9761) | 0.072 / 0.535 / 0.692 |
| Compress 9.5 | **-0.032** (1.0072) | 0.531 (0.9637) | 0.677 (0.9729) | -0.032 / 0.531 / 0.677 |
| tuck 6 | 0.219 (0.9930) | 0.542 (0.9734) | 0.673 (0.9877) | 0.219 / 0.542 / 0.673 |
| tuck 7 | **0.178** (0.9878) | 0.557 (0.9697) | 0.669 (0.9831) | 0.178 / 0.557 / 0.669 |
| tuck 8 | **0.018** (0.9951) | 0.572 (0.9689) | 0.675 (0.9813) | 0.018 / 0.572 / 0.675 |
| tuck 9.5 | **0.077** (0.9870) | 0.547 (0.9677) | 0.681 (0.9771) | 0.077 / 0.547 / 0.681 |

## Check 3: today's picture, the schedule's rail, the bench's ask — arm (today's)

| stance, speed | θ(+0.5 s) | ψ(+1.0 s) | least ψ 0–0.5 s (≥ today's − 2°) | most negative r 0–0.5 s | ψ(+1.5 s) | θ(+1.0 s) | lean / heading / wrong way |
| --- | --- | --- | --- | --- | --- | --- | --- |
| tall 6 | 9.32 (9.32) | 17.30 (17.30) | -6.53 (-6.53) | -22.7 (-22.7) | 54.31 (54.31) | 30.81 (30.81) | yes / yes / yes |
| tall 7 | 9.85 (9.85) | 13.42 (13.42) | -5.64 (-5.64) | -19.0 (-19.0) | 49.40 (49.40) | 35.85 (35.85) | yes / yes / yes |
| tall 8 | 10.64 (10.64) | 13.22 (13.22) | -5.21 (-5.21) | -18.2 (-18.2) | 46.55 (46.55) | 37.58 (37.58) | yes / yes / yes |
| tall 9.5 | 11.06 (11.06) | 9.49 (9.49) | -4.35 (-4.35) | -14.8 (-14.8) | 34.53 (34.53) | 38.82 (38.82) | yes / yes / yes |
| Compress 6 | 10.31 (10.31) | 18.72 (18.72) | -4.42 (-4.42) | -17.7 (-17.7) | 50.49 (50.49) | 31.67 (31.67) | yes / yes / yes |
| Compress 7 | 11.19 (11.19) | 15.38 (15.38) | -4.05 (-4.05) | -15.8 (-15.8) | 46.79 (46.79) | 37.66 (37.66) | yes / yes / yes |
| Compress 8 | 11.84 (11.84) | 15.15 (15.15) | -3.91 (-3.91) | -16.2 (-16.2) | 44.23 (44.23) | 38.90 (38.90) | yes / yes / yes |
| Compress 9.5 | 12.77 (12.77) | 10.51 (10.51) | -3.15 (-3.15) | -12.5 (-12.5) | 31.04 (31.04) | 41.02 (41.02) | yes / yes / yes |
| tuck 6 | 11.22 (11.22) | 18.97 (18.97) | -2.97 (-2.97) | -13.7 (-13.7) | 47.30 (47.30) | 32.58 (32.58) | yes / yes / yes |
| tuck 7 | 12.28 (12.28) | 15.78 (15.78) | -3.07 (-3.07) | -13.5 (-13.5) | 44.23 (44.23) | 39.21 (39.21) | yes / yes / yes |
| tuck 8 | 12.53 (12.53) | 15.35 (15.35) | -3.17 (-3.17) | -14.8 (-14.8) | 41.87 (41.87) | 39.76 (39.76) | yes / yes / yes |
| tuck 9.5 | 14.18 (14.18) | 10.42 (10.42) | -2.48 (-2.48) | -11.0 (-11.0) | 28.01 (28.01) | 42.82 (42.82) | yes / yes / yes |

## Check 4: ticks at the ankle's clamp / the twist's clamp / over the feet's bound, arm (today's), over 600 ticks

| stance, speed | today's picture, the schedule's rail | R1, rail 0 | R1 rail 0: θ(+0.5 s) / ψ(+1.0 s) / least ψ 0–0.5 s | ankle / twist / feet |
| --- | --- | --- | --- | --- |
| tall 6 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 63 (0 / 0 / 63) | 11.4 (11.4) / 9.1 (9.1) / -5.08 (-5.08) | yes / yes / yes |
| tall 7 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 32 (0 / 0 / 32) | 12.6 (12.6) / 9.9 (9.9) / -5.54 (-5.54) | yes / yes / yes |
| tall 8 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 0 (0 / 0 / 0) | 13.8 (13.8) / 9.4 (9.4) / -5.19 (-5.19) | yes / yes / yes |
| tall 9.5 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 0 (0 / 0 / 0) | 15.2 (15.2) / 9.1 (9.1) / -5.23 (-5.23) | yes / yes / yes |
| Compress 6 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 16 (0 / 0 / 16) | 15.5 (15.5) / 14.5 (14.5) / -2.93 (-2.93) | yes / yes / yes |
| Compress 7 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 0 (0 / 0 / 0) | 15.6 (15.6) / 12.0 (12.0) / -3.42 (-3.42) | yes / yes / yes |
| Compress 8 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 0 (0 / 0 / 0) | 14.9 (14.9) / 10.0 (10.0) / -3.13 (-3.13) | yes / yes / yes |
| Compress 9.5 | 0 / 0 / 0 (0 / 0 / 0) | 116 / 109 / 53 (116 / 109 / 53) | 16.2 (16.2) / 13.5 (13.5) / -3.18 (-3.18) | yes / yes / yes |
| tuck 6 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 22 (0 / 0 / 22) | 13.3 (13.3) / 12.6 (12.6) / -0.51 (-0.51) | yes / yes / yes |
| tuck 7 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 0 (0 / 0 / 0) | 14.2 (14.2) / 11.2 (11.2) / -1.75 (-1.75) | yes / yes / yes |
| tuck 8 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 0 (0 / 0 / 0) | 12.8 (12.8) / 9.0 (9.0) / -1.88 (-1.88) | yes / yes / yes |
| tuck 9.5 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 28 (0 / 0 / 28) | 16.3 (16.3) / 12.0 (12.0) / -1.80 (-1.80) | yes / yes / yes |

## The verdict

| stance, speed | 1a | 1b | 2 | 3 lean / heading / wrong way | 4 ankle / twist / feet | 5 | passes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| tall 6 | yes | yes | yes | yes / yes / yes | yes / yes / yes | — | **yes** |
| tall 7 | yes | yes | yes | yes / yes / yes | yes / yes / yes | — | **yes** |
| tall 8 | **no** | yes | yes | yes / yes / yes | yes / yes / yes | — | no |
| tall 9.5 | **no** | yes | yes | yes / yes / yes | yes / yes / yes | — | no |
| Compress 6 | yes | yes | yes | yes / yes / yes | yes / yes / yes | — | **yes** |
| Compress 7 | yes | yes | yes | yes / yes / yes | yes / yes / yes | — | **yes** |
| Compress 8 | **no** | yes | yes | yes / yes / yes | yes / yes / yes | — | no |
| Compress 9.5 | **no** | yes | yes | yes / yes / yes | yes / yes / yes | — | no |
| tuck 6 | yes | yes | yes | yes / yes / yes | yes / yes / yes | — | **yes** |
| tuck 7 | **no** | yes | yes | yes / yes / yes | yes / yes / yes | — | no |
| tuck 8 | **no** | yes | yes | yes / yes / yes | yes / yes / yes | — | no |
| tuck 9.5 | **no** | yes | yes | yes / yes / yes | yes / yes / yes | — | no |

**5 of 12 points pass; the arm fails the gate** (merit -4.633, at Compress 9.5 z1a).

## Reported, deciding nothing: the arm (today's design) closed on other pictures, ζ (max |z|)

| stance, speed | R1 at the 12° cap | 3.6e's fit, rail 0 | 3.6e's fit, the 12° cap |
| --- | --- | --- | --- |
| tall 6 | -0.251 (1.0449) [-0.251] | -1.000 (1.0275) [-1.000] | 0.063 (0.9940) [0.063] |
| tall 7 | -0.175 (1.0316) [-0.175] | -1.000 (1.0204) [-1.000] | -1.000 (1.0007) [-1.000] |
| tall 8 | -0.159 (1.0290) [-0.159] | -1.000 (1.0128) [-1.000] | -1.000 (1.0017) [-1.000] |
| tall 9.5 | 0.143 (0.9787) [0.143] | 0.130 (0.9746) [0.130] | 0.142 (0.9784) [0.142] |
| Compress 6 | -0.207 (1.0384) [-0.207] | -1.000 (1.0259) [-1.000] | -0.088 (1.0246) [-0.088] |
| Compress 7 | -0.023 (1.0044) [-0.023] | -1.000 (1.0096) [-1.000] | -1.000 (1.0020) [-1.000] |
| Compress 8 | 0.068 (0.9853) [0.068] | -1.000 (1.0027) [-1.000] | -1.000 (1.0231) [-1.000] |
| Compress 9.5 | 0.182 (0.9775) [0.182] | 0.063 (0.9884) [0.063] | -0.167 (1.0583) [-0.167] |
| tuck 6 | -0.209 (1.0456) [-0.209] | -1.000 (1.0147) [-1.000] | -0.523 (1.1424) [-0.523] |
| tuck 7 | -0.074 (1.0167) [-0.074] | 0.174 (0.9891) [0.174] | -0.254 (1.0633) [-0.254] |
| tuck 8 | -0.055 (1.0139) [-0.055] | 0.082 (0.9866) [0.082] | -0.134 (1.0337) [-0.134] |
| tuck 9.5 | 0.178 (0.9917) [0.178] | 0.115 (0.9875) [0.115] | 0.107 (0.9871) [0.107] |

*[today's design on the same picture in brackets]*

## The designs at the schedule's 408 knots

0 fail (non-finite, or the LQR loop Φ − ΓK or the filter (I − L Ce) Φe with |z| ≥ 1); the LQR loop's largest |z| 0.9842, the filter's 0.9902.
