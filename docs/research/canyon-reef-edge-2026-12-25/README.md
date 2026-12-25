# Deeper water before the Canyon's reef: what it does to the game's own sea

2026-12-25. The owner wants a tube on the Canyon's reef. The water-physics advisor's fine runs (`docs/research/canyon-tube-2026-12-25/RUNS.md` on `claude/canyon-tube`) found the smallest change of the floor that throws one: the water before the reef's step stays 3.1 m deep right up to it. This page is about the other side of that change: the game's own waves on that floor, and the steep wall whose look the owner said yes to on 24 December.

## The switch

`?canyonReef=edge` and `?canyonReef=edge14`: off by default, only beside `?canyonLine=reef`, only on Big, never online (`CanyonReef`, `CANYON_TERRACE.before` and `higher`, `canyonTerraceSea` in `src/wave/Bathymetry.ts`).

- `edge`: 3.1 m of water before the step all along the reef; the reef itself stays.
- `edge14`: the same, and the step goes on at its slope (0.14) to 1.4 m of water. The top keeps its 14 m, so it lies 2.1 m further in, and the back goes down at its slope (1/8) to today's floor.
- Both fade out at the reef's two ends over 12 m, as the reef does.
- The line the white runs along stays where it is: 10 m over today's edge.

**3.1 m is not 0.3 m deeper everywhere.** The advisor's line lies at x -14, where it is 0.31 m deeper than today at the step's foot. Today's floor climbs toward the beach, so further along the reef it is more (worked out from the formula): 0.00 m at x 55, 0.12 at 20, 0.23 at 0, 0.31 at -14, 0.40 at -30, 0.48 at -45, the reef's far end.

## The lines, written before any sea was run

Written at 07:24 UTC on 25 December. Big seas 1, 2 and 3 with the game's 64 wave parts, and the films' own sea (24 parts) for the approved moments; today's floor against `edge`, and `edge14` on sea 1; always `canyonFace=steep&steepPace=half`. The orders' limits; how each is read is added here.

- **(a) The approved moments** (films' sea: Big 1 58-61 s; Big 2 83.3-86.3 and 87-90 s). The wall that stands at the white's end in those seconds, against today's at the same seconds.
  - Height, the middle value: at least 0.95 of today's.
  - Steepest angle, the middle value, at the white and 2 and 4 m ahead of it: within 2 degrees.
  - How long that wave's wall stands whole (a share of 0.9 or more): at least 0.9 of today's.
  - Its white line: the white's end at the same second within 2 m of today's, the middle value; the furthest is told too.
- **(b) The other walls**, in all seas from 20 to 140 s: none that stands whole for 2 s or more today is lost (whole for under 1 s, or none within 3 s and 15 m of it), and no new one stands nearer than 10 m to the surfer's start (x 105, 225 m out).
- **(c) Straight crests.** From the outer edge (215 m out) to the reef's edge line, x -90 to 90: a straight line through each 40 m of a crest; its angle to the beach within 2 degrees of today's on the same wave in the same place. The middle value and nine in ten.
- **(d) The surfer's start.** At x 105, 225 m out: each caught wave's height and the water's highest speed toward the beach within 3 % of today's. And the ordinary ride (Compress from 0.2 s, turn at 1 s; also straight on), the same surfer on the same 10 or more waves of a sea: not more than 2 more down within 5 s.
- **Near and far half.** Everything that has a place along the reef is also told for its near half (x 5 and more, toward the surfer's start) and its far half, so that a line that fails shows whether the far end, where the change is largest, is the cause (asked for by the coordinator before any result was read).
- **For the advisor:** how high the waves stand at the reef, median and best, on each floor: crest over the low water ahead, on the approach (12 to 25 m before the edge) and over the step. They need about 2.3 m on `edge` for a surfer inside.

The test wave (`MODE=tw TW=catch` of the stability report) can't answer (d): it is a regular 1.5 m wave on the sandbars' floor, where this switch does nothing.

## Extension: `edge14` on all three seas

Written at 08:58 UTC on 25 December, before its four further runs went out (`game` and `ride` of Big 2 and 3 on `edge14`). Known by then: the films' sea of Big 1 on all three floors and of Big 2 on today's and `edge`; none of the game's seas, no ride. The advisor's second fine run (59c30146e on `claude/canyon-tube`) holds the folded surfer upright on `edge14`; on `edge` only with a lean of 10 degrees. So both floors are read by every line (a) to (d), unchanged.

**The runs' floors and the game's are the same.** Along x -14, from 40 m before the step to 40 m behind it, every half metre: the middle difference is 0.0 cm on both. Over 2 cm only at the corners, in stretches of half a metre: `edge` 2.9 cm at the edge, 2.6 where the top ends, 3.6 where the back meets the trough; `edge14` 2.9 cm where the top ends. The runs' lines come from today's floor read once a metre, which cuts the corners; at the first corner today's own line is off by as much.

Three things the owner will ask, not lines, read the same way on both floors:

- **Where the waves break:** in each 5 m column from x -45 to 50, the first place where a wave of 0.72 m and more on the approach is white (0.5 and more of the solver's own measure), against today's same wave in the same column: nearer to or further from the beach, middle value and the furthest tenth.
- **The calm water between the reef and the beach:** the same waves 30 and 45 m past the reef's edge line: how high they stand there and in how many places they are still white. It counts as changed when the middle height is off by over 10 % or the share still white by over 10 in a hundred.
- **How high the approved wall stands** at its own seconds: line (a)'s heights.
