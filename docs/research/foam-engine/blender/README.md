# A roller from Blender

Blender 5.2 LTS, no add-ons. `cache` is any folder outside the repository (about 25 MB a frame at 10 cm).

    blender -b --factory-startup -t 4 -P roller.py -- <cache> cell=0.1     # bakes the water and what it throws off, saves its scene
    blender -b --factory-startup -t 4 -P read.py -- <cache>                 # writes water.bin (the tank's format) and bits/ (raw particles)
    blender -b --factory-startup -t 4 -P still.py -- <out> 126 <cache>      # two stills, on the same stage as the tank's shape

Shallow water runs in and meets deep water before a wall, so a bore walks forward with the roller on it. `read.py` follows it.
Raw particles in the packer's format, ids and the sprite sheet are not written yet.
