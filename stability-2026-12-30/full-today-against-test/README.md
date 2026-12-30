# The full set: today against the test version, the reef's Big seas 1 and 2 whole

*M1, 30 December 2026, 08:04 UTC. Today: 210ec1d86 with `address-2026-12-30.txt`. Test version: tree `ccb429348f9b` (the ride code of 8c6962a28) with `&comeUp=across&turnForce=on&snapMove=light&wallGlide=on` behind it. These hands never throw the stick to the other side, so `comeUp=quick` (b9149ad08) gives the same rides. 13 waves, nine hands, 117 rides on each side; Big 3 and the three Medium seas still run.*

**Read by the balance's own parts** (`npm run report:parts` on `claude/stability-parts`), not by the report's "lowest reserve": with `turnForce=on` that number is the turn's own bar, 0.16 at full stick by design.

**In short:** 69 of 117 rides last five seconds today, 90 in the test version. 60 are better, one is worse. The Snap: 4 of 26 today, 18 of 26.

**The one worse ride**, `big:s2:w13:none:left`, lasts on both sides. In the test version its board turns further (17 against 12 degrees after the turn's second); the feet's margin dips to 0.29 at 1.57 s, where it is 0.46 to 0.56 today, and is back at 0.97 half a second later.

| switch | old | new |
| --- | --- | --- |
| comeUp | quick | across |
| turnForce | not set | on |
| snapMove | not set | light |
| wallGlide | not set | on |

The bar against the least part, largest difference in a row: old side 0.0001 (28919 rows), new side 0.7093 (32983 rows).

**On the new side the bar is not the least part** (`turnForce=on`): what the report calls "lowest reserve" can't be laid beside the other side's.

| group | rides on both sides | last 5 s, old | last 5 s, new | worse | better |
| --- | --- | --- | --- | --- | --- |
| big s1 | 45 | 30 | 36 | 0 | 17 |
| big s2 | 72 | 39 | 54 | 1 | 43 |
| all | 117 | 69 | 90 | 1 | 60 |

| by the hand | rides on both sides | last 5 s, old | last 5 s, new | worse | better |
| --- | --- | --- | --- | --- | --- |
| hisway | 13 | 11 | 11 | 0 | 2 |
| none left | 13 | 9 | 10 | 1 | 7 |
| none right | 13 | 10 | 10 | 0 | 5 |
| crouch left | 13 | 10 | 10 | 0 | 3 |
| crouch right | 13 | 10 | 10 | 0 | 2 |
| compress left | 13 | 8 | 10 | 0 | 7 |
| compress right | 13 | 7 | 11 | 0 | 8 |
| snap left | 13 | 3 | 9 | 0 | 13 |
| snap right | 13 | 1 | 9 | 0 | 13 |
| all | 117 | 69 | 90 | 1 | 60 |

**Worse, 1:**

| ride | old | new | why |
| --- | --- | --- | --- |
| big:s2:w13:none:left | lasts | lasts | least part 0.40 to 0.29 (margin, at 1.57 s) |

**Better, 60:**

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
