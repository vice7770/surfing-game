"""Reads today's packed surfers into plain arrays: skeleton, rest positions, weights, layout.

blender --background --factory-startup --python today_bodies.py -- public/assets/surfers <out folder> surfer2 surfer5
"""
import os
import sys

import bpy
import numpy as np

source, out, *who = sys.argv[sys.argv.index("--") + 1:]
for s in who:
    bpy.ops.wm.read_homefile(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=os.path.join(source, s + ".glb"))
    arm = next(o for o in bpy.data.objects if o.type == "ARMATURE")
    names = [b.name for b in arm.data.bones]
    data = {"names": np.array(names), "heads": np.array([b.head_local for b in arm.data.bones]),
            "parents": np.array([names.index(b.parent.name) if b.parent else -1 for b in arm.data.bones]),
            "mats": np.array([b.matrix_local for b in arm.data.bones])}
    for ob in bpy.data.objects:
        if ob.type != "MESH" or "Ico" in ob.name:
            continue
        me = ob.data
        me.calc_loop_triangles()
        co, tri, loops = np.empty(len(me.vertices) * 3), np.empty(len(me.loop_triangles) * 3, int), np.empty(len(me.loop_triangles) * 3, int)
        me.vertices.foreach_get("co", co)
        me.loop_triangles.foreach_get("vertices", tri)
        me.loop_triangles.foreach_get("loops", loops)
        weights = np.zeros((len(me.vertices), len(names)), np.float32)
        group = [names.index(g.name) if g.name in names else -1 for g in ob.vertex_groups]
        for v in me.vertices:
            for g in v.groups:
                if group[g.group] >= 0:
                    weights[v.index, group[g.group]] = g.weight
        n = ob.name.replace("Human.", "")
        data.update({n + ":co": co.reshape(-1, 3), n + ":tri": tri.reshape(-1, 3), n + ":w": weights})
        if me.uv_layers:
            uv = np.empty(len(me.loops) * 2)
            me.uv_layers[0].data.foreach_get("uv", uv)
            data[n + ":uv"] = uv.reshape(-1, 2)[loops].reshape(-1, 3, 2)
    np.savez_compressed(os.path.join(out, s + ".npz"), **data)
