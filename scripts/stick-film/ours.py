"""One of our own rides, read from its stored files: every number exact, in the scene's axes (X along the wave, the way the surfer rides; Z toward the beach)."""
import json

import numpy as np

import reckon as R

PLACES = ['hips', 'neck', 'head', 'shoulder left', 'shoulder right', 'elbow left', 'elbow right', 'hand left', 'hand right', 'knuckle left', 'knuckle right',
          'hip left', 'hip right', 'knee left', 'knee right', 'ankle left', 'ankle right', 'toe left', 'toe right']
BODY = dict(neck='neck', shoulderF='shoulder left', elbowF='elbow left', wristF='hand left', shoulderR='shoulder right', elbowR='elbow right', wristR='hand right',
            hipF='hip left', kneeF='knee left', ankleF='ankle left', hipR='hip right', kneeR='knee right', ankleR='ankle right')
BOARD = 0.92                   # m, half the drawn board's length


class Ride:
    """`ride` the stored ride with its water, `loads` the joints and the weight on the feet of the same ride (the pressure map's tool)."""

    def __init__(self, ride, loads):
        r = json.load(open(ride))
        self.rows = np.array([[np.nan if v is None else v for v in q[:24]] for q in r['rows']], float)
        self.i0 = int(round(r['stand'] * 60))
        self.fell = None if r.get('fell') is None else r['fell'] - r['stand']
        self.t = (np.arange(len(self.rows)) - self.i0) / 60
        self.pos = self.rows[:, 2:5] * [-1, 1, 1]         # ours ride toward -x: X counts the way they ride
        self.vel = self.rows[:, 9:12] * [-1, 1, 1]
        self.q = self.rows[:, 5:9]
        nx, nz = r['size']
        self.grids = []
        for g in r['grids']:
            i = int(round((g['at'][0] - r['placed']) * 60))
            self.grids.append(((i - self.i0) / 60, g['at'][1], g['at'][2], np.array(g['h'], float).reshape(nz, nx) / 100, np.array(g['w'], float).reshape(nz, nx) / 100))
        self.gt = np.array([g[0] for g in self.grids])
        d = json.load(open(loads))
        self.joint = np.full((len(self.rows), len(PLACES), 3), np.nan)
        self.front, self.load = np.full(len(self.rows), np.nan), np.full(len(self.rows), np.nan)
        for q in d['rows']:
            if q:
                n = q.get('n', self.i0 + round(q['t'] * 60))
                if n < len(self.rows):
                    self.joint[n] = np.array(q['places']).reshape(-1, 3) * [-1, 1, 1]
                    self.front[n], self.load[n] = q['front'], q['load']

    def turn(self, i, v):
        """A direction of the board's own frame (y up, z its nose) in the scene's axes."""
        x, y, z, w = self.q[i]
        q, v = np.array([x, y, z]), np.asarray(v, float)
        u = v + 2 * np.cross(q, np.cross(q, v) + w * v)
        return u * [-1, 1, 1]

    def joints(self, i):
        """All points of one step: metres in the scene's axes."""
        J = self.joint[i]
        P = {k: J[PLACES.index(p)] for k, p in BODY.items()}
        up = J[PLACES.index('head')] - J[PLACES.index('neck')]
        u = np.linalg.norm(up)
        P['crown'] = J[PLACES.index('neck')] + (up / u * 0.27 if u > 1e-3 else np.array([0, 0.27, 0]))
        n = self.turn(i, [0, 0, 1])
        P['boardNose'], P['boardTail'] = self.pos[i] + n * BOARD, self.pos[i] - n * BOARD
        return P

    def column(self, t, X):
        """The water along Z at the place X in the two stored moments round t, and how far t lies between them."""
        k = int(np.clip(np.searchsorted(self.gt, t) - 1, 0, len(self.gt) - 2))
        out = []
        for g in (self.grids[k], self.grids[k + 1]):
            _, x0, z0, h, w = g
            c = np.clip(-X - x0, 0, h.shape[1] - 1.001)
            i, f = int(c), c - int(c)
            out.append((z0 + np.arange(h.shape[0]), h[:, i] * (1 - f) + h[:, i + 1] * f, w[:, i] * (1 - f) + w[:, i + 1] * f))
        return out, np.clip((t - self.gt[k]) / (self.gt[k + 1] - self.gt[k]), 0, 1)

    def wave(self, t, X, z):
        """Crest, foot, the slopes of the three thirds and the slope at the surfer's Z, at the place X."""
        cols, f = self.column(t, X)
        got = []
        for Z, h, w in cols:
            s = int(round(z - Z[0]))
            lo, hi = max(1, s - 22), min(len(Z) - 2, max(3, s + 4))
            kc = lo + int(np.argmax(h[lo:hi]))
            kf = kc + int(np.argmin(h[kc:min(len(h), kc + 18)]))
            a, b, c = h[kc - 1], h[kc], h[min(kc + 1, len(h) - 1)]
            o = 0.5 * (a - c) / (a - 2 * b + c) if abs(a - 2 * b + c) > 1e-9 else 0
            fz = np.linspace(Z[kc], Z[kf], 80) if kf > kc else np.linspace(Z[kc], Z[kc] + 1, 80)
            fh = np.interp(fz, Z, h)
            sl = np.degrees(np.arctan(np.maximum(0, -np.gradient(fh, fz))))
            H = h[kc] - h[kf]
            sh = (fh - h[kf]) / max(H, 1e-3)
            th = []
            for q in range(3):
                m = (sh >= q / 3) & (sh <= (q + 1) / 3)
                th.append(float(np.average(sl[m])) if m.any() else 0.0)
            here = float(np.interp(z, Z, np.degrees(np.arctan(np.abs(np.gradient(h, Z))))))
            got.append([h[kc], h[kf], Z[kc] + np.clip(o, -1, 1), Z[kf], *th, here, float(np.interp(z, Z, w)), float(w[kc])])
        return dict(zip(('crest', 'foot', 'zCrest', 'zFoot', 'low', 'middle', 'top', 'under', 'white', 'whiteCrest'), np.array(got[0]) * (1 - f) + np.array(got[1]) * f))
