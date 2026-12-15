## P2.0 The residual of the split [M]

- cp rows read: 62792; frozen (light feet): 654.
- largest |xE| (the state's speedAcross less the five parts) over unfrozen steps: 0.00e+00 m/s.
- largest |xV|, |zV| (the projected velocity given to capture, less the parts) over all steps: 0.00e+00, 0.00e+00 m/s.
- largest |w.cSA - cp.xS| over 62138 unfrozen steps (the w row rounds to 5 places): 5.00e-06 m/s.

## P2.1 The falls by phase, both phase rules [M]

| set | drive | rule | phases |
| --- | --- | --- | --- |
| C | `hisway:climb` | with the c.m = 0 guard (phase 1 code) | {'first turn': 1, 'line': 1, 'run-out': 1, 'turn down': 4, 'up turn': 5} |
| C | `hisway:climb` | literal order | {'first turn': 1, 'line': 1, 'turn down': 3, 'up turn': 7} |
| C | `hisway:climb1` | with the c.m = 0 guard (phase 1 code) | {'first turn': 1, 'line': 1, 'turn down': 4, 'up turn': 6} |
| C | `hisway:climb1` | literal order | {'first turn': 1, 'line': 1, 'turn down': 3, 'up turn': 7} |
| T1 | `hisway:left` | with the c.m = 0 guard (phase 1 code) | {'lock': 1} |
| T1 | `hisway:rev` | with the c.m = 0 guard (phase 1 code) | {'after': 1, 'lock': 1} |
| T1 | `hisway:revR` | with the c.m = 0 guard (phase 1 code) | {'after': 1} |
| T2 | `hisway:left` | with the c.m = 0 guard (phase 1 code) | {'after': 8, 'lock': 3} |
| T2 | `hisway:right` | with the c.m = 0 guard (phase 1 code) | {'after': 6, 'lock': 1} |

## P2.2 The split on each balance fall, by period: medians over falls of each part's mean (m/s, + toward the inside of the turn) [M]/[C]

Periods: before the onset; from the onset to fall - 0.5 s; the last 0.5 s. (a') = (a) + (b1).

| set | phase | falls | into / out of the turn | onset bin (median; s before the fall) | yaw rate median deg/s | period | (a) body | (b1) slide | (a') body less board centre | (b2) yaw swing | (b3) roll swing | (b4) pitch swing | cSA |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| C | first turn | 2 | 1 / 1 | 12.0 (0.30) | 26.2 | before (n 2) | -0.355 | +0.242 | -0.113 | +0.023 | +0.004 | -0.000 | -0.086 |
| C | first turn | 2 | 1 / 1 | 12.0 (0.30) | 26.2 | last (n 2) | -0.020 | +0.064 | +0.044 | -0.036 | -0.004 | -0.002 | +0.003 |
| C | line | 2 | 1 / 1 | 11.0 (0.40) | 56.1 | before (n 2) | +0.952 | -0.460 | +0.492 | +0.033 | -0.024 | +0.003 | +0.505 |
| C | line | 2 | 1 / 1 | 11.0 (0.40) | 56.1 | last (n 2) | -0.085 | -0.270 | -0.355 | +0.143 | +0.006 | +0.031 | -0.174 |
| C | run-out | 1 | 1 / 0 | 13.0 (0.20) | 37.8 | before (n 1) | +0.665 | -0.463 | +0.201 | +0.133 | -0.024 | +0.013 | +0.323 |
| C | run-out | 1 | 1 / 0 | 13.0 (0.20) | 37.8 | last (n 1) | +0.129 | -0.126 | +0.003 | +0.161 | -0.014 | +0.072 | +0.223 |
| C | turn down | 8 | 8 / 0 | 13.0 (0.20) | 42.2 | before (n 8) | +0.070 | -0.066 | +0.106 | +0.113 | -0.014 | +0.009 | +0.236 |
| C | turn down | 8 | 8 / 0 | 13.0 (0.20) | 42.2 | mid (n 1) | -0.364 | +0.020 | -0.343 | +0.005 | +0.003 | +0.001 | -0.334 |
| C | turn down | 8 | 8 / 0 | 13.0 (0.20) | 42.2 | last (n 8) | +0.386 | +0.014 | +0.219 | +0.195 | -0.024 | +0.071 | +0.459 |
| C | up turn | 11 | 9 / 2 | 11.0 (0.40) | 29.4 | before (n 11) | +0.417 | -0.273 | +0.183 | +0.062 | -0.012 | +0.003 | +0.250 |
| C | up turn | 11 | 9 / 2 | 11.0 (0.40) | 29.4 | mid (n 4) | +0.539 | -0.574 | +0.017 | +0.109 | -0.003 | +0.003 | +0.103 |
| C | up turn | 11 | 9 / 2 | 11.0 (0.40) | 29.4 | last (n 11) | +0.788 | -0.621 | +0.329 | +0.213 | -0.026 | +0.023 | +0.540 |
| T1 | all | 4 | 2 / 2 | 12.5 (0.25) | 24.6 | before (n 4) | -0.214 | +0.203 | +0.004 | +0.018 | +0.001 | -0.000 | +0.020 |
| T1 | all | 4 | 2 / 2 | 12.5 (0.25) | 24.6 | last (n 4) | -0.471 | +0.477 | -0.056 | -0.031 | +0.007 | -0.002 | -0.082 |
| T2 | all | 18 | 16 / 2 | 9.5 (0.55) | 32.5 | before (n 18) | +0.301 | -0.186 | +0.076 | +0.056 | -0.007 | +0.001 | +0.158 |
| T2 | all | 18 | 16 / 2 | 9.5 (0.55) | 32.5 | mid (n 9) | +0.444 | -0.495 | +0.099 | +0.120 | -0.006 | +0.004 | +0.214 |
| T2 | all | 18 | 16 / 2 | 9.5 (0.55) | 32.5 | last (n 18) | +0.396 | -0.120 | +0.410 | +0.112 | -0.024 | +0.005 | +0.505 |

## P2.3 What grows outward: medians over falls of the growth Δ(σ·part) across each period (m/s, + outward), and the part that dominates [M]/[C]

| set | phase | period | n | Δ (a) body | Δ (b1) slide | Δ (a') body less board centre | Δ (b2) yaw swing | Δ (b3) roll swing | Δ (b4) pitch swing | Δ cSA | dominant of (a'), yaw, roll, pitch (count) | dominant of the five (count) | median share of the dominant |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| C | first turn | before | 2 | -0.134 | -0.203 | -0.337 | +0.223 | -0.035 | +0.005 | -0.145 | (a') body less board centre 1, (b2) yaw swing 1 | (a) body 2 | 1.00 |
| C | first turn | last | 2 | +0.716 | -0.051 | +0.666 | +0.054 | -0.002 | +0.001 | +0.718 | (a') body less board centre 2 | (a) body 1, (b1) slide 1 | 0.95 |
| C | first turn | all | 2 | +0.616 | +0.648 | +1.263 | -0.159 | -0.014 | +0.000 | +1.091 | (a') body less board centre 2 | (a) body 1, (b1) slide 1 | 1.15 |
| C | line | before | 2 | +1.597 | -0.924 | +0.673 | +0.116 | -0.075 | +0.001 | +0.716 | (a') body less board centre 1, (b2) yaw swing 1 | (a) body 1, (b1) slide 1 | 1.67 |
| C | line | last | 2 | +0.049 | +0.522 | +0.571 | +0.113 | -0.022 | +0.042 | +0.704 | (a') body less board centre 2 | (a) body 1, (b1) slide 1 | 0.81 |
| C | line | all | 2 | +1.369 | +0.368 | +1.737 | +0.032 | -0.075 | +0.046 | +1.740 | (a') body less board centre 1, (b2) yaw swing 1 | (a) body 1, (b2) yaw swing 1 | 0.88 |
| C | run-out | before | 1 | +0.591 | -0.870 | -0.278 | +0.248 | -0.075 | +0.052 | -0.054 | (a') body less board centre 1 | (b1) slide 1 | 5.17 |
| C | run-out | last | 1 | -0.727 | +1.816 | +1.088 | -0.320 | +0.024 | +0.079 | +0.872 | (a') body less board centre 1 | (b1) slide 1 | 1.25 |
| C | run-out | all | 1 | -0.588 | +1.265 | +0.677 | -0.010 | +0.017 | +0.108 | +0.792 | (a') body less board centre 1 | (b1) slide 1 | 0.85 |
| C | turn down | before | 8 | +0.400 | -0.276 | +0.024 | +0.066 | -0.039 | +0.014 | +0.201 | (a') body less board centre 5, (b2) yaw swing 3 | (a) body 4, (b1) slide 4 | 1.22 |
| C | turn down | mid | 1 | -0.000 | -0.000 | -0.000 | -0.000 | -0.000 | -0.000 | -0.000 | (a') body less board centre 1 | (a) body 1 | - |
| C | turn down | last | 8 | -0.646 | +1.018 | +0.356 | -0.086 | -0.010 | +0.135 | +0.435 | (a') body less board centre 8 | (b1) slide 6, (a) body 2 | 0.97 |
| C | turn down | all | 8 | -0.124 | +0.501 | +0.730 | +0.023 | -0.037 | +0.154 | +0.732 | (a') body less board centre 8 | (b1) slide 5, (a) body 3 | 0.89 |
| C | up turn | before | 11 | +0.728 | -0.295 | +0.109 | +0.105 | -0.012 | +0.009 | +0.211 | (a') body less board centre 7, (b2) yaw swing 4 | (a) body 10, (b1) slide 1 | 0.76 |
| C | up turn | mid | 4 | +0.125 | +0.097 | +0.184 | -0.067 | -0.009 | -0.001 | +0.113 | (a') body less board centre 3, (b2) yaw swing 1 | (a) body 3, (b1) slide 1 | 1.45 |
| C | up turn | last | 11 | +0.377 | +0.172 | +0.348 | +0.055 | +0.007 | +0.023 | +0.470 | (a') body less board centre 9, (b2) yaw swing 2 | (a) body 7, (b1) slide 3, (b2) yaw swing 1 | 0.78 |
| C | up turn | all | 11 | +0.791 | -0.093 | +0.711 | +0.118 | -0.015 | +0.040 | +0.962 | (a') body less board centre 11 | (a) body 11 | 0.75 |
| T1 | all | before | 4 | +0.767 | +0.364 | +0.773 | +0.146 | -0.040 | -0.000 | +0.895 | (a') body less board centre 3, (b2) yaw swing 1 | (b1) slide 3, (a) body 1 | 1.09 |
| T1 | all | last | 4 | -0.048 | +0.822 | +0.774 | +0.104 | +0.012 | +0.009 | +0.736 | (a') body less board centre 4 | (a) body 2, (b1) slide 2 | 1.13 |
| T1 | all | all | 4 | +0.198 | +0.941 | +1.282 | +0.173 | -0.025 | +0.009 | +1.315 | (a') body less board centre 4 | (b1) slide 2, (a) body 2 | 0.90 |
| T2 | all | before | 18 | +0.075 | -0.146 | -0.116 | +0.106 | -0.003 | +0.004 | -0.068 | (a') body less board centre 14, (b2) yaw swing 4 | (a) body 11, (b1) slide 7 | 1.19 |
| T2 | all | mid | 9 | +0.000 | +0.000 | +0.051 | +0.000 | -0.000 | +0.000 | +0.081 | (a') body less board centre 9 | (a) body 6, (b1) slide 3 | 1.12 |
| T2 | all | last | 18 | +0.655 | +0.632 | +1.252 | -0.004 | -0.052 | +0.005 | +1.169 | (a') body less board centre 18 | (a) body 10, (b1) slide 8 | 1.04 |
| T2 | all | all | 18 | +0.585 | +0.756 | +1.115 | -0.020 | -0.057 | +0.010 | +1.144 | (a') body less board centre 18 | (b1) slide 12, (a) body 6 | 1.03 |

## P2.4 From when: the first bin (0.1 s, from fall - 1.5 s) from which each part, σ-signed, exceeds the sum of the others to the fall; count of falls where it does at all, median bin [M]

| set | phase | falls | (a') body less board centre | (b2) yaw swing | (b3) roll swing | (b4) pitch swing |
| --- | --- | --- | --- | --- | --- | --- |
| C | first turn | 2 | 2; bin 13 | 0 | 0 | 0 |
| C | line | 2 | 2; bin 14 | 0 | 0 | 0 |
| C | run-out | 1 | 1; bin 14 | 0 | 0 | 0 |
| C | turn down | 8 | 8; bin 14 | 0 | 0 | 0 |
| C | up turn | 11 | 11; bin 12 | 0 | 0 | 0 |
| T1 | all | 4 | 4; bin 12 | 0 | 0 | 0 |
| T2 | all | 18 | 18; bin 11 | 0 | 0 | 0 |

## P2.5 The control: falling against surviving turns by time since the turn began, bin medians of τ·part (m/s, + inside), n [M]

| set | phase | kind | n | bin | t s | yaw rate deg/s | (a) body | (b1) slide | (a') body less board centre | (b2) yaw swing | (b3) roll swing | (b4) pitch swing | cSA |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| C | turn down | control | 6 | 0 | 0.0 | +23.2 | +0.480 | -0.292 | +0.211 | +0.088 | -0.019 | +0.001 | +0.282 |
| C | turn down | control | 3 | 2 | 0.2 | +21.5 | +0.934 | -0.466 | +0.348 | +0.082 | -0.004 | +0.001 | +0.329 |
| C | turn down | falling | 8 | 0 | 0.0 | +27.1 | +0.126 | -0.209 | +0.663 | +0.096 | -0.036 | +0.117 | +0.878 |
| C | up turn | control | 30 | 0 | 0.0 | +8.3 | +0.162 | +0.135 | +0.229 | +0.032 | -0.009 | +0.001 | +0.259 |
| C | up turn | control | 30 | 2 | 0.2 | +13.6 | +0.091 | +0.107 | +0.152 | +0.052 | -0.009 | +0.001 | +0.225 |
| C | up turn | control | 28 | 4 | 0.4 | +14.9 | +0.105 | -0.008 | +0.111 | +0.057 | -0.005 | +0.001 | +0.158 |
| C | up turn | control | 26 | 6 | 0.6 | +15.4 | +0.200 | -0.143 | +0.107 | +0.059 | -0.008 | +0.000 | +0.172 |
| C | up turn | control | 25 | 8 | 0.8 | +21.0 | +0.305 | -0.161 | +0.144 | +0.080 | -0.010 | +0.001 | +0.214 |
| C | up turn | control | 23 | 10 | 1.0 | +28.9 | +0.419 | -0.264 | +0.036 | +0.110 | -0.009 | +0.002 | +0.146 |
| C | up turn | control | 20 | 12 | 1.2 | +27.7 | +0.292 | -0.327 | -0.045 | +0.105 | -0.003 | +0.002 | +0.068 |
| C | up turn | control | 17 | 14 | 1.4 | +26.3 | +0.400 | -0.440 | -0.041 | +0.100 | -0.003 | +0.002 | +0.082 |
| C | up turn | falling | 11 | 0 | 0.0 | +9.7 | -0.044 | +0.206 | +0.150 | +0.037 | -0.011 | +0.002 | +0.246 |
| C | up turn | falling | 10 | 2 | 0.2 | +9.1 | -0.136 | +0.229 | +0.050 | +0.035 | +0.001 | +0.000 | +0.055 |
| C | up turn | falling | 9 | 4 | 0.4 | +9.8 | +0.139 | +0.091 | +0.068 | +0.037 | -0.000 | +0.000 | +0.107 |
| C | up turn | falling | 9 | 6 | 0.6 | +13.3 | +0.130 | -0.065 | -0.051 | +0.050 | +0.002 | +0.000 | -0.026 |
| C | up turn | falling | 9 | 8 | 0.8 | +6.7 | +0.393 | -0.100 | +0.284 | +0.025 | -0.011 | -0.000 | +0.293 |
| C | up turn | falling | 9 | 10 | 1.0 | +21.3 | +0.488 | -0.212 | +0.147 | +0.081 | -0.004 | +0.002 | +0.197 |
| C | up turn | falling | 7 | 12 | 1.2 | +16.3 | +0.415 | -0.471 | +0.181 | +0.062 | -0.009 | +0.000 | +0.237 |
| C | up turn | falling | 7 | 14 | 1.4 | +18.0 | +0.783 | -0.564 | +0.439 | +0.068 | -0.028 | +0.001 | +0.452 |
| T1 | lock | control | 86 | 0 | 0.0 | -2.5 | +0.013 | +0.027 | +0.035 | -0.009 | +0.001 | -0.000 | +0.029 |
| T1 | lock | control | 86 | 2 | 0.2 | -5.4 | +0.317 | +0.013 | +0.323 | -0.021 | -0.012 | +0.000 | +0.295 |
| T1 | lock | control | 86 | 4 | 0.4 | +1.3 | +0.265 | +0.069 | +0.315 | +0.005 | -0.008 | +0.001 | +0.306 |
| T1 | lock | control | 86 | 6 | 0.6 | +16.0 | +0.361 | -0.010 | +0.338 | +0.061 | -0.022 | +0.001 | +0.377 |
| T1 | lock | control | 85 | 8 | 0.8 | +16.5 | +0.022 | +0.120 | +0.113 | +0.063 | -0.002 | +0.001 | +0.169 |
| T1 | lock | control | 85 | 10 | 1.0 | +21.5 | +0.176 | -0.072 | +0.063 | +0.082 | -0.013 | +0.000 | +0.148 |
| T1 | lock | control | 85 | 12 | 1.2 | +33.0 | -0.501 | -0.122 | -0.571 | +0.125 | +0.024 | +0.001 | -0.442 |
| T1 | lock | control | 85 | 14 | 1.4 | +6.5 | -0.521 | -0.026 | -0.526 | +0.025 | +0.020 | +0.000 | -0.443 |
| T1 | lock | control | 83 | 16 | 1.6 | -11.1 | -0.392 | +0.068 | -0.361 | -0.042 | +0.017 | -0.000 | -0.356 |
| T1 | lock | control | 82 | 18 | 1.8 | -2.8 | -0.105 | -0.042 | -0.167 | -0.011 | +0.002 | -0.000 | -0.178 |
| T1 | lock | falling | 4 | 0 | 0.0 | +3.6 | +0.151 | -0.099 | +0.051 | +0.014 | -0.001 | -0.000 | +0.057 |
| T1 | lock | falling | 4 | 2 | 0.2 | -3.5 | +0.098 | +0.059 | +0.213 | -0.013 | -0.001 | -0.001 | +0.189 |
| T1 | lock | falling | 4 | 4 | 0.4 | +9.6 | +0.093 | +0.001 | +0.101 | +0.037 | -0.002 | -0.000 | +0.134 |
| T1 | lock | falling | 4 | 6 | 0.6 | +8.1 | +0.073 | +0.130 | +0.226 | +0.031 | -0.024 | +0.001 | +0.232 |
| T1 | lock | falling | 4 | 8 | 0.8 | +7.4 | -0.798 | +0.443 | -0.355 | +0.028 | +0.046 | -0.005 | -0.286 |
| T1 | lock | falling | 4 | 10 | 1.0 | +48.6 | +0.181 | +0.106 | +0.287 | +0.185 | -0.029 | +0.002 | +0.442 |
| T1 | lock | falling | 4 | 12 | 1.2 | -51.8 | -0.184 | +1.448 | +1.169 | -0.195 | -0.062 | -0.001 | +0.930 |
| T1 | lock | falling | 3 | 14 | 1.4 | +127.8 | -1.580 | +0.345 | -1.682 | +0.486 | +0.090 | +0.006 | -1.479 |
| T2 | lock | control | 27 | 0 | 0.0 | -2.3 | -0.027 | +0.055 | +0.029 | -0.009 | +0.001 | -0.000 | +0.022 |
| T2 | lock | control | 27 | 2 | 0.2 | -6.3 | +0.305 | +0.039 | +0.323 | -0.024 | -0.012 | +0.000 | +0.298 |
| T2 | lock | control | 27 | 4 | 0.4 | +1.8 | +0.282 | +0.029 | +0.314 | +0.007 | -0.008 | +0.001 | +0.307 |
| T2 | lock | control | 27 | 6 | 0.6 | +16.0 | +0.403 | -0.063 | +0.359 | +0.061 | -0.022 | +0.001 | +0.389 |
| T2 | lock | control | 27 | 8 | 0.8 | +16.5 | +0.093 | +0.061 | +0.123 | +0.063 | -0.001 | +0.001 | +0.171 |
| T2 | lock | control | 26 | 10 | 1.0 | +18.3 | +0.195 | -0.062 | +0.131 | +0.070 | -0.013 | +0.000 | +0.198 |
| T2 | lock | control | 25 | 12 | 1.2 | +24.0 | +0.032 | -0.065 | +0.015 | +0.091 | -0.002 | +0.001 | +0.091 |
| T2 | lock | control | 25 | 14 | 1.4 | +22.9 | +0.222 | -0.169 | +0.060 | +0.087 | -0.007 | +0.001 | +0.139 |
| T2 | lock | control | 25 | 16 | 1.6 | +26.6 | +0.220 | -0.167 | +0.058 | +0.101 | -0.008 | +0.002 | +0.122 |
| T2 | lock | control | 22 | 18 | 1.8 | +29.4 | +0.285 | -0.293 | +0.031 | +0.112 | -0.011 | +0.002 | +0.114 |
| T2 | lock | falling | 18 | 0 | 0.0 | -0.9 | +0.102 | -0.056 | +0.051 | -0.003 | +0.000 | -0.000 | +0.040 |
| T2 | lock | falling | 18 | 2 | 0.2 | -3.1 | +0.256 | -0.012 | +0.295 | -0.012 | -0.012 | +0.000 | +0.272 |
| T2 | lock | falling | 18 | 4 | 0.4 | +1.9 | +0.151 | +0.053 | +0.295 | +0.007 | -0.006 | +0.001 | +0.295 |
| T2 | lock | falling | 18 | 6 | 0.6 | +15.0 | +0.305 | +0.098 | +0.269 | +0.057 | -0.022 | +0.001 | +0.318 |
| T2 | lock | falling | 18 | 8 | 0.8 | +14.7 | -0.017 | +0.127 | +0.053 | +0.056 | -0.003 | +0.001 | +0.144 |
| T2 | lock | falling | 18 | 10 | 1.0 | +17.2 | +0.199 | +0.049 | +0.152 | +0.065 | -0.011 | +0.000 | +0.205 |
| T2 | lock | falling | 18 | 12 | 1.2 | +16.8 | +0.082 | -0.012 | +0.010 | +0.064 | +0.003 | +0.001 | +0.083 |
| T2 | lock | falling | 15 | 14 | 1.4 | +16.2 | +0.183 | -0.071 | +0.116 | +0.062 | -0.007 | +0.001 | +0.166 |
| T2 | lock | falling | 14 | 16 | 1.6 | +22.6 | +0.315 | -0.197 | +0.102 | +0.086 | -0.012 | +0.001 | +0.208 |
| T2 | lock | falling | 13 | 18 | 1.8 | +35.3 | +0.464 | -0.250 | +0.186 | +0.134 | -0.017 | +0.004 | +0.273 |
