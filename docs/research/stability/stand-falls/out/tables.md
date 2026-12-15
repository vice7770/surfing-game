## Counts by script

| script | stood | falls < 2 s | lasting | rides without a stand |
| --- | --- | --- | --- | --- |
| `hisway` | 109 | 22 | 87 | 181 |
| `compress:straight` | 109 | 23 | 86 | 181 |
| `none:straight` | 109 | 22 | 87 | 181 |

## Classes (twin test), falls before tS 2.0 and lasting stands

| script | group | threshold | W | B | D | X | W share | B share |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `hisway` | falls | 3.0 | 13 | 3 | 1 | 5 | 0.59 | 0.14 |
| `hisway` | falls | 3.6 | 16 | 0 | 1 | 5 | 0.73 | 0.00 |
| `hisway` | falls | 4.2 | 16 | 0 | 1 | 5 | 0.73 | 0.00 |
| `hisway` | lasting | 3.0 | 0 | 84 | 0 | 3 | 0.00 | 0.97 |
| `hisway` | lasting | 3.6 | 4 | 80 | 0 | 3 | 0.05 | 0.92 |
| `hisway` | lasting | 4.2 | 7 | 74 | 3 | 3 | 0.08 | 0.85 |
| `compress:straight` | falls | 3.0 | 13 | 4 | 1 | 5 | 0.57 | 0.17 |
| `compress:straight` | falls | 3.6 | 17 | 0 | 1 | 5 | 0.74 | 0.00 |
| `compress:straight` | falls | 4.2 | 17 | 0 | 1 | 5 | 0.74 | 0.00 |
| `compress:straight` | lasting | 3.0 | 0 | 83 | 0 | 3 | 0.00 | 0.97 |
| `compress:straight` | lasting | 3.6 | 3 | 80 | 0 | 3 | 0.03 | 0.93 |
| `compress:straight` | lasting | 4.2 | 6 | 74 | 3 | 3 | 0.07 | 0.86 |
| `none:straight` | falls | 3.0 | 13 | 3 | 1 | 5 | 0.59 | 0.14 |
| `none:straight` | falls | 3.6 | 15 | 1 | 1 | 5 | 0.68 | 0.05 |
| `none:straight` | falls | 4.2 | 15 | 1 | 1 | 5 | 0.68 | 0.05 |
| `none:straight` | lasting | 3.0 | 0 | 84 | 0 | 3 | 0.00 | 0.97 |
| `none:straight` | lasting | 3.6 | 5 | 79 | 0 | 3 | 0.06 | 0.91 |
| `none:straight` | lasting | 4.2 | 8 | 73 | 3 | 3 | 0.09 | 0.84 |

## The reading (§4.4, `hisway`)

- threshold 3.0 m/s: W 13, B 3, D 1, X 5 of 22; W share 0.59, B share 0.14: **both**
- threshold 3.6 m/s: W 16, B 0, D 1, X 5 of 22; W share 0.73, B share 0.00: **mostly the catch**
- threshold 4.2 m/s: W 16, B 0, D 1, X 5 of 22; W share 0.73, B share 0.00: **mostly the catch**

## Twin coverage

- `hisway`: falls whose twin has a row on every step from the stand to +1.0 s: 16 of 22
- `compress:straight`: falls whose twin has a row on every step from the stand to +1.0 s: 17 of 23
- `none:straight`: falls whose twin has a row on every step from the stand to +1.0 s: 16 of 22

## The X stands: the twin's last row

- `compress:straight` s2w5 (lasting): last twin row {'t': 19.0167, 'ph': 'prone', 'at': 1, 'vW': 6.923, 'fv': 1, 'aoc': 3.882, 'arr': None, 'pass': None, 'dt': 0.31670000000000087}
- `compress:straight` s2w11 (fall): last twin row {'t': 19, 'ph': 'prone', 'at': 1, 'vW': 3.381, 'fv': 1, 'aoc': 3.638, 'arr': 8.2167, 'pass': None, 'dt': 0.28330000000000055}
- `compress:straight` s5w5 (fall): last twin row {'t': 16.2667, 'ph': 'fallen', 'at': 0, 'vW': 1.686, 'fv': 1, 'aoc': 5.839, 'arr': None, 'pass': None, 'dt': -0.7666000000000004}
- `compress:straight` s6w9 (fall): last twin row {'t': 9.9333, 'ph': 'prone', 'at': 1, 'vW': 1.549, 'fv': 1, 'aoc': -2.256, 'arr': 8.9333, 'pass': 8.9333, 'dt': 0.41659999999999897}
- `compress:straight` s8w4 (lasting): last twin row {'t': 17.55, 'ph': 'fallen', 'at': 0, 'vW': 4.151, 'fv': 1, 'aoc': 4.873, 'arr': None, 'pass': None, 'dt': 0.48329999999999984}
- `compress:straight` s9w10 (lasting): last twin row {'t': 19, 'ph': 'prone', 'at': 1, 'vW': 7.14, 'fv': 1, 'aoc': 4.464, 'arr': None, 'pass': None, 'dt': 0.3500000000000014}
- `compress:straight` s13w7 (fall): last twin row {'t': 7.5667, 'ph': 'fallen', 'at': 0, 'vW': 1.292, 'fv': 1, 'aoc': 2.552, 'arr': None, 'pass': None, 'dt': 0.25}
- `compress:straight` s17w7 (fall): last twin row {'t': 11.0667, 'ph': 'fallen', 'at': 0, 'vW': 1.542, 'fv': 1, 'aoc': 1.688, 'arr': None, 'pass': None, 'dt': 0.08340000000000103}
- `hisway` s2w5 (lasting): last twin row {'t': 19.0167, 'ph': 'prone', 'at': 1, 'vW': 6.923, 'fv': 1, 'aoc': 3.882, 'arr': None, 'pass': None, 'dt': 0.31670000000000087}
- `hisway` s2w11 (fall): last twin row {'t': 19, 'ph': 'prone', 'at': 1, 'vW': 3.381, 'fv': 1, 'aoc': 3.638, 'arr': 8.2167, 'pass': None, 'dt': 0.28330000000000055}
- `hisway` s5w5 (fall): last twin row {'t': 16.2667, 'ph': 'fallen', 'at': 0, 'vW': 1.686, 'fv': 1, 'aoc': 5.839, 'arr': None, 'pass': None, 'dt': -0.7666000000000004}
- `hisway` s6w9 (fall): last twin row {'t': 9.9333, 'ph': 'prone', 'at': 1, 'vW': 1.549, 'fv': 1, 'aoc': -2.256, 'arr': 8.9333, 'pass': 8.9333, 'dt': 0.41659999999999897}
- `hisway` s8w4 (lasting): last twin row {'t': 17.55, 'ph': 'fallen', 'at': 0, 'vW': 4.151, 'fv': 1, 'aoc': 4.873, 'arr': None, 'pass': None, 'dt': 0.48329999999999984}
- `hisway` s9w10 (lasting): last twin row {'t': 19, 'ph': 'prone', 'at': 1, 'vW': 7.14, 'fv': 1, 'aoc': 4.464, 'arr': None, 'pass': None, 'dt': 0.3500000000000014}
- `hisway` s13w7 (fall): last twin row {'t': 7.5667, 'ph': 'fallen', 'at': 0, 'vW': 1.292, 'fv': 1, 'aoc': 2.552, 'arr': None, 'pass': None, 'dt': 0.25}
- `hisway` s17w7 (fall): last twin row {'t': 11.0667, 'ph': 'fallen', 'at': 0, 'vW': 1.542, 'fv': 1, 'aoc': 1.688, 'arr': None, 'pass': None, 'dt': 0.08340000000000103}
- `none:straight` s2w5 (lasting): last twin row {'t': 19.0167, 'ph': 'prone', 'at': 1, 'vW': 6.923, 'fv': 1, 'aoc': 3.882, 'arr': None, 'pass': None, 'dt': 0.31670000000000087}
- `none:straight` s2w11 (fall): last twin row {'t': 19, 'ph': 'prone', 'at': 1, 'vW': 3.381, 'fv': 1, 'aoc': 3.638, 'arr': 8.2167, 'pass': None, 'dt': 0.28330000000000055}
- `none:straight` s5w5 (fall): last twin row {'t': 16.2667, 'ph': 'fallen', 'at': 0, 'vW': 1.686, 'fv': 1, 'aoc': 5.839, 'arr': None, 'pass': None, 'dt': -0.7666000000000004}
- `none:straight` s6w9 (fall): last twin row {'t': 9.9333, 'ph': 'prone', 'at': 1, 'vW': 1.549, 'fv': 1, 'aoc': -2.256, 'arr': 8.9333, 'pass': 8.9333, 'dt': 0.41659999999999897}
- `none:straight` s8w4 (lasting): last twin row {'t': 17.55, 'ph': 'fallen', 'at': 0, 'vW': 4.151, 'fv': 1, 'aoc': 4.873, 'arr': None, 'pass': None, 'dt': 0.48329999999999984}
- `none:straight` s9w10 (lasting): last twin row {'t': 19, 'ph': 'prone', 'at': 1, 'vW': 7.14, 'fv': 1, 'aoc': 4.464, 'arr': None, 'pass': None, 'dt': 0.3500000000000014}
- `none:straight` s13w7 (fall): last twin row {'t': 7.5667, 'ph': 'fallen', 'at': 0, 'vW': 1.292, 'fv': 1, 'aoc': 2.552, 'arr': None, 'pass': None, 'dt': 0.25}
- `none:straight` s17w7 (fall): last twin row {'t': 11.0667, 'ph': 'fallen', 'at': 0, 'vW': 1.542, 'fv': 1, 'aoc': 1.688, 'arr': None, 'pass': None, 'dt': 0.08340000000000103}

## Every fall before tS 2.0 (`hisway`, then the others)

| script | seed/wave | vW stand | aoc stand | fall tS | test | lim | side | roll | nose up (deg) | rail at fall | twin vW 0 / 0.7 / 1.0 | twin aoc 0 / 0.7 | twin passed at 0.7 | twin min 0–0.7 | class 3.0/3.6/4.2 | B first | W sub | tail stand | refusal |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `hisway` | s1w8 | 3.881 | 1.135 | 1.4667 | capture | margin | left | in | 11.8 | 70.824 | 3.58 / 3.09 / 2.80 | 1.2 / 0.6 | no | 3.094 | B/W/W | roll | other | 0.1428 | None |
| `hisway` | s1w13 | 3.977 | 1.571 | 1.8167 | capture | margin | left | in | 6.9 | 78.921 | 3.73 / 3.49 / 3.38 | 1.6 / 1.4 | no | 3.494 | B/W/W | roll | other | 0.1415 | None |
| `hisway` | s2w11 | 3.72 | 3.668 | 0.3833 | capture | margin | tail | in | 24.9 | 10.685 | 2.71 / – / – | 3.4 / – | – | 2.715 | X/X/X | pitch | L | -0.0311 | sinking |
| `hisway` | s3w12 | 4.617 | 3.944 | 0.45 | capture | margin | nose | out | -6.3 | 6.193 | 3.86 / 5.16 / 1.93 | 3.4 / 3.9 | no | 2.145 | D/D/D | legs | N | 0.0266 | sinking |
| `hisway` | s5w4 | 4.594 | 2.466 | 1.5167 | capture | margin | nose | in | -10.8 | -29.956 | 4.28 / 0.49 / 0.52 | 2.4 / 2.4 | no | 0.396 | W/W/W | roll | N | -0.0196 | sinking |
| `hisway` | s5w5 | 2.457 | 6.485 | 0.7833 | capture | margin | left | in | 24.2 | 58.595 | – / – / – | – / – | – | None | X/X/X | roll | L | 0.1231 | strained |
| `hisway` | s5w6 | 1.419 | 2.779 | 1.1 | capture | margin | left | in | 12.5 | 105.112 | 1.39 / 1.69 / 1.67 | 2.6 / 2.7 | no | 1.298 | W/W/W | pitch | T | 0.1714 | sinking |
| `hisway` | s6w4 | 3.02 | 3.412 | 1.4167 | posture | posture | right | out | -1.9 | -83.169 | 2.26 / 1.27 / 0.66 | 3.2 / 3.2 | no | 1.178 | W/W/W | roll | L | 0.0713 | sinking |
| `hisway` | s6w9 | 2.083 | -2.289 | 0.2333 | capture | margin | right | out | 2.6 | -21.474 | 2.37 / – / – | -1.9 / – | – | 1.549 | X/X/X | roll | other | 0.4935 | feet under water |
| `hisway` | s6w10 | 4.728 | 3.579 | 0.6833 | capture | margin | nose | in | -7.0 | 1.586 | 4.10 / 2.13 / 1.52 | 3.2 / 3.6 | no | 2.132 | W/W/W | legs | N | -0.004 | sinking |
| `hisway` | s7w4 | 4.942 | 6.162 | 0.9333 | posture | margin | left | in | 23.2 | 86.783 | 4.19 / 3.37 / 2.96 | 5.8 / 4.9 | no | 3.373 | B/W/W | pitch | T | 0.4014 | feet under water |
| `hisway` | s9w3 | 3.473 | 0.599 | 1.3167 | posture | posture | tail | out | 29.7 | 86.169 | 3.16 / 2.44 / 2.10 | 0.7 / -0.0 | yes | 2.438 | W/W/W | pitch | other | 0.1782 | None |
| `hisway` | s11w7 | 2.634 | 3.346 | 0.9667 | capture | margin | left | out | 11.3 | 88.068 | 2.03 / 1.33 / – | 3.0 / 3.3 | no | 1.302 | W/W/W | pitch | L | 0.0791 | sinking |
| `hisway` | s11w14 | 3.597 | 1.05 | 1.0167 | capture | margin | left | out | 22.0 | 59.659 | 3.26 / 2.77 / 2.45 | 1.2 / 0.5 | no | 2.77 | W/W/W | pitch | T | 0.204 | feet under water |
| `hisway` | s13w7 | 0.435 | 2.419 | 1.2167 | posture | posture | right | out | 9.5 | -87.845 | 0.60 / – / – | 2.5 / – | – | 0.581 | X/X/X | roll | T | 0.1632 | sinking |
| `hisway` | s13w9 | 4.232 | 3.345 | 1.3667 | posture | margin | right | out | 25.0 | -75.791 | 3.54 / 2.60 / 2.34 | 3.4 / -3.1 | yes | 2.596 | W/W/W | pitch | other | 0.2034 | feet under water |
| `hisway` | s13w11 | 4.932 | 3.607 | 0.7333 | capture | margin | nose | in | -7.5 | 0.235 | 4.55 / 2.54 / 1.82 | 3.3 / 3.9 | no | 2.54 | W/W/W | legs | N | -0.0032 | sinking |
| `hisway` | s14w2 | 3.908 | 1.03 | 1.6 | posture | posture | tail | out | 28.1 | -84.365 | 3.53 / 2.94 / 2.67 | 1.1 / 0.4 | no | 2.938 | W/W/W | pitch | other | 0.1719 | None |
| `hisway` | s15w7 | 3.75 | 0.93 | 1.6833 | posture | margin | right | out | 31.9 | -71.325 | 3.43 / 2.87 / 2.61 | 1.1 / 0.4 | no | 2.867 | W/W/W | pitch | other | 0.1634 | None |
| `hisway` | s16w2 | 3.607 | 0.668 | 1.65 | posture | posture | left | out | 34.7 | 63.17 | 3.28 / 2.61 / 2.24 | 0.8 / 0.2 | no | 2.61 | W/W/W | pitch | other | 0.1886 | feet under water |
| `hisway` | s17w7 | 0.178 | 1.743 | 0.9167 | capture | margin | right | in | 26.0 | -57.063 | 1.67 / – / – | 1.7 / – | – | 1.509 | X/X/X | pitch | T | 0.3243 | sinking |
| `hisway` | s18w17 | 3.736 | 0.847 | 1.3667 | posture | posture | right | out | 25.8 | -78.959 | 3.33 / 2.43 / 2.16 | 0.9 / -0.2 | yes | 2.429 | W/W/W | pitch | other | 0.1946 | feet under water |
| `compress:straight` | s1w8 | 3.881 | 1.135 | 1.4167 | capture | margin | left | in | 17.1 | 71.033 | 3.58 / 3.09 / 2.80 | 1.2 / 0.6 | no | 3.094 | B/W/W | roll | other | 0.1428 | None |
| `compress:straight` | s1w13 | 3.977 | 1.571 | 1.8167 | capture | margin | left | in | 15.5 | 70.26 | 3.73 / 3.49 / 3.38 | 1.6 / 1.4 | no | 3.494 | B/W/W | pitch | T | 0.1415 | None |
| `compress:straight` | s2w11 | 3.72 | 3.668 | 0.3833 | capture | margin | tail | in | 24.9 | 10.685 | 2.71 / – / – | 3.4 / – | – | 2.715 | X/X/X | pitch | L | -0.0311 | sinking |
| `compress:straight` | s3w12 | 4.617 | 3.944 | 0.45 | capture | margin | nose | out | -6.3 | 6.193 | 3.86 / 5.16 / 1.93 | 3.4 / 3.9 | no | 2.145 | D/D/D | legs | N | 0.0266 | sinking |
| `compress:straight` | s5w4 | 4.594 | 2.466 | 1.5167 | capture | margin | nose | in | -10.8 | -29.956 | 4.28 / 0.49 / 0.52 | 2.4 / 2.4 | no | 0.396 | W/W/W | roll | N | -0.0196 | sinking |
| `compress:straight` | s5w5 | 2.457 | 6.485 | 0.7667 | capture | margin | left | in | 23.9 | 59.255 | – / – / – | – / – | – | None | X/X/X | roll | L | 0.1231 | strained |
| `compress:straight` | s5w6 | 1.419 | 2.779 | 1.1333 | capture | margin | left | in | 13.0 | 110.45 | 1.39 / 1.69 / 1.67 | 2.6 / 2.7 | no | 1.298 | W/W/W | pitch | T | 0.1714 | sinking |
| `compress:straight` | s6w4 | 3.02 | 3.412 | 1.1833 | posture | margin | right | out | 3.0 | -84.145 | 2.26 / 1.27 / 0.66 | 3.2 / 3.2 | no | 1.178 | W/W/W | roll | L | 0.0713 | sinking |
| `compress:straight` | s6w9 | 2.083 | -2.289 | 0.2333 | capture | margin | right | out | 2.6 | -21.454 | 2.37 / – / – | -1.9 / – | – | 1.549 | X/X/X | roll | other | 0.4935 | feet under water |
| `compress:straight` | s6w10 | 4.728 | 3.579 | 0.6833 | capture | margin | nose | in | -7.0 | 1.586 | 4.10 / 2.13 / 1.52 | 3.2 / 3.6 | no | 2.132 | W/W/W | legs | N | -0.004 | sinking |
| `compress:straight` | s7w4 | 4.942 | 6.162 | 0.9333 | posture | margin | left | in | 23.2 | 86.783 | 4.19 / 3.37 / 2.96 | 5.8 / 4.9 | no | 3.373 | B/W/W | pitch | T | 0.4014 | feet under water |
| `compress:straight` | s9w3 | 3.473 | 0.599 | 1.4667 | posture | margin | left | out | 33.5 | 64.341 | 3.16 / 2.44 / 2.10 | 0.7 / -0.0 | yes | 2.438 | W/W/W | pitch | other | 0.1782 | None |
| `compress:straight` | s11w7 | 2.634 | 3.346 | 0.95 | capture | margin | left | out | 15.2 | 87.852 | 2.03 / 1.33 / – | 3.0 / 3.3 | no | 1.302 | W/W/W | pitch | L | 0.0791 | sinking |
| `compress:straight` | s11w14 | 3.597 | 1.05 | 1.2 | posture | margin | left | out | 26.3 | 89.479 | 3.26 / 2.77 / 2.45 | 1.2 / 0.5 | no | 2.77 | W/W/W | pitch | T | 0.204 | feet under water |
| `compress:straight` | s13w7 | 0.435 | 2.419 | 1.25 | posture | margin | right | out | 12.8 | -130.716 | 0.60 / – / – | 2.5 / – | – | 0.581 | X/X/X | pitch | T | 0.1632 | sinking |
| `compress:straight` | s13w9 | 4.232 | 3.345 | 1.0167 | capture | margin | right | out | 33.2 | -55.494 | 3.54 / 2.60 / 2.34 | 3.4 / -3.1 | yes | 2.596 | W/W/W | pitch | other | 0.2034 | feet under water |
| `compress:straight` | s13w11 | 4.932 | 3.607 | 0.7333 | capture | margin | nose | in | -7.5 | 0.235 | 4.55 / 2.54 / 1.82 | 3.3 / 3.9 | no | 2.54 | W/W/W | legs | N | -0.0032 | sinking |
| `compress:straight` | s14w2 | 3.908 | 1.03 | 1.4833 | posture | posture | tail | out | 27.8 | -83.693 | 3.53 / 2.94 / 2.67 | 1.1 / 0.4 | no | 2.938 | W/W/W | pitch | T | 0.1719 | None |
| `compress:straight` | s15w7 | 3.75 | 0.93 | 1.5833 | posture | margin | right | out | 30.4 | -66.046 | 3.43 / 2.87 / 2.61 | 1.1 / 0.4 | no | 2.867 | W/W/W | pitch | T | 0.1634 | None |
| `compress:straight` | s16w2 | 3.607 | 0.668 | 1.5667 | posture | margin | left | out | 32.6 | 62.228 | 3.28 / 2.61 / 2.24 | 0.8 / 0.2 | no | 2.61 | W/W/W | pitch | other | 0.1886 | feet under water |
| `compress:straight` | s17w7 | 0.178 | 1.743 | 0.9167 | capture | margin | right | in | 27.5 | -59.589 | 1.67 / – / – | 1.7 / – | – | 1.509 | X/X/X | pitch | T | 0.3243 | sinking |
| `compress:straight` | s18w17 | 3.736 | 0.847 | 1.35 | posture | margin | right | out | 26.3 | -77.02 | 3.33 / 2.43 / 2.16 | 0.9 / -0.2 | yes | 2.429 | W/W/W | pitch | other | 0.1946 | feet under water |
| `compress:straight` | s20w1 | 3.905 | 1.289 | 1.9 | capture | margin | right | in | 15.5 | -70.783 | 3.69 / 3.50 / 3.46 | 1.4 / 1.1 | no | 3.495 | B/W/W | pitch | T | 0.1609 | None |
| `none:straight` | s1w8 | 3.881 | 1.135 | 1.6333 | capture | margin | left | out | 29.8 | 57.24 | 3.58 / 3.09 / 2.80 | 1.2 / 0.6 | no | 3.094 | B/W/W | pitch | T | 0.1428 | None |
| `none:straight` | s2w11 | 3.72 | 3.668 | 0.3667 | capture | margin | tail | in | 23.8 | 9.392 | 2.71 / – / – | 3.4 / – | – | 2.715 | X/X/X | pitch | L | -0.0311 | sinking |
| `none:straight` | s3w12 | 4.617 | 3.944 | 0.4667 | capture | margin | nose | out | -5.8 | 7.673 | 3.86 / 5.16 / 1.93 | 3.4 / 3.9 | no | 2.145 | D/D/D | legs | N | 0.0266 | sinking |
| `none:straight` | s5w4 | 4.594 | 2.466 | 0.9833 | capture | margin | nose | in | -7.8 | 1.505 | 4.28 / 0.49 / 0.52 | 2.4 / 2.4 | no | 0.396 | W/W/W | legs | N | -0.0196 | sinking |
| `none:straight` | s5w5 | 2.457 | 6.485 | 1.4333 | posture | margin | left | in | 17.8 | 65.517 | – / – / – | – / – | – | None | X/X/X | roll | T | 0.1231 | strained |
| `none:straight` | s5w6 | 1.419 | 2.779 | 1.1333 | posture | margin | left | in | 19.7 | 67.508 | 1.39 / 1.69 / 1.67 | 2.6 / 2.7 | no | 1.298 | W/W/W | pitch | T | 0.1714 | sinking |
| `none:straight` | s6w4 | 3.02 | 3.412 | 1.1333 | posture | margin | right | out | 15.6 | -81.102 | 2.26 / 1.27 / 0.66 | 3.2 / 3.2 | no | 1.178 | W/W/W | pitch | L | 0.0713 | sinking |
| `none:straight` | s6w9 | 2.083 | -2.289 | 0.2333 | capture | margin | right | out | 2.6 | -21.454 | 2.37 / – / – | -1.9 / – | – | 1.549 | X/X/X | roll | other | 0.4935 | feet under water |
| `none:straight` | s6w10 | 4.728 | 3.579 | 0.7 | capture | margin | nose | in | -5.3 | 1.065 | 4.10 / 2.13 / 1.52 | 3.2 / 3.6 | no | 2.132 | W/W/W | legs | N | -0.004 | sinking |
| `none:straight` | s7w4 | 4.942 | 6.162 | 0.9833 | posture | margin | left | in | 29.7 | 85.464 | 4.19 / 3.37 / 2.96 | 5.8 / 4.9 | no | 3.373 | B/W/W | pitch | T | 0.4014 | feet under water |
| `none:straight` | s9w3 | 3.473 | 0.599 | 1.2333 | capture | margin | left | out | 36.0 | 47.866 | 3.16 / 2.44 / 2.10 | 0.7 / -0.0 | yes | 2.438 | W/W/W | pitch | other | 0.1782 | None |
| `none:straight` | s9w5 | 5.181 | 2.346 | 0.75 | capture | margin | left | in | -4.2 | 8.349 | 4.96 / 6.36 / 6.83 | 2.2 / 3.1 | no | 4.956 | B/B/B | legs | other | -0.0168 | strained |
| `none:straight` | s11w7 | 2.634 | 3.346 | 0.95 | posture | margin | left | out | 28.8 | 83.1 | 2.03 / 1.33 / – | 3.0 / 3.3 | no | 1.302 | W/W/W | pitch | L | 0.0791 | sinking |
| `none:straight` | s11w14 | 3.597 | 1.05 | 1.05 | capture | margin | left | out | 30.8 | 54.6 | 3.26 / 2.77 / 2.45 | 1.2 / 0.5 | no | 2.77 | W/W/W | pitch | T | 0.204 | feet under water |
| `none:straight` | s13w7 | 0.435 | 2.419 | 1.6167 | posture | margin | right | out | 13.4 | -175.825 | 0.60 / – / – | 2.5 / – | – | 0.581 | X/X/X | pitch | T | 0.1632 | sinking |
| `none:straight` | s13w9 | 4.232 | 3.345 | 1.05 | capture | margin | right | out | 36.1 | -44.868 | 3.54 / 2.60 / 2.34 | 3.4 / -3.1 | yes | 2.596 | W/W/W | pitch | other | 0.2034 | feet under water |
| `none:straight` | s13w11 | 4.932 | 3.607 | 0.75 | capture | margin | nose | in | -6.7 | 1.384 | 4.55 / 2.54 / 1.82 | 3.3 / 3.9 | no | 2.54 | W/W/W | legs | N | -0.0032 | sinking |
| `none:straight` | s14w2 | 3.908 | 1.03 | 1.5167 | posture | margin | right | out | 35.1 | -84.078 | 3.53 / 2.94 / 2.67 | 1.1 / 0.4 | no | 2.938 | W/W/W | pitch | T | 0.1719 | None |
| `none:straight` | s15w7 | 3.75 | 0.93 | 1.3667 | capture | margin | right | out | 31.2 | -51.052 | 3.43 / 2.87 / 2.61 | 1.1 / 0.4 | no | 2.867 | W/W/W | pitch | T | 0.1634 | None |
| `none:straight` | s16w2 | 3.607 | 0.668 | 1.3833 | capture | margin | left | out | 35.6 | 48.26 | 3.28 / 2.61 / 2.24 | 0.8 / 0.2 | no | 2.61 | W/W/W | pitch | other | 0.1886 | feet under water |
| `none:straight` | s17w7 | 0.178 | 1.743 | 0.9 | capture | margin | right | out | 33.1 | -49.326 | 1.67 / – / – | 1.7 / – | – | 1.509 | X/X/X | pitch | T | 0.3243 | sinking |
| `none:straight` | s18w17 | 3.736 | 0.847 | 1.1333 | capture | margin | right | out | 29.9 | -50.647 | 3.33 / 2.43 / 2.16 | 0.9 / -0.2 | yes | 2.429 | W/W/W | pitch | other | 0.1946 | feet under water |

## Medians at tS 0, 0.25, 0.5, 1.0 (`hisway`; falls by class at 3.6, and lasting)

| group | at | vW | aoc | ff | slope | pitch | rail | tail | nose | kSp |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| falls W | 0 | 3.82 (16) | 2.02 (16) | 0.94 (16) | 7.96 (16) | 6.7 (16) | -0.24 (16) | 0.17 (16) | -0.25 (16) | 3.45 (16) |
| falls W | 0.25 | 3.55 (16) | 2.1 (16) | 0.95 (16) | 7.17 (16) | 5.15 (16) | 0.94 (16) | 0.17 (16) | -0.28 (16) | 3.57 (16) |
| falls W | 0.5 | 2.85 (16) | 1.19 (16) | 0.95 (16) | 6.1 (16) | 12.75 (16) | 1.38 (16) | 0.2 (16) | -0.38 (16) | 2.86 (16) |
| falls W | 1.0 | 1.58 (12) | -0.0 (12) | 0.99 (12) | 3.98 (12) | 22.47 (12) | 1.23 (12) | 0.33 (12) | -0.38 (12) | 1.45 (12) |
| falls D | 0 | 4.62 (1) | 3.94 (1) | 0.7 (1) | 19.9 (1) | -13.77 (1) | -2.74 (1) | 0.03 (1) | -0.25 (1) | 5.18 (1) |
| falls D | 0.25 | 4.97 (1) | 4.58 (1) | 0.63 (1) | 20.41 (1) | -15.97 (1) | 3.58 (1) | 0.07 (1) | -0.15 (1) | 5.31 (1) |
| falls D | 0.5 | – | – | – | – | – | – | – | – | – |
| falls D | 1.0 | – | – | – | – | – | – | – | – | – |
| falls X | 0 | 2.08 (5) | 2.42 (5) | 0.88 (5) | 16.24 (5) | -12.72 (5) | -6.29 (5) | 0.16 (5) | -0.0 (5) | 1.38 (5) |
| falls X | 0.25 | 3.45 (4) | 3.41 (4) | 0.73 (4) | 16.89 (4) | -6.5 (4) | 8.29 (4) | 0.23 (4) | -0.15 (4) | 3.22 (4) |
| falls X | 0.5 | 1.24 (3) | 2.59 (3) | 0.86 (3) | 15.94 (3) | 6.21 (3) | 10.71 (3) | 0.42 (3) | -0.31 (3) | 0.77 (3) |
| falls X | 1.0 | 0.93 (1) | 2.33 (1) | 0.87 (1) | 16.92 (1) | 10.4 (1) | -58.31 (1) | 0.45 (1) | -0.4 (1) | -0.76 (1) |
| all falls | 0 | 3.73 (22) | 2.44 (22) | 0.9 (22) | 10.75 (22) | -1.66 (22) | -0.8 (22) | 0.16 (22) | -0.18 (22) | 3.35 (22) |
| all falls | 0.25 | 3.57 (21) | 2.7 (21) | 0.88 (21) | 13.23 (21) | 1.76 (21) | 1.54 (21) | 0.17 (21) | -0.26 (21) | 3.63 (21) |
| all falls | 0.5 | 2.78 (19) | 1.8 (19) | 0.9 (19) | 8.9 (19) | 12.61 (19) | 1.74 (19) | 0.25 (19) | -0.36 (19) | 2.81 (19) |
| all falls | 1.0 | 1.51 (13) | 0.0 (13) | 0.99 (13) | 4.03 (13) | 21.13 (13) | -3.46 (13) | 0.35 (13) | -0.39 (13) | 1.31 (13) |
| lasting | 0 | 5.83 (87) | 2.79 (87) | 0.79 (87) | 18.03 (87) | -15.47 (87) | 0.04 (87) | -0.01 (87) | -0.18 (87) | 5.61 (87) |
| lasting | 0.25 | 7.04 (87) | 3.23 (87) | 0.73 (87) | 18.65 (87) | -12.32 (87) | 0.26 (87) | 0.03 (87) | -0.23 (87) | 6.98 (87) |
| lasting | 0.5 | 6.93 (87) | 3.69 (87) | 0.67 (87) | 18.31 (87) | -16.02 (87) | -0.01 (87) | -0.01 (87) | -0.16 (87) | 6.75 (87) |
| lasting | 1.0 | 8.93 (87) | 5.35 (87) | 0.44 (87) | 16.35 (87) | -12.67 (87) | -0.05 (87) | 0.03 (87) | -0.16 (87) | 8.88 (87) |

## The stand itself (`hisway`)

- falls W: cue→stand 1.2 (16) s, pop→stand 1.2 (16) s, landingPeak 1.87 (16), frontShare 0.79 (16), refusals {None: 5, 'sinking': 6, 'feet under water': 5}
- falls D: cue→stand 1.2 (1) s, pop→stand 1.2 (1) s, landingPeak 3.22 (1), frontShare 0.85 (1), refusals {'sinking': 1}
- falls X: cue→stand 1.2 (5) s, pop→stand 1.2 (5) s, landingPeak 1.44 (5), frontShare 0.78 (5), refusals {'sinking': 3, 'strained': 1, 'feet under water': 1}
- all falls: cue→stand 1.2 (22) s, pop→stand 1.2 (22) s, landingPeak 1.83 (22), frontShare 0.79 (22), refusals {None: 5, 'sinking': 10, 'strained': 1, 'feet under water': 6}
- lasting: cue→stand 1.2 (87) s, pop→stand 1.2 (87) s, landingPeak 1.67 (87), frontShare 0.79 (87), refusals {'sinking': 55, 'strained': 28, None: 4}

## The balance (`hisway`)

- falls W (16): lowest reserve 0.0 (16) at tS 1.27 (16); kSp at 0 3.45 (16) against vW 3.82 (16) (design row max(kSp, 6)); 3.5v's sign 0 of 16; max |aRaw| deg by window ['5.86 (16)', '3.88 (16)', '1.33 (16)']; rail p-p by window ['1.73 (16)', '0.51 (16)', '0.56 (16)']
- falls D (1): lowest reserve 0 (1) at tS 0.38 (1); kSp at 0 5.18 (1) against vW 4.62 (1) (design row max(kSp, 6)); 3.5v's sign 0 of 1; max |aRaw| deg by window ['5.19 (1)', '3.61 (1)', '3.32 (1)']; rail p-p by window ['2.74 (1)', '0.94 (1)', '0.93 (1)']
- falls X (5): lowest reserve 0 (5) at tS 0.7 (5); kSp at 0 1.38 (5) against vW 2.08 (5) (design row max(kSp, 6)); 3.5v's sign 0 of 5; max |aRaw| deg by window ['18.9 (5)', '8.77 (5)', '2.4 (4)']; rail p-p by window ['3.62 (5)', '1.43 (5)', '3.74 (4)']
- all falls (22): lowest reserve 0.0 (22) at tS 1.02 (22); kSp at 0 3.35 (22) against vW 3.73 (22) (design row max(kSp, 6)); 3.5v's sign 0 of 22; max |aRaw| deg by window ['6.06 (22)', '3.88 (22)', '2.12 (21)']; rail p-p by window ['2.24 (22)', '0.98 (22)', '0.78 (21)']
- lasting (87): lowest reserve 0.34 (87) at tS 0.2 (87); kSp at 0 5.61 (87) against vW 5.83 (87) (design row max(kSp, 6)); 3.5v's sign 0 of 87; max |aRaw| deg by window ['2.78 (87)', '1.68 (87)', '0.81 (87)']; rail p-p by window ['0.74 (87)', '0.42 (87)', '0.77 (87)']

## Within B and W (`hisway`, 3.6 m/s)

- D (1): what goes first {'legs': 1}; sensitivity (rail/pitch thresholds) roll10/pitch7 {'legs': 1}; roll10/pitch {'legs': 1}; roll10/pitch15 {'legs': 1}; roll/pitch7 {'legs': 1}; roll/pitch {'legs': 1}; roll/pitch15 {'legs': 1}; roll25/pitch7 {'legs': 1}; roll25/pitch {'legs': 1}; roll25/pitch15 {'legs': 1}; 3.5z's subclasses {'N': 1}; tail at the stand 0.03 (1) m; fall test {'capture': 1}; lim {'margin': 1}; roll {'out': 1}
- W (16): what goes first {'roll': 4, 'pitch': 10, 'legs': 2}; sensitivity (rail/pitch thresholds) roll10/pitch7 {'roll': 4, 'pitch': 10, 'legs': 2}; roll10/pitch {'roll': 4, 'pitch': 10, 'legs': 2}; roll10/pitch15 {'roll': 9, 'legs': 2, 'pitch': 5}; roll/pitch7 {'roll': 4, 'pitch': 10, 'legs': 2}; roll/pitch {'roll': 4, 'pitch': 10, 'legs': 2}; roll/pitch15 {'roll': 7, 'legs': 2, 'pitch': 7}; roll25/pitch7 {'roll': 4, 'pitch': 10, 'legs': 2}; roll25/pitch {'roll': 4, 'pitch': 10, 'legs': 2}; roll25/pitch15 {'roll': 6, 'legs': 2, 'pitch': 8}; 3.5z's subclasses {'other': 8, 'N': 3, 'T': 3, 'L': 2}; tail at the stand 0.17 (16) m; fall test {'capture': 8, 'posture': 8}; lim {'margin': 11, 'posture': 5}; roll {'in': 7, 'out': 9}
- X (5): what goes first {'pitch': 2, 'roll': 3}; sensitivity (rail/pitch thresholds) roll10/pitch7 {'pitch': 3, 'roll': 2}; roll10/pitch {'pitch': 2, 'roll': 3}; roll10/pitch15 {'legs': 1, 'roll': 3, 'pitch': 1}; roll/pitch7 {'pitch': 3, 'roll': 2}; roll/pitch {'pitch': 2, 'roll': 3}; roll/pitch15 {'legs': 1, 'roll': 3, 'pitch': 1}; roll25/pitch7 {'pitch': 3, 'roll': 1, 'legs': 1}; roll25/pitch {'pitch': 2, 'roll': 2, 'legs': 1}; roll25/pitch15 {'legs': 2, 'roll': 2, 'pitch': 1}; 3.5z's subclasses {'L': 2, 'other': 1, 'T': 2}; tail at the stand 0.16 (5) m; fall test {'capture': 4, 'posture': 1}; lim {'margin': 4, 'posture': 1}; roll {'in': 3, 'out': 2}

## Speed bands at the stand

| script | band (m/s) | falls < 2 s | lasting | fall rate |
| --- | --- | --- | --- | --- |
| `hisway` | < 2 | 3 | 0 | 1.00 |
| `hisway` | 2–3 | 3 | 0 | 1.00 |
| `hisway` | 3–4 | 10 | 1 | 0.91 |
| `hisway` | 4–5 | 6 | 31 | 0.16 |
| `hisway` | ≥ 5 | 0 | 55 | 0.00 |
| `compress:straight` | < 2 | 3 | 0 | 1.00 |
| `compress:straight` | 2–3 | 3 | 0 | 1.00 |
| `compress:straight` | 3–4 | 11 | 0 | 1.00 |
| `compress:straight` | 4–5 | 6 | 31 | 0.16 |
| `compress:straight` | ≥ 5 | 0 | 55 | 0.00 |
| `none:straight` | < 2 | 3 | 0 | 1.00 |
| `none:straight` | 2–3 | 3 | 0 | 1.00 |
| `none:straight` | 3–4 | 9 | 2 | 0.82 |
| `none:straight` | 4–5 | 6 | 31 | 0.16 |
| `none:straight` | ≥ 5 | 1 | 54 | 0.02 |

## Compress and the trim, paired on the same waves

- **Compress alone** (`compress:straight` − `none:straight`), 109 waves stood on both: falls < 2 s 23 against 22; on the 24 waves where either falls < 2 s: paired fall time (censored at 8 s) median 0.0 (24) s, later 10, sooner 11, same 3; rescued (falls < 2 s on `none:straight`, lasting on `compress:straight`) 1, lost 2; all pairs median -0.03 (109) s
  - s1w8 1.4167 vs 1.6333; s1w13 1.8167 vs 2.0667; s2w11 0.3833 vs 0.3667; s3w12 0.45 vs 0.4667; s5w4 1.5167 vs 0.9833; s5w5 0.7667 vs 1.4333; s5w6 1.1333 vs 1.1333; s6w4 1.1833 vs 1.1333; s6w9 0.2333 vs 0.2333; s6w10 0.6833 vs 0.7; s7w4 0.9333 vs 0.9833; s9w3 1.4667 vs 1.2333; s9w5 6.6333 vs 0.75; s11w7 0.95 vs 0.95; s11w14 1.2 vs 1.05; s13w7 1.25 vs 1.6167; s13w9 1.0167 vs 1.05; s13w11 0.7333 vs 0.75; s14w2 1.4833 vs 1.5167; s15w7 1.5833 vs 1.3667; s16w2 1.5667 vs 1.3833; s17w7 0.9167 vs 0.9; s18w17 1.35 vs 1.1333; s20w1 1.9 vs 2.05
- **the trim on top** (`hisway` − `compress:straight`), 109 waves stood on both: falls < 2 s 22 against 23; on the 23 waves where either falls < 2 s: paired fall time (censored at 8 s) median 0.0 (23) s, later 10, sooner 4, same 9; rescued (falls < 2 s on `compress:straight`, lasting on `hisway`) 1, lost 0; all pairs median 0.0 (109) s
  - s1w8 1.4667 vs 1.4167; s1w13 1.8167 vs 1.8167; s2w11 0.3833 vs 0.3833; s3w12 0.45 vs 0.45; s5w4 1.5167 vs 1.5167; s5w5 0.7833 vs 0.7667; s5w6 1.1 vs 1.1333; s6w4 1.4167 vs 1.1833; s6w9 0.2333 vs 0.2333; s6w10 0.6833 vs 0.6833; s7w4 0.9333 vs 0.9333; s9w3 1.3167 vs 1.4667; s11w7 0.9667 vs 0.95; s11w14 1.0167 vs 1.2; s13w7 1.2167 vs 1.25; s13w9 1.3667 vs 1.0167; s13w11 0.7333 vs 0.7333; s14w2 1.6 vs 1.4833; s15w7 1.6833 vs 1.5833; s16w2 1.65 vs 1.5667; s17w7 0.9167 vs 0.9167; s18w17 1.3667 vs 1.35; s20w1 2.6833 vs 1.9

## Where the rider stands (§5), every stand

- `hisway` falls (22): metres ahead of the crest at the stand 2.44 (22), range -2.289–6.485; vW 3.73 (22) m/s; face fraction 0.9 (22)
- `hisway` lasting (87): metres ahead of the crest at the stand 2.79 (87), range 1.149–5.437; vW 5.83 (87) m/s; face fraction 0.79 (87)
- `compress:straight` falls (23): metres ahead of the crest at the stand 2.42 (23), range -2.289–6.485; vW 3.74 (23) m/s; face fraction 0.9 (23)
- `compress:straight` lasting (86): metres ahead of the crest at the stand 2.81 (86), range 1.149–5.437; vW 5.84 (86) m/s; face fraction 0.79 (86)
- `none:straight` falls (22): metres ahead of the crest at the stand 2.44 (22), range -2.289–6.485; vW 3.73 (22) m/s; face fraction 0.89 (22)
- `none:straight` lasting (87): metres ahead of the crest at the stand 2.79 (87), range 1.149–5.437; vW 5.83 (87) m/s; face fraction 0.79 (87)

## Fall timing against Compress (from 0.2 s)

- `hisway`: before 0.2 s 0, from 0.2 s 22; fall times median 1.16 (22) s
- `compress:straight`: before 0.2 s 0, from 0.2 s 23; fall times median 1.18 (23) s
- `none:straight`: before 0.2 s 0, from 0.2 s 22; fall times median 1.05 (22) s

## R2: one twin per wave, and the same start for every script

- waves with a twin: 290; waves with more than one twin: 0
- waves where every script's cue time equals the twin's: 290 of 290
- waves where the three scripts pop at the same time: 290; stand at the same time: 290 of 290
