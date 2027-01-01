# The turn at the top, searched on today's board

Order "top-bound", 30 December 2026, by a Claude builder (Opus 5.6). Branch `claude/top-bound`, from `claude/wall-glide`. Nothing in `src/` changes and nothing goes into the game.

**The question.** Can a surfer on today's board, who comes to the steep wall the way today's rides already do, make the top turn of the owner's videos when the body's movement is found by a computer within the body's own limits? And which few things of that movement make it?

**A pass.** The nose, as the beach sees it, 45 degrees up or more (55 is the goal) at 0.6 of the wave's height or higher, with at least 0.35 of the body's weight on the feet; then 45 below level in both views, from the beach and from above, within half a second. Landing is no condition.

## Answers

1. **Yes, on the bench: a computer finds the turn of the videos on today's board.** All five arrivals searched in full with a free body pass, on 4 waves (two more were only begun): nose 47 to 50 degrees at 0.64 to 0.96 of the height, 45 below in both views after 0.28 to 0.35 s, at least 0.38 of the weight on the feet until the nose is level. No arrival reached the goal of 55. With the rule's three acts alone (14,844 rides) none passed, but every arrival had a turn that came round.
2. **In the game's own running sea one of them comes round well, and it does not pass:** arrival 8 (Medium 2, wave 10), nose 38 to 41 at 0.67 to 0.73 of the height, 45 below in both views after 0.28 to 0.30 s. It holds at two moments of the button 1/60 s apart. Arrival 6 comes round lower (24 to 31). The other five do not.
3. **They are single rides and no skill.** 3 to 6 of 13 close rides hold on the bench, and button and throw 0.03 s later break every one. A later verdict of the balance does not mend that (J), steering back onto the found turn mends only small misses (step 3b).
4. **One setting for many low turns does not make it:** 9 of 100 fresh low turns come round with the best rule, 8 with the free body, none with the nose at 35 or more; the best try for good ones gives 1. Of 100, 46 can be turned by at least one of 33 tries, each by another movement.
5. **Which few things make it:** the push 0.3 to 0.1 s before the highest nose (1.8 to 2.0 body weights), the shoulders crossing about 90 degrees in 0.3 s (in two of the three best), the upper body on its way to the beach before the top, and the shoulders turning back while the board still comes over. The last is what three acts cannot say.
6. **Why ordinary low turns don't get there:** for 170 of 305 water of 35 degrees never comes under the board. Of those that meet it the ones that can be turned have steeper water in front (68 against 58 degrees) and more speed over the water (5.5 against 4.8 m/s): with both 22 of 28 can be turned, with neither 2 of 28.
7. **All this rode an older code in which the legs folded to Low's depth from the throw on, whatever they were told.** On today's code four of the five arrivals still pass (Big 2's no longer does), arrival 8 comes round in the running sea at the same two moments, and the turns are no firmer.
8. **A hand can bring the surfer to a right state more often, and no movement we have turns him from there often enough (1 January).** Crouch, full stick for a second, then a third of it kept: right in 22 of 100 starts on two waves nobody searched, real turns in 1 of 320 rides; the plain hand 19 and 13. Leaned 18 degrees or less as the button goes down the turn comes round in 29 of 100 rides, leaned more in 5. One body bred on right states alone gives 13 of 100 from upright and 9 from leaned ones, no more than the movements we had.
9. **Most right states have a movement, and a movement told beforehand does not survive the misses (1 January, evening).** With no miss a real turn was found for 18 of 24 upright right states, two thirds of them within 20 rides, and for 6 of 8 leaned ones; with a hand's and a sea's misses the same movements hold in 31 and 17 of 100 rides. So the body has to react while it turns.
10. **Practice did not help, and the cause is known (1 January, night).** A small net that corrects the body while it turns gives 28 of 156 test rides after 19,100 rides, the fit it began from 29. Its tries were too small to find another movement. Of 100 starts 46 are turned by at least one of sixteen whole movements and 14 by the fit, but what is felt as the button goes down does not tell which one to take.

## The turn that holds: a search paid for many close rides at once (31 December; second order)

**The question.** The found turns stand at the last moment that still works: with button and throw 0.03 s later none of 88 close rides comes round, 0.03 s sooner 28 do. Is there a turn on today's board that stands in the middle of what works, gives a little height for it, and holds under the misses of the running sea and of a hand? A turn counts from 35 degrees of nose at half the height on, whole in both views, on loaded feet until level ("good" in these tables).

**How.** The code of the owner's game of 31 December (57175ec82). Arrivals 8 (Medium 2, wave 10) and 2 (Big 1, wave 1).

1. **First alone:** button and throw told by the wave instead of the clock (`tools/hold.ts`). The button comes when the crest is as many seconds away as it was in the found ride, the throw when the nose has come up as far. Both are seen 0.1 s late and the finger is told 0.07 and 0.08 s ahead, so what decides is 0.17 to 0.18 s old.
2. **The search:** 80 numbers. The two moments, three wide bumps for each of the six parts (before, at and after the throw), and constant gains before and after the throw from five things the surfer feels 0.1 s late: how far the crest is, the nose, how fast it turns, the body's lean, the load.

### Written down before the first ride (31 December, 06:12 UTC)

**Point 1, of the 117 close rides of each arrival's nine plans** (whole; the clock has 47 on arrival 8 and 18 on arrival 2): the button by the crest and the throw by the nose 55 and 24. The 25 cm starts gain, the hand's own 0.03 s later stays at nothing: the wave tells the moment, but the finger is late all the same. The legs at Low's depth after the throw instead of as told: 37 and 23, as on the older code.

### Point 1: button and throw told by the wave (31 December, 06:35 UTC)

Bench, recorded waves, 13 close rides for each of the nine plans of an arrival; whole, and every whole one is also good (`tools/first.py`).

| told by | arrival 8, of 117 | own | 3 cm | 25 cm | sooner | later | arrival 2, of 117 | own | 3 cm | 25 cm | sooner | later |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| the clock | **47** | 7 of 9 | 26 of 36 | 7 of 36 | 7 of 18 | 0 of 18 | **18** | 9 of 9 | 9 of 36 | 0 of 36 | 0 of 18 | 0 of 18 |
| button by the crest, throw the found time after it | **43** | 7 | 21 | 8 | 7 | 0 | **35** | 9 | 11 | 15 | 0 | 0 |
| button by the crest, throw by the nose | **41** | 7 | 21 | 6 | 7 | 0 | **32** | 9 | 10 | 13 | 0 | 0 |
| both by the crest | **37** | 7 | 21 | 5 | 4 | 0 | **34** | 9 | 11 | 14 | 0 | 0 |
| the clock, legs at Low's depth after the throw | **37** | 9 | 22 | 4 | 2 | 0 | **21** | 8 | 13 | 0 | 0 | 0 |
| crest and nose, legs at Low's depth | **33** | 9 | 20 | 2 | 2 | 0 | **35** | 8 | 15 | 12 | 0 | 0 |

- **It helps on arrival 2 and not on arrival 8.** On arrival 2 the starts 25 cm off come round in 15 of 36 where the clock had none. On arrival 8 the surfer stands up by the cue of the crest itself, and at the button the crest is within a centimetre of its place from most starts: there is nothing for the wave to tell. I had expected 55 and 24.
- The firmest plan holds 7 of 13 on arrival 8 either way, and on arrival 2 8 of 13 by the crest where the clock has 4.
- **The hand's own lateness stays deadly under every rule:** 0 of 36.
- Checked: by the clock the new program gives all 18 plans' 13 rides of 31 December, 05:36 UTC, to the digit; told by the wave each found ride is the same as by the clock; and arrival 8 in the running sea on the joined code is this morning's ride to the last digit.

### Point 2: where each search begins (31 December, 07:00 UTC)

Bench, recorded waves; the nine plans of each arrival as found, 26 rides each with fresh misses (`tools/begin.py`): another start, the crest 0.02 to 0.05 s sooner, 12 to 38 cm away, 0.15 to 0.35 m/s off, button and throw up to 0.05 s sooner or later, each by itself. Of all nine plans and three moments of the button, 702 rides a cell:

| told by | arrival 8, whole / good | arrival 2, whole / good |
| --- | --- | --- |
| the clock | 62 / 62 | 52 / 52 |
| button by the crest, throw the found time after it | 58 / 58 | 137 / 38 |
| button by the crest, throw by the nose | 70 / 70 | 106 / 22 |

- So under these misses a found turn told by the clock comes round one time in twelve, not in three to eight of thirteen: the thirteen close rides were the kinder test.
- **Arrival 8 begins from `pass3`, button 0.03 s sooner than found**: 5 of 26 whole, all good. **Arrival 2 from `pass5`, 0.07 s sooner**: 14 of 26 whole, but low ones (nose 24 at 0.47 of the height), 1 good. Both told by the crest, the throw the found time after it: the best price of the two rules that the wave tells.

**Expected of the search (written 31 December, 07:01 UTC, before its first ride).** At the gate (40 generations, 13 new close rides, 7 whole or stop): arrival 2 passes with 8 or 9 whole and 2 or 3 good, arrival 8 stops at 5. At the end arrival 2 has 22 of 40 held-out rides whole and 8 good: it comes round, but mostly below 35 degrees.

### Point 3: the search, and its gate (31 December, 09:02 UTC)

Bench, recorded waves, 20 plans a generation, each on the same 13 new close rides (5,200 rides an arrival up to the gate). The 40 check rides are the same at every look and from starts that no generation used.

| arrival 2, of 40 check rides | whole | good | nose of the whole ones, at height |
| --- | --- | --- | --- |
| after 10 generations | 29 | 2 | 27 at 0.49 |
| 20 | 31 | 2 | 28 at 0.53 |
| 30 | 35 | 2 | 27 at 0.50 |
| 40 | 31 | 13 | 31 at 0.56 |

**The gate, 13 new close rides: 7 whole, 5 good: it goes on.** Of 40 such rides (the 13 among them) 27 whole and 16 good. The plan is `found/hold-2.json`. 

| arrival 8, of 40 check rides | whole | good | nose of the whole ones, at height |
| --- | --- | --- | --- |
| after 10 generations | 15 | 11 | 36 at 0.59 |
| 20 | 15 | 11 | 38 at 0.58 |
| 30 | 16 | 15 | 40 at 0.62 |
| 40 | 18 | 15 | 39 at 0.60 |

**Arrival 8 at the gate: 6 whole of 13, 5 good: it stops there, as set** (of the 40: 14 whole, 13 good). Its plan is `found/hold-8.json`. The 40 held-out rides, from starts and misses that nothing had seen:

| arrival 8, 40 held-out rides | whole | good | pass |
| --- | --- | --- | --- |
| searched | **15** | 13 | 0 |
| as found, told by the wave | 10 | 8 | 3 |
| as found, by the clock | 9 | 8 | 1 |

- So the search made half as many again out of it, and no more: between the two lines (10 or fewer, 20 or more). I had expected 5 of 13 at the gate.

### The end of the search, arrival 2 (31 December, 11:05 UTC)

A hundred generations, 26,000 rides and the checks; the best of the ten looks is the one after 90 (30 of 40 check rides whole, 20 good, nose 38 at 0.70). The looks swing between many low turns and fewer high ones (after 100: 37 whole, 3 good), so the plan is taken by its price and not by its age.

| arrival 2, 40 held-out rides | whole | good | pass | nose of the whole ones, at height |
| --- | --- | --- | --- | --- |
| searched | **23** | **18** | 2 | 38 at 0.69 |
| as found, told by the wave | 10 | 8 | 1 | 41 at 0.80 |
| as found, by the clock | 5 | 5 | 0 | 42 at 0.81 |

- **The line was 20 whole and 10 good: the door is there on this wave.** I had expected 22 and 8.
- What the 17 others end by: 12 by the balance's capture test, 3 stay up but do not come round within 0.73 s, 2 with light feet (posture). Six of the 12 are lost during the push itself, at 2.2 body weights, before the nose has come up; the other six after the highest nose, on their way round.
- On arrival 8 it is the other way about: of 25 lost, 14 by posture, 12 of them with no weight at all on the feet, and 11 by the capture test. Speed along the wave decides there: of the 11 starts that came 0.15 m/s or more slower than the found ride one is whole, of the other 29 fourteen; 9 of the 12 weightless ones are among the slower.

### The running sea, arrival 8 (31 December, 10:10 UTC)

The sea that the game runs itself (Medium 2, wave 10), the owner's address of 31 December, 13 starts within 15 cm; button and throw as told and 0.03 s sooner and later. "By the clock" is a kind one: its clock is set by the crest of the very wave.

| whole / good of 13 | 0.03 s sooner | as told | 0.03 s later |
| --- | --- | --- | --- |
| searched, told by the wave | 3 / 1 | **7 / 3** | 5 / 5 |
| as found, by the clock | 1 / 0 | **4 / 4** | 5 / 5 |

- **All 13 misses of the start are not alike.** From the four starts 4 cm and more further out the crest comes 0.03 to 0.05 s sooner after the stand, and the low turn alone goes to nine tenths of the height instead of half: another arrival. There 1 of 24 rides is whole. From the other nine starts the searched plan is whole in 7 of 9 as told, the found one in 4 of 9.

## Step 0: the bench and the arrivals

- Two rides of F3 and one of F4b (`../wall-glide/`, sections 23 and 24) ridden again: the same to the last digit. A turn of the new program (`tools/top.ts`) ridden by `flat.ts`: 234 steps, no number different. The same turn alone, among others, and ridden whole from the pop-up: the same ride.
- The new count (`tools/judge.ts`) beside the coordinator's `both-views.py` on 1,140 stored rides of four runs: 18 whole turns, no ride told differently.
- By the hand alone, no button, 9 of the 10 low turns come to the wall with the deck within 15 degrees. The tenth wave's came at 16: the same place with the stance let go after 1.4 s instead of 2.3 took its place. The usual start on Big 1, wave 1 (`climb1-d`) was found with the switches of the afternoon; with today's (`turnHold=free`) that hand comes to another part of the wave 4.9 s after the stand, where no wall stands: its place in step 2 took `climb5-b` on Big 2, wave 5.

## Step 1: the rule's own numbers, one arrival at a time

14,844 rides on the bench over recorded waves. No pass: no nose of 45 on loaded feet that also comes round. But **a turn that comes round in both views was found from every arrival with a wall**, where 1,052 rides of the day before had 16 in all.

| | arrival | stand to crest 4.5 m behind, s; closing, m/s | rides | whole | highest nose of a whole turn, deg at height | to 45 below, beach / both views, s | least load till level | neighbours of the best that are whole |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | b1-1 a45z175 b0.4 Low 1.4 | 2.67, 4.9 | 1500 | 88 | 27 at 0.62 | 0.25 / 0.25 | 0.87 | 3 of 20 |
| 2 | b1-1 a45z175 b0.8 Crouch 1.1 | 2.82, 4.9 | 1500 | 300 | 44 at 0.89 | 0.433 / 0.433 | 0.69 | 8 of 20 |
| 3 | b1-3 a45z175 b0.1 Crouch 2.0 | 3.40, 5.1 | 1344 | 48 | 28 at 0.45 | 0.283 / 0.283 | 0.87 | 5 of 11 |
| 4 | m1-3 a55z179 b1.2 Low 1.4 | 3.42, 2.5 | 1500 | 18 | 29 at 0.64 | 0.283 / 0.283 | 0.58 | 1 of 20 |
| 5 | m1-4 a50z170 b0.1 Crouch 1.4 | 2.32, 2.7 | 1500 | 221 | 38 at 0.62 | 0.35 / 0.35 | 0.45 | 0 of 20 |
| 6 | m1-4 a45z170 b0.1 Crouch 1.4 | 2.15, 3.9 | 1500 | 162 | 33 at 0.81 | 0.433 / 0.433 | 0.40 | 10 of 20 |
| 7 | m2-6 a50z179 b0.1 Low 1.4 | 2.43, 4.5 | 1500 | 152 | 29 at 0.66 | 0.333 / 0.333 | 0.44 | 5 of 20 |
| 8 | m2-10 a55z170 b0.4 Low 1.4 | 2.40, 4.3 | 1500 | 89 | 35 at 0.61 | 0.4 / 0.4 | 0.38 | 6 of 20 |
| 9 | SE5 climb5-a | 10.30, 5.2 | 1500 | 369 | 40 at 0.70 | 0.283 / 0.283 | 0.39 | 9 of 17 |
| 10 | GD climb1-d | 4.92, 3.1 | 1500 | 659 | 3 at 0.82 | 0.533 / 0.533 | 0.76 | 10 of 17 |

## Step 2: the free body, one arrival at a time

Every part of the body a number of its own each 0.075 s (shoulders, trunk, feet across and along, legs, a push of the hips; 97 numbers), begun from step 1's best turns and from December's four found ones, 3,970 rides an arrival. **The turn passes on 5 arrivals and 4 waves**: Big 1 wave 1 (two arrivals), Medium 1 wave 4, Medium 2 wave 10, Big 2 wave 5. The gate was 4 arrivals on 3 waves.

| | arrival | rides | whole | pass | the best pass: nose at height | 45 below in both views, s | least load till level | hips up, quickest, m/s | of 13 close rides whole / pass |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | b1-1 a45z175 b0.4 Low 1.4 | 3966 | 681 | 22 | 47 at 0.64 | 0.28 | 0.80 | 2.7 | 3 / 3 |
| 2 | b1-1 a45z175 b0.8 Crouch 1.1 | 3968 | 1937 | 544 | 48 at 0.96 | 0.35 | 0.39 | 1.7 | 4 / 4 |
| 5 | m1-4 a50z170 b0.1 Crouch 1.4 | 3967 | 652 | 8 | 47 at 0.69 | 0.32 | 0.39 | | 6 / 4 |
| 8 | m2-10 a55z170 b0.4 Low 1.4 | 3968 | 742 | 79 | 50 at 0.81 | 0.35 | 0.38 | 1.8 | 5 / 3 |
| 9 | SE5 climb5-a | 3968 | 1169 | 103 | 50 at 0.80 | 0.30 | 0.38 | 2.7 | 5 / 2 |

Arrival 6 (nose 34, 384 rides) and `climb5-b` (nose 39 at 0.74, 96 rides) were only begun, 3, 4 and 7 not ridden: the gate was decided.

**These are single rides and not a skill yet.** The last column rides each turn thirteen times: as found, from a start 3 cm and 25 cm off along and across with the same keys, and with button and throw together 0.03 and 0.07 s sooner and later (whole ticks of 1/60 s). Three to eight of the thirteen stay whole. What breaks them: 0.03 s later, always; 25 cm, nearly always; 3 cm in one direction and not in the other. So from here on a turn is ranked by that share, and a search's last part is paid by the worst of three such rides.

### The three best turns on one clock, beside December's `fast1` and the clips

0 is the highest nose that the beach sees while the board points along or up the wave (`tools/three.py`; the bench on recorded waves, "8 in the running sea" by `tools/running.ts`). `fast1` is December's found turn on the old hull and a test wall. The clips' three numbers are the quickest or least, the middle and the slowest or most of their top turns (`../top-turn/README.md`). A dash: the ride has ended.

| | turn 9 | turn 8 | turn 1 | 8 in the running sea | fast1 | clips |
| --- | --- | --- | --- | --- | --- | --- |
| highest nose, deg | 50 | 50 | 47 | 41 | 64 | 45 to 60 |
| at so much of the height | 0.80 | 0.81 | 0.64 | 0.73 | 0.99 | 0.6 and more |
| 45 below in both views, s after it | 0.30 | 0.35 | 0.28 | 0.30 | 0.32 | 0.27 / 0.40 / 0.65 |
| least load until the nose is level | 0.38 | 0.38 | 0.80 | 0.43 | 0.00 |  |
| hips rise in all, m | 1.88 | 0.91 | 1.23 | 0.83 | 1.48 | 0.5 / 1.3 / 2.2 |
| hardest push, body weights over 0.18 s | 1.79 | 1.79 | 1.97 | 1.67 | 1.54 | 1.23 / 1.45 / 1.86 |
| hips up at their quickest, m/s | 2.8 | 1.8 | 2.2 | 1.7 | 2.5 | 3.0 |
| round in the quickest quarter second, deg | 58 | 81 | 100 | 85 | 52 | 117 |
| button, s | -0.45 | -0.67 | -0.78 | -0.67 | - |  |
| throw, s | -0.13 | -0.18 | -0.13 | -0.22 | - |  |

| s from the highest nose | -0.4 | -0.3 | -0.2 | -0.1 | +0.0 | +0.1 | +0.2 | +0.3 | +0.4 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| nose, beach: turn 9 | 5 | 10 | 23 | 42 | 50 | 32 | -9 | -45 | - |
| nose, beach: turn 8 | 9 | 13 | 23 | 37 | 50 | 36 | 8 | -26 | - |
| nose, beach: turn 1 | 12 | 12 | 22 | 38 | 47 | 32 | 5 | -103 | - |
| nose, beach: 8 in the running sea | 10 | 13 | 21 | 32 | 41 | 26 | -4 | -53 | -142 |
| nose, beach: fast1 | 5 | 13 | 29 | 54 | 64 | 53 | 25 | -36 | -78 |
| nose, above: turn 9 | -18 | -7 | -1 | 1 | -3 | -14 | -34 | -62 | - |
| nose, above: turn 8 | -18 | -11 | -1 | 14 | 21 | 2 | -27 | -61 | - |
| nose, above: turn 1 | -11 | 0 | 15 | 26 | 23 | -11 | -52 | -91 | - |
| nose, above: 8 in the running sea | -16 | -13 | -6 | 7 | 10 | -8 | -34 | -71 | -105 |
| nose, above: fast1 | -17 | -15 | -6 | 1 | 2 | -19 | -34 | -54 | -77 |
| load on the feet: turn 9 | 1.23 | 1.38 | 1.79 | 1.66 | 1.52 | 0.49 | 0.11 | 0.00 | - |
| load on the feet: turn 8 | 1.36 | 1.80 | 1.78 | 0.34 | 1.23 | 0.94 | 0.38 | 0.34 | - |
| load on the feet: turn 1 | 1.36 | 1.76 | 1.98 | 1.06 | 1.45 | 1.34 | 0.80 | 0.64 | - |
| load on the feet: 8 in the running sea | 1.47 | 1.72 | 1.23 | 0.90 | 0.98 | 0.87 | 0.43 | 0.34 | 0.06 |
| load on the feet: fast1 | 1.63 | 1.39 | 1.36 | 0.99 | 0.64 | 0.35 | 0.15 | 0.00 | 0.00 |
| load: clips 52 to 54 | - | 1.75 | 1.44 | 0.80 | 0.76 | 0.46 | 0.01 | 0.00 | - |
| hips up, m/s: turn 9 | 1.4 | 1.7 | 2.4 | 2.7 | 2.6 | 2.3 | 2.2 | 1.6 | - |
| hips up, m/s: turn 8 | 0.4 | 1.1 | 1.8 | 1.4 | 1.0 | 0.8 | 0.6 | 0.4 | - |
| hips up, m/s: turn 1 | 0.1 | 0.6 | 1.5 | 2.1 | 1.7 | 1.8 | 2.4 | 2.7 | - |
| hips up, m/s: 8 in the running sea | 0.6 | 1.2 | 1.7 | 1.2 | 0.9 | 0.6 | 0.3 | 0.1 | -0.4 |
| hips up, m/s: fast1 | 1.6 | 2.1 | 2.5 | 2.3 | 1.6 | 1.0 | 0.3 | -0.6 | -1.5 |
| height on the wave: turn 9 | 0.08 | 0.18 | 0.38 | 0.64 | 0.80 | 0.81 | 0.69 | 0.57 | - |
| height on the wave: turn 8 | 0.02 | 0.09 | 0.26 | 0.52 | 0.81 | 0.94 | 0.77 | 0.57 | - |
| height on the wave: turn 1 | 0.16 | 0.18 | 0.28 | 0.44 | 0.64 | 0.73 | 0.57 | 0.52 | - |
| height on the wave: 8 in the running sea | 0.04 | 0.12 | 0.27 | 0.52 | 0.73 | 0.83 | 0.68 | 0.50 | 0.47 |
| height on the wave: fast1 | 0.22 | 0.33 | 0.50 | 0.92 | 0.99 | 0.95 | 0.65 | 0.44 | 0.39 |
| over the water, m/s: turn 9 | 8.7 | 9.6 | 8.3 | 5.0 | 4.3 | 5.8 | 5.9 | 5.6 | - |
| over the water, m/s: turn 8 | 5.2 | 5.3 | 4.5 | 2.3 | 3.3 | 5.4 | 6.0 | 5.4 | - |
| over the water, m/s: turn 1 | 5.6 | 5.4 | 4.9 | 3.5 | 3.6 | 7.4 | 7.3 | 5.1 | - |
| over the water, m/s: 8 in the running sea | 5.1 | 5.1 | 4.0 | 2.6 | 3.3 | 5.3 | 6.6 | 5.5 | 3.1 |
| over the water, m/s: fast1 | 5.9 | 5.9 | 5.6 | 3.8 | 2.3 | 3.0 | 5.8 | 6.5 | 7.1 |
| shoulders against the hips, deg: turn 9 | 12 | 45 | 52 | 51 | 50 | 29 | -8 | -27 | - |
| shoulders against the hips, deg: turn 8 | -50 | -50 | -36 | 1 | 41 | 46 | 21 | 1 | - |
| shoulders against the hips, deg: turn 1 | -52 | -50 | -29 | 6 | 36 | 23 | -8 | -13 | - |
| shoulders against the hips, deg: 8 in the running sea | -51 | -50 | -35 | 5 | 44 | 49 | 24 | 1 | -10 |
| shoulders against the hips, deg: fast1 | -51 | -48 | -25 | 14 | 49 | 43 | 10 | -29 | -39 |

**What makes the turn, read from these and from the passing turns of step 2:**

1. **The push comes 0.3 to 0.1 s before the highest nose** (1.7 to 2.0 body weights over 0.18 s, the clips 1.45 to 1.86) and is over by 0.1 s after it.
2. **The shoulders cross in a quarter of a second.** In turns 8 and 1, as in `fast1`, they are held 50 degrees up the wave until 0.2 s before the highest nose and stand 36 to 50 to the beach at it: about 90 degrees in 0.3 s, which throws the board the other way. In turn 9 they are already on the beach's side at -0.3 s and only come back after the top.
3. **The upper body goes sideways to the beach before the top** (5 to 66 degrees at the highest nose) **and the hips keep rising**, so the board turns over under a body that is on its way.
4. **What three acts cannot say, in all five passing turns: the shoulders turn back while the board still comes over.** They are told to the beach's side from 0.3 to 0.1 s before the highest nose, and by 0.2 s after it they are told back by 2 to 3 rad. In three acts the way back waits for the nose to have come down. The upper body to the side does it in four of the five (told to the wave's side before the top, to the beach's side after). Feet and weight along the board do something else in each turn: no common order. The legs cannot be read after the throw, they always folded to Low's depth there ("Which code these rides rode").

**What the player does in them:** a low turn in Low or Crouch, begun 0.1 to 0.8 s after the stand and held 1.1 to 1.4 s, the stick home, the button 0.38 to 0.78 s before the highest nose, the stick thrown to the other side 0.07 to 0.2 s before it. How wide the door is, from 35 passing plans on the five arrivals (count of those still whole): button and throw 0.03 s later 0, 0.03 s sooner 11, 0.07 s sooner 2; the start 3 cm along the wave 25 and 18, 3 cm in or out 11 and 1, 25 cm any way 2 to 8.

## J: the balance judged later while the turn is on (the coordinator's test; written down 30 December, 23:32 UTC, before its rides)

The capture test ends a ride as soon as the capture point is past what the feet can still catch: a forecast. In the coordinator's ride in the running game one of these turns came round when that forecast had to stand for 0.3 s before it counted. So here, on the bench only (`tools/late.ts`; `tools/flat-late.diff` puts it into the wall test's own ride tool; nothing in `src/`): J0 as the game; J1 it counts after 0.15 s without a break; J2 after 0.3 s; J3 never while the wall's turn is on. All other tests stay, and once the turn is over the game's rule holds at once. One ride tells all four, since a verdict changes nothing of the ride before its end.

**Expected.** (1) The thirteen close rides of the best turns: whole in 4 of 13 under J0, 6 under J1, 7 under J2, 7 under J3: under the 8 that would take it further. The ends after the nose is level are the posture test's and stay. (2) The wall test's high throws: 3 of 100 under J2, because two thirds of them end by the capture test but most are pressed off sideways and do not come back. (3) Where the turn does not come round the surfer is held on for 0.15 to 0.2 s longer, in one ride of four with the hips or the chest under water. (4) The ordinary Snap has no wall's turn, so nothing can change.

**What came out (31 December, 01:18 UTC): a later verdict does not make the turn.** Not taken into step 3.

| | J0, as the game | J1, 0.15 s | J2, 0.3 s | J3, never while the turn is on |
| --- | --- | --- | --- | --- |
| free body, 9 turns, 13 close rides each: whole in both views, of 117 | 39 | 40 | 40 | 40 |
| three acts (step 1), 10 turns: whole, of 130 | 40 | 41 | 41 | 41 |
| the wall test's high throws, 299: whole in both views | 0 | 0 | 0 | 0 |
| of these the nose level again on loaded feet | 0 | 0 | 0 | 0 |

- Every turn stays far from 8 of 13; the best have 6. One more ride of the 247 comes round, from arrival 2, whose forecast stood for two ticks only.
- The capture test falls first in 101 of the 168 close rides that fail, but the posture test ends the same rides 0.15 to 0.3 s later (`balance posture`, `lost board posture`). Of the 299 high throws the nose comes level in 18 before a physical end, 0.67 s after its highest, with no weight on the feet. So there the forecast was right.
- What it costs: of the close rides that do not come round 89 are held on, 0.30 s in the middle under J2, 15 of them with hips or chest 5 cm or more under water. Of the high throws 180 are held on, 106 of them in the water.
- The high throws were drawn at random from 2,790 that ended before the nose was level (F1 to F5 have 2,869 different throws that went up 35 or more; 79 came level). 298 of the 299 end at the same moment as the stored rides. One of the 300 was lost with its trunk.
- The ordinary Snap has no `wallTurn` at all (`AttachedRider` makes it only for `snapMove=wall`), so the rule has nothing to act on; its 168 hands were therefore not ridden again.
- **Step by step.** Arrival 2, 3 cm to the side (comes round only under J1 to J3): 0.20 s after the highest nose the capture point is 22 cm past the edge with 18 cm to catch it. Two ticks later the test lets go, not because the point came back (it runs on to 1.3 m) but because the body's weight is over the feet again: the body has swung from 66 degrees back to 14. Arrival 1, 3 cm in (does not): at the same moment the point is 92 cm past with 26 to catch it, the body has swung from 71 degrees to one side to 36 on the other in 0.2 s, the hips are down to 20 cm over the water, and 0.15 s later the posture test ends it.
- So what ends the good turns is one movement: **the body whips over to the other side faster than the board comes round under it.** In the turns that hold, the body comes back to upright and stops there.

## Step 3b: steering back onto the found turn (the coordinator's idea; written down 31 December, 01:25 UTC, before its rides)

A found turn is a plan in time: an arrival 3 cm or 0.03 s off runs away from it. Here the body steers back onto it, on arrivals 1 and 8. `tools/steer.ts` rides, `tools/steer.py` learns:

1. 260 rides with a small random miss: the start up to 5 cm off along and in, button and throw up to 0.05 s, every part of the plan up to 3 degrees off for the whole turn, and a random correction every 0.05 s on top, so that the rides tell what a correction does.
2. For every 0.05 s of the turn a rule is fitted: what is off now (32 things: the board's lie, place, speed and spin, where the hips are over it and how they move, trunk, twist, legs, ankles, fold, the felt force) and the last three corrections give what is off 0.05 s later. A fifth of the rides at a time is held back to see how good the rule foretells.
3. From the moment the board is 45 below backwards a linear quadratic regulator makes the answers, with what was felt 0.1 s ago carried on to now by the same rules. The corrections go into the same six told numbers as before, so the body's paces and limits are the game's. Then 160 rides more under those answers, and again, three times; the best table is chosen on 60 rides like the training ones, not on the counted ones.
4. Counted strictly, both views: the 13 close rides of before, and 40 fresh ones up to 10 cm, 0.1 s and 5 degrees off.

**The coordinator's lines:** worth going on from 9 of 13 on both turns and 16 of 40; not worth it under 6 of 13 or 6 of 40.

**Expected:** 7 of 13 on arrival 1 and 8 on arrival 8, 8 of 40 fresh ones on each: between the lines. After the board has gone up on its edge a miss doubles in 0.1 s and a third of it cannot be foretold.

**What came out (31 December, 02:40 UTC): it helps near the found turn and not further off.** Whole in both views, as it stands and steered:

| | arrival 1 | arrival 8 |
| --- | --- | --- |
| the 13 close rides | 3, steered 6 (all 6 pass) | 5, steered 6 (all 6 pass) |
| 40 fresh ones, up to 10 cm, 0.1 s, 5 degrees | 4, steered 4 | 6, steered 8 |
| 60 like the training ones (the table was chosen on these) | 4, steered 18 | 17, steered 31 |
| not foretold of what is off 0.1 s later | 13 to 30 % | 12 to 28 % |
| a miss grows by itself in 0.1 s, on average over all directions | 1.0 to 2.1 times | 1.1 to 1.5 times |

So the upper lines are missed on both, and arrival 1 is under the lower one.

**What it can and cannot do.** It helps with misses up to 5 cm at the start, 0.05 s in the moments and 3 degrees in the plan together: 18 and 31 of 60 such rides stay whole, 4 and 17 without it. With misses up to 10 cm, 0.1 s and 5 degrees together it does nothing: 4 and 8 of 40, 4 and 6 without it. The rules foretell well enough, so this does not say that no body can do it.

**Two small runs to close it** (31 December, 04:31 UTC), both with senses that are not late, a thing no body has:

- Late senses are not what stops it. Arrival 1: 8 of the 13 close rides (6 with late senses), 1 of 40 fresh ones. Arrival 8: 4 of 13 and 2 of 40, worse than with late senses and worse than not steered: the table that looked best on the training rides (24 of 60) did not hold on others.
- One kind of miss at a time, at the large size, 40 rides each, as it stands and steered. The start alone: 4 and 28 on arrival 1, 18 and 4 on arrival 8. The moments alone: 3 and 15, 8 and 8. The plan alone: 4 and 7, 8 and 11. So on arrival 1 a wrong place is what steering mends best, and nothing holds on both arrivals.

The matter is closed here (the coordinator, 31 December).

**December's tries of this kind** (`../wall-turn/answers.ts`, `foresight.ts`, on the old hull and a test wall): a table made by moving everything a little to both sides held 21 of 30 arrivals that nobody held without it, but knew all without delay. New here: today's board and the real wall, the senses 0.1 s late, rules fitted from whole rides with ordinary misses instead of tiny pushes (no blow to be hidden from the body's memory), the misses in the player's moments, and the corrections given only through what the turn's rule can already tell the body.

## Step 3: one setting for many low turns (expectation written down 31 December, 02:56 UTC, before the count on fresh low turns)

The search: 12 low turns at once, 3 on each of 4 waves, the nose no more than 35 below the crest's line as the crest is 4.5 m behind the body, each with the button as told and one of three moments 0.03 s apart. It never saw the fresh ones: 100 other low turns, on six waves.

**Expected of 100 fresh low turns, button and throw as told:** the best rule 15 whole and 2 good, the free body 8 whole and 3 good, no pass or one. With the button 0.1 s sooner or later half of that. The coordinator's lines: 15 expected, under 5 not worth building.

**What came out (31 December, 04:53 UTC): 9 of 100, none of them good.** On the bench, 6 waves, every count in both views. Of 100 low turns: whole / good / pass, and the noses of the whole ones as told.

| setting, all found on the 12 low turns | as told | 0.1 s sooner | 0.1 s later | noses of the whole ones, deg at height |
| --- | --- | --- | --- | --- |
| best rule in three acts | 9 / 0 / 0 | 13 / 0 / 0 | 7 / 0 / 0 | 22 at 0.45, 18 at 0.31, 18 at 0.51, 15 at 0.21, 14 at 0.18, 13 at 0.34, 12 at 0.39, 11 at 0.30, 4 at 0.27 |
| the middle of that search | 9 / 0 / 0 | 11 / 0 / 0 | 7 / 0 / 0 | 20 at 0.43, 18 at 0.30, 17 at 0.49, 17 at 0.48, 15 at 0.20 and lower |
| best rule that waits for the wall | 7 / 0 / 0 | 2 / 0 / 0 | 4 / 0 / 0 | 29 at 0.48, 25 at 0.65, 25 at 0.50, 21 at 0.49, 18 at 0.60, 18 at 0.44, 0 at 0.18 |
| free body, most whole | 8 / 0 / 0 | 14 / 0 / 0 | 8 / 0 / 0 | 28 at 0.53, 27 at 0.28, 24 at 0.56, 21 at 0.17, 20 at 0.39, 20 at 0.33, 19 at 0.34, 11 at 0.47 |
| free body, most good | 7 / 1 / 0 | 4 / 0 / 0 | 2 / 1 / 0 | 38 at 0.58, 30 at 0.47, 25 at 0.46, 23 at 0.40, 23 at 0.45, 20 at 0.15, 13 at 0.47 |
| free body, middle | 7 / 0 / 0 | 4 / 0 / 0 | 3 / 0 / 0 | 34 at 0.67, 31 at 0.48, 29 at 0.47, 29 at 0.45, 28 at 0.28, 28 at 0.51, 23 at 0.22 |

- Fewer than expected (15 and 8), above the line of 5 for whole turns and at nothing for good ones: **one setting gives low, round turns and no top turns.** The search on the 12 had the same picture: 1.4 to 3.4 of 12 whole on average, 5 or 6 in the best single tries, good 0 to 2.
- The rule's best by wave: 1 of 12, 2 of 12, 2 of 22, 4 of 24, 0 of 15, 0 of 15. Of the 79 that point no more than 35 below the line: 8.
- Falls: with the best rule 97 of the 100 fall within 0.7 s of their highest nose (the bench stops a ride there), half of them within 0.23 s; the free body 90, the rule that waits 92. That is what ends the turn: 90 of the 100 never point 45 below after coming level on loaded feet.
- 46 of the 100 come round under at least one of the 33 tries (11 settings, three moments each). So half of them can be turned, each by another movement.
- The first search of this step (another 12 low turns) was stopped: 4 of its 12 pointed 38 to 53 below the line and hardly ever came up.

## The found turns in the game's own running sea (written down 31 December, 02:56 UTC, before the first ride)

Seven files in `found/turns/` (`tools/turns.py` writes them): the sea, the start, the hand of the low turn, the moments of button and throw and the body's plan over time, in plain units. `tools/running.sh <address file> <out folder> [names]` rides them in the sea that the game runs itself, where the surfer pushes the water. The clock is the search's: the crest 4.5 m behind the body, read there from the low turn ridden alone.

**Expected:** the crest within 0.05 s of the bench's moment. As told, 2 of the 7 whole in both views; with the button and the throw also 0.03 and 0.07 s sooner or later, 4 of the 7 whole at one of the five moments. In the bench 3 to 8 of 13 close rides hold, and the running sea is a miss of its own.

**What came out (31 December, 04:05 UTC): two of the seven come round there, one of them good.** Three of 25 rides are whole, one is good, none is a pass. The two `climb5` turns on Big 2, wave 5 cannot be ridden there with these keys: after 8.7 s of riding the surfer falls, before the wall.

| turn, moment | highest nose, at height (bench) | ended by | s after the highest nose | nose then, beach / above | body from upright, + to the beach | light feet, s | 45 below in both views |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1, 0.07 s sooner | 45 at 0.57 (47) | posture | 0.25 | 13 / -12 | 151 | 0.25 | neither |
| 1, 0.03 s sooner | 48 at 0.62 (47) | posture | 0.23 | 18 / -8 | 148 | 0.23 | neither |
| 1, as told | 51 at 0.70 (47) | posture | 0.27 | 13 / 1 | 143 | 0.27 | neither |
| 1, 0.03 s later | 43 at 0.65 (47) | capture | 0.17 | 12 / -40 | -25 | 0.00 | neither |
| 1, 0.07 s later | 54 at 0.86 (47) | capture | 0.17 | 36 / -24 | -38 | 0.00 | neither |
| 2, 0.07 s sooner | 44 at 0.88 (47) | capture | 0.12 | 32 / -23 | 75 | 0.00 | neither |
| 2, 0.03 s sooner | 48 at 0.96 (47) | capture | 0.15 | 27 / -25 | 30 | 0.00 | neither |
| 2, as told | 31 at 0.56 (47) | capture | 0.02 | 34 / 12 | 46 | 0.00 | neither |
| 2, 0.03 s later | 45 at 0.99 (47) | capture | 0.00 | 45 / 5 | 35 | 0.00 | neither |
| 2, 0.07 s later | 41 at 0.84 (47) | capture | 0.00 | 41 / 11 | 28 | 0.00 | neither |
| 5, 0.07 s sooner | 29 at 0.40 (46) | posture | 0.32 | -78 / -79 | -42 | 0.17 | down in both views after 0.25 s, but only 0.29 on the feet on the way |
| 5, 0.03 s sooner | 42 at 0.60 (46) | posture | 0.30 | -60 / -60 | -29 | 0.13 | down in both views after 0.27 s, but only 0.24 on the feet on the way |
| 5, as told | 53 at 0.85 (46) | capture | 0.57 | -33 / -65 | 0 | 0.28 | round from above, not down for the beach |
| 5, 0.03 s later | 62 at 0.99 (46) | capture | 0.33 | -8 / -14 | 24 | 0.08 | neither |
| 5, 0.07 s later | 58 at 0.99 (46) | posture | 0.63 | -2 / -21 | -15 | 0.45 | neither |
| 6, 0.07 s sooner | 18 at 0.28 (33) | capture | 0.20 | -17 / -59 | -13 | 0.00 | round from above, not down for the beach |
| 6, 0.03 s sooner | 20 at 0.33 (33) | capture | 0.23 | -18 / -59 | -25 | 0.00 | round from above, not down for the beach |
| 6, as told | 24 at 0.47 (33) | posture | 0.38 | -164 / -122 | -44 | 0.15 | **whole**, 0.28 s |
| 6, 0.03 s later | 30 at 0.59 (33) | posture | 0.38 | -163 / -117 | -47 | 0.15 | **whole**, 0.30 s |
| 6, 0.07 s later | 35 at 0.78 (33) | posture | 0.47 | 143 / -105 | -75 | 0.25 | round from above, not down for the beach |
| 8, 0.07 s sooner | 51 at 0.85 (50) | posture | 0.22 | 15 / -9 | 136 | 0.23 | neither |
| 8, 0.03 s sooner | 41 at 0.73 (50) | posture | 0.60 | 152 / -126 | -160 | 0.32 | **whole and good**, 0.30 s |
| 8, as told | 42 at 0.84 (50) | capture | 0.38 | 131 / -97 | -66 | 0.17 | round from above, not down for the beach |
| 8, 0.03 s later | 45 at 0.96 (50) | posture | 0.47 | 111 / -104 | -91 | 0.30 | round from above, not down for the beach |
| 8, 0.07 s later | 44 at 0.95 (50) | capture | 0.00 | 44 / 16 | 40 | 0.00 | neither |

- **The height is there, the coming round is not.** 8 of the 25 reach 45 or more, 9 go higher than the same turn on the bench.
- How the 22 that are not whole end:
  - 8 fall by the balance (`capture`) 0 to 0.17 s after the highest nose, with loaded feet, the nose still 12 to 45 up: all five of turn 2, two of turn 1, one of turn 8.
  - 4 lose the feet at the highest nose (turn 1 as told and sooner, turn 8 at 0.07 s sooner): the body goes over toward the beach, 136 to 151 degrees from upright within a quarter of a second, the nose still 13 to 18 up.
  - 8 come round further, 6 of them to 59 or more below the crest's line from above, but not down for the beach.
  - 2 are 45 below in both views after 0.25 and 0.27 s (turn 5, sooner), but the feet carry only 0.24 and 0.29 of the weight on the way; the count asks for 0.35.
- **Why it differs from the bench.** The same hand stands up within 0.03 s of the bench's moment. Then the surfer pushes the water, which a recorded sea cannot know. At the button the board lies 16, 26, 12 and 38 cm from its bench place (turns 1, 2, 5, 8; `tools/apart.py`) and the crest comes 0.02 to 0.05 s sooner. On the bench 25 cm breaks nearly every found turn too.

### Later rides there: the owner's address of today, how wide the door is, and today's code

- **The address changes nothing.** The 25 rides had the older address (`lipThrow=steep` missing). Arrival 8 at 0.03 s sooner with that switch, and five of its moments with the whole address of 31 December (`snapMove=wall` in place of `light`), are the same rides to the last digit. The rides below have that address.
- **How wide the door is.** Arrival 8 is whole at two moments next to each other, 1/60 s apart, and not at the three around them. It also stays whole and good from three of four starts moved by 3 cm. Moved 3 cm out to sea the surfer stands up 0.10 s sooner and none of the three moments holds. Arrival 6, whose turn is lower, holds from every start as told.

| turn, the start | 0.07 s sooner | 0.05 | 0.03 | 0.02 | as told | 0.03 s later |
| --- | --- | --- | --- | --- | --- | --- |
| 8, as found | 51 at 0.85, no | 50 at 0.85, no | **41 at 0.73, good** | **38 at 0.73, good** | 42 at 0.84, no | 45 at 0.96, no |
| 8, 3 cm along to one side | 51 at 0.86, no | | **38 at 0.69, good** | | 44 at 0.88, no | |
| 8, 3 cm along to the other | 50 at 0.83, no | | **39 at 0.68, good** | | 43 at 0.83, no | |
| 8, 3 cm in toward the beach | 48 at 0.75, no | | **41 at 0.66, good** | | **44 at 0.80, good** | |
| 8, 3 cm out to sea | 51 at 0.96, no | | 24 at 0.40, no | | 25 at 0.45, no | |
| 6, five starts as above | | | 1 of 5 whole | | 5 of 5 whole (24 to 31 at 0.46 to 0.63) | 4 of 5 whole (30 to 31 at 0.59 to 0.65) |

  Counted: arrival 8 whole and good in 6 of its 19 rides, all six between 0.03 s sooner and as told; arrival 6 whole in 10 of 15, none good (no nose over 31 in a whole one).
- **Today's code** (28c1edd6d, the legs obey after the throw), the same keys, arrival 8 from its own start: 0.03 s sooner 38 at 0.67, 45 below in both views after 0.28 s, least load 0.41, **whole and good**; 0.02 s sooner 38 at 0.72, 0.28 s, 0.39, **whole and good**; 0.05 s sooner 46 at 0.82, 0.07 s sooner 52 at 0.86, as told 42 at 0.84: not whole. The same two moments as on the older code, the nose 3 and 0 degrees lower.
- **For a film:** `found/turns/arrival-8.today.film.json` (0.03 s sooner, today's code; `arrival-8.film.json` is the same moment on the older code) has the sea, the start, the hand's keys and the body's plan. Seconds after the stand: low turn 0.45, button 2.45, throw 2.94, highest nose 3.15, down in both views 3.43, board lost 3.58; the stand is at sea second 122.30.
- **It is the legs' line and nothing else:** the older code with only that line changed gives the same rides as the whole code of today to the last digit (the four that both rode, every column but the balance bar's reading). Older and newer part 3 to 10 ticks after the throw. So the lean change for a slipping board never acts in this turn.

## Why ordinary low turns do not come to where the found turns began (written down 31 December, 02:56 UTC, before the count)

Every upright low turn with a wall in front (313 on six waves) and the nine arrivals of the list above, all ridden by the hand alone. Read at the first tick at which the water under the board stands at 35 degrees.

**Expected:** the nose below the line separates best (the nine within 25, the middle one of the others at 26), the closing speed square to the wall next; the speed over the water, the height on the wave and the deck's roll little.

**What came out (31 December, 04:55 UTC). Two reads separate best, and the nose is not one of them: how steep the water in front stands, and how fast the board runs over the water.** `tools/why.py`, `tools/tells.py`; the nine on 7 waves, the others on 6.

1. **For most ordinary low turns the wall never comes under the board.** Water of 35 degrees under it: all of the nine, 9 of the search's twelve, 54 of the 100 fresh, 135 of all 305 others. The rest never stand on more than 26 (their middle). Of those 170, 103 fall within a second of the crest being 4.5 m behind, 67 go on and the steep part is not where they are.
2. As the wall comes, middle and in brackets the range of eight in ten:

| | the nine | the twelve | fresh | all others |
| --- | --- | --- | --- | --- |
| nose below the crest's line, deg | 7 (1 to 9) | 1 (-5 to 9) | 4 (-9 to 13) | 3 (-9 to 15) |
| speed over the water, m/s | 6.0 (4.7 to 7.0) | 4.8 (3.9 to 5.3) | 4.9 (3.4 to 6.4) | 4.8 (3.3 to 6.3) |
| crest closing square to the wall, m/s | 4.8 (3.6 to 6.0) | 4.9 (3.0 to 5.7) | 4.5 (3.2 to 6.2) | 4.4 (2.8 to 6.2) |
| height on the wave, 1 the crest | 0.32 (0.28 to 0.40) | 0.36 (0.30 to 0.46) | 0.35 (0.24 to 0.56) | 0.38 (0.27 to 0.55) |
| deck laid over to the wave against the wall, deg | 64 (51 to 76) | 61 (52 to 72) | 68 (50 to 81) | 67 (50 to 81) |

3. No single read of these shuts the others out: the range of the nine holds 73 (nose), 91 (speed), 78 (closing), 83 (height) and 120 (roll) of the 135. 26 of them, on 5 waves, stand inside all five ranges at once. Of all pairs of one of the nine and one other, the nine is the faster in 77 of 100; the other four reads give 34 to 62.
4. **Checked on the 100 fresh ones, where the outcome is known** (46 were brought round by at least one try). The steepest water in front within 0.7 s of the crest being 4.5 m behind: middle 68 degrees for those that turn, 58 for the others, the higher one is the turned one in 79 of 100 pairs. The speed over the water at that moment: 5.5 against 4.8 m/s, 67 of 100. The nose below the line, the closing speed, the deck and the load say little (38, 48, 43, 49). Both together, split at their middles:

| 100 fresh low turns | faster than 5.1 m/s | slower |
| --- | --- | --- |
| water in front steeper than 62 degrees | 22 of 28 can be turned, 134 of 924 rides whole | 13 of 22, 47 of 726 |
| less steep | 9 of 22, 25 of 726 | 2 of 28, 8 of 924 |

Of the nine, 4 stand in the first field, 5 in the two beside it, none in the last. Of all 305 others 78 stand in the first. My expectation was wrong: I had named the nose.

What this cannot say: the nine were picked by hand from rides that had looked good, and "can be turned" means by one of 33 tries, not by the best movement for that low turn.

## On paper: a search that is paid for the share of the near starts (nothing ridden; the coordinator asked, 31 December)

The found turns were searched for one start each; 3 to 8 of 13 close rides hold. The idea: each candidate rides all 13, the score is the share, and beside the plan stand constant gains on what the surfer feels.

**Price.** A ride of a turn costs 0.55 to 0.65 s on one place (3,968 rides in 2,200 to 2,700 s, four or five side by side). A generation of 20 candidates on 13 starts is 260 rides: about 2.7 minutes on one place, 40 s on four. 100 generations are 26,000 rides, about 4.5 hours on one place or 1.2 hours on four, for one arrival. With about 130 free numbers 100 generations only mend a turn that is there; a search from nothing would take several times that.

**What I expect:** 8 to 10 of the 13 it is paid for, 5 to 7 of 13 new ones as close, 2 or 3 of 10 in the running sea.

**What I would do differently:**

1. **New small misses in every generation, the same for all its candidates, and 40 others at the end that no search saw.** In 3b the table that was best on 60 training rides (24 whole) held 2 of 40 others. Thirteen fixed starts would be learned by heart.
2. **Paid by the mean of the capped cost and only then by the share.** From 3 of 13 the count alone is too coarse to climb.
3. **The misses of the running sea and not mine:** 12 to 38 cm in place, 0.35 m/s, the crest 0.02 to 0.05 s sooner, all together, as `tools/apart.py` measured them. 3 cm is not what breaks the turn there.
4. **Fewer numbers.** The plan stays as found and moves by three wide bumps for each of the six parts and the two moments (20 numbers); the gains are constant within each act, on five things the surfer feels: where the crest is, the deck's pitch and how fast it turns, the body's lean, the load. That is about 60 more, begun from 3b's own answers, which held 28 of 40 wrong starts on arrival 1.
5. **The legs after the throw begun at Low's full depth,** which is what they did in every found turn whatever they were told ("Which code these rides rode"), and free from there on: on today's code they obey.
6. **Moments told by the wave and not by a clock.** 0.03 s later breaks every turn. The throw would come when the deck has reached a pitch, the third part when the nose has come back so far: two numbers, and most of the misses in time are gone before any gain acts. I would ride this alone first; it costs one generation.
7. **A gate after 40 generations** (about half an hour on four places): 7 of 13 new close rides, or stop.

## Which code these rides rode: after the throw the turn's legs did nothing (31 December)

**Every ride of steps 1, 2, 3, J and 3b, and the first 25 rides in the running sea, rode an older code than today's game.** The bench was built from the joined code of 30 December, 10:26 UTC (commit 472dc7bd6), with the bench's own additions to the turn (a button that can wait for the wall; readings that move nothing).

- **What was different.** The turn at the wall tells the legs how deep to be. In that code the Snap's own fold counted beside it, the deeper of the two (`compressKept` in `src/physics/AttachedRider.ts`). From the throw on the Snap asks for the full depth of Low for as long as the button is held, and here it is held until 0.8 s after the throw. So **from the throw on the legs were always asked to Low's full depth, and the numbers told to them did nothing**: `legsB` and `legsC` of step 1's rule and every leg number of the free body after the throw. Before the throw they counted.
- **Since commit 05a2c28bb** (30 December, 11:26 UTC) the turn's own legs count while it lasts, and today's game has that. The same keys therefore move the legs differently there: arrival 8 differs from the sixth tick after the throw on.
- **What it means for the counts.** They stand for the surfer they were ridden with: one who folds to Low at the throw. The leg numbers after the throw in `found/` are not found numbers: nothing ever chose them. Whoever wants the old turn on today's code sets them all to 1. That was not ridden.
- **The wall-glide bench rode the same code.** Section 24 of `../wall-glide/README.md`, the 134 low turns (98 and 36 slow arrivals), has the same line: its last bundle (`flat3`, 30 December, 20:41 UTC) and the first of this task are the same to the last line. All its other sections were bundled with that line too. They are only named here, not ridden again.
- **One more change of today's game is not in these rides:** the slowing of a board that only slips under the surfer brings no lean (52cc3d097). Nothing else in `src/physics/` that moves anything differs between the bench's code and the owner's game of 31 December (28c1edd6d) (the balance bar only reads differently). What the slip does to the found turns was not taken apart from the legs.

### The five arrivals and their thirteen close rides, today's code beside the older one

The bench on recorded waves with the code of 28c1edd6d (bundle of 31 December, 04:59 UTC), 44 plans (the passing ones and the best others of step 2, their numbers written to three places), 13 rides each: as found, the start 3 and 25 cm off along and across, button and throw 0.03 and 0.07 s sooner and later. Same keys, same waves, 1,144 rides in all; `tools/codes.py`. No expectation was written down before these. "Whole / pass" is of 13.

| | arrival | its firmest plan, older code: nose at height, 45 below in both views, least load | whole / pass | the same plan on today's code | whole / pass | the firmest there | all plans: older, of | today |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Big 1, wave 1 | 47 at 0.64, 0.30 s, 0.80 | 3 / 3 | 47 at 0.64, 0.28 s, 0.81 | 2 / 2 | 4 / 3 | 13 / 12 of 104 | 8 / 7 |
| 2 | Big 1, wave 1 | 47 at 0.95, 0.35 s, 0.39 | 4 / 4 | 47 at 0.96, 0.33 s, 0.39 | 4 / 4 | 4 / 4 | 23 / 21 of 117 | 18 / 16 |
| 5 | Medium 1, wave 4 | 46 at 0.72, 0.30 s, 0.41 | 6 / 4 | 46 at 0.72, 0.30 s, 0.39 | 6 / 4 | 7 / 4 | 38 / 9 of 104 | 31 / 9 |
| 8 | Medium 2, wave 10 | 50 at 0.84, 0.37 s, 0.38 | 5 / 3 | 50 at 0.84, 0.35 s, 0.38 | 5 / 2 | 7 / 3 | 37 / 21 of 117 | 47 / 18 |
| 9 | Big 2, wave 5 (`climb5-a`) | 49 at 0.80, 0.30 s, 0.38 | 5 / 2 | 49 at 0.80, feet down to 0.23: not whole | 4 / 0 | 4 / 1 | 35 / 13 of 130 | 32 / 5 |
| | together | | | | | | 146 / 76 of 572 | 136 / 55 |

- **The found turns mostly stand on today's code:** 23 of the 44 plans pass there as found, 31 on the older code in the same ride. Four of the five arrivals still pass, on three waves. The nose and its height are the same within a degree; the least load and the seconds move a little.
- **Turn 9 no longer passes as found** (0 of 10 plans, 5 before): in seven of the ten the feet go down to 0.16 to 0.31 of the weight on the way (the pass asks for 0.35), in three they keep 0.39 and lose it before the board is 45 below. Five of its 130 close rides still pass.
- **How firm they are has not changed for the better:** whole 146 to 136, pass 76 to 55 of 572. By the kind of miss, whole of 44 plans, older / today: 3 cm along 32 / 25 and 22 / 20, 3 cm across 15 / 12 and 2 / 2, 25 cm 4 to 9 / 3 to 10, button and throw 0.03 s sooner 11 / 17, 0.07 s sooner 5 / 9, **later never, on either code**.

## One body for many low turns (31 December, afternoon; third order)

**The question.** Does one body that answers what it feels turn many low turns at the steep wall, and not only the one it was found on? One setting for many (step 3) made 9 of 100, felt answers for one low turn ("The turn that holds") made 20 of 40 close rides. Here both are put together.

**What rides.** The code of the owner's game of 31 December, 12:00 UTC (0efd9d283 joined in), the address `../address-2026-12-31-afternoon.txt` with the Snap at the wall (`snapMove=wall`, without `snapLine`). It has the balance of that day (`deckRead=board`). **The waves in sets, which came into the game on the same evening (`seaSets=on`), are left out everywhere here:** the recorded seas are the old rows of waves, and every older count was ridden on them.

### The joined tool gives the older rides (31 December, 15:00 UTC)

- **The bench on the joined code, old address:** arrival 2's searched plan, its 40 stored rides at the end: 40 of 40 the same to the last digit.
- **`tools/skill.ts` beside `tools/hold.ts`:** the same plan told through the new tool with everything it adds left at nothing: 12 of 12 rides the same to the last digit, and 6 of 6 again after the same worker had ridden another wave.
- **The new balance alone changes arrival 2.** The same 40 rides, whole / good / pass:

| | whole | good | pass | nose and height of the whole ones |
| --- | --- | --- | --- | --- |
| before (balance of the morning) | 23 | 18 | 2 | |
| today, the found ride ridden again as what it steers to | 35 | 11 | 0 | 29 degrees at 0.56 |
| today, steering to the found ride of the old balance | 22 | 18 | 5 | 39.5 at 0.72 |
| today, as found, told by the wave | 9 | 3 | 0 | |
| today, as found, by the clock | 6 | 5 | 1 | |

Of the 23 whole ones 21 stay whole, 2 are lost, 14 are new. I had expected 12 whole and 8 good. The old address with `deckRead=board` added gives the same 40 rides as today's whole address, so nothing else in it matters here.

### The low turns, and which are kept out

995 low turns of the older kind on the six waves (the 313 of "Why ordinary low turns" and new ones drawn as those were), ridden by the hand alone on today's balance: 809 bring the crest to 4.5 m behind, 788 of them upright, **508 with a wall in front** (water steeper than 55 degrees within 0.7 s of that moment). These 508 are the pool:

| wave | the search | looks every 10 generations | the gate | the end | the end, waves nobody searched |
| --- | --- | --- | --- | --- | --- |
| Big 1, wave 1 | 79 | 14 | 14 | 17 | |
| Medium 1, wave 4 | 86 | 15 | 13 | 17 | |
| Medium 2, wave 10 | 41 | 5 | 13 | 10 | |
| Medium 2, wave 6 | 41 | 24 | 0 | 6 | |
| Big 1, wave 3 | | | | | 35 |
| Medium 1, wave 3 | | | | | 78 |
| all | 247 | 58 | 40 | 50 | 113, of which 50 are drawn |
| water in front, middle, deg | 64 | 63 | 63 | 65 | 67 |
| over the water, middle, m/s | 5.2 | 5.1 | 5.5 | 5.0 | 5.5 |
| steeper than 62 and faster than 5.1 | 91 | 22 | 17 | 10 | 61 |

A low turn and its twins (the same start on the same wave with another hand) are always in one heap, except that what was left of a start cut for the gate or the end went to the looks, which no generation is paid by. Of the old list 311 of 313 come again on today's balance, none the same to the digit: the crest's moment is more than 0.02 s off in 121, the wall more than a degree in 147.

### What the body feels, and what it is measured against

Seven things, each 0.1 s old: how far the crest is, the nose, how fast it turns, the body's lean, the load, how steep the water in front stands, the speed over the water. Each may move seven parts (shoulders, trunk, feet, the weight along the board, legs, hips, and how far the body leans) before and after the throw: 98 gains. With three bumps for each part, the two moments, what the throw's moment answers, and how the plan's clock goes on after the throw it is 130 numbers.

- **Told by the crest, not by the nose.** The plan's clock starts when the crest is a set time away, as felt. On one low turn the nose told the throw well; over many low turns it comes to the wall anywhere between 9 above and 15 below.
- **What is felt of the crest is smoothed** by a straight line through the last 16 ticks: the raw reading goes in stairs of about 0.3 m.
- **The hand.** The button goes down anywhere from 0.15 s before to 0.05 s after the wave's moment, the hand asks for the throw 0.25 to 0.5 s after that, drawn anew for every ride. The body may hold the throw back for the wave's moment by 0.15 s at most, while the button is down.
- **Measured against** the middle way of the rides that came round, at the same distance of the crest: a tick a row, begun from the comparison below and not from one found ride. One found ride is the way of one low turn; plain numbers would hold only at one moment. The mean of many whole rides is what they have in common, and the search moves it by its bumps.

### Written down before the first ride of the comparison (31 December, 15:47 UTC)

The beginnings (arrival 2's searched plan, the found turns of the other arrivals, step 3's best rules as free bodies), each on 24 low turns of the pool with hands and misses, at three moments: the best has 5 of 24 whole and 1 good. Arrival 2's searched plan 3 of 24, its answers fit its own wall. A rule from step 3 begins better than a found turn.

### Written down before the first generation

**The gate,** after 40 generations, 40 low turns with a wall that no generation used (the line: 10 whole and 3 good): I expect 12 whole and 3 good. What makes me hope: with steep water and speed 22 of 28 could be turned by one of 33 tries. What makes me doubt: a single one of those tries turned 15 in 100 there.

**The end,** 100 fresh ones (the line: 30 whole and 15 good; under 15 whole the road is closed): 25 whole and 8 good, so in between. On the two waves nobody searched a third fewer than on the others. Without the body's waiting for the wave a third of the whole ones are lost. What the lost ones die of: the feet unloaded as the crest arrives, before the nose is level.

### The beginnings side by side (31 December, 16:31 UTC)

Sixteen plans at three moments on 24 low turns, the five closest at twelve more, then the closest on 96, each ride with its own hand and miss (`tools/begins.py`, `tools/pick.py`). 18 of the first 24 low turns came round under at least one of the 156 tries, so most of the pool can be turned.

| plan, 96 low turns of the pool (another draw in brackets) | whole | good | nose of the whole ones, at height |
| --- | --- | --- | --- |
| arrival 2 searched, 0.05 s sooner, measured against its found ride | 11 (16) | 0 (1) | 14 at 0.41 |
| the same against the mean way of its own whole rides | 12 | 0 | 15 at 0.39 |
| the same, its answers taken away | 11 | 0 | 15 at 0.45 |
| arrival 2 as found, told by the wave | 9 | 0 | 15 at 0.38 |
| step 3's free bodies, the best of four | 6 (8) | 0 (1) | 27 at 0.44 |
| the same with arrival 2's answers | 4 | 0 | 28 at 0.53 |

- **My expectation did not hold.** On the first 24 a rule of step 3 had 9 whole (none good) and a free body 2 good; on 96 arrival 2's plan turns the most, and nothing is good. No beginning is better than the others by more than the draw.
- **Arrival 2's answers do not carry over:** without them as many come round. What the 13 close rides taught is about that wall.
- **The search begins from arrival 2's searched plan,** 0.05 s sooner, measured against the mean way of its 61 whole rides on 29 low turns (`tools/way.py`).
- **The price is changed in one place:** the cap on a ride's cost is 16 and not 8 (the bonuses doubled with it). Three rides of four cost more than 8 here (middle 12.7), and a search does not see a difference above the cap.

**Before the first generation, 16:31 UTC, I lower my expectation for the gate to 10 whole and 2 good of 40:** the beginning has 12 in 100 whole and nothing good, where I had thought of 20.

### Which way the board points decides, and the body did not feel it (31 December, 16:43 UTC)

The rides of the comparison, two draws of 96 low turns, by the nose's angle against the crest's line from above as the crest is 4.5 m behind (- down the wave). The crest's line is the straight one of the game's gauge, not a local bend.

| the board points | rides | come round by arrival 2's plan | by any of the plans |
| --- | --- | --- | --- |
| more than 42 down | 38 | 2 | 2 |
| 42 to 14 down | 105 | **25** | 41 |
| less than 14 down, or up the wave | 49 | 1 | 9 |

- **It is not the shadow of the crest's closing speed.** Each of the 87 rides outside set beside the three inside that are closest in closing speed: 3 come round, the like of them inside 23; closest in closing speed, speed over the water and wall together: 21.
- **Most low turns point the right way already.** Of the 508: 302 point 42 to 14 down, 423 between 50 and 5 down.

| 508 low turns | Big 1, 1 | Big 1, 3 | Medium 1, 3 | Medium 1, 4 | Medium 2, 10 | Medium 2, 6 |
| --- | --- | --- | --- | --- | --- | --- |
| 42 to 14 down, of | 68 of 124 | 25 of 35 | 48 of 78 | 73 of 131 | 51 of 69 | 37 of 71 |
| 50 to 5 down | 97 | 32 | 66 | 109 | 61 | 58 |

- **So the body gets it:** the nose against the crest's line and how fast that turns (1 = 8 deg and 60 deg/s), 0.1 s old like the rest: nine feels, 160 numbers. The way it is measured against has the two as well, from the same 61 whole rides.
- **The search with seven feels stopped after 10 generations** (blind draws; its middle on the 40 look rides: 7 whole, 1 good). The search with nine goes on from its middle, the new answers at nothing. On the new worker the old plan rides as before: 96 of 96 the same to the last digit, with 130 numbers and with the 160.
- **Each generation's 24 low turns are drawn anew: 16 that point 42 to 14 down, 8 of all the others.** The gate's 40 and the end's 100 stay as they were drawn; counts are told apart for "in" (42 to 14 down), "near" (50 to 42 and 14 to 5) and "out". The gate's 40: 26 in, 7 near, 7 out.

- **Most of what comes round is no top turn** (the coordinator's count): of the 28 whole tries of arrival 2's plan 19 have the nose under 20 degrees. From here on a third count stands between the two: **real** = whole in both views, the nose 20 or more, at half the height or more. Fewer than 5 real ones of 40 at the gate stops the search too.
- **A flat whole turn could win a generation, so its pay is changed.** Over 1,440 rides of the comparison a whole turn from under 20 degrees cost 7.2 in the middle and got the bonus besides; one that rose to 30 at half the height and did not finish cost 8.6. Now a flat whole turn costs 8.6 at least, the more the flatter, and the bonus is paid for real turns (2) and good ones (4 more), no longer for whole ones.

**Written down before its first generation (16:58 UTC):** at the gate 11 whole, 5 real and 3 good of 40; of the whole ones 10 in, 1 near or out.

### The gate (31 December, 18:01 UTC): 2 whole, none real, none good. It stops there

Forty generations of 22 tries on 24 low turns (21,120 rides), then 40 low turns that no generation and no look had used (one of them twice, two draws).

| | whole | real | good | of these in / near / out |
| --- | --- | --- | --- | --- |
| **the gate, of 40** (the line: 10 whole and 3 good) | **2** | 0 | 0 | whole 2 of 27 / 0 of 6 / 0 of 7 |
| the 40 look rides after 10 generations | 3 | 0 | 0 | 2 / 1 / 0 |
| after 20 | 3 | 0 | 0 | 2 / 1 / 0 |
| after 30 | 2 | 1 | 0 | 2 / 0 / 0 |
| after 40 | 3 | 1 | 0 | 2 / 1 / 0 |

I had expected 11 whole, 5 real and 3 good. The middle cost of a look fell from 9.7 to 8.7 and nothing came of it.

**What breaks it** (`tools/breaks.py`: the beginning and the end of the search once on each of the 247 low turns of the search heap, each ride with its own hand and miss; and arrival 2's own low turn 40 times).

1. **Not the player's hand, and not the sea's misses.** On its own low turn arrival 2's body holds under both:

| arrival 2's own low turn, 40 rides | whole | real | good |
| --- | --- | --- | --- |
| a player's hand and the sea's misses | 28 | 28 | 16 |
| a player's hand alone | 31 | 31 | 31 |
| the misses alone | 29 | 29 | 28 |
| neither (the same ride each time) | 40 | 40 | 40 |

2. **The movement does not carry over to another wall.** On the 247 the same body makes 31 whole, 5 real, none good. By nearness (heading, speed over the water, closing speed, wall, nose, lean, load and deck at the crest's 4.5 m): the nearest 31 low turns 8 whole and 3 real, the next 31 3 and 1, the furthest 30 1 and none.
3. **A third is lost before the throw.** 89 of the 247 end between the button and the throw, by the balance; 69 of these surfers stand longer when nothing is pressed. The first act (feet, weight and shoulders of arrival 2) throws them on another wall.
4. **The search went the wrong way.** From its beginning to its end on the 247: whole 31 to 16, real 5 to 2, mean cost 11.4 to 10.8. Rides that rose to 30 degrees at half the height: 26 to 80, but they do not come round. With so few that come round the mean cost of the lost ones decides, and it is cheaper to be lost high than low.
5. **Direction and speed together** (the beginning on the 247, whole / real): pointing 14 to 42 down with 5.6 m/s or more 10 / 3 of 54; 4.9 to 5.6 7 / 1 of 46; slower 4 / 0 of 36; pointing elsewhere 10 / 1 of 111. Both help; the best field is still 3 real of 54.

### A movement of its own for each of twelve low turns, then for six (31 December, 18:10 to 19:10 UTC)

The body can answer what it feels on its own low turn (arrival 2's holds in 28 of 40 under other hands and misses), so the plan became a small set of movements in place of one body. `each.py` searches one low turn for itself: 12 generations of 64 rides. Twelve were drawn from the search's own 247. "Real" is whole in both views from a nose of 20 degrees or more at half the height or higher; a turn from a flatter nose is no top turn. A movement holds when at least 8 of 16 rides under the hand's own misses are real.

| The low turn arrives | Real of 20 near rides (the hand's and the sea's misses) |
| --- | --- |
| fast (5.3 m/s or more over the water) and 14 to 42 degrees below the crest's line | 15, 8, 2, 1, 0, 0 |
| pointed so, but slower | 0, 0, 0 |
| pointed elsewhere | 0, 0, 0 |

The six fast ones went on for 14 generations, paid by the order "a lost ride is never cheaper than one that comes round; first on the feet until half a second after the highest nose, then real, then higher". With the hand's misses alone, 16 rides each: **16 (7 good), 14 (13 good; the first search's movement, the second one's was worse), 4, 1, 0, 0. Two of six hold.** The first is Medium 2, wave 6 (Low, stick 0.1 s after the stand, 1.1 s long): the nose at 33 degrees at 0.63 of the height. The second is Big 1, wave 1 (Low, stick after 0.3 s, 1.26 s long).

So a movement can be found for a low turn that brings the surfer there fast and well pointed, and not even then for each.

### Which hands bring the surfer there (31 December, 19:00 UTC)

The 995 low turns were ridden once each by the hand alone; 313 of them came from a list that had been chosen before, so shares are counted only on the 682 drawn at random over six waves. There 96 (14 of 100) arrive on their feet, fast and pointed 14 to 42 degrees below the crest's line, with the crest 4.5 m behind the body; 75 of these also have a wall of 55 degrees or more.

| Hand | Arrive so |
| --- | --- |
| stick within 0.4 s of the stand, held 1.2 to 1.5 s | 21 of 51 (Crouch 11 of 24, Low 10 of 27) |
| stick after 0.1 to 0.5 s, held 1.1 to 1.5 s | 31 of 95 (Crouch 18 of 43, Low 13 of 52) |
| stick 0.7 s or later | 22 of 301 |
| held 1.7 s or longer | 5 of 183 |

The early stick gives the speed (median 5.9 m/s with the stick within 0.3 s, 4.5 from 0.9 s on), the length gives the direction (34 degrees below the crest's line at 0.7 to 1.1 s, 1 at 1.7 s and more). Crouch or Low makes no difference (49 of 342, 47 of 340). The wave does: Medium 2 wave 6 gives 6 of the 6 low turns with the first hand, Medium 2 wave 10 none of 11, Big 1 wave 3 none of 5.

### Where the speed goes (31 December, 19:40 UTC)

247 of the 682 low turns drawn at random (37 to 44 on each of the six waves; not the search's heap, which happens to be as large), ridden alone by the hand, with the speed over the water kept in a ledger, tick by tick (`top.ts`, `J.path`; read by `spent.py`). Per kilogram of surfer and board, with w the velocity of their common middle over the water at the board: the change of w²/2 is the work of the water rubbing along the hull, of the water pressing on it, of the fins and rails (the slip sideways), of the water on the body, less the height climbed, plus the height the water itself rises under the board, less what the water ahead moves otherwise. The sum closes: what is left over is 0.0 to 0.1 J a kg on the average, 4 in the worst ride. 185 of the 247 have the crest come within 4.5 m, 178 of them upright, 41 fast and well pointed. "On the flat" is where the water under the board stands at less than 6 degrees; that is from 6 to 7 m in front of the crest on.

Same wave against same wave, the 41 less the other upright ones, J a kg:

| | Time | Hull | Fins and rails | Height | Wave | All |
| --- | --- | --- | --- | --- | --- | --- |
| on the slope, stick not held | -0.29 s | +4.5 | +0.6 | -2.0 | -7.5 | -4.5 |
| on the slope, stick held | +0.31 s | -3.9 | -0.7 | +3.1 | +9.2 | +7.8 |
| on the flat, stick held | -0.47 s | +6.6 | +0.5 | +0.3 | +2.1 | +9.5 |
| on the flat, stick not held | +0.23 s | -2.8 | -0.3 | -0.9 | -1.9 | -5.9 |
| together | -0.21 s | +4.4 | +0.1 | +0.5 | +1.8 | +6.9 |

- **They lose it in the turn, because they make the turn on the flat.** The others hold the stick there half a second longer. On the slope the wave and the way down give about three times what the hull takes; on the flat nothing gives.
- **It is the hull, and there the water pressing on it.** Along a whole ride the pressing takes 29 J a kg, the rubbing 13 to 15, fins and rails 4 to 6, the climb up the wave at the end 3 to 4. The harder the feet are loaded the more it takes: 0.8 m/s² at 1.0 body weight, 1.3 at 1.2, 2.3 at 1.5. The slip sideways is under 3 degrees in 7 of 10 tenths of a second and costs little.
- **All of them ride 2 s on the flat, the good ones too, and lose 38 J a kg there**: from 10 m/s off the slope to 5.9 m/s with the crest 4.5 m behind.
- With the stick held on the slope for 0.6 to 0.9 s, 19 of 31 come fast and well pointed (5.8 m/s), for 0.9 s and more 4 of 6 (6.6 m/s), for less than 0.05 s 7 of 86 (4.6 m/s).

### Written down before the rides (1 January, 04:42 UTC)

The cross table (nine movements on the 85 fast, well pointed arrivals of the search and look heaps, one ride each): 15 of the 85 turned really by some movement, 5 that hold in half of their rides. The fastest arrival any hand can make (`top.ts`, do `freelow`: the stick at ten moments, the legs at five, the weight forward at four, searched from six places on four waves): 7.0 m/s at the best of them with the crest 4.5 m behind, and two places no better than today's best hand. The first act softer with the distance from the movement's own wall: half of the surfers lost before the throw stay up, and no real turn more.

### The cross table (1 January, 04:58 UTC)

Nine movements on the 85 fast, well pointed arrivals of the search and look heaps (38 on Big 1 wave 1, 33 on Medium 1 wave 4, 12 and 2 on Medium 2 waves 6 and 10), one ride each with the hand's and the sea's misses; a movement does not count on its own low turn. Some movement brings 32 of the 85 round whole and 17 in a real turn. Ridden again 12 times with the hand's misses alone, each by its best one or two movements, **3 of the 85 hold in half of the rides** (11, 8 and 7 of 12; all on Big 1 wave 1), beside the two low turns the movements were found on. Picking the movement whose own wall feels nearest turns 4 of the 17. Expected were 15 real and 5 that hold.

- From 6.5 m/s on 6 of 16 are turned, below 11 of 69. 0 of the 9 that point 14 to 21 degrees below the crest's line. The crest's closing speed and the wall's steepness do not tell the turned from the others (54 and 49 of 100 pairs).
- The 85 were ridden once more by the hand alone with their paths, and 45 things looked at 0, 0.15 and 0.3 s after the crest is 4.5 m behind, turned against not turned on the same wave only. Most lie within what chance gives. The one that stands out: the turned are a little way up the wave already (0.15 of its height, those that nothing turns 0.04: 77 of 100 pairs, chance 34 to 67). Slope under the board (1 degree), height still to rise (1.8 m) and how fast the crest comes are the same. An earlier reading with the paths of only 14 of them had given "100 of 100 pairs" for the heading; with all 85 it is 66.
- Counted with the home low turns it is 33 whole, 18 real and 12 good of 85.
- **The first act softer with the distance from the movement's own wall** saves surfers before the throw (lost 19, 13 and 25 of 85 with three movements; 12, 10 and 12 when it is all there at the nearest tenth and gone at twice the middle distance) and adds no real turn (4, 7, 5; then 0, 5, 4). Without a first act at all nearly as many fall (20, 17, 26) and none turns. It is not built in.

### Written down before the rides of the faster arrivals (1 January, 05:12 UTC)

- **Plain hands**, one push of the stick, 252 each from six places: the fastest well pointed one (20 to 42 degrees below the crest's line, upright) at 7.0 m/s in the middle of the six. **Any hand**: 0.5 m/s more at the most.
- **The moment of standing up**, 0.3 and 0.15 s before the game's cue, at it, 0.15 and 0.3 s after: each 0.15 s later costs 0.1 s on the slope and 0.2 m/s; before the cue a third of the surfers do not get up or fall at once.
- **Is a faster arrival turned?** Of those at 6.5 m/s and more 2 in 6 hold again (real in 12 of 16 with the hand's misses alone), no more: speed alone is not the door.

### The moment of standing up (1 January, 05:30 UTC)

180 rides: the six waves, three starts each, the stick at once after the stand and held 1.3 s, in Crouch and in Low (`top.ts`, `do: 'stand'`). The game takes the press before its cue as well, and nobody failed to get up. At the wall, where the crest is 4.5 m behind, the middle of those who are upright:

| The press, against the cue | Seconds on the slope | Speed there | Board below the crest's line | Upright there | Fell within 1 s of the stand | 20 to 42 below, of these 5.3 m/s, 6.5 m/s |
| --- | --- | --- | --- | --- | --- | --- |
| 0.30 s before | 0.95 | 6.45 m/s | 47 deg | 20 of 36 | 2 | 8, 7, 4 |
| 0.15 s before | 0.85 | 6.25 | 43 | 23 | 3 | 9, 7, 4 |
| at the cue | 0.69 | 5.64 | 39 | 26 | 2 | 12, 10, 4 |
| 0.15 s after | 0.55 | 5.31 | 37 | 28 | 2 | 14, 9, 3 |
| 0.30 s after | 0.43 | 5.37 | 32 | 31 | 0 | 18, 12, 2 |

The same place and legs beside each other, both upright: 0.3 s before the cue gives 0.54 m/s and 0.28 s of slope more and points the board 8 degrees further down; 0.3 s after it takes 0.58 m/s and 0.25 s away and points it 6 degrees further up. So the moment of the stand is worth about half a metre a second either way, as much as expected after the cue, and the expectation before the cue was wrong: they all get up. But with the same hand the board of an early stand points too far down and fewer come upright; an early stand needs a longer push.

### New waves, for another computer (1 January, 05:50 UTC)

`zsh docs/research/stability/top-bound/tools/night.sh <folder outside the repository>` from a checkout of this branch with its `node_modules`. Twelve waves nobody has ridden: the first three of Medium 11 and 12 and of Big 11 and 12, at the reef as it is, without sets. Two seas at a time, each about 1 GB of memory and up to 4 GB of disk while it runs. It writes only into the folder; Ctrl-C stops it, the same command goes on with what is missing. One file comes back, `<folder>/top-night.jsonl.gz`; `night.py` reads it.

On each wave three places (42, 48 and 54 m along, 50 m further in than the game's start) and 120 hands, by the time since the stand as a player has them: the stick 0, 0.15, 0.3, 0.45 and 0.6 s after it, held 0.9, 1.2, 1.5 and 1.8 s, in Mid, Crouch and Low, whole and at 0.75. Beside every ride: whether the crest comes and when, the speed, the heading, the wall, the seconds on the slope. Where a surfer comes upright, at 5.3 m/s or more and 14 to 42 degrees below the crest's line, two movements ride on, 8 times each with the hand's misses alone.

The trial on a wave that was known (Big 1, wave 1, 45 m along, 16 rides a movement; stopped in the middle and begun again): 81 of 120 hands come upright, 40 of them fast and well pointed. The two movements give a real turn at least once on 26 of the 40 and on none in half of the rides; the better of the two in 27 of 100 rides at 5.3 to 5.8 m/s, 13 at 5.8 to 6.5 and 7 above that. One wave, one place, and movements that were bred on slower arrivals: no answer yet to the question below.

### The fastest arrival, by a plain hand and by any (1 January, 06:20 UTC)

`top.ts`, `do: 'freelow'`: first 252 plain hands from each place (stick 0 to 0.6 s after the stand, held 0.9 to 2 s, Mid, Crouch, Low), then up to 20 generations of 40 free hands (the stick at ten moments, the legs at five, the weight forward at four), paid for speed with the board 20 to 42 degrees below the crest's line, upright, a wall of 55 degrees. Best ones that point so and stay up, speed over the water with the crest 4.5 m behind:

| Place | The fastest plain hand | Any hand |
| --- | --- | --- |
| Big 1, wave 1, 41.2 m along | 7.8 m/s, 27 below, wall 68: stick at once, 1.6 s, Crouch | 8.1, 29 below, wall 70 |
| the same wave, 54.7 m | 7.1, 29 below, wall 54: after 0.3 s, 1.6 s, Low | 7.2, 22 below, wall 54 |
| Medium 1, wave 4, 44.6 m | 7.0, 31 below, wall 60: after 0.1 s, 1.4 s, Crouch | 7.6, 34 below, wall 55 |
| the same wave, 55.5 m | 5.6, 38 below, wall 29 only | 5.5, 25 below, wall 54 |
| Medium 2, wave 6, 45.4 m (45 m in) | 4.6, 25 below, wall 26 only | 5.4, 29 below, wall 30 only |

As expected the plain hand comes within 0.6 m/s of any hand wherever the place is any good. Nothing is hidden in a cleverer hand; the place and the wave decide more.

### Would more movements help, and could the game try them ahead? (1 January, 06:17 UTC)

`tries.py`: the 85 arrivals of the cross table, no misses, 30 movements each around the three that turn most ('M2w6 a45, first', 'B1w1 a41', 'arrival 2'), steps as in the middle of a search. Arrivals with at least one real turn:

| Movements tried, a third from each | All 85 | Big 1, wave 1 (38) | Medium 1, wave 4 (33) | Medium 2, wave 6 (12) | Medium 2, wave 10 (2) |
| --- | --- | --- | --- | --- | --- |
| 3 | 27 of 100 | 14 | 5 | 3 | 1 |
| 10 | 38 | 17 | 7 | 7 | 1 |
| 30 | 48 | 19 | 13 | 8 | 1 |
| 90 | 55 | 22 | 14 | 10 | 1 |

More movements help, each time at three times the number for some 10 more in 100; which one is right is known only after the ride. One ride from the throw to its end costs 125 ms of computing for 0.43 s of ride (26 steps, 5 ms each, on a full M4 Pro, 22 rides sharing the water they look up), without reading the sea. So one processor core could try about three movements ahead in the time the turn itself takes.

**Trying movements ahead inside the game is closed** (the coordinator, 1 January) with this number: three tries find a real turn on 27 of 100 arrivals, the thirty that find one on 48 would need ten cores of this computer, and on top of that they had no misses, no reading of the sea that is still to come, and no picture to draw beside them.

### Speed falls out, the way up stays (1 January, 06:20 UTC)

The cross table said the fast arrivals are turned more often, the package's trial the opposite. Read together by `why.py`, every wave by itself, ranks within the wave: the share of real turns of the 85 arrivals with 90 movements each (without the 7 home low turns), and of the trial's 40 with 32 rides each. By chance one thing reaches 0.22 and 0.30.

| | The 85 | The trial |
| --- | --- | --- |
| Degrees below the crest's line as the throw begins | -0.25 | -0.44 |
| Metres the board rises in the 0.5 s before it | +0.22 | +0.40 |
| Height on the wave then | +0.16 | +0.44 |
| Metres still to rise | -0.17 | -0.36 |
| Speed over the water | +0.05 | -0.48 |
| How fast the crest comes in that 0.5 s | +0.02 | +0.43 |
| Metres from the board to the crest | +0.03 | -0.33 |

Speed and the crest's pace do not hold from one set to the other; in the trial the fast ones were simply still lower on the wave. What holds in both is that the board is already on its way up. On Big 1, wave 1: the third that rises least (under 0.06 m) 2 real turns in 100, the middle 7, the highest third (0.11 m and more) 17; pointing more than 32 degrees below the line at the throw, 1 in 100. Each of these ties is weak, below what the best of 17 things reaches by chance in the 85 (0.32); they count because both sets agree. Medium 1, wave 4 follows in the pointing only. And too much is no good either: the few that rise 0.3 to 0.4 m and point 6 to 12 degrees below are turned 0 to 2 times in 100.

### Written down before the rides: are arrivals on their way up turned? (1 January, 06:21 UTC)

Picked by the arrival alone: 14 to 30 degrees below the line at the throw, rising 0.04 to 0.25 m in the 0.5 s before it, the highest of their wave by those ranks, no home low turn, two places a wave (Big 1 wave 1, Medium 1 wave 4, Medium 2 wave 6), and as a control the fastest plain hand of all, 7.8 m/s. Each rides the nine movements, then has a search of its own (`own.py`, 24 generations of 14 movements, 8 rides each with the hand's and the sea's misses). The line: real in 12 of 16 with the hand's misses alone on at least half of the six. Six low turns chosen by speed and pointing gave 2 of 6. I expect 3 of 6, and the control not.

### Are arrivals on their way up turned? No: one of six holds, and the control holds too (1 January, 07:30 UTC)

Real turns (the nose 20 degrees or more at half the height or more, whole in both views). "Own" is the movement the low turn's own search ended with, 16 fresh rides with the hand's misses alone and 20 with the sea's as well. "90 tries" is the share from the section on more movements. "Moment" is the same movement with the button held to its best moment within 0.02 s, 24 fresh rides each.

| Low turn | Speed, below the line | 90 tries | The best of the nine, of 12 | Own, hand, of 16 | Own, with the sea, of 20 | Moment, hand, of 24 | Moment, with the sea, of 24 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Medium 2 wave 6, 45 m, after 0.4 s, 1.1 s, Low | 5.4, 33 | 0.27 | 6 | **14** | 13 | 21 | 16 |
| Medium 1 wave 4, 45 m, 0.1, 1.4, Crouch | 6.9, 32 | 0.34 | 5 | 10 | 9 | 22 | 8 |
| Big 1 wave 1, 40 m, 0.4, 1.4, Low | 6.6, 25 | 0.31 | 7 | 7 | 3 | 18 | 15 |
| Big 1 wave 1, 45 m, 0, 1.8, Low | 6.2, 17 | not ridden | 5 | 7 | 2 | 22 | 4 |
| Medium 2 wave 6, 44.2 m, 0.14, 1.41, Low | 5.9, 26 | 0.01 | 3 | 1 | 4 | 1 | 7 |
| Medium 1 wave 4, 43.8 m, 0.36, 1.46, Crouch | 6.3, 25 | 0.00 | 0 | 0 | 1 | 0 | 0 |
| The control: Big 1 wave 1, 41.2 m, at once, 1.6, Crouch | 7.8, 27 | not ridden | 5 | **15** (13 good) | 9 | 23 (22 good) | 6 |

The line was 12 of 16 on three of the six. One holds. The expectation was wrong both ways: three were expected, and the control not. So neither speed nor the way up picks the arrivals that hold; both readings tell a little about which arrivals a movement hits by chance, and no more.

- **What told it best was trying.** Eleven fast, well pointed low turns have both the 90 tries and a search of their own (six from 31 December). The five that none or one in a hundred of the tries turned got 0, 0, 0, 1 and 1 of 16 from their own search; the six with 27 in 100 or more got 4, 7, 7, 10, 14 and 16. (Two of these six are low turns the tried movements were found on.) 38 of the 85 good arrivals have no real turn among the 90.
- **Against the hand alone most of the loss is the moment of the button** (`moment.py`, a grid of 30 hands). The time to the throw hardly matters; the moment does, within 0.05 to 0.1 s. Held to its best moment the movement holds (18 of 24) on four of the six and on the control.
- **With the sea's misses none of the seven holds**, the best two at 16 and 15 of 24. These misses are the running sea's own (the crest 0.02 to 0.05 s sooner or later, 12 to 38 cm away, 0.15 to 0.35 m/s faster or slower).

### Which hand gives an arrival on its way up (1 January, 07:35 UTC)

All 498 arrivals of the 682 low turns drawn at random, ridden again with the path: rising 0.04 to 0.25 m in the 0.5 s before the throw, 14 to 30 degrees below the line then, upright. 47 have it, 29 of them at 5.3 m/s or more.

| Wave | Drawn | Arrive | On its way up | And 5.3 m/s |
| --- | --- | --- | --- | --- |
| Big 1, wave 1 | 204 | 134 | 19 | 14 |
| Big 1, wave 3 | 96 | 34 | 6 | 5 |
| Medium 1, wave 3 | 48 | 47 | 3 | 2 |
| Medium 1, wave 4 | 122 | 121 | 5 | 2 |
| Medium 2, wave 6 | 80 | 76 | 8 | 5 |
| Medium 2, wave 10 | 132 | 86 | 6 | 1 |

The stick within 0.6 s of the stand and held 1.2 to 1.6 s gives it in 13 of 120, every other hand in 16 of 562. Since such arrivals do not hold better, this is no tip for a player.

### Written down before the rides: the running sea, and a table (1 January, 07:41 and 07:45 UTC)

The order: the seven own movements in the game's own running sea; then a table, a movement for the state at the press, grown outward from the movements that hold.

The running sea: 13 starts each, the button 0.125, 0.075 and 0.025 s before the wave's moment and 0.025 s after it, the throw 0.41, 0.28, 0.47 and 0.34 s after the button. I expect the control (the plain hand on Big 1, wave 1) 20 of 52 real, 16 of them at the two middle moments; Medium 2 wave 6 after 0.4 s 35 of 52; Medium 1 wave 4 at 45 m and Big 1 wave 1 at 40 m 15 to 20; the two that had none on the bench, none.

The table: the press by the crest's distance (within 0.05 s), the throw 0.25 to 0.5 s after it, the sea's misses. Ten movements of one family as roots. Three ways of waiting: as now (0.15 s), a long wait (0.9 s), and a press that waits for the crest's clock. I expect real turns as now only from a press at 3 to 3.7 m, the long wait half as many from 4.5 m on, the waiting press the same count from 3.7 m on. Line 1 (16 of the first 40 entries solved; under 10 stop): I expect 18, 8 of them by a neighbour's movement without a search. Line 2 (10 real of 40 on the two waves nobody searched; under 6 stop): I expect 7 with the nearest entry and 6 with a blend; the game's throw and the wall rule 0 to 1.

### The plain hand in the game's own running sea (1 January, 08:01 UTC): 49 of 52 are real

Big 1, wave 1, 41.2 m: the stick at once, held 1.6 s, Crouch. `running.ts` with the movement of its own (`ownturns.py` writes its files), today's code, no waves in sets. Real: whole in both views, the nose 20 degrees or more at half the height or more.

| The button, and the throw after it | Real, of 13 starts | Good (35 degrees) | Nose | At this part of the wave's height | The board on its way up after the press |
| --- | --- | --- | --- | --- | --- |
| 0.125 s before the wave's moment, 0.41 s | 12 | 0 | 26 (25 to 28) | 0.63 (0.59 to 0.64) | 0.37 s |
| 0.075 s before, 0.28 s | 13 | 0 | 32 (30 to 35) | 0.61 (0.59 to 0.64) | 0.30 s |
| 0.025 s before, 0.47 s | 13 | 12 | 36 (34 to 39) | 0.74 (0.68 to 0.78) | 0.35 s |
| 0.025 s after, 0.34 s | 11 | 11 | 38 (36 to 42) | 0.75 (0.70 to 0.78) | 0.32 s |

Down to 45 in both views after 0.23 to 0.28 s. Every ride ends about half a second after the turn. My expectation of 20 was far too low; the bench had said 9 of 20 with the sea's misses.

All seven, each at the same four moments of the button (counts read to the end at 11:15 UTC): three hold, four do not.

| Low turn | Real in the running sea | Good | On the bench with the sea's misses | Nose | At this part of the height | The crest against the recorded sea |
| --- | --- | --- | --- | --- | --- | --- |
| Big 1 wave 1, 41.2 m, at once, 1.6 s, Crouch (the plain hand) | 49 of 52 | 23 | 9 of 20 | 25 to 42 | 0.59 to 0.78 | 0 to 0.017 s later |
| Medium 2 wave 6, 45 m, after 0.4 s, 1.1 s, Low | 52 of 52 | 0 | 13 of 20 | 30 to 34 | 0.52 to 0.77 | 0.034 s sooner |
| Medium 1 wave 4, 45 m, after 0.1 s, 1.4 s, Crouch | 43 of 52 | 7 | 9 of 20 | 31 to 41 | 0.57 to 0.70 | 0 to 0.033 s sooner |
| Big 1 wave 1, 40 m, after 0.4 s, 1.4 s, Low (7 starts) | 8 of 28 | 4 | 3 of 20 | 31 to 40 | 0.76 to 0.95 | not read |
| Big 1 wave 1, 45 m, at once, 1.8 s, Low (7 starts) | 4 of 28 | 0 | 2 of 20 | 32 | 0.66 to 0.67 | not read |
| Medium 2 wave 6, 44.2 m, after 0.14 s, 1.41 s, Low (7 starts) | 0 of 28 | 0 | 4 of 20 | none real | none real | not read |
| Medium 1 wave 4, 43.8 m, after 0.36 s, 1.46 s, Crouch (7 starts) | 0 of 28 | 0 | 1 of 20 | none real | none real | not read |

**Read it with care.** The 13 starts of one low turn all meet nearly the same crest, so they are one draw of the sea's miss and not thirteen. The bench draws that miss anew for every ride, to either side, 0.02 to 0.05 s and 12 to 38 cm each time. So a count on the bench does not foretell the count in the game's one sea: 9 of 20 came round in 49 of 52, 4 of 20 in none of 28, and a solved entry of the table with 13 of 16 in 22 of 39 (below).

For a film: `found/turns/plain-hand-b1-1.film.json` (the nose at 42 degrees at 0.78 of the height). The file has the sea, the start, the hand's keys and what the body is told at every step, which `running.ts` writes with TOLD=1. Seconds after the stand: low turn 0.05, button 2.67, throw 3.03, highest nose 3.17, down in both views 3.42, board lost 3.48; the stand is at sea second 52.97.

### A press that waits for the wave (1 January, 07:59 UTC)

Ten movements on their own low turns, twelve rides a cell with the hand's and the sea's misses, the press by the crest's distance; real turns of 120:

| The button's wait | Press at 3 m | 3.7 m | 4.5 m | 5.5 m | 6.5 m |
| --- | --- | --- | --- | --- | --- |
| As now, 0.15 s at most | 12 | 18 | 6 | 0 | 0 |
| 0.9 s at most | 12 | 18 | 6 | 1 | 0 |
| The press waits, the button goes down by the crest's clock | 11 | 20 | 26 | 24 | 24 |

As expected, and the waiting press brings more than the press at the right distance, since it takes the hand's miss away. So in the table the player says "now, when it comes", from 4 m on at any moment, and the crest gives the button. The key of an entry is what is felt as the button goes down.

### What may differ from a movement's own state (1 January, 08:51 UTC)

Eight movements of the family, each on 60 arrivals drawn from Big 1 wave 1 and Medium 1 wave 4, two rides each with the hand's and the sea's misses and the waiting press: 20 of 960 are real. Together with the rides at home, how much one thing that is felt as the button goes down may be off for the same loss (a logistic fit on the squared distance, `table.py`'s scale): the crest's distance 1.2 m, its closing 4.6 m/s, the nose against the crest's line 14 degrees, its turning 30 degrees/s, the speed 0.9 m/s, the height 0.27, the water in front 14 degrees, the lean 7.6 degrees, the load 0.22. The distance of two states is the middle of the nine in these units.

| Distance from the movement's own state | Real |
| --- | --- |
| under 0.25 (its own low turn, other presses) | 92 of 198 |
| 0.25 to 0.5 | 12 of 196 |
| 0.5 to 1 | 13 of 419 |
| 1 to 1.5 | 3 of 419 |
| more | 1 of 195 |

So a movement seems to hold close by and almost nowhere else. (Corrected at 10:50 UTC below: most of these arrivals have no movement at all, and that is the larger part of it.) From an arrival of one wave to the nearest of 196 on the other wave it is 0.45 (the middle), to the nearest of 40 drawn at random 0.57. A table of forty such movements would therefore give about 2 real turns of 40 on a wave it does not know; it can only reach ten if the movements the table finds hold over a wider distance than these eight.

### The table: 4 of the first 40 entries are solved. It stops there (1 January, 10:21 UTC)

`tools/table.py`. An entry is an arrival and a press; its key is the nine things felt as the button goes down. 1,012 entries of the four searched waves, of which 556 on 411 arrivals feel different from each other. The roots were eight movements of one family; none of them reached 10 of 16 again (8, 6, 6, 5, 5, 4, 3, 1), they lent their movement all the same. Each entry first rides the movements of its four nearest lenders, 8 rides each; no entry was taken that way. Then a search over 32 of the 130 numbers, 12 movements of 8 rides a generation, nine generations at most, ended after four when two of them bring under 12 in 100. Every ride with the hand's and the sea's misses. 22,752 rides, 77 minutes on three places, 570 rides an entry.

| Solved | Press | Real (good) of 16 fresh | Nose, at this part of the height | Searched from, this far away | Rides |
| --- | --- | --- | --- | --- | --- |
| Big 1 wave 1, 41.2 m, after 0.39 s, 1.43 s, Crouch | 4.5 m | 13 (11) | 37, 0.68 | Big 1, 45 m, 0 / 1.8 s, 0.59 | 400 |
| Medium 1 wave 4, 47.7 m, 0.1, 1.39, Crouch | 5.4 m | 13 (3) | 31, 0.60 | Medium 1, 45 m, 0.1 s, 0.61 | 272 |
| Big 1 wave 1, 41.2 m, 0.25, 1.24, Low | 4.3 m | 14 (0) | 29, 0.60 | the first of these, 0.31 | 384 |
| Medium 1 wave 4, 50.9 m, 0.64, 1.41, Low | 4.4 m | 11 (2) | 31, 0.57 | Medium 2 wave 6, 45 m, 0.4 s, 0.31 | 1,008 |

By wave: Big 1 wave 1 2 of 15, Medium 1 wave 4 2 of 16, Medium 2 wave 6 0 of 8, Medium 2 wave 10 0 of 1. By the crest's distance at the press: 3 to 4 m 0 of 12, 4 to 5 m 3 of 18, 5 to 6.5 m 1 of 10; with the waiting press the button goes down 0.65 s before the crest all the same (the middle). I had expected 18. The movements are in `found/movements-table.json`.

**Why, in numbers.** Where the nose points as the button goes down tells it best of the nine things (rank 0.55 with the best generation; one thing in 40 entries reaches 0.31 by chance, the best of nine about 0.43):

| The nose against the crest's line, 0.65 s before the crest | Tried | Solved | Half of a generation real | No generation with a tenth real |
| --- | --- | --- | --- | --- |
| 30 degrees or more below it | 17 | 0 | 1 | 13 |
| 18 to 30 below | 20 | 4 | 9 | 4 |
| less than 18 below | 3 | 0 | 0 | 1 |

- **Too steep down the line: too late for the turn.** Of the rides on the 18 entries that never reached a tenth, 46 in 100 end with the nose under 20 degrees, 24 up there and not round, 17 under half the height, 12 whole and too flat or too low. So 18 of 40 have no movement that this search finds.
- **Ten entries came to half of a generation and four of them passed.** The others stand at 6 to 9 of 16. There the surfer is up and does not come round (35 in 100 of the rides).
- **The sea's miss decides, not the movement.** The twelve movements of a generation ride the same eight misses. In 114 generations that were neither lost nor won, 57 parts of 100 of what differs lie between the eight misses (8 by chance) and 7 between the twelve movements (12 by chance). Of 792 misses 49 in 100 were lost by ten or more of the twelve and 23 in 100 held by ten or more. And these misses move the state by only 0.19 of the table's units (the middle), to either side; no single thing that is felt tells within an entry which miss is lost. So what holds and what does not lie closer together than a table can look up.
- **Speed, the crest's pace and its distance do not separate them** (rank 0.21, -0.03, -0.06), as on the 85.
- Of the solved ones the button goes down with the nose 22 to 26 degrees below the line and turning up at 15 to 20 degrees/s, the water in front at 56 degrees, the crest 2.8 to 3.0 m behind. Of the 411 arrivals 38 point 18 to 30 below and turn up at 12 degrees/s or more then.

**Two of the solved ones in the game's own running sea (11:15 UTC)**, with the press that waits, at 3.7, 4.5 and 5.5 m. I had expected 20 of 21 on the first; that was too high.

| Low turn | Starts | Real | Good | On the bench | Nose of the real ones | At this part of the height |
| --- | --- | --- | --- | --- | --- | --- |
| Big 1 wave 1, 41.2 m, after 0.39 s, 1.43 s, Crouch | 13 | 22 of 39 | 22 | 13 of 16 | 40 to 50 | 0.75 to 0.97 |
| Medium 1 wave 4, 47.7 m, after 0.1 s, 1.39 s, Crouch | 7 | 18 of 21 | 9 | 13 of 16 | 33 to 42 | 0.69 to 0.96 |

The distance of the press changes almost nothing (7, 8 and 7 of 13; 6, 6 and 6 of 7), which is what the waiting press is for. On the first the real turns are at the lip itself, and so are all 17 lost ones: the nose stands at 49 to 51 degrees at 0.94 to 0.97 of the height and the balance goes 0.13 to 0.17 s later. The film file `found/turns/lip-turn-b1-1.film.json` is one of the real ones.

### Can movements be mixed? No (1 January, 10:34 UTC)

Written down before (09:06 UTC): the movement half way between two entries 0.3 to 0.6 apart, on the arrival nearest to their middle, 20 rides each with the hand's and the sea's misses. The coordinator's line: real in at least half as many rides as the parents on their own arrivals, and in clearly more than the parents on that arrival. I expected 3 of 20 mixed, 2 of 20 the parents there, 12 of 20 at home.

Four solved entries give five such pairs, so the six that came to 8 or 9 of 16 are parents too: ten movements, 30 pairs (`tools/mix.py`).

| | Real of 600 | The five pairs of solved ones, of 100 |
| --- | --- | --- |
| The parents on their own arrivals | 322 | 65 |
| The movement half way between, on the arrival nearest to the middle | 21 | 0 |
| The parents as they are, on that arrival (the middle of the two) | 16 | 0 |
| A straight-line fit over the five nearest entries, there | 29 | 0 |
| The nearest entry as it is, there | 22 | 0 |

Half of the parents at home would be 161. The mixture is no better than a parent: it beats both in 3 pairs and is beaten in 5. By that line no fitted answer carries.

### The arrival decides, not the movement (1 January, 10:50 UTC)

The test above has a flaw: the arrival nearest to a middle lies 0.45 away from it, and most arrivals have no movement at all. Two counts on arrivals that do have one (the ten parents), with the hand's and the sea's misses:

- On the parents' own arrivals, 600 rides each: their own movement 308 real, half way to the other parent 213, the other parent's 117. The mixture lies in the middle of the two; nothing breaks between them.
- One left out, 400 rides each: its own movement 208, half way between the two nearest others 139, a fit over the five nearest others 146, the nearest other 132, the middle of all others 127, the farthest 101.

So on an arrival that has a movement, the others' movements do two thirds as well as its own, and which of them it is matters little. Part of it is kinship: nine of the ten were searched within the hour from a few movements of one family, with a price for moving away. On the tenth (Medium 2 wave 6, 44.2 m) the nearest, the half way and the fitted got 2, 3 and 0 of 40, the farthest 19.

### A rule for the right state, on waves nobody searched (1 January, 11:04 UTC): by the line the table stays closed

Written down before any of its rides (10:53 UTC). **A right state**, as the button goes down with the crest 0.65 s away: the nose 18 to 30 degrees below the crest's line, turning up at 12 to 36 degrees/s, the water in front at 45 degrees or more, 4.2 m/s or more over the water. It was fitted on 160 arrivals ridden before, where the 14 it takes were real in 21 of 100 rides with foreign movements and the others in 3. The movement for a state is chosen by its key before it is ridden: the nearest of the ten parents, and the fit over the nearest five. 8 rides each with the hand's and the sea's misses. The coordinator's lines: the taken states real in 30 of 100 on the two unsearched waves and three times the refused ones opens the table again; under 15 closes it. I expected 20 of 100 for all taken, 15 on the unsearched waves, 3 for the refused.

| | Taken: states | Real (good) | In 100 | Refused: states | Real |
| --- | --- | --- | --- | --- | --- |
| All | 40 | 117 (14) of 640 | 18 | 40 | 1 of 640 |
| **The two unsearched waves** | 26 | 57 (2) of 416 | **14** | 20 | 0 of 320 |
| Big 1 wave 3 | 14 | 3 (1) of 224 | 1 | 10 | 0 of 160 |
| Medium 1 wave 3 | 12 | 54 (1) of 192 | 28 | 10 | 0 of 160 |
| Big 1 wave 1 | 5 | 19 (3) of 80 | 24 | 5 | 0 of 80 |
| Medium 1 wave 4 | 3 | 13 (6) of 48 | 27 | 5 | 0 of 80 |
| Medium 2 wave 6 | 5 | 24 (3) of 80 | 30 | 5 | 0 of 80 |
| Medium 2 wave 10 | 1 | 4 (0) of 16 | 25 | 5 | 1 of 80 |

The nearest movement 55 of 320 (28 of 208 on the unsearched waves), the fit 62 of 320 (29 of 208): no difference. Two of the taken come from hands drawn at random, the others from new hands within 1 m and 0.08 s of hands that had come near such a state; the searched waves had only 14, so the unsearched gave 26. They are not 40 separate finds: the 12 of Medium 1 wave 3 come from three hands.

- **The rule refuses well:** one real turn in 640 rides on the refused states. It takes too much.
- **What the rule does not see, found afterwards and not tested:** where the crest closes faster than 5.2 m/s, 2 of 192 were real, as on most of Big 1 wave 3 (6.1 m/s, the middle; nearest movement 0.48 away). Where the nearest movement was less than 0.2 away, 84 of 240 were real, and on the unsearched waves 45 of 144.

**How often a hand comes to a right state.** Of the 682 low turns drawn at random (stick 0 to 1.2 s after the stand, held 0.9 to 2 s, both stances): 21, that is 3 of 100. By wave: Big 1 wave 1 3 of 204 and wave 3 5 of 96, Medium 1 wave 3 2 of 48 and wave 4 5 of 122, Medium 2 wave 6 4 of 80 and wave 10 2 of 132. Held 1.1 to 1.5 s 14 of 245, every other length 7 of 437; Low with the stick before 0.8 s and held 1.2 to 1.5 s 7 of 55. Crouch and Low alike (10 of 342, 11 of 340). A hand that aims at a known right low turn and misses it by up to 1 m and 0.08 s comes to a right state 54 times in 200. And a right state then turns in one ride of five.

### A hand that sees the wave (1 January, 16:10 UTC): right in 22 of 100 starts on the unsearched waves, turned in none

**The question (the coordinator's order, part A).** The rule above says which states are right, and 3 of 100 random low turns reach one. Can a player who watches the wave bring the surfer there from most starts?

Written down before the rides. **Rule 1** is the rule above. **Rule 2** is rule 1 and the crest closing at under 5.2 m/s as the button goes down. The hand has the stick alone, from nothing to full toward the wave, and one stance. It sees how far the crest is, how it comes and how the nose points against the crest's line, all 0.2 s late; the stick takes 0.2 s from nothing to full; aim 4 degrees, moment 0.08 s and the stick it keeps 0.05 off, drawn once a ride. Lines on the two unsearched waves: rule 2 in 40 of 100 starts and real turns in 12 opens part B, rule 2 under 15 stops, between them part B goes to its first gate only.

**Ways tried on learning starts (the four searched waves, the three reef places; tools `eyes.ts`, `seer.py`, `learn.py`), right by rule 1:**

| The hand | Without errors | With a player's errors |
| --- | --- | --- |
| Steers after the line all the time | 4 of 96 | 1 of 96 |
| Looks ahead with a small fitted picture of the board | 16 of 96 | 8 of 96 |
| Goes by what 2,784 random rides taught | 50 of 240 | 31 of 240 |
| The plain hand: stick at once for 1.4 s, all let go | 40 of 240 (36 as it is counted now) | |
| Full for 1.0 s, eased to 0.4 and kept there, looks at nothing | 49 of 120 | 42 of 120 |
| The same, corrects strongly by what it sees | 30 of 120 | 11 of 120 |
| **Full for 1.05 s, eased to a third, corrects very lightly** | | 102 and 92 of 240 |

Why looking does not help: the board answers a changed stick the wrong way round first and turns as told only about 0.3 s later, and the eye is 0.2 s late. Half a second ahead such a hand knows the nose to 10 degrees and its turning to 25 degrees/s, as much as the turning differs at all. A stick kept still turns the board evenly: at a third about 24 degrees/s, which is the rule's middle. So the steady hand beats the looking one. On a grid of 4,800 rides the length of full stick matters little (0.9 to 1.25 s in Crouch: 30, 38, 34, 32 in 100 by rule 2), the stick kept after it much (0.25: 8 to 31, 0.35: 30 to 38, 0.45: 12 to 18, 0.55: 6 to 8). Low is about as good as Crouch.

**The hand that is counted** (fixed 14:55 UTC, before its rides): Crouch, full stick at once for 1.05 s, eased to 0.35 and kept, 0.04 of the stick more or less for 10 degrees under or over the line of 24 below at 0.65 s, turning up at 24 degrees/s.

**The count:** 240 fresh starts, 40 a wave, ten of them from the game's own start and ten from each of the three places, +-3 m and +-0.3 s. Four rides a start with the movement chosen by its key beforehand (the fit over five), with the hand's and the sea's misses. My expectation (14:12 UTC), unsearched waves, of 100 starts: rule 2 20 with errors, 24 without, the plain hand 10; real turns 6 and 3.

| | Starts | Meet a wall | Fall before it | Rule 1 | Rule 2 | Real (good) |
| --- | --- | --- | --- | --- | --- | --- |
| **Seeing, a player's errors: all** | 240 | 141 | 105 | 83 | 57 | 18 (9) of 960 |
| **the two unsearched waves** | 80 | 55 | 25 | 39 | **18** | **1 (1) of 320** |
| Big 1 wave 1 / wave 3 | 40 / 40 | 26 / 29 | 17 / 11 | 14 / 19 | 11 / 0 | 6 / 0 of 160 |
| Medium 1 wave 3 / wave 4 | 40 / 40 | 26 / 24 | 14 / 17 | 20 / 21 | 18 / 20 | 1 / 3 |
| Medium 2 wave 6 / wave 10 | 40 / 40 | 17 / 19 | 28 / 18 | 8 / 1 | 7 / 1 | 4 / 4 |
| the game's own start | 60 | 0 | 60 | 0 | 0 | 0 of 240 |
| **Seeing, no errors: all** | 240 | 142 | 99 | 94 | 60 | 16 (13) of 960 |
| the two unsearched waves | 80 | 55 | 25 | 40 | 14 | 1 (1) of 320 |
| **Plain hand: all** | 240 | 146 | 87 | 33 | 33 | 40 (18) of 960 |
| the two unsearched waves | 80 | 53 | 27 | 15 | 15 | 13 (9) of 320 |

The real turns stand at 0.50 to 0.98 of the height, in the middle 0.64 (seeing) and 0.63 (plain), nose 34 in the middle of both with errors.

- **By the lines it is between:** rule 2 in 22 of 100 on the unsearched waves. It brings the surfer to a right state from nearly twice as many starts as the plain hand.
- **But its right states do not turn:** 9 of 228 rides, the plain hand's 19 of 132. The plain hand makes twice as many real turns with half as many right states.
- **The rule has a hole: the surfer's lean.** As the button goes down he leans 23 degrees from upright with a third of the stick kept, 16 by the plain hand, 14 in the test of the rule. Of all 1,760 rides of today from states right by rule 2: **leaned 18 degrees or less 136 of 464 real, more than 18 degrees 69 of 1,296.** No other thing of the nine tells as much. It was found afterwards, and every movement we have was searched from upright states: whether it is the body or only the movements' habit is for part B to tell.
- **Letting go sooner does not mend it** (learning starts, 240 each, rule 2, then rule 2 and under 19 degrees): kept 93 and 15, let go 0.25 s before the button 75 and 25, 0.4 s with the stance 48 and 23, the plain hand 36 and 36. The turning goes as the lean goes. Turned were, of four rides from each right state: kept 37 of 372, 0.25 s 28 of 300, 0.4 s 10 of 192, the plain hand 38 of 144.
- **What stands in the way on the unsearched waves:** from the game's own start no wall comes at all in the first low turn (water of 15 to 22 degrees), that is 20 of the 80 starts; on Big 1 wave 3 the crest comes at 6 m/s, 19 right by rule 1 and none by rule 2; on Medium 1 wave 3 the hand is right in 18 of its 30 reef starts.

**The hand in a player's words.** As soon as you stand: Crouch and the stick all the way toward the wave. Count one second. Ease it to a third and hold it there quietly; do not chase the nose, the board answers late. The crest comes up behind you in the third second. Press as it is about to reach you. It is a hand for the reef's starts, and the surfer arrives too leaned to come round.

**A fault of mine, mended.** The first count of the turns rode 49 of the 131 low turns of the seeing hand without their stance (a surfer who fell within 0.4 s after the button had let it go). The table holds the repeated rides; the states were the same 720 of 720. The first count had 15 real instead of 18.

### One body bred on right states (1 January, 17:09 UTC): 13 of 100 upright, 9 of 100 leaned. It stops at the gate

**The question (part B, changed by the coordinator before it bred).** The search of 31 December was paid on 247 low turns, of which 21 are right by rule 1 and 19 by rule 2. Does one body come out when it is paid on right states alone, half of them upright, half leaned?

**How** (`tools/breed.py`). Four searched waves, the three reef places, all states right by rule 2 with a player's errors. Upright: the plain hand, stick at once, held 1.0 to 1.5 s at random, all let go (186 of 1,680 starts right; lean 15 degrees in the middle). Leaned: the hand counted above (331 of 960; 21 degrees). 110 states of each to breed on, 40 of each for the gate, from a third of the starts that no generation saw. A generation is 22 bodies on 12 states of each group with two misses each, other states each time; the pay (real 2, good 4 more, 0.5 more at 0.7 of the height, a flat whole turn dearer) is ranked within each group and the two ranks added. 160 numbers, nine feels, the press that waits for the wave.

**Not as ordered:** the search did not begin from the fit over five. Eleven beginnings rode 20 states of each group first, and the best paid one was taken: the movement of Big 1 wave 1 (50.2 m, Low), 1 and 3 real of 20; the fit had 0 and 1.

**Expectation** (16:04 UTC, real in 100 at the gate): upright the fit 24, the bred body 33; leaned 9 and 12.

| The gate, 160 rides a group, same states and misses | Upright real (good) | In 100 | Leaned real (good) | In 100 |
| --- | --- | --- | --- | --- |
| **The bred body after 20 generations** | 21 (5) | **13** | 15 (1) | **9** |
| The fit over five, for each state's own key | 27 (7) | 17 | 13 (10) | 8 |
| Big 1 wave 1, bred / fit | 0 / 0 of 60 | | 4 / 2 of 44 | |
| Medium 1 wave 4 | 21 / 21 of 60 | | 1 / 0 of 40 | |
| Medium 2 wave 6 | 0 / 6 of 40 | | 0 / 0 of 36 | |
| Medium 2 wave 10 | none | | 10 / 11 of 40 | |

The real ones stand at 0.64 of the height in the middle (upright; a fifth over 0.70) and 0.59 (leaned), nose 32 and 28; those of the fit at 0.65 and 0.57.

- **By the line (upright under 35 of 100) it stops.** The bred body is no better than the movements we had.
- **The search did not get anywhere.** Real turns of all bodies, 5 generations at a time, of 2,640 rides a group: upright 217, 168, 192, 152, leaned 227, 223, 205, 232. What one wave gains another loses: over all generations upright states of Medium 1 wave 4 came round in 16 of 100, of Big 1 wave 1 in 3, of Medium 2 wave 6 in 0.
- **Habit or limit of the body: not answered.** 9 of 100 lies between the coordinator's 15 (habit) and 4 (limit), and a search that did not improve the upright states cannot tell it. Against a hard limit: over all generations the leaned states came round as often as the upright ones (887 and 729 of 10,560), and on Medium 2 wave 10 a quarter of the gate's leaned rides is real.
- **The lean holds within the waves, but for one.** Rides of the movements we had from states right by rule 2 as ridden, leaned 18 degrees or less, then more: Big 1 wave 1 17 of 52 and 15 of 348, Medium 1 wave 3 51 of 134 and 4 of 163, Medium 1 wave 4 60 of 172 and 38 of 706, Medium 2 wave 6 27 of 130 and 0 of 44; Medium 2 wave 10 4 of 23 and 19 of 123. Big 1 wave 3 1 of 37 and 0 of 1. A rule with the lean in it would still need fresh states.

### Does each right state have a movement? (1 January, 19:56 UTC): 75 of 100 have one, and it holds in 31 of 100 rides

**The question (part C).** Two things were mixed in every search so far: does a movement exist for an arrival, and does it survive the misses of a hand and a sea. Here they are apart (`tools/exist.py`). 24 upright right states nobody had searched (rule 2, leaned 18 degrees or less as ridden), five waves, and 8 leaned ones (over 21 degrees; ten were asked for, the others were not right when ridden again).

- **a) Without any miss**, the throw 0.35 s after the button: 32 of the 130 numbers searched from the better of the fit over five and the nearest movement, 16 tries a generation, until one real turn, 400 rides at most.
- **b) With the misses:** from there 12 tries on the same 8 misses a generation, 8 generations, then 24 fresh misses.

Expected (17:17 UTC): found 17 of 24 and 5 of 10, with misses 35 and 20 of 100.

| | Found without a miss | Real in 100 with fresh misses | The same before search b) |
| --- | --- | --- | --- |
| **Upright** | **18 of 24** | **31** (good 12) | 21 |
| Big 1 wave 1 | 5 of 5 | 51 | |
| Medium 1 wave 3 / wave 4 | 4 of 5 / 5 of 5 | 28 / 33 | |
| Medium 2 wave 6 / wave 10 | 2 of 5 / 2 of 4 | 21 / 18 | |
| **Leaned** | **6 of 8** | **17** (good 10) | 15 |

- The finds come early: 7 of the 18 in the first two rides, the last one after 104; nothing came in the other 300. Nose 23 to 43, at 0.50 to 0.95 of the height, middle 0.66. With misses the real ones stand at 0.64 in the middle.
- **The lean is the movements' habit and not the body's limit:** six of eight leaned states have a movement. Eight are few.
- With misses 5 of the 24 reach half. A movement told beforehand, even one searched for this very state, is lost to a miss two times in three: so the body has to react while it turns.
- What tells the 18 from the 6 (chance that a found one has more of it): the crest comes faster 0.82 (4.4 and 4.1 m/s), steeper water 0.74 (53 and 49 degrees), load 0.23 (0.91 and 1.07). What tells the states that hold in a third of the rides or more: speed over the water 0.79 (5.9 and 5.2 m/s). 24 states, nine feels: a hint, no more.

### A hand that waits first (1 January, 18:12 UTC): waiting does not help, the moment of letting go does

Crouch, wait 0 to 1.2 s, full stick for 1.0 to 1.6 s, all let go, a player's errors, the 180 counted reef starts of six waves, 5,040 rides. Right by rule 2 and leaned 18 degrees or less, of 180:

| Wait, s | 1.0 s full | 1.2 s | 1.4 s | 1.6 s |
| --- | --- | --- | --- | --- |
| **0** | 4 | 22 | **28** | 11 |
| 0.2 | 10 | 23 | 15 | 0 |
| 0.4 | 13 | 19 | 7 | 1 |
| 0.6 | 13 | 11 | 4 | 2 |
| 0.8 | 4 | 3 | 2 | 1 |
| 1.0 / 1.2 | 5 / 3 | 3 / 0 | 0 / 0 | 0 / 0 |

I had expected 20 of 100 for the best hand; it is 16. How far the crest is as the surfer stands (2.0 to 4.1 m) tells nothing about the best wait. What tells is how long before the button the stick is let go: with 1.2 s of full stick 68 of 256 are right when it is let go 1.2 to 1.8 s before, 9 of 192 when later, 4 of 130 when sooner. In a player's words: stick all the way at once, count a good second, let go, then wait about a second and a half for the crest before you press.

### Practice: a body that reacts while it turns (written down 1 January, 20:42 UTC, before the first result)

Part C's answer chose it: 75 of 100 upright right states have a movement, and a movement told beforehand holds in 31 of 100 rides. So now the body may react (`tools/practice.ts`, the learner is `tools/practice.py`).

- **What it is.** The base is the movement the fit over five gives for the state. On top of it a small net (two layers of 64) corrects the seven parts' targets every 0.05 s from the button on, within the game's own limits and paces of the body.
- **What it feels,** all 0.1 s late: the nine feels and how they change, the place and the pace of its own parts, the time since the button and since the throw. Nothing that names a place, a wave or a clock.
- **What a ride is.** A fresh state, hand and miss, from a copy 0.4 s before the press. As the button goes down the surfer is copied again and ridden on four times with other tries: 160 of 160 such rides are the same to the last digit as rides from the beginning, at 1.7 times the speed (2.25 a second by one worker; most of the time goes into the board's own water). The order asked for a fresh state for every ride; this gives one for every fourth.
- **What it is paid for,** step by step: the nose up to its highest (the more the higher on the wave), then the way round and down in both views on loaded feet, 2 more for a real turn, 4 more for a good one. A fall ends the pay. Real turns earn 6.0 to 10.9, lost ones 0 to 4.0.
- **How it learns.** Plain PPO, 640 rides an iteration. On a made-up task of the same size the learner works. 280 upright right states of four waves, 90 of them kept for tests; it begins with Medium 1 wave 4 (74 to learn on, 39 for tests) and the next wave is let in when half of the test rides are real.
- **The line:** after 30,000 rides (two hours at four a second) at least 10 of 100 more real turns than the base on the 39 test states, 4 rides each, or it stops.
- **What I expect:** the base 30 of 100, 40 after the two hours. Nothing in the learning tells it about new waves, so those may gain less.

### What practice gave (1 January, 23:47 UTC): nothing. 28 of 156 beside 29

Two workers, 99 minutes of riding counted (what slept while the owner played is left out); the coordinator ended it there. Only Medium 1 wave 4 was practised on; the other three waves were never let in, and no new wave was ridden.

| The 39 test states, 4 rides each, always the same misses | Real | Good |
| --- | --- | --- |
| **The base: the fit over five** | **29 of 156** | 11 |
| The net after 26 minutes of riding (6,400 rides) | 28 | 11 |
| after 51 minutes (12,800 rides) | 28 | 11 |
| **after 73 minutes (19,100 rides)** | **28** | 12 |

The line was 45 of 156. I had expected a base of 47 and 62 after two hours. The net learned nothing the fit did not have: its corrections stayed at 0.1 to 0.3 of one unit of a part. So I stopped it after 73 minutes and used the rest for the cause.

**Why: the tries were too small to find another movement.** 875 starts of its last iterations, each ridden on four times from the button with other tries:

- In 669 none of the four turned, in 66 all four did. The start makes 80 in 100 of what the pay differs by, the tries the rest.
- No common direction pays: 28 of them (seven parts, four times) explain 1 in 100 of the pay between tries from one start (F 1.14).
- A try was a push of 0.35 units, drawn anew every 0.05 s. Such pushes cancel each other before the body has moved.

**So whole movements were tried from one start** (`tools/choice.py`; the surfer is copied as the button goes down, so start and misses are the same for all). First 59 movements on 59 starts: the fit, the ten that hold, 19 that part C's search found for other states, 29 random ones round the fit. Then the 16 that cover the most on 317 fresh starts of the 74 learning states (`found/sixteen.json`):

| In 100 starts | Real | Good |
| --- | --- | --- |
| The fit over five | 14 | 4 |
| The best single movement, picked on other states | 22 | 5 |
| Chosen by what is felt at the button, learned on other states (`tools/chooser.py`) | 21 to 22 | 4 to 13 |
| At least one of the 16 turns it | 46 | 23 |

- **Many lost starts do have a movement:** 46 of 100 are turned by one of the sixteen, the fit turns 14.
- **What is felt at the button does not tell which.** Choosing by it is level with always taking one good movement. Learned on the pay it finds more good turns (11 to 13 in 100 beside 5) and no more real ones.
- **The state decides much:** 17 of the 74 states were not turned from any of their starts, 9 from all of them.
- The fit over five is not the best thing to begin from: five single movements turn 21 to 25 in 100. This was counted on the learning states; the 156 test starts were not ridden with the sixteen.
- The real turns stand at 0.6 of the height in the middle.

**What a next try would need, in this order, on the rebuilt wall:**

1. Count first, train later: the sixteen movements on the new wall's right states, 300 starts, about half an hour with two workers. If fewer than 40 in 100 are turned by any of them, a search for movements comes before any learning.
2. Ask the same question at the throw, about 0.35 s after the button: copy the surfer there and see whether what is felt by then tells which movement turns him. At the button it does not. If it does not at the throw either, a body that reacts has nothing to go by and the arrival is the thing to mend.
3. Only then a net, and one that chooses between whole movements and blends into them. Its tries have to last the whole act, not 0.05 s.
4. Begin from the best single movement in place of the fit, and take the start's own four tries against each other as the measure of a try.

## What was not tried, and what was not checked

**Not tried:**

- The rule's three acts with as many rides an arrival as the free body had (3,968). Step 1 gave them 1,500; so part of what the free body is better by may be the rides.
- The free body on arrivals 3, 4 and 7, and on 6 and `climb5-b` beyond the beginning (384 and 96 rides): the gate was decided.
- A search on today's code. The found keys were only ridden there, not mended, and nothing chose the legs after the throw.
- A search for the share of close starts (on paper above), and moments told by the wave instead of a clock.
- J with the 168 usual hands of the Snap: J brought nothing on the found turns.
- Another wave, reef or hull, and arrivals from a second low turn: outside the order.

- A search that is paid at one moment of the button, as if the game chose it, with the sea's misses (1 January: about an hour and a half for seven low turns with three places).
- The twelve new waves of `night.sh`: prepared for another computer, not ridden yet.

- Fewer waves for one body, or a body for each kind of right state.
- The bred body in the running sea and the 60 generations: the gate stopped them. No new waves were looked for.

- The net on the other three waves and on waves nobody rode, and the end test (45 of 100 on fresh states): practice stopped before them. The choice at the throw in place of the button.

**Not checked:**

- The sixteen movements on the 156 test starts: the time was over. Their counts are from the learning states of one wave; the sixteen were picked on other starts of the same states.
- The lean (18 degrees) on fresh states: it was found on rides that were already ridden.
- The beginning of `breed.py` was chosen on 40 rides each (1 to 4 real): which of the eleven is best is not known.
- The small programs that drew the starts and wrote the workers' jobs for `seen.py` and `breed.py` are not in the repository.

- The movements of 31 December and 1 January (`found/movements-two.json`, `found/movements-own-seven.json`) in the game's own running sea, but for the seven own ones and two of the four solved entries of the table; all other counts are on recorded water.
- `tools/rightstates.py` as it stands here: it is a tidied copy of the program that rode the test and was not run itself from end to end.
- A narrower rule for the right state (the crest closing slower than 5.2 m/s, a movement less than 0.2 away): found on the rides of the test, so it needs fresh states before it counts.
- `night.sh` from end to end: its build and the riding program were tried, the four seas were not.
- Waves in sets (`seaSets`): left out of every address here.
- Arrivals 1, 2, 5, 6 and the two of `climb5` in the running sea on today's code: only arrival 8 rode there.
- What the lean change for a slipping board does to the other found turns. In arrival 8 it never acts.
- Whether a hand can do it. The keys are a computer's, the button and the throw are met to 1/60 s.
- The body's limits beyond the game's own (the strength and reach that the muscles in the game have) were not set against a real surfer's.
- The "share" tables of step 2 count a plan's 13 close rides, not the misses of the running sea, which are larger.
- Small and the Wave Pool: not ridden. Falls after the turn: every found turn ends in a fall 0.3 to 0.7 s after the highest nose; landing was no condition.

## Written down before the first ride of the search (30 December, 21:14 UTC)

### What I expect

1. By the hand alone 9 of the 10 low turns come to the wall with the deck within 15 degrees of level, as the coordinator's list says. The list was read from rides that had pressed the button already.
2. The rule's own numbers, searched one arrival at a time, find a pass in 3 of the 10 arrivals, all with the crest closing at 4 m/s or more. A turn of 35 degrees at half the height comes out in 7 of the 10. So the gate of step 1 (4 arrivals on 3 waves) is missed by a little, and the free body has to be tried.
3. What is missing will be the nose and not the coming round: the best tries will come down 45 below in 0.3 to 0.4 s from a nose of 35 to 45.
4. The free body adds passes on 2 to 3 more arrivals. What it does that three acts cannot: the weight goes along the board back, forward and back again within 0.5 s.
5. One setting for many low turns gives a good turn (35 at half the height, 45 below) in about 10 of 100 fresh ones.

### What the search pays for

Every ride costs the sum of its misses; one unit is about one miss that matters. `judge.ts` holds it, tick by tick (60 a second). The highest nose T is the highest the beach sees while at least 0.35 of the board's length shows to the beach and the board, from above, does not yet point more than 30 degrees below the crest's line, before the game would let the surfer fall. Then of every moment k from T to 0.7 s after it the cheapest one ends the turn:

| Wish, in the order that was asked for | Cost |
| --- | --- |
| The nose 55 up at T | (55 - nose) / 8 deg |
| at 0.62 of the height or higher | (0.62 - height) / 0.06 |
| 47 below for the beach at k | (nose at k + 47) / 15 deg |
| 47 below from above at k | (heading at k + 47) / 20 deg |
| within 0.35 s | (k - T - 0.35 s) / 0.1 s |
| 0.38 body weights on the feet until the nose is level | the share missing, summed, 1 for each 0.04 s without any |
| hips and chest out of the water, from 0.2 s before T | the deepest / 0.05 m |
| the tail in the water until the nose is level | the highest / 0.1 m |
| the crest behind the board's middle | the furthest past / 0.25 m |
| 2.2 m/s through the water | the least / 0.5 m/s |
| the body no more than 80 degrees from plumb | the furthest / 8 deg |
| k before the game's own fall | the time after it / 0.04 s |

The search's rides go on past the moment at which the game's fall test would let the surfer go, so that a turn that falls 0.05 s too soon is told apart from one that falls half a second too soon. Up to that moment they are the game's rides to the last digit, and only what happens before it is counted.

Three counts are kept beside the cost: **whole** (the coordinator's count `both-views.py`: level again on loaded feet, then 45 below for the beach and 10 below from above), **good** (whole, from a nose of 35 or more at half the height or higher) and **pass** (above).

### The search

One low turn, ridden by the hand alone; 0.35 s before the crest is 4.5 m behind the body the surfer is copied, and every try goes on from such a copy over the same recorded water. 26 numbers: the button's moment (against that same moment of the crest), the time to the throw, and `WALL_TURN`'s shoulders, trunk, feet, along and legs in three acts, `first`, `over`, `share`, `lead`, `after`, `drops`, `longest`, `last`, `deep`. First 72 rides: six forms (today's order, the shoulders leading, the shoulders still, and three of December's found turns said in three acts) at 12 moments. Then from the three best forms a search of 320 rides each (`cma.ts`), then 156 tries from the best one, each on three starts half a metre apart. About 1,540 rides an arrival. Last, twenty neighbours of the best: button and throw 0.03 s sooner and later, and four other starts at three moments each.
