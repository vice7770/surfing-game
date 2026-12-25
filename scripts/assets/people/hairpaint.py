"""Gives the melted hair its colour, its fine strands, its wet shape and a light form for the distance.

What the game reads besides the usual: the attribute `_FLOW` (glTF axes): xyz = where the hair runs at this point, w = how free it is
to move, 0 on the skull to 1 at a loose end. The normal map is written in that frame: red along the hair, green across it (up x along),
so the game can take the hair's direction as the mesh's tangent and let light run along the lock. The shape key `Soaked` is the wet hair.
"""
import json

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

import hair
import sewing

# Linear colours from root to tip, those the surfers wear today (hairStyles.ts).
COLOURS = {"swept": ((0.058, 0.024, 0.011), (0.88, 0.51, 0.237)), "tied": ((0.124, 0.065, 0.034), (1.0, 0.72, 0.394)),
           "fringe": ((0.005, 0.003, 0.002), (0.068, 0.038, 0.022)), "knot": ((0.011, 0.0065, 0.0048), (0.117, 0.055, 0.027)),
           "coils": ((0.004, 0.0026, 0.002), (0.046, 0.024, 0.014))}
# How many cards of fine loose hairs stand at the hairline. Coils have none: straight hairs there would belong to somebody else.
CARDS = {"swept": 420, "tied": 260, "fringe": 110, "knot": 380, "coils": 0}
# How much of its height over the scalp wet hair keeps: a coil stays a coil.
WET = {"coils": 0.80, "knot": 0.75}


# The foot of the texture, a share of its height, holds tiles of fine loose hairs.
FOOT, TILES = 0.07, 8
# What the tiles hold: many hairs, few, the end of a lock, a loose curl; and for each kind which tile shows which of the four tones.
KINDS = {"fringe": ["end"] * 4 + ["loose"] * 4, "knot": ["edge"] * 4 + ["loose"] * 2 + ["curl"] * 2}
PLAIN = ["many"] * 4 + ["few"] * 4


def tile_of(style, kind, tone):
    own = [k for k, name in enumerate(KINDS.get(style, PLAIN)) if name == kind]
    return own[tone * len(own) // 4]


# Where each style's hair begins on the head, and at what azimuth it is parted.
LINES = {"swept": (hair.hairline, 16.5), "tied": (hair.hairline_tied, 6.5), "fringe": (hair.hairline_fringe, -19),
         "knot": (hair.hairline_up, 999), "coils": (hair.hairline_coils, 999)}


def unit(a):
    return a / (np.linalg.norm(a, axis=-1, keepdims=True) + 1e-12)


def raster(uv, size, reach=0.7):
    """For each texel the triangle that covers it (-1: none) and its place in it. `uv`: triangles x 3 x 2, v up the picture.
    `reach`: how far beyond its edge a triangle still claims free texels."""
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
        near = reach / np.sqrt(abs(area))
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


def flat(flow, normal):
    """The hair's direction laid into the surface. Where it points straight out there is none left: any one across the normal does,
    because without one the game's shader has no frame to light it in."""
    flow = flow - (flow * normal).sum(1, keepdims=True) * normal
    lost = np.linalg.norm(flow, axis=1) < 0.12
    flow[lost] = np.cross(normal[lost], np.where(abs(normal[lost][:, :1]) < 0.8, [[1.0, 0, 0]], [[0, 0, 1.0]]))
    return unit(flow)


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
            flow[i] = (w[:, None] * f_).sum(0) / w.sum()
            self.tone[i], self.free[i] = (w @ f[:, 0]) / w.sum(), (w @ f[:, 3]) / w.sum()
            self.middle[i] = f[0, 7:10]
        self.flow = flat(flow, normal)


def tiles(tones, rows, columns, seed=9, kinds=PLAIN):
    """The foot of the texture: tiles of single loose hairs, root left, tip right. The first half of them holds more hairs, the second a few.
    They stay apart: drawn small, hairs that touch melt into one solid strip. `tones`: the colours of each half's tiles, from dark to light."""
    rng = np.random.default_rng(seed)
    wide = columns // TILES
    colour, normal = np.zeros((rows, columns, 4)), np.full((rows, columns, 3), 0.5)
    normal[..., 2] = 1
    # Nowhere quite 0: the picture's packer throws the colour away under clear texels.
    colour[..., 3] = 0.03
    y, t = np.arange(rows)[:, None] / rows, np.linspace(0, 1, wide)[None]
    for k in range(TILES):
        here = colour[:, k * wide:(k + 1) * wide]
        # The colour of the hair behind it, a tone darker towards the root.
        along = tones[k % len(tones)] * (0.84 + 0.16 * np.clip(t / 0.6, 0, 1))[..., None]
        here[..., :3] = along
        if kinds[k] == "curl":
            # One curl of hairs that run side by side, a strong one and a fine one beside it. Hairs out of step cross each other at
            # every turn and read as a chain; one that leaves the curl reads as a straight dotted line of its own from the front.
            turns, phase = rng.uniform(2.6, 3.6), rng.uniform(0, 6)
            for i, (thick, step, ends) in enumerate(((0.056, 0, 1.0), (0.034, 0.26, 0.60))):
                wide_ = 0.05 + 0.26 * np.clip(t / 0.5, 0, 1) - 0.05 * t
                line = 0.47 + 0.05 * i * t + wide_ * np.sin(2 * np.pi * turns * (t + 0.12 * t ** 2) + phase + step * (0.4 + t))
                half = thick * np.clip(t / 0.1, 0, 1) ** 0.5 * np.clip((ends - t) / 0.55, 0, 1) ** 0.6
                # The line is steep between two bends: its breadth is measured across it, not up the picture.
                steep = np.sqrt(1 + (np.gradient(line[0]) * rows) ** 2)[None]
                far = abs(y - line) / steep
                here[..., 3] = np.maximum(here[..., 3], np.clip((half - far) * rows + 0.5, 0, 1) * (half > 0.004))
            continue
        many = {"many": 7, "few": 3, "end": 6, "edge": 5, "loose": 2}[kinds[k]]
        for i in range(many):
            at = 0.10 + 0.76 * (i + rng.uniform(0.15, 0.85)) / many
            line = at + 0.03 * np.sin(rng.uniform(2, 5) * t + rng.uniform(0, 6)) + rng.uniform(-0.07, 0.07) * t ** 2
            start, end = rng.uniform(0, 0.12), rng.uniform(0.70, 0.98)
            half = rng.uniform(0.018, 0.027) * np.clip((t - start) / 0.34, 0, 1) ** 0.5 * np.clip((end - t) / 0.6, 0, 1) ** 0.5
            if kinds[k] == "end":
                # Small locks, each running out to a point: close at the root, apart at the tip, no two of one length.
                end = 0.46 + 0.52 * ((i * 0.618 + 0.13 * k) % 1)
                line = 0.47 + (line - 0.47) * (0.72 + 0.28 * t)
                half = rng.uniform(0.050, 0.085) * np.clip((t - start) / 0.25, 0, 1) ** 0.5 * np.clip((end - t) / 0.60, 0, 1) ** 0.85
            if kinds[k] == "loose":
                # A strand that stands off: thick enough to stay a line from some metres away.
                half = rng.uniform(0.050, 0.075) * (1.35 if kinds[0] == "end" else 1) * np.clip((t - start) / 0.25, 0, 1) ** 0.5 * np.clip((end - t) / 0.60, 0, 1) ** 0.7
            if kinds[k] == "edge":
                # Hair drawn up tight: small bundles, each a point on the skin, closing towards the hair they run into.
                start = rng.uniform(0, 0.30)
                half = rng.uniform(0.035, 0.060) * np.clip((t - start) / 0.65, 0, 1) ** 0.7 * np.clip((1 - t) / 0.1, 0, 1) ** 0.5
            on = np.clip((half - abs(y - line)) * rows + 0.5, 0, 1) * (half > 0.002)
            light = rng.uniform(0.92, 1.08)
            near = abs(y - line) < half + 0.03
            here[..., :3] = np.where(near[..., None], along * light, here[..., :3])
            here[..., 3] = np.maximum(here[..., 3], on)
    return colour, normal


class Behind:
    """The colour of the hair at the hairline, in as many tones as there are tiles for each kind of card."""
    def __init__(self, places, colours, reach=60):
        self.tree = KDTree(len(places))
        for i, p in enumerate(places.tolist()):
            self.tree.insert(p, i)
        self.tree.balance()
        self.colours, self.reach = colours, reach
        even = np.array([self.at(p) for p in places[::11].tolist()])
        self.tones = np.array([even[part].mean(0) for part in np.array_split(np.argsort(even.sum(1)), TILES // 2)])
        # The locks' shine takes colour from them; these hairs have none, so they are painted a little greyer.
        self.paint = 0.78 * self.tones + 0.22 * self.tones.mean(1, keepdims=True)

    def at(self, p):
        return self.colours[[k for _, k, _ in self.tree.find_n(p, self.reach)]].mean(0)

    def tone(self, p):
        return int(np.argmin(abs(self.tones.sum(1) - self.at(p).sum())))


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
    shade = shot(light, high, "AO", size // 2, samples=24)

    mesh = light.data
    corner = np.empty(len(mesh.loops), int)
    mesh.loops.foreach_get("vertex_index", corner)
    uv = np.empty(len(mesh.loops) * 2)
    mesh.uv_layers.active.data.foreach_get("uv", uv)
    tri, uv = corner.reshape(-1, 3), uv.reshape(-1, 3, 2)
    # Only texels the bake has reached count; `spill` fills the edges of the islands from them.
    shade = spill(shade, raster(uv, size // 2, 0)[0] >= 0)[..., 0].repeat(2, 0).repeat(2, 1)
    face, where = raster(uv, size, 0)
    face[:int(FOOT * size)] = -1
    known = face >= 0
    mix = lambda a: np.einsum("nk,nk...->n...", where[known], a[tri[face[known]]])
    n, along = unit(mix(head.n)), unit(mix(head.flow))
    up_x_along = np.cross(n, along)
    place, own = mix(head.x), seen[known]
    number, tone, across = np.round(own[:, 2]), own[:, 0], (own[:, 1] - 1) / 10
    bare = number < 0.5
    tone = np.where(bare, mix(head.tone), tone)
    # Short locks end thin and in the shade of what lies under them.
    ends = 1 - 0.42 * np.clip((tone - 0.69) / 0.10, 0, 1) if style in ("swept", "fringe") else 1.0
    # Hair that lies on the skull shows no light ends.
    out = place - mass.skull.c
    middle = np.clip(1.8 - abs(np.degrees(np.arctan2(out[:, 0], -out[:, 1]))) / 14, 0, 1) * np.clip(-out[:, 1] / 0.03, 0, 1)
    tone = np.minimum(tone, 0.5 - 0.24 * middle + 0.9 * mix(head.free))
    # Above the face the hair's own edge must not show as a dark line: there it is as light as the fine hairs that cover it.
    line, parting = LINES[style]
    turn = np.degrees(np.arctan2(out[:, 0], -out[:, 1]))
    inside = line(turn, np.degrees(np.arcsin(np.clip(out[:, 2] / np.linalg.norm(out, axis=1), -1, 1))))
    edge = np.clip(1.4 - inside / 9, 0, 1) * np.clip((88 - abs(turn)) / 12, 0, 1)
    tone = np.maximum(tone, 0.30 * edge)
    parted = np.clip(1.7 - abs(turn - parting) / 7, 0, 1) * np.clip(1.6 - inside / 18, 0, 1)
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
    dark = np.maximum(dark, 0.80 * edge)
    each = wander(number * 0.731 + 0.5, 3)
    # Sun reaches what lies outside; roots and what lies under other locks stay dark.
    k = 0.17 + 0.58 * np.clip((tone - 0.04) / 0.86, 0, 1) ** 0.85 + 0.10 * each + 0.13 * height
    k = np.clip(k * (0.62 + 0.38 * dark), 0, 1)
    colour = root + (tip - root) * (k ** 1.7)[:, None]
    colour *= (ends * (0.46 + 0.54 * dark))[:, None] * (1 + 0.16 * height)[:, None]
    colours = np.zeros((size, size, 3))
    colour *= (1 - 0.24 * parted)[:, None]
    colours[known] = tints = np.clip(colour, 0, 1)
    print("hair texture covers", round(known.mean(), 3), "of the square, no lock hit", round(bare.mean(), 3), "mean colour", colours[known].mean(0).round(3))
    colours, normals = spill(colours, known), spill(normals, known)
    colours = np.concatenate([colours, np.ones((size, size, 1))], -1)
    rows = int(FOOT * size)
    front = np.flatnonzero((abs(turn) < 88) & (inside > -4) & (inside < 24))[::7]
    head.behind = Behind(place[front], tints[front])
    print("hair behind the hairline, dark to light", head.behind.tones.round(3).tolist())
    colours[:rows], normals[:rows] = tiles(head.behind.paint, rows, size, kinds=KINDS.get(style, PLAIN))
    return head, image(style + "Colour", colours, f"{folder}/{style}-colour.png", True), image(style + "Normal", normals, f"{folder}/{style}-normal.png", False)


def soaked(head, mass, style):
    """The wet shape: flat on the skull, each lock drawn together towards its own middle, the free ends heavier."""
    skull = mass.skull
    out = head.x.copy()
    for i, p in enumerate(head.x):
        az, el, r = skull.angles(p)
        surface = skull.radius(az, el)
        off = r - surface
        held = 1 - np.clip((off - 0.030) / 0.015, 0, 1) if style in ("tied", "knot") else 1.0
        t = head.tone[i]
        q = p + (head.middle[i] - p) * (0.42 * np.clip(head.free[i] * 1.6 + 0.35 * t, 0, 1))
        d, r2 = (q - skull.c) / np.linalg.norm(q - skull.c), np.linalg.norm(q - skull.c)
        flat = surface + np.sign(off) * min(abs(r2 - surface), 0.0025 + WET.get(style, 0.42) * abs(r2 - surface))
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


def front_line(skull, style, reach=74, step=0.001):
    """The hairline over the forehead and down both temples to the sideburns, a point every `step` metres: place, the way out of the
    face along the skin, azimuth."""
    line, _ = LINES[style]
    az = np.arange(-reach, reach + 0.1, 0.25)
    p = np.array([skull.on(a, -line(a, 0)) for a in az])
    for _ in range(40):
        p[1:-1] = (p[:-2] + 2 * p[1:-1] + p[2:]) / 4
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))])
    at = np.arange(0, s[-1], step)
    p, az = np.stack([np.interp(at, s, p[:, k]) for k in range(3)], 1), np.interp(at, s, az)
    n = np.array([skull.normal(q) for q in p])
    inward = unit(np.cross(n, np.gradient(p, axis=0)))
    # Towards the crown, not towards the face.
    inward *= np.sign((inward * (skull.on(180, 80) - p)).sum(1))[:, None]
    return p, inward, az


def grain(mass, p, inward):
    """The way the short hairs at the line lie: back into the hair, and with the locks behind them."""
    up = mass.skull.normal(p)
    along = mass.flow(p, 0) - (mass.flow(p, 0) @ up) * up
    return unit(0.75 * inward + 0.65 * unit(along))


def tell_line(mass, style, path):
    """For the skin's painted roots: the line in metres (rest pose, Blender's axes), the hairs' direction there, their colour in sRGB."""
    p, inward, az = front_line(mass.skull, style, step=0.003)
    grow = np.array([grain(mass, a, b) for a, b in zip(p, inward)])
    on = [mass.skull.tree.find_nearest(Vector(q))[0][:] for q in p]
    root, tip = (np.array(c) for c in COLOURS[style])
    c = root + (tip - root) * 0.08
    c = np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)
    with open(path, "w") as f:
        json.dump(dict(points=np.round(on, 5).tolist(), grow=np.round(grow, 4).tolist(), colour=np.round(255 * c).astype(int).tolist()), f)


def wisps(mass, light, style, cards, behind, seed=5):
    """Single hairs in front of the solid locks, on narrow cards that read the tiles at the foot of the hair's own texture (`tiles`).
    Their roots spread over 15 mm, fewer and fewer towards the face; each lies back on the skin and then up over the locks' edge."""
    skull, rng = mass.skull, np.random.default_rng(seed)
    solid = BVHTree.FromPolygons(hair.points(light.data).tolist(), [p.vertices[:] for p in light.data.polygons])
    X, UV, Q, F, U, S, count = [], [], [], [], [], [], 0

    def rest(q, off):
        """The place on the skin or, where a lock lies over it, on the lock; the way out there; whether it is a lock."""
        place, out, _, _ = skull.tree.find_nearest(Vector(q))
        place, out = np.array(place), np.array(out)
        hit = solid.find_nearest(Vector(q), 0.006)
        if hit[0]:
            a, n = np.array(hit[0]), np.array(hit[1])
            if (a - place) @ out > 0.0004 and (q - a) @ n < 0.0035:
                return a + n * off, n, 1.0
        return place + out * off, out, 0.0

    def turned(d, a, b):
        """The direction d, turned as the surface turns from the way out a to the way out b."""
        v, c = np.cross(a, b), a @ b
        return d if c < -0.95 else d + np.cross(v, d) + np.cross(v, np.cross(v, d)) / (1 + c)

    def comb(root, d, length, off, n=6):
        p, up, on = rest(root, 0.0002)
        path, ups, own = [p], [up], [on]
        for i in range(1, n):
            t = i / (n - 1)
            # In short steps: the way over the locks' edge is short and steep.
            for _ in range(4):
                d = unit(d - (d @ up) * up)
                before = up
                p, up, on = rest(p + d * length / (n - 1) / 4, 0.0003 + (off - 0.0003) * t)
                d = turned(d, before, up)
                goal = unit(mass.flow(p, t))
                d = unit(0.9 * d + 0.1 * (goal - (goal @ up) * up))
            path.append(p)
            ups.append(up)
            own.append(on)
        path, ups = np.array(path), np.array(ups)
        path[1:-1] = (path[:-2] + 6 * path[1:-1] + path[2:]) / 8
        path[1:-1] = [rest(q, 0.0003 + (off - 0.0003) * (i + 1) / (n - 1))[0] for i, q in enumerate(path[1:-1])]
        ups[1:-1] = unit(ups[:-2] + 2 * ups[1:-1] + ups[2:])
        # They are lit as part of the head: by the locks' own underside at the edge they would stand there as black strokes.
        lit = np.array([unit(0.25 * u + 0.75 * skull.normal(q)) for q, u in zip(path, ups)])
        return path, ups, lit, np.array(own)

    line, inward, az = front_line(skull, style)
    for i in range(cards):
        k = int((i + rng.uniform(0, 1)) / cards * len(line)) % len(line)
        # Beside the tied hair's parting the locks turn away to the side: many hairs would stand up there as a tuft.
        beside = style == "tied" and -28 < az[k] - LINES[style][1] < 6
        if beside and rng.uniform() < 0.65:
            continue
        # How far before the line it stands: most near it, few far out; at the temples the band is narrow.
        far = (0.020 if style == "knot" else 0.016) * (1 - rng.uniform(0, 1) ** 0.36) * np.interp(abs(az[k]), [52, 66], [1, 0.45])
        before = far - rng.uniform(0, 0.004)
        root = line[k] - inward[k] * before
        d = unit(grain(mass, line[k], inward[k]) + 0.5 * inward[k] + rng.normal(0, 0.20, 3))
        path, ups, lit, own = comb(root, d, (rng.uniform(0.026, 0.040) if before < 0.004 else rng.uniform(0.018, 0.028)) * (0.65 if beside else 1) + 0.4 * far, rng.uniform(0.0005, 0.0013))
        few = before > 0.0040 or rng.uniform() < 0.25
        tile = tile_of(style, ("loose" if style in KINDS else "few") if few or style == "fringe" else "edge" if style == "knot" else "many", behind.tone(path[len(path) // 2]))
        side = unit(np.cross(np.gradient(path, axis=0), ups))
        width, t = rng.uniform(0.007, 0.010), np.linspace(0, 1, len(path))
        flip = rng.uniform() < 0.5
        for j, sign in ((0, -1), (1, 1)):
            X.append(path + side * (sign * width / 2))
            UV.append(np.column_stack([(tile + 0.02 + 0.96 * t) / TILES, np.full(len(t), FOOT * (0.04 if (j == 0) != flip else 0.90))]))
            F.append(np.column_stack([unit(np.gradient(path, axis=0)), 0.12 * t]))
            U.append(lit)
            S.append(own)
        r = np.arange(len(t) - 1) + count
        Q.extend(np.stack([r, r + len(t), r + len(t) + 1, r + 1], 1).tolist())
        count += 2 * len(t)

    def ribbon(p, ups, tile, width, free, lit, own, flip=None):
        nonlocal count
        side, t = unit(np.cross(np.gradient(p, axis=0), ups)), np.linspace(0, 1, len(p))
        flip = rng.uniform() < 0.5 if flip is None else flip
        for j, sign in ((0, -1), (1, 1)):
            X.append(p + side * (sign * width / 2))
            UV.append(np.column_stack([(tile + 0.02 + 0.96 * t) / TILES, np.full(len(t), FOOT * (0.04 if (j == 0) != flip else 0.90))]))
            F.append(np.column_stack([unit(np.gradient(p, axis=0)), free * t]))
            U.append(lit)
            S.append(own)
        r = np.arange(len(t) - 1) + count
        Q.extend(np.stack([r, r + len(t), r + len(t) + 1, r + 1], 1).tolist())
        count += 2 * len(t)

    # Long hairs over the locks, that run on where the lock ends.
    for path, ups, width, free in getattr(mass, "strands", []):
        begin, n = rng.uniform(0.30, 0.55), 7
        more = rng.uniform(0.001, 0.026)
        end = unit(unit(path[-1] - path[-3]) + np.array([0, 0, -0.35]) + rng.normal(0, 0.12, 3))
        long = np.concatenate([path, [path[-1] + end * more * k for k in (0.5, 1.0)]])
        up = np.concatenate([ups, ups[-1:], ups[-1:]])
        s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(long, axis=0), axis=1))])
        # On the neck they all end about where the cut ends; a few that ran on would hang there as a tuft.
        low = np.flatnonzero((long[:, 2] < skull.eye - 0.073 - rng.uniform(0, 0.007)) & (long[:, 1] > skull.c[1] + 0.03))
        until = max(s[low[0]], 0.012) if len(low) else s[-1]
        at = np.linspace(begin * until, until, n)
        p, u = (np.stack([np.interp(at, s, a[:, k]) for k in range(3)], 1) for a in (long, up))
        side = unit(np.cross(np.gradient(p, axis=0), u))
        t = np.linspace(0, 1, n)
        p = p + side * (width * (rng.uniform(-0.55, 0.55) + rng.uniform(-0.35, 0.35) * t))[:, None]
        off = rng.uniform(0.0004, 0.0012)
        for i in range(n):
            a, m, _, d = solid.find_nearest(Vector(p[i]))
            a, m = np.array(a), np.array(m)
            if (p[i] - a) @ m < off and d < 0.012:
                p[i], u[i] = a + m * off, unit(u[i] + m)
            az, el, r = skull.angles(p[i])
            ear = skull.radius(az, el, skull.ears)
            if ear > 0.004:
                # Over the ear it lies on the ear's outline as on a smooth cheek, not down in its folds.
                over = skull.radius(az, el) + ear + 0.001
                if r < over or solid.find_nearest(Vector(p[i]))[3] > 0.003:
                    p[i], u[i] = skull.c + (p[i] - skull.c) / r * over, unit(p[i] - skull.c)
                continue
            a, m, _, _ = skull.tree.find_nearest(Vector(p[i]))
            a, m = np.array(a), np.array(m)
            # An end that hangs in the air breaks into dots in the game's picture: none leaves hair and skin by more than this.
            high_, top = (p[i] - a) @ m, 0.0020
            if high_ < 0.0012 or (high_ > top and solid.find_nearest(Vector(p[i]))[3] > 0.0025):
                # Flat on the skin: a strand is a centimetre broad, and its edge would stand off.
                p[i], u[i] = a + m * np.clip(high_, 0.0012, top), m
        for _ in range(2):
            p[1:-1] = (p[:-2] + 4 * p[1:-1] + p[2:]) / 6
        lit = np.array([unit(0.45 * a + 0.55 * skull.normal(q)) for q, a in zip(p, u)])
        ribbon(p, u, tile_of(style, "end", behind.tone(p[n // 2])), rng.uniform(0.007, 0.012), min(0.5, free + 0.05), lit, np.ones(n))
    # Fine short hairs that grow over the line on to the forehead and turn aside there.
    for i in range(getattr(mass, "babies", 0)):
        k = int((i + rng.uniform(0, 1)) / mass.babies * len(line)) % len(line)
        aside = np.cross(skull.normal(line[k]), inward[k]) * (1 if line[k][0] > rng.uniform(-0.012, 0.012) else -1)
        aside *= np.sign(aside[0] * line[k][0]) or 1
        long, t = rng.uniform(0.009, 0.021), np.linspace(0, 1, 5)
        path = line[k] + inward[k] * 0.003 + (-inward[k] * np.sin(1.9 * t)[:, None] * 0.75 + aside * (t ** 1.6)[:, None] * rng.uniform(0.5, 1.0)) * long
        ups = np.array([skull.normal(q) for q in path])
        path = np.array([np.array(skull.tree.find_nearest(Vector(q))[0]) for q in path]) + ups * 0.0007
        ribbon(path, ups, tile_of(style, "loose", behind.tone(path[0])), rng.uniform(0.005, 0.008), 0.1, ups, np.zeros(len(path)))
    for path, ups, width in getattr(mass, "loops", []):
        # Two ribbons across each other: a single one seen on its edge is a straight dotted line beside the face.
        tile, across = tile_of(style, "curl", int(rng.integers(0, 4))), unit(np.cross(np.gradient(path, axis=0), ups))
        for up in (ups, across):
            ribbon(path, up, tile, width, 0.5, np.array([skull.normal(q) for q in path]), np.zeros(len(path)), False)
    # Loose curls: thin ribbons wound round their line, solid, so without a place in the texture yet: `finish` gives them the one of the hair they come from.
    for path, ups, r, turns, wide, flat_ in getattr(mass, "curls", []):
        n = max(10, round(9 * turns))
        k, i, t = np.linspace(0, len(path) - 1, n), np.arange(len(path)), np.linspace(0, 1, n)
        p, up = (np.stack([np.interp(k, i, a[:, j]) for j in range(3)], 1) for a in (path, ups))
        along = unit(np.gradient(p, axis=0))
        side = unit(np.cross(along, up))
        a = rng.choice([-1, 1]) * 2 * np.pi * turns * (t + 0.05 * np.sin(2 * np.pi * (1.3 * t + rng.uniform(0, 1)))) + rng.uniform(0, 6.28)
        out = side * np.cos(a)[:, None] + np.cross(side, along) * (flat_ * np.sin(a))[:, None]
        r = r * np.clip(t / 0.25, 0.1, 1) * (1 + 0.3 * np.sin(2 * np.pi * (1.7 * t + rng.uniform(0, 1))))
        p = p + out * r[:, None] + skull_out(skull, p) * (flat_ * r + 0.0004)[:, None]
        width = wide * np.clip((1 - t) / 0.4, 0.4, 1)
        lit = unit(0.4 * out + 0.6 * skull_out(skull, p))
        for j, sign in ((0, -1), (1, 1)):
            X.append(p + along * (sign * width / 2)[:, None])
            UV.append(np.full((n, 2), np.nan))
            F.append(np.column_stack([unit(np.gradient(p, axis=0)), 0.55 * t]))
            U.append(lit)
            S.append(np.zeros(n))
        q = np.arange(n - 1) + count
        Q.extend(np.stack([q, q + n, q + n + 1, q + 1], 1).tolist())
        count += 2 * n
    # Small upright pieces between head, ear and hair, without a place in the texture yet: `finish` gives them the one of the hair beside them.
    for sign, y, heights in getattr(mass, "plugs", []):
        inner, outer = [], []
        for z in heights:
            # As far out as ear or hair stand there, seen from in front, and a little less.
            far = [abs(hit[0][0]) for t in (skull.tree, solid) for along in np.arange(-0.085, 0.001, 0.005) for hit in [t.ray_cast(Vector((sign * 0.2, along, z)), Vector((-sign, 0, 0)))] if hit[0]]
            # The skull without the ear is the inner end; the outer one stays under what is seen from the side.
            az = sign * 90 + sign * np.degrees(np.arctan2(y - skull.c[1], 0.08))
            inner.append(skull.on(az, np.degrees(np.arcsin((z - skull.c[2]) / 0.088)))[0] - sign * 0.004)
            outer.append(sign * (max(far) - 0.003))
        n = len(heights)
        for x in (inner, outer):
            X.append(np.column_stack([x, np.full(n, y), heights]))
            UV.append(np.full((n, 2), np.nan))
            F.append(np.tile([0, 0, -1.0, 0], (n, 1)))
            U.append(np.tile([0, -1.0, 0], (n, 1)))
            S.append(np.zeros(n))
        # The game draws only the side that looks forward.
        r = np.arange(n - 1) + count
        Q.extend(np.stack([r, r + n, r + n + 1, r + 1] if sign > 0 else [r + 1, r + n + 1, r + n, r], 1).tolist())
        count += 2 * n
        print("plug", sign, "from", np.round(inner, 3).tolist(), "to", np.round(outer, 3).tolist())
    print("fine hairs' cards", cards, "triangles", 2 * len(Q))
    return np.concatenate(X), np.concatenate(UV), Q, np.concatenate(F), np.concatenate(U), np.concatenate(S)


def skull_out(skull, points):
    return np.array([skull.normal(q) for q in points])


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
        if data is mesh and (CARDS[style] or getattr(mass, "curls", [])):
            fx, fuv, fq, ff, fn, on_lock = wisps(mass, light, style, CARDS[style], head.behind)
            by = np.array([near.find(p)[1] for p in fx.tolist()])
            fuv = fuv * [1, -1] + [0, 1]
            bare = np.flatnonzero(np.isnan(fuv[:, 0]))
            if len(bare):
                here = KDTree(len(x))
                for i, p in enumerate(x.tolist()):
                    here.insert(p, i)
                here.balance()
                if hasattr(mass, "plugs"):
                    # One place for each whole piece: that of the hair nearest to its middle.
                    for piece in np.split(bare, len(mass.plugs)):
                        fuv[piece] = own_uv[here.find(fx[piece].mean(0).tolist())[1]]
                else:
                    # One place for the whole curl: its first point's nearest hair.
                    first = bare[np.concatenate([[True], np.linalg.norm(np.diff(fx[bare], axis=0), axis=1) > 0.012])]
                    start = first[np.searchsorted(first, bare, side="right") - 1]
                    fuv[bare] = own_uv[[here.find(p)[1] for p in fx[start].tolist()]]
            q += [tuple(i + len(x) for i in f) for f in fq]
            x, own_uv, own_n = np.concatenate([x, fx]), np.concatenate([own_uv, fuv]), np.concatenate([own_n, fn])
            flow, free, wet = np.concatenate([flow, flat(ff[:, :3], own_n[-len(fx):])]), np.concatenate([free, ff[:, 3]]), np.concatenate([wet, move[by] * on_lock[:, None]])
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
        # Both forms share one material: a second one would get another name, and the game goes by the name.
        if objects:
            o.data.materials[0] = objects[0].data.materials[0]
        else:
            o.data.materials[0].name = "People." + style
        print(label, "triangles", sum(len(f) - 2 for f in q), "points", len(x))
        objects.append(o)
    print("Soaked moves", (1000 * np.percentile(np.linalg.norm(move, axis=1), [50, 90, 100])).round(1), "mm")
    return objects
