# Order: the live foam near the surfer, cheaper on Medium and Low

From the M1 coordinator, 26 December 2026. Read `../RIDING-VIEW.md` first. Effort: high. Branch `claude/foam-near` from `claude/m1-next`, a worktree of its own.

**The question.** In the riding view the single pieces of foam cost 2 to 9 ms a picture on this M1 and the small helper pictures 3 to 7. Which of it can go without a change in the picture, and what is the smallest change one could see that would save the rest?

1. First a table: every small picture by itself (the foam's tables, its motion, its pile, the light on it, what is seen through the water, the spray's points), its size, what it costs at the sea seconds 177, 182 and 186, how often it is drawn and who reads it. At 30 pictures a second there are two steps of the sea for a picture: does any of them run twice, and is the first one read?
2. The pieces: is it corners, pixels or the piled-up layers (`earlyDepth.ts`)? How many of them are smaller than a pixel, or hidden? 
3. The other computer has a cheaper pile, `?foamPile=two` (`claude/foam-pile`): 0.6 to 0.8 ms there. Read its price here. It waits for the owner's look; change nothing in it.
4. A limit by level: at Medium and Low fewer pieces, each a little larger, behind a switch. The owner looks at it.

The foam's look belongs to the other computer's foam builder; its old roller front beside the live foam is being mended there (`claude/foam-old-front`). The same rules for pictures, tests, machine and commits as in `wall-pixels.md`.
