# The new surfers

Two people rebuilt by script: the man in the place of `surfer5`, the woman in the place of `surfer2`. Their files lie in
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

1. `body_glb.py` (Blender): the body, its texture layout and its normal map. `lashes.py`: the lashes.
2. `openness.py` (Blender): how much light reaches the nostrils and the inside of the mouth.
3. `skin.py` (numpy): paints the skin by rule, with the roots before the hairline from the hair's own line file.
4. `shorts.py`, `sewing.py`, `hair.py`, `hairpaint.py`: clothes and hair.
5. `export_game.py` (Blender), then `../pack-people.mjs`: joins the near and far form into one file for the game.

To see them: `character-sheet.html?studio&surfers=new&backShape=human&who=surfer5&views=front,wet,behind,face,play` (`src/dev/peopleStudio.ts`).

## Known limits

- The mouth is closed at export (`close_mouth`: the two inner lip edges meet, the corners stay); the far form's coarser lips keep a gap of about 2 mm. The skin's colour is stored finer than the other pictures (`fine_picture`), or its dark lines turn olive.
- The mouth is neutral: there is no `Smile` or `SunSmile` yet, so the smile is missing where the surfer preview asks for it.
- Beard and brows are recognised by how dark the skin's picture is. That fits these two people; dark skin needs a mask of its own.
