# Female surfers in Blender and Three.js

The branch `codex/female-surfers` starts at `287dcba17` on main. The models use the project's MakeHuman CC0 assets, MPFB and new procedural Blender geometry. The two CGTrader examples informed the art direction. No purchase, scan or third-party marketplace asset is needed.

![Game meshes in the studio, with coral and teal rash guards](gallery.webp)

## Inspect on another machine

With the branch checked out, run `npm ci` and `npm run dev`. Append `/character-sheet.html?studio` to the local server address. Drag across the models or use the arrow keys to rotate. Close-up, Soaked and Wetsuit can be combined. The studio uses the actual game materials and a static board-carrying pose. It scales the display boards to 87.5% for the grip. The boards used in play are unchanged.

In the game, pick Female, Look 1 or 2, then Rash guard and surf shorts. The new default applies to fresh settings. An existing vest selection now uses the new women's outfit. Existing wetsuit selections are respected. The coral and teal colours are both available in the picker.

## What changed

- Shoulder, arm, leg and facial sculpts are in `scripts/assets/surfers.json` and `shape-faces.mjs`. Body heights remain 1.654 and 1.657 m. The existing Mixamo skeleton and ride code drive both models.
- `surf_ties.py` projects a fitted hair shell against each sculpted head and generates twists and a low ponytail. Each has a matching Soaked morph. Only the finer layer disappears on the distant body. Leaving anisotropy off these two cuts avoids bright flashes at the narrow root UVs.
- Fabric relief, seams, sun spots and eye shading run in the character materials. The garments use the game's coverage masks. The folds are surface shading and stay attached to the skin. They do not simulate moving cloth.
- The studio is in `src/dev/surferStudio.ts`. Static previews used standing and prone poses. No ride or physics change is part of this work.

The original is on the left in each row and the revision on the right, under the same sky.

![Portrait comparison](faces.webp)

![Standing on the board](riding.webp)

## Render cost on Apple M1

The table gives median GPU time per isolated draw of the whole surfer in headless Chrome with ANGLE Metal. The test used a 960 × 720 antialiased canvas, the midday environment, a directional light, a standing pose, a dry ocean contact map and a 2048 px texture cap. Each result pools 24 interleaved batches of 12 renders timed with WebGL disjoint timer queries after warm-up. The old models wore full suits and the new ones wore rash guards. The camera distances were about 3.5 m and 9.5 m. The board, sky background, shadows, waves and other players were excluded. This does not measure total frame rate or CPU animation costs.

| Look | Distance | Original triangles | Revised triangles | Original GPU ms | Revised GPU ms |
| --- | --- | ---: | ---: | ---: | ---: |
| 1 | Near | 34,874 | 55,346 | 1.104 | 1.564 |
| 2 | Near | 34,708 | 59,346 | 1.150 | 1.581 |
| 1 | Far | 11,286 | 11,846 | 0.508 | 0.544 |
| 2 | Far | 11,120 | 12,386 | 0.509 | 0.533 |

Near draw calls went from five to six. Far stayed at five. The two packed files together grew from 2.60 to 3.00 MB. The small far differences are within the run-to-run variation.

## Rebuild and review

The committed GLBs are ready to use. To regenerate, use Blender 5.2 with MPFB enabled and the MakeHuman system asset pack available. From a fresh checkout the following commands rebuild only the women. The packer processes all existing raw models in `scripts/assets/.build`, so check that directory before a partial rebuild.

```sh
/Applications/Blender.app/Contents/MacOS/Blender --background --python-exit-code 1 --python scripts/assets/build_surfers.py -- surfer1 surfer2
node scripts/assets/pack-surfers.mjs
npm test -- scripts/assets/surferAssets.test.ts src/scene/character src/game/SurferChoice.test.ts src/scene/RemoteSurferViews.test.ts src/ui/SurferCard.test.ts src/game/Settings.test.ts --maxWorkers=2
npm run build
```

For the next realism pass, judge the eyes and gathered hair in side light, the shirt at the waist in a low stance, and how the wet ponytail clears the shoulders in motion. The expression is still fixed and individual locks remain visible up close. Full-game performance on the M4 remains unmeasured.
