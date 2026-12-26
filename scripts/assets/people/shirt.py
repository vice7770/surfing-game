"""A long-sleeved rash guard with raglan sleeves.

Knitted cloth is stretched over the body, so its smooth shape is a skin under tension: it spans the hollows and lies on what stands out.
The folds come on top, where such a shirt gathers: under the arm, at the waist, inside the elbow and above the cuff.
The panels have the same make-up as trousers: a front and a back run from the neck to the hem, a sleeve's two halves from the neck to the cuff.
"""
import numpy as np
from mathutils import Vector

import cloth as C
import figure as F
import sewing as W
import shorts as S

WOMAN = dict(step=0.0062, hem=-0.010, cuff=0.93, off=0.0042, collar=0.017, hem_band=0.020, cuff_band=0.026, ease=0.007, over=0.0115, folds=1.0, seed=11)


def ring(tree, centre, across, up, angles, off):
    out = []
    for a in angles:
        d = across[0] * np.cos(a) + across[1] * np.sin(a)
        hit = tree.ray_cast(Vector(centre), Vector(d))
        out.append(np.array(hit[0]) + d * off if hit[0] else centre + d * 0.05)
    return np.array(out)


def lay_out(fig, cut):
    """Every panel as a rough grid of points round the body; the skin under tension does the rest."""
    trunk = fig.part("Arm", "Hand", "Head") < 0.35
    p = fig.rest
    tree, _ = fig.tree(p)
    tris = fig.tris[trunk[fig.tris].all(1)]
    shoulder, elbow, wrist = fig.joint("LeftArm"), fig.joint("LeftForeArm"), fig.joint("LeftHand")
    neck, hips = fig.joint("Neck"), fig.joint("Hips")
    # The armpit: the highest place that a ray from below meets beside the ribs.
    low = shoulder[2] - 0.20
    ribs = F.section(p, tris, 2, low)[:, 0].max()
    hits = [tree.ray_cast(Vector((x, shoulder[1] + y, low)), Vector((0, 0, 1))) for x in np.arange(ribs + 0.004, shoulder[0] + 0.06, 0.004) for y in (-0.02, 0, 0.02)]
    pit = np.array(max((h[0] for h in hits if h[0]), key=lambda h: h.z))
    under = pit - [0, 0, 0.014]
    print("armpit", pit.round(3))
    step = cut["step"]
    hem_z = hips[2] + cut["hem"]
    def torso(z):
        q = F.section(p, tris, 2, z)[:, :2]
        return F.hull(np.concatenate([q, q * [-1, 1]]))
    round_ = lambda q: np.linalg.norm(np.diff(np.vstack([q, q[:1]]), axis=0), axis=1).sum()
    bust = max(round_(torso(z)) for z in np.linspace(hem_z, under[2], 14))
    raglan, side, arm = round(0.205 / step), round((under[2] - hem_z) / step), round((np.linalg.norm(elbow - shoulder) + cut["cuff"] * np.linalg.norm(wrist - elbow) - 0.02) / step)
    mb, ms = round(bust / 4 / step), round(0.150 / step)
    grids = {}
    # The neck's opening, low in front.
    def neck_point(angle):
        z = neck[2] + np.interp(abs(angle), [0, 40, 90, 180], [-0.030, -0.014, 0.014, 0.020])
        a = np.radians(angle)
        d = np.array([np.sin(a), -np.cos(a), 0])
        hit = tree.ray_cast(Vector((0, neck[1] - 0.004, z)), Vector(d))
        r = min(hit[3], 0.085) if hit[0] else 0.06
        return np.array([0, neck[1] - 0.004, z]) + d * (r + cut["off"])
    for name, seam, sign in (("front", 52, -1), ("back", 122, 1)):
        u = np.linspace(0, 1, mb + 1)
        g = np.zeros((raglan + side + 1, mb + 1, 3))
        first = np.array([neck_point(seam * t if name == "front" else 180 - (180 - seam) * t) for t in u])
        loop, _ = F.around(torso(under[2]), (0, -1), 720)
        part = lambda q, t: q[np.round((t * 0.25 if name == "front" else 0.5 - t * 0.25) * 720).astype(int) % 720]
        line = np.column_stack([part(loop, u), np.full(mb + 1, under[2])])
        line += (under - line[-1]) * (u ** 6)[:, None]
        for r in range(raglan + 1):
            t = r / raglan
            g[r] = first * (1 - t) + line * t
            g[r, :, 1] += sign * 0.03 * np.sin(np.pi * t)
        for r in range(1, side + 1):
            z = under[2] + (hem_z - under[2]) * r / side
            loop, _ = F.around(torso(z), (0, -1), 720)
            q = part(loop, u)
            q = q + 0.012 * q / np.linalg.norm(q, axis=1, keepdims=True)
            g[raglan + r] = np.column_stack([q, np.full(mb + 1, z)])
        g[:, 0, 0] = 0
        grids["left", name] = g
    axis1, axis2 = F_unit(elbow - shoulder), F_unit(wrist - elbow)
    for name, seam, sign in (("sleeve front", 52, -1), ("sleeve back", 122, 1)):
        u = np.linspace(0, 1, ms + 1)
        g = np.zeros((raglan + arm + 1, ms + 1, 3))
        g[0] = [neck_point(seam + (90 - seam) * t) for t in u]
        length = np.linalg.norm(elbow - shoulder)
        body = grids["left", "front" if sign < 0 else "back"]
        for r in range(1, raglan + arm + 1):
            if r <= raglan:
                t = r / raglan
                centre = shoulder + axis1 * 0.02
                radius, axis = 0.066, axis1
            else:
                s = 0.02 + (r - raglan) * step
                mix = np.clip((s - length + 0.03) / 0.06, 0, 1)
                centre = shoulder + axis1 * s if s < length else elbow + axis2 * (s - length)
                axis = F_unit(axis1 * (1 - mix) + axis2 * mix)
                radius, t = 0.056 - 0.02 * min(1, s / 0.45), 1
            top = F_unit(np.array([0, 0, 1.0]) - axis * axis[2])
            if top[0] < 0:
                top = -top
            across = np.cross(axis, top)
            across *= np.sign(across[1]) * sign
            a = np.pi * u  # 0 under the arm, pi on top
            circle = centre + radius * (-np.cos(a)[:, None] * top + np.sin(a)[:, None] * across)
            if r <= raglan:
                edge = body[r, -1]
                q = g[0] * (1 - t) + circle * t
                q = q + (edge - q[0]) * ((1 - u) ** 2)[:, None]
                q[:, 2] += 0.035 * np.sin(np.pi * t) * u
                g[r] = q
            else:
                g[r] = circle
        g[raglan, 0] = under
        grids["left", name] = g
    for (side_, name), g in list(grids.items()):
        grids["right", name] = g * [-1, 1, 1]
    return grids, raglan


def F_unit(v):
    return v / np.linalg.norm(v)


def join(grids, raglan):
    ids, count = {}, 0
    for k, g in grids.items():
        n = g.shape[0] * g.shape[1]
        ids[k] = np.arange(count, count + n).reshape(g.shape[:2])
        count += n
    parent = np.arange(count)
    def find(i):
        while parent[i] != i:
            i = parent[i]
        return i
    def sew(a, b):
        for i, j in zip(a, b):
            i, j = find(i), find(j)
            parent[max(i, j)] = min(i, j)
    for s in ("left", "right"):
        f, b, sf, sb = (ids[s, n] for n in ("front", "back", "sleeve front", "sleeve back"))
        sew(f[raglan:, -1], b[raglan:, -1])
        sew(f[:raglan + 1, -1], sf[:raglan + 1, 0])
        sew(b[:raglan + 1, -1], sb[:raglan + 1, 0])
        sew(sf[raglan:, 0], sb[raglan:, 0])
        sew(sf[:, -1], sb[:, -1])
    for n in ("front", "back"):
        sew(ids["left", n][:, 0], ids["right", n][:, 0])
    root = np.array([find(i) for i in range(count)])
    names, root = np.unique(root, return_inverse=True)
    return {k: root[v] for k, v in ids.items()}, len(names)


def stretch(fig, x, ids, held, off, rounds=150):
    """A skin under tension that can't go into the body."""
    keep = fig.part("Hand", "Head") < 0.6
    contact = C.body_contact(fig, fig.rest, fig.rest, keep)
    a, b = S.neighbours(ids)
    many = (np.bincount(a, minlength=len(x)) + np.bincount(b, minlength=len(x)))[:, None]
    for k in range(rounds):
        for _ in range(3):
            total = np.zeros_like(x)
            np.add.at(total, a, x[b])
            np.add.at(total, b, x[a])
            move = 0.8 * (total / many - x)
            move[held] = 0
            x = x + move
        place, normal, _ = contact(x)
        deep = off - ((x - place) * normal).sum(1)
        out = deep > 0
        x[out] += deep[out][:, None] * normal[out]
    return x


def flat_of(g, sleeve):
    """A panel laid flat: along each row the true width, down the rows the mean length."""
    across = np.linalg.norm(np.diff(g, axis=1), axis=2)
    x = np.concatenate([np.zeros((len(g), 1)), np.cumsum(across, 1)], 1)
    if sleeve:
        x = x - x[:, -1:]  # straight along the top of the arm
    down = np.linalg.norm(np.diff(g, axis=0), axis=2).mean(1)
    y = np.concatenate([[0], np.cumsum(down)])
    return np.stack([x, np.repeat(y[:, None], g.shape[1], 1)], -1)


def folds(flat, raglan, key, cut):
    """Where a snug shirt gathers. Directions in degrees on the flat panel: 0 to the surfer's left, 90 down.
    Front and back are one piece across the middle, so a fold runs on over the centre."""
    side, name = key
    sleeve = name.startswith("sleeve")
    rng = np.random.default_rng(cut["seed"] + sum(map(ord, name)) + (5 if sleeve and side == "right" else 0))
    h = np.zeros(flat.shape[:2])
    y0, y1 = flat[raglan, 0, 1], flat[-1, 0, 1]
    here = flat * ([-1, 1] if side == "right" and not sleeve else [1, 1])
    def add(row_y, edge, angle, length, bend, width, tall, mirror=1):
        row = int(np.argmin(abs(flat[:, 0, 1] - row_y)))
        start = flat[row, edge] * [mirror, 1]
        h[...] += S.fold(here, start, angle + rng.normal(0, 3.5), length * rng.uniform(0.85, 1.15), bend, width, tall * rng.uniform(0.8, 1.2))
    if not sleeve:
        # From both armpits over the chest.
        for angle, length, tall in ((196, 0.075, 0.0030), (222, 0.085, 0.0036), (160, 0.095, 0.0036), (128, 0.10, 0.0032)):
            add(y0 + 0.004, -1, angle, length, 0.6, 0.0070, tall)
            add(y0 + 0.004, -1, 180 - angle, length, -0.6, 0.0070, tall, -1)
        # The waist: the shirt sinks and turns a little, so the folds cross the belly on a slant.
        front = name == "front"
        for share, length, tall in ((0.40, 0.13, 0.0040), (0.53, 0.21, 0.0062), (0.68, 0.17, 0.0068), (0.83, 0.22, 0.0060)):
            add(y0 + (y1 - y0) * share, -1, 180 - 17, length, 0.9, 0.0100, tall)
        for share, length, tall in ((0.46, 0.15, 0.0048), (0.62, 0.23, 0.0066), (0.76, 0.14, 0.0060), (0.91, 0.20, 0.0056)):
            add(y0 + (y1 - y0) * share, -1, -20, length, 0.8, 0.0100, tall, -1)
        # A few start free between them.
        for share, at, angle, length, tall in ((0.36, 0.45, 172, 0.10, 0.0026), (0.72, 0.30, -24, 0.12, 0.0036)):
            add(y0 + (y1 - y0) * share, int(at * flat.shape[1]), angle, length, 0.6, 0.0085, tall)
    else:
        length = y1 - y0
        # Under the arm, inside the elbow, above the cuff: short folds round the arm.
        spots = [(0.05, 20, 0.0030), (0.10, 16, 0.0034), (0.16, 12, 0.0030)]
        spots += [(s, a, t) for s, a, t in ((0.41, 22, 0.0034), (0.46, 14, 0.0044), (0.505, 5, 0.0050), (0.55, -6, 0.0048), (0.60, -15, 0.0040), (0.66, -22, 0.0030))]
        spots += [(0.77, 8, 0.0026), (0.83, -8, 0.0030), (0.885, 6, 0.0032), (0.93, -4, 0.0028)]
        for share, angle, tall in spots:
            add(y0 + length * share, 0, angle * (1 if name.endswith("front") else 0.6), rng.uniform(0.085, 0.13), rng.uniform(-0.8, 0.8), 0.0062, tall)
    return h * cut["folds"]


def drape(fig, cut):
    grids, raglan = lay_out(fig, cut)
    ids, count = join(grids, raglan)
    x = np.zeros((count, 3))
    for k, g in grids.items():
        x[ids[k]] = g
    neck = np.unique(np.concatenate([ids[k][0] for k in ids]))
    hems = np.unique(np.concatenate([ids[k][-1] for k in ids]))
    x = stretch(fig, x, ids, np.concatenate([neck, hems]), cut["off"])
    height, ease, many = np.zeros(count), np.zeros(count), np.zeros(count)
    flats = {}
    for k, i in ids.items():
        flats[k] = flat_of(x[i], k[1].startswith("sleeve"))
        y = flats[k][..., 1]
        y0, y1 = y[raglan, 0], y[-1, 0]
        t = (y - y0) / (y1 - y0)
        edge = np.clip((y1 - 0.024 - y) / 0.03, 0, 1) * np.clip((y - 0.02) / 0.03, 0, 1)
        loose = 0.35 * np.clip(t * 4, 0, 1) if k[1].startswith("sleeve") else np.exp(-((t - 0.62) / 0.30) ** 2)
        np.add.at(ease, i, cut["ease"] * loose * edge)
        np.add.at(height, i, folds(flats[k], raglan, k, cut) * edge)
        np.add.at(many, i, 1)
    x = S.evened(x, ids, np.concatenate([neck, hems]), 12)
    x += S.out_of(x, ids) * ((ease + height) / many)[:, None]
    x = S.evened(x, ids, np.concatenate([neck, hems]), 3)
    contact = C.body_contact(fig, fig.rest, fig.rest, fig.part("Hand", "Head") < 0.6)
    # The hem goes over the band of the shorts.
    least, low = np.full(count, 0.0030), np.zeros(count, bool)
    for k, i in ids.items():
        if not k[1].startswith("sleeve"):
            y = flats[k][..., 1]
            least[i] = 0.0030 + cut["over"] * np.clip((y - y[-1, 0] + 0.085) / 0.03, 0, 1)
            low[i] = y > y[-1, 0] - 0.085
    # Down there it is held off the string's line round the hips, not off the skin: so the hem spans the hollow of the back.
    hips = S.measure(fig, S.WOMAN)
    hips["top"] += 0.07
    outline = S.Outline(hips)
    for _ in range(3):
        place, normal, _ = contact(x)
        deep = least - ((x - place) * normal).sum(1)
        deep[low] = 0
        for i in np.flatnonzero(low):
            c, d, here, line = outline.away(x[i])
            x[i, :2] = c + d * max(here, line + least[i])
        x[deep > 0] += deep[deep > 0][:, None] * normal[deep > 0]
        x = S.evened(x, ids, np.concatenate([neck, hems]), 4)
    # Cuffs and collar lie on the skin all round, whatever its shape there, and go where it goes.
    close = np.zeros(count)
    for k, i in ids.items():
        y = flats[k][..., 1]
        close[i] = np.maximum(close[i], np.clip(1 - (y - y[:1] - cut["collar"]) / 0.020, 0, 1))
        if k[1].startswith("sleeve"):
            close[i] = np.maximum(close[i], np.clip(1 - (y[-1:] - y - cut["cuff_band"]) / 0.030, 0, 1))
    close = close ** 2 * (3 - 2 * close)
    for _ in range(3):
        place, normal, _ = contact(x)
        x += ((0.0028 - ((x - place) * normal).sum(1)) * close)[:, None] * normal
    keep = fig.part("Hand", "Head") < 0.6
    weights = S.follow(fig, fig.rest, x, keep, ids, 10)
    weights += close[:, None] * (S.follow(fig, fig.rest, x, keep, ids, 1) - weights)
    return dict(x=x, ids=ids, flats=flats, raglan=raglan, weights=weights)


def fine_folds(f, key, raglan, cut):
    """The small sharp folds where the shirt bends: inside the elbow, under the arm, across the waist. On the fine panel,
    because they are narrower than the cloth's own grid."""
    side, name = key
    sleeve = name.startswith("sleeve")
    rng = np.random.default_rng(cut["seed"] * 3 + sum(map(ord, name)) + (7 if side == "right" else 0))
    y0, y1 = f[raglan * W.Garment.FINE, 0, 1], f[-1, 0, 1]
    here = f * ([-1, 1] if side == "right" and not sleeve else [1, 1])
    h = np.zeros(f.shape[:2])
    def add(share, edge, angle, length, width, tall, mirror=1):
        row = int(np.argmin(abs(f[:, 0, 1] - (y0 + (y1 - y0) * share))))
        h[...] += S.fold(here, f[row, edge] * [mirror, 1], angle + rng.normal(0, 4), length * rng.uniform(0.75, 1.2), rng.uniform(-1.5, 1.5), width, tall * rng.uniform(0.75, 1.25), 0.06)
    if sleeve:
        inside = 1.0 if name.endswith("front") else 0.6
        for share in np.linspace(0.39, 0.63, 11):
            near = np.exp(-((share - 0.51) / 0.075) ** 2)
            add(share, 0, (0.51 - share) * 230 * inside, (0.055 + 0.050 * near) * inside, 0.0036, 0.0012 + 0.0024 * near)
        for share in np.linspace(0.015, 0.17, 6):
            add(share, 0, 30 - 150 * share, 0.075 * inside, 0.0040, 0.0026 - 0.006 * share)
    else:
        for angle in (118, 140, 163, 186, 208, 230):
            add(0.01, -1, angle, 0.075, 0.0042, 0.0024)
        for k, share in enumerate(np.linspace(0.34, 0.90, 12)):
            near = np.exp(-((share - 0.62) / 0.20) ** 2)
            add(share, -1, 180 + (-14 if k % 3 else 12), 0.09 + 0.09 * near, 0.0045, 0.0010 + 0.0018 * near)
    # Neither the collar's nor the cuff's double cloth folds.
    y, band = f[..., 1], cut["cuff_band"] if sleeve else cut["hem_band"]
    return h * cut["folds"] * np.clip((y - cut["collar"] - 0.004) / 0.01, 0, 1) * np.clip((y[-1:] - y - band - 0.002) / 0.01, 0, 1)


def relief(cut, key, raglan):
    side, name = key
    sleeve = name.startswith("sleeve")
    seed = cut["seed"] * 5 + 3 * (side == "right") + len(name)
    FINE = W.Garment.FINE

    def heights(f):
        x, y = f[..., 0], f[..., 1]
        end = y[-1, 0] - y
        seam = x - f[:, :1, 0] if sleeve else f[:, -1:, 0] - x
        cut_ = y[raglan * FINE, 0]
        h = 0.0011 * W.ridge(cut["collar"] - y, 1.0) + 0.0008 * W.groove(y - cut["collar"] - 0.0008, 0.0013) + 0.0003 * W.groove(y - 0.004)
        band = cut["cuff_band"] if sleeve else cut["hem_band"]
        h += (0.0014 if sleeve else 0.0009) * W.ridge(band - end, 1.0) + 0.0007 * W.groove(end - band - 0.0006, 0.0013) + 0.0003 * W.groove(end - 0.004)
        # Flat seams: a strip with a row of stitches on both sides.
        h += 0.0010 * W.groove(seam, 0.0012) + 0.0008 * W.ridge(seam - 0.0015, 0.0042, 0.0009) + 0.0004 * W.groove(seam - 0.0066)
        near = np.exp(-abs(seam) / 0.012)
        h += 0.00035 * near * W.noise(x.shape, 1.5 * FINE, seed, 6)
        h += 0.0004 * W.noise(x.shape, 1.6 * FINE, seed + 1, 1.0) * np.exp(-np.maximum(0, end - band) / 0.010) * (end > band)
        h += 0.0002 * W.noise(x.shape, 7 * FINE, seed + 2, 1.0)
        return h
    return heights


def dye(cut, key, raglan):
    """Shade, second colour (the sleeves), trim (collar and cuffs) on the fine flat panel."""
    sleeve = key[1].startswith("sleeve")

    def colours(f):
        x, y = f[..., 0], f[..., 1]
        end = y[-1, 0] - y
        seam = x - f[:, :1, 0] if sleeve else f[:, -1:, 0] - x
        band = cut["cuff_band"] if sleeve else cut["hem_band"]
        line = lambda d, half=0.0008: np.exp(-(d / half) ** 2)
        shade = 0.5 + 0.16 * (line(seam - 0.0011) + line(seam - 0.0066) + line(end - band + 0.004) + line(y - cut["collar"] + 0.004))
        trim = np.maximum(W.ridge(cut["collar"] - y + 0.0, 1.0, 0.0008), W.ridge(band - end, 1.0, 0.0008) if sleeve else 0)
        return np.stack([shade, (1.0 if sleeve else 0.0) * (1 - trim), trim], -1)
    return colours


# The jacket on the rash guard's own cloth: half the zip's white, where its tape's seams run, how broad the side panel is.
# Metres on the flat panel.
JACKET = dict(zip=0.0031, tape=0.0125, panel=dict(front=0.084, back=0.066))
NAVY, WHITE = (0.011, 0.018, 0.050), (0.78, 0.78, 0.76)


def jacket_lines(cut, key, raglan):
    """For a point of the fine flat panel: distance to the zip (front), how far inside the side panel it lies, to the seam, to the collar's
    edge and to the hem; the last says how much of the slider lies there."""
    name = key[1]
    sleeve = name.startswith("sleeve")

    def lines(f):
        x, y = f[..., 0], f[..., 1]
        end = y[-1, 0] - y
        seam = x - f[:, :1, 0] if sleeve else f[:, -1:, 0] - x
        far = np.full(x.shape, 1.0)
        if sleeve:
            return dict(zip=far, panel=-far, seam=seam, y=y, end=end, slider=0 * far, tab=0 * far)
        # The panel comes up from the hem to the sleeve's seam, curving toward the arm there, and is a little narrower at the waist.
        arm = raglan * W.Garment.FINE
        pit, side = y[arm, 0], x[arm, -1]
        t = np.clip((y - pit) / (y[-1, 0] - pit), 0, 1)
        broad = JACKET["panel"][name] * (1 - 0.16 * np.sin(np.pi * np.clip(t * 1.3, 0, 1)) ** 2) - 4 * np.maximum(0, pit + 0.02 - y) ** 2
        inside = broad - np.where(y < pit, np.maximum(side - x, seam), seam)
        zip_ = x if name == "front" else far
        slider = W.ridge(0.0058 - zip_, 1.0, 0.0008) * W.ridge(y - 0.020, 0.013, 0.0010)
        tab = W.ridge(0.0042 - zip_, 1.0, 0.0008) * W.ridge(y - 0.034, 0.026, 0.0010)
        return dict(zip=zip_, panel=inside, seam=seam, y=y, end=end, slider=slider, tab=tab)
    return lines


def jacket_relief(cut, key, raglan):
    """The rash guard's folds, less of them beside the zip, and the jacket's own seams."""
    sleeve = key[1].startswith("sleeve")
    seed = cut["seed"] * 5 + 3 * (key[0] == "right") + len(key[1]) + 40
    lines, FINE = jacket_lines(cut, key, raglan), W.Garment.FINE

    def heights(f):
        d = lines(f)
        x, y, end, seam, zip_ = f[..., 0], d["y"], d["end"], d["seam"], d["zip"]
        stiff = np.exp(-(np.maximum(0, zip_ - 0.006) / 0.026) ** 2)
        h = 1.25 * fine_folds(f, key, raglan, cut) * (1 - 0.85 * stiff)
        band = cut["cuff_band"] if sleeve else cut["hem_band"]
        # Collar, cuffs and hem: double cloth with two rows of stitches.
        h += 0.0013 * W.ridge(cut["collar"] - y, 1.0) + 0.0009 * W.groove(y - cut["collar"] - 0.0008, 0.0013)
        h += 0.0004 * (W.groove(y - 0.004) + W.groove(y - cut["collar"] + 0.0040))
        h += (0.0014 if sleeve else 0.0012) * W.ridge(band - end, 1.0) + 0.0009 * W.groove(end - band - 0.0006, 0.0013)
        h += 0.0004 * (W.groove(end - 0.004) + W.groove(end - band + 0.0040))
        h += 0.0010 * W.groove(seam, 0.0012) + 0.0008 * W.ridge(seam - 0.0015, 0.0042, 0.0009) + 0.0004 * W.groove(seam - 0.0066)
        h += 0.00035 * np.exp(-abs(seam) / 0.012) * W.noise(x.shape, 1.5 * FINE, seed, 6)
        # The side panel is let in: a groove with a stitched strip on the body's side.
        p = d["panel"]
        h += 0.0010 * W.groove(p, 0.0013) + 0.0008 * W.ridge(-p - 0.0012, 0.0050, 0.0009) + 0.0004 * W.groove(-p - 0.0070)
        h += 0.0003 * np.exp(-abs(p) / 0.010) * W.noise(x.shape, 1.5 * FINE, seed + 3, 5)
        # The zip lies between two turned-in edges; two rows of stitches hold its tape. The strip bears its own slow waves down the front.
        tape = JACKET["tape"]
        h += 0.0012 * W.ridge(JACKET["zip"] - zip_, 1.0, 0.0010) - 0.0011 * np.exp(-((zip_ - JACKET["zip"] - 0.0013) / 0.0012) ** 2)
        h += 0.0010 * W.ridge(zip_ - JACKET["zip"] - 0.0022, tape - JACKET["zip"] - 0.0022, 0.0012) + 0.0005 * W.groove(zip_ - tape + 0.0025)
        h += 0.0011 * np.exp(-(zip_ / 0.022) ** 2) * np.sin(2 * np.pi * y / 0.058 + 1.4 * np.sin(y / 0.045)) * np.clip((y - 0.05) / 0.04, 0, 1)
        h += 0.0022 * d["slider"] + 0.0012 * d["tab"]
        h += 0.0002 * W.noise(x.shape, 7 * FINE, seed + 2, 1.0)
        return h
    return heights


def jacket_dye(cut, key, raglan):
    """Shade, share of white (the zip), share of the jacket's own colour: all but the side panels, which take the player's."""
    sleeve = key[1].startswith("sleeve")
    lines = jacket_lines(cut, key, raglan)

    def colours(f):
        d = lines(f)
        line = lambda s, half=0.0008: np.exp(-(s / half) ** 2)
        band = cut["cuff_band"] if sleeve else cut["hem_band"]
        y, end, seam, p, zip_ = d["y"], d["end"], d["seam"], d["panel"], d["zip"]
        teeth = W.ridge(JACKET["zip"] - zip_, 1.0, 0.0010)
        white = np.maximum(np.maximum(teeth, d["slider"]), d["tab"])
        shade = 0.5 + 0.20 * (line(seam - 0.0066) + line(p + 0.0070) + line(y - cut["collar"] + 0.0040) + line(end - band + 0.0040) + line(zip_ - JACKET["tape"] + 0.0025))
        shade = shade - 0.10 * np.maximum(W.ridge(cut["collar"] - y, 1.0, 0.0008), W.ridge(band - end, 1.0, 0.0008)) * (1 - white)
        # Teeth, one every 5 mm: the picture holds no finer ones. The slider and its tab are greyer, with a dark line round them.
        metal = np.maximum(d["slider"], d["tab"])
        shade = shade - teeth * (1 - metal) * (0.09 + 0.09 * np.cos(2 * np.pi * y / 0.005))
        shade = shade - 0.15 * metal - 0.26 * np.maximum(line(d["slider"] - 0.4, 0.25), line(d["tab"] - 0.4, 0.25) * (1 - d["slider"])) * (metal > 0.02)
        # The panel darkens into its seam before the player's colour ends: half of each, as mip levels mix them, would be a light line.
        edge = np.minimum(p, end - band)
        shade = shade - 0.45 * line(edge - 0.0014, 0.0019)
        inside = W.ridge(edge + 0.0004, 1.0, 0.0008)
        return np.stack([shade, white, 1 - inside * (1 - white)], -1)
    return colours


def tailor(fig, cut, out, folder, name="man"):
    g = W.Garment("Shirt")
    for k, i in out["ids"].items():
        flat = out["flats"][k] * ([-1, 1] if k[0] == "right" else [1, 1])
        plan = relief(cut, k, out["raglan"])
        g.add(" ".join(k), i, out["x"][i], flat, out["weights"][i], (k[0] == "right") != k[1].endswith("back"),
              lambda f, plan=plan, s=k[0]: plan(f * [-1, 1] if s == "right" else f),
              lambda f, k=k: fine_folds(f * [-1, 1] if k[0] == "right" else f, k, out["raglan"], cut),
              lambda f, k=k: dye(cut, k, out["raglan"])(f * [-1, 1] if k[0] == "right" else f))
    g.layout()
    g.build(2, 3, [("bottom", 0.0022, 2, 0.004, "sleeve"), ("top", 0.0020, 2, 0.010, "")] + [("bottom", 0.0022, 2, 0.0, part) for part in ("left front", "left back", "right front", "right back")])
    image, tint = g.maps(f"{folder}/{name}-shirt-normal.png", (0.72, 0.36, (0.045, 0.052, 0.062)))
    o = W.skinned("Shirt", fig.rig, fig.bones, g.x, g.q, g.w, g.uv, g.n, image, colour=tint)
    far = W.distant(o, fig.rig, 2000)
    W.cling(o, fig)
    W.cling(far, fig)
    print("shirt triangles", 2 * len(g.q))
    # The zip jacket is this same cloth with pictures of its own (`<name>-jacket.glb`); the game loads them when it is worn.
    for k in out["ids"]:
        turned = lambda f, s=k[0]: f * [-1, 1] if s == "right" else f
        g.again(" ".join(k), lambda f, k=k, t=turned: jacket_relief(cut, k, out["raglan"])(t(f)), lambda f, k=k, t=turned: jacket_dye(cut, k, out["raglan"])(t(f)))
    W.pictures_only(f"{folder}/{name}-jacket.glb", "People.Shirt", *g.maps(f"{folder}/{name}-jacket-normal.png", (0.72, 0.36, NAVY, WHITE)))
    return g, [o, far]
