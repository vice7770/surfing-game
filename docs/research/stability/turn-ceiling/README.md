# How hard can the game's surfer turn at all?

29 December 2026, branch `claude/turn-ceiling`, from main `ab6036df0`. A study: nothing in the game is changed. The surfer, board and switches are today's address (`address.txt`).

Words: **pull** = nose turning rate × speed over ground, in g (the measure of the board sensors); **roll** = how far the board is on its rail; **lean** = how far the body is over, from the feet
to its middle; **push** = where the feet press, mm inside the board's middle line (the sole ends at 130); **reserve** = the balance bar; **curve** = atan( v² / (4.5 m · g) ), v through the water.
"Level water" is a flat sea without waves, with a push along the board in place of the wave's slope; "sea" is the game's own live Canyon.

## Answers

**What holds**

1. **What gives out first.** In a steady turn it is the rail rule (`RAIL_BITE`) at 48° to 51° of roll up to 10.5 m/s, and the feet at the sole's edge at 12 m/s. The legs never do: the knees carry 81 % of their
   strength at most, and the speed lost stays at 3 to 4 m/s². What stops today's turn earlier is none of these but the most lean the balance is asked, 35° to 45°.
2. **The ceiling as a function** (level water): roll = atan( pull / (0.71 + 0.029 · min(v, 9)) ), load = √(1 + pull²), speed lost 2.0 + 1.05 · pull² m/s². At the last roll that holds: 1.0 g at 6 m/s, 1.1 at 7 and 8, 1.2 at 9,
   1.2 to 1.3 at 10.5, 1.2 to 1.4 at 12. The lean for a pull, by stance and speed, is the second table of section 1.
3. **How far over a surfer can still be brought up** is one curve for all stances: atan( v² / (4.5 m · g) ), 39° / 48° / 55° / 61° at 6 / 7 / 8 / 9 m/s through the water. In the flat, where nothing pushes the board,
   it is 5.5 m instead of 4.5. On three seas it holds as well. The balance bar does not see it (section 5).
4. **The lean over that curve is the warning, up to about 9 m/s:** it goes red 0.4 to 0.5 s before a fall that comes from too much lean on a board too slow. On Big it warns of 18 % (seed 1) and 27 % (seed 2) of the falls:
   most of the others are not of that kind (sections 6, 9).
5. **A quick way in throws the surfer from 9 m/s up**, by a bounce of board and surfer on the water and not by the force of the turn. With the lean asked at a pace that falls with what is left (T = 0.3 s) 22 of 23 falls
   at 10.5 m/s are gone and the pull stays (section 4a). At 12 m/s a cap over 35° is no use. On the Big sea it was tried on it keeps 13 of 25, but there a higher cap
   brings no more pull than today's (section 9). **Another kind of fall on Big is a turn begun while the board still drops** and is hardly in the water; there the smooth way in keeps 2 of 8.
6. **The push of the legs is a kick, not a tighter turn:** from 0.55 g to 0.9 to 1.1 at 7 and 8 m/s and 1.6 at 9 for 0.3 s, and 2° to 7° further round after 1 s. It brings the body up by 8° to 13°, and from 10 m/s it throws the surfer: the feet have
   no room left. In the hardest found turns it adds nothing at 7 m/s (section 2, 3).
7. **The hardest turn in and out that was found** pulls 1.7 to 2.2 g over its best 0.5 s, about twice today's, and 1.2 to 1.8 g when 70 % of the speed must be left, so the body and the board can do it; from a player's hands about 1.5 g is left at 7 m/s, 1.1 to 1.2 at 9, 1.0 at 10.5
   (sections 3, 4). All of it is a lower bound.
8. **Against real boards** ours pulls about a third less at the same roll, because it has no fall to stop when the turn begins, not because of a constant of the board (section 10).

**Closed**

- A rail rule of 60° instead of 48°: no gain in the searches, 0.1 to 0.2 g once the lean is allowed, nothing before. The fault it was made for is cured by another change (section 7).
- Pushing the legs out to come up when the board has become slow: five ways of it, 304 rides each, save 7 rides and lose 118 (section 5).
- Asking no more lean while the feet carry little: the load falls when the lean asked is already at its end (section 4a).
- The board's damping up and down as the cause of the bounce: it is as large as theory says, or larger (section 4a).

**Numbers to quote, and what they stand on**

| Number | Stands on |
|---|---|
| The function and the lean table | level water, 475 steady cases, one body |
| The curve, 4.5 m (5.5 m in the flat) | level water, 280 (274) of 294 rides told right, by steps of 4°; on three seas, 18 waves, Crouch and Compress: 11 of 11 fell within 5° of it, 16 of 29 at 5° to 15° under it, 3 of 204 further under it |
| Ratio over 1.0: 65 % of the falls 0.3 s ahead, 13 % false alarms | Medium seed 1, 5 waves, 135 rides, 51 falls; Big seed 1, 6 waves, 159 rides, 25 falls: 18 % and 1 %; Big seed 2, turns alone, 7 waves, 198 rides, 32 falls: 27 % and 0 %. The rule's builder counts it anew on six seas: theirs is the one to quote |
| Smooth way in: 23 falls to 1 | level water, 10.5 m/s, 56 rides, caps 45° and 50°; the 23 come from 8 pairs of cap and hands |
| Price of 80° round: 34 to 38 % of the speed in the flat, 11 to 26 % on top of riding straight, 0.8 to 2.0 g | level water, from the steady table |
| Price on the waves for 10° round: 4.0 to 5.7 % of the speed on water under 6°, −1.0 to 2.6 % on 6° to 12° of slope | Medium seed 1, Big seeds 1 and 2: 4, 6, 4 waves in the flat, 4, 4, 5 on the slope |
| Found turns, 1.7 to 2.2 g, 1.2 to 1.8 with 70 % of the speed | one search a case, differences under 0.15 g say nothing |
| The smooth way in on Big: 25 falls to 12, none anew, pull −0.13 to −0.19 g; against today's cap the same pull and 12 falls for 14 | Big seed 2: 7 waves, 84 rides with the caps 45° and 50°, 84 with today's; without the stick 0 of 21 fall |
| Falls on the way in come where the feet carry under 0.75 as the turn begins | 28 of 28, on 2 of 18 waves of three seas: a thing to test, not a rule |

## 1. The steady turn (level water)

`steady.ts` holds a lean by force and lets the board find its own roll; the ankles, knees and feet are then read, not limited. So this is the ceiling of the physics and of the
body, not of the balance. The sum of what holds the lean from outside is under 12 N·m in every row used, and the game's own balance, riding the same water, lands on the same
line (`free.ts`).

The last roll at which every part still holds:

| Speed through the water | Stance | Rail | Lean | Pull | Radius | Push inside the board's middle | Load | Knees | Speed lost | What ends it |
|---|---|---|---|---|---|---|---|---|---|---|
| 6 m/s | stand | 48° | 40° | 0.98 g | 4.8 m | 14 mm | 1.34 | 44 % | 3.2 m/s² | no steady turn |
| 6 m/s | crouch | 49° | 43° | 1.03 g | 4.4 m | 18 mm | 1.38 | 60 % | 3.5 m/s² | ankles |
| 6 m/s | compress | 49° | 43° | 1.02 g | 4.3 m | 18 mm | 1.38 | 66 % | 3.5 m/s² | ankles |
| 7 m/s | stand | 50° | 46° | 1.11 g | 5.6 m | 36 mm | 1.42 | 47 % | 3.3 m/s² | ankles |
| 7 m/s | crouch | 50° | 47° | 1.09 g | 5.5 m | 36 mm | 1.42 | 62 % | 3.3 m/s² | ankles |
| 7 m/s | compress | 50° | 48° | 1.09 g | 5.4 m | 39 mm | 1.43 | 68 % | 3.4 m/s² | ankles |
| 8 m/s | stand | 50° | 49° | 1.14 g | 6.9 m | 61 mm | 1.45 | 48 % | 3.3 m/s² | ankles |
| 8 m/s | crouch | 50° | 50° | 1.11 g | 6.8 m | 59 mm | 1.45 | 64 % | 3.2 m/s² | ankles |
| 8 m/s | compress | 50° | 51° | 1.10 g | 6.8 m | 59 mm | 1.44 | 69 % | 3.2 m/s² | ankles |
| 9 m/s | stand | 50° | 52° | 1.17 g | 8.3 m | 92 mm | 1.48 | 49 % | 3.4 m/s² | ankles |
| 9 m/s | crouch | 51° | 55° | 1.20 g | 7.9 m | 91 mm | 1.51 | 66 % | 3.5 m/s² | ankles |
| 9 m/s | compress | 51° | 57° | 1.20 g | 7.8 m | 92 mm | 1.51 | 72 % | 3.6 m/s² | ankles |
| 10.5 m/s | stand | 50° | 55° | 1.18 g | 10.9 m | 119 mm | 1.50 | 50 % | 3.4 m/s² | ankles |
| 10.5 m/s | crouch | 50° | 58° | 1.19 g | 10.6 m | 123 mm | 1.51 | 67 % | 3.7 m/s² | no steady turn |
| 10.5 m/s | compress | 53° | 63° | 1.32 g | 9.6 m | 122 mm | 1.61 | 77 % | 4.1 m/s² | ankles |
| 12 m/s | stand | 50° | 57° | 1.19 g | 13.8 m | 135 mm | 1.52 | 50 % | 3.5 m/s² | feet, ankles |
| 12 m/s | crouch | 51° | 61° | 1.23 g | 13.2 m | 133 mm | 1.55 | 68 % | 3.6 m/s² | feet, ankles |
| 12 m/s | compress | 55° | 67° | 1.43 g | 11.4 m | 134 mm | 1.69 | 81 % | 4.2 m/s² | feet, ankles |

pull g / speed lost m/s² at a rail (mean of the three stances)
| Rail | 6 m/s | 7 m/s | 8 m/s | 9 m/s | 10.5 m/s | 12 m/s |
|---|---|---|---|---|---|---|
| 20° | 0.33 / 2.3 | 0.34 / 2.1 | 0.34 / 2.0 | 0.34 / 1.9 | 0.34 / 1.9 | 0.34 / 2.0 |
| 30° | 0.52 / 2.5 | 0.53 / 2.3 | 0.54 / 2.2 | 0.55 / 2.2 | 0.55 / 2.2 | 0.55 / 2.3 |
| 40° | 0.76 / 2.9 | 0.77 / 2.7 | 0.79 / 2.6 | 0.81 / 2.7 | 0.82 / 2.7 | 0.81 / 2.6 |
| 45° | 0.90 / 3.1 | 0.91 / 2.9 | 0.93 / 2.9 | 0.96 / 3.0 | 0.99 / 3.2 | 0.98 / 2.9 |
| 50° | 1.06 / 3.5 (2 of 3) | 1.09 / 3.3 | 1.12 / 3.2 | 1.17 / 3.4 | 1.18 / 3.6 | 1.18 / 3.5 |
| 55° | 1.23 / 4.1 (2 of 3) | 1.27 / 3.7 (2 of 3) | 1.35 / 3.8 | 1.39 / 3.9 | - | 1.43 / 4.2 (2 of 3) |
| 60° | 1.46 / 4.7 (2 of 3) | 1.53 / 4.5 (2 of 3) | 1.62 / 4.4 | 1.71 / 4.8 | - | 1.78 / 5.1 (2 of 3) |
| 65° | - | 1.78 / 5.2 (2 of 3) | 1.90 / 5.2 (2 of 3) | 2.10 / 5.6 (2 of 3) | - | - |

"Ankles" is not weakness: it is `RAIL_BITE`, the rule that takes the ankles' room away between 48° and 52° of roll (section 7). The knees never go past 81 % of their strength,
the friction of the feet stays under a fifth of the grip, and up to 10.5 m/s the feet are within the sole. At 12 m/s they stand at or just past its edge from 0.6 g on.

As a function (`function.py`, checked on 475 cases, 15° to 60° of roll; the lean 90 % within 1.5°, at most 3.3° off; the roll at most 1.4° off):

- roll = atan( pull / (0.71 + 0.029 · min(v, 9)) )
- load = √(1 + pull²); speed lost = 2.0 + 1.05 · pull² m/s² (within 0.7)
- lean = line + asin( push · cos(roll − line) / legs ), line = atan( pull · (1 − d/R) ), d = legs · sin(lean) − push · cos(roll), R = v² / (9.81 · pull);
  the legs' line is 0.85 m standing, 0.655 in Crouch, 0.549 in Compress; the push by speed and pull is a small table in the file.

The lean that belongs to a pull, the body's tighter circle counted (measured rows, straight between them; − = no steady turn found there):

| Pull | Stance | 6 m/s | 7 | 8 | 9 | 10.5 | 12 |
|---|---|---|---|---|---|---|---|
| 0.6 g | tall | 31° | 32° | 34° | 36° | 37° | 39° |
| 0.6 g | Crouch | 32° | 34° | 36° | 38° | 40° | 42° |
| 0.6 g | Compress | 32° | 35° | 37° | 39° | 41° | 44° |
| 0.8 g | tall | 37° | 39° | 41° | 43° | 45° | 46° |
| 0.8 g | Crouch | 37° | 40° | 43° | 45° | 47° | 49° |
| 0.8 g | Compress | 39° | 41° | 44° | 47° | 49° | 51° |
| 1.0 g | tall | − | 44° | 46° | 48° | 51° | 52° |
| 1.0 g | Crouch | 42° | 45° | 47° | 51° | 54° | 55° |
| 1.0 g | Compress | 43° | 46° | 49° | 52° | 56° | 57° |
| 1.26 g | tall | − | 48° | 51° | 54° | − | 58° |
| 1.26 g | Crouch | 46° | 49° | 53° | 56° | 60° | 61° |
| 1.26 g | Compress | 47° | 50° | 54° | 58° | 62° | 64° |
| 1.56 g | tall | − | − | 54° | 58° | − | 63° |
| 1.56 g | Crouch | 49° | 53° | 56° | 61° | − | 67° |
| 1.56 g | Compress | 50° | 54° | 59° | 63° | − | 69° |

## 2. The push of the legs in a held turn (level water)

`legs.ts`: a turn held by the game's own balance with the full stick, then the legs go out along a smooth curve; everything else stays the game's. Compress, 0.3 m of push; the best
0.3 s, against 0.54 / 0.56 / 0.62 / 0.72 g before the push:

| Speed | in 0.4 s | in 0.6 s | in 1.0 s | Compress let go as today |
|---|---|---|---|---|
| 7 m/s | 0.93 g | 0.88 | 0.79 | 0.97 |
| 8 m/s | 0.93 | 1.06 | 0.88 | 0.66 |
| 9 m/s | 1.57 | 1.33 | 0.86 | 0.84 |
| 10 m/s | falls at 0.5 s | falls at 1.1 s | 1.18, falls at 1.35 s | 0.80 |

- The first 0.2 s give nothing: the nose turns slower and the board slips out. The most pull comes near the end of the push and is over 0.4 to 0.8 s later.
- It is a kick, not a tighter turn: 2° to 7° further round after 1 s, about none after 2 s. The lean first deepens by 4° to 5° and the roll by 10° to 16°, then the body comes up,
  8° to 13° under its deepest lean.
- Load 1.9 / 1.6 / 1.35 body weights, knees at 87 / 73 / 64 % of their strength; at 9 m/s the push of the feet goes from 91 to 117 / 110 / 103 mm. From 10 m/s it is the feet that
  throw the surfer: no room is left to catch the kick.
- From Crouch 0.195 m with Crouch still asked turns 12° to 32° further in 2 s at 7 to 9 m/s. That is probably the lean asked and not the legs; not tested apart.
- `push.ts` (the same with the lean, the push of the feet or the roll held fixed) taught nothing: with the lean held rigid it asks 200 to 330 mm of sole, with the others the body
  topples within half a second.

## 3. The hardest turn in and out (level water)

`best.ts` searches (CMA-ES, 400 rides a case, 16 a round) for a smooth movement on top of the game's own balance: ankles, trunk, lean asked and twist asked (`PlannedTurn`, a knot every
0.4 s over 2 s) and the length of the legs. The stick is out for 0.8 s from riding straight; the score is the best 0.5 s of the nose's pull, and the surfer must be up 3.5 s after the stick went
out. The body keeps its limits and the balance its 0.1 s. Refused also where the game would let it stand: the push past the sole's edge, no balance reserve, the knees at their limit, the board
more than 10° sideways. (The first try had no such bounds and "won" with 3.0 g: the nose spun out with the push at 152 to 187 mm.) **All of this is a lower bound.**

Without a demand on the speed. "Speed" in the first column is the one when the stick goes out; the board itself then runs up to 1.5 m/s faster, on the outside of the body's circle.

Each cell: best 0.5 s of pull, way round in its best 0.96 s, largest roll, least reserve, least speed over the ground. "today": the same stick with the game as it is (pull, way round, least reserve).

| Speed when the stick goes out | Stance | today, the same stick | no demand | 70 % | 80 % |
|---|---|---|---|---|---|
| 6 m/s | tall | falls at 1.6 s |  | none found | none found |
| 6 m/s | Crouch | 0.75 g, 53°, 0.44 |  | **1.21 g**, 65°, 36°, 0.25, 4.7 m/s | **1.10 g**, 59°, 37°, 0.15, 4.8 m/s |
| 6 m/s | Compress | 1.17 g, 76°, 0.28 |  | **1.76 g**, 102°, 52°, 0.08, 4.6 m/s | **1.65 g**, 90°, 51°, 0.10, 5.1 m/s |
| 7 m/s | tall | 0.93 g, 44°, 0.42 | **1.95 g**, 113°, 51°, 0.11, 3.7 m/s | **1.49 g**, 66°, 42°, 0.24, 4.9 m/s | **1.19 g**, 49°, 32°, 0.33, 5.7 m/s |
| 7 m/s | Crouch | 0.87 g, 56°, 0.37 | **2.08 g**, 98°, 51°, 0.17, 3.7 m/s | **1.41 g**, 61°, 40°, 0.23, 5.2 m/s | **1.10 g**, 51°, 36°, 0.14, 5.6 m/s |
| 7 m/s | Compress | 0.88 g, 58°, 0.34 | **2.01 g**, 96°, 53°, 0.16, 4.9 m/s | **1.77 g**, 84°, 52°, 0.24, 5.2 m/s | **1.50 g**, 73°, 46°, 0.24, 5.7 m/s |
| 9 m/s | tall | 0.76 g, 41°, 0.26 | **2.21 g**, 73°, 55°, 0.05, 7.0 m/s |  |  |
| 9 m/s | Crouch | 0.89 g, 51°, 0.36 | **2.03 g**, 74°, 51°, 0.16, 6.4 m/s |  |  |
| 9 m/s | Compress | 0.84 g, 45°, 0.31 | **1.79 g**, 83°, 54°, 0.03, 6.8 m/s |  |  |
| 10.5 m/s | tall | 0.88 g, 38°, 0.13 | **1.67 g**, 46°, 46°, 0.13, 8.4 m/s |  |  |
| 10.5 m/s | Crouch | 0.91 g, 40°, 0.29 | **2.01 g**, 63°, 50°, 0.13, 8.1 m/s |  |  |
| 10.5 m/s | Compress | 0.82 g, 38°, 0.12 | **1.78 g**, 58°, 50°, 0.22, 8.6 m/s |  |  |

At 6 m/s tall there is no turn that stays up inside the limits. The best second may begin up to 1 s after the stick went out. **How much of this is luck:** the case Crouch, 7 m/s, 70 % from three random starts gave 1.41, 1.23
and 1.35 g; so differences under about 0.15 g between two cells say nothing.

With the legs held still, and with the rail rule at 60°:

| Speed when the stick goes out | Stance | today, the same stick | 70 % | 70 %, legs still | 70 %, rail rule 60 |
|---|---|---|---|---|---|
| 6 m/s | tall | falls at 1.6 s | none found |  |  |
| 6 m/s | Crouch | 0.75 g, 53°, 0.44 | **1.21 g**, 65°, 36°, 0.25, 4.7 m/s |  |  |
| 6 m/s | Compress | 1.17 g, 76°, 0.28 | **1.76 g**, 102°, 52°, 0.08, 4.6 m/s |  |  |
| 7 m/s | tall | 0.93 g, 44°, 0.42 | **1.49 g**, 66°, 42°, 0.24, 4.9 m/s | **1.47 g**, 63°, 39°, 0.07, 4.9 m/s |  |
| 7 m/s | Crouch | 0.87 g, 56°, 0.37 | **1.41 g**, 61°, 40°, 0.23, 5.2 m/s | **1.39 g**, 55°, 36°, 0.27, 5.2 m/s | **1.41 g**, 61°, 40°, 0.23, 5.2 m/s |
| 7 m/s | Compress | 0.88 g, 58°, 0.34 | **1.77 g**, 84°, 52°, 0.24, 5.2 m/s | **1.75 g**, 93°, 52°, 0.06, 4.9 m/s | **1.73 g**, 88°, 58°, 0.10, 5.2 m/s |

**The movement, nearly the same in all nine** (`moves.py`, `pushtime.py`):

1. Lean in over 0.8 to 1.3 s to 45° to 60°, the feet pushing 80 to 130 mm inside, the trunk wound 30° to 40° into the turn. This second is the feet's lever; nothing found was quicker.
2. In six of nine the legs go out 11 to 19 cm in 0.3 to 0.5 s. In four of them the push begins at 15° to 42° of lean and is done 0.03 to 0.13 s before the lean is deepest; in two it begins at the
   deepest lean. Three do without it.
3. The trunk unwinds and the pull peaks at 2.1 to 2.9 g within 0.2 s of the deepest lean, at a load of 1.8 to 2.7 body weights.
4. The push brings the body up: upright 0.4 to 0.7 s after the deepest lean (two Compress turns take 1 to 2 s).

**How much is lost when the timing is off** (`spoil.ts`; the 9 turns above and the 6 that keep 70 % of the speed; still up at the end):

| | as found | legs 0.3 s early | legs 0.15 s early | legs 0.15 s late | legs 0.3 s late | no legs | stick 0.6 s | stick 0.7 s | stick 0.9 s | stick 1.1 s |
|---|---|---|---|---|---|---|---|---|---|---|
| still up, of 15 | 15 | 12 | 14 | 14 | 14 | 15 | 10 | 10 | 13 | 10 |
| up and within what a body can do, of 15 | 15 | 5 | 7 | 8 | 5 | 5 | 5 | 7 | 7 | 6 |

The pull changes little (0 to 0.2 g for the timing; without the legs 0 to 0.5 g less at 9 and 10.5 m/s, nothing at 7). So the moment of the legs is forgiving and the moment the stick comes back is not. The second row is harsh by
construction: a search stops at the edge of what it is allowed. The plan runs on its own clock of 2 s, so a stick brought back late here is a little less than a player's own mistake.

## 4. The same turn from a player's hands (level water)

`hands.ts`: Compress or Crouch or neither held, the stick out for 0.6 to 1.4 s, Compress let go 0.4 to 1.2 s after the stick went out, the stick back; a hand takes 0.1 s. The game's own balance,
legs and trunk do the rest; only the most lean asked (the cap) and the rail rule are changed. With L2 held, so that letting go of R2 leads to Crouch; five let-go times in a cell: how many stay up,
middle best 0.5 s pull, middle least reserve (`window.py`):

| Speed | Cap | stick 0.6 s | stick 0.8 s | stick 1 s | stick 1.2 s | stick 1.4 s |
|---|---|---|---|---|---|---|
| 6 m/s | today | 5/5 up (5), 1.15 g, 0.29 | 5/5 up (5), 1.20 g, 0.28 | 5/5 up (5), 1.08 g, 0.30 | 5/5 up (5), 1.05 g, 0.29 | 5/5 up (5), 1.05 g, 0.28 |
| 6 m/s | 45° | 5/5 up (5), 1.47 g, 0.22 | 3/5 up (3), 1.60 g, 0.21 | 2/5 up (1), 1.33 g, 0.17 | 1/5 up (1), 1.19 g, 0.37 | 1/5 up (1), 1.17 g, 0.37 |
| 6 m/s | 50° | 5/5 up (5), 1.48 g, 0.22 | 4/5 up (2), 1.64 g, 0.07 | 1/5 up (1), 1.42 g, 0.19 | 0/5 up | 0/5 up |
| 7 m/s | today | 5/5 up (5), 1.08 g, 0.31 | 5/5 up (5), 0.96 g, 0.34 | 5/5 up (5), 0.87 g, 0.32 | 5/5 up (5), 0.85 g, 0.31 | 5/5 up (5), 0.87 g, 0.31 |
| 7 m/s | 45° | 5/5 up (5), 1.52 g, 0.16 | 5/5 up (5), 1.50 g, 0.19 | 3/5 up (3), 1.30 g, 0.25 | 4/5 up (4), 1.31 g, 0.19 | 2/5 up (2), 1.20 g, 0.31 |
| 7 m/s | 50° | 5/5 up (2), 1.69 g, 0.08 | 2/5 up (2), 1.64 g, 0.22 | 1/5 up (1), 1.34 g, 0.31 | 0/5 up | 0/5 up |
| 9 m/s | today | 5/5 up (5), 0.95 g, 0.33 | 5/5 up (5), 1.01 g, 0.27 | 5/5 up (5), 0.95 g, 0.26 | 5/5 up (5), 0.84 g, 0.28 | 5/5 up (5), 0.81 g, 0.27 |
| 9 m/s | 45° | 5/5 up (5), 1.05 g, 0.27 | 5/5 up (5), 1.11 g, 0.26 | 5/5 up (5), 1.14 g, 0.19 | 5/5 up (5), 0.97 g, 0.22 | 5/5 up (5), 0.95 g, 0.22 |
| 9 m/s | 50° | 5/5 up (5), 1.11 g, 0.20 | 5/5 up (5), 1.18 g, 0.20 | 5/5 up (1), 1.48 g, 0.02 | 5/5 up (4), 1.24 g, 0.12 | 5/5 up (4), 1.17 g, 0.13 |
| 10.5 m/s | today | 5/5 up (5), 1.00 g, 0.23 | 4/5 up (2), 1.11 g, 0.07 | 4/5 up (2), 1.14 g, 0.12 | 4/5 up (4), 0.98 g, 0.22 | 4/5 up (4), 1.01 g, 0.15 |
| 10.5 m/s | 45° | 5/5 up (5), 1.00 g, 0.23 | 3/5 up (1), 1.12 g, 0.02 | 3/5 up (1), 1.21 g, 0.06 | 3/5 up (3), 1.06 g, 0.22 | 3/5 up (1), 1.24 g, 0.08 |
| 10.5 m/s | 50° | 5/5 up (4), 0.99 g, 0.17 | 0/5 up | 0/5 up | 0/5 up | 0/5 up |

- Of the 1.8 to 2.1 g about 1.5 g is left at 7 m/s, 1.1 to 1.2 g safely at 9 and 1.0 g at 10.5, where a higher cap only costs rides.
- WHEN Compress is let go hardly matters; HOW LONG the stick is out decides. At 6 and 7 m/s the window ends at about 0.8 s: the board slows, the curve of section 5 comes down past the lean, the body falls in.
- A cap over 50° changes nothing (`RAIL_RANGE`), the rail rule hardly anything. Compress let go to standing is worse than to Crouch everywhere (section 5).

## 4a. The way into a fast turn (level water)

With the cap on the lean lifted to 45° or 50°, 23 of 56 rides from a player's hands fall at 10.5 m/s. With today's cap none of the same 28 does (with other times for letting R2 go one in five, section 4).

**What unloads the board.** One ride (`unload.ts`: 10.5 m/s, cap 50, Compress held, the stick out and left out):

| After the stick | Lean | leaning in at | Load | Push of the feet | Board over the water | Wetted | |
|---|---|---|---|---|---|---|---|
| 0.43 s | 28° | 90°/s | 0.82 | 119 mm | 7 cm | 0.18 m² | the body falls in and takes load off the board |
| 0.63 s | 38° | −5°/s | 1.60 | 82 mm | 6 cm | 0.23 m² | it is stopped: the load comes back, the pull with it (1.7 g) |
| 0.68 s | 37° | −7°/s | 1.69 | 54 mm | 5 cm | 0.26 m² | the board goes down and is thrown up again, its nose from 6° to 10° |
| 0.83 s | 41° | 50°/s | 1.01 | 122 mm | 9 cm | 0.17 m² | on the way up, while the body leans in once more |
| 0.93 s | 46° | 51°/s | 0.60 | 458 mm | 11 cm | 0.12 m² | the board drops away, the push is past the sole's edge (130 mm), the roll goes from 36° to 25° |
| 1.00 s | | | | | | | thrown |

One suspect at a time calmed from outside, all else the game's (cap 50, the stick out 1.4 s, one ride a stance): with the **legs** held stiff, or the board's **yaw**, **pitch** or **roll** calmed, the falls at 10.5 m/s stay.
With the **up and down** of board and surfer calmed, Crouch, Compress and R2 let go to Crouch stay up; tall still falls. So it is a bounce of board and surfer on the water, started by how quickly the body is let in: not the
legs, not the balance asking for something, and the feet are only where it ends. At 12 m/s calming the bounce does not help: there the feet stand at the sole's edge already.

**The way in that does not start it.** *Smooth:* the pace of the lean asked is the smaller of the game's own (160°/s) and (cap − lean asked) / T, 8°/s at least. *Free, last 15°:* the game's own pace up to 15° under
the cap. Rides for each speed and cap: 28 (12 m/s: 15), the stick out 0.6 to 1.4 s, held tall, Crouch or Compress, or R2 let go to Crouch or to tall after 0.6 (at 9 and 10.5 m/s also 1.0) s. Runs are deterministic, and rides
with the same past are the same ride: at 10.5 m/s the 23 falls come from 8 pairs of cap and hands, and fall 1.0 to 1.6 s after the stick went out, whether it came back after 0.8, 1.0 or 1.4 s.

| Speed, caps | Way in | Falls | Kept, thrown anew | Load under 0.7 on the way in | 30° of lean at | Pull beside the same ride with the quick way |
|---|---|---|---|---|---|---|
| 9 m/s, 50° | today | 4 of 28 |  | 0 | 0.50 s | (1.21 g) |
| 9 m/s, 50° | free, last 15° at 25°/s | 1 of 28 | 3 of 4, 0 | 0 | 0.63 s | -0.19 g |
| 9 m/s, 50° | free, last 15° at 15°/s | 0 of 28 | 4 of 4, 0 | 0 | 0.63 s | -0.24 g |
| 9 m/s, 50° | smooth, T 0.2 s | 3 of 28 | 1 of 4, 0 | 0 | 0.53 s | -0.03 g |
| 9 m/s, 50° | smooth, T 0.3 s | 2 of 28 | 2 of 4, 0 | 0 | 0.60 s | -0.08 g |
| 9 m/s, 50° | smooth, T 0.4 s | 0 of 28 | 4 of 4, 0 | 0 | 0.68 s | -0.19 g |
| 9 m/s, 50° | 50°/s from 20° | 3 of 28 | 1 of 4, 0 | 0 | 0.67 s | -0.05 g |
| 9 m/s, 50° | 25°/s from 20° | 0 of 28 | 4 of 4, 0 | 0 | 0.85 s | -0.36 g |
| 10.5 m/s, 45° + 50° | today | 23 of 56 |  | 16 | 0.48 s | (1.00 g) |
| 10.5 m/s, 45° + 50° | free, last 15° at 25°/s | 3 of 56 | 20 of 23, 0 | 1 | 0.68 s | -0.07 g |
| 10.5 m/s, 45° + 50° | free, last 15° at 15°/s | 2 of 56 | 21 of 23, 0 | 0 | 0.70 s | -0.17 g |
| 10.5 m/s, 45° + 50° | smooth, T 0.2 s | 3 of 56 | 20 of 23, 0 | 3 | 0.55 s | +0.01 g |
| 10.5 m/s, 45° + 50° | smooth, T 0.25 s | 1 of 56 | 22 of 23, 0 | 0 | 0.58 s | +0.01 g |
| 10.5 m/s, 45° + 50° | smooth, T 0.3 s | 1 of 56 | 22 of 23, 0 | 0 | 0.62 s | -0.01 g |
| 10.5 m/s, 45° + 50° | smooth, T 0.35 s | 1 of 56 | 22 of 23, 0 | 0 | 0.65 s | -0.04 g |
| 10.5 m/s, 45° + 50° | smooth, T 0.4 s | 3 of 56 | 20 of 23, 0 | 0 | 0.70 s | -0.07 g |
| 10.5 m/s, 45° + 50° | 50°/s from 20° | 4 of 56 | 20 of 23, 1 | 2 | 0.63 s | -0.01 g |
| 10.5 m/s, 45° + 50° | 25°/s from 20° | 4 of 56 | 19 of 23, 0 | 2 | 0.80 s | -0.16 g |
| 12 m/s, 35° | today | 0 of 15 |  | 3 | 0.70 s | (0.68 g) |
| 12 m/s, 35° | free, last 15° at 25°/s | 4 of 15 | 0 of 0, 4 | 1 | 1.01 s | -0.07 g |
| 12 m/s, 35° | free, last 15° at 15°/s | 3 of 15 | 0 of 0, 3 | 0 | 1.25 s | -0.11 g |
| 12 m/s, 35° | smooth, T 0.2 s | 0 of 15 | 0 of 0, 0 | 3 | 0.82 s | -0.03 g |
| 12 m/s, 35° | smooth, T 0.3 s | 0 of 15 | 0 of 0, 0 | 0 | 1.05 s | -0.08 g |
| 12 m/s, 35° | smooth, T 0.4 s | 0 of 15 | 0 of 0, 0 | 0 | 1.16 s | -0.06 g |
| 12 m/s, 35° | 25°/s from 20° | 0 of 15 | 0 of 0, 0 | 3 | 0.88 s | -0.06 g |
| 12 m/s, 40° + 45° + 50° | today | 20 of 45 |  | 27 | 0.58 s | (0.69 g) |
| 12 m/s, 40° + 45° + 50° | free, last 15° at 25°/s | 12 of 45 | 11 of 20, 3 | 13 | 0.73 s | -0.01 g |
| 12 m/s, 40° + 45° + 50° | free, last 15° at 15°/s | 6 of 45 | 15 of 20, 1 | 11 | 0.80 s | -0.03 g |
| 12 m/s, 40° + 45° + 50° | smooth, T 0.2 s | 14 of 45 | 8 of 20, 2 | 22 | 0.60 s | +0.00 g |
| 12 m/s, 40° + 45° + 50° | smooth, T 0.3 s | 14 of 45 | 11 of 20, 5 | 14 | 0.67 s | +0.00 g |
| 12 m/s, 40° + 45° + 50° | smooth, T 0.4 s | 10 of 45 | 15 of 20, 5 | 9 | 0.77 s | -0.02 g |
| 12 m/s, 40° + 45° + 50° | 25°/s from 20° | 9 of 45 | 14 of 20, 3 | 9 | 0.88 s | -0.03 g |

The last column compares only rides that stay up both ways; for "today" it is the middle of its own best 0.5 s.

- **T = 0.3 s keeps 22 of 23 at 10.5 m/s and costs no pull.** T from 0.25 to 0.35 does the same, so it is no lucky number. The step at 15°/s keeps 21 and costs 0.17 g.
- **At 9 m/s it does cost pull:** 0.1 to 0.2 g and 3° to 4° of way round in the first second with T = 0.3, about half of that with 0.2 (caps 45° and 50°, whatever the time the stick is out). It leaves 2 of 28 down with 50°,
  both standing tall in the end; 0.4 leaves none.
- **At 12 m/s a higher cap is no use:** with 35° nobody falls, and 40° to 50° pull no harder. There the cap is the answer and not the way in (T = 0.3 throws 5 anew of 45).
- "Stand still while the load is under 0.7, 0.8 or 0.9" does nothing: when the load falls, the lean asked is already at its cap.
- **Left open:** the way OUT still takes the load under 0.7 in 34 of the 55 rides at 10.5 m/s that stay up with T = 0.3. The one that falls is tall, the stick out 1.4 s: the feet press 100 to 112 mm all through that
  turn, and there is no room left when the stick comes back.

**Is the bounce itself right?** The load gained for 0.1 m/s of sinking, in % of the weight, in a steady turn held from outside (`damped.ts`; standing and in Compress it is the same within 0.6 points), beside two theories
of planing: Savitsky's flat plate (lift goes with the trim to the power 1.1) and a slender plate (π/8 · ρ · width² · speed, the board's 0.464 m).

| Stance, speed | Rail | Bottom | Fins | The game's wave damping | All | Savitsky | Slender plate |
|---|---|---|---|---|---|---|---|
| Crouch, 9 m/s | 0° | 10.7 % | 0.0 % | 4.7 % | 15.4 % | 9.7 % | 10.4 % |
| Crouch, 9 m/s | 40° | 4.1 % | 1.4 % | 2.7 % | 8.3 % | 6.0 % | 6.1 % |
| Crouch, 10.5 m/s | 0° | 12.3 % | 0.0 % | 4.5 % | 16.8 % | 10.3 % | 12.2 % |
| Crouch, 10.5 m/s | 40° | 3.8 % | 1.4 % | 2.0 % | 7.3 % | 5.8 % | 7.1 % |
| Crouch, 12 m/s | 0° | 13.8 % | 0.0 % | 4.3 % | 18.1 % | 10.5 % | 13.9 % |
| Crouch, 12 m/s | 40° | 3.7 % | 1.5 % | 1.7 % | 6.9 % | 5.7 % | 8.2 % |

On its rail the board is held up and down about as theory says: 1.2 to 1.4 times Savitsky, 0.85 to 1.46 times the slender plate (1.23 to 1.27 and 1.02 at 10.5 m/s). Flat it is held harder, 1.6 to 1.7 and 1.3 to 1.5 times,
because the game adds a damping by waves (`RADIATION_DAMPING`) that its own note gives to a floating board. It is nowhere clearly too soft, so the bounce comes from the way in and not from a missing damping. A kick of 0.3 m/s at 40° of roll and 10.5 m/s comes back
once by a fifth to a quarter and is gone after 1 s; at 12 m/s in Crouch and Compress the first return is as large as the kick or larger (10 and 17 mm after 11), then it is gone too. Steady planing only: not measured in the
moment when half the board is out of the water.

## 5. What can still be brought up (level water)

Half of the falls after a turn are a body that still leans on a board that has become too slow. `up.ts` holds the body over in a turn at a kept speed, lets go, puts the stick back in 0.1 s and
leaves the rest to the game's own balance. A cell: **the deepest lean from which every ride up to it comes back within 10° of upright** (in brackets the least balance reserve in those 2 s) /
the same for still standing 2 s later. Leans in steps of 4°, one ride a cell; "-" is none over 8°. All of it is in `results/up.jsonl` (3,248 rides).

With a push along the nose as strong as the straight drag

| Held in | Hands | 3 m/s | 4 m/s | 5 m/s | 6 m/s | 7 m/s | 8 m/s | 9 m/s | 10.5 m/s |
|---|---|---|---|---|---|---|---|---|---|
| stand | keep | - / - | - / - | - / - | - / - | **48°** (0.00) / 48° | **52°** (0.00) / 52° | **64°** (0.00) / 64° | **68°** (0.00) / 52° |
| crouch | keep | - / 0° | **16°** (0.00) / 12° | **36°** (0.35) / 36° | **40°** (0.40) / 40° | **48°** (0.35) / 52° | **56°** (0.00) / 56° | **60°** (0.00) / 60° | **68°** (0.00) / 64° |
| crouch | push | - / 0° | **12°** (0.00) / 12° | **28°** (0.26) / 32° | **36°** (0.26) / 36° | **44°** (0.22) / 48° | **52°** (0.00) / 52° | **56°** (0.22) / 56° | **68°** (0.00) / 68° |
| compress | keep | - / 0° | **12°** (0.46) / 12° | **32°** (0.38) / 32° | **40°** (0.37) / 40° | **48°** (0.29) / 48° | **56°** (0.23) / 60° | **64°** (0.11) / 64° | **68°** (0.00) / 68° |
| compress | r2>crouch | - / 0° | **16°** (0.35) / 16° | **32°** (0.33) / 32° | **36°** (0.32) / 40° | **48°** (0.24) / 48° | **56°** (0.14) / 60° | **64°** (0.00) / 64° | **64°** (0.00) / 56° |
| compress | push | - / 0° | - / - | - / - | - / - | **28°** (0.00) / - | **52°** (0.00) / 52° | **56°** (0.00) / 56° | - / - |

Without any push

| Held in | Hands | 3 m/s | 4 m/s | 5 m/s | 6 m/s | 7 m/s | 8 m/s | 9 m/s | 10.5 m/s |
|---|---|---|---|---|---|---|---|---|---|
| stand | keep | - / - | - / - | - / - | - / - | - / - | **48°** (0.24) / 48° | **60°** (0.00) / 60° | **68°** (0.00) / 52° |
| crouch | keep | - / - | **12°** (0.00) / - | **28°** (0.00) / - | **32°** (0.00) / 20° | **44°** (0.31) / 44° | **52°** (0.34) / 52° | **56°** (0.23) / 60° | **64°** (0.00) / 64° |
| crouch | push | - / - | **12°** (0.00) / - | **20°** (0.00) / - | **24°** (0.03) / - | **36°** (0.30) / 36° | **44°** (0.23) / 48° | **52°** (0.24) / 52° | **64°** (0.00) / 64° |
| compress | keep | - / - | - / - | **12°** (0.00) / - | **32°** (0.00) / - | **44°** (0.05) / 40° | **52°** (0.28) / 52° | **60°** (0.15) / 60° | **68°** (0.00) / 68° |
| compress | r2>crouch | - / - | - / - | **12°** (0.00) / - | **32°** (0.00) / 12° | **40°** (0.31) / 40° | **52°** (0.20) / 52° | **56°** (0.07) / 56° | **68°** (0.00) / 68° |
| compress | push | - / - | - / - | - / - | - / - | - / 0° | **44°** (0.00) / 48° | **52°** (0.00) / 52° | - / 0° |

**It is one curve for all stances: atan( v² / (4.5 m · g) )**, v through the water: 20° / 30° / 39° / 48° / 55° / 61° / 68° at 4 / 5 / 6 / 7 / 8 / 9 / 10.5 m/s. It tells 280 of 294 rides right (Crouch and
Compress held, tall with the newer balance, 4 m/s and up), the others by one step of 4°, at 5 m/s by two. Without the push in place of the slope it is the same formula with 5.5 m (274 of 294).

- That is `TURN_RADIUS`, 4.5 m, the bound the game already sets on the lean asked. Its comment gives the same reason: "Leaning for a tighter turn than that, the body fell into it as the turn slowed".
  `TURN_RADIUS` acts only on the lean asked with the stick out and not on the coming up, so the map is a check from outside, not the constant seen again.
- What the balance does at 9 m/s and up runs to its edge: with a reserve of 0.2 kept on the way the curve stays at 52° to 56°.
- **In the flat the board stops.** Without the push a surfer under 6 m/s comes up and still goes down within the 2 s, from 0° too: the board is at 0.2 to 0.6 m/s by then and sinks. Riding straight
  costs 1.7 m/s² from 6 m/s up, 2.1 at 5, 4.1 at 4 and 7.4 at 3 (`drag` of the held rides).
- **Pushing the legs out at that moment does not help.** Of 304 rides each, saved / lost against keeping the stance: Compress let go to Crouch 5 / 4, to standing 0 / 15; Crouch let go to standing
  1 / 22; the legs driven to their full length in 0.4 s, from Crouch 1 / 15, from Compress 0 / 62.
- **Tall under 6.5 m/s** falls even from 0° to 8°: the older balance has the command there (`TALL_FROM`, `TALL_FULL`, section 11). With the newer one from 2 to 3 m/s, changed in the bundle only, tall comes
  up from the same leans as Crouch:

With a push along the nose as strong as the straight drag

| Held in | Hands | 3 m/s | 4 m/s | 5 m/s | 6 m/s | 7 m/s | 8 m/s |
|---|---|---|---|---|---|---|---|
| stand | keep | - / - | **12°** (0.17) / 12° | **32°** (0.27) / 32° | **36°** (0.36) / 40° | **48°** (0.00) / 48° | **52°** (0.00) / 52° |

Without any push

| Held in | Hands | 3 m/s | 4 m/s | 5 m/s | 6 m/s | 7 m/s | 8 m/s |
|---|---|---|---|---|---|---|---|
| stand | keep | - / - | **12°** (0.00) / - | **12°** (0.00) / - | **32°** (0.00) / 8° | **40°** (0.34) / 40° | **48°** (0.24) / 48° |

- **The balance bar does not see this.** At 4 to 6 m/s 141 of the held rides could not be brought up, and in 79 of them the reserve still read 0.3 or more just before the letting go; from 7 m/s up
  in 6 of 61.
- With the stick already back while the body is held over, the same curve (within one step, two in one cell).

## 6. Which warning tells in time

`warn.py`, 60 times a second from the moment the stick goes out. **Ratio** = lean / curve. A fall is *warned* when the last stretch of warning began 0.3 s or more before it (in brackets the middle
lead); a *false alarm* is a warned stretch of 0.1 s or more in a ride that did not fall. Shares a wave at a time, then over the waves. A warning still going on when the record ends is open and left
out (their number in brackets). Level rides: a player's hands as in section 4, 420 with the push along the nose, 420 without.

| Warning | Level water, with the push | Level water, in the flat | Medium seed 1 | Big seed 1 |
|---|---|---|---|---|
| ratio now over 0.8 | 52 % (0.60 s) / 19 % | 91 % (0.83 s) / 45 % | 65 % (0.73 s) / 14 % | 20 % (0.00 s) / 1 % |
| ratio now over 0.9 | 51 % (0.48 s) / 6 % | 91 % (0.75 s) / 26 % | 65 % (0.50 s) / 13 % | 20 % (0.00 s) / 1 % |
| ratio now over 1 | 51 % (0.40 s) / 1 % | 91 % (0.63 s) / 23 % | 65 % (0.45 s) / 13 % | 18 % (0.00 s) / 1 % |
| ratio now over 1.1 | 42 % (0.30 s) / 0 % | 90 % (0.55 s) / 15 % | 60 % (0.38 s) / 13 % | 18 % (0.00 s) / 0 % |
| ratio now over 1.2 | 29 % (0.22 s) / 0 % | 83 % (0.48 s) / 15 % | 55 % (0.33 s) / 13 % | 15 % (0.00 s) / 0 % |
| ratio soon over 1 | 42 % (0.25 s) / 39 % | 90 % (0.70 s) / 88 % | 67 % (0.52 s) / 58 % | 18 % (0.00 s) / 7 % |
| reserve under 0.2 | 25 % (0.22 s) / 28 % | 14 % (0.17 s) / 21 % | 10 % (0.10 s) / 43 % | 0 % (0.10 s) / 47 % |
| reserve under 0.3 | 43 % (0.25 s) / 67 % | 22 % (0.20 s) / 65 % | 11 % (0.15 s) / 68 % | 0 % (0.15 s) / 88 % |

Each cell: falls warned (middle lead) / false alarms. Medium: 135 rides, 51 falls; Big: 159 rides, 25 falls; level: 420 rides each, 93 and 291 falls. "Soon" is the ratio to be expected when the stick is back, at the rate the
speed falls now.

- **Up to about 9 m/s the ratio is the warning and the reserve is not.** Survivors stay under it: their largest ratio is 0.66 to 0.75 in the middle, 0.77 to 0.87 for nine in ten. The reserve is under 0.3 in two thirds of the rides
  that stay up and before one fall in ten on Medium.
- **On Big it sees one fall in five** (seed 1; on seed 2, 198 turns with 32 falls, 27 % at 1.0 with no false alarm, the reserve under 0.3 18 % with 61 %). On seed 1 15 of the 28 falls are one wave on which the board drops away before the lean is deep, 8 are a turn back run out of speed, 4 are the bounce of section 4a: none of them is a body
  leaning over the curve.
- "Soon" gives no more falls and five times the false alarms.
- The builder of the turning rule has since counted the same ratio on its own rides; for the bar in the game its count on six seas is the one to go by.

## 7. The rail rule (`RAIL_BITE`, 48° to 52°)

**Where it comes from.** `3fc32277d`, 27 September, for the old rider: "Held at full steer the rail ran to 60-65°, where the board bogs and the rider falls into the turn"; in the
carve lab 6 → 2 m/s in 0.6 s. `371fda187` (6 October) eased Compress before the bite, `daa8b6803` (21 October) reads the roll from the water's surface.

**Does the fault come back?** Not at 55° and 60°; at 65° yes. Speed left 0.6 s after the tow lets go, the lean held (`bog.ts`, Compress, level water, m/s):

| Roll | from 6 m/s, today | from 6, `deckHollow=off` | from 8, today | from 8, off | from 10.5, today |
|---|---|---|---|---|---|
| 48° | 4.7 | 3.8 | 6.8 | 6.7 | 9.2 |
| 55° | 4.2 | 2.3 | 6.7 | 5.7 | 8.9 |
| 60° | 4.0 | 1.7 | 6.5 | 3.7 | 8.5 |
| 65° | 2.5 | 1.2 | 6.1 | 2.3 | 2.0 |

What bogged was the hollow deck, pressing the board down; `deckHollow=dry` (step 3.8j) cured it, for another reason. `fastRail` changes nothing here.

**What does the rule cost?** By itself nothing: today's caps on the lean (35° to 45°, `plannedLeanLimit`) stop the turn first. It costs only once the caps are lifted. Level water,
stick held out, then back (`turn.ts`, one run a cell: best 0.5 s pull, degrees round in all, least balance reserve):

| Held, stick out | Speed | today | rule 60 | cap 50 | cap 50, rule 60 |
|---|---|---|---|---|---|
| tall, 1 s | 7 m/s | 0.85 g, 52°, 0.42 | 0.85 g, 52°, 0.42 | 1.06 g, 63°, 0.39 | 1.06 g, 63°, 0.39 |
| tall, 1 s | 8 m/s | 0.79 g, 45°, 0.33 | 0.79 g, 45°, 0.33 | 1.44 g, 76°, 0.11 | 1.44 g, 76°, 0.11 |
| tall, 1 s | 9 m/s | 0.72 g, 37°, 0.26 | 0.72 g, 37°, 0.26 | 1.07 g, 72°, 0.22 | 1.07 g, 72°, 0.22 |
| tall, 1 s | 10.5 m/s | 0.82 g, 32°, 0.10 | 0.82 g, 32°, 0.10 | falls at 1.3 s | falls at 1.3 s |
| Crouch, 1 s | 7 m/s | 0.86 g, 56°, 0.40 | 0.86 g, 56°, 0.40 | 1.32 g, 139°, 0.31 | 1.49 g, 98°, 0.32 |
| Crouch, 1 s | 8 m/s | 0.85 g, 52°, 0.36 | 0.85 g, 52°, 0.36 | 1.40 g, 90°, 0.22 | 1.58 g, 82°, 0.20 |
| Crouch, 1 s | 9 m/s | 0.83 g, 50°, 0.34 | 0.83 g, 50°, 0.34 | 1.42 g, 72°, 0.04 | 1.53 g, 68°, 0.01 |
| Crouch, 1 s | 10.5 m/s | 0.81 g, 38°, 0.27 | 0.81 g, 38°, 0.27 | falls at 1.1 s | falls at 1.1 s |
| Compress, 1 s | 7 m/s | 1.01 g, 77°, 0.30 | 1.01 g, 77°, 0.30 | falls at 1.5 s | falls at 1.4 s |
| Compress, 1 s | 8 m/s | 0.82 g, 55°, 0.33 | 0.82 g, 55°, 0.33 | 1.28 g, 124°, 0.17 | 1.54 g, 100°, 0.17 |
| Compress, 1 s | 9 m/s | 0.84 g, 50°, 0.32 | 0.84 g, 50°, 0.32 | 1.26 g, 67°, 0.10 | 1.26 g, 67°, 0.10 |
| Compress, 1 s | 10.5 m/s | 1.64 g, 60°, 0.00 | 1.94 g, 48°, 0.00 | falls at 1.0 s | falls at 1.0 s |

At 6 m/s tall and Compress fall with 1 s of stick in every column, and at 12 m/s Crouch and Compress do; tall at 12 and Crouch at 6 are the same in all of them. With the stick out for 2 s almost every ride with a cap of 50°
falls, with either rule. On the first Medium sea (5 waves, 1 s of stick) the rule at 60 beside a cap of 50 gave 1.32 for 1.19 g in Crouch, 1.16 for 1.12 in Compress, the same tall, and as many falls; in the searches of
section 3 it gave nothing.

## 8. What a turn costs in speed

On level water something must stand in for the slope of the wave, or the board runs down in any case: 2.0 m/s² riding straight. So there are two prices, and they
must not be mixed up. For 80° round, from the steady table (loss 2.0 + 1.05·pull² m/s², summed over the turn; a share of the speed, the same from any speed between 7 and 12 m/s):

| Pull | 0.6 g | 0.8 | 1.0 | 1.26 | 1.56 | 2.0 |
|---|---|---|---|---|---|---|
| **All of it: in the flat before the wave, where nothing pays the straight drag** | 43 % | 38 % | 35 % | 34 % | 34 % | 36 % |
| The turn alone: what it takes on top of riding straight (as if the slope paid exactly the straight drag) | 9 % | 11 % | 14 % | 17 % | 21 % | 26 % |

A softer turn is no cheaper in the flat, because it lasts longer: the least is at about 1.4 g, and from 0.8 to 2.0 g it is nearly the same. On top come the way in and out: the found turns of
section 3 lost up to 15 points more. Section 9 has the same thing read from the seas.

## 9. On the waves

`waves.ts`: live seas of the Canyon, 10 periods each: Medium seed 1 (5 waves ridden), Big seed 1 (6) and Big seed 2 (7). The surfer paddles in and pops up by the game's own cue, and every arm goes on from a copy at the
pop-up, so all arms ride the same waves. L2 or L2 and R2 from 0.2 s after the stand, the stick out toward the wave at 0.85 s for 0.7 or 1 s. Down = fell within 2.2 s after the stick was let go. The other seas were left out at the
coordinator's word.

**The turn itself, and the smooth way in** (Big seed 2; *none* is the same surfer on the same wave without the stick):

Seven waves, three ways with the hands (tall, Crouch, Compress let go to Crouch), the stick out 0.7 and 1 s: 42 rides for each cap.

| Cap | Falls | the turn's (different ones) | also without the stick | Pull, best 0.5 s | Way round | Deepest lean | Load under 0.7 on the way in |
|---|---|---|---|---|---|---|---|
| today | 7 of 42 | 7 (5) | 0 | 0.84 g | 37° | 32° | 6 |
| 45° | 11 of 42 | 11 (9) | 0 | 0.98 g | 38° | 34° | 6 |
| 50° | 14 of 42 | 14 (12) | 0 | 1.05 g | 37° | 33° | 6 |
| 45°, T 0.3 s | 5 of 42 | 5 (4) | 0 | 0.86 g | 34° | 34° | 6 |
| 50°, T 0.3 s | 7 of 42 | 7 (5) | 0 | 0.94 g | 36° | 34° | 6 |

| Smooth beside quick, the same ride | Kept | Thrown anew | Pull where both stay up | Way round |
|---|---|---|---|---|
| 45°, T 0.3 s beside 45°, quick | 6 of 11 | 0 | -0.19 g (31) | -2° |
| 45°, T 0.3 s beside today | 2 of 7 | 0 | -0.01 g (35) | -0° |
| 50°, T 0.3 s beside 50°, quick | 7 of 14 | 0 | -0.13 g (28) | -3° |
| 50°, T 0.3 s beside today | 0 of 7 | 0 | +0.04 g (35) | +1° |

- **Every one of the 44 falls of this sea is the turn's:** without the stick none of the 21 surfers falls.
- **The smooth way in keeps 13 of the 25 that fall with a cap of 45° or 50° and throws none anew.** But here it takes the pull back: 0.13 to 0.19 g less than the quick way with the same cap. Against today's cap it is the same pull (−0.01 and
  +0.04 g) with 5 and 7 falls for 7. So on this sea a higher cap brings nothing, with either way in. T = 0.3 with today's cap was not ridden.
- **What the 44 are** (six read line by line, all by lean, curve and load 0.3 s before the fall):

| Kind | today | 45° + 50°, quick | 45° + 50°, T 0.3 s |
|---|---|---|---|
| The turn begins while the board drops (wave 11, 1.32 to 1.52 s after the stand) | 4 | 8 | 6 |
| The bounce of section 4a: the load goes to 1.6 to 2.3, then to 0.2 to 0.7 (waves 5, 9, 11) | 0 | 5 | **0** |
| The board becomes too slow under a body that still leans (waves 8, 9, 13) | 3 | 12 | 6 |

  - *Dropping:* the stick goes out while the board runs down a face of 21° to 27° with 0.05 to 0.12 m² of it in the water; the feet carry 0.6 body weights with no turn at all. The push goes over the sole's edge at 8° to 15° of lean
    and 1° to 5° of roll. The load comes back at 1.5 s, and the surfer without the stick rides on.
  - *Too slow:* 0.3 s before the fall 4.3 to 6.7 m/s through the water, the nose 11° to 30° across the way it goes, the lean at the curve (4° under it at most) or over it. Only tall with the stick out 0.7 s (5 rides) falls 11° under it: the older balance under 6.5 m/s
    (section 11).
  - So the smooth way in cures what it was made for, all 5, and half of the slow ones; it does next to nothing for the first kind.
- **The early falls belong to the moment, not to the turn's force.** On all three seas 28 rides fell by 1.55 s after the stand, all on the two waves (of 18) on which the feet carried under 0.75 body weights 0.25 s after the stick went out (0.57 and
  0.72; the other sixteen 0.89 to 1.23). Whether waiting for the load cures it was not tried.

**The caps on the lean** (turns alone, Medium seed 1 and Big seed 1):

Each cell: falls, best 0.5 s of pull, way round, least reserve (middle over the waves, the rides that fell counted as far as they got).

| Sea | Hands, the stick out | today | cap 45° | cap 50° |
|---|---|---|---|---|
| Medium | tall, 0.7 s | 1 of 5, 0.76 g, 40°, 0.21 | 1 of 5, 1.18 g, 42°, 0.03 | 2 of 5, 1.22 g, 50°, 0.03 |
| Medium | tall, 1 s | 2 of 5, 0.70 g, 52°, 0.21 | 3 of 5, 1.16 g, 63°, 0.00 | 4 of 5, 1.27 g, 79°, 0.00 |
| Medium | Crouch, 0.7 s | 1 of 5, 0.85 g, 44°, 0.33 | 1 of 5, 1.06 g, 52°, 0.27 | 1 of 5, 1.07 g, 58°, 0.22 |
| Medium | Crouch, 1 s | 1 of 5, 0.82 g, 58°, 0.33 | 2 of 5, 1.07 g, 88°, 0.30 | 2 of 5, 1.22 g, 103°, 0.02 |
| Medium | Compress let go to Crouch, 0.7 s | 1 of 5, 1.20 g, 48°, 0.22 | 1 of 5, 1.25 g, 50°, 0.18 | 1 of 5, 1.36 g, 54°, 0.08 |
| Medium | Compress let go to Crouch, 1 s | 2 of 5, 0.95 g, 93°, 0.12 | 3 of 5, 1.05 g, 95°, 0.05 | 4 of 5, 1.23 g, 116°, 0.00 |
| Big | tall, 0.7 s | 0 of 6, 0.68 g, 26°, 0.12 | 1 of 6, 0.64 g, 25°, 0.01 | 1 of 6, 0.64 g, 25°, 0.01 |
| Big | tall, 1 s | 0 of 6, 0.67 g, 34°, 0.12 | 2 of 6, 0.64 g, 32°, 0.01 | 2 of 6, 0.64 g, 32°, 0.01 |
| Big | Crouch, 0.7 s | 0 of 6, 0.77 g, 31°, 0.28 | 0 of 6, 0.78 g, 31°, 0.23 | 0 of 6, 0.79 g, 31°, 0.22 |
| Big | Crouch, 1 s | 0 of 6, 0.75 g, 39°, 0.29 | 0 of 6, 0.78 g, 41°, 0.23 | 1 of 6, 0.80 g, 38°, 0.20 |
| Big | Compress let go to Crouch, 0.7 s | 1 of 6, 0.92 g, 31°, 0.19 | 1 of 6, 0.93 g, 31°, 0.18 | 1 of 6, 0.74 g, 32°, 0.18 |
| Big | Compress let go to Crouch, 1 s | 1 of 6, 0.76 g, 41°, 0.23 | 1 of 6, 0.76 g, 42°, 0.23 | 2 of 6, 0.61 g, 39°, 0.16 |

**The curve.** Lean against the curve at the moment the stick is back:

The three seas together (18 waves; falls of the rides that let the stick go so far under the curve):

| | under the curve by 15° and more | by 5° to 15° | within 5° | over by 5° and more |
|---|---|---|---|---|
| Crouch, Compress let go to Crouch | **3 of 204** | **16 of 29** | **11 of 11** | 3 of 3 |
| tall | 16 of 119 | 13 of 13 | | |

One by one, Crouch and Compress: Medium seed 1 1 of 36, 8 of 13, 8 of 8, 3 of 3; Big seed 1 2 of 66, all others empty; Big seed 2 0 of 102, 8 of 16, 3 of 3. So the curve of section 5 holds on the waves as well: on it a surfer falls, 5° to 15° under it
every second one, further under it hardly any. Standing tall the falls begin sooner.

**The price of the turn**, by the steepness of the water under the feet (`price.py`; over the turning only):

| Sea | Water under the feet | Waves, rides | Way round | Speed over the ground lost for 10° round | Through the water | Lost, m/s² | The slope gave | The drag took |
|---|---|---|---|---|---|---|---|---|
| Medium seed 1 | flat, under 6° | 4, 72 | 48° | **5.7 %** | 5.6 % | 2.9 | 0.6 | 3.6 |
| Medium seed 1 | 6° to 12° | 4, 59 | 18° | **−1.0 %** | −2.8 % | −0.5 | 1.3 | 0.8 |
| Big seed 1 | flat, under 6° | 6, 83 | 18° | **4.0 %** | 3.2 % | 1.8 | 0.4 | 2.2 |
| Big seed 1 | 6° to 12° | 4, 36 | 13° | **2.6 %** | 0.0 % | 1.4 | 1.3 | 2.9 |
| Big seed 1 | 12° to 20° | 2, 12 | 12° | **−2.1 %** | −5.2 % | −1.2 | 2.4 | 1.2 |
| Big seed 2 | flat, under 6° | 4, 92 | 23° | **4.7 %** | 4.7 % | 2.5 | 0.4 | 2.9 |
| Big seed 2 | 6° to 12° | 5, 91 | 13° | **0.0 %** | −1.2 % | 0.0 | 1.4 | 1.4 |
| Big seed 2 | 12° to 20° | 4, 73 | 24° | **0.0 %** | −1.5 % | 0.5 | 2.5 | 3.2 |
| Big seed 2 | over 20° | 2, 22 | 12° | **−5.9 %** | −8.7 % | −3.8 | 3.7 | −0.1 |

This is all of it, the straight drag too. In the flat below the crest's foot a turn costs 4 to 6 % of the speed for each 10°, 32 to 46 % for 80°, about what section 8 says for level water (34 to 38 %). On the face the slope
pays: from 6° to 12° on the turn is free or nearly, and on the steepest water the board turns and gains.

**Read singly** (all 28 falls of Big seed 1, by their numbers 0.3 s before the fall and the last 0.6 s): 15 are one wave (3) at 1.33 to 1.47 s after the stand, on the way in: the board drops down a face that steepens to 13° to 15°, the feet
carry 0.65 to 0.75 before the lean is 5° to 15° deep, today's cap included (3 of the 15; no surfer without a turn was ridden here, but on Big seed 2 the same kind is the turn's). 8 are one wave (5) in the turn back, out of speed (section 9a). 4 are the bounce of section 4a, all with 45° or 50° and the stick
out 1 s (waves 1 and 8: load 1.3 to 2.0, then 0.3 to 0.7). 1 is a turn back at 3.27 s (wave 6), its cause not read.

## 9a. What is known of the turn back

Not searched: it gets an order of its own. From the two seas on which it was ridden (`waves.ts`: the stick 0.7 s toward the wave, then 1 s to the other side with a hand of 0.15 s; caps today, 45°, 50°; Medium seed 1: 5 waves,
45 rides, Big seed 1: 6 waves, 54 rides):

- **How far it gets.** The body crosses the middle 0.75 to 0.8 s after the stick went over in Crouch and Compress, 0.92 to 0.97 s standing tall. Deepest lean to the other side 31° to 40°, tall 21° to 25°. Best 0.5 s of pull 0.9 to
  1.3 g, tall 0.7 to 0.9 g (middle over the waves; higher caps are the upper half). The sensors' turns back: 1.56 g.
- **How much speed is left.** Through the water, from the moment the stick goes over to 1.75 s later: Medium 9.1 to 5.1 m/s, Big 12.2 to 8.0 m/s.
- **What ends it.** 32 of the 99 rides fell, 5 of them (one wave) before the stick went over. Of the 27 others 15 had 3.4 m/s or less left 0.3 s before the fall: the board runs out of speed, it is not the turn that throws them.
- **The 8 of Big seed 1, wave 5, one by one** (3.9 to 4.6 s after the stand): 12.4 to 12.7 m/s when the stick goes over. From 0.8 s later the water in front of them rises, 8° to 13° uphill along their way; the board goes from
  9.7 to 4.5 m/s in 0.8 s, still climbs, and at 0.6 to 3.4 m/s it rolls over under an upright body. They had run ahead of their own wave and up a slope in front of it, by the numbers the back of the wave ahead; I have not seen a
  picture of it. A ride beside it on flat water (wave 7) goes from 10.0 to 6.6 m/s in the same time and stays up.

## 10. Against real boards

**The numbers.** Shormann and in het Panhuis 2020 (PLOS ONE, 10.1371/journal.pone.0232035; tracker with inertial sensors and 10 Hz GPS on the bow, 2,060 turns): low turn 69° to 92° in about
0.8 s at 7.1 m/s, 1.26 g; turn back 137° in 1.0 s at 6.4 m/s, 1.56 g. Forsyth et al. 2024 (Scientific Reports 14:8734; board with sensors, 835 turns): low turn 99° in 0.96 s at
7.3 m/s. The pulls are our sums, turning rate × speed; the papers give angles, times and speeds.

**Their roll** (34° to 46° and 42° in the low turn, 46° to 75° in the turn back) is "the angle the board rolls during the turn": the rates they print are that angle divided by the turn's
length. So it stands beside our LARGEST roll, not our mean. Neither text says whether it is counted from the horizon or from the water. (The text and the coordinator's reading of the tables; the
tables themselves are pictures I could not open.)

**Ours at the same roll** (24 stored waves of the turn-back study, today's hands, low turn, over its best 0.96 s; `why.py`):

| | Largest roll | Nose pull | Path pull | tan(roll), mean over the turn | Lift | Way round | Speed |
|---|---|---|---|---|---|---|---|
| Medium, 12 waves, 112 rides | 43° (40-52) | 0.85 g | 0.77 g | 0.79 | +0.02 g | 73° | 7.0 m/s |
| Big, 12 waves, 103 rides | 36° (36-37) | 0.71 g | 0.68 g | 0.60 | −0.01 g | 42° | 9.8 m/s |
| The sensors | 34° to 46° | 1.26 g | not told | 0.6 to 0.9 | would have to be about +0.6 g | 80° | 7.1 m/s |

So at the same roll ours pulls about a third less. **The board is not the reason that could be shown.** The water pushes square to the deck, so the path pull is tan(roll) × (1 + lift), the lift being
how hard the path bends upward; that is what ours does to within 0.1 g, and our lift is nil. A board at 34° to 46° of roll makes 1.26 g only with 0.2 to 1.1 g of lift, that is, if the turn
also stops a fall: the up speed must change by 2 to 9 m/s in 0.8 s. Ours have no fall to stop (`drop.py`): after the stand the board falls at most 0.8 m/s on Medium (0.5 s after it) and
1.7 m/s on Big (0.85 s; 1.3 to 2.6 by wave), and has levelled out when the turn pulls. One wave filmed in the first paper goes from 9.2 to 11.5 m/s in 0.79 s before the
turn: it fits a real fall, but the wave's own push can give speed too, so the lift of real turns is an inference here and not a measurement.

The lift does not explain the scatter between our rides either (share of the scatter of the best half second's nose pull, tan(roll) alone / with the lift: Medium 0.59 / 0.44, Big −0.18 / 0.04; below 0
is worse than the plain mean). That is as it should be when there is none.

What this means: on our water a pull of 1.26 g needs 51° to 56° of roll, or a turn that begins while the board still falls.

## 11. What holds the game under the ceiling, constant by constant

In the order in which they bind today. Nothing here is a proposal: any change of the body's or the board's limits is the owner's word.

| Constant | Where | What it does | What the source says | Without it |
|---|---|---|---|---|
| The most lean asked, 35° standing, 38° to 40° Crouch, 38° to 45° Compress | `plannedLeanLimit`, `waterPicture.ts` | Stops the low turn at 0.8 to 0.9 g | "a board that has slowed in a turn can't bring the body up from as far over" | Section 4: more pull, and falls when the stick stays out long |
| `TURN_RADIUS` 4.5 m | `AttachedRider.ts` | The lean asked is never over atan(v² / 4.5 g): 39° at 6 m/s, 42° at 6.4, 48° at 7, 55° at 8 | "The board carves about 4.3 m on a 50° rail … Forsyth et al. 2024's bottom turns run at 3.8 m"; it was put in because a surfer steering hard at 1 to 2 m/s banked to 70° with no turn under them | It is the right limit of the lean: section 5 finds the same curve from outside. The sensors' turns run at 4.1 m (low turn) and 2.7 m (turn back), so they go past it in passing |
| `TALL_FROM` 6.5, `TALL_FULL` 8 m/s | `waterPicture.ts` | Standing tall under 6.5 m/s the older balance has the command; it asks 30° and lets the body run to 68° | The newer balance leans 1° to 4° when riding straight, "which a slow board can't hold" | With the newer balance from 2 m/s on, all six runs at 5.5 and 6 m/s stay up 5 s, but hardly lean (6° to 14°); held over, tall comes up from the same leans as Crouch (section 5) |
| `RAIL_BITE` 48°, gone at 52° | `AttachedRider.ts` | The ankles' room shrinks to nothing | Section 7: a fault since cured | 0.1 to 0.2 g more once the lean is allowed; nothing before |
| `ANKLE_REST_REACH` 0.13 m, the sole's half-width | `AttachedRider.ts`, `riderPosture.ts` | The feet can't press further out | Half a foot's length, the foot's middle over the board's middle line | Binds only at 12 m/s in a steady turn and in the kick of the legs from 10 m/s; in the falls at 10.5 m/s with a raised cap it is where the bounce ends, not its cause (section 4a) |
| `RAIL_RANGE` 50° | `AttachedRider.ts` | The most lean a full stick may ask | | Not reached today; a cap over 50° changes nothing because of it |
| The knees (`kneeStrength`: 3.0, 2.25, 2.1 body weights) | `standingBody.ts` | | | Never the limit in a steady turn (81 % at most); 88 to 97 % in the hardest found turns |
| Buoyancy and fins | hull and `finForces.ts` | The buoyancy carries 8 to 12 % of the weight straight up and so takes that share of the pull; the fins (0.0095 m² each, real size) give 0.02 g of 0.89 | | Fins of half or double the size: 0.01 g. They carry more only if the board is twisted into the turn (`docs/research/angulation-study.md`: 16 to 31 % of the pull at 20 to 40 N·m), and nothing holds such a twist for long |

## 12. What failed, what is a lower bound, what was not checked

- **Lower bounds:** every found turn (section 3). One search of 400 rides a case from one random start, except where two more starts are named. A better movement may exist, and the differences
  between cases are partly luck.
- **Expected and wrong:** I expected the feet's edge to end the steady turn from 9 m/s up; it is the rail rule, and the feet only at 12. I expected the upward bend of the path to explain why waves
  give more pull than level water; our turns have no such bend. I first wrote that the legs push at the deepest lean; measured, most pushes end there.
- **Tried and thrown away:** a lean held from outside on a real wave (the board rolls over to 90° within half a second without the outside couple of the level bench); the legs' push with the lean, the
  feet or the roll held fixed (`push.ts`); a search without the body's limits (3.0 g by spinning out).
- **Corrected on the way:** pulls of the ways in were first compared between different sets of rides (last15 looked 0.2 g dearer at 45° and free at 50°); section 4a compares the same ride with itself.
- **Level water is not a wave.** On level water a constant push along the board stands in for the slope of the face (as strong as the drag riding straight). The hardest turns, the spoiled timing and
  the player's hands were not ridden on waves as such; the caps with a player's hands were (section 9).
- **Not checked:** a second body (one rider, 73 kg, with the game's own board); the turn back as a search (section 9a has what two seas tell; the low turn here is always to the board's left); what helps on the way OUT of a fast turn; why tall falls after a long turn at 10.5 m/s; Medium seeds 2 and 3 and Big seed 3 (left out at the coordinator's word); wind and tide other
  than the game's calm, middle tide; the Wave Pool; Snap (L1) and the back-foot action; other hands than a stick at full.
- The legs' line in `function.py` is the measured 0.85 / 0.655 / 0.549 m, 1 to 2 cm off the brief's 0.84 / 0.65 / 0.55.

## 13. How to repeat it

From the project's root, `D=docs/research/stability/turn-ceiling`, `B=` a folder outside the project. Every level-water run is deterministic; a live sea is, too, for a seed.

```
zsh $D/bundle.sh <name> $B                                      # bundles <name>.ts; RAIL_BITE and the lean cap become changeable IN THE BUNDLE, src is not touched
STANCES=stand OUT=s.jsonl node $B/steady.mjs                    # section 1 (SPEEDS, RAILS, TRIM); results/steady.jsonl holds all of it
python3 $D/tables.py $D/results/steady.jsonl                    # its tables;  lean.py: lean for a pull;  function.py: the function and its error
OUT=l.jsonl node $B/legs.mjs; python3 $D/legs.py l.jsonl        # section 2
RULES=48:0 KINDS=low,back KEEP=0.7 SPEEDS=7,9 OUT=b.jsonl node $B/best.mjs     # section 3, about 90 s a case; found.py, moves.py, pushtime.py read it
FOUND=b.jsonl OUT=p.jsonl node $B/spoil.mjs; python3 $D/spoiled.py p.jsonl
OUT=h.jsonl node $B/hands.mjs; python3 $D/window.py h.jsonl     # section 4;  handed.py: the hardest of each
node $B/turn.mjs > t.jsonl; node $B/bog.mjs      # section 7, level water; rules.py reads turn.ts
SWELL=medium SEED=1 PERIODS=10 OUT=w.jsonl node --max-old-space-size=3200 $B/waves.mjs      # section 9, a live sea, 10 to 20 minutes
python3 $D/wavetab.py rules w.jsonl; python3 $D/wavetab.py steady w.jsonl; python3 $D/falls.py '^turn' w.jsonl
python3 $D/comeup.py '^turn' w.jsonl; python3 $D/price.py '^turn' w.jsonl
OUT=u.jsonl node $B/up.mjs; python3 $D/upmap.py u.jsonl        # section 5 (STICK=0: the stick already back); results/up.jsonl holds all of it
ROWS=1 CAPS=48:0,48:45,48:50 OUT=r.jsonl node $B/hands.mjs; python3 $D/warn.py 'arms=(turn|back) \S+ 48 ' r.jsonl w.jsonl      # section 6
ARMS=base,soft300,last15 SPEEDS=10.5 CAPS=45,50 OUT_S=0.6,0.8,1,1.4 LET=0.6 AFTER=2.2 OUT=a-0.6.jsonl node $B/unload.mjs      # section 4a; the time of LET ends the file's name
python3 $D/unloaded.py make r.jsonl a-0.6.jsonl; python3 $D/unloaded.py short r.jsonl      # results/unloaded.jsonl holds all of it
SPEEDS=9,10.5,12 STANCES=stand,crouch,compress OUT=d.jsonl node $B/damped.mjs      # section 4a, the damping; results/damped.jsonl
SWELL=big SEED=2 NONE=1 BACK= RULES=48:0,48:45,48:50,48:45:-300,48:50:-300 OUT=w.jsonl node $B/waves.mjs; python3 $D/turned.py w.jsonl      # section 9, the falls the turn makes
python3 $D/why.py '^turn off' <stored rides>; python3 $D/drop.py '^turn off' <stored rides>      # section 10 (needs numpy)
```

`lab.ts` is the bench under all of it (the outside hold, the tow, the readings), `play.ts` one ride with a movement laid on top, `trace.ts` one ride line by line, `parts.ts` the split of the push into pressure,
buoyancy, fins and rails.
