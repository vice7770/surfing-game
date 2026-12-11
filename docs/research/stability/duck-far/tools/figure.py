"""3.9k part 6: the picture for Vicente. The board's pitch and depth over time through far-out dives on the Canyon, beside a
dive on flat water: one row per dive, pitch on the left, depth on the right. Writes an SVG (no plotting library here);
`qlmanage -t -s 1400 -o <dir> <svg>` makes the PNG.

usage: python3 -I figure.py <out.svg> <flat rows.jsonl> <flat variant> [<sea rows.jsonl> <seed> <set> <variant> <title>]...
The Canyon dives come first, the flat dive last.
"""
import json
import sys

out, flat_path, flat_variant = sys.argv[1:4]
picks = [sys.argv[i:i + 5] for i in range(4, len(sys.argv), 5)]


def load(path, pick):
    series, summary = [], None
    for line in open(path):
        r = json.loads(line)
        if not pick(r):
            continue
        if r['kind'] == 'ds':
            series.append(r)
        elif r['kind'] == 'dx':
            summary = r
    series.sort(key=lambda r: r['t'])
    return series, summary


cases = []
for path, seed, set_id, variant, title in picks:
    rows, dx = load(path, lambda r, s=int(seed), k=int(set_id), v=variant: r.get('seed') == s and r.get('set') == k and r.get('v') == v)
    cases.append((rows, dx, title, True))
rows, dx = load(flat_path, lambda r: r.get('v') == flat_variant)
cases.append((rows, dx, 'Flat water: ' + flat_variant.replace('flat ', '').replace('@', ' s press, from '), False))

N = len(cases)
PH, GAP, TOP = (270, 130, 150) if N <= 3 else (190, 108, 150)
W, H = 1400, TOP + N * (PH + GAP) + 50
T0, T1 = -1.0, 8.0
panels = {}
for i in range(N):
    y = TOP + i * (PH + GAP)
    panels[(0, i)] = (110, y, 560, PH)
    panels[(1, i)] = (790, y, 560, PH)
PITCH = (-90.0, 90.0)
DEPTH = (-0.5, 2.0)
svg = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" font-family="Helvetica, Arial, sans-serif">',
       f'<rect width="{W}" height="{H}" fill="white"/>']


def text(x, y, s, size=20, anchor='start', weight='normal', fill='#222'):
    s = s.replace('&', '&amp;').replace('<', '&lt;')
    svg.append(f'<text x="{x:.1f}" y="{y:.1f}" font-size="{size}" text-anchor="{anchor}" font-weight="{weight}" fill="{fill}">{s}</text>')


def frame(col, row, ylim, yticks, ylabel, title):
    x0, y0, w, h = panels[(col, row)]
    sx = lambda t: x0 + (t - T0) / (T1 - T0) * w
    sy = lambda v: y0 + h - (v - ylim[0]) / (ylim[1] - ylim[0]) * h
    # The press (0-1.5 s) shaded.
    svg.append(f'<rect x="{sx(0):.1f}" y="{y0}" width="{sx(1.5) - sx(0):.1f}" height="{h}" fill="#f1ead8"/>')
    for v in yticks:
        svg.append(f'<line x1="{x0}" y1="{sy(v):.1f}" x2="{x0 + w}" y2="{sy(v):.1f}" stroke="{"#999" if v == 0 else "#e4e4e4"}" stroke-width="{1.5 if v == 0 else 1}"/>')
        text(x0 - 10, sy(v) + 6, f'{v:g}', 17, 'end', fill='#555')
    for t in range(int(T0), int(T1) + 1):
        svg.append(f'<line x1="{sx(t):.1f}" y1="{y0 + h}" x2="{sx(t):.1f}" y2="{y0 + h + 6}" stroke="#777"/>')
        text(sx(t), y0 + h + 26, f'{t:g}', 17, 'middle', fill='#555')
    svg.append(f'<rect x="{x0}" y="{y0}" width="{w}" height="{h}" fill="none" stroke="#777"/>')
    text(x0 + w / 2, y0 + h + 52, 'seconds from the press', 18, 'middle', fill='#444')
    svg.append(f'<text transform="translate({x0 - 62},{y0 + h / 2}) rotate(-90)" font-size="18" text-anchor="middle" fill="#444">{ylabel}</text>')
    text(x0, y0 - 14, title, 21, 'start', 'bold')
    return sx, sy


def line(sx, sy, pts, color, width=2.5, dash=None, ylim=None):
    pts = [(t, v) for t, v in pts if T0 <= t <= T1 and v is not None]
    if ylim:
        pts = [(t, min(ylim[1], max(ylim[0], v))) for t, v in pts]
    if len(pts) < 2:
        return
    d = ' '.join(f'{sx(t):.1f},{sy(v):.1f}' for t, v in pts)
    svg.append(f'<polyline points="{d}" fill="none" stroke="{color}" stroke-width="{width}"' + (f' stroke-dasharray="{dash}"' if dash else '') + ' stroke-linejoin="round"/>')


def event(sx, row_col, t, label, color='#b03030', dy=22):
    x0, y0, w, h = panels[row_col]
    if t is None or not (T0 <= t <= T1):
        return
    svg.append(f'<line x1="{sx(t):.1f}" y1="{y0}" x2="{sx(t):.1f}" y2="{y0 + h}" stroke="{color}" stroke-width="2" stroke-dasharray="6,4"/>')
    right = sx(t) > x0 + w - 190
    text(sx(t) + (-6 if right else 6), y0 + dy, label, 17, 'end' if right else 'start', fill=color)


def ends(dx):
    if not dx or dx.get('endAfterLetGo') is None:
        return None, None
    return 1.5 + dx['endAfterLetGo'], {'hand-back': 'handed back: climbing on', 'timeout': 'time-out: hands off', 'grip-lost': 'grip lost'}.get(dx['end'], dx['end'])


def lie(dx):
    return None if not dx or dx.get('lieAfterLetGo') is None else 1.5 + dx['lieAfterLetGo']


NOSE, DECK, TAIL, SURF = '#1f5fbf', '#2e8b57', '#c0582a', '#777'
for i, (rows, dx, title, canyon) in enumerate(cases):
    t_end, lab = ends(dx)
    sx, sy = frame(0, i, PITCH, [-90, -45, 0, 45, 90], 'pitch, ° (+ nose up)', f'{title}: pitch')
    if canyon:
        line(sx, sy, [(r['t'], r['slope']) for r in rows], SURF, 2, '3,4', PITCH)
    line(sx, sy, [(r['t'], r['pit']) for r in rows], '#222', 3, None, PITCH)
    event(sx, (0, i), t_end, lab)
    event(sx, (0, i), lie(dx), 'lying again', '#2e7d32', 46)
    sx, sy = frame(1, i, DEPTH, [-0.5, 0, 0.5, 1.0, 1.5, 2.0], 'depth, m', 'depth under the surface')
    line(sx, sy, [(T0, 0.45), (T1, 0.45)], '#8a2be2', 1.5, '8,5', DEPTH)
    if i == 0:
        text(sx(T0) + 8, sy(0.45) - 6, 'hand-back needs the deck above 0.45 m', 15, fill='#8a2be2')
    line(sx, sy, [(r['t'], r['dN']) for r in rows], NOSE, 2.5, None, DEPTH)
    line(sx, sy, [(r['t'], r['dM']) for r in rows], DECK, 3, None, DEPTH)
    line(sx, sy, [(r['t'], r['dT']) for r in rows], TAIL, 2.5, None, DEPTH)
    event(sx, (1, i), t_end, lab)
    event(sx, (1, i), lie(dx), 'lying again', '#2e7d32', 46)

# Legends.
lx, ly = 110, H - 40
for color, label, dash in [('#222', 'board pitch', None), (SURF, 'water surface slope', '3,4'), (NOSE, 'nose', None), (DECK, 'deck middle', None), (TAIL, 'tail', None)]:
    svg.append(f'<line x1="{lx}" y1="{ly}" x2="{lx + 36}" y2="{ly}" stroke="{color}" stroke-width="3"' + (f' stroke-dasharray="{dash}"' if dash else '') + '/>')
    text(lx + 44, ly + 6, label, 18)
    lx += 70 + 10 * len(label)
svg.append(f'<rect x="{lx}" y="{ly - 10}" width="36" height="20" fill="#f1ead8"/>')
text(lx + 44, ly + 6, 'the press (1.5 s)', 18)
text(110, 60, 'The duck dive far out on the big wave, against the same dive on flat water', 28, 'start', 'bold')
text(110, 98, "The Canyon, Big. T: today's water; K: the kinematic flow. Each row is one dive; time from the press.", 19, fill='#444')
svg.append('</svg>')
open(out, 'w').write('\n'.join(svg))
print(f'{out}: ' + '; '.join(f'{c[2]}: {len(c[0])} rows, end {ends(c[1])}' for c in cases))
