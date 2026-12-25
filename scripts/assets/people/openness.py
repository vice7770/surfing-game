"""How much of the outside each fine point in and round the nostrils and between the lips can see (0 to 1), for `skin.py`:
what sees nothing is painted dark.

Blender --background --factory-startup --python openness.py -- <fit folder> <layout folder> man woman
"""
import sys

import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

RAYS = 48


def main():
    args = sys.argv[sys.argv.index("--") + 1:]
    way = np.random.default_rng(1).normal(size=(RAYS, 3))
    way /= np.linalg.norm(way, axis=1, keepdims=True)
    for who in args[2:]:
        d = np.load(f"{args[0]}/{who}.npz", allow_pickle=True)
        co, quads = d["co1"].astype(float), d["loops1"].reshape(-1, 4)
        fine, faces = d["co3"].astype(float), d["loops3"].reshape(-1, 4)
        turn = np.cross(fine[faces[:, 2]] - fine[faces[:, 0]], fine[faces[:, 3]] - fine[faces[:, 1]])
        normal = np.zeros_like(fine)
        for k in range(4):
            np.add.at(normal, faces[:, k], turn)
        normal /= np.linalg.norm(normal, axis=1, keepdims=True) + 1e-12
        tree = BVHTree.FromPolygons(co.tolist(), quads.tolist())
        r = (fine - (d["eyeL"].min(0) + d["eyeL"].max(0)) / 2) * [1, -1, 1] * 1000
        # The cavity of the mouth reaches 8 cm back: its far wall shows between the lips.
        near = np.where((np.abs(fine[:, 0]) < 0.042) & (r[:, 1] > -80) & (r[:, 2] > -92) & (r[:, 2] < -26))[0]
        seen = np.empty(len(near), np.float32)
        for k, i in enumerate(near):
            n = normal[i]
            out = way @ n
            start = Vector(fine[i] + n * 0.0006)
            free = [tree.ray_cast(start, Vector(t if w > 0 else -t), 0.1)[0] is None for t, w in zip(way, out)]
            seen[k] = np.abs(out)[free].sum() / np.abs(out).sum()
        np.savez_compressed(f"{args[1]}/{who}-open.npz", index=near, open=seen)
        print("OPEN", who, len(near), "points, shut (under 0.2):", int((seen < 0.2).sum()))


main()
