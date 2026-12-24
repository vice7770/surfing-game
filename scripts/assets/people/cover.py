"""Cuts away the skin that clothes cover, except a margin inside every opening."""
import bmesh
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree


def covered(fig, garments, reach=0.13):
    """Points of the body from which every way out, straight and slanted, meets cloth."""
    trees = [BVHTree.FromPolygons(g.x[:g.outside].tolist(), [tuple(int(i) for i in f) for f in g.q if max(f) < g.outside]) for g in garments]
    normal = np.zeros((fig.weld.max() + 1, 3))
    p = fig.rest
    n = np.cross(p[fig.tris[:, 1]] - p[fig.tris[:, 0]], p[fig.tris[:, 2]] - p[fig.tris[:, 0]])
    for k in range(3):
        np.add.at(normal, fig.weld[fig.tris[:, k]], n)
    normal /= np.linalg.norm(normal, axis=1, keepdims=True) + 1e-12
    out = np.zeros(len(p), bool)
    for i, (q, d) in enumerate(zip(p, normal[fig.weld])):
        a = np.cross(d, [0.3, 0.5, 0.8])
        a /= np.linalg.norm(a)
        b = np.cross(d, a)
        ways = [d] + [d + 0.9 * (np.cos(t) * a + np.sin(t) * b) for t in np.arange(0, 6.2, np.pi / 3)]
        # Start a little inside: cloth may touch the skin.
        met = [any(t.ray_cast(Vector(q - d * 0.004), Vector(w).normalized(), reach)[0] is not None for t in trees) for w in ways]
        # A ray can slip through between two panels: one miss of seven doesn't count, straight ahead it does.
        out[i] = met[0] and sum(met) >= 6
    return out


def cut(fig, garments, margin=0.012):
    hidden = covered(fig, garments)
    # A lone seen point among hidden ones is a ray's slip.
    total, many = np.zeros(len(hidden)), np.zeros(len(hidden))
    for a, b in ((0, 1), (1, 2), (2, 0), (1, 0), (2, 1), (0, 2)):
        np.add.at(total, fig.tris[:, a], hidden[fig.tris[:, b]])
        np.add.at(many, fig.tris[:, a], 1)
    hidden = hidden | (total > 0.7 * many)
    print("hidden points", int(hidden.sum()))
    # Keep the skin within `margin` of what can be seen.
    from mathutils.kdtree import KDTree
    seen = np.flatnonzero(~hidden)
    tree = KDTree(len(seen))
    for k, i in enumerate(seen):
        tree.insert(fig.rest[i], k)
    tree.balance()
    away = np.array([h and tree.find(q)[2] > margin for h, q in zip(hidden, fig.rest)])
    bm = bmesh.new()
    bm.from_mesh(fig.body.data)
    bm.verts.ensure_lookup_table()
    gone = [f for f in bm.faces if all(away[v.index] for v in f.verts)]
    bmesh.ops.delete(bm, geom=gone, context="FACES")
    bm.to_mesh(fig.body.data)
    bm.free()
    print("skin faces cut", len(gone), "of", len(fig.tris))
