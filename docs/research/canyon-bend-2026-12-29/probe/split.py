"""split.py <look...> (the recording of the same name in rec/) : what the bend at the reef is made of.

Lead: how far a line of the wave at the bend is ahead (toward the beach) of the same line 30 m further along on the even floor, less what it was before the reef (the crest still seaward of z -168
there; -160 on Small). Three lines: the highest point (crest), the front at half its height, its foot (a tenth of the height). The half height is where the wave's body is.
  body   = lead of the half height of the sea's own water
  top    = lead of the sea's own crest less that: the highest point going forward within the wave
  wall   = lead of the drawn crest less the sea's own crest
Pace: metres a second toward the beach by where the crest is, on the reef's lanes and on the even lane x 10, beside sqrt(g (still depth + crest height over still water)) there.
"""
import json, sys, warnings
import numpy as np
from bends import bend, series
warnings.simplefilter('ignore')
G = 9.81
for path in sys.argv[1:]:
    look = json.load(open(path + '.json')); rec = json.load(open(path.replace('look/', 'rec/').replace('one/', 'rec/') + '.json')); still = np.array(rec['still']).reshape(rec['d'], rec['w']); x = np.arange(look['w']) + look['x0']; X0 = look['x0']
    name = path.split('/')[-1]; small = name.startswith('small'); before = -160 if small else -168
    parts, paces = [], {}
    for w in look['waves']:
        F = w['frames']; A = {k: np.array([series(f, k) for f in F]) for k in ('z', 'zd', 'm', 'md', 'f', 'fd', 'y', 'low')}; t = np.array([f['t'] for f in F])
        b = np.array([bend(q)[(x >= 5) & (x <= 75)] for q in A['zd']]); xs = x[(x >= 5) & (x <= 75)]
        rows = []
        for i in range(len(F)):
            if np.all(np.isnan(b[i])) or np.nanmax(b[i]) < 2: continue
            j = int(xs[int(np.nanargmax(b[i]))]) - X0; s = j - 30
            if s < 0: continue
            pre = [k for k in range(len(F)) if A['z'][k][s] < before]; k0 = pre[-1] if pre else 0
            lead = {k: (A[k][i][j] - A[k][i][s]) - ((A[k][k0][j] - A[k][k0][s]) if pre else 0) for k in ('z', 'zd', 'm', 'md', 'f', 'fd')}
            rows.append([t[i], x[j], lead['zd'], lead['z'], lead['m'], lead['f'], lead['m'], lead['z'] - lead['m'], lead['zd'] - lead['z'], lead['md'] - lead['m'], lead['fd'] - lead['f']])
        if rows: parts.append([w['wave'], len(rows) / 10, *np.nanmedian(np.array(rows, float), 0)[2:]])
        d = 3
        for lane in (10, 45, 50, 55, 60):
            j = lane - X0
            for i in range(d, len(F) - d):
                dt = t[i + d] - t[i - d]
                if dt > .8: continue
                z = A['z'][i][j]; k = int(round(z - rec['z0']))
                if not (0 <= k < rec['d']): continue
                h = still[k][j]; bin_ = int(5 * np.floor(z / 5))
                v = [(A[q][i + d][j] - A[q][i - d][j]) / dt for q in ('z', 'zd', 'm', 'f')]
                if max(abs(q) for q in v if q == q) > 25: continue
                paces.setdefault((lane, bin_), []).append([*v, h, A['y'][i][j], np.sqrt(G * max(.05, h + A['y'][i][j])), np.sqrt(G * max(.05, h))])
    f = lambda v: ' '.join(f'{q:6.1f}' for q in v)
    print(f"\n{name}: wave, seconds with a drawn bend of 2 m | lead of drawn crest, own crest, half height, foot | body, top, wall | the wall's own: half height, foot  (middle over those seconds, m)")
    for r in parts: print('  ', f(r))
    print('   middle', f(np.nanmedian(np.array(parts), 0)[1:]))
    print('  pace, m/s:  crest at z | lane: own crest, drawn crest, half height, foot | still depth, crest over still water | sqrt(g(h+H)), sqrt(gh)')
    for z in range(-170, -125, 5):
        for lane in (10, 45, 50, 55, 60):
            v = paces.get((lane, z))
            if v and len(v) >= 4: print(f"   z {z + 2.5:7.1f} x {lane:3d}  {f(np.nanmedian(np.array(v), 0))}   n {len(v)}")
