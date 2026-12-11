# 3.9q phase 6, part 2: where the rides P2 saved fall next (read only; `tools/nextfall.py`)

## 1a (Big seeds 1-5, `sline` and `sline1`): roll ledger sign -1; 8 rides whose first up turn A0 lost and P2 held

- sline s2 w15
  - A0: first up turn, in, tS 4.47, 9.39 m/s (at the fall 9.18; kSp 9.36), lean rate 136 (p50 97), miss 12.1, balance
  - P2: stall (< 6 m/s) in second down turn, out, tS 6.50, 4.99 m/s (at the fall 5.66; kSp 5.01), lean rate 93 (p50 63), miss 13.6, balance; +2.03 s later
- sline s4 w3
  - A0: first up turn, in, tS 2.27, 11.65 m/s (at the fall 11.20; kSp 11.61), lean rate 58 (p50 44), miss 3.0, balance
  - P2: stall (< 6 m/s) in second up turn, out, tS 4.73, 5.88 m/s (at the fall 7.16; kSp 5.81), lean rate 90 (p50 16), miss 19.3, balance; +2.47 s later
- sline s4 w8
  - A0: first down turn, out, tS 3.30, 9.98 m/s (at the fall 9.05; kSp 10.04), lean rate 0 (p50 61), miss 11.4, balance
  - P2: stall (< 6 m/s) in third down turn, out, tS 6.65, 3.50 m/s (at the fall 3.58; kSp 3.54), lean rate 73 (p50 20), miss 9.5, balance; +3.35 s later
- sline1 s1 w9
  - A0: first up turn, in, tS 2.13, 11.98 m/s (at the fall 11.46; kSp 11.99), lean rate 49 (p50 47), miss 0.8, balance
  - P2: second up turn, in, tS 3.37, 8.58 m/s (at the fall 2.96; kSp 8.67), lean rate 0 (p50 21), miss 9.7, balance; +1.23 s later
- sline1 s3 w7
  - A0: first up turn, in, tS 3.18, 11.38 m/s (at the fall 10.71; kSp 11.41), lean rate 82 (p50 70), miss 7.9, balance
  - P2: stall (< 6 m/s) in second down turn, out, tS 5.08, 3.74 m/s (at the fall 2.15; kSp 3.85), lean rate 16 (p50 -25), miss 0.9, balance; +1.90 s later
- sline1 s3 w10
  - A0: first up turn, in, tS 1.87, 10.81 m/s (at the fall 11.38; kSp 10.92), lean rate 74 (p50 19), miss -0.2, balance
  - P2: stall (< 6 m/s) in third down turn, out, tS 5.50, 5.37 m/s (at the fall 4.55; kSp 5.39), lean rate 65 (p50 51), miss 10.5, balance; +3.63 s later
- sline1 s4 w3
  - A0: first up turn, in, tS 2.30, 11.69 m/s (at the fall 11.35; kSp 11.71), lean rate 67 (p50 55), miss 1.6, balance
  - P2: stall (< 6 m/s) in second down turn, out, tS 4.32, 5.11 m/s (at the fall 3.27; kSp 5.32), lean rate 45 (p50 -33), miss 10.0, balance; +2.02 s later
- sline1 s4 w11
  - A0: first up turn, in, tS 2.60, 11.44 m/s (at the fall 11.14; kSp 11.43), lean rate 61 (p50 50), miss 4.2, balance
  - P2: second up turn, out, tS 5.30, 6.84 m/s (at the fall 7.31; kSp 6.74), lean rate 87 (p50 71), miss 33.0, balance; +2.70 s later

P2 stands the 8 s on 0 of 8.

#### P2's falls on the saved rides: 8 falls

- doing: stall (< 6 m/s) 6, second up turn 2
- side: in 1, out 7
- the stalls by what the stick or the script was doing: second down turn 3, third down turn 2, second up turn 1
- the fall, tS s: p50 5.19 (p25 4.63 .. p75 5.75), n 8
- speed through the water 0.25 s before, m/s: p50 5.24 (p25 4.68 .. p75 6.12), n 8
- the speed the balance designs at then (kSp), m/s: p50 5.36 (p25 4.72 .. p75 6.04), n 8
- speed through the water at tS 3 (standing then), m/s: p50 10.02 (p25 9.50 .. p75 10.37), n 8
- speed through the water at tS 4 (standing then), m/s: p50 7.54 (p25 7.15 .. p75 8.26), n 7
- lean rate toward the fall 0.25 s before, deg/s: p50 69 (p25 37 .. p75 87), n 8
- lean rate p50 over 0.75-0.25 s before, deg/s: p50 21 (p25 5 .. p75 54), n 8
- forward-run miss p50 over 0.75-0.25 s before, deg: p50 10.3 (p25 9.6 .. p75 15.0), n 8
- at >= 11 m/s 0.25 s before: 0; positive miss: 8 of 8

#### A0's first-up-turn falls on the same rides (the mechanism the rows act on): 8 falls

- doing: first up turn 7, first down turn 1
- side: in 7, out 1
- the fall, tS s: p50 2.45 (p25 2.23 .. p75 3.21), n 8
- speed through the water 0.25 s before, m/s: p50 11.41 (p25 10.61 .. p75 11.66), n 8
- the speed the balance designs at then (kSp), m/s: p50 11.42 (p25 10.70 .. p75 11.64), n 8
- speed through the water at tS 3 (standing then), m/s: p50 10.42 (p25 10.28 .. p75 10.77), n 3
- speed through the water at tS 4 (standing then), m/s: p50 9.32 (p25 9.32 .. p75 9.32), n 1
- lean rate toward the fall 0.25 s before, deg/s: p50 64 (p25 56 .. p75 76), n 8
- lean rate p50 over 0.75-0.25 s before, deg/s: p50 53 (p25 46 .. p75 63), n 8
- forward-run miss p50 over 0.75-0.25 s before, deg: p50 3.6 (p25 1.4 .. p75 8.8), n 8
- at >= 11 m/s 0.25 s before: 5; positive miss: 7 of 8

#### A0's first-up-turn falls, every ride: 20 falls

- doing: first up turn 19, first down turn 1
- side: in 19, out 1
- the fall, tS s: p50 2.16 (p25 1.95 .. p75 2.28), n 20
- speed through the water 0.25 s before, m/s: p50 11.99 (p25 11.24 .. p75 12.34), n 20
- the speed the balance designs at then (kSp), m/s: p50 11.97 (p25 11.29 .. p75 12.23), n 20
- speed through the water at tS 3 (standing then), m/s: p50 10.42 (p25 10.28 .. p75 10.77), n 3
- speed through the water at tS 4 (standing then), m/s: p50 9.32 (p25 9.32 .. p75 9.32), n 1
- lean rate toward the fall 0.25 s before, deg/s: p50 57 (p25 43 .. p75 66), n 20
- lean rate p50 over 0.75-0.25 s before, deg/s: p50 50 (p25 44 .. p75 56), n 20
- forward-run miss p50 over 0.75-0.25 s before, deg: p50 1.3 (p25 0.2 .. p75 4.2), n 20
- at >= 11 m/s 0.25 s before: 15; positive miss: 15 of 20

#### A0's later falls (rides whose first up turn A0 held): 22 falls

- doing: stall (< 6 m/s) 16, second up turn 3, released 2, first down turn 1
- side: in 10, out 12
- the stalls by what the stick or the script was doing: third up turn 6, released 6, second down turn 3, second up turn 1
- the fall, tS s: p50 5.20 (p25 4.21 .. p75 5.68), n 22
- speed through the water 0.25 s before, m/s: p50 4.42 (p25 2.67 .. p75 6.00), n 22
- the speed the balance designs at then (kSp), m/s: p50 4.43 (p25 2.75 .. p75 5.98), n 22
- speed through the water at tS 3 (standing then), m/s: p50 8.42 (p25 8.02 .. p75 8.98), n 21
- speed through the water at tS 4 (standing then), m/s: p50 6.29 (p25 5.21 .. p75 7.13), n 18
- lean rate toward the fall 0.25 s before, deg/s: p50 58 (p25 41 .. p75 69), n 22
- lean rate p50 over 0.75-0.25 s before, deg/s: p50 33 (p25 7 .. p75 65), n 22
- forward-run miss p50 over 0.75-0.25 s before, deg: p50 13.0 (p25 7.4 .. p75 24.5), n 22
- at >= 11 m/s 0.25 s before: 0; positive miss: 22 of 22

#### P2's later falls on the rides both held (beside): 21 falls

- doing: stall (< 6 m/s) 20, second up turn 1
- side: in 9, out 12
- the stalls by what the stick or the script was doing: third up turn 8, second down turn 6, released 4, second up turn 1, third down turn 1
- the fall, tS s: p50 5.50 (p25 4.58 .. p75 6.00), n 21
- speed through the water 0.25 s before, m/s: p50 3.27 (p25 2.87 .. p75 4.01), n 21
- the speed the balance designs at then (kSp), m/s: p50 3.31 (p25 2.92 .. p75 4.01), n 21
- speed through the water at tS 3 (standing then), m/s: p50 8.36 (p25 8.11 .. p75 9.14), n 21
- speed through the water at tS 4 (standing then), m/s: p50 6.84 (p25 5.18 .. p75 7.75), n 21
- lean rate toward the fall 0.25 s before, deg/s: p50 66 (p25 53 .. p75 97), n 21
- lean rate p50 over 0.75-0.25 s before, deg/s: p50 47 (p25 10 .. p75 69), n 21
- forward-run miss p50 over 0.75-0.25 s before, deg: p50 10.6 (p25 7.7 .. p75 16.6), n 21
- at >= 11 m/s 0.25 s before: 0; positive miss: 21 of 21

## hw (his way, Big seeds 1-3): 95 rides standing in both; 16 that A0 lost before tS 2.5 and P2 kept; 0 the other way

- left s1 w5
  - A0: the release (< 1 s), in, tS 2.18, 12.28 m/s (at the fall 11.83; kSp 12.29), lean rate 51 (p50 49), miss -1.2, balance
  - P2: stall (< 6 m/s) in straight, stick centred, in, tS 6.55, 2.62 m/s (at the fall 1.08; kSp 2.68), lean rate 66 (p50 15), miss 8.8, balance; +4.37 s later
- left s2 w10
  - A0: the release (< 1 s), in, tS 2.27, 12.46 m/s (at the fall 12.07; kSp 12.46), lean rate 65 (p50 64), miss 2.8, balance
  - P2: stall (< 6 m/s) in straight, stick centred, in, tS 6.63, 3.46 m/s (at the fall 0.47; kSp 3.51), lean rate 61 (p50 21), miss 10.1, balance; +4.37 s later
- left s3 w3
  - A0: the release (< 1 s), in, tS 2.17, 12.31 m/s (at the fall 12.06; kSp 12.32), lean rate 46 (p50 56), miss 0.9, balance
  - P2: stall (< 6 m/s) in straight, stick centred, out, tS 7.67, 1.62 m/s (at the fall -1.63; kSp 1.54), lean rate 0 (p50 108), miss 19.6, balance; +5.50 s later
- rev s1 w5
  - A0: the reversal, out, tS 2.18, 12.28 m/s (at the fall 11.83; kSp 12.29), lean rate 51 (p50 49), miss -1.2, balance
  - P2: stall (< 6 m/s) in straight, stick centred, out, tS 6.48, 2.81 m/s (at the fall 1.66; kSp 2.87), lean rate 82 (p50 23), miss 12.2, balance; +4.30 s later
- rev s2 w10
  - A0: the reversal, out, tS 2.27, 12.46 m/s (at the fall 12.07; kSp 12.46), lean rate 65 (p50 64), miss 2.8, balance
  - P2: stall (< 6 m/s) in straight, stick centred, out, tS 6.67, 3.23 m/s (at the fall 1.96; kSp 3.28), lean rate 70 (p50 23), miss 11.2, balance; +4.40 s later
- rev s3 w3
  - A0: the reversal, out, tS 2.17, 12.31 m/s (at the fall 12.06; kSp 12.32), lean rate 46 (p50 56), miss 0.9, balance
  - P2: stall (< 6 m/s) in straight, stick centred, in, tS 7.25, 1.43 m/s (at the fall -1.14; kSp 1.33), lean rate 176 (p50 94), miss 29.2, balance; +5.08 s later
- revR s1 w5
  - A0: the reversal, out, tS 2.13, 12.37 m/s (at the fall 11.97; kSp 12.37), lean rate 43 (p50 45), miss -0.2, balance
  - P2: stall (< 6 m/s) in straight, stick centred, out, tS 7.12, 2.58 m/s (at the fall -2.63; kSp 2.51), lean rate 162 (p50 88), miss 28.9, lost board; +4.98 s later
- revR s1 w9
  - A0: the reversal, out, tS 2.13, 11.98 m/s (at the fall 11.46; kSp 11.99), lean rate 49 (p50 47), miss 0.8, balance
  - P2: stall (< 6 m/s) in straight, stick centred, in, tS 6.60, 0.91 m/s (at the fall -0.56; kSp 0.91), lean rate 210 (p50 87), miss 28.4, balance; +4.47 s later
- revR s2 w10
  - A0: the reversal, out, tS 2.25, 12.37 m/s (at the fall 12.14; kSp 12.33), lean rate 63 (p50 53), miss 0.9, balance
  - P2: stall (< 6 m/s) in straight, stick centred, out, tS 7.45, 1.33 m/s (at the fall 0.70; kSp 1.38), lean rate 0 (p50 126), miss 28.6, lost board; +5.20 s later
- revR s3 w3
  - A0: the reversal, out, tS 2.13, 12.36 m/s (at the fall 12.03; kSp 12.37), lean rate 42 (p50 54), miss 1.9, balance
  - P2: stall (< 6 m/s) in straight, stick centred, out, tS 6.77, 0.72 m/s (at the fall -0.13; kSp 0.08), lean rate 107 (p50 42), miss 17.7, balance; +4.63 s later
- revR s3 w10
  - A0: the steer, in, tS 1.87, 10.81 m/s (at the fall 11.38; kSp 10.92), lean rate 74 (p50 19), miss -0.2, balance
  - P2: stall (< 6 m/s) in straight, stick centred, out, tS 7.07, 0.51 m/s (at the fall -1.72; kSp 0.49), lean rate 0 (p50 134), miss 18.6, balance; +5.20 s later
- right s1 w5
  - A0: the release (< 1 s), in, tS 2.13, 12.37 m/s (at the fall 11.97; kSp 12.37), lean rate 43 (p50 45), miss -0.2, balance
  - P2: stall (< 6 m/s) in straight, stick centred, in, tS 7.20, 2.69 m/s (at the fall -2.64; kSp 2.61), lean rate 151 (p50 99), miss 28.3, lost board; +5.07 s later
- right s1 w9
  - A0: the release (< 1 s), in, tS 2.13, 11.98 m/s (at the fall 11.46; kSp 11.99), lean rate 49 (p50 47), miss 0.8, balance
  - P2: stall (< 6 m/s) in straight, stick centred, in, tS 6.40, 2.36 m/s (at the fall 0.64; kSp 2.39), lean rate 36 (p50 4), miss 3.5, balance; +4.27 s later
- right s2 w10
  - A0: the release (< 1 s), in, tS 2.25, 12.37 m/s (at the fall 12.14; kSp 12.33), lean rate 63 (p50 53), miss 0.9, balance
  - P2: stall (< 6 m/s) in straight, stick centred, in, tS 7.42, 1.56 m/s (at the fall 0.77; kSp 1.62), lean rate 0 (p50 119), miss 29.0, balance; +5.17 s later
- right s3 w3
  - A0: the release (< 1 s), in, tS 2.13, 12.36 m/s (at the fall 12.03; kSp 12.37), lean rate 42 (p50 54), miss 1.9, balance
  - P2: stall (< 6 m/s) in straight, stick centred, in, tS 7.12, 0.46 m/s (at the fall -3.33; kSp 0.47), lean rate 168 (p50 109), miss 28.7, balance; +4.98 s later
- right s3 w10
  - A0: the steer, in, tS 1.87, 10.81 m/s (at the fall 11.38; kSp 10.92), lean rate 74 (p50 19), miss -0.2, balance
  - P2: stall (< 6 m/s) in straight, stick centred, in, tS 6.35, 2.65 m/s (at the fall 0.14; kSp 2.71), lean rate 98 (p50 30), miss 15.1, balance; +4.48 s later

#### P2's falls on the hw rides it kept past tS 2.5: 16 falls

- doing: stall (< 6 m/s) 16
- side: in 9, out 7
- the stalls by what the stick or the script was doing: straight, stick centred 16
- the fall, tS s: p50 6.92 (p25 6.59 .. p75 7.21), n 16
- speed through the water 0.25 s before, m/s: p50 1.99 (p25 1.23 .. p75 2.66), n 16
- the speed the balance designs at then (kSp), m/s: p50 2.00 (p25 1.22 .. p75 2.69), n 16
- speed through the water at tS 3 (standing then), m/s: p50 10.07 (p25 9.83 .. p75 10.41), n 16
- speed through the water at tS 4 (standing then), m/s: p50 8.09 (p25 7.67 .. p75 8.43), n 16
- lean rate toward the fall 0.25 s before, deg/s: p50 76 (p25 27 .. p75 153), n 16
- lean rate p50 over 0.75-0.25 s before, deg/s: p50 87 (p25 23 .. p75 109), n 16
- forward-run miss p50 over 0.75-0.25 s before, deg: p50 19.1 (p25 11.9 .. p75 28.6), n 16
- at >= 11 m/s 0.25 s before: 0; positive miss: 16 of 16

#### A0's falls before tS 2.5 on the same rides: 16 falls

- doing: the release (< 1 s) 7, the reversal 7, the steer 2
- side: in 9, out 7
- the fall, tS s: p50 2.15 (p25 2.13 .. p75 2.20), n 16
- speed through the water 0.25 s before, m/s: p50 12.34 (p25 12.21 .. p75 12.37), n 16
- the speed the balance designs at then (kSp), m/s: p50 12.32 (p25 12.21 .. p75 12.37), n 16
- speed through the water at tS 3 (standing then), m/s: p50 - (p25 - .. p75 -), n 0
- speed through the water at tS 4 (standing then), m/s: p50 - (p25 - .. p75 -), n 0
- lean rate toward the fall 0.25 s before, deg/s: p50 50 (p25 45 .. p75 63), n 16
- lean rate p50 over 0.75-0.25 s before, deg/s: p50 51 (p25 46 .. p75 54), n 16
- forward-run miss p50 over 0.75-0.25 s before, deg: p50 0.8 (p25 -0.2 .. p75 1.2), n 16
- at >= 11 m/s 0.25 s before: 14; positive miss: 10 of 16

#### A0's falls before tS 2.5, every ride: 35 falls

- doing: stall (< 6 m/s) 15, the release (< 1 s) 8, the reversal 8, the steer 4
- side: - 7, in 17, out 11
- the stalls by what the stick or the script was doing: no stick 7, the steer 6, the reversal 1, the release (< 1 s) 1
- the fall, tS s: p50 2.05 (p25 1.72 .. p75 2.17), n 35
- speed through the water 0.25 s before, m/s: p50 7.66 (p25 2.64 .. p75 12.31), n 35
- the speed the balance designs at then (kSp), m/s: p50 7.69 (p25 2.67 .. p75 12.32), n 35
- speed through the water at tS 3 (standing then), m/s: p50 - (p25 - .. p75 -), n 0
- speed through the water at tS 4 (standing then), m/s: p50 - (p25 - .. p75 -), n 0
- lean rate toward the fall 0.25 s before, deg/s: p50 56 (p25 46 .. p75 74), n 35
- lean rate p50 over 0.75-0.25 s before, deg/s: p50 44 (p25 19 .. p75 53), n 35
- forward-run miss p50 over 0.75-0.25 s before, deg: p50 1.9 (p25 0.8 .. p75 12.5), n 35
- at >= 11 m/s 0.25 s before: 14; positive miss: 27 of 35

#### A0's falls after tS 2.5 (rides A0 kept to tS 2.5): 49 falls

- doing: stall (< 6 m/s) 42, the release (< 1 s) 3, the reversal 3, straight, stick centred 1
- side: - 13, in 21, out 15
- the stalls by what the stick or the script was doing: straight, stick centred 28, no stick 13, the release (< 1 s) 1
- the fall, tS s: p50 5.70 (p25 4.33 .. p75 6.47), n 49
- speed through the water 0.25 s before, m/s: p50 2.89 (p25 2.56 .. p75 3.85), n 49
- the speed the balance designs at then (kSp), m/s: p50 2.94 (p25 2.61 .. p75 3.88), n 49
- speed through the water at tS 3 (standing then), m/s: p50 8.43 (p25 8.01 .. p75 10.31), n 43
- speed through the water at tS 4 (standing then), m/s: p50 6.82 (p25 6.16 .. p75 8.07), n 41
- lean rate toward the fall 0.25 s before, deg/s: p50 83 (p25 69 .. p75 97), n 49
- lean rate p50 over 0.75-0.25 s before, deg/s: p50 35 (p25 24 .. p75 59), n 49
- forward-run miss p50 over 0.75-0.25 s before, deg: p50 15.8 (p25 11.2 .. p75 22.2), n 49
- at >= 11 m/s 0.25 s before: 4; positive miss: 49 of 49
