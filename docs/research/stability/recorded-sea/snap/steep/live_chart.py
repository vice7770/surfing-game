"""Rebuild the matched early-tap comparison from the saved game traces."""
import gzip
import json

from readers import score
from wave import here


def chart(group):
    colors = ['#56697f', '#b84824', '#00766f']
    rides = group['rides'][:3]
    assert [r['id'] for r in rides] == ['tick80', 'rb25x15', 'face']
    assert [r['fell'] for r in rides] == [None, 1.65, None]
    label = ['No RB', 'Ordinary RB', 'RB with face balance']
    svg = ['<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="742" viewBox="0 0 1000 742" role="img" aria-labelledby="title desc">',
           '<title id="title">Canyon, seed 12. The same turn with three inputs</title>',
           '<desc id="desc">The ordinary RB tap ends in a fall at 1.65 seconds. Keeping face balance through RB turns the nose and the rider farther than steering alone.</desc>',
           '<rect width="1000" height="742" fill="#fafbf9"/>',
           '<g font-family="Helvetica, Arial, sans-serif" fill="#172f40">']
    def text(x, y, value, size=15, color='#172f40', weight=400, anchor='start'):
        svg.append(f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{size}" font-weight="{weight}" fill="{color}">{value}</text>')
    def line(x1, y1, x2, y2, color, width=1, dash=''):
        svg.append(f'<line x1="{x1}" x2="{x2}" y1="{y1}" y2="{y2}" stroke="{color}" stroke-width="{width}" {dash}/>')
    text(32, 38, "Canyon  /  One steep reversal", 26, weight=700)
    text(965, 36, 'Seed 12   ·   wave 4   ·   0.2 s R44   ·   60 Hz', 16, anchor='end')
    dashed = 'stroke-dasharray="7 5"'
    for i, x in enumerate([32, 202, 424]):
        line(x, 76, x+40, 76, colors[i], 3, '' if i else dashed)
        text(x+50, 81, label[i], 16, colors[i], 600)
    svg.append('<rect x="735" y="67" width="18" height="16" fill="#f3e4bf"/>')
    text(765, 81, 'RB held for 0.25 s', 16)
    panels = [
        ('Board heading change', -15, 75, [0,30,60], lambda r: score.unwrap(r['trace'], 0)),
        ('Rider course change', -5, 45, [0,15,30], lambda r: score.unwrap(r['trace'], 1)),
        ('Rider bank', -30, 75, [-20,0,20,40,60], lambda r:[e[9] for e in r['exposure']]),
    ]
    def x(i):
        return 88 + 4.8*i
    for j,(title, low, high, ticks, values) in enumerate(panels):
        top = 136 + j*185
        def y(v):
            return round(top + 136*(high-v)/(high-low), 2)
        text(32, top-10, title, 17, weight=600)
        svg.append(f'<rect x="{x(25)}" y="{top}" width="{x(40)-x(25)}" height="136" fill="#f3e4bf"/>')
        for tick in range(0,181,30):
            line(x(tick), top, x(tick), top+136, '#dce4e6')
            if j == 2:
                text(x(tick), top+160, f'{tick/60:g}', anchor='middle')
        for deg in ticks:
            line(x(0), y(deg), x(180), y(deg), '#92a7b3' if deg==0 else '#dce4e6')
            text(72,y(deg)+5,f'{deg}°',anchor='end')
        for i, ride in enumerate(rides):
            data = values(ride)[:181]
            assert low <= min(data) and max(data) <= high
            points = ' '.join(f'{x(k):.1f},{y(v)}' for k,v in enumerate(data))
            dash = '' if i else dashed
            svg.append(f'<polyline points="{points}" stroke="{colors[i]}" stroke-width="3" stroke-linejoin="round" {dash} fill="none"/>')
            if i == 1:
                last = len(data)-1
                svg.append(f'<circle cx="{x(last)}" cy="{y(data[-1])}" r="5" fill="{colors[i]}"/>')
                if j == 2:
                    text(x(last)+14,y(data[-1])+5,'Fall at 1.65 s',15,colors[i],600)
    text(520, 691, 'Seconds after reversal', 16, anchor='middle')
    text(32, 723, 'Positive angles point into the turn. All three rides hold Compress and centre the stick at 1.33 s.', 15, '#465e6a')
    return '\n'.join([*svg,'</g></svg>',''])


if __name__ == '__main__':
    with gzip.open(here/'live-pairs.jsonl.gz') as f:
        group, = (g for g in map(json.loads,f) if g['stage']=='game' and g['seed']==12
                  and g['climb']==.2 and g['target']==44)
    (here/'live-turn.svg').write_text(chart(group))
