# 3.9q phase 14: post hoc reads (not registered)

## The boards' heading against the face (tools/p14ft.py; V.2c's diagnostic on phase 13's rows)
- p13c/A0 hisway:slip0: steps 1846; |f.t| p10 0.25 p50 0.45 p90 0.70; share |f.t| < 0.5: 0.58; heading from the fall line (down) p10 14 p50 27 p90 46 deg
- p13/A0 hisway:band: steps 2383; |f.t| p10 0.28 p50 0.56 p90 0.78; share |f.t| < 0.5: 0.39; heading from the fall line (down) p10 17 p50 34 p90 53 deg

## How the rides fall (tools/p14falls.py, U.7's 15 rides)
- `hisway:slip0`: falls 5; tS p25/p50/p75 7.48 / 7.73 / 7.93 s; causes {'balance': 3, 'lost board': 2}; first fall row's kind {None: 5}; capture point toward {'left': 2, 'right': 2, 'tail': 1}; |across| p50 0.193 m, |along| p50 0.268 m; board speed change over its last 0.25 s p50 4.4 m/s2; nose pitch at the last step p50 76.3 deg
- `hisway:bank0`: falls 15; tS p25/p50/p75 0.18 / 0.48 / 3.40 s; causes {'balance': 15}; first fall row's kind {None: 15}; capture point toward {'right': 12, 'left': 3}; |across| p50 0.413 m, |along| p50 0.072 m; board speed change over its last 0.25 s p50 -0.4 m/s2; nose pitch at the last step p50 -13.6 deg
- `hisway:bank7.5`: falls 12; tS p25/p50/p75 0.38 / 0.72 / 6.75 s; causes {'balance': 12}; first fall row's kind {None: 12}; capture point toward {'left': 4, 'right': 8}; |across| p50 0.419 m, |along| p50 0.049 m; board speed change over its last 0.25 s p50 0.8 m/s2; nose pitch at the last step p50 -12.8 deg
- `hisway:bank15`: falls 14; tS p25/p50/p75 0.45 / 0.67 / 0.78 s; causes {'balance': 14}; first fall row's kind {None: 14}; capture point toward {'left': 7, 'right': 7}; |across| p50 0.423 m, |along| p50 0.090 m; board speed change over its last 0.25 s p50 -0.5 m/s2; nose pitch at the last step p50 -8.2 deg
- `hisway:bank20`: falls 15; tS p25/p50/p75 0.43 / 0.57 / 0.62 s; causes {'balance': 15}; first fall row's kind {None: 15}; capture point toward {'left': 8, 'right': 7}; |across| p50 0.403 m, |along| p50 0.090 m; board speed change over its last 0.25 s p50 0.4 m/s2; nose pitch at the last step p50 -2.9 deg
- `hisway:bank25`: falls 15; tS p25/p50/p75 0.42 / 0.50 / 0.57 s; causes {'balance': 15}; first fall row's kind {None: 15}; capture point toward {'left': 7, 'tail': 1, 'right': 7}; |across| p50 0.427 m, |along| p50 0.074 m; board speed change over its last 0.25 s p50 0.3 m/s2; nose pitch at the last step p50 -5.1 deg
- `hisway:bank30`: falls 15; tS p25/p50/p75 0.25 / 0.28 / 0.38 s; causes {'balance': 15}; first fall row's kind {None: 15}; capture point toward {'left': 14, 'tail': 1}; |across| p50 0.374 m, |along| p50 0.088 m; board speed change over its last 0.25 s p50 -5.2 m/s2; nose pitch at the last step p50 -1.2 deg
- `hisway:bank35`: falls 15; tS p25/p50/p75 0.20 / 0.22 / 0.22 s; causes {'balance': 15}; first fall row's kind {None: 15}; capture point toward {'left': 15}; |across| p50 0.354 m, |along| p50 0.120 m; board speed change over its last 0.25 s p50 - m/s2; nose pitch at the last step p50 - deg

## The ankle in the first half second (tools/p14ankle.py, every placed ride)
- `hisway:slip0`: steps 713; |roll rate| p50 0.25 p90 1.62 rad/s; |ankle rest| p50 0.030 p90 0.147 rad; |body's tilt on the board| p50 0.016 p90 0.088 rad; |aT| p50 32 p90 58 N m
- `hisway:bank0`: steps 583; |roll rate| p50 0.50 p90 1.63 rad/s; |ankle rest| p50 0.027 p90 0.230 rad; |body's tilt on the board| p50 0.083 p90 0.314 rad; |aT| p50 97 p90 446 N m
- `hisway:bank7.5`: steps 669; |roll rate| p50 0.41 p90 1.40 rad/s; |ankle rest| p50 0.024 p90 0.229 rad; |body's tilt on the board| p50 0.052 p90 0.235 rad; |aT| p50 47 p90 411 N m
- `hisway:bank15`: steps 683; |roll rate| p50 0.53 p90 1.96 rad/s; |ankle rest| p50 0.027 p90 0.228 rad; |body's tilt on the board| p50 0.050 p90 0.142 rad; |aT| p50 105 p90 394 N m
- `hisway:bank20`: steps 678; |roll rate| p50 0.59 p90 1.94 rad/s; |ankle rest| p50 0.021 p90 0.227 rad; |body's tilt on the board| p50 0.064 p90 0.187 rad; |aT| p50 128 p90 394 N m
- `hisway:bank25`: steps 663; |roll rate| p50 0.70 p90 2.43 rad/s; |ankle rest| p50 0.060 p90 0.213 rad; |body's tilt on the board| p50 0.074 p90 0.228 rad; |aT| p50 130 p90 393 N m
- `hisway:bank30`: steps 513; |roll rate| p50 0.81 p90 3.24 rad/s; |ankle rest| p50 0.040 p90 0.213 rad; |body's tilt on the board| p50 0.045 p90 0.132 rad; |aT| p50 118 p90 387 N m
- `hisway:bank35`: steps 331; |roll rate| p50 0.82 p90 3.11 rad/s; |ankle rest| p50 0.003 p90 0.124 rad; |body's tilt on the board| p50 0.032 p90 0.099 rad; |aT| p50 75 p90 416 N m

## Along the ground path (tools/p14path.py, U.7's 15 rides, on the face)
window tS 0.25-0.50 s
- `hisway:slip0`: steps 240; M a along the path 72 N; water along it: pressure 32, friction -12, fins 3, the rest 49; ground speed mean 7.6 m/s
- `hisway:bank0`: steps 139; M a along the path 127 N; water along it: pressure 98, friction -17, fins 0, the rest 46; ground speed mean 7.9 m/s
- `hisway:bank7.5`: steps 196; M a along the path 104 N; water along it: pressure 83, friction -14, fins -4, the rest 39; ground speed mean 7.9 m/s
- `hisway:bank15`: steps 210; M a along the path 52 N; water along it: pressure 67, friction -14, fins -3, the rest 2; ground speed mean 7.7 m/s
- `hisway:bank20`: steps 211; M a along the path 20 N; water along it: pressure 41, friction -14, fins 0, the rest -8; ground speed mean 7.5 m/s
- `hisway:bank25`: steps 195; M a along the path -1 N; water along it: pressure 5, friction -12, fins 3, the rest 3; ground speed mean 7.5 m/s
- `hisway:bank30`: steps 72; M a along the path -78 N; water along it: pressure -32, friction -13, fins 10, the rest -43; ground speed mean 7.0 m/s
- `hisway:bank35`: steps 0; M a along the path nan N; water along it: pressure nan, friction nan, fins nan, the rest nan; ground speed mean nan m/s
window tS 0.25-3.00 s
- `hisway:slip0`: steps 1846; M a along the path 102 N; water along it: pressure 96, friction -32, fins -13, the rest 50; ground speed mean 9.7 m/s
- `hisway:bank0`: steps 707; M a along the path 93 N; water along it: pressure 90, friction -39, fins -13, the rest 54; ground speed mean 9.7 m/s
- `hisway:bank7.5`: steps 1219; M a along the path 68 N; water along it: pressure 133, friction -34, fins -13, the rest -18; ground speed mean 9.2 m/s
- `hisway:bank15`: steps 635; M a along the path 23 N; water along it: pressure 73, friction -24, fins -9, the rest -18; ground speed mean 7.8 m/s
- `hisway:bank20`: steps 312; M a along the path -1 N; water along it: pressure 31, friction -17, fins -1, the rest -14; ground speed mean 7.4 m/s
- `hisway:bank25`: steps 262; M a along the path -5 N; water along it: pressure 4, friction -13, fins 0, the rest 4; ground speed mean 7.5 m/s
- `hisway:bank30`: steps 90; M a along the path -85 N; water along it: pressure -46, friction -15, fins 7, the rest -30; ground speed mean 6.9 m/s
- `hisway:bank35`: steps 0; M a along the path nan N; water along it: pressure nan, friction nan, fins nan, the rest nan; ground speed mean nan m/s

## The bank hand's moment (tools/p14hand.py)
- `hisway:bank0`: rows 2074; |qHb| p50 13.2, p90 49.1, p99 113.0, max 178.5 N m; integral p50 -12.1 N m; |beta - target| p90 0.72 deg
- `hisway:bank7.5`: rows 2636; |qHb| p50 6.7, p90 28.1, p99 74.0, max 139.2 N m; integral p50 4.2 N m; |beta - target| p90 0.83 deg
- `hisway:bank15`: rows 1492; |qHb| p50 8.1, p90 23.8, p99 70.4, max 137.2 N m; integral p50 5.0 N m; |beta - target| p90 0.89 deg
- `hisway:bank20`: rows 1164; |qHb| p50 9.2, p90 29.6, p99 61.2, max 80.3 N m; integral p50 1.0 N m; |beta - target| p90 1.12 deg
- `hisway:bank25`: rows 915; |qHb| p50 9.6, p90 40.5, p99 71.6, max 109.5 N m; integral p50 1.0 N m; |beta - target| p90 1.40 deg
- `hisway:bank30`: rows 666; |qHb| p50 12.3, p90 53.8, p99 133.9, max 186.5 N m; integral p50 4.3 N m; |beta - target| p90 2.00 deg
- `hisway:bank35`: rows 414; |qHb| p50 16.9, p90 63.7, p99 123.5, max 265.7 N m; integral p50 5.6 N m; |beta - target| p90 2.18 deg

## The crest's speed against the board's (tools/p14crest.py)
- `hisway:slip0` on the face, tS 0.25-3 s, every placed ride: crest speed p50 6.7 (p10 6.1, p90 7.3) m/s; the board's ground speed p50 9.4 m/s; rows 2821
