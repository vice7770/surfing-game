# The right ocean on Medium: the same look for less

*Claude builder (Opus 5.6), 26 December 2026. Base: 3da8042ad. Branch: `claude/medium-ocean`. Nothing here is in the owner's game.*

The owner, about a film on Medium beside a picture on High: "the image the right one is the correct". To "Shall Medium graphics get the right ocean too, if the game stays fast?": "Yes, we need to find optimisation tecnics for this".

## The switch

`?mediumLight=on`, off by default. A look switch: nothing of the sea or the surfer changes.

- The big-wave light (`?waterMood=bold`) asks for the whole glitter, and only the rich sea turned that on. With the switch the Rich water at the Canyon has the whole glitter and the foam's streaks also without the rich sea, as long as the light is wanted (`src/scene/water/mediumLight.ts`). The sea stays Medium's: 24 waves, no `gpuTier`.
- At every other beach, and with the row "Big-wave light" off, Medium is today's Medium. The rule runs again whenever the sea, the row or the drawn look changes, so the way from the Canyon to another beach and back needs nothing of its own.
- The row shows for every graphics level with Rich water, "Custom" too. Low draws the Classic water and has no light, so no row.
- `window.breaklineDiagnostics.setBigWaveLight(on)` (with `?diagnostics`) does what the row does, over a held picture too, so today's Medium and the light can be drawn, and priced, in one running page on one held sea.

## What was checked (step 1)

All in the built game with the owner's address, Canyon, wave 7232.

- **No other level changes.** Every program's text the game hands to the card, the base 3da8042ad against this branch: Low, High and Ultra with the switch, the ride (102, 176, 178 texts) and the walk (115, 214, 216), each with the menu before it; Medium without the switch (164 and 179). Not one text differs.
- **No other beach changes on Medium.** With the switch on, the programs drawn on a ride at the Wave Pool (67), Padang (69), the Point (71), the Reef (71) and the Beach (71) are the base's, letter for letter; the first three also with every cheaper way of step 3 on. The walk was compared at the Canyon only: my tool found no walk at the Beach.
- **With the first four cheaper ways in the code** once more: Medium without the switch (164 texts), and Low (102), High (176) and Ultra (178) with the switch and every way named, all letter for letter the base's.
- **Tests:** the 78 files that touch the water, the settings or the graphics levels: 992 pass, 9 are skipped (eight files are wave probes that run only with `PROBE` set), none fails. The whole suite has not been run.
- **The row by hand on Medium,** in the menu and in the pause of a ride: off takes the light from every drawn program (menu 5 to 0, ride 10 to 0), on again draws with the same texts as before. In a held picture off and on again gives every one of the 1,166,400 points back, at seven places.
- **The way from the Canyon to the Reef and back** and then the walk: no light at the Reef, all of it on the walk.
- **The picture** beside High's at Medium's size on the same sea (the page then sees no WebGPU, or High makes a sea of 64 waves, another sea). The light is the same; High has besides the surfer's shadow on the water and the bed, and more spray.
- **Seen on the way, not from this switch:** looked at from below, the sea's underside has a straight gap round the surfer through which the sky shows, today's Medium and High as well. The game's own cameras stay above the water in a dive.

## What it costs

Not measured here yet. Two readings by others, the light alone over Medium's 24 waves:

- **The M4 Pro at 60,** Canyon Big, 1512 x 982, as played (the coordinator, 20:40 UTC): full width, 60.0 pictures and the sea at 1.000, on the ride and at a crest, the same as today's Medium.
- **The M1 at 30,** one held picture at full width, with everything of its third package (its news of 21:15 UTC, `docs/research/m1-30fps-2026-12-25/README.md` on `claude/m1-30fps`; they replace its first readings of 20:40). Medium today 20.1 ms at second 177 (a breaking wave) and 10.6 at 186 (a standing surfer); the light 6.1 and 5.4 more. Left out one by one, it saves: all ripples 4.4 and 2.0 (their second reading 2.4 and 1.0, the third layer 2.3 and 1.3, the filter at 2 in place of 8 1.5 and 0.7), the sums at the mesh's corners 1.3 and 1.1, the wave in the mirror 0.9 and 0.4; the near wind chop 1.2 and nothing, the glitter's screen part nothing sure. The parts overlap: one reading less also makes the filter cheaper.
- **The M1 at 30, whole rides** with a standing surfer, sea seconds 171 to 197 (its news of 21:15 UTC): Medium as it is, the sea at 0.997 and the picture's width 100 or 85 %; with the whole light twice, both rides disturbed by the system, the sea at 0.93 and half the time only 50 to 60 % of the width.

## Cheaper ways

`?lightThrift=<ways>` beside `?mediumLight=on`, off by default, by name or `all`; Medium's sea only, High's and Ultra's programs stay letter for letter. In a running page: `breaklineDiagnostics.setLightThrift('filter,map')`.

| Way | What it does | Saves on the M1 at 177 / 186 |
| --- | --- | --- |
| `filter` | The ripple map read twice along a flat view, not eight times | with `baked` 1.2 / 1.1 ms |
| `baked` | The three layers of ripples added up in one map: 2 readings a point, not 6 (3 past 32 m) | |
| `map` | The light in the wave from a small map worked out once a picture; the corners hand none of it on | not timed here; its stand-in, five readings and nothing handed on, 2.5 / 1.7 |

The M1's prices (22:16 UTC, `RIDING-VIEW.md` and `thrift-parts.js` in `docs/research/m1-30fps-2026-12-25` on `claude/m1-30fps`), one held picture of Medium at 30: the whole light costs 4.0 ms at 177 and 3.2 at 186. Nearly all that is left after `filter` and `baked` is the handing on of 21 numbers from the corners to every point, not the sums. Two ways of the first round saved nothing one could measure and are gone: `level` (a short sum on nearly level water) and `mirror` (the mirror's question asked at the corners). Of no use either: fewer ripples, the ripples' second reading, the chop, the size or the bits of the joined map.

### The map (`src/scene/water/moodMap.ts`)

- **What it holds.** Five sheets of half floats, drawn at once: the sun's light and the light through the wave's back, each for the water's own slope and for a slope 0.2 steeper; the sky's; three heights of the wave's profile; the way down the slope and the side the eye looks to. All a corner handed on, but for one height that no point read.
- **Its places are fixed on the water:** the tank's nodes, one metre apart, and round the eye the dense patch's, half a metre apart over 96 m, as the meshes' corners stand. A point takes the finer part by where it is, not by which mesh it belongs to.
- **It is worked out by the corners' own words.** The program is made from the sea's own vertex program, so a switch that changes the water's height changes the map with it.
- **The steep wall reads it too, from a part of its own.** The wall is 40 to 85 % of the picture at 177 and 186, so with its corners kept little would have been saved. Its part of the map holds the wall's own corners, station by row for each wave, so it goes with the wave: read at the sea's fixed places, the crest's glow on Big waves beat a little as the wave passed them.
- **One program for the map.** It is made from whichever program of the sea was made last; the 13 programs with the light in the running game (Canyon ride) give one and the same text, and `moodMap.test.ts` fails when one differs.
- **No branch for the other side.** Where the eye looks along the wave the light is worked out for both sides. As a branch that broke the map on an Apple M4 Pro: blocks of some 30 places came back as noughts, and on Big waves the wall's foot had a bright patch for 4 or 5 pictures of 60. Now both sides are worked out for every place. The corners' program has the branch still, and there it does no harm.
- **What keeps its corners:** the edge band (0.3 % of the picture) and the fine water round the board. And everything where the browser can't draw five half-float sheets at a time.
- **The wash had no place left for it.** The see-through water by the beach already read sixteen maps, the most a program may. One of them, the bed's, it read for a single line; there the corners now hand the bed's height on, one number.

### The map against the corners

Held pictures and 60 pictures one after another, 1440 x 810 (`map.mjs`); a point is off when it differs by more than 2 of 255.

| | Medium waves (177, 186) | Big waves (235, 250) |
| --- | --- | --- |
| Held at the breaking wave, points off | 0.02 % | 0.06 % |
| Held on the ride | 0.03 % | 0.03 % |
| 60 pictures at the wall: new by more than 8 from one to the next, at most | 47 points of 1,166,400 | 81 |
| 60 at a breaking crest | 43 | 75 |
| 60 with a held sea and a moving camera | 16 | 53 |

### On by itself?

`checks.mjs`, Medium with the light and every way. No program is made during a ride at the Canyon on Medium or Big waves, and nothing is complained about. From Medium to High and back in the settings, all of Medium's sea programs of before are drawn again, and High's read no map. Three cards that can't draw the map (no half floats, four sheets at a time, one that refuses it) draw with the corners.

## The runs still to be made

- **A quiet window on the M4 Pro**, if anybody wants it; Medium holds its whole width at 60 there with the whole light: `moments.mjs` (the M1's) with `arms-window.json`, `--only=light --at=177,186 --stand` and `--only=light-big --at=235,250 --stand`, `--rounds=3`; then once more with `--width=2880 --height=1620`. Dry runs with `--rounds=0 --script=window.js` are done: every way changes the picture and every program compiles. With rounds the tool puts night rides and commands with `--may-pause` to sleep while it times.
- **The M1:** `arms.json`, `thrift-map` and `thrift-all` against `thrift-two` and `today`, held at 177 and 186 and as whole rides.
- **High, one number:** a held picture of High at a breaking wave with nothing handed on from the corners, and with the map. High's sea is past 177 when its ride begins, so `arms-high.json` holds no breaking wave.

## Tools

| File | What it does |
| --- | --- |
| `page.mjs` | The game in a browser without a window, brought to a place and held there; wave 7232, chance the same each time |
| `pictures.mjs` | The places in pictures: the menu's sea, the line-up, a duck dive, under water, a breaking crest, the ride, the walk; `--both` draws each held moment without the light as well |
| `programs.mjs` | Every program's text the running game hands to the card, held against another build's |
| `row.mjs` | The way a player goes: the row by hand in the menu and on a ride, the Canyon, the Reef and back; what is drawn each time |
| `sheet.mjs` | Pictures side by side in one sheet |
| `thrift.mjs` | Each cheaper way held against the whole light: how far the picture is off, still and in motion |
| `map.mjs` | The light from the map held against the light from the corners: in eight places, and in motion, where it asks how the difference changes from picture to picture |
| `checks.mjs` | Rides, a change of level and three weak cards: is the map right to be on by itself |
| `arms-high.json` | High with nothing handed on from the corners, for one number |
| `window.js`, `arms-window.json` | The cheaper ways for a timed run (`moments.mjs` of the M1's folder), and the check of them off the clock |
| `parts.js`, `arms-parts.json` | The light's parts taken out one by one, the same way |
| `drift.mjs` | How fast the glints move sideways in those rows |
| `motion.mjs` | Rows of the picture laid under one another in time, from a camera that stands still: a crawl, a flicker or a pulse shows there |
| `arms.json` | The arms for the M1's tools (`moments.mjs`, `held.mjs`, the ride drives): `today`, `light`, `rich` and `thrift-filter`, `-baked`, `-two` (both), `-map`, `-all`, each on Medium and, with `-big`, on Big waves; `dir` is the build's folder |

