# Half of Medium's lost waves belong to the hand

*Claude (coordinator, surfer track), 26 December 2026, 00:39 UTC. Order 22, part B. The lines and the reader were pushed before the first ride ([REGISTRATION.md](REGISTRATION.md)) and read once, at 23:44 UTC on 25 December 2026, with all 29 waves in. Every table is in [tables.txt](tables.txt), every ride's end in [ends.json](ends.json). Bench only: nobody has played any of this.*

- **By the lines it belongs to the hand:** on 5 of the 10 Medium waves where every one of today's 18 hands goes down within five seconds, another way to steer lasts at least two seconds longer and gets at least as far. Five was the limit.
- **It needs no look into the future.** One hand that keeps pace with the crest, the same on all of Medium's 16 waves, stays up 6.8 s and gets 21.9 m along. The best of today's 18 hands: 4.5 s and 13.2 m.
- **What the lasting rides share is a smaller first turn.** On the lost waves the nose stops at 77°, with today's hands at 97°, and after three seconds the board is 2 m/s faster.
- **The other five waves are lost for everybody:** on four the face is flatter than 14° where the surfer stands, on one the surfer stands up in white water.

**Corrected on 26 December 2026, 11:42 UTC** ([hand-rule](../hand-rule/README.md), `green.py`): the time up on this page counts the white water too.
- **On the green face** the better hand is there on 4 of the 10 lost waves, not 5: on 2/12 half of the found ride is in the white water (5.3 s green, today's best 4.8). On 1/5, 2/7, 2/13 and 3/5 it still lasts 2.7 to 5.7 s longer. The search didn't look for the green face, so 4 is the least.
- **The hand that keeps pace with the crest:** 4.9 of its 6.8 s are on the green face. The best of today's hands has 3.7.
- **The second step is ridden:** a player's version of it is no tip.

## The count

| Medium's lost wave | straight on | today's longest of 18 | December's longest | the search's longest | |
| --- | --: | --: | --: | --: | --- |
| 1/5 | 5.3 s | 4.7 s, 13 m | **10.0 s**, 34 m | **10.0 s**, 45 m | found |
| 2/7 | 5.1 s | 4.4 s, 10 m | 4.9 s, 13 m | **10.0 s**, 45 m | found |
| 2/12 | 5.8 s | 4.9 s, 13 m | **9.8 s**, 19 m | **10.0 s**, 28 m | found |
| 2/13 | 5.6 s | 4.4 s, 12 m | **8.8 s**, 15 m | **10.0 s**, 14 m | found |
| 3/5 | 4.5 s | 4.2 s, 11 m | **6.5 s**, 14 m | **8.6 s**, 16 m | found |
| 1/1 | 6.6 s | 4.9 s, 8 m | 3.8 s | 5.2 s | |
| 1/6 | 5.6 s | 5.0 s, 8 m | 4.5 s, 8 m | 5.1 s, 9 m | |
| 3/4 | 8.0 s | 3.5 s, 9 m | 3.9 s, 9 m | 4.8 s, 11 m | |
| 2/10 | 1.9 s | 2.0 s, 1 m | | 1.8 s, 1 m | |
| 2/9 | 0.8 s | 0.8 s, 0 m | | | |

(Ten seconds is all that was watched.) All of Medium: a better hand on 10 of 16 waves, December's surfers alone on 9. Big: 2 of 13; on 6 of the others today's best hand is already up at the end, so there is no room.

**Checked**

- Today's 18 hands are the stored rides in every number: 551 of 551 rides, 39,312 rows.
- The surfers replaced by a copy of themselves every 0.4 s ride as if they weren't.
- The count again, by other code from [ends.json](ends.json) alone: the same.
- **The longest rides found, ridden again from the stand as plain hands:** on the ten lost waves they are the same. Where the search kept a ride's rows (nine waves, the five found ones among them), every number of every row agrees, 31 numbers twenty times a second (`tools/samerows.py`); on 1/1 the time, the metres and the moment of the turn do. `hand.py --prove` calls 23 of the 28 rides the same and five not. The five are all still up after ten seconds, on 1/5 and 2/7: there the plain ride goes on for one step of the clock more (1/60 s) and ends 0.1 m further along, and the reader allows 0.05 m. That is a fault of the reader, not of the rides. The other 19 waves weren't ridden again: they decide nothing in the count of ten, so their rides were taken off the list on 26 December.

**What I had expected:** a better hand on five or six of the ten, nothing on 2/9 and 2/10. Both right.

## One hand on every wave

The search picks the best ride of each wave afterwards. This doesn't: each row is one hand, the same on every wave, and it sees only the present.

| Medium, 16 waves | time up | along the wave | farthest nose | down by 5 s | up at 8 s |
| --- | --: | --: | --: | --: | --: |
| **keeps pace with the crest,** L2, course at most 50° round (`line0.8-50-4-l2`) | **6.8 s** | **21.9 m** | 70° | 5 | **8** |
| the same, at most 40° | 6.0 s | 18.9 m | 56° | 7 | 5 |
| the same, R2, at most 70° | 5.9 s | 18.1 m | 62° | 9 | 7 |
| straight on | 5.5 s | 1.2 m | 44° | 3 | 0 |
| the longest of today's 18 (a pump, `p6i-0.2`) | 4.5 s | 13.2 m | 96° | 10 | 1 |
| R2 alone, stick at 0.2 s | 4.3 s | 12.5 m | 99° | 10 | 1 |
| L2 alone, stick at 0.2 s | 4.2 s | 12.4 m | 90° | 10 | 0 |

On Big it is a draw: L2 alone with the turn after a second 6.8 s and 23.5 m, the pace hand 6.2 s and 27.1 m.

These hands have better eyes and a finer thumb than a player: they know where the crest is at every moment and hold the stick at any angle. How much of it is left with a person's eyes and hands is the second step.

## What the lasting rides share

On one wave each, the longest rides beside the middle of today's hands:

| | Medium's lost waves | the other Medium waves | Big |
| --- | --- | --- | --- |
| the nose when the stick is eased | 13° less, on 6 of 8 | 6° more, on 5 of 6 | the same |
| **the farthest nose in the first 3.5 s** | **18° less, on 7 of 9** | **11° less, on 6 of 6** | 3° more |
| time with the nose past 80° | less, on 7 of 7 | less, on 6 of 6 | the same |
| **speed after three seconds** | **2.2 m/s more, on 7 of 7** | **1.8 m/s more, on 6 of 6** | 1.3 m/s more, on 8 of 9 |
| metres ahead of the crest | 0.3 more | 1.1 more | 1.6 less |

**Why today's hands turn too far:** they let the stick go with the nose about 49° round, and the board turns on by itself, by 43° on Medium (288 stored rides) and by 30° on Big (234). With the nose past 95° most are down by five seconds.

**What I tried to read out of it and couldn't:** in the five found rides the nose comes back down, from about 75° to 35°, just as the face arrives under the surfer again. That looked like the reason. But over all rides on these waves, two surfers equally fast at that moment, the one whose nose points further down lasts longer in only 478 of 831 pairs on Medium and in 575 of 1,440 on Big. Best is the middle, 45 to 60° shortly after the face is back. So the shared thing is the smaller turn, not the turn back down.

## The white water

Asked for by the orchestration: of the waves nobody lasts on, how many rides end after the white has reached the surfer?

| today's 18 hands, rides down by 5.1 s | Medium's ten lost waves | the six other Medium waves | Big |
| --- | --: | --: | --: |
| rides | 180 | 25 | 137 |
| white at the board at some time before the end | 63 | **25** | 9 |
| in the last half second | 45 | **25** | 9 |
| first turn made with white at the board | 26 | 3 | 0 |
| or within 3 m of it | 27 | 14 | 5 |

- **On the lost waves mostly not.** It reaches at least half of the rides on three of the ten: 3/4 (all 18, they stand up in it), 2/12 (14) and 2/7 (9). On four of them it never comes. There the wave flattens under a slow board.
- **On Medium's other waves always:** all 25 lost rides end in the white. There a start further along would have helped.

## The five that belong to the wave

Found after the count, so a lead and no result:

- On the 11 Medium waves with a face of at least **14°** where the surfer stands, and no white on it, some turning hand lasts 8.6 s or more. Every one of the 11.
- On the four flatter ones (13, 10, 10 and 4°) nobody who turns gets past 5.3 s. On the fifth (3/4) the white is already at the surfer at the stand.

The crest's pace doesn't tell them apart: the five found waves run at 5.2 to 5.9 m/s.

## What it can't show

- It isn't the best of all hands: a choice every 0.4 s, the stick only all the way or not at all, 12 or 24 places.
- The search knows what is coming. Its rides show what is possible on a wave, not what a player can do.
- The surfers of the bench read the water and don't push it. In the game itself a ride is the same for about four seconds and then drifts away from the bench's (measured by the orchestration on 25 December). The counts over many waves are little touched by that; a single ten-second ride would go differently in the game.
- One surfer, regular, the owner's start, 29 waves of six seas.

## What follows

By the registration nothing becomes a tip or a help from this alone. The shared thing is written as a rule a player can follow, with a person's eyes and hands and lines of its own, and ridden on seas nobody has looked at: Medium 29 to 40 and Big 31 to 38, in [hand-rule](../hand-rule/). The first of the two rules is short: *turn at once, push the stick all the way over for one second, then leave it alone.*
