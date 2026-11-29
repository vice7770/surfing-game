# 3.6t screening, read 01:44 UTC (screen.py; off = 3.6j's off rows; deep = ?deepPicture=on, Big seeds 1-3 + the test wave's eight, his address)

| configuration | bench of 80 (before / during / after); line <= 47 | release0 of 36; <= 22 | straight deep of 36; <= 2 | line 2 | hisway of 36 (beside) | tall of 36 | Snap of 36 | screening regressions (rides carried) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| off | 47 (0 / 29 / 18) | 22 (0 / 15 / 7) | 2 (0 / 0 / 2) | meets | 19 (0 / 12 / 7) | 15 (0 / 1 / 14) | 22 (0 / 5 / 17) | 0 (152) |
| deep | 38 (0 / 8 / 30) | 22 (0 / 15 / 7) | 2 (0 / 0 / 2) | meets | 12 (0 / 2 / 10) | 16 (0 / 1 / 15) | 22 (0 / 7 / 15) | 16 (152) |

| configuration | stance | course +0.5 s paired mean (n; up/down) | course +1.0 s paired mean (n; up/down; only on/off) | line 3, first half |
| --- | --- | --- | --- | --- |
| off | Compress | +0.00° (35; 0/0) | +0.00° (18; 0/0; 0/0) | meets |
| off | Crouch | +0.00° (36; 0/0) | +0.00° (17; 0/0; 0/0) | meets |
| off | bench 80 | +0.00° (71; 0/0) | +0.00° (35; 0/0; 0/0) | beside |
| off | tall | +0.00° (30; 0/0) | +0.00° (25; 0/0; 0/0) | beside |
| deep | Compress | -0.11° (31; 17/14) | +2.91° (18; 16/2; 12/0) | fails |
| deep | Crouch | +0.63° (36; 20/16) | +1.99° (16; 10/6; 10/1) | fails |
| deep | bench 80 | +0.29° (67; 37/30) | +2.48° (34; 26/8; 22/1) | beside |
| deep | tall | +0.00° (30; 0/0) | -0.06° (25; 5/16; 0/0) | beside |

off: peak yaw paired over the 80 +0.0 deg/s; 3.6h's straight swing, median ratio to off: Compress +1.00 (13), Crouch +1.00 (13)
deep: peak yaw paired over the 80 -6.3 deg/s; 3.6h's straight swing, median ratio to off: Compress +0.31 (13), Crouch +0.43 (13)
deep regressions: big:s1:w6:compress:right (sooner 4.65->4.00); big:s1:w8:snap:right (reserve 0.112->0.000); big:s1:w9:none:right (sooner 3.48->3.13); big:s1:w9:snap:right (sooner 2.95->2.23); big:s1:w11:crouch:left (lasted, now falls 2.93 balance); big:s1:w11:compress:right (lasted, now falls 4.22 balance, reserve 0.242->0.000); big:s2:w6:crouch:right (lasted, now falls 4.43 balance); big:s2:w6:compress:right (reserve 0.265->0.123); big:s2:w12:crouch:left (reserve 0.128->0.002); big:s2:w15:snap:right (sooner 2.98->2.02); big:s2:w16:crouch:left (reserve 0.160->0.049); big:s3:w3:crouch:left (lasted, now falls 4.38 whitewater); big:s3:w3:compress:left (lasted, now falls 3.58 whitewater, reserve 0.350->0.020); big:s3:w6:none:left (lasted, now falls 4.12 balance); big:s3:w6:snap:left (sooner 2.37->2.08); big:s3:w9:snap:left (sooner 3.68->2.75)
