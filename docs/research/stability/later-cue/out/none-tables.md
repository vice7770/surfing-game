# 3.9y, `none:straight`: the arms against A0 on the same 290 waves (seeds 1-20)

A0: lasted to 8 s 12, fell 2-8 s 75, fell before 2 s 22, no stand 181.

| arm | L1: falls < 2 s (A0, line <= half) | lasted to 8 s (A0) | L2: lasting lost (4-5 m/s at A0) | L3: 2-8 s falls on both-stood, net / strict new | trade-off: to no stand from A0 lasting / A0 fall < 2 | pass |
| --- | --- | --- | --- | --- | --- | --- |
| cue4.0 | 11 (22) holds | 8 (12) | 12 (3) fails | 68 vs 64 on 85: net +4, strict 4 fails | 12 / 12 | no |
| cue4.4 | 6 (22) holds | 3 (12) | 21 (11) fails | 64 vs 58 on 72: net +6, strict 8 fails | 19 / 18 | no |
| cue5.0 | 2 (22) holds | 1 (12) | 23 (15) fails | 65 vs 55 on 68: net +10, strict 10 fails | 23 / 18 | no |
| drop8 | 11 (22) holds | 8 (12) | 12 (10) fails | 67 vs 66 on 86: net +1, strict 1 fails | 12 / 11 | no |

## cue4.0

Transition table (rows A0, columns the arm):

| A0 \ arm | lasted to 8 s | fell 2-8 s | fell before 2 s | no stand | total |
| --- | --- | --- | --- | --- | --- |
| lasted to 8 s | 8 | 3 | 0 | 1 | 12 |
| fell 2-8 s | 0 | 64 | 0 | 11 | 75 |
| fell before 2 s | 0 | 1 | 9 | 12 | 22 |
| no stand | 0 | 9 | 2 | 170 | 181 |
| total | 8 | 77 | 11 | 194 | 290 |

- **L2, lasting stands lost:** 12: s1w11 (A0 fell 2-8 s at 5.578 m/s; arm no stand), s1w13 (A0 fell 2-8 s at 3.977 m/s; arm no stand), s2w9 (A0 fell 2-8 s at 4.252 m/s; arm no stand), s3w3 (A0 fell 2-8 s at 5.841 m/s; arm no stand), s6w14 (A0 fell 2-8 s at 6.482 m/s; arm no stand), s9w1 (A0 fell 2-8 s at 6.468 m/s; arm no stand), s10w1 (A0 fell 2-8 s at 6.845 m/s; arm no stand), s10w7 (A0 fell 2-8 s at 6.18 m/s; arm no stand), s15w10 (A0 fell 2-8 s at 6.537 m/s; arm no stand), s18w1 (A0 fell 2-8 s at 4.132 m/s; arm no stand), s20w1 (A0 fell 2-8 s at 3.905 m/s; arm no stand), s20w8 (A0 lasted to 8 s at 4.346 m/s; arm no stand); from the 4-5 m/s band 3.
- **L3, new 2-8 s falls (strict 4, net +4):** s2w15 (lasted to 8 s in A0: a regression; at 7.8333 s), s3w7 (lasted to 8 s in A0: a regression; at 2.1667 s), s9w5 (fell before 2 s in A0: postponed; at 6.4833 s), s10w15 (lasted to 8 s in A0: a regression; at 7.3333 s).
- **Trade-off, to no stand:** from A0 lasting s1w11, s1w13, s2w9, s3w3, s6w14, s9w1, s10w1, s10w7, s15w10, s18w1, s20w1, s20w8; from A0 falls before 2 s s1w8, s6w9, s9w3, s11w7, s11w14, s13w7, s13w9, s14w2, s15w7, s16w2, s17w7, s18w17.
- **Delay** (arm stand less A0's, both stood): median 0.30 [0.00, 7.82] (n 85) s; negative on 0, zero on 4.
- **Speed at tS 2.0** (paired, both reached it): A0 10.74 [5.12, 12.64] (n 75), arm 10.59 [4.26, 12.86] (n 75); arm less A0 -0.13 [-3.92, 1.55] (n 75) m/s.
- **At the stand** (all the arm's stands): speed 6.45 [0.45, 10.68] (n 96) m/s; face fraction 0.74 [0.07, 0.96] (n 96); metres ahead of the crest 3.38 [1.10, 7.91] (n 96).
- **3.9x classes at 3.6 m/s, the arm's falls before 2 s** (11): W 8, B 0, D 1, X 2.
- **3.9x classes at 3.6 m/s, the arm's stands that lasted 2 s** (85): W 1, B 78, D 0, X 6.
- **No stand split, A0:** 181 = gate never opened 160 + popped but no stand 21 (causes {'balance': 1, 'lost board': 20}).
- **No stand split, cue4.0:** 194 = gate never opened 178 + popped but no stand 16 (causes {'lost board': 14, 'balance': 2}).
- **A0 stands whose arm popped and never stood** (8): s1w11 (A0 fell 2-8 s; arm popped 0.38 s after A0, off 0.73 s after its pop, lost board), s3w3 (A0 fell 2-8 s; arm popped 0.35 s after A0, off 0.77 s after its pop, balance), s6w14 (A0 fell 2-8 s; arm popped 0.35 s after A0, off 0.65 s after its pop, lost board), s9w1 (A0 fell 2-8 s; arm popped 0.37 s after A0, off 0.73 s after its pop, lost board), s10w1 (A0 fell 2-8 s; arm popped 0.15 s after A0, off 0.63 s after its pop, lost board), s10w7 (A0 fell 2-8 s; arm popped 0.17 s after A0, off 0.67 s after its pop, lost board), s13w7 (A0 fell before 2 s; arm popped 0.58 s after A0, off 0.97 s after its pop, balance), s15w10 (A0 fell 2-8 s; arm popped 0.23 s after A0, off 0.60 s after its pop, lost board).
- **'feet under water' at the stand:** 1 of 96 (A0 6).
- **A0's falls before 2 s, wave by wave:** s1w8 -> no stand, s2w11 -> fell before 2 s (0.6167 s), s3w12 -> fell before 2 s (0.25 s), s5w4 -> fell before 2 s (1.1333 s), s5w5 -> fell before 2 s (1.4333 s), s5w6 -> fell before 2 s (1.1333 s), s6w4 -> fell before 2 s (0.2333 s), s6w9 -> no stand, s6w10 -> fell before 2 s (0.5333 s), s7w4 -> fell before 2 s (0.9833 s), s9w3 -> no stand, s9w5 -> fell 2-8 s (6.4833 s), s11w7 -> no stand, s11w14 -> no stand, s13w7 -> no stand, s13w9 -> no stand, s13w11 -> fell before 2 s (0.5333 s), s14w2 -> no stand, s15w7 -> no stand, s16w2 -> no stand, s17w7 -> no stand, s18w17 -> no stand.

## cue4.4

Transition table (rows A0, columns the arm):

| A0 \ arm | lasted to 8 s | fell 2-8 s | fell before 2 s | no stand | total |
| --- | --- | --- | --- | --- | --- |
| lasted to 8 s | 3 | 7 | 0 | 2 | 12 |
| fell 2-8 s | 0 | 56 | 2 | 17 | 75 |
| fell before 2 s | 0 | 1 | 3 | 18 | 22 |
| no stand | 0 | 9 | 1 | 171 | 181 |
| total | 3 | 73 | 6 | 208 | 290 |

- **L2, lasting stands lost:** 21: s1w13 (A0 fell 2-8 s at 3.977 m/s; arm no stand), s2w5 (A0 fell 2-8 s at 6.684 m/s; arm no stand), s2w6 (A0 fell 2-8 s at 5.814 m/s; arm no stand), s2w7 (A0 fell 2-8 s at 5.492 m/s; arm no stand), s2w9 (A0 fell 2-8 s at 4.252 m/s; arm no stand), s3w7 (A0 lasted to 8 s at 4.321 m/s; arm no stand), s4w3 (A0 fell 2-8 s at 4.973 m/s; arm no stand), s7w11 (A0 fell 2-8 s at 4.479 m/s; arm no stand), s8w1 (A0 fell 2-8 s at 4.923 m/s; arm fell before 2 s), s9w9 (A0 fell 2-8 s at 6.622 m/s; arm no stand), s11w10 (A0 fell 2-8 s at 4.197 m/s; arm no stand), s12w2 (A0 fell 2-8 s at 4.206 m/s; arm no stand), s13w4 (A0 fell 2-8 s at 6.137 m/s; arm no stand), s15w10 (A0 fell 2-8 s at 6.537 m/s; arm no stand), s17w3 (A0 fell 2-8 s at 7.208 m/s; arm fell before 2 s), s18w1 (A0 fell 2-8 s at 4.132 m/s; arm no stand), s18w12 (A0 fell 2-8 s at 6.112 m/s; arm no stand), s18w13 (A0 fell 2-8 s at 4.389 m/s; arm no stand), s20w1 (A0 fell 2-8 s at 3.905 m/s; arm no stand), s20w8 (A0 lasted to 8 s at 4.346 m/s; arm no stand), s20w11 (A0 fell 2-8 s at 4.383 m/s; arm no stand); from the 4-5 m/s band 11.
- **L3, new 2-8 s falls (strict 8, net +6):** s2w11 (fell before 2 s in A0: postponed; at 5.8167 s), s2w15 (lasted to 8 s in A0: a regression; at 7.5833 s), s2w16 (lasted to 8 s in A0: a regression; at 7.9167 s), s3w6 (lasted to 8 s in A0: a regression; at 7.8333 s), s6w7 (lasted to 8 s in A0: a regression; at 3.2 s), s10w15 (lasted to 8 s in A0: a regression; at 6.95 s), s13w3 (lasted to 8 s in A0: a regression; at 7.7667 s), s15w8 (lasted to 8 s in A0: a regression; at 7 s).
- **Trade-off, to no stand:** from A0 lasting s1w13, s2w5, s2w6, s2w7, s2w9, s3w7, s4w3, s7w11, s9w9, s11w10, s12w2, s13w4, s15w10, s18w1, s18w12, s18w13, s20w1, s20w8, s20w11; from A0 falls before 2 s s1w8, s3w12, s5w4, s5w6, s6w4, s6w9, s6w10, s9w3, s9w5, s11w7, s11w14, s13w7, s13w9, s14w2, s15w7, s16w2, s17w7, s18w17.
- **Delay** (arm stand less A0's, both stood): median 0.57 [0.00, 2.45] (n 72) s; negative on 0, zero on 2.
- **Speed at tS 2.0** (paired, both reached it): A0 10.70 [5.12, 12.64] (n 66), arm 10.34 [2.59, 12.77] (n 66); arm less A0 -0.43 [-2.53, 2.76] (n 66) m/s.
- **At the stand** (all the arm's stands): speed 7.27 [0.67, 9.15] (n 82) m/s; face fraction 0.61 [0.32, 0.90] (n 82); metres ahead of the crest 4.19 [2.17, 6.49] (n 82).
- **3.9x classes at 3.6 m/s, the arm's falls before 2 s** (6): W 3, B 2, D 0, X 1.
- **3.9x classes at 3.6 m/s, the arm's stands that lasted 2 s** (76): W 0, B 70, D 0, X 6.
- **No stand split, A0:** 181 = gate never opened 160 + popped but no stand 21 (causes {'balance': 1, 'lost board': 20}).
- **No stand split, cue4.4:** 208 = gate never opened 182 + popped but no stand 26 (causes {'lost board': 20, 'balance': 5, 'impact': 1}).
- **A0 stands whose arm popped and never stood** (18): s2w5 (A0 fell 2-8 s; arm popped 0.47 s after A0, off 0.60 s after its pop, lost board), s2w6 (A0 fell 2-8 s; arm popped 0.67 s after A0, off 0.75 s after its pop, balance), s2w7 (A0 fell 2-8 s; arm popped 0.62 s after A0, off 0.72 s after its pop, lost board), s3w12 (A0 fell before 2 s; arm popped 0.45 s after A0, off 1.18 s after its pop, lost board), s4w3 (A0 fell 2-8 s; arm popped 0.90 s after A0, off 0.72 s after its pop, lost board), s5w4 (A0 fell before 2 s; arm popped 0.98 s after A0, off 0.73 s after its pop, lost board), s5w6 (A0 fell before 2 s; arm popped 4.33 s after A0, off 0.43 s after its pop, lost board), s6w4 (A0 fell before 2 s; arm popped 7.90 s after A0, off 0.77 s after its pop, lost board), s6w10 (A0 fell before 2 s; arm popped 2.58 s after A0, off 0.40 s after its pop, lost board), s7w11 (A0 fell 2-8 s; arm popped 0.88 s after A0, off 0.78 s after its pop, balance), s9w5 (A0 fell before 2 s; arm popped 0.77 s after A0, off 0.77 s after its pop, lost board), s9w9 (A0 fell 2-8 s; arm popped 0.60 s after A0, off 0.60 s after its pop, impact), s11w10 (A0 fell 2-8 s; arm popped 1.77 s after A0, off 0.72 s after its pop, lost board), s12w2 (A0 fell 2-8 s; arm popped 1.80 s after A0, off 0.70 s after its pop, lost board), s13w4 (A0 fell 2-8 s; arm popped 0.63 s after A0, off 0.65 s after its pop, lost board), s15w10 (A0 fell 2-8 s; arm popped 0.48 s after A0, off 0.65 s after its pop, lost board), s18w12 (A0 fell 2-8 s; arm popped 0.52 s after A0, off 0.73 s after its pop, lost board), s20w11 (A0 fell 2-8 s; arm popped 1.02 s after A0, off 0.78 s after its pop, balance).
- **'feet under water' at the stand:** 1 of 82 (A0 6).
- **A0's falls before 2 s, wave by wave:** s1w8 -> no stand, s2w11 -> fell 2-8 s (5.8167 s), s3w12 -> no stand, s5w4 -> no stand, s5w5 -> fell before 2 s (1.4333 s), s5w6 -> no stand, s6w4 -> no stand, s6w9 -> no stand, s6w10 -> no stand, s7w4 -> fell before 2 s (0.7833 s), s9w3 -> no stand, s9w5 -> no stand, s11w7 -> no stand, s11w14 -> no stand, s13w7 -> no stand, s13w9 -> no stand, s13w11 -> fell before 2 s (0.8667 s), s14w2 -> no stand, s15w7 -> no stand, s16w2 -> no stand, s17w7 -> no stand, s18w17 -> no stand.

## cue5.0

Transition table (rows A0, columns the arm):

| A0 \ arm | lasted to 8 s | fell 2-8 s | fell before 2 s | no stand | total |
| --- | --- | --- | --- | --- | --- |
| lasted to 8 s | 1 | 8 | 0 | 3 | 12 |
| fell 2-8 s | 0 | 55 | 0 | 20 | 75 |
| fell before 2 s | 0 | 2 | 2 | 18 | 22 |
| no stand | 0 | 10 | 0 | 171 | 181 |
| total | 1 | 75 | 2 | 212 | 290 |

- **L2, lasting stands lost:** 23: s1w13 (A0 fell 2-8 s at 3.977 m/s; arm no stand), s2w6 (A0 fell 2-8 s at 5.814 m/s; arm no stand), s2w9 (A0 fell 2-8 s at 4.252 m/s; arm no stand), s3w7 (A0 lasted to 8 s at 4.321 m/s; arm no stand), s4w1 (A0 fell 2-8 s at 4.73 m/s; arm no stand), s4w3 (A0 fell 2-8 s at 4.973 m/s; arm no stand), s4w8 (A0 fell 2-8 s at 4.577 m/s; arm no stand), s8w1 (A0 fell 2-8 s at 4.923 m/s; arm no stand), s8w4 (A0 fell 2-8 s at 6.882 m/s; arm no stand), s9w1 (A0 fell 2-8 s at 6.468 m/s; arm no stand), s12w7 (A0 fell 2-8 s at 4.464 m/s; arm no stand), s13w3 (A0 lasted to 8 s at 4.477 m/s; arm no stand), s13w8 (A0 fell 2-8 s at 5.058 m/s; arm no stand), s14w7 (A0 fell 2-8 s at 4.587 m/s; arm no stand), s14w9 (A0 fell 2-8 s at 4.644 m/s; arm no stand), s15w12 (A0 fell 2-8 s at 4.251 m/s; arm no stand), s17w3 (A0 fell 2-8 s at 7.208 m/s; arm no stand), s18w1 (A0 fell 2-8 s at 4.132 m/s; arm no stand), s18w13 (A0 fell 2-8 s at 4.389 m/s; arm no stand), s19w3 (A0 fell 2-8 s at 5.361 m/s; arm no stand), s20w1 (A0 fell 2-8 s at 3.905 m/s; arm no stand), s20w8 (A0 lasted to 8 s at 4.346 m/s; arm no stand), s20w11 (A0 fell 2-8 s at 4.383 m/s; arm no stand); from the 4-5 m/s band 15.
- **L3, new 2-8 s falls (strict 10, net +10):** s2w11 (fell before 2 s in A0: postponed; at 5.9 s), s2w15 (lasted to 8 s in A0: a regression; at 7.2333 s), s2w16 (lasted to 8 s in A0: a regression; at 7.7 s), s3w6 (lasted to 8 s in A0: a regression; at 7.6667 s), s3w9 (lasted to 8 s in A0: a regression; at 7.7333 s), s9w5 (fell before 2 s in A0: postponed; at 5.7833 s), s10w15 (lasted to 8 s in A0: a regression; at 6.3 s), s15w8 (lasted to 8 s in A0: a regression; at 6.6333 s), s18w5 (lasted to 8 s in A0: a regression; at 7.4167 s), s20w4 (lasted to 8 s in A0: a regression; at 7.8667 s).
- **Trade-off, to no stand:** from A0 lasting s1w13, s2w6, s2w9, s3w7, s4w1, s4w3, s4w8, s8w1, s8w4, s9w1, s12w7, s13w3, s13w8, s14w7, s14w9, s15w12, s17w3, s18w1, s18w13, s19w3, s20w1, s20w8, s20w11; from A0 falls before 2 s s1w8, s3w12, s5w4, s5w6, s6w4, s6w9, s6w10, s9w3, s11w7, s11w14, s13w7, s13w9, s13w11, s14w2, s15w7, s16w2, s17w7, s18w17.
- **Delay** (arm stand less A0's, both stood): median 0.98 [0.00, 3.37] (n 68) s; negative on 0, zero on 1.
- **Speed at tS 2.0** (paired, both reached it): A0 10.78 [5.12, 12.64] (n 64), arm 9.91 [4.36, 12.50] (n 64); arm less A0 -0.94 [-3.18, 2.25] (n 64) m/s.
- **At the stand** (all the arm's stands): speed 8.80 [2.46, 10.24] (n 78) m/s; face fraction 0.47 [0.26, 0.71] (n 78); metres ahead of the crest 5.14 [3.68, 6.57] (n 78).
- **3.9x classes at 3.6 m/s, the arm's falls before 2 s** (2): W 1, B 0, D 0, X 1.
- **3.9x classes at 3.6 m/s, the arm's stands that lasted 2 s** (76): W 0, B 68, D 0, X 8.
- **No stand split, A0:** 181 = gate never opened 160 + popped but no stand 21 (causes {'balance': 1, 'lost board': 20}).
- **No stand split, cue5.0:** 212 = gate never opened 187 + popped but no stand 25 (causes {'lost board': 21, 'balance': 3, 'impact': 1}).
- **A0 stands whose arm popped and never stood** (21): s2w6 (A0 fell 2-8 s; arm popped 1.18 s after A0, off 0.62 s after its pop, lost board), s3w12 (A0 fell before 2 s; arm popped 1.90 s after A0, off 0.67 s after its pop, lost board), s4w1 (A0 fell 2-8 s; arm popped 1.78 s after A0, off 0.82 s after its pop, balance), s4w3 (A0 fell 2-8 s; arm popped 1.42 s after A0, off 0.53 s after its pop, lost board), s4w8 (A0 fell 2-8 s; arm popped 1.48 s after A0, off 0.67 s after its pop, lost board), s5w6 (A0 fell before 2 s; arm popped 4.98 s after A0, off 0.90 s after its pop, lost board), s6w4 (A0 fell before 2 s; arm popped 8.07 s after A0, off 0.67 s after its pop, lost board), s6w10 (A0 fell before 2 s; arm popped 2.58 s after A0, off 0.40 s after its pop, lost board), s8w1 (A0 fell 2-8 s; arm popped 1.05 s after A0, off 0.63 s after its pop, lost board), s8w4 (A0 fell 2-8 s; arm popped 0.23 s after A0, off 0.72 s after its pop, lost board), s9w1 (A0 fell 2-8 s; arm popped 1.10 s after A0, off 0.55 s after its pop, lost board), s12w7 (A0 fell 2-8 s; arm popped 1.40 s after A0, off 0.57 s after its pop, impact), s13w3 (A0 lasted to 8 s; arm popped 2.52 s after A0, off 0.68 s after its pop, lost board), s13w8 (A0 fell 2-8 s; arm popped 1.43 s after A0, off 0.67 s after its pop, lost board), s13w11 (A0 fell before 2 s; arm popped 2.48 s after A0, off 0.63 s after its pop, lost board), s14w7 (A0 fell 2-8 s; arm popped 1.33 s after A0, off 0.77 s after its pop, balance), s14w9 (A0 fell 2-8 s; arm popped 1.45 s after A0, off 0.67 s after its pop, lost board), s15w12 (A0 fell 2-8 s; arm popped 1.72 s after A0, off 0.67 s after its pop, lost board), s17w3 (A0 fell 2-8 s; arm popped 0.63 s after A0, off 0.58 s after its pop, lost board), s19w3 (A0 fell 2-8 s; arm popped 1.30 s after A0, off 0.70 s after its pop, lost board), s20w11 (A0 fell 2-8 s; arm popped 1.58 s after A0, off 0.78 s after its pop, balance).
- **'feet under water' at the stand:** 1 of 78 (A0 6).
- **A0's falls before 2 s, wave by wave:** s1w8 -> no stand, s2w11 -> fell 2-8 s (5.9 s), s3w12 -> no stand, s5w4 -> no stand, s5w5 -> fell before 2 s (1.4333 s), s5w6 -> no stand, s6w4 -> no stand, s6w9 -> no stand, s6w10 -> no stand, s7w4 -> fell before 2 s (0.6167 s), s9w3 -> no stand, s9w5 -> fell 2-8 s (5.7833 s), s11w7 -> no stand, s11w14 -> no stand, s13w7 -> no stand, s13w9 -> no stand, s13w11 -> no stand, s14w2 -> no stand, s15w7 -> no stand, s16w2 -> no stand, s17w7 -> no stand, s18w17 -> no stand.

## drop8

Transition table (rows A0, columns the arm):

| A0 \ arm | lasted to 8 s | fell 2-8 s | fell before 2 s | no stand | total |
| --- | --- | --- | --- | --- | --- |
| lasted to 8 s | 8 | 1 | 0 | 3 | 12 |
| fell 2-8 s | 0 | 66 | 0 | 9 | 75 |
| fell before 2 s | 0 | 0 | 11 | 11 | 22 |
| no stand | 0 | 1 | 0 | 180 | 181 |
| total | 8 | 68 | 11 | 203 | 290 |

- **L2, lasting stands lost:** 12: s1w13 (A0 fell 2-8 s at 3.977 m/s; arm no stand), s2w9 (A0 fell 2-8 s at 4.252 m/s; arm no stand), s3w7 (A0 lasted to 8 s at 4.321 m/s; arm no stand), s11w10 (A0 fell 2-8 s at 4.197 m/s; arm no stand), s12w2 (A0 fell 2-8 s at 4.206 m/s; arm no stand), s12w7 (A0 fell 2-8 s at 4.464 m/s; arm no stand), s13w3 (A0 lasted to 8 s at 4.477 m/s; arm no stand), s14w9 (A0 fell 2-8 s at 4.644 m/s; arm no stand), s18w1 (A0 fell 2-8 s at 4.132 m/s; arm no stand), s18w13 (A0 fell 2-8 s at 4.389 m/s; arm no stand), s20w1 (A0 fell 2-8 s at 3.905 m/s; arm no stand), s20w8 (A0 lasted to 8 s at 4.346 m/s; arm no stand); from the 4-5 m/s band 10.
- **L3, new 2-8 s falls (strict 1, net +1):** s3w6 (lasted to 8 s in A0: a regression; at 6.5167 s).
- **Trade-off, to no stand:** from A0 lasting s1w13, s2w9, s3w7, s11w10, s12w2, s12w7, s13w3, s14w9, s18w1, s18w13, s20w1, s20w8; from A0 falls before 2 s s1w8, s6w9, s9w3, s11w14, s13w7, s13w9, s14w2, s15w7, s16w2, s17w7, s18w17.
- **Delay** (arm stand less A0's, both stood): median 0.00 [0.00, 3.30] (n 86) s; negative on 0, zero on 76.
- **Speed at tS 2.0** (paired, both reached it): A0 10.81 [5.12, 12.64] (n 75), arm 10.72 [5.12, 12.64] (n 75); arm less A0 0.00 [-1.69, 2.15] (n 75) m/s.
- **At the stand** (all the arm's stands): speed 6.16 [1.42, 8.04] (n 87) m/s; face fraction 0.74 [0.32, 0.91] (n 87); metres ahead of the crest 3.35 [2.04, 6.49] (n 87).
- **3.9x classes at 3.6 m/s, the arm's falls before 2 s** (11): W 7, B 1, D 1, X 2.
- **3.9x classes at 3.6 m/s, the arm's stands that lasted 2 s** (76): W 1, B 71, D 0, X 4.
- **No stand split, A0:** 181 = gate never opened 160 + popped but no stand 21 (causes {'balance': 1, 'lost board': 20}).
- **No stand split, drop8:** 203 = gate never opened 180 + popped but no stand 23 (causes {'balance': 1, 'lost board': 20, 'impact': 2}).
- **A0 stands whose arm popped and never stood** (5): s11w10 (A0 fell 2-8 s; arm popped 1.97 s after A0, off 0.60 s after its pop, impact), s12w2 (A0 fell 2-8 s; arm popped 1.93 s after A0, off 0.70 s after its pop, lost board), s12w7 (A0 fell 2-8 s; arm popped 0.82 s after A0, off 0.75 s after its pop, lost board), s13w3 (A0 lasted to 8 s; arm popped 2.37 s after A0, off 0.72 s after its pop, impact), s14w9 (A0 fell 2-8 s; arm popped 0.78 s after A0, off 0.75 s after its pop, lost board).
- **'feet under water' at the stand:** 1 of 87 (A0 6).
- **A0's falls before 2 s, wave by wave:** s1w8 -> no stand, s2w11 -> fell before 2 s (0.3667 s), s3w12 -> fell before 2 s (0.4667 s), s5w4 -> fell before 2 s (0.9833 s), s5w5 -> fell before 2 s (1.4333 s), s5w6 -> fell before 2 s (1.1333 s), s6w4 -> fell before 2 s (1.1333 s), s6w9 -> no stand, s6w10 -> fell before 2 s (0.7 s), s7w4 -> fell before 2 s (0.9833 s), s9w3 -> no stand, s9w5 -> fell before 2 s (0.75 s), s11w7 -> fell before 2 s (0.95 s), s11w14 -> no stand, s13w7 -> no stand, s13w9 -> no stand, s13w11 -> fell before 2 s (0.75 s), s14w2 -> no stand, s15w7 -> no stand, s16w2 -> no stand, s17w7 -> no stand, s18w17 -> no stand.

**A0's own falls before 2 s by class:** W 15, B 1, D 1, X 5. A0's stand speed 5.06 [0.18, 7.92] (n 109) m/s.

**No arm passes all three lines.**
