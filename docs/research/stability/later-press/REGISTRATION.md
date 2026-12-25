# The button pressed after the cue, in everyday riding: the lines

*Claude (Opus 5.6), 25 December 2026, 09:59 UTC. Written and committed before the first ride. Order 17 of the coordinator (09:50 UTC). Later additions are dated and never change a line above them.*

## The question

When the cue for the pop-up lights, the test surfer presses at once. If they paddle on and press some tenths of a second later: do they stand more often, and are they still up longer, from the game's own start, on today's waves and with today's surfer?

At the reef's corner on Big it was so (`steep-rides/LINE.md` on `claude/steep-rides`, 25 December, 09:35 UTC): of 38 cues 32 stands with the press 0.9 s after the cue, 20 with the press at the cue; with the best hands 17 against 8 still rode 5 s after the cue. That was seen after the count and from another start. So it is a lead, not a result.

## What is different from round 3.9y, which said the opposite

3.9y is `later-cue/README.md` on `claude/later-cue` (411002246, 14 December).

| | 3.9y | Here |
| --- | --- | --- |
| What comes later | the cue: it waited until the board had 4.0, 4.4 or 5.0 m/s, or its nose was 8 degrees down | the player's press, a fixed time after today's cue |
| How it can lose a ride | two ways: that speed never came, or it came and the board was lost in the pop-up (on 8, 18 and 21 of the 109 waves on which today's surfer stood) | only in the wait and in the pop-up. The press always comes while the surfer is on the board |
| Waves | Big only, the Canyon before its waves were straight | Medium and Big, the straight and steeper waves (`canyonLine=reef`) |
| Surfer | build b9a1e495 of 14 December | build 9a9f5eccc of 25 December: a new balance (`waterPicture=face`), rise (`standRise=gentle`, `comeUp=quick`), lean (`leanIn=quick`) and slow board (`slowBoard=square`) |
| After the stand | straight on, with nothing, R2 or the owner's hands | with a turn |
| Counted | the stands of today's surfer, to 8 s | every cue: whoever never stands is down |

## What is ridden

- **The build** is the owner's of today (`claude/ride-look-legs` 9a9f5eccc), with their whole address of today (`address.txt`, 51 switches). The steep wall is not in it. Left foot forward, as the game starts. Nothing under `src` changes.
- **The start** is the game's own: x 105 and 215 m out on Medium, x 105 and 225 m out on Big. For each wave one surfer is put in, who paddles for the beach and sprints when the crest is less than 2 s away.
- **The press.** In the step in which the cue lights, three copies of the surfer are made. The surfer presses at once; the copies paddle on and press 0.3, 0.6 and 0.9 s after the cue. One step after a press the surfer who pressed is copied for the other hands. Nobody pushes the water, so nobody changes another's ride.
- **The hands after the stand.** All hold the weight forward until the board has 4.4 m/s.

| Name | What is done |
| --- | --- |
| `r2-1` | R2 from 0.2 s on, the stick along the wave from 1.0 s |
| `p3i-1` | the owner's pump: L2 from the stand, R2 on top from 0.3 to 1.2 s and then 1 s of every 1.3; the stick along the wave from 1.0 s |
| `l2-0.5` | L2 from the stand, the stick along the wave from 0.5 s |
| `none-1` | nothing held, the stick along the wave from 1.0 s |
| `s1.5-n25-let` | R2 from 0.2 s, the stick full over at 1.5 s; stick and R2 let go for good once the nose is 25 degrees off the beach (the best hands of the reef's corner) |

"Along the wave" is the stick held over until the nose is about 55 degrees off the beach, and back a little when it runs past.

- **The seas.** First step: Medium 1 to 3 and Big 1 to 3, as ordered, **and Medium and Big 10 to 12 besides, my addition** (the reason is under "How much so few waves can show"). All twelve are counted together. Second step: Medium and Big 4 to 9, with today's press and the best one only. Each sea is 11 wave periods long, as in the surfer track's rounds.

## The words

- **A try** is one cue with one kind of hands: five tries a cue and press. A surfer who has no cue is no try with any press.
- **Down:** never stood, or off the board, or the crest more than 2 m past.
- **Up 5 s after the stand:** stood, and not down in the 5 s after their own stand.
- **Riding 5 s after the cue:** stood by then, and not down.
- **A finished turn:** the nose has come 45 degrees round from where it was as the stick went over, and the surfer is still up half a second later (the rise study's rule). Counted for the four hands that turn along the wave; the fifth is told.
- **Speed at 5 s:** over the ground, 5 s after the own stand, in the pairs (same cue, same hands) in which both are up then: the mean with the later press against the mean with today's.
- **By the wave:** cues whose crests pass the line 200 m out within 3 s are on one wave (worked out from the crest's place and pace at the cue). A wave's number is the mean over its tries of "later press less today's". The chance: the signs of these numbers are turned at random, all ways up to 20 waves that differ, else 100,000 draws; two-sided.

## The lines

Each later press against today's. Both sizes are put together unless a line says "on a size"; each size is also told for itself.

- **(a) Up 5 s after the stand:** at least 5 more of 100 tries over all five hands, chance 0.05 or less by the wave; and on neither size more than 2 of 100 fewer.
- **(b) Riding 5 s after the cue:** not fewer over all five hands.
- **(c) The turn:** finished turns at most 3 of 100 fewer; speed at 5 s at most 3 % less.
- **(d) No single kind of hands more than 4 of 100 worse on a size,** in the count of (a).

**The first step.** Of the presses that hold all four lines, the one with the most in (a) goes on; if two are equal, the shorter wait. If none holds all four, the later press is closed for the new waves as well, and I say which line it missed.

**The second step.** The same four lines, counted on seas 4 to 9 alone. They decide.

## How much so few waves can show (worked out beforehand)

From the stored rides of today's surfer (the rise study's, seas 1 to 3 and 7 to 9, three of these hands): up 5 s after the stand are 17 of 100 tries on Medium and 37 on Big. A wave's mean over the hands spreads by 0.38. From that, for two presses that share nothing or half of what a wave does to them:

| Waves with a cue | A gain has to be at least | Found, if the true gain is 10 of 100 | 15 | 20 |
| --- | --- | --- | --- | --- |
| 33 (seas 1 to 3) | 13 to 19 of 100 | 18 to 32 of 100 times | 35 to 61 | 56 to 85 |
| 66 (with seas 10 to 12) | 9 to 13 | 32 to 56 | 61 to 89 | 85 to 99 |
| 77 (seas 4 to 9) | 9 to 12 | 36 to 63 | 68 to 93 | 90 to 100 |

- **That is why seas 10 to 12 ride too.** With seas 1 to 3 alone the first step would miss a true gain of 10 more often than not.
- **Line (d) is hard as well.** On a size, 33 cues make one try 3 of 100. So one ride fewer holds and two fewer miss, and by a rough count a press that truly gains 10 with all hands still misses it in about three to four of ten counts.
- **So a miss closes the matter, as ordered, but it doesn't prove that there is nothing.** Beside a miss I say which gain the count doesn't rule out.

## Told beside it, deciding nothing

- Whether they stand on their own wave or on the next one. The own wave is the one whose crest was 36 m seaward of the start as they were put in.
- At the press: how fast the board is against the crest over the ground, and through the water; the steepest metre of the wave's front, and the slope under the board; whether the cue still stands.
- Pop-ups without a stand, and how they end: the nose under water, the board lost, thrown, or lying down again.
- 2, 3, 4 and 5 s after the stand: how far ahead of the crest the board is, how high up the front, and how fast. This table is for the surfer track.
- The same counts for two more starts, 6 m to either side of the game's own. They ride the same waves and cost little. They say whether an answer hangs on single rides.

## The checks, before any count is read

- **Today's press gives today's rides.** The four hands of the surfer track are compared with its stored rides on seas 1 to 3, row by row.
- **A copy is a surfer.** On one wave the surfer who presses 0.9 s after the cue paddles in themself, and other hands lead the list: the rides must be the same as the copies'.
- **Two readers** count, written apart from each other.

## What I expect

- **More stands on Big,** from about 70 of 100 cues to 80 or 85. Hardly any more on Medium, where 91 of 100 stand already.
- **In (a) about 5 of 100 more,** nearly all of it on Big. That is too little for the chance line, so I expect that it misses (a), and perhaps (d).
- **On the next wave,** where 5 of Medium's 11 early falls from this start are (stored rides, nine seas), I expect the largest help, if there is any: the board is slow there when the cue lights.

---

*Added on 25 December 2026, 10:33 UTC. The seas are handed over and none has been read. Read so far: one wave of Big's sea 1, the dry ride.*

**A second expectation, against mine.** The surfer track's study of the first turn (`first-turn-close/README.md` on `claude/one-rise`, bf85eba30, 10:24 UTC, from 6,703 stored rides, before any ride with a later press) finds that on Medium whoever stands nearer to the crest stays up longer. So its author expects that a later press puts the stand about half a metre further ahead of the crest and makes Medium a little worse. I expected hardly any change on Medium and a small gain on Big.

- **What is told for it,** beside the lines and deciding nothing: how far ahead of the crest the board is at the stand and how much faster than the crest, for each press; and in the cues that stand with both presses, how much further ahead the later one stands, by the wave.
- **Who was right** is said at the end, each size for itself.

**Where they ride.** On the owner's other computer and here, one at a time; the rides are the same to the last digit. Whichever has a sea first gives it. The count waits until all twelve seas of the first step are there.

*Added on 25 December 2026, 14:04 UTC. Six seas are ridden (Medium and Big 1 to 3). Read of them: that today's press gives the stored rides (381 surfers, 0 differ), and when each cue and each crest came. No outcome.*

- **The own wave, how it is told:** the crest of the wave on which the cue came, run back at the pace it has at the cue, was over the line 36 m seaward of the start less than 3 s after the surfer was put in. The two kinds lie well apart: 87 of 100 cues between -3.1 and 2.0 s, 13 at 4.2 s and later.
- **One wave or two:** at the line 200 m out crests are 0.1 s apart or less, or 10.6 s and more. So the rule of 3 s has no case in between.

*Added on 25 December 2026, 15:46 UTC. All twelve seas are there and counted once.*

**The outcome: none of the three presses holds all four lines.** 0.3 s and 0.6 s miss (a), (c) and (d), 0.9 s misses all four. So the later press is closed for the new waves as well, and seas 4 to 9 are not ridden. The numbers are in [README.md](README.md).

- **The two readers differed at first, in 4 of 3,740 tries.** All four are rides that end exactly 5.00 s after the cue, and the sums rounded to either side. The log's times are hundredths of a second, so both readers now compare hundredths, and such a ride is down, as "riding 5 s after the cue" says above. That moves (b) by one ride with today's press and with 0.6 s, and no line changes from holding to missing or back. The second reader's chance could not take a wave with five cues; it works with fractions now. Since then none of the 3,740 tries and none of the six sets of lines differs.
- **Who was right:** the surfer track's author, on both sizes. The stand is 0.4 m further ahead of the crest with 0.3 s (half a metre expected), Medium gets worse, and Big stays as it is. My expectation was wrong on both.
- **Added after the count, deciding nothing:** when the rides end on the cue's clock, and where today's surfer is in the moment in which the later one stands up. Both readers count them, and no number differs.
