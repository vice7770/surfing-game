"""The same ride with and without the steep wall: when the wall is at the board, from when the two rides part, the highest speed on the screen after 4 s, the end. python wallpairs.py TOOLS FILE..."""
import sys; sys.path.insert(0, sys.argv[1])
import numpy as np, budget as B
by = {(r.sea, r.wave, r.name): r for r in B.load(sys.argv[2:])[0]}
for (s, w, n), a in sorted(by.items()):
    b = by.get((s, w, n + '@nowall'))
    if b is None: continue
    m = min(a.end - a.k0, b.end - b.k0); d = np.hypot(a['x'][a.k0:a.k0 + m] - b['x'][b.k0:b.k0 + m], a['z'][a.k0:a.k0 + m] - b['z'][b.k0:b.k0 + m]); off = np.flatnonzero(d > 0.05); at = np.flatnonzero(a['wall'][a.k0:a.end] > 0.05); i = lambda r: slice(r.k0 + 240, r.end)
    v = lambda r: 3.6 * np.hypot(r['vx'], r['vz'])[i(r)]; big = lambda r: f'{v(r).max():.1f} at {r.since[i(r)][np.argmax(v(r))]:.1f} s' if r.end - r.k0 > 242 else 'down before 4 s'
    print(f"{s} w{w} {n:8s} wall at the board {'never' if not len(at) else f'from {at[0] / 60:.1f} s, most {a["wall"][a.k0:a.end].max():.2f}'}; part {'never' if not len(off) else f'at {off[0] / 60:.1f} s'}; top after 4 s {big(a)} | without {big(b)}; end {a.fell} {a.cause or ''} | {b.fell} {b.cause or ''}")
