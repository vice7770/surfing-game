# Foam from Blender

## The single pieces (now)

24 pictures of single pieces; the engine decides how many there are, where and how they move. In the game: `public/assets/foam-engine/pieces-a.png`,
`pieces-b.png` and `pieces.json`. Blender 5.2 LTS, no add-ons. `work` is any folder outside the repository.

    blender -b --factory-startup -t 6 -P pieces.py -- <work>                    # all 24, about ten minutes on six threads
    blender -b --factory-startup -t 6 -P pieces.py -- <work> rows=4 keep=1      # one row again, the others stay
    blender -b --factory-startup -t 6 -P pieces.py -- <work> big=256 samples=16 # a quick look
    cp <work>/pieces-a.png <work>/pieces-b.png <work>/pieces.json public/assets/foam-engine/

`<work>/preview.png` (kept here as `../pictures/pieces-lit.png`) shows all of them lit: above under a high sun from the right, below against the sun. What the channels hold stands in the script's head.

| Row | Columns 1 to 4 | 5 | 6 |
| --- | --- | --- | --- |
| 1 dense, 2 torn, 3 lace | the same four clumps | a long thin strand | a short frayed strand |
| 4 | crumbs, crumbs, round drop, stretched drop | mist | mist |

In `pieces.json`, for each piece: `metres` is how large the circle that fills its cell (less the border) is in the world, `next` the cell it ages into, `lies` that it
belongs flat on the water, `age` where it stands from fresh (0) to gone (1), `light` its mean under each of the six suns (a's three, then b's), `cover` of the
cell, `coverOfRound` of that circle, `coverMiddle` of its inner part, `grain` how uneven that part is under a high sun (the standard deviation over the mean).
`checks` compares the six-sun mix with a direct render under two other suns: `off` is the mean miss of a pixel, `offAt95` the miss that 95 in 100 stay under.

What was learnt: smooth round lumps look like gravel in a pile, and smooth strands like bones, so everything is torn from a sheet. All but the mist
are made to be drawn opaque, with a cut at half cover.

## The simulated roller (closed)

**Closed on 23 December 2026 at the owner's word.** They want no simulated body of foam: many single foam particles make the body, and the foam
engine decides and works out how many there are, where they start and how they move, so that it fits every wave. Blender only makes the look of the single particles.

What was found, for whoever comes back to it:

- The medium roller (0.45 m of water ahead, 6.5 m/s) stood and broke at 10 cm cells. Its way out was run once, over 48 frames: outline, settle, spray, packer (slots 78 % busy).
- Blender's spray flies free exactly (v' = v - g dt, x' = x + v' dt), and `bits.py` follows it by that. In one frame checked, seven pieces in ten were found again in the next.
- The strong crest (1.64 m, 5.88 m/s) was only tried at 15 cm, with sills of 0.05 to 0.6 m. No run stayed steady. The water does not start at the speed it is given: in the
  first frame its middle stood still. The cause was not found.
- `rough=` and `stir=` in roller.py, and the wider slab in read.py, were written and never run.

Blender 5.2 LTS, no add-ons. `cache` is any folder outside the repository (about 25 MB a frame at 10 cm).

    blender -b --factory-startup -t 4 -P roller.py -- <cache> cell=0.1     # bakes the water and what it throws off, saves its scene
    blender -b --factory-startup -t 4 -P read.py -- <cache>                 # writes water.bin (the tank's format) and bits/ (raw particles)
    blender -b --factory-startup -P bits.py -- <cache>                      # follows the spray and writes raw-bits.bin for ../slice/pack.mjs
    blender -b --factory-startup -t 4 -P still.py -- <out> 126 <cache>      # two stills, on the same stage as the tank's shape
    RAW=<cache>/line.bin outline <cache>/water.bin <body>                   # the body (../slice/outline.c), then settle.mjs, then pack.mjs
    <Blender's python> sprites.py bits.png                                  # the sheet of small pictures

Shallow water runs in and meets deep water before a wall, so a bore walks forward with the roller on it. `read.py` follows it.
With `sill=` the box moves with the bore instead: for deep water, where the walk is too long.
The sheet is drawn from fields in numpy, not rendered: its clumps are made up, not cut from the simulated water.
