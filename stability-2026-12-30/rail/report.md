# The wetter rail (`&railWet=on`) on top of the test version: the quick set

*M1, 30 December 2026. Tree `ccb429348f9b`. Address: `docs/research/stability/address-2026-12-30.txt` with `&comeUp=across&turnForce=on&snapMove=light&wallGlide=on`; the new side has `&railWet=on` behind it. The old side is the set `final` (its 26 rides are the same on this tree). 26 rides a side; the twin of the new side is still on its way.*

**In one line: 6 rides worse, none better, 20 neither.** Worse: falls 0.25 s or more sooner, lasted and now falls, or lowest reserve down by more than 0.10.

| group | rides on both sides | last 5 s, before | last 5 s, with it | worse | better | middle of the change of the fall, s |
| --- | --- | --- | --- | --- | --- | --- |
| tw-ride | 13 | 5 | 5 | 4 | 0 | 0.00 |
| tw-catch | 13 | 0 | 0 | 2 | 0 | -0.03 |
| all | 26 | 5 | 5 | 6 | 0 | -0.03 |

**Worse with it, 6:**

| ride | before | with it | lowest reserve | why |
| --- | --- | --- | --- | --- |
| tw-ride:none:straight | falls at 3.93 s (balance) | falls at 3.00 s (balance) | 0.000 to 0.008 | 0.93 s sooner |
| tw-ride:compress:left | falls at 4.53 s (balance) | falls at 4.17 s (balance) | 0.000 to 0.000 | 0.37 s sooner |
| tw-ride:snap:straight | falls at 4.05 s (balance) | falls at 2.37 s (balance) | 0.000 to 0.045 | 1.68 s sooner |
| tw-ride:snap:left | falls at 2.90 s (balance) | falls at 2.03 s (balance) | 0.000 to 0.121 | 0.87 s sooner |
| tw-catch:crouch:straight | falls at 3.68 s (balance) | falls at 3.67 s (wave) | 0.123 to 0.021 | lowest reserve 0.123 to 0.021 |
| tw-catch:snap:left | falls at 3.40 s (balance) | falls at 3.13 s (wave) | 0.000 to 0.000 | 0.27 s sooner |

**Better with it, 0:**

Not counted as better: tw-ride:snap:left (its lowest reserve is higher only because it falls sooner).

Neither: 20. 0 rides only on the new side, 0 only on the old one.

## How far round

Course: plus is round toward the side steered to.

| ride | course after 0.5 s, deg | after 1.0 s, deg | quickest turning, deg/s |
| --- | --- | --- | --- |
| tw-ride:none:left | 10.0 to 4.9 | 37.0 to 29.8 | 167 to 167 |
| tw-ride:none:right | -15.9 to -10.7 | -8.8 to -1.6 | 50 to 43 |
| tw-ride:crouch:left | 2.6 to 1.9 | 32.6 to 29.5 | 146 to 144 |
| tw-ride:crouch:right | -4.8 to -3.8 | 11.7 to 14.1 | 67 to 69 |
| tw-ride:compress:left | 4.2 to 3.8 | 42.5 to 39.2 | 145 to 136 |
| tw-ride:compress:right | -3.0 to -1.8 | 12.3 to 14.4 | 54 to 68 |
| tw-ride:snap:left | 22.1 to 21.8 | 49.7 to 45.5 | 190 to 151 |
| tw-ride:snap:right | -17.3 to -15.9 | -12.9 to -12.3 | 41 to 33 |
| tw-catch:none:left | -3.9 to -4.2 | 21.1 to 21.0 | 85 to 83 |
| tw-catch:none:right | 0.6 to 1.6 | 29.7 to 31.2 | 121 to 122 |
| tw-catch:crouch:left | 2.9 to 3.0 | 14.4 to 14.9 | 41 to 45 |
| tw-catch:crouch:right | 4.5 to 5.3 | 21.3 to 22.0 | 55 to 58 |
| tw-catch:compress:left | 1.0 to 1.8 | 26.8 to 28.3 | 60 to 60 |
| tw-catch:compress:right | 2.4 to 3.8 | 34.3 to 36.5 | 90 to 99 |
| tw-catch:snap:left | -0.1 to -0.7 | 14.8 to 15.6 | 72 to 80 |
| tw-catch:snap:right | 3.7 to 4.6 | 23.4 to 24.5 | 68 to 73 |

further round after 1.0 s: 11 of 16; the middle one by 0.8 deg
