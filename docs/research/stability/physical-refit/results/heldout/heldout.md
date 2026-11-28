# 3.6n: the held-out prediction (big_s6.jsonl, big_s7.jsonl; first opened 2026-11-28T21:17:55.877Z)

## Compress: 20 held-out open sets (8 ankle; 0 below 4 m/s excluded); bins [8.7,10.1], 3 / 7 / 10 sets

Median e: shipped following the speed 1.082, held at the kick tick 1.113 (this round's σ); with 3.6e's σ 1.068 / 1.091.

| model | against | median e | median ratio | its 5–95 % (sets resampled by ride and kick) | 25–75 % of the ratios | sets better | passes the bar (≥ 75 % and ≤ 0.5) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R1 bounded (speed-following) | shipL | 0.492 | **0.451** | [0.378, 0.498] | [0.369, 0.498] | 20 of 20 | **yes** |
| R2 bounded, measured signs (speed-following) | shipL | 0.466 | **0.442** | [0.368, 0.499] | [0.363, 0.506] | 20 of 20 | **yes** |
| R3 the 14-state plant (speed-following) | shipL | 0.492 | **0.451** | [0.378, 0.498] | [0.369, 0.498] | 20 of 20 | **yes** |
| the fitting bins' mean response (FIR), seeds 1–5 | shipL | 0.560 | **0.505** | [0.385, 0.590] | [0.395, 0.602] | 20 of 20 | no |
| 3.6e registered fit (c), its σ, against the shipped picture held at the kick tick | shipHE | 0.601 | **0.552** | [0.448, 0.686] | [0.445, 0.696] | 20 of 20 | no |
| 3.6e speed-following fit (c), its σ, against the shipped picture following the speed | shipLE | 0.567 | **0.519** | [0.436, 0.594] | [0.430, 0.605] | 20 of 20 | no |

Beside (decide nothing):

| model | against | median e | median ratio | 5–95 % | 25–75 % | sets better | ≥ 75 % and ≤ 0.5 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R1 against the shipped picture held at the kick tick | shipH | 0.492 | **0.425** | [0.407, 0.474] | [0.396, 0.479] | 20 of 20 | **yes** |
| R2 against the shipped picture held at the kick tick | shipH | 0.466 | **0.425** | [0.396, 0.474] | [0.390, 0.479] | 20 of 20 | **yes** |
| 3.6e registered (c) with this round's σ, against held | shipH | 0.603 | **0.556** | [0.448, 0.687] | [0.445, 0.698] | 20 of 20 | no |
| 3.6e speed-following (c) with this round's σ, against speed-following | shipL | 0.577 | **0.518** | [0.435, 0.597] | [0.429, 0.608] | 20 of 20 | no |
| the FIR against held | shipH | 0.560 | **0.483** | [0.401, 0.562] | [0.399, 0.586] | 20 of 20 | **yes** |

| bin | sets | median ratio R1 / R2 / R3 / FIR (against speed-following) | 3.6e registered (c) / speed-following (c), each by its rule | sets better R1 / R2 |
| --- | --- | --- | --- | --- |
| [4, 8.7) | 3 | 0.477 / 0.478 / 0.477 / 0.590 | 0.476 / 0.774 | 3 / 3 |
| [8.7, 10.1) | 7 | 0.454 / 0.454 / 0.454 / 0.577 | 0.683 / 0.541 | 7 / 7 |
| [10.1, ∞) | 10 | 0.392 / 0.392 / 0.392 / 0.379 | 0.494 / 0.447 | 10 / 10 |

## tuck: 24 held-out open sets (12 ankle; 0 below 4 m/s excluded); bins [8.5,10], 8 / 6 / 10 sets

Median e: shipped following the speed 1.085, held at the kick tick 1.124 (this round's σ); with 3.6e's σ 1.093 / 1.121.

| model | against | median e | median ratio | its 5–95 % (sets resampled by ride and kick) | 25–75 % of the ratios | sets better | passes the bar (≥ 75 % and ≤ 0.5) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R1 bounded (speed-following) | shipL | 0.438 | **0.386** | [0.349, 0.442] | [0.335, 0.469] | 24 of 24 | **yes** |
| R2 bounded, measured signs (speed-following) | shipL | 0.440 | **0.392** | [0.374, 0.442] | [0.363, 0.467] | 24 of 24 | **yes** |
| R3 the 14-state plant (speed-following) | shipL | 0.438 | **0.386** | [0.349, 0.442] | [0.335, 0.469] | 24 of 24 | **yes** |
| the fitting bins' mean response (FIR), seeds 1–5 | shipL | 0.459 | **0.421** | [0.371, 0.457] | [0.328, 0.479] | 24 of 24 | **yes** |
| 3.6e registered fit (c), its σ, against the shipped picture held at the kick tick | shipHE | 0.442 | **0.417** | [0.303, 0.465] | [0.287, 0.468] | 24 of 24 | **yes** |
| 3.6e speed-following fit (c), its σ, against the shipped picture following the speed | shipLE | 0.413 | **0.373** | [0.305, 0.431] | [0.292, 0.447] | 24 of 24 | **yes** |

Beside (decide nothing):

| model | against | median e | median ratio | 5–95 % | 25–75 % | sets better | ≥ 75 % and ≤ 0.5 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R1 against the shipped picture held at the kick tick | shipH | 0.438 | **0.355** | [0.321, 0.415] | [0.309, 0.424] | 24 of 24 | **yes** |
| R2 against the shipped picture held at the kick tick | shipH | 0.440 | **0.354** | [0.342, 0.415] | [0.325, 0.424] | 24 of 24 | **yes** |
| 3.6e registered (c) with this round's σ, against held | shipH | 0.443 | **0.415** | [0.307, 0.467] | [0.291, 0.468] | 24 of 24 | **yes** |
| 3.6e speed-following (c) with this round's σ, against speed-following | shipL | 0.415 | **0.373** | [0.302, 0.432] | [0.292, 0.450] | 24 of 24 | **yes** |
| the FIR against held | shipH | 0.459 | **0.359** | [0.309, 0.437] | [0.281, 0.458] | 24 of 24 | **yes** |

| bin | sets | median ratio R1 / R2 / R3 / FIR (against speed-following) | 3.6e registered (c) / speed-following (c), each by its rule | sets better R1 / R2 |
| --- | --- | --- | --- | --- |
| [4, 8.5) | 8 | 0.370 / 0.407 / 0.370 / 0.471 | 0.317 / 0.325 | 8 / 8 |
| [8.5, 10) | 6 | 0.405 / 0.405 / 0.405 / 0.403 | 0.504 / 0.397 | 6 / 6 |
| [10, ∞) | 10 | 0.390 / 0.390 / 0.390 / 0.364 | 0.363 / 0.415 | 10 / 10 |

## tall: 21 held-out open sets (6 ankle; 0 below 4 m/s excluded); bins [9.2,10.4], 6 / 6 / 9 sets

Median e: shipped following the speed 0.704, held at the kick tick 0.751 (this round's σ); with 3.6e's σ 0.696 / 0.747.

| model | against | median e | median ratio | its 5–95 % (sets resampled by ride and kick) | 25–75 % of the ratios | sets better | passes the bar (≥ 75 % and ≤ 0.5) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R1 bounded (speed-following) | shipL | 0.353 | **0.452** | [0.351, 0.566] | [0.333, 0.575] | 21 of 21 | **yes** |
| R2 bounded, measured signs (speed-following) | shipL | 0.361 | **0.464** | [0.373, 0.566] | [0.343, 0.575] | 21 of 21 | **yes** |
| R3 the 14-state plant (speed-following) | shipL | 0.353 | **0.452** | [0.351, 0.566] | [0.333, 0.575] | 21 of 21 | **yes** |
| the fitting bins' mean response (FIR), seeds 1–5 | shipL | 0.305 | **0.431** | [0.345, 0.511] | [0.323, 0.517] | 20 of 21 | **yes** |
| 3.6e registered fit (c), its σ, against the shipped picture held at the kick tick | shipHE | 0.346 | **0.444** | [0.386, 0.596] | [0.376, 0.662] | 20 of 21 | **yes** |
| 3.6e speed-following fit (c), its σ, against the shipped picture following the speed | shipLE | 0.387 | **0.532** | [0.459, 0.560] | [0.377, 0.603] | 20 of 21 | no |

Beside (decide nothing):

| model | against | median e | median ratio | 5–95 % | 25–75 % | sets better | ≥ 75 % and ≤ 0.5 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R1 against the shipped picture held at the kick tick | shipH | 0.353 | **0.426** | [0.356, 0.564] | [0.320, 0.574] | 21 of 21 | **yes** |
| R2 against the shipped picture held at the kick tick | shipH | 0.361 | **0.430** | [0.356, 0.564] | [0.333, 0.574] | 21 of 21 | **yes** |
| 3.6e registered (c) with this round's σ, against held | shipH | 0.348 | **0.441** | [0.387, 0.597] | [0.365, 0.656] | 20 of 21 | **yes** |
| 3.6e speed-following (c) with this round's σ, against speed-following | shipL | 0.389 | **0.531** | [0.449, 0.558] | [0.376, 0.603] | 20 of 21 | no |
| the FIR against held | shipH | 0.305 | **0.445** | [0.331, 0.523] | [0.282, 0.555] | 20 of 21 | **yes** |

| bin | sets | median ratio R1 / R2 / R3 / FIR (against speed-following) | 3.6e registered (c) / speed-following (c), each by its rule | sets better R1 / R2 |
| --- | --- | --- | --- | --- |
| [4, 9.2) | 6 | 0.384 / 0.418 / 0.384 / 0.468 | 0.436 / 0.552 | 6 / 6 |
| [9.2, 10.4) | 6 | 0.388 / 0.388 / 0.388 / 0.267 | 0.337 / 0.469 | 6 / 6 |
| [10.4, ∞) | 9 | 0.562 / 0.562 / 0.562 / 0.511 | 0.596 / 0.542 | 9 / 9 |

**The bar (Compress decides):** R1, R2, R3 pass.

