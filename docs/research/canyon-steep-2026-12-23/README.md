# The steep face beside the white: how it was built

2026-12-23. The design is `STEEP.md` (branch `claude/canyon-reef`, `docs/research/canyon-reef-2026-12-23/`). This page says what the build changed in it, why, and what was measured. The game's switch is `?canyonFace=steep`: it needs `?canyonLine=reef`, is off by default and stays off online.

- Step 1, the map and what follows the wave: `src/wave/steepMap.ts`, `src/wave/SteepFaceTracker.ts`.
- Step 2, the drawn strip: `src/scene/water/steepGlsl.ts`, `src/scene/SteepStripMesh.ts`.
- Step 3b, the wall in the ride's own sea: `src/physics/PhysicalSurfWater.ts` (`steep`), being built.
- Step 3a, the wall as a board feels it, without the sea: `src/physics/SteepPatch.ts`; and one Big and one Medium wave recorded from the game's sea to try it on: `src/dev/steepWave.ts`, `waves/`.
- The probes are in `probe/`: `record.ts` writes a sea (nothing drawn), `table.ts`, `still.ts` and `mesh.ts` read it, `gpu.ts` compares the shader with the map on the graphics card, also where two waves' strips lie over each other (by hand: no test runs it). `wave.ts` records one wave, `felt.ts` measures how the wall feels on it, `given.ts` what the wall gives a surfer by changing, `insea.ts` the wall in the ride's water in the running sea.

Not built: foam and lip made for it, the surfer.

## What differs from the design

| The design | The build | Why, with the numbers |
| --- | --- | --- |
| "High for its water" is read under the crest | It is read in the shallower of two places: under the crest and 4 m further in | The white is held until it is 6 m (Medium) or 10 m (Big) over the reef's edge. Just ahead of it the crest is then still over deep water while its face stands on the reef, so the strip was too narrow: the steepest part 4 m ahead of the white was 54 degrees, now 65 (design 65; Medium, seed 1) |
| A lane's share moves at a limited pace | It follows as a weight on a damped spring, never faster than 0.9 a second | At a limited pace alone the share started and stopped in one step, which shook the face's foot by 3 m/s² |
| The own face's length is smoothed | It also grows no faster than 1.5 m/s and shrinks no faster than 4 m/s; the foot's level is read only within that length | On Big the foot jumped from one dip to the next: the length went from 5.6 to 14.8 m in 1.5 s, and the foot shook by 3.5 m/s². Now 1.9 (design's limit for Big: 3.5) |
| The follower may slow down to a stop | Never under 3 m/s | A white that starts in patches held it at x 58 while the wave ran on |
| No rule at the reef's own end | The shape comes in over the first 12 m of the reef | Without it the shape began at once where the reef does |
| A lost wave stops | It comes to rest over 0.4 s | It stopped in one step |
| The top is 80 degrees on every face | 65 degrees up to 1.2 m of height, 80 from 1.8 m, a straight line between (`canyonFaceTop=65,80`) | Medium's foot was too tight for a board: radius 0.9 m at the white, now 1.9 m (seed 1). Asked for by the coordinator; the table is in `STEEP.md` |
| The face ends at the first low place ahead of the crest | It runs down over a small wave that stands there, and the sea's own height joins it over 7 m of water ahead of the foot | On Big 1 at 59 to 60 s the face ended on such a wave and showed a second small wall at its foot |
| The lane's height comes in over the first 16 % of the face | It comes in over the 3 m behind the crest | On the face its water stands so close together that the height the sea still won there was a crease 4 cm high along the wall's top (Medium 1 at 32.5 s) |
| 18 lanes, the outer two on each side always 0 | 23 lanes, the outer three: 18 m behind the white to 26 m ahead | The strip's end is drawn from three lanes. With two, its last places still moved the water, and the seabed showed through a gap of about 9 mm. The three lanes more are for the longer front end |
| No limit along the shore | The share changes by at most 0.3 from one lane to the next | On Big 1 at 50 s the wall ended in a corner: 0.79 in one lane, 0 in the next |
| The shape is gone 14 m ahead of the white | Gone 20.5 m ahead, its square root in a straight line (`steepReach`) | So that the foot of the wall comes back to the sea's own foot by about the same step for each metre along the shore |
| The shape is whole up to 2 m ahead of the white | Whole up to 4.3 m (`STEEP_WHOLE_AHEAD`), and the floor's climb is read there and 3 m further on, the steeper of the two (`CLIMB.early`): the wall starts 15 to 18 m ahead of the white, before 12 to 18 | Asked for by the coordinator: a surfer who goes up, turns at the top and stays ahead of the white needs 65 degrees 5 to 6 m ahead of it on Big. See "How far along the wave" below. So the wall is now steeper than the design's table on the recorded sea: at 4 m ahead by 7 degrees on Big (Medium 1 less), at 8 m by 13 on both |
| The wall ends where the reef does | From its front end in, the foot draws back by at most 0.75 m for each metre along the shore (`FOOT_ALONG`), and the floor's share is a mean over 3 lanes to each side | The floor's climb ends within 4 m along the shore. With it the foot came back by 1.3 m a metre and more (99 of 100 places on Big 1; 3.3 m at most): a bright crease turned across the water (Big 1 at 62.8 s, where the reef ends). Now 0.65, 0.72 at most. Price: the white is whole for 12.3 s in place of 13.1 |
| The own face runs from the crest to the foot as a power of the way | As a quotient that is even at both ends (`along` in `steepMap.ts`); within 1 degree of the old one everywhere | Where half the height lies near the crest, the power made a crest whose slope turned by 5.5 degrees within 8 mm. Now 1.6 |
| One mark for "high for its water" | Two. The shape comes at 0.65 to 0.9 of the depth, as in the design. Once it has stood whole beside the white it stays, as low a wall as the wave is, down to 0.5, and is gone at 0.4 of the depth: the height a wave comes to rest at behind its break (Dally, Dean and Dalrymple 1985). Then the wave lets go of it for good, over 1.5 s | Asked for by the coordinator: a wave that breaks over a reef goes on breaking in the same water. On Big 1 the share fell from 0.98 to 0.30 between 57 and 58.3 s, where the wave is only 1.25 m high, and came back a second later |
| A wave is followed from its first white | From its first white, but it begins again where white appears more than 12 m ahead of that, as long as nothing of a wall stood on it and only where a wave may begin (x 40 and more) | Since the straight map's white frays out behind the surfer's start (`claude/canyon-straight`), a patch at x 129 can be white three seconds before the white itself starts at x 60. The follower chased it for 8 s: on Big 1 the wave after the main one had its whole wall for 4.9 s; now 12.1. One wave that had no wall gets one by this: on Big 3 the late one, first white at 66.9 s at x 143, whole from x 43 at 76.5 s. Its follower had trailed in the same way |
| A white that stops keeps its face | Once a white has run with the shape and then stands still, no shape stands up again | By the shore shapes of about half the share stood up again behind the white's end (Big 1 at 72 s, Big 3 at 70 s) |
| White belongs to the wave whose crest it is on | The same, but the nearest crest gets it, of the waves that have a lane there; crests within 3 m are one crest, and the oldest wave on it whose wall has stood and hasn't let go gets it, or without such a one the oldest, for up to five can follow one. (A wave left over at the reef's edge that never stood lay on a real wall's crest from 16 s, took its white as the oldest at 22 s, and the wall was gone at 23.9 s: Big 2, 64 wave parts. Now it stands 8.2 s over 0.9, as before the rule on crests running up from behind.) A crest's line carried on past its wave's lanes is asked only where no lane takes the white | A finished wave, its end 56 m further along, took the white at a younger wave's end by its line carried on, 0.5 to 3.5 m from that one's own crest. The wall there took it for a white that stands still, sank from 0.99 to 0.35 and stood up again within 2.5 s (Big 2 as the films have it, 24 wave parts, 86.8 to 89.8 s). Now it stays at 0.98 and more, 1.75 to 1.69 m high. The nearest crest and not the oldest: on Big 3 an older wave some 8 to 13 m off took it for 3.4 s, and that wall ended at x -13 instead of -48. White that lies where one wave's own white does (0.8 to 5.7 m ahead of its crest) but nearer to another's crest still goes to the other: 5.4 s of 64 in the films' sea of 24 wave parts, 0.3 s of 198 in the seven recordings with the game's 64; no wall falls by it, so nothing is built for it |
| The crest is the highest point within 2.5 m of where it is due | The same, but not where that point is the window's rear edge and the slope there still climbs 4 m behind, while the lane stands at more than 0.8 of its own height. That is another wave's slope: the lane then keeps the highest crest within the window, or, on a shoulder that has none, goes on where its crest is due (`BEHIND`) | A second, equally high wave ran up from 8 m behind on a wave of 2.0 to 2.4 m (Big 1 with the game's 64 wave parts, 99.0 to 102.7 s). The lanes took its slope for their crest, the half-height place jumped 7.6 m back into the trough between the two, and the wall read too low and was let go at x 12. Now it stands for 12 s, to the end of the reef. A simpler rule, any crest within the window, held it too, but by crests of 0 to 13 mm; with a least rise of 1 cm the wall was lost again. Elsewhere it changes little: on Big 2's first film (24 wave parts) the white far outside is sorted otherwise at 76 to 78 s, and the wall of 83.3 s comes up 0.1 s sooner, 8 cm off its old place at most until 84.2 s. **The limit there was 3 cm on crest, face and foot, and it was passed by 5 cm for 0.7 s**; the coordinator accepted that, for the wall is still growing then and the cause is this rule. From 84.2 s on it is 3 cm at most |
| Each wave's strip draws and moves its own water; where two lie over each other the one with more of the shape has it | One surface (`SteepStack`): the wave furthest out moves the water first, and each one nearer to the beach is laid on what those behind it leave. Which stands further out is one answer for a wave's whole length (`SteepOrder`), given when two begin to share water and kept until they share none. Drawing, live foam, breaking line and board take the same function. Which strip draws a place no longer matters to the shape; the one whose face is nearest does (`steepNear`), and where two are about as near both do | Two strips put the same water in two places, so there was a hole or an edge where one handed over to the other: on 14 recordings (419 s) no water at all in 36 s, edges over 5 cm in 52 s. Now none. The front wave last, not the stronger: the order never changes while they run, it has an inverse for foam and board, and the front wall stands as if it were alone |
| Two waves on one crest each have their shape | One of them gives its own up there, over half a second (`GIVES`): the one whose wall stands keeps it, of two such the one that stood up first. "One crest" is 3 m, as for the white, and nothing is given from 8 m on | Two numbers can follow one crest, and two walls one in the other are folded water |
| No limit on the crest's line | The crest goes over by at most 1.6 m from one lane to the next, 39 degrees off the way along the shore (`CREST_ALONG`) | Where a wave has two tops, neighbouring lanes took different ones, up to 5.7 m apart: the wall between them stood as a dark blade, steeper than 63 degrees along the shore in 7 of 419 s. Now never |
| Half of what the face loses goes into the crest (`keep` 0.5) | All of it (`KEEP` 1): the crest leans forward by 2 m in the middle, 5.6 m at most, and the half height of the face stays where the sea has it | With half of it the wall stood 1.2 m further out than the wave beside it, 3 m at most, and the wave's body went round a corner from the wall into its shoulder. Now 0.1 m in the middle over the five recorded seas. The foot still draws back, by 0.6 to 0.75 m in the middle |
| A lane's crest is the highest point near the place where it is due | The same, but from a shoulder on the back of a crest it goes up to that crest (`CLIMBS`), and a lane without a shape whose neighbour toward the white stands 4 to 16 m ahead on higher water begins again there (`BREAKS`) | Two waves had become one, and a number stayed 3 to 9 m behind on the back: its wall ran in at up to 20 m/s (Big 3 at 102 s). And the lanes ahead of a white stood on the next wave's crest, 10 m behind (Big 2 at 3.8 s) |
| The shape comes by the floor, the height and the place alone | Nothing of it while the wall would stand further than 1.75 m from the wave's own face, all of it within 0.75 m (`WAITS`). A crest under a wall runs in at 1.5 times its pace at the most, one without goes to its place at once (`RUNS_IN`) | A wall may only grow on the wave's own crest |
| The shape stands on any crest that is high and steep enough | Not where a second, lower crest is close ahead, so that the face ends on water that stands over the lowest within 13 m by 0.17 of the whole height; gone at 0.27 (`TERRACE`) | The wall took the second crest away, and the wave's body stepped back by 3 to 5 m from the shoulder, where that crest still stood, to the wall (Big 1 at 54, 98 and 128 s). This rule alone costs 7 % of the wall on Big 1 and 1 to 2 % on the other four seas; the four rules together 8 % on Big 1, 6 % on Big 2, 1 to 2 % on the other three |
| The limits along the shore act at once | The shares as they are sent follow them within 0.08 s, all lanes alike (`EASES`) | A limit can change a share four times as fast as the lane's own rate, and with all of the water in the crest that threw it forward and stopped it again: changes of more than 5 cm from one step to the next 27 times on Big 2 and 14 times on Big 1, now 2 and 0 |
| The wall is lit by its own slope | The water's body and the foam are lit as a face of 31 degrees is; only the mirror sees the true wall | By its own slope the wall was navy and its foam purple |

## What is measured

Six recorded seas, nothing drawn, 60 steps a second (`probe/table.ts`). Medians while the shape is whole. Degrees: the lowest, middle and top third, then the steepest.

| Sea, wave | Whole | 0 m ahead of the white | 4 m | 8 m |
| --- | --- | --- | --- | --- |
| Medium 1, 2nd | 13.7 s, 6.0 m/s | 1.17 m; 26 / 46 / 60, 65; foot radius 1.9 m | 1.35 m; 26 / 45 / 59, 64; 2.1 m | 1.50 m; 19 / 31 / 38, 40; 4.1 m |
| Big 1, 2nd | 13.1 s, 7.8 m/s | 1.80 m; 30 / 54 / 71, 78; 2.1 m | 1.76 m; 28 / 51 / 68, 75; 2.1 m | 1.83 m; 19 / 35 / 47, 50; 4.1 m |
| Big 2, 3rd | 13.3 s, 7.3 m/s | 2.07 m; 31 / 55 / 72, 79; 2.3 m | 2.12 m; 29 / 53 / 70, 77; 2.5 m | 2.26 m; 19 / 35 / 46, 49; 5.3 m |

2 m ahead the steepest place is 65 (Medium 1), 78 (Big 1) and 79 degrees (Big 2).

**How far along the wave** (`probe/reach.ts`; while the shape is whole at the white; half of the time, and one to nine in ten). Before: whole to 2 m ahead, the floor read in one place.

| 65 degrees on Big, 55 on Medium | Before | Now | A place is that steep before the white comes, before / now |
| --- | --- | --- | --- |
| Big 1, 2nd (1.81 m, white 7.9 m/s) | 3.8 m (2.5 to 4.5) | 5.8 m (4.8 to 6.3) | 0.47 / 0.68 s |
| Big 1, 9th (1.56 m, 5.6 m/s) | 3.3 m (2.5 to 3.8) | 5.3 m (4.3 to 5.5) | 0.60 / 0.95 s |
| Big 2, 1st (1.58 m, 6.8 m/s) | 3.8 m (2.0 to 4.0) | 5.8 m (2.3 to 6.0) | 0.53 / 0.85 s |
| Big 2, 3rd (2.07 m, 7.3 m/s) | 4.0 m (3.0 to 4.5) | 6.0 m (4.8 to 6.5) | 0.60 / 0.87 s |
| Big 3, 2nd and 3rd (1.3 m, 5 m/s): so low that the top is only 67 degrees | 2.0 and 0.8 m | 4.0 and 3.3 m | 0.5 / 0.9 s |
| Medium 1, 2nd (1.17 m, 5.9 m/s) | 3.5 m (2.3 to 4.3) | 6.0 m (4.5 to 6.8) | 0.57 / 1.00 s |
| Medium 2, 2nd (1.01 m, 5.0 m/s) | 3.3 m (2.3 to 3.5) | 5.5 m (3.5 to 5.5) | 0.63 / 1.02 s |

At the reef's end the long part gets short again: in the last 4 s of a wave it is under 60 % of its length for 0.6 to 0.8 s on Big 1 and 2 (before: 0.3 to 0.5), 2 s on Big 3 (as before). The foot of the wall comes back by the same step a metre as before (99 of 100 places: 0.63 to 0.65 m).

**How long it stands**, now that it stays on a wave that gets lower: Big 3's two waves of 1.3 m for 12.3 and 20.6 s (3.7 and 1.5 before), Medium 3's second for 12.1 (9.2), the others 0 to 2 s longer. By the two marks no wave of the six seas gets a wall that had none; the first of Medium 2 had 0.73 of one and now has 0.93, whole for 0.9 s.

These seas were recorded before the straight map's white frayed out behind the surfer's start. Recorded again since, Big 1's main wave has its wall at the same place: whole for 12.6 s from x 50 to -44 (13.1 s from x 57), 1.85 m high (1.80), 79 degrees at the white and 75 at 4 m (78 and 75).

The face never crosses itself in any of the six. The shader puts the strip within 0.017 mm of the map, and what stands on the water within 0.17 mm.

The drawn mesh against the map: 99 of 100 cells within 2.5 mm (Medium 1), 3.2 mm (Big 2) and 4.5 mm (Big 1). The line was 5 mm. The worst cell is 56 mm off (Big 1, 51.0 s, share 0.06).

That cell is known and left: at so small a share the drawn surface still lies up to 29 cm from the sea's own, so a board there has to feel the drawn one too.

How many waves get it: Big 1, 20 to 140 s, has 19 waves over the reef, 7 of them 1.6 m high or more at the white. All 7 have the whole shape for 2 s, 6 of them for 6 s or more.

With the switch off nothing changes: three seas (Big 1 and Medium 1 with the owner's address, Medium 2 plain) are the same to the last byte as before this work, a surfer's ride in them included.

**The wall on its own wave** (26 December). The owner saw it from the shoulder: behind the surfer the wave's body stood somewhere else than where she was. The wave's body went round a corner between the wall and its shoulder. Four causes, each with its rule in the table above:

1. **The wall drew the face out.** Half of the water its face loses stayed in front, so the half height of the wall stood 1.2 m behind the sea's own beside it (`KEEP`).
2. **A number sat on the wrong crest.** Where two waves had become one it stayed on the back, and the lanes ahead of a white stood on the next wave's crest (`CLIMBS`, `BREAKS`).
3. **A wall grew before its crest was there**, and then ran after it (`WAITS`, `RUNS_IN`).
4. **A second, lower crest close ahead went into the wall**, while beside it, on the shoulder, it still stood (`TERRACE`).

The first made the limits along the shore throw the crest, so the shares are eased (`EASES`).

Measured on 140 s of five recorded seas with nothing drawn, before (21d702bec) and now (0749d2fc4). A step is how far a line of the water goes across shore for each metre along it, m. "Beyond the sea" is ours less the sea's own at the same place. A corner is a step of more than 0.5 m a metre by which the half height of the wave's body goes back from one lane to the next, beyond the sea's own.

| | Big 1 | Big 2 | Big 3 | Medium 2 | Medium 3 |
| --- | --- | --- | --- | --- | --- |
| Half height, worst step beyond the sea | 4.31, now 0.70 | 4.03, now 0.98 | 3.37, now 0.51 | 1.05, now **1.35** | 1.44, now 0.35 |
| The same, seconds over 0.5 | 22.1, now 1.2 | 4.5, now 0.5 | 6.1, now 0.2 | 1.1, now 0.8 | 0.1, now 0.0 |
| Half height, worst step of ours (the sea's own now) | 4.37, now 1.47 (1.48) | 4.22, now 1.14 (0.86) | 3.38, now 0.69 (0.71) | 1.24, now **1.60** (0.51) | 1.41, now 1.13 (1.15) |
| Foot, seconds over 0.5 beyond the sea | 39.7, now 9.9 | 17.3, now 4.2 | 13.1, now 1.4 | 11.1, now 4.5 | 4.6, now 1.6 |
| A corner in the wave's body, s | 32.2, now 6.0 | 11.9, now 3.1 | 11.5, now 1.2 | 3.9, now 0.9 | 4.3, now 2.3 |
| The wall's half height behind the sea's, middle / most, m | 1.20 / 6.3, now 0.11 / 1.5 | 1.17 / 8.8, now 0.09 / 1.1 | 1.16 / 8.2, now 0.08 / 1.2 | 1.01 / 4.0, now 0.04 / 2.2 | 1.08 / 5.1, now 0.02 / 0.5 |
| Drawn crest over 1.5 times its wave's pace, s | 11.9, now **19.5** | 4.1, now **7.7** | 4.4, now **16.7** | 3.7, now **10.6** | 1.1, now **8.9** |
| Its fastest step from one 1/60 s to the next, m/s (share over 0.5) | 14.4, now 13.8 | 10.2, now **12.8** | 21.6, now 12.6 | 11.4, now 11.4 | 8.4, now **10.2** |
| Wall, lanes times seconds with a share over 0.5 | 1497, now 1376 | 1060, now 998 | 1232, now 1217 | 1247, now 1228 | 945, now 928 |

**What got worse:**

- **The crest runs faster for longer, on all five seas.** All of the water a face loses now goes into the crest, so the crest leans forward while the wall stands up, and that adds to its pace. At the fastest place, Big 1 at 105.57 s and x -16, the sea's own crest runs at 9 m/s and the wall adds some 4. In eight stills 0.1 s apart from a camera that stands still it runs and does not jump.
- **There is less wall**, by 8 % on Big 1, 6 % on Big 2 and 1 to 2 % on the others.
- **Medium 2's worst step grew** (31.2 s, x -33), at a share of 0.04.

The largest corners left lie where the share is small and a second crest of 0.1 to 0.2 m lies close ahead: Big 2 at 122.2 s (x 46 to 48), where the wall lowers that crest by up to 0.27 m, and Big 1 at 97.1 s (x -34), where it is 0.07 m.

**A known weak place**, left as it is: on Big 2 at 122 s the small crest ahead of the wall has a soft bend there for about half a second. It shows from straight above, and from the shoulder hardly (a flat dent, no edge). A harder `TERRACE` would cost wall everywhere.

**The dark streak beside the board, gone.** On Big 3 from 119.4 to 120.2 s a dark, smooth streak of some metres lay beside the surfer at the foot of the wall. It was the wave mirrored in the flat water there (`moodHidden`): the light looks for the wave by the sea's own heights, and the drawn wall stands elsewhere. The strip now mirrors the sky alone, and toward its edges the wave comes back in the mirror as the strip's own slope goes out (`vSteepWeight`, one line in `withSteepMood`; the older rule by the wall's share, `MIRRORS`, went out with it). Same instant, before beside after, pictures of 1280 x 720, pixels that change by 4 of 255 or more:

| | From the shoulder | The game's front camera | 16 m in front, 1.35 m up, long lens |
| --- | --- | --- | --- |
| Big 3, 119.4, 119.8, 120.2 s | 3,676, 4,348, 3,490 | 14,139, 14,777, 12,343 | 34,786, 33,789, 25,290 |
| Big 1, 105, 106, 107, 108 s; Big 2, 73.5, 74.2 s; Medium 2, 40, 52 s; Medium 3, 33, 47.4 s | 0 | 0 | 0, and one single pixel on Medium 2 at 40 s (on Big 1 at 105.5 and 107 s; not looked at on Medium 3) |

On Big 3 all of them lie in the streak, and the wall keeps its dark foot, which is its own shade. Through half a second in motion there (15 pictures from 119.4 s, two cameras) the picture is the one with no wave in the mirror anywhere, on the strip or beside it: nothing of the mirror is left that could begin with a line at the strip's edge. The dark stripe on Big 1 (105 to 108 s) has not come back.

## The wall as a board feels it (3a)

`SteepPatch` answers what a point in the water finds of the wall: the surface, its slope, how deep the point lies square to it, the water's speed and its push. It asks a sea for two things only, its surface and its flow (`SteepUnder`).

- **The surface is the drawn one**, and its slope and its movement are taken from that same surface. So they agree where the shape is only partly there.
- **How deep** is measured square to the nearest surface. Close under the crest, where the nearest surface changes from the wall to the top, and where the shape fades, it goes over into the ordinary "straight up".
- **The water** runs up the wall and slows with the height it wins: q² = q0² − 2 g h, seen from the wall. Square to the surface it always moves as the surface does.
- **Where there is nothing of the shape** `touch` returns false and nothing is changed.

`SteepWave` plays a recorded wave as an ordinary `SurfWater`: `seek`, `advance`, `sampleAt`, and `later(0.3)` for the wave as it will really be 0.3 s on. `SteepPatch.ahead(0.3)` is what can be known of that beforehand. The recorded waves were made with the owner's whole address, on the straight map with its frayed end and with the longer wall.

| | Medium 1, 27.9 to 46.9 s | Big 1, 54.3 to 71.1 s |
| --- | --- | --- |
| Share over 0.8 at the white | 13.9 s | 12.6 s |
| How far ahead of the white 55 / 65 degrees reach (half of the time) | 6.0 m | 5.75 m |
| Height half way | 1.18 m | 1.96 m |
| Small masses without friction that slide up and down again | 61 | 46 |
| Seen from the white they keep their energy within, half of them / all | 3.0 % / 13.5 % | 12.6 % / 28.4 % |
| The same, less what the wave gives by changing | 0.5 % / 0.8 % | 0.3 % / 1.2 % |
| `ahead(0.3)` against what came, half of the places / nine in ten | 1 cm, 1 degree / 6 cm, 3 degrees | 3 cm, 1 degree / 10 cm, 4 degrees |

Energy is against half the square of the wave's pace. On a wall made by hand that keeps its shape it stays within 2 % with nothing taken off.

**What Big gives and takes is the sea's own wave, not the wall** (`probe/given.ts`: masses put 1 and 3 m ahead of the white every 0.8 s, watched for 1.6 s, their energy seen by somebody who travels evenly along with the white).

| The largest change in 1.6 s, half of the masses / nine in ten | Medium 1 (90 masses) | Big 1 (78) |
| --- | --- | --- |
| On the wall | 2.5 % / 6.3 % | 10.4 % / 21.1 % |
| On the sea's own face, without the wall | 4.2 % / 7.2 % | 9.8 % / 16.1 % |
| Of the wall's: its pace | 3.1 % / 14.5 % | 12.1 % / 20.5 % |
| its form (length, middle, step forward) | 1.4 % / 11.3 % | 6.4 % / 12.3 % |
| its height | 2.2 % / 4.3 % | 4.3 % / 8.1 % |
| its share | 0.8 % / 4.7 % | 1.9 % / 8.8 % |

Big's wave speeds up and slows down over 3 to 5 seconds: 7.9, 8.4, 9.2, 8.6, 7.8, 7.6, 7.4, 7.2, 7.7, 8.6, 8.3 m/s, second by second from 56.7 s. The sea's own crest goes between 6.3 and 8.5 m/s in the same seconds. Within a second the wall is far steadier than the sea: its crest is 0.06 m/s off its own mean of that second, the sea's 1.41 (half of the time). So nothing more is smoothed.

The largest steps left, over half a millimetre of water: 2.5 mm in depth, 2.0 degrees in slope, 0.16 m/s in the water's speed.

One question costs about 3 microseconds on a busy machine (12 to 14 at first; `SteepCurve` keeps a lane's constants).

## The wall in the ride's own sea (3b)

`PhysicalSurfWater` asks `SteepPatch` first. Where the wall is, a point gets the sea's own water at the place the wall's water comes from, as deep under its surface, and then what the wall makes of it. A body's push goes back into the sea at that same place. The solver is never written to otherwise. Without the switch, and while no wave has a wall, nothing of this runs.

- **`later(seconds)`** answers where the surface will stand then, as far as a surfer can know it: the wall goes on as it goes, the sea beside it travels with the wave.
- **Cells** (`steepCell`, `STEEP_CELL`). A standing surfer's board asks at some 80 places in each of 16 part-steps. The wall is worked out once a step for each cell of 7 cm that is asked for, at the first place asked in it and at that moment, and carried from there to the others and on through the step (`carryTouch`): by the wall's tilt, its bends (up the wall and along the crest), its own movement and how the water changes along the crest. The cells go with the board (`steepGoesWith`), so that its places stay in theirs. At the round shoulder at the top nothing can be carried from one place to another, but for places more than 14 cm over the water. Until 27 December every place there was worked out for itself; now the top itself is kept for the step, on sections every 20 cm along the shore, and each place is told by the contact's own rules on the smooth curve through them (`TopStrip`, `touchTop`). Two waves over each other still have every place there worked out. Since 27 December ([TWO-WAVES.md](../m1-30fps-2026-12-25/TWO-WAVES.md)) three more things are carried: how all of this changes in time within the step; the nearest surface as it goes over from the wall to the top, unless that turns the contact by more than a degree within a hand's width; and, where a second wave lies under the first, what both of them say. A fallen surfer has cells of 10 cm. So 125 places a step are worked out; with the first cells (5 cm, four times a step, going in with the wave) it was 704.
- **The slope at the very top** (repaired on 30 December). The round top is an arc, and `SteepCurve.at` took its root from no less than 1e-12. A place within 2 thousandths of a millimetre of the crest falls under that (6 to 9 in the sea's own water, where its water comes from), and there the wall's slope grew without end: 64,000 where it is 0.29 just beside. The place itself never uses how fast the wall turns, so no test saw it. A cell carries it on to its other places. A drifting board after a fall had one point 37 cm over the water, 1.4 thousandths of a millimetre ahead of the crest: the next point got a surface 3.8 km up and water at 21 km/s, the board left at 3,600 m/s, and the sea's worker stopped for good. That was one of the 72 rides of 66 seconds measured from 27 to 30 December. The floor is 1e-300 now, which no place reaches.
  - Asked 573,000 places on purpose beside the crest, the foot and the lanes (from 1e-15 to 2.5 m off; one wave and two over each other): the wall turned by up to 15 million rad/s before, by 16 at most now. Carried on to a place up to 10 cm beside, 41 of 294,000 answers were impossible before (off by 3 m or more, or water faster than 25 m/s), 2 now.
  - **Those two are another weakness, left as it is.** Far over the water the nearest surface can be another part of the wave than for the place beside it, and a cell carries its tilt on in a straight line. Of 136,000 answers for places over the water, 4 put a place under it that hangs 0.8 to 3.3 m above it; the worst error was 3.6 m. A board in the air could be pushed once for it. Whether that ever happened in a ride was not looked for.
  - **Mended on 31 December** ([No answer far off](../m1-30fps-2026-12-25/TWO-WAVES.md#no-answer-far-off-31-december)): a cell now says how far it can be carried. Of 266,938 places 15 cm to 2.5 m over the water in 3,000 drawn seas none is put under it any more (`main` as of 30 December: 6).
- **The gauge** asks at 161 places along the crest whether it breaks: `breaksAt` answers that alone, without a whole sample.
- **The follower** looks at a sixth of the sea for white in each step, and at the 8 m on both sides of a front that can carry a wall. A wave whose front is more than 12 m before the reef has its lanes measured one step in four. Beside the follower that looked at everything in each step (Big 1, 17.2 to 46 s, the wall every half metre along the shore, 303,345 places): the same to the bit until 26 s, then its crest within 9 mm and its share within 0.025; what its length differs by, times its share, 4 mm at most; 178 places have a wall a step earlier or later.
- **`steepCell = 0` works out every place.** Every test that compares rides uses that (decided by the coordinator).

**What it costs** (`probe/cost.ts`, Big seed 1, 20 to 28 s of the running sea, 26 pairs of standing surfers, one with the wall and one without, one right after the other; the middle, ms a step of the sea). Both times in a quiet window; in the second three other rides ran beside it (load 6).

| | Before the savings (797 steps) | After (787 steps) |
|---|---|---|
| The ride's step, more with the wall | 1.20 | 0.41 (one in ten under 0.24, nine in ten under 0.70) |
| The wave's gauge, more with the wall | 0.31 | 0.11 |
| The follower | 0.59 | 0.27 |
| Together | 2.10 | 0.79 |

- **The follower takes 0.27 in the running sea and 0.16 on recorded water** (the same code, 17 to 24 s, on a busy machine). What differs is not measured. The likely reason: on the recorded water nothing else runs between two steps, so the sea's arrays still lie in the processor's cache; in the running sea the solver has just worked through all of its own.
- **Of the ride's 0.41 about 0.3 is the wall's own work inside the ride's water reading.** That is read off a profile of recorded seconds, where the wall's own functions take 19 % of a step with the wall (355 of 1,888 ms), and 19 % of 1.52 ms is 0.29. Where the other 0.1 falls is not known.

**The whole seas with the one surface** (25 December; 0 to 140 s of five seas, 700 s, the game's address, nothing drawn; before = 75237dd55 followed side by side in the same sea). No place without water, no edge over 5 cm, and the surface is never steeper than 50 degrees along the shore.

| A wall stands at the white, s of 140 | Before | One surface | One surface, white to the wall that stood up first |
|---|---|---|---|
| Big 1 | 109.8 | 121.6 | 123.6 |
| Big 2 | 103.3 | 102.8 | 102.8 |
| Big 3 | 120.0 | 119.9 | 120.1 |
| Medium 2 | 112.1 | 112.1 | 112.1 |
| Medium 3 | 102.7 | 102.7 | 102.7 |

- **No wall of 2 s or more stands less than half as long, but one**: on Big 3 at 101.7 s two numbers had a wall on one crest, and the second one's 2.0 s are given to the first, as they should be. The most any other loses is 15.0 to 9.1 s (Big 1, from 112.6 s), while the one beside it goes from 6.0 to 18.4.
- **The oldest wall that stands takes the white**, not the one that stood up first: the two differ by 2.2 s in 559, no wall is lost by either, and the first is the simpler rule.
- **A wave that gets its place late** (cured on 25 December). The map has three places (`STEEP_SLOTS`). While leftovers held them all, a fourth wave's wall was not drawn, and once a place was free it stood there at once, up to its whole height: 1.95 m in one step at the worst (Big 3, 101.62 s), 1.03 and 0.76 m on Big 1. Now (`PLACES`, `ask`, `places`):
  - Several numbers can follow one crest, and only the one whose wall adds the most asks for a place. With that three places are enough: over the five seas and 14 recordings (1,062 s) a fourth wall of 0.4 or more is asked for in no step, one of 0.05 or more for 10.6 s.
  - The one that asks gets the place of the wall with the least share (0.25 at most). That one fades, the new one grows in, and a wall that still grows in is never taken for a leftover. How fast hangs on the length of the face.
  - Counted on the same seas, along with the wave (the last step's wall carried on at its own pace, both on the new step's sea, the way from one surface to the other): the line was 0.12 m a step, or what the old rule does at the same moment. One miss: 0.14 at Big 3, 101.45 to 101.58 s, x 39 (accepted: nothing jumps in the pictures). Elsewhere 0.12 at most, but at Big 1, 49.40 s, 0.14, and there the old rule does the same. No crest waits longer than 0.2 s for its wall. Seconds with a wall at the white: 128.1 (128.1 before), 104.0 (103.0), 119.4 (119.7) on the Big seas, the same on Medium.
  - Where no wave waits every lane is the same to the bit.
- **Not cured: two crests that run into each other.** At Big 3, 102.47 s, x 29, one crest passes another, and the stack, which lays the furthest wave out first, turns their order round in that step: 0.46 m in one step (0.59 before), 5 m ahead of the white, with shares of 0.2 and 0.33, for about three steps.

**What the one surface costs on top of that** (25 December, a quiet window; `steepFilm=price`: the page's own pictures at 2560 x 1440, 40 pairs with and without the wall, the middle; Medium 3 in two pages of each build, Big 1 in one; before = each strip by itself, 75237dd55). The foam engine was on, but none of its pieces was in these pictures: they come only with drawn steps, and the pictures stand still. So all of it is the water's own cost, and what the pieces add is not measured yet (`filmWarm`, `filmFoam`).

| The wall in a picture, ms | Before | One surface | More |
|---|---|---|---|
| Medium 3, 30 s, three walls, from the surfer | 0.81, 0.86 | 0.94, 0.91 | 0.09 |
| the same, from the shoulder | 0.84, 1.25 | 1.04, 1.43 | 0.19 (loose: the two pages of one build lie 0.4 apart) |
| Medium 3, 33 s, two walls close together, from the surfer | 1.38, 1.38 | 1.61, 1.61 | **0.24** |
| the same, from the shoulder | 1.31, 1.30 | 1.54, 1.53 | **0.23** |
| Big 1, 45 s, three walls, from the surfer | 0.81 | 0.89 | 0.08 |
| the same, from the shoulder | 0.88 | 0.61 | -0.26 (noise) |

- **The limit was 0.1 ms, and it was passed at Medium 3, 33 s, by 0.13 to 0.14.** The coordinator accepted that: it is 1.3 to 1.9 % of a picture, for the seconds in which two walls stand close together, and it buys water without a hole.
- **On the processor nearly nothing** (Medium 3, 29 to 40 s, 1,242 steps): the ride's step takes 0.38 more with the wall (0.37 before), the gauge 0.19 (0.17), the follower 0.28 (0.27).
- **The follower's dear minutes, gone** (26 December). In the page it took 0.70 ms a step where it had taken 0.27 (Medium 3, 32 to 33 s, a quiet machine), for hardly more work. A branch that is asked for about twice a second stood inside `measure`, and each time V8 threw the whole of `measure` back to its slow code and built it anew, without an end: 162 times in 80 s of Big 1. The branch is a function of its own now (`keeps`). The five seas from 1 to 140 s, each step of 41,705 the same to the last bit; the three followers by turns, step by step, on a busy machine, so only the share counts, ms in the mean:

  | | Before (6567c73ca) | f574216b0 | Now |
  |---|---|---|---|
  | Big 1 | 0.72 | 0.81 | 0.41 |
  | Big 2 | 0.43 | 0.44 | 0.29 |
  | Big 3 | 0.63 | 0.71 | 0.42 |
  | Medium 2 | 0.25 | 0.29 | 0.29 |
  | Medium 3 | 0.23 | 0.27 | 0.27 |

**Measured** (`probe/insea.ts`, Big seed 1, 56 to 68 s, the owner's address with `canyonLine=reef` and `canyonFace=steep`, cells of 10 cm, 35,594 places on the wall and round it; taken before the cells went with the board):

| | Half | 99 of 100 | Most |
|---|---|---|---|
| The surface a board feels from the drawn one | 1e-12 m | 3e-8 m | 5e-7 m |
| Slope from the drawn surface, **over a ruler of 1 cm** | 0.0 degrees | 0.3 | 1.9 (no place over 2) |
| The same, over a ruler of 4 cm | 0.0 degrees | 1.4 | 4.8 |
| From one step to the next at the same place: height | 0.1 mm | 1.4 mm | 14 mm |
| the same: slope / water | 0.1 degrees / 0.03 m/s | 1.0 / 0.12 | 1.9 / 0.51 |
| Water against the wall's own travel, the lower two thirds of the height | -3.9 m/s | -0.8 | -0.3 |
| the same, above that up to the top tenth | -1.0 m/s | +0.4 | +0.8 |
| the same, the top tenth | -2.2 m/s | +0.5 | +0.9 |

- **The 4.8 degrees are the ruler's, not the wall's.** They stand 1 m behind the white's end, where the top bends within 4 cm. Over 1 cm no place is more than 2 degrees off.
- **The cells against every place worked out** (Big 1, 22 to 23.9 s of the running sea, places from 10 cm over the water to 60 cm under it, the worst place of each step). In a row: half of the steps / 9 of 10 / 99 of 100 / most.

| | Depth, mm | Tilt, degrees | Water, m/s |
|---|---|---|---|
| The first cells | 0.49 / 0.78 / 2.40 / 4.46 | 0.39 / 0.68 / 2.65 / 3.20 | 0.04 / 0.05 / 0.21 / 0.22 |
| These (until 27 December) | 0.30 / 0.48 / 0.78 / 0.80 | 0.38 / 0.47 / 0.77 / 0.87 | 0.07 / 0.08 / 0.11 / 0.11 |
| The same on Big 7232, 227 to 229 s, standing (94 steps) | 0.36 / 1.59 / 3.19 / 3.19 | 0.16 / 0.19 / 0.36 / 0.36 | 0.06 / 0.09 / 0.12 / 0.12 |
| Since then, there | 0.03 / 0.08 / 0.21 / 0.21 | 0.03 / 0.11 / 0.52 / 0.52 | 0.01 / 0.02 / 0.07 / 0.07 |
| Loose boards at the shoulder, Big 7232, 233.6 to 234.4 s (113 steps), every place there for itself | 0.03 / 0.38 / 15.8 / 18.3 | 0.01 / 0.21 / 3.66 / 4.04 | 0.04 / 0.09 / 0.96 / 1.31 |
| The same, on the kept top | 0.05 / 0.23 / 1.13 / 1.26 | 0.03 / 0.14 / 0.31 / 0.32 | 0.03 / 0.07 / 0.13 / 0.14 |
| Since then, on two waves, Big 7232, 265.5 to 270.5 s, standing (91 steps) | 0.09 / 0.34 / 2.08 / 2.08 | 0.12 / 0.27 / 2.39 / 2.39 | 0.02 / 0.03 / 0.29 / 0.29 |

  They are furthest off at the end of a step. Worked out in the middle of the step the answers are nearer on the whole (0.26 mm and 0.36 degrees in 9 of 10), but the rides are not: the board reckons much of a step from what it finds at its start.
- **What that does to a ride** (28 starts, 22 to 23.9 s, each beside the same ride with every place worked out, after 0.3 s): the board is off by 1.6 mm (half) and 2.4 mm (9 of 10), and turned by 0.13 and 0.17 degrees. With the first cells it was 3.1 and 7.2 mm, 0.21 and 0.30 degrees. A start 1 mm further in does 0.6 and 0.8 mm. The means, with their uncertainty: height -0.3 (0.05) mm, toward the beach +1.2 (0.1) mm, along the shore +0.7 (0.1) mm.
- **The same on two other seas** (starts over 4 s of the running sea, every surfer beside the same surfer with every place worked out and the old follower; after 0.3 s; half / 9 of 10; the last column is the furthest two boards ever were apart):

  | | Surfers | Board off, mm | Turned, degrees | Furthest apart |
  |---|---|---|---|---|
  | Medium 1, 33 to 37 s, the first cells | 57 | 1.51 / 3.76 | 0.42 / 1.16 | 34 mm, 12.8 degrees |
  | these | 53 | 1.29 / 1.53 | 0.11 / 0.20 | 36 mm, 8.1 degrees |
  | Big 2, 81 to 85 s, the first cells | 60 | 3.31 / 7.90 | 0.19 / 0.51 | 114 mm, 15.3 degrees |
  | these | 59 | 2.04 / 5.14 | 0.08 / 0.37 | 53 mm, 6.9 degrees |

  The follower takes 0.40 to 0.44 of the old one's time in all four runs.
- **Since 27 December** ([TWO-WAVES.md](../m1-30fps-2026-12-25/TWO-WAVES.md); half / 9 of 10, after 0.3 s): on two waves the board is off by 0.5 / 1.7 mm and turned by 0.05 / 0.26 degrees (Big 7232, 51 starts), 0.7 / 1.3 mm and 0.07 / 0.23 degrees (Medium 7232, 23). On one wave 0.6 / 1.0 mm where it had been 3.9 / 47 (Big 7232, 14 and 15 starts) and 0.5 / 1.2 where it had been 2.4 / 5.9 (Big 3000, 28).
- **In a wall made by hand, 77 degrees steep** (`PhysicalSurfWater.steep.test.ts`): within 1 mm, 0.2 degrees and 0.08 m/s in 95 of 100 places.

**The pace the wall's water is reckoned from (`?steepPace=half`, off by default).** The law is that of water that keeps its speed as the wave sees it, less what it climbs. Read with the crest's own travel it sends too much water through the crest: at the reef's edge the crest runs forward over its own face for about a second, and the wall stands in just that second. With `half` the pace is the travel of the wall's half height, over the last 0.2 s. Square to the wall nothing changes.

| Through the crest, middle, m/s (`crest.mjs` of `claude/vertical-turn`, least share 0.8) | The crest's travel (today) | The half height's | Bits of water let run under the recorded wall |
|---|---|---|---|
| Big 1, 2 m / 4 m from the white | 5.3 / 5.3 | 4.3 / 4.6 | 4.3 |
| Medium 1, 2 m / 4 m | 3.2 / 2.9 | 2.7 / 2.0 | 2.6 (1.8 to 3.2) |

- **How it shakes** from step to step, speed up the wall, 95 of 100 against today's: Big 0.60 to 1.19 times, Medium 0.61 to 1.24, and 1.41 at one place (4 m, nine tenths up: 0.086 against 0.061 m/s). Read over one step alone it was up to 1.40 on Big.
- **Water too slow for the top.** Where the law leaves the water less than that, it goes up at 0.17 of the half height's pace (`STEEP_CONTACT.leastHalf`; 0.10 of the pace without the switch). The water adviser's number: in five real breakers the water is too slow for the top in 79 % of the pictures, and there it goes nearly with the wall. Through the crest that gives 1.5 m/s on Medium (31.1 to 34.2 s, beside the white) and 3.0 on Big (67.1 to 67.8 s).
- **A real face's pace (`?steepPace=face`, off by default; everything of `half`, and one more hold).** Once the crest stands more than 0.8 of the still depth over still water the solver runs the wave in as a bore, and the half height comes 1 to 2 m/s too fast (the water adviser, 26 December, `notes/2026-12-26-wall-pace.md` on `claude/canyon-tube`). So the pace is held to the flow at the foot plus the root of g times all the water under the crest (`SteepPatch.faceRuns`). The wall's shape and travel, the movement square to it and the picture don't change.

| Up the wall, middle, m/s, by share of the height | 0.1 | 0.3 | 0.5 | 0.7 | 0.8 | 0.9 | top |
|---|---|---|---|---|---|---|---|
| Two real waves over 1.70 m (computed) | 5.6 | 4.7 | 3.6 | 2.5 | 1.8 | 1.0 | 0 to 0.6 |
| The recorded Big wave, crest 1.0 to 1.1 of the still depth, `half` | 6.6 | 6.0 | 5.4 | 4.6 | 4.2 | 3.8 | 3.3 |
| The same, `face` | 5.4 | 4.7 | 3.8 | 2.7 | 1.9 | 1.0 | 1.0 |
| The recorded Medium wave, crest under 0.8, `half` | 4.7 | 4.1 | 3.5 | 2.8 | 2.3 | 1.7 | 0.9 |
| The same, `face` | 4.7 | 4.1 | 3.5 | 2.7 | 2.2 | 1.4 | 0.8 |

  On those low walls the middle change is 0.03 m/s at most, but 1 in 10 readings changes by more than 0.46 m/s at 0.8 of the height and 0.64 at 0.9: there the water has hardly any speed left, and a tenth of a metre a second in the pace is 0.4 in the climb. Most of Medium's walls aren't low by this measure: 12,071 of 13,209 readings stand over 0.8 of the still depth, and there `face` holds too, by 0.15 to 0.8 m/s in the middle. From one step to the next the pace changes less than with `half`: by 0.063 for 0.212 m/s at most on Big and 0.031 for 0.170 on Medium.
- **How often**, counted 60 times a second where the wall has 0.8 or more of its shape, at 2 m / 4 m from the white, as the steps in which the law holds a tenth of the pace somewhere on the wall: Big 0 / 6 %, from 0.94 of the height upward (middle; 9 of 10 start above 0.92), the top 11 cm. Medium 18 / 23 %, from 0.93 / 0.91 upward (above 0.89), the top 11 / 14 cm. With the crest's travel only Medium at 4 m, 3 %, from 0.96 upward.
- **The recorded waves with this water:** `node probe/half.mjs <out> waves/big.wave.gz waves/medium.wave.gz` writes `pace: 'half'` into their head, with `PACE=face` before it `'face'`; `SteepWave` reads it.
- **Still to look at:** the 14 mm from one step to the next, at 59.11 s, x -54.9, 4.6 m ahead of the crest, where the shape has a share of 0.01.

## The wall in the new light (`?waterMood=bold`)

The light is another builder's (`src/scene/water/waterMood.ts`). On the wall it needed three cures, all on the strip's program alone (`steepGlsl.ts`):

- **Black dashes on the upper wall.** The sun's glitter gives up on a pixel whose ripple leans past upright, and the light in the wave then fell back to three's own, which has no sun on this side of a wave. On the strip such a ripple now has no glint and keeps the light in the wave.
- **A grainy wall.** The new light bends the light in the wave by how far a ripple leans off the surface, counted in slope. At 75 degrees one degree is a slope of 0.3, so every ripple went to one end of the scale or the other. Counted by its angle now (`withSteepMood`).
- **Square notches in the dark band at the wall's foot.** (Since 26 December the strip mirrors the sky alone, and the band is gone with the dark streak.) The light looks for the wave along the eye's way to the water, and took the place the strip's water is from, which may lie past the eye: there it looked toward the beach and found none. It takes the place where the strip stands now, as the strip's other looks at the eye do.

**The view that shows it is steep** (`steepFilm=film&filmViews=swimmer&filmSurfer=4.5`): the camera 5.5 m in front of the wall's foot and 0.7 m over the water, 25 degrees to the wall, the game's surfer held at the foot. From the beach side and from the shoulder nobody saw how steep it is.

**The steepest the drawn water is on the surfer's line, 4.5 m ahead of the white** (degrees; Big, seed 1; the film page's log, ripples left out):

| s of the sea | 59.0 | 59.5 | 60.0 | 60.5 | 61.0 | 61.5 | 62.0 | 62.5 | 63.0 | 63.5 | 64.0 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| today | 22 | 25 | 24 | 24 | 25 | 27 | 29 | 30 | 29 | 27 | 28 |
| with the steep part | 73 | 72 | 58 | 64 | 65 | 63 | 59 | 48 | 36 | 29 | 31 |

From 62.2 s the white nears the reef's end (x -45) and the wall lies down again.

**What is under the water (`?seeThrough=smooth`).** The rider's and the board's parts under the water are drawn into a layer that the water looks into. On the wall that layer went by the sea's own height, which at the wall's foot is still half way up its face: the whole board counted as under water there, and a second, sand-coloured one lay 2.5 m beside it. The layer now takes the drawn wall's height and slope, and a pixel of the strip looks into it from where it is drawn (`withSteepLayer`).

**Where it is seen (26 December).** Refraction shows what is under the water nearer than it is, so the layer lifts each of its points. It read the water straight above a point. Behind a steep face that is the crest's level top, about twice as far off as the face, and square to the wrong side: on the sharp turn tail, pad and fins hung at the crest, away from the board (a dark box above the knee at 3.2 and 3.3 s). The lift on the wall now follows the line of sight to the place where it leaves the drawn water, goes square to the face there, and does so once more from where that puts the point (`steepLeaves`, `steepLift`; `bendBehindFace` is the same in TypeScript, for the tests).

Measured on the found ride of the sharp turn, picture 1920 wide, as the distance from where the bent ray shows the point; half of the points, before and now:

| s of the ride | 2.2 | 2.3 | 2.7 | 3.0 | 3.1 | 3.2 | 3.3 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| tail pad, the game's camera | 2.9 to 0.1 | 32.7 to 0.1 | 20.2 to 1.0 | 13.7 to 0.5 | 20.9 to 0.2 | 22.8 to 0.1 | 1.4 to 0.0 |
| centre fin, the game's camera | 6.5 to 0.1 | 70.5 to 0.1 | 33.5 to 0.2 | 17.8 to 3.3 | 24.1 to 0.9 | 28.4 to 0.1 | 49.6 to 0.1 |
| right fin, the game's camera | 19.8 to 0.1 | 57.8 to 0.1 | **0.7 to 19.2** | **0.3 to 7.6** | 23.2 to 0.4 | 33.1 to 0.1 | 15.6 to 0.0 |
| centre fin, a camera low in front | 44.6 to 1.1 | 204 to 1.5 | 125 to 3.1 | 104 to 1.7 | 98.6 to 2.7 | 101 to 0.6 | 161 to 0.9 |

- **The crest's edge: two images, not a fault to hunt again.** At 2.7 s the game's camera sees the middle of the tail pad and the centre fin twice, through the face (75 degrees) and through the crest's level top (1 degree), 22 and 29 pixels apart, as at the corner of a fish tank. The layer draws one, the one through the face. The right fin is seen only through the top there, and its line of sight leaves through the face: two rounds end between the two (19 and 8 pixels off), seven would find it. It wanders there without a jump: against the fin itself its image moves by 2.1 pixels at most from one step of 1/60 s to the next, where the old lift moved by up to 10.6.
- **What it costs.** 14 looks at the drawn wall for a point instead of 1, 16 at most, and only for points under the water that have a share of a wave's steep shape. With no wall in the lanes under the rider and the board (`wallUnder`) the layer's program reads the sea once, as without the switch. Two looks fewer (two closing steps for three) are up to 36 pixels off at the crest's edge. Not measured in a quiet window yet.
- **An ordinary ride** (Medium 2, wave 11, 6.7 to 10 s, the wall drawn elsewhere in its sea): 0 of its 1,059 to 5,807 points under the water ask for the wall, and the picture is the same to the pixel at five moments from both cameras. On the sharp turn all of them do: 8,444 at 2.2 s, 4,110 at 3.2 s, of 43,107.
- **Left as it was:** the light on what is under the water still goes by the water straight above it.

**The surfer's shadow, and a leg seen through the wall** (`steepLimbs.ts`, called from `waterMood.ts`). In the turn at the top a forearm and a lower leg were black, and the deck was green. Two causes, neither of them the depth:

- **The shadow was black.** What lights the wall comes through the wave from behind, but it stands in the program on the sun's line, which carries the shadow. So the surfer's shadow took it away: 0.20 to 0.24 of the lit water's brightness, where the open face has 0.68. The black forearm and the black lower leg were this shadow. It now goes out as the drawn face turns from the sun: whole up to 16 degrees of slope, gone from 32.
- **What is seen through the water was lit twice**, once by its own layer and again by the light in the wave: the deck by 3 to 5 instead of 0.5. Its share of the colour now has level water's sun and sky. It comes in by the same slope.

On flat water before the foot not one pixel round the board changes, and a program without the strip has none of it (Big 1, the turn of `wall-turn/rides/big1-game-33.7-whole`, eight pictures from two cameras).

**The same light everywhere in the sea, a switch (`?limbLight=once`, off by default, with `?waterMood=bold` only).** Off the wall too, what is seen through the water gets level water's sun and the surfer's sky, once. Seen best in a fall under water: the body was green, now it is skin and red cloth; lying, paddling and in the dive the legs are lighter and the body's own shadow on them is weaker; on a ride only the board's edge changes. Measured in the game's camera at eight held moments (Medium 2): where nothing is seen through the water 0 pixels change in six, 14 and 1 in the other two, by at most 2 levels of 255. In a fall behind a lit slope part of the body gets darker, down to 0.69: the wave's own light was on it a second time. The shadow off the wall is as it was.

## The live foam on the wall (`?foamEngine=on`)

The engine's pieces, its line and its flat white follow the wall only where the live foam and the steep face are both on. With today's foam every program is the same to the byte.

- **Where the foam breaks** (`SteepBreak`). The sea under the wall is a wave of 40 degrees whose breaking comes and goes. Each metre of the wall, once the white's end has passed it, throws its lip and then rolls.
- **Where a piece ends** (`steepHeights.ts`). A piece is cut off at the water. By the sea's own height the pieces on the wall were all under water, and the wall stood bare. They now go by the drawn wall's height, found by ten halvings (3 cm). It costs about 0.17 ms a picture: the pieces 0.04 (between -0.03 and 0.18), their light 0.125 (0.117 to 0.138); 300 rounds in turns, 1920 x 1080, Big 1 at 60.5 s, other work on the card.
- **The flat white's light** (`steepLace.ts`). Between the pieces it was brown and violet. Brown: it had the sun's warm light where the pieces are in the wall's shade. It now follows the pieces' own light law by the wall's slope: 0.09 of the sun and 0.76 of the sky, where the pieces beside it have 0.05 to 0.15 and 0.6 to 0.8. Violet: the big-wave light tells foam from water colour by colour, and the hollows' blue counted as water lit from behind. Both cures come in from 14 to 31 degrees of slope and end at the strip's rim: the flat water ahead keeps the light of the sea round it.
- **The sea's own thrown lip** (`steepLip.ts`, `LIP_GOES`). The wall throws its own lip as pieces, so the sea's is let go there: whole up to a share of 0.02 of the wall's shape, gone from 0.10. Until 25 December it was gone only from 0.3, and on a wall with a small share it hung from the face, up to 1.1 m under the crest it belongs to: a pale sheet of glass with a jagged edge (Big 3, 100.9 and 101.4 s, shares of 0.10 to 0.18 in every column of it). It goes within about 0.1 s, three pictures. With no wall it is today's lip, to the bit.

## The wall's own programs, and what is sent of it

- **Solid.** A wave's strip is solid water while it lies in water deeper than 0.4 m, and see-through from there on. Checked in pictures against the see-through wall.
- **Two programs of its own** (`withSteepPart` in `steepGlsl.ts`), one solid and one see-through. The sea's programs only leave the wall its place. `pocketPrograms.test.ts` holds the text of the two lines that do it, because other savings look for them.
- **Out of the picture** (`SteepStripMesh.fit`) a wave sends no triangles. The hole in the sea, the foam and the layer under the water are told of it all the same.
- **Far away, tried and taken out.** From about 43 m at the ride's lens a wave was drawn from every second station and row. On the recorded seas Big 1, Medium 3 and Big 3 the drawn crest moved by up to 77 to 82 mm for 99 of 100 corners, about 3 pixels at that distance in a picture 1440 lines high; the line was 1 pixel. Seen from afar it also opened a few pixels to the sand beside it: 125 in 88 pictures of Big 1, none with all triangles. The rows behind the crest do the harm: with only every second of those left out the crest is off by 64 mm (99 of 100 corners, five recorded seas from 28 s on). With only every third row of the face kept and all else whole it is off by 2.7 mm at most, and the face by 13 mm (99 of 100; 96 mm at most, one place on Big 3), for 39 % fewer triangles. That isn't built, and neither its pictures nor its price are checked.
- **Not measured yet:** the price on a quiet machine.

## A gentler climb onto the reef, tried and closed

The adviser's step (b): the crest is too fast at the reef's edge because the floor climbs there 1 in 7. In the trial it climbed 1 in 14, on the reef's seaward side alone, and the follower read the climb over 24 m in place of 14. The code was a switch, `?reefClimb=gentle`, in 1cb659537; it is taken out again.

The coordinator's limits: the water through the crest at least 0.4 m/s slower at 2 and at 4 m from the white, the wave at most 0.25 m lower, whole for 10 s or more. Recorded in the sea without a surfer; the water's own pace is reckoned with the crest's travel here, and stands beside its value with `?steepPace=half` where both were taken.

| Wave (from its first second in the recording) | Reef | Height, middle | Whole | Through the crest at 2 m / 4 m, middle |
|---|---|---|---|---|
| Big 1, 55.5 s | today | 1.85 m | 12.5 s | 5.3 / 5.3 m/s (half: 4.3 / 4.6) |
| | gentle | 1.72 m | 12.3 s | 3.9 / 4.7 (half: 3.3 / 4.0) |
| Big 1, 69.9 s, the next one | today | 2.05 m | 12.9 s | 5.0 / 5.5 |
| | gentle | **1.75 m** | 13.0 s | 2.3 / 3.1 |
| Big 1, 83.5 s, its first 6.5 s | today | 1.90 m | | |
| | gentle | **1.62 m** | | |
| Medium 1, 24 to 50 s | today | 1.15 m | 13.3 s | half: 2.7 / 2.0 |
| | gentle | 1.05 m | 11.6 s | half: 2.3 / 2.3 |

The water does get slower on Big, by 2.4 to 2.7 m/s in the second wave. But the two later waves are 0.30 and 0.28 m lower, more than the 0.25 m that were agreed. On Medium nothing is gained at 4 m. Big 2 was not recorded and no pictures were made.
