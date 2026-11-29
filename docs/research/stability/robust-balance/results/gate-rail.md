# 3.6r gate: arm `rail`

*The balance closed on a linear board at a constant speed on flat water; his weights except as the arm says; the 0.1 s line (6 ticks), the muscles and the limits unchanged. Angles and rates toward the steer, deg and deg/s; x_k at k/60 s after the stick goes full; ψ the integral of the board's yaw rate. "Today's" = the shipped controller on the same board.*

## Checks 1–2: the least damping (`closedLoop` with the 0.1 s line, `leastDamping`), ζ (max |z|)

*Amendment 1: judged at the Compress points only; check 1b also on Q at the cap (≥ 0.3). Controls: the 0.30 m rail-0 knots against R1's design, 17 knots, max |Δ| = 0; every other knot against `scheduledDesign(·, his weights)`, 306 knots, max |Δ| = 0; the standing-tall and tuck rows against today's design's rows, max |Δ| = 0.*

| stance, speed | 1a on R1, rail 0 (≥ 0.2) | 1b on today's, the 12° cap (≥ 0.3) | 2 on today's, rail 0 (> 0) | today's design: 1a / 1b / 2 | 1b on Q, the cap (≥ 0.3) [today's design] |
| --- | --- | --- | --- | --- | --- |
| tall 6 | 0.225 (0.9829) | 0.547 (0.9781) | 0.666 (0.9804) | 0.225 / 0.547 / 0.666 | — |
| tall 7 | 0.388 (0.9779) | 0.555 (0.9791) | 0.689 (0.9744) | 0.388 / 0.555 / 0.689 | — |
| tall 8 | **0.135** (0.9763) | 0.520 (0.9776) | 0.664 (0.9726) | 0.135 / 0.520 / 0.664 | — |
| tall 9.5 | **0.039** (0.9930) | 0.477 (0.9753) | 0.669 (0.9698) | 0.039 / 0.477 / 0.669 | — |
| Compress 6 | 0.702 (0.9803) | **-0.191** (1.0187) | 0.186 (0.9913) | 0.243 / 0.547 / 0.684 | 0.506 (0.9775) [-1.000] |
| Compress 7 | 0.691 (0.9773) | **-0.107** (1.0117) | 0.205 (0.9908) | 0.248 / 0.555 / 0.681 | 0.519 (0.9773) [-1.000] |
| Compress 8 | 0.692 (0.9816) | **-0.095** (1.0104) | 0.210 (0.9921) | 0.072 / 0.535 / 0.692 | 0.407 (0.9717) [-1.000] |
| Compress 9.5 | 0.655 (0.9876) | **0.128** (0.9898) | 0.093 (0.9956) | -0.032 / 0.531 / 0.677 | 0.421 (0.9666) [0.213] |
| tuck 6 | 0.219 (0.9930) | 0.542 (0.9734) | 0.673 (0.9877) | 0.219 / 0.542 / 0.673 | — |
| tuck 7 | **0.178** (0.9878) | 0.557 (0.9697) | 0.669 (0.9831) | 0.178 / 0.557 / 0.669 | — |
| tuck 8 | **0.018** (0.9951) | 0.572 (0.9689) | 0.675 (0.9813) | 0.018 / 0.572 / 0.675 | — |
| tuck 9.5 | **0.077** (0.9870) | 0.547 (0.9677) | 0.681 (0.9771) | 0.077 / 0.547 / 0.681 | — |

## Check 3: today's picture, the schedule's rail, the bench's ask — arm (today's)

| stance, speed | θ(+0.5 s) | ψ(+1.0 s) | least ψ 0–0.5 s (≥ today's − 2°) | most negative r 0–0.5 s | ψ(+1.5 s) | θ(+1.0 s) | lean / heading / wrong way |
| --- | --- | --- | --- | --- | --- | --- | --- |
| tall 6 | 9.32 (9.32) | 17.30 (17.30) | -6.53 (-6.53) | -22.7 (-22.7) | 54.31 (54.31) | 30.81 (30.81) | yes / yes / yes |
| tall 7 | 9.85 (9.85) | 13.42 (13.42) | -5.64 (-5.64) | -19.0 (-19.0) | 49.40 (49.40) | 35.85 (35.85) | yes / yes / yes |
| tall 8 | 10.64 (10.64) | 13.22 (13.22) | -5.21 (-5.21) | -18.2 (-18.2) | 46.55 (46.55) | 37.58 (37.58) | yes / yes / yes |
| tall 9.5 | 11.06 (11.06) | 9.49 (9.49) | -4.35 (-4.35) | -14.8 (-14.8) | 34.53 (34.53) | 38.82 (38.82) | yes / yes / yes |
| Compress 6 | 12.07 (10.31) | 35.36 (18.72) | -8.87 (-4.42) | -38.3 (-17.7) | 20.98 (50.49) | 29.99 (31.67) | yes / yes / **no** |
| Compress 7 | 12.87 (11.19) | 23.99 (15.38) | -6.89 (-4.05) | -32.0 (-15.8) | 22.31 (46.79) | 24.73 (37.66) | yes / yes / **no** |
| Compress 8 | 14.34 (11.84) | 23.23 (15.15) | -6.15 (-3.91) | -28.3 (-16.2) | 25.86 (44.23) | 27.87 (38.90) | yes / yes / **no** |
| Compress 9.5 | 13.87 (12.77) | 13.32 (10.51) | -3.62 (-3.15) | -13.9 (-12.5) | 31.26 (31.04) | 43.36 (41.02) | yes / yes / yes |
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
| Compress 6 | 22 / 11 / 36 (0 / 0 / 0) | 0 / 0 / 0 (0 / 0 / 16) | 14.9 (15.5) / 12.8 (14.5) / -4.61 (-2.93) | **no** / **no** / **no** |
| Compress 7 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 0 (0 / 0 / 0) | 15.9 (15.6) / 12.8 (12.0) / -3.82 (-3.42) | yes / yes / yes |
| Compress 8 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 0 (0 / 0 / 0) | 16.7 (14.9) / 12.3 (10.0) / -3.41 (-3.13) | yes / yes / yes |
| Compress 9.5 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 0 (116 / 109 / 53) | 17.8 (16.2) / 15.1 (13.5) / -3.03 (-3.18) | yes / yes / yes |
| tuck 6 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 22 (0 / 0 / 22) | 13.3 (13.3) / 12.6 (12.6) / -0.51 (-0.51) | yes / yes / yes |
| tuck 7 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 0 (0 / 0 / 0) | 14.2 (14.2) / 11.2 (11.2) / -1.75 (-1.75) | yes / yes / yes |
| tuck 8 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 0 (0 / 0 / 0) | 12.8 (12.8) / 9.0 (9.0) / -1.88 (-1.88) | yes / yes / yes |
| tuck 9.5 | 0 / 0 / 0 (0 / 0 / 0) | 0 / 0 / 28 (0 / 0 / 28) | 16.3 (16.3) / 12.0 (12.0) / -1.80 (-1.80) | yes / yes / yes |

## Check 5 (`picture`): the aim for the bench's largest ask at the schedule's rail — arm (today's blend's slip)

| stance, speed | rail, ask | u_a ref, rad | δ ref, rad | u_t ref, N·m | feet's torque / bound | slip β ref, deg (today's) | holds |
| --- | --- | --- | --- | --- | --- | --- | --- |
| tall 6 | 12.0°, 39.2° | 0.063 | 0.063 | -0.0 | 0.34 | -5.21 (-5.21) | yes |
| tall 7 | 12.0°, 48.0° | 0.080 | 0.080 | -0.0 | 0.56 | -4.70 (-4.70) | yes |
| tall 8 | 12.0°, 50.0° | 0.185 | 0.185 | -0.0 | 0.45 | -4.60 (-4.60) | yes |
| tall 9.5 | 12.0°, 50.0° | 0.103 | 0.103 | 0.0 | 1.15 | -4.33 (-4.33) | **no** (feet) |
| Compress 6 | 12.0°, 39.2° | 0.311 | 0.311 | 0.0 | 0.09 | -32.79 (-4.96) | **no** (ankle) |
| Compress 7 | 12.0°, 48.0° | 0.418 | 0.418 | 0.0 | 0.10 | -31.66 (-4.36) | **no** (ankle) |
| Compress 8 | 12.0°, 50.0° | 0.516 | 0.516 | 0.0 | 0.36 | -24.63 (-4.33) | **no** (ankle) |
| Compress 9.5 | 12.0°, 50.0° | 0.033 | 0.033 | 0.0 | 0.66 | -19.87 (-3.79) | yes |
| tuck 6 | 12.0°, 39.2° | -0.007 | -0.007 | 0.0 | 0.32 | -4.71 (-4.71) | yes |
| tuck 7 | 12.0°, 48.0° | -0.044 | -0.044 | 0.0 | 0.52 | -4.05 (-4.05) | yes |
| tuck 8 | 12.0°, 50.0° | 0.066 | 0.066 | 0.0 | 0.42 | -4.07 (-4.07) | yes |
| tuck 9.5 | 12.0°, 50.0° | -0.120 | -0.120 | 0.0 | 0.98 | -3.34 (-3.34) | yes |


3.6q measured the game's board slipping −0.69° toward the steer in Compress in the steer (−0.53° the tuck, −0.67° tall; tS 1.25–2.0, Big seeds 1–3; 3.6q §4), against the aims' slip above.
Beside (deciding nothing): today's own aim at the same rail holds at 10 of 12 points; the arm's aim at rail 0 with the largest ask (a pair the game never reaches: its rail follows the lean asked) holds at 11 of 12.

## The verdict

| stance, speed | 1a | 1b | 2 | 3 lean / heading / wrong way | 4 ankle / twist / feet | 5 | passes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| tall 6 | yes | yes | yes | yes / yes / yes | yes / yes / yes | yes | **yes** |
| tall 7 | yes | yes | yes | yes / yes / yes | yes / yes / yes | yes | **yes** |
| tall 8 | **no** | yes | yes | yes / yes / yes | yes / yes / yes | yes | no |
| tall 9.5 | **no** | yes | yes | yes / yes / yes | yes / yes / yes | **no** | no |
| Compress 6 | yes | **no** | yes | yes / yes / **no** | **no** / **no** / **no** | **no** | no |
| Compress 7 | yes | **no** | yes | yes / yes / **no** | yes / yes / yes | **no** | no |
| Compress 8 | yes | **no** | yes | yes / yes / **no** | yes / yes / yes | **no** | no |
| Compress 9.5 | yes | **no** | yes | yes / yes / yes | yes / yes / yes | yes | no |
| tuck 6 | yes | yes | yes | yes / yes / yes | yes / yes / yes | yes | **yes** |
| tuck 7 | **no** | yes | yes | yes / yes / yes | yes / yes / yes | yes | no |
| tuck 8 | **no** | yes | yes | yes / yes / yes | yes / yes / yes | yes | no |
| tuck 9.5 | **no** | yes | yes | yes / yes / yes | yes / yes / yes | yes | no |

**0 of 4 Compress points pass; the arm fails the gate** (merit -36.000, at Compress 6 feet3). The standing-tall and tuck rows are today's (a control), not judged.

## Reported (amendment 1): check 3's run on Q itself, the schedule's rail, the bench's ask — arm (today's), Compress

| speed | θ(+0.5 s) | ψ(+1.0 s) | least ψ 0–0.5 s | most negative r 0–0.5 s | ψ(+1.5 s) | ankle / twist / feet ticks |
| --- | --- | --- | --- | --- | --- | --- |
| 6 | 21.07 (15.23) | 56.28 (44.48) | -5.19 (-2.96) | -29.8 (-14.5) | 84.70 (119.54) | 30 / 0 / 3 (44 / 143 / 91) |
| 7 | 19.36 (15.41) | 44.92 (35.13) | -4.55 (-2.82) | -25.3 (-13.1) | 85.90 (129.15) | 72 / 39 / 27 (137 / 69 / 40) |
| 8 | 18.95 (15.16) | 35.61 (26.67) | -4.21 (-2.78) | -22.7 (-13.6) | 59.65 (71.31) | 77 / 51 / 29 (179 / 142 / 56) |
| 9.5 | 16.39 (14.74) | 24.95 (21.00) | -2.57 (-2.34) | -13.4 (-12.2) | 50.04 (51.61) | 0 / 0 / 0 (305 / 295 / 111) |

## Reported, deciding nothing: the arm (today's design) closed on other pictures, ζ (max |z|)

| stance, speed | R1 at the 12° cap | 3.6e's fit, rail 0 | 3.6e's fit, the 12° cap |
| --- | --- | --- | --- |
| tall 6 | -0.251 (1.0449) [-0.251] | -1.000 (1.0275) [-1.000] | 0.063 (0.9940) [0.063] |
| tall 7 | -0.175 (1.0316) [-0.175] | -1.000 (1.0204) [-1.000] | -1.000 (1.0007) [-1.000] |
| tall 8 | -0.159 (1.0290) [-0.159] | -1.000 (1.0128) [-1.000] | -1.000 (1.0017) [-1.000] |
| tall 9.5 | 0.143 (0.9787) [0.143] | 0.130 (0.9746) [0.130] | 0.142 (0.9784) [0.142] |
| Compress 6 | -0.222 (1.0422) [-0.207] | -1.000 (1.0255) [-1.000] | 0.022 (0.9949) [-0.088] |
| Compress 7 | -0.095 (1.0182) [-0.023] | -1.000 (1.0098) [-1.000] | 0.013 (0.9983) [-1.000] |
| Compress 8 | 0.043 (0.9923) [0.068] | -1.000 (1.0042) [-1.000] | 0.005 (0.9990) [-1.000] |
| Compress 9.5 | 0.240 (0.9688) [0.182] | 0.262 (0.9876) [0.063] | -0.107 (1.0411) [-0.167] |
| tuck 6 | -0.209 (1.0456) [-0.209] | -1.000 (1.0147) [-1.000] | -0.523 (1.1424) [-0.523] |
| tuck 7 | -0.074 (1.0167) [-0.074] | 0.174 (0.9891) [0.174] | -0.254 (1.0633) [-0.254] |
| tuck 8 | -0.055 (1.0139) [-0.055] | 0.082 (0.9866) [0.082] | -0.134 (1.0337) [-0.134] |
| tuck 9.5 | 0.178 (0.9917) [0.178] | 0.115 (0.9875) [0.115] | 0.107 (0.9871) [0.107] |

*[today's design on the same picture in brackets]*

## The designs at the schedule's 408 knots

0 fail (non-finite, or the LQR loop Φ − ΓK or the filter (I − L Ce) Φe with |z| ≥ 1); the LQR loop's largest |z| 0.9842, the filter's 0.9902.
