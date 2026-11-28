# 3.6q known-plant control: tuck (δ scale 0.25, W 20; readable rail sets per bin 18 / 14 / 4; groups 0, 1+2; the sets' reasons {"off:readable":72,"rail:mask":54,"rail:readable":36,"rail:linearity":12,"rail:short":34,"slow":58,"off:mask":10,"off:linearity":10})

| group (sets) | truth | worst multiplier error (which) | relative residual | interpolation: max ‖respR − exact‖ / ‖exact‖ | bounds bound | passes |
| --- | --- | --- | --- | --- | --- | --- |
| 0 (18) | 1 no change | 19.39 % (rollN) | 1.84e-2 | 4.87e-2 | rollK↓ rateN↓ slipN↑ | **no** |
| 0 (18) | 2 p* | 12.91 % (rateN) | 1.99e-2 | 2.84e-2 | — | **no** |
| 0 (18) | 3 bound test | 386.76 % (rateK) | 3.87e-1 | 2.98e-2 | rollN↓ slipK↓ yawY↓ rateN↓ slipN↑ yawN↑ | (reported) |
| 1+2 (18) | 1 no change | 0.16 % (rateK) | 2.39e-4 | 5.47e-4 | yawK↓ rateN↓ | yes |
| 1+2 (18) | 2 p* | 0.18 % (slipK) | 3.24e-4 | 5.11e-4 | — | yes |
| 1+2 (18) | 3 bound test | 68.75 % (slipK) | 1.44e-1 | 5.72e-4 | slipK↓ rateN↓ rateK↓ slipN↑ | (reported) |

**tuck: the control fails.**
