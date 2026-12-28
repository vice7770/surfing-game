# The sea worked out once a step while the wave breaks, too

*Builder for the coordinator on the M1, 27 December 2026. Branch `claude/one-water`, from `main` fe9f12668. The [order](https://github.com/vice7770/surfing-game/blob/claude/m1-30fps/docs/research/m1-30fps-2026-12-25/orders/one-water.md) has the why.*

**Answer:** Yes, and the wave stays the same wave. With the switch, no step of the sea is left in two parts in 12 Big waves on Medium's and Low's sea (3600 s, where 6318 steps had two). Against today's sea it moves less than today's own rule does when every step takes two parts, and no sea blew up in 67 (19 500 s). The stability rides on Big waves do turn out differently, one by one, in both directions: see *The rides*.

## The rule

The switch is `?waterSteps=one`, off by itself. Off: nothing changes. On: a step that would be taken in two parts is looked at again, cell by cell. In each white cell

> Courant number along x + Courant number along z + 2 x friction number

may be 0.85. A cell where the old limit (friction number 0.2) allows more keeps that. Friction number = viscosity x step / cell², Courant number = speed of the water and the wave x step / cell.

- No step gets more parts than today, and a step that needs one today isn't looked at: a sea that never needed two keeps its digits.
- Online rooms run without it: every player's sea must be the same there.
- It costs nothing where today takes one part, and 0.15 ms where today takes two (3000 cells looked at). The step it saves costs 4 to 5 ms in your rides.
- `BoussinesqSolver.stepParts`, about 25 lines. The breaking itself (onset, strength, viscosity) isn't touched.

## Your two questions

**Your sum holds.** On small patches of the real solver, all white, the shortest ripple begins to grow within 7 % of (1 - Courant x - Courant z) / 2, up to 7 % *below* it (9 states of the water). Your 0.9 would have left 6 % to spare; I took 0.85. With the rule as it is built, the friction can be at least 1.2 times what it lets through before a ripple grows (5 states of the water x 9 patterns of cells with and without the dispersive terms; one more state, Froude 1, is of no use as a test: with the terms on a ripple grows there with no friction at all, today as well).

**The very worst cells have the dispersive terms on, and bear some ten times more** (friction number about 3.5 in place of 0.3 on the same patches). **But not all of the worst do.** They stand in two places:

- the row beside the tank's seaward wall (friction 0.27 to 0.29, all with the terms), while a trough's water streams away from it: 81 of the 211 seconds in the table's first line
- white water more than 5.5 m deep (0.20 to 0.23): 133 of the 211 seconds. Some of the worst there, up to 0.23, have no terms or stand beside a cell without. That is why I didn't make the rule hang on them.

A finer rule that looks up which cells have the terms is in 7822a0ab3. On three Big waves (900 s) it gave the same water to the last digit and cost ten times as much, so I took it out again. It would help on High (below).

## How often two parts are left

Steps of the sea with nobody in the water, on the card, 60 a second.

| Sea | Waves | Sea time | Today in two parts | With the switch |
| --- | --- | --- | --- | --- |
| **Big**, Medium's and Low's sea | 12 | 3600 s | 6318 steps (2.9 %), in 211 s | **0** |
| Big, High's sea | 7 | 2100 s | 3893, in 136 s | **0** |
| Big, High's sea, the stability rides' address (15 December) | 3 | 600 s | 2277, in 52 s | **487**, all in wave 3 |
| Big, low tide | 3 | 900 s | 759, in 18 s | **0** |
| Big, high tide, wind onshore | 3 | 900 s | 3859, in 96 s | **68**, all in wave 3 |
| Medium | 13 | 3600 s | 0 | 0 |
| Small, Practice | 10 + 10 | 6000 s | 0 | 0 |
| Wave Pool, Training: big, medium, small | 2 each | 1800 s | 0 | 0 |

So it happens in Big waves only. In the calm mid-tide seas you measure, Medium and Low take no step in two parts any more. The 555 that are left are white water 7 to 8 m deep, where the friction number reaches 0.29 to 0.34 and the sum 0.92 to 1.02. In the stability rides' wave the cells there have the dispersive terms on, so the finer rule (7822a0ab3, 0.8 there) would let them through; in the onshore wave some have none or stand beside one without, and two parts are right. A plain 0.3 in place of 0.2 would leave none in the first line's 12 waves either, but nothing in it knows the water's speed: at 7 m/s, the fastest I saw, in 8 m of water the sum would be 1.01, where a ripple may grow.

## Is it the same wave?

Yes, by the bar in the order. Four seas side by side for 24 s, from just before a stretch in which today's takes two parts: 8 stretches on 7 Big waves (7232 twice, 1 to 6). Today's sea took 1940 steps in two parts there, mine none. Nobody in the water, the whole game's step, on the card. Beside mine two harmless changes: *last digit* (the last digit of each height, as the card holds it, up or down by chance after each step; the card's water is single precision already) and *always two* (today's rule, every step in at least two parts).

| Against today's sea | Last digit | **Mine** | Always two |
| --- | --- | --- | --- |
| Height, the one cell that is furthest apart at any moment | 0.00 to 0.03 m | **0.04 to 0.19 m** | 0.12 to 0.35 m |
| Height, usual (root of the mean square over the waves, in the worst moment) | under 0.001 m | **0.005 to 0.04 m** | 0.03 to 0.05 m |
| Highest water in the tank, where it differs most | under 0.001 m | **0.00 to 0.05 m** | 0.01 to 0.03 m |
| White begins (some 5100 columns): when, middle one / 19 of 20 | 0 / 0 s | **0 / within 0.22 s** | 0.02 / within 0.10 s |
| ... where, middle one / 19 of 20 | same cell | **same cell** | same cell |
| ... in one of the two seas only | none | **0 to 1.8 %** | 0.5 to 3.1 % |
| White cells in one of the two only | under 0.1 % | **1 to 4 %** | 4 to 9 % |
| The lip's crest, across shore, 19 of 20 | under 0.01 m | **0.02 to 0.14 m** | 0.12 to 0.92 m |
| The roller's area | -0.2 to +0.7 % | **-0.5 to +0.3 %** | -0.5 to +1.0 % |
| How much of the steep wall stands | 0 % | **-2 to +9 %** | -1 to +18 % |

- No tube in any of the four: the Canyon's Big waves spill.
- Mine is nearer to today's than *always two* in nearly every number. Three times it isn't: height in wave 5 (0.19 against 0.16 m, at the tank's open side, 200 m along the shore), the white's beginning in wave 4 (33 of 567 columns more than 0.1 s apart, against 25), and the steep wall in wave 7232 from 272.8 to 274.5 s, where one wall follows another: today's all but goes for a second, mine doesn't.
- They don't run away from each other: wave 5 for 90 s was 0.49 m apart at the most (*always two*: 0.86 m), 45 s in, and 0.1 m at the end.

**No zigzag.** The difference between neighbouring cells in the white water is 0.997 to 1.004 times today's over each stretch (7 stretches; *always two* 0.991 to 1.016), and 1.10 times in the worst single moment (*always two* 1.12).

## Blow-ups

None: no cell went bad (NaN, negative or endless) in any sea of the table, with the switch on. That is all four sizes of the Canyon with 10 waves or more each, 300 s a wave (the stability rides' waves 200 s), and Training in the Wave Pool with only 2 waves a size, because its machine makes the same wave for every seed. Highest water 3.8 m, fastest 7.1 m/s. *Peeling* in the Pool doesn't use this solver.

## The rides

**Which rides see such a sea at all:** only the Canyon's Big rides.

- *Quick* (26 rides on the test waves): in none of them does today's rule take two parts. With the switch all 26 are the baseline's, number for number. No regression.
- *Full, Medium* (48 rides, 3 seas): not ridden with the switch. Their seas never ask for two parts (friction number 0.11 at the most of 0.2), so it can't change a digit.
- *Full, Big* (180 rides, 3 seas): ridden with the switch, against the baseline of 15 December. 18 rides of sea 2 end before the first doubled step: they are the baseline's, number for number, so the baseline still holds for today's code.

| Big, with the switch | Rides in both | Held 5 s, before / now | Regressions | The other way round | Other waves ridden |
| --- | --- | --- | --- | --- | --- |
| Sea 1 | 45 | 17 / 16 | 7 | 5 | one more (9 rides) |
| Sea 2 | 63 | 42 / 42 | 3 | 1 | wave 12 in place of 11 (9 rides) |
| Sea 3 | 63 | 36 / 33 | 5 | 5 | none |
| **All** | **171** | **95 / 91** | **15** | **11** | |

A regression is as in CLAUDE.md: held and now falls (4: sea 1 wave 9 Snap left; sea 3 wave 6 and wave 7 Compress right, wave 13 Snap left), a balance fall 0.25 s or more sooner (9, six of them on sea 1's wave 13, whose rider stands up 0.1 s later), or the lowest reserve down by more than 0.10 (2). "The other way round" is the same with before and now changed over.

So by the rule there are 15 regressions. A sea that differs by some centimetres turns single rides either way; the measure below is for that.

**How many verdicts turn by chance:** all three seas once more with today's rule and every step in two parts (`SEA_TOUCH=two`), a finer sum of the same sea, against the same baseline. (Sea 3 by the builder; seas 1 and 2 by the coordinator, 28 December, 02:04 to 03:40 UTC.)

| | Rides in both | Regressions | The other way round | Held 5 s, before / now | Holds lost | Holds won |
| --- | --- | --- | --- | --- | --- | --- |
| **The switch**, sea 1 | 45 | 7 | 5 | 17 / 16 | 1 | 0 |
| sea 2 | 63 | 3 | 1 | 42 / 42 | 0 | 0 |
| sea 3 | 63 | 5 | 5 | 36 / 33 | 3 | 0 |
| **All** | **171** | **15** | **11** | **95 / 91** | **4** | **0** |
| **Always two**, sea 1 | 36 | 1 | 6 | 17 / 20 | 1 | 4 |
| sea 2 | 54 | 10 | 3 | 35 / 30 | 5 | 0 |
| sea 3 | 63 | 6 | 10 | 36 / 35 | 1 | 0 |
| **All** | **153** | **17** | **19** | **88 / 85** | **7** | **4** |

So a harmless change turns at least as many verdicts as the switch does, and it loses more holds: 7 of 88 against 4 of 95. Five of its seven fall on one wave (sea 2, wave 9), as six of the switch's 15 regressions do on another (sea 1, wave 13): the surfer stands up a moment earlier or later, and the whole set of that wave turns. Neither the regressions nor the lost holds show that the switch makes a worse sea.

## Tests

- `src/wave`, all 154 files: pass, with the kernels' list below on top of the same solver. Three tests passed their own time limits while the Mac was busy, and passed alone.
- `src/game` and `scripts`, all 60 files: pass (one needed `docs/research/sizes`, which a sparse checkout doesn't bring).
- New: 3 tests for the rule (`the parts of a step`), 1 that the switch reaches the sea and only from the address, and the card's test takes its parts from the same function as the processor.
- Type check: clean.

## Open

- The 4 holds lost with the switch (above): judged by the owner's own rides, or by more seas.
- In the real game: you ride it in the browser. I measured no frames.
- High in seas like the two with steps left: the finer rule is the next step, if High should need it.
- With one part instead of two the tank's edge zone pulls the sea once a step, not twice. I take that for the difference at the tank's sides, but haven't measured it apart. Today the pull changes with every doubled step; with the switch it stays the same.

## The tools

- `scripts/browser/water-parts-card.mjs` (with `scripts/water-parts-card.ts`): steps any number of waves on the card and says for each second how many steps took two parts and why. `--apart`: four seas side by side (`scripts/water-apart-card.ts`).
- A stability ride now ends with a `parts` row: the seconds in which today's rule takes more than one part. A ride that ends before the first of them is the same with the switch, to the digit.
