# The steep face beside the white: how it was built

2026-12-23. The design is `STEEP.md` (branch `claude/canyon-reef`, `docs/research/canyon-reef-2026-12-23/`). This page says what the build changed in it, why, and what was measured. The game's switch is `?canyonFace=steep`: it needs `?canyonLine=reef`, is off by default and stays off online.

- Step 1, the map and what follows the wave: `src/wave/steepMap.ts`, `src/wave/SteepFaceTracker.ts`.
- Step 2, the drawn strip: `src/scene/water/steepGlsl.ts`, `src/scene/SteepStripMesh.ts`.
- Step 3a, the wall as a board feels it, without the sea: `src/physics/SteepPatch.ts`; and one Big and one Medium wave recorded from the game's sea to try it on: `src/dev/steepWave.ts`, `waves/`.
- The probes are in `probe/`: `record.ts` writes a sea (nothing drawn), `table.ts`, `still.ts` and `mesh.ts` read it, `gpu.ts` compares the shader with the map on the graphics card. `wave.ts` records one wave, `felt.ts` measures how the wall feels on it.

Not built: the wall in the ride's own sea (3b), foam and lip made for it, the surfer.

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
| 18 lanes, the outer two on each side always 0 | 20 lanes, the outer three | The strip's end is drawn from three lanes. With two, its last places still moved the water, and the seabed showed through a gap of about 9 mm |
| No limit along the shore | The share changes by at most 0.3 from one lane to the next | On Big 1 at 50 s the wall ended in a corner: 0.79 in one lane, 0 in the next |
| A white that stops keeps its face | Once a white has run with the shape and then stands still, no shape stands up again | By the shore shapes of about half the share stood up again behind the white's end (Big 1 at 72 s, Big 3 at 70 s) |
| The wall is lit by its own slope | The water's body and the foam are lit as a face of 31 degrees is; only the mirror sees the true wall | By its own slope the wall was navy and its foam purple |

## What is measured

Six recorded seas, nothing drawn, 60 steps a second (`probe/table.ts`). Medians while the shape is whole. Degrees: the lowest, middle and top third, then the steepest.

| Sea, wave | Whole | 0 m ahead of the white | 4 m | 8 m |
| --- | --- | --- | --- | --- |
| Medium 1, 2nd | 13.5 s, 6.0 m/s | 1.18 m; 26 / 45 / 59, 64; foot radius 1.9 m | 1.36 m; 23 / 39 / 50, 55; 2.8 m | 1.50 m; 15 / 22 / 23, 25; 6.8 m |
| Big 1, 2nd | 13.1 s, 7.9 m/s | 1.78 m; 30 / 54 / 72, 79; 2.1 m | 1.76 m; 24 / 45 / 61, 68; 2.6 m | 1.82 m; 15 / 27 / 33, 39; 7.1 m |
| Big 2, 3rd | 13.2 s, 7.3 m/s | 2.07 m; 31 / 55 / 73, 80; 2.3 m | 2.12 m; 26 / 47 / 51, 73; 2.9 m | 2.26 m; 17 / 30 / 41, 47; 7.2 m |

The face never crosses itself in any of the six. The shader puts the strip within 0.016 mm of the map.

The drawn mesh against the map: 99 of 100 cells within 3.3 mm (Medium 1), 3.8 mm (Big 2) and 5.9 mm (Big 1). The line was 5 mm. The worst cell is 46 mm off (Big 1, 50.0 s, share 0.19, a wave with two crests).

That cell is known and left: at so small a share the drawn surface still lies up to 29 cm from the sea's own, so a board there has to feel the drawn one too.

How many waves get it: Big 1, 20 to 140 s, has 19 waves over the reef, 7 of them 1.6 m high or more at the white. All 7 have the whole shape for 2 s, 6 of them for 6 s or more.

With the switch off nothing changes: three seas (Big 1 and Medium 1 with the owner's address, Medium 2 plain) are the same to the last byte as before this work, a surfer's ride in them included.

Open: on Big 1 at 58.5 s the share at the white falls to 0.39 for about half a second (seen with the short address; with the owner's whole address it stays over 0.8).

## The wall as a board feels it (3a)

`SteepPatch` answers what a point in the water finds of the wall: the surface, its slope, how deep the point lies square to it, the water's speed and its push. It asks a sea for two things only, its surface and its flow (`SteepUnder`).

- **The surface is the drawn one**, and its slope and its movement are taken from that same surface. So they agree where the shape is only partly there.
- **How deep** is measured square to the nearest surface. Close under the crest, where the nearest surface changes from the wall to the top, and where the shape fades, it goes over into the ordinary "straight up".
- **The water** runs up the wall and slows with the height it wins: q² = q0² − 2 g h, seen from the wall. Square to the surface it always moves as the surface does.
- **Where there is nothing of the shape** `touch` returns false and nothing is changed.

`SteepWave` plays a recorded wave as an ordinary `SurfWater`: `seek`, `advance`, `sampleAt`, and `later(0.3)` for the wave as it will really be 0.3 s on. `SteepPatch.ahead(0.3)` is what can be known of that beforehand. The recorded waves were made with the owner's whole address.

| | Medium 1, 27.9 to 46.9 s | Big 1, 54.3 to 71.1 s |
| --- | --- | --- |
| Share over 0.8 at the white | 13.6 s | 12.9 s |
| Height half way | 1.18 m | 1.93 m |
| The fastest water against the wall's own travel | slower everywhere | 0.7 m/s faster at most |
| Small masses without friction that slide up and down again | 52 | 66 |
| Seen from the white they keep their energy within, half of them / all | 2.3 % / 9.9 % | 12.9 % / 33.4 % |
| The same, less what the wall gives by growing, fading and changing its pace | 0.4 % / 0.8 % | 0.2 % / 1.0 % |
| `ahead(0.3)` against what came, half of the places / nine in ten | 1 cm, 0 degrees / 7 cm, 3 degrees | 3 cm, 1 degree / 9 cm, 3 degrees |

Energy is against half the square of the wave's pace. On a wall made by hand that keeps its shape it stays within 2 % with nothing taken off. Big's wall changes by itself, so on Big a surfer wins and loses speed that way.

The largest steps left, over half a millimetre of water: 1 cm in depth, 2.6 degrees in slope, 0.2 m/s in the water's speed.

One question costs 12 to 14 microseconds, on a busy machine. That is too much for the ride's budget of 0.3 ms a step if the board asks at more than about 25 places; to be cut in 3b.
