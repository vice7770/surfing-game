#!/usr/bin/env python3
"""3.9r: the picture for Vicente: the board's heading turned over time after the press, today's Snap against the clip's
quarter turn. Writes an SVG (convert with `sips -s format png in.svg --out out.png`).
  python3 -I picture.py <out.svg> <title> <series.json>
series.json: [{"label": ..., "color": "#rrggbb", "dash": "" | "6 4", "width": 3, "t": [...], "y": [...], "end": "x" | ""}]
"""
import json
import sys

out, title, spec = sys.argv[1], sys.argv[2], json.load(open(sys.argv[3]))
W, H, L, R, T, B = 1400, 800, 110, 420, 90, 90
tmax, ymin, ymax = 2.0, -30, 100
X = lambda t: L + (W - L - R) * t / tmax
Y = lambda y: T + (H - T - B) * (1 - (y - ymin) / (ymax - ymin))
s = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="Helvetica, Arial, sans-serif">',
     f'<rect width="{W}" height="{H}" fill="#ffffff"/>',
     f'<text x="{L}" y="48" font-size="30" font-weight="bold" fill="#111">{title}</text>']
for y in range(-30, 101, 15):
    s.append(f'<line x1="{L}" y1="{Y(y):.1f}" x2="{W - R}" y2="{Y(y):.1f}" stroke="{"#888" if y in (0, 90) else "#ddd"}" stroke-width="{2 if y in (0, 90) else 1}"/>')
    s.append(f'<text x="{L - 12}" y="{Y(y) + 7:.1f}" font-size="22" text-anchor="end" fill="#333">{y}°</text>')
for i in range(0, 9):
    t = i * 0.25
    s.append(f'<line x1="{X(t):.1f}" y1="{T}" x2="{X(t):.1f}" y2="{H - B}" stroke="#eee" stroke-width="1"/>')
    s.append(f'<text x="{X(t):.1f}" y="{H - B + 30}" font-size="22" text-anchor="middle" fill="#333">{t:g}</text>')
s.append(f'<text x="{(L + W - R) / 2:.0f}" y="{H - 20}" font-size="24" text-anchor="middle" fill="#111">seconds after Snap is pressed</text>')
s.append(f'<text x="34" y="{(T + H - B) / 2:.0f}" font-size="24" text-anchor="middle" fill="#111" transform="rotate(-90 34 {(T + H - B) / 2:.0f})">how far the board has turned</text>')
ly = T + 10
for ser in spec:
    pts = [(X(t), Y(max(ymin, min(ymax, y)))) for t, y in zip(ser['t'], ser['y']) if 0 <= t <= tmax]
    if not pts:
        continue
    d = ' '.join(f'{x:.1f},{y:.1f}' for x, y in pts)
    dash = f' stroke-dasharray="{ser["dash"]}"' if ser.get('dash') else ''
    s.append(f'<polyline points="{d}" fill="none" stroke="{ser["color"]}" stroke-width="{ser.get("width", 3)}"{dash} stroke-linejoin="round"/>')
    if ser.get('end') == 'x':
        x, y = pts[-1]
        s.append(f'<path d="M{x - 9:.1f},{y - 9:.1f} L{x + 9:.1f},{y + 9:.1f} M{x - 9:.1f},{y + 9:.1f} L{x + 9:.1f},{y - 9:.1f}" stroke="{ser["color"]}" stroke-width="4"/>')
    s.append(f'<line x1="{W - R + 24}" y1="{ly}" x2="{W - R + 74}" y2="{ly}" stroke="{ser["color"]}" stroke-width="{ser.get("width", 3)}"{dash}/>')
    for k, line in enumerate(ser['label'].split('\n')):
        s.append(f'<text x="{W - R + 86}" y="{ly + 7 + 24 * k}" font-size="20" fill="#111">{line}</text>')
    ly += 24 * len(ser['label'].split('\n')) + 20
s.append(f'<text x="{W - R + 24}" y="{H - B - 6}" font-size="19" fill="#555">× = the rider falls off</text>')
s.append('</svg>')
open(out, 'w').write('\n'.join(s))
