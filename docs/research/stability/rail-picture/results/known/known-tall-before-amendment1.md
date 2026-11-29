# 3.6q known-plant control: tall (δ scale 0.25, W 20; readable rail sets per bin 15 / 14 / 7; groups 0, 1+2; the sets' reasons {"off:linearity":21,"rail:mask":134,"rail:short":10,"off:readable":63,"rail:readable":36,"slow":42,"rail:linearity":20,"off:mask":4})

| group (sets) | truth | worst multiplier error (which) | relative residual | interpolation: max ‖respR − exact‖ / ‖exact‖ | bounds bound | passes |
| --- | --- | --- | --- | --- | --- | --- |
| 0 (15) | 1 no change | 17.82 % (rateN) | 2.78e-3 | 1.22e-2 | slipN↑ | **no** |
| 0 (15) | 2 p* | 1.02 % (yawY) | 4.16e-3 | 8.64e-3 | — | **no** |
| 0 (15) | 3 bound test | 110.53 % (yawN) | 2.07e-1 | 1.10e-2 | slipK↓ rateN↓ rateK↓ slipN↑ yawN↑ | (reported) |
| 1+2 (21) | 1 no change | 0.18 % (rateN) | 1.75e-4 | 1.87e-4 | slipN↑ | yes |
| 1+2 (21) | 2 p* | 0.21 % (yawY) | 4.18e-4 | 6.85e-4 | — | yes |
| 1+2 (21) | 3 bound test | 88.08 % (rollN) | 1.59e-1 | 2.39e-4 | rateN↓ rateK↓ slipN↑ | (reported) |

**tall: the control fails.**
