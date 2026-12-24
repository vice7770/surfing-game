"""Cuts away the skin that clothes cover, but for a ring inside every opening, and sinks that ring under the cloth."""
import bmesh
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

# How far the skin sinks in, metres: at the opening, one point further in, and all that lies deeper.
SINK = (0.003, 0.009, 0.012)


def cut(fig, garments):
    """The studio's scene for the bodies sinks the skin by the same numbers; it counts cloth that turns away as cover up to 30 mm, here 10."""
    trees = [BVHTree.FromPolygons(g.x.tolist(), [tuple(int(i) for i in f) for f in g.q]) for g in garments]
    count = fig.weld.max() + 1
    p = np.zeros((count, 3))
    p[fig.weld] = fig.rest
    tris = fig.weld[fig.tris]
    normal = np.zeros((count, 3))
    n = np.cross(p[tris[:, 1]] - p[tris[:, 0]], p[tris[:, 2]] - p[tris[:, 0]])
    for k in range(3):
        np.add.at(normal, tris[:, k], n)
    normal /= np.linalg.norm(normal, axis=1, keepdims=True) + 1e-12
    under = np.zeros(count, bool)
    for i in range(count):
        for t in trees:
            place, out, _, far = t.ray_cast(Vector(p[i] - normal[i] * 0.004), Vector(normal[i]), 0.05)
            # Cloth that turns its outside to the skin lies on another part, as the shoulder does beside the neck.
            if place is not None and (out.dot(Vector(normal[i])) > -0.2 or far < 0.010):
                under[i] = True

    def inner(inside):
        """The points whose neighbours are all inside too."""
        out = inside.copy()
        for a, b in ((0, 1), (1, 2), (2, 0)):
            np.logical_and.at(out, tris[:, a], inside[tris[:, b]])
            np.logical_and.at(out, tris[:, b], inside[tris[:, a]])
        return out

    first = inner(under)
    second = inner(first)
    by = np.where(second, SINK[2], np.where(first, SINK[1], np.where(under, SINK[0], 0)))
    back = np.linalg.inv(np.array(fig.body.matrix_world)[:3, :3])
    move = (-normal * by[:, None])[fig.weld] @ back.T
    bm = bmesh.new()
    bm.from_mesh(fig.body.data)
    bm.verts.ensure_lookup_table()
    for v in bm.verts:
        v.co += Vector(move[v.index])
    gone = [f for f in bm.faces if all(second[fig.weld[v.index]] for v in f.verts)]
    bmesh.ops.delete(bm, geom=gone, context="FACES")
    bm.to_mesh(fig.body.data)
    bm.free()
    print("skin points under cloth", int(under.sum()), "faces cut", len(gone), "of", len(fig.tris))
