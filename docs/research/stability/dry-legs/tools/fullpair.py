"""3.8j: the full report's own turn and speed, paired ride for ride against a reference full report: the course change
toward the steer by +1.0 s (the report's `course10`, tS 2.0) and the speed through the water (vW, the f rows) at tS 2.0 and
3.0, by group and stance, on the rides up then in both.

usage: python3 -I fullpair.py <run dir> <reference dir>
"""
import json
import os
import statistics as st
import sys
from collections import defaultdict


def rides(d):
    return {json.loads(l)['id']: json.loads(l) for l in open(os.path.join(d, 'rides.jsonl'))}


def vw(d):
    out = defaultdict(dict)
    for name in os.listdir(d):
        if not name.endswith('.jsonl') or name == 'rides.jsonl':
            continue
        if name.startswith('tw-'):
            rid = name[:-6].replace('_', ':')
            for l in open(os.path.join(d, name)):
                if l.startswith('{"kind":"f"'):
                    r = json.loads(l)
                    out[rid][round(r['tS'], 3)] = r['vW']
            continue
        group, seed = name[:-6].split('_')
        for l in open(os.path.join(d, name)):
            if l.startswith('{"kind":"f"'):
                r = json.loads(l)
                out[f'{group}:{seed}:w{r["wave"]}:{r["script"]}'][round(r['tS'], 3)] = r['vW']
    return out


a, b = rides(sys.argv[1]), rides(sys.argv[2])
va, vb = vw(sys.argv[1]), vw(sys.argv[2])
cells = defaultdict(lambda: defaultdict(list))
for k, r in b.items():
    if k not in a or not r['stood'] or not a[k]['stood']:
        continue
    stance = r['script'].split(':')[0]
    key = (r['group'], stance)
    if r.get('course10') is not None and a[k].get('course10') is not None:
        cells[key]['course10'].append(a[k]['course10'] - r['course10'])
    for t in (2.0, 3.0):
        x, y = va[k].get(t), vb[k].get(t)
        if x is not None and y is not None:
            cells[key][f'vW{t}'].append(x - y)
for key in sorted(cells):
    c = cells[key]
    print(f'{key[0]:9s} {key[1]:9s} ' + ' | '.join(f'{m} {st.median(v):+.2f} (n {len(v)}, up {sum(1 for x in v if x > 0)})' for m, v in sorted(c.items()) if v))
