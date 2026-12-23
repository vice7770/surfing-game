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

**Handed the climb for free** (`u1`): the surfer starts 6.5 m ahead of the crest with the nose already 120 to 180 degrees round, at 2 to 8 m/s, 640 rides a steepness. Nose up with the board on the water: 55 degrees (22, 89 % of the height), 48 (40, 55 %), 45 (60, 45 %), 37 (80, 21 %). The nose does go to 70 to 89 degrees on 60 and 80, but the board is then 25 to 40 cm under: the wave runs over it. Still up 1 s after the stick back: 58, 61, 2 and 0.

**What the ride on 80 degrees looks like** (bend, start 8.0 m/s, nose 64 degrees round, 8.3 m ahead): at 1.68 s the board is at 25 % of the height, nose 93 degrees round (along the wave), the surfer leaned 52 degrees toward the wave where 31 were asked. The slope under the board goes from 30 to 80 degrees in the next 0.27 s. The lean goes on to 70, the weight on the feet falls from 0.78 to 0.01 of body weight, the body is in the wave and the deck faces it, and at 2.02 s they fall.

## Worked out

- The way round the bend: a board that points straight up this wave runs along its shape at its speed through the water plus the water's own 7.3 m/s at the foot. At 2 m/s through the water that asks for some 9 g round a bend of 1 m, and 3 g round one of 2.7 m.
- The game's flow under a wave (all of the surface's rise as upward flow) would be 41 m/s on a face of 80 degrees, and depth read straight up and down is over-counted. A steep face in the game needs a flow along the surface and depth square to it.

## Limits

The wave is equally steep all along its crest. The clip's is steep in a strip a few metres wide beside the foam and gentler further along, so the real surfer climbs where it is gentler and meets the steep part near the top. No lip and no foam. Two cross-sections, one height, one speed.
