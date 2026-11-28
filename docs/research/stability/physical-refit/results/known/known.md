# 3.6n known-plant control (README §0.4): the summary of `known-<stance>.json`

*The truth: `buildPlant` with known multipliers re-evaluated at each tick's own speed along the fitting set's own kick windows (Big seeds 1–5, open sets passing over 1.0 s at ≥ 4 m/s), depth and rail held at the kick tick's; fitted by the same code, σ rule, bins and starts as the game. Pass: every free multiplier within 5 %, relative residual ≤ 2e-3, the right R2 branch; R3's identity.*

| stance | bin | sets | case | relative residual | worst multiplier (fit / truth, relative error) | branch | pass |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Compress | 0 | 33 | unperturbed | 1.34e-03 | rateK 0.9819 / 1 (0.0181) |  | yes |
| Compress | 0 | 33 | p* | 1.06e-03 | rateK 2.492 / 2.5 (0.0032) |  | yes |
| Compress | 0 | 33 | bound test | 1.90e-01 | rateK 0.25 / 0.1 (1.5000) |  | reported |
| Compress | 0 | 33 | unperturbed (R2 search) | 1.34e-03 | rateK 0.9819 / 1 (0.0181) | + | yes |
| Compress | 0 | 33 | p* with rollN, yawK, rateN negated (R2 search) | 1.51e-03 | yawY 0.5754 / 0.6 (0.0409) | rollN,yawK,rateN | yes |
| Compress | 0 | 33 | R3 identity (rails [0]) | coupling 0, relative difference 1.31e-13 | respL vs 3.6e ltvResp 0.0e+00 | | yes |
| Compress | 1 | 26 | unperturbed | 5.39e-04 | rateK 1.002 / 1 (0.0016) |  | yes |
| Compress | 1 | 26 | p* | 7.56e-04 | rateK 2.487 / 2.5 (0.0051) |  | yes |
| Compress | 1 | 26 | bound test | 2.01e-01 | rateK 0.25 / 0.1 (1.5000) |  | reported |
| Compress | 1 | 26 | R3 identity (rails [0]) | coupling 0, relative difference 1.49e-13 | respL vs 3.6e ltvResp 0.0e+00 | | yes |
| Compress | 2 | 28 | unperturbed | 2.25e-04 | rateK 1.001 / 1 (0.0010) |  | yes |
| Compress | 2 | 28 | p* | 4.13e-04 | rateK 2.504 / 2.5 (0.0015) |  | yes |
| Compress | 2 | 28 | bound test | 2.00e-01 | rateK 0.25 / 0.1 (1.5000) |  | reported |
| Compress | 2 | 28 | R3 identity (rails [0]) | coupling 0, relative difference 1.96e-13 | respL vs 3.6e ltvResp 0.0e+00 | | yes |

**Compress: PASS**

| tuck | 0 | 35 | unperturbed | 9.90e-04 | rateK 0.9972 / 1 (0.0028) |  | yes |
| tuck | 0 | 35 | p* | 1.62e-03 | rateK 2.518 / 2.5 (0.0073) |  | yes |
| tuck | 0 | 35 | bound test | 2.47e-01 | rateK 0.25 / 0.1 (1.5000) |  | reported |
| tuck | 0 | 35 | unperturbed (R2 search) | 9.90e-04 | rateK 0.9972 / 1 (0.0028) | + | yes |
| tuck | 0 | 35 | p* with yawK, rateN negated (R2 search) | 1.16e-03 | rateK 2.488 / 2.5 (0.0050) | yawK,rateN | yes |
| tuck | 0 | 35 | R3 identity (rails [0]) | coupling 0, relative difference 2.05e-13 | respL vs 3.6e ltvResp 0.0e+00 | | yes |
| tuck | 1 | 30 | unperturbed | 4.50e-04 | rateK 1.002 / 1 (0.0017) |  | yes |
| tuck | 1 | 30 | p* | 5.34e-04 | yawY 0.6021 / 0.6 (0.0035) |  | yes |
| tuck | 1 | 30 | bound test | 2.34e-01 | rateK 0.25 / 0.1 (1.5000) |  | reported |
| tuck | 1 | 30 | R3 identity (rails [0]) | coupling 0, relative difference 1.86e-13 | respL vs 3.6e ltvResp 0.0e+00 | | yes |
| tuck | 2 | 28 | unperturbed | 2.39e-04 | rateK 1.002 / 1 (0.0023) |  | yes |
| tuck | 2 | 28 | p* | 3.50e-04 | yawY 0.6016 / 0.6 (0.0026) |  | yes |
| tuck | 2 | 28 | bound test | 2.27e-01 | rateK 0.25 / 0.1 (1.5000) |  | reported |
| tuck | 2 | 28 | R3 identity (rails [0]) | coupling 0, relative difference 1.41e-13 | respL vs 3.6e ltvResp 0.0e+00 | | yes |

**tuck: PASS**

| tall | 0 | 35 | unperturbed | 7.55e-04 | rateK 0.9922 / 1 (0.0078) |  | yes |
| tall | 0 | 35 | p* | 1.07e-03 | rateK 2.495 / 2.5 (0.0019) |  | yes |
| tall | 0 | 35 | bound test | 1.64e-01 | rateK 0.25 / 0.1 (1.5000) |  | reported |
| tall | 0 | 35 | unperturbed (R2 search) | 7.55e-04 | rateK 0.9922 / 1 (0.0078) | + | yes |
| tall | 0 | 35 | p* with rateN negated (R2 search) | 8.80e-04 | slipN 0.501 / 0.5 (0.0020) | rateN | yes |
| tall | 0 | 35 | R3 identity (rails [0]) | coupling 0, relative difference 2.58e-13 | respL vs 3.6e ltvResp 0.0e+00 | | yes |
| tall | 1 | 30 | unperturbed | 3.24e-04 | rateK 0.9966 / 1 (0.0034) |  | yes |
| tall | 1 | 30 | p* | 4.72e-04 | rateK 2.495 / 2.5 (0.0020) |  | yes |
| tall | 1 | 30 | bound test | 1.82e-01 | rateK 0.25 / 0.1 (1.5000) |  | reported |
| tall | 1 | 30 | R3 identity (rails [0]) | coupling 0, relative difference 3.09e-13 | respL vs 3.6e ltvResp 0.0e+00 | | yes |
| tall | 2 | 25 | unperturbed | 2.71e-04 | rateK 1.002 / 1 (0.0018) |  | yes |
| tall | 2 | 25 | p* | 4.27e-04 | rateK 2.504 / 2.5 (0.0017) |  | yes |
| tall | 2 | 25 | bound test | 1.87e-01 | rateK 0.25 / 0.1 (1.5000) |  | reported |
| tall | 2 | 25 | R3 identity (rails [0]) | coupling 0, relative difference 3.33e-13 | respL vs 3.6e ltvResp 0.0e+00 | | yes |

**tall: PASS**

The bound test (truth p* with slipN 8 and rateK 0.1, outside the box), per stance and bin: the bounds that bind and the free multipliers' errors:

- Compress bin 0: slipN 4.000, rateK 0.250; residual 0.190; the largest other errors yawN 4.000 vs 1.9 (111 %), slipK 0.250 vs 0.8 (69 %), rateN 0.250 vs 0.75 (67 %)
- Compress bin 1: slipN 4.000, rateK 0.250; residual 0.201; the largest other errors yawN 3.672 vs 1.9 (93 %), slipK 0.250 vs 0.8 (69 %), rateN 0.250 vs 0.75 (67 %)
- Compress bin 2: slipN 4.000, rateK 0.250; residual 0.200; the largest other errors yawN 3.689 vs 1.9 (94 %), slipK 0.250 vs 0.8 (69 %), rateN 0.250 vs 0.75 (67 %)
- tuck bin 0: slipN 4.000, rateK 0.250; residual 0.247; the largest other errors yawN 4.000 vs 1.9 (111 %), slipK 0.250 vs 0.8 (69 %), rateN 0.250 vs 0.75 (67 %)
- tuck bin 1: slipN 4.000, rateK 0.250; residual 0.234; the largest other errors yawN 3.667 vs 1.9 (93 %), slipK 0.250 vs 0.8 (69 %), rateN 0.250 vs 0.75 (67 %)
- tuck bin 2: slipN 4.000, rateK 0.250; residual 0.227; the largest other errors yawN 3.722 vs 1.9 (96 %), rollN 2.885 vs 1.6 (80 %), slipK 0.250 vs 0.8 (69 %)
- tall bin 0: slipN 4.000, rateK 0.250; residual 0.164; the largest other errors yawN 3.940 vs 1.9 (107 %), slipK 0.250 vs 0.8 (69 %), rateN 0.250 vs 0.75 (67 %)
- tall bin 1: slipN 4.000, rateK 0.250; residual 0.182; the largest other errors yawN 3.440 vs 1.9 (81 %), slipK 0.250 vs 0.8 (69 %), rateN 0.250 vs 0.75 (67 %)
- tall bin 2: slipN 4.000, rateK 0.250; residual 0.187; the largest other errors yawN 3.396 vs 1.9 (79 %), slipK 0.250 vs 0.8 (69 %), rateN 0.250 vs 0.75 (67 %)
