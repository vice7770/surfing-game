# Two waves over each other, and the top of the wall: what the board's questions cost

M1, 27 December 2026. Order: `orders/two-waves.md` on `claude/m1-30fps`. Branch `claude/big-waves`, from `main` fe9f12668.

A standing surfer's board asks the steep wall at about 1,400 places in each step of the sea. Some 100 of them, one in each cell of 7 cm, are worked out; the others should be carried on from those ([canyon-steep](../canyon-steep-2026-12-23/README.md), "Cells"). In the slow seconds of Big and Medium waves they were not.

Everything here is from the bench `scripts/steep-cost.ts`: Node, no picture, the page's own sea and address. It puts surfers on the wall as the page's stand-in does and lets them ride and fall with every place worked out, so that the questions are the same for every version.

## What it was

- **On two waves** no place was carried on: all 1,417 a step were worked out (Big 7232, sea seconds 265.5 to 270.5), and each asked the wave behind up to four times for the same thing.
- **On one wave** 253 of 1,367 were still worked out for themselves besides the cells (227 to 229). Hardly any of those were at the round shoulder at the top. Nearly all were on the open wall: there the nearest surface slowly goes over to the water straight above, and the old mark for that was set down most of a wall of 25 to 50 degrees.

## What changed

1. **Nothing is asked twice** (aafe0ea1e). The same digits.
2. **Both waves are carried on** (4494df028): the one behind to the place its water has under the front one.
3. **A hole is mended** (dd529028f). Within a step the shape is reckoned back by up to a sixtieth of a second. A second wave in the step it is born has no share yet at that moment, and the search stopped there: "no wall", though the first wave stood there. The board found the sea's rounder wave for a part-step, up to 0.33 m and 34 degrees off. It is in `main` too, and it changes the water there also where every place is worked out.
4. **The going-over to the top is carried** (b52f0c2c9), unless it turns the contact by more than a degree within a hand's width. That alone made each place nearer and the rides worse: small things left out always lean one way, and a ride adds them up. So more is carried now: how the wall's movement, tilt, bend and the water's energy change in time, how the crest's way turns, and the bend along the crest.
5. **No look across a crease** (1e2fae64a). Where a wave's height passes 1.2 or 1.8 m its wall has a crease along the crest (half a degree, 0.16 m/s). A cell now looks on the other side of it.

`steepCell = 0` is still every place worked out, and there is no new switch in the address.

## What it costs

Inside the wall's answers, ms a step of the sea, the mean (9 of 10 below it in brackets). The fastest of five tries for each step; the three versions one right after the other. The sea's own part, 0.7 to 0.9 ms standing, comes on top and is the same in all.

| | Steps | `main` | After 1 | Now |
|---|---|---|---|---|
| Two waves, standing: Big 7232, 265.5 to 270.5 | 91 | 14.2 (17.9) | 4.1 (5.0) | **1.5** (1.8) |
| the same, fallen | 263 | 6.9 (13.6) | 2.2 (4.2) | **1.3** (2.7) |
| Two waves, standing: Medium 7232, 217.5 to 221.5 | 31, 31, 27 | 12.5 (15.7) | 6.4 (9.9) | **1.3** (1.6) |
| One wave, standing: Big 7232, 227 to 229 | 94 | 0.67 (1.07) | 0.61 (0.94) | **0.40** (0.50) |
| the same, fallen | 305 | 0.53 (1.03) | 0.45 (0.91) | **0.39** (0.76) |
| One wave, standing: Big 7232, 233.5 to 235 | 58 | | 0.70 (1.17) | **0.50** (0.71) |
| One wave, standing: Big 7232, 239.5 to 241 | 134 | | 0.63 (1.18) | **0.49** (0.68) |

Measured before change 5, which only compares two numbers more in each cell. A step with a tenth or more of its places at the round shoulder is rare for a standing surfer: 11 steps in the three windows on one wave (from after 1 to now: 2.1 to 1.2 ms in one, 2.1 to 1.1 in three, 1.2 to 1.1 in seven).

## How far off

**The worst place of each step**, against the same place worked out; half of the steps / 9 of 10 / 99 of 100 / most.

| | Depth, mm | Tilt, degrees | Water, m/s |
|---|---|---|---|
| One wave's cells on Big 1 (the bar) | 0.30 / 0.48 / 0.78 / 0.80 | 0.38 / 0.47 / 0.77 / 0.87 | 0.07 / 0.08 / 0.11 / 0.11 |
| **Two waves now**, standing, Big 7232 (91 steps) | 0.09 / 0.34 / 2.08 / 2.08 | 0.12 / 0.27 / 2.39 / 2.39 | 0.02 / 0.03 / 0.29 / 0.29 |
| the same, fallen (263) | 0.12 / 1.53 / 3.84 / 4.92 | 0.10 / 0.59 / 1.35 / 1.63 | 0.02 / 0.11 / 0.21 / 0.33 |
| One wave, standing, Big 7232 (94), before | 0.36 / 1.59 / 3.19 / 3.19 | 0.16 / 0.19 / 0.36 / 0.36 | 0.06 / 0.09 / 0.12 / 0.12 |
| **now** | 0.03 / 0.08 / 0.21 / 0.21 | 0.03 / 0.11 / 0.52 / 0.52 | 0.01 / 0.02 / 0.07 / 0.07 |

**The rides**, each beside the same ride with every place worked out, after 0.3 s; starts that both fell sooner are left out. Half / 9 of 10 / most.

| | Starts | Board off, mm | Turned, degrees |
|---|---|---|---|
| The bar: one wave on Big 1; on Big 2 | 28; 59 | 1.6 / 2.4; 2.0 / 5.1 | 0.13 / 0.17; 0.08 / 0.37 |
| **Two waves**, Big 7232 | 51 | 0.48 / 1.68 / 4.19 | 0.05 / 0.26 / 1.38 |
| **Two waves**, Medium 7232 | 23 | 0.73 / 1.30 / 1.70 | 0.07 / 0.23 / 1.19 |
| One wave, Big 7232, before | 15 | 3.9 / 47 / 235 | 1.24 / 5.7 / 9.9 |
| **now** | 14 | 0.63 / 1.01 / 5.49 | 0.19 / 0.32 / 0.47 |
| One wave, Big 3000, before | 28 | 2.4 / 5.9 / 18 | 0.14 / 1.0 / 2.6 |
| **now** | 28 | 0.54 / 1.16 / 2.14 | 0.06 / 0.22 / 0.82 |
| One wave, Medium 7232, before | 42 | 1.0 / 3.9 / 81 | 0.14 / 0.7 / 14 |
| **now** (a start in every step, before in every second) | 82 | 0.51 / 1.33 / 3.05 | 0.05 / 0.50 / 2.06 |

A start 1 mm further in, both with every place worked out, does 0.57 / 1.41 / 1.87 mm (51 starts, Big 7232, two waves). The board is under the bar everywhere but for its turn in 9 of 10 rides, which lies between the two bars on two waves. The lean of the old cells (1.2 mm toward the beach and 0.7 along the shore on Big 1) is gone on two waves: 0.2 (0.1) and -0.1 (0.1) on Big, -0.1 (0.1) and -0.2 (0.1) on Medium. On one wave 0.4 to 0.5 mm along the shore are left (Medium 7232, Big 3000).

**The same digits:** with every place worked out the hash of every answer is that of `main` on Big 7232 (265.5 to 270.5 and 227 to 229, 763 steps). On Medium 7232 it is that of change 3, which mends the hole.

## The round shoulder

It stays as it was: every place for itself. What was seen (Big 7232, 227 to 229 and 265.5 to 270.5):

- Carried on there from a cell half of the places would be right to the hundredth of a millimetre, but one in a hundred would be off by 3 to 65 mm and 6 to 35 degrees.
- Finer cells (1 to 7 cm) would save 25 to 60 in 100 of them, with 1 to 3 degrees off at the worst place of a step. Not good enough for what it saves.
- What is left there is mostly fallen surfers: 2.0 ms a step in the mean, 3.2 in 9 of 10 (28 steps, 239.5 to 241).
- Of the places worked out for themselves nearly all have more than nine tenths of the wall's share. Up to 14 cm over the water are 56 in 100 of a standing surfer's (counted before change 4: 23,807 places) and 38 in 100 of a fallen one's.

## Not tried, and open

- Places at the shoulder a little over the water. Perhaps they could be carried on with less care; I didn't look into what the board and the surfer make of such an answer.
- Three waves over each other: the code carries them the same way, but I saw no such place in these seas and have no error for it.
- One step in 91 on two waves still has a place 2 mm and 2.4 degrees off. Not followed further.
- The crease itself (change 5) is in the shape, drawn and ridden. A smooth change with the height would take it away.
- No picture and no browser: the coordinator rides that.
