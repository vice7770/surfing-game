# Sitting down on the beach

`?beachSit=on`, off by default. A trial, with `beachWalk=run&walkGait=human`. The sand's prints come with `beachSand=deep` (`claude/beach-sand`); the movement also works without them.

The owner's words: "can you do like a sitting down animation and putting the board down and have the sand react as well".

## What it does

On the beach, press the button that stands you up on the board (Enter, or A on the pad).

1. The surfer comes to a stand with the walk's own steps and faces the sea (within 30 degrees).
2. The free hand comes across to the board. They squat, lay it on the sand beside them, bottom down and nose to the sea, press it in from its tail to its nose and shove it 8 cm toward the sea as they do, as surfers bed a board.
3. Half up again, hips back and down, one hand to the sand beside the hip, the other on its knee. The seat lands behind the heels, the back comes up, the forearms go to the knees.
4. They look at the sea: breathing, a turn of the head now and then, rarely a small shift or a hand that moves. The times are drawn by chance, so no stretch comes twice.
5. Press again, or push the stick: the feet come in, one hand pushes, up through a deep squat over the feet, straight into the reach for the board, up with it under the arm, its nose first and the fins last out of their cuts, and the walk goes on.

What happens in between:

| | |
|---|---|
| The stick or the button while they go down, up to 2.3 s | the movement turns round where it is and runs back |
| A third quick press, while they turn back | nothing |
| The same, later than 2.3 s (the hips are on their way to the sand) | they sit down first, then get up at once |
| The press in water, on sand a wave has left less than about 3 s ago, on steep or uneven sand, within 1.2 m of the bar | nothing, as today |
| A wave's wash reaches the feet, the seat or the board, or stands 12 mm deep 1.4 m toward the sea, or 5 cm deep 3.5 m toward it | they get up with the board (before 2.3 s: they turn back) |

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

## Numbers

Bench, flat dry sand, a press at 0 s and one at 6 s, all five surfers, 120 pictures a second (`sitLab.ts`). Times are from the start of the way down.

| Part | Here | Real people (clips, stills by eye) |
|---|---|---|
| First bend to the board down | 1.25 s | 0.8 to 1.1 s |
| Hands on the board after that | 0.5 s, pressing | 0.2 to 0.8 s, not pressing |
| First bend of the sitting to the seat down | 1.6 s | 1.5 to 2.4 s |
| Arms on the knees after the seat | 1.0 s | 0.6 to 1.4 s |
| Getting up to the reach for the board | 2.45 s | about 3 s to stand without a board (1.6 to 6) |
| Board from the sand to under the arm | 1.75 s | not readable (slowed clips) |

| Joint | Range, degrees | Fastest, degrees a second |
|---|---|---|
| Back (pelvis to chest) | 1 to 59 | 110 |
| Neck | 1 to 64 | 164 |
| Hip | 3 to 130 | 225 |
| Knee | 12 to 150 | 185 |
| Ankle | -44 to 41 | 197 |
| Shoulder | 14 to 134 | 341 |
| Elbow | 13 to 135 | 752 |
| Wrist | 1 to 122 | 664 |

- Feet: 0.3 to 0.8 mm of slip while they stand.
- Arm and leg: by plain round limbs an arm is up to 5 cm inside a knee for about a tenth of a second as it goes round it, and up to 3 cm while it leans on it.
- Leg and board: 5 mm at the closest. The arm that carries the board is in it as deep as in today's walk.
- Weight: over the feet, or over the feet and the hands that push, but for two moments: 0.2 to 0.5 s as the seat drops to the sand (20 cm behind the feet) and 0.1 to 0.2 s as it leaves the sand (7 to 13 cm).
- Price: 0.13 ms a picture on the processor against 0.05 ms for standing; once 2 ms as it begins (the board's balance on the sand).

## Where the figures come from

| Figure | Source |
|---|---|
| The order and the pace of every part | eleven public clips of people who lay a board down, sit and get up, read from stills |
| Hands reach with a minimum of jerk; a changed mind adds a second reach on top | Flash and Hogan 1985; Flash and Henis 1991 |
| Hip held near 126 degrees (130 at most) | squatting with the heels flat takes 95 ± 27 (Hemmerich and others 2006, abstract) |
| The parts of a body's weight | de Leva 1996 |
| Weight may be outside its support for a moment while it moves | Hof, Gazendam and Sinke 2005 |
| One hand helps down and up | the sitting-rising test counts each hand or knee used (Brito and others 2012); one hand is common |
| Up through a deep squat over both feet | a usual way for adults to rise from the floor (VanSant 1988, by later papers that cite it) |

My choices, without a source: both palms press the board into the sand (no clip shows it; without it the board stands on its fins and leaves almost no mark), the 1.2 m from the bar, the steepest sand (9 degrees), damp sand from about 3 s after a wave has left it, how often the head turns.
