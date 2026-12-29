"""pace.py <one/...> : how fast the piece of the crest that runs ahead at the reef's corner goes, half second by half second, beside the same wave's crest 40 m and more along (x 10 and 0).
Lanes x 48 to 62, each by its own clock: 0 s is when the sea's own crest stands over the reef's edge there. Pace toward the beach over half a second, m/s: middle over a wave's lanes, then over the waves.
own: the sea's crest, which is the wave without the steep wall (the wall never writes to the sea); drawn: with the wall, what the surfer feels; body: the half height of the front, own water."""
import json, sys
import numpy as np
from bends import series
S = np.arange(-2.5, 3.01, .5); LANES = range(48, 63, 2); FAR = (10, 5, 0)
allw = []
for path in sys.argv[1:]:
    look = json.load(open(path + '.json')); X0 = look['x0']
    for w in look['waves']:
        F = w['frames']; T = np.array([f['t'] for f in F]); Z = {k: np.array([series(f, k) for f in F]) for k in ('z', 'zd', 'm', 'g')}; out = {}
        def pace(k, x, t):
            c = Z[k][:, x - X0]; a, b = np.interp([t - .25, t + .25], T, c) if np.isfinite(c).all() else [np.interp(v, T[np.isfinite(c)], c[np.isfinite(c)]) if np.isfinite(c).sum() > 5 else np.nan for v in (t - .25, t + .25)]
            v = (b - a) / .5; return v if t - .25 >= T[0] and t + .25 <= T[-1] and 0 <= v < 16 else np.nan
        for x in LANES:
            edge = -150 + (55 - x) * np.tan(np.radians(42)); c = Z['z'][:, x - X0]; on = np.where(c >= edge)[0]
            if not len(on) or on[0] == 0: continue
            t0 = T[on[0]]
            for s in S:
                for k in ('z', 'zd', 'm'): out.setdefault((k, s), []).append(pace(k, x, t0 + s))
                out.setdefault(('far', s), []).append(np.nanmedian([pace('z', f, t0 + s) for f in FAR])); out.setdefault(('t', s), []).append(t0 + s); j = int(np.argmin(np.abs(T - t0 - s))); out.setdefault(('g', s), []).append(Z['g'][j, x - X0])
        if out: allw.append((path.split('/')[-1], w['wave'], {k: float(np.nanmedian(v)) for k, v in out.items() if np.isfinite(v).any()}))
name = {'far': '40 m along', 'm': 'body', 'z': 'own crest', 'zd': 'drawn crest', 'g': 'wall share', 't': 's after the pop-up'}
print(f"{len(allw)} waves; s from the crest over the reef's edge | " + ' '.join(f'{s:5.1f}' for s in S))
for k in ('t', 'far', 'm', 'z', 'zd', 'g'): print(f"  {name[k]:>20} | " + ' '.join(f"{np.nanmedian([w[2].get((k, s), np.nan) for w in allw]):5.1f}" for s in S))
for k in ('z', 'zd'):
    top = [max((w[2].get((k, s), -9) - w[2].get(('far', s), 0) for s in S)) for w in allw]; print(f"  {name[k]}: the most it runs faster than the crest 40 m along, m/s, each wave: " + ' '.join(f'{v:.1f}' for v in sorted(top)) + f"; middle {np.median(top):.1f}")
