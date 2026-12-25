"""Surf shorts: a flat pattern of four panels measured from the body, sewn, then draped by the cloth solver.

The panels are grids of rows (waist to hem) and columns (inner edge to side seam), so the near model,
the far model and the texture coordinates all come from the same grid.
"""
import bpy
import numpy as np

import cloth as C
import figure as F
import sewing as W

# Everything a tailor would choose, metres.
MAN = dict(hang=0.22, top=0.012, band=0.036, below_crotch=0.228, drop=0.022, ease_hip=0.075, ease_waist=0.012, ease_hem=0.13,
           folds=1.15, even=600, pocket=(0.128, 0.142), soft=4e-6, seed=5, back_rise=0.018, to_back=0.026, step=0.0052, thickness=0.0042, calm=12, lift=0.014, held=0.45, join=(0.165, 0.045))

WOMAN = dict(MAN, join=(0.071, 0.036), top=0.030, band=0.030, below_crotch=0.085, drop=0.014, ease_hip=0.060, ease_hem=0.085, folds=0.8, seed=9, pocket=(0.105, 0.105), back_rise=0.012, step=0.0050, own=0.045, liner=0.030)


def measure(fig, cut):
    keep = (fig.part("Arm", "Hand", "Head", "Neck") < 0.3)
    p, tris = fig.rest, fig.tris[keep[fig.tris].all(1)]
    crotch = min(q[2] for q in F.section(p, tris, 0, 0.0) if q[2] > 0.3)
    top = fig.joint("Hips")[2] + cut["top"]
    def torso(z):
        q = F.section(p, tris, 2, z)[:, :2]
        return F.hull(np.concatenate([q, q * [-1, 1]]))
    def leg(z):
        s = F.section(p, tris, 2, z)
        return F.hull(s[s[:, 0] > 0][:, :2])
    def round_(poly):
        return np.linalg.norm(np.diff(np.vstack([poly, poly[:1]]), axis=0), axis=1).sum()
    middle = F.section(p, tris, 0, 0.0)
    middle = F.hull(middle[(middle[:, 2] < top) & (middle[:, 2] > crotch - 0.01)][:, 1:])
    # The way under the body from the front of the waist to its back.
    seam = round_(middle) - np.ptp(middle[middle[:, 1] > top - 0.02][:, 0])
    m = dict(keep=keep, crotch=crotch, top=top, torso=torso, leg=leg, seam=seam, waist=round_(torso(top - 0.02)),
             hip=max(round_(torso(z)) for z in np.linspace(crotch + 0.02, top, 12)), hem=round_(leg(crotch - cut["below_crotch"])))
    print("measured", {k: round(float(v), 3) for k, v in m.items() if np.isscalar(v)})
    return m


def pattern(m, cut):
    """Two panels as (rows, columns, 2) grids in metres: x from the centre line to the side, y down from the waist."""
    rise = m["top"] - m["crotch"] + cut["drop"]
    length = rise + cut["below_crotch"] - cut["drop"]
    step = cut["step"]
    upper, lower = round(rise / step), round((length - rise) / step)
    y = np.concatenate([np.linspace(0, rise, upper + 1), np.linspace(rise, length, lower + 1)[1:]])
    hem = (m["hem"] + cut["ease_hem"]) / 2
    waist, hip = (m["waist"] + cut["ease_waist"]) / 4, (m["hip"] + cut["ease_hip"]) / 4
    panels = {}
    for side in ("front", "back"):
        back = side == "back"
        w, h = waist + cut["to_back"] * 0.4 * (1 if back else -1), hip + cut["to_back"] * (1 if back else -1)
        reach, lift = (0.098, cut["back_rise"]) if back else (0.048, 0.0)
        bottom = hem + (0.018 if back else -0.018)
        t = np.clip(y / rise, 0, 1)
        outer = w + (h - w) * np.sin(np.clip(t / 0.75, 0, 1) * np.pi / 2)
        bend = np.clip((t - 0.42) / 0.58, 0, 1)
        inner = -reach * (1 - np.sqrt(np.maximum(0, 1 - bend ** 2.2)))
        down = np.clip((y - rise) / (length - rise), 0, 1)
        # Below the crotch both edges run to a hem centred under the thigh.
        full = h + reach
        inner = np.where(y > rise, -reach + (full - bottom) * 0.62 * down ** 1.3, inner)
        outer = np.where(y > rise, h - (full - bottom) * 0.38 * down, outer)
        columns = max(10, round(full / step))
        u = np.linspace(0, 1, columns + 1)
        grid = np.empty((len(y), columns + 1, 2))
        # Only the cloth beside the crotch follows its curve; the middle of the panel stays on the straight grain.
        grid[..., 0] = inner[:, None] * (1 - u) ** 2.6 + outer[:, None] * u
        grid[..., 1] = y[:, None] - lift * (1 - u) ** 1.3 * np.clip(1 - t, 0, 1)[:, None]
        panels[side] = grid
    print("pattern rows", len(y), "crotch row", upper, "columns", {k: v.shape[1] for k, v in panels.items()},
          "hem round", round(2 * hem, 3), "hip round", round(4 * hip, 3))
    return panels, upper


def sew(panels, upper):
    """One index for every point of the four panels, seams shared. Order of the arrays: left front, left back, right front, right back."""
    rows = panels["front"].shape[0]
    ids, count = {}, 0
    for leg in ("left", "right"):
        for side in ("front", "back"):
            n = panels[side].shape[1]
            ids[leg, side] = np.arange(count, count + rows * n).reshape(rows, n)
            count += rows * n
    parent = np.arange(count)
    def join(a, b):
        for i, j in zip(a, b):
            while parent[i] != i:
                i = parent[i]
            while parent[j] != j:
                j = parent[j]
            parent[max(i, j)] = min(i, j)
    for leg in ("left", "right"):
        join(ids[leg, "front"][:, -1], ids[leg, "back"][:, -1])
        join(ids[leg, "front"][upper:, 0], ids[leg, "back"][upper:, 0])
    for side in ("front", "back"):
        join(ids["left", side][:upper + 1, 0], ids["right", side][:upper + 1, 0])
    root = parent.copy()
    while (root[root] != root).any():
        root = root[root]
    names, root = np.unique(root, return_inverse=True)
    return {k: root[v] for k, v in ids.items()}, len(names)


def on_waist(m, z, off, kept={}):
    key = round(z / 0.002)
    if key not in kept:
        poly = m["torso"](key * 0.002)
        loop, _ = F.around(poly, (0, -1), 720)
        away = loop - poly.mean(0)
        kept[key] = loop + off * away / np.linalg.norm(away, axis=1, keepdims=True)
    return kept[key]


def start(m, cut, panels, upper, ids, count):
    """The pattern held loosely around the body."""
    x = np.zeros((count, 3))
    rows = panels["front"].shape[0]
    y = panels["front"][:, -1, 1]
    nf, nb = panels["front"].shape[1], panels["back"].shape[1]
    under = np.array([0, m["torso"](m["crotch"] + 0.02).mean(0)[1], m["crotch"] - 0.012])
    flat = np.array([1, 1])
    for r in range(rows):
        z = m["top"] - y[r]
        waist = r <= upper
        poly = m["torso"](max(z, m["crotch"] + 0.012)) if waist else m["leg"](z)
        loop, _ = F.around(poly, (0, -1) if waist else (-1, 0), 720)
        centre = poly.mean(0)
        band = y[r] <= cut["band"] + 1e-6
        off = 0.0042 if band else 0.012
        away = loop - centre
        loop = loop + off * away / np.linalg.norm(away, axis=1, keepdims=True)
        share = 0.5 * nf / (nf + nb) * 2
        for side, n in (("front", nf), ("back", nb)):
            u = np.linspace(0, 1, n)
            if waist:
                s = u * 0.5 * share if side == "front" else 0.5 - u * 0.5 * (1 - share)
            else:
                s = u * share * 1.0 if side == "front" else 1 - u * (1 - share)
            q = loop[np.round(s * 720).astype(int) % 720]
            lift = panels[side][r, -1, 1] - panels[side][r, :, 1]
            p = np.column_stack([q, z + lift])
            if band:
                p[:, :2] = [on_waist(m, zz, 0.0042)[int(round(ss * 720)) % 720] for zz, ss in zip(p[:, 2], s)]
            if waist:
                t = np.clip((r / upper - 0.42) / 0.58, 0, 1)
                edge = p[0] * (1 - t ** 1.5) + under * t ** 1.5
                edge[2] = p[0, 2]
                p = p + (edge - p[0]) * ((1 - u) ** 2)[:, None]
            if waist:
                p[0, 0] = 0
            x[ids["left", side][r]] = p
            x[ids["right", side][r]] = p * [-1, 1, 1]
    return x


def pull(grid, upper, side, amount=0.03):
    """Worn cloth is wider across the lines that run from the crotch to the hip and to the outer hem.
    Returns a function that says how much longer an edge of the pattern has become."""
    origin = grid[upper, 0]
    def longer(p, q):
        middle, along = (p + q) / 2 - origin, q - p
        r = np.linalg.norm(middle, axis=-1) + 1e-9
        across = np.stack([-middle[..., 1], middle[..., 0]], -1) / r[..., None]
        share = (along * across).sum(-1) ** 2 / (along * along).sum(-1)
        angle = np.degrees(np.arctan2(middle[..., 1], middle[..., 0]))
        rays = np.exp(-((angle - 48) / 24) ** 2) + 0.8 * np.exp(-((angle + 22) / 20) ** 2)
        near = np.clip((r - 0.015) / 0.05, 0, 1) * np.clip((0.40 - r) / 0.16, 0, 1)
        return 1 + amount * share * rays * near
    return longer


# Folds a dressmaker would expect, on the flat panel: where each starts, its direction (degrees, 0 to the side seam,
# 90 to the hem), length, bend, width at the end and height, metres. "crotch" starts are at the crotch point,
# "side" starts at the side seam, `y` metres below the waist.
FOLDS = {
    "front": [("crotch", 0, -30, 0.17, 0.5, 0.014, 0.0026), ("crotch", 0, 4, 0.21, 0.3, 0.017, 0.0036),
              ("crotch", 0, 34, 0.29, -0.5, 0.020, 0.0105), ("crotch", 0, 58, 0.27, -0.5, 0.018, 0.0086),
              ("side", 0.27, 158, 0.17, -0.8, 0.019, 0.0085)],
    "back": [("crotch", 0, 22, 0.24, 0.5, 0.020, 0.0040), ("crotch", 0, 48, 0.29, -0.3, 0.021, 0.0100),
             ("side", 0.22, 160, 0.19, -0.5, 0.019, 0.0078), ("side", 0.31, 153, 0.19, -0.6, 0.019, 0.0072)],
}


def fold(grid, origin, angle, length, bend, width, tall, start=0.10):
    """One fold on a flat panel: tight and sharp where the cloth is pulled, wide and soft where it ends."""
    angle = np.radians(angle)
    d = grid - origin
    along = d @ [np.cos(angle), np.sin(angle)]
    off = d @ [-np.sin(angle), np.cos(angle)] - bend * along * along
    t = along / length
    w = 1.25 * width * (0.42 + 0.75 * np.clip(t, 0, 1))
    ends = np.clip(t / start, 0, 1) * np.clip((1 - t) / 0.55, 0, 1) ** 1.3
    q = off / w
    return tall * ends * (np.exp(-q * q) - 0.55 * np.exp(-((q - 1.75) / 1.05) ** 2) - 0.2 * np.exp(-((q + 1.6) / 0.9) ** 2))


def fold_height(grid, upper, side, seed):
    """How far each point of a panel stands out of the smooth cloth."""
    rng = np.random.default_rng(seed)
    height = np.zeros(grid.shape[:2])
    for start_, y, angle, length, bend, width, tall in FOLDS[side]:
        if start_ == "crotch":
            origin = grid[upper, 0]
        else:
            row = int(np.argmin(abs(grid[:, -1, 1] - y)))
            origin = grid[row, -1]
        height += fold(grid, origin, angle + rng.normal(0, 4), length * rng.uniform(0.85, 1.12), bend * rng.uniform(0.6, 1.4), width, tall * rng.uniform(0.8, 1.15), 0.10 if start_ == "crotch" else 0.45)
    return height


def out_of(x, ids):
    """Outward normals of the cloth."""
    n = np.zeros_like(x)
    f = faces(ids)
    k = np.cross(x[f[:, 2]] - x[f[:, 0]], x[f[:, 3]] - x[f[:, 1]])
    for c in range(4):
        np.add.at(n, f[:, c], k)
    return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-12)


def springs(cut, panels, upper, ids):
    """Pairs, rest lengths from the flat panels, and how soft each is."""
    out = {}
    def add(a, b, length, soft):
        a, b, length = np.ravel(a), np.ravel(b), np.ravel(length)
        for i, j, l in zip(np.minimum(a, b).tolist(), np.maximum(a, b).tolist(), length.tolist()):
            if i != j:
                old = out.get((i, j))
                out[i, j] = (l, soft) if old is None else ((l + old[0]) / 2, min(soft, old[1]))
    def far(p, q):
        return np.linalg.norm(p - q, axis=-1)
    rows = panels["front"].shape[0]
    for (leg, side), k in ids.items():
        g = panels[side]
        worn = pull(g, upper, side)
        def far(p, q):
            return np.linalg.norm(p - q, axis=-1) * worn(p, q)
        add(k[:, 1:], k[:, :-1], far(g[:, 1:], g[:, :-1]), 0.0)
        down = far(g[1:], g[:-1])
        # A seam's thread draws in a little: the cloth beside it puckers.
        down[:, -1] *= 0.975
        down[upper:, 0] *= 0.975
        add(k[1:], k[:-1], down, 0.0)
        add(k[1:, 1:], k[:-1, :-1], far(g[1:, 1:], g[:-1, :-1]), 7e-6)
        add(k[1:, :-1], k[:-1, 1:], far(g[1:, :-1], g[:-1, 1:]), 7e-6)
        soft = cut["soft"]
        add(k[:, 2:], k[:, :-2], far(g[:, 2:], g[:, :-2]), soft)
        add(k[2:], k[:-2], far(g[2:], g[:-2]), soft)
        # The turned hem is three layers of cloth.
        last = slice(rows - 4, rows)
        add(k[last, 2:], k[last, :-2], far(g[last, 2:], g[last, :-2]), 4e-6)
    for leg in ("left", "right"):
        f, b = ids[leg, "front"], ids[leg, "back"]
        gf, gb = panels["front"], panels["back"]
        add(f[:, -2], b[:, -2], far(gf[:, -1], gf[:, -2]) + far(gb[:, -1], gb[:, -2]), 1.5e-5)
        add(f[upper:, 1], b[upper:, 1], far(gf[upper:, 0], gf[upper:, 1]) + far(gb[upper:, 0], gb[upper:, 1]), 1.5e-5)
    for side in ("front", "back"):
        g = panels[side]
        add(ids["left", side][:upper, 1], ids["right", side][:upper, 1], 2 * far(g[:upper, 0], g[:upper, 1]), 1.5e-5)
    pairs = np.array(list(out))
    length, soft = np.array(list(out.values())).T
    return pairs, length, soft


def hung(x, ids, panels, upper, band, cut):
    """The front falls from its fullest point nearly straight down, as heavy cloth does: under it, it goes back no steeper than
    `hang`, and only towards the hem does each leg have its own front again."""
    x = x.copy()
    p = panels["front"]
    aside = np.clip((abs(p[..., 0] - p[:, :1, 0]) - 0.08) / 0.10, 0, 1)
    below = np.clip(((p[..., 1] - p[upper, 0, 1]) / cut["below_crotch"] - 0.2) / 0.8, 0, 1)
    share = (1 - aside ** 2 * (3 - 2 * aside)) * (1 - below ** 2 * (3 - 2 * below))
    for leg in ("left", "right"):
        k = ids[leg, "front"]
        y, z = x[k, 1], x[k, 2]
        line = y.copy()
        for r in range(band, len(k)):
            line[r] = np.minimum(y[r], line[r - 1] + cut["hang"] * np.maximum(z[r - 1] - z[r], 0))
        x[k, 1] = y + (line - y) * share
    return x


def evened(x, ids, fixed, rounds):
    """Takes out wrinkles finer than cloth of this weight makes and leaves the folds (Taubin's two-step smoothing)."""
    a, b = neighbours(ids)
    many = np.maximum(np.bincount(a, minlength=len(x)) + np.bincount(b, minlength=len(x)), 1)[:, None]
    x = x.copy()
    for k in range(2 * rounds):
        total = np.stack([np.bincount(a, x[b, c], len(x)) + np.bincount(b, x[a, c], len(x)) for c in range(3)], 1)
        step = (total / many - x) * (0.6 if k % 2 == 0 else -0.62)
        step[fixed] = 0
        x += step
    return x


def straight_hems(x, ids, crotch, rows=9):
    """A sewn hem is stiff: its ring keeps to a smooth, almost flat line, and the rows above follow it."""
    for leg in ("left", "right"):
        f, b = ids[leg, "front"], ids[leg, "back"]
        loop = np.concatenate([f[-1], b[-1][::-1][1:-1]])
        ring = x[loop]
        c = ring.mean(0)
        a = np.arctan2(ring[:, 1] - c[1], ring[:, 0] - c[0])
        r = np.linalg.norm((ring - c)[:, :2], axis=1)
        low = np.stack([np.ones_like(a), np.cos(a), np.sin(a), np.cos(2 * a), np.sin(2 * a)], 1)
        more = np.concatenate([low, np.stack([g(k * a) for k in (3, 4, 5) for g in (np.cos, np.sin)], 1)], 1)
        r = more @ np.linalg.lstsq(more, r, rcond=None)[0]
        z = low @ np.linalg.lstsq(low, ring[:, 2], rcond=None)[0]
        new = np.stack([c[0] + r * np.cos(a), c[1] + r * np.sin(a), z], 1)
        move = dict(zip(loop.tolist(), new - ring))
        done = set()
        for k in (f, b):
            for q in range(rows):
                share = 1 if q < 5 else 1 - (q - 4) / (rows - 4)
                for j in range(k.shape[1]):
                    i = int(k[-1 - q, j])
                    if i not in done:
                        done.add(i)
                        x[i] += share * move[int(k[-1, j])]


def neighbours(ids):
    grids = list(ids.values())
    a = np.concatenate([np.concatenate([g[1:].ravel(), g[:, 1:].ravel()]) for g in grids])
    b = np.concatenate([np.concatenate([g[:-1].ravel(), g[:, :-1].ravel()]) for g in grids])
    return a, b


class Outline:
    """The line of a string pulled round the hips at any height, seen from the middle. Rest pose."""
    STEP = 0.003

    def __init__(self, m):
        self.m, self.tables = m, {}
        self.c = np.array([0, m["torso"](m["top"])[:, 1].mean()])

    def table(self, key):
        if key not in self.tables:
            poly = self.m["torso"](min(max(key * self.STEP, self.m["crotch"] + 0.012), self.m["top"] + 0.03))
            loop, _ = F.around(poly, (0, -1), 720)
            d = loop - self.c
            a = np.arctan2(d[:, 1], d[:, 0])
            order = np.argsort(a)
            self.tables[key] = a[order], np.linalg.norm(d, axis=1)[order]
        return self.tables[key]

    def away(self, p):
        """The middle, a point's direction and distance from it, and the string's distance there."""
        d = p[:2] - self.c
        here = np.linalg.norm(d)
        key = int(np.floor(p[2] / self.STEP))
        low, high = (np.interp(np.arctan2(d[1], d[0]), *self.table(k), period=2 * np.pi) for k in (key, key + 1))
        return self.c, d / here, here, low + (high - low) * (p[2] / self.STEP - key)


def spanned(x, ids, upper, outline, off, lift=0.0):
    """Loose cloth goes from thigh to thigh in front and over the seat behind: down to the crotch no panel lies inside the
    string's line. In front `lift` holds the middle further off. Rest pose."""
    soft = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
    for (leg, side), k in ids.items():
        for r in range(upper + 1):
            t = r / upper
            share = soft((1 - t) / 0.14)
            for i in k[r]:
                c, d, here, line = outline.away(x[i])
                if (d[1] > 0) != (side == "back"):
                    continue
                want = line + off + (lift * soft((t - 0.24) / 0.30) * np.exp(-(x[i, 0] / 0.055) ** 2) if side == "front" else 0)
                if here < want:
                    x[i, :2] = c + d * (here + (want - here) * share)
    return x


def girded(x, share, outline, off=0.0032):
    """The waistband lies on the skin along the string's line: it touches at the hips and spans only the hollow of the back."""
    for i in np.flatnonzero(share > 0):
        c, d, here, line = outline.away(x[i])
        x[i, :2] = c + d * (here + (line + off - here) * share[i])
    return x


def follow(fig, points, x, keep, ids, rounds=14):
    """Skin weights for the cloth: the body's nearest weights, evened out along the cloth."""
    tree, tris = fig.tree(points, keep)
    out = np.empty((len(x), len(fig.bones)))
    for i, p in enumerate(x.tolist()):
        place, _, face, _ = tree.find_nearest(p)
        t = tris[face]
        a, b, c = points[t]
        n = np.cross(b - a, c - a)
        q = np.array(place)
        u = np.cross(c - b, q - b) @ n / (n @ n + 1e-18)
        v = np.cross(a - c, q - c) @ n / (n @ n + 1e-18)
        out[i] = np.clip([u, v, 1 - u - v], 0, 1) @ fig.weights[t]
    return smoothed(out, ids, rounds)


def smoothed(weights, ids, rounds):
    a, b = neighbours(ids)
    n = len(weights)
    many = (np.bincount(a, minlength=n) + np.bincount(b, minlength=n))[:, None]
    live = np.flatnonzero(weights.any(0))
    out = weights.copy()
    for _ in range(rounds):
        total = np.stack([np.bincount(a, out[b, c], n) + np.bincount(b, out[a, c], n) for c in live], 1)
        out[:, live] = 0.4 * out[:, live] + 0.6 * total / many
    return out / out.sum(1, keepdims=True)


def drape(fig, cut, moves, report=print):
    """`moves`: list of (frames, turns, hips) the body goes through; the last one is what is kept."""
    m = measure(fig, cut)
    panels, upper = pattern(m, cut)
    ids, count = sew(panels, upper)
    x = start(m, cut, panels, upper, ids, count)
    y = panels["front"][:, -1, 1]
    band_rows = int((y <= cut["band"] + 1e-6).sum())
    pairs, length, soft = springs(cut, panels, upper, ids)
    w = np.ones(count)
    band = np.unique(np.concatenate([k[:band_rows].ravel() for k in ids.values()]))
    w[band] = 0
    left = np.unique(np.concatenate([ids["left", s][upper + 1:].ravel() for s in ("front", "back")]))
    right = np.unique(np.concatenate([ids["right", s][upper + 1:].ravel() for s in ("front", "back")]))
    def apart(p):
        p[left, 0] = np.maximum(p[left, 0], 0.0015)
        p[right, 0] = np.minimum(p[right, 0], -0.0015)
    held = x[band].copy()
    hems = [np.unique(np.concatenate([ids[leg, s][-1] for s in ("front", "back")])) for leg in ("left", "right")]
    sim = C.Cloth(x, pairs, length, soft, w, cut["thickness"])
    now, turns0, hips0 = fig.points(), {}, np.zeros(3)
    fig.pose({})
    now = fig.points()
    for frames, turns, hips, *more in moves:
        hips = np.asarray(hips, float)
        opts = dict(more[0]) if more else {}
        crease = opts.pop("crease", 0)
        wring = opts.pop("wring", None)
        if wring:
            ends = np.concatenate([hems[0], hems[1]])
            from_ = fig.unpose(sim.x, follow(fig, now, sim.x, m["keep"], ids, 6))[ends]
            to = from_.copy()
            for part, sign in ((slice(0, len(hems[0])), 1), (slice(len(hems[0]), None), -1)):
                centre = from_[part].mean(0)
                a = np.radians(wring[0]) * sign
                d = from_[part] - centre
                to[part] = centre + d @ np.array([[np.cos(a), np.sin(a), 0], [-np.sin(a), np.cos(a), 0], [0, 0, 1]]) + [0, 0, wring[1]]
            sim.hold(ends)
        names = set(turns) | set(turns0)
        for f in range(frames):
            t = (f + 1) / frames
            t = t * t * (3 - 2 * t)
            mix = {n: tuple((1 - t) * np.array(turns0.get(n, (0, 0, 0))) + t * np.array(turns.get(n, (0, 0, 0)))) for n in ORDER if n in names}
            still = turns == turns0 and np.allclose(hips, hips0)
            if not still or f == 0:
                fig.pose(mix, hips0 * (1 - t) + hips * t)
                then = fig.points()
                contact = C.body_contact(fig, now, then, m["keep"])
                now = then
            elif f == 1:
                contact = C.body_contact(fig, now, now, m["keep"])
            m_hips = fig.moved("Hips")
            pins, places = band, held @ m_hips[:3, :3].T + m_hips[:3, 3]
            if wring:
                pins, places = np.concatenate([band, ends]), np.concatenate([places, from_ + (to - from_) * t])
            sim.step(contact, extra=apart, pins=(pins, places), **opts)
        if crease:
            sim.crease(crease)
        if wring:
            sim.release()
        turns0, hips0 = turns, hips
        d = sim.x[pairs[:, 0]] - sim.x[pairs[:, 1]]
        s = np.linalg.norm(d, axis=1) / length
        report("move done", frames, "stretch 99%", round(float(np.quantile(s[soft == 0], 0.99)), 3), "speed", round(float(np.linalg.norm(sim.v, axis=1).mean()), 3))
    height, many = np.zeros(count), np.zeros(count)
    for n, ((leg, side), k) in enumerate(ids.items()):
        h = fold_height(panels[side], upper, side, cut["seed"] + n) * cut["folds"]
        h *= np.clip((panels[side][..., 1] - cut["band"]) / 0.03, 0, 1)
        np.add.at(height, k, h)
        np.add.at(many, k, 1)
    straight_hems(sim.x, ids, m["crotch"])
    sim.x = evened(sim.x, ids, band, cut["even"])
    straight_hems(sim.x, ids, m["crotch"])
    sim.x += out_of(sim.x, ids) * (height / many)[:, None]
    for _ in range(3):
        place, normal, _ = contact(sim.x)
        deep = cut["thickness"] - ((sim.x - place) * normal).sum(1)
        deep[band] = 0
        sim.x += np.maximum(deep, 0)[:, None] * normal
        sim.x = evened(sim.x, ids, band, 3)
    straight_hems(sim.x, ids, m["crotch"])
    out = dict(posed=sim.x, now=now, ids=ids, panels=panels, upper=upper, band=band, band_rows=band_rows, measured=m)
    return dict(out, **bind(fig, cut, out))


def bind(fig, cut, out):
    """What the draped shorts hang on, and their shape in the rest pose. The figure still stands in the drape's last pose.
    `calm`: how far round the band its movement is evened."""
    ids, panels, upper, band, m, x = (out[k] for k in ("ids", "panels", "upper", "band", "measured", "posed"))
    count = len(x)
    weights = follow(fig, out["now"], x, m["keep"], ids)
    # The waistband runs round in one line: it takes the mean movement of the skin close by, not each muscle's.
    calm = np.zeros(count)
    for (leg, side), k in ids.items():
        y = panels[side][..., 1] - panels[side][:1, :, 1]
        calm[k] = np.clip(1 - (y - cut["band"]) / 0.08, 0, 1)
    weights += calm[:, None] * (smoothed(weights, ids, cut["calm"]) - weights)
    rest = fig.unpose(x, weights)
    outline = Outline(m)
    tight = np.zeros(count)
    for (leg, side), k in ids.items():
        y = panels[side][..., 1] - panels[side][:1, :, 1]
        tight[k] = np.clip(1 - (y - cut["band"]) / 0.03, 0, 1) ** 2
    rest = spanned(rest, ids, upper, outline, cut["thickness"] + 0.001, cut["lift"])
    rest = girded(rest, tight, outline)
    rest = evened(rest, ids, band, 60)
    rest = girded(spanned(rest, ids, upper, outline, cut["thickness"], cut["lift"]), tight, outline)
    rest = evened(rest, ids, band, 14)
    rest = evened(hung(rest, ids, panels, upper, out["band_rows"], cut), ids, band, 4)
    rest = hung(rest, ids, panels, upper, out["band_rows"], cut)
    # Between the thighs the front panel goes partly with the pelvis, or both thighs push it out into a bulge as the hips bend.
    ahead = np.clip((np.median(rest[:, 1]) - rest[:, 1]) / 0.04, 0, 1)
    below, above = np.clip((rest[band, 2].min() - rest[:, 2]) / 0.04, 0, 1), np.clip((rest[:, 2] - m["crotch"] + 0.06) / 0.06, 0, 1)
    held = cut["held"] * np.exp(-(rest[:, 0] / 0.05) ** 2) * ahead * below * above
    weights = weights * (1 - held[:, None])
    weights[:, next(i for i, b in enumerate(fig.bones) if b.endswith("Hips"))] += held
    if "own" in cut:
        weights = own_leg(fig, rest, weights, m["crotch"], cut["own"])
    rest, weights, ids = closed(rest, weights, ids, upper, *cut["join"])
    return dict(x=rest, weights=weights, ids=ids)


def own_leg(fig, x, weights, crotch, over):
    """Behind and below the seat a short leg goes with its own thigh alone. With a part of the hips in it the hem stayed behind
    when the thigh swung back in the run, and the thigh came through it. `over`: metres from the crotch's height down until it is so."""
    own = [next(i for i, b in enumerate(fig.bones) if b.endswith(leg + "UpLeg")) for leg in ("Left", "Right")]
    soft = lambda v: np.clip(v, 0, 1) ** 2 * (3 - 2 * np.clip(v, 0, 1))
    middle = np.median(x[x[:, 2] < crotch, 1])
    share = soft((crotch + 0.01 - x[:, 2]) / over) * soft((x[:, 1] - middle) / 0.05 + 0.5)
    out = weights * (1 - share[:, None])
    out[np.arange(len(x)), np.where(x[:, 0] > 0, *own)] += share
    return out


# So far the backs keep behind the fronts where the legs are joined, or their edges come through.
BEHIND = np.array([0, 0.008, 0])


def closed(x, weights, ids, upper, down, fade):
    """Lets the front hang from thigh to thigh in one piece, from above the crotch to `down` metres below it, over the last `fade` metres less and less:
    fronts that end in one point lie in folds over each other there and open into a dark slit as soon as one leg steps forward.
    What is joined moves with both thighs alike, so it stays joined."""
    left, right = ids["left", "front"][:, 0], ids["right", "front"][:, 0]
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(x[left], axis=0), axis=1))])
    s -= s[upper]
    share = np.where(s > 0, np.clip((down - s) / fade, 0, 1), np.clip(1 + s / 0.055, 0, 1))
    share = share * share * (3 - 2 * share)
    new, change = x.copy(), weights.copy()
    apart = np.linalg.norm(x[left] - x[right], axis=1)
    for r in np.flatnonzero(share > 0):
        sheets, middle = [], (x[left[r]] + x[right[r]]) / 2
        for leg in ("left", "right"):
            row = ids[leg, "front"][r]
            along = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(x[row], axis=0), axis=1))])
            # Nearer the middle than this the two fronts lie in folds and cross each other.
            c = max(3, int(np.argmax(abs(x[row, 0] - middle[0]) > 0.042)))
            sheets.append((row, np.clip(along / along[c], 0, 1), c))
        ends = [row[c] for row, _, c in sheets]
        # From the crotch down the cloth's rows come level, so that a stripe runs through.
        level = np.interp(s[r], [-0.03, 0, 0.06], [0, 0.5, 1])
        middle[1:] = x[ends, 1].mean() - 0.004, (1 - level) * middle[2] + level * (x[ends, 2].mean() + 0.004)
        both = (weights[left[r]] + weights[right[r]]) / 2
        for (row, u, c), leg in zip(sheets, ("left", "right")):
            edge, u = x[row[0]].copy(), u[:, None]
            soft = u * u * (3 - 2 * u)
            flat = middle + (x[row[c]] - middle) * u
            new[row] = x[row] + share[r] * (1 - u ** 6) * (flat - x[row])
            change[row] = weights[row] + share[r] * (1 - soft) * (both - weights[row])
            # Behind, the cloth follows its seam.
            back = ids[leg, "back"][r]
            if back[0] == row[0]:
                f = (share[r] * np.exp(-((np.linalg.norm(x[back] - edge, axis=1) / 0.032) ** 2)))[1:, None]
                new[back[1:]] = x[back[1:]] + f * (middle + BEHIND - edge)
                change[back[1:]] = weights[back[1:]] + f * (both - weights[back[1:]])
    # Fully joined rows are one seam for good. The backs meet in points of their own there: a shared one would shade the front by both.
    ids = {k: v.copy() for k, v in ids.items()}
    rows = np.flatnonzero((share > 0.999) & (np.arange(len(share)) > upper))
    ids["right", "front"][rows, 0] = ids["left", "front"][rows, 0]
    ids["left", "back"][rows, 0] = ids["right", "back"][rows, 0] = len(new) + np.arange(len(rows))
    seam = ids["left", "front"][rows, 0]
    new, change = np.concatenate([new, new[seam] + BEHIND]), np.concatenate([change, change[seam]])
    print("legs joined below the crotch", round(1000 * down), "mm, seams apart before", (1000 * apart[upper::4]).round())
    return new, change, ids


ORDER = ["Hips", "Spine", "Spine1", "Spine2", "Neck", "Head", "LeftUpLeg", "LeftLeg", "LeftFoot", "RightUpLeg", "RightLeg", "RightFoot",
         "LeftShoulder", "LeftArm", "LeftForeArm", "LeftHand", "RightShoulder", "RightArm", "RightForeArm", "RightHand"]

STEP_L = {"LeftUpLeg": (-38, 0, 0), "LeftLeg": (34, 0, 0), "RightUpLeg": (14, 0, 0)}
STEP_R = {"RightUpLeg": (-38, 0, 0), "RightLeg": (34, 0, 0), "LeftUpLeg": (14, 0, 0)}
SEAT = {"LeftUpLeg": (-82, 0, 8), "LeftLeg": (80, 0, 0), "RightUpLeg": (-74, 0, -8), "RightLeg": (78, 0, 0)}
# One leg carries the weight, the other rests a little forward and out.
EASY = {"Hips": (0, 3.5, 4), "LeftArm": (0, -28, 0), "RightArm": (0, 28, 0), "LeftUpLeg": (-13, -9, 6), "LeftLeg": (17, 0, 0), "RightUpLeg": (1, 0.5, -3)}
# Settle, sit, take a step, stand: what the moves pressed into the cloth stays as folds.
STAND = [(25, {}, (0, 0, 0), dict(damping=12.0, gravity=2.0)), (15, {}, (0, 0, 0)),
         (30, SEAT, (0, 0, 0), dict(crease=0.3)), (26, STEP_L, (0, 0, 0), dict(crease=0.15)),
         (22, EASY, (0, 0, 0)), (12, EASY, (0, 0, 0), dict(damping=5.0)),
         (30, EASY, (0, 0, 0), dict(damping=6.0))]
# Short legs turn over when the wearer sits.
STAND_SHORT = [move for move in STAND if move[1] is not SEAT]


def faces(ids, stride=1):
    out = []
    for (leg, side), k in ids.items():
        r = list(range(0, k.shape[0] - 1, stride)) + [k.shape[0] - 1]
        c = list(range(0, k.shape[1] - 1, stride)) + [k.shape[1] - 1]
        g = k[np.ix_(r, c)]
        q = np.stack([g[:-1, :-1], g[1:, :-1], g[1:, 1:], g[:-1, 1:]], -1).reshape(-1, 4)
        if (leg == "right") != side.endswith("back"):
            q = q[:, ::-1]
        out.append(q)
    return np.concatenate(out)


def relief(cut, side, leg, upper, grid):
    """Heights of the sewing on the fine flat panel: waistband, hem, seams, fly, back pocket and the small puckers beside them."""
    edge_in, edge_out = grid[:, 0], grid[:, -1]
    bottom = grid[-1, 0, 1]
    seed = cut["seed"] * 7 + (leg == "right") * 3 + (side == "back")

    def heights(f):
        x, y = f[..., 0], f[..., 1]
        rows, columns = x.shape
        inner, outer = f[:, :1, 0], f[:, -1:, 0]
        top = f[:1, :, 1] * 1.0
        d_top = y - top
        d_hem = bottom - y
        d_side = outer - x
        d_in = x - inner
        rise = f[upper * W.Garment.FINE, 0, 1]
        h = np.zeros_like(x)
        # Waistband: a doubled strip on top, two rows of stitches.
        h += 0.0016 * W.ridge(d_top, cut["band"]) + 0.0010 * W.groove(d_top - cut["band"] - 0.0006, 0.0014)
        h += 0.00035 * W.groove(d_top - cut["band"] + 0.004) + 0.00035 * W.groove(d_top - 0.004)
        # The turned hem and its stitches.
        h += 0.0018 * W.ridge(d_hem, 0.0225) + 0.0010 * W.groove(d_hem - 0.0236, 0.0015) + 0.0005 * W.groove(d_hem - 0.0185) + 0.0004 * W.groove(d_hem - 0.004)
        # Side seam, felled to the back; inside leg and centre seams as fine valleys.
        h += (0.0011 if side == "back" else 0) * W.ridge(d_side - 0.0035, 0.010) + 0.0009 * W.groove(d_side, 0.0012)
        if side == "back":
            h += 0.0004 * W.groove(d_side - 0.0110)
        h += 0.0010 * W.groove(d_in, 0.0014)
        below = np.clip((d_top - cut["band"]) / 0.006, 0, 1)
        if side == "front" and leg == "left":
            # The fly lies over to the surfer's left and ends in a curve.
            down = np.clip((y - rise * 0.52) / (rise * 0.30), 0, 1)
            line = 0.030 * np.sqrt(np.clip(1 - down ** 2, 0, 1))
            on = below * (y < rise * 0.82)
            h += on * (0.0012 * np.clip(d_in / 0.005, 0, 1) * W.ridge(line - x, 1.0) + 0.0005 * W.groove(x - line + 0.003))
        if side == "back" and leg == "right":
            # A patch pocket with a flap.
            u, v = x - 0.052, y - cut["band"] - 0.026
            wide, tall = cut["pocket"]
            corner = np.minimum.reduce([u, wide - u, v, tall - v + np.minimum(0, 0.028 - abs(u - wide / 2)) * 0.45])
            h += 0.0019 * W.ridge(corner, 1.0) + 0.0008 * W.groove(corner, 0.0016) + 0.00045 * W.groove(corner - 0.0045)
            flap = np.minimum.reduce([u + 0.002, wide + 0.002 - u, v + 0.002, 0.046 + 0.012 * (1 - abs(u / wide * 2 - 1)) - v])
            h += 0.0017 * W.ridge(flap, 1.0) + 0.0008 * W.groove(flap, 0.0016) + 0.0004 * W.groove(flap - 0.0045)
        # Thread draws the cloth in: small puckers across every seam.
        F = W.Garment.FINE
        along_rows, along_columns = W.noise(x.shape, 1.6 * F, seed, 6), W.noise(x.shape, 9 * F, seed + 1, 0.17)
        h += 0.0003 * along_rows * (np.exp(-abs(d_side) / 0.016) + 0.7 * np.exp(-abs(d_in) / 0.013) * (y > rise * 0.5))
        h += 0.00035 * along_columns * (np.exp(-abs(d_hem - 0.020) / 0.011) + 1.1 * np.exp(-np.maximum(0, d_top - cut["band"]) / 0.016) * below)
        # A little unevenness everywhere, as washed cloth has.
        h += 0.00025 * W.noise(x.shape, 9 * F, seed + 2, 0.8)
        return h
    return heights


# Linear light: how pale the cloth is under the player's colour, the second panel likewise, and the trim's own colour.
TINTS = {"man": (0.74, 0.34, (0.62, 0.58, 0.50)), "woman": (1.0, 0.55, (0.50, 0.47, 0.41))}


def dye(cut, side, leg, upper, grid, style):
    """Shade, second colour, trim on the fine flat panel. Man: a broad band low round the legs between two thin lines, the waistband in
    the trim's colour. Woman: a strip down the outside of the leg."""
    bottom = grid[-1, 0, 1]

    def colours(f):
        x, y = f[..., 0], f[..., 1]
        d_top, d_hem, d_side, d_in = y - f[:1, :, 1], bottom - y, f[:, -1:, 0] - x, x - f[:, :1, 0]
        rise = f[upper * W.Garment.FINE, 0, 1]
        line = lambda d, half=0.0008: np.exp(-(d / half) ** 2)
        within = lambda d, wide: W.ridge(d, wide, 0.0008)
        shade = 0.5 + 0.16 * (line(d_top - cut["band"] + 0.004) + line(d_top - 0.004) + line(d_hem - 0.0185) + (line(d_side - 0.0110) if side == "back" else 0))
        if side == "back" and leg == "right":
            u, v = x - 0.052, y - cut["band"] - 0.026
            wide, tall = cut["pocket"]
            corner = np.minimum.reduce([u, wide - u, v, tall - v + np.minimum(0, 0.028 - abs(u - wide / 2)) * 0.45])
            flap = np.minimum.reduce([u + 0.002, wide + 0.002 - u, v + 0.002, 0.046 + 0.012 * (1 - abs(u / wide * 2 - 1)) - v])
            shade += 0.16 * np.maximum(line(corner - 0.0045) * (flap < 0), line(flap - 0.0045))
        trim = within(d_top + 0.01, cut["band"] + 0.01)
        if style == "man":
            second = within(d_hem - 0.060, 0.052)
            trim = np.maximum(trim, np.maximum(within(d_hem - 0.050, 0.005), within(d_hem - 0.117, 0.005)))
        else:
            second = within(d_side + 0.01, 0.030) * (d_top > cut["band"])
            trim = np.maximum(trim, within(d_side - 0.021, 0.0035) * (d_top > cut["band"]))
        return np.stack([shade, second * (1 - trim), trim], -1)
    return colours


def cord(fig, garment):
    """The waistband's cord: crossed through two pairs of eyelets, tied in a bow, two hanging ends."""
    F = W.Garment.FINE
    panels = {1: garment.panels["left front"], -1: garment.panels["right front"]}
    fine_n = {k: W.normals(p["fine"], p["flip"]) for k, p in panels.items()}

    def on(points):
        """(across, down, away) in metres on the front of the shorts -> space, with weights."""
        out, weights = [], []
        for across, down, away in points:
            p = panels[1 if across >= 0 else -1]
            f = p["flat_fine"]
            r = int(np.argmin(abs(f[:, f.shape[1] // 4, 1] - down)))
            c = int(np.argmin(abs(abs(f[r, :, 0]) - abs(across))))
            n = fine_n[1 if across >= 0 else -1][r, c]
            out.append(p["fine"][r, c] + n * away)
            weights.append(p["weights"][min(r // F, p["weights"].shape[0] - 1), min(c // F, p["weights"].shape[1] - 1)])
        return np.array(out), np.array(weights)

    def smooth(points, step=0.0045):
        a = np.array(points, float)[:, None]
        a = W.spline(np.repeat(a, 2, 1), 16)[:, 0]
        s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(a, axis=0), axis=1))])
        t = np.linspace(0, s[-1], max(4, round(s[-1] / step)))
        return np.stack([np.interp(t, s, a[:, k]) for k in range(3)], 1)

    lines = []
    for s in (1, -1):
        # Out of the eyelet, over the band, to the knot.
        lines.append((smooth([(s * 0.021, 0.013, -0.001), (s * 0.018, 0.0135, 0.0050), (s * 0.009, 0.018, 0.0060), (0, 0.024, 0.0060)]), 0.0033))
        lines.append((smooth([(s * 0.020, 0.029, -0.001), (s * 0.017, 0.0285, 0.0045), (s * 0.008, 0.026, 0.0055), (0, 0.024, 0.0060)]), 0.0033))
    # Loops of unlike size, falling with their weight, and two ends.
    lines.append((smooth([(0, 0.024, 0.0095), (0.020, 0.019, 0.0145), (0.040, 0.024, 0.0130), (0.054, 0.038, 0.0085), (0.052, 0.051, 0.0060), (0.039, 0.050, 0.0065),
                          (0.019, 0.037, 0.0095), (0, 0.026, 0.0090)]), 0.0033))
    lines.append((smooth([(0, 0.024, 0.0095), (-0.017, 0.022, 0.0145), (-0.035, 0.031, 0.0125), (-0.047, 0.048, 0.0080), (-0.043, 0.061, 0.0060), (-0.031, 0.057, 0.0065),
                          (-0.014, 0.040, 0.0095), (0, 0.026, 0.0090)]), 0.0033))
    ends = [[(0.001, 0.026, 0.0085), (0.009, 0.042, 0.0095), (0.014, 0.054, 0.0070), (0.012, 0.068, 0.0060)],
            [(-0.001, 0.026, 0.0085), (-0.005, 0.044, 0.0095), (-0.011, 0.052, 0.0070), (-0.011, 0.060, 0.0060)]]
    for e in ends:
        p = smooth(e)
        r = np.full(len(p), 0.0033)
        r[-4:] = [0.0037, 0.0040, 0.0040, 0.0034]
        lines.append((p, r))
    # The knot: a short thick turn across.
    lines.append((smooth([(-0.0058, 0.0235, 0.0045), (-0.003, 0.0225, 0.0085), (0.003, 0.0240, 0.0090), (0.0060, 0.0262, 0.0055)], 0.003), 0.0056))
    X, Q, B, count = [], [], [], 0
    for line, r in lines:
        p, w = on(line)
        # Even out what the folds under the cord do to it.
        for _ in range(3):
            p[1:-1] = 0.5 * p[1:-1] + 0.25 * (p[:-2] + p[2:])
        x, q, at = W.tube(p, r)
        X.append(x)
        B.append(w[at])
        Q += [tuple(i + count for i in f) for f in q]
        count += len(x)
    return np.concatenate(X), Q, np.concatenate(B)


def far_liner(fig, far, x, weights, q, image, tint, points=14):
    """The liner of the far form: a fan of `points` triangles a leg, its rim on the far form's own cloth and bound to the bones as that cloth is:
    with the near cloth's weights it came out through the coarser one when the hip bent."""
    from mathutils.bvhtree import BVHTree
    from mathutils import Vector
    mesh = far.data
    p = np.array([v.co[:] for v in mesh.vertices])
    soaked = np.array([v.co[:] for v in mesh.shape_keys.key_blocks["Soaked"].data])
    tree = BVHTree.FromPolygons(p.tolist(), [f.vertices[:] for f in mesh.polygons])
    bone = [fig.bones.index(g.name) if g.name in fig.bones else -1 for g in far.vertex_groups]
    held = np.zeros((len(p), len(fig.bones)))
    for v in mesh.vertices:
        for g in v.groups:
            if bone[g.group] >= 0:
                held[v.index, bone[g.group]] = g.weight
    X, B, Q, wet = [], [], [], []
    for half in np.array_split(np.arange(len(x)), 2):
        size = (len(half) - 1) // 3
        rim = half[:size][np.linspace(0, size, points, endpoint=False).astype(int)]
        base = len(X)
        for i in rim:
            place, n, f, _ = tree.find_nearest(Vector(x[i]))
            corner = list(mesh.polygons[f].vertices)
            share = np.linalg.lstsq(np.vstack([p[corner].T, np.ones(len(corner))]), np.append(np.array(place), 1), rcond=None)[0]
            X.append(np.array(place - n * 0.003)); B.append(share @ held[corner]); wet.append(share @ (soaked - p)[corner])
        X.append(x[half[-1]]); B.append(weights[half[-1]]); wet.append(np.zeros(3))
        fan = [(base + i, base + (i + 1) % points, base + points) for i in range(points)]
        for a, b, c in fan:
            Q.append((a, b, c) if np.cross(X[b] - X[a], X[c] - X[a])[2] < 0 else (c, b, a))
    X = np.array(X)
    o = W.skinned("Liner", fig.rig, fig.bones, X, Q, np.array(B), np.tile(DARK, (len(X), 1)), np.tile([0, 0, -1.0], (len(X), 1)), image, colour=tint)
    o.data.materials[0] = mesh.materials[0]
    o.shape_key_add(name="Basis")
    o.shape_key_add(name="Soaked").data.foreach_set("co", (X + np.array(wet)).ravel())
    bpy.ops.object.select_all(action="DESELECT")
    far.select_set(True)
    o.select_set(True)
    bpy.context.view_layer.objects.active = far
    bpy.ops.object.join()
    print("far form with liner: triangles", sum(len(f.vertices) - 2 for f in far.data.polygons), "materials", len(far.data.materials))


# Where the liner reads the texture: its dark corner (`sewing.Garment.maps`).
DARK = (0.994, 0.0035)


def liner(fig, g, rows, pick, up, step=0.005):
    """A dark disc right across each leg, about `up` metres above the hem: nobody can look up into the shorts. Its rim is the cloth's own row
    of points there, between the cloth's outer and inner side; the rest goes through the thigh and moves with it alone,
    so that it meets the skin all round however far that is sunk.
    Returns points, triangles, weights, normals, and for each point the cloth's point it follows and how much of that point's wet move it takes."""
    row = int(np.argmin(abs(pick - (rows - 1 - round(up / step)))))
    X, Q, B, N, on, share, count = [], [], [], [], [], [], 0
    for leg in ("left", "right"):
        ring = np.concatenate([g.meshes[f"{leg} front"]["k"][row], g.meshes[f"{leg} back"]["k"][row][::-1]])
        ring = ring[np.concatenate([[True], np.linalg.norm(np.diff(g.x[ring], axis=0), axis=1) > 1e-6])]
        if np.linalg.norm(g.x[ring[0]] - g.x[ring[-1]]) < 1e-6:
            ring = ring[:-1]
        size = len(ring)
        edge = g.x[ring] - g.n[ring] * 0.0020
        middle = (edge.min(0) + edge.max(0)) / 2
        thigh = np.zeros(len(fig.bones))
        thigh[next(i for i, b in enumerate(fig.bones) if b.endswith(("Left" if leg == "left" else "Right") + "UpLeg"))] = 1
        for k, (far, weight, wet) in enumerate(((1.0, 0.0, 1.0), (0.82, 0.3, 0.7), (0.45, 1.0, 0.0))):
            X.append(middle + (edge - middle) * far)
            B.append(g.w[ring] * (1 - weight) + thigh * weight)
            on.append(ring)
            share.append(np.full(size, wet))
            if k:
                a, b = count + (k - 1) * size + np.arange(size), count + k * size + np.arange(size)
                Q += [t for i in range(size) for j in [(i + 1) % size] for t in ((a[i], a[j], b[j]), (a[i], b[j], b[i]))]
        X.append(middle[None]); B.append(thigh[None]); on.append(ring[:1]); share.append(np.zeros(1))
        last = count + 2 * size
        Q += [(last + i, last + (i + 1) % size, count + 3 * size) for i in range(size)]
        count += 3 * size + 1
    X = np.concatenate(X)
    # The side that is seen looks down out of the leg.
    Q = np.array(Q)
    n = np.cross(X[Q[:, 1]] - X[Q[:, 0]], X[Q[:, 2]] - X[Q[:, 0]])
    Q[n[:, 2] > 0] = Q[n[:, 2] > 0][:, ::-1]
    return X, Q, np.concatenate(B), np.tile([0, 0, -1.0], (len(X), 1)), np.concatenate(on), np.concatenate(share)


def tailor(fig, cut, out, folder, name="man", who="man"):
    """The finished shorts: objects bound to the figure's skeleton."""
    g = W.Garment("Shorts")
    for (leg, side), k in out["ids"].items():
        flat = out["panels"][side].copy()
        if leg == "right":
            flat = flat * [-1, 1]
        # Mirrored patterns keep their relief: the sewing is told in the unmirrored panel.
        plan = relief(cut, side, leg, out["upper"], out["panels"][side])
        g.add(f"{leg} {side}", k, out["x"][k], flat, out["weights"][k], (leg == "right") != (side == "back"),
              lambda f, plan=plan, leg=leg: plan(f * [-1, 1] if leg == "right" else f),
              dye=lambda f, tint=dye(cut, side, leg, out["upper"], out["panels"][side], who), leg=leg: tint(f * [-1, 1] if leg == "right" else f))
    g.layout()
    rows, step = out["x"][out["ids"]["left", "front"]].shape[0], cut["step"]
    band = out["band_rows"]
    # The crotch's own row belongs to it: without the point where all four panels meet, a hole stays open there.
    pick = np.unique(np.concatenate([[0, band // 2, band, out["upper"]], np.arange(band + 3, rows - 3, 3), [rows - 1]]))
    g.build(pick, 2, [("bottom", 0.0026, 4, 0.0, ""), ("top", 0.0026, 1, 0.0, "")])
    image, tint = g.maps(f"{folder}/{name}-shorts-normal.png", TINTS[who])
    # The cord is part of the shorts; its colour stands in the texture's corner.
    x, q, w = cord(fig, g)
    n = np.zeros_like(x)
    for f in q:
        n[list(f)] += np.cross(x[f[1]] - x[f[0]], x[f[2]] - x[f[0]])
    n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12
    lx, lq, lw, ln, follows, wet = liner(fig, g, rows, pick, cut.get("liner", 0.040))
    first = len(g.x) + len(x)
    whole = [tuple(f) for f in g.q] + [tuple(i + len(g.x) for i in f) for f in q] + [tuple(int(i) + first for i in f) for f in lq]
    shorts = W.skinned("Shorts", fig.rig, fig.bones, np.concatenate([g.x, x, lx]), whole, np.concatenate([g.w, w, lw]),
                       np.concatenate([g.uv, np.full((len(x), 2), 0.003), np.tile(DARK, (len(lx), 1))]), np.concatenate([g.n, n, ln]), image, colour=tint)
    plain = W.skinned("Shorts", fig.rig, fig.bones, g.x, g.q, g.w, g.uv, g.n, image, colour=tint)
    far = W.distant(plain, fig.rig, 1300)
    far.name = "ShortsFar"
    far.data.materials[0] = shorts.data.materials[0]
    bpy.data.objects.remove(plain)
    W.cling(shorts, fig)
    key = shorts.data.shape_keys.key_blocks["Soaked"].data
    for i, (k, much) in enumerate(zip(follows, wet)):
        key[first + i].co = shorts.data.vertices[first + i].co + (key[int(k)].co - shorts.data.vertices[int(k)].co) * float(much)
    W.cling(far, fig)
    far_liner(fig, far, lx, lw, lq, image, tint)
    print("shorts triangles", 2 * len(g.q), "cord", sum(len(f) - 2 for f in q), "liner", len(lq))
    return g, [shorts, far]

