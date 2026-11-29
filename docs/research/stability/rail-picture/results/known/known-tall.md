# 3.6q known-plant control: tall (δ scale 0.25, W 20; readable rail sets per bin 15 / 14 / 7; groups 0, 1+2; the sets' reasons {"off:linearity":21,"rail:mask":134,"rail:short":10,"off:readable":63,"rail:readable":36,"slow":42,"rail:linearity":20,"off:mask":4})

| group (sets) | truth | worst multiplier error (which) | relative residual | interpolation: max ‖respR − exact‖ / ‖exact‖ | bounds bound | passes |
| --- | --- | --- | --- | --- | --- | --- |
| 0 (15) | 1 no change | 0.00 % (rateK) | 1.33e-15 | 1.22e-2 | rollN↓ yawK↓ rateN↓ rateK↓ slipN↑ slipK↑ | yes |
| 0 (15) | 2 p* | 0.00 % (yawY) | 9.41e-16 | 8.64e-3 | — | yes |
| 0 (15) | 3 bound test | 110.53 % (yawN) | 2.05e-1 | 1.10e-2 | slipK↓ rateN↓ rateK↓ slipN↑ yawN↑ | (reported) |
| 1+2 (21) | 1 no change | 0.00 % () | 0.00e+0 | 1.87e-4 | yawK↓ slipN↑ rateK↑ | yes |
| 1+2 (21) | 2 p* | 0.00 % (slipK) | 4.08e-16 | 6.85e-4 | — | yes |
| 1+2 (21) | 3 bound test | 88.04 % (rollN) | 1.59e-1 | 2.39e-4 | rateN↓ rateK↓ slipN↑ | (reported) |

**tall: the control passes.**
