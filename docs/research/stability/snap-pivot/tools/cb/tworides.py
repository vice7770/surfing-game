#!/usr/bin/env python3
"""3.9h: single rides on one wave, drawn side by side (a picture for the options; added after amendment D's
seeds 1-3 were read, about 21:30 UTC on 2026-12-11). Two panels over the seconds since standing: the metres the board
is ahead of the wave's crest (with the 2-6 m band where the wave drives the board) and the board's speed through the
water. One line a ride, a cross where the rider falls. Writes an SVG (convert with
`sips -s format png in.svg --out out.png`).
  python3 -I tworides.py <runs file.jsonl> <wave> <out.svg> <TITLE> <SUB> <script>=<label>=<colour> [...]
It also prints each ride's rows by the half second (tS, the share of the face, m ahead of the crest, vW, the heading
from the wave's travel toward the open side, the lean asked, the body's bank, the rail).
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from climbread import load, theta_of  # noqa: E402

path, wave, out, title, sub = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4], sys.argv[5]
specs = [a.split('=') for a in sys.argv[6:]]
rides = load(path, tuple(sp[0] for sp in specs))
W, H, L, R = 1400, 1130, 120, 60
TMAX = 8.0
panels = (
    {'key': 'aoc', 'top': 240, 'bot': 600, 'lo': 0, 'hi': 14, 'step': 2, 'unit': ' m', 'title': 'How far the board is ahead of the wave\'s crest'},
    {'key': 'vW', 'top': 710, 'bot': 1020, 'lo': 0, 'hi': 12, 'step': 2, 'unit': '', 'title': 'The board\'s speed through the water, m/s'},
)
X = lambda t: L + (W - L - R) * t / TMAX
s = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="Helvetica, Arial, sans-serif">',
     f'<rect width="{W}" height="{H}" fill="#ffffff"/>',
     f'<text x="{L}" y="50" font-size="30" font-weight="bold" fill="#111">{title}</text>',
     f'<text x="{L}" y="86" font-size="21" fill="#444">{sub}</text>']
series = []
for script, label, colour in specs:
    rd = rides.get((script, wave))
    if not rd or not rd.get('f'):
        print(f'{script} wave {wave}: no ride')
        continue
    dirn = next((rd['s'][j]['dir'] for j in sorted(rd.get('s', {})) if rd['s'][j].get('dir')), 1)
    fell = rd['summary'].get('fellAfterStand') if rd.get('summary') else None
    pts = []
    for k in sorted(rd['f']):
        b = rd.get('b', {}).get(k)
        pts.append((k / 60, b.get('aoc') if b else None, rd['f'][k]['vW']))
    series.append((label, colour, pts, fell))
    print(f'{script} wave {wave}: dir {dirn}, fell after standing {fell}')
    print('  tS  share  m ahead  vW  theta  ask  bank  rail')
    for k in sorted(rd['f']):
        if k % 30:
            continue
        sr, b, o = rd.get('s', {}).get(k), rd.get('b', {}).get(k), rd.get('o', {}).get(k)
        th = theta_of(rd, k, dirn)
        cell = lambda v, n=1: '—' if v is None else f'{v:.{n}f}'
        print(f'  {k / 60:.1f}  {cell(sr and sr.get("sh"), 2)}  {cell(b and b.get("aoc"))}  {rd["f"][k]["vW"]:.2f}  {cell(th)}  '
              f'{cell(o and dirn * o["ask"])}  {cell(o and dirn * o["bank"])}  {cell(o and dirn * o["rail"])}')
for i, (label, colour, pts, fell) in enumerate(series):
    y = 118 + 30 * i
    s.append(f'<line x1="{L}" y1="{y}" x2="{L + 60}" y2="{y}" stroke="{colour}" stroke-width="5"/>')
    s.append(f'<text x="{L + 74}" y="{y + 7}" font-size="21" fill="#111">{label}</text>')
for P in panels:
    Y = lambda y, P=P: P['top'] + (P['bot'] - P['top']) * (1 - (min(P['hi'], max(P['lo'], y)) - P['lo']) / (P['hi'] - P['lo']))
    s.append(f'<text x="{L}" y="{P["top"] - 16}" font-size="23" font-weight="bold" fill="#111">{P["title"]}</text>')
    if P['key'] == 'aoc':
        s.append(f'<rect x="{L}" y="{Y(6):.1f}" width="{W - L - R}" height="{Y(2) - Y(6):.1f}" fill="#d9f0e3"/>')
        s.append(f'<text x="{W - R - 14}" y="{Y(2) - 12:.1f}" font-size="21" text-anchor="end" fill="#1b6e43">where the wave drives the board (2–6 m ahead of the crest)</text>')
    else:
        s.append(f'<line x1="{L}" y1="{Y(6):.1f}" x2="{W - R}" y2="{Y(6):.1f}" stroke="#c0392b" stroke-width="2" stroke-dasharray="8 6"/>')
        s.append(f'<text x="{W - R - 10}" y="{Y(6) + 26:.1f}" font-size="21" text-anchor="end" fill="#c0392b">under 6 m/s the board stalls</text>')
    y = P['lo']
    while y <= P['hi'] + 1e-9:
        s.append(f'<line x1="{L}" y1="{Y(y):.1f}" x2="{W - R}" y2="{Y(y):.1f}" stroke="#e3e3e3" stroke-width="1"/>')
        s.append(f'<text x="{L - 12}" y="{Y(y) + 7:.1f}" font-size="21" text-anchor="end" fill="#333">{y:g}{P["unit"]}</text>')
        y += P['step']
    for i in range(0, 9):
        s.append(f'<line x1="{X(i):.1f}" y1="{P["top"]}" x2="{X(i):.1f}" y2="{P["bot"]}" stroke="#f0f0f0" stroke-width="1"/>')
        s.append(f'<text x="{X(i):.1f}" y="{P["bot"] + 28}" font-size="21" text-anchor="middle" fill="#333">{i:g}</text>')
    col = 1 if P['key'] == 'aoc' else 2
    for label, colour, pts, fell in series:
        use = [(t, p) for t, *rest in pts for p in [rest[col - 1]] if p is not None and t <= TMAX]
        if len(use) < 2:
            continue
        d = ' '.join(f'{X(t):.1f},{Y(v):.1f}' for t, v in use[::2] + use[-1:])
        s.append(f'<polyline points="{d}" fill="none" stroke="{colour}" stroke-width="4" stroke-linejoin="round"/>')
        if fell is not None and fell <= TMAX:
            x, yy = X(use[-1][0]), Y(use[-1][1])
            s.append(f'<path d="M{x - 10:.1f},{yy - 10:.1f} L{x + 10:.1f},{yy + 10:.1f} M{x - 10:.1f},{yy + 10:.1f} L{x + 10:.1f},{yy - 10:.1f}" stroke="{colour}" stroke-width="4"/>')
            s.append(f'<text x="{x + 16:.1f}" y="{yy + 7:.1f}" font-size="21" fill="{colour}">he falls</text>')
s.append(f'<text x="{(L + W - R) / 2:.0f}" y="{H - 36}" font-size="24" text-anchor="middle" fill="#111">seconds after he stands</text>')
s.append('</svg>')
open(out, 'w').write('\n'.join(s))
print(out)
