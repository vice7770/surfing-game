# 3.9q phase 11 (b): the fins' accounting on `p11x4` (amendment S.6; `tools/p11fins.py`)

Seeds [1, 2, 3, 4, 5, 6, 7, 8], the dose x4 (S0 and S1-S5 carry it). The law: Helmbold's slope 1.971 /rad at AR 1.39; 9.42 N/deg per fin fully immersed at 7.5 m/s; S0 = 113.1 N/deg for three.

## band (placed): 883 steps

- **The replica** (the tap's fins on the board's side axis against the `b` row's `Ffin`, steps over 20 N): ratio p50 0.996 (p25-p75 0.864-1.087), correlation 0.970.
- **The replica by the yaw rate** (|world yaw rate| bin: steps; tap/`b` p50 at the frame's end / its start; share of steps whose `b` lies between the two taps): 0+ rad/s: 54; 0.97 / 1.01; 0.56; 0.2+ rad/s: 89; 0.98 / 1.01; 0.49; 0.5+ rad/s: 110; 1.05 / 1.04; 0.40; 1+ rad/s: 154; 0.96 / 0.95; 0.27.
- **left fin**: immersed p50 1.00, under 0.5 on 0.055 of steps, 0 on 0.026; void fraction p50 0.000, p90 0.040; chord speed p50 6.28 m/s; |attack| p50 3.1, p90 4.3 deg, over 16 deg on 0.000, over 18 on 0.000
- **right fin**: immersed p50 1.00, under 0.5 on 0.028 of steps, 0 on 0.020; void fraction p50 0.000, p90 0.042; chord speed p50 6.29 m/s; |attack| p50 3.0, p90 4.0 deg, over 16 deg on 0.000, over 18 on 0.000
- **centre fin**: immersed p50 1.00, under 0.5 on 0.014 of steps, 0 on 0.008; void fraction p50 0.000, p90 0.042; chord speed p50 6.27 m/s; |attack| p50 0.5, p90 1.7 deg, over 16 deg on 0.000, over 18 on 0.000

| step | N per degree of the board's centre slip (OLS, 841 steps with |bc| <= 20 deg) | correlation |
|---|---|---|
| S0 the law at 7.5 m/s, fully immersed, attack = slip | 113.1 | - |
| S1 + the chord speed as ridden | 99.57 | 0.937 |
| S2 + the immersion | 91.90 | 0.939 |
| S3 + the toe | 93.38 | 0.939 |
| S4 + the rotation (omega x r) | 13.87 | 0.530 |
| S5 + the flow at the fin (the linear law on the attack as ridden) | 5.23 | 0.679 |
| S6 the law as called (stall, drag) | 5.33 | 0.682 |
| S7 the board's mean fin force (`b` Ffin) | 5.74 | 0.716 |

- **On the fins' own attack** (OLS against S5, the linear law on each fin's attack as ridden; 1.00 = the law's slope): the law as called 1.02 (correlation 1.000); the board's mean fin force 1.01 (correlation 0.969).

- **The attack's parts on steps with |bc| >= 4 deg** (signed with the slip, all three fins, p50 / p25-p75, deg): the centre slip 6.1 (5.1 to 7.6); the toe -0.0 (-2.9 to 3.0); the rotation -5.2 (-7.3 to -3.8); the flow difference -0.9 (-1.2 to 0.1)
- **Binned as phase 10 read it** (the fins against the slip, p50 N; |bc| p50): 0+ deg: -2 N (tap -1) at 0.6 deg, -3.0 N/deg; 1+ deg: -1 N (tap -0) at 1.5 deg, -0.6 N/deg; 2+ deg: 13 N (tap 13) at 2.9 deg, 4.4 N/deg; 4+ deg: 35 N (tap 38) at 5.6 deg, 6.2 N/deg; 8+ deg: 57 N (tap 42) at 9.5 deg, 6.0 N/deg

## hold (placed): 691 steps

- **The replica** (the tap's fins on the board's side axis against the `b` row's `Ffin`, steps over 20 N): ratio p50 4.782 (p25-p75 2.695-7.024), correlation 0.750.
- **The replica by the yaw rate** (|world yaw rate| bin: steps; tap/`b` p50 at the frame's end / its start; share of steps whose `b` lies between the two taps): 0+ rad/s: 63; 3.30 / 3.35; 0.06; 0.2+ rad/s: 141; 3.34 / 3.66; 0.04; 0.5+ rad/s: 181; 5.45 / 5.58; 0.04; 1+ rad/s: 102; 6.39 / 6.85; 0.03.
- **left fin**: immersed p50 1.00, under 0.5 on 0.074 of steps, 0 on 0.042; void fraction p50 0.000, p90 0.034; chord speed p50 6.19 m/s; |attack| p50 3.1, p90 9.9 deg, over 16 deg on 0.000, over 18 on 0.000
- **right fin**: immersed p50 1.00, under 0.5 on 0.026 of steps, 0 on 0.019; void fraction p50 0.000, p90 0.034; chord speed p50 6.09 m/s; |attack| p50 3.8, p90 6.8 deg, over 16 deg on 0.001, over 18 on 0.000
- **centre fin**: immersed p50 1.00, under 0.5 on 0.020 of steps, 0 on 0.017; void fraction p50 0.000, p90 0.035; chord speed p50 6.13 m/s; |attack| p50 3.5, p90 7.6 deg, over 16 deg on 0.003, over 18 on 0.001

| step | N per degree of the board's centre slip (OLS, 683 steps with |bc| <= 20 deg) | correlation |
|---|---|---|
| S0 the law at 7.5 m/s, fully immersed, attack = slip | 113.1 | - |
| S1 + the chord speed as ridden | 58.08 | 0.842 |
| S2 + the immersion | 50.08 | 0.825 |
| S3 + the toe | 51.68 | 0.829 |
| S4 + the rotation (omega x r) | 38.51 | 0.402 |
| S5 + the flow at the fin (the linear law on the attack as ridden) | 28.32 | 0.306 |
| S6 the law as called (stall, drag) | 28.85 | 0.306 |
| S7 the board's mean fin force (`b` Ffin) | 3.66 | 0.235 |

- **On the fins' own attack** (OLS against S5, the linear law on each fin's attack as ridden; 1.00 = the law's slope): the law as called 1.02 (correlation 1.000); the board's mean fin force 0.13 (correlation 0.754).

- **The attack's parts on steps with |bc| >= 4 deg** (signed with the slip, all three fins, p50 / p25-p75, deg): the centre slip 5.8 (4.8 to 7.5); the toe -0.0 (-2.9 to 3.0); the rotation -3.0 (-4.6 to 1.4); the flow difference -1.3 (-3.0 to -0.8)
- **Binned as phase 10 read it** (the fins against the slip, p50 N; |bc| p50): 0+ deg: 6 N (tap -15) at 0.5 deg, 11.5 N/deg; 1+ deg: -4 N (tap 10) at 1.6 deg, -2.6 N/deg; 2+ deg: 3 N (tap 88) at 2.8 deg, 0.9 N/deg; 4+ deg: 35 N (tap 154) at 5.4 deg, 6.4 N/deg; 8+ deg: -5 N (tap 95) at 10.8 deg, -0.5 N/deg

## his way: 868 steps

- **The replica** (the tap's fins on the board's side axis against the `b` row's `Ffin`, steps over 20 N): ratio p50 0.948 (p25-p75 0.851-1.067), correlation 0.969.
- **The replica by the yaw rate** (|world yaw rate| bin: steps; tap/`b` p50 at the frame's end / its start; share of steps whose `b` lies between the two taps): 0+ rad/s: 29; 1.04 / 1.03; 0.55; 0.2+ rad/s: 60; 0.93 / 0.97; 0.48; 0.5+ rad/s: 17; 0.74 / 0.85; 0.29; 1+ rad/s: 8; 0.92 / 0.87; 0.50.
- **left fin**: immersed p50 1.00, under 0.5 on 0.000 of steps, 0 on 0.000; void fraction p50 0.000, p90 0.022; chord speed p50 7.53 m/s; |attack| p50 3.0, p90 3.4 deg, over 16 deg on 0.014, over 18 on 0.014
- **right fin**: immersed p50 1.00, under 0.5 on 0.006 of steps, 0 on 0.005; void fraction p50 0.000, p90 0.022; chord speed p50 7.50 m/s; |attack| p50 3.0, p90 3.4 deg, over 16 deg on 0.028, over 18 on 0.026
- **centre fin**: immersed p50 1.00, under 0.5 on 0.000 of steps, 0 on 0.000; void fraction p50 0.000, p90 0.024; chord speed p50 7.46 m/s; |attack| p50 0.1, p90 0.9 deg, over 16 deg on 0.026, over 18 on 0.026

| step | N per degree of the board's centre slip (OLS, 833 steps with |bc| <= 20 deg) | correlation |
|---|---|---|
| S0 the law at 7.5 m/s, fully immersed, attack = slip | 113.1 | - |
| S1 + the chord speed as ridden | 40.96 | 0.804 |
| S2 + the immersion | 38.80 | 0.787 |
| S3 + the toe | 39.16 | 0.789 |
| S4 + the rotation (omega x r) | 13.35 | 0.694 |
| S5 + the flow at the fin (the linear law on the attack as ridden) | 1.91 | 0.299 |
| S6 the law as called (stall, drag) | 1.95 | 0.301 |
| S7 the board's mean fin force (`b` Ffin) | 1.13 | 0.171 |

- **On the fins' own attack** (OLS against S5, the linear law on each fin's attack as ridden; 1.00 = the law's slope): the law as called 1.01 (correlation 1.000); the board's mean fin force 1.00 (correlation 0.970).

- **The attack's parts on steps with |bc| >= 4 deg** (signed with the slip, all three fins, p50 / p25-p75, deg): the centre slip 6.9 (5.2 to 13.4); the toe -0.0 (-2.8 to 2.7); the rotation -4.7 (-6.9 to -3.8); the flow difference -3.0 (-5.6 to -0.5)
- **Binned as phase 10 read it** (the fins against the slip, p50 N; |bc| p50): 0+ deg: 1 N (tap 1) at 0.3 deg, 3.5 N/deg; 1+ deg: 11 N (tap 12) at 1.4 deg, 7.6 N/deg; 2+ deg: 10 N (tap 13) at 2.6 deg, 3.9 N/deg; 4+ deg: -9 N (tap -5) at 5.2 deg, -1.7 N/deg; 8+ deg: 3 N (tap 16) at 14.4 deg, 0.2 N/deg

## up turns: 490 steps

- **The replica** (the tap's fins on the board's side axis against the `b` row's `Ffin`, steps over 20 N): ratio p50 1.174 (p25-p75 0.807-1.376), correlation 0.899.
- **The replica by the yaw rate** (|world yaw rate| bin: steps; tap/`b` p50 at the frame's end / its start; share of steps whose `b` lies between the two taps): 0+ rad/s: 14; 1.12 / 1.09; 0.00; 0.2+ rad/s: 37; 1.17 / 1.16; 0.03; 0.5+ rad/s: 45; 1.42 / 1.38; 0.07; 1+ rad/s: 38; 0.75 / 0.80; 0.13.
- **left fin**: immersed p50 0.91, under 0.5 on 0.057 of steps, 0 on 0.010; void fraction p50 0.000, p90 0.000; chord speed p50 9.31 m/s; |attack| p50 3.1, p90 3.6 deg, over 16 deg on 0.000, over 18 on 0.000
- **right fin**: immersed p50 1.00, under 0.5 on 0.000 of steps, 0 on 0.000; void fraction p50 0.000, p90 0.000; chord speed p50 9.30 m/s; |attack| p50 2.8, p90 3.1 deg, over 16 deg on 0.000, over 18 on 0.000
- **centre fin**: immersed p50 1.00, under 0.5 on 0.000 of steps, 0 on 0.000; void fraction p50 0.000, p90 0.000; chord speed p50 9.29 m/s; |attack| p50 0.4, p90 1.1 deg, over 16 deg on 0.000, over 18 on 0.000

| step | N per degree of the board's centre slip (OLS, 472 steps with |bc| <= 20 deg) | correlation |
|---|---|---|
| S0 the law at 7.5 m/s, fully immersed, attack = slip | 113.1 | - |
| S1 + the chord speed as ridden | 129.81 | 0.994 |
| S2 + the immersion | 127.50 | 0.995 |
| S3 + the toe | 131.90 | 0.994 |
| S4 + the rotation (omega x r) | 69.90 | 0.799 |
| S5 + the flow at the fin (the linear law on the attack as ridden) | 4.40 | 0.477 |
| S6 the law as called (stall, drag) | 4.49 | 0.481 |
| S7 the board's mean fin force (`b` Ffin) | 5.77 | 0.632 |

- **On the fins' own attack** (OLS against S5, the linear law on each fin's attack as ridden; 1.00 = the law's slope): the law as called 1.01 (correlation 1.000); the board's mean fin force 0.94 (correlation 0.953).

- **The attack's parts on steps with |bc| >= 4 deg** (signed with the slip, all three fins, p50 / p25-p75, deg): the centre slip 6.0 (4.5 to 8.2); the toe 0.0 (-2.6 to 1.7); the rotation -3.3 (-4.2 to -2.6); the flow difference -1.9 (-4.0 to 0.5)
- **Binned as phase 10 read it** (the fins against the slip, p50 N; |bc| p50): 0+ deg: 2 N (tap -2) at 0.5 deg, 4.0 N/deg; 1+ deg: -3 N (tap -11) at 1.3 deg, -2.6 N/deg; 2+ deg: 4 N (tap -2) at 2.3 deg, 1.5 N/deg; 4+ deg: 48 N (tap 35) at 6.1 deg, 7.9 N/deg; 8+ deg: 53 N (tap 36) at 10.6 deg, 5.0 N/deg

