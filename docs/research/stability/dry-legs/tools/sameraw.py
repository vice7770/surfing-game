"""3.8j control C6 (beside the report's own comparison): a full report's raw ride files against a reference run's, file for
file: the f, tw, stand and summary rows in order, every field (the report's labels come from these).

usage: python3 -I sameraw.py <run dir> <reference dir>
"""
import json
import os
import sys

KINDS = ('f', 'tw', 'stand', 'summary')
tot = same = files = 0
for name in sorted(os.listdir(sys.argv[2])):
    if not name.endswith('.jsonl') or name == 'rides.jsonl':
        continue
    pa = os.path.join(sys.argv[1], name)
    if not os.path.exists(pa):
        print(f'{name}: missing in the run')
        continue
    rows = lambda p: [d for d in (json.loads(l) for l in open(p)) if d.get('kind') in KINDS]  # noqa: E731
    a, b = rows(pa), rows(os.path.join(sys.argv[2], name))
    eq = sum(1 for i in range(min(len(a), len(b))) if a[i] == b[i])
    files += 1
    tot += max(len(a), len(b))
    same += eq
    if eq != max(len(a), len(b)):
        print(f'{name}: {eq} of {max(len(a), len(b))} rows identical')
print(f'{files} files, {same} of {tot} rows identical in order')
