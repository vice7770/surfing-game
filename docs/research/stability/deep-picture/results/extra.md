# 3.6t extra set (Big seeds 1-3; off = 3.6j's off rows; deep = ?deepPicture=on), deciding nothing

| configuration | drive | balance falls of n | standing at tS 3.0 | heading tS 1.0 -> 3.0 toward the steer: off / arm / paired (n) |
| --- | --- | --- | --- | --- |
| off | none:long | 9 of 18 | 7 | +53.80 / +53.80 / +0.00 (7) |
| off | compress:long | 11 of 18 | 4 | +51.07 / +51.07 / +0.00 (4) |
| off | crouch:long | 11 of 18 | 4 | +33.07 / +33.07 / +0.00 (4) |
| off | none:rev | 8 of 18 | 9 | - |
| off | compress:rev | 11 of 18 | 6 | - |
| off | crouch:rev | 10 of 18 | 5 | - |
| off | release0 | 2 of 18 | 12 | - |
| deep | none:long | 9 of 18 | 7 | +53.80 / +52.55 / -1.25 (7) |
| deep | compress:long | 9 of 18 | 7 | +51.04 / +45.00 / -6.05 (2) |
| deep | crouch:long | 11 of 18 | 2 | +26.57 / +34.34 / +7.77 (2) |
| deep | none:rev | 8 of 18 | 10 | - |
| deep | compress:rev | 10 of 18 | 9 | - |
| deep | crouch:rev | 10 of 18 | 4 | - |
| deep | release0 | 1 of 18 | 13 | - |

3.6i's release.py:

| drive | off: falls < +2.0 s / over the ride (n); course +0.5 / +1.0 s mean | deep: falls < +2.0 s / over the ride (n); course +0.5 / +1.0 s mean |
| --- | --- | --- |
| release0:left\|right | 0 / 0 (0); - / - | 0 / 0 (0); - / - |
| release0.2:left\|right | 6 / 18 (36); +0.00° (29) / +0.00° (20) | 3 / 16 (36); +0.65° (28) / -0.09° (19) |
| release0.4:left\|right | 3 / 15 (36); +0.00° (32) / +0.00° (23) | 3 / 15 (36); +0.06° (32) / -0.02° (23) |
| release0.6:left\|right | 3 / 18 (36); +0.00° (32) / +0.00° (23) | 3 / 18 (36); +0.00° (32) / -0.01° (23) |

release0: deep: 2 of 18 identical to off, 1 balance falls (off 2)
none:left/none:right: deep: 0 of 0 identical to off, 0 balance falls (off 0)
snap:left/snap:right: deep: 0 of 0 identical to off, 0 balance falls (off 0)
