"""Where the speed of a ride comes from: the sum over the forces of `speed-budget.ts`, in the frame that travels with the crest.

  python budget.py check FILE...            how well the forces close each ride (momentum, energy)
  python budget.py top   FILE... [name=own] stand -> top speed: start, gravity, drag by part, the wave's own work, rest (J per kg and km/h)
  python budget.py rides FILE...            one line a ride: speeds, crest pace, face, drop, fall

Energy per kg in the crest's frame, E = |V - C|^2 / 2 + g y, V and y of the board and rider together, C the crest line's speed square to itself.
  dE = sum F_i . (V - C) dt / M  -  (V - C) . dC
Forces along the water's surface are drag. Forces square to it do work only where the surface itself moves in the crest's frame (the wave rises, steepens, runs up), where the board sinks or lifts, or where the legs move the body.
"""
import json, sys
import numpy as np
G, DT = 9.81, 1 / 60
PARTS = ['buoyancy', 'pressure', 'addedMass', 'radiation', 'friction', 'fins', 'rails', 'froth', 'suction', 'bed', 'body', 'other']


def smooth(x, half=9):
    """A running mean over +-half steps (0.15 s), shorter at the ends."""
    y = np.array(x, float); n = len(y); ok = np.isfinite(y)
    if ok.sum() < 3: return y
    y = np.interp(np.arange(n), np.flatnonzero(ok), y[ok]); out = np.empty(n)
    for k in range(n):
        h = min(half, k, n - 1 - k); out[k] = y[k - h:k + h + 1].mean()
    return out


class Ride:
    def __init__(self, line, cols, sea, src):
        a = np.array([[np.nan if v is None else v for v in r] for r in line['rows']], float)
        self.c = {k: i for i, k in enumerate(cols)}; self.a = a; self.name, self.wave, self.sea, self.src = line['name'], line['wave'], sea, src
        self.M = sum(line['mass']); self.fell, self.cause, self.stand = line['fell'], line['cause'], line['stand']
        self.k0 = None if self.stand is None else int(np.argmin(np.abs(a[:, 0] - self.stand)))
        self.since = a[:, 0] - (self.stand if self.stand is not None else a[0, 0])
        self.end = len(a) - 1 if self.fell is None else int(np.argmin(np.abs(self.since - self.fell)))

    def __getitem__(self, k): return self.a[:, self.c[k]]
    def vec(self, k): return np.stack([self[k + s] for s in 'XYZ'], 1)

    def crest(self):
        """C(t): the crest line's speed square to itself, horizontal, from its place at x and 3 m to each side."""
        z, m, p, x = self['crestZ'], self['crestZm'], self['crestZp'], self['x']
        lean = smooth((p - m) / 6); dz = np.gradient(smooth(z), DT) - np.gradient(x, DT) * lean
        n = np.sqrt(1 + lean ** 2); cn = smooth(dz / n); return np.stack([-lean / n * cn, 0 * cn, cn / n], 1), cn

    def budget(self, a, b):
        """The sum from row a to row b (forces of a+1..b)."""
        u = np.stack([self['ux'], self['uy'], self['uz']], 1); v = np.stack([self['vx'], self['vy'], self['vz']], 1)
        C, cn = self.crest(); n = np.stack([self['nx'], self['ny'], self['nz']], 1); y = self['cy']
        s = slice(a + 1, b + 1); mid = lambda q: 0.5 * (q[a:b] + q[a + 1:b + 1])
        U, Cm, nn = mid(u), mid(C), n[s]; rel = U - Cm; V = mid(v) - Cm
        out = {'start': 0.5 * ((u[a] - C[a]) ** 2).sum(), 'end': 0.5 * ((u[b] - C[b]) ** 2).sum(), 'gravity': -G * (y[b] - y[a]), 'frame': -(rel * (C[a + 1:b + 1] - C[a:b])).sum()}
        surf = self['rate'][s] * nn[:, 1] - (Cm * nn).sum(1); free = (self.vec('flow')[s] * nn).sum(1) - self['rate'][s] * nn[:, 1]
        wave = sink = legs = 0.0
        for p in PARTS:
            F = self.vec(p)[s]; N = (F * nn).sum(1); T = F - N[:, None] * nn
            if p in ('body', 'other'): out[p] = (F * rel).sum() * DT / self.M; continue
            out[p] = (T * rel).sum() * DT / self.M
            wave += (N * surf).sum() * DT / self.M; bn = (V * nn).sum(1); rn = (rel * nn).sum(1)
            sink += (N * (bn - surf)).sum() * DT / self.M; legs += (N * (rn - bn)).sum() * DT / self.M
        out |= {'wave': wave, 'sink': sink, 'legs': legs}
        out['rest'] = out['end'] - out['start'] - sum(v for k, v in out.items() if k not in ('start', 'end'))
        out['free'] = float(np.nanmean(free)); out['cn'] = float(cn[a:b + 1].mean()); return out

    def residual(self, a, b):
        """M dV/dt - forces - weight, N, one row a step."""
        u = np.stack([self['ux'], self['uy'], self['uz']], 1); s = slice(a + 1, b + 1); F = sum(self.vec(p)[s] for p in PARTS)
        R = self.M * (u[a + 1:b + 1] - u[a:b]) / DT - F; R[:, 1] += self.M * G; return R


def load(files):
    rides, seas = [], []
    for f in files:
        cols = sea = None
        for line in open(f):
            d = json.loads(line)
            if d['kind'] == 'sea': sea, cols = d, d['columns']; seas.append(d)
            elif d['kind'] == 'ride' and d['stand'] is not None: rides.append(Ride(d, cols, (sea['swell'][0] + str(sea['seed'])), f))
    return rides, seas


def top(r, until=3.0):
    """The row of the highest speed over the ground, stand to `until` s, before the fall."""
    s = np.hypot(r['ux'], r['uz']); b = min(r.end - 1, r.k0 + int(until / DT)); return r.k0 + int(np.argmax(s[r.k0:b + 1]))


def main():
    what, files = sys.argv[1], [a for a in sys.argv[2:] if '=' not in a]; opt = dict(a.split('=') for a in sys.argv[2:] if '=' in a); rides, _ = load(files)
    if what == 'check':
        for r in rides:
            if r.end - r.k0 < 5: continue
            R = np.linalg.norm(r.residual(r.k0, r.end - 1), axis=1) / (r.M * G); k = top(r); q = r.budget(r.k0, max(k, r.k0 + 3))
            print(f"{r.sea} w{r.wave} {r.name:16s} residual / weight: median {np.median(R):.4f} p95 {np.percentile(R, 95):.4f} max {R.max():.3f}; energy rest {q['rest']:+.2f} of {q['end']:.1f} J/kg")
    if what == 'rides':
        for r in rides:
            s = np.hypot(r['ux'], r['uz']) * 3.6; fl = r.vec('flow'); w = np.sqrt((r['vx'] - fl[:, 0]) ** 2 + (r['vz'] - fl[:, 2]) ** 2 + (r['vy'] - fl[:, 1]) ** 2) * 3.6; k = top(r); _, cn = r.crest(); H = r['crestY'] - r['footY']
            print(f"{r.sea} w{r.wave} {r.name:16s} stand {s[r.k0]:4.1f} top {s[k]:4.1f} at {r.since[k]:.2f} s (water {np.nanmax(w[r.k0:k + 1]):4.1f}); crest {cn[r.k0:k + 1].mean() * 3.6:4.1f}; face {H[r.k0]:.2f} -> {H[k]:.2f} slope {r['slopeMost'][r.k0:k + 1].max():.2f}; fell down {r['cy'][r.k0] - r['cy'][k]:.2f} m; wall {np.nanmean(r['wall'][r.k0:k + 1]):.2f}; end {r.fell} {r.cause}")
    if what == 'top':
        name = opt.get('name', 'own'); keys = ['start', 'gravity', 'wave', 'sink', 'legs', 'body', 'other', 'frame', 'buoyancy', 'pressure', 'addedMass', 'radiation', 'friction', 'fins', 'rails', 'froth', 'suction', 'bed', 'rest', 'end', 'free', 'cn']
        print('sea wave ' + ' '.join(f'{k[:8]:>8s}' for k in keys)); table = []
        for r in rides:
            if r.name != name: continue
            k = top(r)
            if k - r.k0 < 3: continue
            q = r.budget(r.k0, k); table.append([q[x] for x in keys]); print(f'{r.sea:3s} {r.wave:4d} ' + ' '.join(f'{q[x]:8.2f}' for x in keys))
        print('middle   ' + ' '.join(f'{x:8.2f}' for x in np.median(np.array(table), 0)))


if __name__ == '__main__': main()
