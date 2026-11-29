# 3.6q known-plant control: tuck (δ scale 0.25, W 20; readable rail sets per bin 8 / 14 / 4; groups 0+1+2; the sets' reasons {"off:readable":72,"rail:mask":54,"rail:readable":36,"rail:linearity":12,"rail:short":34,"slow":58,"off:slowInWindow":6,"off:mask":10,"off:linearity":10,"rail:slowInWindow":10})

| group (sets) | truth | worst multiplier error (which) | relative residual | interpolation: max ‖respR − exact‖ / ‖exact‖ | bounds bound | passes |
| --- | --- | --- | --- | --- | --- | --- |
| 0+1+2 (26) | 1 no change | 0.00 % () | 0.00e+0 | 1.52e-2 | rollY↓ yawK↓ rateN↓ rateK↓ | yes |
| 0+1+2 (26) | 2 p* | 0.00 % (rollY) | 1.07e-15 | 8.98e-3 | — | yes |
| 0+1+2 (26) | 3 bound test | 99.64 % (yawN) | 2.73e-1 | 1.16e-2 | slipK↓ rateN↓ rateK↓ slipN↑ | (reported) |

**tuck: the control passes.**
