"""3.8i part 2's control: a search or replay file's no-plan control ride (its rows without `rid`) against 3.8h's `bl` ride of
the same seed, wave and script, on every field the two rows share (the search probe is 3.6w's lineage, `bl`'s 3.8h's: the f
rows share all but the flows' margins, the o rows most fields). The stand row's time and every f and o row by tS.

usage: python3 -I ident_bl.py <search or replay file> <bl dir>
"""
import json
import sys
from collections import defaultdict

path, bl = sys.argv[1], sys.argv[2]
ctl = None
mine = defaultdict(lambda: defaultdict(dict))
for line in open(path):
    if line.startswith('{"kind":"control"'):
        ctl = json.loads(line)
        continue
    if not line.startswith(('{"kind":"f"', '{"kind":"o"', '{"kind":"stand"')):
        continue
    o = json.loads(line)
    if 'rid' in o:
        continue
    mine[o['script']][(o['kind'], o.get('tS', o.get('t')))] = o
ref = defaultdict(dict)
want = set(mine)
for line in open(f'{bl}/big_s{ctl["seed"]}.jsonl'):
    if not line.startswith(('{"kind":"f"', '{"kind":"o"', '{"kind":"stand"')):
        continue
    o = json.loads(line)
    if o.get('wave') != ctl['wave'] or o.get('script') not in want:
        continue
    ref[o['script']][(o['kind'], o.get('tS', o.get('t')))] = o
for script in sorted(mine):
    a, b = mine[script], ref[script]
    keys = sorted(set(a) | set(b), key=lambda k: (str(k[1]), k[0]))
    eq = tot = 0
    first = None
    skip = {'wave', 'sea'}
    for k in keys:
        x, y = a.get(k), b.get(k)
        tot += 1
        ok = x is not None and y is not None and all(x[f] == y[f] for f in set(x) & set(y) if f not in skip)
        eq += ok
        if not ok and first is None:
            first = (k, None if x is None or y is None else sorted(f for f in set(x) & set(y) if f not in skip and x[f] != y[f])[:6])
    print(f'{path.split("/")[-1]} s{ctl["seed"]} w{ctl["wave"]} {script}: {eq} of {tot} rows equal on the shared fields'
          + ('' if first is None else f'; first difference {first}'))
