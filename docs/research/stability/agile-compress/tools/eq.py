"""3.8b: two runs' rides equal in every f, o and w row field? usage: eq.py <run a> <run b>"""
import json, sys
from collections import defaultdict
def rides(run):
    out = defaultdict(list)
    for s in (1, 2, 3):
        for l in open(f'{run}/big_s{s}.jsonl'):
            if l.startswith('{"kind":"f"') or l.startswith('{"kind":"o"') or l.startswith('{"kind":"w"'):
                d = json.loads(l)
                if 'script' in d: out[(s, d['script'], d['wave'])].append(l)
    return out
a, b = rides(sys.argv[1]), rides(sys.argv[2])
shared = set(a) & set(b)
same = sum(1 for k in shared if a[k] == b[k])
rows = sum(len(a[k]) for k in shared)
print(f'shared rides {len(shared)} (a {len(a)}, b {len(b)}); equal {same}; rows {rows}')
for k in sorted(shared):
    if a[k] != b[k]:
        print('differs', k); break
