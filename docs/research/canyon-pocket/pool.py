# Pools pocket-probe rows: the felt face's slope half-way up, and at its steepest, by distance along the crest ahead of the
# white's leading edge, while that edge is moving. usage: pool.py <label>=<file>[,<file>...] ...
import json, sys
from collections import defaultdict
def q(v, p):
    v = sorted(v); k = (len(v) - 1) * p; i = int(k); j = min(i + 1, len(v) - 1)
    return v[i] + (v[j] - v[i]) * (k - i)
for arg in sys.argv[1:]:
    label, files = arg.split('=')
    at = defaultdict(list); last = {}
    for k, path in enumerate(files.split(',')):
        for line in open(path):
            r = json.loads(line)
            if r['kind'] != 'f' or not r['faces'] or r['faces'][0]['H'] < 1.0: continue
            key = (k, r['id']); prev = last.get(key); last[key] = r
            if prev is None or r['t'] - prev['t'] > 0.35 or (r['front'] - prev['front']) * r['way'] < 0.2: continue
            for f in r['faces']:
                if f['H'] >= 1.0 and f['half'] is not None: at[f['d']].append((f['half'], f['max'], f['H']))
    print(label, '| metres ahead: half-way up median (p10-p90) / steepest median (p90) | n')
    for d in (0, 2, 4, 6, 8, 10, 12):
        v = at[d]; h = [x[0] for x in v]; m = [x[1] for x in v]
        print(f"  {d:2d} m: {q(h,.5):.1f} ({q(h,.1):.1f}-{q(h,.9):.1f}) / {q(m,.5):.1f} ({q(m,.9):.1f})  H {q([x[2] for x in v],.5):.2f}  n {len(v)}")
