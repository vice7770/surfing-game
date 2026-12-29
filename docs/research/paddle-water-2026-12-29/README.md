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
