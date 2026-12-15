# Letting go of Compress ends the push: the lines, fixed before any ride on seeds 1 to 5

*Claude Opus 5.5 (builder), 2026-12-15. Branch `claude/pump-rise`. The order is [BRIEF.md](BRIEF.md); these are its five
lines, with what it left open settled here. Committed and pushed before any ride on seeds 1 to 5 was run with this code.*

## What I had seen

- The review of the first score (`../move-score/REVIEW.md`) and its tables, so today's numbers on these seeds.
- The flat water below. No wave ride with the switch on was opened before this was written. Seed 11 is for checking the
  tools, and is never scored.

## The form, chosen on flat water

`flat.ts`, its output in [flat.txt](flat.txt): the owner's rider options, 9 to 13 m/s, both sides, the worse of the two.

**The push is let out over 0.15 s, not ended at once.** Ended at once, the feet went light where today's do not, and the bar
fell lower. Both are the brief's reasons to ease it. One let-go at the pump's own time, 0.45 s into the push, at 9, 11 and
13 m/s:

| | Today | At once | Over 0.15 s | Let go with no push at all |
| --- | --- | --- | --- | --- |
| L2 held: fastest rise, m/s | 0.32, 0.41, 0.43 | 0.81, 0.76, 0.73 | 0.63, 0.70, 0.59 | 0.44, 0.45, 0.41 |
| L2 held: least force on the feet in 0.5 s, of the weight | 0.66, 1.00, 0.83 | 0.64, 0.70, 0.75 | 0.65, 0.78, 0.73 | 0.75, 0.76, 0.79 |
| L2 held: lowest bar in 0.5 s | 0.39, 0.41, 0.31 | 0.19, 0.21, 0.31 | 0.30, 0.29, 0.37 | 0.33, 0.39, 0.44 |
| No L2: fastest rise, m/s | 0.60, 0.67, 0.71 | 1.51, 1.49, 1.44 | 1.08, 1.34, 1.15 | 1.22, 1.26, 1.23 |
| No L2: least force on the feet | 0.80, 1.06, 0.84 | 0.42, 0.28, **0.07** | 0.61, 0.51, 0.38 | 0.58, 0.41, 0.11 |
| No L2: lowest bar | 0.39, 0.35, 0.26 | 0.02, 0.03, 0.10 | 0.26, 0.21, 0.21 | 0.15, 0.15, 0.18 |

- **The eased form still keeps less of the bar than today** at 9 and 11 m/s. A quicker rise in a turn costs balance.
- **Let go very early, 0.1 to 0.2 s into the push, at 13 m/s,** both forms are light on the feet and some rides fall that
  today stand. Today the rider stays low for another half second there. The pump does not let go that early.
- **The whole pump falls on flat water in every form, today's too,** so flat water can't judge it.
- **The risk this form takes:** it is about 0.1 s slower up than ending at once, and R1 gives 0.40 s.

## The rides

`tools/run.py`: the movement score's crouch run (the owner's address of 18:50 UTC, the Canyon's Big, seeds 1 to 5, 12 periods).
C is today's game and R is C with `dipEnd=release`, on the same waves in the same process. `pump`, `pump50`, `pumpcrouch` and
`pumpcrouch50` ride on both, `straight` and `straight50` on C. Then every other move on R, seed 1 only.

The measures are the movement score's own (`../move-score/tools/crouch.py`, `score.py`), unchanged, over every ride still up at
1.0 s. Medians. "Never" counts as later than any time. "From the usual stand" is `pump` and `pumpcrouch`.

## The lines

- **R1, the legs come up.** The usual stand, the second pump, R:
  - R2 let go to 90 % of the way up: at most 0.40 s, with L2 and without;
  - the legs' least fold at the top: at most 0.21 m with L2, 0.06 m without;
  - both stances reached with L2: at least 18 of 27 rides (two thirds, if the count isn't 27).
- **R2, the turn back is as quick.** Stick toward the beach to the board turning, the usual stand, both pumps, with L2 and
  without: R's median is no more than 0.03 s over C's. The steps are 1/60 s, so one step passes and two do not.
- **R3, the balance.** Falls to 2 s after the pumps, for each of the four pumps: R's at most C's + 1. The median lowest
  reserve from the usual stand: R's no lower than C's, both rounded to two decimals as the order quotes them. The full
  numbers are printed beside them.
- **R4, nothing else moves,** as text:
  - every C row equals the first score's saved row (the fields it has);
  - with the switch on, every row of `straight`, `sides`, `bottom`, `recover`, `top` and `snap` equals today's, on seed 1;
  - every pump row of R before the first release under a push (2.05 s) equals C's.
- **R5, the stability report.** The quick run with the switch on equals the one with it off, as text.

All five pass, or the switch is not offered. A second reader with no shared code recounts R1 to R3 from the raw rows.

**Beside them, deciding nothing:** the fastest rise and the least force on the feet in the 0.5 s after the second let-go, the
speed after both pumps, how deep the legs are when the second press comes, and the same numbers from along the wave.
