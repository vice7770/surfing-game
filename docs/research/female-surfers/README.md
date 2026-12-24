# Female surfers in Blender and Three.js

The branch `codex/female-surfers` starts at `287dcba17` on main. The models use the project's MakeHuman CC0 assets, MPFB and new procedural Blender geometry. The two CGTrader examples informed the art direction. No purchase, scan or third-party marketplace asset is needed.

## Zip jacket and portrait detail

Open `/character-sheet.html?studio&clear&zip` for both women. Use **Close-up**, **Soaked** and the arrow keys to inspect the tapered flyaways, skin variation, curved gussets and silver zip. The in-game **Zip jacket** choice uses a fixed navy and sage palette. Both women keep the original vest and shorts as their default. The unbranded jacket reuses the fitted Blender shell. Its panel seams and zipper are shaded relief, and the matching bottoms follow a curved bind-pose cut. The back is inferred from the front reference.

Each close model adds 28 wet/dry flyaways and 1,008 triangles over `fd3441c47`. The two bodies share one mipmapped 256² skin detail texture. In a static, boardless rash-guard comparison on M1 Chrome with ANGLE Metal at 960 × 720, median GPU time over 24 batches of 12 frames was 2.46 → 2.31 ms and 2.59 → 2.53 ms. The ranges overlap. Draw calls stayed at seven near and five far. This does not measure a full ride or M4 performance.

## Earlier studio views

![Open-eyed smiles in the studio](smiling.webp)

Open `/character-sheet.html?studio&portrait` to see the regular smiles. **Squint** switches both surfers to a second expression based on the bright-sun reference. Use **Smile** to return to the relaxed riding faces. Toggle **Soaked** and rotate with the arrow keys to inspect the hairline, side part and ends.

![The two sun smiles](sun-smiles.webp)

[Full poses with the sun smiles](sun-poses.webp) · [Wet hair in profile](soaked.webp) · [Earlier portraits](portraits.webp)

### Hair and expressions since af581f19c

- The first surfer has a rounded bun with smaller curl loops and loose strands at the temples. The second has a side part running back over the crown. Separate layers pass above the ear, frame the face and settle toward the neck when wet. The distant model keeps the main locks and omits the fine strands.
- Blender exports `Smile` and `SunSmile` as complete alternative poses on the body, brows and lashes. Both use the same relaxed base. The character picker uses the open-eyed expression. The studio adds the stronger squint at `/character-sheet.html?studio&portrait&squint`. Riding stays neutral. No automatic blinking or changes to the rider controls are included.
- The brighter expression lifts the cheeks differently on the two sides. The blonde surfer's lashes roll down with the closed lids. The skin shader adjusts the upper lid colour and adds subtle creases at the outer corners. Check the fine hair ends in side light and around the shoulder during deep turns. Individual groups of strands are still visible close up.

### Checks for the portrait update

The 131 focused tests and production build passed. In Chrome, the studio opened directly on the sun smiles, switched to neutral, then back to the sun smiles and the regular smiles. The dry and wet poses were checked from several angles, with separate standing and prone previews. No ride was recorded.

The table compares the previous commit and this update in the same three Chrome sessions using the M1 test described below. Each median pools 72 batches of 12 renders of a single stationary surfer with a neutral expression.

| Look | Distance | Prior triangles | Current triangles | Prior GPU ms | Current GPU ms |
| --- | --- | ---: | ---: | ---: | ---: |
| 1 | 3.5 m | 66,574 | 70,134 | 2.229 | 2.263 |
| 2 | 3.5 m | 70,856 | 73,654 | 2.222 | 2.525 |
| 1 | 9.5 m | 11,846 | 11,846 | 0.566 | 0.586 |
| 2 | 9.5 m | 12,386 | 12,296 | 0.555 | 0.544 |

Both still use seven draws near the camera and five at a distance. The two GLBs together grew from 4.06 to 4.55 MB. The largest measured change was about 0.30 ms for the blonde surfer close up. The smaller differences fall within the variation between runs. Full-game frame times on M4 remain unmeasured.

## Leg and fabric pass at af581f19c

![Both surfers in the Three.js studio](athletes.webp)

Open `/character-sheet.html?studio&clear` for the full-body poses. Try **Legs** or open `/character-sheet.html?studio&legs` directly. Rotate with the arrow keys or drag to check the inside of the knee and the calf profile. **Clay** removes the skin textures so the contours are easier to inspect. Use **Close-up**, **Smile** and **Soaked** to compare expressions and hair.

![Hairlines, expressions and raglan seams](portraits.webp)

[Legs from the front](legs.webp) · [Legs at a quarter turn](legs-side.webp)

### Changes since 630f5206b

- `surf_legs.py` follows the hip, knee and ankle joints in the rest pose. Both detail levels have shaped quadriceps, hamstrings, kneecaps and calf heads. The close mesh gets more vertices for the hollows around the knee, shin and Achilles tendon. These contours follow the existing rig. They do not contract separately during a turn.
- The two smiles have different jaw openings and eyelid movement. Smoothing the facial offsets across the centre of the brow removed a sharp shading crease. The skin shader warms the reflected light, adds fine variations in roughness and reduces baked-in red shadows at the knees.
- Look 1 has a high bun and fine curls around the temples. Look 2 has loose shoulder-length waves. The asset name `saltpony` is unchanged for compatibility. Both use a shared 512 × 512 strand texture generated once in `hairStrands.ts`. Close views use curved strips with matching dry and wet shapes. The solid layer casts the shadow and stays visible at a distance.
- The rash guards sit more loosely across the front and fold at the ribs, elbows and waist. The neckline dips at the throat, the shirt overlaps the waistband and the shorts have bound side vents.

### Rendering cost on Apple M1

The comparison used a stationary surfer in a rash guard, headless Chrome with ANGLE Metal, antialiasing, a 960 × 720 canvas, the midday environment, a directional light, a dry ocean contact map and a 2048 px texture cap. Each value is the median of 72 timed batches across three runs. Each run interleaved the four models for 24 batches of 12 renders after warm-up, using WebGL disjoint timer queries.

| Look | Distance | Prior triangles | Current triangles | Prior GPU ms | Current GPU ms |
| --- | --- | ---: | ---: | ---: | ---: |
| 1 | 3.5 m | 68,556 | 66,574 | 1.754 | 2.175 |
| 2 | 3.5 m | 73,794 | 70,856 | 1.890 | 2.232 |
| 1 | 9.5 m | 11,846 | 11,846 | 0.550 | 0.587 |
| 2 | 9.5 m | 12,386 | 12,386 | 0.556 | 0.544 |

The close models cost an extra 0.34 to 0.42 ms per surfer in this test. Each still takes seven draws close up and five at a distance with the smile off. The packed pair grew from 3.72 to 4.06 MB. The measurements exclude the board, background, shadows, water, other surfers and CPU animation. Full-game performance on M4 is unmeasured.

The build and 129 focused tests passed. They include checks for the exported leg positions during a smile, the brow normals, the shared strand texture and the geometry budgets. Static standing and paddling previews were checked. During play, look for loose hair crossing a shoulder or fabric clipping at the hips in a deep crouch. The hair still separates into visible groups in close-up.

## Second pass at 630f5206b

![Both skinned outfits in the previous studio pass](surfwear.webp)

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
