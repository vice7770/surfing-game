# 3.9q phase 11 (b): the fins' accounting on `p11x1` (amendment S.6; `tools/p11fins.py`)

Seeds [1, 2, 3, 4, 5], the dose x1 (S0 and S1-S5 carry it). The law: Helmbold's slope 1.971 /rad at AR 1.39; 9.42 N/deg per fin fully immersed at 7.5 m/s; S0 = 28.3 N/deg for three.

## band (placed): 1758 steps

- **The replica** (the tap's fins on the board's side axis against the `b` row's `Ffin`, steps over 20 N): ratio p50 0.989 (p25-p75 0.917-1.068), correlation 0.984.
- **The replica by the yaw rate** (|world yaw rate| bin: steps; tap/`b` p50 at the frame's end / its start; share of steps whose `b` lies between the two taps): 0+ rad/s: 109; 0.96 / 1.01; 0.79; 0.2+ rad/s: 164; 0.98 / 0.98; 0.67; 0.5+ rad/s: 210; 1.01 / 1.04; 0.54; 1+ rad/s: 371; 0.99 / 0.98; 0.65.
- **left fin**: immersed p50 1.00, under 0.5 on 0.032 of steps, 0 on 0.005; void fraction p50 0.000, p90 0.010; chord speed p50 6.83 m/s; |attack| p50 3.5, p90 5.9 deg, over 16 deg on 0.008, over 18 on 0.007
- **right fin**: immersed p50 1.00, under 0.5 on 0.013 of steps, 0 on 0.000; void fraction p50 0.000, p90 0.012; chord speed p50 6.87 m/s; |attack| p50 2.8, p90 6.0 deg, over 16 deg on 0.009, over 18 on 0.008
- **centre fin**: immersed p50 1.00, under 0.5 on 0.003 of steps, 0 on 0.001; void fraction p50 0.000, p90 0.012; chord speed p50 6.82 m/s; |attack| p50 0.8, p90 2.6 deg, over 16 deg on 0.009, over 18 on 0.008

| step | N per degree of the board's centre slip (OLS, 1737 steps with |bc| <= 20 deg) | correlation |
|---|---|---|
| S0 the law at 7.5 m/s, fully immersed, attack = slip | 28.3 | - |
| S1 + the chord speed as ridden | 29.57 | 0.941 |
| S2 + the immersion | 27.47 | 0.944 |
| S3 + the toe | 27.72 | 0.943 |
| S4 + the rotation (omega x r) | 5.77 | 0.791 |
| S5 + the flow at the fin (the linear law on the attack as ridden) | 5.04 | 0.755 |
| S6 the law as called (stall, drag) | 5.13 | 0.756 |
| S7 the board's mean fin force (`b` Ffin) | 5.27 | 0.768 |

- **On the fins' own attack** (OLS against S5, the linear law on each fin's attack as ridden; 1.00 = the law's slope): the law as called 1.02 (correlation 1.000); the board's mean fin force 1.01 (correlation 0.983).

- **The attack's parts on steps with |bc| >= 4 deg** (signed with the slip, all three fins, p50 / p25-p75, deg): the centre slip 7.3 (5.6 to 9.9); the toe 0.0 (-2.9 to 3.0); the rotation -5.5 (-8.0 to -3.8); the flow difference -0.7 (-1.0 to 0.4)
- **Binned as phase 10 read it** (the fins against the slip, p50 N; |bc| p50): 0+ deg: -0 N (tap -0) at 0.5 deg, -0.6 N/deg; 1+ deg: 5 N (tap 5) at 1.4 deg, 3.6 N/deg; 2+ deg: 10 N (tap 11) at 2.9 deg, 3.5 N/deg; 4+ deg: 27 N (tap 28) at 5.9 deg, 4.6 N/deg; 8+ deg: 64 N (tap 62) at 10.5 deg, 6.1 N/deg

## hold (placed): 1520 steps

- **The replica** (the tap's fins on the board's side axis against the `b` row's `Ffin`, steps over 20 N): ratio p50 2.137 (p25-p75 1.700-2.948), correlation 0.913.
- **The replica by the yaw rate** (|world yaw rate| bin: steps; tap/`b` p50 at the frame's end / its start; share of steps whose `b` lies between the two taps): 0+ rad/s: 116; 1.63 / 1.62; 0.05; 0.2+ rad/s: 239; 1.86 / 1.80; 0.06; 0.5+ rad/s: 320; 1.95 / 1.94; 0.01; 1+ rad/s: 410; 2.85 / 2.85; 0.02.
- **left fin**: immersed p50 1.00, under 0.5 on 0.009 of steps, 0 on 0.000; void fraction p50 0.000, p90 0.010; chord speed p50 6.50 m/s; |attack| p50 4.2, p90 11.3 deg, over 16 deg on 0.013, over 18 on 0.012
- **right fin**: immersed p50 1.00, under 0.5 on 0.011 of steps, 0 on 0.007; void fraction p50 0.000, p90 0.012; chord speed p50 6.41 m/s; |attack| p50 4.4, p90 7.4 deg, over 16 deg on 0.011, over 18 on 0.010
- **centre fin**: immersed p50 1.00, under 0.5 on 0.000 of steps, 0 on 0.000; void fraction p50 0.000, p90 0.013; chord speed p50 6.41 m/s; |attack| p50 4.6, p90 9.0 deg, over 16 deg on 0.012, over 18 on 0.012

| step | N per degree of the board's centre slip (OLS, 1509 steps with |bc| <= 20 deg) | correlation |
|---|---|---|
| S0 the law at 7.5 m/s, fully immersed, attack = slip | 28.3 | - |
| S1 + the chord speed as ridden | 16.66 | 0.797 |
| S2 + the immersion | 15.77 | 0.787 |
| S3 + the toe | 16.10 | 0.789 |
| S4 + the rotation (omega x r) | 20.15 | 0.544 |
| S5 + the flow at the fin (the linear law on the attack as ridden) | 18.28 | 0.519 |
| S6 the law as called (stall, drag) | 18.63 | 0.518 |
| S7 the board's mean fin force (`b` Ffin) | 6.57 | 0.469 |

- **On the fins' own attack** (OLS against S5, the linear law on each fin's attack as ridden; 1.00 = the law's slope): the law as called 1.02 (correlation 1.000); the board's mean fin force 0.36 (correlation 0.915).

- **The attack's parts on steps with |bc| >= 4 deg** (signed with the slip, all three fins, p50 / p25-p75, deg): the centre slip 5.6 (4.8 to 6.6); the toe 0.0 (-3.0 to 3.0); the rotation 2.0 (-0.9 to 4.5); the flow difference -0.9 (-1.2 to -0.7)
- **Binned as phase 10 read it** (the fins against the slip, p50 N; |bc| p50): 0+ deg: 7 N (tap 4) at 0.5 deg, 12.8 N/deg; 1+ deg: 11 N (tap 30) at 1.5 deg, 7.6 N/deg; 2+ deg: 37 N (tap 73) at 2.9 deg, 13.1 N/deg; 4+ deg: 68 N (tap 206) at 5.1 deg, 13.4 N/deg; 8+ deg: -9 N (tap -2) at 10.7 deg, -0.8 N/deg

## his way: 1935 steps

- **The replica** (the tap's fins on the board's side axis against the `b` row's `Ffin`, steps over 20 N): ratio p50 0.957 (p25-p75 0.908-0.994), correlation 0.987.
- **The replica by the yaw rate** (|world yaw rate| bin: steps; tap/`b` p50 at the frame's end / its start; share of steps whose `b` lies between the two taps): 0+ rad/s: 34; 0.98 / 0.96; 0.41; 0.2+ rad/s: 42; 0.94 / 0.94; 0.33; 0.5+ rad/s: 8; 0.89 / 0.88; 0.12.
- **left fin**: immersed p50 1.00, under 0.5 on 0.000 of steps, 0 on 0.000; void fraction p50 0.000, p90 0.003; chord speed p50 8.61 m/s; |attack| p50 3.0, p90 3.3 deg, over 16 deg on 0.005, over 18 on 0.005
- **right fin**: immersed p50 1.00, under 0.5 on 0.001 of steps, 0 on 0.000; void fraction p50 0.000, p90 0.003; chord speed p50 8.61 m/s; |attack| p50 3.0, p90 3.5 deg, over 16 deg on 0.006, over 18 on 0.006
- **centre fin**: immersed p50 1.00, under 0.5 on 0.000 of steps, 0 on 0.000; void fraction p50 0.000, p90 0.003; chord speed p50 8.55 m/s; |attack| p50 0.1, p90 0.7 deg, over 16 deg on 0.006, over 18 on 0.005

| step | N per degree of the board's centre slip (OLS, 1920 steps with |bc| <= 20 deg) | correlation |
|---|---|---|
| S0 the law at 7.5 m/s, fully immersed, attack = slip | 28.3 | - |
| S1 + the chord speed as ridden | 8.88 | 0.705 |
| S2 + the immersion | 8.75 | 0.699 |
| S3 + the toe | 8.71 | 0.700 |
| S4 + the rotation (omega x r) | 2.48 | 0.445 |
| S5 + the flow at the fin (the linear law on the attack as ridden) | -0.08 | -0.018 |
| S6 the law as called (stall, drag) | -0.09 | -0.018 |
| S7 the board's mean fin force (`b` Ffin) | -0.43 | -0.092 |

- **On the fins' own attack** (OLS against S5, the linear law on each fin's attack as ridden; 1.00 = the law's slope): the law as called 1.01 (correlation 1.000); the board's mean fin force 1.01 (correlation 0.986).

- **The attack's parts on steps with |bc| >= 4 deg** (signed with the slip, all three fins, p50 / p25-p75, deg): the centre slip 6.8 (4.7 to 11.9); the toe 0.0 (-2.7 to 2.7); the rotation -6.7 (-9.1 to -3.8); the flow difference -3.7 (-5.1 to -1.9)
- **Binned as phase 10 read it** (the fins against the slip, p50 N; |bc| p50): 0+ deg: 1 N (tap 1) at 0.2 deg, 4.6 N/deg; 1+ deg: 5 N (tap 5) at 1.3 deg, 4.2 N/deg; 2+ deg: 2 N (tap 1) at 2.7 deg, 0.7 N/deg; 4+ deg: -22 N (tap -18) at 5.4 deg, -4.0 N/deg; 8+ deg: -23 N (tap -19) at 12.9 deg, -1.8 N/deg

## up turns: 2523 steps

- **The replica** (the tap's fins on the board's side axis against the `b` row's `Ffin`, steps over 20 N): ratio p50 1.057 (p25-p75 0.942-1.115), correlation 0.988.
- **The replica by the yaw rate** (|world yaw rate| bin: steps; tap/`b` p50 at the frame's end / its start; share of steps whose `b` lies between the two taps): 0+ rad/s: 57; 1.03 / 0.98; 0.40; 0.2+ rad/s: 148; 1.06 / 1.06; 0.22; 0.5+ rad/s: 114; 1.07 / 1.07; 0.29; 1+ rad/s: 74; 1.05 / 1.02; 0.41.
- **left fin**: immersed p50 0.86, under 0.5 on 0.157 of steps, 0 on 0.048; void fraction p50 0.000, p90 0.000; chord speed p50 10.58 m/s; |attack| p50 3.2, p90 3.8 deg, over 16 deg on 0.000, over 18 on 0.000
- **right fin**: immersed p50 1.00, under 0.5 on 0.000 of steps, 0 on 0.000; void fraction p50 0.000, p90 0.000; chord speed p50 10.51 m/s; |attack| p50 2.7, p90 3.1 deg, over 16 deg on 0.000, over 18 on 0.000
- **centre fin**: immersed p50 1.00, under 0.5 on 0.002 of steps, 0 on 0.000; void fraction p50 0.000, p90 0.000; chord speed p50 10.51 m/s; |attack| p50 0.4, p90 1.3 deg, over 16 deg on 0.000, over 18 on 0.000

| step | N per degree of the board's centre slip (OLS, 2523 steps with |bc| <= 20 deg) | correlation |
|---|---|---|
| S0 the law at 7.5 m/s, fully immersed, attack = slip | 28.3 | - |
| S1 + the chord speed as ridden | 50.92 | 0.982 |
| S2 + the immersion | 47.60 | 0.974 |
| S3 + the toe | 49.06 | 0.948 |
| S4 + the rotation (omega x r) | 13.82 | 0.567 |
| S5 + the flow at the fin (the linear law on the attack as ridden) | 7.07 | 0.439 |
| S6 the law as called (stall, drag) | 7.18 | 0.440 |
| S7 the board's mean fin force (`b` Ffin) | 8.07 | 0.497 |

- **On the fins' own attack** (OLS against S5, the linear law on each fin's attack as ridden; 1.00 = the law's slope): the law as called 1.01 (correlation 1.000); the board's mean fin force 0.99 (correlation 0.988).

- **The attack's parts on steps with |bc| >= 4 deg** (signed with the slip, all three fins, p50 / p25-p75, deg): the centre slip 4.6 (4.3 to 7.4); the toe -0.0 (-2.8 to 2.0); the rotation -4.5 (-5.8 to -3.1); the flow difference -0.0 (-0.7 to 0.4)
- **Binned as phase 10 read it** (the fins against the slip, p50 N; |bc| p50): 0+ deg: -1 N (tap -3) at 0.5 deg, -2.0 N/deg; 1+ deg: 2 N (tap -1) at 1.3 deg, 1.5 N/deg; 2+ deg: 30 N (tap 25) at 2.7 deg, 11.1 N/deg; 4+ deg: 32 N (tap 30) at 4.4 deg, 7.2 N/deg; 8+ deg: 53 N (tap 50) at 11.2 deg, 4.7 N/deg

