"""3.9u phase 1, a control: a script's rows in two variants' files of one seed are the same rows (the kinds both write).

usage: R39U=<scratch>/39u python3 -I same.py <script> <variant A> <variant B> [runs folder, default p1]
Compares, per seed, every row of the script whose kind is f, o, w, b, p, r, lc, s or summary, in order, as text.
"""
import json
import os
import sys

A = os.environ['R39U'].rstrip('/')
script, va, vb = sys.argv[1:4]
run = sys.argv[4] if len(sys.argv) > 4 else 'p1'
KINDS = {'f', 'o', 'w', 'b', 'p', 'r', 'lc', 's', 'summary'}


def rows(path):
    out = []
    for line in open(path):
        if f'"script":"{script}"' not in line or not line.startswith('{"kind":"'):
            continue
        kind = line[9:line.index('"', 9)]
        if kind in KINDS:
            out.append(line)
    return out


bad = 0
for s in range(1, 6):
    pa, pb = f'{A}/runs/{run}/{va}/big_s{s}.jsonl', f'{A}/runs/{run}/{vb}/big_s{s}.jsonl'
    if not (os.path.exists(pa) and os.path.exists(pb)):
        print(f'seed {s}: a file is missing')
        bad += 1
        continue
    ra, rb = rows(pa), rows(pb)
    n = sum(1 for x, y in zip(ra, rb) if x == y)
    ok = len(ra) == len(rb) == n
    bad += not ok
    print(f'seed {s}: {va} {len(ra)} rows, {vb} {len(rb)} rows, equal {n}: {"EQUAL" if ok else "DIFFER"}')
print('all equal' if not bad else f'{bad} seeds differ')
