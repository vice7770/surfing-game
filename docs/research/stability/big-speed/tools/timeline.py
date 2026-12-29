"""The owner's picture: one ride over its seconds, the number on the screen split into the wave's own pace and the rest, beside speeds measured on real surfers. python timeline.py TOOLS FILE wave name OUT.png"""
import sys; sys.path.insert(0, sys.argv[1])
import numpy as np, budget as B
from PIL import Image, ImageDraw, ImageFont
r = next(r for r in B.load([sys.argv[2]])[0] if r.wave == int(sys.argv[3]) and r.name == sys.argv[4]); s = slice(r.k0, r.end); t = r.since[s]; g = 3.6 * np.hypot(r['vx'], r['vz'])[s]; c = np.minimum(3.6 * r.crest()[1][s], g); keep = t <= 11; t, g, c = t[keep], g[keep], c[keep]
S = 2; W, H = 1600, 900; im = Image.new('RGB', (W * S, H * S), '#ffffff'); d = ImageDraw.Draw(im, 'RGBA'); font = lambda z, b=False: ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc', z * S, index=1 if b else 0)
INK, SOFT, GRID, WAVE, OWN = '#191919', '#5f5f5f', '#e4e4e4', '#a9c1da', '#257de0'
def say(x, y, words, z=20, col=INK, bold=False, at='la'): d.multiline_text((x * S, y * S), words, font=font(z, bold), fill=col, anchor=at, spacing=6 * S) if '\n' in words else d.text((x * S, y * S), words, font=font(z, bold), fill=col, anchor=at)
X0, X1, Y0, Y1 = 100, 1080, 790, 240; X = lambda v: X0 + (X1 - X0) * v / 11; Y = lambda v: Y0 + (Y1 - Y0) * v / 50; pts = lambda a, b: [(X(p) * S, Y(q) * S) for p, q in zip(a, b)]
say(60, 36, 'Why the screen shows 40 to 46 km/h on a big wave', 34, bold=True)
say(60, 86, f'One ride in the game, on a wave {r["crestY"][r.k0] - r["footY"][r.k0]:.1f} m high. The two peaks come when you go down the wave toward the beach.', 21, SOFT)
for v in range(0, 51, 10): d.line([(X0 * S, Y(v) * S), (X1 * S, Y(v) * S)], fill=GRID, width=S); say(X0 - 14, Y(v), str(v), 18, SOFT, at='rm')
say(X0 - 14, Y(50) - 26, 'km/h', 18, SOFT, at='rm')
d.polygon(pts(t, c) + pts(t[::-1], 0 * t), fill=WAVE); d.polygon(pts(t, g) + pts(t[::-1], c[::-1]), fill=OWN); d.line(pts(t, g), fill=INK, width=3 * S, joint='curve')
for v in range(0, 12): d.line([(X(v) * S, Y0 * S), (X(v) * S, (Y0 + 7) * S)], fill=SOFT, width=S); say(X(v), Y0 + 12, str(v), 18, SOFT, at='ma')
say((X0 + X1) / 2, Y0 + 42, 'seconds after standing up', 19, SOFT, at='ma')
k1 = int(np.argmax(np.where(t < 4, g, 0))); k2 = int(np.argmax(np.where(t > 4, g, 0))); low = int(np.argmin(np.where((t > 3) & (t < 8), g, 99)))
for k in (k1, k2): d.ellipse([(X(t[k]) - 6) * S, (Y(g[k]) - 6) * S, (X(t[k]) + 6) * S, (Y(g[k]) + 6) * S], fill=INK, outline='#ffffff', width=2 * S); say(X(t[k]) + (14 if k == k1 else 0), Y(g[k]) - 12, f'{g[k]:.0f}', 26, bold=True, at='ls' if k == k1 else 'ms')
def moment(a, b, y, title, words, at):
    d.line([(X(a) * S, y * S), (X(b) * S, y * S)], fill=INK, width=3 * S); [d.line([(X(p) * S, (y - 6) * S), (X(p) * S, (y + 6) * S)], fill=INK, width=3 * S) for p in (a, b)]; say(X(a) if at == 'l' else X(b), y - 62, title, 21, bold=True, at=at + 'a'); say(X(a) if at == 'l' else X(b), y - 34, words, 18, SOFT, at=at + 'a')
moment(0, t[k1], 208, '1  First drop', 'straight at the beach', 'l'); moment(6.8, t[k2], 208, '2  You turn back to the beach', 'a second drop from the top of the wave', 'l')
say(X(5.6), Y(39), 'Along the wave your own\nspeed points sideways\nand hardly shows', 18, SOFT, at='ma'); d.line([(X(5.6) * S, Y(32) * S), (X(5.6) * S, Y(25.5) * S)], fill=SOFT, width=S)
say(X(5.5), Y(12), "The wave's own pace, 24", 22, INK, True, 'mm'); say(X(1.98), Y(28.6), 'Your own\nspeed', 20, '#ffffff', True, 'mm'); say(X(9.45), Y(31), 'Your own\nspeed', 20, '#ffffff', True, 'mm')
RX = 1160; say(RX, 146, 'Real surfers, highest speeds', 21, bold=True); say(RX, 174, 'measured', 18, SOFT)
for v, a, b in ((45, '45', 'fastest of a group of contest surfers'), (41, '41', 'one bottom turn in Hawaii'), (39, '39', 'a contest at Snapper Rocks'), (36, '36', 'most along a wave this high')):
    d.ellipse([(RX - 1) * S, (Y(v) - 7) * S, (RX + 13) * S, (Y(v) + 7) * S], fill='#f47230'); say(RX + 26, Y(v), a, 22, bold=True, at='lm'); say(RX + 62, Y(v), b, 18, INK, at='lm')
say(RX, Y(30), 'All speeds are over the ground,\nas on the screen.', 17, SOFT)
say(RX, Y(17), 'The steep wall is not the reason:', 19, INK, True); say(RX, Y(17) + 28, 'the same ride without it shows the\nsame two peaks.', 18, SOFT)
im.resize((W, H), Image.LANCZOS).save(sys.argv[5]); print('peaks', round(t[k1], 2), round(g[k1], 1), round(t[k2], 2), round(g[k2], 1), 'low', round(t[low], 1), round(g[low], 1), 'height at the stand', round(r['crestY'][r.k0] - r['footY'][r.k0], 2), 'at the second top', round((r['crestY'] - r['footY'])[s][keep][k2], 2))
