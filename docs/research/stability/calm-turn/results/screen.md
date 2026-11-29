| configuration | bench of 80 (before / during / after); line <= 47 | release0 of 36; <= 22 | straight deep of 36; <= 2 | line 2 | hisway of 36 (beside) | tall of 36 | Snap of 36 | screening regressions (rides carried) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| off | 47 (0 / 29 / 18) | 22 (0 / 15 / 7) | 2 (0 / 0 / 2) | meets | 19 (0 / 12 / 7) | 15 (0 / 1 / 14) | 22 (0 / 5 / 17) | 0 (152) |
| A | 46 (0 / 27 / 19) | 22 (0 / 17 / 5) | 2 (0 / 0 / 2) | meets | 20 (0 / 12 / 8) | 15 (0 / 1 / 14) | 22 (0 / 5 / 17) | 8 (152) |
| B | 46 (0 / 8 / 38) | 22 (0 / 16 / 6) | 2 (0 / 0 / 2) | meets | 20 (0 / 3 / 17) | 15 (0 / 1 / 14) | 22 (0 / 5 / 17) | 11 (152) |
| C | 38 (0 / 8 / 30) | 22 (0 / 15 / 7) | 2 (0 / 0 / 2) | meets | 12 (0 / 2 / 10) | 15 (0 / 1 / 14) | 22 (0 / 5 / 17) | 9 (152) |

| configuration | stance | course +0.5 s paired mean (n; up/down) | course +1.0 s paired mean (n; up/down; only on/off) | line 3, first half |
| --- | --- | --- | --- | --- |
| off | Compress | +0.00° (35; 0/0) | +0.00° (18; 0/0; 0/0) | meets |
| off | Crouch | +0.00° (36; 0/0) | +0.00° (17; 0/0; 0/0) | meets |
| off | bench 80 | +0.00° (71; 0/0) | +0.00° (35; 0/0; 0/0) | beside |
| off | tall | +0.00° (30; 0/0) | +0.00° (25; 0/0; 0/0) | beside |
| A | Compress | +0.17° (35; 18/13) | +2.87° (17; 14/3; 1/1) | fails |
| A | Crouch | -0.00° (36; 17/17) | +2.20° (17; 11/6; 2/0) | fails |
| A | bench 80 | +0.08° (71; 35/30) | +2.54° (34; 25/9; 3/1) | beside |
| A | tall | +0.00° (30; 0/0) | +0.00° (25; 0/0; 0/0) | beside |
| B | Compress | +0.13° (31; 20/11) | +4.88° (17; 16/1; 12/1) | meets |
| B | Crouch | +0.70° (36; 21/15) | +2.57° (16; 13/3; 11/1) | meets |
| B | bench 80 | +0.43° (67; 41/26) | +3.76° (33; 29/4; 23/2) | beside |
| B | tall | +0.00° (30; 0/0) | +0.00° (25; 0/0; 0/0) | beside |
| C | Compress | -0.11° (31; 17/14) | +2.91° (18; 16/2; 12/0) | fails |
| C | Crouch | +0.63° (36; 20/16) | +1.99° (16; 10/6; 10/1) | fails |
| C | bench 80 | +0.29° (67; 37/30) | +2.48° (34; 26/8; 22/1) | beside |
| C | tall | +0.00° (30; 0/0) | +0.00° (25; 0/0; 0/0) | beside |

off: peak yaw paired over the 80 +0.0 deg/s; 3.6h's straight swing, median ratio to off: Compress +1.00 (13), Crouch +1.00 (13)
A: peak yaw paired over the 80 +0.2 deg/s; 3.6h's straight swing, median ratio to off: Compress +1.00 (13), Crouch +1.00 (13)
B: peak yaw paired over the 80 +1.9 deg/s; 3.6h's straight swing, median ratio to off: Compress +0.31 (13), Crouch +0.43 (13)
C: peak yaw paired over the 80 -6.3 deg/s; 3.6h's straight swing, median ratio to off: Compress +0.31 (13), Crouch +0.43 (13)
A regressions: big:s1:w6:compress:left (sooner 4.77->3.15); big:s1:w11:compress:left (sooner 3.77->2.67); big:s1:w11:compress:right (lasted, now falls 3.52 balance, reserve 0.242->0.000); big:s2:w6:compress:left (sooner 4.28->2.33); big:s2:w6:compress:right (reserve 0.265->0.073); big:s2:w15:compress:right (lasted, now falls 1.73 balance, reserve 0.187->0.025); big:s2:w16:crouch:left (reserve 0.160->0.045); big:s3:w3:compress:left (reserve 0.350->0.124)
B regressions: big:s1:w6:compress:right (sooner 4.65->2.58); big:s1:w11:crouch:left (lasted, now falls 2.92 balance); big:s1:w11:crouch:right (sooner 4.68->3.43); big:s1:w11:compress:left (sooner 3.77->2.67); big:s1:w11:compress:right (lasted, now falls 3.35 balance, reserve 0.242->0.000); big:s2:w6:crouch:right (lasted, now falls 3.93 balance); big:s2:w6:compress:right (lasted, now falls 2.60 balance, reserve 0.265->0.000); big:s2:w15:compress:left (sooner 2.55->1.77); big:s2:w15:compress:right (lasted, now falls 4.15 balance, reserve 0.187->0.000); big:s3:w3:crouch:left (lasted, now falls 4.25 whitewater, reserve 0.236->0.030); big:s3:w3:compress:left (lasted, now falls 3.45 whitewater, reserve 0.350->0.019)
C regressions: big:s1:w6:compress:right (sooner 4.65->4.00); big:s1:w11:crouch:left (lasted, now falls 2.93 balance); big:s1:w11:compress:right (lasted, now falls 4.22 balance, reserve 0.242->0.000); big:s2:w6:crouch:right (lasted, now falls 4.43 balance); big:s2:w6:compress:right (reserve 0.265->0.123); big:s2:w12:crouch:left (reserve 0.128->0.002); big:s2:w16:crouch:left (reserve 0.160->0.049); big:s3:w3:crouch:left (lasted, now falls 4.38 whitewater); big:s3:w3:compress:left (lasted, now falls 3.58 whitewater, reserve 0.350->0.020)
