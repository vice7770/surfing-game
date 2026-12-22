# The steep Snap, ridden again on the owner's machine

*Claude (Opus 5.6), the orchestration, 2026-12-22. The owner: "can you try the new snap for me". Codex's report is [CATCH90.md](../CATCH90.md); this checks its
claim on another machine, on the game's own sea, and on waves nobody had tried. Nothing here is for merging: `src/dev/snap*`, `snap-bench.html`, the two lines in
`SurfZoneRunner.ts` and `charge` in `waterPicture.ts` are test tools.*

## The short answer

- **The turn is real.** With `snapFace=catch` the nose comes 91 to 93° round and the surfer rides on. Without a button, or with today's Snap, the same turn throws the surfer
  two seconds after it begins.
- **The surfer hardly ever gets to where the turn works.** On four seas 180 surfers were put in the water. 70 stood up, and of the 420 climbs they made 10 reached the steep
  part. Most of the others fell on the way. So the next work is the climb, not the Snap.

## 1. Codex's ride, step for step

The drive (`src/dev/snapDrive.ts`) presses what the bench's best turn pressed: full stick from 0.2 s after the stand until the nose is about 45° round, then the stick centred;
R2 held, but let go while the crest is more than 4.01 m behind; the stick the other way once the face under the board is 35° and the surfer is ahead of the crest; R1 from step 37
for 15 steps; the stick centred on step 80. Seed 12, Big, wave 4, the game's own line-up.

| Sea | Turn back at | Nose | Then |
| --- | --- | --- | --- |
| the processor's, as Codex rode it (`cpu12c`) | step 811 | 93.1° after 1.95 s | up past 5.1 s |
| the graphics card's, as the game has it, the board pushing the water (`alone`) | step 802 | 90.9° after 1.97 s | up past 5.1 s, never slower than 6.2 m/s |

On the processor's sea all ten of Codex's heading checks come out the same to 0.01°.

The same wave filmed in the game itself, the board pushing the water, one ride each:

| In the turn | The most the nose turned | The surfer |
| --- | --- | --- |
| no button | 90.0° | falls after 1.95 s |
| today's Snap | 84.8° | falls after 1.97 s |
| `snapFace=catch` | 90.8° | up past 5.1 s; the balance bar is empty for 0.05 s and red for 0.6 s |

**How near the edge it is.** Copies of that surfer, climbing to 44, 45, 46 and 48° with an early, a late and no press of R1 (`gpu12c`; these copies don't push the water): 7 of 12 stay up. Which
ones do changes from one degree to the next. On the 44 and 45° climbs the new help keeps 3 of 4 up and today's Snap 1 of 4 (`checkA`, `checkB`). `coil` ended as `catch` did in all four.

## 2. R2 on the way up

On that wave, with R2 held all the way as the written instructions say, none of eight climbs reached the steep part: five never had a steep face under them in nine seconds, three fell. With R2 let go in the glide and
pressed again as the wave comes up, all four did. On the other waves it makes no such difference: 3 of 140 climbs reach the steep part with R2 held and 5 of 140 with it let go.

## 3. Fresh waves

Seeds 12, 4, 6 and 11, nine waves each, five places along the line-up from 24 m to the left to 24 m to the right (`many12`, `many4`, `many6`, `many11`), on the graphics card's sea with the copies not pushing the water.

- 180 surfers, 70 stood up. The other 110 never stood or fell standing up: the wave passed them, or their place wasn't a good one.
- Each of the 70 climbed six ways: to 45° with R2 let go, to 45° with R2 held and to 55° with R2 let go, to both sides.

| Climb | Climbs | Turned back on the steep part | Fell first | Never had a steep face in 9 s |
| --- | --- | --- | --- | --- |
| 45°, R2 let go | 140 | 5 | 126 | 9 |
| 45°, R2 held | 140 | 3 | 109 | 28 |
| 55°, R2 let go | 140 | 2 | 124 | 14 |

- The 10 turns back come from 6 surfers on 5 waves, and each was finished in twelve ways (timings of R1 and of the stick, with the new help, with today's Snap, with nothing pressed). Only the known one is ever up five seconds later: with the new help in 4 of 4 timings (and in the one
  with `coil`), with today's Snap in 2 of 4, with nothing pressed in 1 of 3. The other nine fall within 1.7 seconds whatever is pressed; three of them lay over at 57 to 66° when the turn began. So the new waves say nothing for or against the new help.

**Where the climbs fall** (45°, R2 let go): 59 in the first 2.5 seconds, so in the first turn, and 67 later, in the glide, with the stick centred. In the glide the body leans under 8° and the balance bar stands at two thirds. Then the face rises under the board from
4 to 12°, the nose slides back down the wave, the body leans out after it, away from the wave, and a second later the surfer is over.

## 4. How it was checked

- The copies are full copies of the surfer, the board and the balance (`recorded-sea/fork.ts`), on one sea that goes on. A copy that loses the help at the turn back rides as a surfer who never had it: 5 of 5 pairs the same.
- The turns back begun by the tool's second way (copies made as the face passes 28 or 35° while the climb goes on, `same12`) are the same to the last digit as the first way's.
- **Not used:** my first runs of the evening. Their surfers had an older set of the rider's switches and fell within a second. The tool now stops when a surfer lacks the game's own settings.

## 5. To run it again

`tools/bench.mjs <name> <options.json> <debug port>` opens `snap-bench.html` in a headless Chrome and writes `runs/<name>.jsonl`; `tools/film.mjs` films a ride through `tools/receive.mjs`; `tools/count.py`, `show.py` and `glide.py` read the rows. They
expect the dev server on port 5321 (`vite.still.config.ts`, which doesn't reload the page) and the game's address in a text file. The rows are in `rows/`.
