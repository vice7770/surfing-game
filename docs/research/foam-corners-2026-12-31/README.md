# The same foam, drawn in a better order (31 December 2026)

*Claude Opus 5.6, on `claude/foam-corners` from 57175ec82. Two switches, both off at first: `?foamFirst=on` and `?foamNear=on`.*

## What it gives

The owner's words after playing: "foam causes the game to have unstable fps causes really big drops". Since then a guard makes the picture softer at big waves.
This work gives part of the sharpness back, and the picture is the same.

- **It saves 2.2 to 2.8 ms of each picture in the seconds with thick foam**, more than half of all that the foam costs there (3.9 to 5.0 ms). The order asked for
  1.5 ms.
- **Played as the owner plays, the picture is 4 to 5 % wider in the mean** (0.803 of the full width became 0.843: a tenth more pixels) on four seas, at the same 60
  pictures a second. The guard went one step less far down on every sea.
- **The look is the same.** Of 4.5 million pixels at most 18 are more than 6 of 255 off, and none in a held picture more than 30.
- **What it doesn't give:** with little foam in the picture it saves nothing. Over a whole session it is 0.4 to 0.7 ms a picture. The guard still has to act at big
  waves: foam is only one part of what fills the card there.

![The crest, today and with both switches](crest.jpg)
![The ride, today and with both switches](ride.jpg)

## What was wasted

The order's name was "the pieces' corners", because an older table seemed to say that they cost 3.7 ms. It says the opposite: with the corners worked out and no
pixel drawn, 3.7 ms were *saved*. Leaving out the corners' own work (water height, shade, light, the sheet's means) brought
-0.4 to 0.6 ms on a busy machine, no more than the reading's own error. So the
pixels had to get cheaper, and two things were worked out only to be covered:

1. **The water under the foam.** The solid water (the steep face and the deep water) was drawn first and shaded in full, and then the foam covered it.
   `foamFirst` draws the foam before it. The card then leaves out every pixel of water that has foam before it.
2. **Foam under foam.** The pieces came in the order of their places in the ring, near and far mixed, so each pixel of the foam was worked out about 3 times
   (2.9 to 3.4). `foamNear` lists them from the nearest to the farthest, and it is 1.6 times (a perfect order: 1.1 to 1.2).

Both are solid and every piece writes how far each of its pixels is, so no order changes what one sees.

## How it is built

- **`foamFirst`:** the pieces' `renderOrder` is -3 in place of -0.35 (`FoamLive.drawFirst`, called before each picture). Before the pieces are drawn, the water settles
  what it otherwise settles before its own first draw (`WaterSurface.placeFor`), because the pieces read it too. **With the glow on it turns itself off:** the glow reads
  from the picture's alpha what may shine, and a piece leaves that as it finds it. Before the water it would find the sky's, which never shines.
- **`foamNear`** (`foamNear.ts`): 64 shells round the eye, each deeper than the one before by the same share, laid over the distances where most of the foam one sees
  stands. Six small passes count the pieces shell by shell in place of today's three, and the list is read from them. It is made for each picture, from that
  picture's own eye, so no list is ever a picture old. A wrong order would cost time and change nothing.
- Low draws no live foam, so nothing changes there. Online rooms have no foam engine, so they never have either switch. The Wave Pool's tube reads both switches too.
- `foamFirst` and `foamNear` are in `PAGE_ONLY` (`scripts/stability-address.ts`): only the page reads them.

## The prices

The owner's M4 Pro, Chrome without a window, High, the Canyon, Big, midday, full size (2646 x 1718), both guards out of work, nothing else running. Milliseconds less than today
a picture, ± 95 %.

**Held:** the sea stands still at one moment of sea 7; 14 rounds of 6 pictures an arm, in chance order. (The near order was made on the processor here; the shells are the
same.)

| Moment (the foam's share of the picture) | Today | Foam first | Near to far, perfect | Both, 64 shells | No foam pixel at all | No foam |
| --- | --- | --- | --- | --- | --- | --- |
| Fallen in the white (12 %) | 15.5 | 1.35 ±0.12 | 0.67 ±0.17 | 1.90 ±0.07 | 2.85 | 4.18 |
| Fallen in the white (18 %) | 16.6 | 1.93 ±0.19 | 0.98 ±0.18 | 2.68 ±0.25 | 3.87 | 5.23 |
| Standing at its edge (7 %) | 15.6 | 0.70 ±0.06 | 0.33 ±0.07 | 1.03 ±0.07 | 1.63 | 3.32 |

**Running:** the game's own loop, wave after wave, 62 s a sea, 6,300 pictures. Every second picture is today's, the others take the arms in chance order; each is held against
the two pictures beside it, and the page's own thread is taken off ([arms.js](arms.js)).

| | No foam | No foam pixel | Foam first | Near to far | **Both** | The new list, no foam drawn |
| --- | --- | --- | --- | --- | --- | --- |
| Sea 7, seconds with thick foam (6 of 62) | 4.99 ±0.76 | 4.30 | 2.08 ±0.36 | 0.78 ±0.22 | **2.81 ±0.52** | 4.95 |
| Sea 3, seconds with thick foam (12 of 62) | 3.92 ±0.54 | 3.26 | 1.78 ±0.34 | 0.43 ±0.15 | **2.22 ±0.39** | 3.95 |
| Sea 7, whole session | 0.97 ±0.17 | 0.76 | 0.44 ±0.10 | -0.01 ±0.06 | **0.44 ±0.14** | 0.88 |
| Sea 3, whole session | 1.29 ±0.21 | 1.14 | 0.65 ±0.13 | 0.07 ±0.06 | **0.68 ±0.16** | 1.27 |
| Sea 3, while standing | 0.63 ±0.19 | 0.33 | 0.13 ±0.14 | -0.08 ±0.09 | **0.02 ±0.14** | 0.51 |

- "Thick" are the stretches of two seconds in which leaving out the foam saves 3 ms or more.
- The last column against the first: the six passes of the new list cost no more than today's three, as far as this can tell (0.0 to 0.1 ms).
- One line of the near list was changed after this reading (its reach is held within bounds, `foamNear.ts`); the sessions and the looks below have it.
- **Why held and running differ:** where the foam is thick they agree (1.9 to 2.7 held, 2.2 to 2.8 running). The mean over a session is small because foam fills the picture only
  for some seconds of each wave. The held moments were chosen for their foam, so they must not be read as a mean.
- The order's line for the surfer (0.8 ms) is met in the held picture (1.03). Running, a standing surfer on sea 3 has almost no foam in the picture, and there is nothing to save.

**As the owner plays:** through the menus, Big, midday, 40 s, both guards at work, the start commit's game beside this one, the order turned round on seas 3 and 11. One run each.

| Sea | Mean width, today | Both | Pictures a second (least second), today | Both | Later than 20 ms, today | Both | Smallest width, today | Both |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 7 | 0.816 | 0.832 | 59.9 (58) | 60.0 (58) | 0.2 % | 0.1 % | 0.70 | 0.73 |
| 3 | 0.779 | 0.826 | 60.0 (59) | 60.0 (59) | 0.0 % | 0.0 % | 0.70 | 0.73 |
| 13 | 0.755 | 0.821 | 60.0 (58) | 60.0 (59) | 0.1 % | 0.1 % | 0.70 | 0.73 |
| 11 | 0.861 | 0.891 | 59.9 (55) | 60.0 (59) | 0.3 % | 0.1 % | 0.73 | 0.81 |

The guard lets the picture grow only after 45 s without trouble, so in 40 s it never grows: the heaviest second so far sets the width of all that follow.

## The look

Each moment is held and drawn with today's order and with both switches, at full size; the list is made anew for that eye. The eye of "low" and "beach" was put there in one
jump. Numbers are of 255; the line was a mean under 0.5 and 99.9 % under 6.

| Place | Mean | 99.9 % | The most | Pixels more than 6 off, of 4.5 million | The same without any foam |
| --- | --- | --- | --- | --- | --- |
| High, midday: own eye, low at the surfer, from the beach (9 pictures) | 0.00000 to 0.00006 | 0 | 26 | 0 to 13 | 42,509 to 764,542 |
| High, sunset (6 pictures) | 0.00000 to 0.00005 | 0 | 24 | 1 to 18 | 43,520 to 1,530,522 |
| High, dawn (6 pictures) | 0.00000 to 0.00003 | 0 | 16 | 0 to 6 | 40,132 to 344,827 |
| High with the glow (2 pictures) | 0.00001 | 0 | 8 | 0 to 2 | 348 to 315,371 |
| Medium, much foam (1 picture) | 0.00000 | 0 | 2 | 0 | 427,300 |
| Medium, little foam or none (6 pictures) | 0.00000 to 0.00006 | 0 | 6 | 0 | 0 to 47,176 |
| The Wave Pool's Peeling tube, High, midday and sunset: own eye, and right at the foam (8 pictures) | 0.00000 to 0.00001 | 0 | 9 | 0 to 1 | 14,279 to 1,047,563 |

- **No strip:** in each picture the worst of 48 x 30 parts is at most 0.012 off in the mean. (Once 0.054, at Medium from the
  beach, and just as much with no foam at all: something else had moved there.)
- **No flicker:** 60 pictures one after the other, twice on High (once from the second in which a new ride starts). From picture to picture today's changes by 21.5207 in the mean, the new
  one by 21.5207; and 19.9840 both. The two differ by more than 6 on 3 to 10 pixels a picture, by 35 at the most. The same at Medium and, twice, in the pool. (Reading
  a picture back takes long, so these pictures are not a sixtieth of a second apart, but further.)
- **What lies between:** before the foam there is only the sky now. In the pool all the water is see-through and came after the foam already, so `foamFirst` changes nothing there. The thin wash, the groove, the spray, the crest's spray, the splash, its veil and the whitewater are see-through,
  and three draws all of that after everything solid, as before. The surfer, the board and the sand come after the foam in both orders.

## What failed on the way

- The first reading of the running picture counted for nothing: it moved the pieces on without new births, so the foam had died after a few seconds. The one above lets the game run.
- The second gave its arms in a fixed order; they fell in step with the sea's own rhythm, and 1.6 ms of the page's thread landed on the same arm each time. Chance order cured it.
- In the pool the first look showed up to 1 % of the pixels off. It was my page tool: its copy of today's list read the water from the wrong map (the pool's stands in
  `foamLanes`). With the right one the two are the same.
- Shells of a fixed reach (1 to 60 m) need 256 to do what 64 fitted ones do. "So many decimetres behind the nearest piece in this part of the picture" is no better than 16 fitted shells.

## Not checked

- **The price in the pool and at Medium**: only their looks.
- The owner's screen, and a slower computer. On the M1 the pixels cost more and the new passes too; only a reading there can say how that ends.
- The sessions ran once each. All four go the same way, but the size of the gain is only roughly known.
- A turning board's wall of foam (`SnapFoamPieces`) keeps its place after the water. It is solid too and could go first in the same way; it is there for moments only.

## Another idea of the same kind, not built

**The sky behind the water.** `PhotoBackground` is drawn first of all, over the whole picture, and never asks for depth. The water, the foam and the sand then cover more than half of it. Drawn after
everything solid, at the farthest depth and asking for depth, only the sky that one sees would be worked out; what is see-through comes after all that is solid anyway. I have no number for it: it is one look into a photo, so my guess is a few tenths of a millisecond at full size, at every moment and not only at the waves. It could be measured in the same page in a few minutes.

In the foam itself little is left to take by order: with both switches 1.0 to 1.5 ms of its pixels remain where it is thick, near what the foam one really sees costs.

## The living docs

`how-the-surfer-moves.html` names no line and no number that this change makes untrue: it names three lines of `src/game/PhysicalMode.ts`, and none has moved.

## Checks

The types are clean. The tests beside the code pass (206 in 26 files; the whole suite is main's to run): the near list against today's, piece by piece, on the processor (`foamStand.test.ts`), and the switches with the order under the glow (`foamOrder.test.ts`).
