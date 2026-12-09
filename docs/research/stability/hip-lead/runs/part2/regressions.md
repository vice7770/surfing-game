# 3.9l part 2: every regression by CLAUDE.md's fall rules (regress.py; b2 and rb2 with TURN_FOR=2)

## b1: E1g against A0: 12 regressions by the fall rules; lowest reserve down > 0.10 on 9 rides

| ride | rule | arm end (tS, cause) | base end | bank toward the stick at the fall (deg) | bank toward the first turn | when |
|---|---|---|---|---|---|---|
| s1:w5:compress:right | sooner | 1.70 balance | 2.13 balance | +33.8 (in) | +33.8 | before release |
| s1:w9:compress:left | sooner | 2.02 balance | 2.72 balance | +43.7 (in) | +43.7 | after release |
| s2:w10:compress:left | sooner | 2.02 balance | 2.27 balance | +47.2 (in) | +47.2 | after release |
| s2:w15:compress:right | lasted -> falls | 1.97 balance | lasted | +32.2 (in) | +32.2 | before release |
| s3:w6:compress:left | sooner | 1.55 balance | 2.27 balance | +43.0 (in) | +43.0 | before release |
| s3:w6:compress:right | lasted -> falls | 1.97 balance | lasted | +40.0 (in) | +40.0 | before release |
| s3:w7:compress:left | lasted -> falls | 1.48 balance | lasted | +18.3 (in) | +18.3 | before release |
| s3:w7:compress:right | lasted -> falls | 1.50 balance | lasted | +23.6 (in) | +23.6 | before release |
| s3:w9:compress:left | lasted -> falls | 1.58 balance | lasted | +29.8 (in) | +29.8 | before release |
| s3:w9:compress:right | lasted -> falls | 1.57 balance | lasted | +29.1 (in) | +29.1 | before release |
| s3:w10:compress:right | sooner | 1.60 balance | 1.87 balance | +16.2 (in) | +16.2 | before release |
| s3:w13:compress:left | sooner | 2.03 balance | 2.60 balance | +45.3 (in) | +45.3 | after release |

## b1: A1E1g against A1: 12 regressions by the fall rules; lowest reserve down > 0.10 on 9 rides

| ride | rule | arm end (tS, cause) | base end | bank toward the stick at the fall (deg) | bank toward the first turn | when |
|---|---|---|---|---|---|---|
| s1:w5:compress:right | sooner | 1.70 balance | 2.13 balance | +33.8 (in) | +33.8 | before release |
| s1:w9:compress:left | sooner | 2.02 balance | 2.72 balance | +43.7 (in) | +43.7 | after release |
| s2:w10:compress:left | sooner | 2.02 balance | 2.27 balance | +47.2 (in) | +47.2 | after release |
| s2:w15:compress:right | lasted -> falls | 1.97 balance | lasted | +32.2 (in) | +32.2 | before release |
| s3:w6:compress:left | sooner | 1.55 balance | 2.27 balance | +43.0 (in) | +43.0 | before release |
| s3:w6:compress:right | lasted -> falls | 1.97 balance | lasted | +40.0 (in) | +40.0 | before release |
| s3:w7:compress:left | lasted -> falls | 1.48 balance | lasted | +18.3 (in) | +18.3 | before release |
| s3:w7:compress:right | lasted -> falls | 1.50 balance | lasted | +23.6 (in) | +23.6 | before release |
| s3:w9:compress:left | lasted -> falls | 1.58 balance | lasted | +29.8 (in) | +29.8 | before release |
| s3:w9:compress:right | lasted -> falls | 1.57 balance | lasted | +29.1 (in) | +29.1 | before release |
| s3:w10:compress:right | sooner | 1.60 balance | 1.87 balance | +16.2 (in) | +16.2 | before release |
| s3:w13:compress:left | sooner | 2.03 balance | 2.60 balance | +45.3 (in) | +45.3 | after release |

## b2: E1g against A0: 11 regressions by the fall rules; lowest reserve down > 0.10 on 4 rides

| ride | rule | arm end (tS, cause) | base end | bank toward the stick at the fall (deg) | bank toward the first turn | when |
|---|---|---|---|---|---|---|
| s1:w5:compress:right | sooner | 1.70 balance | 2.13 balance | +33.8 (in) | +33.8 | before release |
| s2:w6:compress:left | sooner | 4.22 balance | 4.50 balance | +38.3 (in) | +38.3 | after release |
| s2:w15:compress:right | lasted -> falls | 1.97 balance | lasted | +32.2 (in) | +32.2 | before release |
| s3:w6:compress:left | sooner | 1.55 balance | 2.37 balance | +43.0 (in) | +43.0 | before release |
| s3:w6:compress:right | sooner | 1.97 balance | 2.73 balance | +40.0 (in) | +40.0 | before release |
| s3:w7:compress:left | sooner | 1.48 balance | 3.00 balance | +18.3 (in) | +18.3 | before release |
| s3:w7:compress:right | sooner | 1.50 balance | 3.18 balance | +23.6 (in) | +23.6 | before release |
| s3:w9:compress:left | sooner | 1.58 balance | 5.48 balance | +29.8 (in) | +29.8 | before release |
| s3:w9:compress:right | sooner | 1.57 balance | 4.62 balance | +29.1 (in) | +29.1 | before release |
| s3:w10:compress:right | sooner | 1.60 balance | 1.87 balance | +16.2 (in) | +16.2 | before release |
| s3:w13:compress:left | sooner | 2.03 balance | 2.28 balance | +45.3 (in) | +45.3 | before release |

## b2: A1E1g against A1: 11 regressions by the fall rules; lowest reserve down > 0.10 on 4 rides

| ride | rule | arm end (tS, cause) | base end | bank toward the stick at the fall (deg) | bank toward the first turn | when |
|---|---|---|---|---|---|---|
| s1:w5:compress:right | sooner | 1.70 balance | 2.13 balance | +33.8 (in) | +33.8 | before release |
| s2:w6:compress:left | sooner | 4.22 balance | 4.50 balance | +38.3 (in) | +38.3 | after release |
| s2:w15:compress:right | lasted -> falls | 1.97 balance | lasted | +32.2 (in) | +32.2 | before release |
| s3:w6:compress:left | sooner | 1.55 balance | 2.37 balance | +43.0 (in) | +43.0 | before release |
| s3:w6:compress:right | sooner | 1.97 balance | 2.73 balance | +40.0 (in) | +40.0 | before release |
| s3:w7:compress:left | sooner | 1.48 balance | 3.00 balance | +18.3 (in) | +18.3 | before release |
| s3:w7:compress:right | sooner | 1.50 balance | 3.18 balance | +23.6 (in) | +23.6 | before release |
| s3:w9:compress:left | sooner | 1.58 balance | 5.48 balance | +29.8 (in) | +29.8 | before release |
| s3:w9:compress:right | sooner | 1.57 balance | 4.62 balance | +29.1 (in) | +29.1 | before release |
| s3:w10:compress:right | sooner | 1.60 balance | 1.87 balance | +16.2 (in) | +16.2 | before release |
| s3:w13:compress:left | sooner | 2.03 balance | 2.28 balance | +45.3 (in) | +45.3 | before release |

## rb1: E1g against A0: 13 regressions by the fall rules; lowest reserve down > 0.10 on 10 rides

| ride | rule | arm end (tS, cause) | base end | bank toward the stick at the fall (deg) | bank toward the first turn | when |
|---|---|---|---|---|---|---|
| s1:w5:compress:revR | sooner | 1.70 balance | 2.13 balance | +33.8 (in) | +33.8 | before release |
| s1:w9:compress:rev | sooner | 2.02 balance | 2.73 balance | -43.7 (out) | +43.7 | after release |
| s2:w5:compress:rev | lasted -> falls | 5.02 wave | lasted | -68.6 (out) | +68.6 | after release |
| s2:w10:compress:rev | sooner | 2.02 balance | 2.27 balance | -47.2 (out) | +47.2 | after release |
| s2:w15:compress:revR | lasted -> falls | 1.97 balance | lasted | +32.2 (in) | +32.2 | before release |
| s3:w6:compress:rev | sooner | 1.55 balance | 2.27 balance | +43.0 (in) | +43.0 | before release |
| s3:w6:compress:revR | lasted -> falls | 1.97 balance | lasted | +40.0 (in) | +40.0 | before release |
| s3:w7:compress:rev | lasted -> falls | 1.48 balance | lasted | +18.3 (in) | +18.3 | before release |
| s3:w7:compress:revR | lasted -> falls | 1.50 balance | lasted | +23.6 (in) | +23.6 | before release |
| s3:w9:compress:rev | lasted -> falls | 1.58 balance | lasted | +29.8 (in) | +29.8 | before release |
| s3:w9:compress:revR | lasted -> falls | 1.57 balance | lasted | +29.1 (in) | +29.1 | before release |
| s3:w10:compress:revR | sooner | 1.60 balance | 1.87 balance | +16.2 (in) | +16.2 | before release |
| s3:w13:compress:rev | sooner | 2.03 balance | 2.60 balance | -45.3 (out) | +45.3 | after release |

## rb1: A1E1g against A1: 12 regressions by the fall rules; lowest reserve down > 0.10 on 9 rides

| ride | rule | arm end (tS, cause) | base end | bank toward the stick at the fall (deg) | bank toward the first turn | when |
|---|---|---|---|---|---|---|
| s1:w5:compress:revR | sooner | 1.70 balance | 2.13 balance | +33.8 (in) | +33.8 | before release |
| s1:w9:compress:rev | sooner | 2.02 balance | 3.02 balance | -43.7 (out) | +43.7 | after release |
| s2:w10:compress:rev | sooner | 2.02 balance | 2.32 balance | -47.2 (out) | +47.2 | after release |
| s2:w15:compress:revR | lasted -> falls | 1.97 balance | lasted | +32.2 (in) | +32.2 | before release |
| s3:w6:compress:rev | sooner | 1.55 balance | 2.27 balance | +43.0 (in) | +43.0 | before release |
| s3:w6:compress:revR | sooner | 1.97 balance | 2.53 balance | +40.0 (in) | +40.0 | before release |
| s3:w7:compress:rev | lasted -> falls | 1.48 balance | lasted | +18.3 (in) | +18.3 | before release |
| s3:w7:compress:revR | lasted -> falls | 1.50 balance | lasted | +23.6 (in) | +23.6 | before release |
| s3:w9:compress:rev | lasted -> falls | 1.58 balance | lasted | +29.8 (in) | +29.8 | before release |
| s3:w9:compress:revR | lasted -> falls | 1.57 balance | lasted | +29.1 (in) | +29.1 | before release |
| s3:w10:compress:revR | sooner | 1.60 balance | 1.87 balance | +16.2 (in) | +16.2 | before release |
| s3:w13:compress:rev | lasted -> falls | 2.03 balance | lasted | -45.3 (out) | +45.3 | after release |

## rb2: E1g against A0: 12 regressions by the fall rules; lowest reserve down > 0.10 on 5 rides

| ride | rule | arm end (tS, cause) | base end | bank toward the stick at the fall (deg) | bank toward the first turn | when |
|---|---|---|---|---|---|---|
| s1:w5:compress:revR | sooner | 1.70 balance | 2.13 balance | +33.8 (in) | +33.8 | before release |
| s2:w5:compress:rev | lasted -> falls | 5.42 wave | lasted | -70.0 (out) | +70.0 | after release |
| s2:w6:compress:revR | sooner | 4.58 balance | 4.88 balance | +70.0 (in) | -70.0 | after release |
| s2:w15:compress:revR | lasted -> falls | 1.97 balance | lasted | +32.2 (in) | +32.2 | before release |
| s3:w6:compress:rev | sooner | 1.55 balance | 2.37 balance | +43.0 (in) | +43.0 | before release |
| s3:w6:compress:revR | sooner | 1.97 balance | 2.73 balance | +40.0 (in) | +40.0 | before release |
| s3:w7:compress:rev | sooner | 1.48 balance | 3.00 balance | +18.3 (in) | +18.3 | before release |
| s3:w7:compress:revR | sooner | 1.50 balance | 3.18 balance | +23.6 (in) | +23.6 | before release |
| s3:w9:compress:rev | sooner | 1.58 balance | 4.28 balance | +29.8 (in) | +29.8 | before release |
| s3:w9:compress:revR | sooner | 1.57 balance | 4.92 balance | +29.1 (in) | +29.1 | before release |
| s3:w10:compress:revR | sooner | 1.60 balance | 1.87 balance | +16.2 (in) | +16.2 | before release |
| s3:w13:compress:rev | sooner | 2.03 balance | 2.28 balance | +45.3 (in) | +45.3 | before release |

## rb2: A1E1g against A1: 10 regressions by the fall rules; lowest reserve down > 0.10 on 4 rides

| ride | rule | arm end (tS, cause) | base end | bank toward the stick at the fall (deg) | bank toward the first turn | when |
|---|---|---|---|---|---|---|
| s1:w5:compress:revR | sooner | 1.70 balance | 2.13 balance | +33.8 (in) | +33.8 | before release |
| s2:w15:compress:revR | lasted -> falls | 1.97 balance | lasted | +32.2 (in) | +32.2 | before release |
| s3:w6:compress:rev | sooner | 1.55 balance | 2.37 balance | +43.0 (in) | +43.0 | before release |
| s3:w6:compress:revR | sooner | 1.97 balance | 2.73 balance | +40.0 (in) | +40.0 | before release |
| s3:w7:compress:rev | sooner | 1.48 balance | 3.00 balance | +18.3 (in) | +18.3 | before release |
| s3:w7:compress:revR | sooner | 1.50 balance | 3.17 balance | +23.6 (in) | +23.6 | before release |
| s3:w9:compress:rev | sooner | 1.58 balance | 3.72 balance | +29.8 (in) | +29.8 | before release |
| s3:w9:compress:revR | sooner | 1.57 balance | 4.77 balance | +29.1 (in) | +29.1 | before release |
| s3:w10:compress:revR | sooner | 1.60 balance | 1.87 balance | +16.2 (in) | +16.2 | before release |
| s3:w13:compress:rev | sooner | 2.03 balance | 2.28 balance | +45.3 (in) | +45.3 | before release |

## hw: E1g against A0: 25 regressions by the fall rules; lowest reserve down > 0.10 on 8 rides

| ride | rule | arm end (tS, cause) | base end | bank toward the stick at the fall (deg) | bank toward the first turn | when |
|---|---|---|---|---|---|---|
| s1:w5:hisway:revR | sooner | 1.70 balance | 2.13 balance | +33.8 (in) | +33.8 | before release |
| s1:w5:hisway:right | sooner | 1.70 balance | 2.13 balance | +33.8 (in) | +33.8 | before release |
| s1:w6:hisway:rev | sooner | 5.08 balance | 5.52 balance | -65.1 (out) | +65.1 | after release |
| s1:w9:hisway:left | sooner | 2.02 balance | 2.72 balance | +43.7 (in) | +43.7 | after release |
| s1:w9:hisway:rev | sooner | 2.02 balance | 2.73 balance | -43.7 (out) | +43.7 | after release |
| s2:w10:hisway:left | sooner | 2.02 balance | 2.27 balance | +47.2 (in) | +47.2 | after release |
| s2:w10:hisway:rev | sooner | 2.02 balance | 2.27 balance | -47.2 (out) | +47.2 | after release |
| s2:w15:hisway:revR | sooner | 1.97 balance | 7.98 balance | +32.2 (in) | +32.2 | before release |
| s2:w15:hisway:right | sooner | 1.97 balance | 7.93 balance | +32.2 (in) | +32.2 | before release |
| s3:w6:hisway:left | sooner | 1.55 balance | 2.27 balance | +43.0 (in) | +43.0 | before release |
| s3:w6:hisway:rev | sooner | 1.55 balance | 2.27 balance | +43.0 (in) | +43.0 | before release |
| s3:w6:hisway:revR | lasted -> falls | 1.97 balance | lasted | +40.0 (in) | +40.0 | before release |
| s3:w6:hisway:right | lasted -> falls | 1.97 balance | lasted | +40.0 (in) | +40.0 | before release |
| s3:w7:hisway:left | lasted -> falls | 1.48 balance | lasted | +18.3 (in) | +18.3 | before release |
| s3:w7:hisway:rev | lasted -> falls | 1.48 balance | lasted | +18.3 (in) | +18.3 | before release |
| s3:w7:hisway:revR | sooner | 1.50 balance | 5.77 balance | +23.6 (in) | +23.6 | before release |
| s3:w7:hisway:right | sooner | 1.50 balance | 5.70 balance | +23.6 (in) | +23.6 | before release |
| s3:w9:hisway:left | lasted -> falls | 1.58 balance | lasted | +29.8 (in) | +29.8 | before release |
| s3:w9:hisway:rev | lasted -> falls | 1.58 balance | lasted | +29.8 (in) | +29.8 | before release |
| s3:w9:hisway:revR | lasted -> falls | 1.57 balance | lasted | +29.1 (in) | +29.1 | before release |
| s3:w9:hisway:right | lasted -> falls | 1.57 balance | lasted | +29.1 (in) | +29.1 | before release |
| s3:w10:hisway:revR | sooner | 1.60 balance | 1.87 balance | +16.2 (in) | +16.2 | before release |
| s3:w10:hisway:right | sooner | 1.60 balance | 1.87 balance | +16.2 (in) | +16.2 | before release |
| s3:w13:hisway:left | sooner | 2.03 balance | 2.60 balance | +45.3 (in) | +45.3 | after release |
| s3:w13:hisway:rev | sooner | 2.03 balance | 2.60 balance | -45.3 (out) | +45.3 | after release |

## hw: A1E1g against A1: 24 regressions by the fall rules; lowest reserve down > 0.10 on 9 rides

| ride | rule | arm end (tS, cause) | base end | bank toward the stick at the fall (deg) | bank toward the first turn | when |
|---|---|---|---|---|---|---|
| s1:w5:hisway:revR | sooner | 1.70 balance | 2.13 balance | +33.8 (in) | +33.8 | before release |
| s1:w5:hisway:right | sooner | 1.70 balance | 2.13 balance | +33.8 (in) | +33.8 | before release |
| s1:w9:hisway:left | sooner | 2.02 balance | 2.72 balance | +43.7 (in) | +43.7 | after release |
| s1:w9:hisway:rev | sooner | 2.02 balance | 3.02 balance | -43.7 (out) | +43.7 | after release |
| s2:w10:hisway:left | sooner | 2.02 balance | 2.27 balance | +47.2 (in) | +47.2 | after release |
| s2:w10:hisway:rev | sooner | 2.02 balance | 2.32 balance | -47.2 (out) | +47.2 | after release |
| s2:w15:hisway:revR | sooner | 1.97 balance | 7.72 balance | +32.2 (in) | +32.2 | before release |
| s2:w15:hisway:right | sooner | 1.97 balance | 7.93 balance | +32.2 (in) | +32.2 | before release |
| s3:w6:hisway:left | sooner | 1.55 balance | 2.27 balance | +43.0 (in) | +43.0 | before release |
| s3:w6:hisway:rev | sooner | 1.55 balance | 2.27 balance | +43.0 (in) | +43.0 | before release |
| s3:w6:hisway:revR | sooner | 1.97 balance | 2.53 balance | +40.0 (in) | +40.0 | before release |
| s3:w6:hisway:right | lasted -> falls | 1.97 balance | lasted | +40.0 (in) | +40.0 | before release |
| s3:w7:hisway:left | lasted -> falls | 1.48 balance | lasted | +18.3 (in) | +18.3 | before release |
| s3:w7:hisway:rev | sooner | 1.48 balance | 6.03 balance | +18.3 (in) | +18.3 | before release |
| s3:w7:hisway:revR | sooner | 1.50 balance | 5.97 balance | +23.6 (in) | +23.6 | before release |
| s3:w7:hisway:right | sooner | 1.50 balance | 5.70 balance | +23.6 (in) | +23.6 | before release |
| s3:w9:hisway:left | lasted -> falls | 1.58 balance | lasted | +29.8 (in) | +29.8 | before release |
| s3:w9:hisway:rev | lasted -> falls | 1.58 balance | lasted | +29.8 (in) | +29.8 | before release |
| s3:w9:hisway:revR | lasted -> falls | 1.57 balance | lasted | +29.1 (in) | +29.1 | before release |
| s3:w9:hisway:right | lasted -> falls | 1.57 balance | lasted | +29.1 (in) | +29.1 | before release |
| s3:w10:hisway:revR | sooner | 1.60 balance | 1.87 balance | +16.2 (in) | +16.2 | before release |
| s3:w10:hisway:right | sooner | 1.60 balance | 1.87 balance | +16.2 (in) | +16.2 | before release |
| s3:w13:hisway:left | sooner | 2.03 balance | 2.60 balance | +45.3 (in) | +45.3 | after release |
| s3:w13:hisway:rev | sooner | 2.03 balance | 6.48 balance | -45.3 (out) | +45.3 | after release |
