# The new surfers

Five people rebuilt by script, each in the place of today's surfer of the same number and with that surfer's skin tone, kind of hair, build and
age: the women `surfer1` and `surfer2`, the men `surfer3`, `surfer4` and `surfer5`. Their files lie in
`public/assets/surfers/new/` and load only with `?surfers=new` (`src/scene/character/surferFiles.ts`). They keep today's skeleton: the same
bones in the same places (`newSurfer.test.ts`).

## Without the switch

Everything is drawn as before, with **one named exception**: commit `4a912d7c5` gives today's hair its own colour under the water, where it
was drawn white. It is a commit of its own, so that it can be taken back alone.

Checked on 25 December 2026 against the build `e1f6fa2df` on the character page (all five surfers: the plain sheet, riding, the stances and the
women's studio, with the human back): the pictures are byte for byte the same. Some runs differ by up to 7 of 255 in a pixel; the old build
differs from itself in the same way. The page shows nobody under water.

## How they are made

Each script's header names its arguments. The fitted bodies, the clothes and the hair are passed on in a working folder outside the repository.

0. `fit_bodies.py`, `armpits.py` (Blender): the base body on today's bones, with the build and the face of `people.json`. `surfer2` (`woman`) and
   `surfer5` (`man`) are the first two; the others say whom they are `like` (`people.py`), share that one's mesh, point by point, and state only
   what is their own.
1. `body_glb.py` (Blender): the body, its texture layout and its normal map. `lashes.py`: the lashes.
2. `openness.py` (Blender): how much light reaches the nostrils and the inside of the mouth.
3. `skin.py` (numpy): paints the skin by rule, with the roots before the hairline from the hair's own line file.
4. `shorts.py`, `sewing.py`, `hair.py`, `hairpaint.py`: clothes and hair.
5. `export_game.py` (Blender), then `../pack-people.mjs`: joins the near and far form into one file for the game.

To see them: `character-sheet.html?studio&surfers=new&backShape=human&who=surfer5&views=front,wet,behind,face,play` (`src/dev/peopleStudio.ts`).

## Known limits

- The mouth is closed at export (`close_mouth`: the two inner lip edges meet, the corners stay); the far form's coarser lips keep a gap of about 2 mm. The skin's colour is stored finer than the other pictures (`fine_picture`), or its dark lines turn olive.
- The face is neutral in play. The menu's closed smile (`Smile`, `SunSmile`) is worked out in `smile.py` by the exporter; a file exported before it was there has none and stays neutral.
- The first two people's beard and brows are recognised by how dark the skin's picture is. The other three have a mask in the picture's fourth
  channel (1 skin, 0.8 bristles, 0.55 hair, 0.2 no light), which works on dark skin too (`surferMaterial.ts`).
- A fallen surfer who rolls over keeps the thighs and shins in their joints only with `?surfers=new` or `?turnOver=together`; the duck dive still
  folds a thigh too far.
- The price of `turnOver`: in the water the legs go round with the hips, so when the body rolls quickly the feet swing at the end of the leg.
  In the same 81 recordings with falls a foot moves more than 15 cm in one picture 5,634 times, 4,874 without it (16 % more): fallen 1,870 for 1,262,
  climbing back on 182 for 30, nothing else changes. The longest step is 0.44 m, 0.40 without it. In return the waist is wrung more than 50
  degrees in 33 pictures instead of 171, and a knee bends the wrong way 18 times instead of 950.
- The men's waistband is pale on its outside, by design. Under the water's surface it is drawn shifted and duller, as everything there is, so a sitting
  surfer's band can look as if it stood off the back. It doesn't: it stays as near the skin as it is sewn (`waistband.test.ts`).
