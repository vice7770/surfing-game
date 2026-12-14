## A0: the climb drives' first climbs

**The sample** [M]

| first climbs labelled | with a valid wave frame at the label (the sample) | stood 4 s from the label | fell within 4 s of the label | fell by 8 s after the stand | measured: stalled (vW < 6 within 4 s) | falls that are balance falls under 6 m/s (`stall`) | per drive (climb / climb1) |
|---|---|---|---|---|---|---|---|
| 42 | 42 | 2 | 40 | 42 | 21 | 18 | 21 / 21 |

**The time from full lock to tk** [M]: p50 2.20 s over 23 rides with a ledger (parts p50 0.30, 0.57, 1.28 s); tk reached on 23 of 42, p50 1.52 s after the label. The rider's delay (parts 1 + 2) p50 0.87 s (23 rides).

**The check (R2)** [C]: the replay with nothing changed against the measured rides

| measured \ replayed | arrived | stalled | neither |
|---|---|---|---|
| arrived | 0 | 0 | 0 |
| stalled | 2 | 19 | 0 |
| neither | 0 | 0 | 21 |

Called right: 40 of 42 (95 %; two thirds needed: met). On the 2 that stood 4 s: 2 of 2 (100 %; met).

**Measured** [M]: arrived 0 (at 8 m/s or more 0; vW there p50 —), stalled 21, neither 21.

The middle way's copy of `replay()` against `replay.py` on soft and strict (42 rides x 8 shifts x 2 fall rules x 2 ways): 0 differ.

**The replay table** [I] (arrived at 8 m/s or more, of the sample; own falls, and no fall as the upper bound)

| shift | soft: arrived / at 8+ | strict: arrived / at 8+ | middle: arrived / at 8+ | soft, no fall: at 8+ | strict, no fall: at 8+ | middle, no fall: at 8+ | soft v p50 | strict v p50 | middle v p50 |
|---|---|---|---|---|---|---|---|---|---|
| nothing changed | 2 / 0 | 2 / 0 | 2 / 0 | 1 | 1 | 1 | 6.32 | 6.32 | 6.32 |
| the ride's own delay (p50 0.87 s) | 16 / 12 | 12 / 2 | 12 / 2 | 30 | 8 | 9 | 9.49 | 6.80 | 6.81 |
| 0.2 s | 3 / 0 | 2 / 0 | 1 / 0 | 3 | 1 | 1 | 6.68 | 6.26 | 6.64 |
| 0.4 s | 11 / 2 | 3 / 0 | 7 / 0 | 11 | 1 | 3 | 6.92 | 6.32 | 6.67 |
| 0.6 s | 16 / 11 | 4 / 0 | 10 / 0 | 25 | 3 | 4 | 8.60 | 6.66 | 6.49 |
| 0.8 s | 17 / 15 | 11 / 2 | 12 / 2 | 31 | 8 | 9 | 9.08 | 6.64 | 6.56 |
| 1.0 s | 20 / 17 | 15 / 4 | 15 / 4 | 33 | 9 | 10 | 9.53 | 7.23 | 7.23 |
| 1.2 s | 21 / 20 | 18 / 7 | 18 / 7 | 32 | 11 | 11 | 10.00 | 7.92 | 7.92 |

**Amendment A.1: the same among the 2 rides that stood 4 s from the label** [I] (arrived / at 8 m/s or more; the rest of each count above is rides that fell within 4 s of the label)

| shift | soft | strict | middle | soft, no fall | strict, no fall | middle, no fall |
|---|---|---|---|---|---|---|
| nothing changed | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| the ride's own delay (p50 0.87 s) | 1 / 1 | 1 / 0 | 1 / 0 | 1 / 1 | 1 / 0 | 1 / 0 |
| 0.2 s | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| 0.4 s | 1 / 0 | 0 / 0 | 0 / 0 | 1 / 0 | 0 / 0 | 0 / 0 |
| 0.6 s | 1 / 0 | 0 / 0 | 0 / 0 | 1 / 0 | 0 / 0 | 0 / 0 |
| 0.8 s | 1 / 1 | 1 / 0 | 1 / 0 | 1 / 1 | 1 / 0 | 1 / 0 |
| 1.0 s | 1 / 1 | 1 / 0 | 1 / 0 | 1 / 1 | 1 / 0 | 1 / 0 |
| 1.2 s | 2 / 1 | 1 / 0 | 1 / 0 | 2 / 1 | 1 / 0 | 1 / 0 |

