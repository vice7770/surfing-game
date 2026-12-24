# Female surfers in Blender and Three.js

The branch `codex/female-surfers` starts at `287dcba17` on main. The models use the project's MakeHuman CC0 assets, MPFB and new procedural Blender geometry. The two CGTrader examples informed the art direction. No purchase, scan or third-party marketplace asset is needed.

![Both new skinned outfits in the game renderer](surfwear.webp)

## Inspect the second pass

Open `/character-sheet.html?studio&clear` for the two unobstructed poses above. Toggle **Boards** to see the carrying pose. **Close-up** and **Smile** let you inspect the relaxed riding face and the expression used in the picker. **Soaked** changes the cloth, hair and skin together. **Clay** shows the geometry in plain light with the transparent brow and lash cards hidden. Selecting Clay switches out of the wetsuit because that outfit uses painted coverage.

![Brows, lifted cheeks, lips and teeth with Smile on](smile.webp)

[Relaxed riding faces](relaxed.webp) · [Garment and face geometry in clay](clay.webp) · [Previous studio pass at ac7fc67aa](gallery.webp)

## Run on another machine

With the branch checked out, run `npm ci` and `npm run dev`. Append `/character-sheet.html?studio` to the local server address. Drag across the models or use the arrow keys to rotate. Close-up, Soaked and Wetsuit can be combined. The studio uses the actual game materials and a static board-carrying pose. It scales the display boards to 87.5% for the grip. The boards used in play are unchanged.

In the game, pick Female, Look 1 or 2, then Rash guard and surf shorts. The new default applies to fresh settings. An existing vest selection now uses the new women's outfit. Existing wetsuit selections are respected. The coral and teal colours are both available in the picker.

## Blender and rendering changes

- `surf_expression.py` combines the local MPFB facial targets with a cheek and upper lip adjustment. Eyebrows and lashes follow nearby skin. A small head-weighted mesh supplies the upper teeth and shaded mouth. `shape-faces.mjs` sculpts both absolute poses and recomputes relative offsets and normals for glTF. The exported smile starts at zero.
- `surf_kit.py` cuts and shapes one skinned garment mesh on each fitted body. The cuffs, turned hems, cloth thickness and larger folds are geometry. UV0 carries the weave and UV1 carries edge distance and inner hem shading. The shader adds stitching, fine creases and a repeatable dyed palm pattern. Both women retain the original outfit options and colour controls.
- The near surf outfit adds one draw. The lower-detail body and wetsuits skip the garment mesh. Both versions use the same wetness volume. This is fitted clothing without dynamic cloth simulation.
- Freckles, pore highlights and warmer colour on exposed skin fade with distance. Look 2 has sun-lightened hair and loose sections over one shoulder. The finer strands change shape with moisture. Both women still use the same player rig, heights and physical poses.
- The portraits are static expressions. Individual hair bundles and the outlines of the eyelids are still visible in close-up. Check the loose strands near the shoulder and the hems in deep crouches during play.

## Second pass cost on Apple M1

Each row compares `ac7fc67aa` and this refinement in the same Chrome session with both sets in rash guards. A standing surfer was rendered alone at 960 × 720 with ANGLE Metal, antialiasing, a midday environment, directional light, a dry ocean contact map and a 2048 px texture cap. Each median covers 24 interleaved batches of 12 draws after warm-up using WebGL disjoint timer queries. The camera distances were about 3.5 m and 9.5 m. Timing excludes the board, background, shadows, waves, other players and CPU animation. Full-game frame rate on the M4 remains unmeasured.

| Look | Distance | Prior triangles | Current triangles | Prior GPU ms | Current GPU ms |
| --- | --- | ---: | ---: | ---: | ---: |
| 1 | Near | 55,346 | 68,556 | 1.486 | 1.854 |
| 2 | Near | 59,346 | 73,794 | 1.480 | 1.941 |
| 1 | Far | 11,846 | 11,846 | 0.484 | 0.498 |
| 2 | Far | 12,386 | 12,386 | 0.492 | 0.510 |

Normal riding uses seven near draws and five distant draws with the surf outfit. A visible smile adds 508 triangles and one draw in the picker or studio. Both packed women together grew from 3.00 to 3.72 MB.

## First pass at ac7fc67aa

- Shoulder, arm, leg and facial sculpts are in `scripts/assets/surfers.json` and `shape-faces.mjs`. Body heights remain 1.654 and 1.657 m. The existing Mixamo skeleton and ride code drive both models.
- `surf_ties.py` projects a fitted hair shell against each sculpted head and generates twists and a low ponytail. Each has a matching Soaked morph. Only the finer layer disappears on the distant body. Leaving anisotropy off these two cuts avoids bright flashes at the narrow root UVs.
- Fabric relief, seams, sun spots and eye shading run in the character materials. The garments use the game's coverage masks. The folds are surface shading and stay attached to the skin. They do not simulate moving cloth.
- The studio is in `src/dev/surferStudio.ts`. Static previews used standing and prone poses. No ride or physics change is part of this work.

The original is on the left in each row and the revision on the right, under the same sky.

![Portrait comparison](faces.webp)

![Standing on the board](riding.webp)

### First pass cost on Apple M1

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
