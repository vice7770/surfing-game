"""3.9m's controls (REGISTRATION.md §2): two probe row files compared row for row, with named fields set aside.

usage: python3 -I same.py <a.jsonl> <b.jsonl> [field ...]
  A field 'kind.name' is set aside on rows of that kind only ('control.knobs'); a bare 'name' on every row.
  Prints the counts by kind, the first differing rows, and EQUAL or DIFFER.
"""
import json
import sys
from collections import Counter

a_path, b_path, *skip = sys.argv[1:]


def clean(row):
    for f in skip:
        if '.' in f:
            kind, name = f.split('.', 1)
            if row.get('kind') == kind:
                row.pop(name, None)
        else:
            row.pop(f, None)
    return row


a = [clean(json.loads(l)) for l in open(a_path)]
b = [clean(json.loads(l)) for l in open(b_path)]
kinds = Counter(r.get('kind') for r in a)
equal = sum(1 for x, y in zip(a, b) if x == y)
print(f'{a_path.split("/runs/")[-1]}: {len(a)} rows; {b_path.split("/runs/")[-1]}: {len(b)} rows; equal {equal} of {min(len(a), len(b))}')
print('  kinds: ' + ', '.join(f'{k} {n}' for k, n in sorted(kinds.items(), key=lambda kv: str(kv[0]))))
shown = 0
for i, (x, y) in enumerate(zip(a, b)):
    if x != y and shown < 3:
        keys = sorted(k for k in set(x) | set(y) if x.get(k) != y.get(k))
        print(f'  row {i} ({x.get("kind")}): differs in {keys[:12]}')
        shown += 1
print('EQUAL' if equal == len(a) == len(b) else 'DIFFER')
