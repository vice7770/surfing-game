## on: the climb drives' first climbs

**The sample** [M]

| first climbs labelled | with a valid wave frame at the label (the sample) | stood 4 s from the label | fell within 4 s of the label | fell by 8 s after the stand | measured: stalled (vW < 6 within 4 s) | falls that are balance falls under 6 m/s (`stall`) | per drive (climb / climb1) |
|---|---|---|---|---|---|---|---|
| 42 | 42 | 2 | 40 | 41 | 25 | 24 | 21 / 21 |

**The time from full lock to tk** [M]: p50 2.38 s over 37 rides with a ledger (parts p50 0.30, 0.68, 1.05 s); tk reached on 37 of 42, p50 1.57 s after the label. The rider's delay (parts 1 + 2) p50 0.98 s (37 rides).

**The check (R2)** [C]: the replay with nothing changed against the measured rides

| measured \ replayed | arrived | stalled | neither |
|---|---|---|---|
| arrived | 0 | 0 | 0 |
| stalled | 1 | 24 | 0 |
| neither | 0 | 3 | 14 |

Called right: 38 of 42 (90 %; two thirds needed: met). On the 2 that stood 4 s: 2 of 2 (100 %; met).

**Measured** [M]: arrived 0 (at 8 m/s or more 0; vW there p50 —), stalled 25, neither 17.

The middle way's copy of `replay()` against `replay.py` on soft and strict (42 rides x 8 shifts x 2 fall rules x 2 ways): 0 differ.

**The replay table** [I] (arrived at 8 m/s or more, of the sample; own falls, and no fall as the upper bound)

| shift | soft: arrived / at 8+ | strict: arrived / at 8+ | middle: arrived / at 8+ | soft, no fall: at 8+ | strict, no fall: at 8+ | middle, no fall: at 8+ | soft v p50 | strict v p50 | middle v p50 |
|---|---|---|---|---|---|---|---|---|---|
| nothing changed | 1 / 0 | 1 / 0 | 1 / 0 | 1 | 1 | 1 | 6.15 | 6.15 | 6.15 |
| the ride's own delay (p50 0.98 s) | 22 / 17 | 15 / 7 | 18 / 7 | 29 | 10 | 10 | 9.55 | 7.63 | 7.34 |
| 0.2 s | 4 / 0 | 0 / 0 | 0 / 0 | 2 | 0 | 0 | 6.12 | — | — |
| 0.4 s | 10 / 1 | 0 / 0 | 9 / 0 | 9 | 1 | 0 | 7.44 | — | 6.76 |
| 0.6 s | 15 / 11 | 2 / 0 | 9 / 0 | 20 | 3 | 3 | 8.63 | 6.27 | 6.52 |
| 0.8 s | 19 / 15 | 11 / 2 | 11 / 2 | 25 | 5 | 5 | 8.93 | 6.54 | 6.40 |
| 1.0 s | 20 / 19 | 15 / 3 | 16 / 3 | 32 | 5 | 5 | 9.41 | 7.18 | 7.08 |
| 1.2 s | 23 / 23 | 19 / 10 | 19 / 10 | 34 | 11 | 11 | 10.32 | 8.12 | 8.12 |

**Amendment A.1: the same among the 2 rides that stood 4 s from the label** [I] (arrived / at 8 m/s or more; the rest of each count above is rides that fell within 4 s of the label)

| shift | soft | strict | middle | soft, no fall | strict, no fall | middle, no fall |
|---|---|---|---|---|---|---|
| nothing changed | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| the ride's own delay (p50 0.98 s) | 1 / 0 | 0 / 0 | 1 / 0 | 1 / 0 | 0 / 0 | 1 / 0 |
| 0.2 s | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| 0.4 s | 1 / 0 | 0 / 0 | 1 / 0 | 1 / 0 | 0 / 0 | 1 / 0 |
| 0.6 s | 1 / 0 | 0 / 0 | 1 / 0 | 1 / 0 | 0 / 0 | 1 / 0 |
| 0.8 s | 1 / 0 | 0 / 0 | 1 / 0 | 1 / 0 | 0 / 0 | 1 / 0 |
| 1.0 s | 1 / 0 | 0 / 0 | 1 / 0 | 1 / 0 | 0 / 0 | 1 / 0 |
| 1.2 s | 1 / 1 | 1 / 0 | 1 / 0 | 1 / 1 | 1 / 0 | 1 / 0 |

## off: the climb drives' first climbs

**The sample** [M]

| first climbs labelled | with a valid wave frame at the label (the sample) | stood 4 s from the label | fell within 4 s of the label | fell by 8 s after the stand | measured: stalled (vW < 6 within 4 s) | falls that are balance falls under 6 m/s (`stall`) | per drive (climb / climb1) |
|---|---|---|---|---|---|---|---|
| 42 | 42 | 2 | 40 | 41 | 22 | 18 | 21 / 21 |

**The time from full lock to tk** [M]: p50 2.22 s over 24 rides with a ledger (parts p50 0.30, 0.55, 1.21 s); tk reached on 24 of 42, p50 1.48 s after the label. The rider's delay (parts 1 + 2) p50 0.85 s (24 rides).

**The check (R2)** [C]: the replay with nothing changed against the measured rides

| measured \ replayed | arrived | stalled | neither |
|---|---|---|---|
| arrived | 0 | 0 | 0 |
| stalled | 1 | 21 | 0 |
| neither | 0 | 0 | 20 |

Called right: 41 of 42 (98 %; two thirds needed: met). On the 2 that stood 4 s: 2 of 2 (100 %; met).

**Measured** [M]: arrived 0 (at 8 m/s or more 0; vW there p50 —), stalled 22, neither 20.

The middle way's copy of `replay()` against `replay.py` on soft and strict (42 rides x 8 shifts x 2 fall rules x 2 ways): 0 differ.

**The replay table** [I] (arrived at 8 m/s or more, of the sample; own falls, and no fall as the upper bound)

| shift | soft: arrived / at 8+ | strict: arrived / at 8+ | middle: arrived / at 8+ | soft, no fall: at 8+ | strict, no fall: at 8+ | middle, no fall: at 8+ | soft v p50 | strict v p50 | middle v p50 |
|---|---|---|---|---|---|---|---|---|---|
| nothing changed | 1 / 0 | 1 / 0 | 1 / 0 | 2 | 2 | 2 | 6.15 | 6.15 | 6.15 |
| the ride's own delay (p50 0.85 s) | 17 / 12 | 9 / 2 | 12 / 2 | 30 | 7 | 7 | 9.21 | 6.88 | 6.76 |
| 0.2 s | 4 / 0 | 0 / 0 | 0 / 0 | 3 | 1 | 1 | 6.12 | — | — |
| 0.4 s | 10 / 1 | 0 / 0 | 8 / 0 | 11 | 1 | 1 | 7.44 | — | 6.59 |
| 0.6 s | 14 / 10 | 1 / 0 | 8 / 0 | 28 | 2 | 2 | 8.41 | 6.11 | 6.58 |
| 0.8 s | 18 / 14 | 10 / 1 | 10 / 1 | 31 | 6 | 6 | 8.92 | 6.47 | 6.40 |
| 1.0 s | 18 / 17 | 13 / 1 | 14 / 1 | 34 | 6 | 6 | 9.33 | 7.17 | 6.96 |
| 1.2 s | 17 / 17 | 14 / 5 | 14 / 5 | 33 | 10 | 10 | 10.05 | 7.83 | 7.83 |

**Amendment A.1: the same among the 2 rides that stood 4 s from the label** [I] (arrived / at 8 m/s or more; the rest of each count above is rides that fell within 4 s of the label)

| shift | soft | strict | middle | soft, no fall | strict, no fall | middle, no fall |
|---|---|---|---|---|---|---|
| nothing changed | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| the ride's own delay (p50 0.85 s) | 1 / 0 | 0 / 0 | 1 / 0 | 1 / 0 | 0 / 0 | 1 / 0 |
| 0.2 s | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| 0.4 s | 1 / 0 | 0 / 0 | 1 / 0 | 1 / 0 | 0 / 0 | 1 / 0 |
| 0.6 s | 1 / 0 | 0 / 0 | 1 / 0 | 1 / 0 | 0 / 0 | 1 / 0 |
| 0.8 s | 1 / 0 | 0 / 0 | 1 / 0 | 1 / 0 | 0 / 0 | 1 / 0 |
| 1.0 s | 1 / 0 | 0 / 0 | 1 / 0 | 1 / 0 | 0 / 0 | 1 / 0 |
| 1.2 s | 1 / 1 | 1 / 0 | 1 / 0 | 1 / 1 | 1 / 0 | 1 / 0 |

## The line and the decision (REGISTRATION §3-§4)

The line [C]: a fifth of the on arm's 42 first climbs, rounded up: **9**. At 1.0 s, own falls [I]: soft 19, strict 3, middle 3 (reported only). At 0.6 s: soft 11, strict 0, middle 0.

**The decision by §3.4: 3. only soft at the line or over (soft 19 >= 9, strict 3 < 9): the probe, after the coordinator's word.**
