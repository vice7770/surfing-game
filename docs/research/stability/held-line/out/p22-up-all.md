seeds [1, 2, 3, 4, 5]; roll ledger sign -1

| arm, scripts | first up turns | fall (in it or within 0.5 s) | late falls 0.5-1.0 s (counted held) | at >= 11 m/s: turns, falls | lag at a lean of 30-45 deg p50: falls / holds / all | lean rate 0.1-0.5 s p50, deg/s: 11-12 m/s / >= 11 / all | peak lean p50: falls / holds | falls by the bank at the end (in / out / level) | causes | arm acting: share of the turn p50, latches |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A0 | 42 | 20 | 2 | 16, 15 | 10.8 / 7.3 / 8.0 | 54 / 54 / 34 | 56.7 / 39.8 | in 20 | balance 20 | -, - |
| A0, sline | 21 | 11 | 1 | 8, 8 | 10.8 / 7.0 / 7.8 | 57 / 57 / 34 | 59.0 / 40.8 | in 11 | balance 11 | -, - |
| A0, sline1 | 21 | 9 | 1 | 8, 7 | 11.0 / 7.5 / 8.3 | 48 / 48 / 35 | 56.3 / 36.1 | in 9 | balance 9 | -, - |
| P1 | 42 | 13 | 2 | 17, 12 | 10.8 / 8.4 / 9.6 | 37 / 37 / 29 | 54.5 / 30.4 | in 13 | balance 13 | -, - |
| P1, sline | 21 | 9 | 0 | 9, 8 | 10.5 / 7.9 / 9.5 | 37 / 37 / 25 | 51.0 / 29.5 | in 9 | balance 9 | -, - |
| P1, sline1 | 21 | 4 | 2 | 8, 4 | 11.0 / 8.5 / 9.9 | 39 / 39 / 32 | 56.3 / 31.6 | in 4 | balance 4 | -, - |
| P2 | 42 | 12 | 0 | 17, 11 | 10.6 / 7.3 / 9.1 | 38 / 38 / 29 | 54.8 / 32.1 | in 12 | balance 12 | -, - |
| P2, sline | 20 | 8 | 0 | 8, 7 | 10.3 / 6.8 / 8.6 | 36 / 36 / 24 | 50.8 / 34.0 | in 8 | balance 8 | -, - |
| P2, sline1 | 22 | 4 | 0 | 9, 4 | 11.0 / 8.5 / 9.5 | 39 / 39 / 31 | 60.2 / 31.0 | in 4 | balance 4 | -, - |

Bins of 1 m/s at the first step: n, falls, the lean rate p50 (deg/s)
- A0: 9-10: 7, 0, 21; 10-11: 19, 5, 26; 11-12: 16, 15, 54
- P1: 9-10: 7, 0, 15; 10-11: 18, 1, 13; 11-12: 17, 12, 37
- P2: 9-10: 8, 0, 24; 10-11: 17, 1, 20; 11-12: 17, 11, 38

Paired with A0 (same script, seed and wave; both reach the first up turn)
- P1: 42 paired (0 with every sample equal); hold -> fall 1 (sline s3 w7); fall -> hold 8 (sline s2 w15, sline s4 w3, sline s4 w8, sline1 s1 w9, sline1 s3 w7, sline1 s3 w10, sline1 s4 w3, sline1 s4 w11); reached by A0 only 0, by P1 only 0
- P2: 41 paired (0 with every sample equal); hold -> fall 0 (); fall -> hold 8 (sline s2 w15, sline s4 w3, sline s4 w8, sline1 s1 w9, sline1 s3 w7, sline1 s3 w10, sline1 s4 w3, sline1 s4 w11); reached by A0 only 1, by P2 only 1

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
- P1 sline s1 w5: fall, 0.02, balance, in, 11.42, 37, 51.0
- P1 sline s1 w6: held, 2.28, balance, in, 10.23, 9, 31.8
- P1 sline s1 w9: fall, 0.02, balance, in, 11.43, 41, 55.2
- P1 sline s1 w11: held, 3.25, balance, in, 9.64, 15, 27.9
- P1 sline s2 w5: held, 2.32, balance, in, 10.38, 23, 29.0
- P1 sline s2 w6: held, 3.33, balance, in, 10.25, 7, 30.0
- P1 sline s2 w10: fall, 0.02, balance, in, 11.66, 28, 48.1
- P1 sline s2 w12: fall, 0.13, balance, in, 11.37, 42, 54.6
- P1 sline s2 w15: held, 1.33, balance, out, 10.31, 13, 26.5
- P1 sline s2 w16: held, 2.23, balance, in, 9.95, 31, 32.9
- P1 sline s3 w3: fall, 0.02, balance, in, 11.51, 40, 48.1
- P1 sline s3 w6: held, 1.92, balance, in, 9.67, -8, 32.1
- P1 sline s3 w7: fall, 0.02, balance, in, 11.16, 10, 63.9
- P1 sline s3 w10: fall, 0.02, balance, in, 11.09, 37, 21.8
- P1 sline s3 w13: fall, 0.02, balance, in, 11.38, 32, 54.8
- P1 sline s4 w3: held, -, None, None, 11.14, 26, 52.4
- P1 sline s4 w8: held, 4.38, balance, out, 10.84, 11, 39.4
- P1 sline s4 w11: fall, 0.02, balance, in, 10.66, -, 33.7
- P1 sline s5 w9: held, 2.27, balance, out, 9.59, 6, 27.9
- P1 sline s5 w14: held, 3.55, balance, in, 10.25, 1, 26.2
- P1 sline s5 w15: held, 3.22, balance, out, 10.40, 29, 27.7
- P1 sline1 s1 w5: fall, 0.12, balance, in, 11.31, 43, 47.9
- P1 sline1 s1 w6: held, 1.92, balance, in, 10.28, 30, 32.0
- P1 sline1 s1 w9: held, 0.83, balance, in, 11.22, 40, 47.9
- P1 sline1 s1 w11: held, 3.45, balance, in, 9.44, 32, 25.7
- P1 sline1 s2 w5: held, 2.60, balance, in, 10.33, 33, 25.5
- P1 sline1 s2 w6: held, 3.47, balance, in, 10.33, 33, 29.7
- P1 sline1 s2 w10: fall, 0.02, balance, in, 11.37, 42, 54.5
- P1 sline1 s2 w12: held, 3.33, balance, in, 11.61, 32, 35.0
- P1 sline1 s2 w15: held, 1.35, balance, out, 10.48, -0, 25.5
- P1 sline1 s2 w16: held, 2.02, balance, in, 10.00, 32, 30.4
- P1 sline1 s3 w3: fall, 0.02, balance, in, 11.63, 40, 58.1
- P1 sline1 s3 w7: held, 0.65, balance, in, 10.93, 10, 59.4
- P1 sline1 s3 w10: held, 3.30, balance, in, 11.21, 16, 38.7
- P1 sline1 s3 w13: fall, 0.02, balance, in, 11.22, 39, 62.5
- P1 sline1 s4 w1: held, 4.35, balance, in, 10.26, -1, 31.6
- P1 sline1 s4 w3: held, 1.17, balance, in, 11.20, 36, 53.9
- P1 sline1 s4 w8: held, 2.82, balance, in, 10.77, -11, 35.4
- P1 sline1 s4 w11: held, 2.52, balance, in, 10.83, 32, 47.7
- P1 sline1 s5 w9: held, 3.02, balance, in, 9.54, 8, 28.3
- P1 sline1 s5 w14: held, 3.33, balance, in, 10.30, 20, 27.4
- P1 sline1 s5 w15: held, 2.82, balance, in, 10.71, 28, 25.8
- P2 sline s1 w5: fall, 0.02, balance, in, 11.42, 40, 48.1
- P2 sline s1 w6: held, 1.75, balance, in, 10.25, 10, 35.5
- P2 sline s1 w9: fall, 0.02, balance, in, 11.44, 39, 56.0
- P2 sline s1 w11: held, 3.20, balance, in, 9.61, 17, 28.5
- P2 sline s2 w5: held, 2.40, balance, in, 10.38, 22, 29.3
- P2 sline s2 w6: held, 3.43, balance, in, 10.25, 8, 31.5
- P2 sline s2 w10: fall, 0.08, balance, in, 11.73, -14, 59.0
- P2 sline s2 w12: fall, 0.13, balance, in, 11.38, 39, 56.0
- P2 sline s2 w15: held, 1.95, balance, in, 9.78, 36, 33.4
- P2 sline s2 w16: held, 2.33, balance, in, 9.95, 30, 34.5
- P2 sline s3 w3: fall, 0.02, balance, in, 11.48, 38, 47.5
- P2 sline s3 w6: held, 2.90, balance, in, 9.69, -10, 50.0
- P2 sline s3 w10: fall, 0.02, balance, in, 11.09, 34, 26.1
- P2 sline s3 w13: fall, 0.02, balance, in, 11.45, 29, 53.6
- P2 sline s4 w3: held, 2.05, balance, out, 11.18, 24, 50.8
- P2 sline s4 w8: held, 3.57, balance, in, 10.87, 7, 36.6
- P2 sline s4 w11: fall, 0.02, balance, in, 10.62, -, 26.2
- P2 sline s5 w9: held, 1.75, balance, out, 9.61, 8, 34.9
- P2 sline s5 w14: held, 3.58, balance, in, 10.38, 2, 30.0
- P2 sline s5 w15: held, 3.47, balance, in, 10.39, 27, 28.5
- P2 sline1 s1 w5: fall, 0.13, balance, in, 11.31, 41, 47.6
- P2 sline1 s1 w6: held, 2.02, balance, in, 10.28, 32, 32.7
- P2 sline1 s1 w9: held, 1.07, balance, in, 11.21, 35, 45.7
- P2 sline1 s1 w11: held, 3.43, balance, in, 9.44, 33, 26.0
- P2 sline1 s2 w5: held, 3.83, balance, in, 10.33, 31, 25.7
- P2 sline1 s2 w6: held, 3.45, balance, in, 10.33, 32, 30.1
- P2 sline1 s2 w10: fall, 0.02, balance, in, 11.44, 40, 59.7
- P2 sline1 s2 w12: held, 3.30, balance, in, 11.61, 33, 34.4
- P2 sline1 s2 w15: held, 1.67, balance, out, 10.40, 13, 29.1
- P2 sline1 s2 w16: held, 2.10, balance, in, 10.00, 31, 31.1
- P2 sline1 s3 w3: fall, 0.02, balance, in, 11.63, 40, 60.8
- P2 sline1 s3 w7: held, 1.80, balance, in, 11.30, -50, 33.7
- P2 sline1 s3 w9: held, -, None, None, 10.10, 21, 3.7
- P2 sline1 s3 w10: held, 3.30, balance, in, 11.21, 15, 34.3
- P2 sline1 s3 w13: fall, 0.32, balance, in, 11.22, 42, 63.2
- P2 sline1 s4 w1: held, 3.92, balance, in, 10.32, 4, 30.9
- P2 sline1 s4 w3: held, 1.63, balance, in, 11.20, 39, 50.1
- P2 sline1 s4 w8: held, 2.28, balance, in, 10.80, -25, 36.4
- P2 sline1 s4 w11: held, 2.28, balance, out, 10.82, 33, 47.9
- P2 sline1 s5 w9: held, 3.00, balance, in, 9.54, 11, 31.0
- P2 sline1 s5 w14: held, 3.33, balance, in, 10.30, 20, 28.0
- P2 sline1 s5 w15: held, 2.92, balance, out, 10.71, 28, 25.9
