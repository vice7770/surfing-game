== seed 1
C-T1 T vs 3.9j A0: rows: a 73225, b 73225, both 73225, equal 73225 rides only in a: [] (0); only in b: [] (0) 
C-T2 TT vs T: rows: a 73225, b 73225, both 73225, equal 73225 rides only in a: [] (0); only in b: [] (0) 
== seed 2
C-T1 T vs 3.9j A0: rows: a 99954, b 99954, both 99954, equal 99954 rides only in a: [] (0); only in b: [] (0) 
C-T2 TT vs T: rows: a 99954, b 99954, both 99954, equal 99954 rides only in a: [] (0); only in b: [] (0) 
== seed 3
C-T1 T vs 3.9j A0: rows: a 89392, b 89392, both 89392, equal 89392 rides only in a: [] (0); only in b: [] (0) 
C-T2 TT vs T: rows: a 89392, b 89392, both 89392, equal 89392 rides only in a: [] (0); only in b: [] (0) 
# The hand-over checks on <scratch>/39n/runs/b1, seeds [1, 2, 3]; today's arm for pairing: T (in process)

## C-K1, native K (Ks) against K0
- s2 w11: 12 scripts stood, stand t [19.3833]; none:straight falls at 0.8667 (balance)
- s2 w12: 12 scripts stood, stand t [8.0833]; none:straight falls at 0.75 (balance)
- s3 w10: 12 scripts stood, stand t [7.95]; none:straight falls at 0.7 (balance)
- **C-K1: pass**

## C-K2, the hand-over's moment: KA0 (landing) against Kt (stand), A0, Compress turns
matched Compress turns: 38
| item | KA0 median | Kt median | paired median (n) | limit | within |
|---|---|---|---|---|---|
| H+0.5 | -0.277 | -0.331 | +0.094 (30) | 1.5 | yes |
| M first >= 60 N.m (s) | (none 22) | (none 18) | +0.08 (10) | 0.1 | yes |
| M+0.1 | -1.350 | -0.680 | +0.080 (34) | 10 | yes |
| M+0.2 | +6.390 | +10.840 | -3.455 (32) | 10 | yes |
| M+0.3 | +19.785 | +21.970 | -3.035 (30) | 10 | yes |
| M+0.4 | +22.140 | +17.840 | +5.595 (30) | 10 | yes |
| M+0.5 | +29.450 | +28.145 | -3.100 (30) | 10 | yes |
| vW@1.0 | +6.741 | +7.906 | -1.327 (34) | 0.3 | NO |
| ff@1.0 | +0.642 | +0.553 | +0.076 (34) | 0.05 | NO |
| min res 0..+0.5 | +0.414 | +0.319 | +0.087 (30) | 0.05 | NO |
| min res stick..+0.5 | +0.430 | +0.381 | +0.066 (30) | reported | - |
| falls before tS 1.0, every script and cause | 18 of 228 | 6 of 228 | +12 | 2 | NO |
- **C-K2: FAIL**

## C-K3, the pop-up survives (separations between the hand-over and the stand, where today's arm stood)
- TT: 0 ({})
- Kp: 0 ({})
- KA0: 0 ({})
- Kt: 0 ({})
- Ks: 204 ({1: 72, 2: 72, 3: 60}) (native K: its own catch, reported only)
- **C-K3: pass** (at most 2 per arm and seed; Ks not gated)

## C-K4, the stand on K against today's (paired at tS 0, none:straight per wave)
- Kp - today (n 19): vW -2.672; ff +0.117; res -0.077; pitch deg +24.108; Kp vW +3.197; today vW +5.846; the hand-over before the stand (s): -1.1833 [-1.1834000000000007, -1.1832999999999991]
- KA0 - today (n 19): vW -0.089; ff +0.008; res -0.127; pitch deg +14.907; KA0 vW +5.784; today vW +5.846; the hand-over before the stand (s): -0.4667 [-0.46670000000000034, -0.4665999999999997]
- Kt - today (n 19): vW +0.000; ff +0.000; res +0.000; pitch deg +0.000; Kt vW +5.846; today vW +5.846; the hand-over before the stand (s): +0.0167 [0.016599999999999504, 0.01670000000000016]
- TT - today (n 19): vW +0.000; ff +0.000; res +0.000; pitch deg +0.000; TT vW +5.846; today vW +5.846; the hand-over before the stand (s): -0.4667 [-0.46670000000000034, -0.4665999999999997]

## C-K5, the slow stands on KA0 (stand vW < 4.2 m/s)
- s1 w13: stand vW 4.10; none:straight ('fell', 'balance', 0.9333); 12 of 12 scripts fall before tS 2.0
- s2 w9: stand vW 3.44; none:straight ('fell', 'balance', 0.7667); 12 of 12 scripts fall before tS 2.0

## C-K6, side by side on the waves both waters stand on: Ks (its own catch) against KA0 (today's catch)
- s2 w11 Ks: stand t 19.3833, sea 170.1667, vW 4.071; compress:left fell 1.32 balance; compress:right fell 1.32 balance; compress:straight fell 1.32 balance; crouch:left fell 1.30 balance; crouch:right fell 1.30 balance; crouch:straight fell 1.30 balance; none:left fell 0.87 balance; none:right fell 0.87 balance; none:straight fell 0.87 balance; snap:left fell 1.43 balance; snap:right fell 1.43 balance; snap:straight fell 1.43 balance
- s2 w11 KA0: stand t None, sea None, vW -; no stand
- s2 w12 Ks: stand t 8.0833, sea 166.4333, vW 3.328; compress:left fell 0.78 balance; compress:right fell 0.78 balance; compress:straight fell 0.78 balance; crouch:left fell 1.08 balance; crouch:right fell 1.08 balance; crouch:straight fell 1.08 balance; none:left fell 0.75 balance; none:right fell 0.75 balance; none:straight fell 0.75 balance; snap:left fell 1.05 lost board; snap:right fell 1.05 lost board; snap:straight fell 1.05 lost board
- s2 w12 KA0: stand t 7.2, sea 165.55, vW 6.648; compress:left lasted; compress:right lasted; compress:straight lasted; crouch:left lasted; crouch:right lasted; crouch:straight lasted; none:left lasted; none:right lasted; none:straight lasted; snap:left fell 1.63 balance; snap:right fell 2.00 balance; snap:straight fell 3.80 balance
- s3 w10 Ks: stand t 7.95, sea 172.1833, vW 3.62; compress:left fell 0.72 balance; compress:right fell 0.72 balance; compress:straight fell 0.72 balance; crouch:left fell 1.03 balance; crouch:right fell 1.03 balance; crouch:straight fell 1.03 balance; none:left fell 0.70 balance; none:right fell 0.70 balance; none:straight fell 0.70 balance; snap:left fell 0.72 balance; snap:right fell 0.72 balance; snap:straight fell 0.72 balance
- s3 w10 KA0: stand t 6.8, sea 171.0333, vW 6.728; compress:left lasted; compress:right lasted; compress:straight lasted; crouch:left lasted; crouch:right lasted; crouch:straight lasted; none:left fell 2.90 balance; none:right lasted; none:straight lasted; snap:left fell 2.02 balance; snap:right fell 2.90 lost board; snap:straight fell 3.87 balance

## Kp (pop) beside them: C-K2's items Kp - Kt
matched Compress turns: 38
| item | Kp median | Kt median | paired median (n) | limit | within |
|---|---|---|---|---|---|
| H+0.5 | +0.000 | -0.331 | -0.614 (4) | reported | - |
| M+0.1 | +0.000 | -0.680 | +0.400 (12) | reported | - |
| M+0.2 | +2.175 | +10.840 | -9.965 (8) | reported | - |
| M+0.3 | +2.180 | +21.970 | -22.050 (8) | reported | - |
| M+0.4 | +5.155 | +17.840 | -14.105 (6) | reported | - |
| M+0.5 | +15.015 | +28.145 | -23.510 (4) | reported | - |
| vW@1.0 | +1.442 | +7.906 | -7.162 (18) | reported | - |
| ff@1.0 | +0.982 | +0.553 | +0.492 (18) | reported | - |
| min res 0..+0.5 | +0.444 | +0.319 | +0.177 (4) | reported | - |
| min res stick..+0.5 | +0.473 | +0.381 | +0.091 (4) | reported | - |
| M first >= 60 N.m (s) | (none 18) | (none 18) | - (0) | 0.1 | NO |
- Kp falls before tS 1.0: 126 of 240

**Summary:** C-K1 pass; C-K2 FAIL; C-K3 pass
