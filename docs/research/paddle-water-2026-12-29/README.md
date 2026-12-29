# The water round a paddling surfer

The owner, 29 December 2026:

> "Also you can fix the water reaction to the player paddling and moving the board that is not done yet."

> "merge the paddling water to main when the checks pass" (about 17:42 UTC, to the coordinator)

A surfer who lies on the board now moves the water: a wake behind the board, froth and drops where a hand goes in, a smooth and bubbly lane that
stays behind for some seconds, and the same for a turn on the spot, a duck-dive and the push of a pop-up. It is a picture only: neither the sea nor the
ride reads it. It fades within 0.6 s of standing up; from then on the waves are neither worked out nor sent to the graphics card, and what is left is
the few lines its programs keep. A surfer who lies still and waits sees none of it either, but the waves go on being worked out, to notice a real one.

- **Where:** the Canyon and the pool's Peeling tube. Not in the pool's Training waves, whose water has no fine patch, and not in a room (Multiplayer).
- **Switch:** `paddleWater=on|off`, on in the game's own list (`index.html`). For the player it belongs to Settings, Graphics, "Water round the board".
  Off on Low graphics, which draw the Classic water.
- **How it works, and why:** [DESIGN.md](DESIGN.md); what was built differently from it is in the section "As built".
- **Read by Codex** before it went into the game: [codex-review.md](codex-review.md), of the commit `f2fdb8a84`. Its findings 1 to 7 are cured, each with
  a test that fails on that commit; 8 is left as it is, since the viscosity never changes.
- **Not there yet:** at the foot of a steep Canyon wave no splash of the hands is seen. The drops start on the drawn water, but the program that draws all of
  the board's drops (`BoardFanMesh.ts`) hides what lies under the sea's own height, which stands up to a metre higher there. The board's own spray goes by
  the same line in today's game.

## What it costs (an M1 without a fan, Medium at 30 FPS, Canyon, 29 December 2026)

- **Real FPS is not enough to judge by.** When the graphics card falls behind, the game draws a smaller picture and keeps its FPS (`seaGuard.ts`).
  So the mean width of the picture belongs to every such number; 1440 is the full one.
- **The same 60 s ride, with and without, in turns** (a sprint, a wave that carries the lying surfer off, one wave stood up on, R, a sprint):

  | | real FPS | mean width |
  |---|---|---|
  | without, four rides | 29.56, 29.17, 28.62, 29.72 | 1271, 1131, 1106, 1319 |
  | with, four rides | 29.51, 28.91, 29.18, 29.67 | 1319, 1134, 1216, 1319 |

- **Two rides each say nothing.** The first two pairs, an hour before, had 1319 and 1319 without, 1121 and 1066 with, and looked like a quarter of the
  picture's points lost. It was chance: the first step down fell where a wave carried the surfer and none of this water was drawn, and the four pairs above
  don't repeat it. Two rides of the same kind differ by up to 250 in width.
- **On the graphics card,** one held picture 2 s after the last stroke, ms more than without any fine patch: today's game 3.5 from in front and 7.9 from behind;
  with this water 3.4 and 8.1; its program with nothing to show 3.5 and 8.0.
