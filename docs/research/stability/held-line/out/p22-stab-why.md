# 3.9q phase 22: the stability report on against off, ride by ride (`tools/p22stabwhy.py`)

227 rides in both; only on 0, only off 0. Rides whose fall, fall time, cause or lowest reserve moved: 86.

| group | rides | moved | regressions |
|---|---|---|---|
| big | 162 | 70 | 10 |
| med | 39 | 9 | 2 |
| tw-catch | 13 | 0 | 0 |
| tw-ride | 13 | 7 | 0 |

## Regressions (12)

| ride | off: fell at (cause) | on | lowest off | lowest on | on: vW 0.25 s before the fall or end | on: most vW standing | on: standing steps at vW >= 8.5 | first step that differs | rule |
|---|---|---|---|---|---|---|---|---|---|
| big:s1:w6:compress:left | lasted | 4.87 (balance) | 0.049 | 0.028 | 4.52 | 10.53 | 111/292 | tS 0.93 at vW 8.72 | lasted, now falls |
| big:s1:w6:crouch:left | lasted | 4.90 (balance) | 0.067 | 0.000 | 3.17 | 10.57 | 112/294 | tS 1.05 at vW 8.71 | lasted, now falls |
| big:s1:w6:snap:left | 4.70 (balance) | 3.82 (balance) | 0.000 | 0.019 | 4.77 | 10.71 | 117/229 | tS 0.85 at vW 8.67 | balance fall 0.25 s or more sooner |
| big:s1:w9:none:left | lasted | 3.87 (balance) | 0.000 | 0.000 | 5.89 | 11.67 | 132/232 | tS 0.63 at vW 8.72 | lasted, now falls |
| big:s1:w9:snap:right | 3.65 (balance) | 3.27 (balance) | 0.000 | 0.000 | 2.52 | 12.00 | 128/196 | tS 0.55 at vW 8.76 | balance fall 0.25 s or more sooner |
| big:s2:w10:compress:left | 3.77 (balance) | 2.72 (balance) | 0.000 | 0.030 | 10.51 | 11.86 | 100/163 | tS 1.02 at vW 8.57 | balance fall 0.25 s or more sooner |
| big:s2:w6:snap:left | 4.43 (balance) | 4.18 (balance) | 0.006 | 0.047 | 3.81 | 10.82 | 140/251 | tS 0.80 at vW 8.74 | balance fall 0.25 s or more sooner |
| big:s3:w7:compress:right | lasted | 2.07 (balance) | 0.264 | 0.057 | 9.50 | 10.43 | 39/124 | tS 1.45 at vW 8.64 | lasted, now falls; lowest reserve down by more than 0.10 |
| big:s3:w7:snap:right | 4.35 (balance) | 3.08 (balance) | 0.000 | 0.003 | 7.69 | 10.95 | 87/185 | tS 1.52 at vW 8.61 | balance fall 0.25 s or more sooner |
| big:s3:w9:snap:right | 4.32 (balance) | 3.62 (balance) | 0.021 | 0.000 | 5.62 | 9.09 | 86/217 | tS 1.45 at vW 8.61 | balance fall 0.25 s or more sooner |
| med:s2:w11:hisway | 4.78 (balance) | 4.52 (balance) | 0.000 | 0.000 | 2.30 | 9.00 | 38/271 | tS 0.72 at vW 8.63 | balance fall 0.25 s or more sooner |
| med:s2:w11:none:right | 4.02 (balance) | 3.65 (balance) | 0.000 | 0.000 | 2.85 | 9.40 | 39/219 | tS 0.82 at vW 8.71 | balance fall 0.25 s or more sooner |

## Improvements (26)

| ride | off: fell at (cause) | on | lowest off | lowest on | on: vW 0.25 s before the fall or end | on: most vW standing | on: standing steps at vW >= 8.5 | first step that differs | rule |
|---|---|---|---|---|---|---|---|---|---|
| big:s1:w11:none:left | 4.87 (balance) | lasted | 0.000 | 0.000 | 3.17 | 10.39 | 103/301 | tS 0.75 at vW 8.75 | fall gone |
| big:s1:w11:none:right | 4.85 (balance) | lasted | 0.000 | 0.000 | 2.66 | 10.41 | 106/301 | tS 0.75 at vW 8.75 | fall gone |
| big:s1:w11:snap:right | 3.68 (balance) | 4.07 (balance) | 0.061 | 0.016 | 4.36 | 10.38 | 113/244 | tS 0.70 at vW 8.69 | fall 0.25 s or more later |
| big:s1:w5:compress:left | 2.25 (balance) | lasted | 0.025 | 0.288 | 5.90 | 12.22 | 172/302 | tS 0.63 at vW 8.70 | fall gone; lowest reserve up by more than 0.10 |
| big:s1:w5:compress:right | 2.23 (balance) | lasted | 0.163 | 0.236 | 6.38 | 12.23 | 187/302 | tS 0.63 at vW 8.70 | fall gone |
| big:s1:w5:crouch:left | 2.15 (balance) | lasted | 0.074 | 0.074 | 4.81 | 12.19 | 165/302 | tS 0.57 at vW 8.98 | fall gone |
| big:s1:w5:crouch:right | 2.13 (balance) | lasted | 0.074 | 0.074 | 5.00 | 12.17 | 172/302 | tS 0.57 at vW 8.98 | fall gone |
| big:s1:w5:none:left | 2.25 (balance) | 2.80 (balance) | 0.111 | 0.107 | 11.23 | 12.44 | 127/168 | tS 0.67 at vW 8.78 | fall 0.25 s or more later |
| big:s1:w5:snap:left | 2.08 (balance) | 4.67 (balance) | 0.116 | 0.041 | 3.54 | 12.41 | 161/280 | tS 0.57 at vW 8.64 | fall 0.25 s or more later |
| big:s1:w5:snap:right | 2.23 (balance) | 5.02 (balance) | 0.026 | 0.000 | 4.67 | 12.39 | 191/301 | tS 0.57 at vW 8.64 | fall 0.25 s or more later |
| big:s1:w6:none:left | 4.78 (balance) | lasted | 0.000 | 0.135 | 3.81 | 10.73 | 109/302 | tS 0.93 at vW 8.76 | fall gone; lowest reserve up by more than 0.10 |
| big:s1:w6:snap:right | 3.30 (balance) | 3.45 (balance) | 0.000 | 0.113 | 5.28 | 10.58 | 106/207 | tS 0.85 at vW 8.67 | lowest reserve up by more than 0.10 |
| big:s1:w9:none:right | 2.30 (balance) | 4.77 (balance) | 0.000 | 0.000 | 3.65 | 11.66 | 118/286 | tS 0.63 at vW 8.72 | fall 0.25 s or more later |
| big:s2:w10:compress:right | 2.70 (balance) | lasted | 0.050 | 0.203 | 6.39 | 12.01 | 160/301 | tS 1.02 at vW 8.57 | fall gone; lowest reserve up by more than 0.10 |
| big:s2:w10:crouch:left | 3.70 (balance) | lasted | 0.000 | 0.000 | 6.00 | 11.73 | 168/301 | tS 0.62 at vW 8.62 | fall gone |
| big:s2:w15:snap:left | 2.87 (balance) | 3.50 (balance) | 0.011 | 0.000 | 7.95 | 10.60 | 118/210 | tS 1.27 at vW 8.66 | fall 0.25 s or more later |
| big:s2:w15:snap:right | 3.60 (balance) | 4.23 (balance) | 0.018 | 0.000 | 7.58 | 10.39 | 159/254 | tS 1.28 at vW 8.67 | fall 0.25 s or more later |
| big:s2:w6:none:left | lasted | lasted | 0.000 | 0.275 | 3.76 | 10.79 | 130/302 | tS 0.83 at vW 8.74 | lowest reserve up by more than 0.10 |
| big:s3:w13:compress:right | 4.57 (balance) | lasted | 0.000 | 0.286 | 6.38 | 11.88 | 171/301 | tS 1.07 at vW 8.76 | fall gone; lowest reserve up by more than 0.10 |
| big:s3:w13:none:left | 2.95 (balance) | lasted | 0.062 | 0.154 | 6.91 | 11.74 | 179/301 | tS 1.08 at vW 8.68 | fall gone |
| big:s3:w13:none:right | 2.92 (balance) | lasted | 0.027 | 0.171 | 6.46 | 11.74 | 161/301 | tS 1.08 at vW 8.68 | fall gone; lowest reserve up by more than 0.10 |
| big:s3:w13:snap:right | 4.30 (balance) | lasted | 0.055 | 0.270 | 5.59 | 11.75 | 177/301 | tS 0.93 at vW 8.66 | fall gone; lowest reserve up by more than 0.10 |
| tw-ride:compress:right | 4.82 (balance) | lasted | 0.025 | 0.021 | 2.10 | 8.75 | 21/301 | tS 1.73 at vW 8.59 | fall gone |
| tw-ride:compress:straight | 2.57 (balance) | 4.53 (balance) | 0.117 | 0.025 | 2.63 | 8.81 | 27/272 | tS 1.50 at vW 8.59 | fall 0.25 s or more later |
| tw-ride:hisway | 2.57 (balance) | 4.53 (balance) | 0.117 | 0.025 | 2.63 | 8.81 | 27/272 | tS 1.50 at vW 8.59 | fall 0.25 s or more later |
| tw-ride:none:straight | 2.57 (balance) | 2.75 (balance) | 0.000 | 0.108 | 8.78 | 9.34 | 64/165 | tS 1.53 at vW 8.60 | lowest reserve up by more than 0.10 |
