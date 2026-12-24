# Why the surfer lies under water after a fall

**Nothing holds them down. The climb back on starts while the board is 0.3 to 0.5 m under and the body almost 1 m under, and in the climb's first 0.8 s the game takes away about 70 % of the body's lift (535 of 773 N), because it counts every part of the body lower than the deck as "board".**
**The tail then drops more than a metre, and the pair, 30 to 50 degrees nose up, floats back slowly: the tail is deeper than 0.8 m for 2.6 and 2.7 s of the lying, and under 0.5 m for good only 5.2 and 3.4 s after lying down. The air in the water is not the reason: while they lie there it costs 0 to 12 N of about 940 N.**

What was run: the two filmed falls again on the game's own water (build 447e33803). They are the film's falls to the step: same path to the millimetre, same moments of fall, climb and lying. Copies of the fallen surfer went on from the same moment with one thing changed. In these tables the copies start the climb 0.08 s later than the game, so each copy is compared with the unchanged copy. The reason (measured afterwards in "nose"): the copies took their step after the game's own surfer had already pushed the water in that step. Stepped before, an unchanged copy climbs and lies at the same moments as the game (3.40 and 4.62 s); forces still differ by about 0.1 N from 0.4 s on, because a copy doesn't push the water itself (worked out).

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
3. **Lying (measured; the reason worked out).** The body's weight is 0.38 m behind the board's middle, so the tail goes first. Steep, the same rule still takes 74 to 78 N (43 N when level), and the board comes up broadside, a brake of 160 to 210 N. In still water without any air a surfer set down 55 degrees nose up and 0.5 m under never comes level: they tip over backwards. With the rule put right while lying too, they float back to the normal place.

## The other questions

- **Place on the board (measured):** the same before and after, 0.38 m behind the middle, in every run. Nothing moves them. 0.2 m further forward is no cure: level in still water the nose then lies 0.29 m under, and in both falls the surfer goes into the water again.
- **Only after a fall? (measured)** Yes. In still water the head is 0.22 m above the water, the nose 0.07 m and the tail 0.27 m under, 6 degrees nose up; paddling 0.30 m above, nose 0.06 m out, tail 0.28 m under, 11 degrees. Resting behind the break on the Canyon: 0.22 m above, 0.06 and 0.28 m under. A surfer who never fell, set down where the fallen one lies, floats there normally.
- **The drawn head (measured):** while lying it is 0.2 m lower than the head the physics uses. The film's "25 cm under" is about 5 cm under or at the surface for the physics, and so for the breath.
- **The living body (measured):** sunk the same way. Deepest tail 1.11 m instead of 1.18 in "white water" and 1.44 instead of 1.55 in "nose"; head above the water for good 0.2 and 0.1 s sooner. In still water it rests at the same depth.
- **A real surfer.** Depth: no source found. Worked out: 73 kg on this 26 L board must push away 74 L, so the body gives 48 of its 77 L, almost two thirds under water; the game does the same. Paddling in a flume, 12 surfers had the nose 12.3 ± 2.3 degrees up ([Nessler and others, 2019](https://www.csusm.edu/surfresearch/documents/nessler-2019.pdf), from its summary); the game has 11. Getting on: from the side at the middle, both rails in the hands, belly first, then a slide to the right place, not up over the tail ([Rapture](https://www.rapturecamps.com/learn-to-surf/surf-fundamentals/board-control-basics)).

## The smallest cures (tried on copies; the first is built since, see `COUNT.md`)

Head / tail in metres, + above and - under the water, at 5, 6, 7 and 8 s after the fall; then the moment from which the head stays above the water.

| | "white water": 5 s | 6 s | 7 s | 8 s | head up | "nose": 5 s | 6 s | 7 s | 8 s | head up |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| unchanged | -1.24 / -0.59 | -0.33 / -1.02 | -0.31 / -1.16 | -0.04 / -0.95 | 8.1 s | -0.65 / -1.55 | -0.27 / -1.22 | +0.15 / -0.73 | +0.28 / -0.37 | 6.6 s |
| cure 1 | -1.06 / -0.41 | +0.04 / -0.44 | +0.01 / -0.53 | +0.21 / -0.22 | 5.8 s | -0.22 / -0.96 | +0.16 / -0.56 | +0.26 / -0.27 | +0.23 / -0.26 | 5.6 s |
| cure 3 | -0.18 / -0.92 | +0.03 / -0.77 | +0.20 / -0.63 | +0.16 / -0.76 | 5.9 s | +0.07 / -0.45 | +0.26 / -0.17 | +0.24 / -0.28 | +0.20 / -0.34 | 4.8 s |

1. **In the climb a part of the body loses its water only where the board really is** (tried). `src/physics/AttachedRider.ts`: `deckY`, lines 6953 to 6958, and `applyWater`, line 7110. Now: everything lower than the deck's height. Then: only the slice of the part that lies inside the board's thickness, square to the deck, within its outline.
   *Elsewhere:* before a fall nothing changes, because only `climbFrom` starts a climb (read in the code); lying and paddling in still water came out the same to the millimetre, and the climb after a duck-dive within 2 cm (tried in still water, without and with 5 % air). With `climbUnder` on, as here, the count of climbs that roll over was not repeated; it must be. The same rule while lying too gives nothing more in these two falls; it would cure the tipping over in still water, but moves the resting surfer by up to 1 cm, so it is a second step. **The right rule**, and the one I would build first.
2. **The climb asks for depth, as after a duck-dive** (`backOver` in `src/physics/RideSession.ts`, lines 772 to 785; the place is `src/physics/BoardRecovery.ts`, line 177). Tried in "nose": its depth alone (0.45 m) changes nothing, to the last figure; its whole rule, chest over the deck too, and the surfer never climbs on in the 13 s followed. In "white water" the depth would change next to nothing (worked out): the board is only 0.34 to 0.46 m under when the climb starts; it is the body that is 0.9 m under. Tried with 0.25 m in both: the climb starts 3.4 and 2.4 s later, the head stays above the water 1.9 and 0.3 s later than unchanged, and in "white water" the tail still goes 1.05 m under. *Elsewhere:* nothing before a fall and nothing in the climb after a duck-dive, which already asks; `climbUnder`'s wait of 0.5 s would no longer be the longest wait. **A patch.**
3. **The surfer swims while the get-up key is held** (tried as the swim key held from 1 s on). `src/physics/RideSession.ts`, line 693: `stroke`. They begin the climb with the chest 0.4 m under instead of 0.9. *Elsewhere:* nothing before a fall; every fall gets shorter, and the player loses the choice to rest. **A right thing to do, but it hides the fault of cure 1:** the tail still goes 0.9 m under in "white water". Together with cure 1 in "nose" it is the same as alone (tried).

Not cures: moving the surfer forward (above); paddling once they lie (the head comes out 0.4 to 0.7 s sooner, but the surfer falls in again in both falls); less air (no effect in "nose").

## How it was measured

`tools/sea.ts` runs the filmed falls and the copies, `tools/plane.ts` still water, `tools/read.py` prints the tables; `tools/common.ts` holds the trials, which exist only there. Cure 1 is built as `?climbWater=board`, off by default; other falls and the count of climbs that roll over: `COUNT.md`.
