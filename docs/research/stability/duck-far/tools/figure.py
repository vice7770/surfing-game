"""3.9k part 6: the picture for Vicente. The board's pitch and depth over time through one far-out dive on the Canyon,
beside a dive on flat water. Writes an SVG (no plotting library here); `qlmanage -t -s 1400 -o <dir> <svg>` makes the PNG.

usage: python3 -I figure.py <sea rows.jsonl> <seed> <set> <variant> <flat rows.jsonl> <flat variant> <out.svg>
"""
import json
import sys

sea_path, seed, set_id, variant, flat_path, flat_variant, out = sys.argv[1:8]
seed, set_id = int(seed), int(set_id)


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


sea, sea_dx = load(sea_path, lambda r: r.get('seed') == seed and r.get('set') == set_id and r.get('v') == variant)
flat, flat_dx = load(flat_path, lambda r: r.get('v') == flat_variant)

W, H = 1400, 1400
T0, T1 = -1.0, 6.0
panels = {
    # (column, row): (x0, y0, w, h)
    (0, 0): (110, 150, 560, 470), (1, 0): (790, 150, 560, 470),
    (0, 1): (110, 760, 560, 470), (1, 1): (790, 760, 560, 470),
}
PITCH = (-60.0, 90.0)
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
for col, (rows, dx, title) in enumerate([(sea, sea_dx, 'The Canyon, far out'), (flat, flat_dx, 'Flat water')]):
    t_end, lab = ends(dx)
    sx, sy = frame(col, 0, PITCH, [-60, -30, 0, 30, 60, 90], 'pitch, degrees (+ nose up)', f'{title}: the board\'s pitch')
    if col == 0:
        line(sx, sy, [(r['t'], r['slope']) for r in rows], SURF, 2, '3,4', PITCH)
    line(sx, sy, [(r['t'], r['pit']) for r in rows], '#222', 3, None, PITCH)
    event(sx, (col, 0), t_end, lab)
    event(sx, (col, 0), lie(dx), 'lying again', '#2e7d32', 46)
    sx, sy = frame(col, 1, DEPTH, [-0.5, 0, 0.5, 1.0, 1.5, 2.0], 'depth under the surface, m', f'{title}: how deep the board is')
    line(sx, sy, [(r['t'], r['dN']) for r in rows], NOSE, 2.5, None, DEPTH)
    line(sx, sy, [(r['t'], r['dM']) for r in rows], DECK, 3, None, DEPTH)
    line(sx, sy, [(r['t'], r['dT']) for r in rows], TAIL, 2.5, None, DEPTH)
    event(sx, (col, 1), t_end, lab)
    event(sx, (col, 1), lie(dx), 'lying again', '#2e7d32', 46)

# Legends.
lx, ly = 110, 690
for color, label, dash in [('#222', 'board pitch', None), (SURF, 'the water surface\'s slope along the board (Canyon)', '3,4')]:
    svg.append(f'<line x1="{lx}" y1="{ly}" x2="{lx + 40}" y2="{ly}" stroke="{color}" stroke-width="3"' + (f' stroke-dasharray="{dash}"' if dash else '') + '/>')
    text(lx + 50, ly + 6, label, 18)
    lx += 260 if label == 'board pitch' else 0
lx, ly = 110, 1300
for color, label in [(NOSE, 'nose'), (DECK, 'middle of the deck'), (TAIL, 'tail')]:
    svg.append(f'<line x1="{lx}" y1="{ly}" x2="{lx + 40}" y2="{ly}" stroke="{color}" stroke-width="3"/>')
    text(lx + 50, ly + 6, label, 18)
    lx += 250
svg.append(f'<rect x="{lx}" y="{ly - 10}" width="40" height="20" fill="#f1ead8"/>')
text(lx + 50, ly + 6, 'the press (1.5 s)', 18)
text(110, 60, 'The duck dive far out on the big wave, against the same dive on flat water', 28, 'start', 'bold')
sub = f'Today\'s water (T), seed {seed}, {variant}. Flat: {flat_variant.replace("flat ", "").replace("@", " s press, from ")}.'
text(110, 98, sub, 19, fill='#444')
svg.append('</svg>')
open(out, 'w').write('\n'.join(svg))
print(f'{out}: {len(sea)} Canyon rows, {len(flat)} flat rows; ends {ends(sea_dx)} / {ends(flat_dx)}')
