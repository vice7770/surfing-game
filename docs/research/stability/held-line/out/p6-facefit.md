# 3.9q phase 6, part 1: the hull's roll moment on the Canyon's face (read only; `tools/facefit.py`)

Sign checks on 36203 ticks: d(roll)/dt (model sign) against p: correlation +0.995, slope +1.001; -d(hdg)/dt against r: correlation +0.979, slope +1.010.

Ticks: 36203 (A0 13538, F11 10553, F13 12112) in 145 rides; bootstrap 500 draws by ride, percentiles 5-95.

## 9-10 m/s, |rail| 0-12 deg: 10633 ticks in 145 rides (A0 4633, F11 2982, F13 3018)

Mean speed 9.50 m/s, mean |rail| 2.7 deg; the regressors' spread (SD): phi 3.2 deg, beta 0.97 deg, r 13.2 deg/s, p 22.4 deg/s. Mean |K| by term (N·m): B 1, P 12, Am 2, Rad 1, Fr 0, Bed 0, Fin 0, Rail 0, Fro 0, Suc 0

The pictures here (K about the deck, N·m/rad or per rad/s): pic -274 / -673 / +54 / -5; flat -263 / -653 / +40 / -4 (per roll / slip / yaw rate / roll rate). Side force per slip, pic +2298, flat +2310 N/rad.

### Spec A: [1, phi, beta, r, p]. Scaled condition number 5.4; VIF phi 3.0, beta 7.1, r 7.1, p 1.1; correlations phi-r +0.29, beta-r +0.78, phi-beta -0.24

| moment | per roll (phi) | per slip (beta) | per yaw rate (r) | per roll rate (p) |
|---|---|---|---|---|
| rails | +1 [+1, +1] | +3 [+3, +3] | -0 [-0, -0] | +0 [-0, +0] |
| fins | +10 [+8, +13] | +99 [+81, +113] | -5 [-6, -4] | -0 [-0, +0] |
| pressure | -229 [-246, -214] | -73 [-143, -13] | +4 [-1, +9] | -9 [-10, -8] |
| buoyancy | -21 [-22, -20] | +4 [-0, +9] | -0 [-0, +0] | +0 [+0, +0] |
| S4 | -239 [-257, -223] | +33 [-43, +96] | -2 [-7, +4] | -9 [-10, -8] |
| S10 | -233 [-257, -213] | +165 [+64, +255] | -6 [-13, +1] | -19 [-21, -17] |
| S10deck | -226 [-250, -206] (pic -274, flat -263; flat closer in 1.00) | +206 [+102, +292] (pic -673, flat -653; flat closer in 1.00) | -8 [-15, -1] (pic +54, flat +40; flat closer in 1.00) | -19 [-20, -17] (pic -5, flat -4; flat closer in 0.00) |
| Fx | +218 [+177, +257] | +1294 [+1028, +1513] (pic +2298, flat +2310) | -62 [-77, -44] | +10 [+8, +12] |

### Spec B: [1, phi, beta, r, p, phi'', r', beta']. Scaled condition number 8.9; VIF phi 3.4, beta 11.3, r 8.7, p 3.2, phi'' 5.7, r' 14.9, beta' 14.0

| moment | per roll (phi) | per slip (beta) | per yaw rate (r) | per roll rate (p) |
|---|---|---|---|---|
| S4 | -235 [-253, -219] | +9 [-105, +98] | -6 [-11, -1] | -10 [-11, -8] |
| S10 | -236 [-260, -215] | +36 [-115, +152] | -11 [-18, -6] | -18 [-20, -15] |
| S10deck | -230 [-253, -209] (pic -274, flat -263; flat closer in 1.00) | +72 [-80, +184] (pic -673, flat -653; flat closer in 1.00) | -13 [-19, -7] (pic +54, flat +40; flat closer in 1.00) | -17 [-20, -15] (pic -5, flat -4; flat closer in 0.00) |
| Fx | +198 [+155, +239] | +1145 [+928, +1372] (pic +2298, flat +2310) | -55 [-74, -34] | +13 [+10, +16] |

### Spec W: B's regressors within each ride. Scaled condition number 8.9; VIF phi 3.4, beta 11.3, r 8.7, p 3.2, phi'' 5.7, r' 14.9, beta' 14.0

| moment | per roll (phi) | per slip (beta) | per yaw rate (r) | per roll rate (p) |
|---|---|---|---|---|
| S4 | -241 [-256, -227] | -33 [-140, +32] | -2 [-7, +2] | -8 [-10, -7] |
| S10 | -243 [-262, -227] | +6 [-121, +75] | -8 [-14, -3] | -16 [-18, -14] |
| S10deck | -236 [-256, -219] (pic -274, flat -263; flat closer in 0.99) | +45 [-84, +117] (pic -673, flat -653; flat closer in 1.00) | -10 [-16, -4] (pic +54, flat +40; flat closer in 1.00) | -16 [-18, -14] (pic -5, flat -4; flat closer in 0.00) |
| Fx | +215 [+169, +258] | +1265 [+973, +1521] (pic +2298, flat +2310) | -61 [-80, -38] | +11 [+7, +16] |

Spec A on each arm's ticks alone, S10deck per roll / slip / yaw rate / roll rate: A0 -242 / +197 / -10 / -17; F11 -225 / +196 / -6 / -19; F13 -216 / +231 / -9 / -19

## 9-10 m/s, |rail| 12-20 deg: 2637 ticks in 60 rides (A0 516, F11 1027, F13 1094)

Mean speed 9.52 m/s, mean |rail| 16.2 deg; the regressors' spread (SD): phi 2.2 deg, beta 1.18 deg, r 16.9 deg/s, p 36.3 deg/s. Mean |K| by term (N·m): B 4, P 48, Am 2, Rad 2, Fr 0, Bed 0, Fin 1, Rail 0, Fro 0, Suc 0

The pictures here (K about the deck, N·m/rad or per rad/s): pic -82 / +552 / -9 / -8; flat -47 / +618 / -26 / -8 (per roll / slip / yaw rate / roll rate). Side force per slip, pic +671, flat +560 N/rad.

### Spec A: [1, phi, beta, r, p]. Scaled condition number 4.6; VIF phi 1.4, beta 5.5, r 5.1, p 1.7; correlations phi-r +0.20, beta-r +0.79, phi-beta -0.11

| moment | per roll (phi) | per slip (beta) | per yaw rate (r) | per roll rate (p) |
|---|---|---|---|---|
| rails | +1 [+0, +1] | +5 [+4, +6] | -0 [-0, +0] | -0 [-0, -0] |
| fins | +10 [+8, +12] | +85 [+75, +94] | -4 [-5, -4] | -0 [-1, -0] |
| pressure | -103 [-121, -88] | -72 [-162, -6] | +4 [-0, +8] | -4 [-5, -3] |
| buoyancy | -5 [-6, -4] | -5 [-9, -1] | -0 [-0, +0] | +0 [+0, +0] |
| S4 | -97 [-116, -82] | +12 [-75, +76] | -0 [-4, +4] | -4 [-6, -3] |
| S10 | -63 [-89, -40] | +95 [-1, +189] | -7 [-14, -1] | -10 [-12, -9] |
| S10deck | -57 [-83, -35] (pic -82, flat -47; flat closer in 0.67) | +142 [+46, +229] (pic +552, flat +618; flat closer in 0.00) | -9 [-16, -2] (pic -9, flat -26; flat closer in 0.01) | -10 [-12, -9] (pic -8, flat -8; flat closer in 0.99) |
| Fx | +192 [+156, +222] | +1510 [+1259, +1682] | -46 [-57, -32] | +3 [+1, +6] |

### Spec B: [1, phi, beta, r, p, phi'', r', beta']. Scaled condition number 10.8; VIF phi 1.8, beta 15.7, r 6.9, p 4.7, phi'' 10.5, r' 13.1, beta' 11.4

| moment | per roll (phi) | per slip (beta) | per yaw rate (r) | per roll rate (p) |
|---|---|---|---|---|
| S4 | -89 [-107, -73] | +140 [+67, +224] | -1 [-5, +3] | -7 [-8, -5] |
| S10 | -62 [-89, -40] | +158 [+48, +276] | -8 [-14, -1] | -13 [-15, -10] |
| S10deck | -57 [-84, -35] (pic -82, flat -47; flat closer in 0.65) | +193 [+86, +301] (pic +552, flat +618; flat closer in 0.00) | -9 [-15, -2] (pic -9, flat -26; flat closer in 0.01) | -12 [-14, -10] (pic -8, flat -8; flat closer in 1.00) |
| Fx | +161 [+115, +198] | +1137 [+669, +1445] | -37 [-49, -24] | +11 [+7, +17] |

### Spec W: B's regressors within each ride. Scaled condition number 10.8; VIF phi 1.8, beta 15.7, r 6.9, p 4.7, phi'' 10.5, r' 13.1, beta' 11.4

| moment | per roll (phi) | per slip (beta) | per yaw rate (r) | per roll rate (p) |
|---|---|---|---|---|
| S4 | -105 [-131, -93] | -16 [-257, +58] | +2 [-2, +7] | -5 [-7, -2] |
| S10 | -76 [-114, -58] | -12 [-309, +75] | -6 [-11, +2] | -9 [-12, -6] |
| S10deck | -69 [-108, -51] (pic -82, flat -47; flat closer in 0.27) | +39 [-270, +127] (pic +552, flat +618; flat closer in 0.00) | -7 [-13, +1] (pic -9, flat -26; flat closer in 0.00) | -9 [-12, -6] (pic -8, flat -8; flat closer in 0.68) |
| Fx | +218 [+176, +241] | +1667 [+1284, +1871] | -49 [-60, -34] | +4 [-2, +10] |

Spec A on each arm's ticks alone, S10deck per roll / slip / yaw rate / roll rate: A0 -20 / +250 / -15 / -10; F11 -64 / +100 / -7 / -10; F13 -70 / +114 / -7 / -10

## 10-11 m/s, |rail| 0-12 deg: 10073 ticks in 133 rides (A0 4385, F11 2778, F13 2910)

Mean speed 10.45 m/s, mean |rail| 3.8 deg; the regressors' spread (SD): phi 3.7 deg, beta 0.89 deg, r 12.5 deg/s, p 24.9 deg/s. Mean |K| by term (N·m): B 2, P 18, Am 2, Rad 1, Fr 0, Bed 0, Fin 1, Rail 0, Fro 0, Suc 0

The pictures here (K about the deck, N·m/rad or per rad/s): pic -281 / -694 / +53 / -6; flat -283 / -549 / +33 / -5 (per roll / slip / yaw rate / roll rate). Side force per slip, pic +2692, flat +2629 N/rad.

### Spec A: [1, phi, beta, r, p]. Scaled condition number 5.7; VIF phi 3.2, beta 8.1, r 7.2, p 1.5; correlations phi-r +0.24, beta-r +0.77, phi-beta -0.28

| moment | per roll (phi) | per slip (beta) | per yaw rate (r) | per roll rate (p) |
|---|---|---|---|---|
| rails | +1 [+1, +1] | +4 [+3, +4] | -0 [-0, +0] | -0 [-0, -0] |
| fins | +12 [+10, +14] | +116 [+99, +131] | -6 [-7, -5] | -0 [-0, +0] |
| pressure | -233 [-240, -225] | -29 [-77, +24] | -0 [-4, +3] | -8 [-9, -7] |
| buoyancy | -18 [-19, -17] | +21 [+15, +28] | -2 [-2, -1] | +0 [-0, +0] |
| S4 | -239 [-247, -230] | +111 [+62, +165] | -8 [-12, -4] | -8 [-9, -7] |
| S10 | -227 [-237, -215] | +211 [+132, +294] | -5 [-11, +1] | -17 [-18, -16] |
| S10deck | -222 [-232, -211] (pic -281, flat -283; flat closer in 0.00) | +253 [+176, +332] (pic -694, flat -549; flat closer in 1.00) | -7 [-13, -1] (pic +53, flat +33; flat closer in 1.00) | -17 [-18, -15] (pic -6, flat -5; flat closer in 0.00) |
| Fx | +159 [+120, +194] | +1337 [+1004, +1649] (pic +2692, flat +2629) | -53 [-72, -33] | +10 [+7, +12] |

### Spec B: [1, phi, beta, r, p, phi'', r', beta']. Scaled condition number 9.4; VIF phi 3.5, beta 12.7, r 8.6, p 3.6, phi'' 7.0, r' 17.3, beta' 14.5

| moment | per roll (phi) | per slip (beta) | per yaw rate (r) | per roll rate (p) |
|---|---|---|---|---|
| S4 | -247 [-255, -238] | +56 [-3, +105] | -4 [-9, +0] | -5 [-6, -3] |
| S10 | -243 [-255, -233] | -18 [-93, +53] | -4 [-10, +2] | -9 [-12, -7] |
| S10deck | -238 [-250, -228] (pic -281, flat -283; flat closer in 0.00) | +29 [-50, +98] (pic -694, flat -549; flat closer in 1.00) | -5 [-11, +0] (pic +53, flat +33; flat closer in 1.00) | -9 [-12, -6] (pic -6, flat -5; flat closer in 0.01) |
| Fx | +162 [+129, +193] | +1485 [+1191, +1725] (pic +2692, flat +2629) | -53 [-72, -33] | +9 [+6, +11] |

### Spec W: B's regressors within each ride. Scaled condition number 9.4; VIF phi 3.5, beta 12.7, r 8.6, p 3.6, phi'' 7.0, r' 17.3, beta' 14.5

| moment | per roll (phi) | per slip (beta) | per yaw rate (r) | per roll rate (p) |
|---|---|---|---|---|
| S4 | -248 [-257, -239] | -1 [-90, +57] | +1 [-3, +4] | -6 [-7, -4] |
| S10 | -249 [-260, -238] | -93 [-202, -22] | +2 [-3, +7] | -11 [-13, -8] |
| S10deck | -243 [-255, -232] (pic -281, flat -283; flat closer in 0.00) | -43 [-155, +33] (pic -694, flat -549; flat closer in 1.00) | +0 [-4, +5] (pic +53, flat +33; flat closer in 1.00) | -11 [-13, -8] (pic -6, flat -5; flat closer in 0.00) |
| Fx | +177 [+140, +209] | +1634 [+1325, +1877] (pic +2692, flat +2629) | -60 [-83, -38] | +9 [+6, +11] |

Spec A on each arm's ticks alone, S10deck per roll / slip / yaw rate / roll rate: A0 -210 / +348 / -13 / -16; F11 -215 / +260 / -6 / -16; F13 -216 / +209 / -5 / -17

## 10-11 m/s, |rail| 12-20 deg: 4115 ticks in 80 rides (A0 1012, F11 1466, F13 1637)

Mean speed 10.49 m/s, mean |rail| 15.5 deg; the regressors' spread (SD): phi 2.3 deg, beta 0.82 deg, r 13.9 deg/s, p 32.5 deg/s. Mean |K| by term (N·m): B 4, P 55, Am 3, Rad 1, Fr 0, Bed 0, Fin 1, Rail 0, Fro 0, Suc 0

The pictures here (K about the deck, N·m/rad or per rad/s): pic -120 / +413 / -2 / -9; flat -47 / +647 / -27 / -10 (per roll / slip / yaw rate / roll rate). Side force per slip, pic +1259, flat +898 N/rad.

### Spec A: [1, phi, beta, r, p]. Scaled condition number 4.0; VIF phi 1.6, beta 4.2, r 3.8, p 1.4; correlations phi-r +0.26, beta-r +0.74, phi-beta -0.13

| moment | per roll (phi) | per slip (beta) | per yaw rate (r) | per roll rate (p) |
|---|---|---|---|---|
| rails | +1 [+1, +1] | +6 [+5, +6] | -0 [-0, -0] | -0 [-0, -0] |
| fins | +15 [+12, +18] | +118 [+104, +132] | -6 [-7, -5] | -1 [-1, -1] |
| pressure | -125 [-133, -117] | -59 [-108, -15] | +2 [-0, +4] | -4 [-5, -4] |
| buoyancy | -4 [-4, -3] | +1 [-1, +3] | -1 [-1, -1] | +0 [+0, +0] |
| S4 | -112 [-121, -104] | +65 [+13, +109] | -5 [-7, -2] | -5 [-5, -4] |
| S10 | -96 [-116, -81] | +147 [+38, +245] | -10 [-16, -4] | -11 [-12, -10] |
| S10deck | -88 [-107, -73] (pic -120, flat -47; flat closer in 0.33) | +202 [+94, +298] (pic +413, flat +647; flat closer in 0.00) | -12 [-17, -5] (pic -2, flat -27; flat closer in 0.23) | -11 [-12, -10] (pic -9, flat -10; flat closer in 0.98) |
| Fx | +261 [+236, +287] | +1777 [+1604, +1955] | -51 [-61, -43] | -1 [-5, +2] |

### Spec B: [1, phi, beta, r, p, phi'', r', beta']. Scaled condition number 7.6; VIF phi 1.9, beta 8.1, r 4.0, p 3.3, phi'' 4.3, r' 9.8, beta' 9.0

| moment | per roll (phi) | per slip (beta) | per yaw rate (r) | per roll rate (p) |
|---|---|---|---|---|
| S4 | -112 [-123, -102] | +72 [-15, +156] | -4 [-7, +1] | -4 [-5, -3] |
| S10 | -114 [-135, -95] | -26 [-196, +129] | -10 [-16, -0] | -8 [-9, -6] |
| S10deck | -107 [-127, -88] (pic -120, flat -47; flat closer in 0.03) | +25 [-137, +176] (pic +413, flat +647; flat closer in 0.00) | -12 [-18, -2] (pic -2, flat -27; flat closer in 0.25) | -8 [-9, -6] (pic -9, flat -10; flat closer in 0.04) |
| Fx | +246 [+215, +281] | +1619 [+1297, +1952] | -53 [-67, -45] | +2 [-5, +6] |

### Spec W: B's regressors within each ride. Scaled condition number 7.6; VIF phi 1.9, beta 8.1, r 4.0, p 3.3, phi'' 4.3, r' 9.8, beta' 9.0

| moment | per roll (phi) | per slip (beta) | per yaw rate (r) | per roll rate (p) |
|---|---|---|---|---|
| S4 | -116 [-123, -108] | +20 [-21, +72] | -4 [-7, -1] | -5 [-5, -4] |
| S10 | -120 [-134, -105] | -105 [-183, -22] | -11 [-15, -7] | -8 [-9, -7] |
| S10deck | -112 [-126, -97] (pic -120, flat -47; flat closer in 0.00) | -51 [-123, +32] (pic +413, flat +647; flat closer in 0.00) | -13 [-17, -8] (pic -2, flat -27; flat closer in 0.25) | -8 [-9, -7] (pic -9, flat -10; flat closer in 0.00) |
| Fx | +258 [+228, +292] | +1743 [+1524, +2061] | -53 [-63, -39] | +4 [-4, +8] |

Spec A on each arm's ticks alone, S10deck per roll / slip / yaw rate / roll rate: A0 -43 / +316 / -18 / -9; F11 -91 / +204 / -12 / -11; F13 -101 / +179 / -10 / -12

## 11-12 m/s, |rail| 0-12 deg: 5458 ticks in 74 rides (A0 2208, F11 1122, F13 2128)

Mean speed 11.50 m/s, mean |rail| 4.5 deg; the regressors' spread (SD): phi 3.8 deg, beta 0.71 deg, r 11.9 deg/s, p 24.0 deg/s. Mean |K| by term (N·m): B 2, P 25, Am 2, Rad 1, Fr 0, Bed 0, Fin 0, Rail 0, Fro 0, Suc 0

The pictures here (K about the deck, N·m/rad or per rad/s): pic -333 / -734 / +52 / -7; flat -309 / -464 / +27 / -8 (per roll / slip / yaw rate / roll rate). Side force per slip, pic +3196, flat +3024 N/rad.

### Spec A: [1, phi, beta, r, p]. Scaled condition number 5.9; VIF phi 4.3, beta 8.2, r 7.3, p 1.4; correlations phi-r +0.29, beta-r +0.73, phi-beta -0.32

| moment | per roll (phi) | per slip (beta) | per yaw rate (r) | per roll rate (p) |
|---|---|---|---|---|
| rails | +0 [+0, +1] | +4 [+3, +4] | +0 [-0, +0] | -0 [-0, -0] |
| fins | +11 [+9, +13] | +116 [+98, +132] | -6 [-7, -5] | -0 [-0, -0] |
| pressure | -298 [-307, -290] | -317 [-393, -245] | +15 [+12, +19] | -8 [-9, -7] |
| buoyancy | -21 [-22, -20] | +7 [-0, +15] | -1 [-1, -0] | +0 [-0, +0] |
| S4 | -308 [-317, -298] | -190 [-272, -112] | +8 [+4, +13] | -8 [-9, -7] |
| S10 | -297 [-311, -283] | -178 [-296, -68] | +17 [+11, +23] | -16 [-17, -14] |
| S10deck | -291 [-306, -277] (pic -333, flat -309; flat closer in 1.00) | -119 [-239, -7] (pic -734, flat -464; flat closer in 1.00) | +14 [+9, +21] (pic +52, flat +27; flat closer in 1.00) | -15 [-16, -14] (pic -7, flat -8; flat closer in 1.00) |
| Fx | +185 [+163, +206] | +1895 [+1671, +2107] (pic +3196, flat +3024) | -80 [-90, -70] | +7 [+5, +8] |

### Spec B: [1, phi, beta, r, p, phi'', r', beta']. Scaled condition number 7.6; VIF phi 4.3, beta 12.0, r 8.7, p 2.9, phi'' 7.2, r' 11.0, beta' 8.6

| moment | per roll (phi) | per slip (beta) | per yaw rate (r) | per roll rate (p) |
|---|---|---|---|---|
| S4 | -306 [-315, -298] | -195 [-272, -122] | +6 [+2, +10] | -6 [-7, -5] |
| S10 | -296 [-308, -284] | -307 [-395, -210] | +7 [+2, +13] | -9 [-11, -8] |
| S10deck | -290 [-303, -279] (pic -333, flat -309; flat closer in 1.00) | -249 [-339, -150] (pic -734, flat -464; flat closer in 1.00) | +5 [-1, +10] (pic +52, flat +27; flat closer in 1.00) | -9 [-10, -8] (pic -7, flat -8; flat closer in 0.96) |
| Fx | +186 [+163, +207] | +1855 [+1616, +2095] (pic +3196, flat +3024) | -83 [-93, -73] | +7 [+3, +10] |

### Spec W: B's regressors within each ride. Scaled condition number 7.6; VIF phi 4.3, beta 12.0, r 8.7, p 2.9, phi'' 7.2, r' 11.0, beta' 8.6

| moment | per roll (phi) | per slip (beta) | per yaw rate (r) | per roll rate (p) |
|---|---|---|---|---|
| S4 | -298 [-308, -288] | -357 [-466, -273] | +11 [+7, +16] | -5 [-6, -4] |
| S10 | -286 [-300, -271] | -421 [-573, -295] | +11 [+5, +18] | -8 [-10, -6] |
| S10deck | -281 [-295, -266] (pic -333, flat -309; flat closer in 1.00) | -366 [-517, -240] (pic -734, flat -464; flat closer in 0.99) | +9 [+3, +16] (pic +52, flat +27; flat closer in 1.00) | -8 [-9, -6] (pic -7, flat -8; flat closer in 0.53) |
| Fx | +161 [+139, +187] | +1766 [+1538, +2042] (pic +3196, flat +3024) | -82 [-94, -71] | +7 [+3, +10] |

Spec A on each arm's ticks alone, S10deck per roll / slip / yaw rate / roll rate: A0 -280 / -63 / +13 / -16; F11 -274 / -177 / +17 / -17; F13 -278 / -111 / +12 / -15

## 11-12 m/s, |rail| 12-20 deg: 2017 ticks in 53 rides (A0 427, F11 766, F13 824)

Mean speed 11.53 m/s, mean |rail| 15.2 deg; the regressors' spread (SD): phi 2.2 deg, beta 0.82 deg, r 15.5 deg/s, p 35.8 deg/s. Mean |K| by term (N·m): B 5, P 63, Am 4, Rad 1, Fr 0, Bed 0, Fin 1, Rail 0, Fro 0, Suc 0

The pictures here (K about the deck, N·m/rad or per rad/s): pic -186 / +299 / +3 / -10; flat -42 / +662 / -27 / -12 (per roll / slip / yaw rate / roll rate). Side force per slip, pic +1860, flat +1243 N/rad.

### Spec A: [1, phi, beta, r, p]. Scaled condition number 4.7; VIF phi 1.8, beta 5.9, r 5.1, p 1.6; correlations phi-r +0.20, beta-r +0.78, phi-beta -0.19

| moment | per roll (phi) | per slip (beta) | per yaw rate (r) | per roll rate (p) |
|---|---|---|---|---|
| rails | +1 [+1, +1] | +6 [+5, +6] | +0 [-0, +0] | -0 [-0, -0] |
| fins | +10 [+6, +13] | +83 [+63, +99] | -4 [-5, -3] | -0 [-1, -0] |
| pressure | -131 [-141, -121] | +10 [-83, +93] | +2 [-1, +6] | -5 [-6, -5] |
| buoyancy | -2 [-3, -1] | +1 [-3, +6] | -1 [-1, -0] | +0 [+0, +0] |
| S4 | -122 [-134, -112] | +100 [+6, +181] | -3 [-6, +1] | -6 [-6, -5] |
| S10 | -138 [-165, -118] | -33 [-174, +65] | +4 [-1, +11] | -9 [-10, -8] |
| S10deck | -128 [-156, -109] (pic -186, flat -42; flat closer in 0.09) | +29 [-112, +126] (pic +299, flat +662; flat closer in 0.00) | +2 [-2, +9] (pic +3, flat -27; flat closer in 0.00) | -9 [-10, -8] (pic -10, flat -12; flat closer in 0.02) |
| Fx | +308 [+267, +349] | +1998 [+1771, +2239] | -62 [-74, -52] | -2 [-5, -0] |

### Spec B: [1, phi, beta, r, p, phi'', r', beta']. Scaled condition number 7.7; VIF phi 2.0, beta 8.4, r 7.1, p 3.3, phi'' 6.9, r' 10.9, beta' 8.8

| moment | per roll (phi) | per slip (beta) | per yaw rate (r) | per roll rate (p) |
|---|---|---|---|---|
| S4 | -126 [-139, -114] | +72 [-41, +169] | -3 [-6, +1] | -4 [-5, -3] |
| S10 | -156 [-177, -139] | -199 [-317, -106] | +0 [-5, +8] | -4 [-5, -3] |
| S10deck | -146 [-167, -129] (pic -186, flat -42; flat closer in 0.00) | -137 [-251, -46] (pic +299, flat +662; flat closer in 0.00) | -2 [-7, +5] (pic +3, flat -27; flat closer in 0.00) | -4 [-5, -3] (pic -10, flat -12; flat closer in 0.00) |
| Fx | +314 [+277, +361] | +2000 [+1794, +2251] | -70 [-85, -59] | -1 [-4, +2] |

### Spec W: B's regressors within each ride. Scaled condition number 7.7; VIF phi 2.0, beta 8.4, r 7.1, p 3.3, phi'' 6.9, r' 10.9, beta' 8.8

| moment | per roll (phi) | per slip (beta) | per yaw rate (r) | per roll rate (p) |
|---|---|---|---|---|
| S4 | -112 [-122, -104] | +221 [+131, +290] | -6 [-8, -4] | -5 [-7, -4] |
| S10 | -139 [-154, -126] | -10 [-132, +118] | -5 [-9, +0] | -5 [-7, -4] |
| S10deck | -128 [-144, -115] (pic -186, flat -42; flat closer in 0.04) | +54 [-67, +180] (pic +299, flat +662; flat closer in 0.00) | -8 [-11, -2] (pic +3, flat -27; flat closer in 0.01) | -6 [-7, -4] (pic -10, flat -12; flat closer in 0.00) |
| Fx | +331 [+291, +381] | +2063 [+1843, +2359] | -73 [-88, -62] | -2 [-6, +1] |

Spec A on each arm's ticks alone, S10deck per roll / slip / yaw rate / roll rate: A0 -136 / -44 / +8 / -10; F11 -155 / -30 / +8 / -8; F13 -80 / +171 / -8 / -12

## 12-13 m/s, |rail| 0-12 deg: 597 ticks in 26 rides (A0 238, F11 82, F13 277)

Mean speed 12.11 m/s, mean |rail| 6.2 deg; the regressors' spread (SD): phi 4.2 deg, beta 0.57 deg, r 9.7 deg/s, p 22.6 deg/s. Mean |K| by term (N·m): B 3, P 33, Am 2, Rad 1, Fr 0, Bed 0, Fin 1, Rail 0, Fro 0, Suc 0

The pictures here (K about the deck, N·m/rad or per rad/s): pic -363 / -550 / +41 / -9; flat -286 / -237 / +15 / -12 (per roll / slip / yaw rate / roll rate). Side force per slip, pic +3284, flat +3098 N/rad.

### Spec A: [1, phi, beta, r, p]. Scaled condition number 8.9; VIF phi 10.7, beta 17.1, r 13.1, p 3.5; correlations phi-r +0.43, beta-r +0.60, phi-beta -0.35

| moment | per roll (phi) | per slip (beta) | per yaw rate (r) | per roll rate (p) |
|---|---|---|---|---|
| rails | +0 [+0, +1] | +4 [+2, +5] | +0 [-0, +0] | -0 [-0, -0] |
| fins | +20 [+17, +26] | +187 [+157, +235] | -10 [-12, -9] | -1 [-2, -1] |
| pressure | -311 [-326, -295] | -358 [-552, -139] | +12 [+2, +21] | -6 [-8, -4] |
| buoyancy | -22 [-24, -20] | -7 [-27, +14] | +0 [-1, +1] | +0 [-0, +0] |
| S4 | -313 [-330, -291] | -174 [-394, +77] | +2 [-10, +13] | -7 [-9, -5] |
| S10 | -313 [-335, -283] | -336 [-611, +18] | +18 [+1, +31] | -12 [-16, -10] |
| S10deck | -306 [-328, -275] (pic -363, flat -286; flat closer in 0.88) | -252 [-530, +107] (pic -550, flat -237; flat closer in 0.73) | +14 [-3, +28] (pic +41, flat +15; flat closer in 0.94) | -13 [-16, -10] (pic -9, flat -12; flat closer in 0.94) |
| Fx | +238 [+206, +309] | +2694 [+2459, +3305] (pic +3284, flat +3098) | -110 [-140, -97] | -5 [-9, -3] |

### Spec B: [1, phi, beta, r, p, phi'', r', beta']. Scaled condition number 16.1; VIF phi 12.8, beta 17.7, r 24.6, p 5.4, phi'' 12.8, r' 41.8, beta' 36.8

| moment | per roll (phi) | per slip (beta) | per yaw rate (r) | per roll rate (p) |
|---|---|---|---|---|
| S4 | -327 [-343, -306] | -127 [-383, +82] | +13 [-4, +27] | -5 [-7, -4] |
| S10 | -327 [-346, -302] | -314 [-587, -38] | +21 [-1, +36] | -7 [-10, -5] |
| S10deck | -319 [-339, -293] (pic -363, flat -286; flat closer in 0.75) | -233 [-515, +48] (pic -550, flat -237; flat closer in 0.80) | +17 [-5, +32] (pic +41, flat +15; flat closer in 0.91) | -7 [-11, -6] (pic -9, flat -12; flat closer in 0.06) |
| Fx | +259 [+224, +331] | +2619 [+2283, +3346] (pic +3284, flat +3098) | -130 [-159, -113] | -4 [-9, -1] |

### Spec W: B's regressors within each ride. Scaled condition number 16.1; VIF phi 12.8, beta 17.7, r 24.6, p 5.4, phi'' 12.8, r' 41.8, beta' 36.8

| moment | per roll (phi) | per slip (beta) | per yaw rate (r) | per roll rate (p) |
|---|---|---|---|---|
| S4 | -240 [-258, -222] | +257 [-64, +538] | -22 [-40, -3] | -2 [-3, -0] |
| S10 | -229 [-250, -206] | +300 [-90, +669] | -22 [-42, -2] | -5 [-7, -3] |
| S10deck | -220 [-240, -196] (pic -363, flat -286; flat closer in 1.00) | +410 [+24, +777] (pic -550, flat -237; flat closer in 0.99) | -26 [-47, -7] (pic +41, flat +15; flat closer in 1.00) | -5 [-8, -4] (pic -9, flat -12; flat closer in 0.00) |
| Fx | +303 [+279, +329] | +3553 [+3292, +3872] (pic +3284, flat +3098) | -160 [-173, -147] | -11 [-14, -9] |

Spec A on each arm's ticks alone, S10deck per roll / slip / yaw rate / roll rate: A0 -238 / +139 / +6 / -21; F13 -355 / -410 / +24 / -14

## 12-13 m/s, |rail| 12-20 deg: 673 ticks in 23 rides (A0 119, F11 330, F13 224)

Mean speed 12.16 m/s, mean |rail| 15.9 deg; the regressors' spread (SD): phi 2.2 deg, beta 0.71 deg, r 11.8 deg/s, p 28.5 deg/s. Mean |K| by term (N·m): B 5, P 68, Am 5, Rad 1, Fr 0, Bed 0, Fin 1, Rail 0, Fro 0, Suc 0

The pictures here (K about the deck, N·m/rad or per rad/s): pic -225 / +406 / -3 / -11; flat -20 / +649 / -26 / -12 (per roll / slip / yaw rate / roll rate). Side force per slip, pic +1948, flat +1332 N/rad.

### Spec A: [1, phi, beta, r, p]. Scaled condition number 7.9; VIF phi 5.2, beta 15.7, r 10.8, p 2.1; correlations phi-r -0.08, beta-r +0.83, phi-beta -0.49

| moment | per roll (phi) | per slip (beta) | per yaw rate (r) | per roll rate (p) |
|---|---|---|---|---|
| rails | +1 [+1, +1] | +7 [+6, +7] | +0 [+0, +0] | -0 [-0, -0] |
| fins | +10 [+5, +18] | +73 [+51, +111] | -3 [-5, -2] | -1 [-1, -1] |
| pressure | -134 [-157, -100] | -110 [-248, +95] | +10 [+1, +16] | -5 [-7, -4] |
| buoyancy | -4 [-6, -3] | -3 [-12, +5] | -0 [-1, +0] | +0 [+0, +0] |
| S4 | -127 [-154, -89] | -34 [-188, +198] | +7 [-4, +13] | -6 [-7, -4] |
| S10 | -141 [-173, -93] | -207 [-384, +71] | +17 [+4, +24] | -11 [-13, -9] |
| S10deck | -130 [-161, -83] (pic -225, flat -20; flat closer in 0.40) | -134 [-309, +146] (pic +406, flat +649; flat closer in 0.00) | +15 [+2, +22] (pic -3, flat -26; flat closer in 0.00) | -11 [-13, -9] (pic -11, flat -12; flat closer in 0.46) |
| Fx | +341 [+309, +387] | +2361 [+2168, +2663] | -72 [-88, -62] | -5 [-7, -4] |

### Spec B: [1, phi, beta, r, p, phi'', r', beta']. Scaled condition number 16.6; VIF phi 6.8, beta 29.8, r 25.7, p 12.0, phi'' 42.5, r' 25.2, beta' 19.1

| moment | per roll (phi) | per slip (beta) | per yaw rate (r) | per roll rate (p) |
|---|---|---|---|---|
| S4 | -143 [-170, -110] | +65 [-153, +317] | +13 [-1, +23] | -2 [-4, -0] |
| S10 | -166 [-194, -127] | +10 [-259, +314] | +32 [+12, +45] | -5 [-8, -2] |
| S10deck | -156 [-184, -117] (pic -225, flat -20; flat closer in 0.07) | +76 [-197, +385] (pic +406, flat +649; flat closer in 0.02) | +29 [+9, +43] (pic -3, flat -26; flat closer in 0.00) | -5 [-8, -2] (pic -11, flat -12; flat closer in 0.00) |
| Fx | +318 [+293, +360] | +2133 [+1889, +2568] | -91 [-107, -72] | +3 [-2, +6] |

### Spec W: B's regressors within each ride. Scaled condition number 16.6; VIF phi 6.8, beta 29.8, r 25.7, p 12.0, phi'' 42.5, r' 25.2, beta' 19.1

| moment | per roll (phi) | per slip (beta) | per yaw rate (r) | per roll rate (p) |
|---|---|---|---|---|
| S4 | -37 [-85, +2] | +992 [+549, +1310] | -30 [-46, -17] | -5 [-8, -1] |
| S10 | -17 [-69, +25] | +1273 [+740, +1648] | -33 [-55, -17] | -9 [-13, -4] |
| S10deck | -3 [-57, +38] (pic -225, flat -20; flat closer in 1.00) | +1373 [+830, +1752] (pic +406, flat +649; flat closer in 0.99) | -36 [-57, -20] (pic -3, flat -26; flat closer in 0.99) | -9 [-13, -4] (pic -11, flat -12; flat closer in 0.25) |
| Fx | +433 [+395, +468] | +3218 [+2899, +3528] | -92 [-105, -77] | -6 [-10, -3] |

Spec A on each arm's ticks alone, S10deck per roll / slip / yaw rate / roll rate: F11 -197 / -417 / +37 / -7; F13 +34 / +510 / -35 / -17

## Summary: K per roll and per slip about the deck (S10deck), each spec, against the two pictures

| bin | ticks / rides | pic per roll, per slip | flat per roll, per slip | A per roll | B per roll | W per roll | A per slip | B per slip | W per slip |
|---|---|---|---|---|---|---|---|---|---|
| 9-10 m/s, 0-12° | 10633 / 145 | -274, -673 | -263, -653 | -226 [-250, -206] | -230 [-253, -209] | -236 [-256, -219] | +206 [+102, +292] | +72 [-80, +184] | +45 [-84, +117] |
| 9-10 m/s, 12-20° | 2637 / 60 | -82, +552 | -47, +618 | -57 [-83, -35] | -57 [-84, -35] | -69 [-108, -51] | +142 [+46, +229] | +193 [+86, +301] | +39 [-270, +127] |
| 10-11 m/s, 0-12° | 10073 / 133 | -281, -694 | -283, -549 | -222 [-232, -211] | -238 [-250, -228] | -243 [-255, -232] | +253 [+176, +332] | +29 [-50, +98] | -43 [-155, +33] |
| 10-11 m/s, 12-20° | 4115 / 80 | -120, +413 | -47, +647 | -88 [-107, -73] | -107 [-127, -88] | -112 [-126, -97] | +202 [+94, +298] | +25 [-137, +176] | -51 [-123, +32] |
| 11-12 m/s, 0-12° | 5458 / 74 | -333, -734 | -309, -464 | -291 [-306, -277] | -290 [-303, -279] | -281 [-295, -266] | -119 [-239, -7] | -249 [-339, -150] | -366 [-517, -240] |
| 11-12 m/s, 12-20° | 2017 / 53 | -186, +299 | -42, +662 | -128 [-156, -109] | -146 [-167, -129] | -128 [-144, -115] | +29 [-112, +126] | -137 [-251, -46] | +54 [-67, +180] |
| 12-13 m/s, 0-12° | 597 / 26 | -363, -550 | -286, -237 | -306 [-328, -275] | -319 [-339, -293] | -220 [-240, -196] | -252 [-530, +107] | -233 [-515, +48] | +410 [+24, +777] |
| 12-13 m/s, 12-20° | 673 / 23 | -225, +406 | -20, +649 | -130 [-161, -83] | -156 [-184, -117] | -3 [-57, +38] | -134 [-309, +146] | +76 [-197, +385] | +1373 [+830, +1752] |
