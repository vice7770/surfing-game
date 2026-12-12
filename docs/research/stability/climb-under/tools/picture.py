"""3.9k part 7: the picture for Vicente. Left, the share of climbs back on that roll the board over, per water, today against
?climbUnder=on. Right, the board's roll through one traced re-fall, both ways. Writes an SVG; convert it with
`sips -s format png in.svg --out out.png`.

  python3 -I picture.py <out.svg> <bars.json> <run off.jsonl> <run on.jsonl> <segment> <title of the right panel>
bars.json: [{"water": "flat", "off": [k, n], "on": [k, n]}, ...]  (climbs that went over, of all climbs)
The right panel reads the segment's `fw` and `cd` rows (`rol`, degrees) and marks each climb's join (`cj`).
"""
import json
import sys

out, bars, off_path, on_path, seg, right_title = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3], sys.argv[4], sys.argv[5], sys.argv[6]
W, H = 1600, 820
OFF, ON = '#c0392b', '#1f6fb2'
s = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="Helvetica, Arial, sans-serif">',
     f'<rect width="{W}" height="{H}" fill="#ffffff"/>',
     '<text x="40" y="52" font-size="30" font-weight="bold" fill="#111">Climbing back on: does the board roll over?</text>']
# left panel: bars
L, R, T, B = 110, 720, 130, 640
s.append(f'<text x="{L}" y="100" font-size="22" fill="#333">Share of climbs that roll the board over</text>')
for v in range(0, 61, 10):
    y = B - (B - T) * v / 60
    s.append(f'<line x1="{L}" y1="{y:.1f}" x2="{R}" y2="{y:.1f}" stroke="{"#888" if v == 0 else "#e3e3e3"}"/>')
    s.append(f'<text x="{L - 10}" y="{y + 7:.1f}" font-size="20" text-anchor="end" fill="#333">{v} %</text>')
gw = (R - L) / len(bars)
for i, b in enumerate(bars):
    x0 = L + i * gw + gw * 0.15
    bw = gw * 0.33
    for j, (arm, col) in enumerate((('off', OFF), ('on', ON))):
        k, n = b[arm]
        share = 100 * k / n if n else 0
        x = x0 + j * (bw + 6)
        h = (B - T) * min(share, 60) / 60
        s.append(f'<rect x="{x:.1f}" y="{B - h:.1f}" width="{bw:.1f}" height="{h:.1f}" fill="{col}"/>')
        s.append(f'<text x="{x + bw / 2:.1f}" y="{B - h - 10:.1f}" font-size="22" font-weight="bold" text-anchor="middle" fill="{col}">{share:.0f} %</text>')
        s.append(f'<text x="{x + bw / 2:.1f}" y="{B + 26:.1f}" font-size="17" text-anchor="middle" fill="#555">{k}/{n}</text>')
    s.append(f'<text x="{x0 + bw + 3:.1f}" y="{B + 58:.1f}" font-size="24" text-anchor="middle" fill="#111">{b["water"]}</text>')
s.append(f'<rect x="{L}" y="{H - 42}" width="22" height="22" fill="{OFF}"/><text x="{L + 30}" y="{H - 24}" font-size="21" fill="#111">today</text>')
s.append(f'<rect x="{L + 130}" y="{H - 42}" width="22" height="22" fill="{ON}"/><text x="{L + 160}" y="{H - 24}" font-size="21" fill="#111">?climbUnder=on</text>')


def series(path):
    pts, joins = [], []
    for line in open(path):
        if f'"seg":"{seg}"' not in line:
            continue
        d = json.loads(line)
        if d['kind'] in ('fw', 'cd') and d.get('rol') is not None:
            pts.append((d['t'], d['rol']))
        elif d['kind'] == 'cj':
            joins.append(d['t'])
    return sorted(pts), joins


# right panel: the roll
L2, R2, T2, B2 = 880, 1560, 130, 640
tmax, ymin, ymax = 10.0, -45, 105
X = lambda t: L2 + (R2 - L2) * t / tmax
Y = lambda y: T2 + (B2 - T2) * (1 - (y - ymin) / (ymax - ymin))
s.append(f'<text x="{L2}" y="100" font-size="22" fill="#333">{right_title}</text>')
for v in range(-45, 106, 15):
    s.append(f'<line x1="{L2}" y1="{Y(v):.1f}" x2="{R2}" y2="{Y(v):.1f}" stroke="{"#888" if v == 0 else "#eee"}"/>')
    s.append(f'<text x="{L2 - 10}" y="{Y(v) + 7:.1f}" font-size="18" text-anchor="end" fill="#333">{v}°</text>')
for t in range(0, 11, 2):
    s.append(f'<text x="{X(t):.1f}" y="{B2 + 28}" font-size="18" text-anchor="middle" fill="#333">{t}</text>')
s.append(f'<text x="{(L2 + R2) / 2:.0f}" y="{B2 + 58}" font-size="21" text-anchor="middle" fill="#111">seconds into the fall (dashed line: the climb begins)</text>')
s.append(f'<text x="{L2 - 70}" y="{(T2 + B2) / 2:.0f}" font-size="21" text-anchor="middle" fill="#111" transform="rotate(-90 {L2 - 70} {(T2 + B2) / 2:.0f})">the board\'s roll</text>')
for path, col in ((off_path, OFF), (on_path, ON)):
    pts, joins = series(path)
    p = ' '.join(f'{X(t):.1f},{Y(max(ymin, min(ymax, r))):.1f}' for t, r in pts if 0 <= t <= tmax)
    s.append(f'<polyline points="{p}" fill="none" stroke="{col}" stroke-width="3"/>')
    for j in joins:
        if j <= tmax:
            s.append(f'<line x1="{X(j):.1f}" y1="{T2}" x2="{X(j):.1f}" y2="{B2}" stroke="{col}" stroke-width="2" stroke-dasharray="7 5"/>')
s.append(f'<text x="{X(6.8):.1f}" y="{Y(80):.1f}" font-size="20" fill="{OFF}">today: rolls to 82°,</text>')
s.append(f'<text x="{X(6.8):.1f}" y="{Y(80) + 24:.1f}" font-size="20" fill="{OFF}">the rider falls off</text>')
s.append(f'<text x="{X(6.8):.1f}" y="{Y(-26):.1f}" font-size="20" fill="{ON}">switch on: within 7°,</text>')
s.append(f'<text x="{X(6.8):.1f}" y="{Y(-26) + 24:.1f}" font-size="20" fill="{ON}">the rider lies on</text>')
s.append('</svg>')
open(out, 'w').write('\n'.join(s))
