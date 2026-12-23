"""The turns an arm loses or saves against another: which surfers, when, and the last moments. python3 -I lost.py <base> <arm> <s> files…"""
import json, sys, collections
base, arm, T = sys.argv[1], sys.argv[2], float(sys.argv[3]); B = collections.defaultdict(dict)
for f in sys.argv[4:]:
    for l in open(f):
        r = json.loads(l)
        if r['kind'] != 'approach' or not r['plan'] or r['end'] == 'cut off': continue
        p = r['plan']; B[(f.split('/')[-1][:-6], r['wave'], r['x'], p['dir'], p.get('stance') or 'R2', p['t0'], p.get('from', .2))].setdefault(r['face'], r)
up = lambda r: r['end'] != 'fell' or r['up'] >= T
for k, v in sorted(B.items()):
    if base not in v or arm not in v or up(v[base]) == up(v[arm]): continue
    a, b = v[base], v[arm]; print(k, 'LOST' if up(a) else 'saved', f"{a['up']:.2f} -> {b['up']:.2f}", 'at 0.2 s: %.1f m/s, %.1f m ahead' % (a['climb'][2][2], a['climb'][2][6] or 0))
