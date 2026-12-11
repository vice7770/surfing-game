#!/usr/bin/env python3
"""3.9h: the picture for Vicente. Two panels over the seconds after the up turn's label (the first step under 0.2 of the face):
the metres the board is ahead of the wave's crest (with the 2-6 m band where the wave drives the board), and the board's
speed through the water. One thin line a ride (the climb drives' first climbs, arm A0), a cross where the rider falls,
and the median of the rides still standing as the thick line. Writes an SVG (convert with
`sips -s format png in.svg --out out.png`).
  python3 -I picture.py <turns.jsonl> <out.svg> [ARM=A0] [SCRIPTS=climb] [TITLE]
The title is written after the rows are read; the default says only what is drawn.
"""
import json
import statistics as stt
import sys

path, out = sys.argv[1], sys.argv[2]
arm = sys.argv[3] if len(sys.argv) > 3 else 'A0'
which = sys.argv[4] if len(sys.argv) > 4 else 'climb'
title = sys.argv[5] if len(sys.argv) > 5 else 'The turn up the face: where the board is, and its speed'
recs = [json.loads(line) for line in open(path)]
mine = [r for r in recs if r['arm'] == arm and which in r['script'] and r['ord'] == 1 and r.get('ser')]
W, H, L, R = 1400, 1080, 120, 60
TMAX = 4.0
panels = (
    {'key': 4, 'top': 160, 'bot': 540, 'lo': 0, 'hi': 16, 'step': 2, 'unit': ' m', 'title': 'How far the board is ahead of the wave\'s crest'},
    {'key': 2, 'top': 650, 'bot': 970, 'lo': 0, 'hi': 14, 'step': 2, 'unit': '', 'title': 'The board\'s speed through the water, m/s'},
)
X = lambda t: L + (W - L - R) * t / TMAX
s = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="Helvetica, Arial, sans-serif">',
     f'<rect width="{W}" height="{H}" fill="#ffffff"/>',
     f'<text x="{L}" y="50" font-size="30" font-weight="bold" fill="#111">{title}</text>',
     f'<text x="{L}" y="86" font-size="21" fill="#444">{len(mine)} rides from his catch, the stick held toward the face from 0.5 or 1 s after standing. Thin line = one ride; × = he falls; thick = the middle ride.</text>']
for P in panels:
    Y = lambda y, P=P: P['top'] + (P['bot'] - P['top']) * (1 - (min(P['hi'], max(P['lo'], y)) - P['lo']) / (P['hi'] - P['lo']))
    s.append(f'<text x="{L}" y="{P["top"] - 16}" font-size="23" font-weight="bold" fill="#111">{P["title"]}</text>')
    if P['key'] == 4:
        s.append(f'<rect x="{L}" y="{Y(6):.1f}" width="{W - L - R}" height="{Y(2) - Y(6):.1f}" fill="#d9f0e3"/>')
        s.append(f'<text x="{L + 14}" y="{Y(4) + 7:.1f}" font-size="21" fill="#1b6e43">where the wave drives the board (2–6 m ahead of the crest)</text>')
    else:
        s.append(f'<line x1="{L}" y1="{Y(6):.1f}" x2="{W - R}" y2="{Y(6):.1f}" stroke="#c0392b" stroke-width="2" stroke-dasharray="8 6"/>')
        s.append(f'<text x="{W - R - 10}" y="{Y(6) - 8:.1f}" font-size="21" text-anchor="end" fill="#c0392b">under 6 m/s the board stalls</text>')
    y = P['lo']
    while y <= P['hi'] + 1e-9:
        s.append(f'<line x1="{L}" y1="{Y(y):.1f}" x2="{W - R}" y2="{Y(y):.1f}" stroke="#e3e3e3" stroke-width="1"/>')
        s.append(f'<text x="{L - 12}" y="{Y(y) + 7:.1f}" font-size="21" text-anchor="end" fill="#333">{y:g}{P["unit"]}</text>')
        y += P['step']
    for i in range(0, 9):
        t = i * 0.5
        s.append(f'<line x1="{X(t):.1f}" y1="{P["top"]}" x2="{X(t):.1f}" y2="{P["bot"]}" stroke="#f0f0f0" stroke-width="1"/>')
        s.append(f'<text x="{X(t):.1f}" y="{P["bot"] + 28}" font-size="21" text-anchor="middle" fill="#333">{t:g}</text>')
    grid = {}
    for r in mine:
        pts = [(row[0], row[P['key']]) for row in r['ser'] if row[0] <= TMAX and row[P['key']] is not None]
        if len(pts) < 2:
            continue
        d = ' '.join(f'{X(t):.1f},{Y(v):.1f}' for t, v in pts)
        s.append(f'<polyline points="{d}" fill="none" stroke="#7f8fa6" stroke-width="1.6" opacity="0.55"/>')
        if r.get('t_fall') is not None and r['t_fall'] <= TMAX:
            x, yy = X(pts[-1][0]), Y(pts[-1][1])
            s.append(f'<path d="M{x - 7:.1f},{yy - 7:.1f} L{x + 7:.1f},{yy + 7:.1f} M{x - 7:.1f},{yy + 7:.1f} L{x + 7:.1f},{yy - 7:.1f}" stroke="#c0392b" stroke-width="3"/>')
        for t, v in pts:
            grid.setdefault(round(t * 30), []).append(v)
    medline = [(k / 30, stt.median(v)) for k, v in sorted(grid.items()) if len(v) >= max(3, len(mine) // 5)]
    if medline:
        d = ' '.join(f'{X(t):.1f},{Y(v):.1f}' for t, v in medline)
        s.append(f'<polyline points="{d}" fill="none" stroke="#111" stroke-width="5" stroke-linejoin="round"/>')
s.append(f'<text x="{(L + W - R) / 2:.0f}" y="{H - 36}" font-size="24" text-anchor="middle" fill="#111">seconds after the board reaches the lower face (a fifth of its height)</text>')
s.append('</svg>')
open(out, 'w').write('\n'.join(s))
print(f'{out}: {len(mine)} rides')
