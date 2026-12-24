"""Sinks the skin a little under the clothes, so that it does not come through when the body bends. The skin stays whole: no edge can show."""
import json

import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

# How far the skin sinks at an opening, metres, and how far inside the opening it has sunk by DEPTH.
EDGE, SHALLOW = 0.003, 0.04
# From SHALLOW to INNER inside an opening it goes on down to the garment's own depth.
DEPTH, INNER = 0.012, 0.10
# Loose cloth stands this far off the skin at most, as a front panel does that spans from thigh to thigh.
REACH = 0.10


def sink(fig, garments, path=None):
    """`garments`: pairs of a garment and how deep the skin sinks far inside it, metres.

    `path`: also writes, for each place of the body's mesh under cloth, the place and its move, so that others can do the same.
    """
    count = fig.weld.max() + 1
    p = np.zeros((count, 3))
    p[fig.weld] = fig.rest
    tris = fig.weld[fig.tris]
    normal = np.zeros((count, 3))
    n = np.cross(p[tris[:, 1]] - p[tris[:, 0]], p[tris[:, 2]] - p[tris[:, 0]])
    for k in range(3):
        np.add.at(normal, tris[:, k], n)
    normal /= np.linalg.norm(normal, axis=1, keepdims=True) + 1e-12
    under, by = np.zeros(count, bool), np.zeros(count)
    for g, most in garments:
        tree = BVHTree.FromPolygons(g.x.tolist(), [tuple(int(i) for i in f) for f in g.q])
        rim = g.x[np.concatenate(g.openings)]
        for i in range(count):
            at, along = Vector(p[i]), Vector(normal[i])
            far_in = np.linalg.norm(rim - p[i], axis=1).min()
            place, out, _, far = tree.ray_cast(at - along * 0.004, along, REACH)
            # Cloth that turns its outside to the skin lies on another part, as the shoulder does beside the neck.
            hit = place is not None and (out.dot(along) > -0.2 or far < 0.010)
            if not hit:
                # In a fold, as at the groin, the skin looks at other skin: there the nearest cloth tells, if the point lies on its inner side.
                place, out, _, far = tree.find_nearest(at, REACH)
                hit = place is not None and out.dot(place - at) > 0 and far_in > far + 0.02
            if hit:
                under[i] = True
                by[i] = max(by[i], np.interp(far_in, [0, SHALLOW, INNER], [EDGE, DEPTH, most]))
    back = np.linalg.inv(np.array(fig.body.matrix_world)[:3, :3])
    move = (-normal * by[:, None])[fig.weld] @ back.T
    vertices = fig.body.data.vertices
    if path:
        rows = {tuple(round(c, 5) for c in v.co): [round(float(c), 5) for c in move[v.index]] for v in vertices if under[fig.weld[v.index]]}
        with open(path, "w") as handle:
            json.dump([[*k, *r] for k, r in rows.items()], handle)
    for v in vertices:
        v.co += Vector(move[v.index])
    print("skin points under cloth", int(under.sum()), "deepest %.0f mm" % (1000 * by.max()))
