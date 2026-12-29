"""The owner's picture: where the top speed of a typical Big ride comes from. chart.py OUT.png JSON (steps in km/h, words)."""
import json, sys
from PIL import Image, ImageDraw, ImageFont
out, spec = sys.argv[1], json.load(open(sys.argv[2])); S = 2
W, H = 1500, spec.get('height', 860); im = Image.new('RGB', (W * S, H * S), '#ffffff'); d = ImageDraw.Draw(im)
F = '/System/Library/Fonts/Helvetica.ttc'; font = lambda s, b=False: ImageFont.truetype(F, s * S, index=1 if b else 0)
INK, SOFT, GRID, UP, DOWN, TOTAL, BASE = '#191919', '#666666', '#e6e6e6', '#257de0', '#f47230', '#3a3a3a', '#9db8d6'
t = lambda x, y, s, size, col=INK, bold=False, anchor='la': d.text((x * S, y * S), s, font=font(size, bold), fill=col, anchor=anchor)
t(60, 44, spec['title'], 34, bold=True); t(60, 94, spec['under'], 21, SOFT)
X0, X1, top, row = 470, 1330, 190, spec.get('row', 88); most = spec.get('most', 50); x = lambda v: X0 + (X1 - X0) * v / most; n = len(spec['steps']); foot = top + row * n
for v in range(0, most + 1, 10):
    d.line([(x(v) * S, (top - 14) * S), (x(v) * S, foot * S)], fill=GRID, width=S); t(x(v), top - 24, f'{v}', 18, SOFT, anchor='ms')
t(X1 + 16, top - 24, 'km/h', 18, SOFT, anchor='ls')
at = 0.0
for k, step in enumerate(spec['steps']):
    y = top + row * k + 12; h = row - 30; kind = step['kind']; v = step['value']
    a, b = (0, v) if kind in ('total', 'base') else (at, at + v); at = b if kind != 'total' else v; lo, hi = min(a, b), max(a, b)
    col = {'total': TOTAL, 'base': BASE, 'up': UP, 'down': DOWN}[kind]
    d.rounded_rectangle([x(lo) * S, y * S, max(x(hi), x(lo) + 3) * S, (y + h) * S], radius=4 * S, fill=col)
    t(60, y + h / 2 - 13, step['name'], 22, bold=kind == 'total', anchor='lm'); t(60, y + h / 2 + 15, step.get('note', ''), 17, SOFT, anchor='lm')
    t(x(hi) + 12, y + h / 2, (f'{v:.0f}' if kind in ('total', 'base') else f'{v:+.0f}'.replace('-', '\u2212')), 24, bold=True, anchor='lm')
    if k + 1 < n: d.line([(x(at) * S, (y + h) * S), (x(at) * S, (y + row) * S)], fill='#bdbdbd', width=S)
y = foot + 30
if 'real' in spec:
    t(60, y, spec['real']['title'], 22, bold=True); y0 = y + 40; h = 26; step = 58
    for v in range(0, most + 1, 10): d.line([(x(v) * S, (y0 - 4) * S), (x(v) * S, (y0 + step * len(spec['real']['rows']) - 14) * S)], fill=GRID, width=S)
    for k, r in enumerate(spec['real']['rows']):
        yy = y0 + step * k + 6; d.rounded_rectangle([x(0) * S, yy * S, x(r['value']) * S, (yy + h) * S], radius=4 * S, fill='#b9b9b9')
        t(60, yy + h / 2 - 11, r['name'], 20, anchor='lm'); t(60, yy + h / 2 + 13, r['note'], 16, SOFT, anchor='lm'); t(x(r['value']) + 12, yy + h / 2, f"{r['value']}", 22, bold=True, anchor='lm')
    y = y0 + step * len(spec['real']['rows']) + 18
for line in spec['words']: t(60, y, line, 20, INK if not line.startswith(' ') else SOFT); y += 31
im.save(out); print(im.size)
