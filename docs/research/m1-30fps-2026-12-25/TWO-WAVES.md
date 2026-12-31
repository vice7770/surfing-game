# Two waves over each other, and the top of the wall: what the board's questions cost

M1, 27 December 2026. Order: `orders/two-waves.md` on `claude/m1-30fps`. Branch `claude/big-waves`, from `main` fe9f12668.

A standing surfer's board asks the steep wall at about 1,400 places in each step of the sea. Some 100 of them, one in each cell of 7 cm, are worked out; the others should be carried on from those ([canyon-steep](../canyon-steep-2026-12-23/README.md), "Cells"). In the slow seconds of Big and Medium waves they were not.

Everything here is from the bench `scripts/steep-cost.ts`: Node, no picture, the page's own sea and address. It puts surfers on the wall as the page's stand-in does and lets them ride and fall with every place worked out, so that the questions are the same for every version.

**31 December:** a cheap answer could be far off, up to 31 m. What was wrong, the cure and what it costs: [No answer far off](#no-answer-far-off-31-december).

## What it was

- **On two waves** no place was carried on: all 1,417 a step were worked out (Big 7232, sea seconds 265.5 to 270.5), and each asked the wave behind up to four times for the same thing.
- **On one wave** 253 of 1,367 were still worked out for themselves besides the cells (227 to 229). Hardly any of those were at the round shoulder at the top. Nearly all were on the open wall: there the nearest surface slowly goes over to the water straight above, and the old mark for that was set down most of a wall of 25 to 50 degrees.

## What changed

1. **Nothing is asked twice** (aafe0ea1e). The same digits.
2. **Both waves are carried on** (4494df028): the one behind to the place its water has under the front one.
3. **A hole is mended** (dd529028f). Within a step the shape is reckoned back by up to a sixtieth of a second. A second wave in the step it is born has no share yet at that moment, and the search stopped there: "no wall", though the first wave stood there. The board found the sea's rounder wave for a part-step, up to 0.33 m and 34 degrees off. It is in `main` too, and it changes the water there also where every place is worked out.
4. **The going-over to the top is carried** (b52f0c2c9), unless it turns the contact by more than a degree within a hand's width. That alone made each place nearer and the rides worse: small things left out always lean one way, and a ride adds them up. So more is carried now: how the wall's movement, tilt, bend and the water's energy change in time, how the crest's way turns, and the bend along the crest.
5. **No look across a crease** (1e2fae64a). Where a wave's height passes 1.2 or 1.8 m its wall has a crease along the crest (half a degree, 0.16 m/s). A cell now looks on the other side of it.
6. **The top is kept for a step** (43fc12849): see "The round shoulder".

`steepCell = 0` is still every place worked out, and there is no new switch in the address.

## What it costs

(27 December. With the cure: [the price](#no-answer-far-off-31-december), further down.)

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

A standing surfer hides this case. In the coordinator's browser (Big 7232, Medium at 30) he stands only 17 % of the time; the rest is a loose board, a fallen body and a swimmer near the crest, and the wall took 3.1 to 5.4 ms a step in the slow seconds. The bench now has it: `--loose 1` puts the surfers 3, 8 and 14 % of the way down from the crest and lets go of the boards at once.

**What it was.** 446 of 916 places a step lay at the shoulder and were worked out each for itself: nothing can be carried on there from one place to another.

**What it is.** The top itself is kept instead of the answers (`TopStrip`, `touchTop`). For a step it is worked out on sections every 20 cm along the shore, at up to 23 places each, from 2 m behind the crest to 1.6 m below the shoulder, and only where a point needs them. One place lies at the crest and one where the round shoulder ends, for there the bend changes at once. A point is then told by the contact's own rules (straight above, nearest, what lies between) on the smooth curve through them, for its own place along the shore and its own moment, without asking a lane or the sea. That is about a third of the time of a place worked out.

It isn't used where a second wave moves the water of the top, across a crease, or beside a wave's last lanes, nor (since 31 December) under a wave with less than an eighth of its shape. There each place is still worked out for itself. Down the wall it ends at the foot, if that is nearer.

**What it costs**, loose boards and fallen bodies on one wave, ms a step inside the wall's answers, the mean (9 of 10 below it):

| | Steps | Before (1e2fae64a) | Now | |
|---|---|---|---|---|
| Big 7232, 233.6 to 234.4, two pairs one after the other | 113 | 1.51 (3.6 to 3.7) | **0.96** (1.9 to 2.0) | -36 % |
| Big 7232, 239.8 to 240.8 | 131 | 1.21 (2.4) | **0.74** (1.5) | -39 % |
| The same after a ride and a fall: Big 7232, 227 to 229 | 60 | 0.96 (1.8) | **0.60** (0.9) | -38 % |
| Two waves, Big 7232, 267.4 to 268.4: not changed | 132 | 2.76 (5.6) | 2.80 (5.5) | |

**Beside the browser.** There the same seconds took 4.2 and 3.7 ms a step, about three times the bench before the change. The bench takes the fastest of two tries of six surfers' steps, in Node with nothing else running; I can't say how much of the three comes from that and how much from his surfer lying in worse places. If the browser saves the same share, it comes to about 2.7 and 2.3 ms. That is over the 1.5 asked for; only the bench is under it.

**How far off**, the worst place of each step (Big 7232, 113 steps), half / 9 of 10 / 99 of 100 / most:

| | Depth, mm | Tilt, degrees | Water, m/s |
|---|---|---|---|
| Before | 0.03 / 0.38 / 15.8 / 18.3 | 0.01 / 0.21 / 3.66 / 4.04 | 0.04 / 0.09 / 0.96 / 1.31 |
| Now | 0.05 / 0.23 / 1.13 / 1.26 | 0.03 / 0.14 / 0.31 / 0.32 | 0.03 / 0.07 / 0.13 / 0.14 |

**The rides of the loose board**, beside every place worked out, after 0.3 s, half / 9 of 10 / most:

| | Starts | Board off, mm | Turned, degrees |
|---|---|---|---|
| The bar: Big 1; Big 2 | 28; 59 | 1.6 / 2.4; 2.0 / 5.1 | 0.13 / 0.17; 0.08 / 0.37 |
| Big 7232, 233.6 to 235.6, before | 54 | 0.19 / 1.16 / 4.4 | 0.03 / 0.14 / 2.4 |
| now | 54 | 0.23 / 1.83 / 15.3 | 0.05 / 0.22 / 2.8 |
| Big 3000, 113.2 to 116.2, before | 59 | 0.83 / 2.52 / 443 | 0.10 / 0.75 / 65 |
| now | 59 | 0.55 / 2.05 / 205 | 0.06 / 0.38 / 65 |
| Medium 7232, 203.5 to 206.5, before | 39 | 0.48 / 1.81 / 153 | 0.06 / 0.22 / 10.6 |
| now | 39 | 0.51 / 1.76 / 153 | 0.06 / 0.20 / 10.5 |

The board's place is under both bars on all three seas. Its turn in 9 of 10 rides is over Big 1's and at Big 2's. On Big 7232 the rides are a little further off than before, though the places are nearer. The standing surfer's rides are those of the table above, to the hundredth of a millimetre on Big (93 starts) and on Medium's two waves (23); on Medium's one wave 9 of 10 of 80 starts are under 1.43 mm.

Four of the 152 end more than 10 mm off; three of them do so by the same amount with the old cells. I followed two. On Big 3000 at 114.31 the board gets 0.5 m/s at once in the ninth step in one ride and not in the other, and on Big 7232 at 234.14 (15 mm off now, 1 mm before) 0.1 m/s in the eleventh: the board and the body beside it knock together, or just miss. Two rides with every place worked out that start 1 mm apart end 13 mm (half), 71 (9 of 10) and 180 mm (most) apart (18 starts, Big 7232).

**A small thing that made a big difference:** the water at the foot of the wall. The sea tells its flow by its cells, and within a step the foot runs from one to the next. Taken straight from the step's one end to the other it was 0.01 m/s off, which at the crest, where the water is nearly spent, is 0.1 m/s. The strip asks for it at each moment. The cells of the open wall still take it straight; there the water is faster and it tells less.

**Tried, and left out:**

- A second, finer cell that goes with the wave (the coordinator's idea): 40 % cheaper, but nine in ten loose boards were 3 to 8 mm off and the furthest 43 to 60.
- One section kept in each cell: 20 % cheaper, and boards 7 mm (half) and 58 mm (9 of 10) off.
- Sections every 40 cm instead of 20: three times the error, and no faster. Most of the time goes into the question itself.

## No answer far off (31 December)

Order: `orders/wall-cure.md` on `claude/m1-30fps`, after Codex's review of c67a515b1 (`review-repairs-astra.md` there). The numbers in the sections before this one are from before the cure; where it changed them, this section says so.

**What was wrong.** The errors were told by shares ("9 of 10", "99 of 100"), and the last one in a thousand was not looked at. Codex found four ways to answers that were far off:

| | What went wrong | On c67a515b1 | Now | Test (`PhysicalSurfWater.steep.test.ts`) |
|---|---|---|---|---|
| 1 | How far the place goes up the wall was a sum that is right only where the crest runs along the shore. On a slanted crest it grew without end | 31 m (Codex), 7.1 m in the test | under 5 mm | "up a wall whose crest slants, under another" |
| 2 | Whether a cell may be carried was asked of its first place alone. As the wave sees it the point can be 20 cm from there, on the other side of the crest | 40 cm, 67 degrees | under 5 mm | "where the wave has run on since" |
| 3 | The kept strip read a lane onto the sheets of the lane at hand, which was then taken for the one it had been | 2.5 m/s, 8 m along the crest | under 0.1 m/s | "after somebody asked 8 m further along the crest" |
| 4 | A body's push in the middle of a step changes the water's flow; what was kept of the wall didn't notice | 0.11 m/s for 100 N s | under 0.02 m/s | "after a body has pushed the water at the foot" |

On 3: the sheet lent out was the one of the pace at hand (`rate`); the strip has one of its own now. I looked through every other place that reads a lane and found none that writes on a remembered sheet. Asked in another order, or after others had asked, 36,000 answers in 600 seas are the same to the last digit; so are 26,760 with pushes in between. On c67a515b1 70 of the 36,000 were not.

**What `main` does on slanted crests.** It has the first sum too, for one wave. There it doesn't grow without end: in 700 seas each with crests slanted by 0, 0.4, 0.8 and 1 its worst answers were 571, 423, 252 and 561 mm off. They are as large where the crest is straight, so it isn't the slant that makes them.

**The cure.**

- **The way up the wall is worked out.** The place found is told by equations (straight above, nearest, or on the way from the one to the other). A cell now works out from them how that place moves with the point and with time, and the carry follows it. Where the contact goes over from the nearest to the water straight above, it carries both distances and takes the going-over from them.
- **A cell knows how far it can be carried** (`SteepPatch.room`): up and down the wall and across it, to the round shoulder, the crest and the foot, less a hand's width; and how far the point may go before another part of the wall may be the nearest. The carry holds its own way against five numbers. If it is further, it says so, and the place is worked out for itself, or by the kept strip at the top. That goes for the wave behind too. No search, and no square root for a place.
- **What is kept is over with a push** as it is with a step. The cells, the strip and the sections go by the same count.

**The search** (`src/dev/steepStates.ts`, a test of 1,500 seas, 10 s). It draws one, two or three waves over each other: crests slanted up to 1, shares from nothing to whole, every shape the map can hold, cells of 7 and 10 cm, a body that goes with the water, against it or stands, moments from a sixtieth of a second back to now, pushes, another asker in between, and the same places in another order. Each answer is held against the place worked out, and the **worst** is bound. Where one is more than 1 cm, 5 degrees, 0.5 m/s or half its weight off, the exact answers a millimetre to each side are asked too, and the nearest counts: the exact answer has jumps of its own. The table says how often that made the difference.

| | Answers | Off by more than that | Beside a jump | The worst: depth, tilt, water, what holds it up |
|---|---|---|---|---|
| **The bound:** `main`, one even wave | 72,000 | 635 | 33 | 571 mm, 65 degrees, 5.4 m/s, 7.9 weights |
| c67a515b1, the same | 72,000 | 595 | 19 | 172 mm, 23 degrees, 2.3 m/s, 7.9 weights |
| the cure, the same | 72,000 | 1 | 1 | 11 mm, 3.6 degrees, 0.5 m/s, 0.2 weights |
| c67a515b1, one to three waves | 300,277 | 2,146 | 98 | 421 mm, 81 degrees, 12.9 m/s, 17.4 weights |
| **the cure**, one to three waves | 1,500,592 | 335 | 10 | 31 mm, 10.2 degrees, 1.3 m/s, 5.3 weights |

The test's limits are 4 cm, 8 degrees, 1.2 m/s and 6 weights. The 5.3 weights are one place within a hand's width of the foot: its height, tilt and flow are right to 0.1 mm, 0.1 degrees and 0.04 m/s, but the bend there is measured across the foot, where it jumps.

**Found beyond the four:**

- **The strip under a newborn wave.** Where a wave has less than an eighth of its shape its top is mostly the sea's own, which bends as it likes between the kept places. The strip is not used there now.
- **The strip across the foot.** It reached 1.6 m below the shoulder, and a low wave has its foot within that. It ends at the foot now.
- **Places over the water.** The page on the wall had left this open on 30 December: a cell could draw a place under the water that is well over it. Of 266,938 places 15 cm to 2.5 m over the water, `main` put 6 under it (up to 2.3 m wrong), c67a515b1 10 (3.0 m), the cure none. A test holds that.

**The price** (Node, no picture, other work beside it), ms a step of the sea inside the wall's answers, the mean (9 of 10 below it). The three versions answered the same questions of the same step one right after the other, five times in turn; the fastest of the five.

| | Steps | `main` | c67a515b1 | The cure |
|---|---|---|---|---|
| **Two waves**, standing: Big 7232, 265.5 to 270.5 | 101 | 14.53 (15.15) | 1.61 (1.78) | **1.81** (1.96) |
| the same, fallen | 290 | 7.91 (17.08) | 1.50 (2.75) | **1.77** (3.03) |
| Two waves, standing: Medium 7232, 217.5 to 221.5 | 63 | 12.55 (15.20) | 1.49 (1.80) | **1.64** (2.06) |
| the same, fallen | 101 | 4.64 (7.10) | 1.10 (1.58) | **1.27** (1.78) |
| Two waves, loose boards: Big 7232, 267.4 to 268.4 | 124 | 14.17 (31.79) | 2.59 (5.42) | **3.08** (6.35) |
| **One wave**, standing: Big 7232, 227 to 229 | 49 | 0.63 (1.18) | 0.47 (0.66) | **0.64** (0.82) |
| the same, fallen | 290 | 0.63 (0.94) | 0.43 (0.58) | **0.54** (0.69) |
| One wave, standing: Big 7232, 233.5 to 235 | 27 | 0.78 (1.32) | 0.69 (0.81) | **0.86** (1.02) |
| One wave, standing: Big 7232, 239.5 to 241 | 38 | 0.66 (1.26) | 0.45 (0.59) | **0.59** (0.75) |
| One wave, standing: Medium 7232, 217.5 to 221.5 | 156 | 1.37 (3.37) | 0.61 (0.93) | **0.77** (1.11) |
| the same, fallen | 186 | 0.99 (2.58) | 0.57 (1.22) | **0.66** (1.30) |
| One wave, loose boards: Big 7232, 233.6 to 234.4 | 85 | 1.33 (4.14) | 0.91 (1.95) | **1.01** (2.16) |
| One wave, loose boards: Big 7232, 239.8 to 240.8 | 124 | 1.59 (2.58) | 0.83 (1.21) | **0.93** (1.54) |

**On two waves the cure gives back 1 to 5 in 100 of what was won.** On one wave it gives back more, for less was won there. With a standing surfer it costs 0.14 to 0.17 ms a step: a fifth of what was won on Medium 7232, two thirds in one window of Big 7232, and all of it in the two others, where the wall costs what it costs on `main`. A cell has to work out more now (about 1 µs more for each, 95 a step), and a carried place is some 30 ns dearer (1,260 a step). Taking the new parts out one by one told me nothing: the differences were smaller than the measurement's own scatter.

**The rides**, each beside the same ride with every place worked out, after 0.3 s; starts where both fell sooner are left out. The same starts for all three versions. Half / 9 of 10 / most, the board off by mm; its turn, degrees:

| | Starts | `main` | c67a515b1 | The cure |
|---|---|---|---|---|
| Two waves, Big 7232, 265.5 to 270.5 | 29 | 0.00 / 0.00 / 0.65; 0.00 / 0.00 / 0.16 | 0.45 / 2.40 / 2.97; 0.04 / 0.27 / 0.40 | 0.46 / 2.27 / 2.83; 0.04 / 0.24 / 0.39 |
| Two waves, Medium 7232, 217.5 to 221.5 | 8 | 0.78 / 1.40 / 1.40; 0.05 / 0.24 / 0.24 | 0.66 / 1.34 / 1.34; 0.04 / 0.24 / 0.24 | 0.65 / 1.30 / 1.30; 0.04 / 0.22 / 0.22 |
| The open wall there | 42 (`main` 45) | 1.18 / 3.64 / 7.88; 0.11 / 0.40 / 0.87 | 0.37 / 0.96 / 2.88; 0.02 / 0.14 / 0.21 | 0.37 / 1.00 / 2.82; 0.03 / 0.14 / 0.22 |
| One wave, Big 7232, 227 to 229 | 4 | 2.82 / 3.19 / 3.19; 0.92 / 1.03 / 1.03 | 1.10 / 1.56 / 1.56; 0.36 / 0.52 / 0.52 | 0.82 / 1.04 / 1.04; 0.26 / 0.32 / 0.32 |
| One wave, Medium 7232, 203.5 to 206.5 | 11 | 1.40 / 2.50 / 6.63; 0.46 / 0.61 / 1.89 | 1.01 / 1.69 / 1.87; 0.34 / 0.50 / 1.08 | 0.70 / 1.30 / 1.80; 0.20 / 0.47 / 0.56 |
| Loose boards, Big 7232, 233.6 to 235.6 | 54 | 1.66 / 10.7 / 29.2; 0.11 / 1.57 / 4.36 | 0.42 / 2.13 / 52.3; 0.03 / 0.19 / 6.38 | 0.16 / 2.45 / 5.11; 0.02 / 0.20 / 0.45 |
| Loose boards, Medium 7232, 203.5 to 206.5 | 61 | 2.17 / 10.7 / 238; 0.22 / 1.10 / 80.7 | 0.50 / 2.56 / 39.6; 0.06 / 0.29 / 9.44 | 0.47 / 2.52 / 39.3; 0.04 / 0.30 / 9.43 |

The exact rides have the same hash in all three versions in all six windows, so the exact answers are untouched. `main` works every place out on two waves, so its rides there are the exact ones. The one board that ends 39 mm off does so with c67a515b1 too; I did not follow it. Big 3000 was not ridden again.

**On real waves** (`steep-cost.ts count`): surfers are put on the wall over the whole sea, by turns a standing one and a loose board, and every place that board and body ask is held against the place worked out.

| | Steps with a place on the wall | Places | | Off by more than 1 cm, 5 degrees or 0.5 m/s | The most |
|---|---|---|---|---|---|
| Big 7232, 200 to 285 s (the first wall comes at 219) | 5,624, of them 455 on two waves | 4,926,928 | `main` | 2,272 places in 175 steps | 153 mm, 30 degrees, 1.9 m/s |
| | | | c67a515b1 | 3 places in 2 steps | 24 mm, 4.7 degrees, 0.64 m/s |
| | | | **the cure** | **none** | 2.4 mm, 1.5 degrees, 0.21 m/s |

So c67a515b1 was far off on a real wave too, but rarely: both steps are at 268.3 to 268.4 s, a fallen surfer on two waves, 12 and 13 cm from the cell's first place. `main`'s ten worst are all on one wave, with a fallen surfer, 10 to 18 cm from it.

The counts over Big 1, 2 and 3 and Medium 1 and 7232 follow.

**Still not guarded:**

- **A step's own jumps.** Where the exact answer jumps (at the foot, at the crease, where the nearest surface changes sides) a cheap one can fall on the other side of the jump, a millimetre early or late.
- **What holds the body up beside the foot**: see the 5.3 weights above. It is one hand's width, and the height, the tilt and the flow are right there.
- **The search is not a proof.** 1.5 million answers in 30,000 seas drawn at random, and 335 of them more than 1 cm, 5 degrees, 0.5 m/s or half a weight off. The worst answer grew with the number of seas while I mended (each new 6,000 found one or two states that the last had not), and with the last code it stayed under 31 mm in five sets of 6,000.
- **With the pace by the face** (`steepPace=face`) the pace is read from the sea's flow once a step. A push in the middle of that step doesn't change it, in the cells, in the strip and in the exact answer alike, in `main` too.
- **Not run on this code:** the whole test suite (629 tests in the 28 files that meet the wall pass; a wider run was stopped after 28 minutes without a result), the stability report, a browser, a ride by hand.

## Stability

Quick mode, 26 rides each, the code of 43fc12849 (`main` is fe9f12668):

- **On the report's own address** every ride is the same to the last digit as the committed baseline (`baseline-quick.json`).
- **With the wall's address** (`canyonLine=reef`, `canyonFace=steep`, `steepPace=half`), against `main`: no ride that lasted falls now (none lasted in either), no fall comes 0.25 s or more sooner (the most is 0.12 s, `tw-ride:none:right`, 3.55 to 3.43) and no lowest reserve is down by more than 0.10 (the most is 0.03). One ride falls later, by 2.15 s (`tw-ride:compress:right`, 2.35 to 4.50).
- **All 26 rides use a wall with one wave and none a wall with two** (4.8 million answers from the stand to the fall). So the quick run says nothing of two waves.

**The full run with the wall's address** (coordinator, 28 December; `main` at fe9f12668 against 082645413): 191 rides, no regression, and one ride falls later (`tw-ride:compress:right`, 2.35 to 4.50 s, as in the quick run). It says less than it seems to: all 165 rides on the long seas are the same to the last digit. They end 5 s after the stand, and the reef's steep corner comes 9 s or more after it.

**Held for 16 s instead** (`HOLD=16`, Big, seeds 1 to 3): 117 rides, all the same on both. One lasts more than 9 s and none 16. The wall answers in 294 of 36 206 rows, each time with one wave, never with two.

**So the stability report can't judge the wall where two waves meet.** What speaks for it here is *How far off* above, beside every place worked out. The M4 Pro's rides at the reef's corner can judge it.

How a full run is made, on a checkout of each; the second reads what the first wrote:

```
# main
npm run report:stability -- --mode full --jobs 3 --extra '&canyonLine=reef&canyonFace=steep&steepPace=half' --out dist/stability/wall-main --baseline dist/stability/wall-main.json --update-baseline
# claude/big-waves
npm run report:stability -- --mode full --jobs 3 --extra '&canyonLine=reef&canyonFace=steep&steepPace=half' --out dist/stability/wall-top --baseline <main's checkout>/dist/stability/wall-main.json
```

## The hole, alone on `main`

Change 3 is also a commit of its own on `main`: branch `claude/wall-hole`, 27d29ad22 on cd0bf562d, three lines and a test that fails without them. The same rides on both codes, half a second each, a start in every fourth step, on the eight kept seas (34 s of sea, 2,052 steps, 516 of them with two waves over each other):

- **How often:** in 12 of the 2,052 steps, on two of the eight seas (Medium 7232, 219 to 221: ten; Big 7232, 256.6: two). It comes each time the second wave grows on to one more lane, so 2 m of the shore at once and up to 6.5, and it lasts one moment, the first part-step of that step.
- **Who meets it:** 23 of 423 rides, all of them on Medium 7232, in one or two steps each. 22 of those differ from that very step on, and after their half second half of them are 66 mm or more apart, the furthest 666. No ride differs before it.
- **The other 400** are the same to the last digit to the end, on one wave and on two.

When both go in, `SteepPatch.ts` and its test meet in the same lines: take those of `claude/big-waves`, whole. `main` has changed nothing else in them.

## Not tried, and open

- The top of the wall where two waves hold the body: 559 of 1,559 places a step are still worked out for themselves there with loose boards (Big 7232, 267.4 to 268.4, 132 steps), 2.8 ms a step. The strip would have to know the wave under it.
- Only 5 in 100 of the strip's answers are for places further over the water than the board reaches, so nothing is to be had there.
- Three waves over each other: I saw no such place in these seas. In the search of 31 December 1,233 of 6,000 drawn seas have three (61,661 answers): the worst is 14 mm, 4.6 degrees and 0.9 m/s off.
- The crease itself (change 5) is in the shape, drawn and ridden. A smooth change with the height would take it away.
- No picture and no browser: the coordinator rides that.
