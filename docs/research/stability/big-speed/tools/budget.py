"""Where the speed of a ride comes from: the sum over the forces of `speed-budget.ts`, in the frame that travels with the crest.

  python budget.py check FILE...            how well the forces close each ride (momentum, energy)
  python budget.py top   FILE... [name=own] stand -> top speed: start, gravity, drag by part, the wave's own work, rest (J per kg and km/h)
  python budget.py parts FILE... [name=own] the same in km/h over the ground, as steps from the crest's pace to the top speed (from=cue: from the start of getting up)
  python budget.py wave  FILE... [name=own] the wave under each ride against theory: height, depth, slope, the crest's pace
  python budget.py drag  FILE... [name=own] drag as a share of the force square to the water, by time after the stand, beside Savitsky's flat plate
  python budget.py later FILE...            the fastest moment later than 3 s after the stand, and the climb in speed before it: what gave it (J/kg)
  python budget.py corner FILE... [names=line60,line60@nowall] the second fast place, 4 s and more after the stand: from the slowest moment before it to the fastest, what gave the speed (J/kg), km/h over the ground, the steep wall's share there and its force
  python budget.py hard  FILE... [g=1] [from=4] every 0.2 s that gains more than g times gravity: the load, the slope, the wall, the surface's own movement, the curve
  python budget.py pairs FILE... a=own b=own@kin   the same wave twice: top speed of the board over the ground (the screen's), the fall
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


DRAGS = ['pressure', 'friction', 'fins', 'rails', 'froth', 'suction', 'bed', 'buoyancy', 'addedMass', 'radiation']


def steps(r, k, a=None):
    """The top speed as steps, km/h over the ground: the crest's pace, what the surfer had beside it at the stand, the fall down the face without drag, the drags in their share, all else.
    In the crest's frame speed is sqrt(2 E); over the ground it counts by the share that points the crest's way, taken at the top."""
    a = r.k0 if a is None else a; q = r.budget(a, k); C, cn = r.crest(); u = np.stack([r['ux'], r['uy'], r['uz']], 1)[k]; ground = np.hypot(u[0], u[2]); c = np.median(cn[a:k + 1])
    e0, eg, e1 = q['start'], q['start'] + q['gravity'], q['end']; v = lambda e: np.sqrt(2 * max(e, 0)); own = ground - c; scale = own / v(e1); drag = {d: q[d] for d in DRAGS}; total = e1 - eg
    out = {'crest': c, 'start': scale * v(e0), 'fall': scale * (v(eg) - v(e0))}; lost = scale * (v(e1) - v(eg))
    for d in DRAGS: out[d] = lost * drag[d] / total
    out['else'] = lost * (total - sum(drag.values())) / total; out['top'] = ground; return {a: 3.6 * b for a, b in out.items()}, q


def split(r, j, k):
    """The change of the speed over the ground from row j to row k in km/h, by what changed: the crest's own velocity, the direction in which the surfer goes on the wave, their speed on the wave (each the
    mean over all orders of changing the three), and the last one shared out over the energies of `budget` (the frame's share, the crest running away from under them, goes to the crest)."""
    from itertools import permutations
    C, _ = r.crest(); own = np.stack([r['ux'], r['uy'], r['uz']], 1) - C; o = [np.linalg.norm(own[i]) for i in (j, k)]; e = [own[i] / max(np.linalg.norm(own[i]), 1e-6) for i in (j, k)]; c = [C[j], C[k]]
    speed = lambda s: np.hypot(*(c[s[0]] + e[s[1]] * o[s[2]])[[0, 2]]); part = np.zeros(3)
    for order in permutations(range(3)):
        s = [0, 0, 0]
        for x in order: a = speed(s); s[x] = 1; part[x] += (speed(s) - a) / 6
    q = r.budget(j, k); drag = sum(q[d] for d in DRAGS); legs = q['legs'] + q['body'] + q['other']; dE = q['end'] - q['start']; per = part[2] / dE if abs(dE) > 0.3 else 2 * part[2] / (np.sign(dE) * 0.6 or 1)
    if abs(o[1] - o[0]) > 1e-3: per = part[2] / (0.5 * (o[1] ** 2 - o[0] ** 2))
    out = {'crest': part[0] + per * q['frame'], 'direction': part[1], 'fall': per * q['gravity'], 'wave push': per * q['wave'], 'legs': per * legs, 'sink': per * q['sink'], 'drag': per * drag, 'rest': per * q['rest']}
    return {a: 3.6 * b for a, b in out.items()}, 3.6 * part[0], 3.6 * part[2]


def plate(V, load, wet, beam=0.464, rho=1025, nu=1.19e-6):
    """Savitsky (1964): a flat plate of `beam` m (the board's widest) with the same wet area `wet` m2 carrying `load` N at V m/s: trim (deg), pressure drag / load, friction / load."""
    lam = wet / beam ** 2; cv = V / np.sqrt(G * beam); cl = load / (0.5 * rho * V * V * beam ** 2); tau = (cl / (0.012 * lam ** 0.5 + 0.0055 * lam ** 2.5 / cv ** 2)) ** (1 / 1.1)
    cf = 0.075 / (np.log10(V * lam * beam / nu) - 2) ** 2; return tau, np.tan(np.radians(tau)), cf * lam * beam ** 2 * 0.5 * rho * V * V / load


def load(files):
    rides, seas = [], []
    for f in files:
        cols = sea = None
        for line in open(f):
            if not line.endswith('\n'): break
            d = json.loads(line)
            if d['kind'] == 'sea': sea, cols = d, d['columns']; seas.append(d)
            elif d['kind'] == 'ride' and d['stand'] is not None: rides.append(Ride(d, cols, (sea['swell'][0] + str(sea['seed'])), f))
    return rides, seas


def top(r, until=3.0):
    """The row of the highest speed over the ground, stand to `until` s, before the fall."""
    s = np.hypot(r['ux'], r['uz']); b = min(r.end - 1, r.k0 + int(until / DT)); return r.k0 + int(np.argmax(s[r.k0:b + 1]))


def main():
    what, files = sys.argv[1], [a for a in sys.argv[2:] if '=' not in a]; opt = dict(a.split('=') for a in sys.argv[2:] if '=' in a); rides, seas = load(files)
    if what == 'check':
        for r in rides:
            if r.end - r.k0 < 5: continue
            R = np.linalg.norm(r.residual(r.k0, r.end - 1), axis=1) / (r.M * G); k = top(r); q = r.budget(r.k0, max(k, r.k0 + 3))
            print(f"{r.sea} w{r.wave} {r.name:16s} residual / weight: median {np.median(R):.4f} p95 {np.percentile(R, 95):.4f} max {R.max():.3f}; energy rest {q['rest']:+.2f} of {q['end']:.1f} J/kg")
    if what == 'rides':
        for r in rides:
            s = np.hypot(r['ux'], r['uz']) * 3.6; fl = r.vec('flow'); w = np.sqrt((r['vx'] - fl[:, 0]) ** 2 + (r['vz'] - fl[:, 2]) ** 2 + (r['vy'] - fl[:, 1]) ** 2) * 3.6; k = top(r); _, cn = r.crest(); H = r['crestY'] - r['footY']
            print(f"{r.sea} w{r.wave} {r.name:16s} stand {s[r.k0]:4.1f} top {s[k]:4.1f} at {r.since[k]:.2f} s (water {np.nanmax(w[r.k0:k + 1]):4.1f}); crest {cn[r.k0:k + 1].mean() * 3.6:4.1f}; face {H[r.k0]:.2f} -> {H[k]:.2f} slope {r['slopeMost'][r.k0:k + 1].max():.2f}; fell down {r['cy'][r.k0] - r['cy'][k]:.2f} m; wall {np.nanmean(r['wall'][r.k0:k + 1]):.2f}; end {r.fell} {r.cause}")
    if what == 'parts':
        name = opt.get('name', 'own'); table = {}; keys = None
        for r in rides:
            k = top(r)
            if r.name != name or k - r.k0 < 3: continue
            x, q = steps(r, k, 0 if opt.get('from') == 'cue' else r.k0); keys = keys or list(x)
            if not table: print('sea wave ' + ' '.join(f'{a[:8]:>8s}' for a in keys))
            table[(r.sea, r.wave)] = [x[a] for a in keys]; print(f'{r.sea:3s} {r.wave:4d} ' + ' '.join(f'{x[a]:8.1f}' for a in keys))
        for s in sorted({a[0] for a, _ in table}):
            print(f'{s} middle ' + ' '.join(f'{x:8.1f}' for x in np.median(np.array([v for (a, _), v in table.items() if a[0] == s]), 0)))
    if what == 'wave':
        name = opt.get('name', 'own'); level = {(d['swell'][0] + str(d['seed'])): d['level'] for d in seas}
        print('sea wave   s  height above   depth  foot  slope  crest | solitary  bore  1.25rt(gH) | cn/solitary')
        for r in rides:
            if r.name != name: continue
            C, cn = r.crest()
            for t in (0, 1, 2, 3):
                k = r.k0 + int(t / DT)
                if k >= r.end - 3: continue
                H = r['crestY'][k] - r['footY'][k]; a = r['crestY'][k] - level[r.sea]; d = level[r.sea] - r['crestBed'][k]; h1 = d - (H - a); h2 = d + a
                sol = np.sqrt(G * (d + a)); bore = np.sqrt(G * h2 * (h1 + h2) / (2 * h1)) if h1 > 0 else np.nan
                print(f"{r.sea:3s} {r.wave:4d} {t:3d}  {H:5.2f}  {a:5.2f}  {d:5.2f} {h1:5.2f}  {r['slopeMost'][k]:5.2f}  {cn[k]:5.2f} |  {sol:5.2f}   {bore:5.2f}   {1.25 * np.sqrt(G * H):5.2f}     | {cn[k] / sol:5.2f}")
    if what == 'drag':
        name = opt.get('name', 'own'); bins = {}
        for r in rides:
            if r.name != name: continue
            n = np.stack([r['nx'], r['ny'], r['nz']], 1); w = np.stack([r['vx'], r['vy'], r['vz']], 1) - r.vec('flow'); w -= (w * n).sum(1)[:, None] * n; V = np.linalg.norm(w, axis=1); e = w / V[:, None]
            N = sum((r.vec(q) * n).sum(1) for q in ('buoyancy', 'pressure', 'addedMass', 'radiation', 'friction', 'fins', 'rails', 'froth')); D = {q: -(r.vec(q) * e).sum(1) for q in ('pressure', 'friction', 'fins', 'froth')}
            for a in np.arange(0, 4, 0.5):
                s = (r.since >= a) & (r.since < a + 0.5) & (np.arange(len(V)) < r.end)
                if s.sum() < 10: continue
                m = N[s].mean(); bins.setdefault((r.sea[0], a), []).append([V[s].mean(), m / (r.M * G), *(D[q][s].mean() / m for q in D), r['wetArea'][s].mean(), *plate(V[s].mean(), m, r['wetArea'][s].mean())])
        print('sea from  waves | water m/s  load | pressure friction fins froth all | wet m2 | plate: trim  pressure friction both')
        for (sea, a), v in sorted(bins.items()):
            x = np.median(np.array(v), 0); print(f'{sea} {a:4.1f} {len(v):4d}   |  {x[0]:5.1f}   {x[1]:5.2f} |  {x[2]:.3f}   {x[3]:.3f}  {x[4]:.3f} {x[5]:.3f} {x[2:6].sum():.3f} | {x[6]:.2f} | {x[7]:4.1f}   {x[8]:.3f}  {x[9]:.3f}  {x[8] + x[9]:.3f}')
    if what == 'pairs':
        A, Z = opt.get('a', 'own'), opt['b']; by = {(r.sea, r.wave, r.name): r for r in rides}; got = {}
        fast = lambda r: 3.6 * np.hypot(r['vx'], r['vz'])[r.k0:min(r.end, r.k0 + int(3 / DT))].max()
        for (sea, w, n), a in by.items():
            b = by.get((sea, w, Z))
            if n != A or b is None: continue
            x, y = fast(a), fast(b); got.setdefault(sea[0], []).append((x, y, a.fell is not None, b.fell is not None)); print(f'{sea} w{w} {A} {x:4.1f} fell {a.fell}   {Z} {y:4.1f} ({y - x:+.1f}) fell {b.fell} {b.cause or ""}')
        for s, v in got.items():
            v = np.array(v, float); print(f'{s} {len(v)} waves: middle {np.median(v[:, 0]):.1f} -> {np.median(v[:, 1]):.1f}, change {np.median(v[:, 1] - v[:, 0]):+.1f}; fell {int(v[:, 2].sum())} -> {int(v[:, 3].sum())}')
    if what == 'later':
        for r in rides:
            s = np.hypot(r['ux'], r['uz']) * 3.6; a, b = r.k0 + int(3 / DT), r.end - 3
            if b - a < 60: continue
            k = a + int(np.argmax(s[a:b])); lo = max(r.k0 + int(1.5 / DT), k - int(3 / DT)); j = lo + int(np.argmin(s[lo:k + 1]))
            if k - j < 6: print(f'{r.sea} w{r.wave} {r.name:20s} fastest after 3 s {s[k]:4.1f} km/h at {r.since[k]:4.1f} s, only slowing down before it'); continue
            q = r.budget(j, k); drag = sum(q[d] for d in DRAGS); _, cn = r.crest()
            print(f"{r.sea} w{r.wave} {r.name:20s} {s[j]:4.1f} km/h at {r.since[j]:4.1f} s -> {s[k]:4.1f} at {r.since[k]:4.1f} s; crest {3.6 * cn[k]:4.1f}; fell {r['cy'][j] - r['cy'][k]:+.2f} m = {q['gravity']:+5.1f}, wave {q['wave']:+5.1f}, legs {q['legs']:+5.1f}, drag {drag:+5.1f} J/kg; steep wall {np.nanmean(r['wall'][j:k + 1]):.2f} (most {np.nanmax(r['wall'][j:k + 1]):.2f}); slope {r['slopeMost'][k]:.2f}")
    if what == 'corner':
        want = opt.get('names'); got = {}; parts = {}
        for r in rides:
            v = 3.6 * np.hypot(r['vx'], r['vz']); s = 3.6 * np.hypot(r['ux'], r['uz']); a, b = r.k0 + int(4 / DT), r.end - 2
            if (want and r.name not in want.split(',')) or b - a < 12: continue
            k = a + int(np.argmax(s[a:b])); lo = r.k0 + int(2 / DT); j = lo + int(np.argmin(s[lo:k + 1]))
            if s[k] - s[j] < 3: print(f'{r.sea} w{r.wave} {r.name:20s} after 4 s at most {s[k]:4.1f} km/h, no second rise (rode {r.since[r.end]:.1f} s)'); continue
            q = r.budget(j, k); drag = sum(q[d] for d in DRAGS); _, cn = r.crest(); wall = r['wall'][j:k + 1]; push = np.gradient(r['vx'], DT) ** 2 + np.gradient(r['vz'], DT) ** 2
            hard = max(np.hypot(r['vx'][i + 12] - r['vx'][i], r['vz'][i + 12] - r['vz'][i]) / 0.2 / G for i in range(j, max(j + 1, k - 11)))
            C, _ = r.crest(); u = np.stack([r['ux'], r['uy'], r['uz']], 1); own = u - C; o0, o1 = np.linalg.norm(own[j]), np.linalg.norm(own[k]); same = C[k] + own[j] / max(o0, 0.1) * o1; kept = 3.6 * np.hypot(same[0], same[2])
            c0, c1 = np.nanmedian(cn[max(0, j - 9):j + 10]), np.nanmedian(cn[max(0, k - 9):k + 10]); H = r['crestY'] - r['footY']
            got.setdefault((r.sea[0], r.name), []).append([s[j], s[k], v[a:b].max(), r.since[j], r.since[k], r['cy'][j] - r['cy'][k], q['gravity'], q['wave'], q['legs'] + q['body'] + q['other'], q['sink'], q['frame'], drag, q['rest'], np.nanmean(wall), np.nanmax(wall), H[k], r['slopeMost'][k], hard, 3.6 * c0, 3.6 * c1, 3.6 * o0, 3.6 * o1, kept - s[j]])
            print(f"{r.sea} w{r.wave} {r.name:20s} {s[j]:4.1f} at {r.since[j]:4.1f} s -> {s[k]:4.1f} at {r.since[k]:4.1f} s (board {v[a:b].max():4.1f}); down {r['cy'][j] - r['cy'][k]:+.2f} m {q['gravity']:+5.1f}, wave {q['wave']:+5.1f}, legs {q['legs'] + q['body'] + q['other']:+5.1f}, sink {q['sink']:+5.1f}, frame {q['frame']:+5.1f}, drag {drag:+5.1f}, rest {q['rest']:+4.1f} J/kg; wall mean {np.nanmean(wall):.2f} most {np.nanmax(wall):.2f}; height {H[k]:.2f} slope {r['slopeMost'][k]:.2f}; hardest 0.2 s {hard:.2f} g; crest {3.6 * c0:.0f} -> {3.6 * c1:.0f}; own speed on the wave {3.6 * o0:.0f} -> {3.6 * o1:.0f}, with the same direction {kept - s[j]:+.1f} of {s[k] - s[j]:+.1f} km/h; end {r.fell} {r.cause or ''}")
            x, dc, do = split(r, j, k); parts.setdefault((r.sea[0], r.name), []).append([s[j], *x.values(), s[k]]); print('      km/h: ' + '  '.join(f'{a} {b:+.1f}' for a, b in x.items()) + f'   (crest alone {dc:+.1f}, own speed {do:+.1f})')
        print('split, km/h over the ground, middles: from | crest direction fall wave-push legs sink drag rest | to')
        for key, v in sorted(parts.items()): print(key, len(v), ' '.join(f'{x:+.1f}' for x in np.median(np.array(v), 0)))
        print('middles: from to board | t0 t1 | down m | gravity wave legs sink frame drag rest | wall mean most | height slope | hardest g | crest from to | own speed on the wave from to | rise if the direction had stayed')
        for key, v in sorted(got.items()): print(key, len(v), ' '.join(f'{x:.2f}' if abs(x) < 10 else f'{x:.1f}' for x in np.median(np.array(v), 0)))
    if what == 'hard':
        # Every 0.2 s in which the board gains more than `g` (1) times gravity over the ground: the load and what it is made of. Staying on a surface asks for a push square to it of (the surface speeding up) - V . dn/dt; dn/dt is the
        # wave turning in place plus the board's way over a curved face. `closing` is how fast the board ran into the surface at the start.
        least, since = float(opt.get('g', 1)), float(opt.get('from', 0))
        for r in rides:
            if opt.get('names') and r.name not in opt['names'].split(','): continue
            v = np.stack([r['vx'], r['vy'], r['vz']], 1); n = np.stack([r['nx'], r['ny'], r['nz']], 1); h = np.hypot(v[:, 0], v[:, 2]); both = np.hypot(r['ux'], r['uz']); up = r['rate'] * n[:, 1]; W = 12; done = -99
            total = sum(r.vec(p) for p in PARTS if p not in ('body', 'other')); push = (total * n).sum(1) / (r.M * G); i0 = r.k0 + int(since / DT); gain = np.array([(h[i + W] - h[i]) / (W * DT) / G if i + W < r.end else -9 for i in range(len(h))])
            for i in range(i0, r.end - W):
                if gain[i] < least or gain[i] < gain[max(i0, i - W):i + W + 1].max() or i - done < W: continue
                done = i; s = slice(i, i + W + 1); dn = np.diff(n[s], axis=0) / DT; V = v[i + 1:i + W + 1]; own = (r.vec('held')[i + 1:i + W + 1] - n[i:i + W]) / DT if 'heldX' in r.c else np.full((W, 3), np.nan)
                print(f"{r.sea} w{r.wave} {r.name:18s} {r.since[i]:5.2f} s: {3.6 * h[i]:.0f} -> {3.6 * h[i + W]:.0f} km/h, {gain[i]:.2f} g; board and surfer together {3.6 * both[i]:.0f} -> {3.6 * both[i + W]:.0f}, {(both[i + W] - both[i]) / (W * DT) / G:.2f} g; load mean {push[s].mean():.1f} most {push[s].max():.1f}; slope {np.degrees(np.arccos(n[i, 1])):.0f} -> {np.degrees(np.arccos(n[i + W, 1])):.0f} deg; closing {-((v[i] * n[i]).sum() - up[i]):+.1f} m/s; surface moving {up[i]:.1f} -> {up[i + W]:.1f} m/s, speeding up {(up[i + W] - up[i]) / (W * DT) / G:+.1f} g, turning in place {-(V * own).sum(1).mean() / G:+.1f}, curve ridden through {-(V * (dn - own)).sum(1).mean() / G:+.1f} g; wall {np.nanmean(r['wall'][s]):.2f}; {r.since[r.end] - r.since[i]:.1f} s before the end {r.fell} {r.cause or ''}")
    if what == 'top':
        name = opt.get('name', 'own'); keys = ['start', 'gravity', 'wave', 'sink', 'legs', 'body', 'other', 'frame', 'buoyancy', 'pressure', 'addedMass', 'radiation', 'friction', 'fins', 'rails', 'froth', 'suction', 'bed', 'rest', 'end', 'free', 'cn']
        print('sea wave ' + ' '.join(f'{k[:8]:>8s}' for k in keys)); table = []
        for r in rides:
            if r.name != name: continue
            k = top(r)
            if k - r.k0 < 3: continue
            q = r.budget(0 if opt.get('from') == 'cue' else r.k0, k); table.append([q[x] for x in keys]); print(f'{r.sea:3s} {r.wave:4d} ' + ' '.join(f'{q[x]:8.2f}' for x in keys))
        if table: print('middle   ' + ' '.join(f'{x:8.2f}' for x in np.median(np.array(table), 0)))


if __name__ == '__main__': main()
