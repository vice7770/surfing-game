# The sea worked out once a step while the wave breaks, too

*Brought up to date on 31 December (`claude/one-part-safe`): the rule now reckons with the most friction a step can make, and a copied sea goes on as its original. The comparisons under "Is it the same wave?", "Blow-ups" and "The rides" were made with the first rule. In today's game address, calm water at mid tide, both rules take the same steps (Big 1 to 6 and 7232, 2100 s, nobody in the water), so the comparison of the waves stands. In deeper water the new one leaves more steps in two parts (*How often*), at the stability rides' address of 15 December nearly all: the rides would have to be ridden again to speak for it there.*

*Builder for the coordinator on the M1, 27 December 2026. Branch `claude/one-water`, from `main` fe9f12668. The [order](https://github.com/vice7770/surfing-game/blob/claude/m1-30fps/docs/research/m1-30fps-2026-12-25/orders/one-water.md) has the why.*

**Answer:** Yes, and the wave stays the same wave. With the switch, no step of the sea is left in two parts in 12 Big waves on Medium's and Low's sea (3600 s, where 6318 steps had two). Against today's sea it moves less than today's own rule does when every step takes two parts, and no sea blew up in 67 (19 500 s). The stability rides on Big waves do turn out differently, one by one, in both directions: see *The rides*.

## The rule

The switch is `?waterSteps=one`, off by itself. Off: nothing changes. On: a step that would be taken in two parts is looked at again, cell by cell. In each white cell

> Courant number along x + Courant number along z + 2 x friction number

may be 0.85. A cell where the old limit (friction number 0.2) allows more keeps that. Friction number = viscosity x step / cell², Courant number = speed of the water and the wave x step / cell.

- **The friction in it is the most the step can make, not what the cell had** (31 December, see *What the friction does inside a step*). For a white cell, and for the eight around it, that is what the depth allows: 0.3 x depth x wave speed. Any other cell counts with what it would have if its water rose half as fast again as now.
- So white water stays in one part down to 7.7 m at rest and 7.1 m in a current of 5 m/s along the shore where the rows are 3.9 m, 7.0 and 6.4 m where they are 1 m. Deeper white water has the whole sea taken in two parts wherever today's rule has.
- No step gets more parts than today, and a step that needs one today isn't looked at: a sea that never needed two keeps its digits.
- Online rooms run without it: every player's sea must be the same there.
- It costs nothing where today takes one part, and 1.1 ms where today takes two (in the browser on a quiet M1, 348 steps; 1.4 ms beside other heavy work, 3859 steps). The step it saves costs 4 to 5 ms in your rides. The processor's solver and the card's ask the same function, which runs on the processor before the step either way; on the processor the whole choice, today's rule included, took 1.1 ms (889 steps), where a part of a step costs some 130 ms.
- `BoussinesqSolver.stepParts` and `frictionStep`, about 45 lines. The breaking itself (onset, strength, viscosity) isn't touched.

## Your two questions

**Your sum holds.** On small patches of the real solver, all white, the shortest ripple begins to grow within 7 % of (1 - Courant x - Courant z) / 2, up to 7 % *below* it (9 states of the water). Your 0.9 would have left 6 % to spare; I took 0.85. With the rule as it is built, the friction can be at least 1.2 times what it lets through before a ripple grows (5 states of the water x 9 patterns of cells with and without the dispersive terms; one more state, Froude 1, is of no use as a test: with the terms on a ripple grows there with no friction at all, today as well).

**The very worst cells have the dispersive terms on, and bear some ten times more** (friction number about 3.5 in place of 0.3 on the same patches). **But not all of the worst do.** They stand in two places:

- the row beside the tank's seaward wall (friction 0.27 to 0.29, all with the terms), while a trough's water streams away from it: 81 of the 211 seconds in the table's first line
- white water more than 5.5 m deep (0.20 to 0.23): 133 of the 211 seconds. Some of the worst there, up to 0.23, have no terms or stand beside a cell without. That is why I didn't make the rule hang on them.

A finer rule that looks up which cells have the terms is in 7822a0ab3. On three Big waves (900 s) it gave the same water to the last digit and cost ten times as much, so I took it out again. It would help on High (below).

## How often two parts are left

Steps of the sea with nobody in the water, on the card, 60 a second.

| Sea | Waves | Sea time | Today in two parts | With the switch, first rule |
| --- | --- | --- | --- | --- |
| **Big**, Medium's and Low's sea | 12 | 3600 s | 6318 steps (2.9 %), in 211 s | **0** |
| Big, High's sea | 7 | 2100 s | 3893, in 136 s | **0** |
| Big, High's sea, the stability rides' address (15 December) | 3 | 600 s | 2277, in 52 s | **487**, all in wave 3 |
| Big, low tide | 3 | 900 s | 759, in 18 s | **0** |
| Big, high tide, wind onshore | 3 | 900 s | 3859, in 96 s | **68**, all in wave 3 |
| Medium | 13 | 3600 s | 0 | 0 |
| Small, Practice | 10 + 10 | 6000 s | 0 | 0 |
| Wave Pool, Training: big, medium, small | 2 each | 1800 s | 0 | 0 |

So it happens in Big waves only. In the calm mid-tide seas you measure, Medium and Low take no step in two parts any more. The 555 that the first rule left are white water 7 to 8 m deep, where the friction number reaches 0.29 to 0.34 and the sum 0.92 to 1.02. In the stability rides' wave the cells there have the dispersive terms on, so the finer rule (7822a0ab3, 0.8 there) would let them through; in the onshore wave some have none or stand beside one without, and two parts are right. A plain 0.3 in place of 0.2 would leave none in the first line's 12 waves either, but nothing in it knows the water's speed: at 7 m/s, the fastest I saw, in 8 m of water the sum would be 1.01, where a ripple may grow.

**The rule of 31 December against the first one**, counted anew on the card over the same seas, 300 s each (18,000 steps), Medium's and Low's sea where nothing else is said:

| Sea | Today in two parts | First rule | **Now** |
| --- | --- | --- | --- |
| Big 1 to 6, 7232 | 542, 473, 694, 630, 349, 652, 1042 | 0 | **0** |
| Big 1, 2, 3 on High's sea | 358, 194, 266 | 0 | **0** |
| Big 1, 2, 3, high tide, wind onshore | 835, 1387, 1637 | 0, 0, 68 | **16, 352, 648** |
| Big 1, 2, 3 on High's sea, the stability rides' address (15 December), 200 s each | 444, 385, 1465 | 0, 0, 488 | **444, 384, 1440** |

In today's game address nothing of the gain is lost in calm water at mid tide. Where white water stands deeper it is:

- At high tide with the wind onshore a quarter: 1016 of 3859 steps stay in two parts.
- At the stability rides' address of 15 December, the older map without the slanted reef, nearly all: 2268 of 2294. White water stands 6 to 6.6 m deep there on rows of 1 m, and with the friction of the part before its sum already comes to 0.82.

## What the friction does inside a step (31 December)

**Codex's finding holds.** The rule looked at the friction of the part before, but a step works out its own. In his example it goes from 7.6 to 20.1 m²/s inside the fourth step, and the sum to 1.0005 where the rule meant 0.85. The same on the processor and on the card.

**How often in real seas?** Each step looked into, on the card, nobody in the water. "Past 0.85" and "past 1": steps let through in one part in which a cell went past it.

| Sea, 300 s each | Today's rule: past 0.85 / 1, largest sum | First rule | Now |
| --- | --- | --- | --- |
| Big 1 to 6, 7232, Medium's and Low's | 0 / 0, 0.73 | 0 / 0, 0.77 | 0 / 0, 0.77 |
| Big 1, 2, 3, High's | 0 / 0, 0.71 | 0 / 0, 0.75 | 0 / 0, 0.75 |
| Big 1, 2, 3, high tide, wind onshore | 0 / 0, 0.70 | **12** / 0, 0.853 | 0 / 0, 0.77 |
| Big 1, 2, 3, High's, the stability rides' address (200 s each) | 0 / 0, 0.70 | **5** / 0, 0.855 | 0 / 0, 0.75 |

On the processor, all three rules in one go over the same sea (Medium's and Low's): Big 1 and Big 2 for 200 s and Big 3 for its first 25 s (the machine was full), 25,500 steps, 1121 of them in two parts today, none with either rule of the switch. None past 0.85; the largest sum 0.71 by today's rule and 0.76 by both of the switch's, as on the card.

- No cell passed 1 in any of these 16 seas (270,000 steps), so there was no ripple of a real sea to follow.
- The friction does jump: from nothing to 12 m²/s within a step. But it can't pass 0.3 x depth x wave speed, and the white water of the calm seas stands where that is seldom too much: in Big 1 to 3 some cell might have passed 0.85 by it in 31 of 54,000 steps, and none did.
- Today's rule looks at the friction of the part before, too. Its own limit (0.2) was passed inside 21 to 91 of the 18,000 steps of a sea that it took in one part, and the sum stayed at 0.73 or less.

**Made to be violent:** 1440 bores up to 9.5 m deep, 129,600 steps. Past 0.85 inside a step let through in one part: today's rule 639, the first rule 1196, now 639, and they are the same 639. So the switch lets nothing through any more that today's rule holds. On the card, 55 bores, in the steps today's rule takes in two: the first rule 22 past 0.85 and 5 past 1 (up to 1.15), now none.

**Two other cures, not taken:**

- *By how fast the water rises already.* That is the bound the order named. In Big 1 a rise grew by a third at most from one step to the next (cells with a sum over 0.7), but nothing holds it to that: with white water counted at half as fast a rise again as now, 57 of the 129,600 steps of the bores went past 0.85 that today's rule holds.
- *Looking at the steps today's rule takes in one part, too.* That would leave 12 of the 639, 9 of them in the very first step of a bore put there. It costs 1.3 to 1.5 ms in every step, twice a picture, more than the switch saves; and in the 259,000 such steps of the seas above none went past 0.73.

## A copied sea (31 December)

A copy of a sea is made for a player who joins a room, and for the starts and restarts of a lesson and of the test wave. How many parts its first step takes hangs on the last step's friction, and no copy said it: the copy took one part where the original took two, in `main` as well. Now it goes on as its original to the last digit.

- What it needed: one number, the largest friction of the last part. And one more, which came out while checking: the moment the white's end behind the start was last set (four times a second). Without it a copy lay up to 0.6 mm beside its original after a second.
- 72 to 76 bytes more on a sea of 9.0 MB; packed 9 to 129 bytes more on 3.7 MB.
- Held against their originals, in seconds in which today's rule asks for two parts, 60 steps each: a small pool sea on the processor (a test); Big 1 at the owner's address on the card at 38, 68 and 107 s, with the switch and without, the whole game's step, straight and through the packing. No cell apart.
- On the processor a *packed* copy is still rounded to single precision, as before: near its original, not the same. On the card the water is single precision already.
- **An older page and a newer copy:** the page before (c67a515b1) loads a copy written now and passes over what it doesn't know. From there it goes on to the last digit as from its own copy, so its first step may still take one part where the original took two. Tried by hand on the small pool sea, 60 steps, the first of them in two parts; no test holds it. A room never mixes versions: the server takes only players on its own build (`server/RoomRegistry.ts`, with its test).
- An older copy loads as before. Its first step reckons with the most friction its white water's depth allows, so it never takes fewer parts than its original. The three lesson seas stay at one part and keep their digits.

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
- 31 December: 3 new tests for the rule in place of 1 (the most friction decides, not the last part's; the cells beside white water, and water rising towards its onset, count; bores with Codex's among them), 3 for the copy and 1 for the white's end behind the start. All 7 fail on the code before (c67a515b1). The 24 files that hold the solver, the card's side of it, the hold and everything that copies a sea pass (656 tests); the whole suite was not run. Type check: clean.

## Open

- The 4 holds lost with the switch (above): judged by the owner's own rides, or by more seas.
- In the real game: you ride it in the browser. I measured no frames.
- Deeper white water (high tide, the older map): if the gain is wanted there, two ways, neither tried with the rule of 31 December. The finer rule above; or a limit nearer to 1, since the 0.85 left room for what the step makes of itself, and that is now reckoned with.
- **Not guarded, today either:** water over some 6.4 m deep that isn't white, has none beside it, and rises more than half as fast again within the one step; and any step today's rule takes in one part. No real sea counted had such a step past 0.73. A copied sea whose white runs by the clock (`canyonRun=clock`, or the older map) starts its hold's memory of the last white anew, as before, and so does the steep wall the surfer rides on (not water).
- **The edge zone's pull is felt where surfers are, by centimetres.** Where the zone weighs half, a step in one part pulls the water half way to the sea it prescribes, one in two parts three quarters. Tried by itself on Big 1 to 3 (on the card, 60 s from the first doubled step on, nobody in the water): today's sea beside one that takes the same parts, but pulls in a doubled step as in a single one. For 15 s next to nothing reaches the water between z -225 and -60. After that the heights there lie 0.7 to 5.4 cm apart (root mean square; at the one worst cell 0.04 to 0.70 m, where a front stands a little further in). With the switch itself it is 0.7 to 5.7 cm. So most of what the switch changes for a surfer comes from this pull, not from the friction: before the pull arrives the difference is 0.2 to 0.6 cm. Today the pull changes with every doubled step; with the switch it is the same in every step taken in one part. Left as it is.

## The tools

- `scripts/browser/water-parts-card.mjs` (with `scripts/water-parts-card.ts`): steps any number of waves on the card and says for each second how many steps took two parts and why. `--apart`: four seas side by side (`scripts/water-apart-card.ts`).
- The same with `--inside` (`scripts/water-inside.ts`): what the friction comes to inside each step, by today's rule, the first one and the one now. `scripts/water-inside-run.ts` does it on the processor.
- A stability ride now ends with a `parts` row: the seconds in which today's rule takes more than one part. A ride that ends before the first of them is the same with the switch, to the digit.
