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

    def radius(self, azimuth, elevation):
        j, i = ((azimuth + 180) / 2) % 180, np.clip((elevation + 90) / 2, 0, 89.99)
        a, b = int(i), int(j)
        f, g = i - a, j - b
        r = self.r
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


def grow(skull, root, first, flow, length, height, free=1.0, step=0.005, stiff=0.80):
    """A lock's middle line. `flow(p, t)` is where hair at p wants to go; `height(t)` how far it lies from the skull;
    from the share `free` of its length on it may leave the skull."""
    p = np.array(root, float)
    d = unit(np.array(first, float))
    n = max(5, round(length / step))
    path, ups = [], []
    for i in range(n + 1):
        t = i / n
        az, el, r = skull.angles(p)
        up = skull.normal(p)
        surface = skull.radius(az, el)
        want = surface + height(t)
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


def lock(path, ups, width, thick, ridges=5, phase=0.0, twist=0.0, around=28, start=0.10, tip=0.75, belly=0.38, ridge=0.17, root=0.35):
    """The lock's skin: rings of points along its line, closed at both ends."""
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
    fall = np.clip((1 - t) / (1 - belly), 0, 1) ** tip
    w = np.maximum(width * 0.5 * grow_ * fall, 0.0006)
    h = np.maximum(thick * (root + (1 - root) * grow_) * np.clip((1 - t) / 0.6, 0, 1) ** 0.6, 0.0006)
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
    return rings.reshape(-1, 3), q


class Mass:
    """Gathers locks and turns them into one sculpted surface."""
    def __init__(self):
        self.x, self.q, self.count = [], [], 0

    def add(self, x, q):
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
            self.add(*lock(p[:stop], u[:stop], width * rng.uniform(0.36, 0.55), thick * rng.uniform(0.6, 0.85), ridges=2, phase=rng.uniform(0, 6.28), around=16))

    def cap(self, fig, skull, inside, off=0.004):
        """The hair's ground: the scalp itself, lifted, with its edge at the hairline."""
        E, A = 60, 120
        k = -np.ones((E, A), int)
        pts = []
        for i in range(E):
            for j in range(A):
                az, el = j * 3 - 180, i * 3 - 88
                depth = inside(az, el)
                if depth > 0:
                    k[i, j] = len(pts)
                    pts.append(skull.on(az, el, min(off, 0.0002 + depth * 0.0006)))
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

    def melt(self, voxel=0.0012, smooth=2, triangles=13000, name="Hair"):
        mesh = bpy.data.meshes.new(name + "High")
        mesh.from_pydata(np.concatenate(self.x).tolist(), [], self.q)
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
    for part in parts[:-1]:
        bmesh.ops.delete(bm, geom=part, context="FACES")
    if body_tree:
        away = []
        for f in bm.faces:
            c = f.calc_center_median()
            place, normal, _, dist = body_tree.find_nearest(c)
            if place is not None and (c - place).dot(normal) < -0.002:
                away.append(f)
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

def hairline(az, el):
    """Degrees inside the hair: positive on the scalp, negative on face, ears and neck."""
    a = abs(az)
    edge = np.interp(a, [0, 14, 30, 44, 56, 66, 74, 84, 100, 116, 135, 160, 180], [27, 27.5, 31, 29, 14, -6, -14, 6, 12, -4, -30, -40, -42])
    return el - edge


def swept(fig, seed=3, part=17.0):
    """Side parting at azimuth `part` over the forehead, running back to the crown."""
    s = Skull(fig)
    rng = np.random.default_rng(seed)
    mass = Mass()
    mass.cap(fig, s, hairline)
    part_x = 0.030

    def flow(p, t):
        side = 1.0 if p[0] > part_x else -1.0
        high = np.clip((p[2] - s.eye - 0.045) / 0.055, 0, 1)
        back = np.clip((p[1] - s.c[1]) / 0.07, -1, 1)
        g = np.array([side * (0.75 * high + 0.05), 0.75 - 0.55 * np.clip(back, 0, 1), -0.25 - 0.95 * (1 - high)])
        # At the nape the ends turn out, and the wind takes them to his right.
        low = np.clip((s.eye - 0.035 - p[2]) / 0.04, 0, 1)
        g += low * np.array([side * 0.25 - 0.25, 0.75, 0.55])
        return g

    def lay(az, el, first, length, width, thick, lift, free=0.72, settle=0.005, split=2, **more):
        root = s.on(az, el)
        first = np.array(first, float)
        path, ups = grow(s, root, first, flow, length * rng.uniform(0.9, 1.1), lambda t: settle + lift * math.sin(math.pi * min(1, t * 1.05)) ** 0.8, free)
        mass.locks(path, ups, width * rng.uniform(0.88, 1.12), thick, rng, split, **more)

    # The lower layer: round the back and behind the ears.
    for az in np.arange(-174, 180, 16):
        a = abs(az)
        if a < 98:
            continue
        lay(az + rng.uniform(-4, 4), np.interp(a, [98, 130, 180], [18, 4, -4]) + rng.uniform(-3, 3), (0.15 * np.sign(az), 0.25, -1),
            np.interp(a, [98, 130, 180], [0.085, 0.105, 0.110]) * rng.uniform(0.85, 1.15), 0.034, 0.0095, 0.004, 0.5, spread=0.6)
    # Over the ears and the temples.
    for sign in (1, -1):
        for az, el, length in ((60, 15, 0.050), (68, 23, 0.075), (80, 28, 0.090), (94, 30, 0.095), (110, 28, 0.115)):
            lay(sign * az, el, (0.1 * sign, 0.9, -0.35), length, 0.027, 0.0085, 0.004, 0.75)
    # The middle layer.
    for az in np.arange(-172, 180, 17):
        a = abs(az)
        if a < 66:
            continue
        lay(az + rng.uniform(-4, 4), np.interp(a, [66, 120, 180], [42, 44, 34]), (0.4 * np.sign(az), 0.8, -0.4),
            np.interp(a, [66, 120, 180], [0.105, 0.120, 0.120]), 0.036, 0.0095, 0.007, 0.7)
    # From the crown down the back.
    for el, length, off in ((50, 0.125, 0.007), (68, 0.135, 0.009)):
        for az in np.arange(-176, 180, 21):
            if abs(az) > 88:
                lay(az + rng.uniform(-3, 3), el, (0.8 * math.sin(math.radians(az)), 0.6, -0.3), length, 0.042, 0.0100, off, 0.7)
    # The top: from the parting to both sides, back to front, so that the front lies over the rest.
    for y in np.linspace(0.060, -0.062, 11):
        for sign, long in ((1, 0.120), (-1, 0.155)):
            p = np.array([part_x + sign * 0.003, s.c[1] + y, s.top])
            az, el, _ = s.angles(p)
            lay(az, el, (sign * 1.0, 0.45, 0.25), long, 0.038, 0.0105, 0.009 if sign > 0 else 0.014, 0.8, start=0.30, root=0.12)
    # The front, two rows deep: rises from the hairline and is swept over and back.
    for az, el, sign, length, lift in ((-30, 47, -1, 0.125, 0.012), (-14, 46, -1, 0.140, 0.017), (4, 45, -1, 0.150, 0.021),
                                       (44, 34, 1, 0.095, 0.005), (34, 36, 1, 0.110, 0.007), (25, 36, 1, 0.125, 0.009),
                                       (-36, 35, -1, 0.115, 0.010), (-25, 31, -1, 0.135, 0.014), (-13, 30, -1, 0.150, 0.019), (-1, 30, -1, 0.165, 0.023), (11, 31, -1, 0.170, 0.025)):
        lay(az, el, (sign * 0.75, 0.25 if sign > 0 else -0.2, 0.7), length, 0.036, 0.0110, lift, 0.85, ridges=6)
    high, light = mass.melt()
    return s, high, light
