# The white behind a wave stays where the wave left it (`?foamWake=lies`)

*The builder "foam lies" (Claude Opus 5.6), begun 29 December 2026 on `claude/foam-lies`, from d7fcd5610. A draft: the bench is measured, the running game and the film are not. Off by default.*

## Answers

- **The fault:** the net of white foam behind a broken wave jumps by metres from picture to picture. `FoamUnder.write` lays it anew in each picture along the crest's direction and pace of that moment, and both tremble.
- **The repair:** each node of the grid keeps what the crest's passing left on it and opens by its own clock, with the same laws as before (`src/scene/foamLive/foamLies.ts`).
- **On the bench it no longer blinks:** 0.00 nodes a step on a Big and on a Medium sea; before, 22.98 and 13.33.
- **Switched off, nothing changes:** 982,753,156 numbers compared on each of the two seas, none differs. The Wave Pool's tube keeps its own law.
- **Not known yet:** what it costs on mains power, what the running game shows, and how it looks to a player.

## The bench

Two recorded seas of 20 s (Big, seed 3; Medium, seed 2), played again through the game's own classes without a page. White runs from 0 to 1. A node *blinks* when it goes up and back, or down and back, by more than 0.25 from one step to the next; a sudden rise or fall is more than 0.25 in one step. 1,198 steps, one step a picture.

| Sea | Law | Blinking nodes a step | Steps with more than ten | Sudden rises / falls a step | White over half, nodes |
| --- | --- | --- | --- | --- | --- |
| Big | today | 22.98 | 1,031 | 45.52 / 60.49 | 8,978 |
| Big | today, direction and pace smoothed | 3.12 | 119 | 11.88 / 9.07 | 9,050 |
| Big | the coordinator's trial | 0.20 | 0 | 3.95 / 1.99 | 9,071 |
| Big | `foamWake=lies` | 0.00 | 0 | 3.79 / 0.01 | 9,145 |
| Medium | today | 13.33 | 295 | 27.07 / 30.98 | 6,022 |
| Medium | today, direction and pace smoothed | 5.37 | 178 | 16.69 / 14.39 | 6,054 |
| Medium | the coordinator's trial | 0.17 | 0 | 1.90 / 1.09 | 6,010 |
| Medium | `foamWake=lies` | 0.00 | 0 | 0.92 / 0.00 | 5,983 |

The rows of `foamWake=lies` are read at aaa5cc79e.

The same seas with a second counter (`bench/table.ts`), which leaves out the first second and also reads the air (how fresh the foam looks):

| Sea | Steps a picture | Blinking white, today / lies | Blinking air, today / lies | White over half, today / lies | Air, sum, today / lies |
| --- | --- | --- | --- | --- | --- |
| Big | 1 | 22.98 / 0.00 | 11.04 / 0.00 | 9,006 / 9,176 | 3,209 / 3,356 |
| Big | 2 | 32.95 / 0.00 | 23.42 / 0.00 | 8,997 / 9,170 | 3,204 / 3,337 |
| Medium | 1 | 13.87 / 0.00 | 2.58 / 0.00 | 5,969 / 5,928 | 1,467 / 1,498 |
| Medium | 2 | 24.71 / 0.00 | 4.24 / 0.00 | 5,965 / 5,927 | 1,467 / 1,489 |

Averaged over the time, the white differs from today's by 2.6 % on Big and 3.0 % on Medium.

**Cost, to be read again.** `write` took 1.11 ms a picture today and 1.22 with the switch on Big (95 %: 1.37 and 1.46), 0.86 and 0.93 on Medium (1.08 and 1.19). The Mac ran on battery, so these do not count.

## How it works

- While a node lies under the front it takes the front's numbers. When the crest has passed, they hold, and the node opens by its own clock.
- Foam that reaches a node covers it in 0.25 s, however far the front has swung. A front that ran over a node edge first goes on until all of it is covered, also when it jumps ahead. One that began there leaves a soft end.
- Another wave's front takes a node over only where it brings more white than still lies there.
- The records are forgotten when the sea's time goes back, on another sea, and when the grid changes otherwise than by whole nodes. When it slides by whole nodes they stay on their own metre of water. After a gap between two pictures nothing is forgotten: what the crests ran over meanwhile is laid as well.

## What failed on the way

- Smoothing direction and pace: 3.12 and 5.37 nodes still blink.
- Means over two crests in one node made rises and falls of their own.
- A limit of 0.25 s without going on after the crest left grey speckles where a nearly standing front suddenly ran 6 to 8 m ahead. aaa5cc79e repairs most of them.

## Differences from today that are still there

- **Single grey nodes** in the white on Big at steps 600 and 620, near x -60 to -40 m, z -31 to -24 m, and a small grey patch at its left end at step 620. They stand still. Whether a player sees them is not checked.
- **A thin white line at the shore** (z about 488 m, Big, step 600), where today shows only pieces of it. The cause is not found.

## Not checked

- The running game, on any setting; the film; the cost on mains power.
- Uneven pictures (1, 3, 2, 1, 5 and 12 steps) and 24 steps a picture left no holes at 9c99fb2d1. They were not run again at aaa5cc79e.
- The tests around it (7 files, 57 tests) passed at 9c99fb2d1. At aaa5cc79e only `foamLies` and `foamUnder` ran again (16 passed), and the types are clean.

## The bench tools

`bench/table.ts` counts, `bench/why.ts` names the cause of each sudden change, `bench/same.ts` compares the switch off with the code before (it wants `before.ts`: `foamUnder.ts` as it stood at d7fcd5610). In each, `@G@` stands for the checkout; put its path there and bundle with `rolldown --format esm --platform node`. `REC` names the recording. The recordings are not in the repository.

## Where to go on

1. On mains power: the cost, the uneven pictures and the tests around it, once more.
2. The running game before and after, one page at a time: Big and Medium on High, and Medium graphics. Blinking nodes a write, all and within 45 m, and blinking pictures.
3. The film, about 8 s, "Today" on the left and "Repaired" on the right, from the running game and not with `?inpage`.
4. Then `foamWake=lies` after `glintEdge=soft` in the list of `index.html`.
