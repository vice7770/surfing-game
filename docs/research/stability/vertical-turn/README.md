# The board standing on a steep face, and the quick turn at the top

The owner's question of 2026-12-23, with a still of clip 51: on a wave as steep as that one, can our surfer go straight up it with the board standing, and turn quickly at the top? If not, what stops them, the wave or the surfer's movements?

## The test

Dev only; nothing in the game changes and no game file is edited.

- **The wave**, `src/wave/pool/SteepFace.ts`: straight crest, 2.4 m high over 3 m of depth, no lip and no foam. The top of the face stands at 22, 40, 60 or 80 degrees. In the wave's own frame the water runs up the face along the surface, 7.3 m/s at the foot and about 2.4 m/s at the crest (Bernoulli), and the shape travels at 7.28 m/s toward the beach. Two cross-sections, both within what can be read from the clip: `bend` (low third gentle, then a tight bend; tightest radius 0.97 m at 80 degrees) and `round` (one even arc; 2.67 m at 80 degrees).
- **What the board feels**, three ways (`contact`): `square` measures depth square to the surface, with a push of the right size and direction, and is the one to believe on a steep face; `game` looks straight up and down for the surface as the game does; `sea` is `game` with the game's own flow under a wave, used for the control alone.
- **The surfer** is the one in the owner's game, with the owner's switches. The hands (`src/dev/faceDrive.ts`) make two turns with a pause: up the wave, the stick centred, then full stick back near the top, in Crouch, Compress, standing tall or Compress let go on the way, with nothing, Snap, Snap held or the press of the back foot at the top.
- **The bench**: `scripts/vertical-turn.ts`. **Pictures from the beach side**: `vertical-turn.html` (`src/dev/verticalTurn.ts`), the same ride to the last digit.

## What is counted

- **Nose up**: the board's nose from level, in the world. It counts only while the surfer is with the board (weight within 20 cm of its middle line, legs bent, the body within 0.3 m of its posture), the board is wet, below the crest and no more than 15 cm under the water, and its deck lies within 37 degrees of the water under it. "Straight up the face" also asks for the nose within 45 degrees of the steepest way up. Boards thrown over the top or by their nose point at the sky too; they are counted apart, and so are boards the wave swallows with the nose up (more than 25 cm under).
- **The turn back** runs from the tick the stick goes over. "Quickest" is the nose's own swing in space over a tenth of a second.
- **Speeds**: over the ground, and through the water that runs up the face. They differ much here.
- **The front of the wave**: a turn counts as made on the face only while the board is ahead of the crest. Many turns at the top cross it and are made on the wave's back.

## Step 1, measured

Each row: a search on one wave (`square`; 250 random plans, then six rounds of small changes to the best twelve, 670 rides; speeds 6 to 10.5 m/s over the ground, starts 1.5 to 8 m ahead of the crest, nose 0 to 60 degrees from the beach). Seed 3. Nose, height and speeds at the same moment.

| Top of the face | Shape | Nose up, most | At what height | Speed, ground / through the water | Stick back | Still up 1 s / 2 s later, on the face | Quickest tenth of a second of those | Most the nose swung, those |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 22 | bend | 35 | 95 % | 5.6 / 1.8 m/s | 418 | 113 / 17 | 256 deg/s | 136 deg |
| 22 | round | 42 | 92 % | 2.8 / 3.3 | 451 | 91 / 15 | 215 | 121 |
| 40 | bend | 21 | 51 % | 5.9 / 5.9 | 329 | 1 / 1 | 215 | 72 |
| 40 | round | 21 | 98 % | 5.6 / 5.4 | 364 | 10 / 2 | 309 | 136 |
| 60 | bend | 26 | 19 % | 4.6 / 4.6 | 50 | 0 / 0 | none | none |
| 60 | round | 23 | 7 % | 4.2 / 3.9 | 160 | 0 / 0 | none | none |
| 80 | bend | 32 | 3 % | 3.4 / 3.1 | 109 | 0 / 0 | none | none |
| 80 | round | 32 | 1 % | 3.7 / 3.4 | 102 | 0 / 0 | none | none |
| the clip | | 65 to 90 (78 in the still) | the lip | | | yes | about 360 | about 180 in half a second |

The nose got to 60 degrees below level in 16 rides, all on 80 degrees and all of them falls. On 60 and 80 degrees the nose is never up with the board on the water in the upper half of the face, and half the surfers are down within 3 s, by the balance (510 to 628 of 670).

The control: with the game's own flow on 22 degrees (`sea`, bend, 670 rides) the nose goes to 46 degrees up at 90 % of the height; 7 of 479 are up on the face 1 s after the stick back.

**Handed the climb for free** (`u1`): the surfer starts 6.5 m ahead of the crest with the nose already 120 to 180 degrees round, at 2 to 8 m/s, 640 rides a steepness. Nose up with the board on the water: 55 degrees (22, 89 % of the height), 48 (40, 55 %), 45 (60, 45 %), 37 (80, 21 %). The nose does go to 70 to 89 degrees on 60 and 80, but the board is then 25 to 40 cm under, measured as the bench did then, which at these slopes is about 40 to 70 cm square to the surface: the wave runs over it. (Corrected in step 2: the bench had multiplied the depth by the cosine of the slope. The table above is hardly touched, since its steep rows are at the foot. These counts were not run again.) Still up 1 s after the stick back: 58, 61, 2 and 0.

**What the ride on 80 degrees looks like** (bend, start 8.0 m/s, nose 64 degrees round, 8.3 m ahead): at 1.68 s the board is at 25 % of the height, nose 93 degrees round (along the wave), the surfer leaned 52 degrees toward the wave where 31 were asked. The slope under the board goes from 30 to 80 degrees in the next 0.27 s. The lean goes on to 70, the weight on the feet falls from 0.78 to 0.01 of body weight, the body is in the wave and the deck faces it, and at 2.02 s they fall.

## Worked out

- The way round the bend: a board that points straight up this wave runs along its shape at its speed through the water plus the water's own 7.3 m/s at the foot. At 2 m/s through the water that asks for some 9 g round a bend of 1 m, and 3 g round one of 2.7 m.
- The game's flow under a wave (all of the surface's rise as upward flow) would be 41 m/s on a face of 80 degrees, and depth read straight up and down is over-counted. A steep face in the game needs a flow along the surface and depth square to it.

## Limits

The wave is equally steep all along its crest. The clip's is steep in a strip a few metres wide beside the foam and gentler further along, so the real surfer climbs where it is gentler and meets the steep part near the top. No lip and no foam. Two cross-sections, one height, one speed.

## Step 2: the fair ride

**The strip** (`src/wave/pool/SteepStrip.ts`). Beside the foam the top of the face stands at 80 degrees, at 2, 4, 8 and 12 m along it at 70, 55, 30 and 22 (the last two are guesses), all at the same height of 2.4 m, and the whole thing runs along the crest at 6 m/s. The surfer starts high on the gentle part, 4 to 12 m from the foam, goes down and along, and turns at the foot. In the foam itself (under 0 m) the test has no wave to speak of, so nothing counts there from the searches `m1` on. All rides 5 to 6 s, steps of 1/60 s.

**A. The surfer in the owner's game** (`h1`, `h2`; 4,440 rides on two shapes, both ways; seeds 21 and 31).

- 2,104 reach the foot at 7 to 11 m/s through the water. 236 of all are still up when the water under the board first stands at 40 degrees, and they fall a median 0.3 to 0.5 s later.
- The nose passes 45 degrees up with the board on the water in the upper half of the face in 3 rides (most 54, at 99 % of the height) and 60 degrees in none.
- The ordinary fall (six drawn by lot of 618 that were fast at the foot and end by the balance; median 0.85 s after the foot): they come up the first gentle part along the wave with the stick let go and asked to stand upright. In 0.3 to 0.5 s the water under them goes from 0 to between 15 and 30 degrees and their speed through it from 7 to 2 or 3 m/s. Their lean from the world's vertical stays or grows toward the wave, so their body goes from 30 to 60 or 70 degrees off square to the water, and they go into the face. One of the six goes over behind the foam instead.

**B. The board with a surfer who can't fall** (`src/dev/stiffRide.ts`, `scripts/vertical-turn-stiff.ts`; a test and never a cure). The body is a stiff load of 73 kg in Compress, square to the deck; an outside hand rolls the pair to the angle asked and the weight moves between the feet along the board.

- The board does it. In the search `b4` (2,190 rides) the nose passes 60 degrees in the upper half with the board on the water in 550. In 372 of those it points down the face again within 0.6 s, in 298 with the deck hardly pulling on the feet (up to 0.09 body weights): 111 degrees of swing in half a second (median; 80 to 128 from the tenth to the ninetieth of a hundred), and 19 ride on for 0.75 s or more. **With no pull at all it is 186 of the 372** (110 degrees, 18 ride on), or 198 with the 12 that take longer than 0.6 s (107 degrees, 18 ride on). Most run into the foam, which the search didn't mind. (Corrected on 2026-12-23: the 298 stood here as "never pulling". The coordinator found it.)
- Held to the feet's reach across the board (13 cm, `b2`, 2,280 rides) the nose still goes to 78 to 87 degrees, 940 times past 60, but none rides on after the turn: at the lip the weight on the feet goes to nothing and there is nothing left to roll the board with. The free hand went past the feet's edge for a quarter of the climb and the turn (median; at the least a tenth), and as far as 0.5 to 1.7 m.
- A body that always stands in line with the push it feels (`stand: 'force'`, feet's reach, `b5`, 2,190 rides) passes 60 degrees 342 times and never comes down the front. Whether that is the rule or the search is open.
- The way there: 7 to 11 m/s at the foot, the board rolled 22 to 43 degrees. In the two rides traced, the water of 45 degrees is met with the nose 90 to 92 degrees round (along the wave), the board is rolled flat in about 0.15 s, and the nose goes from 15 or 20 to 65 degrees in about 0.3 s, with 1.9 going to 0.6 body weights on the feet.

## Step 2, C: what the surfer lacks

Trials put on the game's surfer from outside (`src/dev/knowWall.ts`), one at a time. No outside push, the feet's and legs' own limits.

**Corrected on 2026-12-23: the bench threw the surfer near the top.** As soon as the look ahead passed the crest, these trials told the surfer "flat" at full weight: 46 degrees in one step, 0.27 s before the highest nose (the middle one of 400 climbs that passed 60 degrees; found by the surfer track's consult). The balance took it for a shove. So the counts of noses past 60 degrees below are what was ridden, but what happens from there on, "none rides on" and every "still up", is **not shown** by these rides. The fault and its cure are in Step 3.

1. **Knowing the wall.** The balance takes "square to the water 0.3 s from now, where the board is about to be" for its upright, in what it senses and in what it is asked.

| What it knows | Search | Rides | Nose past 60 in the upper half, on the water | Most |
| --- | --- | --- | --- | --- |
| nothing (today) | `h1`, `h2` | 4,440 | 0 | 54 |
| the wall, from 30 degrees (full at 45) | `k30` | 2,160 | 0 | 17 |
| the wall, from 10 degrees (full at 25) | `k3` | 2,160 | 186 | 87 |
| the same, searched on from its best | `m1` | 1,740 | 337 | 83 |
| only a wall that comes quickly: 6 degrees steeper in 0.3 s (full at 18) | `m5` | 1,740 | 70 | 87 |

   The best ride: nose 78 degrees up at 84 % of the height, 4.2 m from the foam, 0.83 body weights on the feet, the body 18 degrees off square to the water; 80 degrees 0.1 s later. The body goes into the wave in 20 of 1,740 rides instead of 224 of 4,440. This is the water's slope as a sense, which is closed for gentle waves, with a look ahead added. It has to begin on slopes the Canyon's ordinary waves have too, so its cost there decides.
2. **The turn at the foot in time.** Not what is missing: as the water of 40 degrees arrives the nose is 93 or 94 degrees round (median) in today's rides, 105 in the good ones with the wall known, and about 91 in the two best of the stiff surfer that were traced.
3. **The light moment at the lip.** Still open, and not shown by these rides (see the correction above). Of the 263 rides in `n1` (1,170 rides, searched on from `m1`) that pass 60 degrees, one points down the face again before the fall, and none rides on. Up after the highest nose: 0.15 s (median), 1.03 s at the most; the nose swings 87 degrees in half a second at the most. In the best ride of `m1` the weight on the feet falls from 0.93 to 0.37 body weights in the tenth of a second in which the stick goes back, the lean from the world's vertical runs to the bound of 70 degrees, and the board crosses the crest. Lifting that bound (`bankClamp=off`, `n2`, the same start and number of rides) changes nothing: 252 past 60, none rides on.
4. **The speed read up the face too** (`speed`): changes nothing that can be counted (429 rides, `t5`).

**What it costs on an ordinary wave**, 334 random rides of step 1 on the 22 degree face, the same hands with and without: knowing the wall from 10 degrees keeps the surfer up a quarter of a second longer or more in 141 and shorter in 12 (up to the end of the 6 s: 17 instead of 5). Knowing only a wall that comes quickly leaves 267 the same, 5 longer, none shorter. This is the test's own water and not the Canyon's; the stability report has not been run with it.

**On the shape of the Canyon's coming steep part** (`claude/canyon-reef` 2293c0abe; 80, 77, 68 and 37 degrees at 0, 2, 4 and 8 m from the foam; the evenly bent face of that height, whose radius in the lower half is about 1.1 heights). One shape, one way along, searches of 260 to 385 rides that share no more than a start with the ones above, so only the order of the numbers counts. The depth, and so the wave's own speed, is worked out from that study's paces.

| Height | Radius, about | Foam's pace | The surfer | Rides | Nose past 45 / 60 in the upper half | Most |
| --- | --- | --- | --- | --- | --- | --- |
| 2.4 m | 2.7 m | 6 m/s | knows the wall (`c1c`) | 260 | 49 / 3 | 66 |
| 1.9 m (Big) | 2.1 | 7.5 | knows the wall (`c3c`) | 385 | 15 / 2 | 65 |
| 1.9 m | 2.1 | 6 | knows the wall (`c3c`) | 385 | 33 / 6 | 75 |
| 1.9 m | 2.1 | 6 | today's (`c4c`) | 310 | 0 / 0 | 29 |
| 1.3 m (Medium) | 1.4 | 5.5 | knows the wall (`c4c`) | 340 | 2 / 0 | 55 |

On the strip of this study with the tight bend in its middle (`bend`, tightest radius about 1 m at the foam) the surfer who knows the wall passes 60 degrees once in 2,270 rides (`k3`, `m1`, `m5`, `n1`). So the surfer needs an even bend of about 2 m or more; 1.4 m gives 55 degrees at the most. Height and radius were not changed apart.

## The light moment at the lip: what turns the board, and can the surfer do it?

`scripts/vertical-turn-lip.ts` rides the 198 clean rides of `b4` once more (no pull on the deck at all; the strip, 80 degrees at the foam, 6 m/s along the crest) and books every turning effort on the pair by where it comes from. "Light" is the longest stretch with under 0.3 body weights on the feet, along the deck's up, from 0.3 s before to 0.8 s after the highest nose: 179 of the 198 have one, 0.28 s long (median; 0.13 to 0.38), 0.07 body weights at the least. Three numbers with strokes are the tenth, the fiftieth and the ninetieth of a hundred.

### 1. Measured on the stiff surfer

**Who moves the nose**, in degrees of its way (what each has given to the pair's spin since the start of the stretch, put through the pair's own inertia; the parts add up to the whole within 3 %; means, because medians don't add up):

| | half a second from the highest nose (198) | in the light stretch (179) |
| --- | --- | --- |
| the whole way of the nose | 111 | 71 |
| turning already when it starts | 25 | 43 |
| the fins | **86** | 31 |
| the hull (weight of water, planing, friction) | 8 | 5 |
| water that has to be moved along with the board | -30 | -11 |
| the outside hand, rolling | 32 | 7 |
| the weight moved along the board (inside the feet's reach) | -13 | -4 |
| the outside hand, as a throw of the shoulders | 4 | 2 |

So the water turns the board, and what turns already. **The fins aren't dry**: 0.73 / 0.92 / 1 of them is in the water in the light stretch. At the highest nose the board lies across its own way through the water, 70 / 82 / 93 degrees in the deck's plane at 3.9 m/s. The tail holds, the board comes round toward its way like a weathervane (13 degrees from it after half a second), and the way itself turns down the face, 42 / 47 / 58 degrees in that half second.

**What the hand gave** about the board's length (roll), + the way it rolls out of the climb:

| | 0.3 s before | in the light | 0.4 s after |
| --- | --- | --- | --- |
| push given, N m s | -10 / 46 / 64 | 2 / 35 / 64 | -46 / 8 / 72 |
| the most, N m | 183 / 399 / 850 | 255 / 395 / 1,072 | 266 / 980 / 1,133 |
| for how long past the feet's reach (13 cm), s | 0.17 / 0.25 / 0.3 | 0.13 / 0.27 / 0.37 | 0.17 / 0.28 / 0.4 |
| load on the feet, body weights | 0.71 / 1.03 / 1.19 | 0.11 / 0.15 / 0.23 | 0.49 / 0.70 / 0.88 |

Feet kept on the deck could give 4 N m s in the light, not 35. About the deck's up the hand gave nothing in the light in most rides (median 0; 6 N m s at the ninetieth), and along the board it stayed inside the feet's reach.

**What the hand is for.** The same rides with the hand changed from a moment on:

| | nose's swing in half a second | points down within 0.6 s | rides on 0.75 s |
| --- | --- | --- | --- |
| as it was (198) | 107 | 186 | 18 |
| held to the feet's 13 cm from 0.3 s before the highest nose | 45 | 50 | 0 |
| held to the feet's 13 cm from the highest nose | 59 | 66 | 0 |
| *as it was, the 179 with a light stretch* | 110 | 172 | 10 |
| held to the feet's 13 cm from the light on | 72 | 129 | 3 |
| gone altogether from the light on | 69 | 138 | 2 |
| the hand stays, the fins are gone from the light on | 79 | 120 | 20 |

It is needed most before the light moment, and then to keep a stiff body from falling with the board. In the last 0.1 s before the light the push on the body comes from 46 / 52 / 59 degrees beside the deck's up. Feet 13 cm wide of the middle hold a body of this height to about 13 degrees, and a grip of 0.9 to 42. **No surfer can stand the way the stiff one does there.** They have to be in line with that push, with the board tilted under them.

### 2. The body's own means, worked out on paper

The masses, ranges and torques are today's surfer's. In Compress with the arms out the upper body has 2.83 kg m2 about the deck's up, the legs and the board 1.69. The hips give 100 N m and the twist goes 50 degrees each way. Light feet pass on 203 N m for each body weight on them: 30 N m at 0.15.

- **What is asked.** 107 degrees in half a second for all of it is 17 N m s.
- **A twist inside the light moment only.** Body and board turn against each other: a twist of 100 degrees turns the board 62, but through 30 N m it takes half a second. In 0.28 s the board gets 20 degrees, and it swings back when the shoulders do. Not enough.
- **The shoulders thrown before it, while the feet still carry half the weight or more** (what the clip shows). The water holds the board against the throw, so the turning comes from the water and is kept. 0.2 s at 100 N m gives 20 N m s, with the shoulders 40 degrees round. When the feet go light the board catches up, in about 0.25 s at 30 N m, and everything turns at about 250 degrees a second: 95 degrees in the half second. 0.25 s gives 109. The clip's shoulders, 110 degrees in 0.28 s, need 19 N m s and 70 N m, and the board follows there about 0.25 s later too. **Enough, with nothing to spare.** The tail has to hold about 220 N sideways for that time. Three such fins can give about 490 N at the 5.8 m/s of 0.3 s before the highest nose, but only about 220 N at the 3.9 m/s of the highest nose (both for a lift figure of 1), and in the stiff rides they carried 80 N (all) to 200 N (those to the surfer's right). So the throw has to start early, while the board still runs.
- **What stops it:** the fins, once the board is in line with its way down the face and the feet carry weight again (0.70 body weights pass on 140 N m, which stops 20 N m s in about 0.15 s).
- **Keeping the body over the board.** From just before the light to just after it the direction of the push goes round only 7 / 20 / 38 degrees, in 0.38 s. That is about 5 N m s for the body alone, and feet with 0.15 on them give 4 across and 9 along the board. The arms and trunk swung sideways (10 kg m2, 200 N m, 69 degrees) can lend 11 N m s for 0.28 s with 18 degrees of swing. So the light moment itself can be stood, by a surfer who comes into it in line with the push.

**Why the thrown trunk swung back on the 20 degree face** (`claude/back-foot` 635a2a962, `recorded-sea/measured/README.md`, section 32: the nose 37 to 65 degrees round and back at 25 to 30 after a second). The hips pushed the trunk against the turn first and then into it, 100 N m each way: the two take each other away, and nothing is left but what the water took. The fins held all the time and drew the nose back to the board's way, which had hardly turned. That is my reading; that study didn't measure the way of the board separately.
**The lip changes two things.** The way itself turns down the face, about 50 degrees in half a second, so the fins draw the nose on with the turn and not back. And the board's hold on the water comes first and goes after, so a throw INTO the turn, just before the light, is kept. It doesn't change the first point: a throw against the turn, or one begun when the feet are light already, gives nothing.

### 3. The legs, worked out on paper

- Light feet can't pull the board up: nothing ties them to it. The wall pushes the board up and the legs yield. So the knees come to the chest because the surfer goes into the lip on longer legs and lets them fold. Our surfer rides the climb in Compress, and has 0.15 m left to fold (0.55 m to 0.40 m from the feet to the body's middle); from standing tall it is 0.44 m.
- Folding doesn't quicken the turn about the deck's up (2.8 kg m2 tall, 3.2 in Compress, 3.3 in the deepest tuck). It makes falling over quicker: 8.7, 4.6 and 3.1 kg m2 about the board's length.
- A push of 0.1 body weights more during the light moment gives 20 N m more grip and 9 N m more across the board, and lifts the body 4 cm. So: yield before the light, push a little in it, and take the landing on legs that still have room.

### 4. The trial: the game's surfer throws the shoulders

**Not shown** (corrected on 2026-12-23; "it doesn't work" stood here). In all these rides the bench told the surfer "flat" 0.27 s before the highest nose and so threw them itself, with the throw of the shoulders and without it (the correction at the top of "Step 2, C"). What follows is what was ridden with that fault.

No ride goes up, comes round and rides down the face, with the throw or without it. 9,807 different rides were searched and 5,339 of them pass 60 degrees in the upper half (measured; the strip with 80 degrees at the foam, 6 m/s along the crest; 6 s a ride). The surfer sees the wall coming (0.3 s ahead, from 10 degrees; in some searches the quick version, from 6 degrees), keeps the balance with the feet alone, and no hand from outside touches surfer or board. New for the bench: `trials.throw` (the hips' twist, up to today's 100 N m and 50 degrees, in place of the balance's own), `climb` (the stance on the way up) and `lip` (when the stick lets go, goes over or comes back, counted from the light moment). The light moment is read off the same ride without the throw.

The table of the order, twice: from the climbs at hand (seed 31), and from climbs picked because the surfer reaches the top better balanced (seed 53). Each row but the first puts together 50 and 100 N m, for 0.2 and 0.25 s. Times are after the highest nose.

| The throw begins | Rides | Past 60 | Up 0.75 s / 2 s later | Nose below level / 60 below within 0.7 s |
| --- | --- | --- | --- | --- |
| no throw | 150 and 145 | 98 and 83 | 0 / 0 and 36 / 0 | 0 / 0 and 0 / 0 |
| 0.35 s before the light | 605 and 551 | 352 and 328 | 0 / 0 and 0 / 0 | 0 / 0 and 0 / 0 |
| 0.25 s before | 613 and 565 | 387 and 372 | 4 / 0 and 2 / 0 | 0 / 0 and 0 / 0 |
| 0.15 s before | 606 and 558 | 400 and 367 | 0 / 0 and 72 / 5 | 0 / 0 and 0 / 0 |
| at the light (the control) | 594 and 561 | 370 and 357 | 0 / 0 and 141 / 0 | 0 / 0 and 3 / 0 |

**The throw gives next to nothing.** The same climb with and without it (80 to 88 pairs a row in each search): the nose's swing in half a second changes by 6 and 1 degrees (medians of the two searches) when it begins 0.35 s before the light, 1 and 0 at 0.25 s, 2 and 4 at 0.15 s, 1 and 1 at the light. The paper above said 95 to 109. Single rides change by 20 degrees and more both ways. An early throw also costs the surfer their feet: see the second search, "up 0.75 s".

**What does count is arriving in line with the push.** One ride for each of 1,362 climbs, by how much of the feet's room is left in the last 0.2 s before the highest nose (0 = pressing at the edge of the feet, 1 = all of it):

| Room left | Climbs | Nose's swing in half a second | Up after the highest nose, s | Up 0.75 s |
| --- | --- | --- | --- | --- |
| under 0.05 | 419 | 7 | 0.07 | 1 |
| 0.05 to 0.2 | 230 | 9 | 0.10 | 1 |
| 0.2 to 0.4 | 332 | 14 | 0.13 | 3 |
| 0.4 to 0.6 | 231 | 19 | 0.25 | 14 |
| over 0.6 | 150 | 50 | 0.43 | 29 |

Those climbs exist because the search was asked for them, so the shares say nothing about how often it happens; the difference between the rows does.

**What fails, in this order:**

1. **The balance, on the way up, before any throw.** 0.3 s before the highest nose the surfer presses at the edge of the feet in 1,221 of the 1,362 climbs. In the 130 climbs looked at more closely the body falls away from the wall, toward the beach, 0.38 to 0.43 m beside the feet, whose reach is 0.13 m.
2. **The way back down.** Those who do arrive in line keep standing for up to 2.5 s, and in the later searches the nose of 215 rides falls below level within 0.7 s. But it falls back the way it came, and not down the front: still ahead of the foam it reaches 7 degrees below level at the most, pointing along the wave (heading 97, median of 28; 0 is the beach, 90 along the wave). The board then lies level at the crest, 0.8 to 0.9 of the height up, and the foam runs over it. In 32 rides the nose does get 60 below level, 0.7 to 1.2 s after the highest nose (two of them right at 0.7 s); the two traced hang in the air behind the edge of the foam, with no weight on the feet. That is a fall.
3. **The speed.** 1.7 m/s through the water at the highest nose (median of the 150 climbs best in line), where the stiff surfer still had 3.9. In the 130 climbs it goes from 7.2 to 1.5 in the last 0.6 s.

**The best five**, the nose's way in the half second from the highest nose, degrees, + with the way it went. Weight and hull stand together: the surfer's weight on the deck and the water under the hull are each ten times as large and take each other away. "Hips" is all they send into the board, the throw and the surfer's own twist. What is missing to the whole (2 to 12) is the board's own gyroscopic turning.

| Ride | Nose at the most | Whole | Turning already | Fins | Weight and hull | Hips | The body swinging back | The way itself turns | Legs, m | Below level after / up for |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A, 100 N m, 0.28 s before the highest nose | 65 | 72 | -3 | 34 | 56 | -45 | 18 | 52 | fold 0.03 | 0.52 / 1.43 s |
| B, 50 N m, 0.03 s before | 69 | 68 | 40 | -179 | 132 | 93 | -24 | 35 | 0 | - / 2.5 s |
| C, 100 N m, 0.33 s before | 68 | 84 | 6 | 102 | 20 | -153 | 96 | 83 | straighten 0.24 | 0.50 / 0.50 s |
| D, 48 N m, 0.11 s after; the quick version | 61 | 65 | 2 | 185 | -63 | -40 | -20 | 71 | straighten 0.14 | 0.52 / 0.88 s |
| E, no throw | 68 | 62 | 13 | -98 | 135 | -41 | 50 | 42 | 0 | - / 1.8 s |

In A and C the fins and the weight bring the nose down, in D the fins alone, and in all three the hips push against it. In B the hips help and the fins take it all back. So none of the five is a turn made by the shoulders. **Why the throw gives so little is not settled**: the fins do hold in some of them (71 and 74 N when the throw of A and C begins, 129 to 295 N at the highest nose in the five, 220 asked for; the tail also moves because the board turns, so it holds more than the speed of the board alone would give), so "no speed, no hold" is not the whole answer.

**The legs.** The order's three lengths are 0.15 m left to fold (Compress), 0.27 m (Crouch; not quite the 0.30 asked for) and 0.44 m (tall). In the first search none of the three comes round (617, 484 and 297 rides past 60). None of the best five folds them in the turn by more than 0.03 m; two straighten them. So folding from longer legs did not help here, and the search did not choose it.

**What a real surfer has there that ours hasn't** (a reading of the clip and general knowledge, not measured, except where it says so):
- They keep the body over the feet while the board tilts under them, by bending at the hips, knees and ankles. Ours has 13 cm of feet and a swing of trunk and arms at the hips (10 kg m2, 200 N m), and still ends at the edge of the feet. Whether that swing was used up there is not measured. The stiff ride needed a push from outside for exactly that.
- They still run when they turn: 1.7 m/s against 3.9 in the stiff ride is the measured part, how fast a real one goes there is a guess.
- They can lean on the water: the hand or the whole back arm in the face.
- They start the turn back lower or later than the board stands highest, with the eyes and shoulders already down the face, so the board comes round over its rail and doesn't fall back the way it went up.

There are no buttons to write down for a player, because there is no ride to press them for.

**Limits.** One kind of wave. The searches after the first table start from a few climbs: all rides whose nose falls below level come from 16 starts. Searching stopped after 83 minutes, so this says "not found", and not "impossible". `scripts/vertical-turn-lip.ts` with `SURFER=1` makes the table of the five; its parts for the board and lower legs alone, so they can't be laid beside the stiff surfer's table number for number.

## Step 2, D: what would have to change, most important first

*The order of this list rests partly on the rides with the bench's fault (see the correction at the top of "Step 2, C"); Step 3 goes on from it.*

1. **The balance knows the wall** (0 to 186 of 2,160 rides with the board past 60 degrees). As a switch of the surfer, off by default; the version that acts only on a wall that comes quickly first, since it leaves ordinary rides alone. Test: `report:stability` on the Canyon with it on, every ride beside today's; then the same rides on the Canyon's steep part when there is one.
2. **A body that stays over the feet while the board tilts under it**, on the way up already (section 4 above: at the feet's edge 0.3 s before the highest nose in 1,221 of 1,362 climbs). Bending at the hips and knees is what a surfer has for it. Not designed, and to be checked first against the closed tries with the hips. The throw of the shoulders comes after that: alone it changes the swing by 0 to 6 degrees.
3. **The wave**: at least 60 degrees at the top within 2 to 4 m of the foam, gentler beside it, with water that runs up along the surface and depth measured square to it.
4. Not needed by these counts: more turn at the foot, the lean's bound, the speed up the face.


## Step 3: can our surfer's body ride it at all?

Step 2 ended with a board that can make the trick under a surfer who can't fall. This step asks whether **our surfer's own body** could ride that board: the feet, ankles, hips, side swing and legs with the limits they have in the game, nobody pushing from outside, but **knowing everything that comes**. That is the best surfer this body allows. It is not a rule for the game.

**The answer, 24 December 11:00 UTC, on the kindest test wall** (2.4 m, 79 degrees at the foam, no white water that pushes, no falling lip):

- **Yes, such a ride exists.** Back to the wave: nose 62 degrees up, 126 degrees round in 0.6 s, up 4.2 s after the top. Chest to the wave: up 4.2 s too. Both were found by searching, and only from one start each.
- **From other starts it is a narrow door.** With answers learned from 14,198 rides and 20 ways to land, on 30 starts nothing had seen: 23 land with a tenth of the test spread at the foot of the wall, 13 with a third of it, 1 with all of it (5 % of speed, 5 degrees, 30 cm). Begun 0.05 s early or late none does. See "The count on fresh starts".
- **What stops it is what arrives.** The turn is there (14 to 30 of 30 come round), the landing is not, and at the full spread the landing gets a surfer that hardly any landing can catch (2 of 13).
- It is not in the game, and nothing of it is ready to be.

### A. On paper

`scripts/vertical-turn-path.ts` rides 169 of the stiff surfer's climbs past 65 degrees again and writes every step (89 of `b4`, 60 of `b2`, 20 of `b5`; eight of them do the whole trick: nose 69 to 76 degrees up, then 63 to 69 below level within 0.55 s). `scripts/vertical-turn-means.mjs` then takes the board's way as given and looks for the way a body of 73 kg has to move to stay on it, over the whole ride at once, from 0.6 s before the foot of the wall to 0.6 s after the highest nose. Everything in this part is **worked out**, not ridden.

The body's limits, as in the code: feet 13 cm to each side and 37 along; grip 42 degrees; leg 0.40 to 0.85 m at its own pace; the knees' strength; and the ankles. Across the board their muscles move the ankle's rest by 14.3 degrees at most, with a lag of 0.05 s, on a spring of 800 N m a radian. So with more than about 14 degrees of lean off the deck the feet press toward the edge under the lean, whatever the muscles do, and sooner with light feet. Along the board the ankles have no such range, only the feet's ends.

| Of the 169 climbs | without the ankles' limits | with them |
| --- | --- | --- |
| the push on the board is free | 163 stay on | **158 stay on**; the other 11 lack 5 cm of reach in the middle, 12 at most |
| the push is nearly what the board's way needs | 90 lack 1 cm or less | **73**; the other 96 lack up to 7.4 cm |

- Of the eight whole tricks all 8 stay on with a free push. With the push nearly as needed two lack nothing (climbs 18 and 164), the others 0.9 to 4.6 cm.
- So the feet's 13 cm are not what stops the trick. **Knowing too late is**: with the path known 0.3 s ahead 0 of 20 climbs stay on, with 0.45 s 2 of 20, with 0.6 s 11 of 20. (With 0.9 s this sum gives 9 of 20. More knowledge can't hurt, so the sum itself loses rides; read it as "about 0.6 s".)
- The body presses the edge AWAY from the wall about 0.3 s before the highest nose, with the water under it at only 30 degrees. That throws it toward the wall, and when the wall is there it moves along with it. A balance that waits for the wall does the opposite.
- The side swing adds none of these climbs (89 of 169 with it and 90 without, before the ankles' limits were in).
- Checked a second way, from the body's places alone: the ankles' law holds within 1.1 cm in all 169 answers with a free push.

**Which climbs suit our body** (`step3-climbs.json` has the numbers of each of the 169; meant as a start for "how should the player steer"). The body has to stay within about 12 degrees of the deck's upright. How far the push has to stray from what the board needs goes with the lean at the foot (rank correlation 0.77) and with the speed there (0.56), over all 169. What it lacks in reach goes with how quickly the nose rises (-0.45). So: a gentler bottom turn (27 degrees of lean at the foot rather than 32), 8 to 9.6 m/s through the water at the foot rather than 10 to 11, and reaching the wall while running along it (heading 77 to 88 degrees; 90 is along the wave).

In that file `lacksFree` and `lacksNear` count one thing only: the reach across the board that is missing, in cm, with the ankles' limits in, for a free push and for the push nearly as the board needs it. By that alone 85 of the 169 lack 1 cm or less with the needed push. The 73 of the table also stay within everything else (what the ankles can hold, the reach along the board, the grip, the leg and its push).

### The five faults, and a switch for each cure

Found by the surfer track's consult of 2026-12-23. On a steep wall the ride measured the surfer from the level heading, and the bench told them the wall wrongly. All cures are off by default. They are options of the surfer (the first one of the bench); none has an address switch.

| | The fault | The cure |
| --- | --- | --- |
| 1 | The bench told the surfer "flat" at full weight as soon as its look ahead passed the crest | `trials.wall.steepest` (`knowWall.ts`): the tilt of the steepest of 25 spots on the way |
| 2 | The deck's roll was read too large by 1/cos(nose), and the water's tilt and the roll's pace with it | `rollRead: 'board'`: about the board's own long axis |
| 2 | The ankle's own angle was the body's bank from the level heading less the deck's roll | `ankleRead: 'board'`: the leg's lean off the deck's upright, in the board's own cross plane |
| 3 | The body's frame stopped 70 degrees from the world's upright, and its lean along the board was read too large by 1/cos(roll) | `bodyRead: 'board'`: frame and lean measured on the deck, up to 45 degrees off it |
| 4 | The feet's rule left out the side swing | `bodyBank: 'hip'` (it was there already) |
| 5 | The side swing pushed about the level heading, so with the nose up it also turned the board about its upright | `swingAxis: 'board'`: about the board's own long axis |

**What the two switches for fault 2 change in ordinary rides, with a level nose.**

- `rollRead`: nothing. Every number is today's to 1e-9 (tested).
- `ankleRead`: something, and only when the body leans along the board while the board is rolled. Today's number is then a little wrong: by 0.7 degrees with 10 degrees of lean along and 40 of roll, 2 with 15 and 50, 6 with 25 and 50 (worked out from the geometry). With the leg square along the board it is today's number to 1e-9 (tested).

**Fault 3: what its cure does on the way up.** Counted on 400 climbs that the search of step 2 had picked because their nose passed 60 degrees (`scripts/vertical-turn-again.ts`; measured):

| Cures on | Climbs past 60 degrees in the upper half | Weight on the feet (over 0.3 body weights) 0.3 s after the highest nose |
| --- | --- | --- |
| 1, 2 and 4 | 157 of 400 | 128 |
| 1, 2, 4 and this cure of 3 | 50 of 400 | 219 |
| 1, 2, 4 and the consult's version of 3, over the whole ride (its own count) | 4 of 400 | not counted |

- **How the two versions differ.** Frame and lean are read the same way (this one also keeps the body within 45 degrees of the deck's upright across the board). The difference is how fast the lean along the board changes, which the balance reads as well. The consult's version puts the whole turning of the deck about its side axis into that pace. In a steady banked turn that is not nothing: at 60 degrees a second and 30 degrees of roll it is 0.5 rad/s, which moves the ankle's rest by 1.5 degrees and the pressure by about 2 cm along the board for as long as the turn lasts (worked out). The version here takes only the pitching, without what comes from going round: nothing in a steady turn, and today's number with the deck level across (both tested). The consult's version was not ridden on this bench, so that this alone makes 4 out of 50 is a conclusion and not a measurement.
- **What still costs climbs is the lean itself, read right.** On every second climb (200 each): with only the body's frame on the board 85 pass 60 degrees, with frame and pace 85, with frame and lean 22. (A start moved by 0.02 m/s, with cures 1, 2 and 4: 70.) With the nose more than 35 degrees up, today's too large reading makes the feet press 2 to 4 cm further back (40 climbs; for a nose of 45 to 55 degrees 5.1 cm behind the middle instead of 2.4).
- **That is no better balance, and not all of it is a loss.** The 400 were picked for today's reading. With start and hands moved a little at random, the same draws for both, 28 of 214 pass 60 degrees without the cure and 18 of 210 with it, and with it more keep their weight on the feet (126 against 103). Asking the ankles for more weight on the tail on purpose did not bring the climbs back (6 and 1 of 85), so how the reading helps is not fully explained.
- For the search in part B it doesn't matter: it moves the pressure along the board by its own numbers, and finds its own rides.

**Off, nothing changes**: the Canyon byte check gives the November reference (snapshots a367d938f15fa934, state 9e5831f80e38abd9), and 140 climbs of this bench are the same to the bit in all 25,795 steps. 29 tests, with the nose at 0, 45 and 80 degrees (`noseUp.test.ts`, `knowWall.test.ts`).

### B. In the real simulation

The game's own surfer, board and water, with all five cures on. What the balance sends to the ankles, the hips, the side swing and the legs is replaced by numbers over time, one every 0.1 s, held inside the limits the balance itself has (`src/dev/bodyPlan.ts`). Nothing pushes surfer or board from outside and nothing is set by hand. `scripts/vertical-turn-plan.ts` looks for the numbers: it rides some way ahead, moves each number a little to see what it does, moves them all together to where the ride keeps to the stiff surfer's way with the body where the paper body was, rides the first tenth of a second for good, and starts again from there. So this surfer **knows everything that comes**, as far as the search looks ahead.

Measured, on this study's own test wave (80 degrees at the foam, 2.4 m, no white water in it):

| Climb | Search | Nose, most, on the water in the upper half | At what height | What happened then |
| --- | --- | --- | --- | --- |
| 18 | `c1`: 0.7 s ahead | 70.9 | 66 % | nose down to level in half a second; lost the board 0.5 s after the top, no weight on the feet, over the crest |
| 18 | `c2`: 0.7 s ahead, held closer to its place | 73.3 | 73 % | nose to 14 degrees below level; fell by the balance 0.7 s after the top |

- **So our surfer's body can stand the board up on such a wall with its own means.** That is shown for one climb, with everything known 0.7 s ahead. On the way up the feet pressed within 9 cm of the middle (13 allowed) and the body leaned from 6 degrees one way to 10 degrees the other off the deck (`c1`).
- **The way down is not shown.** In both the board was 0.36 to 0.39 m off its way at the top, in `c1` too close to the crest.
- The side swing stood at its stop, 69 degrees, long before the wall in both. In `c1` it stayed there and gave nothing; in `c2` it swung back through 87 degrees from half a second before the highest nose to half a second after it.

**A limit of these climbs.** All eight of the stiff surfer's whole tricks turn within 1.1 m of the foam, and within half a second the board is where the foam would be. The test wave has no white water: its wall simply goes on there. The owner's trick is another one: the turn is made beside the broken part and the surfer comes down in front of it. So a ride counts as "came down" only if it turns 2 m or more from the foam and the board is still on clean wall two seconds later. These eight don't meet that, with the stiff surfer either.

### C. Beside the foam, and down in front of it: plans that slide up the wall

**Corrected on 2026-12-23, 22:15 UTC. None of the 1,498 plans counted here is a climb, so they don't show that the trick exists.** The board starts up the wall from 64 % of its height (wall as it is) or 42 % (longer wall), and the rushing water carries it up sideways and then backward. In the clips it goes up forward from the foot and lets the tail go only at the top. The counts stay here as a record of what the test surfer did.

How far off its own forward the straightest fin goes through the water (measured, middle of the plans; past about 18 degrees the fins have let go, past 90 the board goes backward):

| from the highest nose | wall as it is (30 plans) | longer wall (30 plans) | first climbs of step 2, beside the lip (32 of the 169, drawn at random) |
| --- | --- | --- | --- |
| 0.5 s before | 25 | 48 | 2 |
| 0.3 s before | 73 | 98 | 9 |
| 0.1 s before | **133** | **137** | 51 |
| at the top | 135 | 136 | 73 |

Those first climbs do go up forward from the foot. But they were ridden by the old test surfer, one stiff piece with the board, and with a throw from outside. Ridden again by the surfer used here and without the throw, 102 of the 169 still climb forward, and only 1 of them gets the nose past 55 degrees; it goes over the back.

The owner's trick is made beside the broken part, not where the wave is about to break. The eight tricks above aren't, so the stiff surfer looked again, on two walls made after the Canyon's recorded Big wave (`claude/canyon-steep`, cd73d7325). Both are 1.8 m high. The wave runs at 8.0 m/s and the foam's line at 7.7 m/s along it.

| Wall | Steepest place at 0 / 2 / 4 / 8 m from the foam | 65 degrees reach |
| --- | --- | --- |
| as it is | 76 / 72 / 62 / 34 degrees | 3.5 m |
| longer | 76 / 74 / 70 / 55 degrees | 5.5 m |

**What is counted.** The highest nose, with the board on the water at 0.7 of the height or higher, and then one of two ways of coming down:

- **A:** the whole board (its middle 0.9 m or more from the foam's line) stays on unbroken wall for two seconds after the highest nose.
- **B:** the foam's line passes the board's middle 0.6 s or later after the highest nose, and the nose is below level by then. In the clips that show the trick whole, the white water reaches the surfer about 0.9 s after the top with the board already pointing down, so B is the real trick.

The clips also moved the line for the nose. A real board stands up 55 to 70 degrees at most, so 55 and 65 are counted side by side.

**The test surfer had two faults for this question**, both found and mended before the counts below:

1. In all searches before these the whole body was one stiff piece with the board. A board that rolls has to roll the body too, some 26 kg m2. Our surfer's body doesn't do that: it stays, and the board swings under it.
2. A first version with the weight at the deck held the board only as hard as the light board needs, so the board hung 12 degrees behind the roll it was asked for.

The surfer used now (`stand: 'feet'`) has its weight at the deck and holds the board with springs as stiff as our surfer's ankles (800 N m a radian across), at most 13 cm times the weight across and 31 cm along. It can't fall and it knows everything.

With the old surfer B was already there on the wall as it is, 277 of 6,820 plans with the nose at 55 and more. But in 171 of the 277 the deck had to pull the feet down, so the surfer was glued on. On the longer wall it was 50 of 6,651, and 28 of them without glue.

**What the right test surfer found** (measured; plans of one search, so these are counts and not chances). The first search gave one single plan of kind B in 9,183. All of the following were grown from that one find, 2,300 on each wall:

| | wall as it is | longer wall |
| --- | --- | --- |
| B, nose 55 degrees and more | **701** | **797** |
| B, 60 and more | 526 | 697 |
| B, 65 and more | 183 | 308 |
| B, 70 and more | 33 | 49 |
| A | 0 | 0 |

The rows below are of the B plans with the nose at 55 and more: the middle one, and in brackets the tenth and the ninetieth of a hundred.

| | wall as it is | longer wall |
| --- | --- | --- |
| the turn lies, from the foam | 5.6 m (4.7 to 7.3) | 9.4 m (8.5 to 10.1) |
| the foam's line passes after the top | 0.87 s (0.75 to 1.08) | 1.33 s (1.20 to 1.48) |
| the whole board is on unbroken wall for | 0.72 s (0.62 to 0.95), 1.38 at most | 1.22 s (1.07 to 1.35), 1.53 at most |
| slope of the water under the board at the top | 45 degrees (35 to 51) | 43 (39 to 47) |
| nose from level to below level | 0.30 s (0.27 to 0.33) | 0.30 s (0.28 to 0.33) |
| the board comes round in half a second | 142 degrees (128 to 149) | 128 (123 to 134) |
| quickest tenth of a second | 473 degrees a second (358 to 532) | 412 (384 to 440) |
| speed through the water at the foot | 8.4 m/s (7.5 to 9.3) | 10.1 (9.7 to 10.7) |
| the feet's push from their middle, most | 2 cm (2 to 3) | 3 cm (2 to 3) |
| weight on the feet at the foot, body weights | 2.6 (1.5 to 3.6) | **3.8 (3.5 to 4.2)** |

- **The longer wall buys time**, about half a second more before the foam is there.
- **It costs weight at the foot.** Our surfer's legs hold 2.1 body weights when folded and 2.9 when nearly straight. On the wall as it is 281 of the 701 ask for 2.1 or less and 453 for 2.9 or less. On the longer wall it is 2 and 13 of 797. Nobody searched for a gentler foot there.
- **The nose stands about 20 degrees steeper than the water under it.** The turn lies where the wall is some 45 degrees steep, not in the steepest part.
- **A is not found, and not closed.** An earlier note said that the board can't stay ahead of the foam for two seconds. That was said about the old plans only. It is 0 so far with the new surfer too, but nobody searched for it, and the longest is now 1.53 s.

**What turns the board there?** (`scripts/vertical-turn-turns.ts`, the ten best plans on each wall; it adds up every push on the board in each of its own small steps.) The water does, about half of it through the fins. Turning about the board's own upright, N m s, middle of ten:

| | fins | water turned by the hollow wall | hull and rails | hand from outside | all |
| --- | --- | --- | --- | --- | --- |
| wall as it is, starts the turn back (0.13 s before the top to 0.24 after) | -23.5 | -21.8 | +8.9 | 0 | -36.8 |
| and stops it (0.24 to 0.50 s after) | +24.9 | -6.5 | +17.2 | 0 | +36.3 |
| longer wall, starts it | -17.8 | -15.2 | +9.9 | 0 | -25.9 |
| and stops it | +15.8 | +41.7 | -35.8 | 0 | +22.2 |

- **The shoulders' throw isn't needed.** With it taken out 13 of the 20 rides are the same to the last digit, and the other 7 differ by 4 degrees at most half a second after the top.
- **These plans live on fins that have let go.** With the two numbers of the fins' force beyond their grip made larger (in a copy of the bundled program, not in the game) and the same hands, the turn dies at the smallest step:

| fins beyond the grip, times | 1 | 1.25 | 1.5 | 2 |
| --- | --- | --- | --- | --- |
| still kind B at 55 degrees, wall as it is | 10 of 10 | 1 | 0 | 0 |
| still kind B at 55 degrees, longer wall | 10 of 10 | 0 | 0 | 0 |

  Nobody grew the plans again with the stronger fins.

**The energy** (best plan on each wall; body and board together, 75.5 kg). From the foot to the top the wall as it is costs 1,019 J, 13.5 J/kg; the longer wall 2,438 J, 32 J/kg. An earlier line here said 3.2 J/kg. It was read at the board's middle in place of the pair's. The books close within 4 J of about 6,500 in all 20 plans. To close they need the push of the water that the hollow wall turns: the ride has it, but `BoardBody.work` leaves it out where a sample carries `flowAccelX` without `wallWater`, as these test waves do.

**Which law gives the fins their force there.** With 5 to 9 rad/s of turning the tail slides sideways at angles far beyond those where fins grip.

- Up to about 18 degrees the fins lift by Helmbold's slope for a short wing. Beyond it (over 2 degrees) they are a flat plate: lift 0.35 sin(2a), drag 1.3 sin(a)^2 (`finForces.ts`).
- **The two numbers of the plate are modelling choices and were never checked against a measurement.** The source for the 18 degrees (Falk et al. 2019) is itself a computation: three fins on a flat wall at 5 m/s, 0 to 45 degrees, without a surface and without a surfer. It gives the angle where the flow lets go, not a force to use. The tests in this repository check the shape of the curve only, up to 35 degrees.
- By theory the numbers are those of a fin with air behind it (worked out: a flat plate with an open pocket, 2 pi sin(a) / (4 + pi sin(a))):

| Angle | our fin, force square to it | plate with air behind it |
| --- | --- | --- |
| 20 degrees | 0.38 | 0.42 |
| 30 | 0.43 | 0.56 |
| 40 | 0.62 | 0.67 |
| 50 | 0.82 | 0.75 |
| 60 | 1.01 | 0.81 |

  A short plate with water on both sides gives about 1.0 to 1.2 at 30 to 50 degrees (general knowledge, not looked up here). So if a real fin stays wet in this turn, it holds the tail up to twice as hard as ours.

**What this does not show.**

- Our surfer's body has not ridden these plans, and won't: they are slides.
- The test wave has no falling water. B says that the board is on its way down when the foam's line passes. It does not say whether the lip would hit the surfer, and nothing about riding on in the white water.
- All plans come from one find on one height, one depth and one speed.

### D. How fast the water runs through the crest

It decides whether a board can climb. Seen from the wave, the water comes in at the foot, runs up the wall and goes over the crest. A board that goes up forward has to be faster than that water, and still has to stop before the crest.

Read from the recorded waves of `claude/canyon-steep` (d02dce404, the longer wall) with [`crest.mjs`](crest.mjs), ten times a second, at places that stand still on the shore. Middle value, in brackets 10 to 90 %. The first two rows of each wave count where the wall has 0.9 or more of its shape, the third where it has 0.6 or more.

| Wave, ahead of the white | readings | crest runs, m/s | half the height runs | foot runs | height, m | still water under the crest, m | **through the crest, m/s** | share of the crest's pace | the sea's own half height runs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Big 1, 2 m | 118 | 7.7 (7.2 to 8.7) | 7.6 (7.1 to 8.5) | 7.4 (6.9 to 8.2) | 1.83 | 1.7 | **5.3 (4.2 to 6.3)** | 0.67 | 6.8 (6.3 to 7.4) |
| Big 1, 4 m | 103 | 8.1 (7.3 to 9.3) | 7.5 (6.7 to 8.6) | 6.6 (5.2 to 7.8) | 1.85 | 1.7 | **5.3 (4.5 to 6.8)** | 0.68 | 6.7 (6.3 to 7.7) |
| Big 1, 6 m | 117 | 8.4 (7.5 to 9.5) | 7.0 (5.6 to 8.1) | 4.7 (1.7 to 6.5) | 1.91 | 1.8 | 5.3 (4.3 to 6.9) | 0.66 | 7.1 (6.3 to 8.1) |
| Medium 1, 2 m | 129 | 5.7 (5.2 to 6.0) | 5.7 (5.1 to 5.9) | 5.4 (4.5 to 5.6) | 1.25 | 1.1 | **3.2 (2.6 to 3.4)** | 0.56 | 5.4 (5.0 to 6.0) |
| Medium 1, 4 m | 115 | 5.7 (5.2 to 5.9) | 5.4 (4.9 to 5.6) | 4.9 (4.3 to 5.0) | 1.31 | 1.2 | **2.9 (2.2 to 3.0)** | 0.51 | 5.6 (4.9 to 6.2) |
| Medium 1, 6 m | 131 | 5.8 (5.5 to 5.9) | 4.9 (4.5 to 5.1) | 3.8 (2.8 to 3.9) | 1.40 | 1.4 | 2.4 (1.7 to 3.1) | 0.43 | 5.5 (4.6 to 5.8) |

The sea ahead of the foot stands still: -0.1 m/s in the middle on both (-0.7 to 0.8).

- **The front is still folding up.** The crest runs faster than the foot: by 0.3 m/s at 2 m from the white, 1.5 at 4 m and 3.7 at 6 m on Big. Near the white the wall moves almost as one piece.
- **The water moves with the wall.** Worked out from the surface alone, the water at 10 to 85 % of the height goes with the wall within 0.14 m/s (middle values).
- **Third way: from the wall's own motion** ([`bead.mjs`](bead.mjs)). Water on a free surface feels only gravity along it and goes where the surface goes. A bit of water put ahead of the foot at rest and followed over the recorded wall comes through the crest at **4.3 m/s** (3.9 to 5.5, 85 bits) on Big and **2.6** (1.8 to 3.2, 95 bits) on Medium. So the wall's law gives about 1.0 and 0.6 m/s too much. The law takes each moment as a wave that keeps its shape, and this wall is still folding up.
- **The rule for a wave that keeps its shape** (worked out): through the crest = the root of (pace squared - 2 x 9.81 x height). At 1.85 m of height a pace of 8.0 m/s gives 5.3, 6.5 gives 2.4 and 6.0 gives 0.
- In a real wave the crest's water runs at 85 % of the wave's pace or more when it starts to break. That is from memory, not looked up here; the water advisor has the question.

### E. The climb of the clips

In short: the board can do it, on the kindest wall easily and on the Canyon's own slower wall just barely. Our surfer can't yet. On paper their body can, with 7 % of every limit in hand. An earlier note here and in the log said that the feet have to press 35 to 48 cm behind their middle and can't. **That was wrong twice**: 35 to 48 cm was the point the body falls to, not where the feet press; and it was the search that drove the weight there, not the climb.

**What counts.** The clips of 2026-12-23 show one thing four times: the board stands up while it is still on the wall, going where it points, turns round at the top and comes down in front of the white. So a ride is a climb of the clips when it does all four:

1. the nose is 45 degrees up or more while the board is under three quarters of the wall's height;
2. until the highest nose the board goes within 45 degrees of where it points through the water (it climbs, it doesn't slide);
3. from the highest nose on, the nose comes round by 120 degrees or more within 0.6 s;
4. the foam's line passes 0.6 s or later after the highest nose, and the nose is below level by then.

It also has to come from the lowest quarter of the wall, after half a second straight ahead, ask the legs for 2.1 body weights at most, and stay on the water: 12 cm off it at most on the way up. `scripts/vertical-turn-stiff.ts` writes all of it into each ride's line (`clip`). The 12 cm are there because of the hollow at the wall's foot: a board that jumps off there was read against the nearest water and thrown about, and one early find on the Medium wall was only that.

**The hips.** The test surfer used to turn the whole body with the board. Our surfer has the twist of the hips (100 N m, 50 degrees, and never more than the feet hold: 203 N m for each body weight on them). With it (`coil` in `src/dev/stiffRide.ts`) only the legs' share turns with the board, 1.24 of the body's 2.93 kg m2 about the upright; the split is the game's own in Compress. Two plans ridden without it and with it came round 92 and 88 degrees, then 111 and 114.

**How it was looked for.** `scripts/vertical-turn-night.ts`: a random start in wide ranges, then growing from the best; one line for each ride, one name for each wall. The counts below are plans of one search, not chances. Everything here is measured, on waves whose white water does not push on the board, by the test surfer that can't fall, unless it says something else.

**On the kindest wall** (`high-0.7`: 80 degrees at the foam, 2.4 m, 0.7 m/s through the crest), from two different random starts, with the hands grown again for stronger fins. Middle value, in brackets the tenth and the ninetieth of a hundred:

| | start 1 | start 2 | start 1, fins x1.5 | start 2, fins x1.5 |
| --- | --- | --- | --- | --- |
| rides that come from the foot, within the legs, on the water | 2,144 | 2,239 | 1,939 | 2,116 |
| **climbs of the clips** | **438** | **285** | **514** | **35** |
| highest nose, degrees | 53 (50 to 57) | 58 (50 to 63) | 50 (46 to 54) | 54 (50 to 60) |
| at what share of the height | 0.75 (0.72 to 0.80) | 0.80 (0.75 to 0.85) | 0.76 (0.72 to 0.81) | 0.81 (0.79 to 0.85) |
| comes round in 0.6 s, degrees | 137 (124 to 148) | 128 (121 to 138) | 135 (124 to 145) | 123 (120 to 128) |
| foam's line passes after, s | 1.58 (1.42 to 1.78) | 1.00 (0.77 to 1.37) | 1.37 (1.17 to 1.55) | 0.83 (0.70 to 1.17) |
| speed at the start, m/s | 9.9 (9.5 to 10.0) | 7.7 (7.4 to 8.3) | 9.6 (9.0 to 9.9) | 7.4 (7.1 to 7.7) |
| most weight on the legs, body weights | 1.88 | 1.63 | 1.93 | 1.58 |
| weight on the feet in the round, middle of each | 0.64 (0.53 to 0.70) | 0.55 (0.46 to 0.64) | 0.60 (0.46 to 0.71) | 0.53 (0.49 to 0.59) |
| hips' twist left one second later, degrees | **44 (29 to 50)** | **4 (2 to 5)** | 29 (7 to 44) | 4 (1 to 5) |

- **The climb lives with fins half as strong again**, once the hands are grown for them. With the old hands it dies: of the eight best of start 1 one was left at x1.25 and none at x1.5 and x2.
- **Start 1 leaves the surfer twisted.** A turn that ends with 44 degrees of twist is not finished. Start 2 brings the upper body back, weighs less on the legs and rolls the board only 10 to 25 degrees to the other side. It is the one for our surfer.
- The hips push with their full 100 N m at some moment in all of them. At the lightest moment the feet hold only 24 N m of it (start 2; 12 to 43).

**Beside the clips.** Read from the two clips' written frame lists (`claude/video-ref-53`, `claude/video-ref-54`):

| | clip | ours |
| --- | --- | --- |
| nose from about 20 degrees to its highest | 0.22 s (clip 54, from 23) | 0.20 s (0.18 to 0.22), 20 climbs of start 1; 0.25 (0.18 to 0.30), 20 of start 2 |
| from the lower part of the wall to the highest nose | 0.40 s (clip 54), 0.3 (clip 53) | 0.38 and 0.40 s from a quarter of the height |
| where the highest nose is | middle to upper part | 0.73 to 0.84 of the height |
| how far it comes round, as a lens on the beach sees it | about 210 degrees in 0.6 s | 157 to 170 (first eight of start 1); 143 (132 to 158), start 2 |

So the way up takes as long as in the clips. **The turn at the top is what stays behind**, by a fifth to a third.

**On the Canyon's Medium wave with the slower wall** (`?steepPace=half`, the recorded piece from 31.2 to 34.2 s of the sea: 1.38 to 1.49 m high, 66 to 67 degrees steep, 1.5 m/s through the crest by its builder's measure, 1.2 to 1.5 by the water advisor's):

| | flat stand-in (`spell-1.4`: 1.46 m, 1.4 m/s) | **the recorded wall itself** |
| --- | --- | --- |
| rides that count | 4,412 | 1,398 |
| **climbs of the clips** | **200**, from two random starts (51 and 149) | **8**, three families of plans |
| highest nose, degrees | 46 to 50 | 47 to 52 |
| at what share of the height | 0.75 to 0.78 | 0.69 to 0.81 |
| comes round in 0.6 s, degrees | 119 to 147 | 120 to 127 |
| foam's line passes after, s | 1.3 to 1.5 | 1.1 to 1.5 |
| speed at the start, m/s | 6.4 to 7.5 | 5.8 to 6.7 |
| most weight on the legs, body weights | 1.6 to 1.7 | 1.7 to 2.0 |

- **So the climb exists there, right at the limit.** The tops lie between 32.7 and 33.6 s of the sea.
- **The round is what stops the others**: of the 1,398 rides 447 have the nose, 1,011 climb without sliding, 225 come down in front, and only 10 come round 120 degrees.
- The recorded walls were grown from the stand-in's six best plans, not from a random start.
- 103 more of them do everything but the round; the middle of those comes round 104 degrees.
- With fins x1.5 and the hands grown for them the recorded wall gives 2 climbs in 1,098 rides that count, both with a round of exactly 120 degrees. There is nothing in hand.

**Our own surfer on these climbs.** The game's surfer, the five cures and the side swing on, with what comes known 0.7 s ahead (1.4 s near the wall). They ride straight for a second first with their own balance (`lead` in `scripts/vertical-turn-plan.ts`), then follow a climb of start 2 with numbers over time as in part B. The last part, from 0.3 or 0.5 s before the highest nose, is looked for once more by what comes out (`scripts/vertical-turn-free.ts`, `clip`). One climb of start 2 (three others fell before the wall):

| | our surfer | asked |
| --- | --- | --- |
| nose while under three quarters of the height | 60 degrees | 45 |
| off its own way until then | 39 degrees | 45 at most |
| comes round in 0.6 s | **97 degrees** | 120 |
| foam's line passes, nose then | 1.0 s after, 46 degrees down | 0.6 s, below level |
| still on the board after the highest nose | **1.3 s**, falls at the landing | |

So three of the four parts, and no full ride. (Measured, 1,442 and 2,202 rides of that search; the best of each is alike: nose 59 and 60, round 99 and 97, up for 1.5 and 1.3 s.)

**What is lost first, and whose fault it is.** In that ride the weight went 15 to 30 cm behind the feet's middle from 1.1 s before the top on. The board squatted on its tail, met the water at 23 to 45 degrees (the test surfer: 13 to 34) and came to the top with 2.1 m/s through the water (the test surfer: 4.1), so nothing was left to turn with.

| before the highest nose of the way | our feet press, cm from their middle (- to the tail) | the body on paper presses | the same ride with the game's own balance along the board, legs folded |
| --- | --- | --- | --- |
| 1.29 s | +7 | +15 | +7 |
| 1.09 | -15 | +5 | +5 |
| 0.84 | **-20** | -3 | -2 (at 0.89) |
| 0.64 | **-25** | -6 | -9 (at 0.69) |
| 0.44 | **-38** | -2 | -10 (at 0.49) |
| 0.24 | -26 | -4 | |

- They part a quarter of a second after the numbers take over, long before the wall. The numbers told the ankles to lean the body back by 0.55 rad for 0.25 s, to hold the nose down at once; the weight then had to go to the tail to catch it.
- **So it is the search that drove the weight to the tail, neither the climb nor the game's balance.** Left alone along the board, the balance presses within 6 cm of where the body on paper does, after the first two tenths of a second (8 cm in those).
- On paper the whole reach along the board (37.6 of 37.5 cm) is asked for only after the top, toward the nose, 0.5 to 0.65 s after it. On the way up it is 8 cm at most, after the first tenth of a second.

**Where the feet stand.** The rear foot's middle is 0.30 m from the tail, right over the side fins (0.28 m) and 0.21 m ahead of the rear fin (0.09 m); it can press 0.24 m from the tail at the rearmost. In clip 53 the rear foot stands at 18 and 21 % of the board's length (the two stills where the whole pad shows, 23.06 and 23.30 s), so 0.31 and 0.37 m on a board of 1.75 m, a guess; about 0.05 m of reading error. In clip 54 a side fin shows right below the rear foot (2.85 s). So ours doesn't stand further forward than theirs, and no reach is lost there.

**Climbs that are easy on the body** ([`scripts/vertical-turn-easy.ts`](../../../../scripts/vertical-turn-easy.ts)). The climbs above were grown for the board alone. Here a climb is the better one when the body on paper (part A, now starting folded and in balance 0.3 s into the ride) needs the smaller share of the limit it uses most. Kindest wall, start 2. The body is held to 85 % of every limit and goes past that only where the climb makes it. A second growing also pressed the slide on the way up down to 30 degrees, because the fins' law was never checked beyond 18.

| | grown for the body | grown for the body, sliding 30 degrees at most |
| --- | --- | --- |
| climbs found | 607 in 33 rounds of 40 rides | 1,041 in 45 rounds, **345 of them slide 30 degrees or less** |
| largest share of a limit, the easiest climb | 0.92 | **0.89** |
| nose at its highest, degrees | 56 at 0.80 of the height | 47 at 0.80 |
| slide on the way up, degrees | 45 | 29 |
| comes round in 0.6 s, degrees | 128 | 125 |
| foam's line passes after, nose then | 1.1 s, 53 down | 1.5 s, 15 down |

- **So whole climbs exist that leave the body 11 % of every limit, and less slide costs the body nothing.** It costs height of the nose: 45 to 49 degrees instead of 55. (The board's ride is measured, the body's shares are worked out: a way for the body to do it is in hand for each.)
- What is left at 0.89 is how far the ankles are told to lean across, 0.8 s before the highest nose. **The landing doesn't stop them**: the reach toward the nose is at 0.85, held there, and at 0.56 in one that is only a little harder.
- The climbs grown for the board alone needed 1.06 to 2.27 (50 of them). Part of that gap is the reckoning's: begun from nothing it stays short of the best answer, and the eight easiest of the new ones give 1.2 to 1.8 that way too. A fair count of the old ones is still to be made.

**Our surfer on the easiest climb.** The same surfer and means as above, but the search may move the lean along the board by 0.15 rad at most (before: 0.6), and the body on paper they are led after is held to 85 % of the limits. Kindest wall, no white water that pushes, what comes known 0.7 s ahead (1.4 s near the wall). The climb is the first one of the table above (0.92, slides 45 degrees). Read twice, once by the search and once from the ride's own ticks:

| | back to the wave, led along the climb | then looked for by what comes out, 1,402 rides | chest to the wave, led along the climb | asked |
| --- | --- | --- | --- | --- |
| nose while under three quarters of the height | 45 | 45 | 46 (highest 51) | 45 |
| off its own way until then, degrees | 18 | 33 | **10** | 45 at most |
| comes round in 0.6 s, degrees | 59 | **90** | 76 (118 in all) | 120 |
| foam's line passes, nose then | 1.2 s after, 53 down | 1.2 s after, 10 down | 1.1 s after, 47 down | 0.6 s, below level |
| still on the board after the highest nose | 2.4 s, to the foot of the wave and out in front (3.0 s by the ride's own ticks) | 1.9 s | **3.65 s** | 2 s |

- **For the first time our surfer rides up the wall, over the top and down again, and is still standing at the foot.** What is missing is the round: three quarters of it.
- The ride with the chest to the wave (Goofy on the same wall) is the best one: it was found with one change to the search, which now begins with a stretch of 0.4 s and lengthens it bit by bit. The other two were found before that change.
- On the way up (back to the wave) their feet press where the body on paper presses, within 10 cm: +9, -2, -12, -15, -8, +1 cm from the feet's middle at 1.1, 0.9, 0.7, 0.5, 0.3 and 0.1 s before the top (paper: +20, +1, -20, -24, -2, +2).
- What they lose against the way: the board rolls over to the new side a tenth of a second too early (42 degrees at 0.1 s before the top, the way 17), so it points 92 degrees up the wave there and not 115, and comes to the top 11 degrees flatter.
- **These rides lean on the hand.** In the turn up the wall, from 0.65 to 0.4 s before the top, the inside hand is on the water with 88 N at most. Over the heels (back to the wave, as here) the game puts it 0.3 m ahead of the hips, over the toes 0.3 m behind (`REACH_ALONG` in `AttachedRider.ts`, as the leading or the trailing arm of real surfers). That is the only thing in which the body differs between heels and toes: with the chest to the wave the same inputs give the same ride to the last bit for 1.6 s, then the hand drags with 110 N and turns the board with 42 N m instead of 24, and the surfer falls at the top. With the hand set to the same place on both sides the two rides stay the same (only round-off after 2.28 s) and end at the same moment. Stance and wall mirrored together give the same ride to the last bit.

**The turn over the top is made of two throws** (2026-12-24, kindest wall; times from the highest nose).

1. **The upper body's lean goes over from one side to the other.** It keeps the surfer over the board and tips the board onto its new edge. On paper (held to 85 % of the limits): 64 degrees on one side at 0.4 s before, 61 on the other at 0.4 s after, the hips pushing with nearly all they may, 170 N m, most of the time. The game's surfer has 200 N m and 69 degrees to each side in every stance with the owner's switches (`stanceReach=keep`); from rest to rest that takes 0.6 s at least, so it is inside. The cure (`swingAxis`) gives no more strength or range, it only makes the push turn the board about its own long axis: without it, with the nose 60 degrees up, 87 % of it would turn the board about its upright, like a hand from outside.
2. **The shoulders turn against the board.** That makes the round. The test surfer holds them 50 degrees toward the way up through the low turn and the climb, and throws them 100 degrees over from about 0.2 s before to 0.15 s after. The game's twist has the same 100 N m and 50 degrees.

What the second throw is worth, on the test surfer (measured; five of the easy climbs, 145 rides; degrees round in 0.6 s, highest nose):

| the shoulders | round | nose |
| --- | --- | --- |
| never used | 57 to 72 | 34 to 44 |
| wound up in the low turn and never let go | 58 to 79 | 35 to 46 |
| wound up, let go to the middle | 81 to 100 | 40 to 51 |
| not wound up, thrown over | 93 to 102 | 41 to 50 |
| both, half as far | 88 to 100 | 41 to 50 |
| both, three quarters as far | 107 to 117 | 43 to 53 |
| **both, all of it (100 degrees)** | **120 to 134** | 46 to 56 |

So the strict measure (120 degrees in 0.6 s) needs the whole hundred degrees. Winding up only once the board is on the wall comes too late: the throw is due before the shoulders are back.

**When it has to begin.** The same five climbs with the throw earlier and later: it gives 112 degrees and more, with the nose at 44 and more, when it begins anywhere in a stretch of 0.17 to 0.28 s, that is while the board passes the middle of the wall (from 0.31 to 0.40 of the height until 0.54 to 0.73; the nose 6 to 10 degrees up at its start, 28 to 45 at its end; 0.45 to 0.75 s after the lowest point). Earlier it costs about 10 degrees of the round for each 0.05 s, later there is hardly a turn (58 to 71).

**In the clips** (from the written reads, by eye; both say the twist can't be measured): 54, back to the wave, shows it: on the way up the rear arm sweeps forward and the side and part of the back come into view, and 0.1 to 0.2 s before the highest nose the front arm is thrown up while the rear arm drops behind. 53, chest to the wave, doesn't: there the board swings round under a nearly still upper body and the chest opens after it.

**What a player would have to say** (on paper, nothing built). Two words: "up" through the low turn, then "round" as the board passes the middle of the wave.

| today's control | what it does to the shoulders | could it say the two words? |
| --- | --- | --- |
| the stick | nothing by itself: it asks for lean, and the balance uses the shoulders as it needs them | yes: held toward the wave, then over. It needs one new rule, only where the wall is steep: the shoulders lead to the side of the stick |
| Snap (RB, Q) | winds them up to 50 degrees toward straight up the wave, and the other way when the stick goes over (`snapAim`) | nearly: it gives the wind-up back while the board comes to point up, so half the throw is lost, and it puts the weight on the tail and folds the legs with it |
| X (weight on the back foot) | nothing | no side; it could only say "now" |
| Crouch and Compress (L2, R2) | nothing, they fold the legs | no side |
| the right stick | turned them until October (`rotate`); it swings the camera now | yes, but the camera would lose it |

**The whole round, found by letting the simulation search by itself** (2026-12-24, 04:00 UTC; kindest wall, no white water that pushes; everything measured). The planner follows the test surfer's way tenth by tenth. With both throws guided it gave 46 to 76 degrees in 0.6 s (5 rides). So `vertical-turn-free.ts` now looks for the last part of a ride without any way to follow: it keeps what was found up to 0.7 s before the top, draws 1,500 rides with throws of the lean or of the shoulders at drawn times, and climbs on from the best one (evolution strategy, 85 numbers, 4 rides a second). It is scored only by what comes out: the nose on the wall itself, the slide, the round in 0.6 s, the time up. Nothing in the score speaks of throws. After 2,600 rides it had found both of them:

| s from the top | tilt, ours / test surfer | shoulders | weight on the board | body over the deck, ours |
| --- | --- | --- | --- | --- |
| -0.3 | -10 / 19 | -51 / -50 | 1.86 / 1.62 | 0.63 m |
| -0.1 | -46 / -17 | -14 / -16 | 0.84 / 1.39 | 0.65 m |
| 0 | -65 / -44 | 18 / 22 | 0.97 / 1.22 | 0.68 m |
| +0.1 | -75 / -72 | 30 / 43 | 0.79 / 0.73 | 0.72 m |
| +0.2 | -73 / -72 | 17 / 51 | 0.41 / 0.26 | 0.79 m |
| +0.4 | -46 / -55 | -37 / 50 | 0.22 / 0.39 | 0.85 m |

- **Back to the wave** (`turn-back` in `step3-rides.json`, counted again from its start): nose 52 degrees at 0.84 of the height, 46 on the wall itself, slide 46, **123 degrees round in 0.6 s**, 132 in all. The surfer falls 0.86 s after the top.
- **Chest to the wave** (`turn-chest`): nose 50, slide 55, 110 in 0.6 s, 121 in all, up 1.01 s. By the search's own reading another try had 121 in 0.6 s with the slide at 40.
- **The feet stay heavy because the legs open through the turn:** 0.63 m over the board at the wall, 0.85 m, their full length, 0.4 s after the top. In the rides before, the legs sprang back early and the board was weightless (0.01 to 0.2) in the tenths in which it should tip.
- **And that is why the surfer falls:** at full length there is no leg left when the board goes on down the wall (0.9 m in 0.6 s). The surfers of the clips do the opposite (from the written reads, by eye): 54 has the hand on the deck 0.28 to 0.33 s after the highest nose, 53 folds the front knee from 130 to 100 degrees through the turn.
- With the deeper fold as a test (`deepen`, taken out of the owner's address on 15 December), the planner's ride tipped over all the way (-51, -68, -79 degrees at 0, 0.1, 0.2 s) and was never weightless, but the shoulders came late: 49 degrees in 0.6 s, 106 in all, up 1.87 s. The whole round above came without it.

**How exact it has to be** (`turn-back`, one thing changed at a time from 0.7 s before the top on; round in 0.6 s, highest nose):

| | shoulders | legs | lean (ankles and side swing) |
| --- | --- | --- | --- |
| 0.10 s earlier | 42, 40 | 32, 24 | falls at the top |
| 0.05 s earlier | 113, 52 | 43, 14 | falls at the top |
| as found | 123, 52 | | |
| 0.05 s later | 110, 49 | 120, 51 | 20, 49 |
| 0.10 s later | 125, 36 | 115, 50 | falls in the low turn |
| 0.15 s later | 109, 32 | 111, 50 | falls in the low turn |
| three quarters as large | 108, 49 | 74, 48 | 85, 42 |
| a quarter larger | 122, 53 | 48, 62 | 126, 50 |

With every number off by chance (five rides by up to 5 % of a lot of it, five by up to 10 %): 116 to 124 degrees, all ten. So the shoulders have a window of 0.2 s, 0.05 s early to 0.15 s late, and the legs may open up to 0.15 s late but not earlier. That could be a button or a flick. The lean has no window at all: it is the balancing itself, and 0.05 s late is a fall. Nobody can give that by hand; it has to be the balance's own answer to what the board does. (Here the balance answers nothing: all numbers are fixed beforehand.)

**The first whole ride, and the rule of the feet that made it possible** (2026-12-24, 04:27 UTC; kindest wall, no white water that pushes, no deeper fold, back to the wave; `whole-back` in `step3-rides.json`, counted again from its start).

| | asked | this ride |
| --- | --- | --- |
| nose on the wall itself, degrees | 45 | 48 (highest 62, at 0.90 of the height) |
| slide until the highest nose | 45 at most | **55** |
| round in 0.6 s | 120 | 126 |
| the foam's line passes | 0.6 s after, nose below level | 1.25 s after, nose level (+1), at the foot of the wave |
| still on the board after the highest nose | 2 s | 4.19 s |

Until then a ride was a list of forces fixed beforehand, and a mistake of a hundredth grew until the surfer fell. Now the feet answer:

> **pressure across the board = a(t) + 2 c, never further than 0.13 m from the feet's middle**

- **c** is the point across the board that the body is about to fall to, m from the feet's middle: where its weight points now, along the push it feels, plus its sideways speed / w, with w = the root of (felt gravity / height of the body). The game measures it already, a thousand times a second (`HumanBalance.state.across`; the fall test uses it). With less than 0.2 body weights on the feet nothing is measured, and only a(t) stands (then the limit is the ankle's own 0.25 rad, not the 0.13 m).
- **2** is the gain. Everything above 1 catches a fall that the feet can still reach. Tried on the turn found before, turned over number by number: 1.2 and 1.5 fall on the way up, 2 and 3 come over the top (87 and 83 degrees in 0.6 s before any new search).
- **a(t)** is a found number, one for each tenth of a second, -0.35 to 0.35 m. It is what leans the body on purpose: as long as it stands to one side, the body has to lean to the other for the sum to rest.
- The pressure becomes the ankles' rest: rest = angle + (80 x the ankle's rate - pressure x weight on the feet) / 800, at most 0.25 rad to each side, through the muscles' lag of 0.05 s. From there on everything is the game's own ankle.
- The upper body and the shoulders are told where to be, not how hard to push: torque = 600 (wanted lean - lean) - 90 rate, 200 N m at most; 150 (wanted twist - twist) - 20 rate, 100 N m at most.

**From when to when.** From 1.0 s after the start (1.3 s before the top, the beginning of the low turn) to 4.0 s (1.7 s after the top, on the flat in front of the wave).

**What the game's own balance does meanwhile.** It goes on working out its answer at every tick, but three of its outputs are replaced: the ankles across, the side swing and the hips' twist. Everything else stays its own: the balance along the board (only the rest of the pitch ankle is moved by up to 0.3 rad), the legs with their spring and pace (Compress held as far as the plan says), the grip, the hand on the water, the fall tests. From 4.0 s on it has everything again, and rides on for 2.5 s with the stick still held up the wave.

What the rule does to the exactness (the turn of 123 degrees with the feet answering, before any new search, 87 degrees; the throws moved in time):

| | forces fixed beforehand | with the feet answering |
| --- | --- | --- |
| lean 0.05 s early / late | 0 / 20 degrees, falls at the top | 85 / 64, up 0.55 / 0.78 s |
| shoulders 0.05 s early / late | 113 / 110 | 74 / 93 |
| every number off by chance by up to 10 % | 116 to 124 (5 rides) | 81 to 88 (4 rides) |

**Chest to the wave: the same ride** (`whole-chest`, counted from its start, 05:17 UTC). The same numbers with the surfer the other way round: nose 62 (48 on the wall itself), slide 55, 126 degrees in 0.6 s, the foam's line 1.25 s after the top, up 4.22 s. Until the top it is the same ride to the last bit, afterwards within 0.2 degrees until 5 s. The hand on the water is the only thing in which the game's body differs between heels and toes, and this ride never uses the hand. (A real ankle gives more over the toes than over the heels; the game's has 0.25 rad to both sides.)

**The slide under 45 degrees** did not come: 20 minutes of search from the whole ride (04:51 to 05:11 UTC), no better ride.

**How exact the whole ride is** (`whole-back`, the throws moved in time or made smaller from 0.5 s before the top on, the feet answering; round in 0.6 s, s up after the top):

| | shoulders | legs | lean | all three |
| --- | --- | --- | --- | --- |
| 0.10 s earlier | 114, 0.45 | 54, 0.30 | 33, 0.27 | 25, 0.17 |
| 0.05 s earlier | 111, 0.43 | 63, 0.32 | 71, 0.50 | 84, 0.55 |
| 0.05 s later | 124, 0.57 | 140, 0.57 | 13, 0.12 | 132, 0.58 |
| 0.10 s later | 132, 0.70 | 142, 0.55 | 32, 0.25 | 69, 0.68 |
| 0.15 s later | 127, 0.67 | 145, 0.57 | 30, 0.23 | 0, 0.02 |
| nine tenths as large | 118, 0.58 | 144, 0.65 | 99, 0.45 | 143, 0.57 |
| a tenth larger | 126, 1.28 | 118, 0.58 | 137, 0.70 | 60, 0.32 |
| every number off by chance by up to 10 % | | | | 106 to 143, 0.6 to 0.9 (5 rides) |

The round stands most of this. **Staying up stands none of it:** as found 4.2 s, with anything changed 0.1 to 1.3 s. The reason is the light stretch 0.35 to 0.55 s after the top: without weight the feet can't answer, the board rolls free, and a small difference grows a hundredfold until it meets the water again.

**One fixed movement? Not with a blind low turn** (05:12 UTC, `vertical-turn-law.ts`). The whole ride's numbers run off from other starts: speed up to 5 % off, heading up to 5 degrees, place on the wall and along it up to 0.3 m, 30 starts drawn at random, each with the flick right, 0.1 s early and 0.1 s late (the movement stands still at 1.9 s, 0.38 s before the top, until the flick comes; right is when the board passes a quarter of the height). **0 of 90** come round 90 degrees and stay up 2 s; 1 of 90 comes round at all. One thing at a time, from the start of the low turn:

| off by | round in 0.6 s | |
| --- | --- | --- |
| place up the wall, 0.3 m and less either way | 93 to 136 in 6 of 8 rides | up 0.4 to 0.8 s |
| place along the wave, 0.3 m and less either way | 75 to 145 in 8 of 8 | up 0.5 to 0.9 s |
| speed, half a per cent slower / faster | 134 / 15 | up 0.7 / 0.1 s |
| speed, 1.2 % and more | 6 to 46 | falls in the climb or at the top |
| heading, half a degree either way | 30 and 36 | up 0.2 s |
| heading, 1.2 degrees and more | 7 to 76 | falls in the climb or at the top |

**A movement that corrects itself does better at once** (`vertical-turn-feel.ts`). It knows how the ride goes when it goes right, tick by tick (where the board is on the wave, how it lies and turns, where the body is over it), answers every difference by a share of it, and takes as its own moment the one that fits best. The shares are worked out from 480 rides with small nudges (least squares, then the linear quadratic regulator); nothing is known of the water that comes. 16 starts each, all of it measured at 04:53 UTC:

| starts off by | the numbers alone: round 90 and more / nose 44 and more | correcting itself |
| --- | --- | --- |
| a tenth of the spread above | 8 / 16 of 16 | 12 / 16 |
| a quarter | 2 / 8 | **12 / 16** |
| half | 0 / 6 | 9 / 15 |
| all of it | 0 / 3 | 3 / 13 |

None of them stays up 2 s (0.6 to 1.6 s at most): the landing again.

**The throw as one movement that starts with the flick** (05:24 to 05:45 UTC; `vertical-turn-flick.ts`, `vertical-turn-throw.ts`; kindest wall, no white water that pushes, back to the wave). The low turn before it is the balance's work, so the spread is now put in at the flick itself, 0.38 s before the top: the board up to 5 % faster or slower through the water, board and body turned by up to 5 degrees, the foam's line up to 0.3 m nearer or further, and the flick right, 0.1 s early or 0.1 s late (until it comes, the body holds what it does). 30 draws, 90 rides:

| round 90 degrees and more in 0.6 s | flick right | 0.1 s early | 0.1 s late | up 2 s |
| --- | --- | --- | --- | --- |
| the whole ride's numbers as found, feet answering | 16 of 30 | 0 | 1 | none |
| **correcting itself by what is felt, after 14 minutes of search** | **23 of 30** | **18** | **18** | none |

- What is felt: how the board lies and turns, where the body is over the feet and how it moves, the weight on the feet, the board's way through the water, how far lean, shoulders and legs are. Not the water ahead and not the place on the wave. The movement takes as its own moment the one that fits best what is felt (never backwards, at most 0.25 s from the time since the flick). By the clock alone: 25, 10 and 18 of 30.
- The 30 draws were never used in the search. The movement is kept in `step3-throw.json`.
- **So the turn itself can be one movement that a player starts, a tenth of a second early or late. The landing is what is missing:** half of the rides are down 0.6 s after the top, the longest after 1.0 s (by the clock alone 1.45 s).

**The landing.** In the whole ride the feet carry nothing from 0.35 to 0.55 s after the top; meanwhile the board turns its nose 110 degrees down and the body ends 0.6 m behind the middle of the board, and it comes down with 2.3 body weights at the foot of the wave. Can the game's own balance take over there (stick up the wave, let go or down; Compress held or not)?

| handed over after the top | from the ride as found, up for | from the 30 other states |
| --- | --- | --- |
| 0.3 to 0.7 s, or as the weight comes back | 0.5 to 1.3 s | 0 of 30 stay up 2 s |
| 0.8 s | 1.1 to 1.8 s | 0 of 30 |
| 1.0 s | 1.5 s without Compress, more than 2 s with it | not ridden |
| 1.5 s | 2 s and more | not ridden |

So the balance can have the surfer back about 1 s after the top, but it can't catch the landing, and from other states nothing does yet. How far the rides of the better movement lie apart as the weight goes (one sigma): the board 7 degrees in pitch, 14 in yaw, 23 in roll; the body 16 cm across, 2.6 m/s across against the board. That is far more than two feet 26 cm apart can catch: the throw has to be judged by how it leaves the board when the weight goes, and the light moment has to become shorter.

**Why the feet are empty after the top** (read from the whole ride tick by tick, `whole-back`; the last rows worked out from them).

| s from the top | -0.4 | -0.2 | 0 | 0.2 | 0.33 | 0.47 | 0.6 | 0.8 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| the body's own speed up, m/s | 1.5 | 2.6 | 2.4 | 1.4 | 0.7 | -1.0 | -2.0 | -3.6 |
| the board's | 2.1 | 4.9 | 2.3 | -0.4 | -2.8 | -2.4 | -2.2 | -3.3 |
| the deck turned from level, degrees | 8 | 31 | 79 | 74 | 85 | 80 | 69 | 55 |
| from the feet to the body's middle, m | 0.63 | 0.61 | 0.74 | 0.85 | 0.92 | 0.96 | 0.92 | 0.89 |
| the legs still folded by, m | 0.28 | 0.29 | 0.18 | 0.06 | 0.02 | 0.01 | 0 | 0.01 |
| weight on the feet | 1.65 | 1.76 | 0.90 | 0.61 | 0.01 | 0.01 | 0.38 | 1.08 |

- From the top to 0.5 s after it the deck stands on edge, so the feet can only push the body away from the wall and hardly hold it up. The body flies: it still has 2.4 m/s up at the top and is back at the same height half a second later.
- The board goes down from 0.25 s on. The legs begin to open 0.17 s before the top and are at their full length (0.90 m) 0.33 s after it. That is the moment the weight goes.
- **They are only 6 cm too short**: the most that would be needed is 0.96 m, 0.48 s after the top. Worked out with the board going as it did: a body that comes to the top 0.25 m/s slower would just keep the feet on the board, one 0.5 m/s slower (1.9 in place of 2.4) has 4 cm of leg left. (Legs that open 0.1 s later, with nothing else changed, didn't help: 142 degrees round, up 0.55 s, in the table above.)

**Can the feet keep their weight?** (06:57 to 07:17 UTC, measured, same wave.) The search was allowed to change everything from 0.9 s before the top on, so the legs' path in the climb too, and lost points for every moment with less than half a body weight on the feet. In 12 minutes 2,792 of its tries came over the top (nose 45 and more, 80 degrees round and more):

| the body's own speed up at the top, m/s | tries | with a quarter of the weight and more all the time | least weight, middle |
| --- | --- | --- | --- |
| 1.5 to 2.0 | 7 | 0 | 0 |
| 2.0 to 2.5 | 1,905 | 1,326 | 0.37 |
| 2.5 to 3.0 | 788 | 400 | 0.25 |
| 3.0 to 4.0 | 89 | 2 | 0 |

- So yes, and a slower body is not needed for it: 2.0 to 2.5 m/s up at the top is enough, 3 is too much.
- **But none of these 1,728 stays up longer than 0.87 s.** The one looked at tick by tick (nose 55, 107 degrees round, never under 0.47 body weights) keeps its weight because it stays where it is: for half a second after the top the board hangs at 0.77 to 0.88 of the height with 3 to 4 m/s through the water, slides sideways, and the body falls off it at 0.65 s. The whole ride does the opposite: its board drops from 0.90 to 0.22 of the height in 0.9 s and gains speed, 2.6 to 11.4 m/s through the water.
- That is no accident. Something that slides straight down a wall of 79 degrees presses on it with a fifth of its weight (cosine of 79 degrees: 0.19, worked out), more only where its way bends. A light moment belongs to the way down in front of the foam. What can be won is its length and how the body goes into it, not that it is gone.

**Answers learned from whole rides: the first landings from other starts** (07:30 to 08:20 UTC; `vertical-turn-throw.ts`, `guide`; same wave, back to it). Small nudges foretell badly what happens to a ride that is really off (they miss 60 to 110 % of the change in 0.05 s). So every ride is remembered in stretches of 0.05 s: what was off at the beginning, what was asked, what was off at the end. One straight line a stretch is fitted to up to 900 of them, the linear quadratic regulator makes numbers and answers of it, and the best on 24 new starts is taken. Aimed at is a state from which the game's own balance has the surfer back: with Compress held that is so from 0.82 to 1.67 s after the top of the whole ride, and at 0.92 s one thing alone may be off by about 4 degrees in pitch, 6 in yaw, 11 in roll, 8 cm or 0.55 m/s.

Flick right, spread put in **at the flick**, 30 starts a row that the learning never saw. "Lands" is 90 degrees and more in 0.6 s and up 2 s after the top:

| share of the full spread | come round | land |
| --- | --- | --- |
| 15 % | 30 | 20 |
| 30 % | 30 | 14 |
| 45 % | 27 | 5 |
| 60 % | 22 | 2 |
| 80 % | 18 | 2 |
| all of it (5 %, 5 degrees, 30 cm) | 11 | 0 |

- Before this no start but the ride's own ever landed. One straight rule stops at about a third of the spread: these counts are from the movement after 10 rounds of learning, and after 30 rounds (27 minutes in all) it lands 27 of 60 at 35 %.
- One thing alone may be off by a quarter of the spread in speed (faster) and way (one side only), by a quarter less to three quarters more in the foam's place; a flick 0.05 s early or late is too much.
- **What is felt is enough.** With the water's upright, its flow, the depth, the height and the place on the wave added to it, the learning foretells no better (5 rounds, 900 stretches each), only in the first 0.05 s after the flick (68 % missed without, 26 % with the place).
- **It is the landing that fails, not the turn.** Of 60 starts at 35 % one did not come round and 32 fell, 24 of them 1 to 2 s after the top, nearly all because the body gets out of reach of the feet.
- **And those rides are not lost.** Of 30 starts at 35 % 12 fell. From 0.35 s after the top on, numbers that land them were found for 10 of the 12, after 17 to 161 tries each, and from 0.6 s on for 9 of 10 (by somebody who knows all that comes). So a better rule for the landing can win most of them.
- **What the landed ones have in common** (09:22 to 09:29 UTC, `save` with `common`). 13 rides of such starts that come round and fall went on 300 times each from 0.35 s after the top with numbers changed by chance; 137 of the 3,900 land, from 11 of the 13 starts. Where at least four landed (10 starts), landed and fallen rides of the same start side by side, all 10 the same way:

| | landed | fallen |
| --- | --- | --- |
| 0.9 s after the top, hips from the board's middle line, across | 5 cm | 14 cm |
| the same moment, the board still turning about its upright (8 of 10) | 2 deg/s | 29 deg/s |
| 1 s, hips above the board | 81 cm | 77 cm |
| 1 s, body leaned back along the board | 18 deg | 15 deg |
| 1.15 s, weight on the feet, body weights | 2.0 | 1.5 |

  (These chance rides ran the numbers of their own ride again, without the learned answers from 0.35 s on.) The feet reach 13 cm to each side, so a body 14 cm out can't be held. One number of the 51 does it in all 10 starts: **the upper body's lean in the light moment, 0.35 to 0.55 s after the top** (correlation with the time up -0.27; no other one passes 0.12). Without weight on the feet nothing else moves the hips. (The table shows also the beginning of the falls themselves; the lean is the cause, for it was changed by chance.) So they do not stay lower and do not put the weight forward: they bring the hips over the middle of the board before the weight comes back.
- **As a rule it brings nothing** (09:48 to 10:00 UTC, `examples.law`). The lean by where the hips will be when the weight comes back is no line: on the 10 starts the hips' distance alone explains 54 % of the best lean, their sideways speed 22 %, distance plus speed times the time left 29 to 35 %. Ridden with the answers running, 60 starts and 60 others at 35 % put in at the flick: 25 and 28 land without it, 21 and 18 with the lean by the distance, 22 and 21 with the same change for all; a search over its six factors (240 tries) found nothing better than no rule. What the lean gave the rides without answers, the answers give already.

**Where the spread is put in** (08:30 to 08:45 UTC, `climb` and `speeds`). A player does not begin at the flick. The same full spread put in at the wall's foot, 0.5 s before the flick, 30 starts; how far they lie apart at the flick, 0.5 s later by the clock, one sigma:

| | speed | height on the wall | nose up | nose, all directions | way, all directions | still up |
| --- | --- | --- | --- | --- | --- | --- |
| put in at the flick itself | 3.0 % | 0 | 1.6 deg | 2.4 deg | 2.5 deg | 30 |
| put in at the foot, the feet's rule alone | 4.1 % | 0.04 (10 cm) | 3.1 | 4.7 | 3.3 | 25 |
| put in at the foot, the climb steered by learned answers | 4.4 % | 0.04 | 2.2 | 4.4 | 4.3 | 30 |

**The moment by the speed that is felt.** Height is paid with speed. The ride passes the foot with 7.5 m/s through the water and has 2.1 m to climb, so a small share of speed at the foot is 3.8 times that share at the top (worked out; with 8.0 m/s 2.8 times, with 8.5 2.3 times). No steering takes that away, only a turn that begins higher or lower. So the movement can wait until the board is slower than a fixed number. Spread put in at the foot, 30 starts a cell, those that come round:

| share of the full spread | by its own clock | waits for 6.4 m/s | waits for 6.2 m/s |
| --- | --- | --- | --- |
| 10 % (throw as learned at the flick) | 14 | 23 | 25 |
| 20 % (same) | 12 | 16 | 15 |
| 35 % (climb steered by learned answers) | 15 | 16 | 20 |
| all of it (same) | 5 | 9 | 10 |

- At the moment itself the starts still lie apart: at 6.2 m/s 0.12 s in time, 0.11 of the height (26 cm), 0.6 m/s in how fast the body rises, 15 degrees in the nose, 26 in the way, because the board turns with 100 to 300 degrees a second there.
- These movements had learned their landing for a turn that begins at one moment: 0 to 3 of 30 land in every cell.
- **Corrected at 10:00 UTC: once the movement is learned as one from the foot on, the plain time is the better clock.** Its spread put in at the foot, come round / land of 30:

| share of the full spread | plain time since the foot | its own clock | waits for 6.4 m/s |
| --- | --- | --- | --- |
| 10 % | 30 / 19 | 30 / 21 | 28 / 13 |
| 20 % | 30 / 17 | 29 / 13 | 28 / 9 |
| 35 % | 28 / 9 | 27 / 7 | 23 / 3 |
| all of it | 16 / 1 | 13 / 1 | 14 / 1 |

  With 60 starts and nine other rules for the moment (6.6, 6.4 and 6.2 m/s, each also with the nose's height counted in) none comes round more often than the plain time by more than chance: 30 of 60 by the time, 12 to 33 by the others.
- **Faster at the foot, the same movement:** 3.5 % faster it still turns at the top; 7 % faster (8.0 m/s) the board stands at 1.05 of the height, on the lip itself, and comes round by 40 degrees; 10 % faster it never stands up. It never leaves the water. 8.0 in place of 7.5 m/s is 40 cm of height (worked out): the turn would have to begin that much lower. Not looked for.

**The count on fresh starts** (10:28 to 10:38 UTC, `tally` and `examples.library`; same wave, back to it, spread put in at the foot, 0.88 s before the top, plain time). 30 starts that no search and no learning ever saw, ridden in one go at the end:

| share of the full spread | come round | land | of those that come round |
| --- | --- | --- | --- |
| 10 % | 29 | 23 | 79 % |
| 20 % | 28 | 18 | 64 % |
| 35 % (1.75 % of speed, 1.75 degrees, 10 cm of foam) | 30 | 13 | 43 % |
| all of it (5 %, 5 degrees, 30 cm) | 14 | 1 | 7 % |

- **How it was learned.** One ride was found by searching. Its answers come from 8,229 rides with the spread put in at the flick, then 3,541 with up to 18 % of it put in at the foot (`guide`, by the moment of 6.4 m/s), then 2,428 with up to 27 % (by the plain time). On top of it 20 ways to land, one of them chosen 0.6 s after the top by what is felt (the way that landed most of the states that felt alike). Four of them only give the surfer back to the balance 0.15 or 0.3 s sooner or later, 16 were looked for on 120 states of other starts, 30 to 100 % of the spread.
- **What each part brings**, the same 30 starts, landed:

| share | first movement (3,541 rides) | and 2,428 more | and 5 ways to land | 15 | 20 |
| --- | --- | --- | --- | --- | --- |
| 10 % | 21 | 18 | 23 | 23 | 23 |
| 20 % | 13 | 10 | 17 | 17 | 18 |
| 35 % | 6 | 3 | 9 | 12 | 13 |
| all of it | 0 | 1 | 1 | 1 | 1 |

  From 15 on the curve is flat. On the 60 states kept aside the best of the 20 lands 30, the one that is chosen 11. By the size of the start's spread (its largest part, all 180 states): under 35 % any of them lands 54 of 72, 35 to 60 % 38 of 84, more than that 8 of 24.
- **Begun at the wrong moment nothing lands.** Come round / land of the same 30, the movement without the ways to land: 0.1 s early 14 / 0 at 35 % and 3 / 0 at all of it, 0.1 s late 1 / 0 and 4 / 0. Even 0.05 s, which is 38 cm of way, lands 0 of 30 (30 other starts, 10, 35 and 100 %). Its own clock doesn't cure that. No learning had it in; the beginning has to be felt.
- By chance alone the unchanged start is not safe either: with 1 % of the spread 22 of 30 land.

**What the landing starts from** (0.35 s after the top; 60 other starts a row, those that come round; the first movement). In the good ride the hips are 48 cm beside the board's middle line and move 1.1 m/s across it, and the board has about 37 degrees left to turn (worked out from how fast it turns). Off from that, mean and one sigma:

| share | hips across | speed across | speed along | the board's turn | land |
| --- | --- | --- | --- | --- | --- |
| 10 % | 0 +- 1 cm | 0.0 +- 0.1 m/s | 0.0 +- 0.1 m/s | 0 +- 0.4 deg | 37 of 60 |
| 20 % | -1 +- 2 | 0.0 +- 0.2 | 0.1 +- 0.2 | -1 +- 1 | 38 of 60 |
| 35 % | -2 +- 4 | 0.2 +- 0.5 | 0.2 +- 0.2 | -1 +- 2 | 19 of 58 |
| 35 %, those that land | -1 +- 3 | 0.2 +- 0.3 | 0.1 +- 0.2 | 0 +- 1 | |
| all of it | -14 +- 13 | -0.1 +- 1.3 | 1.4 +- 1.3 | 4 +- 7 | 2 of 30 |

- **Can it be caught at all?** (`save`) From that moment on numbers were looked for that land each fallen ride, by somebody who knows all that comes, 240 tries each. At 35 %: 9 of 28 land by themselves and 13 of the other 19 can be landed. At all of it: 2 of 13. The ones that can be landed are off by 6 cm, 0.5 m/s and 4 degrees in the board's lie (root mean square, 13 rides), the 11 that can't by 29 cm, 3.3 m/s and 23 degrees. **So the full spread comes to the landing about three times as wide as the 35 % do, what can't be caught lies five to seven times as far off as what can, and more ways to land don't help.**
- **Can the turn take it?** (`fan`) The found ride was walked to other arrivals in small steps and learned anew at each. It lands up to 2.0 degrees straighter up the wall, 0.7 degrees less straight, and 2.3 % faster. The next step failed each time (-2.4 and +0.9 degrees, +3 %; about 300 rides each: not found, not impossible). Slower and the foam's place were not reached. Learning wide around one arrival (full spread of speed and foam, 1 degree either way) gained nothing in 9 minutes: 21 of 30 come round and 2 land, before and after.
- **Which limit?** Hips half as strong again (150 in place of 100 N m) change none of the counts. With feet that reach 16 cm in place of 13 this movement still comes round (30 of 30) and lands 0; with 300 in place of 200 N m for the trunk the unchanged ride falls in the turn. It was made for today's limits and would have to be learned again to say anything. Not done.

**What would have to be different: the arrival.** On the wall there is no room, the numbers stand at their limits half of the time (48 to 50 %). Before it there is. In a first trial (`climb` from 0.4 s before the foot, 1,820 rides of learning) the full spread put in there leaves at the foot, one sigma of 30 starts:

| | speed | way | all that is felt, in small differences |
| --- | --- | --- | --- |
| put in at the foot itself | 3.0 % | 2.9 deg | 0.39 |
| put in 0.4 s before, the feet's rule alone | 4.1 % | 4.5 deg | 1.72 |
| put in 0.4 s before, learned answers | 3.8 % | 2.3 deg | 0.95 |

None falls on the way. So the run-up can bring the way in, not the speed. What the turn stands is about 1 degree and 1 % (one sigma of the 35 % row).

**The open road (a guess, not a result):** a narrower arrival, made before the foot. A longer run-up that is steered by what is felt, a beginning that is felt and not timed, and a few movements side by side for the speed. It is not followed on this test wall: what is learned here would have to be learned again on the Canyon's own steep part, where the trick has to work.

**What is kept, and how to make it again.** `step3-answers.jsonl`: line 1 the found ride, lines 2 and 3 the two movements with their answers (`from: { file, line: 0 | 1 }` of `vertical-turn-throw.ts`), the rest the 20 ways to land (`examples.library.files`). `step3-fresh.json`: the 30 starts kept aside and what each of them did in every row. `step3-jobs.json`: the settings of the runs (`THROW`; put the files' folder in front of their names). `CLOSED.md`: the roads that are closed. Everything was ridden with the owner's switches of 24 December (`ADDRESS`).

### F. What the rule would be in the game (a proposal; nothing of it is built, and it is not ready to be built)

**What the player does.** Rides up the wall with the stick up the wave, flicks it over while the board climbs, and holds Compress for the landing. Nothing new to press. The flick is only the permission; the turn itself begins 0.5 s after the foot of the wall.

**What the movement replaces.** Three of the five things the balance sends to the body: the pressure across the feet, the side swing of the upper body and the twist of the hips. The legs and the ankles along the board are asked in the way the player's own buttons ask them today (Compress and the trim, at most 0.3 rad). The balance along the board, the legs' springs and pace, the strength of hips and ankles, the grip, the fall tests and all forces of the water stay the game's own. Nothing pushes board or surfer from outside.

**From when to when.** From the wall's foot (0.88 s before the top, 7.5 m/s through the water) until 0.87 s after the top: 1.75 s. It has to begin at the foot and not at the flick, because a player brings the spread to the foot.

**How it hands back.** The balance never stops working out its own answer, and it is told every tick what was really sent to the feet, so its forecast is up to date. It gets all outputs back in one tick, with Compress held. That works from 0.82 to 1.67 s after the top of the whole ride (14 moments tried).

**What it knows.** Its own course: what should be felt at each of its moments, and the five numbers there. A table of answers: so much more pressure, lean, leg, trim and twist for each thing that is felt to be off. The time since the foot. Twenty ways to land, of which it takes one 0.6 s after the top, by what it feels then. Not the water ahead, not the place on the wave.

**What brought most**, one after the other, spread put in at the foot, 35 % of it, 30 starts a row:
- answers learned for a spread that is put in at the flick, by the movement's own clock: 10 come round, 1 lands;
- answers learned as one from the foot on: 29 and 6;
- twenty ways to land on top: 30 and 13.
- The moment told by the speed that is felt brought much for a movement that was learned from the flick on (10 % of the spread: 14 come round, then 23) and nothing for one learned from the foot on. Arriving faster brought nothing. Room at the limits could not be won: the numbers stand at their limits half of the time (48 to 50 %) whatever was tried.

**What is missing.** The door is narrow. Within a third of the spread at the foot (1.75 % of speed, 1.75 degrees, 10 cm of foam) it works in 13 of 30; over all of it in 1 of 30; begun 0.05 s early or late (38 cm of way) in none of 30, even with a tenth of the spread. So before any of this goes into the game something has to bring the surfer to the foot of the wall that exactly and has to feel the moment when he is there.

**Against the closed roads.**
- Not a pivot added by hand, a yaw hand or a push on the ankle from outside: every number goes through the feet, hips and legs with their own limits.
- Not less lean, no cap, no looser rule for the feet, no push of the legs at the light moment: the legs open behind the top and nothing pushes.
- **Near to closed ones, said plainly:** "the felt loops" and "gains from the measured one-tick answers" (this too answers by what is felt, with learned gains). Those were for the balance that runs all the time on ordinary waves. This one runs for under two seconds, only on the very steep part, only after the player's flick, and then hands back. That is a difference in where it is used, not a proof.
- The water's slope is not used as a sense.

**What is not known.** Water that pushes (white water, a falling lip): none in these tests. Medium's own wall. What is felt 0.1 s late, as in the game. The spread that a real player and today's balance bring to the foot of the wall.

## Order 19: a hand in the wave at the turn at the top (25 December 2026)

**On paper it gives less than a third of what is missing, and mostly the wrong way. Stopped after step 1, as the order says; no switch was built.**

**How it was worked out.** The hand of clip 55 was put beside stored rides, tick by tick; nothing of it goes back into the rides (`src/dev/handPaper.ts`). It goes in beside the front foot 0.1 s after the highest nose and comes out behind the rear foot at 0.68 s, 0.75 m from the board's middle line or as far as the arm gets (1.25 m from the hips as in the game; 1.45 m changes nothing that matters), to the wrist and from 0.3 s on to half the forearm. The push is the game's own law for a standing hand (drag 1.1 on 0.013 to 0.024 m2, lift 1 on 0.013 m2, at most 0.4 body weights = 286 N) with the water's own movement at that place. All of it is on the kindest wall and the older shapes the stored rides were made on, with the owner's switches of 24 December. The 30 fresh starts are the same rides as in `step3-fresh.json` (30 of 30 in both rows; the first movement, without the library of landings).

| | what is missing | the clip's hand gives | a third or more, the right way |
| --- | --- | --- | --- |
| about the board's length in the light moment, the surfer who can't fall, 163 of 198 rides with 0.1 s or more of it | 3 / 35 / 65 N m s | -46 / -32 / -8 N m s | 8 of 163 |
| the same, the best of 20 places and depths at every tick | | 0 / 0.7 / 15 | 33 of 163 |
| the body across the board 0.35 s after the top, our surfer, full spread, the 11 that come round | 30 to 250 N s, to either side | 37 to 56 N s, always away from the inside | 4 of 11 |
| the same, 15 that don't come round (4 more are over before) | 66 / 290 / 549 N s, to either side | 0 to 53 N s, away from the inside | 2 of 15 |

(10th / 50th / 90th of 100. The body across: off the good ride, as place and speed together, 73 kg.) At 35 % of the spread the hand gives a third or more the right way in 20 of 30, because little is missing there: 32 N s in the middle. It pushes 54 N s in every ride, whichever way is missing.

**Why.** The size is there: 250 to 286 N, at the limit in two thirds of the ticks. The direction isn't. At the top the board slides down the wall with its inside edge first, at 2.7 / 3.2 / 3.6 m/s through the water (the 198 rides, mean of the first 0.4 s; 0.9 in the late and 1.4 in the early turns on feet, where the hand does less harm). The water then pushes the hand back up the wall, not out of the water: 84 N s across against 16 N s up. That push works below the body's middle and tips the surfer over the hand, to the inside, where they fall already.

**The owner's three questions, on paper only:**
- **Sharper?** No, not with the way of this clip. Until 0.35 s after the top it holds the turn back by 47 N m s (our surfer); the whole turn has about 16 (worked out: 4.5 kg m2, 126 degrees in 0.6 s). Only behind the rear foot, from about 0.5 s on, does it turn the nose in.
- **Slower?** Yes. 1.0 m/s in 0.6 s in the steep turns of the surfer who can't fall, 1.2 m/s in our found ride, 0.4 m/s in the early turns, nothing in the late turns on feet alone.
- **Steadier?** No: the wrong way in the light moment.

A hand that only skims doesn't save it. With lift and no drag at all it would give a third in 119 of 163; with the drag a flat hand has (lift 0.25, and 3.3 times as much lift as drag; from the usual formula for planing plates, not measured) in 20 of 163.

**Corrected on 25 December, 15:00 UTC.** The first version of these numbers (commit 1c656898f: -29 N m s, 7 of 163) had the hand beside the water where the wall is steep: the wall gives the depth square to its surface times the normal's rise, and the hand was moved by that times the rise once more. It is now where it is said to be (off by 5 mm at most, all rides). Every finding stayed as it was.

**Is the body of the surfer who can't fall in the water?** No. Measured against the real surface at each part's own place, square to it, the body's middle is clear of the water by:

| s after the highest nose | 0 | 0.1 | 0.2 | 0.3 | 0.5 |
| --- | --- | --- | --- | --- | --- |
| early turns, 327 rides | 0.46 m | 0.51 | 0.52 | 0.43 | 0.45 |
| late turns, 80 | 0.43 | 0.47 | 0.44 | 0.38 | 0.47 |
| steep turns, 198 | 0.53 | 0.55 | 0.57 | 0.56 | 0.52 |

(The middle one of each row.) Middle, chest and head are under it in none of the early and late turns up to 0.5 s; the hips in 2 of 327 at one moment. In the steep turns the middle is under in 2 rides at 0.3 s and in 19 at 0.5 s. A count against the plane of the water at the board said otherwise; it was made from the misplaced hand. The wall's own reading was checked at 72 places 0.3 to 1 m off it against the nearest point looked for by hand: the same to the millimetre. So water on the body doesn't spoil the early turns (326 of the 340 and one more with its nose at 25 degrees; the other 14 were ridden on a recorded wave and are left out). What does limit them stays: this surfer can't fall and knows what comes.

**What this doesn't say.** The rides were made without a hand and don't answer it. A movement learned with one could lean another way. 286 N on a stretched arm is up to 200 N m at the shoulder, twice what the hips give here; the limit is generous.

**Early turns (nose 28 to 42 degrees up, upper half of the wall) in the stored rides.** The searches asked for 45 degrees or more, so these are climbs that stopped short, not early turns that were tried.
- Our surfer: 1,786 rides, 897 with half a body weight or more on the feet. The furthest round is 68 degrees in half a second; one passes 60.
- The surfer who can't fall: 340 rides come round 100 degrees or more in 0.6 s. The weight at the highest nose is 1.04 body weights in the middle, the least in the turn 0.24. In the 80 looked at here only 16 have a light moment of 0.1 s or more. They turn on feet and hips within their limits, but they can't fall and know everything.

To make it again: `scripts/vertical-turn-handpaper.ts` (`RIDES=hand-paper-rides.jsonl`), `scripts/vertical-turn-throw.ts` with `tally: { hand: true, q: [1, 0.35], starts: 30, seed: 97531 }`, then `scripts/vertical-turn-handpaper.py`.

### The early turn with the hands of a player and no hand in the wave (25 December 2026, 16:20 UTC)

**No, from no height of the nose. 0 of 30 come round 110 degrees in every row; the furthest of 7,798 counted rides is 77 degrees in 0.8 s. The stick comes too late: it starts to turn the board the right way 0.4 to 0.6 s after it goes over, and by 0.4 s the feet are light.**

**How it was ridden.** The game's own surfer and balance on the kindest wall (2.4 m, 6 m/s along the crest), the owner's switches of 24 December and `backFoot=press`; nothing learned, nothing pushed, nothing placed after the start. `scripts/vertical-turn-early.ts` first looks for climbs that bring the nose into the wanted band in the upper half of the wall with half a body weight or more on the feet, within 8 m of the foam (there the top of the wall stands at 57 degrees or more) or anywhere up to 20 m. Then it tries 216 ways of the hands on the best climbs: stick over at once or in 0.15 s, for 0.4, 0.8 or 1.5 s; R2 held, L2 held, or R2 let go and pressed again after 0.35 or 0.6 s; no X, X for 0.3 or 0.6 s; the right stick forward, back or not. 61,339 climbs, 47,268 throws and 63 of these grids: not one comes round 110 degrees and stays up. (These starts were kept apart from the count.) The best way without X and the best with X of each side and band then rode the 30 fresh starts (the same as in step 3: 5 % of speed, 5 degrees, 0.3 m of the foam at the foot).

**The count.** 30 starts a row, at the full spread and at 35 %, on time and 0.05 s early and late, and thrown by the eye when the nose stands where it should. Both ways round.

| nose when the stick goes over | side | come round 110 degrees and up two seconds later |
| --- | --- | --- |
| 20 to 28 degrees | back to the wave / chest to it | 0 of 30 in all 32 rows, with X and without |
| 30 to 40 | back / chest | 0 of 30 in all 32 rows |
| 45 to 50 | chest only (3 of 15,131 climbs get there; with the back to the wave 0 of 7,996) | 0 of 30 in all 16 rows |
| the three on the gentler shoulder, 8 to 20 m from the foam | back all three, chest 45 to 50 | 0 of 30 in all 64 rows |
| the stick 0.1 to 0.5 s earlier, from 0.2 of the wall's height on | chest, 20 to 40 | 0 of 30 in all 40 rows |

In up to 11 of 30 rides of a row (chest to the wave, full spread) the surfer is still up two seconds later: 72 rides in all, 71 of them with the nose under 20 degrees when the stick went over. They never went up the wall.

**What the owner would see today, nose at 20 to 28 degrees** (all counted rides within 8 m of the foam that had it there; the middle one):

| | back, no X (173 rides) | back, X (197) | chest, no X (166) | chest, X (138) |
| --- | --- | --- | --- | --- |
| the nose points elsewhere by, after 0.3 / 0.5 / 0.8 s | 15 / 27 / 33 deg | 15 / 26 / 32 | 24 / 33 / 33 | 25 / 34 / 34 |
| of that, turned to the wanted side after 0.3 / 0.5 s | -14 / -27 | -14 / -26 | -14 / -24 | -16 / -21 |
| speed through the water, then half a second later (those still up) | 6.5, 5.5 m/s | 6.4, 5.4 | 7.1, 4.9 | 7.3, 5.1 |
| over the crest, and when | 167, after 0.35 s | 195, 0.36 s | 166, 0.24 s | 138, 0.24 s |
| up two seconds later | 0 | 0 | 1 | 0 |

The board goes straight on over the crest. What looks like a turn is the nose tipping down behind it; the board itself turns the wrong way.

**What holds it back.** Limits at the first moment they are reached, rides on time at both spreads, with and without X, within 8 m:

| first | back, 240 rides | chest, 309 rides |
| --- | --- | --- |
| the feet at the edge of the sole | 227, after 0.1 s | 72 (69 of them from 45 degrees, at once) |
| the feet light (under 0.05 body weights) | 11 | 138, after 0.1 to 0.2 s |
| the hips' twist (100 N m or 48 degrees) | 0 | 55, after 0.3 s |
| the knees | 0 | 19 |
| the grip of the feet | 1 | 0 |
| water on the body | 0 | 0 |
| none of them | 1 | 25 |

- **Laying the body over is what comes too late.** Each ride was put beside the same start without the stick. The stick adds -3 to -4 degrees of turn after 0.3 s (the board first goes the wrong way under the body, so that the body can fall in), 0 to 4 after 0.6 s and 5 after 0.8 s; 6 to 7 degrees of lean after 0.3 s and 12 to 14 after 0.6 s. With the stick half a second earlier, near the foot of the wall with the full weight on the feet, it adds 0 to 2 degrees of turn after 0.4 s, 10 after 0.6 s and 12 after 0.8 s, of the 110. (Chest to the wave, the middle of the pairs still up. With the back to it: -5 to 2 degrees, whatever the moment, before the ride is over.)
- When the feet go light the body leans 8 to 22 degrees to the wrong side, with 21 to 34 to the right side asked for.
- The feet go light 0.28 s after the stick from 20 to 28 degrees, 0.18 from 30 to 40 (back), 0.02 from 45 to 50 (chest). So the limit lies on the side of the high nose: lower gives more time, but not enough even from the foot of the wall.
- **X does next to nothing here.** The weight goes back 0 cm in the middle and 4 to 5 cm in the best tenth, of its 15: its rule holds it back when the nose stands more than 2 degrees above the water under it, over 7 m/s, and while the body still leans away from the stick.
- Body and water: the middle, hips, chest and head stay clear by 0.26 to 0.33 m in the middle ride, at their nearest (20 to 40 degrees). No ride comes round, so there is none to put the hand beside.

**What this doesn't say.** Not that a body can't do it: the surfer who can't fall comes round 100 degrees or more in 0.6 s in 340 early turns, on feet and hips within their limits. The stick asks for a lean, and the lean is what comes too late; a turn like that has to start the board round some other way (guessed: from the hips and shoulders). Only the kindest wall was ridden, with today's balance. The search can miss a way; that 63 grids of 216 ways hold none, and that the stick adds so little at any moment, speak against it.

To make it again: `scripts/vertical-turn-early.ts` with `count: { ways, rows, starts: 30, seed: 97531, full: true }`, then `scripts/vertical-turn-early.py`; every row is kept in `early-turn.json`.
