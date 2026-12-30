# The turn at the top, searched on today's board

Order "top-bound", 30 December 2026, by a Claude builder (Opus 5.6). Branch `claude/top-bound`, from `claude/wall-glide`. Nothing in `src/` changes and nothing goes into the game.

**The question.** Can a surfer on today's board, who comes to the steep wall the way today's rides already do, make the top turn of the owner's videos when the body's movement is found by a computer within the body's own limits? And which few things of that movement make it?

**A pass.** The nose, as the beach sees it, 45 degrees up or more (55 is the goal) at 0.6 of the wave's height or higher, with at least 0.35 of the body's weight on the feet; then 45 below level in both views, from the beach and from above, within half a second. Landing is no condition.

## Written down before the first ride of the search (30 December, 21:20 UTC)

### What I expect

1. By the hand alone 9 of the 10 low turns come to the wall with the deck within 15 degrees of level, as the coordinator's list says. The list was read from rides that had pressed the button already.
2. The rule's own numbers, searched one arrival at a time, find a pass in 3 of the 10 arrivals, all with the crest closing at 4 m/s or more. A turn of 35 degrees at half the height comes out in 7 of the 10. So the gate of step 1 (4 arrivals on 3 waves) is missed by a little, and the free body has to be tried.
3. What is missing will be the nose and not the coming round: the best tries will come down 45 below in 0.3 to 0.4 s from a nose of 35 to 45.
4. The free body adds passes on 2 to 3 more arrivals. What it does that three acts cannot: the weight goes along the board back, forward and back again within 0.5 s.
5. One setting for many low turns gives a good turn (35 at half the height, 45 below) in about 10 of 100 fresh ones.

### What the search pays for

Every ride costs the sum of its misses; one unit is about one miss that matters. `judge.ts` holds it, tick by tick (60 a second). The highest nose T is the highest the beach sees while at least 0.35 of the board's length shows to the beach and the board, from above, does not yet point more than 30 degrees below the crest's line, before the game would let the surfer fall. Then of every moment k from T to 0.7 s after it the cheapest one ends the turn:

| Wish, in the order that was asked for | Cost |
| --- | --- |
| The nose 55 up at T | (55 - nose) / 8 deg |
| at 0.62 of the height or higher | (0.62 - height) / 0.06 |
| 47 below for the beach at k | (nose at k + 47) / 15 deg |
| 47 below from above at k | (heading at k + 47) / 20 deg |
| within 0.35 s | (k - T - 0.35 s) / 0.1 s |
| 0.38 body weights on the feet until the nose is level | the share missing, summed, 1 for each 0.04 s without any |
| hips and chest out of the water, from 0.2 s before T | the deepest / 0.05 m |
| the tail in the water until the nose is level | the highest / 0.1 m |
| the crest behind the board's middle | the furthest past / 0.25 m |
| 2.2 m/s through the water | the least / 0.5 m/s |
| the body no more than 80 degrees from plumb | the furthest / 8 deg |
| k before the game's own fall | the time after it / 0.04 s |

The search's rides go on past the moment at which the game's fall test would let the surfer go, so that a turn that falls 0.05 s too soon is told apart from one that falls half a second too soon. Up to that moment they are the game's rides to the last digit, and only what happens before it is counted.

Three counts are kept beside the cost: **whole** (the coordinator's count `both-views.py`: level again on loaded feet, then 45 below for the beach and 10 below from above), **good** (whole, from a nose of 35 or more at half the height or higher) and **pass** (above).

### The search

One low turn, ridden by the hand alone; 0.35 s before the crest is 4.5 m behind the body the surfer is copied, and every try goes on from such a copy over the same recorded water. 26 numbers: the button's moment (against that same moment of the crest), the time to the throw, and `WALL_TURN`'s shoulders, trunk, feet, along and legs in three acts, `first`, `over`, `share`, `lead`, `after`, `drops`, `longest`, `last`, `deep`. First 72 rides: six forms (today's order, the shoulders leading, the shoulders still, and three of December's found turns said in three acts) at 12 moments. Then from the three best forms a search of 320 rides each (`cma.ts`), then 156 tries from the best one, each on three starts half a metre apart. About 1,540 rides an arrival. Last, twenty neighbours of the best: button and throw 0.03 s sooner and later, and four other starts at three moments each.
