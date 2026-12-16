# The steep wave, checkpoint 2: the order

*The orchestration (Claude Opus 5.5), 2026-12-15, to the wave builder. Branch `claude/canyon-pocket`. Model and effort: Fable,
xhigh, because the owner asked for Fable on this wave and two of its faults still have open causes.*

## What the owner asked

- "the wave revised is still looks inconsistent close to breaking." You answered it: the shape is approved ("Yes, like this"),
  and checkpoint 1 is accepted. The review is [REVIEW-2026-12-15.md](../second-pass/REVIEW-2026-12-15.md).
- "the wave is also not straight … this needs to be fixed." That is the straight wave, designed on `claude/straight-wave`.
- His foam look (`foamBody=band`, `foamAlbedo=on`) and Codex's lip are his picks. Both must look right on your wave.

## Where to start

Fast-forward your worktree to `claude/canyon-pocket` at the commit my message names. It holds his build 6d5a163c, with Codex's lip
back, and my fix for the raised foam (d6c61f5e). Read that fix first, and say so if you would do it another way.

## The work, in this order

### A. The foam's wall
Where a new piece of foam meets the old one, the drawn foam ends in a straight wall for about a second (the review has the picture
and the numbers). My lead is that its lower edge steps by 4.2 m between two neighbouring columns, because each column's foam slides
down the face on its own clock and `rampRun` eases only its strength.
- **First prove or drop the lead:** film the same frames with that edge eased (`rides/wavelip.json` on `claude/surfer-film`, frames 118 to
  170). If the wall stays, tell me what it is before you build more.
- **The line:** with the steep part on, the drawn foam's lower edge steps by 1.0 m or less between neighbouring columns of one run, in
  60 s on each of seeds 1, 2 and 3. No wall in the film.
- With the switch off the drawn foam is byte for byte today's.

### B. The straight wave's bed
**It comes to you as a commit on `claude/straight-wave` once I have reviewed it.** It is one switch, `?canyonLine=straight`, off by
default: the sandbars' outer arms run on to the map's edges and the two deep lanes there go. Two lengths in the bed, no rule, no
solver line, no shader. If it is there when A is done, build it next. If it is not, do C on today's bed and tell me.

### C. The steep part where a wave breaks in pieces
- **The waves to look at:** seed 3 from 45.0 to 55.8 s and from 73.6 to 79.2 s, seed 2 from 29.2 to 32.6 s. There the steepest metre
  falls behind the foam's front, and the face at 2 m reads 28°, or 15° on seed 2's.
- **The line** is your S7 on seeds 1, 2 and 3: on every wave with 5 s or more of moving foam, the steepest metre is never more than
  1 m behind the leading front for longer than 1 s, up to x −166.
- **Quicker to form:** you proposed 0.5 a second in place of 0.35. Try it, with what it does to S1 and S5 beside it.
- **The rare jumps:** hold the half-height point's travel to the crest's. The line: no reading over 4 cm in a step that the sea's own
  surface does not make itself, 40 s on each seed.
- If B is in, run all of this on the straight bed too, with today's bed beside it.

### D. Only if a picture shows it
The raised front reads the sea's unsmoothed height, and the front's and the lip's shading does not go through the map. Fix them if you can
show me the difference. The blinking end of the foam: the same.

## What stays

- The curve of angles and the squeeze: the owner approved them.
- Everything behind `?canyonPocket=on` and `?canyonLine=straight`. Both off is byte for byte today's game, on the four places.
- No holding back of the sea's own breaking (your part 3 b), no merge, no ride, no frame rate (that is mine), nothing in his build.

## What to send back

- The films in a real browser, and **the page's console with each**: no program may fail to compile. The film tool on
  `claude/surfer-film` 09edb619 writes it to its log. The fault I fixed was silent in every test.
- Your readers on seeds 1, 2 and 3. **Do not run or read seeds 4 and 5:** I keep those for the review.
- The lines above with pass or miss, the named tests, `tsc`, and what you did not check.
- One game process at a time while the advisor still has two.
- Hand back after A and B, before C. That is checkpoint 2.
