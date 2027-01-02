# The Wave Pool's tube: why nobody can ride it, and what it needs

2 January 2027, on the M1. The owner, about 01:36 UTC: "I want you to work on the peeling wave, remove training that is old waves. We want the tubes only". On 1 January they had said of the pool: "I want the wave to be surfable and improved. Also to use the foam engine we have to make the wave more realistic. Right the pool wave doesnt have angle or pull so the surfer cannot surf it".

The tube is a wave written by formulas (`src/wave/pool/PoolWave.ts`), not one the water's equations make. So its shape and its pace are ours to choose, and every ride on it repeats to the digit.

## In short

Everything here stands behind one switch, `tubeRun=on`. Without it the game is as it was. It goes into the owner's game only at their word.

- **Today's tube throws its surfer.** Of 42 test surfers who stood up on the big one 38 were down within 5 seconds and none was up at 9 (section 7). Three causes: the lower part of the face is too short, the wave keeps changing its speed, and the break runs along it faster than a surfer.
- **The new one is a single wave, 2 m high,** whose crest goes 6.1 m/s, with a long hollow face, and breaks at 60 degrees, so that the break runs over the ground at 7.0 m/s (sections 8 and 9). Counted from 18 waiting places round the surfer's start, 126 rides each: with seven hands at the keyboard 6 % down within 5 s, 66 % up at 9 s, 13 % in the tube for a second or more; with a stick's steering 0, 69 and 10 %. All three lines, written before, are kept. (The break was chosen from places 6 m nearer to it, where the surfer waited at first: 9, 46 and 13 % with a stick, 10, 52 and 20 % at the keyboard.)
- **The foam** is the Canyon's engine, fitted to this wave: a tall white pile right behind the tube, a clear lip with a white edge, a veil over it (section 6).
- **The speed on the M1:** 30 real FPS on Medium and 60 on Low, without a slow second. The picture is cheaper than today's tube, a step of the sea is dearer (section 11).
- **A calm surfer rides it to the end:** steering and a crouch, nothing else, from the focus, 24 of 24 rides of 20 s, always in front of the tube. From 6 to 9 m nearer the break than that 14 of 48 rides were in the tube for a second or more, the longest 4.8 s, and 6 came out in front of it again (section 10). None of the seven hands of the count ever did.
- **A ride begins with 8.1 s to the first wave,** not 2.9 as before: of seven surfers who paddle each in their own way four missed the first wave and were washed off by a later one; now all seven stand up on it. **And it begins 6 m further along the wave than the focus,** where the first turn need not be right to a tenth of a second (section 10).
- **Two independent readings** called it "not sound", with nine points each. All are mended but for two small things: the tube's state is lost when a sea is saved and loaded, and at half steps the cover is 9 cm off (section 8).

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

## 7. The count of the first form, 1.8 m and 71 degrees

Same switches on both sides (the 112 of the owner's game of 2 January, 03:26 UTC; the new tube with `tubeRun=on` beside them), the same seven hands, the same 18 places, one wave a place. The shares are of the surfers who stood.

| | places caught | rides, stood | down within 5 s | up at 9 s | middle, longest | covered at all | covered 1 s or more, longest |
|---|---|---|---|---|---|---|---|
| today's tube, 1.8 m | 7 of 18 | 49, 42 | 38 = 90 % | 0 | 1.5, 6.2 s | 6 | 0, 0.8 s |
| today's tube, 1.5 m | 11 of 18 | 77, 77 | 65 = 84 % | 0 | 2.5, 7.2 s | 30 | 3 = 4 %, 1.6 s |
| **new, 1.8 m** | **18 of 18** | 126, 126 | **9 = 7 %** | **62 = 49 %** | 8.9, 19.1 s | 36 | **16 = 13 %**, 2.1 s |
| of these, places never used for tuning | 12 of 12 | 84, 84 | 9 = 11 % | 38 = 45 % | 8.6, 19.1 s | 26 | 10 = 12 %, 1.8 s |
| new, 2.0 m, the same wave made higher | 18 of 18 | 126, 126 | 1 = 1 % | 73 = 58 % | 9.9, 20.0 s | 22 | 2 = 2 %, 1.7 s |

The new tube at 1.8 m kept all three lines of section 4. At 2.0 m one was missed: the surfers run away from the tube. A wave of 2 m carries them along at 3.5 m/s and more, and a break at 71 degrees follows at 3.2. So the higher wave needs a faster break, or a lip that starts nearer.

**Beside it the Canyon's Medium** (seed 118, the waves of `main` 2960e966e, the same switches and hands, 110 s of sea, 3 of its 8 waves gave a take-off): 21 rides, none down within 5 s, 62 % up at 9 s, middle 11.0 s, never covered.

**Two ways of steering.** Two of the seven hands (`line-l2`, `snake-l2`) hold a course. On the bench they reckoned it from the straight way to the beach, and this crest stands 10 degrees off that. A surfer's eye takes the crest itself. With `CREST=1` the bench does the same. From here on both are ridden, and what is chosen has to hold in both.

## 8. The mended water

**An independent reading** (Codex, xhigh, [reading-wave.md](reading-wave.md)) called the first form "not sound" and made nine points. Eight are mended, each with a test that failed before. What a surfer feels of them: the lip strikes with its water's own speed (10.39 m/s ashore and 3.56 down in place of 5.89 and 0.09), and the flow follows the changing shape (on my own grid of places the flow that was missing ahead of the crest went from 0.351 m/s rms to 0.000). Left: the tube's state is lost when a sea is saved and loaded (the old tube's too), and the cover is 9 cm off at half steps.

**The true pull made the wave hard to catch.** At 2.0 m it was caught from one of three distances with each of three breaks: the old water had pushed every paddler ashore with 0.2 to 0.3 m/s that did not belong there. I asked the physics advisor ([advice-surface.md](advice-surface.md), its table in `over.json` and `over-back.json`). Two things were wrong with the wave, not with the paddler:

1. *The water in front of the crest was drawn 0.5 m low and stood still.* A trough that runs with the wave needs water that runs seaward, about 2 m/s here. With that honest water nobody catches the wave (0 of 6 distances). So the trough lies behind the crest alone; the water in front is level and still, as in front of a solitary wave.
2. *The surfer was given the mean speed of the column.* The surface of a wave near breaking runs faster than that near its crest and a little slower at its foot. The advisor worked it out from this wave's own shape and motion (potential flow under the given surface). At the crest it is 0.8 to 1.0 m/s more from six to two seconds before the lip lets go and 1.5 to 1.8 m/s more in the last half second; at a tenth of the height 0.2 to 0.4 less. A steady wave's own law, which I had tried first, says too much.

| the water, at 60 degrees, 2.0 m, `CREST=1`, 42 rides from six distances | lip's start | caught | down by 5 s | up at 9 s | covered, 1 s or more |
|---|---|---|---|---|---|
| trough on both sides, its water running | 4.7 s | 0 of 6 | | | |
| trough behind the crest, ending within 5.5 m | 4.7 s | 5 of 6 | 0 of 35 | 18 | 12, 1 |
| the same, ending within 16.7 m | 4.7 s | 5 of 6 | 1 of 35 | 23 | 14, 3 |
| the same, the seam and the gauge mended (below) | 4.7 s | 6 of 6 | 0 of 42 | 28 | 17, 2 |

The trough must rise again gently: ending within 5.5 m it made a small second wave of 0.43 m, 16 m ahead of the next crest.

**Small steps of written water throw boards. Twice.** The board's samples take the rate of rise from two moments 0.02 ms apart, and the slope along the crest from two places 0.02 mm to either side.
- *In time, at the border between two waves:* the coming wave's foot still stood 1 to 3 mm high where the other's water ends. A point of the board right on that border read 142 m/s, and four paddlers were thrown off on still water, 15 m ahead of the crest. The foot is nothing there now.
- *Along the crest, at the two ends of the part that breaks whole:* in the last 20 ms before the release the last lane stood up to 0.09 mm off its neighbour, which read as a slope of 5 in place of 0.17. The reading had named it, and I had called it negligible. Every lane's clock is now eased to rest in the same way: none of 795,600 places and moments steps.

**The gauge read a false face.** `WaveFrameGauge` looks for the lowest water up to 40 m ahead of a crest. With the trough behind the crest that is the trough of the wave ahead: it read 2.24 to 2.47 m for a face of 1.85 m, and put a board on still water 16 to 25 % up it. The score, the reading of the turns and the stand-up window use it. Now the water says how far ahead a wave's own water reaches (`troughReach`, 15.5 m); every other wave keeps its 40 m.

**The water ran out to sea behind the broken wave.** The trough's depth was one number that followed the crest's height at once over its whole 45 m, so when the broken wave lost height the trough had to fill in half a second: 6.9 to 8.1 m/s seaward, 8 to 13 m behind the crest, one second after the landing. The builder of the new shape noticed it. Now the water the wave loses stays where it was lost, close behind the crest, and goes on into the long trough over 8 s. At most 3.6 m/s is left on the open part (up to 5.7 where the wave dies on the beach, which is about what the trough needs to travel over 1.8 m of water). Ahead of the crest nothing changed by it.

**Why a surfer who goes straight ashore is caught again.** They drop in at 7.2 m/s and reach 8.3, run 5 to 8 m ahead of a crest that goes 6.1, lose their speed on the flat water (2.5 to 4 m/s), and the wave runs over them after 5 to 7 s. That is what a straight ride on a real wave does. Who goes along the wave stays.

**The reef** was ridden at two depths, 1.78 m of water under the break and 1.41 m (60 degrees, the lip's start at 4.7 and 3.4 s, 42 rides each). The rule was written before: more rides up at 9 s. 35 of 84 against 32: it stays as built.

**The second reading** (Codex, xhigh, of 400e614e8, [reading-wave-2.md](reading-wave-2.md)) said "not sound" once more, again with nine points. All nine are mended; what could be tested has a test that failed before.

1. *The draining lip still struck with the wrong speed.* Once it has stopped pouring, its rows were stretched back to the crest, so one row was not the same water from one moment to the next: water that was followed at 22 m/s struck with 10. Now a row is the water that left the crest at one moment, and strikes with 10.3 where that water goes 10.3. What is drawn behind the last of it weighs nothing and strikes nobody. (In the last tenth of a second, when three rows are left, the two can still differ by about 1 m/s.)
2. *A board's push could turn the water round under it at once,* by up to 4.1 m/s, because it was multiplied by the roller's factor. It is not any more.
3. *The sheet's water left the crest and came back at a line,* a step of 0.48 m/s between two places a millimetre apart. It now goes and comes over 0.58 m, the sheet's own width at its root. The largest step of the flow across the wave is 0.005 m/s (7.3 million places; before 0.481). The crest's curvature still changes at a line: height and slope do not, and no force in the pool uses the curvature.
4. *Without the switch the Wave Pool's page was not today's* (its sizes, the help on Practice). It is: 240 questions to the menu's code are answered as `main` answers them.
5. *The light read another wave between the lanes,* up to 23.6 cm off. It reads its sections every 20 cm where the wave breaks now: 2.8 cm at the most.
6. *The camera kept its distance from the sea's coarse picture,* not from the crest: 0.52 m where 0.8 was meant.
7. *The foam felt a shape that stood still:* 0.12 m/s of rise where the water rose 2.76. It reads 2.759 now.
8. *Two stores depended on who asked first.* Nothing in the game asked in that order.
9. *Two tests would have let a wrong table pass.* They hold the advisor's own numbers now.

## 9. The break of the 2 m wave

Two numbers are left to choose: the angle of the break, and how long after the crest's passage the lip lets go at the focus (`lag`, the wave's own time at 1.8 m; it grows with the root of the height, so 4.2 is 4.43 s on the clock at 2.0 m). The nearer the lip, the sooner the tube and the shorter the ride.

**The rule, written before the rides** (the angle at 04:27 UTC, the lip's start at 04:45, the line about catching at 06:32, the finer row at 07:31): on the six places at 0 m to the side, with both ways of steering added, caught from at least five of six distances, at most 10 % down by 5 s, at least 45 % up at 9 s; of the pairs that keep this, the one with the most rides covered for 1 s or more; a tie goes to the slower break. Then all 18 places are counted once by the lines of section 4.

84 rides a pair (the five hands that hold no course ride the same both ways, so 54 of the 84 are different rides). Everybody was caught, from all six distances, with every pair.

| break | lip's start | caught | down by 5 s | up at 9 s | middle, longest | covered at all | 1 s or more, longest | keeps both lines |
|---|---|---|---|---|---|---|---|---|
| 65 | 4.7 s | 6 of 6 | 0 = 0 % | 60 = 71 % | 10.2, 20.0 s | 26 | 6 = 7 %, 2.1 s | yes |
| 65 | 4.0 s | 6 of 6 | 2 = 2 % | 38 = 45 % | 8.8, 20.0 s | 43 | 9 = 11 %, 1.8 s | yes |
| 65 | 3.4 s | 6 of 6 | 18 = 21 % | 25 = 30 % | 7.9, 20.0 s | 37 | 12 = 14 %, 2.6 s | no |
| 60 | 4.7 s | 6 of 6 | 0 = 0 % | 62 = 74 % | 10.0, 20.0 s | 45 | 8 = 10 %, 1.8 s | yes |
| 60 | 4.5 s | 6 of 6 | 2 = 2 % | 48 = 57 % | 9.7, 20.0 s | 38 | 9 = 11 %, 1.7 s | yes |
| **60** | **4.35 s** | 6 of 6 | 0 = 0 % | 40 = 48 % | 8.6, 20.0 s | 49 | 10 = 12 %, 2.5 s | **yes, second: built** |
| 60 | 4.2 s | 6 of 6 | 2 = 2 % | 41 = 49 % | 8.7, 20.0 s | 48 | 14 = 17 %, 2.6 s | yes, first |
| 60 | 4.0 s | 6 of 6 | 6 = 7 % | 34 = 40 % | 8.4, 20.0 s | 59 | 18 = 21 %, 2.4 s | no |
| 60 | 3.4 s | 6 of 6 | 18 = 21 % | 19 = 23 % | 7.5, 16.8 s | 60 | 12 = 14 %, 2.4 s | no |
| 55 | 4.7 s | 6 of 6 | 0 = 0 % | 50 = 60 % | 9.6, 20.0 s | 66 | 9 = 11 %, 1.9 s | yes |
| 55 | 4.5 s | 6 of 6 | 0 = 0 % | 39 = 46 % | 8.9, 18.6 s | 68 | 9 = 11 %, 1.8 s | yes |
| 55 | 4.35 s | 6 of 6 | 2 = 2 % | 35 = 42 % | 8.3, 18.0 s | 63 | 12 = 14 %, 1.6 s | no |
| 55 | 4.2 s | 6 of 6 | 6 = 7 % | 37 = 44 % | 8.2, 15.4 s | 66 | 16 = 19 %, 1.8 s | no |
| 55 | 4.0 s | 6 of 6 | 6 = 7 % | 29 = 35 % | 8.3, 13.1 s | 65 | 28 = 33 %, 2.0 s | no |
| 55 | 3.4 s | 6 of 6 | 18 = 21 % | 10 = 12 % | 6.7, 11.7 s | 58 | 16 = 19 %, 1.8 s | no |

**First by the rule: 60 degrees, 4.2 s. It missed a line.** On all 18 places, 126 rides, all stood: 17 down within 5 s = 13 %, where 10 % was the most; 59 up at 9 s = 47 %; 21 covered for 1 s or more = 17 %, longest 2.6 s. Of the 17, 16 fell from the places 6 m nearer the break.

**The second draw: 60 degrees, 4.35 s, and it is what is built.** The rule for it was written at 08:01 UTC, before its rides: the next pair in the same ranking, on the same 18 places; taken if it keeps all three lines, otherwise 4.2 s stays with its missed line; no third draw. 126 rides, all stood: **10 down within 5 s = 8 %, 58 up at 9 s = 46 %, 17 covered for 1 s or more = 13 %**, longest 2.5 s. All three lines are kept. On the 84 rides from places never used for tuning: 12, 45 and 13 %.

| waiting place | lip behind them as they stand | down by 5 s | up at 9 s | covered, 1 s or more |
|---|---|---|---|---|
| 6 m nearer the break | 15.3 to 18.1 m | 10 of 42 | 4 | 4 |
| the start of the game | 19.0 to 22.0 m | 0 of 42 | 20 | 6 |
| 6 m further along the wave | 23.8 to 26.8 m | 0 of 42 | 34 | 7 |

- At 60 degrees the lip runs along the crest at 4.6 m/s, so 6 m to the side are 1.3 s of start. Nine of the ten who fall early from the near places go straight to the beach and do nothing to get away from the lip.
- The other way of steering, reported beside it as the rule wants: the two hands that hold a course by the crest itself, 36 rides, none down by 5 s, 75 % up at 9 s, 5 covered for 1 s or more. All seven hands with these two in place of the first two: 8, 45 and 9.5 % (12 of 126), so in this way the third line is missed by one ride.
- The break runs over the ground at 7.0 m/s; the owner had asked for 7 to 8 m/s on 11 November, after riding beside the clip from Surf Abu Dhabi. At 55 degrees and 4.0 s more than twice as many rides get a second in the tube, but only 35 per cent are up at 9 s: a wave for who wants the tube at once.

**Counted again after the second reading's repairs.** The rule was written at 10:17 UTC, before the repaired water was ridden: the same wave, the same 18 places and seven hands, the same three lines; a missed line would have sent the repairs back one by one. 126 rides, all stood: **11 down within 5 s = 9 %, 58 up at 9 s = 46 %, 17 covered for 1 s or more = 13 %**, longest 2.4 s. All three lines are kept. On the 84 rides from places never used for tuning: 13, 45 and 13 %.

**A second wave with more tube in it, tried and dropped.** At 55 degrees and 4.0 s the lip comes along the wave at 5.4 m/s in place of 4.6, and on the water before the last repairs, from the focus, 28 of 84 rides with a stick's steering had been in the tube for a second or more. The rule for showing it to the owner beside the first (12:43 UTC, before its rides): from the surfer's new start (section 10), on the repaired water, at most 8 of 84 down within 5 s and at least 30 in the tube for a second, twice today's 15. Stopped after the first 21 (the seven hands at the keys, the three farther distances): none down, 10 up at 9 s, 3 in the tube for a second, where the chosen wave has 1, 15 and 6 from the same places.

## 10. What a ride on it is like

**Places.** Until 12:35 UTC on 2 January the surfer waited at the focus itself (x 84.4, z −213.5), and "the game's start" in the rides below is that place. Since then they wait 6 m further along the wave (x 78.4); why is told under "The start is 6 m further along the wave".

**The seven hands of the count swing, and nobody of them came out of the tube again:** in all the rides of section 9 not one surfer over whom the lip had let go stood in front of it again. So I looked for the cause in the wave first, and then in the hand.

**The wave drives a surfer in the tube.** Gravity along the board's way through the water, for one who keeps the lip's pace, in g, 0.1 to 0.7 s after the release:

| in front of the crest, m | 0.5 | 0.8 | 1.1 | 1.4 | 1.7 | 2.0 | 2.3 | 2.6 | 3.0 |
|---|---|---|---|---|---|---|---|---|---|
| slope of the water, degrees | 54 | 51 | 43 | 33 | 24 | 17 | 13 | 9 | 7 |
| what it drives with, g | 0.25 | 0.39 | 0.46 | 0.42 | 0.34 | 0.25 | 0.19 | 0.14 | 0.10 |

A board in this trim loses about 0.2 g. So from half a metre to two metres in front of the crest there is more than it needs, and lower than that it slows. From about 2.2 s after the release the tube is closed there and drives nobody.

**Set down standing in the tube,** the lip 1 m past them, 1.7 to 2.0 m in front of the crest: with the lip's own pace along the wave or 1 m/s more, and a course kept at 48 to 62 degrees off the straight way to the beach, 9 of 9 came out in front, and 6 of the 9 were still up when the run ended after 10 s. With 1 m/s less than the lip none of 4 came out.
(Set down 2 m behind the lip and that high on the face they fell in the first moment: that says nothing.)

**What was wrong with the hand.** It kept its distance from the crest by steering to the beach whenever it slowed down. That is right on the open face. But as the lip arrives it gives away the pace along the wave, and the tube closes on them. So a calmer hand was written (`hold…` in `scripts/pool-wave.ts`): steering and a crouch, nothing else. It keeps its place, 2.2 or 3 m in front of the crest while the lip is far and 1.7 m when it comes, and never steers less than 25 or 35 degrees along the wave while the lip is less than 6 m behind.

**Counted from 30 waiting places** (34 to 14 m before the crest; at the game's start and 6, 9, 12 and 15 m nearer the break; `CREST=1`, four such hands, 20 s at the most). 48 rides from 8 of these places were looked at while the hand was made; the 80 rides from the 20 others stand in brackets:

| waiting place | rides | down by 5 s | up at 9 s | middle | the lip went over them | covered 1 s or more, longest | came out in front again |
|---|---|---|---|---|---|---|---|
| the start of the game | 24 (16) | 0 (0) | 24 (16) | 20.0 s | 0 (0) | 0 (0) | |
| 6 m nearer the break | 24 (16) | 0 (0) | 24 (16) | 20.0 s | 8 (5) | 7 (4), 4.4 s | 2 (1) |
| 9 m nearer | 24 (16) | 2 (0) | 18 (14) | 18.3 s | 11 (9) | 7 (7), 4.8 s | 4 (4) |
| 12 m nearer | 24 (16) | 12 (8) | 7 (3) | 5.3 s | 9 (5) | 2 (0), 3.4 s | 3 (1) |
| 15 m nearer | 24 (16) | 14 (10) | 4 (4) | 4.4 s | 17 (12) | 5 (2), 2.5 s | 3 (2) |

- **From the game's start all 24 ride it to the end of the test.** They stay in front of the tube: they go 6.0 m/s along the wave (5.4 to 7.2 for eight tenths of the time), the lip 4.6.
- **Who wants the tube waits 6 to 9 m nearer the break.** From there 48 rides: 2 down within 5 s, 14 in the tube for a second or more, 12 of them for two or more, the longest 4.8 s; 6 came out in front again. One rode 9 s on the face, 4.2 s in the tube, came out and was still up after 20 s.
- **Who comes out** (three of them read row by row) is crouched, 1.2 to 3.1 m in front of the crest, a tenth to four tenths of the way up the face, on a course of 37 to 75 degrees, and gains speed in there: along the wave from 3.7, 3.2 and 2.8 m/s to 6.3, 6.6 and 6.3. One came out at 9.5 m/s over the ground.
- **The same hands on today's tube** (Big, 1.8 m), from the same 30 places: caught from 3, all 8 who stood up were down within 5 s, at most 0.2 s covered.

Stretches where the break runs slower and faster in turns (12 and 18 m long, 48 or 50 and 68 to 72 degrees) were tried as a way out as well, 24 rides each: nobody came out because of them, and fewer stayed up.

**With a keyboard.** All rides above have a stick's steering. The game's keys are another thing: a steering key grows over 0.2 s to three quarters of the stick, and held on from 0.7 to 1.3 s to all of it (`keyTurn`); the nose goes on turning for a while after it is let go. The first ten rides in the real page with real key events, the calm hand's steering typed on keys, were all down after 2.9 to 4.2 s. So the bench learnt the game's own keyboard (`#press`, `#hold`, `#tap` in `scripts/pool-wave.ts`).

- **One single press of the key along the wave, then nothing, crouched,** the nose held straight while paddling (on the repaired water; 5 rides each from the focus, 6 each from 6 m further along; middle of the rides, s):

| held for, s | 0.2 | 0.4 | 0.6 | 0.8 | **1.0** | 1.2 | 1.4 |
|---|---|---|---|---|---|---|---|
| from the focus | 5.4 | 5.1 | 5.2 | 6.0 | **10.1** | 3.9 (all down by 5 s) | 3.5 (all) |
| from 6 m further along, the start since | 5.7 | 5.7 | 5.9 | 7.5 | **10.5** | 5.3 (none) | 4.5 (all) |

  About one second and then let go is what the wave wants. Shorter, they run out onto the flat water in front; longer, they carve up over the crest. (Before the repairs, from the focus with the nose free: 5.7, 5.8, 6.3, 9.7, 7.8, 5.2 and 4.2 s for 0.4 to 1.7 s. From 6 m nearer the break it was the same: best at 1.0 s.)

  **What counts is how far the nose swings, not the time.** The same single press from the start since, upright, in the Low stance and crouched, 6 rides each. First the widest angle of the nose off the beach in the first 3 s (middle of the six; they lie within 8 degrees of each other), then the ride:

| held for, s | 0.8 | 1.0 | 1.2 | 1.4 |
|---|---|---|---|---|
| upright | 43 deg, 6.3 s | 53 deg, 8.3 s | **61 deg, 10.6 s** | 77 deg, 5.2 s |
| Low | 40 deg, 5.8 s | 49 deg, 9.0 s | **61 deg, 10.1 s** | 73 deg, 5.9 s |
| crouched | 48 deg, 7.5 s | **61 deg, 10.5 s** | 79 deg, 5.3 s | 111 deg, 4.5 s |

  Whatever the stance, a nose that swings to about 60 degrees rides 10 to 11 s; under 50 they run out in front, over 70 they go over the back. Crouched the same key turns the board faster, so the good press is shorter.
- **The count with seven keyboard hands** (three that press once and then give short taps, four that steer as a person does: a look every 0.2 s, 0.2 s late, whole presses), the same 18 places (the first three rows of the table), `CREST=1`, on the repaired water: 126 rides, all stood, **13 down within 5 s = 10 %, 65 up at 9 s = 52 %, 25 covered for 1 s or more = 20 %**, middle 9.1 s, longest in the tube 2.6 s. So at the keys the wave keeps the three lines too. (Before the repairs: 13, 65 and 24 rides.)

| waiting place | rides | down by 5 s | up at 9 s | middle | covered, 1 s or more |
|---|---|---|---|---|---|
| 6 m nearer the break | 42 | 9 | 11 | 7.5 s | 13 |
| the focus | 42 | 0 | 26 | 9.4 s | 4 |
| 6 m further along the wave, the start since | 42 | 4 | 28 | 11.0 s | 8 |
| 12 m further along | 42 | 4 | 29 | 11.8 s | 4 |

- **Turning later does not bring the tube.** From the game's start the lip lets go 15 to 18 m behind a surfer who has just stood up (3.2 to 3.8 s at its 4.6 m/s), so somebody could think of riding straight for a while and letting it come. One press of 0.6, 1.0 or 1.4 s, begun 0, 0.4, 0.8, 1.2, 1.6 or 2.0 s after standing up, crouched, 6 rides each, 108 in all: none was in the tube for a second. Begun at once, 1.0 s of the key is up at 9 s in 5 of 6 rides; begun 0.4 s later in 3 of 6; from 0.8 s on in none of 72, middle 4.0 to 5.8 s: they run out onto the flat water in front, lose their speed, and the wave runs over them.
- **It is the game's turn, not this wave's.** The Canyon beside it (Medium, seed 118, 3 rides each): a line held 16.2 s with a stick is held 6.0 with keys; of the single presses 1.2 s rides longest (13.2 s) and 1.7 s gives 7.9.
- **In the real page with real keys** rides are a little shorter than on the bench: nine rides from 6 m nearer the break with three of these hands 4.1 to 12.9 s, middle 6.9, where the bench gives 9.7, 8.8 and 8.5 for the same hands. The nose swings further there, to 86 or 88 degrees in place of 70. Why is not settled: in the page a reaction comes a picture or two later, and the wave before has pushed the surfer in and turned the board.
- **In the real page with a stick's steering** nothing is lost: nine rides from 11 m nearer the break all lasted the whole 25 s, in front of the tube. From 12.5 m nearer, ten rides: five lasted the whole 25 s in front of it, three were in the tube for 2.1, 2.4 and 4.0 s. Two of these came out in front of the lip again, at 8 to 9 m/s, and lost the wave within about a second: the hand turned them too far along, up over the crest (the nose at 115 degrees). (These rides are from before the second reading's repairs.)
- **How a ride in the tube ends.** Of the keyboard count's rides 26 have a stretch of a second or more in the tube; 23 of them ended there. Of the 18 such rides of the stick count 14 ended in the tube and 4 within a second after it. They meet the lip with the nose toward the beach (0 to 50 degrees in place of about 70), at 4 to 6 m/s, so the place where it lets go runs from 2 m to 6 or 8 m past them in 1 to 2 s and the closing wave takes them. Only somebody who goes along the wave as fast as the lip (4.6 m/s) stays in.
- **The start of a ride, as a player lives it.** All counts above set a surfer down fresh in front of one wave. Nobody had asked what happens to somebody who presses "Paddle out" and paddles when they like. `PLAY` in `scripts/pool-wave.ts` asks it: seven surfers set down where the game does it, when it does it; four paddle without a stop from 0.5, 2, 4 or 6 s on, three begin when a crest is less than 30, 20 or 12 m behind them; each with three hands (two at the keys, one with a stick).
  With the sea begun at two periods, as everywhere in the game, the first wave is upon the surfer 2.9 s after the ride begins. Only three of the seven caught it. The other four never stood up: the wave went by, they were pushed in, and the next one or the one after washed them off the board, 48 to 55 m in from the start.
  **So this tube's sea begins at 1.5 periods (15 s), and the first wave comes after 7.9 s, 8.1 from the new start** (`spinUpPeriods` in `surfZoneConfigFor`). Then all seven caught the first wave. The five who were lying ready rode 5.8 to 20 s and more; the two who began to paddle only when it was near stood up 9 m in front of the lip and were down after 4.1 to 4.3 s.
  In the real page with real keys, Space held from 1, 2 or 4 s on, Enter 0.3 s after the sign, then crouched and A for one second: 9 of 9 stood up on the first wave and rode 9.7 to 11.8 s (seven paddled from 1 s on, and those rides are almost alike). Today's tube, as the menu opens it, with the same player paddling from 0.5, 1, 2 and 4 s on: none of 4 stood up; three were washed off the board, one had no wave in 42 s. (At R the page begins this pool's sea anew, so every ride starts like the first.)
- **How deep the place to catch it is.** Three hands from places nearer the beach and further out than the start, paddling from 30 m before the crest: caught from every one of the twelve places between 36 m further out and 24 m nearer (three hands each, nobody down within 5 s, 5.2 to 20 s and more); 30 and 36 m nearer they are thrown off the board. A wave that goes by pushes somebody who lies still about 10 m in, so they can still take the next; who paddles on between two waves is too near the beach when it comes.
- **The start is 6 m further along the wave.** First I looked on the wrong side: 3 m nearer the break, where the tube is. The rule, written at 11:28 UTC before its rides, asked for the three lines and for half as many rides in the tube again; with a stick only 36 % were up at 9 s. Then I saw that the count itself spoke for the other side. The rule for that, written at 12:15 UTC, before the rides from 12 m and the single presses: with the keys AND with the sticks a start further along keeps the three lines, has no fewer rides in the tube than the focus, and more up at 9 s; and no single press from 0.6 to 1.2 s rides shorter than from the focus. 42 rides each, down by 5 s / up at 9 s / covered for 1 s or more:

| start | keys | sticks | |
|---|---|---|---|
| 3 m nearer the break | 0 / 22 / 6 | 1 / 15 / 7 | too few up with a stick |
| the focus, until then | 0 / 26 / 4 | 0 / 20 / 6 | |
| **6 m further along** | 4 / 28 / 8 | 0 / 34 / 7 | **keeps all of it, taken** |
| 12 m further along | 4 / 29 / 4 | 0 / 33 / 0 | nobody in the tube with a stick |

  What differs there: the lip has 1.3 s more to go until it reaches the surfer (6 m at 4.6 m/s), and by the wave's own table the face is still wider, so less steep, at the first turn. Which of the two forgives the longer press has not been taken apart. `startAlong=<m>` in the address moves the start, to compare.
  **In the real page with real keys** (Space held, Enter 0.3 or 0.4 s after the sign, crouched, A once, then nothing; each number a ride, in s):

| A held for, s | 0.5 | 0.7 | 0.85 | 1.0 | 1.15 | 1.3 | 1.6 |
|---|---|---|---|---|---|---|---|
| from the focus | 5.4, 5.3 | 5.8, 5.5 | | 9.7 to 11.8 (11 rides) | | 5.2, 4.4 | 4.3, 3.7 |
| **from the new start** | | 6.6, 6.5 | 11.1, 11.0, 11.7, 7.0 | 11.4, 12.9, 13.0, 12.0, 11.6, 11.1 | 11.5, 12.4 | 11.8, 11.7, 13.7, 11.7 | |
| from 12 m further along | | 6.7, 7.0 | | 12.8, 13.1 | | 12.1, 16.4 | |

  From the new start everything between 0.85 and 1.3 s of the key rides 11 to 14 s, but for one ride of 7 s in sixteen. The page is kinder to the longer press than the bench (1.2 s there 5.3 s); why is not settled.
- **Further along the shore** (sticks, from 26 m, 7 rides a place): 12 and 20 m further along the wave than the start nobody is down within 5 s and 12 are up at 9 s, middle 13.0 s, two in the tube for a second or more. The other way, where the break begins: from 20 m all 7 are down within 5 s, the tube is upon them at once; from 45 m none is, and 6 of 7 are up at 9 s, but nobody was ever in the tube.

## 11. The price of a picture

Held at second 21 of a ride, big, Medium, on the M1, in milliseconds a picture at three sizes:

| | 1440 x 810 | 1018 x 573 | 96 x 54 |
|---|---|---|---|
| today's tube | 34.8 | 29.5 | 20.7 |
| the new one before the cure | 39.1 | 33.7 | 22.1 |
| **the new one now** | **29.4** | **24.6** | **17.0** |

Once more with all repairs, three rounds in turns on a warmer machine (so all are dearer than above): today's tube 37.6, 32.0 and 21.9 ms; the new one before its light read a texture 31.9, 26.3 and 18.9; **as it is now 31.7, 26.4 and 18.7**.

What helped, in the new tube's own water only:
1. Its triangles are put in order by strips four squares wide (`TILE_STRIP` in `waterTiles.ts`). The card keeps the last few corners it worked out; along a whole row of a tile each was forgotten before the next row asked for it, and worked out twice. About 5 ms.
2. The rows of tiles nearest to the camera are drawn first, so that the water behind the wave is not coloured and then covered. About 4 ms.
3. The lumps of the pile are not worked out in the light, where nobody can see them, and corners more than 2 to 3 m outside the picture are left dark. 1 to 2 ms.

**Real FPS in the page, with the cheaper step and all repairs** (e432b6816, M1, nothing else running, whole rides with a surfer from the first picture after "Paddle out"; pictures a second times the speed of the game):

| | rides | real FPS | lowest second | slow seconds | the page's work a picture | a step of the sea while somebody stands, middle (95 of 100 under) |
|---|---|---|---|---|---|---|
| **the new tube, Medium at 30** | 3 of 100 s | 30.1, 30.1, 30.1 | 30 | 0 of 300 | 15.8 to 16.0 ms | 10.6 to 10.7 (11.4 to 11.5) ms |
| the same before (0011610e9) | 3 of 100 s | 30.1, 30.1, 30.0 | 30 | 0 of 300 | 16.4 to 16.5 ms | 12.5 to 12.6 (13.6 to 14.2) ms |
| today's tube, Medium at 30 | 3 of 100 s | 30.0, 30.0, 30.0 | 30 | 0 of 297 | 11.7 to 12.0 ms | nobody stood; over the whole ride 6.7 to 6.8 (7.3) ms |
| **the new tube, Low at 60** | 2 of 60 s | 60.0, 60.0 | 60 | 0 of 120 | 2.9 ms | 11.6 (12.3 to 12.5) ms |
| the same before | 2 of 60 s | 60.0, 60.0 | 60 | 0 of 120 | 2.8 ms | 13.6 (14.2) ms |
| today's tube, Low at 60 | 3 of 60 s | 60.0, 60.0, 60.0 | 59 | 0 of 180 | 2.6 ms | nobody stood; over the whole ride 7.3 to 7.4 (7.9) ms |

The picture kept its full width in all sixteen. A step has 16.7 ms: on Low 5 are left now, 3 were before. Today's big tube can't be caught from the game's start, so its rides have no standing surfer.

**A step of the sea is dearer.** At Low the first form took 13.3 of its 16.7 ms, so a slower computer would have played in slow motion sooner than with today's tube. Worked out outside the page (1,200 steps, no surfer's input, the smallest of three series), ms:

| | a step | writing the drawn water, once a picture |
|---|---|---|
| the new tube, as it was first | 6.96 | 5.17 |
| **the new tube now** | **6.22** | **3.09** |
| today's tube | 5.13 | 2.88 |

What helped: before the release a place is no longer asked for its throw (each surfer's sample worked out the sheet's flight in five new lanes); the drawn water asks whose wave it is only at the border between two waves, and for its white only where there is any; the curves keep their coefficients. Not one digit changed: the fingerprint of 1,200 steps (water, flow, white, the picture's fields, board and surfer) is the same, and so are nine rides in and around the tube in all their numbers.

## 12. What is left

- The tube's state is lost when a sea is saved and loaded. Online rooms and Surf School therefore keep the old Training wave, out of the Wave Pool's page.
- **A hand in the face (the player's E) is no brake, and it throws who holds a line.** It turns the nose into the face. Ridden on the built wave from three places (26, 34 and 18 m before the crest, `CREST=1`): the line-holder without it stays up 20, 20 and 11.8 s; with the hand in from 4 s on 5.2, 4.7 and 11.9 s; from 8 s on 10.0, 10.1 and 11.7 s. The surfer who turns up and down (`surf-l2`) loses nothing by it (9.8, 8.7, 9.7 s against 9.7, 8.7, 10.2). The whole weight back from 8 s on changes nothing (20, 20, 12.0 s). The game offers "Hold E to drag a hand in the face" whenever the crest breaks beside the surfer; on the new tube that hint stays away (`handThrows`). The cause lies in the surfer, not in this wave: it is passed on.
- The veil begins a little suddenly at its front end; from inside the tube the white rim is one even band; the last lanes before the beach pay little foam; where the pile's white meets the water's a faint grainy line can be seen from in front.
