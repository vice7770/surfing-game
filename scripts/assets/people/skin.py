"""Paints the new surfers' skin by rule, on the body's own texture layout: no photograph, no other person's picture.

python skin.py <fitted folder> <layout folder> <share folder> <out folder> man woman surfer1    (numpy is all it needs)

Each point of the picture knows its place on the fine sculpt, which way it faces and which bones carry it. Skin is a pale base with
two layers: brown from the sun (`sun`) and blood (`blood`). Face places are in millimetres from the middle of the eyes.
"""
import json
import os
import struct
import sys
import zlib

import numpy as np

from faces import along, noise, smooth
from people import everyone

SIZE = 2048
PEOPLE = {
    "man": {
        "file": "surfer5", "base": (196, 148, 120), "sun": 0.62, "hair": (80, 53, 35), "brow": 0.92, "freckles": 0.35,
        "lips": {"top": ([0, 8, 20, 30, 34], [-67.6, -66.6, -66.8, -68.8, -71]), "bottom": ([0, 10, 20, 28, 34], [-83.5, -83.3, -81.5, -77.5, -72]), "line": ([0, 20, 33], [-74, -73, -71.3]), "red": 0.80, "tint": (156, 88, 72)},
        "lid": [[52, -2], [47, 1.8], [41, 3.6], [34, 3.7], [28, 1.6], [21, -4]], "under": [[46, -3.8], [38, -5.8], [30, -5.2], [23, -4.2]], "lash": 0.88, "crease": 2.8,
        "toes": [(-24, -11, 9.4, 8.5), (0, -14.7, 5.3, 4.2), (17, -10.5, 4.8, 3.6), (30.5, 0, 4.2, 3.2), (43, 11, 3.4, 2.7)],
        "nails": {"Index": (-47, -21.4, 6.5), "Middle": (-9, -39.7, 7.2), "Ring": (27, -37, 7.2), "Pinky": (54.7, -7, 5.6), "Thumb": (-74, 71, 7.6)},
        "chest": (0.108, 1.262), "nostril": (10.5, -39), "ear": (66, 76), "marks": ([-0.036, -0.052], [0.055, -0.018]),
    },
    "woman": {
        "file": "surfer2", "base": (206, 158, 130), "sun": 0.5, "hair": (98, 70, 49), "brow": 0.90, "freckles": 0.8,
        "lips": {"top": ([0, 4, 8, 16, 24, 28.5], [-59.6, -58.2, -58.2, -61, -64.2, -66.6]), "bottom": ([0, 10, 18, 24, 28.5], [-79, -78.5, -76, -72, -67]), "line": ([0, 20, 28.5], [-68, -67.5, -66.3]), "red": 0.78, "tint": (172, 96, 86)},
        "lid": [[50, -1], [45, 2.6], [37, 4.2], [29, 3.2], [23, 0], [19, -2]], "under": [[46, -3.2], [37, -4.7], [28, -4.2], [21, -2.4]], "lash": 0.9, "crease": 5.8,
        "toes": [(-26.7, -7.5, 8.3, 7.5), (-1.7, -12.5, 4.8, 3.9), (11.7, -6, 4.2, 3.7), (24.4, 2.8, 4.1, 3.4), (35.8, 9, 3.1, 2.7)],
        "nails": {"Index": (-44, -20, 5.4), "Middle": (-7.5, -38, 6), "Ring": (21.5, -34, 6), "Pinky": (46, -8, 4.8), "Thumb": (-73, 55, 6.4)},
        "chest": None, "nostril": (8.5, -34), "ear": (63, 73), "marks": ([0.031, -0.049],),
    },
    # The others: what is their own. Where lips, lids, nails and nostrils lie is taken over from the one they are `like`, point by point of
    # the shared mesh (`own_places`). `masks`: hair on the skin has a mask of its own (the picture's fourth channel), not its darkness.
    "surfer1": {
        "file": "surfer1", "hole": [0.010, 0.0045, 0.0035], "base": (143, 90, 64), "sun": 0.42, "blood": 0.85, "hair": (30, 21, 17), "brow": 0.90, "freckles": 1.9, "nostrils": 1.25,
        # Many small, soft freckles: their spacing, m, a seed, and how strong.
        "spots": ((0.0036, 3, 0.62), (0.0044, 8, 0.58), (0.0058, 15, 0.45)), "masks": True, "lash": 0.9,
        # Tied up, her hair stands off the head over the ear: the lower edge of the scalp there, back and up in metres.
        "scalp": ([-0.071, -0.060, -0.045, -0.028, -0.018, -0.010, 0.0, 0.010, 0.040], [1.554, 1.560, 1.562, 1.558, 1.542, 1.522, 1.502, 1.492, 1.500]),
        "tint": (138, 76, 68), "red": 0.72, "corner": (150, 88, 78), "palm": (186, 134, 108), "nail": (188, 134, 114), "marks": (), "body": [[0.075, 0.11, 1.20], [-0.05, -0.1, 1.14], [0.20, 0.0, 1.16]],
    },
    "surfer3": {
        "file": "surfer3", "hole": [0.008, 0.0040, 0.0032], "nostrils": 1.4, "base": (89, 60, 40), "sun": 0.42, "blood": 0.50, "hair": (24, 18, 15), "brow": 0.92, "freckles": 0.05, "masks": True, "lash": 0.88,
        "tint": (92, 58, 52), "red": 0.62, "corner": (112, 66, 60), "palm": (172, 122, 98), "nail": (176, 126, 106), "stubble": (22, 17, 14), "grown": 0.5, "marks": ([0.041, -0.050],), "body": [[-0.08, 0.12, 1.27], [0.05, -0.1, 1.13], [0.13, 0.05, 1.33]],
    },
    "surfer4": {
        "file": "surfer4", "hole": [0.012, 0.0050, 0.0040], "nostrils": 1.25, "base": (196, 154, 128), "sun": 0.36, "blood": 0.85, "hair": (26, 21, 20), "brow": 0.90, "freckles": 0.10, "masks": True, "lash": 0.80,
        "tint": (172, 96, 88), "red": 0.74, "nail": (208, 160, 138), "stubble": (62, 50, 44), "rim": 0.28, "marks": ([0.026, -0.060], [-0.048, -0.030]), "body": [[0.09, 0.12, 1.29], [-0.07, 0.11, 1.15], [0.06, -0.1, 1.22], [-0.2, 0.0, 1.15]],
    },
}


# Skin from so far in under the shorts (metres from the nearest hem or band) has the colour of the shorts' dark inside, linear.
SHADED, INSIDE = (0.055, 0.075), (0.012, 0.013, 0.015)


def linear(c):
    c = np.asarray(c, float) / 255
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def png(path, a):
    h, w = a.shape[:2]
    kind = 6 if a.shape[2] == 4 else 2
    raw = b"".join(b"\0" + a[i].tobytes() for i in range(h))

    def chunk(t, d):
        return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d))
    with open(path, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, kind, 0, 0, 0)) + chunk(b"sRGB", b"\0") + chunk(b"IDAT", zlib.compress(raw, 6)) + chunk(b"IEND", b""))


def glb_points(path, skip=("Cord",)):
    """The places of a (not packed) GLB's meshes, in Blender's axes."""
    with open(path, "rb") as f:
        b = f.read()
    n = struct.unpack("<I", b[12:16])[0]
    j, data = json.loads(b[20:20 + n]), b[28 + n:]
    out = []
    for node in j["nodes"]:
        if "mesh" not in node or any(s in node["name"] for s in skip):
            continue
        for p in j["meshes"][node["mesh"]]["primitives"]:
            a = j["accessors"][p["attributes"]["POSITION"]]
            v = j["bufferViews"][a["bufferView"]]
            out.append(np.frombuffer(data, "<f4", a["count"] * 3, v.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(-1, 3))
    p = np.concatenate(out).astype(float)
    return np.c_[p[:, 0], -p[:, 2], p[:, 1]]


def bump(p, at, r):
    return np.exp(-(((p - at) / r) ** 2).sum(1))


def hairline(p, n, path):
    """Roots in the skin before the hair begins: how strong at each point, how far behind the line it lies (mm), and their colour.
    A third of it is a soft shade, the rest single strokes that run back into the hair."""
    with open(path) as handle:
        data = json.load(handle)
    line, grow = np.array(data["points"], float), np.array(data["grow"], float)
    strong, behind = np.zeros(len(p)), np.full(len(p), np.nan)
    near = np.where((np.abs(p - (line.min(0) + line.max(0)) / 2) < (line.max(0) - line.min(0)) / 2 + 0.04).all(1))[0]
    lean, off, beside_ = np.zeros((len(near), 3)), np.zeros(len(near)), np.zeros(len(near))
    for a in range(0, len(near), 20000):
        away = p[near[a:a + 20000], None] - line[None]
        far = np.linalg.norm(away, axis=2)
        w = np.exp(-((far - far.min(1, keepdims=True)) / 0.004))
        w /= w.sum(1, keepdims=True)
        lean[a:a + 20000] = w @ grow
        on = (away * grow[None]).sum(2)
        off[a:a + 20000] = np.where(far.min(1) < 0.03, (w * on).sum(1) * 1000, np.nan)
        # How far past one of the line's two ends (inside the line, where the parting turns the hair, it doesn't count).
        beside_[a:a + 20000] = np.linalg.norm(away - on[..., None] * grow[None], axis=2).min(1) * 1000 * (line[far.argmin(1), 2] < line[:, 2].min() + 0.012)
    keep = np.isfinite(off) & (beside_ < 8)  # past the line's two ends nothing is painted
    near, lean, off, beside_ = near[keep], lean[keep], off[keep], beside_[keep]
    q, m = p[near], n[near]
    lean -= m * (lean * m).sum(1)[:, None]
    lean /= np.linalg.norm(lean, axis=1, keepdims=True) + 1e-9
    behind[near] = off
    # Fourteen millimetres over the forehead, six beside the ear.
    crown = line[:, 2].max()
    reach = 6 + 8 * smooth(q[:, 2], crown - 0.085, crown - 0.060)
    fade = 1 - smooth(-off, 0, reach)
    stroke = np.zeros(len(near))
    dice = np.random.default_rng(7)
    front = np.where((off > -reach) & (off < 3))[0]
    if len(front):
        chance = (0.15 + fade[front]) ** 2
        for i in dice.choice(front, min(5200, len(front)), replace=False, p=chance / chance.sum()):
            d = (q[front] - q[i]) * 1000
            some = np.where((np.abs(d) < 9).all(1))[0]
            d, way = d[some], lean[i] + 0.16 * dice.normal(size=3)
            way /= np.linalg.norm(way)
            long, t = dice.uniform(4, 8), d @ way
            side = np.linalg.norm(d - t[:, None] * way, axis=1)
            mark = np.exp(-(side / 0.34) ** 2) * smooth(t, -0.4, 0.8) * (1 - smooth(t, long - 1.5, long))
            at = front[some]
            stroke[at] = np.maximum(stroke[at], mark * dice.uniform(0.6, 1))
    stroke = np.maximum(stroke, smooth(off, -5, 4))  # the strokes close up into hair
    strong[near] = fade * (0.26 + 0.54 * stroke) * (1 - smooth(beside_, 3, 8)) * (1 - smooth(off, 10, 26))
    # Beside red skin the hair's own brown looks olive: with blood under it, it is warmer.
    return strong, behind, linear(data["colour"]) * [1.08, 0.87, 0.78]


def behind_line(p, path):
    """How far behind the hairline each point lies, mm, however far off: hair that hangs before the cheek or the forehead has no roots there."""
    with open(path) as handle:
        data = json.load(handle)
    line, grow = np.array(data["points"], float), np.array(data["grow"], float)
    out = np.zeros(len(p))
    for a in range(0, len(p), 20000):
        away = p[a:a + 20000, None] - line[None]
        far = np.linalg.norm(away, axis=2)
        w = np.exp(-((far - far.min(1, keepdims=True)) / 0.004))
        out[a:a + 20000] = (w * (away * grow[None]).sum(2)).sum(1) / w.sum(1) * 1000
    return out


def under_shorts(co, path):
    """1 where the skin lies so far in under the shorts that nobody may see it (`cover.sink` says how far in each place lies): the liner
    hides it from the leg openings, 4 cm above the hem, and only cloth folded right down to the bone lets it through."""
    out = np.zeros(len(co))
    if not os.path.exists(path):
        return out
    with open(path) as handle:
        rows = np.array(json.load(handle))
    close = np.flatnonzero(((co > rows[:, :3].min(0) - 0.01) & (co < rows[:, :3].max(0) + 0.01)).all(1))
    for part in np.array_split(close, len(close) // 2000 + 1):
        far = np.linalg.norm(co[part][:, None] - rows[None, :, :3], axis=2)
        near = np.argsort(far, 1)[:, :4]
        far = np.take_along_axis(far, near, 1)
        weight = 1 / (far + 1e-4) ** 2
        deep = (rows[near, 3] * weight).sum(1) / weight.sum(1)
        # The cover's places lie up to 3.7 cm apart. Whatever is dark lies 5.5 cm in, so 4.5 cm never reaches past a hem.
        out[part] = np.where(far[:, 0] < 0.045, smooth(deep, SHADED[0], SHADED[1]), 0)
    return out


def normals(co, quads):
    n = np.cross(co[quads[:, 2]] - co[quads[:, 0]], co[quads[:, 3]] - co[quads[:, 1]])
    normal, many = np.zeros_like(co), np.zeros(len(co))
    for k in range(4):
        np.add.at(normal, quads[:, k], n)
        np.add.at(many, quads[:, k], 1)
    return normal / (np.linalg.norm(normal, axis=1, keepdims=True) + 1e-12), many


def own_places(spec, like, theirs, mine):
    """The marks of `like` on this person's own face: each lies on a point of the mesh both share, wherever that is now."""
    was, now = theirs["co3"].astype(float), mine["co3"].astype(float)
    old, new = (((d["eyeL"].min(0) + d["eyeL"].max(0)) / 2) for d in (theirs, mine))
    p = (was - old * [0, 1, 1]) * [1000, -1000, 1000]
    q = (now - new * [0, 1, 1]) * [1000, -1000, 1000]
    front = np.where((p[:, 0] > -1) & (p[:, 1] > -45) & (np.abs(p[:, 2]) < 140))[0]
    front = front[normals(was, theirs["loops3"].reshape(-1, 4).astype(int))[0][front, 1] < -0.15]

    def go(u, z):
        far = np.hypot(p[front, 0] - u, p[front, 2] - z)
        some = np.argsort(far)[:12]
        at = front[some]
        w = np.exp(-far[some] ** 2) * (p[at, 1] > p[at, 1].max() - 4) + 1e-9  # the outer skin, not what lies behind it in the mouth
        return tuple(np.array([u, z]) + (w[:, None] * (q[at] - p[at])[:, [0, 2]]).sum(0) / w.sum())
    lips = like["lips"]
    moved = {k: np.array([go(u, z) for u, z in zip(*lips[k])]).T.tolist() for k in ("top", "bottom", "line")}
    for k in moved:  # the middle stays the middle
        moved[k][0][0] = 0
    out = {**like, "lips": {**lips, **moved, **{k: spec[k] for k in ("red", "tint") if k in spec}}, "lid": [go(*a) for a in like["lid"]], "under": [go(*a) for a in like["under"]], "nostril": go(*like["nostril"])}
    if like["chest"]:
        i = np.where((was[:, 1] < -0.05) & (was[:, 0] > 0))[0]
        i = i[np.argmin(np.linalg.norm(was[i][:, [0, 2]] - np.array(like["chest"]), axis=1))]
        out["chest"] = (now[i, 0], now[i, 2])
    return {**out, **{k: v for k, v in spec.items() if k not in ("red", "tint")}}


def paint(who, sex, spec, d, uv, share, face_spec, shut, nailed=None):
    names = [str(n).replace("mixamorig:", "") for n in d["names"]]
    joints = dict(zip(names, d["heads"].astype(float)))
    co, quads = d["co3"].astype(float), d["loops3"].reshape(-1, 4).astype(int)
    # What every point of the fine sculpt knows.
    normal, many = normals(co, quads)
    coarse = d["loops1"].reshape(-1, 4).astype(int)
    w1 = d["weights1"].astype(np.float32)
    parts = {"head": ("Head",), "neck": ("Neck",), "hand": ("Hand",), "arm": ("Arm",), "fore": ("ForeArm",), "foot": ("Foot", "Toe"), "leg": ("Leg",)}
    fields = {}
    for part, keys in parts.items():
        use = [i for i, m in enumerate(names) if any(k in m for k in keys)]
        if part == "arm":
            use = [i for i in use if "Hand" not in names[i]]
        one = np.repeat(w1[:, use].sum(1)[coarse].mean(1), 16)
        f = np.zeros(len(co))
        for k in range(4):
            np.add.at(f, quads[:, k], one)
        fields[part] = f / np.maximum(many, 1)

    def spread(v, times):
        """The mean over the neighbouring faces, again and again."""
        for _ in range(times):
            m = v[quads].mean(1)
            s = np.zeros_like(v)
            for k in range(4):
                np.add.at(s, quads[:, k], m)
            v = s / (many if v.ndim == 1 else many[:, None])
        return v
    # How hollow it is, in mm: against the near neighbourhood and against a wider one.
    near, wide = spread(co, 3), spread(co, 24)
    fields["hollow"] = ((near - co) * normal).sum(1) * 1000
    fields["deep"] = ((wide - co) * normal).sum(1) * 1000

    fields["open"] = np.ones(len(co))
    fields["open"][shut["index"]] = shut["open"]
    fields["open"] = spread(fields["open"], 3)
    fields["round"] = spread(fields["open"], 9)

    # Nails: the plate of the sculpt, grown from its middle until the groove round it.
    nail = np.zeros(len(co))
    edges = np.concatenate([quads[:, [0, 1]], quads[:, [1, 2]], quads[:, [2, 3]], quads[:, [3, 0]]])

    def plate(seed, reach):
        ball = np.linalg.norm(co - co[seed], axis=1) < reach
        ok = ball & (normal @ normal[seed] > 0.55) & (fields["hollow"] < 0.045)
        e = edges[ok[edges].all(1)]
        inside = np.zeros(len(co), bool)
        inside[np.argsort(np.linalg.norm(co - co[seed], axis=1))[:30]] = True
        while True:
            more = inside.copy()
            more[e[inside[e[:, 0]], 1]] = True
            more[e[inside[e[:, 1]], 0]] = True
            if (more == inside).all():
                break
            inside = more
        return inside
    found = []
    for sign, side in ((1, "Left"), (-1, "Right")):
        w, i, p, m = (joints[side + k] for k in ("Hand", "HandIndex1", "HandPinky1", "HandMiddle1"))
        right = (p - i) / np.linalg.norm(p - i) * (1 if sign > 0 else -1)
        up = w - m
        up = up - right * (up @ right)
        up /= np.linalg.norm(up)
        out = np.cross(right, up)
        back = out if sign > 0 else out
        fields["palm" + side] = -(normal @ back)
        c0 = joints[side + "HandMiddle2"]
        for finger, (x, y, reach) in spec["nails"].items() if nailed is None else ():
            r = (co - c0) * 1000
            far = np.hypot(r @ right - x * sign, r @ up - y) + np.where(normal @ back > 0.1, 0, 1e3) + np.where(np.linalg.norm(co - joints[side + "Hand" + finger + "3"], axis=1) < 0.045, 0, 1e3)
            got = plate(int(np.argmin(far)), reach / 1000 * 1.25)
            nail[got] = 1
            found.append(int(got.sum()))
        t = joints[side + "ToeBase"] + [0, -0.03, 0.02]
        up = np.array([0, 1, 0.35]) / np.hypot(1, 0.35)
        r = (co - t) * 1000
        for x, y, a, b in spec["toes"] if nailed is None else ():
            inside = (((r[:, 0] * sign - x) / a) ** 2 + ((r @ up - y) / b) ** 2 < 1) & (normal @ np.cross([1, 0, 0], up) > 0.3) & (fields["foot"] > 0.5)
            nail[inside] = 1
            found.append(int(inside.sum()))
    print(who, "points in each nail", found)
    if nailed is not None:
        nail = nailed
    if uv is None:
        return nail
    fields["nail"] = spread(nail, 1)

    # Hair over the scalp: its own colour under it, so that no pale skin shows between the locks.
    hair = glb_points(os.path.join(share, "hair", spec["file"] + ".glb"))
    low, cell = hair.min(0) - 0.05, 0.004
    grid = np.zeros(np.ceil((hair.max(0) + 0.05 - low) / cell).astype(int) + 1, np.float32)
    grid[tuple(((hair - low) / cell).astype(int).T)] = 1
    for axis in range(3):
        for _ in range(3):
            grid = np.maximum(grid, 0.8 * np.maximum(np.roll(grid, 1, axis), np.roll(grid, -1, axis)))
    at = ((co - low) / cell).astype(int)
    inside = ((at >= 0) & (at < grid.shape)).all(1)
    f = np.zeros(len(co))
    f[inside] = grid[tuple(at[inside].T)]
    # Behind the hairline it is hair whatever the locks do.
    up, behind = (co[:, 2] - (d["eyeL"][:, 2].min() + d["eyeL"][:, 2].max()) / 2) * 1000, (co[:, 1] - d["eyeL"][:, 1].min()) * 1000
    f = np.maximum(f, smooth(up + 0.35 * behind, 62, 84))
    if who == "woman":  # her loose locks hang before the cheek: no roots there
        f *= smooth(up + 0.9 * behind, 38, 62)
    fields["hair"] = spread(f, 10) * smooth(fields["head"], 0.3, 0.8)

    fields["covered"] = under_shorts(co, os.path.join(share, "clothes", spec["file"] + "-shade.json"))

    # From the sculpt into the picture: every small face is sampled finely enough to touch each point it covers.
    keys = list(fields)
    values = np.c_[co, normal, np.stack([fields[k] for k in keys], 1)].astype(np.float32)
    corner = uv.reshape(-1, 4, 2)
    tex = np.zeros((SIZE * SIZE, values.shape[1]), np.float32)
    full = np.zeros(SIZE * SIZE, bool)
    span = (corner.max(1) - corner.min(1)).max(1) * SIZE
    for low_, high_, steps in ((0, 1.5, 3), (1.5, 3, 5), (3, 6, 9), (6, 1e9, 20)):
        pick = np.where((span > low_) & (span <= high_))[0]
        for a in (np.arange(steps) + 0.5) / steps:
            for b in (np.arange(steps) + 0.5) / steps:
                weight = np.array([(1 - a) * (1 - b), a * (1 - b), a * b, (1 - a) * b], np.float32)
                p = np.einsum("k,nkj->nj", weight, corner[pick]) * SIZE
                i = np.clip((SIZE - p[:, 1]).astype(int), 0, SIZE - 1) * SIZE + np.clip(p[:, 0].astype(int), 0, SIZE - 1)
                tex[i] = np.einsum("k,nkj->nj", weight, values[quads[pick]])
                full[i] = True
    print(who, "picture filled", round(full.mean(), 3))
    v = tex[full].astype(float)
    p, nn = v[:, :3], v[:, 3:6]
    nn /= np.linalg.norm(nn, axis=1, keepdims=True) + 1e-9
    f = dict(zip(keys, v[:, 6:].T))
    mm = p * 1000
    side = np.where(p[:, 0] >= 0, 1.0, -1.0)
    mirror = p * [1, 1, 1]
    mirror[:, 0] = np.abs(mirror[:, 0])
    eye = (d["eyeL"].min(0) + d["eyeL"].max(0)) / 2
    x, z, y = mm[:, 0], mm[:, 2] - eye[2] * 1000, -(mm[:, 1] - eye[1] * 1000)
    u = np.abs(x)
    head = smooth(f["head"], 0.3, 0.8)
    front = head * smooth(y, -45, -20)

    blood = np.zeros(len(p))
    sun = np.full(len(p), 0.0)
    # The sun: from above, on shoulders, face, forearms and shins; hardly inside the arms, on the belly's sides and under the shorts.
    arm = smooth(f["arm"], 0.4, 0.8)
    hand = smooth(f["hand"], 0.4, 0.8)
    foot = smooth(f["foot"], 0.4, 0.8)
    inner = np.clip(-nn[:, 0] * side, 0, 1)
    sun += 0.28 * nn[:, 2] + 0.10 * smooth(f["fore"], 0.3, 0.8) - 0.42 * arm * inner + 0.16 * front
    sun -= 0.22 * smooth(p[:, 2], joints["Hips"][2] - 0.05, joints["Hips"][2] + 0.05) * (1 - smooth(p[:, 2], joints["Spine2"][2] - 0.06, joints["Spine2"][2] + 0.1)) * (1 - arm) * (1 - hand) * np.clip(-nn[:, 1], 0, 1)
    shorts = glb_points(os.path.join(share, "clothes", spec["file"] + "-shorts.glb"))
    band, hem = shorts[:, 2].max(), shorts[:, 2].min()
    wander = 0.008 * noise(p / 0.05)
    trunk = (1 - arm) * (1 - hand)
    under = smooth(p[:, 2] + wander, hem - 0.03, hem + 0.055) * (1 - smooth(p[:, 2] + 0.4 * wander, band - 0.022, band + 0.006)) * trunk
    sun -= 0.62 * under
    sun += 0.20 * smooth(f["leg"], 0.4, 0.8) * (p[:, 2] < joints["LeftLeg"][2]) * (1 - foot) + 0.05 * foot
    sun -= 0.35 * smooth(-nn[:, 2], 0.2, 0.9) * head * smooth(-z, 90, 120)  # under the jaw
    # Palms and soles.
    palm = np.where(side > 0, f["palmLeft"], f["palmRight"])
    palm = hand * smooth(palm + 0.12 * noise(p / 0.006), 0.05, 0.6)
    sole = foot * smooth(-nn[:, 2] + 0.08 * noise(p / 0.01), 0.15, 0.65)
    sun -= 0.48 * palm + 0.48 * sole
    blood += 0.20 * palm + 0.18 * sole
    # Blood near the surface: joints, face, ears, heels, toes, finger ends.
    knee, elbow, heel = joints["LeftLeg"], joints["LeftForeArm"], joints["LeftFoot"]
    blood += 0.50 * bump(mirror, knee + [0, -0.045, 0.012], [0.042, 0.045, 0.05]) + 0.25 * bump(mirror, knee + [0, -0.04, -0.05], [0.035, 0.04, 0.03])
    blood += 0.62 * bump(mirror, elbow + [0, 0.035, 0], [0.036, 0.034, 0.04])
    blood += 0.42 * bump(mirror, heel + [0.01, 0.05, -0.03], [0.05, 0.045, 0.045])
    for finger in ("Thumb", "Index", "Middle", "Ring", "Pinky"):
        for k, strong in ((1, 0.55), (2, 0.45), (3, 0.30)):
            for s in ("Left", "Right"):
                blood += strong * bump(p, joints[f"{s}Hand{finger}{k}"], 0.0085 if k > 1 else 0.012) * (1 - palm)
    toes = foot * smooth(-p[:, 1], -(joints["LeftToeBase"][1] - 0.008), -(joints["LeftToeBase"][1] - 0.045))
    blood += 0.34 * toes
    if spec["chest"]:
        cx, cz = spec["chest"]
        r = np.hypot(mirror[:, 0] - cx, (p[:, 2] - cz) * 1.15) * 1000 + 0.8 * noise(p / 0.005)
        disc = 0.8 * (1 - smooth(r, 5.5, 14.5)) * (p[:, 1] < 0)
        blood += 0.55 * disc
        sun += 0.42 * disc
    cheek = np.exp(-((u - 44) / 17) ** 2 - ((z + 27) / 14) ** 2) * front
    nose = np.exp(-(x / 13) ** 2 - ((z + 34) / 13) ** 2) * front * smooth(y, 0, 14)
    ear = head * smooth(u, *spec["ear"]) * np.exp(-((z + 22) / 34) ** 4) * smooth(-y, 45, 62)
    blood += (0.34 if sex == "man" else 0.52) * cheek + (0.42 if sex == "man" else 0.54) * nose + 0.62 * ear + 0.10 * front
    blood += 0.20 * np.exp(-((z + 100) / 16) ** 2 - (x / 26) ** 2) * front
    # Skin is never even: patches of a hand's width, of a finger's width, and grain.
    patches = 0.55 * noise(p / 0.055) + 0.45 * noise(p / 0.018 + 9)
    fine = noise(p / 0.0042 + 21)
    grain = noise(p / 0.0016 + 40)
    blood += 0.085 * patches + 0.075 * fine + 0.05 * grain
    sun += 0.05 * noise(p / 0.075 + 50) + 0.035 * noise(p / 0.009 + 60) + 0.045 * grain
    # Hollows hold blood and shade; what stands out is a little paler.
    hollow = np.clip(f["hollow"], -0.15, 0.4)
    # The folds of the big joints are deep in the rest pose only: they keep out of it.
    small = np.clip(front + ear + hand + foot, 0.12, 1)
    hollow, deep = hollow * small, np.clip(f["deep"], 0, 2) * small
    blood += 0.9 * np.clip(hollow, 0, None) + 0.05 * deep
    small_nose = 1 - 0.75 * np.exp(-((u - 10) / 14) ** 2 - ((z + 42) / 13) ** 2) * front
    shade = 1 - 0.38 * small_nose * np.clip(hollow, 0, 0.35) - 0.03 * deep

    colour = linear(spec["base"])[None] * np.exp(np.outer((sun + 0.45) * spec["sun"], np.log([0.60, 0.46, 0.31])))
    colour = colour * np.exp(np.outer(np.clip(blood, -0.3, 1.4) * spec.get("blood", 1), [0.02, -0.50, -0.42]))
    if "palm" in spec:  # dark skin has no brown in palms and soles
        bare = np.maximum(palm, sole)[:, None]
        colour = colour + 0.88 * bare * (linear(spec["palm"]) * np.exp(np.outer(blood - 0.2, [0.02, -0.40, -0.34])) - colour)
    # Sun spots: small, few, more on nose, cheeks and shoulders.
    many = "spots" in spec
    for size, seed, much in spec.get("spots", ((0.0034, 3, 0.55), (0.0055, 8, 0.4))):
        q = p / size + seed
        i = np.floor(q)
        jitter = np.stack([np.modf(np.abs(np.sin(i @ k) * 43758.5453))[0] for k in np.array([[12.9, 78.2, 37.7], [39.3, 11.1, 83.1], [73.1, 52.2, 9.1], [27.6, 95.4, 61.3]])], 1)
        r = np.linalg.norm(q - i - 0.3 - 0.4 * jitter[:, :3], axis=1)
        where = np.clip(1.0 * (np.exp(-((u - 26) / 26) ** 2 - ((z + 22) / 14) ** 2) * front) + 0.35 * smooth(nn[:, 2], 0.1, 0.8) * trunk * smooth(p[:, 2], joints["Spine2"][2], joints["Neck"][2]) + 0.22 * smooth(f["fore"], 0.4, 0.9) * (1 - inner) + 0.05, 0, 1)
        where = np.clip(where + 0.7 * nose, 0, 1) if many else where
        spot = (1 - smooth(r, 0.06 if many else 0.10, 0.34 if many else 0.30)) * (jitter[:, 3] < 0.55 * where * spec["freckles"]) * much
        colour *= 1 - spot[:, None] * np.array([0.38, 0.52, 0.62])
    for mark in spec["marks"]:
        r = np.hypot(p[:, 0] - mark[0], p[:, 2] - eye[2] - mark[1]) * 1000 + 0.25 * grain
        colour *= 1 - ((1 - smooth(r, 0.7, 1.3)) * front)[:, None] * np.array([0.55, 0.68, 0.74])
    body_marks = [[0.06, 0.12, 1.24], [-0.09, 0.11, 1.31], [-0.045, -0.1, 1.17], [0.11, -0.1, 1.30], [0.22, 0.0, 1.2], [-0.13, -0.05, 0.36], [-0.03, 0.12, 1.08]]
    for a in spec.get("body", body_marks):
        r = np.linalg.norm((p - a) * [1, 0.25, 1], axis=1) * 1000 + 0.3 * grain
        same = np.sign(p[:, 1]) == np.sign(a[1] or 1)
        colour *= 1 - ((1 - smooth(r, 1.0, 1.9)) * same)[:, None] * np.array([0.5, 0.62, 0.7])

    # The face.
    mouth = spec["lips"]
    top, bottom, line = (np.interp(u, *mouth[k]) for k in ("top", "bottom", "line"))
    ends = mouth["top"][0][-1]
    lips = smooth(top - z, -1.3, 1.5) * smooth(z - bottom, -1.6, 2.0) * (1 - smooth(u, ends - 5, ends + 0.5)) * front
    streak = 0.06 * noise(np.c_[x / 0.9, y / 6, z / 7])
    # The upper lip is a little darker than the lower one; the skin's own small changes stay in both.
    lively = np.clip(colour / (linear(spec["base"]) * 0.75), 0.75, 1.3) ** 0.35
    lips_colour = linear(mouth["tint"]) * lively * (0.86 + streak + 0.20 * smooth(line - z, -0.8, 0.8))[:, None]
    colour = colour + (lips * mouth["red"])[:, None] * (lips_colour - colour)
    colour *= 1 - (0.62 * np.exp(-((z - line) / 0.9) ** 2) * (1 - smooth(u, ends - 6, ends - 1)) * front)[:, None] * np.array([0.8, 1, 1])
    # What lies inside the nostrils and between the lips sees no light. The material knows it by its darkness: no shine there.
    wide = spec.get("nostrils", 1)  # broader noses have wider holes
    round_nostril = np.hypot((u - spec["nostril"][0]) / (7.5 * wide), (z - spec["nostril"][1]) / 11.5)
    in_nose = (1 - smooth(np.minimum(f["round"], f["open"] + 0.1), 0.45, 0.94)) * (1 - smooth(round_nostril, 0.85, 1.1))
    # Round the hole and at the mouth's corners the skin turns in and lies in soft shade.
    rim = (1 - smooth(f["round"], 0.60, 0.99)) * (1 - smooth(round_nostril, 1.0, 1.35)) * front
    corner = np.exp(-((u - ends) / 4.5) ** 2 - ((z - line) / 3.5) ** 2) * front
    colour *= 1 - (spec.get("rim", 0.55) * rim)[:, None] * np.array([0.84, 1, 1]) - (0.16 * corner)[:, None] * np.array([0.84, 1, 1])
    in_mouth = 0.85 * (1 - smooth(f["open"], 0.04, 0.34)) * (1 - smooth(u, ends - 9, ends - 2) * smooth(y, 5, 12)) * smooth(z, -92, -88) * (1 - smooth(z, top + 1, top + 4))
    socket = np.exp(-((u - 34) / 17) ** 2 - ((z + 1) / 9.5) ** 2) * front
    colour *= 1 - socket[:, None] * np.array([0.10, 0.17, 0.12])
    # Lashes sit on the lids' edges; the inner corner and the wet rim are pink.
    d1, s1 = along(u, z, spec["lid"])
    d2, _ = along(u, z, spec["under"])
    # One closed line at the upper lid's edge, fading upwards: from afar it is all one sees of the lashes.
    lid = np.array(spec["lid"], float)
    over = z - np.interp(u, lid[::-1, 0], lid[::-1, 1])
    line_ = np.exp(-(d1 / np.where(over > 0, 2.7 if sex == "man" else 1.9, 1.5)) ** 4) * front
    colour = colour + (spec["lash"] * line_)[:, None] * (linear((44, 30, 24)) - colour)
    fold = np.exp(-((over - spec["crease"]) / 1.5) ** 2) * smooth(u, 18, 25) * (1 - smooth(u, 46, 54)) * front
    colour *= 1 - (0.30 if sex == "woman" else 0.12) * fold[:, None] * np.array([0.8, 1, 1])
    colour *= 1 - (0.40 * spec["lash"] * np.exp(-(d2 / 1.0) ** 2) * front)[:, None]
    inner_corner = np.exp(-((u - 19.5) / 2.2) ** 2 - ((z + 3.5) / 2.0) ** 2) * front
    colour = colour + 0.6 * inner_corner[:, None] * (linear(spec.get("corner", (176, 104, 92))) - colour)
    dark = linear(spec["hair"])
    brow = face_spec["brow"]
    d3, s3 = along(u, z, brow["line"])
    # Hers: fuller and softer at the inner end, single hairs thinning outward.
    soft = sex == "woman"
    width = np.interp(s3, [0, 0.15, 0.6, 1], [1.30, 1.28, 0.95, 0.40] if soft else [0.85, 1.0, 0.85, 0.35]) * brow["width"] * 1.02
    tilt = np.interp(s3, [0, 0.4, 1], [1.3, 0.35, -0.25])
    strands = 0.6 * noise(np.c_[(z - tilt * u) / 0.75, (u + tilt * z) / 5.0, y / 9]) + 0.4 * noise(np.c_[(z - tilt * u) / 0.42, (u + tilt * z) / 3.0, y / 9 + 7])
    cover = np.clip((1.15 * np.exp(-(d3 / width) ** 1.8) * (0.62 + 0.38 * smooth(s3, 0.05, 0.40)) * smooth(s3, -0.05, 0.16) - 0.26 + 0.66 * strands * np.exp(-(d3 / width / 1.3) ** 4)) if soft
                    else (1.25 * np.exp(-(d3 / width) ** 2.6) * smooth(s3, -0.02, 0.10) - 0.24 + 0.42 * strands), 0, 1) * front
    colour = colour + (spec["brow"] * cover)[:, None] * (dark * 1.15 - colour)
    # Hair on the skin (1: it hides it), and the shorter hair of a beard, for the picture's fourth channel.
    on_skin, bristles = np.maximum(spec["brow"] * cover, 0.8 * line_), np.zeros(len(p))
    if face_spec.get("beard"):
        # Three days' stubble: thin on the cheeks, its edge lost over two centimetres; the upper lip and the patch under the mouth too.
        chin = face_spec["beard"]["chin"]
        cheek_line = np.interp(u, [0, 14, 26, 34, 46, 58, 70, 80], [-36, -37, -45, -64, -66, -52, -28, -6]) + 3 * noise(p / 0.012 + 5)
        grown = smooth(z, chin - 36, chin - 4) * (1 - smooth(z, cheek_line - 20, cheek_line + 4)) * head * smooth(y, -84, -52)
        grown *= 1 - smooth(top + 2.2 - z, -1.5, 1.0) * smooth(z - bottom + 1.5, -1.5, 1.0) * (1 - smooth(u, ends, ends + 5)) * front
        grown *= 1 - smooth(z, -53, -47) * (1 - smooth(u, 18, 26)) * front
        # The upper lip is thinner and warmer than the chin, and has no edge at its sides.
        lip = smooth(z, top - 2, top + 3) * (1 - smooth(u, 24, 44)) * front
        grown *= 1 - lip * (0.38 + 0.3 * smooth(u, 14, 32))
        lean_ = x + 0.35 * np.tanh(x / 5) * z
        hairs = 0.55 * noise(np.c_[lean_ / 0.7, y / 1.2, z / 3.2]) + 0.45 * noise(np.c_[lean_ / 0.42, y / 0.7, z / 2.2] + 31)
        grown *= spec.get("grown", 1)
        cover = np.clip(grown * (0.29 + 0.40 * hairs), 0, 0.6)
        own = linear((92, 70, 54)) + lip[:, None] * (linear((112, 72, 48)) - linear((92, 70, 54)))
        if "stubble" in spec:
            own, bristles = linear(spec["stubble"])[None], np.clip(1.6 * cover, 0, 1)
        colour = colour * (1 - 0.13 * grown[:, None] * np.array([1.0, 0.9, 0.75])) + cover[:, None] * (own - colour)
    roots = smooth(f["hair"] + 0.05 * noise(p / 0.003), 0.30, 0.85)
    found = os.path.join(share, "hair", spec["file"] + "-line.json")
    if "scalp" in spec:
        over = p[:, 2] - np.interp(p[:, 1], *spec["scalp"]) + 0.003 * noise(p / 0.004)
        roots = np.maximum(roots, head * smooth(over, -0.003, 0.007) * smooth(p[:, 1], -0.071, -0.060))
    if spec.get("masks") and os.path.exists(found):
        some = np.where(roots > 0)[0]
        roots[some] *= smooth(behind_line(p[some], found), 0, 6)
        # No roots on the ears: what stands further out than the head just above them.
        above = (z > 18) & (z < 26) & (y > -95) & (y < -50) & (head > 0.5)
        roots *= 1 - smooth(u, u[above].max() + 0.5, u[above].max() + 3) * smooth(z, -66, -60) * (1 - smooth(z, 14, 18))
    bare_scalp = colour
    colour = colour + (0.9 * roots)[:, None] * (dark * (1 + 0.25 * fine)[:, None] - colour)
    if os.path.exists(found):
        root, behind, shade_of = hairline(p, nn, found)
        # Near the line only the line counts: single hairs hang before it.
        colour = bare_scalp + np.where(np.isfinite(behind), 0.9 * roots * smooth(behind, 0, 6), 0.9 * roots)[:, None] * (dark * (1 + 0.25 * fine)[:, None] - bare_scalp)
        colour = colour + (root * (1 - ear) * head)[:, None] * (shade_of * (1 + 0.2 * fine)[:, None] - colour)
    on_skin = np.maximum(on_skin, 0.9 * roots)
    if os.path.exists(found):
        on_skin = np.maximum(np.where(np.isfinite(behind), on_skin * smooth(behind, -2, 6), on_skin), root * (1 - ear) * head)
    # Nails: paler and pinker, with a light free edge left to the shape.
    plate_ = smooth(f["nail"], 0.35, 0.8)
    nail_colour = linear(spec.get("nail", (214, 164, 146) if sex == "woman" else (204, 156, 136)))
    colour = colour + 0.78 * plate_[:, None] * (nail_colour * (1 + 0.04 * grain)[:, None] - colour)
    if sex == "man" and not spec.get("masks"):  # short fair hair on shins and forearms, only as a slight break-up
        limb = np.clip(smooth(f["fore"], 0.4, 0.9) * (1 - inner) * (1 - hand) + (p[:, 2] < joints["LeftLeg"][2] - 0.02) * (1 - foot), 0, 1)
        streaks = np.clip(noise(np.c_[mm[:, 0] / 1.0, mm[:, 1] / 1.0, mm[:, 2] / 6.5]) - 0.42, 0, 1) * 1.7
        colour *= 1 - (0.34 * limb * streaks)[:, None]
    colour *= shade[:, None]
    colour = colour + in_mouth[:, None] * head[:, None] * (np.array([0.050, 0.013, 0.010]) - colour)
    colour = colour + in_nose[:, None] * head[:, None] * (np.array(spec.get("hole", [0.036, 0.0125, 0.0095])) - colour)

    between = np.clip(colour, 0.002, 1).mean(0)  # what lies between the pieces: the skin's mean, without the shorts' dark
    colour = colour + f["covered"][:, None] * (np.array(INSIDE) - colour)

    # 1 skin, 0.8 a beard's bristles, 0.55 hair, 0.2 what sees no light (never 0: a picture may drop the colour there).
    lightless = np.maximum(head * np.clip(1.15 * np.maximum(in_mouth, in_nose), 0, 1), f["covered"])
    mark = np.minimum(1 - 0.2 * bristles, 1 - 0.45 * np.clip(on_skin, 0, 1))
    mark = mark + lightless * (0.2 - mark)
    out = np.ones((SIZE * SIZE, 4))
    out[full] = np.c_[np.clip(colour, 0.002, 1), mark]
    out, have = out.reshape(SIZE, SIZE, 4), full.reshape(SIZE, SIZE)
    for _ in range(24):  # colour runs on past every piece's edge, so that no seam shows in the smaller copies
        t, c = np.zeros_like(out), np.zeros((SIZE, SIZE))
        for a, s in ((0, 1), (0, -1), (1, 1), (1, -1)):
            t += np.roll(np.where(have[..., None], out, 0), s, a)
            c += np.roll(have, s, a)
        new = ~have & (c > 0)
        out[new] = t[new] / c[new][:, None]
        have |= new
    out[~have] = [*between, 1]
    out, mark = out[..., :3], out[..., 3:]
    s = np.where(out <= 0.0031308, out * 12.92, 1.055 * out ** (1 / 2.4) - 0.055)
    return np.round(np.clip(np.concatenate([s, mark], 2) if spec.get("masks") else s, 0, 1) * 255).astype(np.uint8)


def main():
    fitted, layout, share, out, *who = sys.argv[1:]
    people = everyone()
    for one in who:
        d, spec, sex, nailed = np.load(os.path.join(fitted, one + ".npz")), PEOPLE[one], people[one]["sex"], None
        if sex != one:
            like = np.load(os.path.join(fitted, sex + ".npz"))
            nailed = paint(sex, sex, PEOPLE[sex], like, None, share, None, {"index": [], "open": []})
            spec = own_places(spec, PEOPLE[sex], like, d)
        # Where the lips, the lids and the nostrils lie, for the smile (`smile.py`).
        with open(os.path.join(out, one + "-face.json"), "w") as handle:
            json.dump({k: [float(v) for v in spec[k]] if k == "nostril" else spec[k] for k in ("lips", "lid", "under", "nostril")}, handle)
        uv = np.load(os.path.join(layout, one + "-layout.npz"))["uv3"].astype(float)
        png(os.path.join(out, one + "-colour.png"), paint(one, sex, spec, d, uv, share, people[one]["fit"]["face"], np.load(os.path.join(layout, one + "-open.npz")), nailed))
        print("WROTE", one)


if __name__ == "__main__":
    main()
