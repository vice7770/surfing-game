# What I expect of `?legPace=turn`, and the lines it has to pass

*The builder (Claude Opus 5.6), 2026-12-23. Written and committed before the switch had ridden anything here, its unit tests included. The brief: `BRIEF.md`. The bench's own numbers (its section 2) were known to me, and so were
order 11's rows of today's game.*

## 1. The rides

- **The address** is the owner's 45 switches (`../wet-rail/address.txt`), `legPace=feet` in it. On the Canyon the surfers read the water and don't push it, so all arms of a wave ride in one sea, and each surfer has its own arm
  (`tools/arms.ts`):

| Arm | `standRise` | `legPace` | |
| --- | --- | --- | --- |
| `off` | `gentle` | `feet` | today's game |
| `turn` | `gentle` | `turn` | |
| `low`, `lowturn` | `low` | `feet`, `turn` | |
| `grow`, `lowgrow` | as above | `turn`, but the quick way up may start for as long as the slower legs still come up, as on the bench | only where R2 is let go 0.6 s after the stick |
| `sq`, `turnsq` | `gentle` | `feet`, `turn` | with `slowBoard=square` in both |

- **The seas of M2** are the three Big ones of order 11: 15 waves, both sides, so 30 turns a row, each to 8 s after the stand. The turn is one second of full stick.
- **The hands of M2.** L2 is Crouch, R2 is Compress; s after the stand.

| | Stick from 1.0 s | Stick from 0.2 s |
| --- | --- | --- |
| The owner's pump, order 11's twelve rows | L2 from the stand; R2 from 0.2, 0.3 or 0.6 s to 1.2, then 1.0 s of every 1.3 from 1.5 on; at once and over 0.2 s | the same |
| R2 let go with the stick, 0.2 s and 0.6 s after it | L2 from 0.2, R2 from 0.3 to 1.0, 1.2, 1.6 (the bench's hands) | L2 and R2 from the stand; R2 to 0.2, 0.4, 0.8 |
| R2 pressed with the stick | L2 from 0.2, R2 from 1.0 on | L2 from the stand, R2 from 0.2 on |
| R2 pressed 0.2 s before the stick | L2 from 0.2, R2 from 0.8 on | that is Compress held all along: left out |

  So 21 rows with each rise. Today's side of the twelve pump rows is order 11's (`off`, and `low` on the law that stands); one kind of them is ridden again as a check that they are the same rides, row for row.
- **M3** rides the full report's own processes with `legPace=turn` in the address, each to 8 s and cut at 5 s for the report's reading, as order 12 did. Its `off` is the other side. That is also the check of the arms: the
  surfers of `tools/arms.ts` with `turn` have to be these.
- **M4:** L2 from 0.2 s; the stick from 1.0 to 1.7 s, and from 3.5 to 4.7 s to the other side (the bench's). R2 from 0.3 s and let go at 3.5 and at 3.8; let go at 3.7 and pressed again at 4.0; pressed at 3.5; and the owner's pump. The same seas.
  Going straight: the owner's pump over Crouch, at once and over 0.2 s, and out of standing tall.
- **M7,** `turnsq` against `sq`, the stick from 1.0 s: the owner's pump, R2 let go at 1.2 s and pressed at 1.0 s; the button of the back foot from 1.0 to 1.8 s, over Crouch and over the pump; the front pump pressed at 1.3 s, over both; and Compress without
  Crouch, let go to standing tall at 1.0, 1.2 and 1.6 s.
- **One Medium sea** with the owner's pump and the single presses, read apart and without a line, because the report rides neither Crouch nor Compress there.

## 2. The lines

`tS` is the time after the stand. "Down" is a fall from any cause. A pair counts at a moment if both surfers still stand then.

| | Read | Passes if |
| --- | --- | --- |
| M1 | Ten rides of the quick report with `legPace=feet` on this branch (the test wave, standing: Crouch and Compress straight, left and right, standing tall left and right; lying: standing tall straight, Crouch left), every field of every row against order 12's `off` | all equal |
| M2 | Down by `tS` 5, `turn` against `off` and `lowturn` against `low`, 42 rows | no row with more than one ride in 30 more down, and fewer down over the 21 rows of each rise |
| M2, the window | R2 let go 0.6 s after the stick: `turn` and `grow` against `off`: down by 5 s, the nose, and how many come up the quick way | reported; `turn` starts it for no surfer for whom `off` doesn't, or each one is named |
| M3 | The report's groups (`tw-catch`, `tw-ride`, `med`, `big`) to 5 s; `CLAUDE.md`'s rule. Standing tall, straight on and under Snap no leg moves with the stick out | no group with more balance falls, no ride that lasted its 5 s falls; those others (ten or more) equal in every field |
| M4 | As M2, down by `tS` 7. Going straight: every field | no row with more than one ride in 30 more down; straight on equal |
| M5 | The change since the stick went out of the board's way and of its nose after 0.5, 1.0, 1.5 and 2.0 s; the speed over the ground after 1, 2 and 3 s. By row and over all rows of M2 | no median under −0.5°, no median speed more than 0.1 m/s lower |
| M6 | In each pulse of the pump, how far the legs come up while R2 is off, how far they go down again, and how long nine tenths of each take; the stick out and in the middle | in numbers |
| M7 | Down by `tS` 5 and 8, `turnsq` against `sq` | no kind of hands with more than one ride in 30 more down |
| M8 | `npx tsc --noEmit -p .`, the touched suites by path, the whole suite once at the end | clean; nothing new fails |

**M2 to M4 decide.** Every regression by `CLAUDE.md`'s rule is named, in M2's rows as in the report's.

*M4's rides are read at 7 s and not at 5: a turn that begins at 3.5 s has only begun to go wrong by 5. The brief says "as M2"; I read 5 s beside it.*

## 3. What I expect

| | |
| --- | --- |
| M1 | Equal |
| M2, stick from 1.0 s | **A gain, smaller than the bench's.** Of today's 80 of 180 pumps down by 5 s about 60 to 65. Let go with the stick or 0.2 s after it: 3 or 4 of 30 saved, one lost. Pressed with the stick: one or two saved |
| M2, stick from 0.2 s | Even with today's rise: there the rise swings the body, not the legs. With `low` a few saved, most where R2 is pressed at once at 0.2 and 0.3 s, order 11's two rows over the line |
| M2, the rows I would not bet on | **R2 pressed 0.2 s before the stick:** the first 0.2 s of that fold are today's, and then it takes longer to end, so the legs still fold as the lean comes in. **R2 let go 0.6 s after the stick:** on the bench a part of its gain came with the quick way up; with today's window the nose is back and some of the gain is gone |
| M3 | The same falls. In the report the legs have all but settled when the stick goes out (0.2 mm left), so only the last digits differ; one ride may move by that |
| M4 | A gain like the bench's, or even |
| M5 | The nose 0 to 3° further round, the speed the same |
| M6 | **This is what it costs:** with the stick out and R2 off for 0.3 s the legs come up about 5.5 cm in place of 9. With the stick in the middle as today |
| M7 | Even |

**What would tell me that the law itself does harm:** a ride that falls while the push under its feet has been lighter than today's in the second before, or one that falls with the body still high because the legs are too slow in getting down.

## 4. How much of it is chance

Order 10's control, the switch off and the stick one step later, lost one ride of Big's 120 steering rides and saved none. That is the size of chance in rides whose legs stand still. Order 11's rows with R2 near the turn lie closer to the edge, so I count waves beside rides.

## 5. `legPace=rise`, slow only on the way up

*Added 2026-12-23, before any ride with it on a wave (its unit tests on flat water had run). M2 of `turn` was in: 280 -> 249 of 630 down, and two rows over the line, both with the stick at 0.2 s and R2 pressed at 0.3 s (`README.md`). The orchestration then rode the law on the bench, 340 turns with the stick from 1.0 s, on seas of
another swell: still up after 5 s 129 today, 159 with `turn`, 155 with `rise` (6 lost, 32 saved). The early stick has not been ridden with it anywhere. The orchestration's order: M2 again, then a new sea, then the rest only if both hold.*

**The law, as the bench rode it:** `LEG_PACE_TURN` while the stick is out and the stance asked is above where the legs are; else today's pace. So R2 let go in the middle of the way down is slow from that moment, its turn-round included. The quick way up keeps today's window, as in `turn`.

**The rides:**
- **Step 1: M2's 21 rows with today's rise (`gentle`), arm `rise`, seas 1, 2 and 3.** `off` and `turn` stand from before. With them four surfers a wave as a check that the sea and the two older arms are the same rides: R2 at 0.3 s at once with `off`, L2 and R2 from the stand with R2 let go at 0.4 s with `turn`, left and right.
- **Step 2: sea 13, which neither law has ridden, here or on the bench** (the bench's seas are 1 to 12). The same settings, all 21 rows, `off`, `turn` and `rise`. If fewer than four of its waves are ridden standing, sea 14 is ridden as well and the two count together.

**The lines.** Down by 5 s after the stand, any cause, against today:

| | Passes if |
| --- | --- |
| Step 1 | No row with more than one ride in 30 more down, and fewer down over the 21 rows |
| Step 2 | No row with more than one ride in ten more down, and fewer down over the 21 rows |

M5's lines are read on both, by row and over all rows, and the window as before. M3, M4, M7, the Medium sea and the whole suite follow only if both steps pass, and then with `rise`.

**What I expect of step 1:**

| Rows | |
| --- | --- |
| R2 only pressed: 0.2 s before the stick, with it, and at 0.2 s with the stick at 0.2 s | Today's falls. The legs are today's to the last bit until they are down |
| The pump with the stick at 0.2 s, six rows | Today's falls, 84 of 180, so both rows come back under the line. In them R2 is let go only as the stick goes back |
| L2 and R2 from the stand, R2 let go at 0.4 s, stick from 0.2 s | About `turn`'s, 24 -> 8 to 10. It is a way up |
| R2 only let go, the other five rows | `turn`'s, within one ride |
| The pump with the stick at 1.0 s | Most of `turn`'s gain, 80 -> about 68 |
| All 21 rows | 280 -> about 250. The nose as today or a little further, and no row under −0.5° |

**What would tell me that I have the cause wrong:** a pump row with the early stick that is worse than today's.

## 6. The owner's slow board: the early stick, and M7's rows again

*Added 2026-12-23, before any of these rides. M7 was in: 108 -> 97 of 300 down by 5 s, one row over its line at 8 s. Then I found that this branch holds the first version of `slowBoard=square` and the owner's game a later one (`eb309fe99`: from 6 m/s down and not from 7.5, not before the board has slowed or turned, not before a turn is over). So M7 has to be read again. The first draft of this section (`e5394f282`) named only the early stick, on this branch's version; nothing of it was ridden.*

**The code:** the owner's build `d3db6830c` and this branch put together, without a conflict (tree `4aa4adfe8`); `waterPicture.ts`, which holds the slow board, is the owner's to the letter. Built outside the branch. Nothing is merged.

**The rides,** `sq` against `risesq`, Big seas 2, 3 and 1, without `backFoot=press`, which isn't in the owner's address:
- **The early stick:** L2 and R2 from the stand, the stick from 0.2 to 1.2 s, R2 let go at 0.2, 0.4 and 0.8 s. 90 pairs. The largest gain outside the pump without a slow board, 58 -> 44.
- **M7's rows that the owner's game can have:** the owner's pump, the same with the front pump at 1.3 s, R2 let go at 1.2 s and pressed at 1.0 s over Crouch, and R2 let go to standing tall at 1.0, 1.2 and 1.6 s. 210 pairs. The rides for the film are among them.
- **A control:** the owner's pump, left, without a slow board, today and `rise`: 60 rides (*30, I miscounted: 15 waves are ridden standing, two surfers each*) that should equal those of this branch in every field. If they don't, something else in the owner's build changes the ride, and I say so before anything is read.

**The lines.** The early stick: no row of 30 with more than one ride more down by 5 s, and fewer down over the 90. M7's rows: its own line, no row of 30 with more than one ride more down by 5 s or by 8 s.

**What I expect:** the early stick about 54 -> 41 of 90. The owner's slow board acts later than the older one and leaves the first turn alone, so M7's rows come nearer to those without one: the pump about 16 -> 11. R2 let go to standing tall at 1.0 s stays the weakest row and may be over its line again. The control equal.

## 7. The night's rides, on another computer

*Added 2026-12-23, before any of these rides and before seas 3 and 1 of section 6 were read; sea 2 of it was in. All with the code of section 6 and the owner's slow board in both arms, without `backFoot=press`. The Medium sea that section 1 names had been ridden for 13 minutes on this branch's code, was ended unread and is replaced by these.*

**The two sides of a pair always come from the same computer.** First four surfers of Big sea 2, up to its wave 6, that were ridden here too. If they aren't equal in every field, the other computer's rides may still be read among themselves, but never against rides from here.

| Rides | Lines |
| --- | --- |
| **Medium, seas 1, 2 and 3,** the rows of section 6 | No row with more than one ride in 30 more down by 5 s, and no more down than today over all rows. How many rides a row has I don't know yet; under 20 I read the rows together, by kind of hands |
| **The stability report's rides,** Big and Medium seas 1 to 3 and twelve rides on the test wave, today and `rise` | M3's: no group with more balance falls, no ride that lasted its 5 s falls, and standing tall, straight on and Snap equal in every field |
| **What the owner's table lacks,** Big seas 1 to 3: the five second turns of M4; the pump with the stick from 0.2 s; Crouch with R2 let go at 1.0 and at 1.6 s; straight on, three rows | Second turns: M4's, no row with more than one ride in 30 more down by 7 s. The three first-turn rows: the same by 5 s. Straight on: equal in every field |
| **New seas of Big, 14, 15, 13 and 16,** the rows of section 6. None has been ridden with a slow board, and 14 to 16 not at all | No row with more than one ride in 30 more down by 5 s over the seas ridden, and fewer down over all rows |

**What I expect:** on Medium about as many down as today, because the boards are slower in the first turn and the feet have more of the sole left. In the report's rides nothing moves. In second turns as many fall, and the nose comes 1° to 3° further round. On the new seas the pump and the early stick gain as on the old ones, and out of standing tall it is even or one worse.

## 8. `legPace=crouch`: slow on a way up that began with L2 held

*Added 2026-12-23, before any ride with it. Section 6 had been read: with the owner's slow board `rise` saves rides where L2 is held and loses three out of standing tall, where R2 alone is held and let go in the turn. That is one of the two ways the owner rides, so `rise` doesn't go on, and this law does. Section 7's rides had not begun; those of them that are still wanted are ridden with this law instead.*

**The law as first written** *(replaced before any ride of line 2; see the end of this section)*. `rise`, but only while the player holds L2 (Crouch), alone or under R2. In every other case the legs go at today's pace. With L2 let go in the turn they go on at today's pace from that step on, from the place and the rate they have then. A ride that never holds L2 is today's ride to the last bit, and a ride that holds it for as long as the stick is out is `rise`'s.

*What counts as held:* any press of L2 above nothing. A trigger is let go at once; the key fades over 0.2 s, and until it is at nothing the legs stay slow.

| | Rides | Lines |
| --- | --- | --- |
| **1. The same to the bit** | Big sea 3, the owner's build and slow board. Out of standing tall, R2 let go at 1.0 and 1.6 s (20 rides), against today's of section 6. L2 held, R2 let go at 0.4 s with the stick from 0.2 s, R2 let go at 1.2 s, and the owner's pump (30 rides), against `rise`'s of section 6 | Every row of every pair equal in every field. One field that differs, and section 6's counts can't be used for this law |
| **2. What nobody has ridden with the owner's slow board** | Big seas 1 to 3 and Medium sea 1: the five second turns; the pump with the stick from 0.2 s; and **L2 let go in the turn**: R2 at 1.0 and L2 at 1.2 s, R2 at 1.2 and L2 at 1.6 s | Second turns: no row with more than one ride in 30 more down by 7 s. The other three rows: the same by 5 s |
| **3. The stability report** | Big sea 3: Crouch to the right, Compress to the left and Snap to the left, today and the new law in one sea | Equal in every field. Compress and Snap hold no L2. Crouch holds it and never lets R2 go, so its legs have no way up to take slowly; whether that is equal to the last bit has to be seen |
| **Medium, seas 1 to 3** | The seven rows of section 6 that hold L2 | No row with more than one ride in 30 more down by 5 s, and no more down than today over all rows |
| **New seas of Big, 14, 15, 13 and 16,** as many as there is time for | The same seven rows | The same |

**If line 1 holds,** the count of section 6 for this law is 112 of 300 down by 5 s against 133 today: 44, 10, 10, 11, 11 and 26 against 58, 15, 12, 11, 11 and 26 (the early stick, the pump, the pump with the front pump, R2 let go at 1.2 s, R2 held from 1.0 s, standing tall).

**What I expect.** Line 1 holds. Second turns: as many down as today, the nose 1° to 3° further round. L2 let go in the turn: as today or one ride better. The legs have then come up slowly for only 0.2 and 0.4 s, and go from there to standing tall at today's pace, over a longer way: what `rise` lost out of standing tall was the slow half of that way, and here it is the fast one.

**A finding on flat water, before any of the rides of line 2.** L2 let go shortly after R2 makes the legs start upwards twice, and with this law the second start is the harder one, because more of the way is still to go. The least push under the feet on the way up, in body weights, and the hardest pull on the body, in g (standing surfer at 11 m/s, the stick hardly out):

| L2 let go after R2 | Today | `crouch` | `rise` |
| --- | --- | --- | --- |
| 0.1 s | 0.35, 0.80 | 0.34, 0.96 | 0.68, 0.42 |
| 0.2 s | 0.46, 0.54 | 0.37, 0.82 | 0.75, 0.29 |
| 0.3 s | 0.60, 0.59 | 0.48, 0.73 | 0.82, 0.25 |
| both at once | 0.67, 0.55 | the same | 0.71, 0.50 |

**So the law was changed, before any ride of line 2.** The pace of a way up is chosen once, as the way begins: half of today's if L2 is held then (R2 let go over it), today's if not. It stays until the legs are there (within 1 cm) or are pressed down again. L2 let go on the way changes nothing, nor does L2 pressed on the way. L2 itself let go begins a way without it, by a key too: L2 that comes down by more than a twentieth in one step is being let go.

- **One thing stays as in `rise`:** half the pace only while the stick is out. With the stick back in the middle the legs go on at today's pace. Tonight's counts were ridden so.
- **A ride that never holds L2 is still today's to the last bit, and one that holds it all along is `rise`'s.** Line 1 is ridden again with the new code, from the start.
- **The two rows with L2 let go in the turn** are ridden with three arms in the same seas: today, `crouch` (the new rule), and `step` (the rule as first written). On the first sea `rise` rides them too; `crouch` should be the same to the bit there.
- **Which rule goes on:** `crouch` as it is now, if in both rows it is at least as good as today in falls by 5 s and in the least push under the feet, which is the middle ride's smallest push from R2 let go to 1.5 s after it. If it isn't, that is reported before anything else is changed.
- **What I expect now:** the push is better than today's in both rows, and as many or fewer are down. On flat water the new rule leaves 0.68, 0.75 and 0.82 where today has 0.35, 0.46 and 0.60. But standing tall is where `rise` lost, and these two rows also end tall.

**A fourth arm, `once`.** *Added 2026-12-24, before any ride of it and before any of the rows with L2 let go was read.* The stick coming back in the middle of a slow way up also changes the pace there. `once` is `crouch`, but a way up that has been slow stays slow until the legs are there or are pressed down again, with the stick back too. A way up that begins with the stick in the middle has today's pace, so the quick way up out of a turn should stay as it is.

- **The rides:** Big seas 1 to 3, only the rows in which the legs are still on their way when the stick comes back. By section 6's rows these are: R2 let go 0.6 s after an early stick, with 3 to 6 cm left; R2 let go 0.2 s after an early stick and R2 let go at 1.2 s, with half a centimetre left. Also the two rows with L2 let go, and one with everything let go together with the stick (`to20L20`).
- **`once` goes on if** sea 3 wave 3 right (R2 let go at 1.2 s: 7.92 s today, 2.15 s with `rise`) lasts at least as long as today; no more are down by 5 s over the L2 rows than with `rise`; the least push in the second after the stick comes back is, in the middle ride of the rows, no lower than today's; and `to20L20` is `crouch`'s to the bit. Else `crouch` stays as it is.
- **What I expect:** sea 3 wave 3 right doesn't change. When its stick comes back only half a centimetre is left, and the change of pace there pulls on the body with about a hundredth of its weight. Its push drops because the feet are at the end of the sole. In the row with 3 to 6 cm left the push may well be better.

*Decided 2026-12-24 at 00:31 UTC, with Big sea 3's first two waves ridden: `once` doesn't go on.* Its first condition fails. Sea 3 wave 3 right falls at 2.15 s with it, as with `crouch`; up to there the push is within 0.01 of the weight in both. The arm was taken out of the code again. The rides that hold it are finished and only counted.

## 9. The straight waves

*Added 2026-12-24, before any ride on them. Since 23:57 UTC on the 23rd the owner's game has straight waves (`canyonLine=reef` in place of `canyonLine=straight&canyonHold=on`) and a new light (`waterMood=bold`), build `447e33803`. With the old address that build is the game of before, so sections 6 and 8 stand for the old waves. The number the owner gets has to come from the new ones.*

- **The rides:** Big seas 1 to 3 on the owner's new build with this law in it and on the new address, whole, with `bodyMoves=clips` and `waterMood=bold`. The seven rows that hold L2, and one out of standing tall with R2 let go at 1.0 s. Today against `crouch` in the same sea.
- **The lines:** no row that holds L2 with more than one ride in 30 more down by 5 s; fewer down over those rows together; the tall row equal in every field. If a row has fewer than 20 rides, the rows are read together by kind of hands.
- **What I expect:** the tall row is equal. The early stick with R2 let go in the turn and the owner's pump gain, by less or more than on the old waves; how many surfers are caught and stand, and how fast they are then, I don't know. A steeper or faster take-off brings the feet nearer to the edge of the sole in the first turn, and there the slower legs help.
- **The rides for the film** are picked from this count, one of them a loss if there is one.

**Read on 2026-12-24, and the track is closed.** With L2 held 99 -> 92 of 182 are down by 5 s, no row has more down, the tall row is equal in every field: the lines are met. The owner's pump by itself is 12 -> 12 of 26, so `crouch` does not go to the owner. What sections 7 and 8 still list as open (the rows with L2 let go on seas 1 and 2, second turns, the pump with an early stick, Medium, new seas of Big, the whole suite) was not ridden or run. `README.md` says when to open this again.
