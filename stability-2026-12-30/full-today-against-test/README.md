# The full set, first part: today against the test version, on the seas of the reef

*M1, 30 December 2026, 07:28 UTC. Today: 210ec1d86 with `address-2026-12-30.txt`. Test version: tree `ccb429348f9b` (the ride code of 8c6962a28) with `&comeUp=across&turnForce=on&snapMove=light&wallGlide=on` behind it. The seas still run; only rides that are through on both sides are counted.*

**Read by the balance's own parts, not by the report's "lowest reserve".** With `turnForce=on` that number is the turn's own bar: 0.16 at full stick, by design (`balanceReserve` in `src/physics/AttachedRider.ts`, `bar` in `src/physics/turnForce.ts`). By the report's own rule 15 of the first 63 Big rides would be "worse" for that alone. The least of margin, grip, knee, posture and flight means the same on both sides; on today's side it is the bar, to the fourth digit.

The bar against the least part, largest difference in a row: old side 0.0001 (24161 rows), new side 0.7156 (28834 rows).

| group | rides on both sides | last 5 s, old | last 5 s, new | worse | better |
| --- | --- | --- | --- | --- | --- |
| big s1 | 45 | 30 | 36 | 0 | 17 |
| big s2 | 27 | 22 | 27 | 0 | 14 |
| all | 72 | 52 | 63 | 0 | 31 |

| by the hand | rides | last 5 s, old | last 5 s, new | worse | better |
| --- | --- | --- | --- | --- | --- |
| hisway | 8 | 8 | 8 | 0 | 0 |
| none left | 8 | 7 | 7 | 0 | 4 |
| none right | 8 | 7 | 7 | 0 | 3 |
| crouch left | 8 | 7 | 7 | 0 | 1 |
| crouch right | 8 | 7 | 7 | 0 | 0 |
| compress left | 8 | 6 | 7 | 0 | 3 |
| compress right | 8 | 6 | 8 | 0 | 4 |
| snap left | 8 | 3 | 6 | 0 | 8 |
| snap right | 8 | 1 | 6 | 0 | 8 |

**Worse, 0:**


**Better, 31:**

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
