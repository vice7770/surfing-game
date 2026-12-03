"""3.8q (3.8n's, copied unchanged): 3.8n: two runs' rows compared ride by ride on the fields both carry (f and o rows; w too when both have it), per seed file.

usage: [KINDS=f,o,w] [SCRIPTS=a,b] [SEEDS=1,2,3] [GROUP=big] python3 -I samerows.py <run dir> <reference dir>
Prints, per seed and kind, the rows compared, those identical on every shared field, and the first differing row.
"""
import json
import os
import sys

KINDS = os.environ.get('KINDS', 'f,o').split(',')
SCRIPTS = set(filter(None, os.environ.get('SCRIPTS', '').split(',')))
SEEDS = os.environ.get('SEEDS', '1,2,3').split(',')
GROUP = os.environ.get('GROUP', 'big')


def rows(path):
    out = {}
    if not os.path.exists(path):
        return None
    for line in open(path):
        if not line.startswith('{"kind":"'):
            continue
        k = line[9:line.index('"', 9)]
        if k not in KINDS:
            continue
        d = json.loads(line)
        if SCRIPTS and d.get('script') not in SCRIPTS:
            continue
        out[(k, d.get('script'), d.get('wave'), d.get('tS'))] = d
    return out


run, ref = sys.argv[1], sys.argv[2]
tot = same = 0
for s in SEEDS:
    a, b = rows(f'{run}/{GROUP}_s{s}.jsonl'), rows(f'{ref}/{GROUP}_s{s}.jsonl')
    if a is None or b is None:
        print(f's{s}: missing ({"run" if a is None else "ref"})')
        continue
    for kind in KINDS:
        keys = sorted((k for k in b if k[0] == kind), key=str)
        n = eq = 0
        first = None
        miss = sum(1 for k in keys if k not in a)
        for k in keys:
            if k not in a:
                continue
            x, y = a[k], b[k]
            common = [f for f in y if f in x]
            n += 1
            if all(x[f] == y[f] for f in common):
                eq += 1
            elif first is None:
                first = (k, [f for f in common if x[f] != y[f]][:6])
        extra = sum(1 for k in a if k[0] == kind and k not in b)
        tot += n
        same += eq
        print(f's{s} {kind}: {eq} of {n} rows identical on the shared fields; in the reference only {miss}; in the run only {extra}' + (f'; first difference {first}' if first else ''))
print(f'all: {same} of {tot}')
