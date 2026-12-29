"""How fast the crest itself moves over the ground, and how high it stands, by place: from the bend work's recordings (the solver's heights ten times a second on a 1 m grid; read only).
  python crestmap.py REC big1 big2 ...
Each wave's crest is followed at every x by itself, from where it is highest near z = -215 to z = -110; pace = the change of its place toward the beach over 0.6 s."""
import json, sys
import numpy as np
REC, seas = sys.argv[1], sys.argv[2:]; XS = [105, 95, 85, 75, 65, 55, 45, 35, 25]; ZB = np.arange(-210, -115, 10); ALL = {}
for sea in seas:
    d = json.load(open(f'{REC}/{sea}.json')); w, dep, by = d['w'], d['d'], d['bytes']; raw = np.memmap(f'{REC}/{sea}.bin', np.uint8, 'r'); n = len(raw) // by; dt = 0.1
    H = np.stack([np.frombuffer(raw[k * by:k * by + w * dep * 2].tobytes(), '<i2') for k in range(n)]).reshape(n, dep, w) * 1e-4
    level = np.median(H[0]); z = d['z0'] + np.arange(dep)
    for x in XS:
        col = H[:, :, x - d['x0']]; i0 = int(-215 - d['z0']); s = col[:, i0]; peaks = [k for k in range(10, n - 10) if s[k] == s[k - 10:k + 11].max() and s[k] - s[max(0, k - 70):k + 1].min() > (0.8 if sea[0] == 'b' else 0.5)]
        for p in peaks:
            i, path, high = i0, [], []
            for k in range(p, min(n, p + 220)):
                a, b = max(0, i - 2), min(dep, i + 4); i = a + int(np.argmax(col[k, a:b])); 
                if i < 2 or i > dep - 3: break
                u, v, q = col[k, i - 1], col[k, i], col[k, i + 1]; c = u - 2 * v + q; f = 0.5 * (u - q) / c if c < 0 else 0; path.append(z[i] + np.clip(f, -.5, .5)); high.append(v - col[k, i:i + 25].min())
            path, high = np.array(path), np.array(high)
            if len(path) < 30: continue
            v = np.full(len(path), np.nan); v[3:-3] = (path[6:] - path[:-6]) / (6 * dt)
            for zb in ZB:
                m = (path >= zb - 5) & (path < zb + 5) & np.isfinite(v)
                if m.sum() >= 5 and high[m].max() > (1.2 if sea[0] == 'b' else 0.8): ALL.setdefault((sea[0], x, zb), []).append((np.median(v[m]), high[m].max(), sea, p))
for s in sorted({k[0] for k in ALL}):
    print('Big' if s == 'b' else 'Medium', 'crest pace over the ground, km/h (waves); below it the height crest to trough, m'); print('   z ' + ''.join(f'  x {x:4d}   ' for x in XS))
    for zb in ZB:
        r = [ALL.get((s, x, zb), []) for x in XS]; print(f'{zb:5d} ' + ' '.join(f'{3.6 * np.median([a[0] for a in q]):5.1f} ({len(q):2d})' if q else '    -     ' for q in r)); print('      ' + ' '.join(f'{np.median([a[1] for a in q]):5.2f}     ' if q else '    -     ' for q in r))
