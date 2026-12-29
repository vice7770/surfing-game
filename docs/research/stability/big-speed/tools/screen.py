"""What the screen would show with the speed of board and surfer together instead of the board's: the tops, and how calm the number is. python screen.py TOOLS FILE..."""
import sys; sys.path.insert(0, sys.argv[1])
import numpy as np, budget as B
seen = set(); rows = {}
for f in sys.argv[2:]:
    for r in B.load([f])[0]:
        if '@' in r.name or (r.sea, r.wave, r.name) in seen or r.end - r.k0 < 60: continue
        seen.add((r.sea, r.wave, r.name)); s = slice(r.k0, r.end); b = 3.6 * np.hypot(r['vx'], r['vz'])[s]; p = 3.6 * np.hypot(r['ux'], r['uz'])[s]
        def calm(v):
            # The whole number on the screen: how often it turns round (up then down or down then up) a second, and its largest change within 0.2 s.
            w = np.round(v); d = np.diff(w); d = d[d != 0]; return (np.diff(np.sign(d)) != 0).sum() / (len(v) / 60), np.abs(v[12:] - v[:-12]).max()
        near = lambda v: v[max(0, len(v) - 60):].max(); rows.setdefault(r.sea[0], []).append([b.max(), p.max(), *calm(b), *calm(p), (b - p).max(), (p - b).max(), np.abs(b - p).mean(), b.max() - p.max()])
for k, v in rows.items():
    a = np.array(v); m = np.median(a, 0); print('Big' if k == 'b' else 'Medium', len(a), 'rides'); print(f'  top: board {m[0]:.1f}, together {m[1]:.1f}; the top is lower by {np.median(a[:, 9]):.1f} (middle), {np.percentile(a[:, 9], 5):.1f} to {np.percentile(a[:, 9], 95):.1f} (5 to 95 of 100), most {a[:, 9].max():.1f}')
    print(f'  over 45: board {int((a[:, 0] > 45).sum())} rides, together {int((a[:, 1] > 45).sum())}; most {a[:, 0].max():.1f} and {a[:, 1].max():.1f}')
    print(f'  number turns round a second: board {m[2]:.2f}, together {m[4]:.2f}; largest change in 0.2 s: board {m[3]:.1f} (95 of 100: {np.percentile(a[:, 3], 95):.1f}, most {a[:, 3].max():.1f}), together {m[5]:.1f} ({np.percentile(a[:, 5], 95):.1f}, {a[:, 5].max():.1f}) km/h')
    print(f'  board ahead of the pair by up to {m[6]:.1f}, behind by up to {m[7]:.1f}, apart on average {m[8]:.2f}')
