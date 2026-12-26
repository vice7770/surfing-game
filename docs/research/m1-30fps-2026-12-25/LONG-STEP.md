# One step of the sea for each picture (`?seaStep=long`, off)

**Closed on 26 December 2026, 13:45 UTC. The switch is built and works; it is not proposed.** With a surfer standing on the wave the graphics card is the brake, not the sea's sums ([RIDING-VIEW.md](RIDING-VIEW.md), on `claude/m1-30fps`). Raw rows: `results/long-step/`.

**In short.** On the same start the falls come when today's do, to 0.16 s; the exception is `snap:right`, up to 0.37 s later. None comes more than 0.15 s sooner. Up to 2 s every turn goes as far round as today. **The longer step costs accuracy:** the waves are two to three times as far from a finer sea as today's, and `snap:right` ends 6 to 35° less far round. The game was measured with the surfer lying, and with the first form of the step.

## What it does
At the 30 limit the water moves every other step, by 1/30 s. The board and the surfer still take two steps of 1/60 s; in the first they feel the mean of the water before and after, heights and current. A push of theirs is on both. At any other limit it does nothing. Without the switch: 0 of 50 snapshots differ (Medium, with a surfer).
- **Once, with double length:** the water, front, roller, foam and air, bubbles, spray, the board's groove, the ride's measures, lip strikes, the lip's sounds. **Twice:** board, surfer and contact, strokes, splashes, the spray sheet's history.
- **Holds for the double time:** the steep wall, the sea's height and current (exact before and after, the mean halfway). **Does not:** the roller, the foam's air and the current stand still for the whole step, up to about 17 cm of travel (8 today); the steep wall rests and looks by counts of steps, so twice as long. The library wave's swept contact was not looked at.
- **One water for each step.** The mixing in breaking waves asked for two waters in 830 of 1200 steps of Medium (24.4 ms allowed at the least) and 1199 of Big. It now goes alone in two halves, its strength reckoned once; nothing is limited. Medium: 0 of 1200 (42.0 ms). What the three small kernels cost the card was never measured.

## The waves (one sea of Medium, no surfer, one run)
Centimetres from the same sea in steps of **1/120 s**, of the waves' own height (root of the mean square). The run was stopped after 36 of 40 s.

| After | Step | Out at sea | Before the break | The break | The shore | Breaking cells (1/120) |
|---|---|---|---|---|---|---|
| 8 s | today | 0.9 of 61 | 0.4 of 24 | 0.6 of 35 | 0.2 of 25 | 2545 (2538) |
| | long | 1.9 | 1.2 | 1.7 | 0.6 | 2544 |
| 20 s | today | 1.2 of 57 | 1.0 of 59 | 0.6 of 21 | 0.4 of 36 | 3038 (3024) |
| | long | 2.5 | 3.0 | 1.8 | 1.2 | 3066 |
| 36 s | today | 1.7 of 52 | 1.3 of 47 | 2.6 of 39 | 0.7 of 40 | 3054 (3043) |
| | long | 3.9 | 3.8 | 7.5 | 1.6 | 2895 |

Long against today over the whole 40 s: 4.9 cm at most, breaking cells 2831 and 2819, the highest water at the take-off within 1 cm (five waves). Against 1/120 that height was not read. Big, long against today, one run stopped after 32 of 40 s: 6.2 cm of 104 at most.

## The rides (Node, two test waves, 13 rides each, the surfer standing)
These waves never need two waters: nine rides with the mixing in halves were the same to the last digit. **How far the nose is round since the stand**, degrees; commas: starts 0, 1, 2, 3, 4 cm aside (two starts: 0 and 2); "-": fallen.

| Ride (starts today and long; with 1/120) | After | 1/120 | Today | Long |
|---|---|---|---|---|
| snap:right (5; 5) | 1.0, 1.5, 2.0 s | 14, 40, 10 to 11 | 14, 40, 11 to 12 | 14, 40, 12 to 13 |
| | **3.0 s** | 87, 84, 80, 72, 62 | 72, 53, 38, 30, 21 | **37, 36, 28, 23, 15** |
| snap:left (5; 5) | 1.0, 1.5 s | 14, 39 | 14, 39 | 14, 39 |
| compress:right (5; 5) | 1.0, 1.5, 2.0, 3.0 s | 8, 11, -9, -71 | 8, 11, -9, -71 | 8, 11, -9, -72 |
| compress:left (2; none) | 1.0, 1.5, 2.0, 3.0 s | | 8, 14, 55, 99 to 100 | 8, 14, 56, 99 to 100 |
| the other 9 of this wave (1 or 2 each; none) | all four | | | within 2 of today |
| the 13 off the catch (1 each, two rides 3; two rides 1) | 1.0, 1.5, 2.0 s | | | within 3 of today, but "straight" in one start of three (17 off; there 1/120 goes with the long step) |

**Why `snap:right` ends differently.** Ruled out: the second water (never used here); the current a whole step ahead (it made the first form fall at 2.67 s; mended); scatter alone (in each of the five starts 1/120 is furthest round, then today, then long). What is left, and not taken apart further: the length of the step itself. Today's step has the same fault in the same direction, 15 to 42° short of 1/120. Up to 2.5 s all three agree to 3°; then a centimetre in the start already does 1 to 19°, so small differences grow. Whether it enters through the water's own error, the straight mean halfway or the roller standing still was not tested.

**Falls,** s, today and long, middle of the starts: snap:right 3.18 and 3.32 (1/120: 3.13), snap:left 1.90 and 1.90, compress:right 3.12 and 3.18. **Lowest reserve, drops over 0.10:** compress:right (all five; 0.01 to 0.16 today, then 0), compress:left (one start of two), snap:left off the catch (one of three): each time the last pictures of a fall that comes when today's does. **The kick** is today's up to the last half second; in the fall compress:right has 0.05 to 0.06 body weights (today 0.02).

## The running game (Medium at 30, sea seconds 172 to 201, first form, surfer lying)
Sea speed 0.995 and 0.986 with the long step, 0.83 today (a second ride today was disturbed: 0.73). Over 40 ms apart: 2.7 and 3.6 % of the pictures, today 0.6 %. Not measured: one water, a standing surfer, weaker computers undisturbed, the Canyon's own waves.
