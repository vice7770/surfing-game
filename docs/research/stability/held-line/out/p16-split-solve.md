# 3.9q phase 16: the added-mass entry split (amendment X; `tools/p16read.py`)

Wave: `p16h/A0`, Big seeds [1, 2, 3, 4], U.7's 15 rides, standing steps over tS 0-0.5 s; + rolls the board into the face. Means (p50 in brackets), N m.

| script | rides, steps | the entry (tap) | the ledger's qAm | A: ruling 3 wall push | C: implicit added mass | C: entry, explicit | C: entry, implicit | D: submerged plate | B: plate wall |
|---|---|---|---|---|---|---|---|---|---|
| `hisway:slip0` | 15, 450 | -8.2 (-3.8) | -8.2 | 0.0 (0.0) | -4.6 (-0.4) | -3.4 (-2.9) | -0.1 (0.0) | 0.0 (0.0) | 0.0 |
| `hisway:rail10` | 15, 450 | -8.4 (-4.0) | -8.4 | 0.0 (0.0) | -4.9 (-0.6) | -3.4 (-2.9) | -0.1 (0.0) | 0.0 (0.0) | 0.0 |
| `hisway:rail20` | 15, 450 | -8.5 (-4.1) | -8.5 | 0.0 (0.0) | -5.1 (-1.0) | -3.2 (-2.9) | -0.1 (0.0) | 0.0 (0.0) | 0.0 |

**By side** (mean, N m; uphill / downhill):

| script | A: ruling 3 wall push | C: implicit added mass | C: entry, explicit | C: entry, implicit | D: submerged plate |
|---|---|---|---|---|---|
| `hisway:slip0` | 0.0 / 0.0 | 3.7 / -8.3 | -12.6 / 9.2 | 4.0 / -4.2 | 0.0 / 0.0 |
| `hisway:rail10` | 0.0 / 0.0 | 3.5 / -8.4 | -12.5 / 9.1 | 4.0 / -4.2 | 0.0 / 0.0 |
| `hisway:rail20` | 0.0 / 0.0 | 3.3 / -8.4 | -12.3 / 9.1 | 4.0 / -4.2 | 0.0 / 0.0 |

**The patches, per side** (uphill / downhill; m_a and e per substep, mass-weighted acceleration and velocity along the surface normal, + out of the water):

| script | m_a, kg | acceleration along nu, m/s2 | velocity along nu, m/s | added mass gained, kg per substep |
|---|---|---|---|---|
| `hisway:slip0` | 26.5 / 14.2 | 1.46 / 5.06 | -0.570 / -0.382 | 0.1829 / 0.1459 |
| `hisway:rail10` | 26.3 / 13.8 | 1.42 / 5.26 | -0.574 / -0.374 | 0.1816 / 0.1444 |
| `hisway:rail20` | 26.0 / 13.4 | 1.40 / 5.46 | -0.575 / -0.365 | 0.1794 / 0.1437 |

**The forces along the normal, per side** (mean N, uphill / downhill, + out of the water):

| script | A: wall push | C: implicit added mass | C: entry | D: plate |
|---|---|---|---|---|
| `hisway:slip0` | 0 / 0 | -39 / -72 | 77 / 48 | 0 / 0 |
| `hisway:rail10` | 0 / 0 | -37 / -73 | 77 / 47 | 0 / 0 |
| `hisway:rail20` | 0 / 0 | -36 / -73 | 76 / 46 | 0 / 0 |

**Question 3** (every `am` row read above): the most patches in a substep with wall water 0, with the library's acceleration 0; writes at A 0, at B 0.

**X.7, responsible:** each part's mean minus `slip0`'s, against the whole entry's:

- `hisway:rail10`: the entry -0.2; A: ruling 3 wall push 0.0 (-0.00); C: implicit added mass -0.2 (1.25); C: entry, explicit 0.0 (-0.25); C: entry, implicit -0.0 (0.00); D: submerged plate 0.0 (-0.00)
- `hisway:rail20`: the entry -0.3; A: ruling 3 wall push 0.0 (-0.00); C: implicit added mass -0.5 (1.58); C: entry, explicit 0.2 (-0.59); C: entry, implicit -0.0 (0.01); D: submerged plate 0.0 (-0.00)

## Flat water: the captive board (`am-captive.ts`)

+ rolls the board further onto its low rail. Means over each window, N m. The sides are low / high.

| speed, rail | window | roll, deg | the entry, booked | the entry about the board's own centre | own centre: C implicit, low / high | own centre: C entry, low / high | own centre: D, low / high | force N: C implicit, low / high | force N: C entry, low / high | force N: D, low / high | pressure, booked | low side: m_a kg, acceleration m/s2, velocity m/s |
|---|---|---|---|---|---|---|---|---|---|---|---|---|

**Controls 3 and 4:**

