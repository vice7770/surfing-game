# Order: two small cuts in the riding view, each with the same picture

From the M1 coordinator, 26 December 2026. Read `../RIDING-VIEW.md` first. Effort: medium (both changes are specified and tried in the running game; you make them clean, exact and tested). Branch `claude/two-small-cuts` from `claude/m1-next`, a worktree of its own (`../two-small-cuts`), one commit for each cut.

## 1. Which of the wall's water stands here? A quicker search

`steepOwnOf` (`src/scene/water/steepGlsl.ts`, `steepOwnPars`) finds the sea's own place of the water that is drawn at a place: ten halvings, each a whole `steepPlace` (two `pow`, `sqrt`, `sin`, `cos`). Every corner of every foam piece asks it twice, the foam's motion asks it for every piece, the surfer's parts under water ask it up to dozens of times for each corner. Without the question the pieces alone are 4.8 ms (standing) and 4.3 ms (fallen) cheaper of about 27 and 31.

**The cure, tried on paper and in the running game:** the shape has three parts whose ends are known without a search (behind the crest to `d`; the face to `d + T(1)^g L^(1-g)`; ahead of the foot). Behind and ahead it is a cubic: three Newton steps. On the face: a first guess mixed by `g` from the two shapes that can be solved without a search, then three Newton steps with the shape's own slope, kept between two ends (`QUICK` has four; three are enough on the real walls). The text is `QUICK` in `../quick-wall.js`; the paper is in `../wall-search/` (`node real.mjs`). On the walls of one ride, 80,000 to 100,000 places at each of four moments, the place is at most 0.12 mm off with three steps and at most 7.6 mm off today.

**What must hold:** at least as near the true place as today's ten halvings on the real walls of a ride (`../wall-search/lanes.json`: middle, 99 %, 99.9 %, most, in mm, of the place and of the height), for every share, length and height the sea can make (also `g` near 0 and 1, a face one lane long, `d` 0, no wall). The processor's own `SteepStack.own` stays as it is: the ride reads it. The existing tests that hold the card's text against the processor's stay, with a limit in mm. No program gets a loop with a changing end.

## 2. The surfer under water from the simple body

`SeeThroughLayer` (`src/scene/water/seeThrough.ts`) draws the surfer's parts under water once more, bent by the water, half as sharp as the picture. It draws all 50,778 corners: body, 18,408 corners of single hairs, clothes. Each corner under a wall follows its line of sight. A fallen surfer costs 2.2 to 5.9 ms that way.

**The cure:** in this layer only, the surfer is drawn as the game draws a far one: `LOD1` (1,916 corners) and the hair's cut, without the single hairs and the kit (`SkinnedSurfer.update`'s `far`). In the picture itself nothing changes. Tried: 4 of 1,166,400 points differ by one step of brightness (fallen), 177 points while riding.

**What must hold:** the visibility is put back before the picture, also when drawing throws. A surfer without a `LOD1` is drawn as today. The primitive surfer too. The clothes' colours are those of the outfit (`LOD1` has its own way to them: look at a vest, a jacket and shorts). **Pictures side by side where one would see it most:** paddling out in clear water, a duck dive, a fall close to the camera, each of the four surfers once; where the head is under water, the hair has to be there.

## For both

New programs are made ready before play (`claude/ready-programs` does it for all; here: no program more than today). Tests: `steepGlsl`'s, `foamLive`'s, `seeThrough`'s and the ones you touch, types clean, `npm run build`. **The machine:** heavy commands only through `quiet.mjs` (its head says how), rides and tests of others run beside you with `nice -n 20`; no browser before my word. Commits with the trailer `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`; no push, no merge.
