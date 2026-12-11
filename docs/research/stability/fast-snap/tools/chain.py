#!/usr/bin/env python3
"""3.9r phase 1: the carve's chain on flat water, window by window: the lean asked, the body's lean, the path's turn rate,
the heading's turn rate, the slip, the twist, and the rate a banked turn at that lean and speed would have (g tan(lean) / V).
  python3 -I chain.py <flat jsonl> <cell name> ...        prints a Markdown table
"""
import json
import math
import sys

STEP = 1 / 60
wrap = lambda a: (a + 180) % 360 - 180
path, names = sys.argv[1], sys.argv[2:]
cells, cur = {}, None
for line in open(path):
    r = json.loads(line)
    if r.get('kind') == 'cell':
        cur = r['name']
        cells[cur] = {'rows': [], 'press': None, 'dir': None}
    elif r.get('kind') == 'ev' and cur and r['what'] == 'press':
        cells[cur]['press'] = r['tS']
        cells[cur]['dir'] = r.get('dir', 1)
    elif r.get('kind') == 'sn' and cur and r.get('at'):
        cells[cur]['rows'].append(r)
print('| ride | window s | speed m/s | lean asked ° | lean ° | banked-turn rate at that lean °/s | path turns °/s | heading turns °/s | slip ° | twist ° |')
print('|' + ' --- |' * 10)
for name in names:
    c = cells[name]
    t0, sgn = c['press'], -c['dir']
    rows = c['rows']
    for a, b in ((0, 0.25), (0.25, 0.5), (0.5, 0.75), (0.75, 1.0), (1.0, 1.25)):
        w = [r for r in rows if t0 + a - 1e-9 <= r['tS'] < t0 + b - 1e-9]
        if len(w) < 3:
            continue
        mean = lambda key: sum(sgn * r[key] for r in w) / len(w)
        v = sum(r['vW'] for r in w) / len(w)
        dt = (len(w) - 1) * STEP
        hd = sgn * sum(wrap(w[k]['hdg'] - w[k - 1]['hdg']) for k in range(1, len(w))) / dt
        cr = sgn * sum(wrap(w[k]['crs'] - w[k - 1]['crs']) for k in range(1, len(w))) / dt
        lean = mean('bank')
        ideal = math.degrees(9.81 * math.tan(math.radians(lean)) / v)
        print(f"| {name} | {a:g}–{b:g} | {v:.1f} | {mean('ask'):.0f} | {lean:.1f} | {ideal:.0f} | {cr:.0f} | {hd:.0f} | {mean('slip'):.1f} | {mean('twA'):.0f} |")
