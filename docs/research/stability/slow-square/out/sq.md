off -> sq

M2 to 5 s
| group | rides | balance falls | wave | whitewater | last 5 s | lost | saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
only in one arm: []
| tw-catch | 13 | 9 -> 10 | 0 -> 0 | 0 -> 0 | 4 -> 3 | 1 | 0 |
| tw-ride | 13 | 6 -> 6 | 0 -> 0 | 0 -> 0 | 7 -> 7 | 0 | 0 |
| med | 42 | 16 -> 13 | 2 -> 2 | 0 -> 0 | 24 -> 27 | 0 | 3 |
| big | 135 | 41 -> 41 | 18 -> 18 | 0 -> 0 | 76 -> 76 | 0 | 0 |
| all | 203 | 72 -> 70 | 20 -> 20 | 0 -> 0 | 111 -> 113 | 1 | 3 |
| standing tall | 62 | 23 -> 21 | 6 -> 6 | 0 -> 0 | 33 -> 35 | 0 | 2 |
| Crouch | 34 | 8 -> 8 | 4 -> 4 | 0 -> 0 | 22 -> 22 | 0 | 0 |
| Compress | 34 | 9 -> 9 | 4 -> 4 | 0 -> 0 | 21 -> 21 | 0 | 0 |
| Snap | 34 | 28 -> 28 | 4 -> 4 | 0 -> 0 | 2 -> 2 | 0 | 0 |
| straight | 39 | 4 -> 4 | 2 -> 2 | 0 -> 0 | 33 -> 33 | 1 | 1 |
lost: [('tw-catch:crouch:straight', 4.9833, 'balance')]
saved: [('med:s2:w1:hisway', 4.3167, 'balance'), ('med:s2:w2:none:left', 5, 'balance'), ('med:s3:w11:none:left', 4.9667, 'balance')]

M3 the rule's regressions, and the same rule the other way round
worse with sq (each: off, then sq): 1 rides {'lasted': 1}
   tw-catch:crouch:straight | lasted, falls at 4.98 (balance)
better with sq (each: sq, then off): 19 rides {'falls': 5, 'lowest': 13, 'lasted': 3}
   big:s2:w16:none:left | falls 4.32 -> 4.05
   big:s2:w16:none:right | falls 4.75 -> 4.30
   med:s1:w6:none:left | lowest bar 0.300 -> 0.052
   med:s1:w11:none:right | lowest bar 0.214 -> 0.000
   med:s2:w1:hisway | lasted, falls at 4.32 (balance)
   med:s2:w1:none:right | falls 4.08 -> 3.82
   med:s2:w2:none:left | lasted, falls at 5.00 (balance); lowest bar 0.322 -> 0.000
   med:s2:w2:none:right | lowest bar 0.328 -> 0.000
   med:s2:w6:none:left | lowest bar 0.100 -> 0.000
   med:s2:w6:none:right | lowest bar 0.263 -> 0.000
   med:s2:w10:none:left | lowest bar 0.135 -> 0.000
   med:s2:w10:none:right | lowest bar 0.228 -> 0.000
   med:s3:w2:hisway | lowest bar 0.151 -> 0.046
   med:s3:w2:none:right | lowest bar 0.249 -> 0.000
   med:s3:w8:none:left | lowest bar 0.123 -> 0.000
   med:s3:w11:none:left | lasted, falls at 4.97 (balance); lowest bar 0.299 -> 0.000
   med:s3:w11:none:right | lowest bar 0.305 -> 0.064
   tw-catch:compress:right | falls 4.12 -> 3.50
   tw-ride:compress:left | falls 4.60 -> 4.33

M4 still up, s after the stand
| | rides | 4 | 5 | 6 | 7 | 8 | mean, s, 8 at most | longer / shorter by 0.3 s |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Medium | 42 | 40 -> 42 | 24 -> 27 | 9 -> 10 | 4 -> 5 | 2 -> 3 | 5.24 -> 5.53 | 11 / 1 |
| - standing tall | 28 | 26 -> 28 | 11 -> 13 | 3 -> 5 | 3 -> 4 | 2 -> 3 | 4.99 -> 5.29 | 5 / 0 |
| - straight | 14 | 14 -> 14 | 13 -> 14 | 6 -> 5 | 1 -> 1 | 0 -> 0 | 5.74 -> 6.02 | 6 / 1 |
| Big | 135 | 87 -> 88 | 76 -> 76 | 69 -> 71 | 44 -> 49 | 30 -> 39 | 5.28 -> 5.39 | 19 / 1 |
| - standing tall | 30 | 22 -> 22 | 20 -> 20 | 18 -> 18 | 7 -> 8 | 5 -> 5 | 5.39 -> 5.45 | 1 / 0 |
| - Crouch | 30 | 22 -> 22 | 21 -> 21 | 20 -> 21 | 13 -> 14 | 10 -> 13 | 5.88 -> 6.01 | 4 / 0 |
| - Compress | 30 | 20 -> 21 | 20 -> 20 | 19 -> 20 | 16 -> 18 | 11 -> 16 | 5.83 -> 6.05 | 7 / 1 |
| - Snap | 30 | 10 -> 10 | 2 -> 2 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 3.38 -> 3.38 | 0 / 0 |
| - straight | 15 | 13 -> 13 | 13 -> 13 | 12 -> 12 | 8 -> 9 | 4 -> 5 | 6.53 -> 6.78 | 7 / 0 |
| the test wave | 26 | 12 -> 14 | 11 -> 10 | 3 -> 5 | 0 -> 0 | 0 -> 0 | 4.15 -> 4.31 | 4 / 1 |
| - standing tall | 4 | 2 -> 3 | 2 -> 2 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 4.61 -> 4.80 | 1 / 0 |
| - Crouch | 4 | 1 -> 1 | 1 -> 1 | 0 -> 1 | 0 -> 0 | 0 -> 0 | 3.96 -> 4.36 | 1 / 0 |
| - Compress | 4 | 2 -> 3 | 1 -> 1 | 0 -> 1 | 0 -> 0 | 0 -> 0 | 4.28 -> 4.56 | 1 / 0 |
| - Snap | 4 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 2.13 -> 2.13 | 0 / 0 |
| - straight | 10 | 7 -> 7 | 7 -> 6 | 3 -> 3 | 0 -> 0 | 0 -> 0 | 4.79 -> 4.86 | 1 / 1 |
| all | 203 | 139 -> 144 | 111 -> 113 | 81 -> 86 | 48 -> 54 | 32 -> 42 | 5.12 -> 5.28 | 34 / 3 |

The same with the ride ended where the surfer stops standing (under 4 m/s: 45 deg over, or under 0.3 of the weight on the feet, for 0.1 s)
| | rides | 4 | 5 | 6 | 7 | 8 | mean, s, 8 at most | longer / shorter by 0.3 s |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Medium | 42 | 40 -> 42 | 20 -> 24 | 5 -> 7 | 4 -> 5 | 2 -> 3 | 5.15 -> 5.39 | 6 / 0 |
| - standing tall | 28 | 26 -> 28 | 11 -> 13 | 3 -> 5 | 3 -> 4 | 2 -> 3 | 4.99 -> 5.29 | 5 / 0 |
| - straight | 14 | 14 -> 14 | 9 -> 11 | 2 -> 2 | 1 -> 1 | 0 -> 0 | 5.48 -> 5.60 | 1 / 0 |
| Big | 135 | 87 -> 88 | 76 -> 76 | 68 -> 71 | 40 -> 45 | 30 -> 35 | 5.24 -> 5.34 | 10 / 0 |
| - standing tall | 30 | 22 -> 22 | 20 -> 20 | 18 -> 18 | 7 -> 8 | 5 -> 5 | 5.38 -> 5.44 | 0 / 0 |
| - Crouch | 30 | 22 -> 22 | 21 -> 21 | 20 -> 21 | 13 -> 14 | 10 -> 12 | 5.87 -> 5.99 | 3 / 0 |
| - Compress | 30 | 20 -> 21 | 20 -> 20 | 18 -> 20 | 13 -> 16 | 11 -> 14 | 5.73 -> 5.93 | 5 / 0 |
| - Snap | 30 | 10 -> 10 | 2 -> 2 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 3.37 -> 3.37 | 0 / 0 |
| - straight | 15 | 13 -> 13 | 13 -> 13 | 12 -> 12 | 7 -> 7 | 4 -> 4 | 6.48 -> 6.59 | 2 / 0 |
| the test wave | 26 | 12 -> 13 | 7 -> 7 | 3 -> 3 | 0 -> 0 | 0 -> 0 | 4.03 -> 4.11 | 1 / 0 |
| - standing tall | 4 | 2 -> 3 | 2 -> 2 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 4.61 -> 4.80 | 1 / 0 |
| - Crouch | 4 | 1 -> 1 | 1 -> 1 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 3.96 -> 4.03 | 0 / 0 |
| - Compress | 4 | 2 -> 2 | 1 -> 1 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 4.19 -> 4.33 | 0 / 0 |
| - Snap | 4 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 2.13 -> 2.13 | 0 / 0 |
| - straight | 10 | 7 -> 7 | 3 -> 3 | 3 -> 3 | 0 -> 0 | 0 -> 0 | 4.51 -> 4.58 | 0 / 0 |
| all | 203 | 139 -> 143 | 103 -> 107 | 76 -> 81 | 44 -> 50 | 32 -> 38 | 5.07 -> 5.19 | 17 / 0 |

M5 the turn since the stick, sq less off, deg: today, then the median change (pairs; further round, less far)
| | way 1.0 s | 1.5 s | 2.0 s | nose 1.0 s | 1.5 s | 2.0 s | the nose runs on, 2.0 to 3.5 s |
| --- | --- | --- | --- | --- | --- | --- | --- |
| standing tall | +16.6 +0.0 (58; 0, 0) | +37.7 +0.0 (54; 0, 0) | +41.8 +0.0 (54; 7, 0) | +18.0 +0.0 (58; 0, 0) | +38.0 +0.0 (54; 0, 0) | +42.8 +0.0 (54; 0, 0) | +25.3 +0.0 (54; 3, 7) |
| standing tall, left | +17.0 +0.0 (29; 0, 0) | +38.4 +0.0 (27; 0, 0) | +41.9 +0.0 (27; 3, 0) | +18.8 +0.0 (29; 0, 0) | +39.1 +0.0 (27; 0, 0) | +43.4 +0.0 (27; 0, 0) | +25.7 +0.0 (27; 2, 4) |
| standing tall, right | +16.5 +0.0 (29; 0, 0) | +37.3 +0.0 (27; 0, 0) | +41.7 +0.0 (27; 4, 0) | +17.4 +0.0 (29; 0, 0) | +37.6 +0.0 (27; 0, 0) | +42.2 +0.0 (27; 0, 0) | +25.2 +0.0 (27; 1, 3) |
| Crouch | +17.8 +0.0 (32; 0, 0) | +35.7 +0.0 (28; 0, 0) | +38.5 +0.0 (27; 2, 0) | +22.0 +0.0 (32; 0, 0) | +42.2 +0.0 (28; 0, 0) | +43.5 +0.0 (27; 0, 0) | +17.3 +0.0 (26; 0, 0) |
| Crouch, left | +17.5 +0.0 (16; 0, 0) | +35.8 +0.0 (14; 0, 0) | +38.4 +0.0 (14; 1, 0) | +21.9 +0.0 (16; 0, 0) | +39.3 +0.0 (14; 0, 0) | +40.7 +0.0 (14; 0, 0) | +15.9 +0.0 (13; 0, 0) |
| Crouch, right | +18.8 +0.0 (16; 0, 0) | +35.7 +0.0 (14; 0, 0) | +38.5 +0.0 (13; 1, 0) | +22.1 +0.0 (16; 0, 0) | +42.2 +0.0 (14; 0, 0) | +43.5 +0.0 (13; 0, 0) | +18.7 +0.0 (13; 0, 0) |
| Compress | +20.6 +0.0 (32; 0, 0) | +39.2 +0.0 (28; 0, 0) | +40.4 +0.0 (26; 1, 0) | +26.4 +0.0 (32; 0, 0) | +44.0 +0.0 (28; 0, 0) | +45.4 +0.0 (26; 1, 0) | +15.9 +0.0 (24; 0, 0) |
| Compress, left | +20.1 +0.0 (16; 0, 0) | +37.8 +0.0 (14; 0, 0) | +39.3 +0.0 (13; 0, 0) | +27.2 +0.0 (16; 0, 0) | +44.0 +0.0 (14; 0, 0) | +48.7 +0.0 (13; 0, 0) | +18.0 +0.0 (12; 0, 0) |
| Compress, right | +21.1 +0.0 (16; 0, 0) | +40.1 +0.0 (14; 0, 0) | +41.1 +0.0 (13; 1, 0) | +26.4 +0.0 (16; 0, 0) | +42.9 +0.0 (14; 0, 0) | +43.2 +0.0 (13; 1, 0) | +15.5 +0.0 (12; 0, 0) |
| Snap | +10.7 +0.0 (27; 0, 0) | +14.7 +0.0 (25; 0, 0) | +22.6 +0.0 (19; 0, 0) | +12.7 +0.0 (27; 0, 0) | +16.2 +0.0 (25; 0, 0) | +23.7 +0.0 (19; 0, 0) | +16.0 +0.0 (14; 0, 0) |
| Snap, left | +9.6 +0.0 (14; 0, 0) | +19.1 +0.0 (12; 0, 0) | +23.2 +0.0 (9; 0, 0) | +11.9 +0.0 (14; 0, 0) | +20.8 +0.0 (12; 0, 0) | +25.2 +0.0 (9; 0, 0) | +16.0 +0.0 (6; 0, 0) |
| Snap, right | +10.9 +0.0 (13; 0, 0) | +12.3 +0.0 (13; 0, 0) | +20.7 +0.0 (10; 0, 0) | +13.1 +0.0 (13; 0, 0) | +16.2 +0.0 (13; 0, 0) | +20.9 +0.0 (10; 0, 0) | +14.0 +0.0 (8; 0, 0) |
| all | +16.6 +0.0 (149; 0, 0) | +35.8 +0.0 (135; 0, 0) | +39.2 +0.0 (126; 10, 0) | +19.6 +0.0 (149; 0, 0) | +38.4 +0.0 (135; 0, 0) | +39.3 +0.0 (126; 1, 0) | +19.9 +0.0 (118; 3, 7) |

M5 later: the nose since the stick (tS 1), sq less off, deg: today, then the median change, the worst tenth, and how many lose more than 10 deg (of the pairs that both still stand)
| | tS 2 | 2.5 | 3 | 3.5 | 4 | 5 |
| --- | --- | --- | --- | --- | --- | --- |
| Medium | +20 +0.0, -0, 0 of 28 | +43 +0.0, +0, 0 of 28 | +48 +0.0, +0, 0 of 28 | +49 +0.0, -1, 0 of 28 | +52 +0.4, -10, 3 of 26 | +61 -3.6, -17, 3 of 11 |
| - standing tall | +20 +0.0, -0, 0 of 28 | +43 +0.0, +0, 0 of 28 | +48 +0.0, +0, 0 of 28 | +49 +0.0, -1, 0 of 28 | +52 +0.4, -10, 3 of 26 | +61 -3.6, -17, 3 of 11 |
| - Crouch | - | - | - | - | - | - |
| - Compress | - | - | - | - | - | - |
| - Snap | - | - | - | - | - | - |
| Big | +19 +0.0, +0, 0 of 107 | +35 +0.0, -0, 0 of 93 | +35 +0.0, -0, 0 of 85 | +34 +0.0, -0, 0 of 81 | +33 +0.0, -0, 1 of 74 | +32 +0.0, -0, 0 of 63 |
| - standing tall | +16 +0.0, +0, 0 of 26 | +28 +0.0, -0, 0 of 22 | +29 +0.0, -0, 0 of 22 | +26 +0.0, +0, 0 of 22 | +27 +0.0, -0, 1 of 22 | +28 +0.0, +0, 0 of 20 |
| - Crouch | +22 +0.0, -0, 0 of 28 | +35 +0.0, -0, 0 of 24 | +36 +0.0, -0, 0 of 23 | +35 +0.0, -0, 0 of 23 | +34 +0.0, -0, 0 of 22 | +34 +0.0, +0, 0 of 21 |
| - Compress | +26 +0.0, -0, 0 of 28 | +42 +0.0, -0, 0 of 24 | +40 +0.0, -0, 0 of 22 | +38 +0.0, -0, 0 of 22 | +37 +0.0, -0, 0 of 20 | +36 +0.0, -0, 0 of 20 |
| - Snap | +13 +0.0, +0, 0 of 25 | +16 +0.0, +0, 0 of 23 | +22 +0.0, +0, 0 of 18 | +30 +0.0, +0, 0 of 14 | +25 +0.0, +0, 0 of 10 | +39 +0.0, +0, 0 of 2 |
| the test wave | +28 +0.0, +0, 0 of 14 | +57 +0.0, +0, 0 of 14 | +69 +0.0, +0, 0 of 13 | +68 +0.0, -0, 0 of 9 | +68 +0.0, -2, 0 of 5 | +76 -1.3, -3, 0 of 4 |
| - standing tall | +24 +0.0, +0, 0 of 4 | +51 +0.0, +0, 0 of 4 | +60 +0.1, +0, 0 of 4 | +63 +0.0, -0, 0 of 4 | +59 -0.8, -2, 0 of 2 | +47 -2.0, -3, 0 of 2 |
| - Crouch | +32 +0.0, +0, 0 of 4 | +62 +0.0, +0, 0 of 4 | +75 +0.1, +0, 0 of 4 | +78 -0.2, -0, 0 of 3 | +72 +0.0, +0, 0 of 1 | +78 -1.4, -1, 0 of 1 |
| - Compress | +35 +0.0, +0, 0 of 4 | +67 +0.0, +0, 0 of 4 | +78 +0.0, +0, 0 of 4 | +64 -0.1, -0, 0 of 2 | +62 -0.6, -1, 0 of 2 | +78 -1.2, -1, 0 of 1 |
| - Snap | +14 +0.0, +0, 0 of 2 | +9 +0.0, +0, 0 of 2 | +48 +0.0, +0, 0 of 1 | - | - | - |
| all | +20 +0.0, +0, 0 of 149 | +38 +0.0, -0, 0 of 135 | +39 +0.0, -0, 0 of 126 | +40 +0.0, -0, 0 of 118 | +38 +0.0, -1, 4 of 105 | +35 +0.0, -4, 3 of 78 |

M5 the run-on, judged: the same on the rides that still stand at 6 s in off (the line: no stance and size with 8 or more loses more than 3 deg in the middle at tS 4)
| | tS 2 | 2.5 | 3 | 3.5 | 4 | 5 |
| --- | --- | --- | --- | --- | --- | --- |
| Medium | +6 +0.0, +0, 0 of 3 | +26 +0.0, +0, 0 of 3 | +37 +0.0, +0, 0 of 3 | +61 +0.0, +0, 0 of 3 | +64 +0.0, +0, 0 of 3 | +52 +0.0, +0, 0 of 3 |
| - standing tall | +6 +0.0, +0, 0 of 3 | +26 +0.0, +0, 0 of 3 | +37 +0.0, +0, 0 of 3 | +61 +0.0, +0, 0 of 3 | +64 +0.0, +0, 0 of 3 | +52 +0.0, +0, 0 of 3 |
| - Crouch | - | - | - | - | - | - |
| - Compress | - | - | - | - | - | - |
| - Snap | - | - | - | - | - | - |
| Big | +19 +0.0, -0, 0 of 57 | +35 +0.0, -0, 0 of 57 | +36 +0.0, -0, 0 of 57 | +33 +0.0, -0, 0 of 57 | +32 +0.0, -0, 0 of 57 | +29 +0.0, -0, 0 of 57 |
| - standing tall | +16 +0.0, +0, 0 of 18 | +28 +0.0, -0, 0 of 18 | +28 +0.0, +0, 0 of 18 | +26 +0.0, +0, 0 of 18 | +26 +0.0, -0, 0 of 18 | +28 +0.0, +0, 0 of 18 |
| - Crouch | +19 +0.0, +0, 0 of 20 | +34 +0.0, -0, 0 of 20 | +35 +0.0, +0, 0 of 20 | +34 +0.0, +0, 0 of 20 | +34 +0.0, -0, 0 of 20 | +32 +0.0, +0, 0 of 20 |
| - Compress | +25 +0.0, -0, 0 of 19 | +39 +0.0, -0, 0 of 19 | +39 +0.0, -0, 0 of 19 | +38 +0.0, -0, 0 of 19 | +37 +0.0, -0, 0 of 19 | +35 +0.0, -0, 0 of 19 |
| - Snap | - | - | - | - | - | - |
| the test wave | - | - | - | - | - | - |
| - standing tall | - | - | - | - | - | - |
| - Crouch | - | - | - | - | - | - |
| - Compress | - | - | - | - | - | - |
| - Snap | - | - | - | - | - | - |
| all | +19 +0.0, -0, 0 of 60 | +34 +0.0, -0, 0 of 60 | +36 +0.0, -0, 0 of 60 | +34 +0.0, -0, 0 of 60 | +33 +0.0, -0, 0 of 60 | +30 +0.0, -0, 0 of 60 |

M5 how often the lean turns back by 8 deg or more, a second, on a board under 7.5 m/s with the stick centred, from tS 2.0 (times, seconds); the last second before a fall left out
| | off | sq | off, without the last second | sq, without |
| --- | --- | --- | --- | --- |
| Medium | 0.25 (27, 109) | 0.27 (33, 120) | 0.00 (0, 69) | 0.00 (0, 82) |
| Big | 0.03 (7, 206) | 0.12 (27, 222) | 0.00 (0, 142) | 0.05 (8, 167) |
| the test wave | 0.25 (12, 49) | 0.36 (19, 53) | 0.07 (2, 28) | 0.06 (2, 32) |
| standing tall | 0.25 (31, 122) | 0.23 (30, 133) | 0.03 (2, 75) | 0.00 (0, 87) |
| Crouch | 0.08 (5, 65) | 0.13 (9, 70) | 0.00 (0, 47) | 0.05 (3, 55) |
| Compress | 0.08 (5, 63) | 0.23 (16, 71) | 0.00 (0, 47) | 0.12 (7, 60) |
| Snap | 0.07 (1, 15) | 0.07 (1, 15) | 0.00 (0, 3) | 0.00 (0, 3) |
| straight | 0.04 (4, 98) | 0.22 (23, 107) | 0.00 (0, 67) | 0.00 (0, 76) |
| all | 0.13 (46, 364) | 0.20 (79, 395) | 0.01 (2, 239) | 0.04 (10, 281) |

M7 falls after tS 2.5 on a board under 7.5 m/s, the stick centred: the speed through the water as the lean passes 12 deg for the last time, m/s
| | off | sq |
| --- | --- | --- |
| Medium | 3.3 (40; 4 at 4 or more); over the ground 3.5; 0.38 s before the fall | 2.1 (36; 2 at 4 or more); over the ground 2.6; 0.22 s before the fall |
| Big | 3.2 (60; 12 at 4 or more); over the ground 3.4; 0.35 s before the fall | 2.4 (51; 11 at 4 or more); over the ground 2.9; 0.27 s before the fall |
| the test wave | 2.8 (19; 1 at 4 or more); over the ground 2.7; 0.33 s before the fall | 1.6 (17; 1 at 4 or more); over the ground 2.1; 0.13 s before the fall |
| all | 3.2 (119; 17 at 4 or more); over the ground 3.4; 0.35 s before the fall | 2.2 (104; 14 at 4 or more); over the ground 2.7; 0.23 s before the fall |

Not registered: the falls after tS 2.5 on a board under 7.5 m/s, and those of them where the board gives way under a surfer who still stands within 5 deg of upright
| | off to 5 s | sq to 5 s | off to 8 s | sq to 8 s |
| --- | --- | --- | --- | --- |
| Medium | 18, 0 of them the board | 15, 0 of them the board | 40, 0 of them the board | 39, 2 of them the board |
| Big | 24, 0 of them the board | 24, 1 of them the board | 70, 0 of them the board | 61, 3 of them the board |
| the test wave | 11, 0 of them the board | 12, 1 of them the board | 22, 1 of them the board | 22, 3 of them the board |
| all | 53, 0 of them the board | 51, 2 of them the board | 132, 1 of them the board | 122, 8 of them the board |

Not registered: the owner's own way on Medium, to 8 s
| ride | off: ends, s | speed as the lean last passes 12 deg | lean at the end | sq: ends, s | speed as the lean last passes 12 deg | lean at the end |
| --- | --- | --- | --- | --- | --- | --- |
| med:s1:w6:hisway | 6.33 | 1.3 | -67 | 6.23 | 0.9 | -70 |
| med:s1:w10:hisway | 6.13 | 1.5 | 70 | 6.38 | 0.8 | 66 |
| med:s1:w11:hisway | 5.17 | 2.1 | 53 | 5.87 | - | 2 |
| med:s2:w1:hisway | 4.32 | 4.0 | 54 | 5.17 | 1.9 | -48 |
| med:s2:w2:hisway | 5.57 | 4.1 | -55 | 6.27 | 0.5 | 66 |
| med:s2:w5:hisway | 7.12 | 3.7 | 55 | 7.88 | 0.2 | -66 |
| med:s2:w6:hisway | 6.48 | 1.4 | -31 | 5.98 | 0.6 | -65 |
| med:s2:w10:hisway | 5.28 | 2.8 | 49 | 5.75 | 1.1 | -46 |
| med:s2:w11:hisway | 5.48 | 2.3 | 70 | 5.62 | 0.7 | 32 |
| med:s3:w2:hisway | 5.40 | 2.6 | 70 | 5.42 | 1.3 | 20 |
| med:s3:w3:hisway | 5.20 | 1.2 | -57 | 5.55 | 1.3 | -16 |
| med:s3:w5:hisway | 6.67 | 1.4 | -70 | 6.87 | 0.6 | -70 |
| med:s3:w8:hisway | 5.03 | 1.8 | 70 | 5.25 | 0.6 | -57 |
| med:s3:w11:hisway | 6.12 | 1.3 | 67 | 6.00 | 0.9 | 70 |
off: 0 of 14 up at the end; the falls at 5.53 s in the middle
sq: 0 of 14 up at the end; the falls at 5.92 s in the middle
