"""Hair as a sculptor makes it: thick locks laid over each other on the skull, melted into one mass, then made light.

A lock is a line that starts on the scalp and runs with the hair's flow; its cross-section is a lens with a few ridges and it ends in points.
"""
import math

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree


class Skull:
    """The head as distances from a point inside it, without the ears."""
    def __init__(self, fig):
        eyes = next(o for o in fig.objects if o.type == "MESH" and "high-poly" in o.name)
        z = [(eyes.matrix_world @ v.co).z for v in eyes.data.vertices]
        self.eye = (min(z) + max(z)) / 2
        head = fig.part("Head") > 0.5
        p = fig.rest[head & (fig.rest[:, 2] > self.eye + 0.01)]
        self.front, self.back, self.top = p[:, 1].min(), p[:, 1].max(), p[:, 2].max()
        self.c = np.array([0, 0.5 * self.front + 0.5 * self.back, self.eye + 0.030])
        near = fig.part("Head", "Neck", "Spine2", "Shoulder") > 0.3
        tree, _ = fig.tree(fig.rest, near)
        self.tree = tree
        A, E = 180, 91
        self.r = np.zeros((E, A))
        for i in range(E):
            for j in range(A):
                hit = tree.ray_cast(Vector(self.c), Vector(self.direction(j * 2 - 180, i * 2 - 90)))
                self.r[i, j] = hit[3] if hit[0] else 0.1
        # The skull behind the ears: the shortest distance nearby, then evened out.
        r = self.r.copy()
        for i in range(E):
            for j in range(A):
                az, el = abs(j * 2 - 180), i * 2 - 90
                if 55 < az < 125 and -45 < el < 12:
                    w = [self.r[max(0, i - 2):i + 3, (j + k) % A].min() for k in range(-7, 8)]
                    r[i, j] = min(w)
        for _ in range(4):
            r = (np.roll(r, 1, 1) + np.roll(r, -1, 1) + 2 * r) / 4
            r[1:-1] = (r[:-2] + r[2:] + 2 * r[1:-1]) / 4
        # How far the ears stand out of it, for hair that lies over them.
        side = abs(np.arange(A) * 2 - 180)
        out = np.maximum(self.r - r, 0) * ((side > 60) & (side < 130))
        for _ in range(2):
            out = np.max([np.roll(np.roll(out, a, 1), b, 0) for a in (-1, 0, 1) for b in (-1, 0, 1)], 0)
        for _ in range(4):
            out = (np.roll(out, 1, 1) + np.roll(out, -1, 1) + 2 * out) / 4
            out[1:-1] = (out[:-2] + out[2:] + 2 * out[1:-1]) / 4
        self.ears = out
        # And how far the bone behind and over them does.
        self.beside = np.clip(self.r - r, 0, 0.006)
        self.r = r

    @staticmethod
    def direction(azimuth, elevation):
        """Azimuth 0 is the face, 90 the surfer's left, 180 the back; elevation 90 the crown."""
        a, e = math.radians(azimuth), math.radians(elevation)
        return np.array([math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)])

    def angles(self, p):
        d = np.asarray(p) - self.c
        r = np.linalg.norm(d)
        return math.degrees(math.atan2(d[0], -d[1])), math.degrees(math.asin(np.clip(d[2] / r, -1, 1))), r

    def radius(self, azimuth, elevation, r=None):
        j, i = ((azimuth + 180) / 2) % 180, np.clip((elevation + 90) / 2, 0, 89.99)
        a, b = int(i), int(j)
        f, g = i - a, j - b
        r = self.r if r is None else r
        return (r[a, b] * (1 - g) + r[a, (b + 1) % 180] * g) * (1 - f) + (r[a + 1, b] * (1 - g) + r[a + 1, (b + 1) % 180] * g) * f

    def on(self, azimuth, elevation, off=0.0):
        return self.c + self.direction(azimuth, elevation) * (self.radius(azimuth, elevation) + off)

    def normal(self, p):
        az, el, _ = self.angles(p)
        a, b = self.on(az - 5, el), self.on(az + 5, el)
        u, v = self.on(az, max(-88, el - 5)), self.on(az, min(88, el + 5))
        n = np.cross(b - a, v - u)
        n /= np.linalg.norm(n) + 1e-12
        out = p - self.c
        return n if n @ out > 0 else -n


def unit(v):
    return v / (np.linalg.norm(v) + 1e-12)


def grow(skull, root, first, flow, length, height, free=1.0, step=0.005, stiff=0.80, ears=0.0, beside=0.0):
    """A lock's middle line. `flow(p, t)` is where hair at p wants to go; `height(t)` how far it lies from the skull;
    from the share `free` of its length on it may leave the skull. `ears`: the share of the ears' height it clears."""
    p = np.array(root, float)
    d = unit(np.array(first, float))
    n = max(5, round(length / step))
    path, ups = [], []
    for i in range(n + 1):
        t = i / n
        az, el, r = skull.angles(p)
        up = skull.normal(p)
        surface = skull.radius(az, el)
        want = surface + height(t) + (ears * skull.radius(az, el, skull.ears) if ears else 0) + (beside * skull.radius(az, el, skull.beside) if beside else 0)
        if t <= free or r < want:
            p = skull.c + (p - skull.c) / r * want
        path.append(p.copy())
        ups.append(up)
        goal = flow(p, t)
        d = unit(stiff * d + (1 - stiff) * unit(goal))
        if t <= free:
            d = unit(d - (d @ up) * up)
        p = p + d * length / n
    path = np.array(path)
    for _ in range(3):
        path[1:-1] = (path[:-2] + 2 * path[1:-1] + path[2:]) / 4
    return path, np.array(ups)


def lock(path, ups, width, thick, ridges=5, phase=0.0, twist=0.0, around=28, start=0.10, blunt=0.0, tip=0.75, belly=0.38, ridge=0.17, root=0.35, begin=0.0, thin=0.6):
    """The lock's skin: rings of points along its line, closed at both ends; and for each point its share of the length (from `begin` on),
    its place across, metres, the hair's direction and the lock's middle line there."""
    n = len(path)
    t = np.linspace(0, 1, n)
    d = np.gradient(path, axis=0)
    d /= np.linalg.norm(d, axis=1, keepdims=True)
    side = np.cross(d, ups)
    side /= np.linalg.norm(side, axis=1, keepdims=True) + 1e-9
    up = np.cross(side, d)
    a = np.radians(twist) * t
    side, up = side * np.cos(a)[:, None] + up * np.sin(a)[:, None], up * np.cos(a)[:, None] - side * np.sin(a)[:, None]
    grow_ = np.clip(t / start, 0, 1) ** 0.6 * 0.45 + 0.55 * np.clip(t / belly, 0, 1) ** 0.8
    grow_ = np.maximum(grow_, blunt)
    fall = np.clip((1 - t) / (1 - belly), 0, 1) ** tip
    w = np.maximum(width * 0.5 * grow_ * fall, 0.0006)
    h = np.maximum(thick * (root + (1 - root) * np.clip(t / max(start, belly * 0.8), 0, 1) ** 0.7) * np.clip((1 - t) / 0.6, 0, 1) ** thin, 0.0006)
    angle = np.linspace(0, 2 * np.pi, around, endpoint=False)
    s, c = np.cos(angle), np.sin(angle)
    top = np.maximum(c, 0) ** 0.75 * (1 + ridge * np.cos(np.pi * ridges * s + phase))
    low = -np.maximum(-c, 0) ** 0.8 * 0.42
    rings = path[:, None] + side[:, None] * (w[:, None] * s)[..., None] + up[:, None] * (h[:, None] * (top + low))[..., None]
    q = []
    for i in range(n - 1):
        for j in range(around):
            k = (j + 1) % around
            q.append((i * around + j, i * around + k, (i + 1) * around + k, (i + 1) * around + j))
    q.append(tuple(range(around))[::-1])
    q.append(tuple(range((n - 1) * around, n * around)))
    ring = lambda a: np.repeat(a, around, axis=0)
    facts = np.column_stack([ring(begin + (1 - begin) * t), (w[:, None] * s).ravel(), ring(d), ring(path)])
    return rings.reshape(-1, 3), q, facts


class Mass:
    """Gathers locks and turns them into one sculpted surface."""
    def __init__(self):
        self.x, self.q, self.count = [], [], 0
        # What the colour and the wet shape need to know of each point: tone from root to tip, across, number, freedom, direction, middle.
        self.facts, self.number = [], 0
        self.tone, self.free = (0.0, 1.0), 0.0

    def add(self, x, q, facts=None):
        """`facts` as `lock` gives them; without them (scalp, band) the point belongs to no lock."""
        out = np.zeros((len(x), 10))
        out[:, 2] = -1
        if facts is not None:
            self.number += 1
            t = facts[:, 0]
            out[:, 0], out[:, 1], out[:, 2], out[:, 3] = self.tone[0] + (self.tone[1] - self.tone[0]) * t, facts[:, 1], self.number, self.free * t
            out[:, 4:] = facts[:, 2:]
        self.facts.append(out)
        self.x.append(x)
        self.q += [tuple(i + self.count for i in f) for f in q]
        self.count += len(x)

    def locks(self, path, ups, width, thick, rng, split=2, spread=0.35, **shape):
        """A main lock, and thinner ones that leave it towards the end, so that it ends in several points."""
        self.add(*lock(path, ups, width, thick, phase=rng.uniform(0, 6.28), **shape))
        n = len(path)
        for k in range(split):
            sign = 1 if k % 2 == 0 else -1
            begin = int(n * rng.uniform(0.18, 0.42))
            p = path[begin:].copy()
            if len(p) < 5:
                continue
            u = ups[begin:]
            t = np.linspace(0, 1, len(p))
            d = np.gradient(p, axis=0)
            side = np.cross(d / np.linalg.norm(d, axis=1, keepdims=True), u)
            reach = width * rng.uniform(0.20, 0.20 + spread)
            p += side * (sign * (width * 0.22 + reach * t ** 1.4))[:, None] + u * (thick * rng.uniform(0.05, 0.5) * np.sin(np.pi * np.minimum(t * 1.2, 1)))[:, None]
            stop = max(5, int(len(p) * rng.uniform(0.72, 1.0)))
            self.add(*lock(p[:stop], u[:stop], width * rng.uniform(0.36, 0.55), thick * rng.uniform(0.6, 0.85), ridges=2, phase=rng.uniform(0, 6.28), around=16, begin=begin / (n - 1)))

    def cap(self, fig, skull, inside, off=0.0085, nape=0.0011, front=0.0011):
        """The hair's ground: the scalp itself, lifted, with its edge at the hairline. It rises from the edge by `front` metres a degree,
        at the back by `nape`: a slow rise there lets fine locks end on the neck."""
        self.skull, self.inside = skull, inside
        E, A = 119, 240
        k = -np.ones((E, A), int)
        pts = []
        for i in range(E):
            for j in range(A):
                az, el = j * 1.5 - 180, i * 1.5 - 88.5
                depth = inside(az, el)
                if depth > 0:
                    k[i, j] = len(pts)
                    pts.append(skull.on(az, el, min(off, -0.0018 + depth * np.interp(abs(az), [100, 125], [front, nape]))))
        n = len(pts)
        q = []
        for i in range(E - 1):
            for j in range(A):
                a, b, c, d = k[i, j], k[i, (j + 1) % A], k[i + 1, (j + 1) % A], k[i + 1, j]
                if min(a, b, c, d) >= 0:
                    q += [(a, b, c, d), (d + n, c + n, b + n, a + n)]
        top = [k[E - 1, j] for j in range(A)]
        inner = [skull.c + (p - skull.c) * 0.93 for p in pts]
        q += [tuple(top), tuple(t + n for t in top[::-1])]
        edges = {}
        for f in q:
            for a, b in zip(f, f[1:] + f[:1]):
                edges[a, b] = 1
        for (a, b) in list(edges):
            if a < n and b < n and (b, a) not in edges:
                q.append((b, a, a + n, b + n))
        self.add(np.array(pts + inner), q)

    def floor(self, mesh, voxel):
        """Gives every pit between the locks a floor: the mass swollen, melted and shrunk again closes the gaps;
        laid a little below the locks it leaves their grooves as they are."""
        def through(mesh, *steps):
            o = bpy.data.objects.new("Step", mesh)
            bpy.context.scene.collection.objects.link(o)
            for kind, value in steps:
                m = o.modifiers.new(kind, kind)
                if kind == "REMESH":
                    m.mode, m.voxel_size = "VOXEL", value
                else:
                    m.strength, m.mid_level = value, 0.0
            out = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
            bpy.data.objects.remove(o)
            return out
        swollen = through(mesh, ("REMESH", voxel * 1.5), ("DISPLACE", 0.0045), ("REMESH", voxel * 1.5), ("DISPLACE", -0.0062))
        a, b = points(mesh), points(swollen)
        # Only on the scalp: between free ends the gaps stay open, so there the floor sinks into the head.
        for i, p in enumerate(b):
            az, el, r = self.skull.angles(p)
            surface = self.skull.radius(az, el)
            out = max(np.clip((2 - self.inside(az, el)) / 8, 0, 1), np.clip((r - surface - 0.032) / 0.006, 0, 1))
            if out > 0:
                b[i] = self.skull.c + (p - self.skull.c) / r * (r * (1 - out) + min(r, surface * 0.88) * out)
        both = bpy.data.meshes.new("Both")
        both.from_pydata(np.concatenate([a, b]).tolist(), [], self.q + [tuple(v + len(a) for v in p.vertices) for p in swollen.polygons])
        return both

    def melt(self, voxel=0.0012, smooth=2, triangles=13000, name="Hair"):
        mesh = bpy.data.meshes.new(name + "High")
        mesh.from_pydata(np.concatenate(self.x).tolist(), [], self.q)
        mesh = self.floor(mesh, voxel)
        o = bpy.data.objects.new(name + "High", mesh)
        bpy.context.scene.collection.objects.link(o)
        m = o.modifiers.new("Remesh", "REMESH")
        m.mode, m.voxel_size, m.use_smooth_shade = "VOXEL", voxel, True
        s = o.modifiers.new("Smooth", "SMOOTH")
        s.factor, s.iterations = 0.5, smooth
        high = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        o.modifiers.clear()
        o.data = high
        total = sum(len(p.vertices) - 2 for p in high.polygons)
        light = o.copy()
        light.data = high.copy()
        light.name = name
        bpy.context.scene.collection.objects.link(light)
        d = light.modifiers.new("Decimate", "DECIMATE")
        d.ratio = triangles / total
        d.use_collapse_triangulate = True
        low = bpy.data.meshes.new_from_object(light.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        light.modifiers.clear()
        light.data = low
        print(name, "locks' points", self.count, "melted triangles", total, "light", len(low.polygons))
        return o, light


def unwrap(light):
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = light
    light.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=0.003, area_weight=0.0)
    bpy.ops.object.mode_set(mode="OBJECT")
    # The foot of the square is kept for the fine loose hairs (hairpaint.tiles).
    layer = light.data.uv_layers.active.data
    uv = np.empty(len(layer) * 2)
    layer.foreach_get("uv", uv)
    layer.foreach_set("uv", (uv.reshape(-1, 2) * [1, 0.925] + [0, 0.075]).ravel())


def points(mesh):
    x = np.empty(len(mesh.vertices) * 3)
    mesh.vertices.foreach_get("co", x)
    return x.reshape(-1, 3)


def tidy(light, high, body_tree=None):
    """Drops hidden inner shells, gives the light mesh the fine one's normals."""
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(light.data)
    seen, parts = set(), []
    for f in bm.faces:
        if f in seen:
            continue
        stack, part = [f], []
        seen.add(f)
        while stack:
            g = stack.pop()
            part.append(g)
            for e in g.edges:
                for h in e.link_faces:
                    if h not in seen:
                        seen.add(h)
                        stack.append(h)
        parts.append(part)
    parts.sort(key=len)
    print("parts", [(len(q), [round(sum(f.calc_center_median()[k] for f in q) / len(q), 3) for k in range(3)]) for q in parts[-6:]])
    for part in [q for q in parts if len(q) < 120]:
        bmesh.ops.delete(bm, geom=part, context="FACES")
    if body_tree:
        away = []
        for f in bm.faces:
            c = f.calc_center_median()
            place, normal, _, dist = body_tree.find_nearest(c)
            if place is not None and (c - place).dot(normal) < -0.004:
                away.append(f)
        print("inside the head", len(away))
        bmesh.ops.delete(bm, geom=away, context="FACES")
    bm.to_mesh(light.data)
    bm.free()
    hx = points(high.data)
    tree = BVHTree.FromPolygons(hx.tolist(), [p.vertices[:] for p in high.data.polygons])
    vn = np.empty(len(high.data.vertices) * 3)
    high.data.vertices.foreach_get("normal", vn)
    vn = vn.reshape(-1, 3)
    out = []
    for p in points(light.data).tolist():
        _, _, face, _ = tree.find_nearest(p)
        n = vn[list(high.data.polygons[face].vertices)].mean(0)
        out.append(n / (np.linalg.norm(n) + 1e-12))
    return np.array(out)


# ---------------------------------------------------------------- the man: to the collar, parted on his left, wind in it

def along_parting(s, mass, rng, az, el):
    """A short lock straight back from the hairline: it fills the notch where the hair of both sides begins."""
    path, ups = grow(s, s.on(az, el), np.array([0, 0.5, 0.8]), lambda p, t: np.array([0, 1.0, 0.3]), 0.055, lambda t: 0.0035 + 0.0045 * min(1, 3 * t), 1.0)
    mass.locks(path, ups, 0.013, 0.0060, rng, 0, ridges=2, start=0.10, blunt=0.35, root=0.4)


def hairline(az, el):
    """Degrees inside the hair: positive on the scalp, negative on face, ears and neck."""
    a = abs(az)
    edge = np.interp(a, [0, 14, 30, 44, 56, 66, 74, 84, 100, 116, 135, 160, 180], [27, 27.5, 31, 28, 11, -12, -20, -8, -6, -36, -48, -53, -55])
    return el - edge


def swept(fig, seed=3, part=17.0):
    """Side parting at azimuth `part` over the forehead, running back to the crown."""
    s = Skull(fig)
    rng = np.random.default_rng(seed)
    mass = Mass()
    mass.cap(fig, s, hairline, nape=0.00022)
    part_x = 0.030

    def flow(p, t):
        side = 1.0 if p[0] > part_x else -1.0
        high = np.clip((p[2] - s.eye - 0.045) / 0.055, 0, 1)
        back = np.clip((p[1] - s.c[1]) / 0.07, -1, 1)
        side *= 1 - 0.92 * np.clip((p[1] - s.c[1] - 0.005) / 0.045, 0, 1)
        g = np.array([side * (0.75 * high + 0.05), 0.75 - 0.55 * np.clip(back, 0, 1), -0.25 - 0.95 * (1 - high)])
        return g

    mass.flow = flow

    def lay(az, el, first, length, width, thick, lift, free=0.72, settle=0.005, split=2, **more):
        root = s.on(az, el)
        # At the back every lock lies on the head and the neck to its tip.
        lying = 1.0 if abs(az) > 115 else 0.0
        free = max(free, lying)
        first = np.array(first, float)
        path, ups = grow(s, root, first, flow, length * rng.uniform(0.9, 1.1), lambda t: settle * (1 - 0.6 * t * lying) + lift * math.sin(math.pi * min(1, t * 1.05)) ** 0.8, free)
        mass.locks(path, ups, width * rng.uniform(0.88, 1.12), thick, rng, split, **more)

    # The neckline: short fine locks that end on the neck.
    mass.tone, mass.free = (0.05, 0.50), 0.10
    for az in np.arange(-176, 180, 8):
        a = abs(az)
        if a > 118:
            lay(az + rng.uniform(-3, 3), np.interp(a, [118, 135, 180], [-14, -30, -36]) + rng.uniform(-4, 4), (0.1 * np.sign(az), 0.1, -1),
                rng.uniform(0.030, 0.044), 0.015, 0.0050, 0.0, settle=0.0035, split=1)
    # The lower layer: round the back and behind the ears.
    mass.tone, mass.free = (0.0, 0.70), 0.20
    for az in np.arange(-174, 180, 11):
        a = abs(az)
        if a > 97:
            lay(az + rng.uniform(-3, 3), np.interp(a, [98, 130, 180], [18, 4, -4]) + rng.uniform(-4, 4), (0.15 * np.sign(az), 0.25, -1),
                np.interp(a, [98, 130, 180], [0.060, 0.082, 0.088]) * rng.uniform(0.85, 1.1), 0.022, 0.0075, 0.002, 0.6, spread=0.5)
    # Over the ears and the temples.
    mass.tone = (0.0, 0.80)
    for sign in (1, -1):
        for az, el, length in ((58, 14, 0.070), (67, 21, 0.085), (80, 28, 0.090), (94, 30, 0.095), (110, 28, 0.115)):
            lay(sign * az, el, (0.05 * sign, 1.0, -0.15), length, 0.027, 0.0085, 0.004, 0.75)
    # The middle layer.
    for az in np.arange(-172, 180, 17):
        a = abs(az)
        if a < 66:
            continue
        lay(az + rng.uniform(-4, 4), np.interp(a, [66, 120, 180], [42, 44, 34]), (0.4 * np.sign(az), 0.8, -0.4),
            np.interp(a, [66, 120, 180], [0.105, 0.120, 0.120]), 0.036, 0.0095, 0.007, 0.7)
    # From the crown down the back.
    mass.tone, mass.free = (0.0, 0.95), 0.30
    for el, length, off in ((50, 0.125, 0.007), (68, 0.135, 0.009)):
        for az in np.arange(-176, 180, 21):
            if abs(az) > 88:
                lay(az + rng.uniform(-3, 3), el, (0.8 * math.sin(math.radians(az)), 0.6, -0.3), length, 0.042, 0.0100, off, 0.7)
    # The top: from the parting to both sides, back to front, so that the front lies over the rest.
    mass.tone, mass.free = (0.0, 1.0), 0.45
    for y in np.linspace(0.060, -0.062, 11):
        for sign, long in ((1, 0.120), (-1, 0.155)):
            p = np.array([part_x + sign * 0.003, s.c[1] + y, s.top])
            az, el, _ = s.angles(p)
            lay(az, el, (sign * 1.0, 0.45, 0.25), long, 0.038, 0.0105, 0.009 if sign > 0 else 0.014, 0.8, start=0.30, root=0.10, blunt=0.85)
    for az in (12, 16.5, 21):
        along_parting(s, mass, rng, az, 0.6 - hairline(az, 0))
    # The front, two rows deep, in fine locks from the parting to both sides: each rises from the hairline and is swept over and back.
    for sign, first, last, count, long, high_ in ((-1, 15, -38, 12, (0.165, 0.112), (0.023, 0.009)), (1, 18, 48, 7, (0.125, 0.085), (0.011, 0.005))):
        for row, up in ((1, 13.0), (0, 3.0)):
            for k, az in enumerate(np.linspace(last, first, count)):
                t = k / (count - 1)
                lay(az + rng.uniform(-1, 1), hairline(az, 0) * -1 + up + rng.uniform(-1, 1), (sign * 0.75, 0.25 if sign > 0 else -0.2, 0.7),
                    np.interp(t, [0, 1], long[::-1]) * (0.88 if row else 1), 0.019, 0.0085, np.interp(t, [0, 1], high_[::-1]) * (0.8 if row else 1), 0.85, ridges=3, blunt=0.45, spread=0.5)
    # Between the ear's top and the hair over it one looked through from in front: closed there, height by height.
    mass.plugs = [(sign, -0.046, np.arange(1.633, 1.6535, 0.004)) for sign in (-1, 1)]
    high, light = mass.melt()
    return mass, high, light


# ---------------------------------------------------------------- the woman: tied back low, loose locks at the temples

def hairline_tied(az, el):
    a = abs(az)
    edge = np.interp(a, [0, 14, 30, 44, 56, 66, 74, 84, 100, 116, 135, 160, 180], [31, 31.5, 33, 28, 12, -10, -19, -12, -10, -34, -50, -55, -57])
    return el - edge


def tied(fig, seed=8):
    s = Skull(fig)
    rng = np.random.default_rng(seed)
    mass = Mass()
    mass.cap(fig, s, hairline_tied)
    part_x = 0.012
    knot = s.on(180, -10, 0.020)

    def to_knot(p, t):
        g = unit(knot - p)
        front = np.clip((s.c[1] + 0.02 - p[1]) / 0.08, 0, 1)
        # In front the hair first falls to the side, then turns back over the ear.
        return g + front * np.array([0.35 * np.sign(p[0] - part_x), 0, -0.32 + 0.42 * (p[2] < s.eye + 0.020)])

    mass.flow = to_knot

    def far(root):
        a, b = unit(root - s.c), unit(knot - s.c)
        return math.acos(np.clip(a @ b, -1, 1)) * 0.098 + 0.012

    def lay(az, el, first, width, thick, lift, settle=0.004, split=1, long=1.0, **more):
        root = s.on(az, el)
        path, ups = grow(s, root, np.array(first, float), to_knot, far(root) * long, lambda t: settle + lift * math.sin(math.pi * min(1, t * 1.02)) ** 0.8, 1.0, stiff=0.72)
        mass.locks(path, ups, width * rng.uniform(0.9, 1.1), thick, rng, split, **dict(dict(tip=0.42, belly=0.45, spread=0.25), **more))

    # From the nape up, round the sides. Up to the band the hair is held; only the tail and the loose strands are free.
    mass.tone = (0.0, 0.52)
    for az in np.arange(-172, 180, 14):
        a = abs(az)
        if a >= 104:
            lay(az, np.interp(a, [104, 118, 140, 180], [-14, -32, -46, -53]), (0, 0.5, 0.5), 0.026, 0.0070, 0.002)
    for sign in (1, -1):
        for az, el in ((58, 12), (64, -2), (70, -14), (80, -9), (92, -6), (104, -8), (60, 24), (76, 10), (90, 9), (106, 14)):
            lay(sign * az, el, (0, 1, -0.1), 0.028, 0.0080, 0.003)
        for az, el in ((52, 30), (66, 36), (84, 42), (104, 46), (128, 48), (152, 46)):
            lay(sign * az, el, (0.2 * sign, 1, -0.2), 0.032, 0.0085, 0.005)
    # From the parting to both sides; the front pair lies over all and frames the forehead.
    for y in np.linspace(0.072, -0.066, 11):
        for sign in (1, -1):
            az, el, _ = s.angles(np.array([part_x + 0.003 * sign, s.c[1] + y, s.top]))
            lay(az, el, (sign, 0.35, 0.1), 0.036, 0.0090, 0.007, start=0.30, root=0.10, blunt=0.85)
    for az in (2, 6.5, 11):
        along_parting(s, mass, rng, az, 0.6 - hairline_tied(az, 0))
    # Fine locks first, right at the hairline: they are the ground under the parting.
    for az in np.arange(-26, 38, 3.2):
        side = 1 if az > 6.5 else -1
        lay(az, 1.0 - hairline_tied(az, 0), (side, 0.45, 0.35), 0.015, 0.0060, 0.0015, start=0.12, root=0.3, blunt=0.4)
    for sign, spots in ((1, ((9, 34), (18, 35), (30, 36), (42, 32))), (-1, ((4, 34), (-9, 35), (-22, 35), (-34, 34), (-45, 29)))):
        for k, (az, el) in enumerate(spots[::-1]):
            lay(az, el, (sign * 1.0, 0.05 + 0.1 * k, 0.0), 0.033, 0.0100, 0.0045 + 0.0012 * k, ridges=6, start=0.22, root=0.15, blunt=0.45)

    # The tail: heavy, a little wavy, resting towards the back.
    mass.tone, mass.free = (0.46, 1.0), 1.0
    back = fig.joint("Neck")[1]
    for k in range(15):
        a = k * 2.4
        r = 0.011 * math.sqrt((k + 0.5) / 15)
        root = knot + np.array([math.cos(a) * r, -0.017, math.sin(a) * r])
        wave, turn = rng.uniform(0, 6.28), rng.uniform(-0.12, 0.12)
        length = rng.uniform(0.17, 0.25)
        n = round(length / 0.006)
        p, d, path = root.copy(), unit(np.array([math.cos(a) * 0.25, 1.0, 0.05 + math.sin(a) * 0.3])), []
        for i in range(n + 1):
            t = i / n
            path.append(p.copy())
            goal = np.array([0.22 * math.cos(a) * (1 - t) + 0.20 * math.sin(wave + 9 * t) + turn, 0.10 - 0.25 * np.clip(t - 0.3, 0, 1) + 0.12 * math.sin(a) + 0.15 * math.cos(wave + 8 * t), -1.0])
            d = unit(0.80 * d + 0.20 * unit(goal))
            p = p + d * length / n
        path = np.array(path)
        # Never into the neck or the shirt.
        for i, q in enumerate(path):
            place, normal, _, _ = s.tree.find_nearest(Vector(q))
            deep = 0.016 - (Vector(q) - place).dot(normal)
            if deep > 0:
                path[i] = q + np.array(normal) * deep
        for _ in range(4):
            path[1:-1] = (path[:-2] + 2 * path[1:-1] + path[2:]) / 4
        ups = np.tile([math.cos(a) * 0.6, 1.0, 0.1], (n + 1, 1))
        mass.locks(path, ups, 0.026 * rng.uniform(0.85, 1.2), 0.0105, rng, 2, ridges=4, tip=0.7, belly=0.35, start=0.12, spread=0.4)
    # The band that holds it.
    ring = [knot + np.array([0.0165 * math.cos(t), 0.002 + 0.002 * math.sin(3 * t), 0.0165 * math.sin(t)]) for t in np.linspace(0, 2 * np.pi, 33)]
    import sewing
    x, q, _ = sewing.tube(np.array(ring), 0.0042, 10, up=[0, 1, 0])
    mass.add(x, q)

    # Loose strands at the temples: a few thin round ones each side, curved, running out to a point.
    mass.tone = (0.12, 0.95)
    strands = ((1, 46, 25, 0.150, 0.0056, 0.0), (1, 49, 22, 0.128, 0.0043, 0.5), (1, 56, 16, 0.095, 0.0046, 2.0),
               (-1, -48, 24, 0.160, 0.0048, 1.2), (-1, -51, 21, 0.120, 0.0038, 1.8), (-1, -58, 14, 0.100, 0.0038, 3.0))
    for sign, az, el, length, width, swing in strands:
        root = s.on(az, el, 0.003)
        def fall(p, t, sign=sign, swing=swing):
            return np.array([sign * (0.55 * math.cos(4.4 * t + swing) + 0.12), 0.30 * math.sin(4.8 * t + swing) + 0.10, -1.0])
        path, ups = grow(s, root, (sign * 0.6, -0.1, -0.4), fall, length, lambda t: 0.004 + 0.012 * min(1, t * 2.5), 0.12)
        for i, q in enumerate(path):
            place, normal, _, _ = s.tree.find_nearest(Vector(q))
            deep = 0.0045 - (Vector(q) - place).dot(normal)
            if deep > 0:
                path[i] = q + np.array(normal) * deep
        for _ in range(3):
            path[1:-1] = (path[:-2] + 2 * path[1:-1] + path[2:]) / 4
        mass.add(*lock(path, ups, width, width * 0.72, ridges=1, ridge=0.05, around=14, belly=0.30, tip=0.9, start=0.05, root=0.8))
    high, light = mass.melt(voxel=0.0012, triangles=12500)
    return mass, high, light


# ---------------------------------------------------------------- springs

def spring(path, ups, r, turns, width, thick, rng, start=0.06, tip=0.5, uneven=0.0):
    """A curl: a flat lock wound round a line, `turns` times."""
    n = max(14, round(turns * 15))
    k = np.linspace(0, len(path) - 1, n)
    i = np.arange(len(path))
    p, up = (np.stack([np.interp(k, i, a[:, j]) for j in range(3)], 1) for a in (path, ups))
    d = np.gradient(p, axis=0)
    d /= np.linalg.norm(d, axis=1, keepdims=True) + 1e-12
    side = np.cross(d, up)
    side /= np.linalg.norm(side, axis=1, keepdims=True) + 1e-12
    up = np.cross(side, d)
    t = np.linspace(0, 1, n)
    a = rng.choice([-1, 1]) * 2 * np.pi * turns * (t + uneven * 0.06 * np.sin(2 * np.pi * (1.3 * t + rng.uniform(0, 1)))) + rng.uniform(0, 6.28)
    r = r * (1 + uneven * 0.35 * np.sin(2 * np.pi * (1.7 * t + rng.uniform(0, 1))))
    out = side * np.cos(a)[:, None] + up * np.sin(a)[:, None]
    return lock(p + out * (r * np.clip(t / 0.15, 0.25, 1) * (1 - 0.25 * t))[:, None], out, width, thick, ridges=1, ridge=0.10, around=9, start=start, root=0.7, belly=0.5, tip=tip)


# ---------------------------------------------------------------- straight dark hair to the ears and the nape, parted on their right, swept to their left

def hairline_fringe(az, el):
    a = abs(az)
    edge = np.interp(a, [0, 14, 30, 42, 54, 66, 74, 84, 100, 116, 135, 160, 180], [27, 27.5, 29, 27, 12, -10, -17, -7, -4, -32, -46, -52, -54])
    return el - edge


def fringe(fig, seed=11, part=-0.026):
    s = Skull(fig)
    rng = np.random.default_rng(seed)
    mass = Mass()
    mass.cap(fig, s, hairline_fringe, nape=0.0003)
    crown = s.on(-168, 68)
    # Long single hairs that lie over the locks and run out beyond their ends (hairpaint.wisps).
    mass.strands = []

    def flow(p, t):
        away = p - crown
        front = np.clip((s.c[1] + 0.005 - p[1]) / 0.05, 0, 1)
        high = np.clip((p[2] - s.eye - 0.03) / 0.07, 0, 1)
        side = 1.0 if p[0] > part else -1.0
        over = np.array([side * (0.22 + 0.72 * high), 0.05 - 0.40 * high, -0.45 - 0.80 * (1 - high)])
        down = unit(np.array([away[0], away[1], 0]) + 1e-6) * (0.10 + 0.90 * high) + np.array([0, 0, -0.35 - 0.95 * (1 - high)])
        return front * over + (1 - front) * down

    mass.flow = flow

    def lay(az, el, length, width, thick, lift, first=None, free=0.62, settle=0.0045, split=1, cards=0, ears=1.0, low=0.62, high=1.12, stiff=0.80, along=None, **more):
        root = s.on(az, el)
        # No two neighbours end at the same height: some much shorter, few longer.
        length = length * rng.uniform(low, high)
        path, ups = grow(s, root, flow(root, 0) if first is None else np.array(first, float), along or flow, length, lambda t: settle + lift * math.sin(math.pi * min(1, 0.10 + t * 0.85)) ** 0.8, free, ears=ears, stiff=stiff)
        width = width * rng.uniform(0.60, 1.30)
        # The solid lock stops short of its end: from there on single hairs go on, thinner and thinner.
        stop = max(6, round(len(path) * (1 - 0.018 / length))) if cards else len(path)
        mass.locks(path[:stop], ups[:stop], width, thick * rng.uniform(0.85, 1.1), rng, split, **dict(dict(spread=0.60, tip=1.15, belly=0.34, thin=1.15), **more))
        mass.strands += [(path, ups, width, mass.free)] * cards

    # The nape: fine locks on the neck.
    mass.tone, mass.free = (0.05, 0.50), 0.10
    for az in np.arange(-176, 180, 8):
        if abs(az) > 116:
            lay(az + rng.uniform(-3, 3), np.interp(abs(az), [116, 135, 180], [-12, -28, -34]) + rng.uniform(-4, 4), 0.072, 0.013, 0.0050, 0.0, free=1.0, settle=0.0035, low=0.55, cards=3)
    # From below up; every layer reaches nearly as low as the one under it, so that the ends lie at the rim and not all over the head.
    for el, gap, length, thick, lift, tone, free, cards in ((-4, 9, 0.072, 0.0060, 0.002, 0.62, 0.14, 2), (14, 10, 0.098, 0.0070, 0.004, 0.72, 0.20, 2), (34, 11, 0.125, 0.0080, 0.007, 0.84, 0.28, 2), (52, 13, 0.150, 0.0085, 0.010, 0.94, 0.34, 2)):
        mass.tone, mass.free = (0.0, tone), free
        for az in np.arange(-178, 180, gap):
            a = abs(az)
            if a > 56 and hairline_fringe(az, el) > 3:
                # Beside the face to the middle of the ear, behind it on to the neck.
                lay(az + rng.uniform(-3, 3), el + rng.uniform(-4, 4), length * np.interp(a, [56, 95, 125, 180], [0.82, 0.90, 1.12, 1.16]), 0.021, thick, lift, low=0.70, cards=cards)
    mass.tone, mass.free = (0.0, 1.0), 0.42
    for el, gap, length, lift in ((68, 17, 0.176, 0.010), (80, 30, 0.190, 0.010)):
        for az in np.arange(-172, 180, gap):
            if abs(az) > 74:
                lay(az + rng.uniform(-6, 6), el, length * np.interp(abs(az), [74, 100, 135], [0.80, 0.86, 1.0]), 0.026, 0.0085, lift, low=0.72, cards=3)
    # From the parting to both sides, back to front. In front they fall across the forehead, close to the skin, the longest to their left temple.
    for k, y in enumerate(np.linspace(0.045, -0.074, 16)):
        for sign in (-1, 1):
            ahead = np.clip((0.0 - y) / 0.074, 0, 1)
            p = np.array([part + sign * 0.003, s.c[1] + y, s.top])
            az, el, _ = s.angles(p)
            el = max(el, 2.5 - hairline_fringe(az, 0))
            long = (0.165 - 0.030 * ahead) if sign > 0 else (0.138 - 0.036 * ahead)
            lay(az + rng.uniform(-1, 1), el + rng.uniform(-1, 1), long, 0.021, 0.0080, (0.011 - 0.007 * ahead) if sign > 0 else (0.010 - 0.006 * ahead), first=(sign * 1.0, -0.25 * ahead, 0.45),
                free=0.62 + 0.38 * ahead, settle=0.0045 - 0.0018 * ahead, start=0.22, root=0.15, blunt=0.60, low=0.70, cards=4)
    # The shorter front, over the forehead to just above the brows: roots side by side along the hairline and close to the skin, so that it
    # lies there as one edge and throws one shadow.
    sweep = lambda p, t: np.array([0.36 + 0.25 * t, 0, -0.90])
    for row, count, long, lift in ((7, 21, 0.066, 0.002), (15, 19, 0.087, 0.003), (24, 17, 0.108, 0.005)):
        for az in np.linspace(-32, 46, count):
            lay(az + rng.uniform(-1.5, 1.5), row - hairline_fringe(az, 0) + rng.uniform(-2, 2), long * np.interp(az, [-32, -10, 5, 25, 46], [0.70, 0.88, 1.0, 1.05, 1.30]), 0.015, 0.0058, lift, first=(0.40, -0.75, 0.10 * row / 7),
                free=1.0, settle=0.0026, low=0.62, high=1.24, stiff=0.60, along=sweep, start=0.20, root=0.2, cards=4)
    high, light = mass.melt(triangles=9200)
    return mass, high, light


# ---------------------------------------------------------------- drawn up to a full knot of curls on the crown

def hairline_up(az, el):
    a = abs(az)
    edge = np.interp(a, [0, 14, 30, 44, 56, 66, 74, 84, 100, 116, 135, 160, 180], [30.5, 32, 33.5, 29, 13, -8, -19, -19, -18, -33, -47, -52, -54])
    # Nobody's hairline is drawn with a ruler.
    edge = edge + np.clip((80 - a) / 15, 0, 1) * (1.5 * np.sin(az / 5.3 + 0.7) + 1.1 * np.sin(az / 2.3 + 2.0))
    return el - edge


def knot(fig, seed=5):
    s = Skull(fig)
    rng = np.random.default_rng(seed)
    mass = Mass()
    # Over the face the ground stays behind the edge: that is made of single thin roots with skin between them.
    mass.cap(fig, s, lambda az, el: hairline_up(az, el) - 5.0 * np.clip((68 - abs(az)) / 12, 0, 1), off=0.0045, nape=0.0003, front=0.0004)
    foot = s.on(180, 58, 0.010)
    out = unit(foot - s.c)

    def to_foot(p, t):
        return unit(foot - p)

    mass.flow = to_foot

    def lay(az, el, width, thick, lift=0.0015, settle=0.0040, **more):
        root = s.on(az, el)
        a, b = unit(root - s.c), unit(foot - s.c)
        # A small sway: curly hair that is drawn tight still shows its wave.
        wave, sway = rng.uniform(0, 6.28), rng.uniform(0.10, 0.22)

        def flow(p, t):
            g = to_foot(p, t)
            return g + sway * math.sin(wave + 16 * t) * np.cross(s.normal(p), g)

        # Out of the skin, thin, and up on to the head within its first quarter: otherwise the row stands there as a cap's edge.
        def rise(t):
            k = min(1, t / 0.24)
            return -0.0022 + (settle + 0.0022) * k * k * (3 - 2 * k) + lift * math.sin(math.pi * t) + 0.004 * t ** 3

        path, ups = grow(s, root, to_foot(root, 0), flow, math.acos(np.clip(a @ b, -1, 1)) * 0.098 + 0.006, rise, 1.0, stiff=0.55, beside=1.0)
        mass.locks(path, ups, width * rng.uniform(0.9, 1.1), thick, rng, 0, **dict(dict(tip=0.35, belly=0.40, start=0.06, blunt=0.35, root=0.06), **more))

    mass.tone, mass.free = (0.0, 0.50), 0.0
    for az in np.concatenate([np.arange(-176, -98, 9.0), np.arange(102, 180, 9.0)]):
        lay(az + rng.uniform(-1, 1), 1.0 - hairline_up(az, 0), 0.013, 0.0062, ridges=3)
    # Two rows of fine locks over the face, pointed at the root, one behind the other's gaps.
    for az in np.arange(-98, 99, 4.4):
        lay(az + rng.uniform(-1.2, 1.2), 5.5 + rng.uniform(-1, 1.5) - hairline_up(az, 0), 0.0115, 0.0060, ridges=3)
    for az in np.arange(-96, 97, 3.6):
        lay(az + rng.uniform(-1.4, 1.4), rng.choice([0.2, 1.6, 3.2]) + rng.uniform(-0.8, 0.8) - hairline_up(az, 0), rng.uniform(0.0040, 0.0085), 0.0044, ridges=2, start=0.22, blunt=0.0)
    for el, gap in ((20, 13), (50, 14)):
        for az in np.arange(-178, 180, gap):
            if hairline_up(az, el) > 8 and (abs(az) < 125 or el < 30):
                lay(az + rng.uniform(-2, 2), el + rng.uniform(-3, 3), 0.016, 0.0068, ridges=4)
    # The band.
    e1 = unit(np.cross(out, [1.0, 0, 0]))
    e2 = np.cross(out, e1)
    import sewing
    ring = [foot + out * 0.006 + (e1 * math.cos(t) + e2 * math.sin(t)) * 0.0225 for t in np.linspace(0, 2 * np.pi, 33)]
    x, q, _ = sewing.tube(np.array(ring), 0.0050, 10, up=out.tolist())
    mass.add(x, q)
    # The curls: out of the band to all sides and round, over a dark core, so that they make one full ball.
    core = foot + out * 0.034
    for k in range(9):
        a = k * 2.4
        z = 1 - 2 * (k + 0.5) / 9
        c = core + (e1 * math.cos(a) + e2 * math.sin(a)) * 0.017 * math.sqrt(1 - z * z) + out * 0.014 * z
        ball = [c + 0.017 * np.array([math.cos(i * math.pi / 7) * math.sin(j * math.pi / 8), math.sin(i * math.pi / 7) * math.sin(j * math.pi / 8), math.cos(j * math.pi / 8)]) for j in range(9) for i in range(14)]
        mass.add(np.array(ball), [(j * 14 + i, (j + 1) * 14 + i, (j + 1) * 14 + (i + 1) % 14, j * 14 + (i + 1) % 14) for j in range(8) for i in range(14)])
    mass.tone, mass.free = (0.30, 1.0), 0.45
    count = 120
    for k in range(count):
        z = 1 - 1.75 * (k + 0.5) / count
        a = k * math.pi * (3 - 5 ** 0.5)
        d = unit(out * z + (e1 * math.cos(a) + e2 * math.sin(a)) * math.sqrt(1 - z * z))
        root = core + d * 0.020
        fall = unit(np.cross(d, rng.normal(0, 1, 3))) * rng.uniform(0.4, 0.9) + np.array([0, 0, -0.35])
        t = np.linspace(0, 1, 9)[:, None]
        length = rng.uniform(0.022, 0.036)
        path = root + d * length * (t - 0.35 * t ** 2) + fall * length * 0.55 * t ** 2
        mass.add(*spring(path, np.tile(unit(np.cross(d, [0.3, 0.5, 0.8])), (9, 1)), rng.uniform(0.0042, 0.0062), rng.uniform(1.5, 2.6), 0.0058, 0.0034, rng))
    # Loose curls before the ears are drawn, not modelled: as solids they read as sticks or break into dashes (hairpaint.tiles).
    # They lie on the skin: further out, those of the far temple hang in the air beside the face as thin lines.
    mass.loops = []
    for sign in (-1, 1):
        for az, up, length in ((53, 7.0, 0.032), (57, 6.0, 0.043), (60, 9.0, 0.036), (63, 7.0, 0.046), (66, 9.0, 0.039), (70, 9.0, 0.043)):
            root = s.on(sign * az, up - hairline_up(sign * az, 0))
            path, ups = grow(s, root, np.array([0.10 * sign, -0.7, -0.4]), lambda p, t: np.array([0.05 * sign, -0.25 + 0.3 * t, -1.0]), length * rng.uniform(0.9, 1.1), lambda t: 0.0034, 1.0)
            # Turned towards the face about its own line, so that it is seen from in front too.
            across = np.cross(np.gradient(path, axis=0), ups)
            across /= np.linalg.norm(across, axis=1, keepdims=True)
            turn = math.radians(rng.uniform(28, 42)) * -np.sign(across[:, 1].mean())
            mass.loops.append((path, ups * math.cos(turn) + across * math.sin(turn), 0.0105 * rng.uniform(0.85, 1.15)))
    mass.babies = 76
    high, light = mass.melt(voxel=0.0011, smooth=1, triangles=10800)
    return mass, high, light


# ---------------------------------------------------------------- full short coils

def hairline_coils(az, el):
    a = abs(az)
    edge = np.interp(a, [0, 18, 34, 44, 52, 62, 72, 84, 100, 116, 135, 160, 180], [30, 30, 30.5, 27, 12, -7, -16, -6, -3, -29, -42, -47, -49])
    return el - edge


def coils(fig, seed=7, apart=0.0088):
    """Springs side by side over the whole scalp, shorter towards the hairline and the neck, so that the outline is round."""
    s = Skull(fig)
    rng = np.random.default_rng(seed)
    mass = Mass()
    mass.cap(fig, s, hairline_coils, off=0.0068, nape=0.0003, front=0.0007)
    mass.flow = lambda p, t: np.array([0.0, 0.6, 0.8])
    count = round(4 * np.pi * 0.098 ** 2 / apart ** 2)
    # Two sets: a low one that fills, a high one that makes the outline.
    for low, turn in ((True, 0.0), (False, 40.0)):
        mass.tone, mass.free = ((0.0, 0.55), 0.05) if low else ((0.12, 1.0), 0.16)
        for k in range(count):
            z = 1 - 2 * (k + 0.5) / count
            az, el = (math.degrees(k * math.pi * (3 - 5 ** 0.5)) + turn + 180) % 360 - 180, math.degrees(math.asin(z))
            az, el = az + rng.uniform(-2, 2) / max(0.3, math.cos(math.radians(el))), min(89, el + rng.uniform(-2, 2))
            depth = hairline_coils(az, el)
            if depth < 0.3:
                continue
            full = np.interp(el, [-45, -10, 25, 55], [0.42, 0.62, 0.90, 1.0]) * np.interp(depth, [0, 6, 16], [0.26, 0.60, 1.0]) * (0.62 if low else 1.0)
            up = s.normal(s.on(az, el))
            side = unit(np.cross(up, rng.normal(0, 1, 3)))
            height = 0.027 * full * rng.uniform(0.82, 1.15)
            t = np.linspace(0, 1, 9)[:, None]
            # The last turn lies nearly flat, as a ring with its end tucked in: ends that stand out come to points.
            rise = np.where(t < 0.6, t / 0.6, 1 - 0.18 * (t - 0.6) / 0.4)
            path = s.on(az, el, 0.001) + up * height * rise + (side * rng.uniform(0.15, 0.45) + np.array([0, 0, -0.12])) * height * t ** 2
            mass.add(*spring(path, np.tile(side, (9, 1)), rng.uniform(0.0040, 0.0056) * (0.65 + 0.35 * full), 1.2 + 1.6 * full, 0.0040, 0.0034, rng, tip=0.10))
    # Single coils that read as rings: ribbons, too thin to be sculpted. They lie down among the others: any that rises over them is a hook in the outline.
    mass.curls, rings = [], 150
    for k in range(rings):
        z = 1 - 1.55 * (k + 0.5) / rings
        az, el = (math.degrees(k * math.pi * (3 - 5 ** 0.5)) + 20 + 180) % 360 - 180, math.degrees(math.asin(z))
        depth = hairline_coils(az, el)
        if depth < 3:
            continue
        full = np.interp(el, [-45, -10, 25, 55], [0.42, 0.62, 0.90, 1.0]) * np.interp(depth, [0, 6, 16], [0.26, 0.60, 1.0])
        up = s.normal(s.on(az, el))
        side = unit(np.cross(up, rng.normal(0, 1, 3)))
        line = unit(side + up * rng.uniform(-0.25, 0.05))
        path = s.on(az, el, 0.027 * full * rng.uniform(0.66, 0.80)) + line * 0.007 * np.linspace(-0.5, 0.5, 8)[:, None]
        mass.curls.append((path, np.tile(up, (8, 1)), rng.uniform(0.0036, 0.0052), rng.uniform(1.3, 2.0), rng.uniform(0.0020, 0.0028), 0.35))
    high, light = mass.melt(voxel=0.0011, smooth=1, triangles=13000)
    return mass, high, light


STYLES = {"swept": swept, "tied": tied, "fringe": fringe, "knot": knot, "coils": coils}
