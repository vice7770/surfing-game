"""map.py <map.json> <out.svg>: how much deeper (blue) or shallower (orange) each floor is than today's, from above, the beach at the bottom; and the three floors along the wave's way at x -14."""
import json, sys
d = json.load(open(sys.argv[1])); S = 2.6; x0, z0 = d['x0'], d['z0']; nx, nz = len(d['edge'][0]), len(d['edge']); W, H = nx * S, nz * S; L, T, GAP = 70, 96, 60
X = lambda x: (x - x0) * S; Z = lambda z: (z - z0) * S
BLUE = ['#e3eef8', '#bfd7ee', '#93bbe0', '#5f98cc', '#2f72b0']; ORANGE = ['#fbe6d2', '#f3bd8c', '#e08d45']
col = lambda v: None if abs(v) < .02 else BLUE[min(4, int(v / .1))] if v > 0 else ORANGE[min(2, int(-v / .1))]
o = []; A = o.append; full = 2 * W + GAP + L + 40; tall = T + H + 330
A(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {full:.0f} {tall:.0f}" font-family="Helvetica, Arial, sans-serif" fill="#222" shape-rendering="auto"><rect width="100%" height="100%" fill="#fff"/>')
A(f'<text x="{L}" y="34" font-size="22" font-weight="600">The floor before the Canyon\'s reef, Big: how much deeper than today, in metres</text>')
A(f'<text x="{L}" y="58" font-size="14" fill="#555">From above, the open sea at the top, the beach at the bottom; the waves come down the page and the white runs to the left. Pale ground: no change. The numbers: the most at that x.</text>')
def poly(pts, more): A(f'<polyline fill="none" points="{" ".join(f"{X(x):.1f},{Z(z):.1f}" for x, z in pts)}" {more}/>')
for k, (key, title) in enumerate((('edge', 'edge: 3.1 m of water up to the step, the reef as it is'), ('edge14', 'edge14: the same, and 1.4 m over the reef (today 1.7)'))):
    A(f'<g transform="translate({L + k * (W + GAP):.1f},{T})"><text x="0" y="-12" font-size="16" font-weight="600">{title}</text><rect width="{W}" height="{H}" fill="#fbfbf9" stroke="#bbb"/>')
    for r, row in enumerate(d[key]):   # runs of one colour in a row
        s = 0
        for i in range(1, nx + 1):
            if i == nx or col(row[i]) != col(row[s]):
                if col(row[s]): A(f'<rect x="{s * S:.1f}" y="{r * S:.1f}" width="{(i - s) * S + .3:.1f}" height="{S + .3:.1f}" fill="{col(row[s])}" shape-rendering="crispEdges"/>')
                s = i
    e = d['reef']; poly(e + [[x, z + 14] for x, z in reversed(e)] + e[:1], 'stroke="#7a4a1e" stroke-width="2"'); poly(d['run'], 'stroke="#888" stroke-width="1.5" stroke-dasharray="6 5"')
    A(f'<circle cx="{X(105):.1f}" cy="{Z(-225):.1f}" r="6" fill="#c02626"/><text x="{X(105) + 11:.1f}" y="{Z(-225) + 5:.1f}" font-size="14">surfer\'s start</text>')
    A(f'<text x="{X(20):.1f}" y="{Z(-92):.1f}" font-size="13" fill="#7a4a1e">top of the reef today</text><text x="{X(92):.1f}" y="{Z(-168):.1f}" font-size="13" fill="#666">line the white runs along</text>')
    for x in (20, 0, -14, -30, -45):
        v, r = max((row[x - x0], r) for r, row in enumerate(d['edge'])); A(f'<text x="{X(x):.1f}" y="{Z(z0 + r) - 9:.1f}" font-size="13" font-weight="600" text-anchor="middle" fill="#0d2f52">{v:.2f}</text>')
    for z in range(-220, -30, 40): A(f'<text x="-8" y="{Z(z) + 4:.1f}" font-size="12" text-anchor="end" fill="#666">{-z}{" m out" if k == 0 and z == -220 else ""}</text>') if k == 0 else None
    for x in range(-80, 161, 40): A(f'<text x="{X(x):.1f}" y="{H + 16:.1f}" font-size="12" text-anchor="middle" fill="#666">{x}</text>')
    A('</g>')
y = T + H + 34; A(f'<text x="{L}" y="{y + 11}" font-size="13">deeper by</text>')
for i, c in enumerate(BLUE): A(f'<rect x="{L + 70 + i * 62}" y="{y}" width="60" height="14" fill="{c}"/><text x="{L + 100 + i * 62}" y="{y + 28}" font-size="12" text-anchor="middle" fill="#555">{i / 10:.1f}-{i / 10 + .1:.1f}</text>')
A(f'<text x="{L + 410}" y="{y + 11}" font-size="13">shallower by</text>')
for i, c in enumerate(ORANGE): A(f'<rect x="{L + 500 + i * 62}" y="{y}" width="60" height="14" fill="{c}"/><text x="{L + 530 + i * 62}" y="{y + 28}" font-size="12" text-anchor="middle" fill="#555">{i / 10:.1f}-{i / 10 + .1:.1f}</text>')
# the line at x -14
y0 = y + 70; cw, ch = 2 * W + GAP, 170; cx = lambda z: L + (z + 170) / 130 * cw; cy = lambda v: y0 + 14 + (v - 1.2) / 2.2 * (ch - 14)
A(f'<text x="{L}" y="{y0}" font-size="16" font-weight="600">Along the wave\'s way at x -14: depth of still water, m (the beach is to the right)</text>')
for v in (1.4, 1.7, 2.4, 3.1): A(f'<line x1="{L}" x2="{L + cw}" y1="{cy(v):.1f}" y2="{cy(v):.1f}" stroke="#e4e4e0"/><text x="{L - 8}" y="{cy(v) + 4:.1f}" font-size="12" text-anchor="end" fill="#666">{v}</text>')
for key, c, w, name, at in (('today', '#8a8a86', 3, 'today', -128), ('edge14', '#d9772b', 2.5, 'edge14', -84), ('edge', '#2f72b0', 2.5, 'edge', -108)):
    A(f'<polyline fill="none" stroke="{c}" stroke-width="{w}" points="{" ".join(f"{cx(z):.1f},{cy(v):.1f}" for z, v in d["cut"][key])}"/>')
    v = next(v for z, v in d['cut'][key] if z == at); A(f'<text x="{cx(at):.1f}" y="{cy(v) + (18 if key == "edge" else -8):.1f}" font-size="13" font-weight="600" fill="{c}" text-anchor="middle">{name}</text>')
for z in range(-160, -39, 20): A(f'<text x="{cx(z):.1f}" y="{y0 + ch + 16}" font-size="12" text-anchor="middle" fill="#666">{-z} m out</text>')
A('</svg>'); open(sys.argv[2], 'w').write('\n'.join(o))
