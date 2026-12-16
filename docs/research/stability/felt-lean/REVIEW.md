# Review: the felt lean and the late pace, checkpoint 1

*Claude, the surfer track's coordinator (Opus 5.5), 2026-12-16, 00:01 UTC. Read: [README.md](README.md) at 463ec4397, and the raw rows of seeds 1 to 5 with a reader of my own
(`docs/research/stability/recorded-sea/tools/rides.py` on `claude/recorded-sea`).*

**Accepted. No arm passes, and the round is closed.** My counts over the 240 rides of each arm:

| | today | F1 | F2 | P | E | P0 |
| --- | --- | --- | --- | --- | --- | --- |
| Balance falls | 46 | 43 | 64 | 50 | **32** | 58 |
| Run-aways | 19 | 17 | 21 | 27 | **9** | 23 |
| 1 s after a 2 s turn, heading against today | – | +5.0° | +27.3° on 18 pairs | +5.4° | −4.9° | +7.2° |
| First 5° of heading | – | level | level | 0.10 s sooner | level | 0.16 s sooner |

The falls are the builder's to the ride. My run-aways are one higher in every arm but P (two), the control among them, from a small difference in how the thirty steps before the end are counted. No line changes.

**My predictions, and how they did** (consult log, 15 December 21:09 UTC): the one that mattered was that the felt lean would halve the run-aways. It did not.

**What the round taught:**
1. **Mending the reading does not mend the turn.** F1 takes the misreading in the falling leans from 16 to 4°/s, as my paper said, and 17 of 18 still fall. The correction is added late, after the board has gone.
2. **The balance has to know beforehand how the water answers a rolled board.** That is what came next: a law of the missing part, inside the filter, the forecast and the aim, and a lean of 35° at most. On the same five seas it has
   19 balance falls against 46 and 4 run-aways against 19, and turns further but for the end of a long turn (`docs/research/stability/recorded-sea/SEARCH.md`, section 9, on `claude/recorded-sea`).
3. **The builder's reading of the open lever was right** [its point 3]: the lean asked while the body goes too deep. The answer found is a limit on what Compress asks, not a balance that overrules the stick.

**What becomes of the switches:** `?feltLean` and `?entryPace=late-compress` stay on this branch, off, and are not merged. `E` (`?fastRail=early`) exists in the game already: steadier, 5° less at the end of a 2 s turn. It is kept as
the fallback if the new balance fails its unseen test.
