# 3.6q rail fit: Compress (δ scale 0.25, W 20; readable rail sets per bin 11 / 13 / 23; groups 0+1, 2)

## Compress bins 0+1 (24 sets; 54.0 s; relative residual 0.729 → 0.563; start costs 1218.02, 1218.02; κ 12.222)

| scale | R1 at 0 (bin 1) | fitted at 12° [5–95 %] | bound |
| --- | --- | --- | --- |
| rollN | 1.726 | 2.218 [1.672, 2.884] |  |
| rollY | 0.535 | 0.272 [0.250, 0.709] |  |
| rollK | 0.995 | 0.250 [0.250, 3.636] | ↓ 0.25 |
| slipN | 3.060 | 0.692 [0.511, 1.066] |  |
| slipY | 2.079 | 0.668 [0.414, 1.245] |  |
| slipK | 3.046 | 0.767 [0.250, 4.000] |  |
| yawN | 1.413 | 1.908 [1.298, 2.069] |  |
| yawY | 2.086 | 3.115 [2.372, 3.489] |  |
| yawK | 0.250 | 0.250 [0.250, 0.250] | ↓ 0.25 |
| rateN | 0.250 | 1.307 [0.341, 1.942] |  |
| rateY | 0.866 | 2.776 [1.437, 3.576] |  |
| rateK | 4.000 | 0.250 [0.250, 0.250] | ↓ 0.25 |

In-sample median e: Q 0.384, R1 0.633, today's 0.578; Q / today's 0.649 (better 23 of 24); R1 / today's 0.962. Weakest directions: 0.181 (rateY 0.49, slipY -0.42, rollY -0.38, rateN 0.34); 0.202 (slipY 0.61, slipN 0.43, yawN 0.34, yawY 0.31).

## Compress bins 2 (23 sets; 39.0 s; relative residual 0.737 → 0.579; start costs 1228.53, 1228.53; κ 40.553)

| scale | R1 at 0 (bin 2) | fitted at 12° [5–95 %] | bound |
| --- | --- | --- | --- |
| rollN | 0.250 | 1.155 [0.568, 1.556] |  |
| rollY | 2.080 | 0.250 [0.250, 0.377] | ↓ 0.25 |
| rollK | 0.250 | 0.250 [0.250, 0.426] | ↓ 0.25 |
| slipN | 4.000 | 2.012 [1.552, 2.251] |  |
| slipY | 3.010 | 0.551 [0.250, 0.961] |  |
| slipK | 2.986 | 4.000 [2.931, 4.000] | ↑ 4 |
| yawN | 1.914 | 0.771 [0.627, 1.091] |  |
| yawY | 2.369 | 2.677 [2.495, 3.168] |  |
| yawK | 0.250 | 0.407 [0.250, 4.000] |  |
| rateN | 2.186 | 0.250 [0.250, 0.627] | ↓ 0.25 |
| rateY | 2.772 | 1.144 [0.409, 4.000] |  |
| rateK | 0.250 | 0.871 [0.250, 4.000] |  |

In-sample median e: Q 0.233, R1 0.617, today's 0.597; Q / today's 0.374 (better 22 of 23); R1 / today's 1.053. Weakest directions: 0.056 (yawY 0.59, rateY 0.53, yawK 0.42, rateK -0.34); 0.105 (rateY 0.56, yawY -0.46, yawK -0.43, rollN -0.35).

