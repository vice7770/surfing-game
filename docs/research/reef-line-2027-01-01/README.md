# The wave's line at the reef: straight up to the white (`?reefLine=straight`)

1 January 2027, `claude/reef-line`, from fd0fb1051. Off by default, never in rooms, only with the steep wall (`canyonFace=steep`) on the slanted reef (`canyonLine=reef`).

## The question
The owner sees the Canyon's wave bend toward the beach at the reef: "the waves fell better but the bend on the wave is still happening". The line must be straight up to the white, and the steep section must stay.

## What was wrong
At the reef the sea's own crest runs in faster than the shoulder beside it, which the reef has not reached yet. Within 40 m of the white's end the top stood 4 to 5.5 m nearer to the beach than the line of its own shoulder on Big, and 2 to 3 m on Medium (the middle of a wave's moments). Part of that was the steep wall's own: it stands up with its half height in place, so its top leans forward.

## What it does
The steep wall is a map. It moves the sea's drawn and ridden surface across the shore, lane by lane (every 2 m along the wave), and never touches the sea itself. The same map now takes the lead back.

1. **The line.** Each wave has a straight line of its own, fitted through its crests 18 to 60 m ahead of its white. Crests more than 0.5 m off it are left out, for they are another wave's. It follows what it reads with a little lag, and goes on at its own pace while nothing can be read.
2. **The top is put on it, and the whole face with it**, foot and all. So height, angle and length of the wall stay as they are.
3. **Where:** from 3 m behind the white's end to 16 m ahead of it, fading to 21 m. Further behind, under the foam, it is let go by 12 m. It starts as soon as the white comes within 14 m of the reef, also before a wall stands. Where a crest already stands ahead when the line takes hold, it is taken back slowly: a crest never runs more than 0.8 m/s slower than its line because of it.
4. **The water a surfer feels** comes from the same map. The wall runs at the pace its top has where it stands, and water that is only taken along, with no wall on it, moves with its surface.
5. **How much:** `reefLine=straight` takes all of the lead back. A number up to 1 takes that share (`reefLine=0.5`: half).

The constants stand in `LINE` in `src/wave/SteepFaceTracker.ts`, each with its reason.

## The line, before and after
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

## What the middle and the foot of the face do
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

## How fast the top comes at the surfer
Toward the beach, 0 to 12 m ahead of the white, m/s, the middle of each wave. It is now the pace of the shoulder beside it.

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

## The steep part
The same measure as in `../canyon-steep-2026-12-23/README.md` (`probe/table.ts`), today and straight:

- Big, three seas with the new waves and one with today's: 79 degrees at the white's end and 2 m ahead, 76 at 4 m, 48 to 53 at 8 m, 65 degrees or more for 6.5 m, in both. Medium, two seas: 64 to 68, 60 to 65 at 4 m, 28 to 41 at 8 m, 55 degrees or more for 5 to 6 m, in both. Heights are the same within 1 cm.
- The wall stands whole as long as before, within 3 in 100 (most waves the same to a tenth of a second; 12.3 s is 12.1 and 13.1 is 12.7 on two waves of Big seed 118).
- The white runs along the reef as it did: the sea is not touched.

The new waves (`swellForm=whole`) do not shorten the steep part (`probe/wall45.ts`: 45 degrees or more within 5 m of the white's end, today's wall, waves recorded to their end):

| | White's end, x | Seconds | Height, m |
|---|---|---|---|
| Big 118, waves of today (2 clean waves) | 49, 51 to -51 | 14.4, 15.1 | 2.20, 2.08 |
| Big 118, new waves (3) | 39, 56, 56 to -51 | 14.3, 17.1, 17.6 | 1.97, 1.99, 2.05 |
| Big 1, new waves (3) | 50, 55, 57 to -50 | 15.1, 16.5, 17.3 | 2.09, 1.99, 2.07 |
| Medium 118, new waves (4) | 42, 54, 54, 55 to -49 | 15.6, 17.6, 19.0, 19.1 | 1.14, 1.46, 1.44, 1.48 |
| Medium 1, new waves (3) | 36, 52, 53 to -48 | 14.1, 18.1, 18.3 | 1.38, 1.26, 1.44 |

## Smooth or not
- From one step to the next (1/60 s) the pace of the top changes by 0.5 to 1.1 m/s at most in 999 of 1,000 steps (today 0.36 to 0.47). Jumps of more than 1.5 m/s: none to 5 in a sea of 52 s on five of the six seas; on Big seed 118 with the new waves 11, all at 54.9 and 55.2 s, where several numbers sit on one crest before a wall stands.
- From one lane to the next (2 m) the top's place bends by up to 2 m, 3 to 12 m behind the white's end, under the foam (today 1.1 to 1.8 m). It did not show in the pictures.
- No place of the map folds, and no second top is made.

## The surfers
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

## The price
The running page, 2560 x 1440, Big seed 118 with the new waves, one and the same sea drawn with both walls by turns, 40 pairs at three moments, from the surfer's view and from the shoulder (`filmPrice=line` in `src/dev/steepFilm.ts`). Milliseconds a picture, straight less today:

| | surfer's view | from the shoulder |
|---|---|---|
| High | -0.43, -0.11, -0.21 | +0.24, +0.13, +0.04 |
| Medium | -0.40, -0.09, -0.15 | +0.19, +0.15, -0.05 |

So nothing that can be told from noise. The machine was busy; it is to be taken again when it is quiet. The follower itself takes 0.02 to 0.09 ms more a step (0.19 to 0.31 today).

## Off is today
- The wall's lanes on three recorded seas with the code as it is now, and on four with an earlier one, the switch off against fd0fb1051: 0 of all numbers differ. This comparison found a real mistake that the tests had not: for an hour one rule of mine ran without the switch.
- The stability report with the switch off against fd0fb1051, and with the line: not run to its end yet.

## Tests
`SteepFaceTracker.test.ts`: the top on its line and no corner; the wall as high, steep and whole as without; half the share in the middle. `SteepPatch.test.ts`: the wall at the pace its top has (none, half, all); water that is only taken along. The pull back: never more than 0.8 m/s slower than the line. `PhysicalMode.test.ts`: the switch's words, the pool and rooms without it. Each was broken once on purpose and failed.

## The programs (`probe/`)
- `record.ts` keeps a sea; `replay.ts` puts the wall on it (today, a share, the line) and writes where top, half height and foot stand; `table.ts` measures the steep part; `cost.ts` the follower's time.
- `wall45.ts` says how long and along which stretch a wall of 45 degrees stands within 5 m of the white.
- `places.ts` counts surfers who wait near the reef: the same sea, hands and places for each form.

## What is open
- Another way to a straight top, on paper only: leave the corner as it is and bring the shoulder forward to it, so that the top is one straight line from the white to 35 or 50 m ahead, at a slant to the far shoulder. From the recorded tops of today (Big 118 and 1, new waves): a slant of 6 to 9 degrees over 35 m or 4 to 6 over 50 m, in place of a bow that turns by 20 to 25; the shoulder comes forward by 2.1 to 2.4 m or 2.6 to 3.3 m; the corner goes back by less than half a metre. The map would need lanes further ahead than its 26 m.
- The early falls at the reef itself: why there, and whether they matter.
- The waves of today of Big seed 1, Medium 118 and Medium 1, for the tables.
- The price on a quiet machine.
- The bend between lanes under the foam, should it ever show.
