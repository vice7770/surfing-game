# The Wave Pool's wave: what it gives a surfer, and what it lacks

> **On the shelf since 2 January 2027, 01:36 UTC.** The owner: "I want you to work on the peeling wave, remove training that is old waves. We want the tubes only".
> This folder is about the other wave, the open one that the game calls Training; its new form is built and not offered. Nothing more is spent on it. What it found holds for the tube too: the speed of the crest itself decides whether
> today's surfer is carried (section 2), and a break that runs at 60 to 62 degrees suits plain hands (section 3).
> Left undone when it was put away: the rides on the game's own built sea and the last comparison of the two tips, seven of the nine fingerprints that show today's seas unchanged (the two compared were the same), types and page tests after the
> last commit, the independent reading, the whole suite. Speed, as far as ridden (M1, Medium at the limit of 30, size Medium, 100 s each, the hand of the page riding): today's pool 30.0, 30.0 and 30.0 real FPS, the new wave 29.7, 30.0 and 30.0.

Asked for by the owner on 1 January 2027, about 20:26 UTC: "I want the wave to be surfable and improved … Right the pool wave doesnt have angle or pull so the surfer cannot surf it."
Measured first, as ordered; nothing of the game is changed by this folder.

## What is counted, written down before the first count

- **The wave meant:** the pool's ordinary wave, the one the menu opens with (1.0, 1.25 and 1.5 m). The Peeling tube is not touched.
- **Angle** is two things.
  - *How steep the open face is* beside the white water: at 2, 6, 10 and 18 m along the crest from the white's end, the slope of the middle part of the face (from 20 to 80 per cent of its height) and its steepest metre. Of the sea's own water, without the game's steep wall.
  - *How the break runs:* the speed of the white's end over the ground, the crest's own speed, and the angle between them (sin = crest's speed / white's speed).
- **Pull** is what a surfer gets who only stands: how many seconds the wave carries them, how fast they go over the ground and through the water, and where on the face they are.
  A surfer is *carried* from the moment they stand until they fall, until the crest has passed them by 1.5 m, or until they have been slower than 3 m/s for a second.
- **The surfers** are today's, with the switches of the game's own page, let in before every wave at the place's own start and 6 and 12 m along from it. They paddle as the stability report's do (they sprint two
  seconds before the crest) and pop up at the game's own sign, or 0.2 s after it. From there every hand goes on from a copy of the same surfer. The hands do no trick; they see the ride as it was 0.2 s ago:
  `stand` holds nothing; `own` is the owner's start (weight forward until the board is fast, then the Low stance); `line-40`, `line-50`, `line-60` hold the nose so many degrees along the wave, counted from straight to the
  beach; `trim` holds the nose so far along that the board stays at one height of the face; `low-trim` is the same in the Low stance.
- **Beside it,** measured with the same program: Medium on the Canyon, of which the owner says that riding feels really good (seeds 118 and 1000, 150 s each).
- **Later crests:** a smaller crest between two waves counts from 0.08 m up.
- **The crest from above** is counted as `check/bend.py` of the whole waves does (place minus the straight line through 25 m on either side), so that one number means one thing on both computers.

Added while measuring (also before the counts they belong to):
- `keep-45` and `keep-35` hold the nose as `line` does, by a player who sees it swing and lets go in time. A trial pool's surfers lie with the nose 25 degrees along the wave, as a player would.
- `HANDS=counted`: the seven hands with which `claude/reef-start` counts the Canyon's starts, so that the pool and the Canyon are judged by the same rides; section 3 uses only them.

## What came out

### 1. Today's wave, and Medium on the Canyon beside it

Today's pool: 728 rides by 104 surfers, seven hands each; the Canyon at Medium: 84 rides by 12 surfers (seeds 118 and 1000, today's waves in sets).

| | Small 1.0 m | Medium 1.25 m | Big 1.5 m | Canyon, Medium |
|---|---|---|---|---|
| Surfers who stood | 24 of 30 | 32 of 40 | 48 of 48 | 6 of 14, 6 of 16 |
| **Pull:** seconds a surfer is carried who only stands, middle (range) | 1.9 (1.0 to 2.9) | 3.6 (2.6 to 4.9) | 4.6 (2.9 to 7.6) | 4.8 (3.4 to 9.4) |
| The best hand that holds a line, middle and longest | 2.0, 2.8 | 3.9, 4.8 | 5.2, 10.0 | 9.5, 17.9 |
| Rides carried 5 s or more, 10 s or more | 0 and 0 of 168 | 0 and 0 of 224 | 104 and 1 of 336 | 38 and 8 of 84 |
| The crest's own speed under the surfers, m/s | 4.0 | 4.8 | 5.1 | 5.5 |
| The wave's height under the surfers, m | 0.60 | 0.88 | 1.13 | 1.65 |
| **Angle:** the open face 6 m from the white, middle part, over the whole run | 7° | 8° | 10° | 27° and 23° (18° at 10 m) |
| The break runs along the line at, m/s; its angle | 5.7; 52° | 6.1; 55° | 7.2; 45° | 8.0 and 7.9; 43° |
| How far the crest lags beside the white | 5.2 m | 3.7 m | 3.1 m | none |
| Good waves with a smaller crest behind them, 30 m in from the start; how high it is | 9 of 14; 26 % | 13 of 14; 40 % | 12 of 14; 47 % | 8 of 12; 37 % and 8 of 15; 22 % |

- **The height goes within four seconds.** At Medium the wave is 1.1 m high with a face of 15 to 17 degrees when the white passes the start, 0.8 m and 7 to 8 degrees two to four seconds later, 0.6 m at the end.
  The crests cross a floor whose edge runs away at 71 degrees: they turn toward it and spread, and the tip gathers what the arms lose. `wave-pool-bed.md` saw that in October.
- **Most good waves have a small one behind them,** 4 to 5 s later (the table): the machine sends one plain sine of 10 s over 9 m of water, which can't stay whole on the reef. The M4 found the same on the Canyon (handoff item 84).
- **Nobody is carried:** 104 of 728 rides reach five seconds, all of them at Big; one reaches ten. Most end in a fall within a second or two after the board has run out of the wave.

### 2. What the surfer needs: a wave that runs fast enough

`MODE=slope` puts today's surfer on a wave that never changes (`FaceWater`: endless, no white water), so that only its height, its slope and its speed count. They paddle, stand up at the game's sign and hold one of six hands for up to 20 s.

| Height over depth | The crest's speed | Seconds stood by a surfer who only stands, by the face's steepest slope | Of the other rides: 5 s, 10 s | Longest |
|---|---|---|---|---|
| 1.0 m over 0.88 m | 4.3 m/s | 10° 2.2, 13° 2.8, 16° 2.5, 20° 2.7, 25° 2.5 | 0 and 0 of 25 | 2.7 s |
| 1.0 m over 1.30 m | 4.8 m/s | 10° 5.8, 12° 4.5, 14° 4.1, 17° 4.0, 20° 3.0 | 3 and 0 of 25 | 5.4 s |
| 1.25 m over 1.10 m | 4.8 m/s | 10° 4.7, 13° 4.6, 16° 3.8, 20° 3.0, 25° 3.3 | 0 and 0 of 30 | 4.5 s |
| 1.0 m over 1.60 m | 5.1 m/s | 10° 12.7, 12° 5.6, 14° 4.6, 17° 4.8, 20° 4.7 | 11 and 2 of 25 | 10.9 s |
| 1.5 m over 1.32 m | 5.3 m/s | 10° 6.8, 13° 4.8, 16° 4.6, 20° 4.3, 25° 3.3 | 7 and 0 of 30 | 8.0 s |
| 1.25 m over 1.62 m | 5.3 m/s | 10° 8.1, 12° 5.8, 14° 4.8, 17° 5.0, 20° 4.8 | 16 and 5 of 30 | still up at 20 s |
| 1.25 m over 2.00 m | 5.7 m/s | 12° 8.1, 14° 6.4, 17° 6.0, 20° 5.6; not lifted at 10° | 15 and 7 of 20 | still up at 20 s |
| 1.8 m over 1.58 m | 5.8 m/s | 10° 7.9, 13° 5.6, 16° 5.4, 20° 5.3, 25° 4.7 | 15 and 7 of 30 | still up at 20 s |
| 1.5 m over 1.95 m | 5.8 m/s | 10° 9.6, 12° 7.2, 14° 5.9, 17° 5.7, 20° 5.6 | 20 and 11 of 30 | still up at 20 s |
| 1.5 m over 2.40 m | 6.2 m/s | 12° 2.9, 14° 8.4, 17° 9.1; not lifted at 10° and 20° | 5 and 2 of 15 | 19.9 s |
| 2.2 m over 1.94 m | 6.4 m/s | 10° 9.0, 13° 7.1, 16° 6.5, 20° 6.3, 25° 6.7 | 16 and 12 of 30 | still up at 20 s |
| 1.8 m over 2.34 m | 6.4 m/s | 10° 11.6, 12° 8.0, 14° 7.4, 17° 6.9, 20° 6.5 | 20 and 13 of 25 | still up at 20 s |
| 1.8 m over 2.88 m | 6.8 m/s | 14° 2.2; not lifted at 10, 12, 17 and 20° | 0 and 0 of 5 | 2.2 s |
| 1.0, 1.25, 1.5 and 1.8 m over twice the height | 5.4 to 7.3 m/s | the paddler is never lifted, at any slope from 8 to 20° | | |

All rides of the table, the surfer who only stands among them, by the speed of the wave's crest:

| The crest's speed | Rides | Reach 5 s | Reach 10 s |
|---|---|---|---|
| under 4.9 m/s | 96 | 4 | 0 |
| 4.9 to 5.5 m/s | 102 | 40 | 8 |
| 5.5 to 5.9 m/s | 96 | 63 | 25 |
| 5.9 m/s and more | 90 | 53 | 28 |

- **It is the wave's own speed that carries them, more than its height or its steepness.** A low wave over deeper water does as well as a high one over shallow water, if it runs as fast. The speed is the square root of g times
  the depth plus the height.
- **Gentle is better than steep for the start.** From 5.3 m/s on, a surfer who only stands goes on for 7 to 12 s on a face of 10 degrees where that lifts them, for 3 to 7 on 20 to 25: standing up takes 1.2 s, and in that time a
  steep face throws the board out onto the flat water in front. There it slows down, and the wave reaches a surfer who goes 2 to 4 m/s through the water, where today's balance has nothing left.
- **Too deep is no good either:** over a depth of 1.6 times its height the higher waves lift the paddler only at some slopes (1.5 m at three of five, 1.8 m at one of five), over twice its height no wave does.
- So today's pool lacks the speed first (4.0, 4.8 and 5.1 m/s under the surfers, the Canyon 5.5), and then the face.
- **How fast the same hands get along the crest** says which angle of the break they can stay ahead of. On 1.5 m over 1.95 m: 2.0 to 3.6 m/s along a crest that runs at 5.8, so a break whose line lies 58 to 71 degrees from the crests; on
  1.8 m over 2.34 m 2.8 to 4.5 m/s, 55 to 66 degrees. A line of 60 to 62 degrees suits them; 50 to 55 overtakes them. (A player who turns and pumps goes faster than these hands.)

### 3. Trial pools

`scripts/pool-bench-sea.ts` (`BENCH=` of `pool-wave.ts`) is a pool on the bench: the game's own solver, a level machine floor, a climb, a V-shaped line behind which the white may begin, and waves that leave the machine in
their lasting form every 10 s. Nothing of the game's pool is in it. The lengths of a climb are counted along the waves' path; H is the wave's height at the machine.

**What the floor does to the face.** A strip one metre wide, the wave 1.5 m high at the machine, the line at 60 degrees from the crests (`tools/strip.ts`; 101 floors in the last two sweeps); middle and steepest slope:

| Machine's floor, climb, depth at the line | Face 1 m from the white | 2 m | 6 m | 10 m | Crest at 2 m, m/s | The crest hangs back at the line by |
|---|---|---|---|---|---|---|
| 2.4 m, 1 in 40 to 1.8 m | 17, 20° | 15, 18° | 13, 15° | 12, 14° | 5.4 | 0.8 m |
| 3.0 m, 1 in 14 to 1.8 m | 18, 20° | 16, 18° | 11, 12° | 10, 11° | 6.2 | 0.2 m |
| 3.0 m, 1 in 30 to 1.8 m | 20, 23° | 19, 21° | 15, 16° | 13, 15° | 5.5 | 1.4 m |
| 3.0 m, 1 in 30 to 1.65 m | 24, 27° | 21, 24° | 17, 19° | 14, 17° | 5.5 | 1.8 m |
| 3.0 m, 1 in 40 to 1.65 m | 25, 29° | 23, 25° | 20, 22° | 17, 20° | 5.3 | 3.1 m |
| 3.3 m, 1 in 20 to 1.65 m | 24, 27° | 21, 23° | 16, 18° | 12, 14° | 5.9 | 1.2 m |
| 3.3 m, 1 in 40 to 1.65 m | 26, 30° | 24, 27° | 22, 24° | 20, 23° | 5.4 | 4.4 m |

- **A steeper pocket is paid with a crest that hangs back beside the white.** The floor that makes the face steep also slows the crest, and it does so first where the white comes next. (The owner has said twice of the Canyon that a bent
  wave looks wrong.)
- In the pool with two arms the faces come out at about four fifths of the strip's.

**The seven hands of the Canyon's counts** (`HANDS=counted`; `src/dev/surfDrives.ts`, as `claude/reef-start` counts the Canyon's starts): nothing, two that hold a stance, two that steer a line, two that surf by the wave with the Low
stance held. Each surfer who stands is ridden by all seven for 14 s. Trial pools: five waves, three waiting places: 16, 19 and 22 m from the pool's middle, which is 8 to 14 m past the end of the straight tip, and 14 to 21 m before the
line, the nose 25 degrees along the wave. Today's pool: from today's start. *Down:* fallen. *Still up:* on the board and the crest not more than 2 m past them. *Held:* until the one or the other. The last columns are the wave's.

Three kinds of reef, all with the machine's floor 2 H deep:
- **short:** 1 in 30 to a level top 1.1 H deep, where the white begins;
- **long:** 1 in 40; the white begins where it is 1.2 H deep, and the floor climbs on behind it to 0.88 H;
- **step:** 1 in 30 to a shelf of 1.5 H, then 1 in 7 to a top of 0.8 H: the kind of reef that makes the Canyon's steep wall.

The line lies at 60 degrees where nothing else is said.

| Pool | Stood | Rides | Down by 5 s | Still up at 9 s | Held, s: quarter, middle, three quarters | Crest, m/s | Height, m | Face at 2, 6, 10 m | White along the line, m/s; angle | Crest from above: most ahead, most behind, m |
|---|---|---|---|---|---|---|---|---|---|---|
| The Canyon, Medium, seed 118 | 4 of 10 | 28 | 14 % | 54 % | 6.2, 9.6, 11.3 | 5.5 | 1.55 | 40, 30, 18° | 8.0; 44° | +2.0, -2.2 |
| Today's pool, Small 1.0 m | 6 of 6 | 42 | 100 % | 0 % | 1.9, 2.1, 2.3 | 4.0 | 0.56 | 9, 7, 5° | 5.3; 55° | +5.2, -7.7 |
| Today's pool, Medium 1.25 m | 6 of 6 | 42 | 100 % | 0 % | 3.6, 3.8, 4.1 | 4.8 | 0.87 | 9, 8, 7° | 6.1; 54° | +4.8, -6.0 |
| Today's pool, Big 1.5 m | 6 of 6 | 42 | 95 % | 0 % | 4.0, 4.1, 4.3 | 4.8 | 1.19 | 11, 9, 9° | 7.2; 45° | +5.6, -6.5 |
| 1.25 m, short | 15 of 15 | 105 | 77 % | 2 % | 4.1, 4.4, 4.9 | 4.7 | 1.20 | 17, 13, 11° | 6.0; 59° | +1.7, -1.5 |
| 1.25 m, long | 13 of 15 | 91 | 65 % | 4 % | 4.5, 4.8, 5.2 | 4.7 | 1.22 | 16, 13, 11° | 6.0; 59° | +1.8, -1.5 |
| 1.5 m, short | 15 of 15 | 105 | 35 % | 8 % | 4.6, 5.3, 6.2 | 5.0 | 1.50 | 17, 14, 12° | 6.5; 56° | +1.4, -1.9 |
| 1.5 m, short, top 1.2 H deep | 12 of 15 | 84 | 30 % | 0 % | 4.9, 5.4, 6.1 | 5.3 | 1.42 | 16, 13, 11° | 6.4; 60° | +1.2, -1.6 |
| 1.5 m, short, 62° | 14 of 15 | 98 | 27 % | 10 % | 4.7, 5.4, 6.2 | 5.1 | 1.46 | 17, 14, 11° | 6.5; 56° | +1.5, -1.7 |
| 1.5 m, as long, but 1 in 30 | 10 of 15 | 70 | 43 % | 4 % | 4.8, 5.2, 5.7 | 5.0 | 1.50 | 16, 13, 11° | 6.4; 63° | +2.0, -1.6 |
| **1.5 m, long** | 15 of 15 | 105 | 0 % | 19 % | 5.3, 5.7, 8.4 | 5.2 | 1.54 | 16, 14, 12° | 6.5; 56° | +1.7, -1.8 |
| 1.5 m, long, 62° | 15 of 15 | 105 | 1 % | 19 % | 5.3, 5.9, 6.9 | 5.2 | 1.52 | 16, 14, 12° | 6.4; 57° | +1.9, -1.7 |
| 1.8 m, short | 15 of 15 | 105 | 2 % | 18 % | 4.9, 6.0, 8.1 | 5.5 | 1.83 | 19, 16, 13° | 7.3; 53° | +1.8, -2.5 |
| 1.8 m, short, top 1.2 H deep | 14 of 15 | 98 | 40 % | 1 % | 1.3, 5.3, 6.5 | 5.7 | 1.85 | 17, 14, 12° | 7.3; 54° | +1.3, -1.8 |
| **1.8 m, long,** 62° | 13 of 15 | 91 | 2 % | 20 % | 5.6, 6.7, 7.9 | 5.7 | 1.88 | 18, 15, 13° | 6.9; 58° | +1.8, -2.1 |
| 1.8 m, step | 13 of 15 | 91 | 85 % | 0 % | 0.7, 1.3, 4.3 | 5.4 | 1.73 | 21, 15, 11° | 7.3; 59° | +3.8, -2.3 |
| 1.8 m, step, 50° | 9 of 15 | 63 | 100 % | 0 % | 0.3, 0.5, 2.3 | 5.3 | 1.56 | 25, 18, 14° | 7.9; 52° | +3.4, -2.4 |
| 1.8 m, step, 45° | 11 of 15 | 77 | 91 % | 0 % | 0.4, 0.7, 3.2 | 5.4 | 1.56 | 26, 20, 15° | 8.5; 47° | +2.8, -2.7 |
| 2.1 m, short, 62° | 15 of 15 | 105 | 30 % | 9 % | 1.2, 5.2, 7.0 | 6.0 | 2.14 | 20, 17, 14° | 7.6; 55° | +2.1, -2.4 |
| **2.1 m, long,** 62° | 15 of 15 | 105 | 8 % | 19 % | 5.4, 6.7, 7.6 | 6.1 | 2.21 | 19, 17, 15° | 7.6; 55° | +2.1, -2.4 |

(The M4's own count on the Canyon from today's start, before the whole waves: Medium 98 rides, 13 % down by 5 s, 48 % still up at 9 s; Big 133 rides, 23 % and 34 %.)

- **The long reef carries at all three sizes from 1.5 m up,** and from one and the same place: 19 m from the middle and 17 m before the line nobody was down by 5 s at 1.5 m (35 rides), 1.8 m (35) and 2.1 m (35), and 17, 14 and 26 % were
  still up at 9 s. The short reef does as well only at 1.8 m.
- **It is the gentle climb that helps, by a second or so.** The same reef at 1 in 30 drops 43 % within five seconds, at 1 in 40 none. Read the shares with the seconds beside them: the middle ride is held 5.2 and 5.7 s, the better quarter
  5.7 and 8.4. The line's angle (60 or 62 degrees) and a deeper top change little or make it worse.
- **Speed decides here too.** At 1.25 m the crest runs at 4.7 m/s under the surfers and two rides in three are down within five seconds on either reef.
- **A steep reef at the start throws them off.** On the step reef the wave is 21 to 26 degrees steep beside the white, and more than half of the surfers are down within two seconds of standing up, at 60, 50 and 45 degrees alike. The
  Canyon has such a reef too, but its surfers get up before it, on an even floor, and meet the steep part when they are already running.
- **The Canyon still holds longer:** 54 % up at 9 s against 19 and 20. Its face is twice as steep. What is missing in the trials is that steep part *after* the start (see "Open").
- **What ends the rides on the long reef:** in their last second the boards go 1.3 to 5.4 m/s through the water. The hands that only stand or hold a stance have run out 4 to 8.5 m in front of the crest, the nose 12 to 39 degrees along. The
  hands that hold a line are passed by the crest with the nose 51 to 86 degrees along. Both are the hands' own doing: a player turns back up, or down.
- **The crest from above** is straighter than today's pool in every trial, and the long reef's is straighter than Medium on the Canyon.
- **No smaller crests worth the name:** on the long reef at 1.5 m none at the twelve places where the water is written down; at 1.8 and 2.1 m one of 6 per cent of the wave's height at one place. Today's pool has them at 9 and 10 of the
  twelve, up to half as high as the wave.

**Tried and left:** the advisor's own first floor (2.7 m, 1 in 14 to 1.8 m): a straight crest and a face of 13 degrees, which lifts nobody; a machine's floor of 1.6 H for a wave of the same height (3b takes it, with the wave a little higher); breaking in water 0.9 m deep; one floor for all sizes at one
water level; waves of 1.0 and 1.25 m (too slow); surfers who wait 20 m and more along from the tip, as in today's pool: the gentle face there lifts nobody.

### 3b. A second round: what comes after the start, the machine's floor, the tip

The same hands again, on the long reef. First from the three places above:

| Pool | Stood | Rides | Down by 5 s | Still up at 9 s | Held, s: quarter, middle, three quarters | Crest, m/s | Height, m | Face at 2, 6, 10 m | White along the line, m/s; angle | Crest from above: most ahead, most behind, m |
|---|---|---|---|---|---|---|---|---|---|---|
| **1.5 m, long** | 15 of 15 | 105 | 0 % | 19 % | 5.3, 5.7, 8.4 | 5.2 | 1.54 | 16, 14, 12° | 6.5; 56° | +1.7, -1.8 |
| 1.5 m, long, 1 in 10 from 32 m along | 15 of 15 | 105 | 0 % | 13 % | 5.2, 5.8, 7.4 | 5.3 | 1.53 | 19, 14, 11° | 6.5; 58° | +2.8, -2.3 |
| 1.5 m, long, machine's floor 1.7 H | 13 of 15 | 91 | 14 % | 16 % | 5.3, 5.9, 7.6 | 5.1 | 1.41 | 15, 13, 12° | 6.3; 62° | +1.2, -1.3 |
| **1.8 m, long,** 62° | 13 of 15 | 91 | 2 % | 20 % | 5.6, 6.7, 7.9 | 5.7 | 1.88 | 18, 15, 13° | 6.9; 58° | +1.8, -2.1 |
| 1.8 m, long, 1 in 10 from 32 m along | 15 of 15 | 105 | 4 % | 10 % | 5.3, 6.3, 7.7 | 5.7 | 1.90 | 21, 16, 12° | 7.3; 54° | +3.1, -2.5 |
| 1.8 m, long, 1 in 14 from 32 m along | 15 of 15 | 105 | 4 % | 10 % | 5.2, 6.4, 7.7 | 5.7 | 1.91 | 23, 17, 14° | 7.3; 53° | +3.1, -2.8 |
| 1.8 m, long, the line turns to 50° and the floor climbs 1 in 7 | 15 of 15 | 105 | 4 % | 11 % | 5.3, 6.1, 7.5 | 5.7 | 1.90 | 21, 18, 15° | 7.4; 53° | +2.7, -3.1 |
| 1.8 m, the same, 45° | 15 of 15 | 105 | 9 % | 10 % | 5.3, 5.9, 7.3 | 5.6 | 1.90 | 21, 18, 16° | 7.4; 53° | +2.6, -2.9 |
| 1.8 m, long, machine's floor 1.7 H | 15 of 15 | 105 | 15 % | 10 % | 5.5, 6.3, 7.1 | 5.7 | 1.77 | 16, 14, 12° | 6.7; 59° | +1.5, -1.3 |
| **2.1 m, long,** 62° | 15 of 15 | 105 | 8 % | 19 % | 5.4, 6.7, 7.6 | 6.1 | 2.21 | 19, 17, 15° | 7.6; 55° | +2.1, -2.4 |
| 2.1 m, long, machine's floor 1.7 H | 15 of 15 | 105 | 20 % | 17 % | 5.4, 6.7, 7.7 | 6.0 | 2.09 | 17, 15, 14° | 7.5; 55° | +1.7, -1.5 |

- **A steeper reef further along does not keep the surfers up longer.** Three ways were ridden. Where the line stays at 60 degrees and the floor climbs 1 in 10 or 1 in 14 from 32 to 52 m from the middle on, 10 to 13 % are still up at 9 s in
  place of 19 and 20. Where the line turns as well, to 50 or 45 degrees with the Canyon's own step of 1 in 7, 10 and 11 %: the face is steeper, but the white catches the surfers up.
- **A shallower floor at the machine makes the crest straighter, but takes some of the wave's height,** and at the same height at the machine fewer are carried.

So the shallower floor was tried again with a wave a little higher at the machine, which stands as high beside the white as before. Everything is in wave heights: the machine's floor 1.59 H deep, the climb 1 in 40, the white from 1.125 H,
the level top 0.825 H. And the straight tip in the middle was tried half as long (from the middle to its end 4 m in place of 8). Nine places this time: 8, 11 and 14 m past the end of the tip, each at three distances before the line (12 to 23 m);
three waves, seven hands, 189 rides a pool, every surfer stood. **The rules were written down before the rides:** the shallower floor is taken unless at some size more than 3 in 100 fewer are
up at 9 s or more than 3 in 100 more are down by 5 s; the short tip likewise.

| Pool | Stood | Rides | Down by 5 s | Still up at 9 s | Held, s: quarter, middle, three quarters | Crest, m/s | Height, m | Face at 2, 6, 10 m | White along the line, m/s; angle | Crest from above: most ahead, most behind, m |
|---|---|---|---|---|---|---|---|---|---|---|
| 1.5 m over 2.0 H, tip 4 m | 27 of 27 | 189 | 10 % | 17 % | 4.9, 5.4, 8.1 | 5.1 | 1.51 | 17, 14, 12° | 6.5; 57° | +1.4, -1.7 |
| 1.6 m over 1.6 H, tip 4 m | 27 of 27 | 189 | 1 % | 21 % | 5.4, 5.8, 8.7 | 5.2 | 1.50 | 16, 14, 13° | 6.3; 61° | +1.2, -1.4 |
| **1.6 m over 1.6 H, tip 8 m** | 27 of 27 | 189 | 0 % | 23 % | 5.5, 6.0, 8.7 | 5.2 | 1.52 | 16, 14, 13° | 6.3; 61° | +1.3, -1.2 |
| 1.8 m over 2.0 H, tip 4 m | 27 of 27 | 189 | 1 % | 18 % | 5.3, 6.0, 7.3 | 5.6 | 1.88 | 18, 15, 13° | 7.3; 54° | +1.7, -2.0 |
| 1.92 m over 1.6 H, tip 4 m | 27 of 27 | 189 | 1 % | 20 % | 5.6, 6.1, 7.5 | 5.7 | 1.86 | 17, 15, 14° | 7.2; 55° | +1.5, -1.5 |
| **1.92 m over 1.6 H, tip 8 m** | 27 of 27 | 189 | 4 % | 20 % | 5.7, 6.3, 7.8 | 5.7 | 1.89 | 17, 15, 14° | 7.2; 55° | +1.6, -1.4 |
| 2.1 m over 2.0 H, tip 4 m | 27 of 27 | 189 | 15 % | 15 % | 5.2, 6.1, 7.2 | 6.0 | 2.22 | 19, 17, 15° | 7.7; 55° | +1.9, -2.5 |
| 2.24 m over 1.6 H, tip 4 m | 27 of 27 | 189 | 9 % | 18 % | 5.7, 6.5, 7.3 | 6.0 | 2.22 | 18, 16, 15° | 7.6; 57° | +1.7, -1.5 |
| **2.24 m over 1.6 H, tip 8 m** | 27 of 27 | 189 | 15 % | 26 % | 5.8, 6.6, 9.1 | 6.1 | 2.24 | 18, 16, 15° | 7.6; 56° | +1.9, -1.5 |

- **The shallower floor is taken.** It carries as many or more at every size, and beside the white the crest hangs back by 0.4 to 0.8 m in place of 2.0 to 2.3 (`tools/one-line.py`). The owner has said of the Canyon that a bent wave looks wrong.
- **The short tip is not taken.** At the two smaller sizes both tips carry alike; on the largest wave 18 in 100 are up at 9 s with the short one, 26 with the long one (but 9 and 15 in 100 are down by 5 s).
- **It is the hands that surf by the wave that stay up,** the more so the higher the wave: 41 and 37 % of their rides are up at 9 s on the smallest, 67 and 44 on the middle one, 59 and 81 on the largest; of the five that hold a stance or a
  line 0 to 33, 0 to 15 and 4 to 15 %.
- No smaller crest at any of the twelve places where the water is written down, at any of the three sizes.
- The start: 11 m past the end of the tip and 17 m before the line nobody was down by 5 s at any size (21 rides each); 8 m past it and 14 m before the line the largest wave throws two in three off (21 rides).

### 4. Real pools and real surfers, read at the sources

| | |
|---|---|
| Everyday surfers, 39 of them in 60 sessions, waves about chest high ([Barlow and others 2014](https://eprints.leedsbeckett.ac.uk/id/eprint/70)) | fastest moment of a session 6.1 ± 1.2 m/s; a ride 13.0 ± 5.0 s and 54.8 ± 25.4 m |
| A former world champion in the Surf Lakes pool at Yeppoon ([Valizadeh and others 2022](https://icce-ojs-tamu.tdl.org/icce/article/view/12678)) | three of four rides begin at 8.3 m/s and end at about 6.1 or less; the longest measured is 60.7 m; the wave 1.99 m high, its face 1.63 m |
| The Surf Ranch's wave ([Feddersen and others 2024](https://falk.ucsd.edu/pdf/Feddersen_etal2024JFM_revised.pdf)) | a single wave in its lasting form, about 2.25 m high, running at 6.7 m/s; height over depth 0.6 before the reef |
| A patent for the reef of a surf pool ([US 10,207,168](https://patents.google.com/patent/US10207168B2/en)) | the break runs best at 45 to 55 degrees, 30 is hard, 70 easy; the reef climbs 1 in 6 to 1 in 15; under 1 in 25 the wave spills |
| Wavegarden Cove's data sheets, 46 modules ([the smallest](https://wavegarden.com/?p=7468), [the turning waves](https://wavegarden.com/?p=7474)) | the smallest of the ten sheets read is 1.3 m high and 15 s long, those made for turns are 1.7 to 1.9 m and 14 to 15 s |

- So waves for turns are 1.6 to 2.25 m high in the real pools read here, and the one whose speed is published runs at 6.7 m/s and comes as a single wave in its lasting form. Ours are 1.0 to 1.5 m, run at 4.0 to 5.1 m/s under
  the surfers, and come as one endless sine.

## What was missing, and what the chosen reef gives

| | Today's pool (Small, Medium, Big) | The chosen reef (1.6, 1.92, 2.24 m at the machine) | Medium on the Canyon |
|---|---|---|---|
| The crest's speed under the surfers, m/s | 4.0, 4.8, 4.8 | 5.2, 5.7, 6.1 | 5.5 |
| The face 6 m from the white | 7, 8, 9° | 14, 15, 16° | 30° (seed 118; 23 to 30° over the runs) |
| The wave's height under the surfers, m | 0.6, 0.9, 1.2 | 1.5, 1.9, 2.2 | 1.6 |
| Counted hands down by 5 s | 100, 100, 95 % (42 rides each) | 0, 4, 15 % (189 rides each) | 14 % (28 rides) |
| Counted hands still up at 9 s | none | 23, 20, 26 % | 54 % (28 rides; 48 % of the M4's 98) |
| Smaller crests behind the good waves | at 10, 9 and 10 of 12 places | at none of 12 | on half of the good waves (today's waves) |
| The crest from above, most ahead and behind | 5 to 6 m, 6 to 8 m | 1.3 to 1.9 m, 1.2 to 1.5 m | 2 to 3 m, 2 to 3 m |

![The crest from above, once a second: today's pool at Big, and the long reef at 1.5 and 1.8 m](pictures/lines.jpg)

![The wave's section 2 m from the white, height and length at one scale](pictures/faces.jpg)

## What is built

One switch, `poolRun=on`, off at first: today's pool stays as it is without it, and it never goes into an online room. `?without=oldpool` plays it with the page's own list (the light of the Canyon's water, `poolSky=all`, comes with that word).
It stands on `claude/try-waves`, because the pool's machine is the M4's own class `WholeSea` with a single wave. Two branches: `claude/pool-run` (the sea) and, on top of it, `claude/pool-page` (the page).

1. **The reef, the machine and the start** in two new files, `src/wave/poolRun.ts` (the floor at each size, the line, the tank, the machine, the waiting place) and `src/wave/PoolRunHold.ts` (the white waits for the line and tells the foam where
   it runs, on both arms). Everything is counted in wave heights, so one drawing serves all sizes: the machine's floor 1.59375 H deep, the climb 1 in 40, the white from 1.125 H, the level top 0.825 H, the line at 60 degrees, half of the
   straight tip 8 m, one wave every 10 s. The surfer waits 11 m past the tip's end and 17 m before the line, the nose 25 degrees along the open face.
2. **The sizes 1.6, 1.9 and 2.2 m** (`POOL_RUN_FACES`, the wave at the machine) in place of 1.0, 1.25 and 1.5: under 1.5 m the wave is too slow for the surfer on any floor tried. The real pools read in section 4 make their waves for turns 1.7 to
   2.25 m high. The owner decides.
3. **The wiring,** small changes behind the switch, in `SurfZoneSimulation.ts`, `SurfZoneRunner.ts`, `Bathymetry.ts` (`createSpot` only), `pool.ts`, `poolSizes.ts`, `wholeSea.ts` (`fill` takes the length of its start), `BoussinesqSolver.ts` and
   `surfZoneState.ts` (one number in the hand-over); on the page's side `PhysicalMode.ts`, `main.ts`, `devTools.ts`, `index.html`'s list, `SurfConditions.ts`, `Logbook.ts`, `lessonWave.ts` and three menu pages. Not touched: `GpuBoussinesq.ts`,
   `CanyonHold.ts`, the foam engine's own files, the steep wall's.
4. **The live foam engine** on both arms, as on the Canyon, and the lace it leaves on the water.

Surf School's lessons keep today's wave: each lesson builds its sea from its own recording, and `lessonWave.ts` says so for good.

**Three faults found on the way, each cured with a test that failed first:**
- *A second crest on the third and fourth wave after the start.* The sea's start runs one column of water from rest for 75 s; its surge comes back from the beach 105 to 115 s after it and rode on the back of two waves of the largest size (14 and
  9 % of their height). With 150 s it is gone at every size.
- *A copied sea that parted from its original.* `BoussinesqSolver.viscosityPeak`, the largest eddy viscosity of the last step, bounds the next step's length and was not handed over. The copy took one short step where the sea took two: up to
  1.5 cm apart after 5 s. With it both are the same to the last bit for the 20 steps compared. It is handed over for the new pool only, so that today's seas stay as they are; whether the other places should have it is the M4's to decide.
- *A flat, beige sheet of foam with square corners behind every crest.* The lace that the live foam leaves on the water is drawn only where the place's water carries the mark `canyonFoam`. The new pool had the pieces without the mark.

### Ridden in the real page

The two hands that surf by the wave, with the page's own controls: they paddle in from the game's own start, sprint two seconds before the crest, stand up at the game's sign and steer (`tools/ride.mjs`, `tools/page-hand.ts`; Medium graphics,
1440 by 810, the sea on the graphics card). Six rides each: a first look, no count.

| | Stood | How long they stayed up, s | In the middle |
|---|---|---|---|
| Today's pool, Medium | 5 of 6 | 1.6, 1.7, 3.4, 3.9, 4.4 | 3.4 |
| The new wave, Small | 6 of 6 | 6.0, 6.4, 8.1, 8.4, 8.6, 12.6 | 8.3 |
| The new wave, Medium | 6 of 6 | 2.9, 5.5, 5.5, 5.6, 14.0, 20.0 | 5.6 |
| The new wave, Big | 6 of 6 | 3.1, 5.0, 9.3, 11.0, 25.0 (ended there), 25.2 | 10.2 |

## Open

- **A steeper wall after the start:** still what the Canyon has and this pool lacks. Steeper reefs further along did not do it (3b). What is left to try is the game's own steep wall (`SteepFaceTracker`), one for each arm; its files are open on
  the M4 (`claude/reef-line`).
- Every ride here is a fixed hand's: no pumping, no turning back. How it feels is the owner's to say.
