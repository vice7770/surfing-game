# 3.6n fit, tuck (fitting set: twins/big_s1.jsonl, twins/big_s2.jsonl, twins/big_s3.jsonl, heldout/big_s4.jsonl, heldout/big_s5.jsonl)

- open sets passing over 1.0 s at ≥ 4 m/s: 93 (42 ankle, 51 twist); below 4 m/s, excluded: 0
- per seed: s1 28, s2 17, s3 24, s4 19, s5 5
- 3.6e's bins: [4, 8.5) 35 sets (15 ankle), median 7.22 m/s; [8.5, 10) 30 sets (14 ankle), median 9.44 m/s; [10, ∞) 28 sets (13 ankle), median 10.82 m/s
- rails at the kick ticks: largest |rail| 0.0000 rad; held at 1: Ix, Iz, J, lower, upper

## The fits (in-sample, seeds 1–5)

| bin | sets | relative residual: shipped → R1 / R2 / R3 | in-sample e, median: shipped (speed-following) / R1 / R2 / FIR | median ratio to shipped: R1 / R2 / FIR | better than shipped: R1 / R2 | κ R1 / R2 |
| --- | --- | --- | --- | --- | --- | --- |
| [4, 8.5) | 35 | 0.775 → 0.626 / 0.619 / = R1 | 1.116 / 0.585 / 0.561 / 0.562 | 0.434 / 0.470 / 0.467 | 35 / 35 of 35 | 22.9 / 27.3 |
| [8.5, 10) | 30 | 0.753 → 0.642 / 0.642 / = R1 | 1.047 / 0.556 / 0.556 / 0.517 | 0.489 / 0.489 / 0.441 | 26 / 26 of 30 | 16.9 / 16.9 |
| [10, ∞) | 28 | 0.852 → 0.449 / 0.449 / = R1 | 1.039 / 0.418 / 0.418 / 0.343 | 0.386 / 0.386 / 0.305 | 28 / 28 of 28 | 71.5 / 71.5 |

### R1: the multipliers [5–95 % set-block bootstrap]; ↓ / ↑ = held at the box's low / high bound

| parameter | [4, 8.5) | [8.5, 10) | [10, ∞) |
| --- | --- | --- | --- |
| rollN | 0.250 ↓ [0.25, 0.25] | 1.391 [1.12, 1.88] | 0.718 [0.27, 2.15] |
| rollY | 1.651 [1.45, 4.00] | 0.250 ↓ [0.25, 1.08] | 2.203 [1.48, 3.31] |
| rollK | 0.250 ↓ [0.25, 0.25] | 0.967 [0.77, 1.93] | 0.266 [0.25, 1.04] |
| slipN | 4.000 ↑ [3.89, 4.00] | 1.280 [0.76, 1.58] | 3.753 [2.37, 4.00] |
| slipY | 3.964 [3.24, 4.00] | 0.923 [0.40, 1.30] | 4.000 ↑ [2.55, 4.00] |
| slipK | 3.584 [2.51, 4.00] | 1.004 [0.46, 2.22] | 2.449 [0.89, 3.57] |
| yawN | 2.188 [1.37, 4.00] | 1.221 [0.90, 1.58] | 2.242 [1.18, 2.91] |
| yawY | 3.596 [2.19, 4.00] | 2.139 [1.69, 2.58] | 3.149 [2.02, 4.00] |
| yawK | 0.250 ↓ [0.25, 4.00] | 0.250 ↓ [0.25, 2.47] | 0.250 ↓ [0.25, 0.25] |
| rateN | 0.250 ↓ [0.25, 4.00] | 0.250 ↓ [0.25, 0.25] | 1.472 [0.30, 3.52] |
| rateY | 3.721 [1.59, 4.00] | 2.435 [1.71, 3.77] | 3.330 [1.86, 4.00] |
| rateK | 0.250 ↓ [0.25, 4.00] | 0.250 ↓ [0.25, 0.25] | 0.250 ↓ [0.25, 4.00] |
| kt | 0.900 [0.76, 1.03] | 0.930 [0.83, 1.04] | 0.996 [0.96, 1.05] |
| ct | 2.000 ↑ [1.73, 2.00] | 1.457 [1.20, 1.53] | 1.016 [0.97, 1.06] |
| bounds binding | 7 | 4 | 3 |
| relative residual | 0.626 | 0.642 | 0.449 |
| scaled κ (parameters not at a bound) | 22.9 | 16.9 | 71.5 |
| the start kept (0 = 1, 1 = 3.6e registered (c), 2 = 3.6e speed-following (c)); costs per start | 2; 6.5894e+3, 6.5894e+3, 6.5894e+3 | 1; 5.9324e+3, 5.9324e+3, 5.9324e+3 | 2; 2.7083e+3, 2.7083e+3, 2.7083e+3 |
| weakest directions | σ 0.0812: yawY 0.76, yawN 0.61, rateY 0.15, slipK -0.12; σ 0.1818: slipY 0.79, yawN -0.41, rateY 0.28, yawY 0.27 | σ 0.1168: slipY 0.62, yawN -0.46, slipK 0.40, yawY -0.28; σ 0.1235: yawY -0.59, yawN -0.49, slipY -0.44, slipN -0.40 | σ 0.0318: yawN 0.64, yawY 0.62, rateY 0.31, rateN 0.25; σ 0.0661: rateY 0.57, rateN 0.51, rollN -0.42, rollY 0.37 |

### R2: the multipliers [5–95 % set-block bootstrap]; ↓ / ↑ = held at the box's low / high bound

| parameter | [4, 8.5) (branch yawK,rateN) | [8.5, 10) (branch +) | [10, ∞) (branch +) |
| --- | --- | --- | --- |
| rollN | 0.250 ↓ [0.25, 0.25] | 1.391 [1.12, 1.88] | 0.718 [0.27, 2.15] |
| rollY | 1.675 [1.45, 3.13] | 0.250 ↓ [0.25, 1.08] | 2.203 [1.48, 3.31] |
| rollK | 0.250 ↓ [0.25, 0.62] | 0.967 [0.77, 1.93] | 0.266 [0.25, 1.04] |
| slipN | 4.000 ↑ [3.82, 4.00] | 1.280 [0.76, 1.58] | 3.753 [2.37, 4.00] |
| slipY | 4.000 ↑ [3.27, 4.00] | 0.923 [0.40, 1.30] | 4.000 ↑ [2.55, 4.00] |
| slipK | 3.889 [2.13, 4.00] | 1.004 [0.46, 2.22] | 2.449 [0.89, 3.57] |
| yawN | 0.890 [0.53, 4.00] | 1.221 [0.90, 1.58] | 2.242 [1.18, 2.91] |
| yawY | 2.083 [1.44, 4.00] | 2.139 [1.69, 2.58] | 3.149 [2.02, 4.00] |
| yawK | -0.617 [-1.84, -0.25] | 0.250 ↓ [0.25, 2.47] | 0.250 ↓ [0.25, 0.25] |
| rateN | -2.158 [-4.00, -0.97] | 0.250 ↓ [0.25, 0.25] | 1.472 [0.30, 3.52] |
| rateY | 1.550 [0.79, 4.00] | 2.435 [1.71, 3.77] | 3.330 [1.86, 4.00] |
| rateK | 0.250 ↓ [0.25, 0.25] | 0.250 ↓ [0.25, 0.25] | 0.250 ↓ [0.25, 4.00] |
| kt | 0.898 [0.78, 1.02] | 0.930 [0.83, 1.04] | 0.996 [0.96, 1.05] |
| ct | 2.000 ↑ [1.82, 2.00] | 1.457 [1.20, 1.53] | 1.016 [0.97, 1.06] |
| bounds binding | 6 | 4 | 3 |
| relative residual | 0.619 | 0.642 | 0.449 |
| scaled κ (parameters not at a bound) | 27.3 | 16.9 | 71.5 |
| the start kept (0 = 1, 1 = 3.6e registered (c), 2 = 3.6e speed-following (c); R2 on a branch with a sign flipped: 0 = the branch's 1, 1 = R1's fit with the branch's signs); costs per start | 0; 6.4325e+3, 6.4325e+3 | 1; 5.9324e+3, 5.9324e+3, 5.9324e+3 | 2; 2.7083e+3, 2.7083e+3, 2.7083e+3 |
| weakest directions | σ 0.0646: yawY 0.77, yawN 0.59, yawK -0.20, rateY 0.16; σ 0.1684: rateY 0.68, rateN -0.59, slipK -0.32, yawK 0.27 | σ 0.1168: slipY 0.62, yawN -0.46, slipK 0.40, yawY -0.28; σ 0.1235: yawY -0.59, yawN -0.49, slipY -0.44, slipN -0.40 | σ 0.0318: yawN 0.64, yawY 0.62, rateY 0.31, rateN 0.25; σ 0.0661: rateY 0.57, rateN 0.51, rollN -0.42, rollY 0.37 |
| the branches' relative residuals | + 0.6263, yawK 0.6236, rateN 0.6207, yawK,rateN 0.6188 | no flag: R2 = R1 | no flag: R2 = R1 |

- **R3** (the 14-state plant): [4, 8.5): coupling into the ten states 0, largest relative difference of its eight mechanical states from R1's 2.05e-13 (identical; R3 is R1); [8.5, 10): coupling into the ten states 0, largest relative difference of its eight mechanical states from R1's 1.86e-13 (identical; R3 is R1); [10, ∞): coupling into the ten states 0, largest relative difference of its eight mechanical states from R1's 3.23e-13 (identical; R3 is R1)

