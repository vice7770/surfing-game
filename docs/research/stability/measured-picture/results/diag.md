# 3.6m diagnostic: the boards' slow and unstable modes, and the crossings' worst modes (rail 0)

*Continuous open-loop eigenvalues with real part > −0.5 /s of each board (his options, the muscles' lag included); the closed loop (`closedLoop`, 6 ticks) of each design on the other board: its largest-|z| eigenvalue and, for a real one, the three plant states its eigenvector moves most, each in units of his design's own scale (`stateScale`; the ankle's lag 0.09 rad, the twist's 30 N·m).*

| stance, speed | today's board: slow modes, /s | fitted board: slow modes, /s | today's design on the fitted board: worst mode | measured design on today's board: worst mode |
| --- | --- | --- | --- | --- |
| tall 6 | 1.33 ± 1.86i | 1.37 ± 1.43i | z 1.0275 (real, 1.63 /s): φ 0.68, θ 0.58, r 0.30 | |z| 1.0009, 0.27 Hz |
| tall 7 | 0.61 ± 1.41i | 1.13 ± 2.04i | z 1.0204 (real, 1.21 /s): φ 0.69, θ 0.61, r 0.27 | |z| 1.0006, 0.35 Hz |
| tall 8 | 1.25 | 0.48 ± 0.69i | z 1.0128 (real, 0.77 /s): φ 0.71, θ 0.60, θ_t 0.25 | |z| 1.0032, 0.40 Hz |
| tall 9.5 | 0.24 ± 1.99i | 0.22 ± 3.27i | |z| 0.9746, 0.18 Hz | |z| 0.9883, 0.27 Hz |
| Compress 6 | 1.00 ± 2.42i | 1.66, -0.45 ± 2.89i | z 1.0259 (real, 1.53 /s): φ 0.67, θ 0.65, r 0.26 | |z| 1.0042, 0.75 Hz |
| Compress 7 | 0.47 ± 2.48i | 0.67 | z 1.0096 (real, 0.57 /s): θ 0.69, φ 0.64, θ_t 0.24 | |z| 1.0082, 0.55 Hz |
| Compress 8 | 0.24 ± 1.93i | 0.35 | z 1.0027 (real, 0.16 /s): θ 0.66, φ 0.66, θ_t 0.31 | |z| 1.0159, 0.48 Hz |
| Compress 9.5 | -0.01 ± 3.04i | -0.33 ± 2.98i | z 0.9884 (real, -0.70 /s): θ 0.66, φ 0.49, θ_t 0.48 | |z| 0.9941, 0.51 Hz |
| tuck 6 | 0.06 ± 2.65i | 0.15 | z 1.0147 (real, 0.88 /s): θ 0.69, φ 0.61, β 0.28 | |z| 1.0098, 1.12 Hz |
| tuck 7 | -0.24 ± 2.73i | — | |z| 0.9891, 0.10 Hz | |z| 0.9905, 0.47 Hz |
| tuck 8 | -0.13 ± 2.61i | — | |z| 0.9866, 0.14 Hz | |z| 0.9995, 0.31 Hz |
| tuck 9.5 | -0.49 ± 2.79i | — | z 0.9875 (real, -0.76 /s): θ 0.63, θ_t 0.54, φ 0.44 | |z| 0.9852, 0.76 Hz |
