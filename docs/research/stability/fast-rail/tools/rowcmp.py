"""3.9v phase 2: two runs' rows compared row for row, every kind, as text.

python3 -I rowcmp.py <file A> <file B>

Rows are paired in file order within each (kind, script, wave) stream, so no row is skipped and none is keyed away.
For the kinds that describe the process (control, built, done, weights) the differing fields are listed; every other
kind must be equal as text. Prints one JSON line: counts per kind and the first differences.
"""
import json
import sys
from collections import OrderedDict, defaultdict

META = {'control', 'built', 'done', 'weights'}


def streams(path):
    out = OrderedDict()
    with open(path) as fh:
        for line in fh:
            line = line.rstrip('\n')
            if not line.startswith('{'):
                continue
            d = json.loads(line)
            key = (d.get('kind'), d.get('script'), d.get('wave'))
            out.setdefault(key, []).append((line, d))
    return out


a, b = streams(sys.argv[1]), streams(sys.argv[2])
count = defaultdict(lambda: {'pairs': 0, 'equal': 0, 'differ': 0, 'onlyA': 0, 'onlyB': 0})
first = []
meta = defaultdict(set)
for key in list(a) + [k for k in b if k not in a]:
    ra, rb = a.get(key, []), b.get(key, [])
    kind = key[0]
    c = count[kind]
    n = min(len(ra), len(rb))
    c['onlyA'] += len(ra) - n
    c['onlyB'] += len(rb) - n
    for i in range(n):
        c['pairs'] += 1
        la, da = ra[i]
        lb, db = rb[i]
        if la == lb:
            c['equal'] += 1
            continue
        c['differ'] += 1
        fields = sorted({f for f in set(da) | set(db) if da.get(f) != db.get(f)})
        if kind in META:
            meta[kind].update(fields)
        elif len(first) < 4:
            first.append({'key': key, 'i': i, 'fields': {f: (da.get(f), db.get(f)) for f in fields[:5]}})
data = {k: v for k, v in count.items() if k not in META}
rows = sum(v['pairs'] for v in data.values())
equal = sum(v['equal'] for v in data.values())
only = sum(v['onlyA'] + v['onlyB'] for v in data.values())
print(json.dumps({'rows': rows, 'equal': equal, 'differ': rows - equal, 'unpaired': only,
                  'meta': {k: {'pairs': count[k]['pairs'], 'differ': count[k]['differ'], 'unpaired': count[k]['onlyA'] + count[k]['onlyB'], 'fields': sorted(meta[k])} for k in META if k in count},
                  'kinds': {k: v for k, v in sorted(data.items())}, 'first': first}, default=str))
