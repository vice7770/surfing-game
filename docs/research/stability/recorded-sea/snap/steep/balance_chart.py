"""Draw the matched seed 6 turns from recorded intervals only."""
import gzip
import json
import sys

from balance_review import equivalent, here

INK, DIM, GRID = '#122e41', '#486474', '#dfe7ea'
CONTROL, EARLY, LATE = '#647883', '#c44920', '#007a79'
WIDTH, HEIGHT = 460, 110
svg = ['<svg xmlns="http://www.w3.org/2000/svg" width="1180" height="891" viewBox="0 0 1180 891">',
       '<title>Canyon on seed 6, wave 2. Two adjacent approaches with and without RB.</title>',
       '<desc>The early R55 tap swings between both twist limits, loses capture margin and falls. '
       'The delayed R54 fall toward the nose comes later than this window.</desc>',
       '<rect width="1180" height="891" fill="white"/>',
       '<g font-family="Helvetica Neue,Arial,sans-serif">']


def text(x, y, label, size=16, color=INK, bold=400, align='start'):
    svg.append(f'<text x="{x}" y="{y}" text-anchor="{align}" font-size="{size}" fill="{color}" font-weight="{bold}">{label}</text>')


def path(points, color, width=1, dash=''):
    coords = ' '.join(f'{x:.2f},{y:.2f}' for x, y in points)
    style = f' stroke-dasharray="{dash}"' if dash else ''
    svg.append(f'<polyline points="{coords}" stroke="{color}" stroke-width="{width}" fill="none" stroke-linejoin="round"{style}/>')


def panel(rides, left, target):
    def x(i):
        return left + WIDTH * (i-20) / 64

    text(left, 125, f'R{target}', 22, INK, 700)
    lost = rides['rb37x15' if target == 54 else 'rb25x15']
    assert lost['fall']['test'] == ('capture' if target == 54 else 'posture')
    label = 'Later tap fell toward the nose' if target == 54 else 'Early tap failed the posture test'
    text(left+61, 124, f"{label} at +{lost['fell']:.3f} s", 17, LATE if target == 54 else EARLY, 550)
    axes = [
        ('Equivalent twist command per tick  ·  N·m', [-100, 0, 100], lambda r, i: equivalent(r['trace'], i)),
        ('Rider bank  ·  degrees', [0, 35, 70], lambda r, i: r['exposure'][i][9]),
        ('Contact force  ·  body weights', [0, .7, 1.4], lambda r, i: r['exposure'][i][10]),
        ('Capture margin  ·  smaller of the two axes', [0, .5, 1], lambda r, i: r['trace'][i][4])]
    for k, (title, labels, value) in enumerate(axes):
        top = 178 + 163*k
        bottom = top + HEIGHT

        def y(v):
            assert labels[0] - 1e-5 <= v <= labels[-1] + 1e-5
            return bottom - HEIGHT * (v-labels[0])/(labels[-1]-labels[0])

        text(left, top-14, title, 17, INK, 550)
        for v in labels:
            path([(left, y(v)), (left+WIDTH, y(v))], GRID if v else '#afbec6')
            text(left-10, y(v)+5, f'{v:g}', 14, DIM, 400, 'end')
        for i in [20, 30, 40, 52, 60, 70, 80]:
            color = EARLY if i == 40 else LATE if i == 52 else GRID
            path([(x(i), top), (x(i), bottom)], color, 1.25, '3 4' if color != GRID else '')
            if k == 3:
                text(x(i), bottom+23, str(i), 15, DIM if color == GRID else color, 500, 'middle')
        for arm, color in [('tick80', CONTROL), ('rb37x15', LATE), ('rb25x15', EARLY)]:
            ride = rides[arm]
            end = min(84, len(ride['trace'])-1)
            points = [(x(i), y(value(ride, i))) for i in range(20, end+1)]
            path(points, color, 2 if arm == 'tick80' else 3, '6 4' if arm == 'tick80' else '')
            if end < 84:
                a, b = points[-1]
                svg.append(f'<circle cx="{a}" cy="{b}" r="4.3" fill="{color}"/>')
    text(left+WIDTH/2, 828, 'Ticks after reversal at 60 Hz', 16, DIM, 500, 'middle')


text(54, 46, 'The early tap sends R55 from one twist limit to the other', 29, INK, 700)
for pos, label, color in [(55, 'No RB', CONTROL), (190, 'Early RB  ·  25–39', EARLY), (416, 'Later RB  ·  37–51', LATE)]:
    path([(pos, 76), (pos+35, 76)], color, 3, '6 4' if color == CONTROL else '')
    text(pos+47, 82, label, 17, color, 550)
text(655, 82, 'Vertical markers show the first step after each tap.', 17, DIM)
with gzip.open(here/'lineup-pairs.jsonl.gz', 'rt') as f:
    data = [json.loads(line) for line in f]
for left, target in [(94, 54), (655, 55)]:
    group, = (g for g in data if (g['seed'], g['wave'], g['climb'], g['target']) == (6, 2, .2, target))
    panel({r['id']: r for r in group['rides']}, left, target)
text(54, 870, 'Seed 6, wave 2   /   Climb at 0.2 s   /   The dots mark the last standing sample. The R54 fall occurs beyond the chart.', 16, DIM)
svg.extend(['</g>', '</svg>'])
chart = here/'balance.svg'
content = '\n'.join(svg)+'\n'
if '--write' in sys.argv:
    chart.write_text(content)
else:
    assert chart.read_text() == content, chart
