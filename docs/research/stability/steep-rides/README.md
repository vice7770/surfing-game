# Our surfer on the Canyon's own steep part

*Claude (Opus 5.6), the surfer track, 24 and 25 December 2026. Step 5 of the order in [STEEP.md](../../canyon-reef-2026-12-23/STEEP.md). Rides on a test bench, nothing in the game's code changed. The reading rules were written down and committed before the rides ([LINE.md](LINE.md)); the count wave by wave below was asked for later and only describes.*

**The questions.** Is the steep part beside the white (`canyonFace=steep&steepPace=half`, off by default) a gain or a trap for the riding the owner does every day? What does our surfer bring to its foot? Does the whole ride of step 3, up the wall, round at the top and down again, exist there?

**Where it stands (25 December, 09:38 UTC).** Done: when and how the wall meets our surfer, on four seas; 24 ways of holding stick and R2 on Medium and on Big; stands 6 and 12 m nearer to the reef on Medium; a later press of the button on Big. One ride in 1075 on Medium arrives at the foot as the whole ride needs it. On Big none does, in 580 rides and in 344 more with a later press. So both sizes are closed, as the rules said beforehand. The wall stays as it is, its foot, its height and its time (the coordinator's decision). Whether the wall is a gain or a trap for everyday riding is not shown so far, and nothing speaks for a trap (own part below). It is told on fewer seas than planned: of the seven runs that waited five were dropped for the 24 ways, and two still wait for their turn. The whole ride on the two recorded walls stays closed until the coordinator opens it.

## Does a Big wave bring our surfer to the foot fast enough? No

**The question** (the coordinator's, 24 and 25 December): on Medium no way of holding stick and R2 arrives. Do the bigger waves do better, does a later stick save falls there, and does a later press of the button help? The rules were committed before the rides ([LINE.md](LINE.md): 22:20 UTC on 24 December; 03:15, 03:20 and 08:45 UTC on 25 December). A way passes if it arrives on at least a third of the waves on which somebody stood up.

**The answer: no.** On Big seas 1 and 2, from 186 m out, 0 of 500 rides arrive with the left foot forward (24 ways and today's hands, 9 waves) and 0 of 80 with the right foot forward (4 ways, the same 9 waves). They come to the wall's foot on 5 of the 9 waves, but too slow: 5.9 m/s at most, with the right foot forward 6.1. The whole ride needs 6.5. A later press of the button lets more of them stand up, but none of those 344 rides arrives either.

| Left foot forward | Medium, 178 m | Big, 186 m |
| --- | --- | --- |
| Pop-ups asked for; of these nobody stood | 35; 4 | 38; 18 |
| Rides, waves | 775, 10 | 500, 9 |
| Still up when the wall comes: rides, waves | 398, 9 | 136, 5 |
| Come to its foot: rides, waves | 264, 9 | 114, 5 |
| s from the stand to the foot, middle | 3.4 | 4.8 |
| Through the water at 2 / 3 / 4 s after the stand, stick over at 0.5 s, those still up | 7.5 / 4.8 / 3.9 | 9.6 / 7.8 / 5.8 |
| Through the water at the foot, middle (fastest) | 3.4 (5.6) | 3.0 (5.9) |
| **Arrive** | **0** | **0** |

- **They are faster on Big at every moment, but the foot comes 1.4 s later.** That eats the extra speed. The 6.5 m/s end about a second before the foot is there, as on Medium.
- **The cause is the same as on Medium.** After the stand they run out in front of the wave, on Big 11 to 15 m ahead of the crest (on Medium 6 to 9). In 4 of 100 rides, on 2 of 9 waves, speed, nose and the distance to the white are all right at one moment, 3.4 s after the stand. The foot then lies 1.4 m behind them and comes 0.8 s later (`outrun.mjs`, the five ways it reads).
- **On paper a foot further out doesn't help on Big.** With the wall standing when it does today, 0 of 9 waves at any distance up to 6 m.

Wave by wave, left foot forward (25 ways, so each surfer who stood up has 25 rides):

| Sea, wave | Surfers who stood up | Still up when the wall comes, rides | m/s then, middle (range) | At its foot, rides | m/s there, middle (range) |
| --- | --- | --- | --- | --- | --- |
| 1, 1 | 3 | 0 of 75 | - | 0 | - |
| 1, 2 | 3 | 53 of 75 | 4.2 (2.1 to 6.2) | 41 | 3.7 (1.4 to 5.7) |
| 1, 3 | 1 | 12 of 25 | 5.4 (4.9 to 6.0) | 10 | 2.8 (1.8 to 3.9) |
| 1, 7 | 2 | 0 of 50 | - | 0 | - |
| 2, 4 | 3 | 12 of 75 | 2.2 (2.1 to 2.3) | 12 | 2.2 (2.1 to 2.3) |
| 2, 6 | 3 | 50 of 75 | 4.4 (0.3 to 6.5) | 42 | 2.8 (0.3 to 5.8) |
| 2, 9 | 1 | 0 of 25 | - | 0 | - |
| 2, 10 | 3 | 9 of 75 | 4.2 (2.3 to 7.7) | 9 | 3.4 (2.3 to 5.0) |
| 2, 16 | 1 | 0 of 25 | - | 0 | - |

With today's hands alone 3 of 20 surfers are still up when the wall comes, on 2 of 9 waves, and none comes to its foot. With the right foot forward 20 of 80 rides are, on 3 of 9 waves, and 15 come to the foot, on the same 3.

**A later stick doesn't save falls, by the rule.** The rule compares the share that is up 5 s after the stand, wave by wave, with the six ways that put the stick over at 0.5 s. It asks for a chance of 0.05.

| The stick over at, s after the stand | Rides | Up at 5 s | more than with 0.5 s, by the wave | chance | Up when the wall comes |
| --- | --- | --- | --- | --- | --- |
| 0.5 | 120 | 19 | - | - | 18 |
| 1.0 | 120 | 21 | +0.01 | 0.75 | 22 |
| 1.5 | 120 | 26 | +0.09 | 0.44 | 45 |
| 2.0 | 120 | 36 | +0.17 | 0.25 | 48 |

It leans that way, but only 3 to 5 of the 9 waves differ at all. And those who are still up have lost their speed when the foot comes: with the stick at 2.0 s they come to it with 1.5 to 2.5 m/s (the middle of each way).

**The pop-ups that end without a stand** (`popups.mjs`; it only describes). 18 of the 38 on Big, on 7 of 13 waves. With the right foot forward it is the same 18, at the same moments.

| How it ends, left foot forward | Pop-ups | Waves | Front under the board at the press, degrees | Crest behind them then, m | Ends, s after the press | While the arms push / while the feet land | White water at the board |
| --- | --- | --- | --- | --- | --- | --- | --- |
| stands | 20 | 9 | 17.0 (11.4 to 26.5) | 2.8 (1.4 to 3.4) | 1.2 | - | 0 |
| the board is lost: the deck goes away from under the body | 10 | 5 | 24.0 (22.2 to 27.7) | 2.3 (1.4 to 2.8) | 0.7 (0.3 to 0.8) | 8 / 2 | 0 |
| thrown: the body is pushed off a deck that still carries it | 5 | 4 | 24.2 (24.0 to 26.8) | 2.5 (2.3 to 3.0) | 0.7 (0.5 to 0.9) | 4 / 1 | 1 |
| the nose goes under | 3 | 2 | 25.7 (25.0 to 30.5) | 2.3 (2.3 to 2.9) | 0.9 (0.4 to 0.9) | 1 / 2 | 0 |

- **With today's press the front's slope tells the two apart.** Under 22 degrees 17 of 17 stand, on 7 waves. From 22 up 3 of 21 do, on 7 waves. The 22 was found after the count, on 13 waves, so it is a lead and no law. With a later press it doesn't hold any more (below).
- **The distance to the crest hardly does.** The speed can't: everybody presses at the cue, with 3.6 m/s.
- **It is not the white.** White water was at the board in 1 of 18.
- **All 18 end by the same test of the game:** the body gets more than 0.25 m away from where its posture has it. What pushes them apart on a steep front was not looked into.

**The player's own later press** (`press.mjs`). The cue in the game stays where it is. The button is pressed 0.3, 0.6 or 0.9 s after it, and until then the surfer paddles straight on. The same seas, the same starts, either foot forward, today's hands and the best way of Big (`s1.5-n25-let`). **No press passes: 0 of 344 rides arrive.**

| Pressed after the cue, left foot forward | Surfers | Lost before the press | Stood up, on waves | Nose under / board lost / thrown | Through the water at the press, m/s | Front then, degrees | Stand on a front under 22 degrees | from 22 up |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 s, today's | 38 | 0 | 20, on 9 | 3 / 10 / 5 | 3.6 (3.6 to 4.3) | 23.1 | 17 of 17 | 3 of 21 |
| 0.3 s | 38 | 1 | 25, on 9 | 2 / 9 / 1 | 4.2 (3.7 to 4.8) | 22.8 | 17 of 18 | 8 of 19 |
| 0.6 s | 38 | 2 | 29, on 12 | 0 / 4 / 3 | 4.9 (3.7 to 6.5) | 22.5 | 15 of 18 | 14 of 18 |
| 0.9 s | 38 | 2 | 32, on 12 | 1 / 3 / 0 | 5.7 (3.8 to 7.9) | 22.8 | 15 of 16 | 17 of 20 |

| Pressed after the cue, left foot forward | Way | Rides | Up when the wall comes, rides (waves) | At its foot, rides (waves) | m/s there, middle (range) | Up 5 s after the stand | Riding 5 s after the cue, of 38 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 s, today's | today's hands | 20 | 3 (2) | 0 | - | 3 | 5 |
| 0.3 s | today's hands | 25 | 3 (3) | 1 (1) | 4.8 | 0 | 4 |
| 0.6 s | today's hands | 29 | 6 (2) | 3 (2) | 4.5 (3.5 to 4.7) | 1 | 10 |
| 0.9 s | today's hands | 32 | 3 (2) | 3 (2) | 4.4 (2.8 to 4.7) | 0 | 8 |
| 0 s, today's | the best way | 20 | 9 (5) | 8 (5) | 2.4 (1.1 to 4.2) | 7 | 8 |
| 0.3 s | the best way | 25 | 9 (4) | 4 (3) | 1.8 (1.6 to 3.5) | 9 | 12 |
| 0.6 s | the best way | 29 | 8 (5) | 4 (2) | 1.1 (0.5 to 1.6) | 7 | 14 |
| 0.9 s | the best way | 32 | 7 (5) | 4 (3) | 1.4 (0.3 to 2.2) | 3 | 17 |

With the right foot forward the pop-ups are the same but for one (at 0 s the nose goes under 2 times and the board is lost 11 times). The counts of the rides differ by two at the most. The fastest at the foot with a later press has 4.8 m/s with either foot.

- **More of them stand up, and that brings nobody to the foot fast enough.** 20 of 38 with today's press, then 25, 29 and 32. By the wave it is +0.09, +0.21 and +0.26 (chances 0.50, 0.16 and 0.047). Nobody had asked for it beforehand, so it is a lead and no proof.
- **So the front's slope alone doesn't throw them.** The front is as steep at every press, about 23 degrees. What grows is the speed. At the cue the board is a little slower over the ground than the wave's crest (37 of 38 are, by 0.45 m/s in the middle). With the press 0.9 s later 29 of 36 are faster than it, by 1.4 m/s in the middle of all 36 (this was read once only). Whether the speed helps or the time alone can't be told apart here.
- **With today's hands the first turn then takes them.** It ends 12 of 20 rides with today's press, and 18 of 25, 16 of 29 and 19 of 32 with the later ones.
- **Counted from the cue, a later press costs no rides.** Five seconds after it as many still ride, or more (last column; with today's hands and 0.3 s one fewer). The largest difference is 17 against 8, by the wave +0.33 (chance 0.03). It is the best of many comparisons on the same 13 waves, so it is a lead too.
- **On the game's own start it was the other way round,** on the Canyon as it was before its waves were made straight. Round 3.9y (14 December, Big, 290 waves) let the cue itself wait for 4.0, 4.4 or 5.0 m/s. Today's cue gave 109 stands, the later ones 96, 82 and 78. Some were lost in the pop-up, the others because that speed never came. So a later press is no cure for everywhere. What is told here is the reef's corner only. **Since 25 December, 15:46 UTC, it is ridden from the game's own start on the straight waves too** (twelve seas, `later-press/README.md` on `claude/later-press`): no gain. Up 5 s after the stand on Medium are 39 of 155 tries with today's press and 26, 13 and 7 with the later ones, on Big 59 and 60, 61 and 53.

**Checks.** With the left foot forward today's hands ride the same as in the stored runs, row by row (38 pop-ups, 1666 rows), and copies the same as surfers of their own. The verdict and everything wave by wave is read twice (`bywave.mjs`, `checkByWave.py`): 580 rides, none differs. So are the ways (`hands.mjs`, `checkHands.py`), the later stick (`later.mjs`, `checkLater.py`), the pop-ups (`popups.mjs`, `checkPopups.py`: 76, none differs) and how far they run out (`outrun.mjs`, `checkOutrun.py`: 100 rides, none differs). With the later press, today's press rides the same as in the stored runs (207 rides, 7566 rows), and copies made at the cue ride the same as a surfer who paddles in by itself (11 rides, 831 rows). Its verdict, its tables and what ended the rides are read twice (`press.mjs`, `checkPress.py`, `popups.mjs`, `checkPopups.py`, `hands.mjs`, `checkHands.py`): 424 rides and 294 pop-ups, none differs.

**The coordinator's check of their own limit** (25 December, 09:50 UTC; counted a second time here, `scaledFoot.py`). The 6.5 m/s were asked on a wall 2.4 m high. The Canyon's walls are 0.9 to 2.5 m high when our surfer is at their foot, and a lower wall asks for less, by the root of its height. So the same rides again, on both sizes and from every stand, with the speed scaled to each wall's own height, v / √(height / 2.4):

| Scaled speed at the foot | Medium: rides on waves (of 523 on 11) | the nose right too | the place too | Big (of 176 on 6) | the nose right too | the place too |
| --- | --- | --- | --- | --- | --- | --- |
| 6.5 m/s and more | 43 on 7 | 4 on 3 | **3 on 2** | 2 on 1 | 1 on 1 | **0** |
| 6.0 and more | 81 on 9 | 14 on 5 | 5 on 3 | 3 on 1 | 1 on 1 | 0 |
| 5.5 and more | 126 on 11 | 30 on 7 | 12 on 5 | 14 on 3 | 7 on 2 | 2 on 1 |

- **The answer stands with a fair limit too.** None of these 14 rides is a whole one: each is over 0.2 to 1.0 s after the foot.
- **The three with 6.5 and more** get up to 0.35, 0.38 and 0.47 of the wall's height and no further.
- **Three of the slower ones are at its top for a moment,** at 0.96 to 1.00. The wave has lifted them there: the board's nose is only 12 to 18 degrees up and points 108 to 125 degrees off the beach, and 2 to 4 m/s are left.
- **So nobody should close or reopen this over the 6.5.** The coordinator's own count (852 rides) gives the same three. It is larger because it also has the copies that turn up the wall and the rides that only go down it, and counts a ride twice that lies in two runs.

## Does a stand nearer to the reef bring the foot in time? No

**The question** (the coordinator's, 24 December): from 178 m out the speed of our surfer is over about 1 s before the wall's foot comes. Does a stand nearer to the reef bring the foot sooner, and with it 6.5 m/s? Stands 172 and 166 m out, each from x 54, 48 and 42, Medium seas 1 and 2, five ways of holding stick and R2, left foot forward, 300 rides. The rule was committed before the first of them ([LINE.md](LINE.md), 23:10 UTC). It asked for arrivals on a third of the waves.

**The answer: neither stand passes.** From 172 m one ride arrives, with today's hands, on 1 of 11 waves. From 166 m none does, on 14 waves.

| | 178 m, as before | 172 m | 166 m |
| --- | --- | --- | --- |
| Surfers who stood up, on so many waves | 31 on 10 | 33 on 11 | 27 on 14 |
| **Arrive as asked, the best way:** rides, waves | 0 of 31, 0 of 10 | **1 of 33, 1 of 11** | **0 of 27, 0 of 14** |
| the other four ways | 0 | 0 | 0 |
| Pop-ups asked for; of these nobody stood | 35; 4 | 35; 2 | 37; 10 |
| **(a) Down before the wall,** first 1.2 s after the stand / later (five ways) | 10 / 43 of 155 | 0 / 33 of 165 | 0 / 28 of 135 |
| up when it comes: rides, waves | 102, 9 of 10 | 132, 11 of 11 | 107, 9 of 14 |
| **(b) At the foot:** rides, waves | 98, 9 | 126, 11 | 81, 9 |
| s from the stand to the foot, middle (soonest to latest) | 3.38 (2.47 to 4.23) | 3.15 (0.57 to 4.83) | 2.93 (0.30 to 4.20) |
| m/s through the water there | 4.0 (1.1 to 5.6) | 3.5 (0.6 to 9.3) | 3.3 (1.3 to 9.6) |
| of these with 6.5 m/s or more | 0 | 10 | 5 |
| **(c) The front under the board at the stand,** degrees | 17.9 (7.2 to 19.8) | 17.0 (0.0 to 21.6) | 16.0 (-0.2 to 22.5) |

- **The one arrival is no whole ride either.** The wall grew under this surfer, who slid down its face to its foot: 6.6 m/s, nose at 53 degrees, 5.6 m ahead of the white. The fall came on the wall 0.5 s later.
- **After the stand the drop costs nobody before the wall.** One surfer from each of the nearer stands (five copies each) fell in the first 1.2 s, when the wall had come already.
- **In the pop-up it does, from 166 m.** There 10 of 37 never stand, 9 of them because the board is lost; from 172 m 2 of 35, from 178 m 4 of 35. The order's question (a) began at the stand, so this row was added later.
- **The front is no steeper under a nearer stand.** From every stand our surfers get up at the same place of the wave, 3.6 to 3.7 m ahead of its crest (the middle).
- **A nearer stand brings the foot only a little sooner.** On the same waves 0.28 s from 172 m (9 waves) and 0.38 s from 166 m (8 waves). My sum of 24 December, 6 m nearer for 1 s sooner, was wrong.
- **And a sooner foot brings no more speed.** On those waves it is 0.4 and 0.2 m/s less in the middle, and more on 4 of 9 and 4 of 8.

| The foot comes, s after the stand | Rides, all three stands | on waves | m/s there, middle (least to most) | 6.5 m/s or more |
| --- | --- | --- | --- | --- |
| 0 to 1.5 | 19 | 3 | 9.2 (3.4 to 9.6) | 14 |
| 1.5 to 2 | 0 | 0 | - | 0 |
| 2 to 2.5 | 20 | 3 | 2.4 (1.7 to 4.4) | 0 |
| 2.5 to 3 | 72 | 9 | 2.9 (0.8 to 5.3) | 0 |
| 3 to 3.5 | 113 | 10 | 3.9 (1.1 to 5.7) | 0 |
| 3.5 to 4 | 61 | 9 | 4.0 (1.3 to 5.9) | 0 |
| 4 and later | 20 | 6 | 3.6 (0.6 to 6.6) | 1 |

- **The 15 fast ones are four surfers, on 3 waves.** The wall grew under them while they dropped. In three of the four it threw them straight at the beach: 9.2 to 9.6 m/s at the foot, the nose at -2 to 18 degrees. Where the wall came from behind, no ride has 6.5 m/s at its foot (0 of 244, 5.7 at most).

**Why it doesn't help** (asked after the count; it describes and decides nothing):

- **Our surfers run out in front of the wall.** Before the foot comes they get 6 to 9 m ahead of the crest (the middle of each start). The wall's foot lies 2.4 to 4.6 m ahead of it (the middle of each stand, when the speed ends).
- **They are right once, but in the wrong place.** In 82 of 455 rides, on 9 of 15 waves, speed, nose and the distance to the white are all right at one moment, about 1.9 s after the stand. The foot then lies 3.3 m behind them. It comes 1.1 s later, and 6.7 m/s have become 4.1.
- **It is the same from every stand.** When the 6.5 m/s end, the foot still needs 0.9 s from 178 m and 1.1 s from 172 and 166. It catches our surfers only once they are slower than the wave.
- **The wall takes no speed from them.** The same surfer with and without the wall in the water has the same speed until 2.5 s after the stand: 7.7 m/s at 2.0 s and 5.7 at 2.5, on 25 pairs from 9 waves, 178 m. It goes on the flat water in front of the wave, as before the wall was there: at 2.5 s a surfer who went straight on for 2 s has 6.9 m/s, one who turned from 0.5 s on 5.6 (`speed.mjs`).
- **The whole ride of step 3 never made that turn.** It was started already turned, 3.3 m in front of the foot like ours, but with 9.4 to 9.8 m/s. At the foot, 1.3 s later, it had 7.6 left.

**What this says about the wall, on paper.** The same rides, the surfers unchanged, the wall's foot further out in front of its crest. How many waves the best way would arrive on:

| The foot further out by, m | 178 m: the wall stands when it does today / from the first moment on (of 10 waves) | 172 m (of 11) | 166 m (of 14) |
| --- | --- | --- | --- |
| 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| 1 | 0 / 0 | 1 / 0 | 0 / 0 |
| 2 | 0 / 1 | 1 / 1 | 0 / 0 |
| 3 | 1 / 3 | 1 / 2 | 0 / 0 |
| 4 | 0 / 3 | **4 / 6** | 2 / 2 |
| 5 | 0 / 3 | 4 / 6 | 1 / 1 |
| 6 | 0 / 3 | 4 / 6 | 1 / 1 |

- **How long it stands is not what is missing.** If it stood from the first moment on, no ride would arrive. On Medium it stands for 17 s and along 101 m of the reef (the middle of the 19 waves with 5 s or more).
- **Its height alone is not either.** A wall of 2.4 m instead of 1.5 has its foot about 0.8 m further out (worked out from its shape). And if the asked speed is made to fit the height of today's wall (5.1 m/s for 1.5 m, by the root of the height), 1 of 10, 1 of 11 and 0 of 14 waves have an arrival.
- **A foot 4 m further out would do it on paper, from 172 m only.** That would be a long gentle run-in, about as long as the sea's own front is without the wall (7 to 8 m, worked out). It changes the look of the wall. And the steep part itself would still come as late as today, so an arrival at such a foot says less than one at today's.
- **On Big the speed lasts longer.** With today's hands those who are still up there have 8.9 m/s at 2.5 s (7 rides, 5 waves) and 7.3 at 3.0 s (6 rides, 4 waves); on Medium it is 5.7 and 4.3. But only 7 of 20 are still up at 2.5 s, on Medium 25 of 31. Since then the 24 ways were ridden there (first part): the speed does last longer, but the foot comes later too, and none arrives.

**From outside this question** (the coordinator's remark, checked against the stored readings of the clips): in none of the clips [51](https://github.com/vice7770/surfing-game/blob/claude/video-ref-51/docs/research/new-rider/3.9/video-ref-51-roundhouse-cutback.md), [53](https://github.com/vice7770/surfing-game/blob/claude/video-ref-53/docs/research/new-rider/3.9/video-ref-53-two-turns-in-slow-motion.md) and [54](https://github.com/vice7770/surfing-game/blob/claude/video-ref-54/docs/research/new-rider/3.9/video-ref-54-the-turn-with-the-back-to-the-wave.md) does the surfer go up the wall straight from the take-off. In each the surfer is riding along the wave already when the picture begins. In 53 and 54 a low turn at the wall's foot leads up it, in 51 a wide turn back toward the white. So whatever Big says, the lasting way to the trick is a first turn that ends close to the wave instead of 6 to 9 m in front of it. That belongs to the riding, not to the wall.

**Checks.** The verdict is read twice (`hands.mjs`, and `checkHands.py`, written from the words of the rules alone): 300 rides, none differs. So is everything in the first two tables and on the same waves (`near.mjs`, `checkNear.py`; the pop-ups by `bywave.mjs`, `checkByWave.py`) and what stands under "why" and "on paper" (`outrun.mjs`, `checkOutrun.py`): 455 rides, none differs. The lengths of the wall and of the sea's own front are worked out once, not read twice.

## Can the hands bring our surfer to the foot? 24 ways on Medium

**The question** (the coordinator's, 24 December): is there a way of holding stick and R2 that a player can do, which brings our surfer to the wall's foot with 6.5 m/s or more, the nose 50 to 70 degrees off the beach, 3 to 7 m ahead of the white, and still up?

**The answer on Medium: no, none of the 24.** Seas 1 and 2, the starts x 66, 60 and 54, 178 m out, left foot forward: 744 rides on 10 waves. The rules were committed before the first of them ([LINE.md](LINE.md), 20:29 UTC).

- **0 of 744 rides arrive, on 0 of 10 waves.** 244 rides come to the foot, on 9 waves.
- **The nose can be set by the hands.** With the stick let go at 25 degrees and R2 held it stands at 59 degrees at the foot in the middle ride, and 16 of the 21 rides there are between 50 and 70. Today's hands have 94 degrees, 2 of 20. Nose and place are right together in 14 of the 744 rides.
- **The speed can't.** The fastest of the 244 has 5.6 m/s at the foot; 6.5 are asked and the whole ride had 7.6.
- **A later stick makes it worse.** At 0.5 s the middle speed at the foot is 4.1 m/s (114 of 186 rides come there), at 1.0 s 3.0 (88), at 1.5 s 2.1 (37), and at 2.0 s only 5 of 186 rides come to the foot at all. They go straight on over the flat water and slow down there.
- **R2 let go together with the stick stops part of the turning-on.** After a stick let go at 47 degrees the board turns on by 41 degrees instead of 62 (the middle of 26 pairs, less in 25 of them). At the foot the nose is then 15 degrees less far round, and the speed is the same within 0.1 m/s (the middle of 16 pairs).
- **Why the speed is missing: the foot comes too late.** Our surfer makes 6.5 m/s or more until 2.2 s after the stand with the stick at 0.5 s, and until 2.8 s with the stick at 2.0 s. The foot comes at 3.0 to 3.7 s with the stick at 0.5 s and at 3.3 to 3.9 s with a later one (the middle of each way). In all 244 rides it comes after the speed has ended, by 0.2 s at the least and 1.1 s in the middle. Even a surfer who goes straight in for 2 s has only 5.8 m/s left at 3 s (the middle of 28), on flat water, 9 m ahead of the crest.
- **So the next question was the start, not the hands.** The foot would have to reach our surfer about 1 s sooner after the stand. I worked out that a stand about 6 m nearer to the reef does that. It was ridden since and doesn't (the part above).

![Today's hands and the best way on Medium sea 1, wave 4](hands-medium1-4.png)

The best way is the first one below by the committed order: arrivals by the wave, then by the ride, then speed and nose together, then the middle distance from the three windows. No way has an arrival, so only that distance orders them. The names say it: `s0.5-n25-held` is the stick over at 0.5 s, let go at 25 degrees, R2 held; `let` is R2 let go in the same step. `r2-along` are today's hands.

| Way | Arrive as asked: rides | waves | Come to the foot: rides | waves | Speed there, middle of the rides (of the waves), m/s | fastest | Nose there, degrees off the beach | Down before the wall: rides | waves with nobody else |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| s0.5-n25-held | 0 of 31 | 0 of 10 | 21 | 9 | 4.0 (4.0) | 5.3 | 59 (60) | 10 | 1 |
| s0.5-n25-let | 0 of 31 | 0 of 10 | 20 | 9 | 3.6 (3.5) | 5.2 | 55 (54) | 10 | 1 |
| s0.5-n35-let | 0 of 31 | 0 of 10 | 18 | 9 | 4.1 (4.1) | 5.1 | 64 (66) | 12 | 1 |
| s0.5-n35-held | 0 of 31 | 0 of 10 | 19 | 9 | 4.4 (4.4) | 5.6 | 78 (82) | 11 | 1 |
| s0.5-n47-let | 0 of 31 | 0 of 10 | 19 | 9 | 4.1 (4.6) | 5.5 | 80 (83) | 11 | 1 |
| r2-along | 0 of 31 | 0 of 10 | 20 | 9 | 4.2 (4.3) | 5.4 | 94 (98) | 10 | 1 |
| s0.5-n47-held | 0 of 31 | 0 of 10 | 17 | 8 | 4.3 (4.3) | 5.6 | 94 (100) | 14 | 2 |
| s1.0-n25-held | 0 of 31 | 0 of 10 | 17 | 9 | 3.1 (3.1) | 4.0 | 67 (73) | 12 | 1 |
| s1.0-n25-let | 0 of 31 | 0 of 10 | 16 | 9 | 3.0 (3.0) | 5.1 | 60 (66) | 12 | 1 |
| s1.0-n35-held | 0 of 31 | 0 of 10 | 16 | 9 | 3.0 (3.0) | 4.2 | 95 (106) | 14 | 1 |
| s1.0-n35-let | 0 of 31 | 0 of 10 | 14 | 9 | 3.5 (3.5) | 4.2 | 70 (72) | 13 | 1 |
| s1.0-n47-held | 0 of 31 | 0 of 10 | 15 | 9 | 2.8 (2.9) | 4.0 | 114 (122) | 15 | 1 |
| s1.0-n47-let | 0 of 31 | 0 of 10 | 10 | 7 | 3.3 (3.5) | 4.3 | 98 (113) | 16 | 2 |
| s1.5-n25-held | 0 of 31 | 0 of 10 | 8 | 6 | 2.0 (2.0) | 3.2 | 70 (74) | 15 | 1 |
| s1.5-n25-let | 0 of 31 | 0 of 10 | 6 | 5 | 2.4 (2.4) | 3.3 | 73 (74) | 15 | 1 |
| s1.5-n35-held | 0 of 31 | 0 of 10 | 8 | 5 | 1.8 (2.0) | 3.3 | 110 (108) | 15 | 1 |
| s1.5-n35-let | 0 of 31 | 0 of 10 | 4 | 4 | 2.3 (2.3) | 3.1 | 92 (92) | 17 | 2 |
| s1.5-n47-held | 0 of 31 | 0 of 10 | 7 | 6 | 2.1 (2.2) | 3.3 | 127 (125) | 15 | 1 |
| s1.5-n47-let | 0 of 31 | 0 of 10 | 4 | 3 | 1.6 (1.6) | 2.7 | 133 (134) | 16 | 2 |
| s2.0-n25-held | 0 of 31 | 0 of 10 | 1 | 1 | 2.3 (2.3) | 2.3 | 108 (108) | 21 | 2 |
| s2.0-n25-let | 0 of 31 | 0 of 10 | 1 | 1 | 1.6 (1.6) | 1.6 | 83 (83) | 20 | 2 |
| s2.0-n35-held | 0 of 31 | 0 of 10 | 1 | 1 | 2.5 (2.5) | 2.5 | 115 (115) | 21 | 2 |
| s2.0-n35-let | 0 of 31 | 0 of 10 | 0 | 0 | - (-) | - | - (-) | 20 | 2 |
| s2.0-n47-held | 0 of 31 | 0 of 10 | 1 | 1 | 2.5 (2.5) | 2.5 | 119 (119) | 21 | 2 |
| s2.0-n47-let | 0 of 31 | 0 of 10 | 1 | 1 | 2.1 (2.1) | 2.1 | 115 (115) | 21 | 2 |

In brackets the middle of the waves instead of the rides. *At the foot* is read as below. *Down before the wall:* the ride is over before the wall came to the surfer; the last column counts the waves on which that is true for all of the starts.

**A wave counted twice, corrected at 23:13 UTC.** Until then this page told the waves apart by when the surfers were put in. On Medium sea 2 the surfers of the tenth and the eleventh time rode the same wave; the first ones had waited for it. So Medium has 10 waves here, not 11, and the four seas below 19, not 20. Now a wave is known by when it passes one and the same place. No ride changes, only counts and middles by the wave.

**Checks.** The copies ride as surfers of their own do: 3 of the ways, on one wave, 314 rows, none differs. Today's hands in these runs are the same as in the runs of the other computer: 35 surfers (31 of them stood up), 3218 rows, none differs. The count is read twice (`hands.mjs`, and `checkHands.py`, written from the words of the rules alone): 775 surfers, none differs. The 24 ways ride the same waves, so the order among the best of them is partly luck.

## A gain or a trap for everyday riding? Not shown so far

Every surfer here is there twice on the same wave, once with the wall in the water and once without it: Big and Medium seas 1 and 2, from the reef's corner (186 and 178 m out), riding along the wave with R2 held or with the owner's pump. The rule ([LINE.md](LINE.md), "Gain or trap") looks at who is up 10 s after the stand and at the metres along the wave. By the wave it asks for a chance under 0.05.

| With the wall less without it | Pairs | Waves (that differ) | Up at 10 s: lost / saved | Metres along, by the wave (chance) | Up at 5 s: lost / saved; this decides nothing |
| --- | --- | --- | --- | --- | --- |
| Big | 40 | 9 (5) | 0 / 0 | +0.2 (0.50) | 0 / 2 |
| Medium | 62 | 10 (10) | 0 / 0 | +0.5 (0.15) | 0 / 4 |
| both | 102 | 19 (15) | 0 / 0 | +0.4 (0.07) | 0 / 6 |

- **Nothing speaks for a trap.** In 102 pairs nobody is down within 5 s who would be up without the wall, and 6 are up who would be down.
- **It is no gain either.** After 10 s nobody is up, with the wall or without it.
- **So few waves show only much.** On Medium the metres along would have to differ by about 0.9 (worked out). On Big five waves differ at all, and the rule needs six.
- **Our surfer falls too early to tell more.** On Big sea 1, from the first stand at the corner (199 m out), 8 of 10 rides were down within 5.8 s, with the wall or without it. The wall came about 7 s after the stand.
- **Two runs wait:** Big sea 3 from 186 m and Medium sea 1 from the game's own start.
- **Read twice** (`count.mjs`, `check.py`): 408 surfers, none differs. The 0.9 m was worked out once.

## When the wall meets our surfer: four seas

Big seas 1 and 2 and Medium seas 1 and 2, started at the reef's corner (x 66, 60 and 54, 186 m out on Big and 178 m on Medium), everyday riding along the wave. 102 rides on 19 waves with the wall in the water. All of it measured, only the angle of the face is worked out.

- **On Medium the wall finds our surfer up on 9 of 10 waves** (40 of 62 rides), 2.8 s after the stand in the middle ride. On 8 of those waves at least one surfer is still ahead of the white then (23 of the 40 rides).
- **On Big on 2 of 9 waves** (4 of 40 rides), 4.3 s after the stand. Of the other 36 rides 22 were down before the wall came to that place, 2.2 s too early in the middle. The last 14 fell where the wall of their wave never stands.
- **Many never stand on Big.** Of 38 pop-ups 18 end without a stand (12 times the board is lost), on Medium 4 of 35. The wall has no part in it: without it the same ones fail, no put-in differs.
- **On Medium** 18 of the other 22 rides were down 0.7 s too early in the middle; on one wave (4 rides) the white had run past the starts before the surfers stood up.
- **By start:** x 66: 2 of 16 rides on Big, 15 of 20 on Medium; x 60: 2 of 10 and 13 of 20; x 54: 0 of 14 and 12 of 22.
- **No ride arrives as the whole ride needs it.** On Medium 39 rides come to the wall's foot, with 4.2 m/s through the water in the middle (1.1 to 5.5; the whole ride 7.6). Their way is 35 degrees from straight up the wave (at most 48; the whole ride 65). The nose points 96 degrees off the beach (35 of the 39 more than 75; the whole ride 58). The wall is 1.5 m high (1.3 to 2.0; the test wall 2.4).
- **On Big the wall grows under them.** When it comes the four are a quarter of the way up it, at 6.3 m/s, with the nose 24 to 44 degrees off the beach and 15 degrees down (the middle of the four). They slide down and fall 0.2 to 0.8 s later. None comes to its foot.
- **The best arrival** is on Medium sea 1, wave 4, from x 54: 6.4 to 6.5 m/s, 55 to 60 degrees and 6 m ahead of the white when the wall comes. At its foot 4.3 m/s and 36 to 39 degrees are left.

![Medium sea 1, wave 4, from above and as the wave sees it](wave-medium1-4.png)

**What the picture shows, a lead and not a proof.** The surfer from x 54 lets go of the stick with the nose 47 degrees off the beach. The body still leans 38 degrees, and the board turns on to 93. All that happens on the flat water ahead of the wave: the speed falls from 8.4 to 4.8 m/s in 1.1 s, and the wave runs into a surfer who hardly moves away from it. The whole ride passes the same place with its nose at 57 degrees and 7.7 m/s.

| Size, sea, wave | The wall first stands at x, s after the stand | Starts whose surfers it finds up | It comes at, s after the stand | Up then, rides | Through the water when it comes, m/s | at its foot | Way when it comes, deg from straight up the wave | at its foot | Wall, m high | Face when it comes, deg | the steepest while they are up | Ahead of the white, m |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| big 1, 1 | 45, 5.1 | none | 5.0 | 0 of 6 | - | - | - | - | - | - | - | - |
| big 1, 2 | 54, 4.2 | 66, 60 | 4.1 to 4.6 | 3 of 6 | 5.8 to 6.3 | - | 82 to 85 | - | 1.9 to 2.0 | 47 to 49 | 65 to 74 | 5.5 to 7.7 |
| big 1, 3 | 54, 4.0 | none | 4.0 | 0 of 2 | - | - | - | - | - | - | - | - |
| big 1, 7 | never | none | - | 0 of 4 | - | - | - | - | - | - | - | - |
| big 2, 4 | 50, 2.8 | none | 2.8 | 0 of 6 | - | - | - | - | - | - | - | - |
| big 2, 6 | 54, 4.4 | 60 | 4.8 | 1 of 6 | 6.5 | - | 74 | - | 2.3 | 50 | 59 | 7.9 |
| big 2, 9 | 35, 8.1 | none | - | 0 of 2 | - | - | - | - | - | - | - | - |
| big 2, 10 | 55, 5.1 | none | 5.0 to 8.9 | 0 of 6 | - | - | - | - | - | - | - | - |
| big 2, 16 | never | none | - | 0 of 2 | - | - | - | - | - | - | - | - |
| medium 1, 3 | 55, 2.9 | 66, 60, 54 | 2.8 to 3.5 | 6 of 6 | 1.3 to 3.7 | 1.8 to 3.6 | 17 to 36 | 25 to 36 | 1.4 to 1.6 | 39 to 41 | 40 to 55 | -3.0 to 7.2 |
| medium 1, 4 | 55, 2.5 | 66, 60, 54 | 2.4 to 2.8 | 6 of 6 | 5.9 to 6.6 | 4.0 to 5.0 | 48 to 60 | 34 to 43 | 1.6 to 1.7 | 41 to 43 | 52 to 70 | -5.5 to 6.1 |
| medium 1, 5 | 54, 2.8 | 66, 60, 54 | 2.6 to 3.0 | 6 of 6 | 5.3 to 6.2 | 4.5 to 5.5 | 42 to 48 | 35 to 43 | 1.7 to 2.0 | 44 to 47 | 61 to 74 | -4.1 to 7.0 |
| medium 2, 5 | 49, -2.5 | none | before the stand | 0 of 4 | - | - | - | - | - | - | - | - |
| medium 2, 7 | 54, 2.2 | 60, 54 | 2.2 to 2.3 | 4 of 6 | 5.7 to 6.6 | 2.6 to 4.2 | 55 to 65 | 23 to 44 | 1.4 to 1.6 | 41 to 42 | 58 to 64 | -1.3 to 4.6 |
| medium 2, 8 | 56, 3.5 | 66 | 3.4 | 2 of 4 | 2.5 to 3.6 | 2.5 to 3.6 | 34 to 48 | 34 to 48 | 1.5 | 46 | 49 to 57 | 0.6 to 1.0 |
| medium 2, 9 | 53, 2.7 | 66 | 2.9 | 2 of 6 | 5.0 to 5.3 | 4.3 to 4.4 | 36 to 41 | 35 to 37 | 1.5 | 45 | 48 | -5.5 |
| medium 2, 10 | 53, 3.6 | 66, 60, 54 | 2.3 to 3.5 | 6 of 12 | 1.1 to 4.9 | 1.1 to 3.4 | -40 to 47 | -40 to 32 | 1.5 | 42 to 45 | 53 to 64 | -2.5 to 3.6 |
| medium 2, 12 | 54, 2.8 | 66, 60 | 2.6 to 2.8 | 4 of 6 | 4.1 to 5.7 | 4.1 to 4.9 | 33 to 41 | 33 to 40 | 1.6 to 1.8 | 47 to 48 | 55 to 68 | -3.8 to 3.0 |
| medium 2, 13 | 54, 2.1 | 66, 54 | 2.1 to 3.1 | 4 of 6 | 5.4 to 8.3 | 4.2 to 5.5 | 43 to 108 | 35 to 45 | 1.3 to 1.7 | 40 to 45 | 42 to 70 | -7.8 to 3.6 |
| The whole ride of step 3, at the foot of the test wall | | | | | - | 7.6 | - | 65 | 2.4 | - | about 69 | 5.1 |

**How to read it.**

- *The wall* is the steep shape where its share is over a half. *It comes to a surfer* when it stands at their place and its crest is less than 12 m behind them. For a surfer who is down already it is the moment the same wall stands where they fell.
- *The way* is the surfer's way as the wave sees it: 0 degrees is straight up the wave, 90 along it, 180 straight at the beach. *At its foot* is read as the whole ride's own numbers were. "-" there means that they never came to the foot.
- *The face* is its steepest angle at the surfer's place, worked out from the share, the height and the length with the game's own shape. Tried on 268 places of the two recorded walls where the angle was measured, it is off by 0.2 degrees in the middle, 9 of 10 within 1.4, the furthest by 4.1. When the wall comes it is 40 to 50 degrees by its definition; the next column says how steep it became while they were up.
- *Ahead of the white:* less than 0 means that the white had passed them.
- Two rides a start, R2 held and the owner's pump. On Medium sea 2 the surfers of two put-ins rode wave 10, so it has twelve.
- **Read twice:** `waves.mjs`, and `checkWaves.py`, written from the words alone. 102 surfers, none differs.

**The version.** The four seas rode `claude/canyon-steep` 933c5bd38. The cures of the wall's foot came after it (up to 4cd1a53be on that branch; c0c0ad205 there is 7f7badeea elsewhere). They can't change any number on this page. Nothing under `src/physics` differs. The bench, compiled from both versions and compared line by line, differs by the foam engine, which this address leaves off, by constants of the drawing and by one comment. The cures change where the foam and the water's strip are drawn. How often and how long the wall stands is its builder's count, not this one.

## How it was ridden

- **The game:** `claude/canyon-steep` 933c5bd38 with the owner's own address (47 switches, `address.txt`). Every place on the wall is worked out for itself (`steepCell` 0; the game's own picture uses a grid).
- **With and without the wall on the same sea.** The wall never writes into the sea. So one running sea carries both: half of the surfers read its water with the wall, half without it. They read the water and never push it.
- **One surfer paddles in per wave, start and water. The others are copies of them,** made one step after the pop-up is asked for. So the hands are compared on the same take-off.
- **The button** is pressed at the game's cue, 3.6 m/s through the water. In the rides with a later press the copies are made at the cue, and each presses 0.3, 0.6 or 0.9 s after it.
- **The hands** are the owner's: weight forward until 4.4 m/s through the water; then R2 held from 0.2 s after the stand (`r2`), or L2 held from the stand with R2 pulsed on top, 1.0 s pressed and 0.3 s let go (`pump`; that it is pulsed so and over and over is my choice).
- **The stick** goes over along the wave 0.5 s after the stand and is let go once the nose is 47 degrees off the beach, to end at 55; past 67 it is pushed back.
- **The starts.** 1: the game's own, x 105, 225 m out on Big and 215 m on Medium. 2: the reef's corner, x 60, 54 and 66, from two distances: 199 m out on Big and 191 m on Medium (found by trying, without the wall), and 186 m and 178 m (as far outside the white's line as the game's own start; added after the count of Big sea 1). The two are counted apart.
- **Two computers** (Apple M4 Pro and Apple M1) shared the runs, and they give the same rides: 14 rides of Big sea 1 and 10 of Medium sea 1, ridden on both, are the same row by row.

**Checks.**

1. **Without the wall is the game as it is.** The surfers without the wall, beside surfers with it, ride exactly as in a run with the switch left out of the address: 30 rides that are in both runs (Big sea 1), 873 rows, none differs.
2. **The bench rides as the older one did.** R2 along the wave from the game's own start ends as the stored rides of `claude/stand-depth` 050c8d731 do, 9 of 9 (Big sea 1 and Medium sea 1).

## What this can't say

- **Most rides on Big are over before the wall comes,** with the wall and without it alike. So no place of the start can show much about the wall there as long as our surfer falls that early.
- **24 ways of holding the stick are not all ways.** Nothing is touched after the stick is let go; nobody pumps, nobody turns before 0.5 s, and nobody steers back but today's hands. The speed budget says that such hands can't bring 6.5 m/s to a foot that comes after 3 s, but they weren't ridden.
- **The later press is two ways on two seas of Big, from the reef's corner,** by a surfer who only paddles straight on until then. From the game's own start it has been ridden since, on twelve seas, and it is no gain there (above).
- **On Medium nobody rode with the right foot forward.** Those two runs were taken off the list on 25 December, since Medium was decided.
- **The nearer stands are two seas of Medium, left foot forward.** "On paper" leaves the surfers as they rode; on other water they would ride otherwise.
- **The whole ride is one ride on a test wall,** found by a search. That a slower or straighter arrival can't make it is not shown here.
- Calm wind, middle tide, two seas of each size.

## The files

| File | What it is |
| --- | --- |
| `LINE.md` | the reading rules, with their dates |
| `rides.ts`, `look.ts`, `fork.ts`, `keys.txt`, `address.txt` | the bench: the running sea, its surfers, the rows (since 25 December also the way up, from the press of the button to the stand); the switches the surfer is built with; the owner's address |
| `choose.mjs` | the first distance of start 2 |
| `waves.mjs`, `footOf.mjs`, `faceAngle.mjs`, `checkWaves.py` | the table on this page; where the foot is; the angle of the face; the table read a second time |
| `picture.mjs`, `wave-medium1-4.png` | the picture of the four seas |
| `hands.mjs`, `checkHands.py`, `speed.mjs` | the count of the 24 ways; the same count read a second time; when the speed ends and when the foot comes |
| `bywave.mjs`, `checkByWave.py` | wave by wave: the pop-ups, who is up when the wall comes and how fast, what comes to its foot, the verdict and what is missing; the same read a second time |
| `press.mjs`, `checkPress.py` | the player's own later press: the pop-ups and the rides for each press, the verdict, who stands on which front and who still rides 3 and 5 s after the cue; the same read a second time |
| `popups.mjs`, `checkPopups.py` | the pop-ups one by one: how each ends (stood, lay down again, nose under, board lost, thrown), with the front's slope and the crest's distance at the press; the same read a second time. Only for runs with the rows `press` and `u`, that is from the three runs on Big on |
| `later.mjs`, `checkLater.py` | whether a later stick saves falls on Big, by the rule; the same read a second time |
| `pictureHands.mjs`, `hands-medium1-4.png`, `draw.mjs` | the picture of the ways; what both pictures share |
| `scaledFoot.py` | the speed at the foot scaled to each wall's own height, over all runs of both sizes |
| `near.mjs`, `checkNear.py` | the stands nearer to the reef beside the first one: down before the wall, when the foot comes, the speed there, the front under the board at the stand, the same waves from two stands, the asked speed scaled to the height; the same read a second time |
| `outrun.mjs`, `checkOutrun.py`, `without.mjs` | why a nearer stand doesn't help, and the foot further out on paper; the same read a second time; the same surfer with and without the wall |
| `count.mjs`, `check.py`, `why.mjs`, `walls.mjs` | the counts for "gain or trap", a second reader, what ended each ride, how often the wall stands |
| `foot.mjs` | what the surfers bring to the foot, with its spread |
| `same.mjs` | the two checks, and the copies against surfers of their own |
| `found.ts`, `whole.ts` | the whole ride of step 3 read the same way; the search on the two recorded walls (both belong beside the scripts of `claude/vertical-turn`) |
