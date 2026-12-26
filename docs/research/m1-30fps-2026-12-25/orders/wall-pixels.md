# Order: the steep wall's pixels at the sea's own cheap price

From the M1 coordinator, 26 December 2026. Read `../RIDING-VIEW.md` first. Effort: high (open causes, exact pictures). Branch `claude/wall-pixels` from `claude/m1-next`, a worktree of its own (sparse, node_modules cloned with `cp -c`).

**The question.** In the riding view the steep wall (`canyonFace=steep`, `SteepStripMesh.ts`, `steepGlsl.ts`) costs this M1 8 to 9 ms a picture in its pixels alone, at Medium, 1440 x 810. A picture there may cost about 20 ms in all; it costs 18 to 33. How far down can the wall go with the same picture?

**Where to look, in this order. Measure each by itself, keep what pays.**
1. **Sort the wall as the sea is sorted.** `CalmTiles` gives the deep water four programs (whole, calm, under, foamy) by what lies on a tile; the wall has the whole one everywhere. Cut the strip into pieces along the shore (its stations) and, if it pays, across (behind the crest, face, foot), ask `CalmBlocks.on` for the water's own place under each piece (`waterXZ`: the water's own place, not the drawn one), and give each piece the program that fits. The strip's groups hold one wave each today (`Part.waves`), and `fit`, `draw`, `tryOn`, `isSolid` read them.
2. **What the wall works out and throws away.** Where `vSteepWeight` is 1 the slope read from the sea's table is not used. Which other reads end in nothing on the wall, or in the calm program on it?
3. **The early ends.** `steepOther` asks three waves' lanes for every pixel; it can only be true where two waves' strips reach over each other. Say so by a uniform or a program from the lanes' own reaches (`SteepStripMesh.reach`). About 1.2 to 1.7 ms.
4. **The see-through wall** (waves in thinner water) is drawn from its back to its foot with all the water behind it. A picture of its depth first, then only the nearest layer, would leave the hidden ones out. Hold the picture against today's.
5. **Triangles.** Three of four left out save 1.1 to 1.7 ms. Only where nobody can tell: by the size of a cell on the picture, as `THIN` does it for the calm sea. The other computer tried a slimmer far copy and took it out again because the crest moved by about 3 pixels; so not at the crest.

**What must hold.** The same picture: every held picture against today's, pixel by pixel, at High, Medium and Low, on the ride near the wall, 50 m off, from behind, under water, Big and Medium. Say how many pixels differ and by how much; 1 and 3 have to be exact but for rounding. Off without its own switch as long as a pixel differs that one can see; no switch for what is exact. The steep wall's shape, lanes and physics stay as they are: they belong to the other computer (`claude/next-wall-savings`), and so does every line of `steepMap.ts`.

**Evidence.** `moments.mjs --stand --at=177,182,186,190` before and after, on a quiet machine, and the touched tests, types clean. New programs must be made ready (`shownLater`, `tryOn`), or a new player's game stands still at the first wave.

**The machine.** Heavy commands only through `quiet.mjs`; no browser before the coordinator's word; one commit for each thing that pays, with the trailer `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`; no push.
