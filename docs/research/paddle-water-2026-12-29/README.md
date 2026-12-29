# The water round a paddling surfer

The owner, 29 December 2026:

> "Also you can fix the water reaction to the player paddling and moving the board that is not done yet."

> "merge the paddling water to main when the checks pass" (about 17:42 UTC, to the coordinator)

A surfer who lies on the board now moves the water: a wake behind the board, froth and drops where a hand goes in, a smooth and bubbly lane that
stays behind for some seconds, and the same for a turn on the spot, a duck-dive and the push of a pop-up. It is a picture only: neither the sea nor the
ride reads it. It fades within 0.6 s of standing up and then costs nothing.

- **Where:** the Canyon and the pool's Peeling tube. Not in the pool's Training waves, whose water has no fine patch, and not in a room (Multiplayer).
- **Switch:** `paddleWater=on|off`, on in the game's own list (`index.html`). For the player it belongs to Settings, Graphics, "Water round the board".
  Off on Low graphics, which draw the Classic water.
- **How it works, and why:** [DESIGN.md](DESIGN.md); what was built differently from it is in the section "As built".
