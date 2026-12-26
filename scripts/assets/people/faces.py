"""Gives the shared head a face of its own. Millimetres from the middle between the eyes: x to the side, z up, out = away from the head.

`pushes` move soft patches of either side, `thin` presses the lips together, `folds` are creases along a line with the
skin beside them raised, `calm` evens out what the sculptor drew there (lines on a forehead), `beard` is a short beard: a thickness with a grain of hairs in it.
"""
import numpy as np


def hash3(p):
    """A repeatable random number for whole-number places."""
    v = np.sin(p @ np.array([127.1, 311.7, 74.7])) * 43758.5453
    return v - np.floor(v)


def noise(p):
    """Smooth noise, -1 to 1."""
    i, f = np.floor(p), p - np.floor(p)
    f = f * f * (3 - 2 * f)
    out = np.zeros(len(p))
    for c in range(8):
        d = np.array([c & 1, c >> 1 & 1, c >> 2 & 1])
        out += np.prod(np.where(d, f, 1 - f), axis=1) * hash3(i + d)
    return out * 2 - 1


def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def along(x, z, line):
    """Distance to a line of points and how far along it, 0 to 1."""
    best, where = np.full(len(x), 1e9), np.zeros(len(x))
    n = len(line) - 1
    for i in range(n):
        a, b = np.array(line[i], float), np.array(line[i + 1], float)
        d = b - a
        t = np.clip(((x - a[0]) * d[0] + (z - a[1]) * d[1]) / (d @ d), 0, 1)
        r = np.hypot(x - a[0] - t * d[0], z - a[1] - t * d[1])
        near = r < best
        best[near], where[near] = r[near], (i + t[near]) / n
    return best, where


def beard_cover(x, z, beard):
    """0 to 1: where the beard grows, on a face seen from the front."""
    u = np.abs(x)
    mouth, chin = beard["mouth"], beard["chin"]
    cheek = np.interp(u, [0, 14, 26, 34, 46, 58, 70, 80], [mouth + 13, mouth + 14, mouth + 9, mouth - 2, mouth + 4, mouth + 22, mouth + 48, mouth + 70])
    cover = smooth(z, chin - 34, chin - 8) * (1 - smooth(z, cheek - 11, cheek + 8))
    lips = ((u / 27) ** 2 + ((z - mouth + 3) / np.where(z > mouth - 3, 9.5, 11.5)) ** 2)
    return cover * smooth(lips, 0.75, 1.9)


def calm(points, quads, eye, spots):
    """The offsets that even the skin out inside soft patches; `over` is how far, in millimetres, a line is spread."""
    x, z = np.abs(points[:, 0]) * 1000, (points[:, 2] - eye[2]) * 1000
    y = -(points[:, 1] - eye[1]) * 1000
    out = np.zeros_like(points)
    for k in spots:
        part = np.exp(-np.abs((x - k["at"][0]) / k["size"][0]) ** 4 - np.abs((z - k["at"][1]) / k["size"][1]) ** 4) * smooth(y, -60, -40)
        mine = part > 0.01
        q = quads[mine[quads].any(1)]
        e = np.unique(np.sort(np.concatenate([q[:, [i, (i + 1) % 4]] for i in range(4)]), axis=1), axis=0)
        used, e = np.unique(e, return_inverse=True)
        e = e.reshape(-1, 2)
        p, first, free = points[used], points[used], mine[used]
        count = np.maximum(np.bincount(e.ravel(), minlength=len(used)), 1)[:, None]
        long = np.linalg.norm(p[e[:, 0]] - p[e[:, 1]], axis=1).mean() * 1000
        for _ in range(int(np.ceil((2 * k["over"] / long) ** 2))):
            s = np.stack([np.bincount(e[:, 0], p[e[:, 1], i], len(used)) + np.bincount(e[:, 1], p[e[:, 0], i], len(used)) for i in range(3)], 1)
            p = np.where(free[:, None], 0.5 * p + 0.5 * s / count, p)
        out[used] += (p - first) * part[used][:, None]
    return out


def face(points, head, eye, spec, fine):
    """The offsets in metres. `head` is how much each point belongs to the head, `eye` the left eye's middle."""
    x, z = points[:, 0] * 1000, (points[:, 2] - eye[2]) * 1000
    y = -(points[:, 1] - eye[1]) * 1000  # forward from the middle of the eyes
    u, side = np.abs(x), np.tanh(x / 5)
    gate = smooth(y, -62, -34) * smooth(head, 0.3, 0.9)
    out = np.c_[x, -(y + 78), 0.25 * (z + 30)]
    out /= np.linalg.norm(out, axis=1, keepdims=True)
    move = np.zeros_like(points)
    high = np.zeros(len(points))
    for p in spec.get("pushes", []):
        one = p.get("side", 0)
        g = np.exp(-(((x * one if one else u) - p["at"][0]) / p["size"][0]) ** 2 - ((z - p["at"][1]) / p["size"][1]) ** 2)
        if "deep" in p:  # only the surface this far forward
            g *= smooth(y, p["deep"] - 6, p["deep"] + 2)
        high += g * p.get("out", 0)
        move[:, 0] += g * p.get("wide", 0) * side
        move[:, 1] -= g * p.get("forward", 0)
        move[:, 2] += g * p.get("up", 0)
    for t in spec.get("thin", []):
        g = np.exp(-((u / t["size"][0]) ** 4) - ((z - t["at"]) / t["size"][1]) ** 2)
        move[:, 2] -= g * t["by"] * (z - t["at"])
        move[:, 1] += g * t.get("back", 0)
    for k in spec.get("folds", []):
        d, s = along(u if not k.get("side") else x * k["side"], z, k["line"])
        ends = np.sin(np.pi * np.clip(s, 0, 1)) ** 0.6 if k.get("fade", True) else 1
        w = k["width"]
        crease = -np.exp(-(d / w) ** 2) + k.get("lip", 0.45) * np.exp(-((d - 2.2 * w) / (1.3 * w)) ** 2)
        high += k["deep"] * crease * ends * np.where(y > -30, 1, 0)
    beard = spec.get("beard")
    if beard:
        c = beard_cover(x, z, beard) * smooth(y, -75, -50) * smooth(head, 0.15, 0.6)
        body = beard["thick"] * c
        if fine:  # hairs lie downwards and a little to the side: stretched noise, tufts and single hairs
            lean = 0.35 * x
            grain = 0.62 * noise(np.c_[(x + 0.35 * side * z) / 1.9, y / 2.6, (z + lean * side) / 8.0]) + 0.38 * noise(np.c_[(x + 0.35 * side * z) / 0.9, y / 1.3, z / 5.0] + 31)
            body += beard["grain"] * c * grain
        beard_gate = smooth(y, -75, -50)
        move += out * (body * beard_gate)[:, None]
    brow = spec.get("brow")
    if brow:
        d, s = along(u, z, brow["line"])
        width = np.interp(s, [0, 0.15, 0.6, 1], [0.8, 1.0, 0.85, 0.35]) * brow["width"]
        c = np.exp(-(d / width) ** 4) * smooth(s, -0.01, 0.06) * smooth(y, -30, -15)
        high += c * brow["thick"]
        if fine:  # the hairs of a brow lie outwards, a little upwards near the nose
            tilt = np.interp(s, [0, 0.4, 1], [1.3, 0.35, -0.25])
            high += c * brow["grain"] * (0.6 * noise(np.c_[(z - tilt * u) / 1.0, (u + tilt * z) / 5.0, y / 9]) + 0.4 * noise(np.c_[(z - tilt * u) / 0.55, (u + tilt * z) / 3.0, y / 9 + 7]))
    move += out * high[:, None]
    return (move * gate[:, None] if not beard else move * np.maximum(gate, smooth(head, 0.15, 0.6) * smooth(y, -75, -50) * (z < -40))[:, None]) / 1000
