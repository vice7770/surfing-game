# Sitting down on the beach

`?beachSit=on`, off by default. A trial, with `beachWalk=run&walkGait=human`. The sand's prints come with `beachSand=deep` (`claude/beach-sand`); the movement also works without them.

The owner's words: "can you do like a sitting down animation and putting the board down and have the sand react as well".

## What it does

On the beach, press the button that stands you up on the board (Enter, or A on the pad).

1. The surfer comes to a stand with the walk's own steps and faces the sea (within 30 degrees).
2. The free hand comes across to the board. They squat, lay it on the sand beside them, bottom down and nose to the sea, and press it in from its tail to its nose.
3. Half up again, hips back and down, one hand to the sand beside the hip, the other on its knee. The seat lands behind the heels, the back comes up, the forearms go to the knees.
4. They look at the sea: breathing, a turn of the head now and then, rarely a small shift or a hand that moves. The times are drawn by chance, so no stretch comes twice.
5. Press again, or push the stick: the feet come in, one hand pushes, up through a deep squat over the feet, straight into the reach for the board, up with it under the arm, and the walk goes on.

What happens in between:

| | |
|---|---|
| The stick or the button while they go down, up to 2.3 s | the movement turns round where it is and runs back |
| The same, later than 2.3 s (the hips are on their way to the sand) | they sit down first, then get up at once |
| The press in water, on wet sand a wave reached in the last half minute, on steep or uneven sand, within 1.2 m of the bar | nothing, as today |
| A wave's wash reaches the feet, the seat or the board, or stands 12 mm deep 1.4 m toward the sea | they get up with the board (before 2.3 s: they turn back) |

The beach is a mode for one, so rooms need no override for the switch.

## Where it is

| File | |
|---|---|
| `src/scene/beachSit/BeachSit.ts` | when: the button, the stick, the wash; hands the body over from the walk and back; what is on the sand |
| `src/scene/beachSit/sitPlan.ts` | the movement: `SIT` holds its figures |
| `src/scene/beachSit/SitBody.ts` | draws the body from hips, trunk, feet and hands |
| `src/scene/beachSit/boardOnSand.ts` | how the board comes to the sand and lies on it |
| `src/scene/beachSit/sitPlace.ts` | where it may happen, and when the wash comes |
| `src/scene/beachSit/sitRest.ts` | sitting still |
| `src/scene/beachSit/sitLab.ts` | measures it (tests and tables only) |
| `src/scene/BeachWalker.ts`, `src/main.ts` | one hook each |

Without the switch none of `beachSit/` but the switch itself is loaded, and the walk is the same to the last digit (test).
