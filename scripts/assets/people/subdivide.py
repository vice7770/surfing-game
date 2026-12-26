"""Values of a cage's vertices carried to the next level of its own subdivision (Blender's vertex numbers)."""
import numpy as np


def subdivision(values, loops, sizes, quads):
    """quads: the finer level's faces, one for every corner of the coarser one, in order."""
    corner = np.arange(len(loops))
    at = np.argmax(quads == loops[:, None], axis=1)
    assert (quads[corner, at] == loops).all()
    ends = np.cumsum(sizes)
    nxt = corner + 1
    nxt[ends - 1] = ends - sizes
    side = quads[corner, (at + 1) % 4]
    centre = quads[corner, (at + 2) % 4]
    n = quads.max() + 1
    out = np.zeros((n, values.shape[1]))
    count = np.zeros(n)
    np.add.at(out, centre, values[loops])
    np.add.at(count, centre, 1)
    np.add.at(out, side, 0.5 * (values[loops] + values[loops[nxt]]))
    np.add.at(count, side, 1)
    out[: len(values)] = values
    count[: len(values)] = 1
    return out / count[:, None]


def carry(values, points, quads, targets):
    """Values of a quad mesh's vertices read at the nearest places of its surface."""
    from mathutils.bvhtree import BVHTree
    tris = np.concatenate([quads[:, [0, 1, 2]], quads[:, [0, 2, 3]]])
    tree = BVHTree.FromPolygons(points.tolist(), tris.tolist(), all_triangles=True)
    hits = [tree.find_nearest(p) for p in targets.tolist()]
    t = tris[[h[2] for h in hits]]
    p = np.array([h[0][:] for h in hits])
    a, b, c = points[t[:, 0]], points[t[:, 1]], points[t[:, 2]]
    u, v, w = b - a, c - a, p - a
    uu, uv, vv, wu, wv = ((x * y).sum(1) for x, y in ((u, u), (u, v), (v, v), (w, u), (w, v)))
    det = uu * vv - uv * uv + 1e-30
    k1, k2 = np.clip((vv * wu - uv * wv) / det, 0, 1), np.clip((uu * wv - uv * wu) / det, 0, 1)
    k0 = np.clip(1 - k1 - k2, 0, 1)
    k = np.c_[k0, k1, k2] / (k0 + k1 + k2)[:, None]
    return (values[t] * k[:, :, None]).sum(1)
