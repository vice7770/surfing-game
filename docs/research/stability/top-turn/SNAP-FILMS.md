# The Snap used for a sharp top turn: the count and the films

*1 and 2 January 2027. The game of 44c646445 with its own list of switches (`docs/research/stability/address-2027-01-01.txt`). Only the stick, Crouch (L2), Low (R2) and Snap (R1); nothing told to the body from outside.*

The owner likes the new Snap and asked for videos of it in a sharp top turn.

## What was counted

Sharp: in both views (from the beach and from above) the nose 35° up or more at 0.6 of the wave's height or higher, 45° down the wave again within 0.6 s, on loaded feet until the nose is level. The surfers waited 34 to 50 m along and 33 to 50 m nearer to the reef than the game's own start, where the steep wall comes 2 to 7 s after the stand.

| Hands | Snaps | Sharp | 45° down in both views within 0.6 s, at 0.6 of the height or higher, on loaded feet |
| --- | --- | --- | --- |
| Drawn at random, Medium, 4 waves | 2,096 | 0 | 0 |
| Drawn at random, Big, 4 waves | 2,981 | 0 | 0 |
| Searched from the best of them, Medium | 10,138 | 0 | 1,225 |
| Searched from the best of them, Big | 10,400 | 0 | 979 |

Of the random hands 2,722 kept to the ranges of the order (full stick 1.0 to 1.6 s, Snap 0.3 to 0.9 s before the crest, the stick over after 0.2 to 0.4 s, held 0.3 to 1.0 s); the other 2,355 were wider. The searched rows come from four waves (two of each size) and many are close to each other: they say what can be reached, not how often.

**What is missing is the nose.** High on the wave, quick and on loaded feet can be had together; then the nose is 24° up at most in the search, and 1 to 8° in the films. With the nose 35° up the feet carry nothing and the surfer falls, most often within 0.6 s. The clips' middle: 61° up, 0.40 s from the highest nose to 45° below, 138 to 158 °/s. The boards turn as quickly as in the clips.

## The chosen rides, in the running game

| Ride | Nose at its highest | Height on the wave | To 45° below | Quickest turn | Up after it |
| --- | --- | --- | --- | --- | --- |
| Medium, seed 1, wave 2, A | 8° | 0.74 | 0.38 s | 185 °/s | 2.0 s |
| Medium, seed 1, wave 2, B | 7° | 0.74 | 0.48 s | 208 °/s | 5.6 s |
| Big, seed 1, wave 4, C | 7° | 0.96 | 0.65 s | 188 °/s | 6.1 s |
| Big, seed 1, wave 4, D | 1° | 0.82 | 0.67 s | 205 °/s | 5.7 s |
| Big, seed 1, wave 4, E | 6° | 0.88 | 0.92 s | 141 °/s | 6.1 s |

## How to find such rides

`snap-films/search.ts` keeps the sea a little before a wave (`MODE=keep`), draws hands on it (`MODE=ride`) and breeds the best of them on taped water (`MODE=breed`). Copies of a surfer do not push the water, the game's surfer does: after 4 s of riding that changes the turn on Medium a little, after 6 s on Big altogether (nose 24° up in the search, 30° down in the game). With `PUSH=1` one surfer leads the way and pushes the water, and the Snaps are bred on what that surfer leaves; the game then repeats them within a few degrees on Medium. On Big the Snap's own push still changes the end, so near hands have to be ridden in the game (`scripts/surf-film/turnscout.ts`, with `kept`). 0.05 s more of the low turn is the difference between a nose 12° and 34° up.

`scripts/surf-film/snapplan.ts` plans the camera: from the beach side, a little ahead.
