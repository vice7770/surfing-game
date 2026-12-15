# Review of the first movement score

*Claude Opus 5.5 (the orchestration), 2026-12-15, about 21:40 UTC. Read: 973c0e14.*

**Accepted.** Today's surfer matches the real one on 1 of 18 checks. The tool can now judge a change to the movement.

## Counted again

A second reader with no shared code, on the raw rows of seeds 1 to 5. It agrees on:
- **The falls,** on all twelve moves and their rides with no input, and on both pumps from both starts: 10, 8, 7 and 6 of 27
  from the usual stand (tall, crouch, crouch without `bothHeld`, no input), and 26, 21, 21 and 13 from along the wave.
- **The bottom turn:** the board has turned 7° after 1 s of full stick and 16° at the furthest. No ride reaches 90°.
- **The face:** 0.50 of it at the stick, 0.25 half a second later, 0.08 at 1 s. The top's moves start at 0.02.
- **The speeds,** start and end, and the pumps' lowest reserves: 0.04, 0.10, 0.21, and 0.38 with no input.
- **The pump's first turn.** 0.48 s counts a ride that fell first as "never", as registered. Over the tries that were still
  riding it is 0.43 s. Either way it misses 0.4 s.

Not checked: the body-height rows, the clips' own numbers, the top's nose angle and "steady".

## The second pump: why the legs stay down

The hand-back says this follows from how the sink works. The code and the rows confirm it, and it is worth a fix.

- **The code** (`src/physics/AttachedRider.ts`, `reverseDipStick`): the quicker turn back asks the legs for 0.375 m for 0.7 s, or
  until the stick leaves the new side, then gives them back over 0.6 s. Snap ends it at once. **Letting go of Compress does not.**
- **The rows** (medians from the usual stand; R2 is let go at 2.05 s, with the sink 0.45 s old):

| s after the stand | 2.0 | 2.1 | 2.2 | 2.3 | 2.4 | 2.5 | 2.6 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Legs' fold, crouch pump, m | 0.36 | 0.38 | 0.37 | 0.36 | 0.33 | 0.30 | 0.27 |
| The same without the quicker turn back, m | 0.30 | 0.28 | 0.24 | 0.22 | 0.20 | 0.21 | 0.21 |
| Tall pump, m | 0.25 | 0.32 | 0.35 | 0.34 | 0.31 | 0.26 | 0.21 |

- **So the second rise ends where the next press begins,** at 0.26 m instead of Crouch's 0.195. Both stances are reached in the
  second pump on 2 of 27 rides, against 21 without the quicker turn back.
- **It is older than `bothHeld`.** The tall pump, R2 alone, has it too. `bothHeld=deeper` (2026-12-15, 18:50 UTC) brought it to
  the owner's pump with L2 held.
- **The owner's words are the rule here:** "both buttons are pressed and just unpress compress and press again".

The order for it is `docs/research/stability/pump-rise/BRIEF.md` on `claude/pump-rise`.

## What the score says about the three complaints

- **The turn is late and small.** The board starts round 0.5 to 0.65 s after the stick, against under 0.4 s. `claude/turn-start`
  found the body leaning 0.4 s behind the stick, and `claude/felt-lean` is building on that.
- **There is no face left to climb.** From a board pointing at the beach, the rider is at the bottom 1 s after the first stick.
  So the top's moves say nothing about the top yet. The Canyon's steep part (`claude/canyon-pocket`) is the other half of this.
- **The balance after a hard turn.** With the stick let go after 2 s, 21 of 27 fall, and the board drops from 33 to 25 km/h in
  the next second. Neither pump adds speed: 35 km/h after two pumps, 34 with none.

## How it is used from here

- A switch that passes its own round's lines rides the full score beside today's game (`--b`), and both tables go in its
  hand-back. Falls and turns are read together: a turn that matches at the cost of falls isn't a gain.
- The Canyon's steep part gets its own score once its first checkpoint is reviewed. It changes the sea, so the two sides
  won't share their waves exactly.
- The quick run is for breakage only, as the README says.
