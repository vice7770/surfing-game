# 3.6q known-plant control: Compress (δ scale 0.25, W 20; readable rail sets per bin 11 / 13 / 23; groups 0+1, 2; the sets' reasons {"off:mask":24,"rail:short":26,"rail:mask":48,"off:readable":63,"rail:readable":57,"rail:linearity":15,"slow":58,"off:slowInWindow":4,"rail:slowInWindow":10,"off:linearity":3,"off:short":2})

| group (sets) | truth | worst multiplier error (which) | relative residual | interpolation: max ‖respR − exact‖ / ‖exact‖ | bounds bound | passes |
| --- | --- | --- | --- | --- | --- | --- |
| 0+1 (24) | 1 no change | 0.00 % () | 0.00e+0 | 1.71e-2 | yawK↓ rateN↓ rateK↑ | yes |
| 0+1 (24) | 2 p* | 0.00 % (rateK) | 7.67e-16 | 9.61e-3 | — | yes |
| 0+1 (24) | 3 bound test | 110.53 % (yawN) | 2.50e-1 | 1.47e-2 | slipK↓ rateN↓ rateK↓ slipN↑ yawN↑ | (reported) |
| 2 (23) | 1 no change | 0.00 % (rateY) | 3.71e-16 | 2.01e-4 | rollN↓ rollK↓ yawK↓ rateK↓ slipN↑ | yes |
| 2 (23) | 2 p* | 0.00 % (slipK) | 9.37e-16 | 1.37e-4 | — | yes |
| 2 (23) | 3 bound test | 400.00 % (slipK) | 2.18e-1 | 2.73e-4 | yawY↓ rateN↓ rateK↓ slipN↑ slipK↑ | (reported) |

**Compress: the control passes.**
