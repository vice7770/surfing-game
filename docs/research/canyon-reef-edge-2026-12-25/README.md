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

## Results

Read at 11:48 UTC on 25 December. In: everything for today's floor and `edge`; for `edge14` both films' seas, the game's Big 1 and 2 and the rides of Big 1. Still out: `game.B3h`, `ride.B2h`, `ride.B3h`. All measured unless it says worked out. The readers' full output: `lines.txt`, `rides.txt`, `more.txt`; the map: `map.svg`.

Without the switch the running sea is the same to the byte (Big sea 1, 60 s, 3.2 billion values, 0 different), and so is Medium with `edge14` asked for.

### The lines

| Line | half | `edge` | `edge14` |
|---|---|---|---|
| (a) Big 1, 58-61 s | far | **0.93** high, **3.1** deg, 0.6 m | **0.93**, **4.1** deg, **3.4 m** |
| (a) Big 2, 83.3-86.3 s, first filmed wave | near | 1.02, 1.2 deg, 0.9 m | **0.93**, **4.3** deg, **3.0 m** |
| (a) Big 2, 83.3-86.3 s, second filmed wave | near | 1.00, 0.0 deg, 0.1 m | **0.94**, **2.2** deg, **2.4 m** |
| (a) Big 2, 87-90 s, first filmed wave | far | 1.01, 0.5 deg, 1.9 m | **0.85**, **6.6** deg, **2.2 m** |
| (a) Big 2, 87-90 s, second filmed wave | near | 1.00, 0.1 deg, 1.0 m | 1.05, 0.1 deg, **3.7 m** |
| (a) Big 2, an old wave at the far end, 1.8 s | far | **0.91**, 1.0 deg, 1.4 m | **0.86**, **6.0** deg, **2.9 m** |
| (a) how long these walls stand | both | 0.98 to 1.02 | 0.92 to 1.08 |
| (b) walls of 2 s and more lost, game's seas | | **1** (Big 2, 3.5 s, a 1.35 m wave, far half) | **1** (Big 1, 4.2 s, a 1.37 m wave, near half) |
| (b) nearest a wall comes to the start | | 94 m | 93 m |
| (c) crests, nine in ten within | near / far | 0.16 / 0.16 deg | 0.59 / 0.46 deg |
| (d) water at the start, the waves somebody stood up on | | within 0.35 % | within 1.13 % |
| (d) ordinary ride at the surfer's start, down within 5 s | | 7 of 13 -> 6 of 12 | 1 of 3 -> 0 of 2 (Big 1 only) |

Bold is a miss. (a): height at the white against today (0.95 asked), the largest change of the steepest angle at 0, 2 and 4 m (2 degrees), the white's end (2 m).

- **(d) over every wave of 0.72 m and more**, caught or not, misses in Big 1 on both floors on one wave whose water hardly moves (0.008 against 0.012 m/s on `edge`), and in Big 2 on `edge14` by 3.07 %.
- **The rides test the start, not the reef.** In their 8 s nobody comes nearer than x 70; the reef begins at x 55. The ordinary ride at the surfer's start, the same surfers on `edge`: 6 -> 6 of 11 down, turned by 2.5 s 31 -> 31 degrees, speed at 2 s 10.84 -> 10.86 m/s, at 5 s 7.05 -> 7.24. All hands and starts on `edge`: 67 -> 67 of 144 down; turned by 2.5 s 11 -> 10 degrees, speed at 2 s 11.08 -> 11.10 m/s, at 5 s 6.59 -> 6.61. On `edge14`, Big 1: 11 -> 10 of 32; 10 -> 10 degrees; 10.99 -> 10.96 and 5.88 -> 5.82. One surfer fewer stands up at the start on each (13 -> 12, 3 -> 2).

**`edge` doesn't pass as written.** (a) misses by 0.02 in height and 1.1 degrees in Big 1's filmed wall and by 0.04 in height in Big 2's old wave; (b) loses one small wall. Every miss lies in the far half.

**`edge14` doesn't pass.** (a) misses in both halves: up to 0.10 in height, 4.6 degrees and 1.7 m, and (b) loses one wall. The three missing runs can't change that: (a) is judged on the films' seas, which are complete, and a wall already lost stays lost. They can only add to it, or make (d) fail as well.

### Beside the lines

- **More walls on `edge14`:** in the game's Big 1 and 2 walls stand 313 s instead of 224 (near half 134 for 100, far half 180 for 124). The new ones are on small waves, 1.1 to 1.2 m high.
- **By place, game's seas, middle values:** `edge` 0.98 to 1.02 as high everywhere. `edge14` 0.95 to 1.01 from x 50 to 0, 0.92 to 0.95 from x -10 to -50. On `edge14` the white comes up to 0.4 s sooner.
- **Where they break:** `edge` unchanged. `edge14` 0.1 m further from the beach in the middle; one place in ten 2 m and more further out.
- **The calm water:** `edge` as today. `edge14` as today but 30 m past the edge in the far half, where 43 instead of 54 % of the waves are still white.

### The tube in the game's own sea

**This sea can't show one.** Its water has one height at each place and its waves throw no lip here; the drawn wall is held under 80 degrees, so no face goes past upright. What can be read is whether the wall at the white is as high as the fine runs' tube needs (rules 13 and 15 of the advisor's `DECIDES.txt`), whole and 75 degrees or steeper. Worked out from measured heights:

| Floor | the surfer fits | walls | time, near / far half | longest in the near half |
|---|---|---|---|---|
| `edge` | upright, from 2.3 m | 1 of 30 (Big 1 to 3) | 0 / 1.4 s | none |
| `edge` | leaning 10 degrees, from 2.07 m | 7 of 30 | 11.0 / 19.1 s | 4.0 s |
| `edge14` | upright, from 1.97 m | 5 of 26 (Big 1 and 2) | 8.4 / 18.4 s | 4.0 s (x 35 to 5, 72 s in Big 1) |

**Near the start today's floor already is `edge`:** from x 55 to 30 the water before the step is within 7 cm of it, at x 5 it is 0.21 m short. There `edge14` changes little but the reef's top.

### What follows (a proposal, nothing of it run)

1. **First the lip.** Whether the game's own waves throw a tube on any of these floors is not known. Today's floor is good enough for the first try, between x 55 and 30.
2. **Then `edge14` in the near half only,** x 55 to 5, faded out over 12 m, today's floor beyond. The largest misses of (a) lie in the far half, and the near half is the part a surfer reaches first.
3. **What speaks against the near half alone:** the two filmed waves of Big 2 miss (a) there too; it holds 8.4 of the 26.8 s in which a wall is high enough; small waves get walls there as well (134 for 100 s); the tube would end at the seam near x 5; and the white would still come sooner into the far half, so Big 1's approved moment has to be measured again.
4. **`edge` alone buys little:** in the near half it is today's floor, and upright the surfer fits on 1 wall of 30.
