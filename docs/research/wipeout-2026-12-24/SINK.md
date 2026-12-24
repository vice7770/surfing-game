# Why the surfer lies under water after a fall

**Nothing holds them down. The climb back on starts while the board is 0.3 to 0.5 m under and the body almost 1 m under, and in the climb's first 0.8 s the game takes away about 70 % of the body's lift (535 of 773 N), because it counts every part of the body lower than the deck as "board".**
**The tail then drops more than a metre, and the pair, 30 to 50 degrees nose up, floats back slowly: the tail is deeper than 0.8 m for 2.6 and 2.7 s of the lying, and under 0.5 m for good only 5.2 and 3.4 s after lying down. The air in the water is not the reason: while they lie there it costs 0 to 12 N of about 940 N.**

What was run: the two filmed falls again on the game's own water (build 447e33803). They are the film's falls to the step: same path to the millimetre, same moments of fall, climb and lying. Copies of the fallen surfer went on from the same moment with one thing changed. Copies start the climb 0.08 s later than the game; I did not find out why, so each copy is compared with the unchanged copy.

## The forces (measured; newtons, up is +, mean over the seconds given)

| | "white water": holding the board | climbing on | lying, 1 to 2 s later | "nose": holding the board | climbing on | lying, 1 to 2 s later |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| seconds after the fall | 3.4-4.4 | 4.4-5.6 | 6.7-7.7 | 2.4-3.4 | 3.4-4.6 | 5.6-6.6 |
| weight of the body | -716 | -716 | -716 | -716 | -716 | -716 |
| weight of the board | -25 | -25 | -25 | -25 | -25 | -25 |
| lift of the board | 231 | 250 | 240 | 259 | 259 | 258 |
| lift of the body | 739 | 365 | 673 | 754 | 378 | 693 |
| water's push and drag on the board | -196 | 173 | -159 | -234 | 197 | -211 |
| water's drag on the body | 18 | -7 | 7 | 13 | 5 | -17 |
| **left over** (the sum) | **51** | **40** | **20** | **51** | **98** | **-18** |
| *in the lift above:* missing through air | 29 | 15 | 12 | 0 | 0 | 0 |
| *in the lift above:* missing as "board, not body" | 0 | 395 | 74 | 0 | 390 | 78 |
| *between the two:* hands / leash | 11 / 0 | 0 / 0 | 0 / 0 | 0 / 4 | 0 / 0 | 0 / 0 |
| head under water, m | 1.18 | 0.82 | 0.03 | 0.64 | 0.89 | 0.28 |
| tail under water, m | 0.55 | 0.73 | 1.17 | 0.45 | 1.18 | 1.35 |
| nose up, degrees | 19 | 16 | 40 | 3 | 17 | 41 |
| the water's own speed at the body, m/s | -0.5 | -0.1 | 0.6 | -2.1 | -0.1 | -0.3 |

The left-over agrees with the change of the pair's speed to 1 N (10 N in the climb of "nose"). Hands and leash pull the body to the board and the board to the body, so they hold nothing down; the sideways pull under the chest (`climbUnder`) has no upward part.

## The chain

1. **Down (measured).** In "nose" the back of the wave carries both down at 2.1 m/s. In "white water" the first 1.5 s have 17 % air round the body (about 110 N less lift), and the body sinks to 1.2 m while it holds the board. With no air at all this fall does not go deep.
2. **The climb (measured).** It asks only that the board is deck up, steady and near the chest; its depth is not asked. After a duck-dive the same climb does ask (board less than 0.45 m under, chest over the deck; `backOver` in `RideSession.ts`). `applyWater` in `AttachedRider.ts` gives water only to what is above the deck's height. That is right for a surfer lying on a level board. A climbing body still hangs beside and below the deck: in the first 0.8 s it loses 535 N on average and, for a moment, up to 773 N, all of it.
3. **Lying (measured; the reason worked out).** The body's weight is 0.38 m behind the board's middle, so the tail goes first. Steep, the same rule still takes 74 to 78 N (43 N when level), and the board comes up broadside, a brake of 160 to 210 N. In still water without any air a surfer set down 55 degrees nose up and 0.5 m under never comes level: they tip over backwards. With the rule put right they float back to the normal place (still water without air).

## The other questions

- **Place on the board (measured):** the same before and after, 0.38 m behind the middle, in every run. Nothing moves them. 0.2 m further forward is no cure: level in still water the nose then lies 0.29 m under, and in both falls the surfer goes into the water again.
- **Only after a fall? (measured)** Yes. In still water the head is 0.22 m above the water, the nose 0.07 m and the tail 0.27 m under, 6 degrees nose up; paddling 0.30 m above, nose 0.06 m out, tail 0.28 m under, 11 degrees. Resting behind the break on the Canyon: 0.22 m above, 0.06 and 0.28 m under. A surfer who never fell, set down where the fallen one lies, floats there normally.
- **The drawn head (measured):** while lying it is 0.2 m lower than the head the physics uses. The film's "25 cm under" is about 5 cm under or at the surface for the physics, and so for the breath.
- **The living body (measured):** sunk the same way in "white water" (tail 1.11 m under at the deepest instead of 1.18, head above the water for good after 7.9 s instead of 8.1), and in still water it rests at the same depth.
- **A real surfer.** Depth: no source found. Worked out: 73 kg on this 26 L board must push away 74 L, so the body gives 48 of its 77 L, almost two thirds under water; the game does the same. Paddling in a flume, 12 surfers had the nose 12.3 ± 2.3 degrees up ([Nessler and others, 2019](https://www.csusm.edu/surfresearch/documents/nessler-2019.pdf), from its summary); the game has 11. Getting on: from the side at the middle, both rails in the hands, belly first, then a slide to the right place, not up over the tail ([Rapture](https://www.rapturecamps.com/learn-to-surf/surf-fundamentals/board-control-basics)).

## The smallest cures (none built; tried on copies only)

Seconds after the fall in "white water", each beside the unchanged copy.

| the change | what it does | what it could break | rule or patch |
| --- | --- | --- | --- |
| **1. In the climb, a part loses its water only where the board really is:** the slice of it that lies inside the board's thickness, square to the deck. `src/physics/AttachedRider.ts` lines 6953-6958 and `applyWater`, line 7110 | **Tried.** Tail at the deepest 0.61 m instead of 1.18; tail less than 0.5 m under from 5.7 s instead of 8.8; head above the water for good from 5.8 s instead of 8.1 | Nothing before a fall (read in the code: only `climbFrom` sets `climbing`). The climb after a duck-dive uses it too: not tried | the right rule |

More trials are running; this section is not finished.
