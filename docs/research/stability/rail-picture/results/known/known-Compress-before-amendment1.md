# 3.6q known-plant control: Compress (δ scale 0.25, W 20; readable rail sets per bin 21 / 13 / 23; groups 0, 1, 2; the sets' reasons {"off:mask":24,"rail:short":26,"rail:mask":48,"off:readable":63,"rail:readable":57,"rail:linearity":15,"slow":58,"off:linearity":3,"off:short":2})

| group (sets) | truth | worst multiplier error (which) | relative residual | interpolation: max ‖respR − exact‖ / ‖exact‖ | bounds bound | passes |
| --- | --- | --- | --- | --- | --- | --- |
| 0 (21) | 1 no change | 0.00 % () | NaN | NaN | rollN↓ rollK↓ yawK↓ rateN↓ slipN↑ | **no** |
| 0 (21) | 2 p* | 700.00 % (slipN) | NaN | NaN | rollN↓ rollK↓ yawK↓ rateN↓ slipN↑ | **no** |
| 0 (21) | 3 bound test | 827.69 % (rateK) | NaN | NaN | rollN↓ rollK↓ yawK↓ rateN↓ slipN↑ | (reported) |
| 1 (13) | 1 no change | 0.19 % (rateY) | 4.86e-4 | 5.12e-4 | yawK↓ rateN↓ rateK↑ | yes |
| 1 (13) | 2 p* | 0.34 % (slipK) | 6.20e-4 | 6.48e-4 | — | yes |
| 1 (13) | 3 bound test | 74.31 % (rollN) | 1.25e-1 | 4.39e-4 | slipK↓ rateN↓ rateK↓ slipN↑ | (reported) |
| 2 (23) | 1 no change | 0.33 % (rollN) | 1.80e-4 | 2.01e-4 | rollK↓ rateK↓ slipN↑ | yes |
| 2 (23) | 2 p* | 0.09 % (slipK) | 1.19e-4 | 1.37e-4 | — | yes |
| 2 (23) | 3 bound test | 400.00 % (slipK) | 2.18e-1 | 2.73e-4 | yawY↓ rateN↓ rateK↓ slipN↑ slipK↑ | (reported) |

**Compress: the control fails.**
