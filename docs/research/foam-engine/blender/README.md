# A roller from Blender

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
