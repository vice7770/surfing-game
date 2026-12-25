"""Eyelashes for the new surfers: short tapered strands along the lids' edges (the lines are skin.py's), carried by the head.

blender --background --factory-startup --python lashes.py -- <fitted folder> <today's glbs> <share folder> man woman
writes <share>/bodies/<id>-lashes.glb
"""
import os
import sys

import bpy
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from body_glb import make_mesh, material, skin  # noqa: E402
from people import sex  # noqa: E402
from skin import PEOPLE, own_places  # noqa: E402

LONG = {"man": (6.0, 2.6), "woman": (8.0, 3.4)}


def walk(line, count):
    line = np.array(line, float)
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(line, axis=0), axis=1))]
    t = np.linspace(0.02, 0.93, count)
    return np.c_[np.interp(t * d[-1], d, line[:, 0]), np.interp(t * d[-1], d, line[:, 1])], t


def strands(d, spec, who):
    co = d["co3"].astype(float)
    eye = (d["eyeL"].min(0) + d["eyeL"].max(0)) / 2
    r = (co - eye) * 1000
    near = (np.abs(r[:, 0]) < 30) & (np.abs(r[:, 2]) < 15) & (r[:, 1] < -6)
    near = r[near]
    rng = np.random.default_rng(11)
    points, faces = [], []
    middle = np.array(eye) * 1000
    for line, count, long, up in ((spec["lid"], 64, LONG[sex(who)][0], 1), (spec["under"], 34, LONG[sex(who)][1], -1)):
        at, t = walk(line, count)
        for (u, z), s in zip(at, t):  # from the outer corner to the inner one
            x = u - middle[0]
            far = np.hypot(near[:, 0] - x, near[:, 2] - z)
            some = near[far < 1.1] if (far < 1.1).any() else near[[np.argmin(far)]]
            root = np.array([x, some[:, 1].min(), z]) + rng.normal(0, 0.18, 3)
            size = long * (0.62 + 0.38 * np.sin(np.pi * np.clip(1.15 - s, 0, 1) ** 0.8)) * rng.uniform(0.82, 1.1)
            aside = np.interp(s, [0, 0.5, 1], [0.85, 0.12, -0.35]) + rng.normal(0, 0.09)
            first = np.array([aside * 0.8, -1.0, -0.10 if up > 0 else -0.45])
            last = np.array([aside, -0.55, 0.95 if up > 0 else -0.75])
            first, last = first / np.linalg.norm(first), last / np.linalg.norm(last)
            path = [root + first * 0.0, root + first * 0.45 * size, root + first * 0.62 * size + last * 0.40 * size]
            across = np.cross(first, [0, 0, 1])
            across /= np.linalg.norm(across)
            width = 0.17 if up > 0 else 0.11
            k = len(points)
            points += [path[0] - across * width, path[0] + across * width, path[1] - across * width * 0.75, path[1] + across * width * 0.75, path[2]]
            faces += [[k, k + 1, k + 3], [k, k + 3, k + 2], [k + 2, k + 3, k + 4]]
    p, f = np.array(points), np.array(faces)
    right = (p + middle) * [-1, 1, 1] - 0
    left = p + middle
    return np.r_[left, right] / 1000, np.r_[f, f[:, ::-1] + len(p)]


def main():
    fitted, today, share, *who = sys.argv[sys.argv.index("--") + 1:]
    for one in who:
        d = np.load(os.path.join(fitted, one + ".npz"))
        names = [str(n) for n in d["names"]]
        spec = PEOPLE[one]
        if sex(one) != one:
            spec = own_places(spec, PEOPLE[sex(one)], np.load(os.path.join(fitted, sex(one) + ".npz")), d)
        bpy.ops.wm.read_homefile(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=os.path.join(today, spec["file"] + ".glb"))
        arm = next(x for x in bpy.data.objects if x.type == "ARMATURE")
        for x in list(bpy.data.objects):
            if x is not arm:
                bpy.data.objects.remove(x)
        p, f = strands(d, spec, one)
        ob = make_mesh("Lashes", p, f.ravel(), np.full(len(f), 3))
        m = material("People.Lashes")
        dark = [((c / 255 + 0.055) / 1.055) ** 2.4 if c > 10 else c / 3295 for c in spec["hair"]]
        m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (*[0.5 * c for c in dark], 1)
        m.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.8
        ob.data.materials.append(m)
        w = np.zeros((len(p), len(names)))
        w[:, names.index("mixamorig:Head")] = 1
        skin(ob, arm, names, w)
        for x in bpy.data.objects:
            x.select_set(x in (ob, arm))
        path = os.path.join(share, "bodies", spec["file"] + "-lashes.glb")
        bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", use_selection=True, export_skins=True, export_animations=False, export_yup=True)
        print("WROTE", path, len(f), "triangles")


if __name__ == "__main__":
    main()
