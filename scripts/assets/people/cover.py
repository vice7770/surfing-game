"""Sinks the skin a little under the clothes, so that it does not come through when the body bends. The skin stays whole: no edge can show."""
import glob
import json
import os

import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

# How far the skin sinks at an opening, metres, and how far inside the opening it has sunk by DEPTH.
EDGE, SHALLOW = 0.003, 0.04
# From SHALLOW to INNER inside an opening it goes on down to the garment's own depth.
DEPTH, INNER = 0.012, 0.10
# Loose cloth stands this far off the skin at most, as a front panel does that spans from thigh to thigh.
REACH = 0.10
# Skin this near to an opening stays where it is, metres, and from there on it may sink by half as much again as it lies further in; skin that shows is moved this far behind the cloth, and by at most FAR in all.
NEAR, BEHIND, FAR = 0.012, 0.004, 0.055
# Deep inside the shorts nobody ever sees the skin, and just before a fall the thigh turns so far about its own line that the cloth is wrung
# down to the bone. From CORE_FROM to CORE_FULL inside, metres, the skin draws in to this share of its distance from the limb's middle.
CORE, CORE_FROM, CORE_FULL = 0.0, 0.07, 0.11


def stances(fig, folder):
    """The game's own stances (gamePoses.test.ts writes them): for each, every bone's movement from its rest."""
    w = np.array(fig.rig.matrix_world)
    back = np.linalg.inv(w)
    for path in sorted(glob.glob(folder)):
        with open(path) as handle:
            moves = json.load(handle)["moves"]
        none = np.eye(4)
        yield os.path.basename(path)[:-5], np.array([w @ np.array(moves.get(b.split(":")[-1], none)) @ back for b in fig.bones])


def carried(points, weights, moves):
    m = np.einsum("vb,bij->vij", weights, moves)
    return np.einsum("vij,vj->vi", m[:, :3, :3], points) + m[:, :3, 3], m[:, :3, :3]


def views(count=36):
    """Directions from which somebody may look, evenly round the sphere."""
    k = np.arange(count) + 0.5
    z, a = 1 - 2 * k / count, k * np.pi * (3 - 5 ** 0.5)
    return np.stack([np.cos(a) * (1 - z * z) ** 0.5, np.sin(a) * (1 - z * z) ** 0.5, z], 1)


# Places on a triangle that are looked at.
SPOTS = np.array([[1, 0, 0], [0, 1, 0], [0, 0, 1], [0.5, 0.5, 0], [0, 0.5, 0.5], [0.5, 0, 0.5], [1 / 3, 1 / 3, 1 / 3]])


def showing(skin, tris, pick, cloths):
    """The places of the triangles `pick` that somebody sees although the cloth's outside lies right behind them.
    Yields the triangle, the place on it, and the shortest way behind the cloth."""
    body = BVHTree.FromPolygons(skin.tolist(), tris.tolist())
    sheets = [BVHTree.FromPolygons(x.tolist(), q) for x, q in cloths]
    n = np.cross(skin[tris[:, 1]] - skin[tris[:, 0]], skin[tris[:, 2]] - skin[tris[:, 0]])
    n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12
    look = views()
    for f in pick:
        for spot in SPOTS:
            a, best = Vector(spot @ skin[tris[f]]), None
            # Most places have cloth over them and lie on its inner side: no need to look from everywhere.
            if any(s.ray_cast(a, Vector(n[f]), 0.3)[0] for s in sheets):
                place, out, _, _ = min((h for h in (s.find_nearest(a, 0.06) for s in sheets) if h[0]), key=lambda h: h[3], default=(None,) * 4)
                if place is None or (a - place).dot(out) <= 0:
                    continue
            for d in look[look @ n[f] > 0.15]:
                eye = Vector(d)
                hits = [h for h in (s.ray_cast(a, -eye, 0.06) for s in sheets) if h[0] is not None]
                if not hits:
                    continue
                first = min(hits, key=lambda h: h[3])
                if first[1].dot(eye) <= 0 or (best and first[3] >= best[0]):
                    continue
                if body.ray_cast(a + eye * 0.0005, eye, 1.0)[0] or any(s.ray_cast(a, eye, 1.0)[0] for s in sheets):
                    continue
                best = first[3], -d
            if best:
                yield f, spot, best[1] * (best[0] + BEHIND)


def seen_at(p, move, tris, weights, inside, garments, moves, note):
    """Looks at every stance, dry and wet; calls `note(triangle, place on it, way behind the cloth, the skin's turn)` for each place that shows."""
    spots = {}
    for name, m in moves:
        skin, turned = carried(p + move, weights, m)
        for wet in range(max(len(shapes) for shapes, _, _ in garments)):
            cloths = [(carried(shapes[min(wet, len(shapes) - 1)], w, m)[0], q) for shapes, w, q in garments]
            for f, spot, go in showing(skin, tris, inside, cloths):
                spots[name] = spots.get(name, 0) + 1
                note(f, spot, go, turned)
    return sum(spots.values()), spots


def around(value, tris, rounds=2):
    """For each point the most that shows near it, `rounds` triangles far."""
    for _ in range(rounds):
        out = np.zeros(len(value))
        np.maximum.at(out, tris.ravel(), np.repeat(value[tris].max(1), 3))
        value = out
    return value


def searched(p, move, tris, weights, far_in, fixed, garments, moves, rounds, next_step, name):
    """Moves the skin round after round, each part of it for itself: a part whose last move made more of it show goes back
    to where the least of it did, and stays there. So one wild stance can't push the skin out in all the others.
    `fixed`: the core, which any push away from one onlooker would only spread towards the next."""
    free, most = (far_in > NEAR) & ~fixed, np.clip(1.5 * (far_in - NEAR), 0, FAR)[:, None]
    most = np.maximum(most, np.linalg.norm(move, axis=1, keepdims=True))
    inside = np.flatnonzero((far_in[tris] > 0.015).all(1) & free[tris].any(1))
    least, kept, still = np.full(len(p), np.inf), move.copy(), np.zeros(len(p), bool)
    fewest, whole = np.inf, move
    for turn in range(rounds + 1):
        shows, step = np.zeros(len(p)), next_step(p, move, free)

        def note(f, spot, go, turned):
            shows[tris[f]] += 1
            step.add(tris[f], spot, go, turned)

        count, spots = seen_at(p, move, tris, weights, inside, garments, moves, note)
        print("skin that shows,", name, "round", turn, count, spots, flush=True)
        if count < fewest:
            fewest, whole = count, move.copy()
        near = around(shows, tris)
        better, worse = near < least, near > least
        kept[better], least[better] = move[better], near[better]
        still |= worse
        move = np.where(worse[:, None], kept, move)
        go = step.way() * (free & ~still)[:, None]
        if turn == rounds or not go.any():
            break
        move = move + go
        size = np.linalg.norm(move, axis=1, keepdims=True)
        move = move * np.minimum(1, most / (size + 1e-9))
    return whole


def tucked(p, move, normal, tris, weights, far_in, fixed, garments, moves, rounds=8, most=0.015):
    """The skin goes the shortest way behind the cloth it shows through, at most `most` in a round and never outward."""

    class Step:
        def __init__(self, p, move, free):
            self.best, self.go, self.free = np.zeros(len(p)), np.zeros_like(p), free

        def add(self, corners, spot, go, turned):
            for v, share in zip(corners, spot):
                # Where a stance wrings the skin flat, its way back to the rest is no use.
                if share < 0.2 or not self.free[v] or np.linalg.det(turned[v]) < 0.3:
                    continue
                back = np.linalg.solve(turned[v], go)
                back -= max(0, back @ normal[v]) * normal[v]
                size = np.linalg.norm(back)
                if size > self.best[v]:
                    self.best[v], self.go[v] = size, back

        def way(self):
            return self.go * np.minimum(1, most / (self.best + 1e-9))[:, None]

    return searched(p, move, tris, weights, far_in, fixed, garments, moves, rounds, Step, "tucked")


def middles(fig, p, weights):
    """For each point the nearest place in the middle of its own limb: cloth that goes round a limb goes round that as well."""
    spine = "Hips", "Neck"
    limbs = {f"{s}{a}": (f"{s}{a}", f"{s}{b}") for s in ("Left", "Right") for a, b in (("UpLeg", "Leg"), ("Arm", "ForeArm"))}
    names = [b.split(":")[-1] for b in fig.bones]
    ends = np.array([[fig.joint(j) for j in limbs.get(n, spine)] for n in names])[weights.argmax(1)]
    along = ends[:, 1] - ends[:, 0]
    at = np.clip(((p - ends[:, 0]) * along).sum(1) / (along ** 2).sum(1), 0, 1)
    middle = ends[:, 0] + at[:, None] * along
    # The hips' middle runs on from the spine to both thighs, so that skin drawn in there lies along one line and spans nothing.
    hips = np.array([n == "Hips" for n in names])[weights.argmax(1)]
    for side in ("Left", "Right"):
        a, b = fig.joint("Hips"), fig.joint(f"{side}UpLeg")
        t = np.clip((p - a) @ (b - a) / ((b - a) @ (b - a)), 0, 1)
        q = a + t[:, None] * (b - a)
        nearer = hips & (np.linalg.norm(p - q, axis=1) < np.linalg.norm(p - middle, axis=1))
        middle[nearer] = q[nearer]
    return middle


def drawn_in(p, move, middle, tris, weights, far_in, fixed, garments, moves, rounds=6, step=0.012, least=0.03):
    """For skin that still shows after `tucked`, which pushes it away from whoever looks and not always into the limb:
    it goes toward the middle of its own limb, as far as `least` from it."""

    class Step:
        def __init__(self, p, move, free):
            self.hit, self.to = np.zeros(len(p), bool), middle - (p + move)

        def add(self, corners, spot, go, turned):
            self.hit[corners] = True

        def way(self):
            far = np.linalg.norm(self.to, axis=1, keepdims=True)
            return self.hit[:, None] * self.to / (far + 1e-9) * np.clip(far - least, 0, step)

    return searched(p, move, tris, weights, far_in, fixed, garments, moves, rounds, Step, "drawn in")


def cored(fig, p, move, weights, far_in):
    """Skin deep under the shorts goes in to the core of its limb. What moves with the hips and with a thigh as well goes to the joint between
    them: that is the one place both carry to the same spot, however far the thigh turns, so nothing is spanned there."""
    middle, bones = middles(fig, p, weights), [b.split(":")[-1] for b in fig.bones]
    trunk = 1 - weights[:, [bones.index("LeftUpLeg"), bones.index("RightUpLeg")]].sum(1)
    for side in ("Left", "Right"):
        own = weights[:, bones.index(f"{side}UpLeg")]
        both = (trunk > 0.03) & (own > 0.03) & (own >= weights[:, bones.index("RightUpLeg" if side == "Left" else "LeftUpLeg")])
        middle[both] = fig.joint(f"{side}UpLeg")
    share = np.clip((far_in - CORE_FROM) / (CORE_FULL - CORE_FROM), 0, 1)
    share = (share * share * (3 - 2 * share))[:, None]
    return move * (1 - share) + (middle + (p - middle) * CORE - p) * share


def islands(under, tris, most=30):
    """Small groups of points that no garment was found over, though all the skin round them is covered: in a fold, as at the armpit
    and the crotch, the skin looks at other skin. Left out they would stay behind and stick through the cloth."""
    near = [set() for _ in under]
    for a, b, c in tris.tolist():
        near[a] |= {b, c}
        near[b] |= {a, c}
        near[c] |= {a, b}
    seen = under.copy()
    for start in np.flatnonzero(~under):
        if seen[start]:
            continue
        group, i = [int(start)], 0
        seen[start] = True
        while i < len(group):
            for k in near[group[i]]:
                if not seen[k]:
                    seen[k] = True
                    group.append(k)
            i += 1
        if len(group) <= most:
            yield group, sorted(set().union(*(near[k] for k in group)) - set(group))


def legs(fig):
    """The bones under the shorts."""
    return [i for i, b in enumerate(fig.bones) if b.split(":")[-1] in ("Hips", "LeftUpLeg", "RightUpLeg")]


def sink(fig, garments, path=None, poses=None):
    """`garments`: pairs of a garment and how deep the skin sinks far inside it, metres.

    `garments` also names each garment's object with the shape `Soaked`; `poses`: the files of the stances in which no skin may show.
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
    under, by, within = np.zeros(count, bool), np.zeros(count), np.zeros(count)
    for g, most, _ in garments:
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
                within[i] = max(within[i], far_in)
                by[i] = max(by[i], np.interp(far_in, [0, SHALLOW, INNER], [EDGE, DEPTH, most]))
    # Points the looks above miss, beside covered ones: they lie between the thighs where nobody sees them at rest, or a hair's breadth through
    # the cloth. Left where they are, they stand out of the sunken skin round them as spikes.
    edges = np.unique(np.sort(np.concatenate([tris[:, [0, 1]], tris[:, [1, 2]], tris[:, [2, 0]]]), 1), axis=0)
    many = np.bincount(edges.ravel(), minlength=count)
    sheets = [BVHTree.FromPolygons(g.x.tolist(), [tuple(int(i) for i in f) for f in g.q]) for g, _, _ in garments]
    body, rim = BVHTree.FromPolygons(p.tolist(), tris.tolist()), np.concatenate([g.x[np.concatenate(g.openings)] for g, _, _ in garments])
    look, missed = [Vector(d) for d in views(60) if d[2] > -0.6], []

    def hidden(i):
        at = Vector(p[i]) + Vector(normal[i]) * 0.0015
        return all(t is not None for t in [next((True for t in [body] + sheets if t.ray_cast(at, d, 2.0)[0]), None) for d in look if d.dot(Vector(normal[i])) > 0.1])

    def through(i):
        near = min((t.find_nearest(Vector(p[i]), 0.05) for t in sheets), key=lambda h: h[3] if h[0] else 1)
        return near[0] is not None and near[3] < 0.003

    for _ in range(4):
        near = np.bincount(edges[:, 0], under[edges[:, 1]], count) + np.bincount(edges[:, 1], under[edges[:, 0]], count)
        found = []
        for i in np.flatnonzero(~under & (3 * near >= many) & (many > 0)):
            far_in = np.linalg.norm(rim - p[i], axis=1).min()
            if far_in > 0.015 and (hidden(i) or through(i)):
                found.append(i)
                within[i], by[i] = far_in, np.interp(far_in, [0, SHALLOW], [EDGE, DEPTH])
        if not found:
            break
        under[found] = True
        missed += found
    print("points under cloth that the looks missed", len(missed), p[missed].round(3).tolist())
    left_out = list(islands(under, tris))
    for group, ring in left_out:
        under[group], by[group], within[group] = True, by[ring].mean(), within[ring].mean()
    print("islands of uncovered skin closed", [len(group) for group, _ in left_out])
    back = np.linalg.inv(np.array(fig.body.matrix_world)[:3, :3])
    move = -normal * by[:, None]
    if poses:
        weights = np.zeros((count, len(fig.bones)))
        weights[fig.weld] = fig.weights
        cloths = []
        for g, _, o in garments:
            world = np.array(o.matrix_world)
            wet = np.array([v.co[:] for v in o.data.shape_keys.key_blocks["Soaked"].data])[:len(g.x)] @ world[:3, :3].T + world[:3, 3]
            cloths.append(([g.x, wet], g.w, [tuple(int(i) for i in f) for f in g.q]))
        moves = list(stances(fig, poses))
        # The shorts come first: under them lie the hips and thighs below their upper edge.
        lower = weights[:, legs(fig)].sum(1) > 0.5
        inner = np.where(under & lower & (p[:, 2] < garments[0][0].x[:, 2].max()), within, 0)
        move, core = cored(fig, p, move, weights, inner), inner >= CORE_FULL
        move = tucked(p, move, normal, tris, weights, within, core, cloths, moves)
        move = drawn_in(p, move, middles(fig, p, weights), tris, weights, within, core, cloths, moves)
    by = np.linalg.norm(move, axis=1)
    move = move[fig.weld] @ back.T
    vertices = fig.body.data.vertices
    if path:
        rows = {tuple(round(c, 5) for c in v.co): [round(float(c), 5) for c in move[v.index]] for v in vertices if under[fig.weld[v.index]]}
        with open(path, "w") as handle:
            json.dump([[*k, *r] for k, r in rows.items()], handle)
        # How far in under the shorts each place lies: there the skin's picture is dark (`skin.py`), so that a fold too deep for any cover,
        # as in the last moments before a fall, shows the dark inside of the shorts.
        lower = np.isin(np.arange(count), fig.weld[fig.weights[:, legs(fig)].sum(1) > 0.5])
        with open(path.replace("-cover", "-shade"), "w") as handle:
            json.dump([[round(float(c), 4) for c in (*p[i], within[i])] for i in np.flatnonzero(under & lower)], handle)
    for v in vertices:
        v.co += Vector(move[v.index])
    print("skin points under cloth", int(under.sum()), "deepest %.0f mm" % (1000 * by.max()))
