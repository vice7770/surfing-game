# Does the balance ride better when it reads the board right with its nose up?

*Surfer track, Claude Opus 5.6 at xhigh, 2026-12-30. Branch `claude/right-reading`, from `83e64731d`. Since 31 December a switch stands behind it, off: `?deckRead=board` (`3de3e233f`).*

**In ordinary riding the wrong reading costs 4 to 5 rides in 100, and it isn't chance:** the switch wins 21 rides of 442 at 5 s and loses 1; four harmless nudges of the start win 0 to 5 and lose 1 to 6 (section 7). With the deck read as the ankles feel it (`rollRead` and `ankleRead`), 284 of 442 rides still stand 5 s after the stand, today 264. By 8 s it is 2 in 100 (109, today 101), so most of these falls are put off, not saved.

- **It turns no further:** 45.1 degrees after 2 s (today 45.4), pull 0.82 g (0.83) on the first 17 waves; 54.6 (55.0) and 0.76 g (0.79) on the nine others.
- **The Snap comes round no more often:** 43 of 145 different hands to 45 below seen from above, today 41 of 149. In both views, from a nose 20 up or more, 2 against 0, both low on the wave; high on the wave 0 of 44 against 0 of 38.
- **The order's line is not met.** On the 17 waves of step 2 the best of four arms has 2.8 more in 100, the line was 3. The same arm on nine waves it was not picked on has 7.8. Both are told; the coordinator and the owner decide.
- **It is the small error that costs, not the big one.** In the last two seconds before a fall the roll is read wrong by up to 5.5 degrees (middle), with the nose 35 up. Curing that saves little: on the first 17 waves 198 of the 204 falls within 8 s still come, and the middle ride changes by 0.02 s. The 22 rides that change sides at 5 s (21 won, 1 lost) go another way 0.9 to 3.9 s after the stand (one at 4.7), and up to there the roll was wrong by 0.1 to 1.2 degrees in 21 of them (the ankle's own error is not in that number).

All rides: bench, recorded seas of 29 December, usual start, the owner's address `../address-2026-12-30-evening.txt`, 17 hands a wave (straight, turn at once, turn after 1 s, pump; three stances; `tools/hands.json`). No hand of these presses the Snap. Up = standing on the board; later / sooner = the fall moves by more than 0.25 s.

## 1. The nine waves nobody picked the arm on

| | rides | up at 5 s | won / lost | up at 8 s | later / sooner | waves more / same / fewer at 5 s | at 8 s |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Big 3 (waves 2 to 6) | 85 | 44 > 52 (+9.4 of 100) | 9 / 1 | 10 > 12 | 15 / 2 | 5 / 0 / 0 | 1 / 4 / 0 |
| Medium 3 (waves 2 to 5) | 68 | 23 > 27 (+5.9) | 4 / 0 | 6 > 6 | 10 / 0 | 3 / 1 / 0 | 0 / 4 / 0 |
| **both** | **153** | **67 > 79 (+7.8)** | **13 / 1** | **16 > 18 (+1.3)** | **25 / 2** | **8 / 1 / 0** | **1 / 8 / 0** |

With step 2's 17 waves, all 26: 5 s +20 of 442 (+4.5 of 100; Big +5.9, Medium +2.9), won 21, lost 1, waves 14 / 12 / 0; 8 s +8 (+1.8), won 9, lost 1, waves 7 / 19 / 0; later / sooner 63 / 11. Drawing the waves again at random gives +2.9 to +6.1 of 100 at 5 s in 90 of 100 draws.
Five of the 21 won rides pass the 5 s by 0.2 s or less. Without them it is +15, or 3.4 of 100.
I had expected +2 of 100 here, between 0 and 4. That was too low.

## 2. Step 2: four ways to read, 17 waves

Big 1 (waves 1, 3, 5, 6, 7), Big 2 (4, 5, 6, 8), Medium 1 (1, 3, 4, 5), Medium 2 (6, 7, 8, 10); 289 rides an arm. Angle and pull only over the time both rides of a pair stand, today's value for the same rides in brackets.

| arm | 2.5 s | 5 s | 8 s | net at 5 s, of 100 (Big / Medium) | later / sooner | round after 1 s | after 2 s | pull |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| today | 275 | 197 | 85 | | | 15.6 | 45.4 | 0.83 g |
| `rollRead` | 276 | 203 | 90 | +2.1 (+2.6 / +1.5) | 37 / 9 | 15.4 (15.6) | 45.3 (45.5) | 0.83 (0.83) |
| **`rollRead` `ankleRead`** | 276 | 205 | 91 | **+2.8** (+3.9 / +1.5) | **38 / 9** | 15.2 (15.6) | 45.1 (45.4) | 0.82 (0.83) |
| `rollRead` `bodyRead` `swingAxis` | 276 | 205 | 87 | +2.8 (+3.9 / +1.5) | 39 / 24 | 15.7 (15.6) | 45.1 (45.4) | 0.84 (0.83) |
| all four | 276 | 203 | 88 | +2.1 (+3.9 / 0.0) | 41 / 21 | 15.4 (15.6) | 44.9 (45.4) | 0.82 (0.83) |

The body's reading (`bodyRead`, `swingAxis`) brings more early falls and no more rides. Two or three rides an arm left the recorded water after 7.2 s; they count as up at 8 s.

Up at 5 s by wave, 17 rides each: today / `rollRead` / `rollRead` `ankleRead` / with the body / all four

| Big 1 | | Big 2 | | Medium 1 | | Medium 2 | | fresh: today / best arm | |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 13 13 13 13 13 | 4 | 14 14 15 14 15 | 1 | 17 17 17 17 17 | 6 | 14 14 14 14 13 | Big 3: 2, 3, 4, 5, 6 | 9 10, 5 7, 9 12, 12 13, 9 10 |
| 3 | 11 11 11 11 11 | 5 | 15 15 16 15 15 | 3 | 12 12 12 11 12 | 7 | 4 4 4 5 4 | Medium 3: 2, 3, 4, 5 | 6 6, 6 8, 11 12, 0 1 |
| 5 | 8 9 10 11 12 | 6 | 16 16 16 16 16 | 4 | 11 13 13 13 12 | 8 | 13 13 13 13 13 | | |
| 6 | 13 15 14 16 14 | 8 | 15 16 16 15 15 | 5 | 7 7 7 7 7 | 10 | 0 0 0 0 0 | | |
| 7 | 14 14 14 14 14 | | | | | | | | |

**Every ride that falls more than 0.25 s sooner with the best arm** (seconds after the stand; 11 of 442):
Big 1 wave 3 turn Mid 1.0 1.0, 8.00 > 5.73; Big 1 wave 5 turn Crouch 0.1 0.6, 5.88 > 5.53; Big 1 wave 7 turn Low 0.1 1.0, 6.93 > 6.27; Big 2 wave 4 turn Low 1.0 1.0, 7.43 > 6.73; Big 2 wave 6 turn Low 1.0 1.0, 7.63 > 6.53, turn Mid 1.0 1.0, 6.10 > 5.33, turn Low 0.1 0.6, 7.48 > 7.08; Medium 1 wave 5 turn Crouch 0.1 1.0, 3.55 > 3.18; Medium 2 wave 6 turn Mid 0.1 1.0, 6.67 > 6.38; Big 3 wave 6 **turn Low 1.0 0.6, 7.82 > 2.55**, pump Crouch 0.1, 7.53 > 7.22.

## 3. The Snap's 168 hands

`snapMove=light`, 42 hands on each of Big 1 wave 5, Big 2 wave 6, Medium 1 wave 4, Medium 2 wave 6 (plans z2 of `../top-turn`). Hands that ride the same ride twice are counted once. "Both views" by the coordinator's rule, from a nose 20 degrees up or more as the beach sees it; high = nose 45 up or more at 0.6 of the height or more.

| arm | different hands / thrown | from above to 20 / 45 below | time to 45 below | LOW: noses, level again on the feet, 20 / 45 below | HIGH: noses, level, 20 / 45 below | down within 1 / 2 s of the throw |
| --- | --- | --- | --- | --- | --- | --- |
| today | 149 / 133 | 60 / 41 | 0.72 s | 71, 5, 0 / 0 | 38, 0, 0 / 0 | 50 / 118 |
| `rollRead` `ankleRead` | 145 / 129 | 55 / 43 | 0.78 s | 60, 6, 2 / 2 | 44, 0, 0 / 0 | 47 / 112 |
| all four | 147 / 131 | 54 / 42 | 0.90 s | 63, 6, 1 / 0 | 52, 0, 0 / 0 | 40 / 115 |

- To 45 below from above, by wave (Big 1, Big 2, Medium 1, Medium 2): today 13, 5, 12, 11; best arm 14, 7, 11, 11; all four 10, 6, 15, 11. The best arm wins 11 hands and loses 9: other hands, not more turns.
- Both turns in both views are on Big 1 wave 5. From any height, also noses under 20 up, the rule reads 15, 19 and 10 to 45 below.
- More surfers get high (44 and 52, today 38); none of them comes down again on the feet.
- **Falls move both ways here:** best arm later 38, sooner 24 of 141; all four 46 and 22 of 143. Four hands up at 8 s today fall: Big 1 wave 5, Low, throw 0.35 s after the button at 40 below, 8.00 > 4.73; the same 0.8 s after it, 8.00 > 5.57; Low, 25 below, nose along, 8.00 > 4.80; and Crouch, 40 below, 0.35 s, 8.00 > 6.30.

<details><summary>All hands of the Snap that fall sooner with the best arm</summary>

Names as in the plans: how the throw is told (seconds after the button, or the nose's angle), C Crouch or L Low, the nose at the button. Big 1 wave 5: time C -40/0.35 8.00 > 6.30; time L -40/0.35 8.00 > 4.73; time L -40/0.5 4.78 > 4.33; time L -40/0.8 8.00 > 5.57; nose L -40/0 4.70 > 4.33; time C -25/0.35 4.83 > 4.28; nose C -25/15 4.67 > 4.25; nose L -25/0 8.00 > 4.80; nose C -15/30 4.92 > 4.38. Big 2 wave 6: time C -40/0.65 6.12 > 4.90; time L -40/0.65 5.53 > 4.58; nose L -25/15 5.35 > 4.93; nose C -15/0 5.63 > 4.70; nose L -15/0 5.45 > 4.98. Medium 1 wave 4: nose C -40/15 and -40/30 (one ride) 4.57 > 3.97; time L -40/0.65 6.07 > 5.45; time C -25/0.5 4.87 > 3.80; nose C -15/0 4.25 > 3.92; time L -15/0.35 5.25 > 4.42; time L -15/0.5 5.22 > 4.72; nose L -15/0 5.75 > 5.30; nose L -15/30 5.23 > 4.62. Medium 2 wave 6: time L -15/0.35 4.68 > 4.28; time L -15/0.65 5.37 > 4.78; nose L -15/30 7.02 > 6.53.

</details>

## 4. Step 1: does the error come before the balance is lost?

Often, but that alone says little. 204 falls on today's hull (P runs, arm `on`), last 2 s: the misread roll asks the ankles for over a quarter of what the soles carry **before** the balance bar goes under 0.3 in 46 of 100, after it in 37, never in 17. Against the capture point's own margin: 70, 13, 17. The same on the owner's evening address (204 falls of step 2's arm today): 46, 36, 18 and 69, 13, 18. Other limits (window 1 or 8 s, a half instead of a quarter, any load) give 35 to 46 by the bar and 57 to 70 by the margin.
**The nose is up in the same moments.** With its highest 20 to 30 up, 98 of 100 falls have the error and 19 of 100 windows without a fall (only 16 such windows); from 30 up nearly all have it, fall or not. In 40 of the 204 falls the nose never passes 20 degrees up.

**Two corrections.** The P runs hold three arms, and only `on` (289 rides) has today's hull: the coordinator's first count over 864 rides was two thirds old board. And a first count of mine, whether the error pushes toward the side of the fall, had the sign the wrong way round (9 of 135). Put right it is 157 of 166, and no test either: the error always points to the low rail, and there nearly all falls across the board end.

## 5. Control

- The P runs' arm `today`, two hands on Big 2 wave 6: the same to the last digit in every column. Arm `on`: the same but for the bar, which was repaired after those runs (4d0dab86c); rebuilt from the stored columns it is today's to the last digit.
- The readings go in by `READS` of `../wall-glide/tools/ride.ts` as the session's own options. Each ride asked its surfer what it reads: right in all 1,445 rides of step 2. An arm without readings is the same as a run without `READS`, to the last digit.

## 6. The switch: `?deckRead=board`, off

- It sets two options of the surfer: `rollRead` and `ankleRead`. **Not** `bodyRead` and `swingAxis`: they bring early falls and no more rides.
- It cures one more place, in no ride before it: at the stand, where the ankles take over from the lying body (`AttachedRider.ts` 9675 to 9680), the roll came from the level heading as well.
- Undefined in online rooms, named in `RIDER_KEYS`, not in the page's list, no row in the settings.
- **Off it is the old code to the last digit:** 34 of 34 rides against `83e64731d` (Big 2 wave 6, Medium 1 wave 4, 17 hands).
- **On, on all 26 waves:** as many up as with the bench arm: 284 at 5 s, 109 at 8 s (13 falls come 0.25 s sooner, there 11).
- Tests (`src/physics/deckRead.test.ts`): a deck rolled r with the nose up n is read as r (n = 0, 20, 40 degrees, both signs, whichever way the board points), the level nose unchanged, the ride turned by 90 degrees the same, the stand's ankles. Without the stand's cure one of them fails, with the roll alone three.
- `rollRead` also reaches the roll against the water (`rail`), the turning rule (`turnForce.feel`) and the balance's picture of the water (`waterTiltAcross`); `ankleRead` the bank the balance senses and the ankle's spring. The bar, the fall's tests and the drawn body do not read these angles themselves.
- `snapMove=wall` (a trial) sets `rollRead`, `swingAxis` and `bodyRead` for its own turn and puts back what was there; `ankleRead` stays on inside that turn, which nobody has ridden.

## 7. The control: the same rides with a harmless nudge

A sensitive ride changes sides by itself. So the same 442 rides again with nothing changed but the start: 1 cm and 30 cm further along the wave, and as much less far. The line was written before the count: the switch is real if its net at 5 s is at least three times the largest net of a nudge.

| of 442 rides | won / lost at 5 s | net | Big (238) | Medium (204) | won / lost at 8 s | net | falls 0.25 s later / sooner |
|---|---|---|---|---|---|---|---|
| **`deckRead=board`** | **21 / 1** | **+20** | 15 / 1 | 6 / 0 | 10 / 2 | +8 | 63 / 13 |
| 1 cm further | 0 / 3 | -3 | 0 / 3 | 0 / 0 | 1 / 2 | -1 | 5 / 5 |
| 1 cm less far | 0 / 1 | -1 | 0 / 1 | 0 / 0 | 0 / 0 | 0 | 3 / 3 |
| 30 cm further | 5 / 4 | +1 | 4 / 4 | 1 / 0 | 1 / 3 | -2 | 16 / 16 |
| 30 cm less far | 4 / 6 | -2 | 3 / 5 | 1 / 1 | 3 / 5 | -2 | 12 / 17 |

- **The line is met:** 20 against 3. The switch does better on 14 waves of 26, the same on 12, worse on none. Of its 21 rides a 30 cm nudge wins 2 each way, a 1 cm nudge none.
- **At 8 s it is less sure:** 8 against 2, and chance alone moves about 3 to 4.
- **The nudge is a smaller kick than the switch.** Two seconds after the stand the switch has moved the deck's roll by 0.19 degrees in the middle, 30 cm by 0.07 to 0.08, 1 cm by nothing; by the test written before (as large a kick) the 30 cm nudge is not a full match. A bigger nudge does not kick harder: on Big 2 wave 6 and Medium 1 wave 4 the switch moves the roll by 0.10 degrees, 30 cm by 0.07 and 0.11, 60 cm by 0.09 and 0.06. On those two waves the kicks are alike, and there the switch wins 2 rides and loses none, the four nudges win 2 and lose 1 together.

**The one ride it loses at 5 s** (Big 3 wave 6, Low, six tenths of the stick 1 s after the stand; 7.82 > 2.55 s):

1. Until 2.1 s the two rides are nearly one (lean 0.5 degrees apart at most). In both the feet press at the inner edge of the soles from 1.7 s on.
2. At 2.2 to 2.3 s the surfer is light (0.77 of the weight) and the deck comes from 11 degrees over to 1.5, under a body that leans 17 degrees (today) and 18 (the switch).
3. Today the weight comes back (0.92 at 2.40 s), the deck rolls in again (7.9 degrees at 2.50 s) and lifts the body to 15.5. With the switch the weight stays at 0.82 and then 0.66, the deck at 3.7, and the lean runs from 18 to 25 degrees in 0.2 s: a fall.

It stands on a knife's edge today: the same stick from Crouch falls at 2.63 s, the full stick from Low at 2.12 s.

## 8. The stability report and the time map

**Stability, quick** (31 December, the switch on beside off, the same 26 rides on the test wave): 23 last as long or longer, up to 0.87 s, 3 fall sooner. Mostly it puts the fall off here too: `tw-ride:crouch:right` (fell at 4.90 s) and `tw-ride:snap:right` (4.92) now last their 5 s, no other ride changes sides.

- **One regression:** `tw-ride:snap:left`, 2.88 > 2.02 s. Snap and full stick from 1 to 2 s after the stand. In both forms the bar is red from 1.2 s on and empty at 1.5 s (0.01 and 0.00), the board some 60 degrees round at 8 m/s. Off, the surfer comes through and loses the board 0.9 s later; on, they go down at once.
- `tw-catch:snap:left` falls 0.05 s sooner, `tw-catch:snap:right` 0.08 s: under the rule's 0.25 s.
- **Three rides are regressions by the letter of the reserve rule only** (least part more than 0.10 lower): `tw-catch:none:left` 0.18 > 0, `tw-catch:crouch:left` 0.11 > 0, `tw-catch:crouch:right` 0.11 > 0. All three stand longer (0.35, 0.15 and 0.87 s), and the grip runs out only as the ride without the switch falls (0.01 s before to 0.03 s after). Up to 0.25 s before that fall the least part is the same to three digits (0.195, 0.229, 0.229), and the bar is empty in both from the same moment (0.03 to 0.04 s apart). They measure the longer end of a lost ride, no weaker one.

**Time map, quick** (110 rides, 11 waves): the moves keep their times. Leaving the bottom to the highest nose 1.00 > 1.03 s, the quickest rise 2.38 > 2.62 m/s, the highest nose 35 > 32 degrees, turned down again before a fall 17 > 18 of 66, whole turns 0 of 66 in both. At the highest nose the feet push up with 0.57 of the weight instead of 0.73 (17 and 18 turns, and wide apart: 0.12 to 1.02).

## 9. Not checked

- **Ridden since, by the coordinator, with this code joined into `a77146f23`:** in the Wave Pool (24 hands, three take-offs, two sizes, 144 pairs) the surfer is up for 2.52 s in the mean with `deckRead=board` and 2.51 without at 1.5 m, 3.98 and 4.00 s at 1.8 m; six rides end more than 0.25 s sooner and five later, and the nose of the hands that turn is the same to half a degree. In the running game with real keys six tries of six came out the same.
- The price of a step, turns to the other side. All other tables of this page are on recorded water that the board does not move.
- `rollRead` alone, and the arms with the body's reading, on the nine fresh waves.
- Why so small an error decides so many rides. The rides show where the two part, not the mechanism.
- Nobody has felt it. 17 hands are not the owner's hands.

## 10. How to ride it again

`READS` (`tools/arms.json`), `ARMS` (every arm `""`), `ADDRESS`, `SEA`, `PLANS=tools/hands.json`, `OUT` for `../wall-glide/tools/ride.ts`; the seas come from `../turn-force/tools/record.ts` (Big and Medium, seeds 1 to 3). Then with `RUNS` = the folder of the runs: `arms.py` (a table per arm, `-v` names the rides), `last.py` (by size and wave), `snap.py`, `clock.py` and `base.py` (step 1), `part2.py` (where won and lost rides part), `control.py` (the switch beside the nudges: `NUDGE` of `ride.ts` shifts an arm's start by so many m) and `stray.py` (how large a kick each arm is). About 5 minutes for a wave with 5 arms.
**`docs/research/new-rider/how-the-surfer-moves.html`** changes only when a switch goes into the game. Then: line 721 (the roll is read from the level) and 722 (the test of 23 December on eight waves: a first turn 1 degree less far round, as many surfers up, the held Snap of that day 14 degrees less; `claude/vertical-turn` `7832df50f`). It rode another Snap and eight waves; the 26 waves above say more surfers stay up. Code lines that move with this branch, counted from `83e64731d`: 486 (`PhysicalMode.ts` 3014 to 3032, `RideSession.ts` 687 to 692), 988 (`PhysicalMode.ts` 3218 to 3236), 2742 (`PhysicalMode.ts` 2670 to 2688), 705 (`snapMove.ts` 38 to 47), 553 (`snapMove.ts` 86 to 117), 976 (`turnForce.ts` 240 to 246), 663 (`turnForce.ts` 281 to 287), and 31 places that name `AttachedRider.ts`: its lines go down by 3 from 1266 on, by 11 from 4213, 19 from 4232, 29 from 4241, 31 from 4593 and 34 from 5656. For `snapLine` see `../top-turn/README.md`: 705 (what the button does before the throw: straight to the beach it takes no lean from the stick) and 2464 (the bar shows only how near a fall is: `throw` asks it too).
