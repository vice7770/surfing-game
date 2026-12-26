# The sea on the card: what a step costs, and why its kernels stay as they are

26 December 2026, M1. Order: `orders/sea-on-the-card.md`. Nothing in the game was changed.

**Short:** all that could be won on the card together is about 0.2 to 0.4 ms a step. That is under the line of 0.6 ms the coordinator set, so the kernels stay.

## How it was measured

The game's own sea of the Canyon, on a page by itself (Chrome, no picture drawn), the night rides asleep. Medium from second 72, Big from second 78, a surfer placed standing before the highest wave. The grid of the sea is 400 x 451 cells; the 400 x 510 of the order is the grid that is *drawn* (even metres; the sea's rows are uneven). Each kernel was run many times in a row at its own place in a step.

## The table (ms, the least of 3 rounds / the middle one)

| Kernel | Medium | Big |
| --- | --- | --- |
| begin | 0.092 / 0.092 | 0.096 / 0.096 |
| mask | 0.067 / 0.079 | 0.067 / 0.071 |
| modified | 0.129 / 0.137 | 0.138 / 0.142 |
| predict | 0.292 / 0.296 | 0.275 / 0.279 |
| rates | 0.275 / 0.300 | 0.271 / 0.292 |
| sources | 0.154 / 0.154 | 0.150 / 0.150 |
| breaking | 0.087 / 0.096 | 0.092 / 0.112 |
| shear | 0.050 / 0.063 | 0.050 / 0.054 |
| viscous | 0.054 / 0.054 | 0.058 / 0.063 |
| update | 0.083 / 0.087 | 0.088 / 0.108 |
| rowTerms | 0.150 / 0.158 | 0.158 / 0.158 |
| rows | 0.233 / 0.238 | 0.237 / 0.237 |
| columnTerms | 0.063 / 0.067 | 0.075 / 0.079 |
| columns | 0.250 / 0.250 | 0.267 / 0.271 |
| finish | 0.063 / 0.063 | 0.063 / 0.063 |
| relax | 0.050 / 0.054 | 0.054 / 0.054 |
| **sum** | **2.09** | **2.14** |
| a whole step, one after the other | 2.78 / 2.79 | 2.69 / 2.78 |
| a whole step alone, after a rest | 3.4 / 3.5 | 3.7 / 3.8 |
| nine fields copied to be read | 0.150 / 0.154 | 0.183 / 0.192 |

`relaxSides` did not run (no side feed at the Canyon). The page's side of a step, at the game's own pace (middle of 120 steps, Medium): packing 0 to 0.1, step length 0.3, writing the orders 0.1, waiting for the card 6.2, taking the nine fields over 1.5 ms. This runs in the sea's worker, not in the page that draws.

## What could be won

**Fewer kernels: tried, 0.06 to 0.23 ms.** On the scratch page the 16 kernels became 8: begin + mask + modified + predict, rates, sources + breaking, shear + viscous + update + rowTerms, rows, columnTerms, columns, finish + relax. All nine fields read back had the same bits after 120 steps (2 s) of the Medium sea with the standing surfer. One run each:

| | one after the other | alone, after a rest | sum of the kernels |
| --- | --- | --- | --- |
| today, 16 kernels | 2.78 / 2.93 | 3.5 / 3.8 | 2.24 |
| 8 kernels | 2.54 / 2.71 | 3.5 / 3.6 | 2.29 |
| 8, without the early way out of still water | 2.58 / 2.63 | 3.3 / 3.6 | 2.15 |
| 9, `predict` by itself | 2.72 / 2.78 | 3.4 / 3.5 | 2.22 |

Half the kernels, and the step is hardly shorter. So most of the 0.7 ms between the sum and the step is not waiting between kernels. A likely reason, not proven: a kernel run many times in a row finds its fields still near at hand, and in a real step each one has to fetch them.

**Dry cells: at most about 0.06 ms.** 174,959 of 180,400 cells are wet at Medium (97 %) and 177,606 at Big (98 %); 12 and 4 whole rows are dry. There is next to nothing to skip.

**Cells that do not mix: nothing.** Only 2,729 cells (Medium) and 3,349 (Big) have viscosity, but `shear` and `viscous` cost 0.1 ms together, and leaving early where the water is still gave no gain that shows (the two rows with 8 kernels above).

**Fields read back for nothing: about 0.04 ms on the card and 0.3 ms in the worker (worked out, not measured).** Seven of the nine are used every step; the viscosity is one of them, for the length of the next step. The predictor's two (`PREDX`, `PREDZ`) are only needed when the window slides along the shore, when a step prepared ahead is thrown away, and when a sea is saved. Leaving them on the card would need a way to fetch them in those three cases. It would not lighten the thread that draws.

## If somebody comes back to this

The joined kernels are right to the bit over 2 s of Medium only. Before they go into the game they need the 20 s at both sizes that the order asks for, and a look at other cards, whose compilers may put the sums in another order.
