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

- The board does it. In the search `b4` (2,190 rides) the nose passes 60 degrees in the upper half with the board on the water in 550. In 372 of those it points down the face again within 0.6 s, in 298 with the deck never pulling on the feet: 111 degrees of swing in half a second (median; 80 to 128 from the tenth to the ninetieth of a hundred). 19 of the 298 ride on for 0.75 s or more; most run into the foam, which the search didn't mind.
- Held to the feet's reach across the board (13 cm, `b2`, 2,280 rides) the nose still goes to 78 to 87 degrees, 940 times past 60, but none rides on after the turn: at the lip the weight on the feet goes to nothing and there is nothing left to roll the board with. The free hand went past the feet's edge for a quarter of the climb and the turn (median; at the least a tenth), and as far as 0.5 to 1.7 m.
- A body that always stands in line with the push it feels (`stand: 'force'`, feet's reach, `b5`, 2,190 rides) passes 60 degrees 342 times and never comes down the front. Whether that is the rule or the search is open.
- The way there: 7 to 11 m/s at the foot, the board rolled 22 to 43 degrees. In the two rides traced, the water of 45 degrees is met with the nose 90 to 92 degrees round (along the wave), the board is rolled flat in about 0.15 s, and the nose goes from 15 or 20 to 65 degrees in about 0.3 s, with 1.9 going to 0.6 body weights on the feet.

## Step 2, C: what the surfer lacks

Trials put on the game's surfer from outside (`src/dev/knowWall.ts`), one at a time. No outside push, the feet's and legs' own limits.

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
3. **The light moment at the lip.** Still open. Of the 263 rides in `n1` (1,170 rides, searched on from `m1`) that pass 60 degrees, one points down the face again before the fall, and none rides on. Up after the highest nose: 0.15 s (median), 1.03 s at the most; the nose swings 87 degrees in half a second at the most. In the best ride of `m1` the weight on the feet falls from 0.93 to 0.37 body weights in the tenth of a second in which the stick goes back, the lean from the world's vertical runs to the bound of 70 degrees, and the board crosses the crest. Lifting that bound (`bankClamp=off`, `n2`, the same start and number of rides) changes nothing: 252 past 60, none rides on.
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

## Step 2, D: what would have to change, most important first

1. **The balance knows the wall** (0 to 186 of 2,160 rides with the board past 60 degrees). As a switch of the surfer, off by default; the version that acts only on a wall that comes quickly first, since it leaves ordinary rides alone. Test: `report:stability` on the Canyon with it on, every ride beside today's; then the same rides on the Canyon's steep part when there is one.
2. **The light moment** (0 rides so far come round and ride on; the board can). What legs and feet do from the moment the weight leaves them is not designed yet. The stiff surfer needed a push past the feet's edge for a quarter of the time (median), so this may need the body's own swing against the board, not a looser rule for the feet, which is closed.
3. **The wave**: at least 60 degrees at the top within 2 to 4 m of the foam, gentler beside it, with water that runs up along the surface and depth measured square to it.
4. Not needed by these counts: more turn at the foot, the lean's bound, the speed up the face.
