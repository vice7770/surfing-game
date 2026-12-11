# 3.9q phase 14: the held bank (amendment V; `tools/p14read.py`)

`p14/A0`, Big seeds [1, 2, 3, 4]. Steps standing, tS 0.25-3 s unless said. Moments about f shown x sign(f.t): + banks the board into the face.

## Controls (V.5 3-5)

| script | roll: qAct on qTot + qH, slope, R2 | qAct on qTot alone (the confound), slope, R2 | pitch: mAct on mTot + mH, slope, R2 | mAct on mTot alone, slope, R2 | yaw: yTot + the hand's world-y part on I dw/dt, slope, R2 | yTot alone, slope, R2 | along s on the face: water + body + gravity on M a.s, slope, R2, residual p50 N |
|---|---|---|---|---|---|---|---|
| `hisway:slip0` | -, - (n 0) | -, - | -, - (n 0) | -, - | 1.0038, 0.9999 | 1.0038, 0.9999 (n 2490) | 1.0000, 1.0000, 0.13 (n 1846) |
| `hisway:bank0` | 0.9999, 1.0000 (n 897) | -0.0143, 0.0019 | 1.0000, 0.9997 (n 897) | -0.0010, 0.0000 | 1.0007, 0.9996 | 1.0007, 0.9996 (n 897) | 1.0000, 1.0000, 0.14 (n 707) |
| `hisway:bank7.5` | 0.9998, 1.0000 (n 1428) | -0.0499, 0.0200 | 1.0011, 0.9995 (n 1428) | -0.0648, 0.0077 | 1.0017, 0.9997 | 1.0017, 0.9997 (n 1428) | 1.0000, 1.0000, 0.13 (n 1219) |
| `hisway:bank15` | 0.9998, 1.0000 (n 635) | -0.0348, 0.0137 | 0.9944, 0.9984 (n 635) | 0.1063, 0.0367 | 0.9993, 0.9998 | 0.9993, 0.9998 (n 635) | 1.0000, 1.0000, 0.11 (n 635) |
| `hisway:bank20` | 0.9993, 1.0000 (n 312) | -0.0202, 0.0039 | 0.9870, 0.9981 (n 312) | 0.1832, 0.0716 | 0.9967, 0.9995 | 0.9967, 0.9995 (n 312) | 1.0000, 1.0000, 0.12 (n 312) |
| `hisway:bank25` | 1.0001, 1.0000 (n 262) | -0.0117, 0.0017 | 0.9862, 0.9976 (n 262) | 0.3029, 0.1617 | 0.9979, 0.9995 | 0.9979, 0.9995 (n 262) | 1.0000, 1.0000, 0.12 (n 262) |
| `hisway:bank30` | 1.0007, 1.0000 (n 90) | -0.0063, 0.0011 | 0.9802, 0.9971 (n 90) | 0.3521, 0.3014 | 0.9990, 0.9998 | 0.9990, 0.9998 (n 90) | 1.0000, 1.0000, 0.11 (n 90) |
| `hisway:bank35` | -, - (n 0) | -, - | -, - (n 0) | -, - | -, - | -, - (n 0) | -, -, - (n 0) |

## The hands (V.6): p50 (p25 / p75), N m; + into the face

| script | beta p50 (p10 / p90), deg | abs f.t, abs left.t p50 | saturated share | bank hand about t, qHb | its roll part (about f) | its pitch part (about -left) | yaw hand: its moment toward the low side; its roll part |
|---|---|---|---|---|---|---|---|
| `hisway:slip0` | 1.9 (-0.2 / 13.0) | 0.38, 0.92 | - | - (- / -) | - (- / -) | - (- / -) | 0.6 (-0.4 / 2.0); -0.1 (-0.4 / -0.0) |
| `hisway:bank0` | -0.0 (-0.4 / 0.4) | 0.16, 0.98 | 0.000 | -9.4 (-15.8 / -3.9) | -1.2 (-2.5 / -0.3) | -8.9 (-15.5 / -3.6) | -0.8 (-2.6 / 1.1); 0.1 (-0.2 / 0.4) |
| `hisway:bank7.5` | 7.5 (7.3 / 7.7) | 0.48, 0.88 | 0.000 | 4.4 (2.1 / 8.0) | 2.0 (0.9 / 3.4) | 3.8 (1.9 / 7.1) | 1.2 (-0.6 / 2.7); -0.1 (-0.4 / 0.1) |
| `hisway:bank15` | 15.0 (14.8 / 15.2) | 0.62, 0.77 | 0.000 | 6.7 (3.2 / 9.5) | 4.1 (2.0 / 5.8) | 4.8 (2.2 / 7.3) | 3.7 (-0.3 / 7.9); -0.3 (-0.7 / 0.1) |
| `hisway:bank20` | 20.0 (19.6 / 20.3) | 0.63, 0.75 | 0.000 | 8.2 (2.7 / 12.5) | 5.2 (1.4 / 7.2) | 6.1 (2.0 / 9.8) | 1.5 (-5.0 / 16.0); -0.0 (-0.8 / 0.2) |
| `hisway:bank25` | 25.0 (24.5 / 25.4) | 0.66, 0.71 | 0.000 | 5.6 (-0.4 / 12.1) | 3.5 (-0.3 / 7.9) | 3.9 (-0.3 / 8.6) | 3.5 (-9.4 / 15.2); 0.0 (-0.9 / 0.7) |
| `hisway:bank30` | 29.9 (29.6 / 30.3) | 0.76, 0.64 | 0.000 | 10.3 (6.7 / 19.2) | 7.6 (5.2 / 14.5) | 6.9 (3.8 / 12.2) | 15.8 (2.9 / 21.8); 0.1 (-0.2 / 0.6) |
| `hisway:bank35` | - (- / -) | -, - | - | - (- / -) | - (- / -) | - (- / -) | - (- / -); - (- / -) |

## Roll about f (x sign f.t) and pitch about -left (x sign(-left.t)): p50 (p25 / p75), N m; + into the face

| script | roll: hand | coupling qRid | water | gyro | board qAct | ankle aT (as booked) | pitch: hand | coupling mRid | feet mFt | water | board mAct |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `hisway:slip0` | - (- / -) | -15.6 (-27.3 / 2.9) | 15.8 (-2.4 / 27.4) | 0.0 (0.0 / 0.0) | - (- / -) | 17.3 (2.8 / 27.7) | - (- / -) | 125.0 (97.8 / 149.0) | 124.7 (97.3 / 148.6) | -124.6 (-148.8 / -97.6) | - (- / -) |
| `hisway:bank0` | -1.2 (-2.5 / -0.3) | -1.9 (-24.2 / 17.9) | 2.6 (-16.5 / 26.0) | 0.0 (-0.0 / 0.0) | -0.0 (-0.5 / 0.3) | 2.9 (-13.2 / 24.5) | -8.9 (-15.5 / -3.6) | 114.4 (79.7 / 142.3) | 115.6 (79.9 / 143.3) | -102.5 (-131.6 / -66.4) | 0.5 (-3.2 / 3.8) |
| `hisway:bank7.5` | 2.0 (0.9 / 3.4) | -12.2 (-29.0 / 3.3) | 10.3 (-4.5 / 25.5) | 0.0 (-0.0 / 0.0) | 0.1 (-0.3 / 0.5) | 13.1 (-4.9 / 35.3) | 3.8 (1.9 / 7.1) | 114.2 (93.6 / 136.4) | 114.6 (93.8 / 136.6) | -117.6 (-140.7 / -98.8) | -0.0 (-0.9 / 0.9) |
| `hisway:bank15` | 4.1 (2.0 / 5.8) | -30.6 (-70.3 / 7.4) | 26.3 (-9.0 / 64.5) | 0.0 (-0.0 / 0.0) | 0.4 (-0.3 / 0.8) | 46.1 (0.3 / 143.1) | 4.8 (2.2 / 7.3) | 108.8 (88.7 / 137.6) | 109.6 (89.4 / 138.9) | -112.5 (-142.0 / -95.3) | 0.2 (-1.4 / 1.5) |
| `hisway:bank20` | 5.2 (1.4 / 7.2) | -50.3 (-85.3 / 43.1) | 40.3 (-42.7 / 79.3) | -0.0 (-0.0 / 0.0) | 0.3 (-1.2 / 1.4) | 101.8 (-112.8 / 263.3) | 6.1 (2.0 / 9.8) | 97.5 (70.8 / 133.5) | 102.0 (77.5 / 141.3) | -102.6 (-139.3 / -78.4) | 1.2 (-2.7 / 3.7) |
| `hisway:bank25` | 3.5 (-0.3 / 7.9) | 14.8 (-63.5 / 60.7) | -16.8 (-60.0 / 54.4) | -0.0 (-0.0 / 0.0) | -0.1 (-1.5 / 1.2) | -11.9 (-223.8 / 197.0) | 3.9 (-0.3 / 8.6) | 114.1 (71.9 / 162.6) | 121.4 (81.8 / 174.5) | -115.5 (-168.4 / -77.8) | 1.4 (-4.0 / 4.6) |
| `hisway:bank30` | 7.6 (5.2 / 14.5) | -83.6 (-97.9 / -55.7) | 70.4 (40.0 / 88.9) | -0.0 (-0.0 / 0.0) | -0.3 (-1.4 / 1.1) | 235.9 (75.7 / 351.6) | 6.9 (3.8 / 12.2) | 117.8 (90.7 / 186.3) | 127.6 (98.1 / 189.2) | -122.1 (-185.1 / -92.2) | 4.6 (0.7 / 7.6) |
| `hisway:bank35` | - (- / -) | - (- / -) | - (- / -) | - (- / -) | - (- / -) | - (- / -) | - (- / -) | - (- / -) | - (- / -) | - (- / -) | - (- / -) |

Means, N m (+ into the face): 
- `hisway:slip0`: roll: hand -, yaw hand's roll part -0.3, coupling -7.0, water 7.3, gyro 0.0, board -; pitch: hand -, coupling 126.1 (feet 126.2), water -126.2, board -
- `hisway:bank0`: roll: hand -1.6, yaw hand's roll part 0.1, coupling -0.1, water 1.6, gyro -0.0, board -0.1; pitch: hand -10.7, coupling 105.3 (feet 105.6), water -94.3, board 0.2
- `hisway:bank7.5`: roll: hand 2.0, yaw hand's roll part -0.1, coupling -10.5, water 8.6, gyro -0.0, board 0.1; pitch: hand 4.4, coupling 120.2 (feet 120.6), water -124.6, board -0.0
- `hisway:bank15`: roll: hand 3.5, yaw hand's roll part -0.3, coupling -25.0, water 21.8, gyro -0.0, board 0.3; pitch: hand 4.5, coupling 123.1 (feet 125.2), water -127.3, board 0.2
- `hisway:bank20`: roll: hand 3.8, yaw hand's roll part -0.2, coupling -24.4, water 20.7, gyro -0.0, board 0.1; pitch: hand 5.0, coupling 119.9 (feet 128.4), water -124.2, board 0.5
- `hisway:bank25`: roll: hand 3.0, yaw hand's roll part 0.0, coupling 1.8, water -4.9, gyro 0.0, board -0.1; pitch: hand 3.3, coupling 139.0 (feet 145.9), water -141.5, board 0.7
- `hisway:bank30`: roll: hand 9.1, yaw hand's roll part 0.0, coupling -64.4, water 55.1, gyro -0.0, board -0.2; pitch: hand 8.1, coupling 145.4 (feet 153.3), water -150.0, board 3.3
- `hisway:bank35`: roll: hand -, yaw hand's roll part -, coupling -, water -, gyro -, board -; pitch: hand -, coupling - (feet -), water -, board -

## Along s, on the face (ff >= 0.2): means, N (+ up the face)

| script | steps | face slope, deg | beta, deg | fins | rails | pressure | added mass | radiation | buoyancy | friction | bed, froth, suction | body | water (board) | water + body | gravity | sum | M a.s mean | M a.s p50 (p25 / p75) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `hisway:slip0` | 1846 | 16.3 | 4.1 | 7.3 | 0.6 | 27.8 | 0.5 | -0.2 | -0.2 | 26.3 | 0.0 | 0.0 | 62.1 | 62.1 | -207.1 | -145.0 | -145.0 | -158.0 (-204.1 / -104.9) |
| `hisway:bank0` | 707 | 14.5 | -0.0 | 5.1 | 0.3 | 14.2 | -1.5 | 0.1 | -0.1 | 37.3 | 0.0 | 0.0 | 55.4 | 55.4 | -184.9 | -129.6 | -129.6 | -149.6 (-211.0 / -78.6) |
| `hisway:bank7.5` | 1219 | 16.4 | 7.5 | 14.1 | 0.1 | 89.8 | 1.7 | 0.3 | -0.4 | 30.3 | 0.0 | 0.0 | 136.1 | 136.1 | -209.2 | -73.1 | -73.1 | -66.4 (-130.9 / -18.6) |
| `hisway:bank15` | 635 | 18.1 | 15.0 | 11.3 | -0.4 | 184.8 | -4.2 | 1.9 | 0.9 | 18.5 | 0.0 | 1.0 | 212.8 | 213.8 | -229.9 | -16.1 | -16.1 | -2.1 (-71.3 / 45.6) |
| `hisway:bank20` | 312 | 18.3 | 20.0 | -5.9 | -2.5 | 217.7 | -7.2 | 3.0 | 1.4 | 12.8 | 0.0 | 1.7 | 219.4 | 221.1 | -232.4 | -11.3 | -11.3 | -3.2 (-106.9 / 76.5) |
| `hisway:bank25` | 262 | 18.7 | 25.0 | -8.1 | -2.7 | 230.2 | -4.7 | 2.2 | 1.1 | 10.0 | 0.0 | 2.0 | 227.9 | 229.8 | -237.3 | -7.4 | -7.4 | -22.7 (-107.1 / 104.4) |
| `hisway:bank30` | 90 | 19.3 | 29.9 | -23.8 | -5.3 | 380.3 | -13.0 | 4.3 | 1.8 | 8.6 | 0.0 | 0.7 | 353.0 | 353.7 | -245.1 | 108.6 | 108.6 | 151.1 (50.8 / 177.3) |
| `hisway:bank35` | 0 |

## The ride (V.6): falls, the path, and at each time the rides standing, on the face, ahead of the crest and their ground speed

| script | rides (left out: no low side) | fell within 2 s / 4 s / by 8 s | path turned toward the low side by 2 s, deg, p50 (p25 / p75) [rides] | wave-frame speed up the face / along it, m/s (means on the face) |
|---|---|---|---|---|
| `hisway:slip0` | 15 (7) | 0 / 0 / 5 | 13.9 (11.0 / 18.4) [15] | -1.86 / 3.78 |
| `hisway:bank0` | 15 (7) | 10 / 11 / 15 | 23.3 (21.6 / 23.6) [5] | -2.29 / 1.71 |
| `hisway:bank7.5` | 15 (7) | 7 / 8 / 12 | 4.7 (1.5 / 7.5) [8] | -1.78 / 3.63 |
| `hisway:bank15` | 15 (7) | 13 / 13 / 14 | -13.7 (-15.0 / -12.3) [2] | -0.50 / 3.81 |
| `hisway:bank20` | 15 (7) | 15 / 15 / 15 | - (- / -) [0] | -0.36 / 3.64 |
| `hisway:bank25` | 15 (7) | 15 / 15 / 15 | - (- / -) [0] | -0.25 / 3.96 |
| `hisway:bank30` | 15 (7) | 15 / 15 / 15 | - (- / -) [0] | 0.26 / 4.32 |
| `hisway:bank35` | 15 (7) | 15 / 15 / 15 | - (- / -) [0] | - / - |

| script | 1 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 2 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 3 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 4 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 6 s: standing, on the face, aoc p50 m, ground speed p50 m/s | 8 s: standing, on the face, aoc p50 m, ground speed p50 m/s |
|---|---|---|---|---|---|---|
| `hisway:slip0` | 15, 15, 3.8, 9.5 | 15, 11, 6.5, 11.3 | 15, 4, 10.6, 10.6 | 15, 3, 13.1, 8.8 | 15, 1, 15.0, 5.1 | 10, 1, 8.2, 2.7 |
| `hisway:bank0` | 5, 5, 4.2, 9.6 | 5, 2, 7.3, 11.2 | 5, 3, 10.8, 10.0 | 4, 1, 13.6, 8.9 | 3, 0, 14.8, 6.8 | 0, 0, -, - |
| `hisway:bank7.5` | 8, 8, 3.7, 9.2 | 8, 8, 6.0, 10.1 | 8, 3, 8.8, 10.0 | 7, 2, 10.2, 8.9 | 7, 1, 9.3, 6.1 | 3, 2, 6.7, 7.1 |
| `hisway:bank15` | 3, 3, 2.8, 7.6 | 2, 2, 3.5, 8.1 | 2, 2, 3.8, 8.2 | 2, 2, 3.6, 7.9 | 1, 1, 3.0, 8.1 | 1, 1, 1.2, 8.2 |
| `hisway:bank20` | 1, 1, 2.5, 6.7 | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - |
| `hisway:bank25` | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - |
| `hisway:bank30` | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - |
| `hisway:bank35` | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - | 0, 0, -, - |

## The fins on the face: attack (the fin's own, toe included), + as the water meets a fin sliding up the face, p50 deg; side force along s, mean N; immersed share. The centre fin's attack is the board's slide at the fins.

| script | high-side fin: attack, force on s, immersed | low-side fin: attack, force on s, immersed | centre fin: attack (+ up), force on s |
|---|---|---|---|
| `hisway:slip0` | 2.97, -17.0, 1.00 | -3.06, 16.2, 0.95 | 0.24, -2.2 |
| `hisway:bank0` | 3.71, -7.7, 0.96 | -2.29, 4.0, 0.99 | 0.98, -3.0 |
| `hisway:bank7.5` | 2.67, -12.9, 1.00 | -3.46, 16.5, 0.99 | -0.18, 0.4 |
| `hisway:bank15` | 2.34, -9.9, 1.00 | -3.94, 14.5, 0.95 | -0.87, 2.9 |
| `hisway:bank20` | 5.25, -11.5, 1.00 | -0.90, 4.0, 0.83 | 1.17, -0.5 |
| `hisway:bank25` | 4.44, -11.1, 1.00 | -1.42, 0.9, 0.60 | 0.75, 0.2 |
| `hisway:bank30` | 6.54, -16.1, 1.00 | 1.31, -3.1, 0.88 | 1.68, -4.5 |
| `hisway:bank35` | -, -, - | -, -, - | -, - |

## V.7: holds the line?

- `hisway:slip0`: (a) M a.s p50 -158.0 N -> not met; (b) at 4 s standing on the face at >= 8 m/s: 2 of 15 -> not met; holds the line: no
- `hisway:bank0`: (a) M a.s p50 -149.6 N -> not met; (b) at 4 s standing on the face at >= 8 m/s: 0 of 15 -> not met; holds the line: no
- `hisway:bank7.5`: (a) M a.s p50 -66.4 N -> not met; (b) at 4 s standing on the face at >= 8 m/s: 2 of 15 -> not met; holds the line: no
- `hisway:bank15`: (a) M a.s p50 -2.1 N -> met; (b) at 4 s standing on the face at >= 8 m/s: 1 of 15 -> not met; holds the line: no
- `hisway:bank20`: (a) M a.s p50 -3.2 N -> met; (b) at 4 s standing on the face at >= 8 m/s: 0 of 15 -> not met; holds the line: no
- `hisway:bank25`: (a) M a.s p50 -22.7 N -> not met; (b) at 4 s standing on the face at >= 8 m/s: 0 of 15 -> not met; holds the line: no
- `hisway:bank30`: (a) M a.s p50 151.1 N -> not met; (b) at 4 s standing on the face at >= 8 m/s: 0 of 15 -> not met; holds the line: no
- `hisway:bank35`: (a) M a.s p50 - N -> not met; (b) at 4 s standing on the face at >= 8 m/s: 0 of 15 -> not met; holds the line: no
