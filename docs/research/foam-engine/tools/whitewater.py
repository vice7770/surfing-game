"""Does a still read as breaking water? The four numbers of order 2c, from the water-physics advisor's scripts.

python3 whitewater.py still.png <cm a point> front=x0,y0,x1,y1 edge=x0,y0,x1,y1 behind=x0,y0,x1,y1 foam=x0,y0,x1,y1
front   a box that holds only lit foam: its contrast at each size, how much is dark, how much glints, its colours
edge    a box over the outline; behind and foam: boxes that hold only the one and only the other near it

A picture 720 lines high with a view of 50 degrees has 0.1295 cm a point at 1 m, so 1.036 at 8 m. Needs numpy and Pillow.
"""
import sys
import numpy as np
from PIL import Image
W = np.array([.2126, .7152, .0722])
def lin(a): a = a / 255.0; return np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
def gauss(a, s):
    r = int(3 * s + 1); k = np.exp(-0.5 * (np.arange(-r, r + 1) / s) ** 2); k /= k.sum()
    p = np.pad(a, r, mode='edge')
    for axis in (0, 1): p = np.apply_along_axis(lambda v: np.convolve(v, k, 'valid'), axis, p)
    return p
def dist(m):  # signed distance to the outline of m, points, by brute force
    e = np.argwhere(m[:, 1:] != m[:, :-1]) + [0, .5]; f = np.argwhere(m[1:] != m[:-1]) + [.5, 0]; E = np.vstack([e, f])
    yy, xx = np.mgrid[:m.shape[0], :m.shape[1]]; D = np.full(m.shape, 1e9)
    for i in range(0, len(E), 64): D = np.minimum(D, ((yy[..., None] - E[i:i + 64, 0]) ** 2 + (xx[..., None] - E[i:i + 64, 1]) ** 2).min(-1))
    D = np.sqrt(D); return np.where(m, -D, D)
def parts(m):  # how many loose pieces m has
    m = m.copy(); n = 0
    for y, x in np.argwhere(m):
        if not m[y, x]: continue
        n += 1; st = [(y, x)]; m[y, x] = False
        while st:
            a, b = st.pop()
            for p in range(max(0, a - 1), min(m.shape[0], a + 2)):
                for q in range(max(0, b - 1), min(m.shape[1], b + 2)):
                    if m[p, q]: m[p, q] = False; st.append((p, q))
    return n
turns = lambda m: (m[:, 1:] != m[:, :-1]).sum() + (m[1:] != m[:-1]).sum()

def measure(path, cm, **box):
    A = lin(np.asarray(Image.open(path).convert('RGB')).astype(float)); said = {}
    def cut(b, room=0):
        x0, y0, x1, y1 = b; X, Y = max(0, x0 - room), max(0, y0 - room); P = A[Y:y1 + room, X:x1 + room]
        return P, P @ W, (slice(y0 - Y, y1 - Y), slice(x0 - X, x1 - X))
    if 'front' in box:
        C, L, s = cut(box['front'], 60); sizes = [2.5, 5, 10, 20, 40, 80]; G = [gauss(L, c / 4 / cm) for c in sizes]; m = gauss(L, 80 / 4 / cm)
        said['contrast % at 3.5, 7, 14, 28, 56 cm'] = [round(100 * float(np.sqrt(np.mean(((a - b)[s] / m[s]) ** 2))), 1) for a, b in zip(G, G[1:])]
        said['largest / smallest'] = round(max(said['contrast % at 3.5, 7, 14, 28, 56 cm']) / min(said['contrast % at 3.5, 7, 14, 28, 56 cm']), 2)
        l, c = L[s], C[s]; lit = np.percentile(l, 90)
        said['darker than 0.7 of the lit, %'] = round(100 * float((l < 0.7 * lit).mean()), 1)
        said['1.25 of what is round it, %'] = round(100 * float((l > 1.25 * gauss(L, 5 / cm)[s]).mean()), 1)
        hi, lo = c[l > np.percentile(l, 85)].mean(0), c[l < np.percentile(l, 15)].mean(0)
        said['lit colour'], said['dark colour'], said['dark / lit'] = [round(float(v), 2) for v in hi / (hi @ W)], [round(float(v), 2) for v in lo / (lo @ W)], round(float((lo @ W) / (hi @ W)), 2)
    if 'edge' in box:
        _, L, s = cut(box['edge'], 40); B = np.median(cut(box['behind'])[1]); F = np.median(cut(box['foam'])[1])
        w = np.clip((L - B) / (F - B), -.3, 1.3); m = gauss(w, 8.3 / cm) > 0.5; d = dist(m)[s] * cm; v = w[s]
        e = np.arange(-40, 61, 5); mid = (e[1:] + e[:-1]) / 2
        z = np.array([v[(d >= a) & (d < b)].mean() if ((d >= a) & (d < b)).sum() > 20 else np.nan for a, b in zip(e, e[1:])])
        top, low = np.nanmean(z[mid < -25]), np.nanmean(z[mid > 45]); z = (z - low) / (top - low)
        def cross(t):
            for i in range(len(z) - 1):
                if z[i] >= t > z[i + 1]: return mid[i] + (z[i] - t) / (z[i] - z[i + 1]) * 5
            return np.nan
        said['outline fades over, cm'] = round(float(cross(.1) - cross(.9)), 1)
        said['outline / smoothed'] = round(float(turns(v > 0.5) / turns(m[s])), 1)
        said['loose bits a metre'] = round(float(parts((v > 0.4) & (d > 4) & (d < 50)) / (turns(m[s]) * 0.75 * cm / 100)), 1)
    return said

if __name__ == '__main__':
    path, cm = sys.argv[1], float(sys.argv[2])
    for name, value in measure(path, cm, **{k: tuple(int(n) for n in v.split(',')) for k, v in (a.split('=') for a in sys.argv[3:])}).items(): print(f'{name}: {value}')
