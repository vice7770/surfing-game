# The light and the wet shine on the surfer (`?riderLight=sea`)

*30 December 2026, Claude Opus 5.6, branch `claude/rider-light` from 83e64731d. Off by default, drawing only. The owner (18:24 UTC): "the surfer look
less reflective than the environment around them".*

*Later changes of this light sit on `claude/suit-surface` and act with this switch alone too. Three are in "Repairs of 31 December" below: the glowing patch at the toes, white
boards, and lighter wet skin. Two are in `docs/research/suit-surface-2026-12-30/README.md`: a relief on the wet deck, and 6 % more of the sun's glint light on the surfer. The tables
from here to "What is built" were read before them; wet skin is about a fifth brighter now.*

## The answer

The surfer and the board were lit by a photo of the sky alone, three times over at midday, and mirrored only that photo. With the switch they stand in the light
of the place they are in and mirror it: the wave beside them, the white water, the board, the sand.

- **What is better:** the grey veil over the wetsuit is gone, it is black with narrow bright streaks as on the owner's photos; skin is brown and warm instead of pale; the
  board is white and shows the surfer's shade; the shine stands far more clearly over what is under it (from 3 m at midday: suit 140 times instead of 14, light skin 10
  instead of 2.7).
- **Where it is best:** at sunset, and from 3 to 6 m.
- **What it does not give:** at midday, from the game's own camera, the suit still reads mostly as black, with a streak or two. The sun stands in front of that camera
  then, and few places on a body mirror it towards us. The brightest hundredth of the suit is about as bright as today's in plain light (1.09 against 1.14), not brighter.
- **Price** from the game's camera: 0.11 ms on High at its own size (2646 x 1718) and 0.11 ms on Medium at 1954 x 1269; the limit was 0.15. Read again on
  31 December with the last build at another moment of the ride: 0.18 on High, over the limit, 0.10 on Medium at the owner's 1512 x 982, 0.06 on Low (the table is in the suit's README).

## Beside the owner's photos

Counted by the coordinator on the pictures as displayed, all shrunk to one body size, on the masks of the surfer. "Shines": brighter than 0.1 of white.

| | middle of the suit | share of the suit that shines |
| --- | --- | --- |
| three photos of wetsuits in top turns | 0.0034, 0.021, 0.0066 | 6 %, 11 %, 1 % |
| today, game's camera, midday and sunset | 0.033 and 0.011 | 23 % and 14 % |
| new, the same | 0.0030 and 0.0018 | 5 % and 4 % |

| | middle of light skin | share over 0.2 of white |
| --- | --- | --- |
| three photos of bare skin | 0.16, 0.052, 0.085 | 36 %, 2 %, 16 % |
| today, midday and sunset | 0.27 and 0.14 | 65 % and 19 % |
| new, the same | 0.074 and 0.055 | 10 % and 10 % |

A real wet suit is black with narrow streaks on 1 to 11 of 100 of its area. The new one is that, at the dark end of the photos; today's grey sheen over a quarter of the suit is
on none of them. Two limits: the photos mostly show the side the light falls on, ours the shaded one; and photos are sharpened and contrasty, so only the size of the gap counts.

## The order's table again

Linear light from the pictures, the surfer's back, 3 m away, High. In each cell today and **new**.

| | brightest hundredth over the middle | bright (95 %) over dark (5 %) |
| --- | --- | --- |
| photos: skin | 2.9 to 6.3 | 10 to 43 |
| photos: wet suits | 26 to 94 | 11 to 30 |
| light skin, midday | 2.7 and **10.0** | 12 and **29** |
| light skin, sunset | 4.7 and **9.6** | 31 and **45** |
| dark skin, midday | 10.5 and **60** | 55 and **52** |
| dark skin, sunset | 26 and **73** | 102 and **107** |
| suit, midday | 14 and **140** | 112 and **226** |
| suit, sunset | 49 and **273** | 373 and **872** |

The suit goes past the photos because its middle is so dark (0.003 to 0.005 of white), not because the streak is too bright.

Middle of the back over the white water in the same picture (photos: skin 0.21 to 0.31, suits 0.01 to 0.03), today and new, read with the first build: light skin at midday 0.81
and 0.21, at sunset 0.84 and 0.33; suit 0.15 and 0.01, 0.10 and 0.01; dark skin at sunset 0.15 and 0.04.

**The streaks from the game's camera**, brightest hundredth in plain light (before the display's curve). "Water" is the brightest hundredth of the sea and foam round the surfer.

| | today | new | water |
| --- | --- | --- | --- |
| suit, midday | 1.14 | 1.09 | 1.18 |
| light skin, midday | 0.82 | 1.13 | 1.18 |
| dark skin, midday | 0.48 | 0.69 | 1.18 |
| suit, sunset | 2.77 | 1.55 | 0.31 |
| light skin, sunset | 1.48 | 1.80 | 0.31 |
| dark skin, sunset | 1.25 | 1.69 | 0.31 |

**The outline against the water** (distance in colour, game's camera; head, front arm, rear leg): nothing falls under half of today's. The change of kind is real, though: limbs on
the shaded side go from lighter than the water to about as light or darker.

**What lights the side towards the beach**, at chest height: at midday the sky, straight and mirrored by the sea, 64 %, the water's own colour 23 %, white water and spray 13 %;
at sunset 81, 14 and 5 %. No sun reaches it: it stands behind the wave.

**The Wave Pool at midday, sun behind the surfer**, middle over the white water in plain light: light skin's face 0.17 to 0.08, chest 0.18 to 0.085, dark skin's face 0.043 to
0.023. Half of today's: the sky is a third of what it was, and the pale floor gives a part back. The pool's own fill light (`applyPoolBounce`) is 0 under the big-wave light,
with the switch or without.

**Flicker**, share of the surfer that jumps for one picture and comes back, 63 pictures in a row, today and new: suit at midday 0.85 and 0.37 % (3 m), 3.17 and 1.35 % (game's
camera); dark skin at sunset with a fall 5.06 and 3.22 %, 8.80 and 6.28 %.

## What is built

One piece for skin, cloth, hair and board: `src/scene/water/placeLight.ts` works the place out on the card, `src/scene/character/riderLight.ts` puts it into the
surfer's programs.

1. **The place** (64 x 64 cells of 19 cm round the surfer, and 64 x 64 of 75 cm): how high the sea stands there as it is drawn, with the steep wall and the live
   foam's pile, how white it is, where there is sand, and what the board throws up. One picture brings the place, the next the light from it.
2. **Light on matt surfaces**: 24 x 24 directions at the feet and at the head, kept as nine numbers each (Ramamoorthi & Hanrahan 2001). Against a direct sum over the
   same directions, 28 ways to look at three colours: 0.010 off in the mean, 0.024 at worst, where the light is 0.3 to 1.7 (read before the directions were taken four at a
   time). It follows in 0.2 s, so nothing runs over the skin.
3. **The mirror**: one ray a pixel against the same heights, in seven steps; foam or water where it lands, the sky's photo where it misses; as wide as the lobe of the
   surface (GGX: half the facets lean less than alpha, the ray turns twice as far). Hair mirrors the light from that side, without a ray.
4. **Limbs and board shade each other**: twelve bars and one strip (Quilez, "capsule occlusion"; Iwanicki, "Lighting Technology of The Last of Us", SIGGRAPH 2013), and
   they give back their own colour (Jimenez and others 2016).
5. **The film of water**: n = 1.33, so 2 % straight on, over all that is wet. Under it skin and neoprene keep 0.09 of their own mirror (1.45 against 1.33). What lies
   under loses only what the film throws back (Kulla & Conty 2017). Between the wax's bumps the deck is glossy, the wax stays matt. The two emergency cuts of
   `surferMaterial.ts` (`looksDown`, `runs`) are out with the switch on.
6. **A highlight smaller than a pixel** is widened, not lost (Tokuyoshi & Kaplanyan 2019). Checked against the same picture at four times the resolution, before point 8: the
   surfer's whole light is kept to 95 %, the brightest hundredth to 80 %; today's program has 81 % there.
7. **One sun and one sky with what is beside the surfer.** At sea the white water's own shares of them at each hour (`MOOD_HOURS[...].foam`): `riderSky` goes from
   3 to 1 at midday, 1.8 to 0.8 at dawn, 1.4 to 0.75 at sunset, and the sun to 0.6 and 0.5 at dawn and sunset. On the beach the sky the sand is drawn with.
8. **One factor for the sun's glints** (the coordinator's decision). The sea draws them 2.4 times brighter than its lobe at midday, 1.5 at dawn, 1.3 at sunset
   (`waterMoodGlint.x`). The sun in the film of water on the surfer has the same factor, from the same uniform; not the sky's mirror, not the sun's plain light, not what is dry,
   not on the beach. This is the game's look, not physics, and the sea's whole rule is `2.4 L^2 / (L + 20)`, which gives wide lobes less: by it skin's runs would have about 1.7
   and the suit about 0.7.
9. **A limb seen through the water** has the same sun and sky as the limb above it (`withRiderLimbs`; before, the water's program had 3 times the sky written in).
10. **The bed's light**: over a shallow bed the sea sends back more, by the water's own formula (`waterBodyReflectance`) at the depth under the surfer.
11. **From far away less**: beyond 6 to 8 m from the camera five bars instead of twelve, and the board without a ray.

Choices that have no source: how soon the light follows (0.2 s), the bars' thickness, the distance of point 11, the film's roughness on skin (0.22 in runs, 0.38 between them) and on
cloth (0.34 at least), read off the owner's photos: soft streaks a finger wide. A smoother film on the suit (0.26, 0.20, or only in runs) was tried and changes next to nothing.

In online rooms the switch is absent.

## Repairs of 31 December

1. **The glowing patch.** Beside the toes the deck glowed inside a black ring, and the palm had a black dot, on every surfer. A bar that touches a surface took more than all of its
   light, up to 1.41 of 1, and the light went below zero. Now a bar takes at most the share it covers (`rlBar`). A test holds the formula: the old one gives 1.16 there and
   fails.
   Light below zero was then searched for by numbers, on ten pairs of surfer and piece, each from 13 sides at midday, 3 m and 1 m away. None was found: in the duck dive (two steps), coming up out of a long dive (three), in the
   Wave Pool (one), and on the build before the last also lying, standing and in the low turn, there at sunset too. The same for five pairs walking and sitting on the sand (six pictures each). A fall
   (0.1, 0.5, 1.1 and 1.7 s after it began): none either. What is nearly black there is the inside of hems, trouser legs and creases. A dark oval on the board beside a hand, seen in the pose
   after the long dive, is not in the fall; in that pose it lies under water and cannot be seen. It is probably the contact shade of a forearm on the board; that was not proved.
2. **White boards.** The new light showed the resins as yellow. They are: `designPixels` writes linear values into a map that is read as sRGB, so every board colour is darkened
   twice. The classic deck's blue is 0.62 of its red, where the list means 0.81. Today's light, three times the sky, washes that out. With the switch on the near-white resins of four designs
   are painted as neutral whites, about as light as they were (`whiteResins`); spray, coral, mint, dark rails and stringers stay. Switched off, the board has its old colours back, held by a
   test. The double darkening itself is left alone, because off must stay as it is.

   | blue minus red, as shown, step 780 | today | new light before | new light now |
   | --- | --- | --- | --- |
   | deck at midday | -8 | -20 | -5 |
   | its lower edge | -17 | -41 | -7 |
   | deck at sunset | -23 | -27 | -2 |
   | its lower edge | -39 | -46 | -2 |

   White water in the midday picture has +3 to +18. In the shade of the body at sunset the deck is still warm: -18, before -54.
3. **Wet skin.** `surferMaterial.ts` multiplies wet skin by 0.84, as it darkens wet cloth. A film of water makes rough matt things darker, because it throws light back into them (Lekner & Dorf
   1988, "Why some things are darker when wet"; read in its abstract only). Skin does that inside its own smooth surface already. With the switch on it keeps its colour, the same for all
   five surfers. No measurement of wet skin in visible light was found, and sources on soaked skin disagree, so this rests on the reasoning and on the photos below.

**Skin beside the photos.** Brightness over the lit white water of the same light, the mean of the brighter half; two surfers with light skin. The photos were read from boxes set by hand; other people, other days.

| light skin | photos | today | new light now |
| --- | --- | --- | --- |
| face, side in the sun, midday | 0.42 to 0.59 | 0.52 to 0.78 | 0.23 to 0.43 |
| back in the sun, midday | 0.25 (one), trunk 0.40 (one) | 1.13 to 1.18 | 0.81 to 0.88 |
| foot in the sun, sunset | 0.62 to 0.73 | 1.45 to 1.58 | 0.82 to 0.97 |
| face away from the sun, midday | none alone | 0.37 to 0.44 | 0.10 to 0.14 |
| foot away from the sun, midday | none alone | 0.55 to 0.74 | 0.16 to 0.25 |
| face away from the sun, sunset | none alone | 0.39 to 0.43 | 0.18 to 0.21 |

- **Back and feet in the sun: nearer to the photos.** Today's are brighter than the white water beside them, which skin cannot be. The new ones are still brighter than the photos'.
- **The face in the sun: no clear winner.** One of today's two is in the photos' range and one above it; of the new ones one is in it and one is well below.
- **In the shade: the new skin is dark.** On whole bodies in the photos the darkest quarter has 0.03 to 0.11 and the middle 0.14 to 0.46. With the sun behind the surfer the new face lies at that
  dark end, today's in the middle.
- **The darkest skin** has 0.01 of the lit white water in the middle of the shaded face, today 0.05. That is about what a skin that gives back a twentieth of its light has in that shade, and brow, cheek
  and shoulders still carry the shape. There is no photo of skin that dark to compare with.

## Price

Whole pictures until the card is done, today and new in random order, the machine quiet (30 December, 21:15 to 21:17 UTC), M4 Pro, the game's camera.

| | today | new | difference, middle half of the pairs |
| --- | --- | --- | --- |
| High, 2646 x 1718 (its size on the owner's screen) | 14.93 ms | 15.01 ms | +0.11 (0.06 to 0.14) |
| Medium, 1954 x 1269 | 7.10 ms | 7.21 ms | +0.11 (0.09 to 0.15) |
| Medium, 2646 x 1718 | 9.94 ms | 10.14 ms | +0.20 (0.15 to 0.26) |

- Medium's own size on the owner's screen, 1512 x 982, was read on 31 December: 0.10 ms.
- The processor: 0.045 ms a picture for the place and its light, measured alone; the limit was 0.05. Whole pictures differ by 0.03 to 0.09, too coarse to say more.
- A camera 3 m from the surfer pays more, because the surfer fills the picture there: 1.9 ms at 2646 x 1718 in that window. The game's camera does not go there in a ride.
- After the window one thing was changed: every ray has seven steps again. Five from far away had saved nothing, and the choice made a near picture some 0.7 ms dearer (read with
  other work on the machine).

## What failed on the way

- Twelve bars, ten steps, a ray for each leaf of hair, and the whole place anew each picture: 0.54 ms. The hair alone was 0.25.
- A sharp cone for the mirror (alpha for its half width, not twice that): hard dark shapes on the back, at dawn most of all.
- Three's own rule for what a coat takes from what lies under it goes to 1 at every outline: a dark line round each limb.
- The sky of the sea for a walker on the beach: far darker than the sand they stood on.
- The deep water's colour under the surfer in the Wave Pool: faces a quarter darker than the pale floor allows.

## Weak points, and what was not checked

- At midday from the game's camera the surfer reads as darker first and as shinier second.
- Dawn loses the most shine: the brightest hundredth of light skin goes from 0.52 to 0.22 in the picture.
- The depth of the bed is taken at the surfer, one number for the whole place round them.
- Loose shorts keep today's thin film (0.07 of a coat); dry skin keeps its own mirror (0.028) as it was.
- The beach, the duck dive and all five surfers were looked at again on 31 December with the last build, there together with the suit's surface.
- Not checked: Ultra, other browsers than Chrome, the M1, the game's own underwater camera, an online room.
- Without `moodHours` the limbs under water follow the switch too.

## Off is today's game

- **The programs:** the 106 programs of a ride (sunset, High, the same moment), built from 83e64731d and from this branch with the switch off, have the same texts, vertex and
  fragment, to the letter (`40d5392ff1a5aac6` both).
- **The rides:** the quick stability run (27 processes, 26 rides, the address of the evening of 30 December) on 83e64731d and on this branch: every value of every ride is
  the same to the last digit; only the two readings of the clock (`seconds`, `spinUp`) differ. This branch's run is of the evening's state before its last three
  commits, which change shader text alone. Both runs end with 1 because the stored baseline of 15 December has other switches; that is so without this branch too.
- **The tests:** the 112 test files that touch what is changed here: 1,600 passed, 4 skipped, none failed; types are clean.

## Lines of the living doc that move

`docs/research/new-rider/how-the-surfer-moves.html`: line 486 `PhysicalMode.ts:3014` becomes 3019; line 988 `PhysicalMode.ts:3218` becomes 3223; line 2742 `PhysicalMode.ts:2670`
becomes 2673. No sentence of it speaks of the surfer's light.
