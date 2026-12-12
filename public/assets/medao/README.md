Medão uses [Weathered Brown Planks](https://polyhaven.com/a/weathered_brown_planks)
and [Coast Sand 01](https://polyhaven.com/a/coast_sand_01) from [Poly Haven, CC0](https://polyhaven.com/license).
The 1k and 2k JPEGs are the original diffuse and OpenGL normal maps, renamed
wood and sand. Diffuse maps use sRGB. Normal data is linear.

## Medão pavilion

The original Blender model includes the pavilion, service counter, lamps, pots,
parasols, chairs and picnic table. The game adds the azulejo band, chalkboard,
surf rack, windsock and dunes. Coordinates are in metres relative to the kiosk.
The sand rises 6 cm per metre along local X. The counter faces positive Z.

Medium and above stream `pavilion.glb`. Low, slow connections and failed loads
use the procedural kiosk. High and Ultra also project the Blender silhouettes
onto the sand. Keep the mesh names, local coordinates and indexed positions
when editing. The timber uses the same planks as the dune crossing. Vertex
colours store the tints and baked ambient occlusion.

With npm dependencies installed, regenerate from the repository root using
Blender 5.2 and gltfpack. Set `MEDAO_BLEND` to an absolute output path to keep
an editable Blender copy. The game only needs the committed GLB.

```sh
blender -b --factory-startup --python-exit-code 1 --python scripts/assets/build_medao.py
```
