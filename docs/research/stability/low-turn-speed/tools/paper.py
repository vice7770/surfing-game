"""paper.py: the low turn on paper: a point on the wave as it stands in the stored rides (slope and flow of the water against the distance in front of the crest, the crest at its own pace), with the drag of the book by speed, lean and load,
and a pull told by hand: from `start` s on, `grow` s to come in, `pull` g. What is left at 3 m in front of the crest on the way back, and how high it goes. Env: BOOK_RUNS, PAPER_TAG (the runs the wave and the drag are read from)."""
import os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import book
G = 9.81; TAG = os.environ.get('PAPER_TAG', 'A'); DT = 1 / 120
SPEED = np.array([1.5, 3, 4, 5, 6, 7, 8, 9.2, 10.7, 12.5]); RAIL = np.array([6., 18, 31, 45])


class Wave:
    def __init__(self, w):
        R = book.Run(TAG, w); D = []; self.starts = None
        for r, q in R.each():
            D.append(np.stack([q['ahead'], q['slopeZ'], q['flowz'], q['faceHeight'] * q['face'], q['crest'], q['t'], q['faceHeight']], 1))
            if self.starts is None: self.starts = q
        D = np.concatenate(D); D = D[np.isfinite(D).all(1)]; self.c = np.median(D[:, 4]); self.H = np.median(D[:, 6]); self.d = np.arange(0.25, 16, 0.5); self.tab = []
        for lo, hi in ((0, 1.8), (1.8, 9)):
            m = (D[:, 5] >= lo) & (D[:, 5] < hi); S, F = [], []
            for x in self.d:
                e = D[m & (abs(D[:, 0] - x) < 0.4)]; S.append(np.median(e[:, 1]) if len(e) > 5 else np.nan); F.append(np.median(e[:, 2]) if len(e) > 5 else np.nan)
            self.tab.append((np.array(S), np.array(F)))
        for k in range(2):
            for j in range(2):
                a, b = self.tab[k][j], self.tab[1 - k][j]; a[np.isnan(a)] = b[np.isnan(a)]; ok = ~np.isnan(a); a[:] = np.interp(self.d, self.d[ok], a[ok])

    def at(self, d, t):
        k = min(1.0, max(0.0, (t - 1.4) / 0.8)); f = lambda j: (1 - k) * np.interp(d, self.d, self.tab[0][j]) + k * np.interp(d, self.d, self.tab[1][j])
        return f(0), f(1)

    def height(self, d, t):
        """Over the water 9 m in front of the crest, m: the slope added up."""
        s = np.linspace(d, 9, 40); return -np.trapezoid([self.at(x, t)[0] for x in s], s)


def dragOf(waves):
    """Drag through the water / the load the water carries, by speed and rail, the middle of the book's steps."""
    D = []
    for w in waves:
        for r, q in book.Run(TAG, w).each():
            b, F = q.book(); M = q['boardMass'][0] + q['bodyMass'][0]; up = sum(q.v3(('F' if k in book.HULL else 'B') + k)[1:, 1] for k in book.HULL + book.BODY)
            t = q['t'][1:]; ok = (t > 0.3) & (t < (r['fell'] or 99) - 0.3); al = sum(F[k] for k in ('pressure', 'buoyancy', 'friction', 'fins', 'rails', 'froth', 'suction') + tuple(book.BODY))
            D.append(np.stack([q.water[1:] / 3.6, abs(q['rail'][1:]), up / (M * G), -al / (M * G)], 1)[ok])
    D = np.concatenate(D); T = np.full((len(SPEED), len(RAIL)), np.nan)
    for i, v in enumerate(SPEED):
        for j, a in enumerate(RAIL):
            m = (abs(D[:, 0] - v) < max(0.5, 0.08 * v)) & (abs(D[:, 1] - a) < 7)
            if m.sum() > 60: T[i, j] = D[m, 3].mean() / D[m, 2].mean()
    for j in range(len(RAIL)):
        ok = ~np.isnan(T[:, j]); T[:, j] = np.interp(SPEED, SPEED[ok], T[ok, j]) if ok.any() else np.nan
    return T


def ride(W, T, d0, v0, head0, start, pull, grow, off, late=0.25, scale=1.0, until=8.0, track=False, ease=0.3):
    """The way over the ground at first `v0` m/s, `head0` deg from along the wave (-90 straight at the beach). From `start` s on (and `late` s of nothing) the pull grows to `pull` g until the way points `off` deg from along the wave (+ up it)."""
    a = np.radians(-head0); vx, vz = -v0 * np.cos(a), v0 * np.sin(a); d, t, away, out = d0, 0.0, False, []; far = d0; res = dict(far=d0, tfar=0, wall=None, twall=None, top=0.0); done = False; left = 1.0; hd = 0.0; was = None
    while t < until:
        s, w = W.at(d, t); ux, uz = vx, vz - w; u = max(0.3, np.hypot(ux, uz)); rate = (vz - W.c)
        hdd = (W.at(d + 0.2, t)[0] - W.at(d - 0.2, t)[0]) / 0.4 * rate * rate; up = max(0.2, 1 + hdd / G)
        now = np.degrees(np.arctan2(-uz, -ux))
        x = min(1.0, max(0.0, (t - start - late) / grow)); x = x * x * (3 - 2 * x)
        if now >= off - 0.5 * 0: done = True
        left = max(0.0, left - DT / ease) if done else 1.0
        p = pull * x * left * min(1.0, (u / 6.0) ** 2)
        rail = np.degrees(np.arctan(p)) * 1.05 + 4
        k = np.array([np.interp(rail, RAIL, T[i]) for i in range(len(SPEED))]); D = scale * np.interp(u, SPEED, k) * up * G
        nx, nz = -uz / u, ux / u   # to the surfer's right: from the beach toward along the wave and up it (-x, then -z)
        if nx > 0: pass
        ax = -D * ux / u + p * G * (-uz / u) * 1.0; az = -D * uz / u + p * G * (ux / u) * 1.0 - up * G * s
        vx += ax * DT; vz += az * DT; d += (vz - W.c) * DT; t += DT
        if track: out.append((t, d, np.hypot(vx, vz) * 3.6, u * 3.6, now, p))
        if d > far and res['wall'] is None: far = d; res['far'] = d; res['tfar'] = t
        if d < far - 1 and d <= 3 and res['wall'] is None: res['wall'] = np.hypot(vx, vz) * 3.6; res['water'] = u * 3.6; res['twall'] = t; res['head'] = now
        if d < far - 1 and (vz - W.c) >= 0: break
        if d < 0.4: res['top'] = 1.0; break
    res['near'] = d
    if track: res['track'] = np.array(out)
    return res
