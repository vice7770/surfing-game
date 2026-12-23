"""The single pieces of foam the engine throws, floats and ages: two pictures of 6 x 4 cells, and what each piece is.

blender -b --factory-startup -t 6 -P pieces.py -- <work folder> [rows=1234] [big=384] [samples=96] [seed=3] [only=0,1] [threads=6] [froth=.16]
    [keep=1: with rows=4, say, the other rows stay as an earlier run left them in the folder]
    -> <work>/pieces-a.png, pieces-b.png, pieces.json, preview.png; <work>/pieces.blend holds the bodies

Rows from the top: the same six forms dense, torn and as lace (four clumps, two strands); then two groups of crumbs, two drops, two
puffs of mist. A form is a thin bent sheet of foam, whole in the middle, made of 20 to 30 flecks that part in its outer third, and thin at its edge; the older
rows are the same sheet with bubbles of one and the same pattern opened in it, from the edge inwards.
Each body is lit by one sun six times, with light scattering inside it, and looked at without perspective. Linear values, 1 = a white
matte plane that faces the sun. For a sun in direction s the light is the six mixed by max(0, s)^1.5 along each axis (^1 is right for a hard
matte skin, ^2 for a cloud; foam lies between).
    a: from the right, from above, from the eye's side; alpha = cover        (straight, not premultiplied)
    b: from the left, from below, from behind; alpha = relief, 0.5 the middle plane, 1 one radius (half a cell less its border) nearer
"""
import bpy, json, math, os, struct, sys, zlib
import numpy as np
import openvdb as vdb
from mathutils import Vector
from mathutils.bvhtree import BVHTree

args = sys.argv[sys.argv.index('--') + 1:]
work = os.path.abspath(args[0])
O = dict(a.split('=') for a in args[1:])
BIG, SAMPLES, SEED, CELL, BORDER = int(O.get('big', 384)), int(O.get('samples', 96)), int(O.get('seed', 3)), 128, 5
FROTH = float(O.get('froth', .16))  # how high the domes stand, of half a cell
os.makedirs(work, exist_ok=True)
N, DEEP = 256, 104  # the box a body is made in: across and up, and toward the eye (as deep in metres a step)
line = (np.arange(N) + 0.5) / N * 2 - 1
Y, X = np.meshgrid(line, line, indexing='ij')
Z = (np.arange(DEEP) + 0.5 - DEEP / 2) / N * 2


def even(a, sigma):
    f = np.exp(-2 * (np.pi * np.fft.fftfreq(N) * sigma) ** 2)
    return np.fft.ifft2(np.fft.fft2(a) * f[:, None] * f[None, :]).real


def noise(rng, *parts):
    return sum(w * (lambda b: b / b.std())(even(rng.normal(size=(N, N)), s)) for s, w in parts)


step = lambda lo, hi, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - lo) / (hi - lo), 0, 1))

# length over width, how far it bends, how big in the sea (m, its longest across)
FORMS = [dict(long=1.35, bend=.10, size=.22), dict(long=1.6, bend=-.22, size=.18), dict(long=1.9, bend=.3, size=.25), dict(long=2.4, bend=-.16, size=.2), dict(long=4.4, bend=.26, size=.3, strand=1, core=.44, stray=.34, reach=1.5, necks=(-.42, .08, .5), holes=(-.2, .3)), dict(long=2.3, bend=-.3, size=.2, strand=1, core=.52, stray=.26, reach=1.2, necks=(-.3, .36), holes=(-.12, .14, .5))]


def form(k, age):
    """The sheet of form k: how far inside (over 0: foam), its half thickness, its middle plane."""
    rng = np.random.default_rng(SEED * 100 + k)
    P = FORMS[k]
    strand = 'strand' in P
    tilt = 0 if strand else rng.uniform(-.6, .6)
    u, v = X * math.cos(tilt) + Y * math.sin(tilt), Y * math.cos(tilt) - X * math.sin(tilt)
    v = v - P['bend'] * (u * u - .3) - (.10 * np.sin(4.2 * u + k) if strand else 0)
    half = .78
    wide = 1.12 * half / P['long'] * (1 + (.5 * noise(rng, (30, 1))[N // 2][None, :] * .55 if strand else 0))
    lop = 1 + .28 * np.sin(2.2 * u + rng.uniform(0, 6))  # one end heavier than the other
    if strand:  # two or three places where it has almost parted
        for at in P['necks']:
            wide = wide * (1 - .62 * np.exp(-((u - at - .12 * v) / .075) ** 2))
    far = (np.abs(u / half) ** (4 if strand else 2.3) + np.abs(v / (wide * lop)) ** 2.0) ** .5
    rag = noise(rng, (20, .5), (10, .42), (5, .3), (2.4, .16))
    inside = 1.04 - far + step(.35, .95, far) * (1 - .8 * step(1.02, 1.25, far)) * .34 * rag * (.75 if strand else 1)
    holes = noise(rng, (7, .8), (3.5, .5))
    # The patch is 20 to 30 flecks: grown together in the middle, parting toward the rim, where the farther ones are gone.
    spots = rng.uniform(-1, 1, (80 if not strand else 170, 2))
    wide_x, wide_y = X + .02 * noise(rng, (6, 1)), Y + .02 * noise(rng, (6, 1))
    warp = lambda: .045 * noise(rng, (9, .8), (4, .45), (1.8, .22))
    wx, wy = X + warp(), Y + warp()
    if strand:  # flecks drawn out along it
        wx = wx * .55
        spots[:, 0] *= .55
    d = np.hypot(wx[..., None] - spots[:, 0], wy[..., None] - spots[:, 1])
    if strand:
        spots[:, 0] /= .55
    mine = d.argmin(-1)
    d.partition(1, axis=-1)
    seam = (d[..., 1] - d[..., 0]) / 2
    ij = np.clip(((spots + 1) / 2 * N).astype(int), 0, N - 1)
    there = (far[ij[:, 1], ij[:, 0]] + rng.normal(0, P.get('stray', .16), len(spots)) < P.get('reach', .98))[mine]
    tall = rng.uniform(-1, 1, len(spots))[mine]
    core = (P.get('core', .70) - far) * 2 + (.3 if strand else .22) * rag
    fleck = np.where(there, (seam - (.004 if strand else .010) - (.012 if strand else .022) * step(.6, 1.1, far)) * 5, -.2) - (1 if strand else 3) * np.clip(far - (1.7 if strand else 1.25), 0, None)
    inside = np.maximum(core, fleck)
    wave = .05 * noise(rng, (12, .8), (5, .5), (2.2, .2))
    if strand:
        # Its ends split into threads, and there are holes along it.
        end = step(.42, .8, np.abs(u) / half)
        gauge = 2 * half / P['long'] / 2.7
        gap = np.abs(((v + wave) / gauge + .25) % 1 - .5) * gauge
        inside = np.minimum(inside, (gap - .24 * gauge * end) * 6 + .5 * (1 - end))
        for at in P['holes']:
            hole = np.hypot((u - at + wave) / rng.uniform(1.5, 2.4), v - rng.uniform(-.03, .03) + .6 * wave)
            inside = np.minimum(inside, (hole - rng.uniform(.03, .045)) * 6)
    else:
        # Two or three tears that run in from the rim, each to another depth, wide outside and closing to nothing.
        way = rng.uniform(0, 6.28)
        for n, deep in enumerate((.78, .6, .42)[:2 + k % 2]):
            way += 6.28 / 3 + rng.uniform(-.5, .5)
            a = np.array([math.cos(way) * half, math.sin(way) * half / P['long']]) * 1.05
            b = a * (1 - deep) / 1.05 + rng.normal(0, .05, 2)
            t = np.clip(((u - a[0]) * (b[0] - a[0]) + (v - a[1]) * (b[1] - a[1])) / ((b - a) ** 2).sum(), 0, 1)
            crack = np.hypot(u - a[0] - t * (b[0] - a[0]) + 1.2 * wave, v - a[1] - t * (b[1] - a[1]) - 1.2 * wave)
            inside = np.minimum(inside, (crack - .105 * (1 - t) ** .8) * 5 + .02 * t)
    # The bubbles: cells round scattered points, many small ones and a few large.
    points = rng.uniform(-1, 1, (900, 2))
    weight = np.abs(rng.normal(0, .035, len(points)))
    one, two = np.full((N, N), 9.), np.full((N, N), 9.)
    for (px, py), w in zip(points, weight):
        d = np.hypot(X - px, Y - py) - w
        new = d < one
        two = np.where(new, one, np.minimum(two, d))
        one = np.where(new, d, one)
    wall = (two - one) / 2  # how far from the skin between two bubbles
    if age == 0:
        full = 1.0
    elif age == 1:
        open_ = step(.42, .8, far + .13 * holes)
        inside = np.minimum(inside, (.085 * (1 - open_) + .017 - wall) * 5 + .6 * (1 - open_))
        full = .72
    else:
        open_ = step(-.5, .45, far + .3 * holes)
        inside = np.minimum(inside, (.013 + .035 * (1 - open_) - wall) * 5)
        full = .34
    thick = .235 * full * np.sqrt(np.clip(inside / (.55 if age == 0 else .3), 0, 1)) * (.6 * (1 - .5 * step(.35, .9, np.abs(u) / half)) * 1.3 if strand else 1)
    billow = noise(rng, (13, .8), (6.5, .5))
    grain = noise(rng, (3.0, .7), (1.5, .6))
    # Froth: domes of 1 to 3 cm with soft creases between them, some sunk.
    froth = 0
    for many, much in ((260, .55), (1000, .62)):
        q = rng.uniform(-1, 1, (many, 2))
        up = rng.choice((1., 1., .5, -.7), many)
        near = np.full((N, N), 9.)
        own = np.zeros((N, N))
        for (qx, qy), a in zip(q, up):
            e = np.hypot(wide_x - qx, wide_y - qy)
            new = e < near
            near, own = np.where(new, e, near), np.where(new, a, own)
        froth = froth + much * even(own * (1 - np.minimum(near * math.sqrt(many) / 1.5, 1) ** 2), 1.6 if many < 500 else .8)
    froth = froth - froth.mean()
    thick = thick * (.72 + .28 * step(0, .09, seam)) * (1 + .15 * even(tall, 2)) * (1 + .12 * billow) + (FROTH * froth + .008 * grain) * step(0, .25, inside) * (1 if age < 2 else .5)
    middle = (.075 * noise(rng, (34, 1)) + .022 * billow) * (1 if age < 2 else .45)
    return inside, np.clip(thick, 0, None), middle


def body(inside, thick, middle):
    """A closed skin round the sheet; its field is the distance from the middle plane over the thickness."""
    d = np.abs(Z[None, None, :] - middle[..., None]) - thick[..., None]
    d = np.maximum(d, -inside[..., None] * .5)
    d = np.maximum(d, (np.maximum(np.abs(X), np.abs(Y)) - .97)[..., None])
    d = np.maximum(d, (np.abs(Z) - DEEP / N + .02)[None, None, :])
    return d.transpose(1, 0, 2)


FIT = {}


def skin(name, field, like):
    """The mesh where `field` (across, up, toward the eye) is 0, as large as its cell takes; the ages of a form keep one place and size."""
    if like in FIT:
        mid, far = FIT[like]
        field = np.maximum(field, (np.hypot(X.T - mid[0], Y.T - mid[1]) - far)[..., None])
    g = vdb.FloatGrid(1.0)
    g.copyFromArray(np.array(field, np.float32, order='C'))  # it reads the memory as it lies
    p, _, q = g.convertToPolygons(isovalue=0.0, adaptivity=0.0)
    p = np.stack([(p[:, 0] + .5) / N * 2 - 1, (p[:, 1] + .5) / N * 2 - 1, (p[:, 2] + .5 - field.shape[2] / 2) / N * 2], -1)
    p = p.astype(float)
    if like not in FIT:
        mid = (p[:, :2].min(0) + p[:, :2].max(0)) / 2
        FIT[like] = mid, np.percentile(np.linalg.norm(p[:, :2] - mid, axis=1), 100 if isinstance(like, tuple) else 98.5)  # a sheet not by its last crumb
    mid, far = FIT[like]
    p[:, :2] -= mid
    p /= far
    m = bpy.data.meshes.new(name)
    m.from_pydata(p.tolist(), [], q[:, ::-1].tolist())
    m.update()
    m.shade_smooth()
    return m


def balls(rng, places, uneven):
    field = np.full((N, N, DEEP), 9., np.float32)
    n3 = sum(w * (lambda b: b / b.std())(np.fft.ifftn(np.fft.fftn(rng.normal(size=(N, N, DEEP))) * np.exp(-2 * (np.pi * s) ** 2 * (np.fft.fftfreq(N)[:, None, None] ** 2 + np.fft.fftfreq(N)[None, :, None] ** 2 + np.fft.fftfreq(DEEP)[None, None, :] ** 2))).real) for s, w in ((6, .8), (2.6, .5))) if uneven else 0
    for (x, y, z), r, (a, b, c), turn in places:
        co, si = math.cos(turn), math.sin(turn)
        dx, dy = X.T - x, Y.T - y
        q = np.sqrt((((dx * co + dy * si) / a)[..., None]) ** 2 + (((dy * co - dx * si) / b)[..., None]) ** 2 + ((Z - z) / c) ** 2) - r
        h = np.clip(.5 + .5 * (field - q) / .02, 0, 1)
        field = field * (1 - h) + q * h - .02 * h * (1 - h)
    return field + uneven * n3


def last(c):
    """Row 4: crumbs, drops; mist is made apart."""
    rng = np.random.default_rng(SEED * 100 + 50 + c)
    if c < 2:  # flecks torn from a sheet, none of them round: smooth lumps look like gravel in a pile
        wx, wy = (Q + .035 * noise(rng, (9, 1), (4, .6)) + .012 * noise(rng, (2, 1)) for Q in (X, Y))
        inside, places = np.full((N, N), -1.), []
        for _ in range(4000):
            r = .05 + .15 * rng.random() ** 2.4
            at = np.array([rng.uniform(-.8, .8), rng.uniform(-.8, .8)])
            if np.hypot(*at) + r < .88 and all(np.hypot(*(at - q)) > .95 * (r + o) for q, o in places):
                places.append((at, r))
                turn, long = rng.uniform(0, 3.14), rng.uniform(1.1, 1.9)
                dx, dy = wx - at[0], wy - at[1]
                across, up = dx * math.cos(turn) + dy * math.sin(turn), dy * math.cos(turn) - dx * math.sin(turn)
                inside = np.maximum(inside, (r - np.hypot(across / long ** .5, up * long ** .5)) * 5)
            if len(places) == (14, 24)[c]:
                break
        inside = inside + .10 * noise(rng, (3, 1), (1.6, .6))
        lumps = noise(rng, (5, 1), (2.6, .7))
        thick = .10 * np.sqrt(np.clip(inside / .45, 0, 1)) * (1 + .3 * lumps)
        return body(inside, np.clip(thick, 0, None), .06 * noise(rng, (26, 1)))
    if c == 2:
        return balls(rng, [((0, 0, 0), .56, (1.04, .96, .7), .4), ((.1, .08, 0), .5, (1, 1, .7), 0)], 0)
    return balls(rng, [((.62 * q, .035 * math.sin(3 * q), 0), .3 * (1 - .66 * (q + 1) / 2) * math.sqrt(max(.1, 1 - .8 * q * q)), (1, 1, 1), 0) for q in np.linspace(-1, 1, 16)], 0)


# --- the stage
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
foam = bpy.data.materials.new('foam')
foam.use_nodes = True
b = foam.node_tree.nodes['Principled BSDF']
b.inputs['Base Color'].default_value = (.97, .975, .98, 1)
b.inputs['Roughness'].default_value = .9
b.inputs['Specular IOR Level'].default_value = .1
b.inputs['Subsurface Weight'].default_value = 1
b.inputs['Subsurface Radius'].default_value = (1, 1, 1)
CLEAR = (.03, .028, .02)  # how far light wanders in it, of half a cell: a third of a centimetre in a piece of 20 cm; lace is thin and still white
cam = bpy.data.objects.new('eye', bpy.data.cameras.new('eye'))
cam.data.type, cam.data.ortho_scale, cam.location = 'ORTHO', 2 * CELL / (CELL - 2 * BORDER), (0, 0, 6)
S.collection.objects.link(cam)
S.camera = cam
light = bpy.data.lights.new('sun', 'SUN')
light.energy, light.angle = math.pi, .05
sun = bpy.data.objects.new('sun', light)
S.collection.objects.link(sun)
S.render.engine, S.cycles.device, S.cycles.samples = 'CYCLES', 'CPU', SAMPLES
S.cycles.use_denoising, S.cycles.max_bounces, S.cycles.diffuse_bounces = True, 12, 6
S.render.film_transparent = True
S.render.resolution_x = S.render.resolution_y = BIG
S.render.resolution_percentage = 100
S.render.threads_mode, S.render.threads = 'FIXED', int(O.get('threads', 6))
S.render.image_settings.file_format, S.render.image_settings.color_depth = 'OPEN_EXR', '32'
S.render.image_settings.color_mode = 'RGBA'
S.render.use_persistent_data = True
S.view_settings.view_transform = 'Raw'


def shot(direction):
    """What the eye gets with the sun in `direction` (toward it): BIG x BIG x 4, rows from the bottom, premultiplied."""
    sun.rotation_euler = Vector(direction).to_track_quat('Z', 'Y').to_euler()
    S.render.filepath = os.path.join(work, 'shot.exr')
    bpy.ops.render.render(write_still=True)
    i = bpy.data.images.load(S.render.filepath, check_existing=False)
    a = np.empty(BIG * BIG * 4, np.float32)
    i.pixels.foreach_get(a)
    bpy.data.images.remove(i)
    return a.reshape(BIG, BIG, 4)


def relief(mesh):
    tree = BVHTree.FromPolygons([v.co for v in mesh.vertices], [p.vertices for p in mesh.polygons])
    out, q = np.zeros((CELL * 2, CELL * 2)), cam.data.ortho_scale / 2
    for j in range(CELL * 2):
        for i in range(CELL * 2):
            hit = tree.ray_cast(Vector((((i + .5) / CELL - 1) * q, ((j + .5) / CELL - 1) * q, 3)), Vector((0, 0, -1)))[0]
            out[j, i] = hit.z if hit else np.nan
    return out


def small(a, by):
    return a.reshape(CELL, by, CELL, by, -1).mean(axis=(1, 3))


def blur(a, s):
    f = np.exp(-2 * (np.pi * np.fft.fftfreq(CELL) * s) ** 2)
    return np.fft.ifft2(np.fft.fft2(a, axes=(0, 1)) * f[:, None, None] * f[None, :, None], axes=(0, 1)).real


def spread(value, cover):
    """Straight values carried on past the edge."""
    top, under = value * cover, cover.copy()
    for s in (1.2, 3, 8, 30):
        w = np.clip(1 - under / .03, 0, 1)
        top, under = top + w * np.clip(blur(value * cover, s), 0, None), under + w * np.clip(blur(cover, s), 0, None)
    return top / np.maximum(under, 1e-6)


POWER = 1.5  # what a direct render agrees with best: see `checks`
AXES = ((1, 0, 0), (0, 1, 0), (0, 0, 1)), ((-1, 0, 0), (0, -1, 0), (0, 0, -1))
OTHER = {'high right, before it': (.5, .62, .6), 'low left, behind it': (-.62, .3, -.72)}
unit = lambda v: tuple(np.array(v) / np.linalg.norm(v))
rows = [int(r) for r in O.get('rows', '1234')]
only = [int(c) for c in O['only'].split(',')] if 'only' in O else range(6)
A, B = np.zeros((4 * CELL, 6 * CELL, 4)), np.zeros((4 * CELL, 6 * CELL, 4))
A[...], B[..., 3] = 0, .5
info, checks = [], []
if 'keep' in O:  # the other cells as an earlier run left them in this folder
    was = json.load(open(os.path.join(work, 'pieces.json')))
    info, checks = [q for q in was['pieces'] if q['cell'] // 6 + 1 not in rows], was['checks']
    for sheet, letter in ((A, 'a'), (B, 'b')):
        i = bpy.data.images.load(os.path.join(work, 'pieces-%s.png' % letter))
        i.colorspace_settings.name, i.alpha_mode = 'Non-Color', 'CHANNEL_PACKED'
        sheet[...] = np.array(i.pixels[:]).reshape(sheet.shape)
        for q in rows:
            sheet[(4 - q) * CELL:(5 - q) * CELL] = (0, 0, 0, 0 if letter == 'a' else .5)
AGES = ('dense', 'torn', 'lace')
for row in rows:
    for col in only:
        if row < 4:
            name, mesh = '%s %d, %s' % ('strand' if col > 3 else 'clump', col % 4 + 1, AGES[row - 1]), None
            field = body(*form(col, row - 1))
            if col not in FIT:
                skin('fit', np.minimum(body(*form(col, 0)), body(*form(col, 1))), col)
            size, kind = FORMS[col]['size'] * (1, 1.1, 1.3)[row - 1], 'strand' if col > 3 else 'clump'
        else:
            name = ('crumbs 1', 'crumbs 2', 'drop, round', 'drop, stretched', 'mist 1', 'mist 2')[col]
            size, kind, field = (.12, .15, .008, .015, .6, .9)[col], ('crumbs', 'crumbs', 'drop', 'drop', 'mist', 'mist')[col], None
            if col < 4:
                field = last(col)
        if field is not None:
            mesh = skin(name, field, col if row < 4 else (row, col))
            made = bpy.data.objects.new(name, mesh)
            mesh.materials.append(foam)
        else:
            rng = np.random.default_rng(SEED * 100 + 70 + col)
            f3 = np.sqrt(np.fft.fftfreq(96)[:, None, None] ** 2 + np.fft.fftfreq(96)[None, :, None] ** 2 + np.fft.fftfreq(96)[None, None, :] ** 2)
            cloud = sum(w * (lambda b: b / b.std())(np.fft.ifftn(np.fft.fftn(rng.normal(size=(96,) * 3)) * np.exp(-2 * (np.pi * f3 * s) ** 2)).real) for s, w in ((11, .6), (5, .45), (2, .3)))
            q = (np.arange(96) + .5) / 48 - 1
            r2 = (q[:, None, None] / .84) ** 2 + (q[None, :, None] / .76) ** 2 + (q[None, None, :] / .5) ** 2
            thin = np.clip(np.exp(-2.2 * r2) * (1 + .75 * cloud) - .06, 0, None) * np.clip((1.25 - r2) * 3, 0, 1)
            g = vdb.FloatGrid(0.0)
            g.copyFromArray(thin.astype(np.float32))
            g.name = 'density'
            g.transform = vdb.createLinearTransform(voxelSize=1 / 48)
            path = os.path.join(work, 'mist%d.vdb' % col)
            vdb.write(path, [g])
            made = bpy.data.objects.new(name, bpy.data.volumes.new(name))
            made.data.filepath = path
            made.location = (-1, -1, -1)
            m = bpy.data.materials.new(name)
            m.use_nodes = True
            t = m.node_tree
            t.nodes.clear()
            v, o = t.nodes.new('ShaderNodeVolumePrincipled'), t.nodes.new('ShaderNodeOutputMaterial')
            v.inputs['Color'].default_value, v.inputs['Density'].default_value, v.inputs['Anisotropy'].default_value = (.99, .99, .99, 1), .8, 0
            t.links.new(v.outputs[0], o.inputs['Volume'])
            made.data.materials.append(m)
        S.collection.objects.link(made)
        b.inputs['Subsurface Scale'].default_value = CLEAR[row - 1] if row < 4 else .05
        by = BIG // CELL
        lit = [[small(shot(d), by) for d in part] for part in AXES]
        cover = lit[0][0][..., 3:]
        if kind != 'mist':  # from whole to nothing in two to three pixels
            cover = np.clip(blur(cover, .55), 0, 1)
        raw = lit[0][0][..., 3:]
        y, x = (3 - (row - 1)) * CELL, col * CELL
        for sheet, part in ((A, lit[0]), (B, lit[1])):
            v = np.concatenate([p[..., :3].mean(-1, keepdims=True) for p in part], -1) / np.maximum(raw, 1e-4)
            sheet[y:y + CELL, x:x + CELL, :3] = spread(np.where(raw > .02, v, 0), np.where(raw > .02, raw, 0))
        A[y:y + CELL, x:x + CELL, 3] = cover[..., 0]
        if mesh:
            z = relief(mesh)
            there = ~np.isnan(z)
            z = small(np.where(there, z, 0)[..., None], 2) / np.maximum(small(there[..., None].astype(float), 2), 1e-6)
            B[y:y + CELL, x:x + CELL, 3] = np.clip(.5 + .5 * spread(z, small(there[..., None].astype(float), 2))[..., 0], 0, 1)
        if (row, col) in ((1, 0), (2, 1), (3, 2)) or 'only' in O:
            for word, s in OTHER.items():
                s = unit(s)
                real = small(shot(s), by)
                w = np.maximum(raw[..., 0], 1e-4)
                real = real[..., :3].mean(-1) / w
                ok = raw[..., 0] > .5
                mixed = lambda e: sum(max(0, s[i]) ** e * lit[0][i][..., :3].mean(-1) + max(0, -s[i]) ** e * lit[1][i][..., :3].mean(-1) for i in range(3)) / w
                print('  off by the power of s:', {e: round(float(np.abs(mixed(e) - real)[ok].mean()), 3) for e in (1, 1.25, 1.5, 1.75, 2)})
                mix = mixed(POWER)
                checks.append(dict(piece=name, sun=word, straight=round(float(real[ok].mean()), 3), mixed=round(float(mix[ok].mean()), 3), off=round(float(np.abs(mix - real)[ok].mean()), 3), offAt95=round(float(np.percentile(np.abs(mix - real)[ok], 95)), 3)))
                print('  check', checks[-1], flush=True)
        c = cover[..., 0]
        jj, ii = np.nonzero(c > .5 * c.max())
        yy, xx = np.meshgrid(np.arange(CELL) + .5 - CELL / 2, np.arange(CELL) + .5 - CELL / 2, indexing='ij')
        disc = np.hypot(xx, yy) < CELL / 2 - BORDER
        core = grain = 0
        if len(jj):
            cov = np.cov(np.stack([ii, jj]).astype(float))
            e, vec = np.linalg.eigh(cov)
            d = np.stack([xx + CELL / 2 - ii.mean(), yy + CELL / 2 - jj.mean()], -1) @ vec
            inner = (d ** 2 / (4 * e)).sum(-1) < .36
            core = float(c[inner].mean())
            # How uneven the middle looks under a high sun, coarser than 12 px taken away: the froth.
            seen = sum(max(0, q) ** POWER * A[y:y + CELL, x:x + CELL, i] for i, q in enumerate(unit((.5, .7, .45))))[..., None]
            wide = blur(seen * c[..., None], 6) / np.maximum(blur(c[..., None], 6), .05)
            grain = float(np.std((seen - wide)[inner]) / seen[inner].mean())
        info.append(dict(cell=(row - 1) * 6 + col, name=name, kind=kind, metres=round(size, 3), lies=row == 3, age=(0, .35, .75)[row - 1] if row < 4 else 0, next=(row * 6 + col) if row < 3 else None,
                         cover=round(float(c.mean()), 3), coverOfRound=round(float(c[disc].mean()), 3), coverMiddle=round(core, 3), grain=round(grain, 3), light=[round(float(np.average(s[y:y + CELL, x:x + CELL, q], weights=c)), 3) for s in (A, B) for q in range(3)]))
        print(info[-1], flush=True)
        S.collection.objects.unlink(made)
        made.use_fake_user = True


def png(path, a):
    a = (np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)[::-1]
    part = lambda kind, data: struct.pack('>I', len(data)) + kind + data + struct.pack('>I', zlib.crc32(kind + data))
    open(path, 'wb').write(b'\x89PNG\r\n\x1a\n' + part(b'IHDR', struct.pack('>2I5B', a.shape[1], a.shape[0], 8, 6 if a.shape[2] == 4 else 2, 0, 0, 0)) + part(b'IDAT', zlib.compress(b''.join(b'\0' + r.tobytes() for r in a), 9)) + part(b'IEND', b''))


png(os.path.join(work, 'pieces-a.png'), A)
png(os.path.join(work, 'pieces-b.png'), B)
json.dump(dict(cells=[6, 4], pixels=CELL, border=BORDER, white='1 is a white matte plane facing the sun', mix='sum over the axes of max(0, s)^%s' % POWER, a='right, above, eye side; cover', b='left, below, behind; relief', checks=checks, pieces=info), open(os.path.join(work, 'pieces.json'), 'w'), indent=1)
# The preview: over sea blue, under a high sun from the right and a sky, then against the sun.
used = range(4) if 'keep' in O else [4 - r for r in sorted(rows, reverse=True)]
looks = []
for s in (unit((.5, .7, .45)), unit((-.45, .45, -.75))):
    v = sum(1.3 * (max(0, s[i]) ** POWER * A[..., i] + max(0, -s[i]) ** POWER * B[..., i]) for i in range(3)) + .16 * (A[..., :3].sum(-1) + B[..., :3].sum(-1)) + .12 * A[..., 1]
    c = A[..., 3:]
    sea = np.array([.03, .14, .19])
    look = (v[..., None] * [1, 1, 1.0]) * c + sea * (1 - c)
    look = np.concatenate([look[q * CELL:(q + 1) * CELL] for q in used])
    looks.append(np.clip(look, 0, 1) ** (1 / 2.2))
png(os.path.join(work, 'preview.png'), np.concatenate(looks[::-1]).repeat(2, 0).repeat(2, 1))
if 'keep' not in O:
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(work, 'pieces.blend'))
