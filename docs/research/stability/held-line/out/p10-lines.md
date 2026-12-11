# 3.9q phase 10 (a): the re-mount at zero turn beside his way (amendment R.3; `tools/p10lines.py`)

Seeds 1,2,3,4,5,6,7,8, Big, A0, 8 s. The re-mount is a test device (R.5).

| script | rides | falls within 2 s (by cause) | balance falls by 8 s | other causes by 8 s | O1 at 6 m/s or more | O2 stalls | O3, s (dropped) | vW tS 3 / 5 / 8 (standing) | nose tS 0.5 / 1 / 1.5 / 2 / 3, deg | yaw rate tS 0.25-2, p50 / p90 deg/s (ride p50s) |
|---|---|---|---|---|---|---|---|---|---|---|
| `hisway` | 40 | 4 {'balance': 4} | 33 | 1 | 0 | 33 | 4.98 (4.80-5.49) (36) | 9.58 (36) / 6.03 (35) / 2.61 (6) | 1.9 / 1.9 / 1.6 / 2.2 / 3.6 | 2.3 / 7.2 |
| `hisway:remount` | 40 | 4 {'balance': 4} | 32 | 1 | 0 | 32 | 4.97 (4.22-5.58) (36) | 9.64 (36) / 6.33 (35) / 2.50 (8) | 2.3 / 2.0 / 1.6 / 2.5 / 3.5 | 1.8 / 4.7 |
| `hisway:remount:board` | 40 | 4 {'balance': 4} | 35 | 1 | 0 | 35 | 5.03 (4.81-5.53) (36) | 9.55 (36) / 6.08 (34) / 2.84 (4) | 2.4 / 2.0 / 1.7 / 2.3 / 3.6 | 1.8 / 5.4 |
| `hisway:remount:rider` | 40 | 4 {'balance': 4} | 34 | 1 | 1 | 33 | 4.95 (4.66-5.39) (35) | 9.59 (35) / 5.94 (34) / 3.27 (5) | 2.9 / 1.9 / 1.9 / 2.1 / 3.7 | 2.6 / 8.2 |

- `hisway:remount`: falls within 2 s 4 against his way's 4 (4 on the same waves as his way's): well above his way: no; O3 paired (arm - his way) 0.03 (-0.02-0.09) s (n 36)
- `hisway:remount:board`: falls within 2 s 4 against his way's 4 (4 on the same waves as his way's): well above his way: no; O3 paired (arm - his way) 0.02 (0.02-0.03) s (n 36)
- `hisway:remount:rider`: falls within 2 s 4 against his way's 4 (3 on the same waves as his way's): well above his way: no; O3 paired (arm - his way) 0.02 (0.00-0.05) s (n 35)

## The reset's sizes (the `pp` rows; p50 (p25-p75) of after - before, or of the value where said)

- `hisway:remount` (40 rides):
  - the board against the surface before: |roll| 0.316 (0.079-0.861) deg, |pitch| 3.173 (1.939-5.571) deg; its centre over the surface 0.051 (0.046-0.054) m before, -0.011 (-0.011--0.011) m after;
  - the board's velocity change: x 0.016 (-0.063-0.163), y 0.063 (-0.001-0.128), z -0.002 (-0.007-0.001) m/s; its angular velocity before |x| 0.379 (0.118-0.641), |y| 0.108 (0.038-0.238), |z| 0.098 (0.047-0.328) rad/s;
  - the rider: |bank| before 0.044 (0.013-0.092) deg (after 0.038 (0.015-0.078)); |bank rate| before 3.460 (1.333-6.213) deg/s (after 0.000 (0.000-0.000)); the ankle's held command before 0.000 (0.000-0.000) rad (after 0.000 (0.000-0.000)); the depth before 0.000 (0.000-0.000) m (after 0.000 (0.000-0.000)); the felt lean before 0.000 (0.000-0.000) deg (after 0.000 (0.000-0.000)); load sense ready before 40 of 40 (after 0);
  - the body's velocity against the board's before: |x| 0.075 (0.035-0.138), |y| 0.106 (0.055-0.121), |z| 0.131 (0.083-0.221) m/s; the reserve before 0.679 (0.572-0.729), after 1.000 (1.000-1.000).
- `hisway:remount:board` (40 rides):
  - the board against the surface before: |roll| 0.316 (0.079-0.861) deg, |pitch| 3.173 (1.939-5.571) deg; its centre over the surface 0.051 (0.046-0.054) m before, -0.011 (-0.011--0.011) m after;
  - the board's velocity change: x 0.016 (-0.063-0.163), y 0.063 (-0.001-0.128), z -0.002 (-0.007-0.001) m/s; its angular velocity before |x| 0.379 (0.118-0.641), |y| 0.108 (0.038-0.238), |z| 0.098 (0.047-0.328) rad/s;
  - the rider: |bank| before 0.044 (0.013-0.092) deg (after 0.044 (0.013-0.092)); |bank rate| before 3.460 (1.333-6.213) deg/s (after 3.460 (1.333-6.213)); the ankle's held command before 0.000 (0.000-0.000) rad (after 0.000 (0.000-0.000)); the depth before 0.000 (0.000-0.000) m (after 0.000 (0.000-0.000)); the felt lean before 0.000 (0.000-0.000) deg (after 0.000 (0.000-0.000)); load sense ready before 40 of 40 (after 40);
  - the body's velocity against the board's before: |x| 0.075 (0.035-0.138), |y| 0.106 (0.055-0.121), |z| 0.131 (0.083-0.221) m/s; the reserve before 0.679 (0.572-0.729), after 0.679 (0.572-0.729).
- `hisway:remount:rider` (40 rides):
  - the board against the surface before: |roll| 0.316 (0.079-0.861) deg, |pitch| 3.173 (1.939-5.571) deg; its centre over the surface 0.051 (0.046-0.054) m before, 0.051 (0.046-0.054) m after;
  - the board's velocity change: x 0.000 (0.000-0.000), y 0.000 (0.000-0.000), z 0.000 (0.000-0.000) m/s; its angular velocity before |x| 0.379 (0.118-0.641), |y| 0.108 (0.038-0.238), |z| 0.098 (0.047-0.328) rad/s;
  - the rider: |bank| before 0.044 (0.013-0.092) deg (after 0.038 (0.015-0.078)); |bank rate| before 3.460 (1.333-6.213) deg/s (after 0.000 (0.000-0.000)); the ankle's held command before 0.000 (0.000-0.000) rad (after 0.000 (0.000-0.000)); the depth before 0.000 (0.000-0.000) m (after 0.000 (0.000-0.000)); the felt lean before 0.000 (0.000-0.000) deg (after 0.000 (0.000-0.000)); load sense ready before 40 of 40 (after 0);
  - the body's velocity against the board's before: |x| 0.075 (0.035-0.138), |y| 0.106 (0.055-0.121), |z| 0.131 (0.083-0.221) m/s; the reserve before 0.679 (0.572-0.729), after 1.000 (1.000-1.000).
