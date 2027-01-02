# The wave's line at the reef: one straight line from the white to the shoulder (`?reefLine=50`)

2 January 2027, `claude/reef-line`, from fd0fb1051. Off by default, never in rooms, only with the steep wall (`canyonFace=steep`) on the slanted reef (`canyonLine=reef`).

**Where it stands.** Once the wall stands, the line is straight: the top stands 0.1 to 0.4 m off one line where today it stands 0.9 to 1.8 m, and the steep part is as it was. The count of surfers does not pass the rule set for it: no sum is outside chance, but on two waves of 19 today carries a surfer past 8 s and 50 m nobody. A picture costs up to 0.9 ms more on High. So it stays a switch that is off, and is not in the game.

## The question
The owner sees the Canyon's wave bend toward the beach at the reef: "the waves fell better but the bend on the wave is still happening". The line must be straight up to the white, and the steep section must stay.

## What was wrong
At the reef the sea's own crest runs in faster than the shoulder beside it, which the reef has not reached yet. Within 40 m of the white's end the top stood 4 to 5.5 m nearer to the beach than the line of its own shoulder on Big, and 2 to 3 m on Medium (the middle of a wave's moments). All of that lay in the last 15 m: there the top turned by 20 to 25 degrees on Big. Part of the lead is the steep wall's own: it stands up with its half height in place, so its top leans forward.

## Today's bow lets the surfer out of the wall
There are two ways to a straight top: take the corner at the white back to the shoulder's line, or bring the shoulder forward to the corner. The first was built first (`?reefLine=straight`, kept in the switch to compare). Its top is the straightest, and it cost rides: of the surfers who came along the wave to the wall, 4 of 22 were still up three seconds later, against 14 of 25 today.

The reason is worth keeping. Today's wall leans forward as it stands up, by up to 2.2 m, and its top runs in at 9 m/s. Once the white has passed, it falls back and its top slows to 5 m/s within a second. The surfer in front of it gets away. A top held on the shoulder's line does not fall back: it comes on at 6 to 7 m/s and runs them down. So the corner at the white is not only a fault of the picture: it seems to be the door out of the wall. The form below leaves it alone, and with it as many surfers stay up at the wall as today (see "The surfers"). The door by itself was not tried.

## What it does
The steep wall is a map. It moves the sea's drawn and ridden surface across the shore, lane by lane (every 2 m along the wave), and never touches the sea itself. The same map now brings the shoulder forward.

1. **The shoulder's line.** Each wave has a straight line of its own, fitted through its crests 18 to 60 m ahead of its white. Crests more than 0.5 m off it are left out, for they are another wave's. It follows what it reads with a little lag, and goes on at its own pace while nothing can be read.
2. **The corner.** How far the top at the white stands ahead of that line is read from 2 m behind the white's end to 6 m ahead of it, and smoothed over a tenth of a second. Nothing is moved there.
3. **The line between them.** From the white's end, over the first 4 m, the top is put on the straight line from the corner down to the shoulder, 50 m ahead. The last 14 m of it are round, so that there is no corner at the far end. The whole face goes with its top, foot and all, so height, angle and length stay as they are.
4. **Two patches of white on one crest:** the one that has run furthest has the corner. Without this rule a small patch that stayed behind at x 61 pulled the real corner back by up to 1.9 m (Big seed 2).
5. **The water a surfer feels** comes from the same map. Where the face is only taken along, its water moves with its surface. Where the wall stands, its water is as without the switch.
6. **How far** is the number: `reefLine=50`, or any from 20 to 60. The map reaches as far as the number asks and 10 m more: 40 lanes for 50 m, 33 for 35 m, 23 without it. The page and its sea are built to that size at the start.

The constants stand in `LINE` in `src/wave/SteepFaceTracker.ts`, each with its reason; the size in `src/wave/steepMap.ts` (`lanesFor`).

## The line, before and after
Recorded seas of the game (`probe/record.ts`), the wall put on them afterwards (`probe/replay.ts`, `MODE=50`), ten pictures a second from the moment the wall stands; each number is the middle of the wave's moments unless it says otherwise. "Off" is the furthest that the top stands from one straight line between the white's end and 50 m ahead; "slant" that line against the shoulder's own.

<!-- REACHTABLE -->
| Sea | Wave | Moments | Off one straight line, m: today | now | at 90 of 100 | Slant now, deg | at 90 of 100 | Shoulder forward, m | Corner back, m, at 90 of 100 |
|---|---|---|---|---|---|---|---|---|---|
| Big 118, new waves | 1 | 147 | 1.8 | 0.2 | 0.7 | 5 | 8 | 2.8 | 0.0 |
| Big 118, new waves | 2 | 152 | 1.8 | 0.2 | 0.3 | 6 | 9 | 3.0 | 0.1 |
| Big 118, new waves | 3 | 81 | 1.8 | 0.2 | 0.2 | 7 | 7 | 3.2 | 0.0 |
| Big 1, new waves | 1 | 142 | 1.6 | 0.1 | 0.2 | 6 | 6 | 2.6 | 0.0 |
| Big 1, new waves | 2 | 150 | 1.6 | 0.2 | 0.2 | 5 | 5 | 2.6 | 0.0 |
| Big 2, new waves | 1 | 142 | 1.7 | 0.2 | 0.2 | 5 | 6 | 2.7 | 0.0 |
| Big 2, new waves | 2 | 149 | 1.6 | 0.2 | 0.2 | 6 | 7 | 2.6 | 0.0 |
| Big 2, new waves | 3 | 53 | 1.4 | 0.2 | 0.2 | 5 | 5 | 2.4 | 0.1 |
| Medium 118, new waves | 1 | 183 | 1.0 | 0.2 | 0.4 | 2 | 4 | 1.5 | 0.1 |
| Medium 118, new waves | 2 | 183 | 1.1 | 0.2 | 0.3 | 3 | 5 | 1.6 | 0.1 |
| Medium 118, new waves | 3 | 79 | 0.9 | 0.2 | 0.3 | 3 | 3 | 1.2 | 0.0 |
| Medium 1, new waves | 1 | 177 | 1.1 | 0.2 | 0.3 | 3 | 4 | 1.8 | 0.1 |
| Medium 1, new waves | 2 | 178 | 1.0 | 0.3 | 0.6 | 3 | 4 | 1.3 | 0.2 |
| Medium 1, new waves | 3 | 93 | 1.2 | 0.4 | 0.7 | 4 | 5 | 1.2 | 0.1 |
| Big 118, waves of today | 1 | 132 | 1.3 | 0.2 | 0.4 | 5 | 6 | 2.4 | 0.0 |
| Big 118, waves of today | 3 | 112 | 1.7 | 0.2 | 0.2 | 7 | 8 | 2.6 | 0.0 |
<!-- /REACHTABLE -->

- The order's lines: within 1 m (met; on one wave of Big 118 one moment of 100 passes it, by 4 cm), a slant of at most 9 degrees on Big and 5 on Medium (met at 90 of 100 moments on every wave), the corner back by at most half a metre (met).
- Over any 4 m of the top, the white's own corner included, it turns by 7 to 10 degrees on Big and 6 to 11 on Medium; today 19 to 26 and 16 to 18.
- **Over 35 m** the top is as straight, but the slant is larger: 7 to 10 degrees on Big, up to 11, and up to 6 on Medium. That is why it is 50.
- Waves 2 and 4 of Big seed 118 with the waves of today are left out: a second wave runs into them there, and the measure jumps from one to the other.

- These seas were recorded with the new waves as they were on 1 January. In the game of 2 January (3c8679e56) Big 1 was recorded again: 1.6 and 1.5 m off one line today, 0.1 and 0.2 m with 50 m, a slant of 6 degrees (at most 7 at 90 of 100 moments), the corner back by 0.0 m.

## How fast the top comes at the surfer
Toward the beach, m/s; "near the white" is 0 to 12 m ahead of it.

<!-- PACE50 -->
| Sea | Wave | Near the white: today | now | fastest 5 of 100: today | now | Shoulder 24 to 46 m ahead: today | now |
|---|---|---|---|---|---|---|---|
| Big 118, new waves | 1 | 7.5 | 6.8 | 9.4 | 8.1 | 6.3 | 6.8 |
| Big 118, new waves | 2 | 7.3 | 6.5 | 9.1 | 8.0 | 5.9 | 6.5 |
| Big 118, new waves | 3 | 7.1 | 6.8 | 9.0 | 8.0 | 5.9 | 6.7 |
| Big 1, new waves | 1 | 7.9 | 6.9 | 9.2 | 8.3 | 6.3 | 6.9 |
| Big 1, new waves | 2 | 7.2 | 6.5 | 8.8 | 7.4 | 6.0 | 6.6 |
| Big 2, new waves | 1 | 7.7 | 6.6 | 9.6 | 8.8 | 6.0 | 6.5 |
| Big 2, new waves | 2 | 7.6 | 6.7 | 8.9 | 7.7 | 6.2 | 6.7 |
| Big 2, new waves | 3 | 6.8 | 6.5 | 8.5 | 8.1 | 5.9 | 6.5 |
| Medium 118, new waves | 1 | 5.2 | 5.0 | 7.1 | 6.6 | 5.0 | 5.2 |
| Medium 118, new waves | 2 | 5.3 | 5.0 | 7.3 | 6.8 | 5.0 | 5.2 |
| Medium 118, new waves | 3 | 4.7 | 4.7 | 6.6 | 5.8 | 4.7 | 4.8 |
| Medium 1, new waves | 1 | 5.6 | 5.2 | 7.4 | 6.8 | 5.2 | 5.4 |
| Medium 1, new waves | 2 | 5.1 | 4.7 | 7.1 | 6.2 | 4.7 | 4.8 |
| Medium 1, new waves | 3 | 4.7 | 4.7 | 7.4 | 7.0 | 4.8 | 5.0 |
| Big 118, waves of today | 1 | 7.7 | 7.0 | 10.5 | 9.8 | 6.5 | 7.0 |
| Big 118, waves of today | 3 | 8.0 | 7.4 | 9.9 | 8.4 | 6.6 | 7.3 |
<!-- /PACE50 -->

## The steep part
The same measure as in `../canyon-steep-2026-12-23/README.md` (`probe/table.ts`), Big 118, Big 1 and Medium 118 with the new waves, 12 waves: height within 1 cm, angle within 1 degree and foot within 0.1 m of today's, 0 to 8 m ahead of the white. On ten waves the wall stands whole for the same tenths of a second. On the first wave of each Big sea it stands 0.2 and 0.4 s shorter (12.3 to 12.1, 13.1 to 12.7). The white runs along the reef as it did: the sea is not touched.

The new waves (`swellForm=whole`) do not shorten the steep part (`probe/wall45.ts`: 45 degrees or more within 5 m of the white's end, today's wall, waves recorded to their end):

| | White's end, x | Seconds | Height, m |
|---|---|---|---|
| Big 118, waves of today (2 clean waves) | 49, 51 to -51 | 14.4, 15.1 | 2.20, 2.08 |
| Big 118, new waves (3) | 39, 56, 56 to -51 | 14.3, 17.1, 17.6 | 1.97, 1.99, 2.05 |
| Big 1, new waves (3) | 50, 55, 57 to -50 | 15.1, 16.5, 17.3 | 2.09, 1.99, 2.07 |
| Medium 118, new waves (4) | 42, 54, 54, 55 to -49 | 15.6, 17.6, 19.0, 19.1 | 1.14, 1.46, 1.44, 1.48 |
| Medium 1, new waves (3) | 36, 52, 53 to -48 | 14.1, 18.1, 18.3 | 1.38, 1.26, 1.44 |

With the new form those seconds are the same on every wave but the first of Big 118 (14.1 for 14.3) and of Big 1 (14.8 for 15.1).

## Smooth or not
- From one step to the next (1/60 s) the pace of the top changes by 0.5 to 0.7 m/s at most in 999 of 1,000 steps (today 0.36 to 0.47). Jumps of more than 1.5 m/s, which is 2.5 cm a step: none on four of the five seas with the new waves, three on Big 118.
- No place of the map folds, and no second top is made.

## The film, and a bend that is still there
One ride of the count beside the wall (Big 1, wave 10, from x 75), today beside 50 m, 15 s, from the game's own camera and from straight above. It was taken because it is ordinary: in the count it lasts 7.8 s today and 7.6 with 50 m. On film the surfer falls 7.1 s after the stand in both; the film's hand is not quite the count's. From above the bend beside the white is gone. From the game's camera the two are hard to tell apart.

**One bend is left, in both.** For about a second, just before the white jumps ahead onto the reef and the wall stands up, the crest in front of the reef bows toward the beach and runs back to the white. This form begins with the wall, so it does not touch it, and the table above does not show it: its moments begin when the wall stands.

## The surfers
Test surfers, no person. Each pair is the same sea, place and hand with today's wall and with 50 m, in the game of 2 January with the new waves (3c8679e56 plus this branch). They stand up 30 or 36 m nearer to the reef than the game's own start (x 75 and 69) and come along the wave to the wall; two hands that steer along the wave in Crouch; 15 s. Big 1 and Big 118, 76 pairs on 19 waves (`probe/places.ts`, `probe/pairs.py`).

**The count does not pass.** The rule was written down before the rides: every sum inside what chance gives, and no wave on which today carries a surfer past 8 s and 50 m nobody. The sums hold. The second part does not: wave 12 of Big 1 and wave 12 of Big 118.

| 76 pairs | Today | 50 m | Difference | Chance alone, 90 of 100 (pairs shuffled) | (whole waves shuffled) |
|---|---|---|---|---|---|
| End sooner / later / within 0.25 s | | | 15 / 8 / 53 | sooner less later -9 to 7 | -9 to 7 |
| Seconds ridden, all together | | | -21.5 | -34 to 34 | -37 to 35 |
| Down by 5 s | 28 | 31 | +3 | -3 to 3 | -3 to 3 |
| Down by 8 s | 57 | 56 | -1 | -3 to 3 | -3 to 3 |
| Still up at 15 s | 9 | 6 | -3 | | |
| Waves (19) ridden shorter / longer / the same | | | 8 / 2 / 9 | | |
| Waves lost past 8 s | | | 2, and 2 won | | |

- As bad or worse by chance: the seconds 14 to 17 of 100, sooner less later 11 to 12 of 100. So this is no proof that 50 m costs rides, and no proof that it does not. Most of it leans the wrong way (all but the falls by 8 s), and so did the count before it: Big 1 with the new waves as they were on 1 January, 36 other pairs on 9 waves, 8 sooner, 8 later, 20 seconds fewer, down by 8 s 20 and 24.
- Looked up after the result: the condition on single waves says little. With nothing but chance, 70 of 100 shuffles lose two waves or more, and only 6 lose none.
- **At the wall itself nothing is lost.** 35 surfers meet it today and 36 with 50 m; still up 1, 2 and 3 s later are 16, 10, 8 and 20, 11, 10.

**Where the rides are lost, and the best idea why** (read from these rides afterwards, not tried by itself). Of the 43 seconds that the 15 shorter rides lose, 27 belong to six rides that end 5 m or more ahead of the white, out on the shoulder. The longer rides win one second there. That is the water this form changes: it brings the shoulder 2.4 to 3.2 m forward, and its top runs in at 6.5 to 6.9 m/s instead of 5.9 to 6.3. A surfer who waits there for the wall to come has a faster top behind them than today. A next form would have to give the shoulder its line without the pace, or sooner, before a surfer is on it.

**From the game's own start** (x 105, z -225; three hands): 30 rides on 10 waves of Big 1, all 30 end within 0.03 s of today (6 down by 5 s, 7 still up at 15 s, in both). Their paths part by at most 2.2 m. Two of them meet the wall, in both.

## The price
2 January 2027, 03:45 to 04:07 UTC, the owner's computer with every other program of ours standing still, the game of that day (3c8679e56) with and without `&reefLine=50`, 2560 x 1440. On one and the same water the picture is drawn with the steep wall and without it by turns, 40 times, until the graphics card is done; the number is the middle of the differences, in milliseconds a picture (`steepFilm=price`).

| Preset, sea, moment | View | Wall today | With 50 m | More |
|---|---|---|---|---|
| High, Big 1, 55 s | at the surfer | 0.99 | 1.36 | 0.37 |
| | along the wave | 1.15 | 2.04 | 0.89 |
| High, Big 118, 56.5 s | at the surfer | 0.98 | 1.00 | 0.03 |
| | along the wave | 1.14 | 1.35 | 0.21 |
| Medium, Big 1, 55 s | at the surfer | 0.83 | 1.13 | 0.30 |
| | along the wave | 0.95 | 1.58 | 0.63 |

- A picture without the wall takes 6.5 to 7.5 ms on High and 4.4 to 5.0 on Medium; at 60 pictures a second there are 16.7.
- **40 m instead of 50 costs the same** (High, Big 1: 1.35 and 2.04). The price is not in the length of the map.
- It is in a second wall. On Big 1 the page held one wall today and two with 50 m; on Big 118 it held two in both. The second one is the same crest once more, a small patch of white that stayed behind: it has no steep part and only carries the line. On the recorded sea two walls are held in 53 of 100 moments with 50 m and in 13 today. Not drawing a wall that has nothing of its own to move should take most of the price away. That is not built.
- The following of the walls costs the processor 0.05 ms a step more (0.13 to 0.18 on Big 1, 0.22 to 0.26 on Big 118).
- Each page was measured once. A page takes three minutes, so the window had room for seven: no second round on High, and no Medium on Big 118.
- The map's size in the drawing program: 240 numbers of four with 40 lanes, 138 today. WebGL 2 promises 224 to a picture's program; computers give about 1,000. A device that gives only the promise could not draw it.

## Off is today
- The wall's lanes with the switch off against fd0fb1051: 0 of 715,532 numbers differ on Big 1 and 0 of 963,072 on Medium 1. The programs for the graphics card are built from the same words with the same numbers.
- None of the wall's files changed between fd0fb1051 and the version of 2 January this branch is joined with (3c8679e56), so the comparison still holds.
- **Not run:** the stability report (`npm run report:stability`). Only 14 of its 27 rides were ridden, and only on the game without this branch, so there is nothing to compare.

## Tests
`SteepFaceTracker.test.ts`: the lanes it asks for; the corner and the wall as they stand, straight from there to the shoulder and round at the far end; the wall as high, steep and whole as without; no lane of the shoulder forward by more than 3 cm a step; a second patch of white has no say. `SteepPatch.test.ts`: the wall's own water as without it, the shoulder's with its surface. `steepGlsl.test.ts`: the card's lists and the drawn strip as long as the map. `PhysicalMode.test.ts`: the switch's words; the pool, rooms and the reef without its slant without it. Each was broken once on purpose and failed.

## The other form: the corner taken back (`?reefLine=straight`)
Kept in the switch to compare; it does not go to the owner.
It holds the top on the shoulder's own line from 3 m behind the white's end to 16 m ahead of it, fading to 21 m; a crest never runs more than 0.8 m/s slower than its line because of it. A number up to 1 takes that share of the lead back.

### Its line
Recorded seas of the game (`probe/record.ts`), the wall put on them afterwards (`probe/replay.ts`), ten pictures a second from the moment the wall stands. "Off" is the furthest the top stands from its own shoulder's line between the white's end and 40 m ahead; "turned" the steepest turn of the line there; each the middle of the wave's moments. The last two columns say in how many of 100 moments the order's lines (1 m, 5 degrees) are not met with the straight form.

<!-- LINETABLE -->
| Sea | Wave | Moments | Off today, m | Off now | Turned today, deg | Turned now | Over 1 m, of 100 | Over 5 deg, of 100 |
|---|---|---|---|---|---|---|---|---|
| Big 118, new waves | 1 | 147 | 4.0 | 0.4 | 23 | 4 | 2 | 31 |
| Big 118, new waves | 2 | 152 | 4.8 | 0.4 | 24 | 4 | 1 | 28 |
| Big 118, new waves | 3 | 81 | 5.4 | 0.3 | 25 | 4 | 0 | 19 |
| Big 1, new waves | 1 | 142 | 4.2 | 0.3 | 20 | 3 | 0 | 6 |
| Big 1, new waves | 2 | 150 | 3.9 | 0.3 | 21 | 3 | 0 | 0 |
| Big 2, new waves | 1 | 142 | 4.2 | 0.3 | 21 | 3 | 0 | 11 |
| Big 2, new waves | 2 | 149 | 4.3 | 0.3 | 20 | 3 | 0 | 0 |
| Big 2, new waves | 3 | 53 | 4.4 | 0.4 | 20 | 3 | 0 | 8 |
| Medium 118, new waves | 1 | 183 | 2.4 | 0.2 | 17 | 3 | 0 | 14 |
| Medium 118, new waves | 2 | 183 | 2.6 | 0.2 | 17 | 3 | 0 | 9 |
| Medium 118, new waves | 3 | 79 | 1.8 | 0.2 | 14 | 3 | 0 | 0 |
| Medium 1, new waves | 1 | 177 | 2.8 | 0.2 | 18 | 2 | 0 | 6 |
| Medium 1, new waves | 2 | 178 | 2.2 | 0.2 | 17 | 3 | 0 | 22 |
| Medium 1, new waves | 3 | 93 | 2.8 | 0.3 | 18 | 3 | 0 | 18 |
| Big 118, waves of today | 1 | 132 | 4.0 | 0.3 | 19 | 3 | 0 | 5 |
| Big 118, waves of today | 2 | 76 | 2.0 | 0.5 | 12 | 9 | 30 | 59 |
| Big 118, waves of today | 3 | 112 | 4.1 | 0.3 | 21 | 3 | 0 | 0 |
| Big 118, waves of today | 4 | 87 | 8.4 | 10.6 | 56 | 56 | 91 | 94 |
<!-- /LINETABLE -->

Waves 2 and 4 of Big seed 118 with the waves of today are not one crest: a second wave runs into them there, and the measure jumps from one to the other. They say nothing about the line.

- Half the share (Big, three seas): 2.1 to 2.8 m off, turned 10 to 13 degrees. To the eye the bow is still there (the coordinator's reading of the three pictures).
- **Where the 5 degrees are missed:** mostly at the white's end itself, where the crest under the foam is let go; in the first second at the reef; and on waves whose shoulder is itself curved (the sea's own line 24 to 46 m ahead also turns by more than 5 degrees, in up to 17 of 100 moments on Big seed 118).

### What the middle and the foot of the face do
A straight top with a steep wall cannot have a straight foot. On the shoulder the foot lies 7.5 to 8 m ahead of the top, at the white 1.5 m. So the foot has to draw back by the difference. To keep it where it is today, the face at the white would have to be about 5 m long in place of 1.5, and that is no steep wall any more. The owner's order keeps the steep part, so it stays so.

Off the straight line of its own shoulder, metres, + toward the beach, the middle of all moments with a wall:

| | white's end | 4 m ahead | 8 m | 12 m | 16 m |
|---|---|---|---|---|---|
| Foot, Big, today (three seas) | -2.0 | -1.7 to -2.1 | -1.1 to -1.8 | -0.5 to -1.2 | -0.1 to -0.4 |
| Foot, Big, straight | -5.7 to -5.8 | -5.5 | -3.7 to -4.2 | -1.7 to -2.0 | -0.3 |
| Half height, Big, today | +0.6 to +0.9 | +0.3 to +0.9 | 0.0 to +0.5 | -0.1 to +0.3 | 0.0 to +0.3 |
| Half height, Big, straight | -3.1 to -3.2 | -2.9 to -3.1 | -2.2 to -2.3 | -0.8 to -1.1 | -0.1 to +0.1 |
| Foot, Medium, today and straight (seed 118) | -2.4, -4.1 | -1.9, -3.8 | -1.1, -2.5 | -0.3, -0.6 | +0.1, +0.2 |

**What a hand has to do there.** The surfer rides on the half height. Today it runs nearly straight to the white. With the straight top it draws back 3.1 m over the last 16 m before the white: 11 degrees to the wave's line over the whole stretch, and about 20 degrees between 12 and 6 m, where most of it lies. So a surfer who comes back to the white, or whom the white catches up with, has to steer up into the wave by that much to stay at the same height. One who holds a line along the shore comes out in front of the wall instead. In return the top comes at them more slowly (next table). The way along the half height is no shorter: 20.4 m for 20 m of wave, 20.1 today.

### How fast its top comes
Toward the beach, 0 to 12 m ahead of the white, m/s, the middle of each wave. It is the pace of the shoulder beside it.

<!-- PACETABLE -->
| Sea | Wave | Today | Straight | The shoulder beside it |
|---|---|---|---|---|
| Big 118, new waves | 1 | 7.5 | 6.2 | 6.3 |
| Big 118, new waves | 2 | 7.3 | 5.9 | 5.9 |
| Big 118, new waves | 3 | 7.1 | 5.9 | 5.9 |
| Big 1, new waves | 1 | 7.9 | 6.3 | 6.3 |
| Big 1, new waves | 2 | 7.2 | 6.0 | 6.0 |
| Big 2, new waves | 1 | 7.7 | 6.1 | 6.0 |
| Big 2, new waves | 2 | 7.6 | 6.2 | 6.2 |
| Big 2, new waves | 3 | 6.8 | 5.7 | 5.9 |
| Medium 118, new waves | 1 | 5.2 | 4.9 | 5.0 |
| Medium 118, new waves | 2 | 5.3 | 4.9 | 5.0 |
| Medium 118, new waves | 3 | 4.7 | 4.7 | 4.7 |
| Medium 1, new waves | 1 | 5.6 | 5.1 | 5.2 |
| Medium 1, new waves | 2 | 5.1 | 4.7 | 4.7 |
| Medium 1, new waves | 3 | 4.7 | 4.7 | 4.8 |
| Big 118, waves of today | 1 | 7.7 | 6.5 | 6.5 |
| Big 118, waves of today | 2 | 4.8 | 4.9 | 5.2 |
| Big 118, waves of today | 3 | 8.0 | 6.7 | 6.6 |
| Big 118, waves of today | 4 | 7.6 | 6.2 | 6.0 |
<!-- /PACETABLE -->

### Its surfers
**From the game's own start (x 105, z -225) the straight line changes nothing up to the place where the wall first stands.** Six rides on two waves of Big seed 1 (new waves; hands that steer along the wave in Crouch, and one that lets go) fall at the same hundredth of a second with and without it. The line works only from 12 m behind the white's end on, and when the wall first stands, 8 to 9 s after the stand, such a surfer is still 20 to 30 m behind that place. They see the wall from there; they ride it only if they have come along the wave fast enough. Today 18 such rides on 6 waves: 3 down by 5 s, 1 within 15 m of x 50 still up, none beside a wall of 45 degrees.

**Dropping in right at the reef** (x 55 and 47, where the owner never stands up), Big seed 1, new waves, four hands, 72 rides on 9 waves each (`probe/places.ts`):

| | today | straight |
|---|---|---|
| Down by 2 s after the stand | 21 | 33 |
| Down by 5 s | 59 | 60 |
| Beside a wall of 45 degrees | 22 rides, 6 waves | 14 rides, 6 waves |
| Of those down within 1 s, 2 s | 13, 15 | 8, 10 |
| What ended those within 2 s | 4 rail, 2 crest, 9 other | 5 rail, 2 crest, 3 other |
| Seconds beside it, middle and longest | 0.4, 1.7 | 0.5, 1.9 |

- The 12 more in the first two seconds come from four of the nine waves, and they fall before the wall, on the upper half of the face.
- A line that takes hold more gently (the 0.8 m/s above) does not change that: 33 of 72 with it, 34 without.

**Waiting for the wave at x 63**, 64 rides on 8 waves: the straight form and half of it do the same (8 and 10 down by 2 s, 34 and 34 by 5 s); only 5 of 64 come beside the wall.

**Coming along the wave to the wall** (from x 75 and 69, about 27 m before its first place; two hands that steer along the wave in Crouch; 15 s; Big seed 1, new waves, 36 rides on the same 9 waves). This is the count that decides, and **the straight top costs rides here**:

| | today | straight |
|---|---|---|
| Came within 15 m of the white still up | 30 | 34 |
| Met the wall | 25, after 5.0 s | 22, after 5.1 s |
| Seconds beside it, middle and longest | 1.0, 2.5 | 0.9, 2.3 |
| Still up 1, 2, 3 s after meeting it | 16, 14, 14 | 14, 7, 4 |
| The time beside it ended by | a fall 11, got away in front 8, the wall gone 6 | a fall 15, got away 2, the wall gone 5 |
| Down by 5 s, by 8 s | 8, 20 | 8, 28 |

The waves are 1, 2, 10 and 11 (2 of 4 up after 3 s today, none with the straight top) and 8 (3 and 1). Why, by the middle of the rides:
- Before the wall the water under the surfers stands at 10 degrees or more for 2.3 s today, for 0.8 s with the straight top. The crest is 3.2 m behind them when they meet it, straight 4.7 m. They sit lower and get less push.
- After it, today's top, which the wall itself has pushed up to 2.2 m forward, falls back once the white has passed: from 9 to 5 m/s toward the beach within a second, and the surfer runs away from it. The straight top keeps 6 to 7 m/s and goes on coming; a second after the meeting the slope under them is 38 degrees, today 18.

So today's bow is also what lets a surfer out of the wall.

## The programs (`probe/`)
- `record.ts` keeps a sea; `replay.ts` puts the wall on it (`MODE=today`, `line`, a share, or the metres of the new form) and writes where top, half height and foot stand; `table.ts` measures the steep part; `cost.ts` the follower's time.
- `wall45.ts` says how long and along which stretch a wall of 45 degrees stands within 5 m of the white.
- `places.ts` counts surfers near the reef: the same sea, hands and places for each form; `pairs.py` sets two such counts beside each other, ride by ride, and says what chance alone gives.

## What is open
- The bend of about a second before the wall stands (see "The film").
- Whether the shoulder's faster top is what ends the rides out there (see "The surfers"). One count with the shoulder's line and today's pace would tell.
- The second wall that is drawn with nothing of its own to move: most of the price.
- The price was measured once a page; no second round on High and no Medium on Big 118.
- The early falls of surfers who drop in right at the reef: why there, and whether they matter.
- The waves of before (`swellForm` off) of Big 1, Medium 118 and Medium 1 were not recorded: since 2 January the game has the new ones.
