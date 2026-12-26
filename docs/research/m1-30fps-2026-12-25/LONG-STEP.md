# One step of the sea for each picture (`?seaStep=long`, off)

**State at 11:15 UTC, 26 December 2026, rides still running.** Not finished, not reviewed. Raw rows: `results/long-step/`.

**In short.** The waves stay the same to 1 or 2 cm, and Medium at 30 keeps its full speed on this M1 (0.99; today 0.83). The three sharp turns that fell otherwise fall as today again, since the board feels the water halfway in its first step (below). The other rides and the game have to be done again with that.

## The longest step

The rule allows less than was reckoned: over 40 s of Medium it asks for as little as 24.4 ms (the 33.9 ms came from the first 16 s). A step of 33.3 ms so needs **two steps on the card in 830 of 1200 cases (69 %)** on Medium, in 1199 of 1200 on Big. The flow does not ask for that (alone it would allow 42 to 48 ms), the mixing in breaking waves does (0.2 x cell² / mixing).

What it costs, from the seconds of the two game rides that need two: the wait for the card is 25 ms in place of 21, so **about 5 ms more**, and **10 and 14 % of the pictures come late** (over 40 ms after the one before) in place of 1.1 and 1.4 % (about 250 and 360 pictures each). Today none and 2 % in the same seconds. Those seconds also hold the most white water, so not all of it is the second step.

**Can one step do?** Two ways, not built. *A limit on the mixing* at 6 m²/s: at the worst cell it takes a quarter away, most cells it never touches; how many is being counted. *The mixing in two halves inside one step*, with the strength reckoned once: the same waves but for hairs, a small pass more on the card in place of a whole water; more work, for it sits in the middle of the solver's step.

## What it does

At the 30 limit the water moves every other step, by 1/30 s. The board and the surfer still take two steps of 1/60 s; in the first they feel the water halfway: the mean of its states before and after, heights and current, and the wall between its lanes. A push of theirs is on both. (Until 11:00 UTC only the height was moved back, and the current was a step ahead.) At any other limit the switch does nothing. Without it: 45 steps of Medium's sea with a surfer, 0 snapshots differ from the tree before.

- **Once, with double length:** the water, front, roller, foam and air, bubbles, spray, the board's groove, the ride's measures, lip strikes, the lip's sounds.
- **Twice:** board, surfer and contact, strokes for the sound, splashes, the spray sheet's own history.
- **Holds for the double time:** the steep wall (exact at both ends), the sea's height and current (exact before, after; halfway the mean).
- **Does not:** the roller, the foam's air and the current stand still for the whole step, up to about 17 cm of travel (8 today). The steep wall still rests and looks by counts of steps, so for twice the time. The library wave's swept contact (Canyon only) was not looked at.

## The waves (from the same sea, no surfer, 40 s, one run each)

Centimetres apart, 1/30 against 1/60, of the waves' own height (root of the mean square):

| Sea | After | Out at sea | Before the break | The break | The shore |
|---|---|---|---|---|---|
| Medium | 8 s | 1.1 of 62 | 0.8 of 24 | 1.1 of 35 | 0.4 of 25 |
| Medium | 40 s | 1.3 of 51 | 1.3 of 47 | 0.8 of 12 | 1.1 of 42 |
| Big | 8 s | 0.1 of 90 | 0.1 of 51 | 0.1 of 59 | 0.0 of 48 |
| Big | 40 s | 1.3 of 93 | 0.4 of 78 | 0.1 of 26 | 0.2 of 77 |

Highest water at the take-off: within 1 cm at the same moments, five waves each. Breaking cells: Medium 2819 and 2829, Big 3473 and 3477. Foam cells: 17097 and 17074, 16338 and 16364 (means).

## The rides (Node, the test waves, one ride each, **still with the water only moved back**; "held" = still up after 5 s)

| Ride | Falls today, s | long, s | Lowest reserve today | long |
|---|---|---|---|---|
| ride straight, left, right | 2.48, held, 4.63 | 2.55, held, 4.48 | 0, 0, 0 | 0, 0, 0 |
| ride crouch straight, left, right | held, 4.85, 3.12 | held, 4.77, 3.18 | 0.35, 0.02, 0 | 0.33, 0.00, 0 |
| ride compress straight, left, right | held, 4.68, 3.12 | held, 4.55, 3.33 | 0.34, 0.12, 0.01 | 0.31, 0.15, 0 |
| ride snap straight, left, right | 2.18, **1.90, 3.17** | 2.20, **3.13, 2.65** | 0.03, 0, 0 | 0.02, 0, 0.09 |
| catch straight, left, right | 2.57, 2.33, 2.25 | 2.53, 2.35, 2.27 | 0, 0, 0 | 0, 0, 0 |
| catch crouch straight, left, right | 2.88, 2.60, 2.27 | 2.83, 2.60, 2.28 | 0.06, 0, 0.04 | 0.01, 0, 0.04 |
| catch compress straight | 2.87 | 2.82 | 0.12 | 0.06 |

**The three sharp turns**, the surfer put in 0, 1, 2, 3, 4 cm aside; seconds until the fall, the middle in bold. "Finer": the water in two steps of 1/120 s (three starts so far).

| Turn | Finer | Today | Long, moved back | Long, halfway (now) |
|---|---|---|---|---|
| snap:right | 3.13 to 3.17, **3.13** | 3.08 to 3.63, **3.18** | 2.65 to 2.67, **2.67** | 3.17 to 4.00, **3.32** |
| snap:left | 1.90 to 1.97, **1.90** | 1.88 to 1.90, **1.90** | 3.13 to 3.40, **3.28** | 1.87 to 1.92, **1.90** |
| compress:right | 3.13, **3.13** | 3.12, **3.12** | 3.33 to 3.35, **3.33** | 3.12 to 3.18, **3.18** |

So today's step is right in these turns, and the first long step was not. What ran apart first in `snap:right`: the current under the board, 4 cm/s too fast shoreward in every first half, from the first step on (its own scatter: under 0.1 cm/s); then the board's speed through the water and its yaw. With the water halfway it stays within 0.7 cm/s, the height within 0.4 cm, over the first 0.7 s.

**The kick:** a step's upward force against the mean of its neighbours', in body weights, is 0.002 to 0.010 on average in both, and no 99 % value is higher than today's by more than 0.01. No kick in these rides.

## The running game (Medium at 30, sea seconds 172 to 201)

| Ride | Sea | Pictures a second | Over 40 ms apart | Fixed sum, ms |
|---|---|---|---|---|
| today, 1 | 0.83 | 29.9 | 0.6 % | 12.5 to 15.3 |
| today, 2 (to 197) | 0.73 | 29.7 | 1.9 % | 13.6 to 19.9: disturbed, to be ridden again |
| long, 1 | 0.995 | 29.5 | 2.7 % | 11.2 to 15.8 |
| long, 2 | 0.986 | 29.4 | 3.6 % | 12.5 to 14.8, but 17.8 and 19 at the two ends |
| long, processor 1.4 x slower, card 1.25 x weaker (172 to 209) | 0.82 | 26.4 | 26.9 % | disturbed (up to 28.5; about 20 is quiet here), to be ridden again |

## Open

The sharp turns: five starts each, and what differs first. The other rides' scatter, the last rides, the rides on the Canyon's own waves. The weaker computers (1.4x1.25 again, 2x1; Medium and Low). Why more pictures come late with the long step. Whether the mixing can do with one step.
