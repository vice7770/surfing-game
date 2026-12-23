off -> sq1

M2 to 5 s
| group | rides | balance falls | wave | whitewater | last 5 s | lost | saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
only in one arm: ['tw-ride:none:straight', 'tw-ride:snap:straight', 'tw-catch:crouch:right', 'tw-catch:snap:right', 'tw-ride:compress:right', 'tw-catch:compress:right', 'tw-catch:hisway', 'tw-ride:none:right', 'tw-ride:hisway', 'tw-catch:none:left', 'tw-ride:crouch:straight', 'tw-ride:none:left', 'tw-catch:none:right', 'tw-ride:compress:left', 'tw-catch:crouch:straight', 'tw-ride:snap:right', 'tw-catch:snap:straight', 'tw-ride:crouch:right', 'tw-catch:crouch:left', 'tw-ride:snap:left', 'tw-ride:compress:straight', 'tw-catch:compress:straight', 'tw-catch:compress:left', 'tw-catch:snap:left', 'tw-ride:crouch:left']
| tw-catch | 1 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 1 -> 1 | 0 | 0 |
| tw-ride | 0 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 | 0 |
| med | 42 | 16 -> 13 | 2 -> 2 | 0 -> 0 | 24 -> 27 | 0 | 3 |
| big | 135 | 41 -> 41 | 18 -> 18 | 0 -> 0 | 76 -> 76 | 0 | 0 |
| all | 178 | 57 -> 54 | 20 -> 20 | 0 -> 0 | 101 -> 104 | 0 | 3 |
| standing tall | 58 | 21 -> 19 | 6 -> 6 | 0 -> 0 | 31 -> 33 | 0 | 2 |
| Crouch | 30 | 5 -> 5 | 4 -> 4 | 0 -> 0 | 21 -> 21 | 0 | 0 |
| Compress | 30 | 6 -> 6 | 4 -> 4 | 0 -> 0 | 20 -> 20 | 0 | 0 |
| Snap | 30 | 24 -> 24 | 4 -> 4 | 0 -> 0 | 2 -> 2 | 0 | 0 |
| straight | 30 | 1 -> 0 | 2 -> 2 | 0 -> 0 | 27 -> 28 | 0 | 1 |
lost: []
saved: [('med:s2:w1:hisway', 4.3167, 'balance'), ('med:s2:w2:none:left', 5, 'balance'), ('med:s3:w11:none:left', 4.9667, 'balance')]

M3 the rule's regressions, and the same rule the other way round
worse with sq1 (each: off, then sq1): 2 rides {'falls': 1, 'lowest': 1}
   big:s2:w9:snap:left | falls 3.05 -> 2.58
   big:s3:w3:snap:left | lowest bar 0.106 -> 0.006
better with sq1 (each: sq1, then off): 18 rides {'falls': 3, 'lowest': 14, 'lasted': 3}
   big:s2:w16:none:left | falls 4.32 -> 4.05
   big:s2:w16:none:right | falls 4.80 -> 4.30
   med:s1:w6:none:left | lowest bar 0.253 -> 0.052
   med:s1:w11:none:right | lowest bar 0.203 -> 0.000
   med:s2:w1:hisway | lasted, falls at 4.32 (balance)
   med:s2:w1:none:right | falls 4.15 -> 3.82
   med:s2:w2:none:left | lasted, falls at 5.00 (balance); lowest bar 0.322 -> 0.000
   med:s2:w2:none:right | lowest bar 0.291 -> 0.000
   med:s2:w6:none:left | lowest bar 0.112 -> 0.000
   med:s2:w6:none:right | lowest bar 0.265 -> 0.000
   med:s2:w10:none:left | lowest bar 0.194 -> 0.000
   med:s2:w10:none:right | lowest bar 0.106 -> 0.000
   med:s2:w11:none:left | lowest bar 0.117 -> 0.000
   med:s3:w2:none:left | lowest bar 0.120 -> 0.000
   med:s3:w2:none:right | lowest bar 0.249 -> 0.000
   med:s3:w3:none:right | lowest bar 0.103 -> 0.000
   med:s3:w11:none:left | lasted, falls at 4.97 (balance); lowest bar 0.304 -> 0.000
   med:s3:w11:none:right | lowest bar 0.303 -> 0.064

M4 still up, s after the stand
| | rides | 4 | 5 | 6 | 7 | 8 | mean, s, 8 at most | longer / shorter by 0.3 s |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Medium | 42 | 40 -> 42 | 24 -> 27 | 9 -> 12 | 4 -> 6 | 2 -> 2 | 5.24 -> 5.58 | 11 / 1 |
| - standing tall | 28 | 26 -> 28 | 11 -> 13 | 3 -> 5 | 3 -> 5 | 2 -> 2 | 4.99 -> 5.33 | 5 / 1 |
| - straight | 14 | 14 -> 14 | 13 -> 14 | 6 -> 7 | 1 -> 1 | 0 -> 0 | 5.74 -> 6.08 | 6 / 0 |
| Big | 135 | 87 -> 89 | 76 -> 76 | 69 -> 71 | 44 -> 48 | 30 -> 37 | 5.28 -> 5.41 | 18 / 1 |
| - standing tall | 30 | 22 -> 22 | 20 -> 20 | 18 -> 18 | 7 -> 8 | 5 -> 5 | 5.39 -> 5.47 | 2 / 0 |
| - Crouch | 30 | 22 -> 23 | 21 -> 21 | 20 -> 21 | 13 -> 14 | 10 -> 13 | 5.88 -> 6.03 | 4 / 0 |
| - Compress | 30 | 20 -> 21 | 20 -> 20 | 19 -> 20 | 16 -> 18 | 11 -> 14 | 5.83 -> 6.04 | 5 / 0 |
| - Snap | 30 | 10 -> 10 | 2 -> 2 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 3.38 -> 3.37 | 0 / 1 |
| - straight | 15 | 13 -> 13 | 13 -> 13 | 12 -> 12 | 8 -> 8 | 4 -> 5 | 6.53 -> 6.89 | 7 / 0 |
| the test wave | 1 | 1 -> 1 | 1 -> 1 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 5.40 -> 5.40 | 0 / 0 |
| - straight | 1 | 1 -> 1 | 1 -> 1 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 5.40 -> 5.40 | 0 / 0 |
| all | 178 | 128 -> 132 | 101 -> 104 | 78 -> 83 | 48 -> 54 | 32 -> 39 | 5.27 -> 5.45 | 29 / 2 |

The same with the ride ended where the surfer stops standing (under 4 m/s: 45 deg over, or under 0.3 of the weight on the feet, for 0.1 s)
| | rides | 4 | 5 | 6 | 7 | 8 | mean, s, 8 at most | longer / shorter by 0.3 s |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Medium | 42 | 40 -> 42 | 20 -> 24 | 5 -> 7 | 4 -> 6 | 2 -> 2 | 5.15 -> 5.42 | 5 / 1 |
| - standing tall | 28 | 26 -> 28 | 11 -> 13 | 3 -> 5 | 3 -> 5 | 2 -> 2 | 4.99 -> 5.33 | 5 / 1 |
| - straight | 14 | 14 -> 14 | 9 -> 11 | 2 -> 2 | 1 -> 1 | 0 -> 0 | 5.48 -> 5.59 | 0 / 0 |
| Big | 135 | 87 -> 89 | 76 -> 76 | 68 -> 71 | 40 -> 45 | 30 -> 35 | 5.24 -> 5.37 | 14 / 0 |
| - standing tall | 30 | 22 -> 22 | 20 -> 20 | 18 -> 18 | 7 -> 8 | 5 -> 5 | 5.38 -> 5.46 | 2 / 0 |
| - Crouch | 30 | 22 -> 23 | 21 -> 21 | 20 -> 21 | 13 -> 14 | 10 -> 12 | 5.87 -> 6.03 | 3 / 0 |
| - Compress | 30 | 20 -> 21 | 20 -> 20 | 18 -> 20 | 13 -> 16 | 11 -> 14 | 5.73 -> 5.95 | 6 / 0 |
| - Snap | 30 | 10 -> 10 | 2 -> 2 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 3.37 -> 3.36 | 0 / 0 |
| - straight | 15 | 13 -> 13 | 13 -> 13 | 12 -> 12 | 7 -> 7 | 4 -> 4 | 6.48 -> 6.68 | 3 / 0 |
| the test wave | 1 | 1 -> 1 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 4.88 -> 4.90 | 0 / 0 |
| - straight | 1 | 1 -> 1 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 4.88 -> 4.90 | 0 / 0 |
| all | 178 | 128 -> 132 | 96 -> 100 | 73 -> 78 | 44 -> 51 | 32 -> 37 | 5.22 -> 5.38 | 19 / 1 |

M5 the turn since the stick, sq1 less off, deg: today, then the median change (pairs; further round, less far)
| | way 1.0 s | 1.5 s | 2.0 s | nose 1.0 s | 1.5 s | 2.0 s | the nose runs on, 2.0 to 3.5 s |
| --- | --- | --- | --- | --- | --- | --- | --- |
| standing tall | +16.5 +0.0 (54; 8, 4) | +37.0 +0.0 (50; 8, 2) | +41.5 -0.1 (50; 3, 12) | +17.9 +0.0 (54; 8, 4) | +37.3 +0.0 (50; 7, 3) | +41.6 -0.0 (50; 5, 12) | +24.9 -0.4 (50; 0, 23) |
| standing tall, left | +17.0 +0.0 (27; 3, 3) | +38.4 +0.0 (25; 3, 1) | +41.9 -0.1 (25; 1, 6) | +18.8 +0.0 (27; 3, 2) | +39.1 +0.0 (25; 3, 2) | +43.4 -0.0 (25; 2, 6) | +24.9 -0.8 (25; 0, 14) |
| standing tall, right | +16.1 +0.0 (27; 5, 1) | +36.8 +0.1 (25; 5, 1) | +40.2 -0.0 (25; 2, 6) | +17.2 +0.0 (27; 5, 2) | +35.5 +0.1 (25; 4, 1) | +40.5 -0.0 (25; 3, 6) | +23.7 -0.1 (25; 0, 9) |
| Crouch | +17.4 -0.0 (28; 2, 2) | +34.8 -0.0 (24; 0, 1) | +37.0 -0.0 (23; 0, 2) | +21.7 -0.0 (28; 2, 2) | +34.9 -0.0 (24; 0, 0) | +35.6 -0.0 (23; 0, 1) | +15.6 +0.0 (23; 0, 2) |
| Crouch, left | +17.5 -0.0 (14; 0, 2) | +34.3 -0.0 (12; 0, 0) | +36.2 -0.0 (12; 0, 1) | +21.9 -0.0 (14; 0, 2) | +34.5 -0.0 (12; 0, 0) | +35.5 -0.0 (12; 0, 1) | +14.0 -0.0 (12; 0, 1) |
| Crouch, right | +16.6 +0.0 (14; 2, 0) | +35.4 +0.0 (12; 0, 1) | +37.4 +0.0 (11; 0, 1) | +20.7 +0.0 (14; 2, 0) | +38.3 +0.0 (12; 0, 0) | +36.0 +0.0 (11; 0, 0) | +15.6 +0.0 (11; 0, 1) |
| Compress | +20.0 -0.0 (28; 1, 3) | +38.3 +0.0 (24; 0, 1) | +40.1 +0.0 (22; 0, 0) | +25.7 -0.0 (28; 1, 3) | +42.1 -0.0 (24; 0, 2) | +39.6 -0.0 (22; 0, 0) | +15.5 +0.0 (22; 0, 2) |
| Compress, left | +20.1 -0.0 (14; 0, 2) | +37.8 -0.0 (12; 0, 1) | +39.3 -0.0 (11; 0, 0) | +27.2 -0.0 (14; 0, 2) | +44.0 -0.0 (12; 0, 1) | +39.8 -0.0 (11; 0, 0) | +16.0 +0.0 (11; 0, 1) |
| Compress, right | +19.4 +0.0 (14; 1, 1) | +39.8 +0.0 (12; 0, 0) | +40.6 +0.0 (11; 0, 0) | +25.5 +0.0 (14; 1, 1) | +40.3 +0.0 (12; 0, 1) | +39.5 +0.0 (11; 0, 0) | +15.1 +0.0 (11; 0, 1) |
| Snap | +10.7 -0.0 (25; 1, 2) | +14.7 +0.0 (23; 2, 3) | +21.4 -0.0 (17; 1, 4) | +12.7 +0.0 (25; 2, 1) | +16.4 +0.0 (23; 3, 2) | +21.2 -0.0 (17; 1, 5) | +16.8 -0.1 (13; 2, 4) |
| Snap, left | +10.0 +0.0 (13; 0, 1) | +20.9 +0.0 (11; 1, 2) | +23.2 -0.1 (7; 0, 2) | +12.6 +0.0 (13; 0, 1) | +25.8 -0.0 (11; 2, 1) | +23.7 -0.1 (7; 0, 3) | +16.0 -0.6 (6; 0, 3) |
| Snap, right | +10.8 -0.0 (12; 1, 1) | +13.5 +0.0 (12; 1, 1) | +20.7 -0.0 (10; 1, 2) | +12.9 -0.0 (12; 2, 0) | +16.3 +0.0 (12; 1, 1) | +20.9 +0.0 (10; 1, 2) | +18.1 +0.1 (7; 2, 1) |
| all | +16.5 -0.0 (135; 12, 11) | +35.2 +0.0 (121; 10, 7) | +38.1 -0.0 (112; 4, 18) | +19.3 +0.0 (135; 13, 10) | +36.8 +0.0 (121; 10, 7) | +38.0 -0.0 (112; 6, 18) | +18.7 -0.0 (108; 2, 31) |

M5 later: the nose since the stick (tS 1), sq1 less off, deg: today, then the median change, the worst tenth, and how many lose more than 10 deg (of the pairs that both still stand)
| | tS 2 | 2.5 | 3 | 3.5 | 4 | 5 |
| --- | --- | --- | --- | --- | --- | --- |
| Medium | +20 +0.0, -0, 0 of 28 | +43 +0.0, -1, 0 of 28 | +48 -0.0, -11, 3 of 28 | +49 -1.2, -17, 3 of 28 | +52 -3.0, -21, 7 of 26 | +61 -19.8, -52, 7 of 11 |
| - standing tall | +20 +0.0, -0, 0 of 28 | +43 +0.0, -1, 0 of 28 | +48 -0.0, -11, 3 of 28 | +49 -1.2, -17, 3 of 28 | +52 -3.0, -21, 7 of 26 | +61 -19.8, -52, 7 of 11 |
| - Crouch | - | - | - | - | - | - |
| - Compress | - | - | - | - | - | - |
| - Snap | - | - | - | - | - | - |
| Big | +19 -0.0, -0, 3 of 107 | +35 +0.0, -0, 2 of 93 | +34 -0.0, -0, 0 of 84 | +34 -0.0, -1, 1 of 80 | +33 +0.0, -0, 0 of 74 | +32 -0.1, -3, 1 of 63 |
| - standing tall | +16 +0.0, -0, 0 of 26 | +28 +0.0, -0, 0 of 22 | +29 -0.0, -0, 0 of 22 | +26 -0.0, -0, 0 of 22 | +27 -0.0, -0, 0 of 22 | +28 +0.0, -0, 0 of 20 |
| - Crouch | +22 -0.0, -0, 1 of 28 | +35 -0.0, -0, 0 of 24 | +36 -0.0, -0, 0 of 23 | +35 -0.0, -0, 0 of 23 | +34 -0.0, -0, 0 of 22 | +34 -0.1, -3, 0 of 21 |
| - Compress | +26 -0.0, -7, 2 of 28 | +42 -0.0, -0, 2 of 24 | +40 -0.0, -0, 0 of 22 | +38 -0.0, -0, 1 of 22 | +37 +0.0, -0, 0 of 20 | +36 -0.1, -3, 1 of 20 |
| - Snap | +13 +0.0, -0, 0 of 25 | +16 +0.0, -0, 0 of 23 | +21 -0.0, -4, 0 of 17 | +29 -0.2, -3, 0 of 13 | +25 +0.1, -1, 0 of 10 | +39 +1.4, +1, 0 of 2 |
| the test wave | - | - | - | - | - | - |
| - standing tall | - | - | - | - | - | - |
| - Crouch | - | - | - | - | - | - |
| - Compress | - | - | - | - | - | - |
| - Snap | - | - | - | - | - | - |
| all | +19 +0.0, -0, 3 of 135 | +37 +0.0, -0, 2 of 121 | +38 -0.0, -1, 3 of 112 | +38 -0.1, -3, 4 of 108 | +36 -0.0, -7, 7 of 100 | +35 -0.1, -12, 8 of 74 |

M5 the run-on, judged: the same on the rides that still stand at 6 s in off (the line: no stance and size with 8 or more loses more than 3 deg in the middle at tS 4)
| | tS 2 | 2.5 | 3 | 3.5 | 4 | 5 |
| --- | --- | --- | --- | --- | --- | --- |
| Medium | +6 -0.1, -0, 0 of 3 | +26 +2.1, +1, 0 of 3 | +37 -11.3, -17, 2 of 3 | +61 -51.4, -52, 2 of 3 | +64 -55.7, -60, 2 of 3 | +52 -43.2, -63, 2 of 3 |
| - standing tall | +6 -0.1, -0, 0 of 3 | +26 +2.1, +1, 0 of 3 | +37 -11.3, -17, 2 of 3 | +61 -51.4, -52, 2 of 3 | +64 -55.7, -60, 2 of 3 | +52 -43.2, -63, 2 of 3 |
| - Crouch | - | - | - | - | - | - |
| - Compress | - | - | - | - | - | - |
| - Snap | - | - | - | - | - | - |
| Big | +19 -0.0, -0, 0 of 57 | +35 -0.0, -0, 0 of 57 | +36 -0.0, -0, 0 of 57 | +33 -0.0, -0, 0 of 57 | +32 +0.0, -0, 0 of 57 | +29 -0.1, -1, 0 of 57 |
| - standing tall | +16 +0.0, -0, 0 of 18 | +28 -0.0, -0, 0 of 18 | +28 -0.0, -0, 0 of 18 | +26 +0.0, -0, 0 of 18 | +26 -0.0, -0, 0 of 18 | +28 +0.0, -0, 0 of 18 |
| - Crouch | +19 -0.0, -0, 0 of 20 | +34 -0.0, -0, 0 of 20 | +35 -0.0, -0, 0 of 20 | +34 -0.0, -0, 0 of 20 | +34 -0.0, -0, 0 of 20 | +32 -0.1, -1, 0 of 20 |
| - Compress | +25 -0.0, -0, 0 of 19 | +39 -0.0, -0, 0 of 19 | +39 -0.0, -0, 0 of 19 | +38 -0.0, -0, 0 of 19 | +37 +0.0, -0, 0 of 19 | +35 -0.1, -3, 0 of 19 |
| - Snap | - | - | - | - | - | - |
| the test wave | - | - | - | - | - | - |
| - standing tall | - | - | - | - | - | - |
| - Crouch | - | - | - | - | - | - |
| - Compress | - | - | - | - | - | - |
| - Snap | - | - | - | - | - | - |
| all | +19 -0.0, -0, 0 of 60 | +34 -0.0, -0, 0 of 60 | +36 -0.0, -0, 2 of 60 | +34 -0.0, -0, 2 of 60 | +33 -0.0, -0, 2 of 60 | +30 -0.1, -1, 2 of 60 |

M5 how often the lean turns back by 8 deg or more, a second, on a board under 7.5 m/s with the stick centred, from tS 2.0 (times, seconds); the last second before a fall left out
| | off | sq1 | off, without the last second | sq1, without |
| --- | --- | --- | --- | --- |
| Medium | 0.25 (27, 109) | 0.30 (37, 122) | 0.00 (0, 69) | 0.01 (1, 83) |
| Big | 0.03 (7, 206) | 0.11 (24, 225) | 0.00 (0, 142) | 0.03 (5, 166) |
| the test wave | 0.29 (1, 3) | 0.29 (1, 3) | 0.00 (0, 2) | 0.00 (0, 2) |
| standing tall | 0.24 (27, 114) | 0.22 (28, 125) | 0.00 (0, 71) | 0.01 (1, 82) |
| Crouch | 0.03 (2, 58) | 0.06 (4, 63) | 0.00 (0, 44) | 0.02 (1, 51) |
| Compress | 0.04 (2, 55) | 0.16 (10, 62) | 0.00 (0, 43) | 0.08 (4, 52) |
| Snap | 0.08 (1, 13) | 0.00 (0, 13) | 0.00 (0, 3) | 0.00 (0, 3) |
| straight | 0.04 (3, 79) | 0.23 (20, 89) | 0.00 (0, 54) | 0.00 (0, 64) |
| all | 0.11 (35, 318) | 0.18 (62, 351) | 0.00 (0, 214) | 0.02 (6, 252) |

M7 falls after tS 2.5 on a board under 7.5 m/s, the stick centred: the speed through the water as the lean passes 12 deg for the last time, m/s
| | off | sq1 |
| --- | --- | --- |
| Medium | 3.3 (40; 4 at 4 or more); over the ground 3.5; 0.38 s before the fall | 2.2 (35; 1 at 4 or more); over the ground 2.6; 0.20 s before the fall |
| Big | 3.2 (60; 12 at 4 or more); over the ground 3.4; 0.35 s before the fall | 2.3 (55; 10 at 4 or more); over the ground 3.0; 0.27 s before the fall |
| the test wave | 0.7 (1; 0 at 4 or more); over the ground 1.5; 0.05 s before the fall | 0.5 (1; 0 at 4 or more); over the ground 1.5; 0.05 s before the fall |
| all | 3.3 (101; 16 at 4 or more); over the ground 3.5; 0.35 s before the fall | 2.2 (91; 11 at 4 or more); over the ground 2.8; 0.25 s before the fall |

Not registered: the falls after tS 2.5 on a board under 7.5 m/s, and those of them where the board gives way under a surfer who still stands within 5 deg of upright
| | off to 5 s | sq1 to 5 s | off to 8 s | sq1 to 8 s |
| --- | --- | --- | --- | --- |
| Medium | 18, 0 of them the board | 15, 0 of them the board | 40, 0 of them the board | 40, 1 of them the board |
| Big | 24, 0 of them the board | 25, 2 of them the board | 70, 0 of them the board | 64, 4 of them the board |
| the test wave | 0, 0 of them the board | 0, 0 of them the board | 1, 1 of them the board | 1, 1 of them the board |
| all | 42, 0 of them the board | 40, 2 of them the board | 111, 1 of them the board | 105, 6 of them the board |

Not registered: the owner's own way on Medium, to 8 s
| ride | off: ends, s | speed as the lean last passes 12 deg | lean at the end | sq1: ends, s | speed as the lean last passes 12 deg | lean at the end |
| --- | --- | --- | --- | --- | --- | --- |
| med:s1:w6:hisway | 6.33 | 1.3 | -67 | 6.32 | 0.9 | -50 |
| med:s1:w10:hisway | 6.13 | 1.5 | 70 | 6.37 | 0.9 | 68 |
| med:s1:w11:hisway | 5.17 | 2.1 | 53 | 5.92 | - | 3 |
| med:s2:w1:hisway | 4.32 | 4.0 | 54 | 5.40 | - | -6 |
| med:s2:w2:hisway | 5.57 | 4.1 | -55 | 6.30 | 0.6 | -33 |
| med:s2:w5:hisway | 7.12 | 3.7 | 55 | 7.67 | 1.0 | -65 |
| med:s2:w6:hisway | 6.48 | 1.4 | -31 | 6.22 | 0.6 | -57 |
| med:s2:w10:hisway | 5.28 | 2.8 | 49 | 6.07 | - | -3 |
| med:s2:w11:hisway | 5.48 | 2.3 | 70 | 5.58 | 0.8 | 33 |
| med:s3:w2:hisway | 5.40 | 2.6 | 70 | 5.48 | 1.2 | 29 |
| med:s3:w3:hisway | 5.20 | 1.2 | -57 | 5.68 | 2.2 | 14 |
| med:s3:w5:hisway | 6.67 | 1.4 | -70 | 6.85 | 0.6 | -70 |
| med:s3:w8:hisway | 5.03 | 1.8 | 70 | 5.25 | 0.7 | -56 |
| med:s3:w11:hisway | 6.12 | 1.3 | 67 | 6.00 | 0.9 | 70 |
off: 0 of 14 up at the end; the falls at 5.53 s in the middle
sq1: 0 of 14 up at the end; the falls at 6.03 s in the middle
