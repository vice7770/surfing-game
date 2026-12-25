"""Gives the melted hair its colour, its fine strands, its wet shape and a light form for the distance.

What the game reads besides the usual: the attribute `_FLOW` (glTF axes): xyz = where the hair runs at this point, w = how free it is
to move, 0 on the skull to 1 at a loose end. The normal map is written in that frame: red along the hair, green across it (up x along),
so the game can take the hair's direction as the mesh's tangent and let light run along the lock. The shape key `Soaked` is the wet hair.
"""
import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

import hair
import sewing

# Linear colours from root to tip, those the two surfers wear today (hairStyles.ts: Human.curls, Human.saltpony).
COLOURS = {"swept": ((0.058, 0.024, 0.011), (0.88, 0.51, 0.237)), "tied": ((0.124, 0.065, 0.034), (1.0, 0.72, 0.394))}


# The foot of the texture, a share of its height, holds tiles of fine loose hairs.
FOOT, TILES = 0.07, 8


def unit(a):
    return a / (np.linalg.norm(a, axis=-1, keepdims=True) + 1e-12)


def raster(uv, size):
    """For each texel the triangle that covers it (-1: none) and its place in it. `uv`: triangles x 3 x 2, v up the picture."""
    face, where = np.full((size, size), -1), np.zeros((size, size, 3), np.float32)
    for i, t in enumerate(uv * size - 0.5):
        lo, hi = np.maximum(np.ceil(t.min(0) - 0.7), 0).astype(int), np.minimum(np.floor(t.max(0) + 0.7), size - 1).astype(int)
        if (hi < lo).any():
            continue
        x, y = np.meshgrid(np.arange(lo[0], hi[0] + 1), np.arange(lo[1], hi[1] + 1))
        a, b, c = t
        area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
        if abs(area) < 1e-9:
            continue
        v = ((x - a[0]) * (c[1] - a[1]) - (y - a[1]) * (c[0] - a[0])) / area
        w = ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / area
        near = 0.7 / np.sqrt(abs(area))
        k = (v > -near) & (w > -near) & (v + w < 1 + near)
        exact = (v >= 0) & (w >= 0) & (v + w <= 1)
        k &= exact | (face[y, x] < 0)
        face[y[k], x[k]] = i
        where[y[k], x[k]] = np.stack([1 - v - w, v, w], -1)[k]
    return face, where


def spill(a, known, rounds=6):
    """Spreads the painted texels over the edges of their islands, so that small mip levels don't pick up the ground."""
    a, known = a.copy(), known.copy()
    for _ in range(rounds):
        total, count = np.zeros_like(a), np.zeros(known.shape)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            k = np.roll(known, (dy, dx), (0, 1))
            total += np.roll(a, (dy, dx), (0, 1)) * k[..., None]
            count += k
        new = ~known & (count > 0)
        a[new] = total[new] / count[new][:, None]
        known |= new
    a[~known] = a[known].mean(0)
    return a


def image(name, a, path, colour):
    """`a`: rows from the bottom up, 0..1; `colour`: values are linear light and saved as sRGB."""
    h, w = a.shape[:2]
    if colour:
        a = np.array(a)
        a[..., :3] = (lambda a: np.where(a <= 0.0031308, a * 12.92, 1.055 * np.maximum(a, 1e-9) ** (1 / 2.4) - 0.055))(a[..., :3])
    out = bpy.data.images.new(name, w, h, alpha=a.shape[2] == 4)
    out.colorspace_settings.name = "sRGB" if colour else "Non-Color"
    out.pixels.foreach_set((a if a.shape[2] == 4 else np.concatenate([a, np.ones((h, w, 1))], -1)).astype(np.float32).ravel())
    out.filepath_raw, out.file_format = path, "PNG"
    out.save()
    return out


def shot(light, source, kind, size, attribute=None, samples=1):
    """Bakes one thing from `source` onto the light mesh's texture; floats, rows from the bottom up."""
    target = bpy.data.images.new("Bake", size, size, float_buffer=True, alpha=False)
    target.colorspace_settings.name = "Non-Color"
    m = bpy.data.materials.new("Bake")
    m.use_nodes = True
    node = m.node_tree.nodes.new("ShaderNodeTexImage")
    node.image = target
    m.node_tree.nodes.active = node
    light.data.materials.clear()
    light.data.materials.append(m)
    if attribute:
        g = bpy.data.materials.new("Glow")
        g.use_nodes = True
        n = g.node_tree.nodes
        a, e = n.new("ShaderNodeAttribute"), n.new("ShaderNodeEmission")
        a.attribute_name = attribute
        g.node_tree.links.new(a.outputs["Vector"], e.inputs["Color"])
        g.node_tree.links.new(e.outputs["Emission"], n["Material Output"].inputs["Surface"])
        source.data.materials.clear()
        source.data.materials.append(g)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = samples
    others = [o for o in scene.objects if o not in (light, source) and not o.hide_render]
    for o in others:
        o.hide_render = True
    bpy.ops.object.select_all(action="DESELECT")
    source.select_set(True)
    light.select_set(True)
    bpy.context.view_layer.objects.active = light
    more = dict(normal_space="OBJECT") if kind == "NORMAL" else {}
    bpy.ops.object.bake(type=kind, use_selected_to_active=True, cage_extrusion=0.006, max_ray_distance=0.02, margin=0, **more)
    for o in others:
        o.hide_render = False
    out = np.empty(size * size * 4, np.float32)
    target.pixels.foreach_get(out)
    bpy.data.images.remove(target)
    return out.reshape(size, size, 4)[..., :3]


def wander(x, seed):
    """Smooth noise in one dimension, -1..1; `seed`: whole numbers, one curve each."""
    def value(i):
        h = np.sin(i * 127.1 + seed * 311.7) * 43758.5453
        return 2 * (h - np.floor(h)) - 1
    i = np.floor(x)
    f = x - i
    f = f * f * (3 - 2 * f)
    return value(i) * (1 - f) + value(i + 1) * f


def strands(across, tone, number):
    """Relief of single strands and bundles over a lock: height (about -1..1) as a function of the place across, metres."""
    drift = 0.0011 * wander(tone * 7, number + 17) + 0.0005 * wander(tone * 19, number + 91)
    c = across + drift
    fine, bundle, wide = wander(c / 0.00055, number), wander(c / 0.0012, number + 5), wander(c / 0.0034, number + 11)
    return 0.40 * fine + 0.38 * bundle + 0.32 * wide


class Head:
    """The light hair with, at each of its points, what the nearest lock knows."""
    def __init__(self, light, mass, normal):
        mesh = light.data
        self.x, self.n = hair.points(mesh), normal
        facts, own = np.concatenate(mass.facts), np.concatenate(mass.x)
        keep = np.flatnonzero(facts[:, 2] >= 0)
        tree = KDTree(len(keep))
        for i, k in enumerate(keep):
            tree.insert(own[k], i)
        tree.balance()
        flow, self.tone, self.free, self.middle = np.zeros((len(self.x), 3)), np.zeros(len(self.x)), np.zeros(len(self.x)), np.zeros((len(self.x), 3))
        for i, p in enumerate(self.x.tolist()):
            near = tree.find_n(p, 10)
            w = np.array([1 / (d + 0.0006) ** 2 for _, _, d in near])
            f = facts[keep[[k for _, k, _ in near]]]
            f_ = f[:, 4:7] * np.sign(f[:, 4:7] @ f[0, 4:7])[:, None]
            flow[i] = (w[:, None] * f_).sum(0)
            self.tone[i], self.free[i] = (w @ f[:, 0]) / w.sum(), (w @ f[:, 3]) / w.sum()
            self.middle[i] = f[0, 7:10]
        flow -= (flow * normal).sum(1, keepdims=True) * normal
        self.flow = unit(flow)


def tiles(style, rows, columns, seed=9):
    """The foot of the texture: tiles of fine loose hairs, root left, tip right; the last one a single hair."""
    rng = np.random.default_rng(seed)
    root, tip = (np.array(c) for c in COLOURS[style])
    wide = columns // TILES
    colour, normal = np.zeros((rows, columns, 4)), np.full((rows, columns, 3), 0.5)
    normal[..., 2] = 1
    # Nowhere quite 0: the picture's packer throws the colour away under clear texels.
    colour[..., 3] = 0.03
    y, t = np.arange(rows)[:, None] / rows, np.linspace(0, 1, wide)[None]
    for k in range(TILES):
        here = colour[:, k * wide:(k + 1) * wide]
        here[..., :3] = root + (tip - root) * (0.10 + 0.34 * t[..., None])
        for _ in range(1 if k == TILES - 1 else 22):
            single = k == TILES - 1
            at = 0.47 if single else rng.uniform(0.14, 0.80)
            line = at + (0 if single else 0.05 * np.sin(rng.uniform(2, 5) * t + rng.uniform(0, 6)) + rng.uniform(-0.10, 0.10) * t ** 2)
            start, end = (0, 1) if single else (rng.uniform(0, 0.10), rng.uniform(0.55, 0.98))
            half = (0.05 if single else rng.uniform(0.012, 0.020)) * np.clip((t - start) / 0.05, 0, 1) * np.clip((end - t) / (0.5 if not single else 0.3), 0, 1) ** 0.6
            on = np.clip((half - abs(y - line)) * rows + 0.5, 0, 1) * (half > 0.002)
            light = np.clip(rng.uniform(0.12, 0.40) + 0.26 * t, 0, 1)[..., None] ** 1.3
            here[..., :3] = np.where(on[..., None] > 0.25, root + (tip - root) * light, here[..., :3])
            here[..., 3] = np.maximum(here[..., 3], on)
    return colour, normal


def paint(light, high, mass, normal, folder, style, size=1536):
    """Colour and normal map, and the head's facts for the game."""
    head = Head(light, mass, normal)
    locks = bpy.data.meshes.new("Locks")
    locks.from_pydata(np.concatenate(mass.x).tolist(), [], mass.q)
    facts = np.concatenate(mass.facts)
    a = locks.attributes.new("strand", "FLOAT_VECTOR", "POINT")
    a.data.foreach_set("vector", np.column_stack([facts[:, 0], facts[:, 1] * 10 + 1, facts[:, 2]]).ravel())
    locks.shade_smooth()
    source = bpy.data.objects.new("Locks", locks)
    bpy.context.scene.collection.objects.link(source)
    seen = shot(light, source, "EMIT", size, "strand")
    bpy.data.objects.remove(source)
    high.data.shade_smooth()
    shape = unit(shot(light, high, "NORMAL", size) * 2 - 1)
    shade = shot(light, high, "AO", size // 2, samples=24)[..., 0].repeat(2, 0).repeat(2, 1)

    mesh = light.data
    corner = np.empty(len(mesh.loops), int)
    mesh.loops.foreach_get("vertex_index", corner)
    uv = np.empty(len(mesh.loops) * 2)
    mesh.uv_layers.active.data.foreach_get("uv", uv)
    tri, uv = corner.reshape(-1, 3), uv.reshape(-1, 3, 2)
    face, where = raster(uv, size)
    face[:int(FOOT * size)] = -1
    known = face >= 0
    mix = lambda a: np.einsum("nk,nk...->n...", where[known], a[tri[face[known]]])
    n, along = unit(mix(head.n)), unit(mix(head.flow))
    up_x_along = np.cross(n, along)
    place, own = mix(head.x), seen[known]
    number, tone, across = np.round(own[:, 2]), own[:, 0], (own[:, 1] - 1) / 10
    bare = number < 0.5
    tone = np.where(bare, mix(head.tone), tone)
    across = np.where(bare, -(place * up_x_along).sum(1), across)
    step = 0.00012
    rise = (strands(across + step, tone, number) - strands(across - step, tone, number)) / (2 * step)
    height = strands(across, tone, number)
    # Where the light mesh alone shows (no lock hit), its own normal stands in.
    fine = shape[known]
    fine = np.where((fine * n).sum(1, keepdims=True) > 0.1, fine, n)
    fine = unit(fine + up_x_along * (0.00013 * rise)[:, None])
    # The game crosses the interpolated normal and direction itself, so the map is solved in that same, slightly skew frame.
    frame = np.stack([along, up_x_along, n], -1)
    local = np.linalg.solve(frame, fine[..., None])[..., 0]
    local = unit(np.column_stack([local[:, :2], np.maximum(local[:, 2], 0.15)]))
    normals = np.zeros((size, size, 3))
    normals[known] = local * 0.5 + 0.5

    root, tip = (np.array(c) for c in COLOURS[style])
    dark = np.clip(shade[known], 0, 1)
    each = wander(number * 0.731 + 0.5, 3)
    # Sun reaches what lies outside; roots and what lies under other locks stay dark.
    k = 0.17 + 0.58 * np.clip((tone - 0.04) / 0.86, 0, 1) ** 0.85 + 0.10 * each + 0.13 * height
    k = np.clip(k * (0.62 + 0.38 * dark), 0, 1)
    colour = root + (tip - root) * (k ** 1.7)[:, None]
    colour *= (0.46 + 0.54 * dark)[:, None] * (1 + 0.16 * height)[:, None]
    colours = np.zeros((size, size, 3))
    colours[known] = np.clip(colour, 0, 1)
    print("hair texture covers", round(known.mean(), 3), "of the square, no lock hit", round(bare.mean(), 3), "mean colour", colours[known].mean(0).round(3))
    colours, normals = spill(colours, known), spill(normals, known)
    colours = np.concatenate([colours, np.ones((size, size, 1))], -1)
    rows = int(FOOT * size)
    colours[:rows], normals[:rows] = tiles(style, rows, size)
    return head, image(style + "Colour", colours, f"{folder}/{style}-colour.png", True), image(style + "Normal", normals, f"{folder}/{style}-normal.png", False)


def soaked(head, mass, style):
    """The wet shape: flat on the skull, each lock drawn together towards its own middle, the free ends heavier."""
    skull = mass.skull
    out = head.x.copy()
    for i, p in enumerate(head.x):
        az, el, r = skull.angles(p)
        surface = skull.radius(az, el)
        off = r - surface
        held = 1 - np.clip((off - 0.030) / 0.015, 0, 1) if style == "tied" else 1.0
        t = head.tone[i]
        q = p + (head.middle[i] - p) * (0.42 * np.clip(head.free[i] * 1.6 + 0.35 * t, 0, 1))
        d, r2 = (q - skull.c) / np.linalg.norm(q - skull.c), np.linalg.norm(q - skull.c)
        flat = surface + np.sign(off) * min(abs(r2 - surface), 0.0025 + 0.42 * abs(r2 - surface))
        q = q * (1 - held) + (skull.c + d * flat) * held if off > 0 else p
        q = q + np.array([0, 0, -0.010]) * head.free[i] ** 2
        # Never into the skin.
        place, normal, _, _ = skull.tree.find_nearest(Vector(q))
        if off > 0:
            deep = 0.0022 - (Vector(q) - place).dot(normal)
            if deep > 0:
                q = q + np.array(normal) * min(deep, 0.01)
        out[i] = q
    move = out - head.x
    # Neighbours move alike: the pull towards the middle of a lock must not tear its skin.
    return move


def wisps(mass, light, style, seed=5):
    """Fine hairs in front of the solid locks: narrow cards along the hairline, and single hairs that stand off.
    They read the tiles at the foot of the hair's own texture (`tiles`): the last one holds a single hair."""
    skull, rng = mass.skull, np.random.default_rng(seed)
    solid = BVHTree.FromPolygons(hair.points(light.data).tolist(), [p.vertices[:] for p in light.data.polygons])
    X, UV, Q, F, count = [], [], [], [], 0

    def over(p, off):
        """Lifts a point over the locks that lie under it."""
        d = unit(p - skull.c)
        hit = solid.ray_cast(Vector(skull.c + d * 0.17), Vector(-d), 0.12)
        az, el, r = skull.angles(p)
        return skull.c + d * max(skull.radius(az, el) + 0.0004, (0.17 - hit[3] + off) if hit[0] else 0)

    def card(path, ups, width, group, free):
        nonlocal count
        n = len(path)
        side = unit(np.cross(np.gradient(path, axis=0), ups))
        t = np.linspace(0, 1, n)
        for k, sign in ((0, -1), (1, 1)):
            X.append(path + side * (sign * width / 2))
            UV.append(np.column_stack([(group + 0.02 + 0.96 * t) / TILES, np.full(n, FOOT * (0.04 if k == 0 else 0.90))]))
            F.append(np.column_stack([unit(np.gradient(path, axis=0)), free * t]))
        i = np.arange(n - 1) + count
        Q.extend(np.stack([i, i + n, i + n + 1, i + 1], 1).tolist())
        count += 2 * n

    line = hair.hairline if style == "swept" else hair.hairline_tied
    for az in np.concatenate([np.arange(-64, 66, 2.1), np.arange(-178, -124, 5.0), np.arange(126, 180, 5.0)] if style == "swept" else [np.arange(-66, 68, 2.1), np.arange(-178, -100, 5.0), np.arange(102, 180, 5.0)]):
        az = az + rng.uniform(-0.8, 0.8)
        root = skull.on(az, -line(az, 0) - rng.uniform(1.0, 3.4))
        front = abs(az) < 100
        first = mass.flow(root, 0) * [1, 1, 0.2] + np.array([0, 0.3, 0.75]) if front else np.array([0.1 * np.sign(az), 0.1, -1.0]) if style == "swept" else np.array([0, 0.5, 0.6])
        path, ups = hair.grow(skull, root, first, mass.flow, rng.uniform(0.020, 0.034), lambda t: 0.0006, 1.0, step=0.006)
        path = np.array([over(p, 0.0006) if i else p for i, p in enumerate(path)])
        card(path, ups, rng.uniform(0.008, 0.013), int(rng.integers(0, TILES - 1)), 0.15)
    # Single hairs: over the crown, and out of the tail.
    for _ in range(26):
        az, el = rng.uniform(-180, 180), rng.uniform(25, 80)
        if line(az, el) < 6:
            continue
        lift = rng.uniform(0.002, 0.007)
        path, ups = hair.grow(skull, skull.on(az, el), mass.flow(skull.on(az, el), 0), mass.flow, rng.uniform(0.05, 0.09), lambda t: 0.004, 1.0, step=0.012)
        t = np.linspace(0, 1, len(path))
        path = np.array([over(p, 0.0002 + lift * a ** 1.5) for p, a in zip(path, t)])
        card(path, ups, 0.0022, TILES - 1, 0.4)
    for path, ups in mass.tails:
        for _ in range(2):
            a, b = sorted(rng.uniform(0.05, 1.0, 2))
            piece = path[int(a * len(path)):max(int(b * len(path)), int(a * len(path)) + 8)][::3].copy()
            if len(piece) < 4:
                continue
            t = np.linspace(0, 1, len(piece))
            piece += np.outer(0.009 + 0.010 * t, unit(rng.normal(size=3) * [1, 1, 0.2]))
            card(piece, np.tile([0.0, 1.0, 0.1], (len(piece), 1)), 0.0024, TILES - 1, 1.0)
    return np.concatenate(X), np.concatenate(UV), Q, np.concatenate(F)


def finish(fig, mass, high, light, folder, style, name="Hair", far=1300):
    """The hair as the game gets it: near and far form, colour and normal map, the hair's direction and freedom as a vertex colour, `Soaked`."""
    tree, _ = fig.tree(fig.rest, fig.part("Head", "Neck") > 0.3)
    n = hair.tidy(light, high, tree)
    hair.unwrap(light)
    head, colour, normal = paint(light, high, mass, n, folder, style)
    mesh = light.data
    edges = np.empty(len(mesh.edges) * 2, int)
    mesh.edges.foreach_get("vertices", edges)
    move = sewing.evened(soaked(head, mass, style), edges.reshape(-1, 2), 2)

    less = light.copy()
    less.data = mesh.copy()
    bpy.context.scene.collection.objects.link(less)
    m = less.modifiers.new("Decimate", "DECIMATE")
    m.ratio, m.use_collapse_triangulate = far / len(mesh.polygons), True
    small = bpy.data.meshes.new_from_object(less.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(less)
    near = KDTree(len(head.x))
    for i, p in enumerate(head.x.tolist()):
        near.insert(p, i)
    near.balance()
    objects = []
    bone = next(i for i, b in enumerate(fig.bones) if b.endswith(":Head"))
    for label, data in ((name, mesh), (name + "Far", small)):
        x = hair.points(data)
        at = np.arange(len(x)) if data is mesh else np.array([near.find(p)[1] for p in x.tolist()])
        corner = np.empty(len(data.loops), int)
        data.loops.foreach_get("vertex_index", corner)
        uv = np.empty(len(data.loops) * 2)
        data.uv_layers.active.data.foreach_get("uv", uv)
        uv = uv.reshape(-1, 2).round(6)
        # The texture's seams split points, as the game's file will.
        _, first, k = np.unique(np.column_stack([corner, uv]), axis=0, return_index=True, return_inverse=True)
        k = k.ravel()
        q = [tuple(int(v) for v in k[p.loop_start:p.loop_start + 3]) for p in data.polygons]
        own = corner[first]
        x, own_uv, own_n, flow = x[own], uv[first] * [1, -1] + [0, 1], head.n[at][own], head.flow[at][own]
        free, wet = np.clip(head.free[at][own], 0, 1), move[at][own]
        if data is mesh:
            fx, fuv, fq, ff = wisps(mass, light, style)
            by = np.array([near.find(p)[1] for p in fx.tolist()])
            q += [tuple(i + len(x) for i in f) for f in fq]
            x, own_uv, own_n = np.concatenate([x, fx]), np.concatenate([own_uv, fuv * [1, -1] + [0, 1]]), np.concatenate([own_n, unit(head.n[by])])
            flow, free, wet = np.concatenate([flow, ff[:, :3]]), np.concatenate([free, ff[:, 3]]), np.concatenate([wet, move[by]])
        w = np.zeros((len(x), len(fig.bones)))
        w[:, bone] = 1
        o = sewing.skinned(label, fig.rig, fig.bones, x, q, w, own_uv, own_n, normal, colour=colour)
        # As a vertex colour, in the game's axes: the packer keeps no attribute of our own naming.
        a = o.data.color_attributes.new("Flow", "FLOAT_COLOR", "POINT")
        a.data.foreach_set("color", np.column_stack([unit(flow[:, [0, 2, 1]] * [1, 1, -1]) * 0.5 + 0.5, free]).ravel())
        o.data.color_attributes.active_color = a
        o.shape_key_add(name="Basis")
        soak = o.shape_key_add(name="Soaked")
        soak.data.foreach_set("co", (x + wet).ravel())
        soak.value = 0
        o.data.materials[0].name = "People." + style
        print(label, "triangles", sum(len(f) - 2 for f in q), "points", len(x))
        objects.append(o)
    print("Soaked moves", (1000 * np.percentile(np.linalg.norm(move, axis=1), [50, 90, 100])).round(1), "mm")
    return objects
