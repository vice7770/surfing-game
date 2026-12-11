# 3.9q phase 11 (b): the fins' accounting on `p11x2` (amendment S.6; `tools/p11fins.py`)

Seeds [1, 2, 3, 4, 5, 6, 7, 8], the dose x2 (S0 and S1-S5 carry it). The law: Helmbold's slope 1.971 /rad at AR 1.39; 9.42 N/deg per fin fully immersed at 7.5 m/s; S0 = 56.5 N/deg for three.

## band (placed): 1628 steps

- **The replica** (the tap's fins on the board's side axis against the `b` row's `Ffin`, steps over 20 N): ratio p50 1.001 (p25-p75 0.908-1.073), correlation 0.978.
- **The replica by the yaw rate** (|world yaw rate| bin: steps; tap/`b` p50 at the frame's end / its start; share of steps whose `b` lies between the two taps): 0+ rad/s: 152; 0.96 / 0.97; 0.54; 0.2+ rad/s: 185; 1.02 / 1.00; 0.51; 0.5+ rad/s: 210; 1.01 / 1.04; 0.43; 1+ rad/s: 183; 0.97 / 0.99; 0.45.
- **left fin**: immersed p50 1.00, under 0.5 on 0.031 of steps, 0 on 0.008; void fraction p50 0.000, p90 0.018; chord speed p50 6.22 m/s; |attack| p50 3.0, p90 4.7 deg, over 16 deg on 0.009, over 18 on 0.009
- **right fin**: immersed p50 1.00, under 0.5 on 0.005 of steps, 0 on 0.000; void fraction p50 0.000, p90 0.018; chord speed p50 6.21 m/s; |attack| p50 3.1, p90 4.9 deg, over 16 deg on 0.026, over 18 on 0.023
- **centre fin**: immersed p50 1.00, under 0.5 on 0.000 of steps, 0 on 0.000; void fraction p50 0.000, p90 0.019; chord speed p50 6.17 m/s; |attack| p50 0.5, p90 1.9 deg, over 16 deg on 0.022, over 18 on 0.021

| step | N per degree of the board's centre slip (OLS, 1559 steps with |bc| <= 20 deg) | correlation |
|---|---|---|
| S0 the law at 7.5 m/s, fully immersed, attack = slip | 56.5 | - |
| S1 + the chord speed as ridden | 44.17 | 0.866 |
| S2 + the immersion | 41.86 | 0.868 |
| S3 + the toe | 42.31 | 0.868 |
| S4 + the rotation (omega x r) | 8.27 | 0.584 |
| S5 + the flow at the fin (the linear law on the attack as ridden) | 4.44 | 0.624 |
| S6 the law as called (stall, drag) | 4.52 | 0.627 |
| S7 the board's mean fin force (`b` Ffin) | 4.64 | 0.641 |

- **On the fins' own attack** (OLS against S5, the linear law on each fin's attack as ridden; 1.00 = the law's slope): the law as called 1.01 (correlation 1.000); the board's mean fin force 0.99 (correlation 0.977).

- **The attack's parts on steps with |bc| >= 4 deg** (signed with the slip, all three fins, p50 / p25-p75, deg): the centre slip 6.2 (5.0 to 7.5); the toe 0.0 (-2.9 to 3.0); the rotation -4.7 (-6.5 to -3.6); the flow difference -0.8 (-1.1 to -0.2)
- **Binned as phase 10 read it** (the fins against the slip, p50 N; |bc| p50): 0+ deg: 3 N (tap 2) at 0.5 deg, 6.8 N/deg; 1+ deg: 8 N (tap 8) at 1.5 deg, 5.4 N/deg; 2+ deg: 15 N (tap 15) at 2.9 deg, 5.2 N/deg; 4+ deg: 22 N (tap 25) at 5.6 deg, 4.0 N/deg; 8+ deg: 61 N (tap 54) at 10.4 deg, 5.9 N/deg

## hold (placed): 1356 steps

- **The replica** (the tap's fins on the board's side axis against the `b` row's `Ffin`, steps over 20 N): ratio p50 3.290 (p25-p75 2.273-4.820), correlation 0.795.
- **The replica by the yaw rate** (|world yaw rate| bin: steps; tap/`b` p50 at the frame's end / its start; share of steps whose `b` lies between the two taps): 0+ rad/s: 84; 2.33 / 2.29; 0.08; 0.2+ rad/s: 181; 2.54 / 2.50; 0.03; 0.5+ rad/s: 286; 3.22 / 3.09; 0.03; 1+ rad/s: 355; 4.23 / 4.17; 0.01.
- **left fin**: immersed p50 1.00, under 0.5 on 0.057 of steps, 0 on 0.016; void fraction p50 0.000, p90 0.027; chord speed p50 5.99 m/s; |attack| p50 4.0, p90 10.3 deg, over 16 deg on 0.013, over 18 on 0.011
- **right fin**: immersed p50 1.00, under 0.5 on 0.004 of steps, 0 on 0.004; void fraction p50 0.000, p90 0.026; chord speed p50 5.93 m/s; |attack| p50 3.9, p90 7.3 deg, over 16 deg on 0.013, over 18 on 0.013
- **centre fin**: immersed p50 1.00, under 0.5 on 0.004 of steps, 0 on 0.001; void fraction p50 0.000, p90 0.027; chord speed p50 5.92 m/s; |attack| p50 3.9, p90 8.2 deg, over 16 deg on 0.015, over 18 on 0.013

| step | N per degree of the board's centre slip (OLS, 1317 steps with |bc| <= 20 deg) | correlation |
|---|---|---|
| S0 the law at 7.5 m/s, fully immersed, attack = slip | 56.5 | - |
| S1 + the chord speed as ridden | 24.68 | 0.762 |
| S2 + the immersion | 23.55 | 0.760 |
| S3 + the toe | 23.89 | 0.760 |
| S4 + the rotation (omega x r) | 19.56 | 0.387 |
| S5 + the flow at the fin (the linear law on the attack as ridden) | 14.72 | 0.303 |
| S6 the law as called (stall, drag) | 15.02 | 0.303 |
| S7 the board's mean fin force (`b` Ffin) | 2.38 | 0.190 |

- **On the fins' own attack** (OLS against S5, the linear law on each fin's attack as ridden; 1.00 = the law's slope): the law as called 1.02 (correlation 1.000); the board's mean fin force 0.21 (correlation 0.797).

- **The attack's parts on steps with |bc| >= 4 deg** (signed with the slip, all three fins, p50 / p25-p75, deg): the centre slip 5.3 (4.5 to 6.8); the toe -0.0 (-2.8 to 2.9); the rotation -0.8 (-4.6 to 2.5); the flow difference -1.0 (-2.4 to -0.5)
- **Binned as phase 10 read it** (the fins against the slip, p50 N; |bc| p50): 0+ deg: 1 N (tap 8) at 0.5 deg, 1.2 N/deg; 1+ deg: 2 N (tap 4) at 1.4 deg, 1.2 N/deg; 2+ deg: 5 N (tap 40) at 2.7 deg, 2.0 N/deg; 4+ deg: 40 N (tap 244) at 4.9 deg, 8.3 N/deg; 8+ deg: -27 N (tap -29) at 12.4 deg, -2.1 N/deg

## his way: 1913 steps

- **The replica** (the tap's fins on the board's side axis against the `b` row's `Ffin`, steps over 20 N): ratio p50 0.984 (p25-p75 0.923-1.062), correlation 0.987.
- **The replica by the yaw rate** (|world yaw rate| bin: steps; tap/`b` p50 at the frame's end / its start; share of steps whose `b` lies between the two taps): 0+ rad/s: 88; 0.97 / 0.98; 0.35; 0.2+ rad/s: 88; 0.99 / 0.96; 0.57; 0.5+ rad/s: 70; 0.96 / 1.00; 0.34; 1+ rad/s: 65; 1.01 / 1.03; 0.63.
- **left fin**: immersed p50 1.00, under 0.5 on 0.026 of steps, 0 on 0.010; void fraction p50 0.000, p90 0.043; chord speed p50 7.31 m/s; |attack| p50 3.0, p90 4.1 deg, over 16 deg on 0.037, over 18 on 0.036
- **right fin**: immersed p50 1.00, under 0.5 on 0.000 of steps, 0 on 0.000; void fraction p50 0.000, p90 0.047; chord speed p50 7.30 m/s; |attack| p50 3.0, p90 5.0 deg, over 16 deg on 0.039, over 18 on 0.037
- **centre fin**: immersed p50 1.00, under 0.5 on 0.007 of steps, 0 on 0.004; void fraction p50 0.000, p90 0.044; chord speed p50 7.25 m/s; |attack| p50 0.1, p90 2.6 deg, over 16 deg on 0.037, over 18 on 0.036

| step | N per degree of the board's centre slip (OLS, 1753 steps with |bc| <= 20 deg) | correlation |
|---|---|---|
| S0 the law at 7.5 m/s, fully immersed, attack = slip | 56.5 | - |
| S1 + the chord speed as ridden | 21.38 | 0.727 |
| S2 + the immersion | 19.54 | 0.695 |
| S3 + the toe | 19.95 | 0.699 |
| S4 + the rotation (omega x r) | 5.57 | 0.482 |
| S5 + the flow at the fin (the linear law on the attack as ridden) | 3.21 | 0.546 |
| S6 the law as called (stall, drag) | 3.10 | 0.535 |
| S7 the board's mean fin force (`b` Ffin) | 3.14 | 0.536 |

- **On the fins' own attack** (OLS against S5, the linear law on each fin's attack as ridden; 1.00 = the law's slope): the law as called 0.98 (correlation 0.993); the board's mean fin force 0.98 (correlation 0.978).

- **The attack's parts on steps with |bc| >= 4 deg** (signed with the slip, all three fins, p50 / p25-p75, deg): the centre slip 6.6 (5.1 to 10.4); the toe -0.0 (-2.8 to 2.8); the rotation -5.4 (-8.0 to -3.4); the flow difference -0.3 (-1.3 to 0.3)
- **Binned as phase 10 read it** (the fins against the slip, p50 N; |bc| p50): 0+ deg: 1 N (tap 1) at 0.3 deg, 4.6 N/deg; 1+ deg: 8 N (tap 8) at 1.4 deg, 5.5 N/deg; 2+ deg: 13 N (tap 14) at 2.7 deg, 4.9 N/deg; 4+ deg: 16 N (tap 17) at 5.7 deg, 2.8 N/deg; 8+ deg: 24 N (tap 24) at 13.2 deg, 1.8 N/deg

## up turns: 1203 steps

- **The replica** (the tap's fins on the board's side axis against the `b` row's `Ffin`, steps over 20 N): ratio p50 1.070 (p25-p75 0.908-1.175), correlation 0.991.
- **The replica by the yaw rate** (|world yaw rate| bin: steps; tap/`b` p50 at the frame's end / its start; share of steps whose `b` lies between the two taps): 0+ rad/s: 72; 1.07 / 1.11; 0.32; 0.2+ rad/s: 102; 1.08 / 1.09; 0.14; 0.5+ rad/s: 79; 0.96 / 0.97; 0.10; 1+ rad/s: 60; 1.08 / 1.06; 0.13.
- **left fin**: immersed p50 0.85, under 0.5 on 0.176 of steps, 0 on 0.069; void fraction p50 0.000, p90 0.001; chord speed p50 10.34 m/s; |attack| p50 3.2, p90 3.7 deg, over 16 deg on 0.000, over 18 on 0.000
- **right fin**: immersed p50 1.00, under 0.5 on 0.000 of steps, 0 on 0.000; void fraction p50 0.000, p90 0.001; chord speed p50 10.25 m/s; |attack| p50 2.7, p90 3.0 deg, over 16 deg on 0.000, over 18 on 0.000
- **centre fin**: immersed p50 1.00, under 0.5 on 0.000 of steps, 0 on 0.000; void fraction p50 0.000, p90 0.001; chord speed p50 10.25 m/s; |attack| p50 0.4, p90 1.3 deg, over 16 deg on 0.000, over 18 on 0.000

| step | N per degree of the board's centre slip (OLS, 1203 steps with |bc| <= 20 deg) | correlation |
|---|---|---|
| S0 the law at 7.5 m/s, fully immersed, attack = slip | 56.5 | - |
| S1 + the chord speed as ridden | 94.20 | 0.974 |
| S2 + the immersion | 83.03 | 0.963 |
| S3 + the toe | 92.32 | 0.919 |
| S4 + the rotation (omega x r) | 12.47 | 0.365 |
| S5 + the flow at the fin (the linear law on the attack as ridden) | 8.19 | 0.309 |
| S6 the law as called (stall, drag) | 8.30 | 0.310 |
| S7 the board's mean fin force (`b` Ffin) | 9.27 | 0.355 |

- **On the fins' own attack** (OLS against S5, the linear law on each fin's attack as ridden; 1.00 = the law's slope): the law as called 1.01 (correlation 1.000); the board's mean fin force 0.97 (correlation 0.991).

- **The attack's parts on steps with |bc| >= 4 deg** (signed with the slip, all three fins, p50 / p25-p75, deg): the centre slip 4.4 (4.2 to 4.6); the toe -0.0 (-2.2 to 2.2); the rotation -4.0 (-4.9 to -3.9); the flow difference 0.1 (-0.0 to 0.1)
- **Binned as phase 10 read it** (the fins against the slip, p50 N; |bc| p50): 0+ deg: 1 N (tap -1) at 0.4 deg, 2.9 N/deg; 1+ deg: 8 N (tap 3) at 1.3 deg, 5.9 N/deg; 2+ deg: 3 N (tap -2) at 2.6 deg, 1.3 N/deg; 4+ deg: 12 N (tap 7) at 4.5 deg, 2.7 N/deg

