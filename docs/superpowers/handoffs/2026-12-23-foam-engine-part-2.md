# Canyon foam engine, part 2: a proposal

*The builder (Claude Opus 5.6), 23 December 2026. Beside the [plan](2026-12-21-canyon-foam-engine.md) and
[the notes](../../research/foam-engine/README.md). Built the same day, steps 1 and 2 below; what was built and measured is
in the notes. It differs from this proposal in one thing: the head is one unbroken sheet along the crest, not 4 m pieces with torn
ends, because separate pieces showed as a row of even fingers.
Part 2b, the same night, replaced the rays below by an outline that follows the slice's own folds.*

**The goal (plan Q19, Q29 step 2):** one stretch of crest in the game with a white head that rolls over and folds under
itself, on the moving wave, driven by part 1's sections. The test piece is part 1's: x −155.5 to −146.5, steps 142 to 846.

## The asset

One piece is 4 m of crest with torn ends. Its mesh is an open sheet, 32 points along the crest by 48 around the section
(1,536 points), always joined the same way. The motion is two textures, one column a point and one row a frame:

| Texture | Format | One 1.5 s loop at 30 frames a second |
| --- | --- | --- |
| Where the point is: along the crest, ahead of it, above the water, in shares of the head's height | RGBA16F | 540 KiB |
| Its normal, and how open the foam is there | RGBA8 | 270 KiB |

Fifteen pieces (five studies, three forms each) come to about 12 MiB on the card, well inside the plan's 96 MiB. A small
JSON beside each gives its crest line, waterline, direction, metres, frame rate, and the frames of touchdown and turnover.

## On the live wave

- **Place.** Part 1 gives each metre its crest, foot, direction, pace, stage and age. A piece covers four columns; its
  points are laid out between their crest and foot, so it bends with the crest and stretches with the foot.
- **Height.** The base is the water as drawn, read in the vertex shader as the raised front does, with the steep pocket's
  shift. The points above it stand up from the water's own slope.
- **Turn.** The frame follows the distance the crest has run, not the clock, so the head rolls instead of sliding.
- **Size.** Thickness follows the slow store and the first throw the burst. Section power also picks weak, medium or heavy
  and blends two of them.
- **Joins.** Neighbours overlap by a metre with different forms (`variant`) and starting frames. Two loops half a length
  apart cover the seam of each loop.
- **Old foam.** Under a live head today's raised front and clumps are held back, column by column, and only once the
  textures are in. The water's white stays: part 1 found that it is nearly all of the white there now, so without a look
  at that shading the head will sit on flat white paint.

## Texture units

The head is its own program, so the water's full 16 are not touched. It needs about 7: water heights, two motion
textures, a second pair to blend, the churn tile, and the sky's light. A test should count them.

## A shape without Blender

**Yes, as a stand-in.** `clang` and Python with numpy are on this Mac. I would write one small particle water simulation in C
(FLIP): a tank slice 6 m long, 3 m high and 4 m wide, cells of 5 cm, a bore pushed in from one end at the section's
own height and pace. That is about 0.6 million cells; I expect minutes a second of water, to be timed first.

The foam's outer face is then read from it as a grid of rays from a centre line that runs inside the head, 48 a section.
This keeps the points joined the same way in every frame, and it can hold one fold. It cannot hold a deep curl
that a ray would cross twice; there the sheet closes over it. That is the weak place, to look at first.

| | Own simulation | Blender |
| --- | --- | --- |
| Can start | Now | When the owner allows it |
| Shows | Whether the head rolls, bends and joins; its cost | The same, with a better form |
| Lacks | Fine spray, art control, an editable source | Nothing the plan asks for |

The playback, format and tests are the same for both, so nothing is thrown away but the shape.

## Order

1. A made-up rolling shape through the whole path, to prove place, pace and joins (no simulation).
2. The simulated slice in the same path. Pictures at weak, medium and strong power on the same form, spray off.
3. Stop for the owner: low and side view, today's foam beside the new head.

**Needed from the coordinator:** a word on whether part 2 may tone down the water's own white under the head, and a quiet
window for frame times at the end.
