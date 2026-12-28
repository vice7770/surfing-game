# The next water sent ahead (`?waterAhead=one`)

28 December 2026. Branch `claude/water-ahead`. The order: `orders/water-ahead.md`. The switch is off by itself.

**Answer: parked.** On a computer half as fast as the M1, Big at 30 gains **2.4 real FPS** (22.6 to 25.0, 4 pairs of rides), and the bar was 3. On the M1 as it is, nothing sure (27.5 to 27.7, 2 pairs). The sea stays the same wave, and with the switch off nothing changes.

*Real FPS* = pictures a second times the game's speed (at most 1), where the waves break.

## What it does

The card works out the next step's water while the processor does the rest of this step. Today the processor waits until the surfer has pushed the water, then sends it. With the switch the water leaves earlier, and what the bodies push goes into the water one step (1/60 s) later: whole, and once.

## The rides

Each figure is one ride of 66 s; with and without beside each other. "Half as fast" is this M1 slowed twice, processor and card (`--as=2x2`), on Low.

**The final form** (commit 73d221ecd):

| Wave | Without | With | Gain |
| --- | --- | --- | --- |
| Big 1000, half as fast | 23.3 | 26.0 | +2.7 |
| Big 3000, half as fast | 23.5 | 25.8 | +2.3 |
| Big 5000, half as fast | 22.1 | 24.5 | +2.3 |
| Big 7232, half as fast | 21.6 | 23.8 | +2.2 |
| *Big 7232 again, half as fast* | *18.9* | *23.0* | *+4.0* |
| Medium 3000, half as fast | 25.9 | 28.5 | +2.6 |
| Medium 7232, half as fast | 26.5 | 27.9 | +1.4 |
| Big 3000, M1 as it is, on Medium | 27.9 | 28.5 | +0.6 |
| Big 7232, M1 as it is, on Medium | 27.0 | 27.0 | -0.1 |

- Big, first 4 pairs: 22.6 to 25.0, **+2.4**. Seconds under 25: 71 to 39 in a hundred. Game speed 0.755 to 0.837.
- The pair in italics is the first of a repeat that was stopped. It isn't in the +2.4. With it, 5 pairs give +2.7: still under 3.

**The first form** (commit b8b630e7a), not to be used:

| Wave, half as fast | First set | Second set |
| --- | --- | --- |
| Big 7232 | 23.4 to 26.4 | 21.0 to 23.8 |
| Big 3000 | 22.6 to 27.4 | 22.8 to 24.6 |
| Big 1000 | - | 21.8 to 26.2 |
| Big 5000 | - | 22.0 to 25.7 |
| Medium 7232 | 27.1 to 28.1 (a type check ran beside the ride with it) | 26.7 to 27.9 |
| Medium 3000 | - | 26.1 to 27.8 |

Big: 6 pairs, 22.3 to 25.7, +3.4. Medium: 3 pairs, 26.6 to 27.9, +1.3. On the M1 as it is, Big 7232 27.1 to 27.7 and Big 3000 28.0 to 28.2.

**Only pairs compare.** The control sum of the rides at half speed was about 23 in the first set (one ride 29.5) and 26 to 29 in the later ones, so the processor ran slower there. I can't say whether the first form was really faster than the final one: with the switch both ride at about 25 in the later sets, and the difference is in the rides without it.

## Why the first form was wrong

It sent the water as soon as the last one was in. So the *holds* (which cells of the Canyon's wave may not break yet) also came a step late. In Big wave 2 the lip then stood on another crest in part of the columns, for 30 s of the sea: 3736 of 22 859 places more than 2 m apart, against 531 for *always two* and none for a last digit changed by chance (4 seas of chance). With only the holds late it was the same 3736; with only the pushes late, none. The rides passed the bar before this was found.

The final form tells the holds first and sends the water then.

## What the processor changes in the next water

| What | One step late? | How it gets there |
| --- | --- | --- |
| Pushes of board and bodies | yes | Each push is noted (cell, how much) and added once, whole, to the water that comes in next. The bodies themselves feel it at once, as today. |
| The holds of the break | no | Told before the water leaves. |
| Friction, the break's strength and age, drying cells | no | The card's own work; the processor changes none of it. So friction is not late, and there is no zigzag from it. |
| Number of parts a step | no | From the water that has just come in, as today. |
| The tank's edges | no | Only the time counts. |
| Thrown lips, the plunge, a restore, another player's push | - | The water sent ahead is thrown away and worked out again from the processor's water, which has every push. |

It works only alone, in the Canyon, with a spilling sea on the card. Online rooms, the Wave Pool and a sea on the processor go as today, whatever the address says.

## Is it the same wave?

Yes, by the bar of ONE-WATER.md: the final form differs from today's sea far less than *always two* does. 7 Big waves (7232 and 1 to 6), 40 s each, five seas side by side on the card, with the whole game's step. A surfer rides in today's sea (9 to 14 s on his feet, some 200 000 to 240 000 pushes a wave), and the other seas get the same pushes.

| Against today's sea, over the 7 waves | Last digit | **Mine** | Always two |
| --- | --- | --- | --- |
| Height, the one cell that is furthest apart at any moment | 0.02 to 0.03 m | **0.01 to 0.03 m** | 0.24 to 0.56 m |
| Height, usual, in the worst moment | under 0.001 m | **under 0.001 m** | 0.02 to 0.05 m |
| Near the board, the furthest | 0.00 to 0.02 m | **0.00 to 0.02 m** | 0.17 to 0.38 m |
| Highest water in the tank | under 0.01 m | **under 0.01 m** | up to 0.08 m |
| White begins (926 to 1184 columns a wave): more than 0.1 s apart | 0 to 3 | **0 to 2** | 18 to 189 |
| White cells in one of the two only | under 1 % | **under 1 %** | 10 to 20 % |
| The lip's crest, across shore, 19 of 20 | under 0.01 m | **under 0.01 m** | 0.3 to 1.1 m |
| The roller's area | -0.6 to +0.4 % | **-0.6 to +0.4 %** | -0.6 to +0.5 % |
| Zigzag in the white water, over the whole stretch (1 = today's) | 1.000 to 1.001 | **1.000** | 0.988 to 1.015 |
| Zigzag, the worst single moment | 1.03 | **1.02** | 1.23 |

- *Last digit*: the last digit of each height up or down by chance after each step. Mine isn't further from today's sea than that.
- **With nobody in the water it is today's sea, every digit**, at the end of all 7 waves and the two below (checksum of height, currents, break and foam).
- Two Medium waves (7232 and 3000), 40 s each, say the same: 0.01 m apart at the most (*always two* 0.10 and 0.18 m), and without him every digit.
- Long runs of the final form with a surfer: 2 Big waves (7232 and 1), 300 s of sea each: no blow-up. The first form did 10 Big waves of 300 s without one.

## The surfer

The quick stability report on its own address, with the switch: 25 of its 26 rides, **no regression** against the stored baseline.

- 24 rides end as in the baseline, to the step. One falls a step later (`tw-catch:compress:left`, 3.52 instead of 3.50 s).
- The lowest reserve changes most in that ride (0.039 to 0.000; the limit is 0.10).
- This sea is worked out on the processor, where the switch does nothing. So the pushes were put one step later by hand (`scripts/water-ahead-by-hand.ts`), the same rule as on the card.

## Off is as today

Yes. On the card, 60 s of sea with a surfer, Big 7232 and Medium 7232: the same checksum (water, break, foam, and the board's place and speed) as the commit the branch started from (b5103116a). In the first form's code, 13 stability rides without the switch gave the stored baseline digit for digit.

Tests, all passed: five test files about this change (200 tests) and the whole of `src/game` (736). They show that each push reaches the water one step later, whole and once, at one or two steps a time; that a restore, a change of limit in mid-ride, another player's push or a lost card loses none and doubles none; and that a board and a lying surfer on flat water come to rest as deep as today (20 s, two depths; the test allows 0.5 mm) and rock no more.

## Not checked

- The owner hasn't ridden it, so nobody has felt it.
- Rides on the steep wall of a real sea: the stability report's surfers almost never get there, so it says nothing about them.
- `SurfZoneSimulation.test.ts` was stopped after 30 minutes of work without an end; so all of `src/wave` was never run to its end. The tests of `src/physics` (1092) and `scripts` (67) passed on the first form only.
- Long runs of the final form: only the two Big waves above. None at low or high tide, with wind, or on Small.
- The full stability run, and the long rides on Big waves.
- Other computers. "Half as fast" is this Mac slowed down, not a real weaker one.
- The 26th ride of the quick stability report (`tw-ride:snap:left`): cut off when the night's time was up.

## If somebody takes it up again

1. First measure what it adds on top of `claude/one-water` and `claude/big-waves`. They come first. They shorten the same wait and the same work of the bodies, so less may be left to gain.
2. Joining with `claude/one-water` clashes in `SurfZoneSimulation.ts`, `PhysicalMode.ts`, `main.ts`, `stability-ride.ts` and two tests.
3. Tools: `scripts/browser/water-ahead-card.mjs` (seas side by side on the card, or one sea for a long time) and `scripts/water-ahead-by-hand.ts` (the same delay for a sea on the processor, used by the stability rides).
