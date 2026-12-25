"""Makes a surfer's clothes and hair from their body.

blender --background --factory-startup --python scripts/assets/people/dress.py -- <body.glb> <out folder> man|woman [clothes] [hair]

Writes <name>-shorts.glb, <name>-shirt.glb (woman), <name>-hair.glb and <name>-dressed.glb, the body with its skin sunk a little under the clothes.
<name>-cover.json says the same as a list: place of the skin point, its move.
<name>-line.json is the hairline, for the roots painted on the skin.
POSES=<folder> (gamePoses.test.ts writes it): no skin may show through the clothes in these stances, dry or wet.
Every file carries the body's own skeleton. The work in between (normal maps) goes to <out folder>/work.
"""
import os
import sys

import bpy

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cover
import figure
import hair
import hairpaint
import sewing
import shirt
import shorts


# The other surfers' hair, of the kind they wear today.
HAIR = {"surfer1": "knot", "surfer3": "coils", "surfer4": "fringe"}


def main():
    body, out, who, *parts = sys.argv[sys.argv.index("--") + 1:]
    parts = parts or ["clothes", "hair"]
    name = os.path.splitext(os.path.basename(body))[0]
    work = os.path.join(out, "work")
    os.makedirs(work, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    fig = figure.Figure(body)
    save = lambda piece, objects: sewing.export(os.path.join(out, f"{name}-{piece}.glb"), fig.rig, objects)
    if "hair" in parts:
        style = HAIR.get(name, {"man": "swept", "woman": "tied"}[who])
        mass, high, light = hair.STYLES[style](fig)
        sewing.export(os.path.join(out, f"{name}-hair.glb"), fig.rig, hairpaint.finish(fig, mass, high, light, work, style), morphs=True)
        hairpaint.tell_line(mass, style, os.path.join(out, f"{name}-line.json"))
        bpy.data.objects.remove(high)
    if "clothes" in parts:
        cut, moves = (shorts.MAN, shorts.STAND) if who == "man" else (shorts.WOMAN, shorts.STAND_SHORT)
        draped = shorts.drape(fig, cut, moves)
        fig.pose({})
        garment, objects = shorts.tailor(fig, cut, draped, work, name, who)
        sewing.export(os.path.join(out, f"{name}-shorts.glb"), fig.rig, objects, morphs=True)
        garments = [(garment, 0.012, objects[0])]
        if who == "woman":
            garment, objects = shirt.tailor(fig, shirt.WOMAN, shirt.drape(fig, shirt.WOMAN), work, name)
            sewing.export(os.path.join(out, f"{name}-shirt.glb"), fig.rig, objects, morphs=True)
            garments.append((garment, 0.012, objects[0]))
        poses = os.environ.get("POSES")
        cover.sink(fig, garments, os.path.join(out, f"{name}-cover.json"), poses and os.path.join(poses, f"{name}-*.json"))
        save("dressed", [o for o in fig.objects if o.type == "MESH" and (o.name.startswith("LOD0") or "high-poly" in o.name)])


main()
