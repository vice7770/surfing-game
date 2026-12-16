# Order: the foam layer must not change between two steps

*The coordinator (Claude Opus 5.5), 2026-12-16. From `claude/next-build` 376a5dcdf (the owner's build, the straight and held wave, the new balance; every new switch off).*

**Effort: high.** Two causes are named, neither is mended, and the second has several possible sources.

## The owner's question

He wants the surfer to hold his balance with Compress held, and to turn faster. Many of his falls come in the first two seconds. This order is about the part of them that the water makes.

## What is known

Broken water carries a layer of foam that moves with the wave (`SpillingRoller`'s lens). It is drawn and felt from one table (`writeTable`, `thicknessAt`, `alongCrest`), and `PhysicalSurfWater.applyLens` mixes its speed into the water.

**On the ten recorded Big seas, with the new balance (`B0ta`), 672 rides: 165 fall before 2 s, and 60 of them fall within 0.67 s of a moment when the water's speed under the board changes by 0.8 m/s or more in one step (1/60 s).**

| Sea, wave | Falls before 2 s | After such a jump |
| --- | --- | --- |
| 2, wave 11 | 12 | 12 |
| 3, wave 10 | 10 | 10 |
| 5, waves 4, 5, 6 | 36 | 24 |
| 8, wave 4 | 5 | 5 |
| 10, wave 1 | 9 | 9 |

The surfer track read two causes (`claude/recorded-sea`, `docs/research/stability/recorded-sea/SEARCH.md`, section 20):

1. **The thin end.** The share of the foam's speed at the top of the layer does not depend on how thick the layer is. Where it is 6 mm thick it still counts 58 %; one step later the layer is gone. On sea 3, wave 10, the reading goes from 11.6 to 8.1 m/s in one step.
2. **The layer changes shape between two steps.** On sea 5, wave 4, it goes from 6 to 25 cm thick under the board in one step. There the hull feels it too, and the board stops planing.

A second way of hearing the speed (the mean over the hull's wet points) was tried for the balance. It missed its lines and helps nobody on sea 5. So the mend belongs here, in the layer.

## What to build

**One switch, off by default, named for what it does** (`?foamLayer=steady` or better). Off, every number of the game is the same as before.

**Part A, the thin end.** The layer's pull on the board and on the rider's reading must go to nothing as the layer gets thin. Ground the thickness at which it counts in full: the board's draft, the shear layer's height, or a source in the water-physics notes (`docs/research/water-physics/`, round 3's roller notes).

**Part B, the change between two steps.** First find where the steps come from, with counts for each source: a lens changing seats, a run dropped for being shorter than `gap`, `alongCrest`'s smoothing, the ramp and `joinedAt`, a lens going from active to shedding, a lens born at full length, the clip at half the depth. Then mend them at the source, with the smallest change that keeps the layer's thickness, ends and speed continuous in time at a pace the water could have.

## Rules

- **One water.** What is drawn stays what is felt: the same table for both, on the processor and on the card.
- **No push that isn't the water's.** Don't add foam or speed to help the rider.
- The owner's foam look stays: `foamBody=band`, `foamAlbedo=on`.
- Work in this worktree and on `claude/foam-steps` only. Read the surfer track's and the orchestration's scratch folders, never write there.
- At most three game programs of yours at a time, each started through the slot script in the dispatch.
- Comments in the code: plain words, no names of people, no local paths.

## Pass lines (write your own expectation beside each before you ride)

On the surfer track's ten recorded Big seas, the same rides with the switch off and on:

1. **Jumps:** one-step changes of 0.8 m/s or more in the rider's reading, from 1.4 to at most 0.2 in 1,000 steps.
2. **The layer under the board:** one-step changes of its thickness of 3 cm or more, at most a tenth of today's.
3. **Falls before 2 s** with `B0ta` on the seven waves above: at least 15 fewer than 72. On all other waves together: no more than 3 more. The same table for today's balance (`zero`), told and not judged.
4. **Rides that never meet the foam** are the same in every number.
5. **Switched off:** the type check is clean, the tests of the files you touch pass, and the quick stability run's rows equal the baseline's.
6. **The look:** the same wave filmed or in stills with the switch off and on, beside each other: the foam is not thinner, later or shorter to the eye, and it does not flicker more.
7. **Cost:** at most 0.1 ms a step.

Then Medium and Practice (two seas each), told and not judged.

**Two honest tries for each part.** If a line still fails, stop and report what you found.

## Hand back

The commit, a README beside this order (what the sources were, with counts; what changed; every line with its number; what you did not check), and any doc this makes wrong. Commit and push after each part. Ask nothing of the owner: questions come to the coordinator.
