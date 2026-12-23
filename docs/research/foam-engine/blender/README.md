# Foam from Blender

## The single pieces (now)

    blender -b --factory-startup -t 4 -P pieces.py -- <work folder> [rows=1]     # pieces-a.png, pieces-b.png, pieces.json, preview.png

Six forms at three ages, crumbs, drops and mist; the engine decides how many, where and how they move. What the channels hold stands in the script's head.

## The simulated roller (closed)

**Closed on 23 December 2026 at the owner's word.** They want no simulated body of foam: many single foam particles make the body, and the foam
engine decides and works out how many there are, where they start and how they move, so that it fits every wave. Blender then only makes the look of the single particles.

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
