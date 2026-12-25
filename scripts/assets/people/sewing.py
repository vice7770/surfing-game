"""Turns a draped pattern into a garment for the game: a light mesh, and a normal map with the seams, hems and fine folds.

A garment is a set of panels. Each panel is a grid of points at rest (rows, columns, 3) with its flat pattern (rows, columns, 2);
the flat pattern is the texture layout, so cloth, prints and stitches keep their true size.
"""
import json
import os
import struct

import bmesh
import bpy
import numpy as np
from mathutils import Vector


def spline(a, factor):
    """Smooth (Catmull-Rom) refinement of a grid along both directions."""
    def along(a):
        n = len(a)
        t = np.arange((n - 1) * factor + 1) / factor
        i = np.minimum(t.astype(int), n - 2)
        f = (t - i).reshape(-1, *[1] * (a.ndim - 1))
        ext = np.concatenate([2 * a[:1] - a[1:2], a, 2 * a[-1:] - a[-2:-1]])
        p0, p1, p2, p3 = ext[i], ext[i + 1], ext[i + 2], ext[i + 3]
        return 0.5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f ** 3)
    return np.swapaxes(along(np.swapaxes(along(a), 0, 1)), 0, 1)


def normals(p, flip):
    n = np.cross(np.gradient(p, axis=1), np.gradient(p, axis=0))
    n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-12
    return n if flip else -n


def sample(a, r, c):
    """Bilinear reading of a grid at fractional rows and columns."""
    r, c = np.clip(r, 0, a.shape[0] - 1.001), np.clip(c, 0, a.shape[1] - 1.001)
    i, j = r.astype(int), c.astype(int)
    f, g = (r - i)[..., None], (c - j)[..., None]
    a = a if a.ndim == 3 else a[..., None]
    return (a[i, j] * (1 - f) + a[i + 1, j] * f) * (1 - g) + (a[i, j + 1] * (1 - f) + a[i + 1, j + 1] * f) * g


def ridge(d, width, soft=0.0012):
    """1 inside a strip of cloth that lies on top (0 < d < width), with rounded edges."""
    return 1 / (1 + np.exp(np.clip(-d / soft * 3, -50, 50))) * 1 / (1 + np.exp(np.clip(-(width - d) / soft * 3, -50, 50)))


def groove(d, half=0.0011):
    return -np.exp(-(d / half) ** 2)


def noise(shape, cell, seed, axis_ratio=1.0):
    """Smooth random relief: cells of `cell` samples (rows), `cell * axis_ratio` samples (columns)."""
    rng = np.random.default_rng(seed)
    a, b = max(2, int(shape[0] / cell) + 3), max(2, int(shape[1] / (cell * axis_ratio)) + 3)
    g = rng.normal(size=(a, b, 1))
    r = np.linspace(0, a - 1.01, shape[0])[:, None] * np.ones(shape[1])
    c = np.linspace(0, b - 1.01, shape[1])[None] * np.ones(shape[0])[:, None]
    s = lambda t: np.floor(t) + (lambda f: f * f * (3 - 2 * f))(t - np.floor(t))
    return sample(g, s(r), s(c))[..., 0]


def blurred(a, reach):
    for axis in (0, 1):
        b = np.concatenate([np.repeat(a.take([0], axis), reach, axis), a, np.repeat(a.take([-1], axis), reach, axis)], axis)
        c = np.cumsum(np.concatenate([np.zeros_like(b.take([0], axis)), b], axis), axis)
        n = a.shape[axis]
        a = (c.take(np.arange(2 * reach + 1, 2 * reach + 1 + n), axis) - c.take(np.arange(n), axis)) / (2 * reach + 1)
    return a


class Garment:
    """panels: name -> dict(rest, flat, relief, flip); relief is a fine grid (FINE times the panel's) of heights."""
    FINE = 5

    def __init__(self, name, size=1024):
        self.name, self.size, self.panels = name, size, {}

    def add(self, name, ids, rest, flat, weights, flip, relief, detail=None, dye=None):
        """`ids`: which point of the cloth each grid point is; panels share them along seams. `relief` shapes mesh and normal map,
        `detail` (folds narrower than the light mesh can carry) the normal map alone. `dye`: what the game's shader colours by,
        three values 0..1 on the fine panel: shade (0.5 = plain), share of the second colour, share of the trim's colour."""
        fine, flat_fine = spline(rest, self.FINE), spline(flat, self.FINE)
        n = normals(fine, flip)
        h = relief(flat_fine)
        small = detail(flat_fine) if detail else np.zeros_like(h)
        low = h + small
        paint = dye(flat_fine) if dye else np.stack([np.full_like(h, 0.5), h * 0, h * 0], -1)
        # Light does not reach into seams and sharp folds.
        paint = np.clip(paint - np.clip(blurred(low, 6) - low, 0, 0.002)[..., None] * [130, 0, 0], 0, 1)
        self.panels[name] = dict(rest=rest, dye=paint, flat=flat, weights=weights, flip=flip, ids=ids, flat_fine=flat_fine, fine=fine + n * h[..., None],
                                 sharp=fine + n * low[..., None])

    def again(self, name, relief, dye):
        """The same cloth with another make-up: new seams and colours for its pictures alone; the mesh that is built already stays.
        Two sets of `maps` lie on one mesh this way."""
        p = self.panels[name]
        fine = spline(p["rest"], self.FINE)
        h = relief(p["flat_fine"])
        p["dye"] = np.clip(dye(p["flat_fine"]) - np.clip(blurred(h, 6) - h, 0, 0.002)[..., None] * [130, 0, 0], 0, 1)
        p["sharp"] = fine + normals(fine, p["flip"]) * h[..., None]

    def layout(self, gap=0.012):
        """Places the flat panels side by side in one square; returns metres per texture width."""
        boxes = {k: (p["flat"].reshape(-1, 2).min(0), np.ptp(p["flat"].reshape(-1, 2), axis=0)) for k, p in self.panels.items()}
        names = sorted(boxes, key=lambda k: -boxes[k][1][1])
        for side in np.arange(0.5, 3.0, 0.02):
            x = y = gap
            tall, places, fits = 0, {}, True
            for k in names:
                w, h = boxes[k][1]
                if x + w + gap > side:
                    x, y, tall = gap, y + tall + gap, 0
                if y + h + gap > side or x + w + gap > side:
                    fits = False
                    break
                places[k] = np.array([x, y]) - boxes[k][0]
                x += w + gap
                tall = max(tall, h)
            if fits:
                break
        self.side = float(side)
        for k, p in self.panels.items():
            p["place"] = places[k]
        print(self.name, "texture", self.size, "covers", round(self.side, 2), "m")

    def light(self, rows, columns, name):
        """The light mesh of one panel: chosen rows and columns of the fine surface."""
        p = self.panels[name]
        F = self.FINE
        pick = lambda n, step: np.unique(np.concatenate([np.arange(0, n, step), [n - 1]]))
        r = rows if not np.isscalar(rows) else pick(p["rest"].shape[0], rows)
        c = columns if not np.isscalar(columns) else pick(p["rest"].shape[1], columns)
        return dict(r=r, c=c, ids=p["ids"][np.ix_(r, c)], x=p["fine"][np.ix_(r * F, c * F)], uv=(p["flat"][np.ix_(r, c)] + p["place"]) / self.side,
                    w=p["weights"][np.ix_(r, c)], flip=p["flip"])

    def mend(self):
        """Sews up the gaps of four points that the light mesh leaves where panels meet in one point, as at the armpit:
        the rows it skips held that point. Stretched, they open into holes in which the skin shows."""
        q = self.same[self.q]
        edges = {(int(a), int(b)) for f in q for a, b in zip(f, np.roll(f, -1)) if a != b}
        on = {}
        for a, b in edges:
            if (b, a) not in edges:
                on.setdefault(b, []).append(a)
        first = np.unique(self.same, return_index=True)[1]
        done, gaps = set(), []
        for a in on:
            for b in on[a]:
                for c in on.get(b, []):
                    for d in on.get(c, []):
                        if len({a, b, c, d}) == 4 and a in on.get(d, []) and frozenset((a, b, c, d)) not in done:
                            done.add(frozenset((a, b, c, d)))
                            gaps.append([a, b, c, d])
        for gap in gaps:
            k = first[gap]
            x = self.x[k]
            # Its bit of the texture lies round one point of a panel, small, so that no seam's neighbour is drawn in.
            along = x[1] - x[0]
            along /= np.linalg.norm(along) + 1e-9
            across = np.cross(np.cross(x[1] - x[0], x[2] - x[0]), along)
            across /= np.linalg.norm(across) + 1e-9
            away = x - x.mean(0)
            uv = self.uv[k[0]] + 0.1 * np.stack([away @ along, away @ across], 1) / self.side
            base = len(self.x)
            self.x, self.uv, self.w = np.concatenate([self.x, x]), np.concatenate([self.uv, uv]), np.concatenate([self.w, self.w[k]])
            self.same = np.concatenate([self.same, gap])
            self.q = np.concatenate([self.q, [np.arange(base, base + 4)]])
        print(self.name, "gaps sewn up", [(1000 * self.x[first[g]].mean(0)).round().astype(int).tolist() for g in gaps])

    def build(self, rows, columns, rims):
        """One mesh from all panels. `rims`: (edge 'top' or 'bottom', thickness, rows, sink, part of the panels' names): the edge
        turns over and an inner side of so many light rows follows the cloth; `sink` draws its end towards the skin."""
        self.meshes = {k: self.light(rows, columns, k) for k in self.panels}
        X, UV, WE, Q, count = [], [], [], [], 0
        for m in self.meshes.values():
            a, b = m["x"].shape[:2]
            k = np.arange(count, count + a * b).reshape(a, b)
            m["k"] = k
            q = np.stack([k[:-1, :-1], k[1:, :-1], k[1:, 1:], k[:-1, 1:]], -1).reshape(-1, 4)
            Q.append(q[:, ::-1] if m["flip"] else q)
            X.append(m["x"].reshape(-1, 3)); UV.append(m["uv"].reshape(-1, 2)); WE.append(m["w"].reshape(a * b, -1))
            count += a * b
        self.x, self.uv, self.w, self.q = np.concatenate(X), np.concatenate(UV), np.concatenate(WE), np.concatenate(Q)
        # Points that are one point of the cloth share their place and normal across the seam: else hairline cracks open.
        _, self.same = np.unique(np.concatenate([m["ids"].ravel() for m in self.meshes.values()]), return_inverse=True)
        many = np.bincount(self.same)
        self.x = np.stack([np.bincount(self.same, self.x[:, c]) / many for c in range(3)], 1)[self.same]
        for m in self.meshes.values():
            m["x"] = self.x[m["k"]]
        self.mend()
        self.average()
        self.outside = len(self.x)
        self.openings = []
        for edge, thick, deep, sink, part in rims:
            for name, m in self.meshes.items():
                if part not in name:
                    continue
                at = [i if edge == "top" else -1 - i for i in range(deep + 1)]
                k = [m["k"][i] for i in at]
                lip = self.x[k[0]] - self.x[k[1]]
                lip /= np.linalg.norm(lip, axis=1, keepdims=True) + 1e-9
                size, rings = len(k[0]), [k[0]]
                self.openings.append(k[0])
                for i, row in enumerate(k):
                    base = len(self.x)
                    rings.append(np.arange(base, base + size))
                    self.x = np.concatenate([self.x, self.x[row] - self.n[row] * (thick + sink * i / deep)])
                    self.uv = np.concatenate([self.uv, self.uv[row]])
                    self.w = np.concatenate([self.w, self.w[row]])
                    self.n = np.concatenate([self.n, lip if i == 0 else -self.n[row]])
                for a, b in zip(rings[:-1], rings[1:]):
                    q = np.stack([a[:-1], a[1:], b[1:], b[:-1]], -1)
                    if (edge == "top") == bool(m["flip"]):
                        q = q[:, ::-1]
                    self.q = np.concatenate([self.q, q])
        return self

    def average(self):
        n = np.zeros((self.same.max() + 1, 3))
        k = np.cross(self.x[self.q[:, 2]] - self.x[self.q[:, 0]], self.x[self.q[:, 3]] - self.x[self.q[:, 1]])
        for c in range(4):
            np.add.at(n, self.same[self.q[:, c]], k)
        n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12
        self.n = n[self.same]

    def maps(self, path, tints):
        """The fine surface's normals in the light mesh's own frame, one texel at a time, straight from the pattern.
        Beside it (`-colour` for `-normal`) the colour map: its alpha says how much of the player's
        colour the cloth takes (`clothMaterial.ts`), the trim keeps its own; returns both images. `tints`: how pale the cloth is, and its second
        colour, then the trim's own colour. With a fourth, the second share turns the trim into that one instead."""
        S, F = self.size, self.FINE
        dyes = np.zeros((S, S, 4), np.float32)
        dyes[..., 0] = 0.5
        plain, second, trim, *bright = tints
        dyes[..., 3] = 1
        out = np.zeros((S, S, 4), np.float32)
        out[..., :3] = (0.5, 0.5, 1.0)
        out[..., 3] = 1
        filled = np.zeros((S, S), bool)
        v, u = np.mgrid[0:S, 0:S]
        flat = np.stack([(u + 0.5) / S, (v + 0.5) / S], -1) * self.side
        for name, p in self.panels.items():
            q = flat - p["place"]
            f = p["flat"]
            rows, cols = f.shape[:2]
            lo, hi = f.reshape(-1, 2).min(0) - 0.004, f.reshape(-1, 2).max(0) + 0.004
            box = ((q > lo) & (q < hi)).all(-1)
            q = q[box]
            r, c = np.full(len(q), rows / 2.0), np.full(len(q), cols / 2.0)
            # Newton steps on the pattern's own grid.
            dr, dc = np.gradient(f, axis=0), np.gradient(f, axis=1)
            for _ in range(14):
                e = q - sample(f, r, c)
                a, b = sample(dr, r, c), sample(dc, r, c)
                det = a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0]
                det = np.where(abs(det) < 1e-9, 1e-9, det)
                r = np.clip(r + np.clip((e[:, 0] * b[:, 1] - e[:, 1] * b[:, 0]) / det, -8, 8), 0, rows - 1)
                c = np.clip(c + np.clip((a[:, 0] * e[:, 1] - a[:, 1] * e[:, 0]) / det, -8, 8), 0, cols - 1)
            near = np.linalg.norm(q - sample(f, r, c), axis=1) < 0.005
            fine_n = normals(p["sharp"], p["flip"])
            n = sample(fine_n, r * F, c * F)
            m = self.meshes[name]
            lr = np.interp(r, m["r"], np.arange(len(m["r"])))
            lc = np.interp(c, m["c"], np.arange(len(m["c"])))
            base = sample(self.n[m["k"]], lr, lc)
            base /= np.linalg.norm(base, axis=1, keepdims=True)
            # The texture's u runs with x of the pattern; v (glTF: down) with y.
            xl = m["x"]
            tu = np.gradient(xl, axis=1) / np.gradient(m["uv"][..., 0], axis=1)[..., None]
            t = sample(tu, lr, lc)
            t -= (t * base).sum(1, keepdims=True) * base
            t /= np.linalg.norm(t, axis=1, keepdims=True) + 1e-12
            vv = sample(np.gradient(xl, axis=0), lr, lc)
            b = np.cross(base, t)
            b *= np.sign((b * vv).sum(1, keepdims=True)) * -1  # green looks up the picture: against v
            local = np.stack([(n * t).sum(1), (n * b).sum(1), (n * base).sum(1)], 1)
            local /= np.linalg.norm(local, axis=1, keepdims=True) + 1e-12
            rgb = np.concatenate([local * 0.5 + 0.5, np.ones((len(local), 1))], 1)
            at = np.argwhere(box)[near]
            fresh = ~filled[at[:, 0], at[:, 1]]
            out[at[fresh, 0], at[fresh, 1]] = rgb[near][fresh]
            dyes[at[fresh, 0], at[fresh, 1], :3] = sample(p["dye"], r * F, c * F)[near][fresh]
            filled[at[fresh, 0], at[fresh, 1]] = True
        # The ground between the panels takes the panels' colours, so that no mip level bleeds.
        for _ in range(8):
            for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
                k = np.roll(filled, (dy, dx), (0, 1)) & ~filled
                for a in (out, dyes):
                    a[k] = np.roll(a, (dy, dx), (0, 1))[k]
                filled |= k
        # One corner holds plain trim, for the cord.
        out[:8, :8], dyes[:8, :8] = (0.5, 0.5, 1, 1), (0.55, 0, 1, 1)
        # Another is dark whatever colour the cloth has, for the liner in the legs.
        out[:8, -24:], dyes[:8, -24:] = (0.5, 0.5, 1, 1), (0.045, 0, 1, 1)
        shade, two, edge = dyes[..., 0:1], dyes[..., 1:2], dyes[..., 2:3]
        own = np.array(trim)
        if bright:
            own, two = own + (np.array(bright[0]) - own) * two, 0 * two
        tint = plain + (second - plain) * two
        # Half pale cloth and half dark trim is dark: their mean would draw a light line between the two.
        tint = (tint ** (1 - edge) * own ** edge if bright else tint + (own - tint) * edge) * np.clip(2 * shade, 0, 1.3)
        tint = np.where(tint <= 0.0031308, tint * 12.92, 1.055 * np.maximum(tint, 1e-9) ** (1 / 2.4) - 0.055)
        # Nowhere quite 0: the picture's packer throws the colour away under clear texels.
        dyes = np.concatenate([np.clip(tint, 0, 1), np.maximum(1 - edge, 0.03)], -1).astype(np.float32)
        images = []
        for label, a, file in (("Normal", out, path), ("Colour", dyes, path.replace("-normal", "-colour"))):
            image = bpy.data.images.new(self.name + label, S, S, alpha=label == "Colour")
            image.colorspace_settings.name = "sRGB" if label == "Colour" else "Non-Color"
            image.pixels.foreach_set(a[::-1].ravel())
            image.filepath_raw = file
            image.file_format = "PNG"
            image.save()
            images.append(image)
        return images


def skinned(name, rig, bones, x, polygons, weights, uv=None, normal=None, image=None, colour=(0.5, 0.45, 0.38), most=4):
    """A mesh object bound to the rig, at most four bones a point. `colour`: linear RGB or an image."""
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(x.tolist(), [], [tuple(int(i) for i in f) for f in polygons])
    mesh.shade_smooth()
    if uv is not None:
        layer = mesh.uv_layers.new(name="UVMap")
        corner = np.empty(len(mesh.loops), int)
        mesh.loops.foreach_get("vertex_index", corner)
        layer.data.foreach_set("uv", np.column_stack([uv[corner, 0], 1 - uv[corner, 1]]).ravel())
    if normal is not None:
        mesh.normals_split_custom_set_from_vertices(normal.tolist())
    material = bpy.data.materials.new("People." + name)
    material.use_nodes = True
    shader = material.node_tree.nodes["Principled BSDF"]
    if isinstance(colour, bpy.types.Image):
        paint = material.node_tree.nodes.new("ShaderNodeTexImage")
        paint.image = colour
        material.node_tree.links.new(paint.outputs["Color"], shader.inputs["Base Color"])
        if colour.depth == 32:
            material.node_tree.links.new(paint.outputs["Alpha"], shader.inputs["Alpha"])
    else:
        shader.inputs["Base Color"].default_value = (*colour, 1)
    shader.inputs["Roughness"].default_value = 0.8
    if image:
        tree = material.node_tree
        tex, bump = tree.nodes.new("ShaderNodeTexImage"), tree.nodes.new("ShaderNodeNormalMap")
        tex.image = image
        tree.links.new(tex.outputs["Color"], bump.inputs["Color"])
        tree.links.new(bump.outputs["Normal"], shader.inputs["Normal"])
    mesh.materials.append(material)
    o = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(o)
    order = np.argsort(-weights, axis=1)[:, :most]
    groups = {}
    for v, row in enumerate(order):
        total = weights[v, row].sum()
        for b in row:
            if weights[v, b] / total > 0.004:
                groups.setdefault(b, []).append((v, weights[v, b] / total))
    for b, items in groups.items():
        g = o.vertex_groups.new(name=bones[b])
        for v, w in items:
            g.add([v], w, "REPLACE")
    o.parent = rig
    m = o.modifiers.new("Armature", "ARMATURE")
    m.object = rig
    o.matrix_parent_inverse = rig.matrix_world.inverted()
    return o


def export(path, rig, objects, morphs=False):
    """`morphs`: with the shape keys (places only) and the active vertex colour."""
    bpy.ops.object.select_all(action="DESELECT")
    for o in [rig, *objects]:
        o.hide_set(False)
        o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", use_selection=True, export_yup=True, export_apply=False, export_skins=True,
                              export_animations=False, export_morph=morphs, export_morph_normal=False, export_vertex_color="ACTIVE" if morphs else "NONE", export_tangents=False,
                              export_image_format="WEBP", export_image_quality=88, export_rest_position_armature=True)


def evened(move, edges, rounds):
    count = np.bincount(edges.ravel(), minlength=len(move))[:, None]
    for _ in range(rounds):
        total = np.zeros_like(move)
        np.add.at(total, edges[:, 0], move[edges[:, 1]])
        np.add.at(total, edges[:, 1], move[edges[:, 0]])
        move = 0.5 * move + 0.5 * total / np.maximum(count, 1)
    return move


def cling(o, fig, share=0.5, most=0.014):
    """The shape key `Soaked`: wet cloth goes `share` of the way to the skin, never nearer than 3.5 mm."""
    mesh = o.data
    x = np.array([v.co[:] for v in mesh.vertices])
    tree, _ = fig.tree(fig.rest, fig.part("Hand", "Head") < 0.6)
    _, same = np.unique(x.round(5), axis=0, return_inverse=True)
    same = same.ravel()
    move = np.zeros((same.max() + 1, 3))
    for i, k in enumerate(same):
        place, normal, _, far = tree.find_nearest(Vector(x[i]))
        if (Vector(x[i]) - place).dot(normal) > 0.0035:
            move[k] = np.array(place - Vector(x[i])) / far * min(most, (far - 0.0035) * share)
    edges = same[np.array([e.vertices[:] for e in mesh.edges])]
    move = evened(move, edges[edges[:, 0] != edges[:, 1]], 6)[same]
    if not mesh.shape_keys:
        o.shape_key_add(name="Basis")
    o.shape_key_add(name="Soaked").data.foreach_set("co", (x + move).ravel())
    mesh.shape_keys.key_blocks["Soaked"].value = 0
    print(o.name, "wet cloth moves", (1000 * np.percentile(np.linalg.norm(move, axis=1), [50, 90, 100])).round(1), "mm")


def pictures_only(path, name, normal, colour, quality=90):
    """A file with one material and its two pictures, no mesh: what the game puts on cloth it has already."""
    data, views = b"", []
    for image in (normal, colour):
        image.pixels[0]  # Until its pixels are read, Blender copies the file as it is.
        image.file_format = "WEBP"
        image.save(filepath=path + ".webp", quality=quality)
        with open(path + ".webp", "rb") as f:
            new = f.read()
        os.remove(path + ".webp")
        views.append({"buffer": 0, "byteOffset": len(data), "byteLength": len(new)})
        data += new + b"\0" * (-len(new) % 4)
    texture = lambda i: {"sampler": 0, "extensions": {"EXT_texture_webp": {"source": i}}}
    head = json.dumps({
        "asset": {"version": "2.0"}, "extensionsUsed": ["EXT_texture_webp"], "extensionsRequired": ["EXT_texture_webp"],
        "materials": [{"name": name, "normalTexture": {"index": 0}, "pbrMetallicRoughness": {"baseColorTexture": {"index": 1}, "metallicFactor": 0}}],
        "textures": [texture(0), texture(1)], "samplers": [{"magFilter": 9729, "minFilter": 9987}],
        "images": [{"mimeType": "image/webp", "bufferView": i} for i in (0, 1)], "bufferViews": views, "buffers": [{"byteLength": len(data)}],
    }, separators=(",", ":")).encode()
    head += b" " * (-len(head) % 4)
    with open(path, "wb") as f:
        f.write(b"glTF" + struct.pack("<II", 2, 28 + len(head) + len(data)) + struct.pack("<I", len(head)) + b"JSON" + head + struct.pack("<I", len(data)) + b"BIN\0" + data)
    print("PICTURES", os.path.basename(path), [v["byteLength"] for v in views])


def distant(o, rig, triangles, out=0.005):
    """The same piece with fewer triangles, `<name>Far`, `out` metres further off the skin, whose far form is coarse too; call it before the piece gets shape keys."""
    less = o.copy()
    less.data = o.data.copy()
    less.modifiers.clear()
    bpy.context.scene.collection.objects.link(less)
    # The panels only lie edge to edge: sewn together first, or each thins its own edge and the seams open.
    sewn = bmesh.new()
    sewn.from_mesh(less.data)
    bmesh.ops.remove_doubles(sewn, verts=sewn.verts, dist=1e-5)
    sewn.to_mesh(less.data)
    sewn.free()
    m = less.modifiers.new("Decimate", "DECIMATE")
    m.ratio, m.use_collapse_triangulate = triangles / sum(len(p.vertices) - 2 for p in less.data.polygons), True
    mesh = bpy.data.meshes.new_from_object(less.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    less.modifiers.clear()
    less.data = mesh
    mesh.name = less.name = o.name + "Far"
    x, n = np.empty(len(mesh.vertices) * 3), np.empty(len(mesh.vertices) * 3)
    mesh.vertices.foreach_get("co", x)
    mesh.vertices.foreach_get("normal", n)
    mesh.vertices.foreach_set("co", x + n * out)
    mesh.update()
    mesh.shade_smooth()
    less.parent = rig
    m = less.modifiers.new("Armature", "ARMATURE")
    m.object = rig
    less.matrix_parent_inverse = rig.matrix_world.inverted()
    print(less.name, "triangles", len(mesh.polygons))
    return less


def tube(path, radius, sides=6, up=None):
    """A round cord along a line of points: points, quads, and for each point its place along the line."""
    path = np.asarray(path, float)
    t = np.gradient(path, axis=0)
    t /= np.linalg.norm(t, axis=1, keepdims=True)
    a = np.cross(t, [0, 0.3, 1.0]) if up is None else np.cross(t, up)
    a /= np.linalg.norm(a, axis=1, keepdims=True) + 1e-9
    b = np.cross(t, a)
    angle = np.linspace(0, 2 * np.pi, sides, endpoint=False)
    radius = np.broadcast_to(radius, len(path))[:, None, None]
    rings = path[:, None] + radius * (np.cos(angle)[None, :, None] * a[:, None] + np.sin(angle)[None, :, None] * b[:, None])
    n, q = len(path), []
    for i in range(n - 1):
        for j in range(sides):
            k = (j + 1) % sides
            q.append((i * sides + j, i * sides + k, (i + 1) * sides + k, (i + 1) * sides + j))
    q.append(tuple(range(sides))[::-1])
    q.append(tuple(range((n - 1) * sides, n * sides)))
    return rings.reshape(-1, 3), q, np.repeat(np.arange(n), sides)
