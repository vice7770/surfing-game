"""Reads the two realistic bodies out of Blender Studio's Human Base Meshes 1.4.1 (CC0) into plain arrays.

blender --background --factory-startup --disable-autoexec --python base_bodies.py -- human_base_meshes_bundle.blend out_folder
Writes <sex>.npz: cage (level 0), dense (level 3) and the surface between them, quads, UVs, eyes. Middle at x = 0.
"""
import os
import sys

import bpy
import numpy as np

source, out = sys.argv[sys.argv.index("--") + 1:]
names = {"man": "GEO-body_male_realistic", "woman": "GEO-body_female_realistic"}
bpy.ops.wm.read_homefile(use_empty=True)
with bpy.data.libraries.load(source) as (have, want):
    want.objects = [n for n in have.objects if any(n.startswith(k) for k in names.values())]


def points(mesh):
    co = np.empty(len(mesh.vertices) * 3)
    mesh.vertices.foreach_get("co", co)
    return co.reshape(-1, 3)


for sex, name in names.items():
    body = bpy.data.objects[name]
    bpy.context.collection.objects.link(body)
    bpy.context.view_layer.objects.active = body
    shift = np.array(body.matrix_world.translation)
    data = {}
    mod = next(m for m in body.modifiers if m.type == "MULTIRES")
    print(sex, "levels", mod.total_levels, "scale", body.scale[:], "rotation", body.rotation_euler[:], shift)
    for level in range(mod.total_levels + 1):
        mod.levels = level
        bpy.context.view_layer.update()
        mesh = body.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
        co = points(mesh)
        data[f"co{level}"] = co.astype(np.float32)
        loops = np.empty(len(mesh.loops), int)
        mesh.loops.foreach_get("vertex_index", loops)
        sizes = np.empty(len(mesh.polygons), int)
        mesh.polygons.foreach_get("loop_total", sizes)
        data[f"loops{level}"], data[f"sizes{level}"] = loops, sizes
        if level in (0, 3):
            uv = np.empty(len(mesh.loops) * 2)
            mesh.uv_layers[0].data.foreach_get("uv", uv)
            data[f"uv{level}"] = uv.reshape(-1, 2)
        print(" level", level, len(co), "faces", len(sizes), "sizes", np.unique(sizes), "box", co.min(0).round(3), co.max(0).round(3))
    eyes = [o for o in bpy.data.objects if o.name.startswith(name + ".eye")]
    middle = sum(o.matrix_basis.translation.x for o in eyes) / len(eyes)  # the file lays its people out side by side
    for eye in eyes:
        side = eye.name[-1]
        data[f"eye{side}"] = (points(eye.data) @ np.array(eye.matrix_basis.to_3x3()).T + np.array(eye.matrix_basis.translation) - [middle, 0, 0]).astype(np.float32)
        data[f"eyeloops{side}"] = np.array([k.vertex_index for k in eye.data.loops])
        data[f"eyesizes{side}"] = np.array([k.loop_total for k in eye.data.polygons])
    np.savez_compressed(os.path.join(out, sex + ".npz"), **data)
    print(sex, "eyes", len(eyes), "materials", [m.name for m in body.data.materials])
a, b = (np.load(os.path.join(out, s + ".npz")) for s in names)
print("same quads:", len(a["loops0"]) == len(b["loops0"]) and (a["loops0"] == b["loops0"]).all(), a["co0"].shape, b["co0"].shape)
