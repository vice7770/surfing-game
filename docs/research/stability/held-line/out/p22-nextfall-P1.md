# 3.9q phase 6, part 2: where the rides P1 saved fall next (read only; `tools/nextfall.py`)

## 1a (Big seeds 1-5, `sline` and `sline1`): roll ledger sign -1; 8 rides whose first up turn A0 lost and P1 held

- sline s2 w15
  - A0: first up turn, in, tS 4.47, 9.39 m/s (at the fall 9.18; kSp 9.36), lean rate 136 (p50 97), miss 12.1, balance
  - P1: released, in, tS 5.83, 6.17 m/s (at the fall 5.79; kSp 6.08), lean rate 165 (p50 147), miss 18.5, balance; +1.37 s later
- sline s4 w3
  - A0: first up turn, in, tS 2.27, 11.65 m/s (at the fall 11.20; kSp 11.61), lean rate 58 (p50 44), miss 3.0, balance
  - P1: stands 8 s
- sline s4 w8
  - A0: first down turn, out, tS 3.30, 9.98 m/s (at the fall 9.05; kSp 10.04), lean rate 0 (p50 61), miss 11.4, balance
  - P1: stall (< 6 m/s) in released, in, tS 7.47, 5.89 m/s (at the fall 6.43; kSp 5.85), lean rate 81 (p50 33), miss 20.8, balance; +4.17 s later
- sline1 s1 w9
  - A0: first up turn, in, tS 2.13, 11.98 m/s (at the fall 11.46; kSp 11.99), lean rate 49 (p50 47), miss 0.8, balance
  - P1: second up turn, in, tS 3.13, 9.06 m/s (at the fall 7.96; kSp 9.13), lean rate 0 (p50 44), miss 9.2, balance; +1.00 s later
- sline1 s3 w7
  - A0: first up turn, in, tS 3.18, 11.38 m/s (at the fall 10.71; kSp 11.41), lean rate 82 (p50 70), miss 7.9, balance
  - P1: second up turn, in, tS 3.95, 8.59 m/s (at the fall 6.74; kSp 8.69), lean rate 0 (p50 25), miss 9.6, balance; +0.77 s later
- sline1 s3 w10
  - A0: first up turn, in, tS 1.87, 10.81 m/s (at the fall 11.38; kSp 10.92), lean rate 74 (p50 19), miss -0.2, balance
  - P1: stall (< 6 m/s) in second down turn, out, tS 5.50, 5.38 m/s (at the fall 3.43; kSp 5.43), lean rate 27 (p50 43), miss 15.9, balance; +3.63 s later
- sline1 s4 w3
  - A0: first up turn, in, tS 2.30, 11.69 m/s (at the fall 11.35; kSp 11.71), lean rate 67 (p50 55), miss 1.6, balance
  - P1: second up turn, in, tS 3.85, 7.22 m/s (at the fall 5.88; kSp 7.33), lean rate -46 (p50 4), miss 3.0, balance; +1.55 s later
- sline1 s4 w11
  - A0: first up turn, in, tS 2.60, 11.44 m/s (at the fall 11.14; kSp 11.43), lean rate 61 (p50 50), miss 4.2, balance
  - P1: second down turn, out, tS 5.53, 6.37 m/s (at the fall 6.42; kSp 6.33), lean rate 160 (p50 156), miss 4.5, balance; +2.93 s later

P1 stands the 8 s on 1 of 8.

#### P1's falls on the saved rides: 7 falls

- doing: second up turn 3, stall (< 6 m/s) 2, released 1, second down turn 1
- side: in 5, out 2
- the stalls by what the stick or the script was doing: released 1, second down turn 1
- the fall, tS s: p50 5.50 (p25 3.90 .. p75 5.68), n 7
- speed through the water 0.25 s before, m/s: p50 6.37 (p25 6.03 .. p75 7.91), n 7
- the speed the balance designs at then (kSp), m/s: p50 6.33 (p25 5.97 .. p75 8.01), n 7
- speed through the water at tS 3 (standing then), m/s: p50 10.12 (p25 9.32 .. p75 10.47), n 7
- speed through the water at tS 4 (standing then), m/s: p50 7.90 (p25 7.66 .. p75 8.39), n 4
- lean rate toward the fall 0.25 s before, deg/s: p50 27 (p25 0 .. p75 120), n 7
- lean rate p50 over 0.75-0.25 s before, deg/s: p50 43 (p25 29 .. p75 96), n 7
- forward-run miss p50 over 0.75-0.25 s before, deg: p50 9.6 (p25 6.9 .. p75 17.2), n 7
- at >= 11 m/s 0.25 s before: 0; positive miss: 7 of 7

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

#### P1's later falls on the rides both held (beside): 21 falls

- doing: stall (< 6 m/s) 19, second down turn 1, second up turn 1
- side: in 10, out 11
- the stalls by what the stick or the script was doing: third up turn 9, second down turn 4, second up turn 3, released 3
- the fall, tS s: p50 5.53 (p25 4.85 .. p75 5.88), n 21
- speed through the water 0.25 s before, m/s: p50 3.61 (p25 2.77 .. p75 4.66), n 21
- the speed the balance designs at then (kSp), m/s: p50 3.67 (p25 2.81 .. p75 4.75), n 21
- speed through the water at tS 3 (standing then), m/s: p50 8.36 (p25 8.08 .. p75 9.15), n 21
- speed through the water at tS 4 (standing then), m/s: p50 7.00 (p25 5.82 .. p75 7.78), n 21
- lean rate toward the fall 0.25 s before, deg/s: p50 65 (p25 54 .. p75 89), n 21
- lean rate p50 over 0.75-0.25 s before, deg/s: p50 39 (p25 9 .. p75 70), n 21
- forward-run miss p50 over 0.75-0.25 s before, deg: p50 10.3 (p25 9.1 .. p75 15.2), n 21
- at >= 11 m/s 0.25 s before: 0; positive miss: 21 of 21

## hw (his way, Big seeds 1-3): 95 rides standing in both; 16 that A0 lost before tS 2.5 and P1 kept; 0 the other way

- left s1 w5
  - A0: the release (< 1 s), in, tS 2.18, 12.28 m/s (at the fall 11.83; kSp 12.29), lean rate 51 (p50 49), miss -1.2, balance
  - P1: stall (< 6 m/s) in straight, stick centred, in, tS 6.43, 3.11 m/s (at the fall 2.23; kSp 3.17), lean rate 92 (p50 32), miss 15.0, balance; +4.25 s later
- left s2 w10
  - A0: the release (< 1 s), in, tS 2.27, 12.46 m/s (at the fall 12.07; kSp 12.46), lean rate 65 (p50 64), miss 2.8, balance
  - P1: stall (< 6 m/s) in straight, stick centred, in, tS 6.62, 3.58 m/s (at the fall -0.42; kSp 3.62), lean rate 59 (p50 21), miss 10.1, balance; +4.35 s later
- left s3 w3
  - A0: the release (< 1 s), in, tS 2.17, 12.31 m/s (at the fall 12.06; kSp 12.32), lean rate 46 (p50 56), miss 0.9, balance
  - P1: stall (< 6 m/s) in straight, stick centred, in, tS 7.93, -0.76 m/s (at the fall -0.76; kSp -0.70), lean rate 0 (p50 0), miss -13.7, balance; +5.77 s later
- rev s1 w5
  - A0: the reversal, out, tS 2.18, 12.28 m/s (at the fall 11.83; kSp 12.29), lean rate 51 (p50 49), miss -1.2, balance
  - P1: stall (< 6 m/s) in straight, stick centred, out, tS 6.58, 2.55 m/s (at the fall 0.92; kSp 2.60), lean rate 61 (p50 13), miss 8.1, balance; +4.40 s later
- rev s2 w10
  - A0: the reversal, out, tS 2.27, 12.46 m/s (at the fall 12.07; kSp 12.46), lean rate 65 (p50 64), miss 2.8, balance
  - P1: stall (< 6 m/s) in straight, stick centred, out, tS 6.77, 2.92 m/s (at the fall 1.42; kSp 2.97), lean rate 67 (p50 17), miss 9.7, balance; +4.50 s later
- rev s3 w3
  - A0: the reversal, out, tS 2.17, 12.31 m/s (at the fall 12.06; kSp 12.32), lean rate 46 (p50 56), miss 0.9, balance
  - P1: stall (< 6 m/s) in straight, stick centred, in, tS 6.80, 1.69 m/s (at the fall 2.08; kSp 0.79), lean rate 94 (p50 30), miss 16.0, balance; +4.63 s later
- revR s1 w5
  - A0: the reversal, out, tS 2.13, 12.37 m/s (at the fall 11.97; kSp 12.37), lean rate 43 (p50 45), miss -0.2, balance
  - P1: stall (< 6 m/s) in straight, stick centred, out, tS 7.90, 2.69 m/s (at the fall -2.62; kSp 2.70), lean rate 101 (p50 76), miss 26.1, balance; +5.77 s later
- revR s1 w9
  - A0: the reversal, out, tS 2.13, 11.98 m/s (at the fall 11.46; kSp 11.99), lean rate 49 (p50 47), miss 0.8, balance
  - P1: stall (< 6 m/s) in straight, stick centred, in, tS 6.70, 1.15 m/s (at the fall -1.46; kSp 1.01), lean rate 0 (p50 123), miss 28.7, lost board; +4.57 s later
- revR s2 w10
  - A0: the reversal, out, tS 2.25, 12.37 m/s (at the fall 12.14; kSp 12.33), lean rate 63 (p50 53), miss 0.9, balance
  - P1: stall (< 6 m/s) in straight, stick centred, out, tS 7.52, 1.12 m/s (at the fall 0.62; kSp 1.18), lean rate 0 (p50 133), miss 26.8, lost board; +5.27 s later
- revR s3 w3
  - A0: the reversal, out, tS 2.13, 12.36 m/s (at the fall 12.03; kSp 12.37), lean rate 42 (p50 54), miss 1.9, balance
  - P1: stall (< 6 m/s) in straight, stick centred, out, tS 7.37, 1.68 m/s (at the fall 0.33; kSp 1.68), lean rate 153 (p50 107), miss 27.9, balance; +5.23 s later
- revR s3 w10
  - A0: the steer, in, tS 1.87, 10.81 m/s (at the fall 11.38; kSp 10.92), lean rate 74 (p50 19), miss -0.2, balance
  - P1: stall (< 6 m/s) in straight, stick centred, out, tS 6.63, 0.40 m/s (at the fall -2.96; kSp 0.51), lean rate 230 (p50 86), miss 29.4, balance; +4.77 s later
- right s1 w5
  - A0: the release (< 1 s), in, tS 2.13, 12.37 m/s (at the fall 11.97; kSp 12.37), lean rate 43 (p50 45), miss -0.2, balance
  - P1: stall (< 6 m/s) in straight, stick centred, in, tS 6.92, -0.74 m/s (at the fall -3.82; kSp -1.17), lean rate 224 (p50 95), miss 27.7, balance; +4.78 s later
- right s1 w9
  - A0: the release (< 1 s), in, tS 2.13, 11.98 m/s (at the fall 11.46; kSp 11.99), lean rate 49 (p50 47), miss 0.8, balance
  - P1: stall (< 6 m/s) in straight, stick centred, in, tS 6.25, 2.90 m/s (at the fall 1.65; kSp 2.46), lean rate 79 (p50 20), miss 11.2, balance; +4.12 s later
- right s2 w10
  - A0: the release (< 1 s), in, tS 2.25, 12.37 m/s (at the fall 12.14; kSp 12.33), lean rate 63 (p50 53), miss 0.9, balance
  - P1: stall (< 6 m/s) in straight, stick centred, in, tS 7.42, 1.34 m/s (at the fall 0.71; kSp 1.42), lean rate 0 (p50 127), miss 28.9, lost board; +5.17 s later
- right s3 w3
  - A0: the release (< 1 s), in, tS 2.13, 12.36 m/s (at the fall 12.03; kSp 12.37), lean rate 42 (p50 54), miss 1.9, balance
  - P1: stall (< 6 m/s) in straight, stick centred, in, tS 6.85, -0.64 m/s (at the fall 0.06; kSp -0.82), lean rate 111 (p50 42), miss 18.6, balance; +4.72 s later
- right s3 w10
  - A0: the steer, in, tS 1.87, 10.81 m/s (at the fall 11.38; kSp 10.92), lean rate 74 (p50 19), miss -0.2, balance
  - P1: stall (< 6 m/s) in straight, stick centred, in, tS 6.23, 3.03 m/s (at the fall -1.78; kSp 3.05), lean rate 117 (p50 44), miss 20.0, balance; +4.37 s later

#### P1's falls on the hw rides it kept past tS 2.5: 16 falls

- doing: stall (< 6 m/s) 16
- side: in 10, out 6
- the stalls by what the stick or the script was doing: straight, stick centred 16
- the fall, tS s: p50 6.78 (p25 6.61 .. p75 7.38), n 16
- speed through the water 0.25 s before, m/s: p50 1.68 (p25 0.94 .. p75 2.91), n 16
- the speed the balance designs at then (kSp), m/s: p50 1.55 (p25 0.72 .. p75 2.77), n 16
- speed through the water at tS 3 (standing then), m/s: p50 10.13 (p25 9.83 .. p75 10.31), n 16
- speed through the water at tS 4 (standing then), m/s: p50 8.16 (p25 7.78 .. p75 8.57), n 16
- lean rate toward the fall 0.25 s before, deg/s: p50 85 (p25 44 .. p75 113), n 16
- lean rate p50 over 0.75-0.25 s before, deg/s: p50 43 (p25 21 .. p75 98), n 16
- forward-run miss p50 over 0.75-0.25 s before, deg: p50 19.3 (p25 11.0 .. p75 27.7), n 16
- at >= 11 m/s 0.25 s before: 0; positive miss: 15 of 16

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
