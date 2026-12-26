# Savings for every level: `claude/savings-every-level`
Base 76be2a811: the owner's build a553098f2 with the steep wall's newest head joined (1e177dd29; it took the quarter of the triangles for far walls out again).
Nine savings that are meant to show nothing, then two commits that change the picture, last and on their own: the branch can be taken up to f819e9dc1 without them.
Left out: our own steep wall (232eefb23, 168185bf1, 1d807a4ec), `steadyMedium`, the beach walk, the measuring tools.

| Commit | What it does |
|---|---|
| 75e94a703 | the light on the seabed is left out where all water in the light's window is too deep to show a bed |
| d3e5b2fe7 | the walk's deep water, and the wall in it, is drawn solid and first, as on the ride |
| 55895145e | the address is taken apart once (the processor's work) |
| 2941abbd1, 7451f471d | deep water in tiles: calm, somebody under it, or foam and nothing else has a shorter program; tiles out of view are not drawn |
| 08a2e46f4 | the edge band from the first part in view to the last |
| 0dd47e71b | the light on the live foam only where foam lies |
| 6bbc5b134 | the curls' corners far out of the picture are dropped early |
| f819e9dc1 | the coarse water by the beach only where the camera sees it |
| 3df3fce01 **shows** | the far sea from above only, once instead of twice (51,674 triangles) |
| 86ec8f8e2 **shows** | the coarse water reaches one pixel's size further under the fine patch |

## Held picture, by the clock (M1)
One build, one held moment, each commit's work put back in the running page and taken out again; middle of 4 rounds of 6 pictures. The owner's address. One run each; at High a run before it, thrown away for a busy processor, said the same (saving 20 ms).

| | everything put back | the nine put back | branch | points changed by the nine (over 2, over 8 steps of 255; most) |
|---|---|---|---|---|
| Medium, ride, sea second 145 (processor busy: only the differences count) | 13.3 ms | 13.2 | 9.2 | 9 (0, 0; 1), to the beach 324 (0, 0; 2), of 1.17 million |
| Medium, walk, 137 | 14.4 | 14.5 | 12.3 | 27 (0, 0; 2), other way 314 (19, 3; 46); that view differs from itself by 152 (7, 1; 34) |
| High, ride, 265, calm water | 47.4 | 45.1 | 30.3 | 33 (4, 4; 31), to the beach 76 (22, 6; 23), of 3.57 million |
| Medium with `canyonFace=steep&steepPace=half`, 189 | not timed | | | 21 (4, 1; 30), to the beach 41 (0, 0; 2) |

The seabed, the coarse rows, the band, the curls and the foam change 0 points at High and with the wall (put back one by one); the tiles leave single points. Their cause is not
two programs rounding a corner's place differently: with `invariant gl_Position` in all the water's programs the points stay, and 174,000 others move a little. Toward the beach
(High, 265) 64 of 71 stay when every tile is drawn by the whole program itself: only the order of the triangles differs, so I take them for places on far crests where two waves are as deep to
the card. Out to sea the two over 8 steps come with the whole program's early ends (`discard`): the one I looked at is a dark point in the whole program, water like its neighbours in the tiles.
Ten pictures in a row at High (265, the sea moving, both ways on the same sea): points alone in time by over 16 steps 628,889 with tiles, 628,905 without; over 40: 135,548 both.
The two dash commits save nothing I can measure: -0.3 to 0.2 ms at Medium, -1.3 and 2.3 at High in the same run.

## The two rows of dashes (before above, after below)
![Under the horizon](under-the-horizon.png) **Right under the horizon:** the far sea's under side; three draws a see-through mesh with two sides twice, the under side first. A faint trace stays. This crop is from an earlier build with the same change made by hand: in the moments held here the dark ones were hardly there.

![In front](in-front.png) **75 to 90 m in front:** 171 dark points before, 1 after (Medium, 145). The coarse water gave way half a metre inside the patch's rim, less than a pixel covers out there, and the bed showed through.
An earlier trial seemed to rule this out, but the rim is set anew before every draw: its pictures were the same byte for byte.

## Checks, and what was not checked
Types clean. 210 test files of `src/scene` and `src/dev`: all pass, but for the five kiosk tests of `BeachRun3.test.ts`, which this branch does not touch: on the full machine some ran past their own 60 s limit, others each time; each passed once in two runs.
No page error or warning while the game ran up to each held picture. No program that does not run.
Not checked: the M4; second 201 and 212; broken water at full size with the clock on; the wall's price; long rides; the base's own build beside this one (the address commit is therefore not in the prices); diving under and coming up in motion (the switch from one side to two has a test, no picture); other spots.
