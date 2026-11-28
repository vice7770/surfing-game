# 3.6n fit, Compress (fitting set: twins/big_s1.jsonl, twins/big_s2.jsonl, twins/big_s3.jsonl, heldout/big_s4.jsonl, heldout/big_s5.jsonl)

- open sets passing over 1.0 s at ≥ 4 m/s: 87 (39 ankle, 48 twist); below 4 m/s, excluded: 2
- per seed: s1 22, s2 19, s3 22, s4 14, s5 10
- 3.6e's bins: [4, 8.7) 33 sets (14 ankle), median 7.17 m/s; [8.7, 10.1) 26 sets (12 ankle), median 9.30 m/s; [10.1, ∞) 28 sets (13 ankle), median 10.46 m/s
- rails at the kick ticks: largest |rail| 0.0000 rad; held at 1: Ix, Iz, J, lower, upper

## The fits (in-sample, seeds 1–5)

| bin | sets | relative residual: shipped → R1 / R2 / R3 | in-sample e, median: shipped (speed-following) / R1 / R2 / FIR | median ratio to shipped: R1 / R2 / FIR | better than shipped: R1 / R2 | κ R1 / R2 |
| --- | --- | --- | --- | --- | --- | --- |
| [4, 8.7) | 33 | 1.012 → 0.630 / 0.616 / = R1 | 1.058 / 0.524 / 0.526 / 0.603 | 0.518 / 0.513 / 0.606 | 32 / 30 of 33 | 47.6 / 46.8 |
| [8.7, 10.1) | 26 | 0.946 → 0.557 / 0.557 / = R1 | 1.008 / 0.432 / 0.432 / 0.505 | 0.443 / 0.443 / 0.535 | 24 / 24 of 26 | 44.4 / 44.4 |
| [10.1, ∞) | 28 | 0.599 → 0.414 / 0.414 / = R1 | 0.988 / 0.351 / 0.351 / 0.329 | 0.371 / 0.371 / 0.332 | 28 / 28 of 28 | 49.5 / 49.5 |

### R1: the multipliers [5–95 % set-block bootstrap]; ↓ / ↑ = held at the box's low / high bound

| parameter | [4, 8.7) | [8.7, 10.1) | [10.1, ∞) |
| --- | --- | --- | --- |
| rollN | 0.250 ↓ [0.25, 0.25] | 1.726 [1.53, 2.14] | 0.250 ↓ [0.25, 2.46] |
| rollY | 1.464 [1.36, 2.76] | 0.535 [0.25, 0.81] | 2.080 [1.65, 3.70] |
| rollK | 0.250 ↓ [0.25, 2.55] | 0.995 [0.75, 1.54] | 0.250 ↓ [0.25, 0.25] |
| slipN | 4.000 ↑ [3.54, 4.00] | 3.060 [2.32, 3.45] | 4.000 ↑ [4.00, 4.00] |
| slipY | 2.346 [1.78, 3.36] | 2.079 [1.50, 2.49] | 3.010 [2.97, 4.00] |
| slipK | 2.368 [0.75, 3.95] | 3.046 [1.85, 4.00] | 2.986 [1.52, 4.00] |
| yawN | 3.719 [3.10, 4.00] | 1.413 [0.99, 1.83] | 1.914 [1.50, 4.00] |
| yawY | 3.569 [2.86, 4.00] | 2.086 [1.67, 2.33] | 2.369 [2.02, 3.82] |
| yawK | 0.250 ↓ [0.25, 0.76] | 0.250 ↓ [0.25, 0.75] | 0.250 ↓ [0.25, 0.25] |
| rateN | 0.250 ↓ [0.25, 4.00] | 0.250 ↓ [0.25, 0.30] | 2.186 [1.82, 4.00] |
| rateY | 2.141 [0.95, 2.93] | 0.866 [0.33, 1.62] | 2.772 [2.54, 4.00] |
| rateK | 2.319 [0.25, 4.00] | 4.000 ↑ [2.50, 4.00] | 0.250 ↓ [0.25, 4.00] |
| kt | 0.830 [0.65, 1.13] | 0.959 [0.88, 1.00] | 1.067 [0.98, 1.06] |
| ct | 1.902 [1.45, 2.00] | 1.181 [1.00, 1.30] | 0.926 [0.83, 1.05] |
| bounds binding | 5 | 3 | 5 |
| relative residual | 0.630 | 0.557 | 0.414 |
| scaled κ (parameters not at a bound) | 47.6 | 44.4 | 49.5 |
| the start kept (0 = 1, 1 = 3.6e registered (c), 2 = 3.6e speed-following (c)); costs per start | 0; 6.2944e+3, 6.2944e+3, 6.2944e+3 | 0; 3.8657e+3, 3.8657e+3, 3.8657e+3 | 2; 2.3070e+3, 2.3070e+3, 2.3070e+3 |
| weakest directions | σ 0.0458: yawY 0.78, yawN 0.59, rateY 0.17, rollY -0.10; σ 0.1261: slipY 0.80, yawN -0.45, yawY 0.32, rollY 0.17 | σ 0.0507: yawY 0.65, yawN 0.62, slipY 0.23, slipN 0.22; σ 0.0773: slipY -0.62, slipN -0.53, rollN 0.37, rollY -0.37 | σ 0.0385: yawY 0.59, yawN 0.56, rateY 0.45, rateN 0.34; σ 0.0718: rateY 0.59, rateN 0.57, yawN -0.42, yawY -0.37 |

### R2: the multipliers [5–95 % set-block bootstrap]; ↓ / ↑ = held at the box's low / high bound

| parameter | [4, 8.7) (branch rollN,yawK,rateN) | [8.7, 10.1) (branch +) | [10.1, ∞) (branch +) |
| --- | --- | --- | --- |
| rollN | -0.368 [-1.22, -0.25] | 1.726 [1.53, 2.14] | 0.250 ↓ [0.25, 2.46] |
| rollY | 2.022 [1.67, 2.69] | 0.535 [0.25, 0.81] | 2.080 [1.65, 3.70] |
| rollK | 0.250 ↓ [0.25, 0.58] | 0.995 [0.75, 1.54] | 0.250 ↓ [0.25, 0.25] |
| slipN | 4.000 ↑ [3.31, 4.00] | 3.060 [2.32, 3.45] | 4.000 ↑ [4.00, 4.00] |
| slipY | 2.212 [1.50, 3.92] | 2.079 [1.50, 2.49] | 3.010 [2.97, 4.00] |
| slipK | 0.250 ↓ [0.25, 4.00] | 3.046 [1.85, 4.00] | 2.986 [1.52, 4.00] |
| yawN | 3.699 [2.33, 4.00] | 1.413 [0.99, 1.83] | 1.914 [1.50, 4.00] |
| yawY | 3.266 [2.38, 4.00] | 2.086 [1.67, 2.33] | 2.369 [2.02, 3.82] |
| yawK | -1.157 [-4.00, -0.49] | 0.250 ↓ [0.25, 0.75] | 0.250 ↓ [0.25, 0.25] |
| rateN | -0.250 ↓ [-4.00, -0.25] | 0.250 ↓ [0.25, 0.30] | 2.186 [1.82, 4.00] |
| rateY | 2.102 [1.18, 3.42] | 0.866 [0.33, 1.62] | 2.772 [2.54, 4.00] |
| rateK | 0.250 ↓ [0.25, 4.00] | 4.000 ↑ [2.50, 4.00] | 0.250 ↓ [0.25, 4.00] |
| kt | 0.815 [0.64, 1.08] | 0.959 [0.88, 1.00] | 1.067 [0.98, 1.06] |
| ct | 1.708 [1.45, 1.99] | 1.181 [1.00, 1.30] | 0.926 [0.83, 1.05] |
| bounds binding | 5 | 3 | 5 |
| relative residual | 0.616 | 0.557 | 0.414 |
| scaled κ (parameters not at a bound) | 46.8 | 44.4 | 49.5 |
| the start kept (0 = 1, 1 = 3.6e registered (c), 2 = 3.6e speed-following (c); R2 on a branch with a sign flipped: 0 = the branch's 1, 1 = R1's fit with the branch's signs); costs per start | 1; 6.0189e+3, 6.0189e+3 | 0; 3.8657e+3, 3.8657e+3, 3.8657e+3 | 2; 2.3070e+3, 2.3070e+3, 2.3070e+3 |
| weakest directions | σ 0.0464: yawY 0.77, yawN 0.60, rateY 0.16, rollY -0.10; σ 0.0872: rollY 0.77, rollN 0.62, yawN 0.11, yawK -0.08 | σ 0.0507: yawY 0.65, yawN 0.62, slipY 0.23, slipN 0.22; σ 0.0773: slipY -0.62, slipN -0.53, rollN 0.37, rollY -0.37 | σ 0.0385: yawY 0.59, yawN 0.56, rateY 0.45, rateN 0.34; σ 0.0718: rateY 0.59, rateN 0.57, yawN -0.42, yawY -0.37 |
| the branches' relative residuals | + 0.6304, rollN 0.6212, yawK 0.6271, rollN,yawK 0.6165, rateN 0.6276, rollN,rateN 0.6206, yawK,rateN 0.6247, rollN,yawK,rateN 0.6164 | no flag: R2 = R1 | no flag: R2 = R1 |

- **R3** (the 14-state plant): [4, 8.7): coupling into the ten states 0, largest relative difference of its eight mechanical states from R1's 1.94e-13 (identical; R3 is R1); [8.7, 10.1): coupling into the ten states 0, largest relative difference of its eight mechanical states from R1's 2.15e-13 (identical; R3 is R1); [10.1, ∞): coupling into the ten states 0, largest relative difference of its eight mechanical states from R1's 4.33e-13 (identical; R3 is R1)

