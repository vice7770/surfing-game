# The Wave Pool's tube: why nobody can ride it, and what it needs

2 January 2027, on the M1. The owner, about 01:36 UTC: "I want you to work on the peeling wave, remove training that is old waves. We want the tubes only". On 1 January they had said of the pool: "I want the wave to be surfable and improved. Also to use the foam engine we have to make the wave more realistic. Right the pool wave doesnt have angle or pull so the surfer cannot surf it".

The tube is a wave written by formulas (`src/wave/pool/PoolWave.ts`), not one the water's equations make. So its shape and its pace are ours to choose, and every ride on it repeats to the digit.

## 1. Today's tube, measured

- **In the page, on Big (1.8 m), five rides:** all stood, and fell after 3.8, 3.1, 2.7, 3.7 and 2.2 s. Within a second they are 3 to 5 m in front of the crest, on flat water.
- **The face is steep enough:** from the formulas, the steepest metre stands at 57, 51, 39, 29, 20 and 19 degrees at 0, 2, 4, 6, 10 and 18 m of crest ahead of the lip's release (Big).
- **The pace is not one pace.** Square to the crest, at the moment of the release: 4.9 m/s at x 15, 8.2 at x 5, 4.9 at x -5, 2.2 at x -20, 4.9 from x -40 on. The lip runs on one clock (`x/PEEL`), the crest's push and brake on another (`x/SHOAL_SPAN`).
- **It can be caught at a few moments only.** Seven hands on the bench, the surfer lying still until the crest is so many metres behind:

| paddles from | Big 1.8 m | held, middle | covered | Small 1.5 m | held, middle | covered |
|---|---|---|---|---|---|---|
| 32 m | 42 of 42 | 0.5 s | 0 | missed | | |
| 28 m | 42 of 42 | 0.8 s | 0 | 42 of 42 | 1.6 s | 30 |
| 25, 22, 19 m | missed | | | 42 of 42 each | 1.6, 2.5, 3.5 s | 42, 18, 24 |
| 16 m | 42 of 42 | 4.4 s | 12 | 42 of 42 | 2.9 s | 18 |
| 13 m | 42 of 42 | 4.5 s | 36 | 42 of 42 | 3.0 s | 6 |
| 10 m | 42 of 42 | 4.2 s | 36 | 42 of 42 | 3.0 s | 6 |

  All 210 rides on Big and all 294 on Small ended in a fall within 5.4 and 4.3 s. (A written wave repeats to the digit, so these are 35 and 49 different rides, each ridden on six waves.) Beside it the Canyon's Medium wave (seed 118), same seven hands: 28 rides, 14 % down within 5 s, 54 % up at 9 s, middle 9.7 s.

- **What the Canyon has and the tube has not: a foot.** Two to six seconds after standing up the Canyon's surfers run 3.5 to 7 m in front of the crest, on water that still slopes 8 to 12 degrees. On the tube the water is level from 4 m on.

## 2. The advisor's answer

[advice.md](advice.md), word for word. What was taken from it: one clock and one steady pace; a face like a solitary wave's far ahead of the lip and hollow with a long foot near it; 0.92 of the height on the shoulder.

A second answer, about the white pile behind the lip and the reef under the break, is in [advice-pile.md](advice-pile.md).

## 3. Trials on a copy of the written wave

The bench takes `src/wave/pool/PoolWave.ts` from a copy whose numbers come from outside; everything else is the game's own (the surfer, the board, the sign to stand up, the falling sheet). One wave, because every wave of the machine is the same; the surfer
lies still and begins to paddle when the crest is 34, 26 or 18 m behind; seven hands (straight on, straight on and crouched, straight on and low, a line, a snake along the face, and the two that surf by the wave). So 21 rides are 21 different rides.
"Down" and "up" are shares of those who stood; "covered" gives how many were covered at all, how many for a second or more, and the longest time.

**First finding: one steady pace alone is no cure.** With today's face (a smoothstep, 20 to 28 m long in the trials) under a crest at 5.6 or 6 m/s nobody lasted 5 s (35 rides, four shapes), and with the shortest one nobody was caught. They ran out in front, on level water, as on today's tube.

**Second finding: the long hollow face is what carries.** From here on the face is the advisor's: `share(d) = (1 + F) / (F + cosh k d)`, a solitary wave's far ahead of the lip, steep under the crest with a long foot near it.

| trial | the wave | rides | down by 5 s | up at 9 s | stood, middle / longest, s | covered: at all, for 1 s, longest |
|---|---|---|---|---|---|---|
| b1 | 6 m/s, 57° | 21 | 33 % | 10 % | 6.2 / 11.1 | 8, 2, 1.7 s |
| d1 | 6 m/s, 62° | 21 | 33 % | 14 % | 6.4 / 12.5 | 5, 0, 0.6 s |
| d2 | 6 m/s, 50° | 21 | 100 % | 0 % | 1.6 / 2.2 | 0, 0, 0.0 s |
| d3 | 6 m/s, 57°, drawn 0.38 | 0, none stood | | | | |
| d4 | 6 m/s, 57°, foot × 1.4 | 21 | 33 % | 10 % | 6.3 / 12.8 | 8, 2, 1.8 s |
| d5 | 5.6 m/s, 57° | 21 | 0 % | 0 % | 6.1 / 8.6 | 9, 0, 0.8 s |
| d6 | 6.4 m/s, 57° | 0, none stood | | | | |
| d7 | 6 m/s, 57°, shoulder × 1.2 | 14 | 100 % | 0 % | 1.8 / 2.0 | 0, 0, 0.0 s |
| d8 | 5.6 m/s, 57°, drawn 0.38 | 21 | 33 % | 5 % | 6.2 / 10.2 | 10, 1, 1.0 s |
| e1 | 5.6 m/s, 62° | 21 | 0 % | 10 % | 5.9 / 9.3 | 7, 1, 1.0 s |
| e2 | 5.6 m/s, 66° | 21 | 5 % | 19 % | 5.7 / 11.1 | 5, 1, 1.4 s |
| e3 | 6 m/s, 66° | 21 | 0 % | 33 % | 6.8 / 20.0 | 5, 1, 1.2 s |
| e4 | 5.9 m/s, 64°, 2 m | 21 | 0 % | 24 % | 6.5 / 12.9 | 7, 0, 0.9 s |
| e5 | 5.6 m/s, 62°, shoulder × 0.85 | 21 | 5 % | 24 % | 6.0 / 10.9 | 8, 1, 1.1 s |
| e6 | 5.6 m/s, 66°, foot × 1.4 | 21 | 5 % | 24 % | 5.7 / 11.3 | 7, 3, 1.3 s |
| f1 | 6 m/s, 70° | 21 | 0 % | 38 % | 7.2 / 20.0 | 3, 0, 0.9 s |
| f2 | 6 m/s, 66°, shoulder × 0.85 | 21 | 0 % | 29 % | 7.8 / 20.0 | 4, 2, 1.6 s |
| f3 | 6.2 m/s, 66°, 2 m | 21 | 0 % | 29 % | 7.0 / 20.0 | 5, 0, 0.4 s |
| f4 | 6 m/s, 66°, 2 m | 21 | 0 % | 24 % | 6.5 / 20.0 | 7, 2, 1.0 s |
| f5 | 5.8 m/s, 66°, shoulder × 0.85 | 21 | 0 % | 57 % | 10.2 / 12.7 | 8, 1, 1.2 s |
| f6 | 6 m/s, 66°, foot × 1.4 | 21 | 0 % | 33 % | 6.9 / 20.0 | 5, 1, 1.1 s |
| g1 | 6 m/s, 66°, shoulder × 0.85 | 6 | 0 % | 17 % | 7.4 / 20.0 | 0, 0, 0.0 s |
| g2 | 6 m/s, 60°, shoulder × 0.85 | 6 | 0 % | 33 % | 7.0 / 20.0 | 0, 0, 0.0 s |
| h1 | 6 m/s, 66°, shoulder × 0.85, lag 3 s | 7 | 71 % | 0 % | 4.2 / 8.0 | 1, 1, 1.1 s |
| h2 | 6 m/s, 62°, shoulder × 0.85, lag 3 s | 7 | 71 % | 0 % | 4.2 / 7.7 | 2, 1, 1.2 s |
| h3 | 6 m/s, 66°, shoulder × 0.85, lag 2.4 s | 7 | 71 % | 0 % | 3.5 / 5.4 | 1, 0, 0.2 s |
| i1 | 6 m/s, 66°, shoulder × 0.85, 52° from 22 to 62 m | 7 | 0 % | 71 % | 13.0 / 20.0 | 3, 3, 1.5 s |
| i2 | 6 m/s, 66°, shoulder × 0.85, lag 4.2 s, 50° from 18 to 50 m, 50° from 66 to 90 m | 7 | 0 % | 57 % | 9.3 / 18.0 | 3, 2, 1.1 s |
| j1 | 5.3 m/s, 66°, 1.5 m, shoulder × 0.85 | 21 | 52 % | 10 % | 5.0 / 9.2 | 4, 0, 0.6 s |
| j2 | 5.6 m/s, 66°, 1.5 m, shoulder × 0.85 | 21 | 33 % | 29 % | 5.7 / 11.6 | 5, 0, 0.9 s |
| j3 | 6.1 m/s, 66°, 2 m, shoulder × 0.85 | 21 | 0 % | 48 % | 8.5 / 20.0 | 6, 2, 3.4 s |
| j4 | 5.8 m/s, 66°, 2 m, shoulder × 0.85 | 21 | 0 % | 33 % | 7.3 / 13.0 | 8, 1, 1.3 s |
| k1 | 5.8 m/s, 66°, shoulder × 0.85, 52° from 22 to 62 m | 27 | 0 % | 59 % | 10.5 / 13.4 | 13, 3, 2.3 s |
| k2 | 5.8 m/s, 66°, shoulder × 0.85, 54° from 16 to 44 m, 54° from 66 to 94 m | 27 | 0 % | 59 % | 10.4 / 12.5 | 16, 4, 1.6 s |
| l1 | 5.8 m/s, 66°, shoulder × 0.85 | 28 | 0 % | 36 % | 7.0 / 14.9 | 9, 1, 1.4 s |
| l2 | 6 m/s, 66°, shoulder × 0.85 | 21 | 0 % | 33 % | 8.0 / 17.2 | 5, 4, 1.7 s |
| l3 | 5.6 m/s, 66°, shoulder × 0.85 | 28 | 0 % | 25 % | 6.2 / 12.8 | 7, 4, 2.8 s |

- **The pace:** 5.8 m/s square to the crest at 1.8 m. At 5.6 the surfer runs out in front late in the ride, at 6.0 fewer stay, at 6.4 nobody is caught.
- **The angle:** the wider the angle between the crest and the way the break runs (66 to 70 degrees), the slower the lip comes along the wave, 3.6 m/s along the pool. At 50 degrees everybody is run over in two seconds.
- **The shoulder a little shorter than the advisor's** (× 0.85, so a little steeper far ahead of the lip) is better; longer (× 1.2) nobody lasts.
- **Water drawn toward the wave** (the trough ahead flowing out to sea, as the advisor had it, "least sure") stops the catch: three of four trials caught nobody. The water ahead stands still.
- **A lip that starts nearer** (lag 3.0 and 2.4 s in place of 4.7) is the wrong way into the tube: 5 of 7 are down within 5 s.
- **A stretch where the break runs faster** (52 degrees from 22 to 62 m along the pool) brings the tube over the surfer without harming the ride. Those who were covered stood 1.7 m ahead of the crest on 32 to 43 degrees and were then struck by the lip.
- **1.5 m is the weaker wave** whatever its pace; 2.0 m carries as well as 1.8 m.

**Later trials, paddling from 30, 22, 14 and 10 m (28 rides each):** the slower break is the better one. At 71 degrees half were up at 9 s and five were covered for a second or more (longest 2.5 s), with or without the faster stretches; at 66 degrees with a stretch 36 per cent and two (1.7 s).

**What these numbers are not.** The best line was picked out of thirty, so it flatters; section 5 counts the built wave on places it has not seen. The falling sheet in the trials is still today's. And the metres of crest "ahead of the release" in the advisor's table were used as
seconds × 2.67 m/s (the break's pace along the crest as the crest itself sees it); measured along the crest at one moment the same face reaches 1.4 times as far. So what was ridden, and what is built, is his table stretched by 1.4.

## 4. The rules for the count, written before the built wave was ridden

- Places: paddling from 34, 30, 26, 22, 18 and 14 m, the surfer waiting at 0 and 6 m to either side: 18 places. The same seven hands. 126 different rides a size, on one wave, because all are the same.
- **1.8 m:** at most 10 per cent down within 5 s, at least 45 per cent up at 9 s, at least one ride in ten covered for a second or more.
- **2.0 m:** the same lines as 1.8 m (added at 03:19 UTC, before any count, because the owner's word of 11 November was one pool wave of 2 m; 21 rides at 2.0 m had been looked at for tuning).
- **1.5 m:** at most 35 and at least 25 per cent.
- The Canyon's Medium wave beside it: 14 and 54 per cent (28 rides, seed 118). That was with the page's switches of 1 January; it and today's tube are ridden again with the same list as the new one.
- Tuning used only the places at 0 m to the side. Those at 6 m to either side are reported apart.
- A missed line is missed.

## 5. The wave as built, behind `tubeRun=on` (`src/wave/pool/TubeRun.ts`)

With the page's switches of 2 January (`main` 474db559f) and the falling sheet of the new wave, from 34, 26 and 18 m, seven hands, 21 different rides each:

| | the wave | down by 5 s | up at 9 s | stood, middle / longest, s | covered: at all, for 1 s, longest |
|---|---|---|---|---|---|
| r1 | as built: 5.8 m/s, 66°, 52° from 22 to 62 m, 1.8 m | 0 % | 52 % | 10.0 / 12.7 | 10, 1, 1.0 s |
| r2 | 71°, 52° from 22 to 62 m | 0 % | 57 % | 12.0 / 16.2 | 7, 5, 1.7 s |
| **r3** | **71° all along** | **0 %** | **57 %** | **12.0 / 16.4** | **7, 5, 1.8 s** |
| r4 | as r1, a longer foot near the lip | 0 % | 48 % | 8.3 / 14.1 | 10, 2, 1.7 s |
| r5 | as r2, a longer foot near the lip | 0 % | 52 % | 13.0 / 16.7 | 9, 3, 1.6 s |
| r6 | as r2, 2.0 m | 0 % | 48 % | 8.9 / 18.4 | 4, 3, 1.2 s |
| r7 | as r1, 2.0 m | 0 % | 48 % | 8.8 / 16.9 | 6, 3, 1.7 s |
| **t3** | **r3, the reef under its own break, the wave's fall after the landing by advice-pile.md, the beach's end 20 m nearer the shore** | **0 %** | **57 %** | **12.1 / 16.5** | **6, 3, 1.8 s** |

21 rides can't tell 57 from 48 per cent. What they show is that none of these changes spoils the ride. Taken: **71° all along** (the slowest break, the simplest form) and the reef and fall of t3.

- **What ends a ride.** The surfer who does nothing runs straight to the beach at 7.5 m/s, out onto level water 8 m ahead of the crest, slows there, and the crest catches them from behind. Those who steer along the wave last 11 to 16 s, until the lip reaches them; it covers them for a moment and then hits them.
- **The moment after standing up is not this wave's.** The balance has 0.16 left one second after it, here and on the Canyon's Medium wave alike: it is the movement of standing up.

## 6. The foam: what was wrong, and three trials

Under `tubeRun=on` the pile behind the lip was dark water with torn streaks. Three causes, each shown by a trial in a throwaway copy:

1. **No feed.** The foam's second source (`TubePower`, `pulse`) is paid only while the written crest loses height, and the new pile was held at its full height for two seconds: nothing from 1.2 to 2.0 s after the landing, then 62 kW a metre at once. In lane -90 nothing at all.
2. **Laid at the wrong place.** The row of the foam goes back to the crest as the void fills (`power.back`). That is right for today's wave, whose front collapses, and wrong for a pile whose front stands 5 m ahead of its crest: the foam lay on top and the front stayed bare. With the row kept at the pile's toe the front is white from toe to crest.
3. **The old reef.** The pool's bar was laid for the old, faster break. The new tube broke beside it, over 3 to 5 m, and `TUBE_POWER.breaks` (the break ends when the wave is lower than 0.4 of the depth) ended a 1.8 m wave's break as soon as its lip had stopped pouring.
