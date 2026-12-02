"""3.8h's control (copied for 3.8j, then for 3.8l unchanged; KINDS=f,o,w,b compares 3.8j's b rows too): a run's f, o and w rows against a reference run's, per seed, in order, on every field the reference's row
has (the reference's probe is older and prints fewer columns; a field it prints must be equal, and present, in the run's).
The b rows (this round's) are not compared; they have no reference.

usage: [SEEDS=1,2,3] [KINDS=f,o,w] python3 -I samerows.py <run dir> <reference dir>   (KINDS=f,o,w,b to compare this round's b rows too)
"""
import json
import os
import sys

SEEDS = [int(s) for s in os.environ.get('SEEDS', '1,2,3').split(',')]
GROUP = os.environ.get('GROUP', 'big')
KINDS = tuple('{"kind":"%s"' % k for k in os.environ.get('KINDS', 'f,o,w').split(','))


def rows(p):
    out = []
    for line in open(p):
        if not line.startswith(KINDS):
            continue
        d = json.loads(line)
        if 'script' not in d:
            continue
        out.append(d)
    return out


tot = same = 0
for s in SEEDS:
    a = rows(f'{sys.argv[1]}/{GROUP}_s{s}.jsonl')
    b = rows(f'{sys.argv[2]}/{GROUP}_s{s}.jsonl')
    n = min(len(a), len(b))
    eq = 0
    first = None
    for i in range(n):
        ok = all(k in a[i] and a[i][k] == v for k, v in b[i].items())
        eq += ok
        if not ok and first is None:
            first = i
    print(f'seed {s}: run {len(a)} rows, reference {len(b)}, equal in order on the reference\'s fields {eq}'
          + ('' if first is None else f'; first difference at row {first}: {b[first].get("kind")} {b[first].get("script")} w{b[first].get("wave")} tS {b[first].get("tS")}: '
             + ', '.join(f'{k} {a[first].get(k)} vs {v}' for k, v in b[first].items() if a[first].get(k) != v)[:300]))
    tot += max(len(a), len(b))
    same += eq
print(f'all: {same} of {tot} rows equal')
