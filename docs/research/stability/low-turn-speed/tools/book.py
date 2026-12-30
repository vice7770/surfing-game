"""The book of the low turn's speed (rides of `ride.ts` with the columns of `rows.ts`): what takes and gives speed through the water, term by term, km/h per second.
Between two steps the level speed through the water changes by: slope (the water forces' support along the tilted water: gravity along the face), flow (the water's own flow changing along the way), each force along the water's surface
(hull pressure with the buoyancy, skin friction, fins, rails, froth and suction, the water's inertia, every part of the body and the hand), legs (the body moving over the board), rest (what is left: the book's error).
After `docs/research/stability/after-turn/tools/budget.py` (3.8h), over whole rides at once. BOOK_RUNS: the folder of the runs."""
import json, os
import numpy as np
RUNS = os.environ.get('BOOK_RUNS', '')
G = 9.81
HULL = ['buoyancy', 'pressure', 'addedMass', 'radiation', 'friction', 'bed', 'fins', 'rails', 'froth', 'suction']
BODY = ['pelvis', 'torso', 'head', 'armL', 'armR', 'legL', 'legR', 'handL', 'handR']


class Run:
    def __init__(self, tag, wave):
        self.p = os.path.join(RUNS, f'{tag}-{wave}'); self.rides = []; self.wave = wave
        for l in open(self.p + '.jsonl'):
            d = json.loads(l)
            if 'columns' in d: self.cols = d['columns']; self.head = d
            if d.get('kind') == 'ride': self.rides.append(d)
        self.a = np.memmap(self.p + '.f32', dtype=np.float32, mode='r').reshape(-1, len(self.cols)); self.c = {k: i for i, k in enumerate(self.cols)}

    def ride(self, r):
        x = np.asarray(self.a[r['at']:r['at'] + r['count']], dtype=float)
        return Ride(x, self.c, r)

    def each(self, arm=None, name=None):
        for r in self.rides:
            if (arm is None or r['arm'] == arm) and (name is None or name(r['name'])): yield r, self.ride(r)


class Ride:
    def __init__(self, x, c, r):
        e = len(x) if r['fell'] is None else max(2, int(np.searchsorted(x[:, c['t']], r['fell'] - 1e-6)))
        self.x = x[:e]; self.c = c; self.r = r

    def __getitem__(self, k): return self.x[:, self.c[k]]
    def v3(self, k): i = self.c[k + '.x']; return self.x[:, i:i + 3]

    @property
    def ground(self): return np.hypot(self['vx'], self['vz']) * 3.6
    @property
    def water(self): return np.hypot(self['vx'] - self['flowx'], self['vz'] - self['flowz']) * 3.6
    @property
    def nose(self):
        """From above: 0 along the wave, + toward it, deg, unwrapped."""
        qx, qy, qz, qw = [self[k] for k in ('qx', 'qy', 'qz', 'qw')]
        return np.degrees(np.unwrap(np.arctan2(-(1 - 2 * (qx * qx + qy * qy)), -2 * (qx * qz + qw * qy))))

    def book(self):
        """Per step (from the first row on): dict of terms, km/h per second, and `N`, each force along the way, N."""
        s = self; u = np.stack([s['vx'] - s['flowx'], s['vz'] - s['flowz']], 1); w = np.stack([s['flowx'], s['flowz']], 1)
        e = u[1:] + u[:-1]; n = np.maximum(np.hypot(e[:, 0], e[:, 1]), 1e-9); e = e / n[:, None]
        dt = np.diff(s['t']); mb, mr = s['boardMass'][0], s['bodyMass'][0]; M = mb + mr
        sig = s['slopeX'][1:] * e[:, 0] + s['slopeZ'][1:] * e[:, 1]
        N, up = {}, np.zeros(len(e))
        for k in HULL + BODY:
            f = s.v3(('F' if k in HULL else 'B') + k)[1:]; up += f[:, 1]; N[k] = f[:, 0] * e[:, 0] + f[:, 2] * e[:, 1] + sig * f[:, 1]
        K = 3.6
        out = {'slope': -sig * up / M * K, 'flow': -(e[:, 0] * np.diff(w[:, 0]) + e[:, 1] * np.diff(w[:, 1])) / dt * K}
        for k, v in N.items(): out[k] = v / M * K
        rel = np.stack([s['bvx'] - s['vx'], s['bvz'] - s['vz']], 1)
        out['legs'] = -(mr / M) * (e[:, 0] * np.diff(rel[:, 0]) + e[:, 1] * np.diff(rel[:, 1])) / dt * K
        out['net'] = np.diff(np.hypot(u[:, 0], u[:, 1])) / dt * K
        out['rest'] = out['net'] - sum(v for k, v in out.items() if k not in ('net', 'rest'))
        return out, N

    def marks(self, near=3.0):
        """Indices: the stick out, the stance let go, the furthest in front of the crest after the stick, back within `near` m of it (None: never), the end."""
        s = self; t = s['t']; st = s['stick']; h = np.maximum(s['l2'], s['r2']); ah = s['ahead']
        on = np.where(st > 0.1)[0]; on = int(on[0]) if len(on) else None
        go = [i for i in range(1, len(h)) if h[i - 1] > 0.5 >= h[i]]; go = go[0] if go else None
        far = back = None
        if on is not None:
            ok = np.where(np.isfinite(ah))[0]; ok = ok[ok >= on]
            if len(ok):
                # The furthest before the first way back in, not a new one behind another wave.
                best = ok[0]
                for i in ok:
                    if ah[i] > ah[best]: best = i
                    if ah[best] > near + 1 and ah[i] <= near: back = int(i); break
                far = int(best)
        return dict(on=on, go=go, far=far, back=back, end=len(t) - 1)


GROUPS = {'slope': ['slope'], 'flow': ['flow'], 'pressure': ['pressure', 'buoyancy'], 'skin': ['friction'], 'fins': ['fins'], 'rails': ['rails'], 'white': ['froth', 'suction', 'bed'], 'inertia': ['addedMass', 'radiation'],
          'hand': ['handL', 'handR'], 'arms': ['armL', 'armR'], 'trunk': ['pelvis', 'torso', 'head'], 'shins': ['legL', 'legR'], 'legs': ['legs'], 'rest': ['rest'], 'net': ['net']}
def grouped(b): return {g: sum(b[k] for k in ks) for g, ks in GROUPS.items()}
