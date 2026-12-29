"""The crest under one stored ride of the second rise, from the recording of the same sea: its place and pace at the surfer's x, 0.2 s apart. crestat.py REC RIDES (the folder of the nearer-start rides) sea wave start hand"""
import json, sys
import numpy as np
REC, N, sea, wave, start, hand = sys.argv[1:7]; d = json.load(open(f'{REC}/{sea}.json')); w, dep, by = d['w'], d['d'], d['bytes']; raw = np.memmap(f'{REC}/{sea}.bin', np.uint8, 'r'); n = len(raw) // by
rows = []; at = None
for l in open(f"{N}/top..arrive.{sea}.jsonl"):
    q = json.loads(l)
    if isinstance(q, dict) and q.get('wave') == int(wave) and q.get('start') == int(start) and q.get('hand') == hand:
        if q['kind'] == 'stand': at = q['at']
        if q['kind'] == 'p': rows.append(q['p'])
def grid(t):
    k = (t - d['first']) * 10; i = int(np.floor(k)); f = k - i; g = lambda j: np.frombuffer(raw[j * by:j * by + w * dep * 2].tobytes(), '<i2').reshape(dep, w) * 1e-4; return (1 - f) * g(i) + f * g(i + 1)
def crest(t, x, near):
    H = grid(t); c = x - d['x0']; i = int(c); f = c - i; col = (1 - f) * H[:, i] + f * H[:, i + 1]; a = max(1, int(near - d['z0'] - 4)); b = min(dep - 2, int(near - d['z0'] + 5)); k = a + int(np.argmax(col[a:b])); u, v, q = col[k - 1], col[k], col[k + 1]; m = u - 2 * v + q; g = 0.5 * (u - q) / m if m < 0 else 0
    foot = col[k:k + 25]; s = -np.diff(foot); return d['z0'] + k + np.clip(g, -.5, .5), v - foot.min(), s.max()
z = None; out = []
for p in rows:
    if p[0] < 4: continue
    t = at + p[0]
    if (t - d['first']) * 10 + 8 > n: break
    # The surfer's z is not stored: the crest is found from their start's crest by pace 6.3 m/s, then followed.
    x = p[1]
    if z is None:
        zz = [crest(t, x, near) for near in range(-200, -110, 6)]; best = max(zz, key=lambda c: c[1]); z = best[0]
    z, h, s = crest(t, x, z + 1.2); z0 = crest(t - .3, x, z - 1.9)[0]; z1 = crest(t + .3, x, z + 1.9)[0]; out.append((p[0], x, z, 3.6 * (z1 - z0) / .6, h, s, 3.6 * p[3], p[5], p[2]))
print(sea, 'wave', wave, 'start', start, hand, 'stood at', at)
print('  s    x     crest z  crest km/h  height  slope  surfer km/h  nose  ahead')
for o in out: print('%5.1f %5.1f  %7.1f   %5.1f      %4.2f   %4.2f    %5.1f    %4.0f  %4.1f' % tuple(o))
