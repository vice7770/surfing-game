seeds [1, 2, 3, 4, 5]; roll ledger sign -1

| arm, scripts | first up turns | fall (in it or within 0.5 s) | late falls 0.5-1.0 s (counted held) | at >= 11 m/s: turns, falls | lag at a lean of 30-45 deg p50: falls / holds / all | lean rate 0.1-0.5 s p50, deg/s: 11-12 m/s / >= 11 / all | peak lean p50: falls / holds | falls by the bank at the end (in / out / level) | causes | arm acting: share of the turn p50, latches |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A0 | 42 | 20 | 2 | 16, 15 | 10.8 / 7.3 / 8.0 | 54 / 54 / 34 | 56.7 / 39.8 | in 20 | balance 20 | -, - |
| A0, sline | 21 | 11 | 1 | 8, 8 | 10.8 / 7.0 / 7.8 | 57 / 57 / 34 | 59.0 / 40.8 | in 11 | balance 11 | -, - |
| A0, sline1 | 21 | 9 | 1 | 8, 7 | 11.0 / 7.5 / 8.3 | 48 / 48 / 35 | 56.3 / 36.1 | in 9 | balance 9 | -, - |
| F11 | 42 | 10 | 3 | 16, 8 | 10.8 / 9.0 / 9.6 | 32 / 32 / 25 | 54.9 / 31.0 | in 10 | balance 10 | -, - |
| F11, sline | 21 | 7 | 1 | 8, 6 | 10.8 / 8.6 / 9.7 | 28 / 28 / 20 | 54.0 / 33.7 | in 7 | balance 7 | -, - |
| F11, sline1 | 21 | 3 | 2 | 8, 2 | 10.7 / 9.2 / 9.5 | 35 / 35 / 28 | 55.8 / 30.4 | in 3 | balance 3 | -, - |
| F13 | 42 | 3 | 2 | 16, 2 | - / 5.1 / 5.1 | 13 / 13 / 13 | 27.8 / 27.3 | in 3 | balance 3 | -, - |
| F13, sline | 21 | 3 | 1 | 8, 2 | - / 5.7 / 5.7 | -3 / -3 / 4 | 27.8 / 27.4 | in 3 | balance 3 | -, - |
| F13, sline1 | 21 | 0 | 1 | 8, 0 | - / 4.7 / 4.7 | 16 / 16 / 16 | - / 25.9 |  |  | -, - |

Bins of 1 m/s at the first step: n, falls, the lean rate p50 (deg/s)
- A0: 9-10: 7, 0, 21; 10-11: 19, 5, 26; 11-12: 16, 15, 54
- F11: 9-10: 7, 0, 12; 10-11: 19, 2, 14; 11-12: 16, 8, 32
- F13: 9-10: 7, 0, 12; 10-11: 19, 1, 14; 11-12: 16, 2, 13

Paired with A0 (same script, seed and wave; both reach the first up turn)
- F11: 42 paired (0 with every sample equal); hold -> fall 0 (); fall -> hold 10 (sline s2 w12, sline s2 w15, sline s4 w3, sline s4 w8, sline1 s1 w5, sline1 s1 w9, sline1 s3 w10, sline1 s3 w13, sline1 s4 w3, sline1 s4 w11); reached by A0 only 0, by F11 only 0
- F13: 42 paired (0 with every sample equal); hold -> fall 0 (); fall -> hold 17 (sline s1 w5, sline s1 w9, sline s2 w12, sline s2 w15, sline s3 w3, sline s3 w13, sline s4 w3, sline s4 w8, sline1 s1 w5, sline1 s1 w9, sline1 s2 w10, sline1 s3 w3, sline1 s3 w7, sline1 s3 w10, sline1 s3 w13, sline1 s4 w3, sline1 s4 w11); reached by A0 only 0, by F13 only 0

Every first up turn (arm, script, seed, wave): end, fall time after the turn's end (s), cause, the side, v at the press, lean rate, peak lean
- A0 sline s1 w5: fall, 0.02, balance, in, 11.44, 57, 56.8
- A0 sline s1 w6: held, 1.03, balance, in, 10.17, 13, 46.1
- A0 sline s1 w9: fall, 0.02, balance, in, 11.43, 73, 60.6
- A0 sline s1 w11: held, 3.03, balance, in, 9.64, 21, 35.4
- A0 sline s2 w5: held, 2.52, balance, out, 10.38, 29, 40.3
- A0 sline s2 w6: held, 3.18, balance, in, 10.29, 13, 42.6
- A0 sline s2 w10: fall, 0.02, balance, in, 11.61, 66, 59.0
- A0 sline s2 w12: fall, 0.02, balance, in, 11.37, 48, 52.6
- A0 sline s2 w15: fall, 0.02, balance, in, 10.13, -49, 70.0
- A0 sline s2 w16: held, 2.17, balance, in, 9.95, 36, 39.3
- A0 sline s3 w3: fall, 0.02, balance, in, 11.53, 57, 51.9
- A0 sline s3 w6: held, 2.23, balance, out, 9.66, -13, 46.1
- A0 sline s3 w7: held, 0.60, balance, in, 10.65, -4, 58.6
- A0 sline s3 w10: fall, 0.02, balance, in, 11.09, 43, 36.8
- A0 sline s3 w13: fall, 0.02, balance, in, 11.39, 61, 59.4
- A0 sline s4 w3: fall, 0.02, balance, in, 11.13, 41, 59.4
- A0 sline s4 w8: fall, 0.22, balance, in, 10.85, 28, 70.0
- A0 sline s4 w11: fall, 0.02, balance, in, 10.72, 127, 40.4
- A0 sline s5 w9: held, 1.70, balance, out, 9.60, 14, 41.3
- A0 sline s5 w14: held, 3.28, balance, in, 10.26, 12, 38.1
- A0 sline s5 w15: held, 2.20, balance, in, 10.39, 34, 36.7
- A0 sline1 s1 w5: fall, 0.02, balance, in, 11.30, 42, 47.9
- A0 sline1 s1 w6: held, 1.42, balance, in, 10.28, 34, 45.2
- A0 sline1 s1 w9: fall, 0.02, balance, in, 11.22, 43, 53.7
- A0 sline1 s1 w11: held, 3.40, balance, in, 9.44, 35, 31.2
- A0 sline1 s2 w5: held, 3.23, lost board, out, 10.33, 35, 30.0
- A0 sline1 s2 w6: held, 2.97, balance, out, 10.33, 37, 43.0
- A0 sline1 s2 w10: fall, 0.02, balance, in, 11.43, 56, 56.3
- A0 sline1 s2 w12: held, 0.52, balance, in, 11.61, 38, 49.4
- A0 sline1 s2 w15: held, 2.10, balance, out, 10.35, -2, 35.7
- A0 sline1 s2 w16: held, 2.20, balance, out, 10.00, 34, 35.5
- A0 sline1 s3 w3: fall, 0.02, balance, in, 11.63, 59, 55.6
- A0 sline1 s3 w7: fall, 0.02, balance, in, 10.94, 17, 70.0
- A0 sline1 s3 w10: fall, 0.02, balance, in, 11.21, 15, 32.1
- A0 sline1 s3 w13: fall, 0.02, balance, in, 11.21, 56, 56.7
- A0 sline1 s4 w1: held, 2.73, balance, in, 10.26, 10, 40.9
- A0 sline1 s4 w3: fall, 0.02, balance, in, 11.20, 52, 60.8
- A0 sline1 s4 w8: held, 2.32, lost board, in, 10.78, 6, 50.2
- A0 sline1 s4 w11: fall, 0.02, balance, in, 10.84, 47, 60.6
- A0 sline1 s5 w9: held, 1.75, balance, out, 9.56, 12, 34.7
- A0 sline1 s5 w14: held, 3.38, balance, in, 10.31, 26, 36.5
- A0 sline1 s5 w15: held, 2.90, balance, in, 10.71, 30, 31.6
- F11 sline s1 w5: fall, 0.02, balance, in, 11.40, 30, 54.0
- F11 sline s1 w6: held, 2.15, balance, in, 10.17, 3, 30.3
- F11 sline s1 w9: fall, 0.02, balance, in, 11.43, 28, 52.4
- F11 sline s1 w11: held, 3.18, balance, in, 9.65, 12, 27.3
- F11 sline s2 w5: held, 2.07, balance, in, 10.39, 18, 26.2
- F11 sline s2 w6: held, 3.45, balance, in, 10.25, 6, 27.1
- F11 sline s2 w10: fall, 0.02, balance, in, 11.69, 26, 58.0
- F11 sline s2 w12: held, 2.67, balance, in, 11.37, 34, 44.2
- F11 sline s2 w15: held, 0.65, balance, in, 10.31, 21, 35.7
- F11 sline s2 w16: held, 2.35, balance, in, 9.95, 26, 33.1
- F11 sline s3 w3: fall, 0.02, balance, in, 11.50, 35, 59.4
- F11 sline s3 w6: held, 2.17, balance, in, 9.65, 7, 38.4
- F11 sline s3 w7: held, 2.33, balance, in, 10.90, -40, 37.8
- F11 sline s3 w10: fall, 0.02, balance, in, 11.09, 28, 22.9
- F11 sline s3 w13: fall, 0.30, balance, in, 11.39, 23, 64.9
- F11 sline s4 w3: held, 1.70, balance, in, 11.13, 19, 43.8
- F11 sline s4 w8: held, 1.93, balance, in, 10.85, 3, 39.5
- F11 sline s4 w11: fall, 0.02, balance, in, 10.58, -, 24.4
- F11 sline s5 w9: held, 1.70, balance, out, 9.58, 7, 34.2
- F11 sline s5 w14: held, 3.62, balance, in, 10.23, -0, 27.4
- F11 sline s5 w15: held, 1.87, balance, in, 10.40, 25, 24.3
- F11 sline1 s1 w5: held, 0.72, balance, in, 11.30, 38, 41.6
- F11 sline1 s1 w6: held, 1.72, balance, in, 10.28, 26, 28.5
- F11 sline1 s1 w9: held, 2.80, balance, in, 11.22, 35, 40.0
- F11 sline1 s1 w11: held, 3.35, balance, in, 9.44, 28, 23.7
- F11 sline1 s2 w5: held, 2.62, balance, out, 10.33, 28, 23.5
- F11 sline1 s2 w6: held, 3.55, balance, in, 10.34, 28, 27.4
- F11 sline1 s2 w10: fall, 0.02, balance, in, 11.36, 37, 50.0
- F11 sline1 s2 w12: held, 3.33, balance, in, 11.61, 30, 29.3
- F11 sline1 s2 w15: held, 0.68, balance, in, 10.47, 11, 31.7
- F11 sline1 s2 w16: held, 2.02, balance, in, 10.00, 27, 31.3
- F11 sline1 s3 w3: fall, 0.02, balance, in, 11.62, 34, 56.2
- F11 sline1 s3 w7: fall, 0.40, balance, in, 10.92, 15, 55.8
- F11 sline1 s3 w10: held, 3.42, balance, in, 11.21, 15, 30.1
- F11 sline1 s3 w13: held, 1.78, balance, in, 11.22, 38, 51.0
- F11 sline1 s4 w1: held, 4.13, balance, in, 10.23, -5, 30.1
- F11 sline1 s4 w3: held, 2.68, balance, out, 11.20, 35, 39.7
- F11 sline1 s4 w8: held, 1.40, balance, in, 10.75, -17, 38.8
- F11 sline1 s4 w11: held, 3.70, balance, in, 10.81, 29, 38.1
- F11 sline1 s5 w9: held, 3.00, balance, in, 9.55, 8, 30.7
- F11 sline1 s5 w14: held, 2.80, balance, out, 10.30, 14, 25.4
- F11 sline1 s5 w15: held, 2.98, balance, out, 10.71, 24, 23.0
- F13 sline s1 w5: held, 2.95, balance, in, 11.41, -2, 21.6
- F13 sline s1 w6: held, 2.15, balance, in, 10.17, 3, 30.3
- F13 sline s1 w9: held, 2.58, balance, in, 11.45, -0, 26.4
- F13 sline s1 w11: held, 3.18, balance, in, 9.65, 12, 27.3
- F13 sline s2 w5: held, 2.07, balance, in, 10.39, 18, 26.2
- F13 sline s2 w6: held, 3.45, balance, in, 10.25, 6, 27.1
- F13 sline s2 w10: fall, 0.37, balance, in, 11.74, -5, 27.8
- F13 sline s2 w12: held, 3.93, balance, in, 11.38, 19, 20.4
- F13 sline s2 w15: held, 0.65, balance, in, 10.31, 21, 35.7
- F13 sline s2 w16: held, 2.35, balance, in, 9.95, 26, 33.1
- F13 sline s3 w3: held, 2.57, balance, in, 11.51, -6, 27.5
- F13 sline s3 w6: held, 2.17, balance, in, 9.65, 7, 38.4
- F13 sline s3 w7: held, 2.33, balance, in, 10.90, -40, 37.8
- F13 sline s3 w10: fall, 0.02, balance, in, 11.09, 19, 29.2
- F13 sline s3 w13: held, 1.68, balance, in, 11.41, -5, 28.6
- F13 sline s4 w3: held, 2.47, balance, in, 11.13, -4, 26.8
- F13 sline s4 w8: held, 1.92, balance, in, 10.85, -5, 34.8
- F13 sline s4 w11: fall, 0.02, balance, in, 10.58, -, 24.4
- F13 sline s5 w9: held, 1.70, balance, out, 9.58, 7, 34.2
- F13 sline s5 w14: held, 3.62, balance, in, 10.23, -0, 27.4
- F13 sline s5 w15: held, 1.87, balance, in, 10.40, 25, 24.2
- F13 sline1 s1 w5: held, 2.03, impact, in, 11.30, 27, 20.3
- F13 sline1 s1 w6: held, 1.72, balance, in, 10.28, 26, 28.5
- F13 sline1 s1 w9: held, 2.63, balance, in, 11.22, 34, 23.6
- F13 sline1 s1 w11: held, 3.35, balance, in, 9.44, 28, 23.7
- F13 sline1 s2 w5: held, 2.62, balance, out, 10.33, 28, 23.5
- F13 sline1 s2 w6: held, 3.55, balance, in, 10.34, 28, 27.4
- F13 sline1 s2 w10: held, 2.63, balance, in, 11.37, 14, 21.2
- F13 sline1 s2 w12: held, 3.30, balance, in, 11.61, 18, 21.9
- F13 sline1 s2 w15: held, 0.68, balance, in, 10.47, 11, 31.7
- F13 sline1 s2 w16: held, 2.02, balance, in, 10.00, 27, 31.3
- F13 sline1 s3 w3: held, 2.28, balance, in, 11.63, 7, 20.6
- F13 sline1 s3 w7: held, 1.07, balance, in, 10.92, 16, 42.4
- F13 sline1 s3 w10: held, 3.37, balance, in, 11.21, 15, 26.5
- F13 sline1 s3 w13: held, 1.42, balance, in, 11.22, 11, 22.9
- F13 sline1 s4 w1: held, 4.13, balance, in, 10.23, -5, 30.1
- F13 sline1 s4 w3: held, 2.60, balance, out, 11.20, 16, 25.9
- F13 sline1 s4 w8: held, 1.13, balance, in, 10.75, -19, 42.4
- F13 sline1 s4 w11: held, 2.03, balance, in, 10.81, 13, 28.8
- F13 sline1 s5 w9: held, 3.00, balance, in, 9.55, 8, 30.7
- F13 sline1 s5 w14: held, 2.80, balance, out, 10.30, 14, 25.4
- F13 sline1 s5 w15: held, 3.00, balance, out, 10.71, 24, 23.0
