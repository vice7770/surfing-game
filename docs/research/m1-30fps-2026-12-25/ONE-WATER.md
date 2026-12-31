# The sea worked out once a step while the wave breaks, too

*Brought up to date on 31 December (`claude/one-part-safe`): the rule now reckons with the most friction a step can make, and a copied sea goes on as its original. The comparisons under "Is it the same wave?", "Blow-ups" and "The rides" were made with the first rule. In today's game address, calm water at mid tide, both rules take the same steps and give the same sea to the last digit (Big 1 to 6 and 7232 on Medium's and Low's sea, Big 1 to 3 on High's, 3000 s, nobody in the water), so the comparison of the waves stands. In deeper water the new one leaves more steps in two parts (*How often*), at the stability rides' address of 15 December nearly all: the rides would have to be ridden again to speak for it there.*

*Builder for the coordinator on the M1, 27 December 2026. Branch `claude/one-water`, from `main` fe9f12668. The [order](https://github.com/vice7770/surfing-game/blob/claude/m1-30fps/docs/research/m1-30fps-2026-12-25/orders/one-water.md) has the why.*

**Answer:** Yes, and the wave stays the same wave. With the switch, no step of the sea is left in two parts in 12 Big waves on Medium's and Low's sea (3600 s, where 6318 steps had two). Against today's sea it moves less than today's own rule does when every step takes two parts, and no sea blew up in 67 (19 500 s). The stability rides on Big waves do turn out differently, one by one, in both directions: see *The rides*.

## The rule

The switch is `?waterSteps=one`, off by itself. Off: nothing changes. On: a step that would be taken in two parts is looked at again, cell by cell. In each white cell

> Courant number along x + Courant number along z + 2 x friction number

may be 0.85. A cell where the old limit (friction number 0.2) allows more keeps that. Friction number = viscosity x step / cell², Courant number = speed of the water and the wave x step / cell.

- **The friction in it is the most the step can make, not what the cell had** (31 December, see *What the friction does inside a step*). For a white cell, and for the eight around it, that is what the depth allows: 0.3 x depth x wave speed. Any other cell counts with what its own onset gives it at the most its water can rise within the step (*How fast can a cell rise in one step?*).
- So white water stays in one part down to 7.7 m at rest and 7.1 m in a current of 5 m/s along the shore where the rows are 3.9 m, 7.0 and 6.4 m where they are 1 m. Deeper white water has the whole sea taken in two parts wherever today's rule has.
- No step gets more parts than today, and a step that needs one today isn't looked at: a sea that never needed two keeps its digits.
- Online rooms run without it: every player's sea must be the same there.
- It costs nothing where today takes one part, and 1.7 ms where today takes two: the middle of 348 steps of Big 1 in the browser, beside other work on the M1. The estimate before the second round took 1.05 ms in the same steps, 1.1 on a quiet machine. At the stability rides' address (High, Big 3, 1465 steps), where most of the look is for nothing, 2.8 ms against 1.6. The step it saves costs 4 to 5 ms in your rides. The processor's solver and the card's ask the same function, which runs on the processor before the step either way; a part of a step on the processor costs some 130 ms.
- `BoussinesqSolver.stepParts` and `frictionStep`, about 55 lines. The breaking itself (onset, strength, viscosity) isn't touched.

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

The first three lines were counted again after the second round of the same day (*How fast can a cell rise in one step?*) and came out the same, sea by sea. Of the last line only Big 3 was: 1440 again. Big 1 and 2 are from before it.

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

**Made to be violent:** 1440 bores up to 9.5 m deep, 129,600 steps. Past 0.85 inside a step let through in one part: today's rule 639, the first rule 1196, now 639 (after the second round, too), and they are the same 639. So the switch lets nothing through any more that today's rule holds. On the card, 55 bores, in the steps today's rule takes in two: the first rule 22 past 0.85 and 5 past 1 (up to 1.15), now none.

**Two other cures, not taken:**

- *By how fast the water rises already.* That is the bound the order named. In Big 1 a rise grew by a third at most from one step to the next (cells with a sum over 0.7), but nothing holds it to that: with white water counted at half as fast a rise again as now, 57 of the 129,600 steps of the bores went past 0.85 that today's rule holds.
- *Looking at the steps today's rule takes in one part, too.* That would leave 12 of the 639, 9 of them in the very first step of a bore put there. It costs 1.3 to 1.5 ms in every step, twice a picture, more than the switch saves; and in the 259,000 such steps of the seas above none went past 0.73.

### How fast can a cell rise in one step? (second round)

Codex's trough: a row 1.2 m lower than its neighbours, whose water runs apart. By its flow it falls at 5.6 m/s; in the step it rises at 5.7, turns white from nothing and comes to a sum of 1.06, let through in one part. "Half as fast again as now" said nothing about it. Seen again with his program before anything was changed.

**What turns the water round** is the flux itself more than the slope's pull. Between two cells of different height the solver's flux carries water over at half the wave's speed times the jump (on cells of 1 m in 8 m of water a rise of some 4.4 m/s for each metre); the pull of the slope over half a step gives a seventh of that.

**The rule now:** the most a cell can rise = what its flow brings together now + 3/4 of the bends. A bend is how much flow, or surface times the wave's speed, departs from an even change from cell to cell, in the cell and the one on either side, along both axes. Water that changes evenly has none, so a smooth swell pays nothing.

**The 3/4 is measured.** In 186,000 cells of violent water in which a step went past 0.85, the flow's bends alone gave up to 0.67 of themselves, the surface's alone up to 0.67.

**Ways tried**, on 100,000 steps of water made to be violent (troughs, jets, steps, waves, noise; level and bent, over even and uneven beds and rows, some of it white in places), every step looked at as if today's rule asked for two parts, and on the real seas:

| How a cell away from the white is reckoned | Let through in one part | Of these past 0.85 / past 1 | Big 1, 2, 3 at the owner's address, of 1709 | High tide, onshore, Big 1, 2, 3, of 3859 |
| --- | --- | --- | --- | --- |
| Half as fast again as its flow says (before) | 29,325 | 2306 / 1286 | 0 | 1016 |
| The same with the slope's pull over the step | 29,037 | 1717 / 763 | 0 | 1016 |
| The same with the flux's jump as well | 24,205 | 23 / 7 | 0 | 1016 |
| Two parts where the surface bends by 0.1 m | 13,851 | 1995 / 1230 | 1243 | 2815 |
| ... by 0.3 m | 17,493 | 2064 / 1278 | 81 | 1341 |
| ... by 0.5 m | 19,617 | 2182 / 1356 | 0 | 1016 |
| **Flow and 3/4 of the bends** | **14,945** | **0 / 0** | **0** | **1016** |

- Two parts by the surface's steepness lets more through than it should however it is set: level water with jets in it turns white, too.
- In other wild water (600,000 steps, 88,000 let through) none went past 0.85 either. And a search that changes the water step by step towards the worst sum the rule still lets through got to 0.62 in 230 climbs (345,000 states). The same search broke an earlier version of mine, with a quarter of the flow's bends, in 9 of 100 climbs.
- **At a wall** the solver has the flow run back, and that is no bend of twice the flow: the flux there feels a sixth of it. Counted whole, it left 80 of Big 2's 473 steps in two parts, for water that rose at a third of its onset.
- What it costs where a wave is about to break in more than 7.7 m of water: there a front that rises at three quarters of its onset is taken in two parts already. In the ten seas at the owner's address there was none.
- **How near is the rule to the truth?** The rise worked out as the step itself will (42 ms on the processor, so only for counting) would leave 64 of the 3859 at high tide. All that lies between comes from the white water, which is counted with the most friction there is, not from this.

## A copied sea (31 December)

A copy of a sea is made for a player who joins a room, and for the starts and restarts of a lesson and of the test wave. How many parts its first step takes hangs on the last step's friction, and no copy said it: the copy took one part where the original took two, in `main` as well. Now it goes on as its original to the last digit.

- What it needed: one number, the largest friction of the last part. And one more, which came out while checking: the moment the white's end behind the start was last set (four times a second). Without it a copy lay up to 0.6 mm beside its original after a second.
- 72 to 76 bytes more on a sea of 9.0 MB; packed 9 to 129 bytes more on 3.7 MB.
- Held against their originals, in seconds in which today's rule asks for two parts, 60 steps each: a small pool sea on the processor (a test); Big 1 at the owner's address on the card at 38, 68 and 107 s, with the switch and without, the whole game's step, straight and through the packing. No cell apart.
- On the processor a *packed* copy is still rounded to single precision, as before: near its original, not the same. On the card the water is single precision already.
- **An older page and a newer copy:** the page before (c67a515b1) loads a copy written now and passes over what it doesn't know. From there it goes on to the last digit as from its own copy, so its first step may still take one part where the original took two. Tried by hand on the small pool sea, 60 steps, the first of them in two parts; no test holds it. A room never mixes versions: the server takes only players on its own build (`server/RoomRegistry.ts`, with its test).
- **An older copy** doesn't tell the number. It loads as before, and its first step reckons with the most friction its white water's depth allows. Codex found that too little where the boundary has drawn a white column down after its friction was worked out (5.65 to 5.19 m: 11.1 in place of 12.6 m²/s, one part in place of two). It now counts at twice the depth, so it takes too few parts only if the boundary took more than half of the column within one step. It may take more than its original, three for two in Codex's case, with the switch off as well. That is meant: never fewer, and a finer sum rather than the same one.
- **Can a player have an older copy? Only the three lesson seas** that come with the page. A room refuses another build, and the test wave's copy is made by the page that uses it. Their white water stands 2.5 m deep at the most, so they stay at one part and keep their digits.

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
- 31 December, second round: the trough, level jets, water against a wall and the older copy, 4 new tests; the one for the cells beside white water rewritten. The trough, that one and the older copy fail on the code before (dd3dac951). The bores' test passes with the rise left out, as Codex said, and now says what it holds; the other four fail then. Seven files pass (101 tests): both solvers', the copy's, the lesson's and three of the card's. The hold's (`CanyonHold`), the test wave's and the rest of the suite were not run on this code. Type check: clean. Codex's 39 programs: those that look for a trough the rule lets through find none any more, those with an older copy take three parts, the rest say what they said; without the switch no digit moves.

## Open

- The 4 holds lost with the switch (above): judged by the owner's own rides, or by more seas.
- In the real game: you ride it in the browser. I measured no frames.
- Deeper white water (high tide, the older map): if the gain is wanted there, two ways, neither tried with the rule of 31 December. The finer rule above; or a limit nearer to 1, since the 0.85 left room for what the step makes of itself, and that is now reckoned with.
- **Not guarded, today either:** any step today's rule takes in one part (639 of the bores' 129,600 went past 0.85). No real sea counted had such a step past 0.73.
- **A step in the bed fools the estimate** (Codex's third look, 31 December; seen again, not cured, on the coordinator's word). A level sea with an even flow over a ledge has no bend, but the solver lets through a ledge only the water that stands above its higher side, so the rest piles up before it: at about two thirds of the water's speed times the ledge's height (0.62 to 0.71 in nine cases). From 9 to 5 m deep within one cell at 20 m²/s that is 6.2 m/s, a sum of 1.20 in a step taken in one part; from 8 to 4 m at 16 m²/s 1.04, at 12 m²/s 0.74.
  - *On the Canyon's own bed it can't happen by the ledge alone.* The steepest place at the owner's address falls 0.14 m a metre where the water at rest is deeper than 3 m, and 0.07 where it is deeper than 6.4 m. To reach the onset by that the water would have to run at 19 and 54 m/s. The fastest in any sea here was 7.1. (The older map of 15 December: 0.39 m a metre at 3.7 m, which would take 12 m/s.) What it could add to another rise, in water over 6 m deep that isn't white: 0.12 m/s at the most in 60 s of Big 1, 0.32 in 200 s of Big 3 on the older map, against an onset of 1.8 m/s and more. I didn't look at the current over the steepest place itself in all ten seas.
  - *The cure, if the switch is to stay:* add 3/4 of the speed times the bed's change to the next cell, over the cell's length, to the rise, along both axes. The bed there is read already.
- **The new tests don't see a friction that isn't a number** (Codex's third look): the helper `followed` passes over a cell unless its friction is above the old limit, and NaN never is. With every measured friction replaced by NaN all 8 pass. The cure is to turn that one line round (pass over a cell only if its friction is within the limit). Not done yet, either.
- **Measured, not proven:** the 3/4 of the bends. Nothing in 700,000 violent steps got past it. But some of those had ledges of up to 3 m in the bed and never came upon the case above, so other water may get past, too.
- A copied sea whose white runs by the clock (`canyonRun=clock`, or the older map) starts its hold's memory of the last white anew, as before, and so does the steep wall the surfer rides on (not water).
- **The edge zone's pull is felt where surfers are, by centimetres.** Where the zone weighs half, a step in one part pulls the water half way to the sea it prescribes, one in two parts three quarters. Tried by itself on Big 1 to 3 (on the card, 60 s from the first doubled step on, nobody in the water): today's sea beside one that takes the same parts, but pulls in a doubled step as in a single one. For 15 s next to nothing reaches the water between z -225 and -60. After that the heights there lie 0.7 to 5.4 cm apart (root mean square; at the one worst cell 0.04 to 0.70 m, where a front stands a little further in). With the switch itself it is 0.7 to 5.7 cm. So most of what the switch changes for a surfer comes from this pull, not from the friction: before the pull arrives the difference is 0.2 to 0.6 cm. Today the pull changes with every doubled step; with the switch it is the same in every step taken in one part. Left as it is.

## The tools

- `scripts/browser/water-parts-card.mjs` (with `scripts/water-parts-card.ts`): steps any number of waves on the card and says for each second how many steps took two parts and why. `--apart`: four seas side by side (`scripts/water-apart-card.ts`).
- The same with `--inside` (`scripts/water-inside.ts`): what the friction comes to inside each step, by today's rule, the first one and the one now. `scripts/water-inside-run.ts` does it on the processor.
- A stability ride now ends with a `parts` row: the seconds in which today's rule takes more than one part. A ride that ends before the first of them is the same with the switch, to the digit.
