"""picture.py <folder of the seas> <sea b1> <wave> <x of the cut> <first s of the lines> <last> <out folder> : cuts.png, both waves cut through straight out from the beach at the same three moments (`look.ts` with SHOTS, files cut-<floor>-<sea>), over their floors, heights and lengths in one scale; above.png, both crest lines from above every half second."""
import json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from bends import series
G, SEA, WAVE, X, T0, T1, OUT = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), float(sys.argv[5]), float(sys.argv[6]), sys.argv[7]
SIDES = (('today', (42, 120, 214), 'today, the reef climbs 1:7'), ('trial', (226, 92, 38), 'trial, 1:14')); INK, SOFT, GRID = (30, 34, 40), (112, 118, 126), (224, 227, 231); K = 2
font = lambda n: ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc', n * K); EDGE = lambda x: -150 + (55 - x) * np.tan(np.radians(42))
def line(d, P, c, w=2): d.line([(float(a) * K, float(b) * K) for a, b in P], fill=c, width=int(w * K), joint='curve')
def text(d, x, y, s, c=INK, n=13, anchor='la'): d.text((x * K, y * K), s, fill=c, font=font(n), anchor=anchor)
# ---- the cuts
S = {}
for k, _, _ in SIDES:
    h = json.load(open(f'{G}/cut-{k}-{SEA}.shots.json')); a = np.fromfile(f'{G}/cut-{k}-{SEA}.shots.bin', np.float32); n = h['shots'][0]['rows'] * h['w']; info = json.load(open(f'{G}/{k}-{SEA}/sea.json')); i = X - h['x0']
    S[k] = dict(times=[s['time'] for s in h['shots']], z=h['z0'] + np.arange(h['shots'][0]['rows']) / 2, own=[a[(3 * q) * n:(3 * q + 1) * n].reshape(-1, h['w'])[:, i] for q in range(3)], drawn=[a[(3 * q + 1) * n:(3 * q + 2) * n].reshape(-1, h['w'])[:, i] for q in range(3)], bed=-np.array(info['still']).reshape(-1, h['w'])[:, i], bz=h['z0'] + np.arange(h['w'] and len(info['still']) // h['w']))
z0, z1, M, L, P = EDGE(X) - 24, EDGE(X) + 24, 21, 58, 156; im = Image.new('RGB', (int((L + (z1 - z0) * M + 20) * K), (64 + 3 * P + 34) * K), 'white'); d = ImageDraw.Draw(im)
text(d, L, 10, f'The same wave (Big, seed 1) cut through at x {X}, just inside the reef\'s corner; height and length in one scale', n=15)
for q, (k, c, s) in enumerate(SIDES): line(d, [(L + 330 * q, 45), (L + 26 + 330 * q, 45)], c, 3); text(d, L + 34 + 330 * q, 37, s)
text(d, L + 560, 37, 'thin: the sea without the steep wall; below: the floors', SOFT)
for q in range(3):
    top = 64 + q * P; at = lambda z, y: (L + (z - z0) * M, top + (3.0 - y) * M + 8); d.line([tuple(v * K for v in at(z0, 0)), tuple(v * K for v in at(z1, 0))], fill=GRID, width=K)
    for y in (0, 2): text(d, L - 8, at(z0, y)[1], f'{y} m', SOFT, 11, 'rm')
    for k, c, _ in SIDES:
        s = S[k]; keep = (s['z'] >= z0) & (s['z'] <= z1); kb = (s['bz'] >= z0) & (s['bz'] <= z1); line(d, [at(z, y) for z, y in zip(s['bz'][kb], s['bed'][kb])], tuple(int(v * .45 + 255 * .55) for v in c), 2); line(d, [at(z, y) for z, y in zip(s['z'][keep], s['own'][q][keep])], tuple(int(v * .6 + 255 * .4) for v in c), 1); line(d, [at(z, y) for z, y in zip(s['z'][keep], s['drawn'][q][keep])], c, 2.5)
    text(d, L + 4, top + 10, f"{S['today']['times'][q] - S['today']['times'][0]:+.1f} s", n=14)
for z in range(int(np.ceil(z0 / 10) * 10), int(z1) + 1, 10): text(d, L + (z - z0) * M, 64 + 3 * P + 8, f'{-z} m out', SOFT, 11, 'ma')
im.save(f'{OUT}/cuts.png')
# ---- from above
x0, x1, za, zb, M = -5, 90, -166, -108, 11; im = Image.new('RGB', (int((60 + (x1 - x0) * M + 20) * K), int((70 + (zb - za) * M + 40) * K)), 'white'); d = ImageDraw.Draw(im); at = lambda x, z: (60 + (x - x0) * M, 70 + (z - za) * M)
text(d, 60, 10, f'The same wave from above: its crest every half second, sea at the top, beach at the bottom', n=15)
for q, (k, c, s) in enumerate(SIDES): line(d, [(60 + 260 * q, 45), (86 + 260 * q, 45)], c, 3); text(d, 94 + 260 * q, 37, s)
text(d, 480, 37, 'dot: where the white begins; dashed: the reef\'s upper edge; the surfer rides to the left', SOFT)
P = [at(x, EDGE(x)) for x in np.arange(x0, 56, 1.0)]; [line(d, P[i:i + 2], SOFT, 2) for i in range(0, len(P) - 1, 2)]
for z in range(-160, zb, 10): text(d, 52, at(0, z)[1], f'{-z}', SOFT, 11, 'rm'); line(d, [at(x0, z), at(x1, z)], GRID, .5)
for x in range(0, x1, 10): text(d, at(x, 0)[0], 70 + (zb - za) * M + 8, f'x {x}', SOFT, 11, 'ma')
for k, c, _ in SIDES:
    l = json.load(open(f'{G}/look-{k}-{SEA}.json')); w = next(w for w in l['waves'] if w['wave'] == WAVE); x = np.arange(l['w']) + l['x0']; keep = (x >= x0) & (x <= x1)
    for f in w['frames']:
        t = f['t'] + w['catch']
        if T0 - .01 <= t <= T1 + .01 and abs(t * 2 - round(t * 2)) < .06:
            z = series(f, 'zd'); q = np.where((series(f, 'white') > .5) & (x <= 115) & (x >= -60))[0]; line(d, [at(a, b) for a, b in zip(x[keep], z[keep]) if za < b < zb], c, 1.8)
            if len(q): a, b = at(x[q[0]], z[q[0]]); d.ellipse([(a - 4) * K, (b - 4) * K, (a + 4) * K, (b + 4) * K], fill=c)
im.save(f'{OUT}/above.png')
