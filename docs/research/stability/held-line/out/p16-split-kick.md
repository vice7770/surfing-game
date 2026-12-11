# 3.9q phase 16: the added-mass entry split (amendment X; `tools/p16read.py`)

Wave: `p16/A0`, Big seeds [1, 2, 3, 4], U.7's 15 rides, standing steps over tS 0-0.5 s; + rolls the board into the face. Means (p50 in brackets), N m.

| script | rides, steps | the entry (tap) | the ledger's qAm | A: ruling 3 wall push | C: implicit added mass | C: entry, explicit | C: entry, implicit | D: submerged plate | B: plate wall |
|---|---|---|---|---|---|---|---|---|---|
| `hisway:slip0` | 15, 450 | -12.4 (-4.9) | -12.4 | 0.0 (0.0) | -9.7 (-2.0) | -2.2 (-2.0) | -0.5 (-0.0) | 0.0 (0.0) | 0.0 |
| `hisway:rail10` | 15, 331 | 87.3 (100.5) | 87.3 | 0.0 (0.0) | 86.4 (101.0) | 1.4 (-0.1) | -0.5 (0.1) | 0.0 (0.0) | 0.0 |
| `hisway:rail20` | 15, 209 | 114.6 (132.3) | 114.6 | 0.0 (0.0) | 115.2 (132.2) | 0.2 (-1.4) | -0.7 (0.1) | 0.0 (0.0) | 0.0 |

**By side** (mean, N m; uphill / downhill):

| script | A: ruling 3 wall push | C: implicit added mass | C: entry, explicit | C: entry, implicit | D: submerged plate |
|---|---|---|---|---|---|
| `hisway:slip0` | 0.0 / 0.0 | 1.0 / -10.7 | -11.9 / 9.7 | 3.9 / -4.4 | 0.0 / 0.0 |
| `hisway:rail10` | 0.0 / 0.0 | 75.4 / 11.0 | -15.0 / 16.4 | 5.3 / -5.8 | 0.0 / 0.0 |
| `hisway:rail20` | 0.0 / 0.0 | 100.7 / 14.4 | -22.8 / 23.0 | 8.5 / -9.2 | 0.0 / 0.0 |

**The patches, per side** (uphill / downhill; m_a and e per substep, mass-weighted acceleration and velocity along the surface normal, + out of the water):

| script | m_a, kg | acceleration along nu, m/s2 | velocity along nu, m/s | added mass gained, kg per substep |
|---|---|---|---|---|
| `hisway:slip0` | 26.2 / 15.5 | 0.84 / 5.88 | -0.555 / -0.406 | 0.1814 / 0.1470 |
| `hisway:rail10` | 38.6 / 21.6 | 19.10 / -6.05 | -0.813 / -0.531 | 0.2303 / 0.2330 |
| `hisway:rail20` | 43.3 / 23.1 | 22.35 / -8.62 | -0.951 / -0.423 | 0.3485 / 0.3392 |

**The forces along the normal, per side** (mean N, uphill / downhill, + out of the water):

| script | A: wall push | C: implicit added mass | C: entry | D: plate |
|---|---|---|---|---|
| `hisway:slip0` | 0 / 0 | -22 / -91 | 73 / 51 | 0 / 0 |
| `hisway:rail10` | 0 / 0 | -738 / 131 | 109 / 105 | 0 / 0 |
| `hisway:rail20` | 0 / 0 | -967 / 199 | 173 / 141 | 0 / 0 |

**Question 3** (every `am` row read above): the most patches in a substep with wall water 0, with the library's acceleration 0; writes at A 0, at B 0.

**X.7, responsible:** each part's mean minus `slip0`'s, against the whole entry's:

- `hisway:rail10`: the entry 99.7; A: ruling 3 wall push 0.0 (0.00); C: implicit added mass 96.2 (0.96); C: entry, explicit 3.6 (0.04); C: entry, implicit 0.0 (0.00); D: submerged plate 0.0 (0.00)
- `hisway:rail20`: the entry 127.0; A: ruling 3 wall push 0.0 (0.00); C: implicit added mass 124.9 (0.98); C: entry, explicit 2.3 (0.02); C: entry, implicit -0.2 (-0.00); D: submerged plate 0.0 (0.00)

## Flat water: the captive board (`am-captive.ts`)

+ rolls the board further onto its low rail. Means over each window, N m. The sides are low / high.

| speed, rail | window | roll, deg | the entry, booked | the entry about the board's own centre | own centre: C implicit, low / high | own centre: C entry, low / high | own centre: D, low / high | force N: C implicit, low / high | force N: C entry, low / high | force N: D, low / high | pressure, booked | low side: m_a kg, acceleration m/s2, velocity m/s |
|---|---|---|---|---|---|---|---|---|---|---|---|---|

**Controls 3 and 4:**

