# 3.6n fit, tall (fitting set: twins/big_s1.jsonl, twins/big_s2.jsonl, twins/big_s3.jsonl, heldout/big_s4.jsonl, heldout/big_s5.jsonl)

- open sets passing over 1.0 s at ≥ 4 m/s: 90 (26 ankle, 64 twist); below 4 m/s, excluded: 2
- per seed: s1 19, s2 19, s3 21, s4 19, s5 12
- 3.6e's bins: [4, 9.2) 35 sets (5 ankle), median 7.89 m/s; [9.2, 10.4) 30 sets (11 ankle), median 10.03 m/s; [10.4, ∞) 25 sets (10 ankle), median 11.01 m/s
- rails at the kick ticks: largest |rail| 0.0000 rad; held at 1: Ix, Iz, J, lower, upper

## The fits (in-sample, seeds 1–5)

| bin | sets | relative residual: shipped → R1 / R2 / R3 | in-sample e, median: shipped (speed-following) / R1 / R2 / FIR | median ratio to shipped: R1 / R2 / FIR | better than shipped: R1 / R2 | κ R1 / R2 |
| --- | --- | --- | --- | --- | --- | --- |
| [4, 9.2) | 35 | 0.875 → 0.603 / 0.597 / = R1 | 0.855 / 0.386 / 0.407 / 0.410 | 0.421 / 0.431 / 0.494 | 35 / 35 of 35 | 29.5 / 23.2 |
| [9.2, 10.4) | 30 | 0.765 → 0.394 / 0.394 / = R1 | 0.745 / 0.316 / 0.316 / 0.253 | 0.417 / 0.417 / 0.386 | 30 / 30 of 30 | 58.3 / 58.3 |
| [10.4, ∞) | 25 | 0.698 → 0.408 / 0.408 / = R1 | 0.770 / 0.338 / 0.338 / 0.321 | 0.490 / 0.490 / 0.444 | 25 / 25 of 25 | 66.6 / 66.6 |

### R1: the multipliers [5–95 % set-block bootstrap]; ↓ / ↑ = held at the box's low / high bound

| parameter | [4, 9.2) | [9.2, 10.4) | [10.4, ∞) |
| --- | --- | --- | --- |
| rollN | 0.250 ↓ [0.25, 0.75] | 0.559 [0.25, 1.43] | 0.654 [0.29, 3.01] |
| rollY | 1.604 [1.38, 2.53] | 1.514 [1.22, 1.92] | 1.483 [1.03, 1.80] |
| rollK | 0.490 [0.25, 0.90] | 0.472 [0.29, 0.59] | 0.620 [0.35, 0.99] |
| slipN | 4.000 ↑ [4.00, 4.00] | 4.000 ↑ [4.00, 4.00] | 4.000 ↑ [3.90, 4.00] |
| slipY | 2.705 [1.25, 4.00] | 1.918 [1.79, 3.84] | 1.860 [1.69, 2.20] |
| slipK | 4.000 ↑ [2.63, 4.00] | 2.638 [1.37, 4.00] | 2.652 [1.61, 4.00] |
| yawN | 1.783 [0.69, 4.00] | 1.362 [1.02, 2.41] | 1.358 [0.92, 2.61] |
| yawY | 2.413 [1.08, 3.48] | 1.655 [1.41, 2.21] | 1.636 [1.41, 2.15] |
| yawK | 0.250 ↓ [0.25, 0.25] | 0.250 ↓ [0.25, 0.25] | 0.250 ↓ [0.25, 0.26] |
| rateN | 0.250 ↓ [0.25, 0.25] | 0.312 [0.25, 4.00] | 2.725 [1.97, 4.00] |
| rateY | 1.170 [0.25, 2.80] | 0.542 [0.43, 2.01] | 1.468 [1.04, 2.10] |
| rateK | 0.250 ↓ [0.25, 4.00] | 4.000 ↑ [2.59, 4.00] | 1.533 [0.48, 3.92] |
| kt | 1.028 [0.99, 1.10] | 1.034 [0.97, 1.07] | 0.976 [0.92, 1.03] |
| ct | 1.298 [1.05, 1.51] | 1.039 [0.96, 1.10] | 1.012 [0.95, 1.08] |
| bounds binding | 6 | 3 | 2 |
| relative residual | 0.603 | 0.394 | 0.408 |
| scaled κ (parameters not at a bound) | 29.5 | 58.3 | 66.6 |
| the start kept (0 = 1, 1 = 3.6e registered (c), 2 = 3.6e speed-following (c)); costs per start | 0; 6.1048e+3, 6.1048e+3, 6.1048e+3 | 0; 2.2397e+3, 2.2397e+3, 2.2397e+3 | 1; 2.0020e+3, 2.0020e+3, 2.0020e+3 |
| weakest directions | σ 0.0709: yawY 0.78, slipY 0.52, yawN 0.27, rateY 0.21; σ 0.1292: yawN 0.76, slipY -0.55, rateY -0.27, yawY 0.18 | σ 0.0377: yawN 0.56, yawY 0.56, rollY -0.35, rollN 0.33; σ 0.0762: rateY 0.68, rateN 0.61, yawN -0.22, rollN -0.19 | σ 0.0358: yawN 0.56, yawY 0.55, rollY -0.32, rateY 0.32; σ 0.0584: rateN 0.63, rateY 0.63, yawY -0.32, yawN -0.25 |

### R2: the multipliers [5–95 % set-block bootstrap]; ↓ / ↑ = held at the box's low / high bound

| parameter | [4, 9.2) (branch rateN) | [9.2, 10.4) (branch +) | [10.4, ∞) (branch +) |
| --- | --- | --- | --- |
| rollN | 0.250 ↓ [0.25, 0.33] | 0.559 [0.25, 1.43] | 0.654 [0.29, 3.01] |
| rollY | 1.567 [1.43, 2.43] | 1.514 [1.22, 1.92] | 1.483 [1.03, 1.80] |
| rollK | 0.419 [0.25, 0.65] | 0.472 [0.29, 0.59] | 0.620 [0.35, 0.99] |
| slipN | 4.000 ↑ [4.00, 4.00] | 4.000 ↑ [4.00, 4.00] | 4.000 ↑ [3.90, 4.00] |
| slipY | 2.757 [1.40, 4.00] | 1.918 [1.79, 3.84] | 1.860 [1.69, 2.20] |
| slipK | 4.000 ↑ [1.69, 4.00] | 2.638 [1.37, 4.00] | 2.652 [1.61, 4.00] |
| yawN | 1.637 [0.53, 4.00] | 1.362 [1.02, 2.41] | 1.358 [0.92, 2.61] |
| yawY | 2.338 [1.11, 3.65] | 1.655 [1.41, 2.21] | 1.636 [1.41, 2.15] |
| yawK | 0.250 ↓ [0.25, 0.25] | 0.250 ↓ [0.25, 0.25] | 0.250 ↓ [0.25, 0.26] |
| rateN | -1.491 [-3.54, -0.45] | 0.312 [0.25, 4.00] | 2.725 [1.97, 4.00] |
| rateY | 0.250 ↓ [0.25, 1.75] | 0.542 [0.43, 2.01] | 1.468 [1.04, 2.10] |
| rateK | 0.250 ↓ [0.25, 4.00] | 4.000 ↑ [2.59, 4.00] | 1.533 [0.48, 3.92] |
| kt | 1.051 [0.98, 1.14] | 1.034 [0.97, 1.07] | 0.976 [0.92, 1.03] |
| ct | 1.343 [1.02, 1.51] | 1.039 [0.96, 1.10] | 1.012 [0.95, 1.08] |
| bounds binding | 6 | 3 | 2 |
| relative residual | 0.597 | 0.394 | 0.408 |
| scaled κ (parameters not at a bound) | 23.2 | 58.3 | 66.6 |
| the start kept (0 = 1, 1 = 3.6e registered (c), 2 = 3.6e speed-following (c); R2 on a branch with a sign flipped: 0 = the branch's 1, 1 = R1's fit with the branch's signs); costs per start | 1; 5.9907e+3, 5.9907e+3 | 0; 2.2397e+3, 2.2397e+3, 2.2397e+3 | 1; 2.0020e+3, 2.0020e+3, 2.0020e+3 |
| weakest directions | σ 0.0901: yawY 0.79, slipY 0.49, yawN 0.37, rollK -0.07; σ 0.1488: yawN -0.69, slipY 0.66, rollY 0.24, rateN 0.10 | σ 0.0377: yawN 0.56, yawY 0.56, rollY -0.35, rollN 0.33; σ 0.0762: rateY 0.68, rateN 0.61, yawN -0.22, rollN -0.19 | σ 0.0358: yawN 0.56, yawY 0.55, rollY -0.32, rateY 0.32; σ 0.0584: rateN 0.63, rateY 0.63, yawY -0.32, yawN -0.25 |
| the branches' relative residuals | + 0.6028, rateN 0.5972 | no flag: R2 = R1 | no flag: R2 = R1 |

- **R3** (the 14-state plant): [4, 9.2): coupling into the ten states 0, largest relative difference of its eight mechanical states from R1's 3.54e-13 (identical; R3 is R1); [9.2, 10.4): coupling into the ten states 0, largest relative difference of its eight mechanical states from R1's 3.09e-13 (identical; R3 is R1); [10.4, ∞): coupling into the ten states 0, largest relative difference of its eight mechanical states from R1's 3.66e-13 (identical; R3 is R1)

