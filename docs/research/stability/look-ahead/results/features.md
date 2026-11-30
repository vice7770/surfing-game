# 3.7a amendment 1: the `ahead` rows of the 36 no-plan rides (no outcome, no chooser)

- `ahead` rows: 36 of 36
- on the `sense` row's tick: 36 of 36; tS of the tick: [1.0, 1.0167]
- this round's `sense` rows equal to 3.6y's matrix `sense` rows (every field): 36 of 36
- the stick's sign on the tick: +1 on the left turns and -1 on the right: 36 of 36

| feature | min | max | sd (population) | equal on all 36 | the two sides of a wave differ on |
| --- | --- | --- | --- | --- | --- |
| `aH1` | -0.33599 | -0.096021 | 0.059729 | no | 0 of 18 waves |
| `aH2` | -0.63466 | -0.32433 | 0.092182 | no | 0 of 18 waves |
| `aH3` | -0.90585 | -0.44573 | 0.12764 | no | 0 of 18 waves |
| `aH4` | -1.1285 | -0.49609 | 0.18054 | no | 0 of 18 waves |
| `aS1` | -0.32324 | -0.16636 | 0.046055 | no | 0 of 18 waves |
| `aS2` | -0.29752 | -0.11453 | 0.053476 | no | 0 of 18 waves |
| `aS3` | -0.33118 | -0.067843 | 0.070634 | no | 0 of 18 waves |
| `aS4` | -0.33483 | -0.0058499 | 0.080451 | no | 0 of 18 waves |
| `tH2` | -0.47679 | -0.13432 | 0.07886 | no | 18 of 18 waves |
| `tH4` | -0.8982 | -0.42357 | 0.1297 | no | 18 of 18 waves |
| `tS2` | -0.2304 | -0.10266 | 0.03417 | no | 18 of 18 waves |
| `tS4` | -0.26135 | -0.048812 | 0.049432 | no | 18 of 18 waves |
| `sAlong` | -0.34786 | -0.026209 | 0.079129 | no | 0 of 18 waves |
| `sAcross` | -0.036112 | 0.036112 | 0.018575 | no | 18 of 18 waves |
| `hLow` | 0.5208 | 1.293 | 0.24235 | no | 0 of 18 waves |

- the samples' regimes: {'bore': 86, 'profile': 166}; breaking > 0 on 129 of 252
- the board's height above eta(p), m: -0.0648 to 0.0186
FEATURES_AHEAD = ["aH1", "aH2", "aH3", "aH4", "aS1", "aS2", "aS3", "aS4", "tH2", "tH4", "tS2", "tS4", "sAlong", "sAcross", "hLow"]
