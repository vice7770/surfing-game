#!/usr/bin/env python3
"""3.9h: a plain bar picture (horizontal bars with their numbers), for the options. Writes an SVG (convert with
`sips -s format png in.svg --out out.png`).
  python3 -I bars.py <spec.json> <out.svg>
spec.json: {"title": ..., "sub": ..., "unit": "of 42", "max": 42, "note": ...,
            "bars": [{"label": "today\nsecond line", "value": 3, "text": "3 of 42", "color": "#rrggbb"}, ...]}
"""
import json
import sys
import textwrap

spec = json.load(open(sys.argv[1]))
out = sys.argv[2]
bars = spec['bars']
W, L, R, ROW, TOP = 1400, 520, 220, 74, 150
# The note wraps at 141 characters (a one-line note is drawn as before; coordinator, 2026-12-11: bars-held's ran off the edge).
NOTE = textwrap.wrap(spec['note'], 141) if spec.get('note') else []
H = TOP + ROW * len(bars) + (90 + 26 * (len(NOTE) - 1) if NOTE else 40)
vmax = spec.get('max') or max(b['value'] for b in bars) or 1
X = lambda v: L + (W - L - R) * v / vmax
s = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="Helvetica, Arial, sans-serif">',
     f'<rect width="{W}" height="{H}" fill="#ffffff"/>',
     f'<text x="60" y="54" font-size="30" font-weight="bold" fill="#111">{spec["title"]}</text>']
if spec.get('sub'):
    s.append(f'<text x="60" y="92" font-size="21" fill="#444">{spec["sub"]}</text>')
s.append(f'<line x1="{L}" y1="{TOP - 14}" x2="{L}" y2="{TOP + ROW * len(bars) - 10}" stroke="#888" stroke-width="2"/>')
for i, b in enumerate(bars):
    y = TOP + ROW * i
    lines = b['label'].split('\n')
    for k, line in enumerate(lines):
        s.append(f'<text x="{L - 16}" y="{y + 24 + 24 * k - 12 * (len(lines) - 1)}" font-size="{22 if k == 0 else 18}" text-anchor="end" fill="{"#111" if k == 0 else "#555"}">{line}</text>')
    w = max(2.0, X(b['value']) - L)
    s.append(f'<rect x="{L}" y="{y}" width="{w:.1f}" height="{ROW - 30}" fill="{b.get("color", "#4a6fa5")}"/>')
    s.append(f'<text x="{L + w + 12:.1f}" y="{y + 30}" font-size="23" font-weight="bold" fill="#111">{b.get("text", b["value"])}</text>')
for k, line in enumerate(NOTE):
    s.append(f'<text x="60" y="{H - 34 - 26 * (len(NOTE) - 1 - k)}" font-size="19" fill="#555">{line}</text>')
s.append('</svg>')
open(out, 'w').write('\n'.join(s))
print(out)
