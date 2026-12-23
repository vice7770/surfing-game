# Order 14 (`claude/sees-wave`): does the Canyon give the rule anything to act on?

*The surfer track's count, copied here as it was written. It and the rides in [README.md](README.md) agree, so it needn't be counted again.*

From the surfer track, 23 December 2026, about 15:40 UTC. A count on rides that were already recorded. No new ride, no game running.

**Answer.** I know no reason why it must fail. But on the Canyon's ordinary waves there is almost nothing for it to do.

## How it was counted
- The 177 Canyon rides of order 12's stability report (`slow/sq`, Big and Medium, seas 1 to 3, 29 waves, to 8 s): the owner's present balance, slow-board cure on. 124 end by the balance.
- At every moment, `wall` and `quick` as `knowWall.ts` has them, with the water the board really reached 0.3 s later (0, 0.15 and 0.3 s).
- "Acts" = it would move the surfer's upright by more than 2 degrees in the last 1.5 s before the fall.
- Then the same on 920 more recorded rides on the same seas (R2 moved round a turn; Crouch and landings; the slow-board cure is not on in all of these).

## What came out
| Before a balance fall | `quick` | `wall` |
| --- | --- | --- |
| never acts | 121 of 124 | 80 of 124 |
| calls the surfer back | 2 | 40 (19 waves) |
| leans them further over | 1 | 4 |
| 920 more rides, 659 balance falls: back / further over | 4 / 0 | 155 / 20 |

1. **`quick` has nothing to answer.** The rule is on in none of the moments up to 3 s after the stand, in 2.5 % from 3 to 5 s and in 4.7 % from 5 to 8 s, its slow fading counted. It reaches a twentieth of its strength in 7 of 177 rides and moves upright 3.5 degrees at the most. That is also why it left 267 of your 334 rides the same.
2. **`wall` mostly asks for what the game already asks for.** 36 of its 40 falls are on a board at 5 m/s or less. In 35 of those the slow-board cure asks for at least as much lean to the same side for half or more of the time. The surfer falls all the same.
3. **Looking ahead is not what is missing there.** The tilt under the board passes 3 degrees 0.78 s before the fall (middle), when the surfer is 1.5 degrees over. The balance hears of it in time. Order 12 measured why it doesn't help: the board is about four times as soft off the plane, and pressing harder doesn't move the feet.
4. **With speed there are 4 falls left, all on Big sea 2 wave 9.**
5. **Why the test face said otherwise (inferred).** There the surfer stays on the slope. On the Canyon the board points down the face while it is steep: 17 degrees under the board in the first second, but 0.5 across it. By the time it lies across, the water is flat (2 degrees).

## What it could cost
- `wall` leans the surfer toward the beach in every moment it acts after the turn.
- In 16 of the 42 rides that are up at 8 s it would move upright by more than 5 degrees at some time.
- If the board followed it whole, 6 of the 27 Medium rides still up at 5 s would lose more than 10 degrees of nose there; at 3 s none.
- The first law of the slow-board cure did this in rides: it aimed at the water's tilt from 7.5 m/s down and cost 20 degrees of nose at 5 s on Medium (middle; 7 of 11 rides lost more than 10). It saved the same three rides as the law in the game.

## Earlier rounds that belong in the brief
- **3.4 Part 5** (`docs/research/new-rider/3.4/README.md`): the prediction and the aim moved to the face together, with the older balance. On the glide each alone made the ride longer (1.45 to 4.03 and 3.68 s), both together halved it (0.68 s). It moved the board's trim and not the body's upright, so it isn't the same change.
- **The braces** (`SEARCH.md` 42): for a surfer who keeps steering (16 December, the Canyon before its straight line), 26 of the 39 falls after 2 s with speed were whitewater. Leaning 10 degrees toward the beach from 3 m off saved 3 of 18 and lost 4 rides that lasted. `wall` would do the same, later.

## What I would change in step A
1. Leave `quick` out on the Canyon and keep it for the steep part.
2. Ride `wall` first on the 19 waves below, with a few others beside them for harm.
3. Put the nose at 4 and 5 s on Medium into the lines. They stop at 3 s, before the rule has done much.
4. Add a surfer who keeps steering back to the wave. The report's rides turn once and let go, so a "no" from them says nothing about a player who stays on the slope. My count can't see that either: no such rides with the slope in them are left on disk.

**Waves where `wall` acts before a balance fall:** Big sea 1: 6, 9, 11. Big sea 2: 6, 9, 10, 16. Big sea 3: 13. Medium sea 1: 10, 11. Medium sea 2: 1, 2, 6, 11. Medium sea 3: 2, 3, 5, 8, 11.

## Limits
- Today's rides with the rule worked out beside them. With the rule on, a ride would be different from its first moment on.
- The water is read where the board really went; `knowWall.ts` reads it where the board would go at its present speed.
- The nose figures assume the board turns like a level banked turn; a slow board turns less, so they are upper limits.

Scripts: `order14-count/` (run `python3 -I last.py <folder that holds sees/>`; they read the orchestration's `slow/sq`, `legs/up` and `low/arms`).
