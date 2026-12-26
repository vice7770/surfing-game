"""A small cloth solver (XPBD with small steps, numpy only). Rest lengths come from flat patterns, so cloth folds as sewn cloth does."""
import numpy as np


def colours(pairs, count):
    """Batches in which no point appears twice, so that each batch can be solved at once."""
    used = [set() for _ in range(count)]
    out = np.empty(len(pairs), int)
    for k, (a, b) in enumerate(pairs):
        c = 0
        while c in used[a] or c in used[b]:
            c += 1
        used[a].add(c)
        used[b].add(c)
        out[k] = c
    return [np.flatnonzero(out == c) for c in range(out.max() + 1)]


class Cloth:
    def __init__(self, x, pairs, rest, compliance, inverse_mass, thickness=0.003):
        self.x = x.copy()
        self.v = np.zeros_like(x)
        self.w = inverse_mass
        self.thickness = thickness
        self.batches = []
        for k in colours(pairs, len(x)):
            a, b = pairs[k].T
            w = self.w[a] + self.w[b]
            live = w > 0
            a, b, w, k = a[live], b[live], w[live], k[live]
            self.batches.append((a, b, rest[k], compliance[k], w))

    def weigh(self):
        for k, (a, b, rest, compliance, _) in enumerate(self.batches):
            self.batches[k] = (a, b, rest, compliance, np.maximum(self.w[a] + self.w[b], 1e-9))

    def hold(self, points):
        """Points that something holds for a while."""
        self.free = self.w.copy()
        self.w[points] = 0
        self.weigh()

    def release(self):
        self.w = self.free
        self.weigh()

    def crease(self, share, every=False):
        """Bends that the cloth holds now leave a mark: soft springs forget a part of their flat length.
        `every`: the cloth takes the shape it has now as its own."""
        for a, b, rest, compliance, _ in self.batches:
            length = np.linalg.norm(self.x[a] - self.x[b], axis=1)
            soft = (compliance > 1e-6) & (length < rest) | every
            rest[soft] += share * (length[soft] - rest[soft])

    def step(self, contact, substeps=16, dt=1 / 60, gravity=9.81, damping=2.0, friction=0.5, pins=None, extra=None, stretch=1.0):
        """`contact(x)` gives for every point the nearest place on the body, its normal and how far it moves in this step."""
        h = dt / substeps
        place, normal, moved = contact(self.x)
        start = self.x[pins[0]].copy() if pins else None
        for s in range(substeps):
            self.v[:, 2] -= gravity * h * (self.w > 0)
            self.v *= max(0.0, 1 - damping * h)
            old = self.x.copy()
            self.x += self.v * h * (self.w > 0)[:, None]
            if pins:
                self.x[pins[0]] = start + (pins[1] - start) * ((s + 1) / substeps)
            for a, b, rest, compliance, w in self.batches:
                d = self.x[a] - self.x[b]
                length = np.sqrt((d * d).sum(1)) + 1e-12
                d *= ((length - rest * stretch) / (length * (w + compliance / (h * h))))[:, None]
                self.x[a] -= d * self.w[a][:, None]
                self.x[b] += d * self.w[b][:, None]
            if extra:
                extra(self.x)
            here = place + moved * ((s + 1) / substeps)
            deep = self.thickness - ((self.x - here) * normal).sum(1)
            hit = (deep > 0) & (self.w > 0)
            if hit.any():
                push = deep[hit][:, None] * normal[hit]
                self.x[hit] += push
                slide = self.x[hit] - old[hit] - moved[hit] / substeps
                slide -= (slide * normal[hit]).sum(1, keepdims=True) * normal[hit]
                size = np.linalg.norm(slide, axis=1) + 1e-12
                self.x[hit] -= slide * np.minimum(1, friction * deep[hit] / size)[:, None]
            self.v = (self.x - old) / h


def body_contact(figure, now, then, keep):
    """The contact of a body that moves from `now` to `then` during one step."""
    tree, tris = figure.tree(now, keep)
    corners = now[tris]
    normals = np.cross(corners[:, 1] - corners[:, 0], corners[:, 2] - corners[:, 0])
    # Smooth normals, so that cloth doesn't catch on the facets.
    smooth = np.zeros((figure.weld.max() + 1, 3))
    for k in range(3):
        np.add.at(smooth, figure.weld[tris[:, k]], normals)
    smooth /= np.linalg.norm(smooth, axis=1, keepdims=True) + 1e-12
    step = then - now

    def contact(x):
        place, face = np.empty_like(x), np.empty(len(x), int)
        find = tree.find_nearest
        for i, p in enumerate(x.tolist()):
            hit = find(p)
            place[i], face[i] = hit[0], hit[2]
        t = tris[face]
        a, b, c = now[t[:, 0]], now[t[:, 1]], now[t[:, 2]]
        area = np.cross(b - a, c - a)
        full = (area * area).sum(1) + 1e-18
        u = (np.cross(c - b, place - b) * area).sum(1) / full
        v = (np.cross(a - c, place - c) * area).sum(1) / full
        share = np.stack([u, v, 1 - u - v], 1)[:, :, None]
        normal = (smooth[figure.weld[t]] * share).sum(1)
        normal /= np.linalg.norm(normal, axis=1, keepdims=True) + 1e-12
        return place, normal, (step[t] * share).sum(1)
    return contact
