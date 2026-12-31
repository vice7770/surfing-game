# The surface of the wetsuit (`?suitSurface=wet`)

*30 December 2026, Claude Opus 5.6, branch `claude/suit-surface`, on top of `claude/rider-light` d85d48158. Off by default, drawing only, made for
`?riderLight=sea`. The owner, 30 December, 18:24 UTC: "the surfer look less reflective than the environment around them"; 31 December, 00:34: "the entire suit was like a smooth
dolphic like skin, but the surf suit does have a rough texture", and "same with wetsuit tops".*

## The answer

With the light alone the suit was right in brightness but smooth as paint: one soft shine over a body without a surface. With this switch it is a rough wet knit: a wide dim
band of single points where the sun is mirrored, black beside it, folds where a joint is bent, seams, ribs on the shoulders and single drops.

- **What it does not give:** at midday, from the game's own camera, the surfer still reads as a dark figure on a glittering sea, with single white points on arms, thighs,
  hands and hair. The reason is below; it is geometry, not a missing light.
- **Fewer white points than today.** At the game's camera at midday the surfer in a full suit has 18 white points of 1,000, where today has 44. Today's sheen covers 29 % of the suit, and a
  black suit against the sun has none of that; even a suit wholly under water would not reach today's number (17.5). At sunset it is 18 and 32, and the sea beside has 7 to 10.
- **Price:** light and surface together cost 0.23 ms a picture on High at the game's camera, over the limit of 0.15; the coordinator took it knowing that. The surface's own part is
  0.04; the rest is the light's. Medium pays 0.13, Low 0.06. The table is under "Price".

## Why the sea glints and the surfer does not

Read from held pictures of a low turn at midday (sun 30 degrees up, camera 10.8 m away), step 680.

| what could take the glints away | what was found |
| --- | --- |
| shade on the body | the head shades the near shoulder, seen from the sun; the wave's own shade is not drawn on the body, and the water beside it is in the sun too |
| the highlight widened for the distance | 69 to 71 % of the glint light is kept, against the same picture four times finer; without the widening 83 %. A part was a fault and is cured (below) |
| too little film of water | it covers about .7 of the tops; not the limit |
| the mirror at the outline | .16 to .21 of white, the sea beside .11 to .18 on average: right |
| the sun's own factor | arrives in full (2.4) |

The cause is another one. Sun and camera stand nearly opposite each other, so only what lies within some 20 degrees of level can throw the sun to the camera. That is about 1 %
of the body in the sun at step 680 and 2.4 % at 740. The sea has slopes of its own on every hand's breadth, so some of them always fit. The surfer's water had slopes too, but
only as one wide dull lobe. Now they are drawn.

**The brightest place that the sun reaches on each part** (the angle is how far it leans from the slope that would mirror the sun into the camera; light in the picture, white
water in the sun is about 3.2):

| step | near shoulder | back | near thigh | near forearm | brightest hundredth of the sea beside |
| --- | --- | --- | --- | --- | --- |
| 480 | 15 degrees, 0.41 | 15, 0.41 (the same place) | 13, 0.24 | 13, 0.18 | 0.75 |
| 620 | 0, 2.35 | 11, 1.21 | 54, 0.02 | 24, 0.06 | 1.16 |
| 680 | 0, 2.82 | 44, 0.09 | 8, 0.48 | 15, 0.43 | 0.80 |
| 740 | 0, 0.86 | 20, 0.26 | 0, 1.08 | 0, 1.08 | 0.78 |

Where a place fits (under some 10 degrees) it is as bright as the sea's glints or brighter; where none fits it stays dark.

**White points from the game's camera** (brighter than .7 as seen) for each 1,000 points of the surfer, and the brightest hundredth of the surfer beside that of the sea around:

| | whole surfer | shoulders and chest | trunk | under sheen | brightest hundredth, surfer / sea |
| --- | --- | --- | --- | --- | --- |
| full suit, midday, today | 44.1 | 140.0 | 48.4 | 29.0 % | 0.84 / 0.90 |
| full suit, midday, the light alone | 15.3 | 38.1 | 0.4 | 11.4 % | 0.75 / 0.88 |
| full suit, midday, with this surface | 18.4 | 48.9 | 4.9 | 13.6 % | 0.79 / 0.88 |
| full suit, sunset, today | 31.7 | 151.7 | 87.4 | 19.0 % | 0.87 / 0.68 |
| full suit, sunset, the light alone | 15.7 | 57.8 | 52.0 | 8.0 % | 0.75 / 0.62 |
| full suit, sunset, with this surface | 18.2 | 72.7 | 61.2 | 8.6 % | 0.77 / 0.62 |
| zip jacket, midday, today | 2.7 | 0.4 | 0.1 | 16.3 % | 0.62 / 0.90 |
| zip jacket, midday, the light alone | 3.5 | 0.3 | 0.0 | 4.0 % | 0.53 / 0.88 |
| zip jacket, midday, with this surface | 9.2 | 48.8 | 8.1 | 6.0 % | 0.63 / 0.88 |
| zip jacket, sunset, today | 0.5 | 0.3 | 2.0 | 4.9 % | 0.52 / 0.67 |
| zip jacket, sunset, the light alone | 0.2 | 0.0 | 0.0 | 1.8 % | 0.39 / 0.62 |
| zip jacket, sunset, with this surface | 2.1 | 1.7 | 9.6 | 3.0 % | 0.46 / 0.62 |

The other two pieces, whole surfer at midday, today and with this surface: men's vest 75.2 and 19.5 (its painted shorts and bare arms shine most today), rash guard 3.1 and 5.6.
Under sheen: brighter than .1 of white in plain light. Three photos of wet suits have 1 to 11 % (counted in the light's round, where today's suit had 23 %, not 29).

The count knows how bright a point is, not whether it is a glint or a grey sheen.

**The shine's band**, all pictures brought to 6 mm a pixel, midday with the sun in front (share of the limb's width | brightest | the black beside it, 0 to 255 as seen):

| | upper arm | hips or knee | back or shoulder |
| --- | --- | --- | --- |
| photo of a wet suit | .23, 142, 16 | .31, 132, 10 (knee) | .21, 123, 10 (shoulder) |
| today | .15, 208, 9 | .26, 222, 35 (hips) | .27, 212, 63 (back) |
| with this surface | .21, 125, 5 | .38, 128, 12 (hips) | .42, 129, 45 (back) |

From the game's own camera at midday the sun stands behind the surfer and only thin rims shine: the brightest of the back is 108 today and 42 with the surface.

**The face in the shade** gets 1/5.1 of what white water in the sun gets in the same picture, from sky, sea and foam. Real shade is a fifth to an eighth. It was left alone.

## What is built

`src/scene/character/suitSurface.ts`, for the clothes with a mesh of their own through `clothMaterial.ts`, with two small pictures worked out at the start. No pictures or models from
outside.

1. **The cloth**, wet and dry (`suitGrain.ts`: a grain of 64 x 64 x 64 cells, worked out at the start, 1.2 MB on the card). The panels are laid out from three photos of the owner's:

   | on the suit | what is there | seen on |
   | --- | --- | --- |
   | body | a grain of about a millimetre and rows of pressed dots, 2.8 mm apart | wet full suit, standing; dark top |
   | shoulders of a suit | ribs, 3.4 mm apart, from the neck's seam down over chest, back and arms | wet full suit, crouching |
   | knees | pads with pressed rows, 3.5 mm apart | wet full suit, crouching |
   | lower arms and shins; a top's shoulders and arms behind a slanting seam | the same grain, flatter, without dots | dark top |
   | wrists and ankles; a top's hem | cuffs with a double edge | wet full suit, standing |
   | everywhere while it is wet | single round drops of 1 to 3 mm: few on a suit, more on a top | crouching suit; dark top |

   A knit drinks its water, so the film follows the grain and has no shape of its own. What of the grain is finer than a pixel goes into the width of the shine (Olano & Baker 2010,
   "LEAN Mapping"): near by the band is made of points, from afar it is the same band, soft, and nothing blinks.

   | what a player can choose | what it gets |
   | --- | --- |
   | full suit, spring suit | all of the above, where they cover the body |
   | men's vest | grain, dots, smooth shoulders, hem, more drops |
   | women's zip jacket | the same cloth as the suits instead of its old weave, smooth shoulders and arms, more drops; its folds, seams and hem are its own, as before |
   | women's vest (a rash guard with long sleeves) | a fine knit a third as deep, no dots, a thin dull film, few drops |
   | the vest's painted shorts, and the tight shorts under a woman's top | the rash guard's thin dull knit, few drops |
   | men's loose board shorts, skin, hair | as with the light alone; water runs on skin and hair |

2. **Folds** where a bent joint squeezes the sheet: elbows, knees, hips, armpits, waist, and over the back when the shoulders turn against the hips. A stiff sheet on a soft
   bed wrinkles at 2 pi h (E_sheet / 3 E_bed)^(1/3) (Cerda & Mahadevan 2003, "Geometry and Physics of Wrinkling"): 2.8 to 3.6 cm for 3 mm of neoprene. Their places are fixed on
   the suit in the rest pose, only their height follows the bend, so they do not swim.
3. **Seams**, 7 mm wide.
4. **Streams.** The water on skin, and faintly on a top's smooth shoulders, runs along the limbs, mostly level with a few steep edges. They are never
   narrower than 10 pixels (after Deliot & Belcour 2023, "Real-Time Rendering of Glinty Appearances using Distributed Binomial Laws on Anisotropic Grids": the pattern follows the pixel).
5. **From afar** (a pixel of 2.5 to 5 mm on the body; the game's camera has about 7) the water lies over the grain of every piece as a sheet, eight tenths of the way to one that covers it
   wholly; the mirror stays water's own, 2 %. A film that follows the grain is right from 3 m and too dull from 10 m, where nothing on it glints beside the sea. The last pixel before the outline
   is left out, for it blinks: how many pixels a place lies inside follows from the slope towards the eye over its change per pixel, which is twice that way on a round limb. A rash guard and
   shorts keep their thin film, a quarter of the suits'. The streams on skin go.

**Two changes sit in the light's own program** and act with `riderLight=sea` alone too:

- The wet deck has a relief of its own, so its shine breaks into streaks instead of one white patch.
- A highlight widened for the distance no longer makes the film shade itself more: 6 % more of the sun's glint light on the surfer (71 to 75 % kept; Tokuyoshi & Kaplanyan 2019 is
  the widening).

With the surface on and the light off the suit is a little greyer and more matt, with its folds. It was not tuned for that.

**Drops that hang** from an elbow, a sleeve or a hem are not built. They need a mesh of their own: some 40 small drops that follow the lowest points of the moving body, one more
program and one more draw call, and a rule for when they grow and fall. From the game's camera a drop of 4 mm is under a pixel wide.

In online rooms the switch is absent.

## Flicker

Pictures in a row, one step of 1/60 s each, a low turn at three moments (34 pictures each), the game's camera at 2560 x 1440. A point counts when it jumps by more than .08 and
back again while the body is carried along; the share of the surfer's points, per picture.

| | midday, 470 | 590 | 720 | sunset, 470 | 590 | 720 |
| --- | --- | --- | --- | --- | --- | --- |
| full suit, today | 1.00 % | 1.36 % | 2.19 % | 0.81 % | 1.28 % | 1.91 % |
| full suit, the light alone | 0.77 % | 0.91 % | 2.08 % | 0.44 % | 0.73 % | 1.35 % |
| full suit, with this surface | 0.74 % | 0.88 % | 1.95 % | 0.41 % | 0.68 % | 1.22 % |
| men's vest, today | 0.89 % | 0.91 % | 1.77 % | 0.70 % | 0.94 % | 1.47 % |
| men's vest, the light alone | 0.78 % | 0.92 % | 2.02 % | 0.46 % | 0.63 % | 1.09 % |
| men's vest, with this surface | 0.74 % | 0.90 % | 2.01 % | 0.44 % | 0.62 % | 1.12 % |
| rash guard, today | 0.83 % | 0.83 % | 1.89 % | 0.61 % | 0.74 % | 1.53 % |
| rash guard, the light alone | 0.71 % | 0.82 % | 1.83 % | 0.38 % | 0.50 % | 1.19 % |
| rash guard, with this surface | 0.73 % | 0.87 % | 1.93 % | 0.40 % | 0.57 % | 1.23 % |
| zip jacket, today | 0.92 % | 0.89 % | 2.00 % | 0.64 % | 0.75 % | 1.63 % |
| zip jacket, the light alone | 0.76 % | 0.86 % | 1.87 % | 0.39 % | 0.51 % | 1.22 % |
| zip jacket, with this surface | 0.82 % | 1.03 % | 2.11 % | 0.54 % | 0.79 % | 1.37 % |

The limit was at first the light alone, then (31 December, 04:46 UTC) today's look of the same piece. The full suit is under it at all six moments. The jacket is over it at three (at most
0.14 points of a hundred), and the coordinator took it knowing that. In this last reading the men's vest is over it at one (2.01 against 1.77; the light alone has 2.02 there) and the rash
guard at two, by 0.04.

## What failed on the way

- Round drops instead of streams: crumpled foil from 3 m.
- A relief half as strong again: hardly more points from afar, and like bark from 3 m.
- Streams 3.5 pixels wide from afar: the trunk blinked twice as much.
- Water in patches and streams on the neoprene, too: from 1 m wet leather or foil, from 3 m streaks like rain. On a wet suit the water has no shape but its drops.
- Ribs as cuts straight across the body: rings on the side of the neck.
- The jacket's own weave left under the new cloth: a clear film shows the noise of its picture, and the jacket was foil again. The film now lies on its folds, and on what is steep in
  the picture: seams and hem. What else is fine in it goes into the width of the shine.
- Two tries to make the jacket's grey back darker at midday: less of the cloth's own mirror changes nothing one can see; a flatter grain halves the band (.62 to .30 of the back), but the shine
  breaks into satin patches on the folds. Left as it is.
- A duller film on the jacket against its blinking (roughness up by .1, .2 and .35 from afar): no change. The jumps are not in the shine on its back but on the bright rim along the shoulders, and
  on the bare skin of hands and knees, where the streams run.
- The jacket without its film from afar: no more blinking than the light alone, and as few white points (3.7 of 1,000 at midday, the light alone 3.5, the film as it is now 9.1).
- A mask by the slope towards the eye alone, instead of by pixels from the outline: calm, but it takes the glints too.
- A sharper film on bare skin from afar: not one white point more, a little more blinking.
- Folds twice as strong: no more to see from the game's camera. They are 3 cm wide, about 5 pixels there, and lie on the shaded inner side.
- A film of 0.55 on the hair: more white points, but the head blinked twice as much. Single strands are thinner than a pixel.
- Folds counted from the side a limb is bent to: they jumped when that side changed. They are counted from a way that never changes now.

## Weak points, and what was not checked

- From the game's camera at midday the suit is darker than today, with fewer white points (above): the wide band is seen only with the sun in front of the surfer.
- The fold lines at elbow, armpit and knee are not seen from the game's camera in a low turn.
- The jacket's back is mostly grey-blue at midday, not dark blue beside a band.
- The cuff at the wrist is faint; the one at the ankle is clear.
- At 1 m a small smudge is left on the shoulder where the yoke's ribs meet the arm's.

**Looked at on the last build** (29265f42f, High, Chrome, M4 Pro), without a fault: all five surfers in four pieces each, lying and in a low turn at midday, sunset and dawn, and standing up at
midday; one man in the full suit in a duck dive at midday and in the Wave Pool at midday and sunset; ten pairs of surfer and piece sitting on the sand. The same man in
a fall, 0.1, 0.5, 1.1 and 1.7 s after it began, beside today's picture: no fault; at the last two he is under water and hardly seen.

**Not checked:** Ultra, other browsers than Chrome, the M1, an online room as played (that the switch is absent there is read in the code), the game's own underwater camera, every colour of
every piece.

## Price

Whole pictures until the card is done, four looks in random order (today a second time as the check), the machine quiet (31 December, 07:37 to 07:40 UTC), M4 Pro, midday, full suit,
step 680 of a held ride, build 29265f42f. Milliseconds, the middle; in brackets the middle half of the pairs.

| | today | light alone, more | light with this surface, more | today against itself |
| --- | --- | --- | --- | --- |
| High, 2646 x 1718, game's camera | 11.69 | +0.18 (0.13 to 0.21) | +0.23 (0.16 to 0.28) | 0.00 |
| High, from 3 m | 15.43 | +1.46 (1.41 to 1.51) | +1.61 (1.58 to 1.69) | -0.01 |
| Medium, 1512 x 982, game's camera | 4.51 | +0.10 (0.05 to 0.15) | +0.13 (0.08 to 0.16) | 0.00 |
| Medium, from 3 m | 6.54 | +0.60 (0.56 to 0.65) | +0.66 (0.63 to 0.71) | 0.00 |
| Low, 1134 x 736, game's camera | 1.99 | +0.06 (0.01 to 0.13) | +0.06 (0.00 to 0.14) | -0.01 |
| Low, from 3 m | 2.38 | +0.38 (0.33 to 0.43) | +0.44 (0.38 to 0.49) | +0.01 |

- The page's thread: 0.05 ms a picture more on High, 0.03 on Medium and Low, from the game's camera.
- On 30 December the light alone read 0.11 on High. This is another moment of the ride, and the light was changed since; which of the two makes the difference was not separated.

## Off is today's game

- **The programs:** a ride on High at sunset draws with the same 106 programs as 83e64731d, keys and texts to the letter.
- **The rides:** the ride program of the stability report, bundled from 83e64731d and from this branch: no line of it is changed or missing. Added are the drawing modules of the light and of
  the suit, one listener between them and the water's look, and two lines that add nothing to a sea's switches while both are off. The rides themselves were compared only for the light
  (30 December: the same to the last digit), not again with the suit.

## The living doc

`src/game/PhysicalMode.ts` has nine lines more than 83e64731d: two among the imports (from line 30), four among the switches (from 446) and three where a sea's switches are
applied (from 2863). "How the Surfer Moves" (version 187) names three lines of that file: 2770 moves by 6, 3103 and 3271 by 9. It names no line of the other files changed here, and
nothing else in its chain changes.
