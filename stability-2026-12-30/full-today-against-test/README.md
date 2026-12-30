# The full set: today against the test version, all six seas whole

*M1, 30 December 2026, 08:50 UTC. Today: 210ec1d86 with `address-2026-12-30.txt`. Test version: tree `ccb429348f9b` (the ride code of 8c6962a28) with `&comeUp=across&turnForce=on&snapMove=light&wallGlide=on` behind it. These hands never throw the stick to the other side, so `comeUp=quick` (b9149ad08) and `turnHold` give the same rides. The reef's three Big seas (18 waves, nine hands) and three Medium seas (16 waves, three hands): 210 rides on each side.*

**Read by the balance's own parts** (`npm run report:parts` on `claude/stability-parts`), not by the bar: with `turnForce=on` the bar is the turn's own, 0.16 at full stick by design.

**In short**

| | rides | last 5 s today | last 5 s test version | better | worse |
| --- | --- | --- | --- | --- | --- |
| Big | 162 | 95 | 126 | 83 | 5 |
| Medium | 48 | 24 | 31 | 21 | 2 |
| both | 210 | 119 | 157 | 104 | 7 |

The Snap on Big: 4 of 36 today, 26 of 36 in the test version.

**The seven worse ones**
- **Two lasted and fall now, both on Medium with the stick to the left:** `med:s1:w3:none:left` at 4.80 s, `med:s2:w8:none:left` at 4.82 s. The first was ridden again with every detail written down.
  - The turn itself holds. It brings the board round further. At 4.4 s it points 72 degrees from the beach, 50 today, so the surfer runs along the wall with the crest 4 m behind (today 6.3) and the water 13 degrees steep across the board (today 9.5).
  - The hands are off from 2 s. At 4.2 to 4.35 s the board, drifting 20 degrees sideways of its nose, crosses uneven water: from 4.30 to 4.33 s it loses 0.4 m/s through the water and nothing over the ground, and it yaws by 16 degrees a second one way, by 4.6 s 49 the other way.
  - The feet then press toward the wave's side: 3 cm off the middle at 4.27 s, 13 cm at 4.53 s, which is the end of the sole, with the ankles at their limit. The deck rolls into the wave, from level at 4.33 s to 36 degrees at 4.70 s; the body follows, 17 degrees. The margin is gone at 4.67 s.
  - The other ride has the same trace in speed, yaw and margin; its details were not ridden. The three other rides of the test version with every detail come round to 53 degrees at most and stay up.
  - Its end is that of handoff item 73: the feet at the end of the sole roll the deck into the wave. Its beginning is not: no steep wall comes, the water under the board stays 12 to 14 degrees steep. It is not a fall of the turn, which was over two seconds before.
- **Four last on both sides** (`big:s2:w13:none:left`; `big:s3:w12` with Mid left, Mid right and Compress left). The board leans deeper in the turn, as it is meant to: the least part dips to 0.22 to 0.29 for a moment (today 0.38 to 0.40) and comes back.
- **One falls on both sides:** `big:s3:w6:none:left`, at 2.57 s today and 2.45 s in the test version.

| switch | old | new |
| --- | --- | --- |
| comeUp | quick | across |
| turnForce | not set | on |
| snapMove | not set | light |
| wallGlide | not set | on |

The bar against the least part, largest difference in a row: old side 0.0001 (52710 rows), new side 0.7567 (59716 rows).

**On the new side the bar is not the least part** (`turnForce=on`): what the report calls "lowest reserve" can't be laid beside the other side's.

| group | rides on both sides | last 5 s, old | last 5 s, new | worse | better |
| --- | --- | --- | --- | --- | --- |
| big s1 | 45 | 30 | 36 | 0 | 17 |
| big s2 | 72 | 39 | 54 | 1 | 43 |
| big s3 | 45 | 26 | 36 | 4 | 23 |
| med s1 | 15 | 9 | 13 | 1 | 6 |
| med s2 | 21 | 12 | 13 | 1 | 9 |
| med s3 | 12 | 3 | 5 | 0 | 6 |
| all | 210 | 119 | 157 | 7 | 104 |

| by the hand | rides on both sides | last 5 s, old | last 5 s, new | worse | better |
| --- | --- | --- | --- | --- | --- |
| hisway | 34 | 30 | 30 | 0 | 7 |
| none left | 34 | 17 | 20 | 5 | 15 |
| none right | 34 | 18 | 24 | 1 | 19 |
| crouch left | 18 | 14 | 14 | 0 | 4 |
| crouch right | 18 | 14 | 14 | 0 | 2 |
| compress left | 18 | 11 | 14 | 1 | 11 |
| compress right | 18 | 11 | 15 | 0 | 10 |
| snap left | 18 | 3 | 13 | 0 | 18 |
| snap right | 18 | 1 | 13 | 0 | 18 |
| all | 210 | 119 | 157 | 7 | 104 |

**Worse, 7:**

| ride | old | new | why |
| --- | --- | --- | --- |
| big:s2:w13:none:left | lasts | lasts | least part 0.40 to 0.29 (margin, at 1.57 s) |
| big:s3:w6:none:left | falls at 2.57 s | falls at 2.45 s | least part 0.11 to 0.00 (margin, at 2.43 s) |
| big:s3:w12:none:left | lasts | lasts | least part 0.40 to 0.22 (margin, at 1.48 s) |
| big:s3:w12:none:right | lasts | lasts | least part 0.40 to 0.22 (margin, at 1.48 s) |
| big:s3:w12:compress:left | lasts | lasts | least part 0.38 to 0.27 (knee, at 2.33 s) |
| med:s1:w3:none:left | lasts | falls at 4.80 s | lasted, falls now; least part 0.31 to 0.00 (margin, at 4.67 s) |
| med:s2:w8:none:left | lasts | falls at 4.82 s | lasted, falls now; least part 0.34 to 0.00 (margin, at 4.67 s) |

**Better, 104:**

| ride | old | new | why |
| --- | --- | --- | --- |
| big:s1:w1:snap:left | lasts | lasts | least part 0.27 to 0.41 |
| big:s1:w1:snap:right | falls at 4.78 s | lasts | fell, lasts now; least part 0.01 to 0.41 |
| big:s1:w3:compress:right | lasts | lasts | least part 0.16 to 0.27 |
| big:s1:w3:snap:left | falls at 2.55 s | lasts | fell, lasts now; least part 0.00 to 0.34 |
| big:s1:w3:snap:right | falls at 3.85 s | lasts | fell, lasts now; least part 0.01 to 0.34 |
| big:s1:w6:none:left | lasts | lasts | least part 0.00 to 0.13 |
| big:s1:w6:snap:left | falls at 2.72 s | falls at 4.78 s | 2.07 s later |
| big:s1:w6:snap:right | falls at 1.50 s | falls at 4.97 s | 3.47 s later |
| big:s1:w5:crouch:left | falls at 4.73 s | falls at 4.98 s | 0.25 s later |
| big:s1:w5:compress:left | falls at 4.75 s | falls at 5.00 s | 0.25 s later |
| big:s1:w5:compress:right | falls at 4.98 s | lasts | fell, lasts now; least part 0.06 to 0.17 |
| big:s1:w5:snap:left | falls at 2.07 s | falls at 4.50 s | 2.43 s later |
| big:s1:w5:snap:right | falls at 2.03 s | falls at 4.45 s | 2.42 s later |
| big:s1:w8:none:left | lasts | lasts | least part 0.16 to 0.34 |
| big:s1:w8:none:right | lasts | lasts | least part 0.16 to 0.35 |
| big:s1:w8:snap:left | falls at 2.98 s | lasts | fell, lasts now; least part 0.00 to 0.35 |
| big:s1:w8:snap:right | falls at 4.13 s | lasts | fell, lasts now; least part 0.00 to 0.35 |
| big:s2:w4:none:left | lasts | lasts | least part 0.14 to 0.31 |
| big:s2:w4:none:right | lasts | lasts | least part 0.13 to 0.32 |
| big:s2:w4:compress:left | lasts | lasts | least part 0.25 to 0.37 |
| big:s2:w4:compress:right | lasts | lasts | least part 0.24 to 0.37 |
| big:s2:w4:snap:left | lasts | lasts | least part 0.15 to 0.37 |
| big:s2:w4:snap:right | falls at 5.00 s | lasts | fell, lasts now; least part 0.03 to 0.37 |
| big:s2:w5:snap:left | lasts | lasts | least part 0.02 to 0.40 |
| big:s2:w5:snap:right | lasts | lasts | least part 0.04 to 0.40 |
| big:s2:w6:none:left | lasts | lasts | least part 0.08 to 0.25 |
| big:s2:w6:none:right | lasts | lasts | least part 0.11 to 0.25 |
| big:s2:w6:compress:left | falls at 1.98 s | lasts | fell, lasts now |
| big:s2:w6:compress:right | falls at 1.98 s | lasts | fell, lasts now |
| big:s2:w6:snap:left | falls at 2.87 s | lasts | fell, lasts now; least part 0.00 to 0.25 |
| big:s2:w6:snap:right | falls at 3.17 s | lasts | fell, lasts now; least part 0.00 to 0.25 |
| big:s2:w8:none:left | falls at 3.63 s | lasts | fell, lasts now; least part 0.00 to 0.34 |
| big:s2:w8:compress:left | falls at 2.98 s | lasts | fell, lasts now; least part 0.00 to 0.23 |
| big:s2:w8:compress:right | falls at 3.43 s | lasts | fell, lasts now; least part 0.00 to 0.34 |
| big:s2:w8:snap:left | falls at 2.28 s | lasts | fell, lasts now; least part 0.00 to 0.36 |
| big:s2:w8:snap:right | falls at 2.32 s | lasts | fell, lasts now; least part 0.11 to 0.36 |
| big:s2:w11:compress:left | lasts | lasts | least part 0.00 to 0.11 |
| big:s2:w11:compress:right | falls at 2.25 s | lasts | fell, lasts now |
| big:s2:w11:snap:left | falls at 2.08 s | lasts | fell, lasts now; least part 0.00 to 0.38 |
| big:s2:w11:snap:right | falls at 2.03 s | lasts | fell, lasts now; least part 0.00 to 0.38 |
| big:s2:w13:snap:left | falls at 2.92 s | lasts | fell, lasts now; least part 0.00 to 0.37 |
| big:s2:w13:snap:right | falls at 3.87 s | lasts | fell, lasts now; least part 0.00 to 0.37 |
| big:s2:w15:hisway | falls at 2.70 s | falls at 4.10 s | 1.40 s later |
| big:s2:w15:none:left | falls at 2.72 s | falls at 3.33 s | 0.62 s later |
| big:s2:w15:none:right | falls at 2.17 s | falls at 3.30 s | 1.13 s later |
| big:s2:w15:crouch:left | falls at 2.50 s | falls at 4.05 s | 1.55 s later |
| big:s2:w15:crouch:right | falls at 2.47 s | falls at 3.73 s | 1.27 s later |
| big:s2:w15:compress:left | falls at 2.62 s | falls at 3.58 s | 0.97 s later |
| big:s2:w15:compress:right | falls at 2.57 s | falls at 3.67 s | 1.10 s later |
| big:s2:w15:snap:left | falls at 1.63 s | falls at 2.75 s | 1.12 s later |
| big:s2:w15:snap:right | falls at 1.70 s | falls at 2.73 s | 1.03 s later |
| big:s2:w16:hisway | falls at 2.13 s | falls at 2.83 s | 0.70 s later |
| big:s2:w16:none:left | falls at 1.85 s | falls at 2.57 s | 0.72 s later |
| big:s2:w16:none:right | falls at 1.85 s | falls at 2.63 s | 0.78 s later |
| big:s2:w16:crouch:left | falls at 1.95 s | falls at 2.77 s | 0.82 s later |
| big:s2:w16:crouch:right | falls at 1.95 s | falls at 2.63 s | 0.68 s later |
| big:s2:w16:compress:left | falls at 2.03 s | falls at 2.88 s | 0.85 s later |
| big:s2:w16:compress:right | falls at 1.90 s | falls at 2.78 s | 0.88 s later |
| big:s2:w16:snap:left | falls at 1.33 s | falls at 2.15 s | 0.82 s later |
| big:s2:w16:snap:right | falls at 1.33 s | falls at 2.22 s | 0.88 s later |
| big:s3:w2:none:left | lasts | lasts | least part 0.13 to 0.30 |
| big:s3:w2:none:right | lasts | lasts | least part 0.09 to 0.26 |
| big:s3:w2:compress:left | lasts | lasts | least part 0.27 to 0.39 |
| big:s3:w2:compress:right | lasts | lasts | least part 0.21 to 0.36 |
| big:s3:w2:snap:left | falls at 2.93 s | lasts | fell, lasts now; least part 0.00 to 0.39 |
| big:s3:w2:snap:right | falls at 3.68 s | lasts | fell, lasts now; least part 0.08 to 0.39 |
| big:s3:w4:none:left | lasts | lasts | least part 0.09 to 0.24 |
| big:s3:w4:none:right | lasts | lasts | least part 0.12 to 0.24 |
| big:s3:w4:compress:left | lasts | lasts | least part 0.01 to 0.23 |
| big:s3:w4:compress:right | lasts | lasts | least part 0.00 to 0.24 |
| big:s3:w4:snap:left | falls at 2.20 s | lasts | fell, lasts now; least part 0.00 to 0.24 |
| big:s3:w4:snap:right | falls at 2.07 s | lasts | fell, lasts now; least part 0.00 to 0.24 |
| big:s3:w3:none:right | falls at 4.45 s | falls at 4.37 s | least part 0.00 to 0.12 |
| big:s3:w3:crouch:left | falls at 3.95 s | falls at 4.25 s | 0.30 s later |
| big:s3:w3:compress:left | falls at 3.65 s | falls at 4.28 s | 0.63 s later |
| big:s3:w3:snap:left | falls at 3.02 s | falls at 4.72 s | 1.70 s later |
| big:s3:w3:snap:right | falls at 2.93 s | falls at 4.72 s | 1.78 s later |
| big:s3:w6:none:right | falls at 2.62 s | lasts | fell, lasts now; least part 0.05 to 0.20 |
| big:s3:w6:compress:left | falls at 2.30 s | lasts | fell, lasts now; least part 0.08 to 0.23 |
| big:s3:w6:snap:left | falls at 2.72 s | lasts | fell, lasts now; least part 0.00 to 0.39 |
| big:s3:w6:snap:right | falls at 2.05 s | lasts | fell, lasts now; least part 0.01 to 0.39 |
| big:s3:w12:snap:left | falls at 2.93 s | lasts | fell, lasts now; least part 0.00 to 0.39 |
| big:s3:w12:snap:right | falls at 3.13 s | lasts | fell, lasts now; least part 0.00 to 0.39 |
| med:s1:w1:none:left | falls at 2.42 s | lasts | fell, lasts now; least part 0.06 to 0.33 |
| med:s1:w1:none:right | falls at 2.83 s | lasts | fell, lasts now; least part 0.00 to 0.40 |
| med:s1:w5:none:right | falls at 4.83 s | lasts | fell, lasts now |
| med:s1:w6:hisway | lasts | lasts | least part 0.00 to 0.40 |
| med:s1:w6:none:left | falls at 3.10 s | lasts | fell, lasts now |
| med:s1:w6:none:right | falls at 3.07 s | lasts | fell, lasts now |
| med:s2:w7:none:right | falls at 4.00 s | falls at 4.30 s | 0.30 s later |
| med:s2:w10:hisway | falls at 2.60 s | falls at 3.35 s | 0.75 s later |
| med:s2:w10:none:left | falls at 2.20 s | falls at 3.07 s | 0.87 s later |
| med:s2:w10:none:right | falls at 2.22 s | falls at 3.05 s | 0.83 s later |
| med:s2:w12:hisway | lasts | lasts | least part 0.01 to 0.27 |
| med:s2:w12:none:right | falls at 4.40 s | falls at 4.72 s | 0.32 s later |
| med:s2:w13:hisway | lasts | lasts | least part 0.00 to 0.40 |
| med:s2:w13:none:left | falls at 4.03 s | lasts | fell, lasts now; least part 0.00 to 0.35 |
| med:s2:w13:none:right | falls at 3.18 s | lasts | fell, lasts now; least part 0.00 to 0.31 |
| med:s3:w3:none:right | falls at 4.70 s | falls at 4.95 s | 0.25 s later |
| med:s3:w5:hisway | falls at 4.23 s | falls at 4.92 s | 0.68 s later |
| med:s3:w5:none:left | falls at 3.45 s | falls at 3.95 s | 0.50 s later |
| med:s3:w5:none:right | falls at 3.82 s | falls at 4.07 s | 0.25 s later |
| med:s3:w4:none:left | falls at 2.82 s | lasts | fell, lasts now; least part 0.00 to 0.32 |
| med:s3:w4:none:right | falls at 2.77 s | lasts | fell, lasts now; least part 0.00 to 0.32 |

| ride | old: least part, at | new: least part, at | new: lowest bar |
| --- | --- | --- | --- |
| big:s1:w1:hisway | 0.415 knee, 0.02 s | 0.413 knee, 0.02 s | 0.413 |
| big:s1:w1:none:left | 0.121 margin, 1.48 s | 0.211 margin, 1.43 s | 0.161 |
| big:s1:w1:none:right | 0.119 margin, 1.48 s | 0.211 margin, 1.42 s | 0.161 |
| big:s1:w1:crouch:left | 0.287 margin, 1.38 s | 0.351 knee, 2.22 s | 0.160 |
| big:s1:w1:crouch:right | 0.282 margin, 1.38 s | 0.359 knee, 1.72 s | 0.160 |
| big:s1:w1:compress:left | 0.273 knee, 1.70 s | 0.325 knee, 1.77 s | 0.160 |
| big:s1:w1:compress:right | 0.270 knee, 1.70 s | 0.324 knee, 1.75 s | 0.160 |
| big:s1:w1:snap:left | 0.272 knee, 4.18 s | 0.413 knee, 0.02 s | 0.161 |
| big:s1:w1:snap:right | 0.012 grip, 4.77 s | 0.413 knee, 0.02 s | 0.161 |
| big:s1:w3:hisway | 0.347 knee, 0.00 s | 0.345 knee, 0.00 s | 0.345 |
| big:s1:w3:none:left | 0.072 margin, 1.48 s | 0.153 margin, 1.47 s | 0.160 |
| big:s1:w3:none:right | 0.080 margin, 1.48 s | 0.148 margin, 1.47 s | 0.159 |
| big:s1:w3:crouch:left | 0.275 margin, 1.47 s | 0.300 knee, 1.95 s | 0.160 |
| big:s1:w3:crouch:right | 0.243 margin, 1.50 s | 0.220 knee, 2.03 s | 0.160 |
| big:s1:w3:compress:left | 0.192 knee, 2.03 s | 0.265 knee, 1.77 s | 0.160 |
| big:s1:w3:compress:right | 0.160 knee, 2.08 s | 0.274 knee, 1.78 s | 0.160 |
| big:s1:w3:snap:left | 0.000 margin, 2.45 s | 0.340 knee, 0.23 s | 0.161 |
| big:s1:w3:snap:right | 0.011 margin, 2.45 s | 0.340 knee, 0.23 s | 0.161 |
| big:s1:w6:hisway | 0.074 grip, 5.00 s | 0.129 knee, 0.02 s | 0.129 |
| big:s1:w6:none:left | 0.000 margin, 1.27 s | 0.129 knee, 0.02 s | 0.129 |
| big:s1:w6:none:right | 0.181 knee, 0.08 s | 0.129 knee, 0.02 s | 0.129 |
| big:s1:w6:crouch:left | 0.181 knee, 0.08 s | 0.129 knee, 0.02 s | 0.129 |
| big:s1:w6:crouch:right | 0.181 knee, 0.08 s | 0.129 knee, 0.02 s | 0.129 |
| big:s1:w6:compress:left | 0.181 knee, 0.08 s | 0.129 knee, 0.02 s | 0.129 |
| big:s1:w6:compress:right | 0.181 knee, 0.08 s | 0.129 knee, 0.02 s | 0.129 |
| big:s1:w6:snap:left | 0.000 margin, 1.20 s | 0.000 margin, 4.65 s | 0.000 |
| big:s1:w6:snap:right | 0.000 margin, 1.43 s | 0.000 margin, 4.82 s | 0.000 |
| big:s1:w5:hisway | 0.000 grip, 4.38 s | 0.000 grip, 4.65 s | 0.000 |
| big:s1:w5:none:left | 0.016 margin, 4.80 s | 0.005 margin, 4.93 s | 0.005 |
| big:s1:w5:none:right | 0.000 grip, 4.75 s | 0.007 margin, 4.87 s | 0.007 |
| big:s1:w5:crouch:left | 0.129 margin, 4.72 s | 0.012 margin, 4.97 s | 0.012 |
| big:s1:w5:crouch:right | 0.051 margin, 4.80 s | 0.035 margin, 4.97 s | 0.034 |
| big:s1:w5:compress:left | 0.050 margin, 4.73 s | 0.053 margin, 4.98 s | 0.053 |
| big:s1:w5:compress:right | 0.059 margin, 4.97 s | 0.174 knee, 0.83 s | 0.160 |
| big:s1:w5:snap:left | 0.000 margin, 2.00 s | 0.000 margin, 4.38 s | 0.000 |
| big:s1:w5:snap:right | 0.038 margin, 2.02 s | 0.000 margin, 4.35 s | 0.000 |
| big:s1:w8:hisway | 0.310 knee, 1.33 s | 0.323 knee, 0.87 s | 0.323 |
| big:s1:w8:none:left | 0.156 margin, 1.38 s | 0.336 margin, 1.32 s | 0.161 |
| big:s1:w8:none:right | 0.164 margin, 1.38 s | 0.345 knee, 0.00 s | 0.161 |
| big:s1:w8:crouch:left | 0.338 margin, 1.37 s | 0.345 knee, 0.00 s | 0.160 |
| big:s1:w8:crouch:right | 0.345 margin, 1.37 s | 0.345 knee, 0.00 s | 0.160 |
| big:s1:w8:compress:left | 0.288 knee, 1.72 s | 0.323 knee, 0.87 s | 0.160 |
| big:s1:w8:compress:right | 0.280 knee, 2.28 s | 0.323 knee, 0.87 s | 0.160 |
| big:s1:w8:snap:left | 0.000 margin, 2.70 s | 0.345 knee, 0.00 s | 0.161 |
| big:s1:w8:snap:right | 0.000 knee, 3.17 s | 0.345 knee, 0.00 s | 0.161 |
| big:s2:w4:hisway | 0.375 knee, 0.00 s | 0.372 knee, 0.00 s | 0.372 |
| big:s2:w4:none:left | 0.136 margin, 1.42 s | 0.312 margin, 1.35 s | 0.161 |
| big:s2:w4:none:right | 0.128 margin, 1.42 s | 0.319 margin, 1.35 s | 0.161 |
| big:s2:w4:crouch:left | 0.318 knee, 1.65 s | 0.372 knee, 0.00 s | 0.160 |
| big:s2:w4:crouch:right | 0.314 knee, 1.65 s | 0.372 knee, 0.00 s | 0.160 |
| big:s2:w4:compress:left | 0.247 knee, 1.62 s | 0.372 knee, 0.00 s | 0.160 |
| big:s2:w4:compress:right | 0.239 knee, 1.62 s | 0.372 knee, 0.00 s | 0.160 |
| big:s2:w4:snap:left | 0.153 knee, 3.73 s | 0.372 knee, 0.00 s | 0.161 |
| big:s2:w4:snap:right | 0.031 margin, 4.82 s | 0.372 knee, 0.00 s | 0.161 |
| big:s2:w5:hisway | 0.406 knee, 0.12 s | 0.403 knee, 0.12 s | 0.403 |
| big:s2:w5:none:left | 0.206 margin, 1.53 s | 0.176 margin, 1.48 s | 0.160 |
| big:s2:w5:none:right | 0.209 margin, 1.53 s | 0.178 margin, 1.48 s | 0.160 |
| big:s2:w5:crouch:left | 0.297 knee, 2.12 s | 0.266 margin, 1.45 s | 0.160 |
| big:s2:w5:crouch:right | 0.311 margin, 1.42 s | 0.266 margin, 1.45 s | 0.160 |
| big:s2:w5:compress:left | 0.222 knee, 2.05 s | 0.277 knee, 1.67 s | 0.160 |
| big:s2:w5:compress:right | 0.229 knee, 2.03 s | 0.255 knee, 1.68 s | 0.160 |
| big:s2:w5:snap:left | 0.017 knee, 2.07 s | 0.403 knee, 0.12 s | 0.161 |
| big:s2:w5:snap:right | 0.039 knee, 2.13 s | 0.403 knee, 0.12 s | 0.161 |
| big:s2:w6:hisway | 0.087 knee, 0.78 s | 0.082 knee, 0.80 s | 0.082 |
| big:s2:w6:none:left | 0.083 margin, 1.33 s | 0.248 knee, 0.10 s | 0.161 |
| big:s2:w6:none:right | 0.107 margin, 1.33 s | 0.248 knee, 0.10 s | 0.161 |
| big:s2:w6:crouch:left | 0.252 knee, 0.10 s | 0.248 knee, 0.10 s | 0.160 |
| big:s2:w6:crouch:right | 0.252 knee, 0.10 s | 0.248 knee, 0.10 s | 0.160 |
| big:s2:w6:compress:left | 0.087 knee, 0.78 s | 0.082 knee, 0.80 s | 0.082 |
| big:s2:w6:compress:right | 0.087 knee, 0.78 s | 0.082 knee, 0.80 s | 0.082 |
| big:s2:w6:snap:left | 0.000 margin, 2.67 s | 0.248 knee, 0.10 s | 0.161 |
| big:s2:w6:snap:right | 0.000 margin, 2.98 s | 0.248 knee, 0.10 s | 0.161 |
| big:s2:w8:hisway | 0.389 knee, 0.20 s | 0.366 knee, 0.80 s | 0.366 |
| big:s2:w8:none:left | 0.000 margin, 3.57 s | 0.340 margin, 1.62 s | 0.161 |
| big:s2:w8:none:right | 0.376 knee, 2.38 s | 0.342 margin, 1.65 s | 0.161 |
| big:s2:w8:crouch:left | 0.389 knee, 0.20 s | 0.377 knee, 0.20 s | 0.161 |
| big:s2:w8:crouch:right | 0.389 knee, 0.20 s | 0.377 knee, 0.20 s | 0.161 |
| big:s2:w8:compress:left | 0.000 margin, 2.68 s | 0.226 knee, 2.15 s | 0.160 |
| big:s2:w8:compress:right | 0.000 margin, 3.37 s | 0.342 knee, 2.22 s | 0.160 |
| big:s2:w8:snap:left | 0.000 margin, 2.23 s | 0.364 knee, 0.25 s | 0.161 |
| big:s2:w8:snap:right | 0.113 margin, 2.30 s | 0.364 knee, 0.25 s | 0.161 |
| big:s2:w11:hisway | 0.252 knee, 1.73 s | 0.237 knee, 1.75 s | 0.237 |
| big:s2:w11:none:left | 0.041 margin, 1.48 s | 0.078 margin, 1.48 s | 0.157 |
| big:s2:w11:none:right | 0.053 margin, 1.48 s | 0.087 margin, 1.48 s | 0.157 |
| big:s2:w11:crouch:left | 0.016 knee, 1.78 s | 0.092 margin, 1.48 s | 0.158 |
| big:s2:w11:crouch:right | 0.084 margin, 1.52 s | 0.122 knee, 2.02 s | 0.160 |
| big:s2:w11:compress:left | 0.000 knee, 1.90 s | 0.106 knee, 1.77 s | 0.160 |
| big:s2:w11:compress:right | 0.021 knee, 1.88 s | 0.097 knee, 1.80 s | 0.160 |
| big:s2:w11:snap:left | 0.000 knee, 1.95 s | 0.384 knee, 0.22 s | 0.161 |
| big:s2:w11:snap:right | 0.000 knee, 1.88 s | 0.384 knee, 0.22 s | 0.161 |
| big:s2:w13:hisway | 0.418 knee, 0.18 s | 0.406 knee, 0.18 s | 0.406 |
| big:s2:w13:none:left | 0.404 knee, 0.27 s | 0.287 margin, 1.57 s | 0.160 |
| big:s2:w13:none:right | 0.325 margin, 1.52 s | 0.231 margin, 1.48 s | 0.160 |
| big:s2:w13:crouch:left | 0.407 knee, 2.45 s | 0.366 knee, 1.88 s | 0.160 |
| big:s2:w13:crouch:right | 0.339 knee, 1.85 s | 0.321 knee, 2.30 s | 0.160 |
| big:s2:w13:compress:left | 0.368 knee, 1.68 s | 0.332 knee, 2.22 s | 0.160 |
| big:s2:w13:compress:right | 0.262 knee, 1.80 s | 0.283 knee, 1.83 s | 0.160 |
| big:s2:w13:snap:left | 0.000 margin, 2.58 s | 0.372 knee, 0.28 s | 0.161 |
| big:s2:w13:snap:right | 0.000 knee, 1.95 s | 0.372 knee, 0.28 s | 0.161 |
| big:s2:w15:hisway | 0.011 margin, 2.68 s | 0.049 margin, 4.08 s | 0.049 |
| big:s2:w15:none:left | 0.000 margin, 2.35 s | 0.000 margin, 3.17 s | 0.000 |
| big:s2:w15:none:right | 0.000 margin, 2.07 s | 0.000 margin, 3.17 s | 0.000 |
| big:s2:w15:crouch:left | 0.000 margin, 2.28 s | 0.000 grip, 3.95 s | 0.000 |
| big:s2:w15:crouch:right | 0.000 margin, 2.23 s | 0.071 margin, 3.72 s | 0.000 |
| big:s2:w15:compress:left | 0.000 margin, 2.50 s | 0.000 posture, 3.57 s | 0.000 |
| big:s2:w15:compress:right | 0.000 margin, 2.38 s | 0.000 posture, 3.57 s | 0.000 |
| big:s2:w15:snap:left | 0.000 margin, 1.62 s | 0.000 margin, 2.62 s | 0.000 |
| big:s2:w15:snap:right | 0.097 margin, 1.68 s | 0.000 margin, 2.63 s | 0.000 |
| big:s2:w16:hisway | 0.036 margin, 2.12 s | 0.051 margin, 2.82 s | 0.051 |
| big:s2:w16:none:left | 0.000 margin, 1.65 s | 0.000 margin, 2.53 s | 0.000 |
| big:s2:w16:none:right | 0.000 margin, 1.65 s | 0.000 margin, 2.55 s | 0.000 |
| big:s2:w16:crouch:left | 0.020 margin, 1.93 s | 0.077 margin, 2.75 s | 0.000 |
| big:s2:w16:crouch:right | 0.020 margin, 1.93 s | 0.006 margin, 2.62 s | 0.000 |
| big:s2:w16:compress:left | 0.138 margin, 2.02 s | 0.002 margin, 2.70 s | 0.000 |
| big:s2:w16:compress:right | 0.046 margin, 1.88 s | 0.021 margin, 2.68 s | 0.000 |
| big:s2:w16:snap:left | 0.034 margin, 1.32 s | 0.000 margin, 2.07 s | 0.000 |
| big:s2:w16:snap:right | 0.047 margin, 1.32 s | 0.000 margin, 1.97 s | 0.000 |
| big:s3:w2:hisway | 0.388 knee, 0.00 s | 0.386 knee, 0.00 s | 0.386 |
| big:s3:w2:none:left | 0.132 margin, 1.40 s | 0.302 margin, 1.42 s | 0.161 |
| big:s3:w2:none:right | 0.091 margin, 1.40 s | 0.259 margin, 1.42 s | 0.161 |
| big:s3:w2:crouch:left | 0.292 margin, 1.37 s | 0.386 knee, 0.00 s | 0.160 |
| big:s3:w2:crouch:right | 0.268 margin, 1.37 s | 0.331 knee, 1.73 s | 0.160 |
| big:s3:w2:compress:left | 0.273 knee, 1.60 s | 0.386 knee, 0.00 s | 0.160 |
| big:s3:w2:compress:right | 0.210 knee, 1.65 s | 0.360 knee, 1.70 s | 0.160 |
| big:s3:w2:snap:left | 0.000 grip, 2.82 s | 0.386 knee, 0.00 s | 0.161 |
| big:s3:w2:snap:right | 0.085 margin, 3.67 s | 0.386 knee, 0.00 s | 0.161 |
| big:s3:w4:hisway | 0.236 knee, 0.08 s | 0.235 knee, 0.08 s | 0.235 |
| big:s3:w4:none:left | 0.086 margin, 1.33 s | 0.235 knee, 0.08 s | 0.161 |
| big:s3:w4:none:right | 0.115 margin, 1.33 s | 0.235 knee, 0.08 s | 0.161 |
| big:s3:w4:crouch:left | 0.183 knee, 1.60 s | 0.235 knee, 0.08 s | 0.160 |
| big:s3:w4:crouch:right | 0.161 knee, 1.62 s | 0.235 knee, 0.08 s | 0.160 |
| big:s3:w4:compress:left | 0.013 knee, 1.57 s | 0.231 knee, 1.42 s | 0.160 |
| big:s3:w4:compress:right | 0.000 knee, 1.55 s | 0.235 knee, 0.08 s | 0.160 |
| big:s3:w4:snap:left | 0.000 knee, 1.62 s | 0.235 knee, 0.08 s | 0.161 |
| big:s3:w4:snap:right | 0.000 knee, 1.92 s | 0.235 knee, 0.08 s | 0.161 |
| big:s3:w3:hisway | 0.106 knee, 0.73 s | 0.150 knee, 0.72 s | 0.150 |
| big:s3:w3:none:left | 0.046 margin, 4.25 s | 0.000 margin, 4.23 s | 0.000 |
| big:s3:w3:none:right | 0.000 grip, 4.35 s | 0.123 margin, 4.35 s | 0.000 |
| big:s3:w3:crouch:left | 0.104 margin, 3.93 s | 0.103 margin, 4.23 s | 0.000 |
| big:s3:w3:crouch:right | 0.000 grip, 4.23 s | 0.006 margin, 4.43 s | 0.000 |
| big:s3:w3:compress:left | 0.006 margin, 3.63 s | 0.036 margin, 4.27 s | 0.000 |
| big:s3:w3:compress:right | 0.000 grip, 4.02 s | 0.000 grip, 4.53 s | 0.000 |
| big:s3:w3:snap:left | 0.000 margin, 2.40 s | 0.000 margin, 4.57 s | 0.000 |
| big:s3:w3:snap:right | 0.000 margin, 2.62 s | 0.000 margin, 4.67 s | 0.000 |
| big:s3:w6:hisway | 0.197 knee, 2.88 s | 0.178 knee, 2.82 s | 0.178 |
| big:s3:w6:none:left | 0.108 margin, 2.55 s | 0.005 margin, 2.43 s | 0.160 |
| big:s3:w6:none:right | 0.046 margin, 2.60 s | 0.203 margin, 1.60 s | 0.161 |
| big:s3:w6:crouch:left | 0.244 knee, 3.02 s | 0.242 knee, 2.87 s | 0.161 |
| big:s3:w6:crouch:right | 0.310 knee, 3.02 s | 0.305 knee, 2.87 s | 0.161 |
| big:s3:w6:compress:left | 0.077 margin, 2.28 s | 0.231 knee, 2.85 s | 0.161 |
| big:s3:w6:compress:right | 0.048 margin, 2.25 s | 0.069 margin, 2.17 s | 0.161 |
| big:s3:w6:snap:left | 0.000 margin, 2.33 s | 0.390 knee, 0.23 s | 0.161 |
| big:s3:w6:snap:right | 0.011 margin, 2.03 s | 0.390 knee, 0.23 s | 0.161 |
| big:s3:w12:hisway | 0.403 knee, 0.18 s | 0.400 knee, 0.18 s | 0.400 |
| big:s3:w12:none:left | 0.398 knee, 0.22 s | 0.216 margin, 1.48 s | 0.160 |
| big:s3:w12:none:right | 0.398 knee, 0.22 s | 0.220 margin, 1.48 s | 0.161 |
| big:s3:w12:crouch:left | 0.398 knee, 2.45 s | 0.323 knee, 1.97 s | 0.160 |
| big:s3:w12:crouch:right | 0.403 knee, 0.18 s | 0.332 knee, 2.00 s | 0.160 |
| big:s3:w12:compress:left | 0.381 knee, 1.78 s | 0.272 knee, 2.33 s | 0.160 |
| big:s3:w12:compress:right | 0.385 knee, 1.78 s | 0.344 knee, 1.80 s | 0.160 |
| big:s3:w12:snap:left | 0.000 margin, 2.67 s | 0.394 knee, 0.23 s | 0.161 |
| big:s3:w12:snap:right | 0.000 knee, 2.55 s | 0.394 knee, 0.23 s | 0.161 |
| med:s1:w1:hisway | 0.438 knee, 0.20 s | 0.407 knee, 0.20 s | 0.407 |
| med:s1:w1:none:left | 0.060 margin, 2.40 s | 0.331 margin, 1.48 s | 0.160 |
| med:s1:w1:none:right | 0.000 margin, 2.63 s | 0.396 knee, 0.23 s | 0.160 |
| med:s1:w3:hisway | 0.376 knee, 0.20 s | 0.374 knee, 0.20 s | 0.374 |
| med:s1:w3:none:left | 0.308 margin, 1.47 s | 0.000 margin, 4.67 s | 0.000 |
| med:s1:w3:none:right | 0.336 margin, 1.45 s | 0.364 margin, 1.53 s | 0.161 |
| med:s1:w4:hisway | 0.413 knee, 0.15 s | 0.401 knee, 0.17 s | 0.401 |
| med:s1:w4:none:left | 0.211 margin, 1.47 s | 0.272 margin, 1.45 s | 0.161 |
| med:s1:w4:none:right | 0.255 margin, 1.47 s | 0.300 margin, 1.48 s | 0.161 |
| med:s1:w5:hisway | 0.146 knee, 0.77 s | 0.173 knee, 0.75 s | 0.173 |
| med:s1:w5:none:left | 0.000 margin, 4.67 s | 0.000 margin, 4.75 s | 0.000 |
| med:s1:w5:none:right | 0.046 margin, 4.82 s | 0.006 margin, 5.00 s | 0.006 |
| med:s1:w6:hisway | 0.000 grip, 4.57 s | 0.399 knee, 0.20 s | 0.398 |
| med:s1:w6:none:left | 0.000 margin, 2.97 s | 0.000 margin, 4.88 s | 0.000 |
| med:s1:w6:none:right | 0.000 margin, 2.95 s | 0.000 grip, 4.83 s | 0.000 |
| med:s2:w6:hisway | 0.409 knee, 0.82 s | 0.404 knee, 0.82 s | 0.404 |
| med:s2:w6:none:left | 0.299 margin, 1.45 s | 0.335 margin, 1.52 s | 0.160 |
| med:s2:w6:none:right | 0.297 margin, 1.45 s | 0.334 margin, 1.50 s | 0.161 |
| med:s2:w7:hisway | 0.000 grip, 4.55 s | 0.096 knee, 0.20 s | 0.096 |
| med:s2:w7:none:left | 0.006 knee, 0.20 s | 0.000 margin, 4.05 s | 0.000 |
| med:s2:w7:none:right | 0.006 knee, 0.20 s | 0.089 margin, 4.28 s | 0.000 |
| med:s2:w8:hisway | 0.387 knee, 0.20 s | 0.388 knee, 0.20 s | 0.388 |
| med:s2:w8:none:left | 0.337 margin, 1.48 s | 0.000 margin, 4.67 s | 0.000 |
| med:s2:w8:none:right | 0.321 grip, 5.00 s | 0.348 margin, 1.62 s | 0.160 |
| med:s2:w10:hisway | 0.004 margin, 2.58 s | 0.000 posture, 3.32 s | 0.000 |
| med:s2:w10:none:left | 0.000 margin, 2.15 s | 0.000 margin, 3.02 s | 0.000 |
| med:s2:w10:none:right | 0.000 margin, 2.07 s | 0.000 margin, 3.00 s | 0.000 |
| med:s2:w11:hisway | 0.400 knee, 0.18 s | 0.389 knee, 0.20 s | 0.389 |
| med:s2:w11:none:left | 0.295 margin, 1.48 s | 0.327 margin, 1.53 s | 0.160 |
| med:s2:w11:none:right | 0.304 margin, 1.47 s | 0.339 margin, 1.58 s | 0.161 |
| med:s2:w12:hisway | 0.013 grip, 5.00 s | 0.270 knee, 0.75 s | 0.270 |
| med:s2:w12:none:left | 0.000 margin, 4.35 s | 0.000 margin, 4.33 s | 0.000 |
| med:s2:w12:none:right | 0.057 margin, 4.38 s | 0.000 margin, 4.60 s | 0.000 |
| med:s2:w13:hisway | 0.000 grip, 4.90 s | 0.396 knee, 0.18 s | 0.396 |
| med:s2:w13:none:left | 0.000 margin, 4.02 s | 0.353 margin, 1.62 s | 0.160 |
| med:s2:w13:none:right | 0.000 margin, 3.07 s | 0.306 margin, 1.58 s | 0.160 |
| med:s3:w2:hisway | 0.226 grip, 5.00 s | 0.267 knee, 0.73 s | 0.267 |
| med:s3:w2:none:left | 0.015 margin, 4.65 s | 0.000 margin, 4.83 s | 0.000 |
| med:s3:w2:none:right | 0.092 margin, 4.67 s | 0.000 margin, 4.77 s | 0.000 |
| med:s3:w3:hisway | 0.293 knee, 0.78 s | 0.288 knee, 0.77 s | 0.288 |
| med:s3:w3:none:left | 0.000 margin, 4.55 s | 0.000 margin, 4.57 s | 0.000 |
| med:s3:w3:none:right | 0.037 margin, 4.68 s | 0.000 margin, 4.93 s | 0.000 |
| med:s3:w5:hisway | 0.000 grip, 3.97 s | 0.000 grip, 4.47 s | 0.000 |
| med:s3:w5:none:left | 0.000 margin, 3.42 s | 0.087 margin, 3.93 s | 0.000 |
| med:s3:w5:none:right | 0.071 margin, 3.80 s | 0.000 margin, 4.05 s | 0.000 |
| med:s3:w4:hisway | 0.287 knee, 0.20 s | 0.317 knee, 0.17 s | 0.317 |
| med:s3:w4:none:left | 0.000 margin, 2.63 s | 0.317 knee, 0.17 s | 0.161 |
| med:s3:w4:none:right | 0.000 margin, 2.58 s | 0.317 knee, 0.17 s | 0.161 |
