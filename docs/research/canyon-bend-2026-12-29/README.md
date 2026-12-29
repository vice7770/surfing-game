# The Canyon's wave that bends outward and gets very steep (29 December 2026)

The owner, on 29 December: about two seconds after the catch the Canyon's wave "bends to the outside and becomes very steep", on Medium or Big, and is hard to surf. Branch `claude/canyon-bend`, started at `ab6036df0`.

## Answers

1. **There are two bends, and the owner meant the first.** At the front end of the white water an older drawn lip lay over the crest of a wave that is not steep enough to throw one. From the surfer's camera it looked like a hump in the wave's line. The wave under it is straight.
2. **The repair is built**: `?lipThrow=steep`, a lip only where the face is steep enough to throw one. The owner saw it in motion and said yes on 29 December (as the coordinator passed it on), and it went into the game that day. It changes the picture only: no water, no wall and no ride.
3. **The second bend is real water.** 9 to 11 s after the catch the crest runs 4 to 5 m ahead on Big and 2 to 4 m on Medium, where it meets the reef's corner. The reef makes it, and the steep wall adds to it. Without the reef 0.5 m is left.
4. **A real wave has only part of that second bend** (reckoned, not measured): its top would run ahead, but its body would fall behind over the shallow water.
5. **The reef's corner throws about half of the surfers who ride there, and the steep wall is not to blame.** On one Big sea 53 % still stood after 3 s, 55 % without the wall and 98 % without the reef. What throws them is the sea's own wave as the reef lifts it. Whether that is its bend or its steepness is not settled (section 3).
6. **Two trials of a cure are prepared and not started**: the owner has put top turns and the snap first. Section 4 says how to go on.

With the repair the old lip is almost never drawn in the owner's game: the steep wall takes its place, or the face is too gentle for it.

## 1. The drawn lip beside the white

| | Big | Medium |
| --- | --- | --- |
| How far it stood over the crest | 0.36 to 0.45 m | 0.25 m |
| Along the wave | 8 to 9 m | 6 m |
| Ahead of the crest | 1.9 to 2.4 m | 1.3 m |

Cause: `buildCurlRibbon` in `src/scene/SpillingCurlMesh.ts` drew a lip wherever the wave had just begun to break, whatever the slope of the face under it. On the gentle faces before the reef (14 to 32 degrees at the white's front end) it lay on the crest like a plank.

### The repair, `?lipThrow=steep`

- A lip is drawn in full from 42 degrees of face on and not at all up to 30 degrees, with a soft step between. The slope is read on the drawn water, over a stretch of 0.4 of the wave's height within 1.5 heights ahead of the crest, and evened out over 2.5 m along the wave.
- Its upper edge lies level with the crest, not over it.
- It acts only at the Canyon, with the new foam (`foamEngine=on`) on Rich water. Elsewhere, and with the switch off, nothing changes: 76 million numbers over 4000 made-up seas are the same to the last digit.

Whole rides, read every 1/60 s, today and repaired with the same seed and the same input (L2 held, the turn along the wave):

| Ride | Pictures | With a lip over 5 cm, today | Repaired | Farthest ahead, today | Repaired |
| --- | --- | --- | --- | --- | --- |
| Big, seed 1, wave 1, catch to 9.1 s | 546 | 546 | 7 | 2.06 m | 0.09 m |
| Medium, seed 1, wave 3, catch to 5.6 s | 336 | 336 | 0 | 1.34 m | 0 |

**Just before the steep wall the lip can come back for up to a second**, at the reef's corner on Big: there the face passes through 30 to 42 degrees. From the recordings 7 of 10 Big waves would show some of it. I filmed the one with the largest share (Big, seed 2, wave 8): 0.40 m ahead at most, along 4 m of the wave, for 0.8 s. No hump is seen; the wall's own white edge covers it.

**Price** (one page, 60 rounds by turns in a stopped moment, 1440 x 810, High): graphics card between -0.05 and +0.01 ms a picture, inside the scatter of 0.1 ms. Processor +0.08 ms on both sizes. The first build cost 0.24 to 0.26 ms; stretches that throw nothing are now left out (`b84da0eb6`; its commit message says a quarter of the cost is left, but it is a third). Three to four rides of others were running, so it was not measured alone.

**The grey line** on the crest just left of the white is not the lip. It is still there with no lip and with the front roller switched off, so it belongs to the water. Most likely it is the flat top of the wave behind its edge, which mirrors the pale sky. That is a reading of the picture, not a test.

### What two equal runs do not share

My page rides the same seed with the same input twice, and the two runs are not equal in every number. In each pair of films one of the 546 or 336 rows shows a clock one step late, which the next row makes up; the count of steps is the same. The live foam differs from the first row on: as many pieces are born, at slightly different places (Big: 10369 alive at the end today, 10358 repaired; Medium: 22214 and 22298). No line of the foam reads the lip. The likely reason is that the foam moves in drawn pictures, and how many of those a page draws before the film starts depends on how busy the machine is. I did not look further. The first two strips of Big, seed 1, wave 5 also stood one step (1/60 s) apart, before the page was corrected.

## 2. The bend at the reef's corner

The reef's upper edge runs at 42 degrees to the wave from x 55 on, and the floor climbs to it at 0.14 (`CANYON_TERRACE` in `src/wave/Bathymetry.ts`). The wave meets the corner first and stands up there while the rest of it still runs over the even floor.

| 13 waves a size, three and four seas | Big | Medium |
| --- | --- | --- |
| The bend reaches 2 m | 9 to 11 s after the catch | 9 to 11 s |
| Most bend, the range over the waves | 4.0 to 5.3 m | 2.3 to 3.7 m |
| Middle, the sea's own water | 3.1 m | 1.7 m |
| Middle, with the steep wall, as drawn and felt | 4.3 m | 3.3 m |
| Steepest face there | about 79 degrees | 64 to 77 degrees |

Bend: how far the crest lies nearer the beach than the straight line between its places 15 m to either side. The wave's height comes from the sea, not from a ride, so no input is part of this table.

What the lead is made of on Big, seed 1 (against the same wave 30 m further along, middle over the seconds with a bend of 2 m or more, then over the waves): **3.7 m in all: 0.7 m the whole front, 1.3 m its top, 1.1 m the wall.** (The parts are middles of their own and do not add up exactly.)

### How much of that a real wave has

This is reckoned from first principles and from the project's own notes. I found no measurement of it.

- **The body of a real wave falls behind over shallow water.** The plain long-wave equations on the same floor, written apart from the game's sea, put the crest at the corner 1.0 to 1.7 m ahead as it arrives and 1.5 to 2.5 m behind some 20 m further in (Big, period 14 s; the first number with the wave's height added to the depth, the second without). Ours stays 0.7 m ahead.
- **The top of a breaking wave does run ahead within its own wave.** The face goes from gentle to upright because the crest catches up with the middle of the front. So the crest cannot gain more than the distance between the two before breaking. In our sea that is 3.7 to 4.8 m for faces of 2.6 to 3.2 m, about one and a half heights.
- **It is likely to gain less than that.** Crests near breaking run 10 to 25 % faster than the linear wave speed (`teahupoo-reef-report.md`). At 6.5 m/s, for the 1 to 1.5 s in which the face stands up, that is 0.7 to 2.4 m. Up to the moment the face is upright the water at the crest is still slower than the crest itself, at 0.85 to 0.88 of its speed ([Derakhti and others, 2020](https://arxiv.org/pdf/1911.06896)), so nothing is thrown before that.
- **Ours runs faster.** On Big, seed 1, the sea's own crest passes the corner at 8.3 to 8.4 m/s, against 6.5 m/s along the even floor and 4.5 m/s of linear wave speed at that depth.

Taken together: of the 3.7 m of lead on this sea, the 1.3 m of the top is what a real 3 m wave has too. The 0.7 m of the whole front should be nothing or less, and the 1.1 m of the wall is our own addition. Seen from above, a real wave's line at the reef would stand about level or bend slightly back, with only the thrown lip in front of it. The owner is right to call the shape wrong.

## 3. Does the reef's corner throw surfers?

Yes. Big, seed 1, one sea of 10 waves, recorded three times: as the game is today, without the steep wall, and without the reef. As each wave came in, surfers were put down standing on its open face, 0.55 of its height up, 50 degrees off the way to the beach, with 1.25 times the wave's pace through the water. The three seas had the same places and moments. Two hands, both with R2 held from 0.2 s: **left alone** (no stick) and **along the wave** (the stick held until the board points along it).

Share still standing 3 s later, middle over a wave's surfers, then over the waves:

| Put down at | Hand | Today | Without the wall | Without the reef |
| --- | --- | --- | --- | --- |
| The corner, x 68 to 56 | both | 53 % of 168 | 55 % of 178 | 98 % of 208 |
| | left alone | 69 % | 70 % | 98 % |
| | along the wave | 37 % | 41 % | 98 % |
| Just after it, x 50 to 38 | both | 69 % of 168 | 70 % of 176 | 99 % of 210 |
| | left alone | 80 % | 80 % | 100 % |
| | along the wave | 58 % | 60 % | 98 % |
| The same waves on even floor, x 10 and 0 | both | 99 % of 132 | 99 % of 132 | 100 % of 140 |

Surfers down within 0.3 s are left out, because the setting down itself threw them: 22 and 28 at the corner and after it today, 20 and 22 without the wall, 2 and 0 without the reef. Surfers put on white water are left out too. Nearly all falls are lost balance; the water's blow took 8 today.

I expected fewer standing than without the reef, and that came out. I also expected the sea without the wall to lie in between, and **that was wrong: it is no better than today**.

### Bend or steepness?

- **Not the wall's share of either.** Without the wall the bend on this sea goes from 4.6 to 3.0 m and the steepest face from 58 to 79 degrees down to 38 to 46, and as many surfers fall.
- **The recordings cannot separate the rest.** Without the reef the bend (0.5 m) and the steepness (30 degrees) are both gone at once.
- **At the fall the face under the board is no steeper, but it is turned.** I compared the same surfer on the same wave with and without the reef, 137 pairs without the wall and 136 with it. In the last second the face under the board is 8 to 12 degrees steep in both seas. With the reef it is turned off the way to the beach by 10 to 13 degrees today and 8 to 10 without the wall; without the reef by 2. That speaks for the bend.
- **But the turn alone does not explain it.** On faces of up to 20 degrees that point within 10 degrees of the beach, 6 % of the moments at the reef are followed by a fall within half a second, against 3 % without it; and at the reef the more turned faces throw no more (6 %) without the wall, and somewhat more (9 %) today.
- **What does differ is the speed.** From 0.6 to 0.1 s before the fall the board goes from 8.4 to 5.1 m/s without the wall and from 8.6 to 6.1 m/s today; without the reef the same surfer goes from 8.8 to 7.9 and from 9.0 to 8.3. Over half of the pairs lose 1.5 m/s or more there (58 and 51 %), against 19 and 14 % without the reef.
- **What brakes the board I do not know.** It could be the foot of the lifted wave, which it runs into, or a rail that digs in because the balance is already going. The balance runs down over the same half second, so neither clearly comes first.

## 4. How to go on

Nothing here is built. The reef, the wall and the sea's code belong partly to the other computer, so a change is agreed there first.

| Trial | What it changes | What it should tell | State |
| --- | --- | --- | --- |
| The reef's edge twice as long from bottom to top | `reefFace` 0.14 to 0.07 in `src/wave/Bathymetry.ts` (`PART=longedge`) | how much bend is left; whether the face still reaches 55 degrees, which the turn at the top needs; where the wave breaks first | not recorded |
| The reef's ends run out more slowly | `reefFade` 12 to 30, same file (`PART=longends`) | the best way to separate bend from steepness: it should soften the bend and leave the reef's height | not recorded |
| The wall's line at the sea's own crest | `KEEP` 1 to 0, `src/wave/SteepFaceTracker.ts` line 59, used in lines 857 and 904 | whether the wall's 1.1 m of lead goes | not recorded |

What I expect of the third: it repairs the look and not the falls, since the falls are as many with no wall at all. It has a price that the code already records: with `KEEP` at a half, the wall stood 1.2 m further out than the wave beside it and the wave's body went round a corner into its shoulder.

In order:

1. Bundle the recorder: `node_modules/.bin/rolldown docs/research/canyon-bend-2026-12-29/probe/record.ts -o record.mjs -p node -f esm`, and `look.ts` the same way. For the third trial change `KEEP` in a copy of the bundle, not in `src/`.
2. Record: `ADDRESS=<file with the game's address> KEYS=<file with the rider's switches, one line, commas> SWELL=big SEED=1 PERIODS=5 HANDS=stand PLAYERS= MEET=1 PART=longedge OUT=rec/big1-longedge node --max-old-space-size=3200 record.mjs`. One sea takes 17 to 30 minutes beside other work. The sea without the wall is the same with `canyonFace` and `steepPace` taken out of the address.
3. Read: `IN=rec/<name> OUT=look/<name> node look.mjs`, then `trial.py look/big1 look/<name>` (bend, steepest face, seconds at 55 degrees or more, where the white begins) and `meetfair.py rec/big1-noreef rec/<name>` (falls). `meetpair.py` compares the same surfer in two seas.
4. Before any decision, a second Big sea and one of Medium. All falls above are from one sea.

Today's numbers for `trial.py`, Big seed 1, middle over 4 waves: bend 3.0 m in the sea's own water and 4.6 m drawn; steepest face 42 and 70 degrees; 0.9 s with 55 degrees or more along at least 5 m, on three of the four waves; the white's front end at x 60 when the crest passes z -150 on the even floor.

## What was not checked

- How the wave looks at Small beyond one sea, and at other tides or winds: calm and mid tide only.
- The falls at the reef on any other sea, on Medium, and with L2 held. The recordings of the falls are not in the repository.
- The lip's price on a slower computer, and with nothing else running.
- The pale panels with straight edges behind the board in a hard turn. My page had only started when that question went to the other computer. `probe/panels.mjs` draws the same steps of a stored ride again with one switch taken away at a time; it opened its page and began its first ride, but has not yet made a picture.

`docs/research/new-rider/how-the-surfer-moves.html` names none of the changed functions, so no line of it became untrue.

## How to repeat it

The programs are in `probe/`; each says at its top how it is called.

- `record.ts` records a sea (`SWELL`, `SEED`, `PART`; `MEET=1` puts surfers on the open face) and `look.ts` reads the crest, the face and the wall from it. `bends.py`, `split.py`, `pace.py`, `meetfair.py` and `trial.py` make the tables, `same.py` finds waves counted twice, `linear.py` is the long-wave reckoning.
- `page.mjs` rides one recorded wave in the built game and takes pictures, a film or the price; `film.mjs` joins two sets of pictures into one film. `lipride.py` and `lipmotion.py` read what the lip did in each picture; `events.py` finds where it comes back.
