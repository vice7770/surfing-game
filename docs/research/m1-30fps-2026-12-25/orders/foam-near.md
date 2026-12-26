# Order: the live foam at 30 pictures a second, cheaper on Medium

From the M1 coordinator, 26 December 2026, second version, 14:00 UTC. Read `../RIDING-VIEW.md` first. Effort: high (open causes; the look has to stay). Branch `claude/foam-near` from `claude/m1-next`, a worktree of its own.

**Why.** At 30 pictures a second there are 33.3 ms for everything the card does. In the riding view, Medium, 1440 x 810, a picture costs 18 to 33 ms, two steps of the sea 8 ms, **and the live foam's own motion about 8 ms**: it takes two steps of 1/60 s for each picture. Together 34 to 49 ms. Low has no live foam and holds 30 with a standing surfer (sea 0.98).

**One step of the foam (`FoamMotion.step`), quiet card, ms** (`foam-step.js`, `results/riding-view/order-and-foam-step.txt`):

| | 177 | 182 | 186 |
|---|---|---|---|
| with new water (the first step of a picture) | 4.7 | 4.5 | 3.2 |
| with the same water (the second) | 3.5 | 3.3 | 2.2 |
| the pass `motion` (74,000 to 123,000 places) | 2.2 | 1.7 | 1.0 |
| `water` (401 x 511) | 0.7 | 0.9 | 0.9 |
| `face` (256 x 256) | 0.9 | 0.6 | 0.9 |
| `count` | 0.6 | 0.8 | 0.5 |
| `pile`, `smooth`, `push`, `map` | 0.4, 0.3, 0.4, 0.2 | 0.3, 0.4, 0.5, 0.1 | 0.3, 0.4, 0.4, 0.3 |

The pieces' drawing costs 2 to 9 ms more, the light on the pile (256 x 256, once a picture) 0.3 to 1.4.

**What to find out and build, in this order. Each by itself; keep what pays.**

1. **The same numbers for less.** How many of the filled places hold a living piece? Does the empty rest end early? `water` and `face` are written for the whole grid at each new water: which cells does the foam read? Can `water` and `face` be one pass? Which reads in `motion` end in nothing for most pieces?
2. **One step for a picture at 30** (`?foamPace=picture`, off without it): one step of 1/30 s in place of two of 1/60 s, only under the limit of 30. The births, the ages, the drag and the pile's push have to come out alike: compare the mass, the pile's height and depth, the speeds on top and at the bottom, the number of living pieces and their ages over three waves. The measure for "alike" is two runs of today's foam with another start of the random numbers. If the push gets unsteady with the long step, two half pushes in one pass are allowed.
3. **The pieces' drawing:** is it corners, pixels, or layers one behind the other (`earlyDepth.ts`)? How many pieces are smaller than a pixel, hidden, or off the picture? What is exact needs no switch. After that a limit for Medium by a switch: fewer pieces, each a little larger, where nobody can count them (far away first).
4. **The other computer's `?foamPile=two`** (`claude/foam-pile`): only its price on this Mac. It waits for the owner's look; change nothing in it.

**What must hold.** The foam is a picture: nothing the surfer feels reads it. Its look belongs to the owner and to the other computer's foam builder (branches `claude/foam-pile`, `claude/foam-old-front`; look at both before you start, and keep clear of their lines). Nothing visible changes without its own switch. For the owner's eye each switch needs a film or pictures side by side of the same moments: riding beside the white, 30 m off, from behind.

**Evidence.** `moments.mjs --stand --timed --script=foam-step.js --at=177,182,186` before and after, and the touched tests; types clean. New programs are made ready before play.

**The machine.** Heavy commands only through `quiet.mjs`; no browser before the coordinator's word; one commit for each thing that pays, with the trailer `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`; no push.
