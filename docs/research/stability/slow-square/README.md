# On a slow board, square to the water: `?slowBoard=square`

*Order 12, 2026-12-23. Branch `claude/slow-square`. The law is commit `eb309fe99`; what came after it changes comments, tests and tools only. Lines and expectations: [REGISTRATION.md](REGISTRATION.md). Order: [BRIEF.md](BRIEF.md). Speeds are through the water unless it says otherwise; times are seconds after the stand.*

## The answer

1. **Two registered lines are missed, each by one ride.** M2: `tw-catch:crouch:straight` lasts its 5 s today and falls at 4.98 s with the switch, so the test wave's `tw-catch` goes from 9 to 10 balance falls. M4: the owner's own way on Medium, 6 up at 6 s today, 5 with it.
2. **On the Canyon no ride is lost and three are saved, all on Medium** (177 rides): balance falls 16 to 13 on Medium and 41 to 41 on Big. To 3 s the turn is today's in the middle, to a tenth of a degree, in every stance.
3. **The gain comes after the five seconds.** Still up at 8 s: 32 to 42 of 203 rides, nearly all of it on Big in Compress (11 to 16 of 30) and Crouch (10 to 13 of 30).
4. **It doesn't end the slow falls, it delays them.** To 8 s 122 surfers still fall on a slow board, where 132 do today. They go over at 2.2 m/s in place of 3.2.
5. **The pump, the back foot, the front pump and letting up out of Compress are no worse with it:** never more than one ride of 30 more down, at 5 or at 8 s. In one ride of 290 the law itself seems to be why the surfer fell.

## What I would tell the owner

- **What it gives.** A surfer whose board has run out of the wave stays up longer after the turn. Medium's mean ride goes from 5.24 to 5.53 s. On Big, of 60 Compress and Crouch rides, 20 go down between 5 and 8 s today and 12 with it.
- **What it costs.** Nothing I could measure in the turn, on the rides that last. On Medium the nose is 3.6° less far round at 5 s, in the middle of the 11 rides where both surfers still stand then: today's turned further because they were going down. The surfer also rocks a little more on a slow board: the lean turns back by 8° or more 10 times in 281 s, where it was twice in 239 s.
- **What still ends those rides.** The board itself. Once it has come off the plane it tilts about four times as far under the same feet, and once it has stopped nobody stands on it. The switch answers a small lean early; it can't hold up a board that sinks.

## The lines

| | Line | Result |
| --- | --- | --- |
| M1 | the switch off is the owner's build | **met.** 203 of 203 rides of the stability report equal in every field; 33 of 33 files equal row for row (74,231 rows) against order 10's |
| M2 | `sq`: no group with more balance falls, no lasting ride falls | **missed by one ride:** `tw-catch` 9 to 10, `tw-catch:crouch:straight` lost. `tw-ride`, Medium and Big meet it |
| M2 | with `railWet=on` | **not ridden.** The orchestration dropped it: the wetter board fails its own check (order 10) |
| M3 | every regression named, with a cause | one regression, cause below |
| M4 | more up at 6 and 8 s, no stance and size with fewer | more up: **met** (81 to 86, 32 to 42). None with fewer: **missed by one ride** (Medium, his way, at 6 s) |
| M5 | no median of way or nose under −0.5° to 3 s; run-on at 4 s | **met.** On Medium only 3 rides last 6 s today, so the run-on is judged on Big alone |
| M6 | a player's moves on a slow board: no more than one in 30 more down | **met** |
| M7 | reported | speed as the lean last passes 12°: Medium 3.3 to 2.1 m/s, Big 3.2 to 2.4 |
| M8 | `tsc`, touched suites, whole suite | **met.** `tsc` clean. Whole suite: three failures, the same three as on the base, no new one |

### M2, falls in the first 5 s, today -> with the switch

| | rides | off balance | wave | whitewater | still up | lost | saved |
| --- | --- | --- | --- | --- | --- | --- | --- |
| test wave, lying down (`tw-catch`) | 13 | 9 -> **10** | 0 -> 0 | 0 -> 0 | 4 -> 3 | **1** | 0 |
| test wave, standing (`tw-ride`) | 13 | 6 -> 6 | 0 -> 0 | 0 -> 0 | 7 -> 7 | 0 | 0 |
| Medium | 42 | 16 -> 13 | 2 -> 2 | 0 -> 0 | 24 -> 27 | 0 | 3 |
| Big | 135 | 41 -> 41 | 18 -> 18 | 0 -> 0 | 76 -> 76 | 0 | 0 |
| all | 203 | 72 -> 70 | 20 -> 20 | 0 -> 0 | 111 -> 113 | 1 | 3 |

Saved: `med:s2:w1:hisway` (fell at 4.32 s), `med:s2:w2:none:left` (5.00 s), `med:s3:w11:none:left` (4.97 s). By stance over all groups: standing tall 23 -> 21 balance falls, Crouch 8 -> 8, Compress 9 -> 9, Snap 28 -> 28, straight 4 -> 4.

**The rule the law is built on holds:** 0 of 203 rides part from today's before the stick was out or the board did 6 m/s (`tools/begun.py`; the same reader finds 54 of 72 with the second law).

### M3, the one regression

**`tw-catch:crouch:straight`, balance, 4.98 s.** *Measured:* the board has run out, 0.7 to 0.9 m/s at 4.8 s with its nose 68° up. The surfer stops standing (more than 45° over, or less than 0.3 of the weight on the feet) at 4.850 s today and at 4.867 s with the switch. Today they then lie 70° over on the stopped board, and the game's fall test lets go only at 5.38 s; with the switch at 4.98 s. So the switch didn't make this surfer go over sooner. "Lasted 5 s" was lying on a stopped board. *It still counts as a lost ride by the line.*

By the same rule turned round 19 rides are better: 3 last, 5 fall 0.25 s or more later, 13 have a lowest reserve more than 0.10 higher (a ride can count twice).

### M4, still up, today -> with the switch

| | rides | 5 s | 6 s | 7 s | 8 s | mean, 8 s at most |
| --- | --- | --- | --- | --- | --- | --- |
| Medium, standing tall | 28 | 11 -> 13 | 3 -> 5 | 3 -> 4 | 2 -> 3 | 4.99 -> 5.29 |
| Medium, his way | 14 | 13 -> 14 | 6 -> **5** | 1 -> 1 | 0 -> 0 | 5.74 -> 6.02 |
| Big, standing tall | 30 | 20 -> 20 | 18 -> 18 | 7 -> 8 | 5 -> 5 | 5.39 -> 5.45 |
| Big, Crouch | 30 | 21 -> 21 | 20 -> 21 | 13 -> 14 | 10 -> 13 | 5.88 -> 6.01 |
| Big, Compress | 30 | 20 -> 20 | 19 -> 20 | 16 -> 18 | 11 -> 16 | 5.83 -> 6.05 |
| Big, Snap | 30 | 2 -> 2 | 0 -> 0 | 0 -> 0 | 0 -> 0 | 3.38 -> 3.38 |
| Big, his way | 15 | 13 -> 13 | 12 -> 12 | 8 -> 9 | 4 -> 5 | 6.53 -> 6.78 |
| the test wave | 26 | 11 -> 10 | 3 -> 5 | 0 -> 0 | 0 -> 0 | 4.15 -> 4.31 |
| all | 203 | 111 -> 113 | 81 -> 86 | 48 -> 54 | 32 -> 42 | 5.12 -> 5.28 |

- **The miss is one ride:** `med:s2:w6:hisway`, 6.48 -> 5.98 s.
- **34 rides are longer by 0.3 s or more, 3 shorter.**
- **A part of the gain is lying on a stopped board.** Counted until the surfer stops standing, 32 -> 38 are up at 8 s (Big, Compress 11 -> 14, Crouch 10 -> 12), 17 rides are longer and none shorter, and the miss on Medium goes away (2 -> 2 at 6 s). No line was set on this count.

### M5, the turn

- **To 3 s:** the way of travel and the nose change by 0.0° in the middle in every stance, to either side, at 2.0, 2.5 and 3.0 s.
- **The run-on at 4 s, rides that last 6 s today:** Big 0.0° in the middle standing tall (18 rides), in Crouch (20) and in Compress (19); none of the 57 loses more than 10°.
- **All rides, the nose at 2, 2.5, 3, 3.5, 4 and 5 s:** in the middle 0.0° at every one of them on Big. On Medium 0.0 to 3.5 s, +0.4 at 4 s and −3.6 at 5 s. The worst tenth on Medium loses 10° at 4 s and 17° at 5 s. *Measured:* at 5 s both surfers still stand in only 11 of Medium's 28 rides. The nose is less far round in 8 of them, and in 7 of those 8 today's surfer is 20 to 29° over and falls within 0.25 s. The eighth, `med:s3:w5:none:left`, is 6.4° less far round and falls at 5.83 s today, 6.93 s with the switch.
- **Seven rides lose more than 10° of nose at 4 or 5 s, and all seven fall within 0.25 s of that today,** 16 to 37° over. They turn further today because they are going down: `big:s2:w16:none:left`, `med:s1:w6:none:right`, `med:s1:w10:none:left`, `med:s2:w11:none:right`, `med:s3:w8:none:left`, `med:s3:w8:none:right`, `med:s3:w11:none:right`.
- **Rocking** (the lean turns back by 8° or more on a slow board, stick centred, the last second before a fall left out): 2 times in 239 s today, 10 in 281 s with it. Compress has 7 of them, in 60 s.

### M6, a player's moves on a slow board

Six Canyon seas, a turn standing tall and then the action on the slow board, to 8 s; 58 rides an action (28 on Medium, 30 on Big), the same surfer in the same sea without and with the switch. Letting up starts from Compress.

| today -> with the switch | down at 5 s | down at 8 s | down only with it / only today, by 5 s | by 8 s | mean, s | longer / shorter by 0.3 s |
| --- | --- | --- | --- | --- | --- | --- |
| the owner's pump (L2 held, R2 pulsed) | 23 -> 23 | 51 -> 49 | 2 / 2 | 1 / 3 | 5.48 -> 5.57 | 15 / 5 |
| the back foot, stick centred | 26 -> 25 | 51 -> 49 | 0 / 1 | 0 / 2 | 5.19 -> 5.39 | 6 / 0 |
| the back foot, stick the other way | 35 -> 35 | 50 -> **51** | 0 / 0 | 1 / 0 | 4.97 -> 5.02 | 4 / 1 |
| the front pump | 25 -> 25 | 51 -> 49 | 0 / 0 | 0 / 2 | 5.28 -> 5.42 | 7 / 0 |
| let up out of Compress | 27 -> 25 | 50 -> 49 | 0 / 2 | 1 / 2 | 5.22 -> 5.40 | 9 / 1 |

- **The two that are one worse on one size:** the pump on Big at 5 s, 9 -> 10 of 30, and the back foot with the stick the other way on Big at 8 s, 24 -> 25 of 30. The line allows one.
- **The turn:** the nose at 2, 3, 4 and 5 s changes by 0.0° in the middle for every action. More than 10° less at 4 s: the back foot 6 of 48 rides, letting up 3 of 42, the others none.
- **Where the turn does come back sooner** (added by the orchestration on 2026-12-23, from the surfer track's check): that track counts nine of 238 turns more than 10° less far round at 4 s, and in eight of them today's surfer is already going down. The ninth is the switch's own: `med:s2:w5`, let up out of Compress to the right. Both surfers ride on past 8 s, and with the switch the board is 18° less far round at 4 s and about 6° less from 5 s on. The same comes later in three more Medium rides, never on Big:
  - `med:s1:w6` right and `med:s3:w5` left, the front pump: today down at 6.98 and 7.05 s, with the switch still up at 8 s;
  - `med:s3:w5` left, let up: down at 7.32 s today and at 7.07 s with the switch.
- **The pump has the most rides that end sooner,** 5 of 58. *Measured:* in all five the law works against the lean, and both surfers go over at nearly the same moment on a board under 2.5 m/s; today's then lies on it longer. Counted until the surfer stops standing, no pumped ride ends 0.3 s sooner and 3 end later.
- **One ride looks like the law's own doing:** `big:s1:w6`, let up out of Compress to the left, down at 7.25 s where today it is still up at 8 s. *Measured:* from 5.0 to 5.8 s, on a board at 4.7 to 5.4 m/s, the law leans the surfer up to 3.8° with the tilt of the water. Then the board speeds up again past 6 m/s and the law lets go. At 6.8 s the surfer is 28° over that way and going further; today they are within 4° of upright from 5.0 to 6.8 s. *Inferred:* a wave that picks the board up again finds the surfer leaning where the slow board needed it.
- **Check:** 32 of 32 rides with no action are equal in every row to the report's own.

**Snap:** the new Snap (`snapFace=catch`) isn't on this branch, so it is not ridden. With the Snap that is here 34 of the report's 36 rides are equal to the bit; the other two, `big:s3:w13:snap:left` and `:right`, end at the same moment as today.

### M7, the slow falls

| Falls after 2.5 s on a board under 7.5 m/s, stick centred | today | with it |
| --- | --- | --- |
| speed as the lean last passes 12°, Medium | 3.3 m/s | 2.1 m/s |
| the same, Big | 3.2 | 2.4 |
| how long before the fall that is | 0.35 s | 0.23 s |
| falls to 5 s | 53 | 51 |
| falls to 8 s | 132 | 122 |
| of those, the board gives way under a surfer within 5° of upright | 1 | 8 |

The report's rules file the last row under balance as well. It is the fall the owner has ruled on ("Physics decides", 2 December).

**The owner's own way on Medium** (14 rides to 8 s): none is up at 8 s, today or with it. The middle fall comes at 5.92 s, where it is 5.53 s today and was 6.03 s with the first law.

### M8, the tests

- **`npx tsc --noEmit -p .`:** clean.
- **The whole suite,** once, on the final source (`4fd1e9afb`), in parts side by side on a copy of it: 3 failed, 4,835 passed, 23 expected fail, 49 skipped, 4,910 tests in 502 files. That is order 10's 4,883 tests and 27 new ones.
- **The three failures are the same three as on the base:** two "waits for planing speed" in `SurfZoneRunner.test.ts` and one in `keptUniforms.test.ts`.
- **`scripts/field-fusion-report.test.ts` can't run in the copy:** it asks git for an old file and the copy has no history. Its 7 tests are counted from a run in the worktree, where they pass.
- **`src/wave/SurfZoneSimulation.test.ts` ran in eight groups of its tests,** because as one file it takes over two hours. The groups cover each of its 109 tests once, and all pass.

## Why the feet stay near the middle on a slow board

*Not registered; the orchestration asked for it under M7.* **Because the board gives way under them. That goes mostly with the board coming off the plane, and less with the speed itself.**

How far the feet press toward the low rail for each degree the board is tilted from the water, on the moments when the board's roll isn't speeding up (today's rides, every stance but Snap; `tools/soft.py`):

| speed, m/s | all | nose under 5° up | 5 to 10° | 10 to 15° | 15 to 25° |
| --- | --- | --- | --- | --- | --- |
| 3 to 4 | 0.13 cm | 0.12 (4 rides) | 0.17 | 0.10 | 0.11 |
| 4 to 5 | 0.16 | 0.28 (9 rides) | 0.17 | 0.15 | 0.15 |
| 5 to 6 | 0.16 | 0.36 | 0.15 | 0.16 | |
| 6 to 7 | 0.30 | 0.38 | 0.17 | | |
| 7 to 8 | 0.49 | 0.55 | | | |
| 8 to 9 | 0.58 | 0.60 | | | |
| 9 to 10 | 0.55 | 0.63 | 0.43 | | |
| 10 to 12 | 0.61 | 0.61 | | | |

- **Measured:** a board under 6 m/s tilts about four times as far under the same feet as one from 8 m/s up. At 5 to 6 m/s a board with its nose down is still twice as stiff as one with its nose 5° up or more.
- **Measured:** pressing harder doesn't move the feet. As the lean last passes 6° before a slow fall, today's ankle is at 1.4° against it and the feet are 1.4 cm out. With the switch the ankle is at 5.8° and the feet are 1.5 cm out; the board is tilted 14° in place of 9° (`tools/feet.py`). The boards aren't equally fast there (3.8 and 2.7 m/s), so it isn't a like-for-like pair.
- **Measured:** nothing else holds the surfer. At 3° of lean, 0.7 s before the end, the board's track turns 1° a second toward the lean.
- **Inferred:** a body 1 m up that isn't in a turn needs the feet about 5 cm out at 3° of lean and 11 cm at 6°; the edge is at 13. So past about 7° the feet can't bring the surfer back on such a board. That is why the switch helps when it acts early and at small leans, and why pressing harder later doesn't.
- **Limits:** cells of 4 to 47 rides, sorted afterwards. It shows what goes together, not which comes first. The rows don't hold how deep the deck lies, and I didn't look for the part of the water behind it.

One ride has another cause. On `med:s2:w1:none:left`, looked at with the first law, the board spins under the surfer at 32 to 62° a second while its track turns 8 to 25. The new balance takes the spin for a turn that will bring the surfer up (that one term gives +11.5° of ankle at 3.6 s), and it cancels what the lean, its rate, the roll and the hips ask for. *Inferred:* its picture of the board stops at 6 m/s (`plantFloor=6`). It is rare: 2 of 79 slow falls today and 3 of 63 with the first law, of the seas I had then.

## What the switch does

With the stick centred, the lean both balances are asked for is no longer upright on a slow board. It is the water's tilt across the board, 10° at most, less the lean the surfer is about to have in 0.2 s. So a small lean is answered while it is small.

- **Where:** `WaterPictureController.squareUp` (`src/physics/waterPicture.ts:1075`), called in `tick`. The felt speed, the tilt and the surfer's belief about the lean all live there, so nothing has to be handed over. The bench has it in the rider. The two agreed in every field for the law before the last change (103 of 103 rides, 5,628 rows, checked by the orchestration); for the last change they agree too, in 45 of 45 rides and 2,727 rows (turns begun early and 1.0 s after the stand, all three stances, both boards, no push; also checked by the orchestration).
- **When:** all of it at 5 m/s and under, none from 6. Never with the stick 0.3 or more of its way out, in Snap, or until Snap has given back its command. After the stick it waits until the believed lean has once been under 12°. From the stand it waits until the stick was out or the felt speed was 6 m/s.
- **What it leaves alone:** the lean the stick asks (`leanAsked`), the older balance's rail, what is drawn, and every gain. It works only with `waterPicture=face`, whose balance feels the tilt. Off unless asked; online rooms pin it off.
- **Tests:** `src/physics/slowBoard.test.ts`, 26, written before the code. Each of 23 changes to a line of the law makes at least one of them fail.

## What was known before

The brief says nobody had worked on these falls. **That is wrong, and the orchestration has corrected it:** three rounds did on 2 December, with the older balance and the braced legs.

- **3.8f** (`claude/slow-end`) and **3.8h** (`claude/after-turn`): the lean still carried as the board slows predicts the fall.
- Held to 8 s, every Compress ride of the owner's own way on Medium rolled over at 1 to 3 m/s, at 5.1 to 6.6 s.
- **3.8i** (`claude/long-exit`): no other way out of the turn saved them. It left open whether any lean asked for could bring the body up in time, "a balance that holds a crawling board".

This switch is one answer to that. It helps for a while, and on the owner's own way on Medium still nobody is up at 8 s.

## Why the law changed twice

| | acts from | after the stick | from the stand | what was wrong with it |
| --- | --- | --- | --- | --- |
| first (`sq1`, `bbcfb2931`) | 7.5 m/s down, all of it at 6 | at once | at once | it ended turns on Medium |
| second (`sq2`, `464a9e8bc`) | 6 down, all of it at 5 | once the lean was under 12° | at once | it lost a ride |
| **now** (`eb309fe99`) | the same | the same | once the stick was out or the board did 6 m/s | |

**The first** was ridden on all six Canyon seas (177 rides and one of the test wave; `out/sq1.md`). To 5 s it saved the same three rides and lost none. But it stood the surfer up out of the lean the turn runs on with. `med:s2:w5:none:left` lets the stick go at 2.0 s, leaning 15 to 20° at 5.4 m/s; the nose was at 7° after 4 s, where today it runs on to 67°.

| Nose since the stick, first law less today: middle, worst tenth, rides that lose more than 10° | 3 s | 4 s | 5 s |
| --- | --- | --- | --- |
| Medium | −0.0, −11, 3 of 28 | −3.0, −21, 7 of 26 | −19.8, −52, 7 of 11 |
| Medium, now | +0.0, +0, 0 of 28 | +0.4, −10, 3 of 26 | −3.6, −17, 3 of 11 |
| Big | −0.0, −0, 0 of 84 | +0.0, −0, 0 of 74 | −0.1, −3, 1 of 63 |
| Big, now | +0.0, −0, 0 of 85 | +0.0, −0, 1 of 74 | +0.0, −0, 0 of 63 |

**The second** was ridden on Medium seas 1 and 2 and Big sea 1 (72 rides, `out/sq2.md`). It lost `med:s2:w5:none:right`, 3.92 s, balance, which lasts today. *Measured:* it added 1.2° at most in the first 1.2 s, before the stick, and nothing from 1.5 s to the fall. That left the surfer about 1° further over at the stick. The turn is near its limit today as well: the lean peaks at 29° and comes back; it went to 39° and over. *Inferred:* a small push early tipped a turn that was close to falling. With the law as it is now this ride equals today's in all 482 rows.

**The orchestration's bench**, surfers that push the water, one turn, 261 rides on 42 waves of twelve seas, just before the last change: of 100 surfers 46 are up at 5 s today and 60 with it, 28 and 37 at 8 s, 20 and 29 at 10 s. The tables are in its write-up on `claude/snap-try`. The bench finds more at 5 s than the report does here (111 to 113 of 203). I didn't look into why; the two ride different turns.

## What isn't settled

- **How it feels.** Nobody has played with it.
- **A board that is picked up again.** One ride in M6 fell that way (`big:s1:w6`, above). I didn't look for more of them beyond the lines.
- **The run-on on Medium.** Only 3 of its rides last 6 s today, too few to judge by the line.
- **Few rides decide it to 5 s.** Three saved and one lost, of 203.
- **The part against the surfer's own lean has no limit.** In 7 of 203 rides it asks for more than 45° while the surfer still stands, for two rows at most, in the last moments of a fall; once they are down it reached 137°. The new balance caps the lean it is asked for, the older one doesn't. I found no ride it harmed, and changed nothing. **If a later round puts the older balance in front on a slow board, this part needs a limit first.**
- **The wetter board with it** isn't ridden. One Medium sea was ridden with the first law; nothing is concluded from it.

## Lines for How the Surfer Moves

*The page is on `claude/ride-everything`; the orchestration applies these.*

- **Card W, "What decides":** the report is in. To 5 s, 203 rides: no ride on the Canyon is lost and three on Medium are saved; on the test wave one that lasts today falls at 4.98 s, a surfer who today lies on a stopped board until 5.38 s. So the line "no lasting ride lost" is missed by that one. Balance falls 72 to 70. The turn is today's.
- **Card W, "What it gives":** beside the bench, the report's own rides to 8 s: 32 to 42 of 203 still up, nearly all on Big in Compress (11 to 16 of 30) and Crouch (10 to 13 of 30).
- **Card W, "The surfer rocks a little more":** in the report's rides 10 times in 281 s, today 2 in 239.
- **Card W, "What decides", last sentence:** the pump, the back foot, the front pump and letting up have been looked at with it: 58 rides each, none more than one ride in 30 worse. The new Snap hasn't, it isn't on that branch. How it feels is still open.
- **Step 6, "On a slow board neither of them answers a small lean":** the board is soft because it is off the plane, more than because it is slow. At 5 to 6 m/s it tilts about 3° for each centimetre with its nose down and about 6° with its nose 5° up or more.
- **Line numbers** on `claude/slow-square`: `squareUp` is `waterPicture.ts:1075`, `besideStraight` `:1022` (`:988` in the game).

## The files here

`tools/read.py` (every table above), `tools/begun.py`, `tools/why.py` and `tools/ride.py` (one ride, row by row), `tools/soft.py`, `tools/feet.py`, `tools/act.ts` with `act-patch.ts` and `act.py` (M6), `tools/cut.py` (8 s rides cut to the report's 5 s). `out/` holds what they printed and both stability reports. The raw rows are too large for the repo.
