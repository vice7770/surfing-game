"""3.8i control (REGISTRATION.md §4): an arm's rows before the release against the reference's, ride by ride.

usage: [REL=3.0] [KINDS=f,o,w,b] [SEEDS=1,2,3] python3 -I same_pre.py <arm run dir> <reference run dir>

Per ride (seed, wave, script) and row kind, the rows with tS < REL in both, keyed by tS: equal on every field the
reference's row has (the arm's probe prints a few more). Then, per ride, the first tS at which any row of any kind differs
(or is present in one run only), so the knob's first action can be read against REL.
"""
import json
import os
import sys
from collections import defaultdict

REL = float(os.environ.get('REL', 3.0))
KINDS = os.environ.get('KINDS', 'f,o,w,b').split(',')
SEEDS = [int(x) for x in os.environ.get('SEEDS', '1,2,3').split(',')]


def rows(p):
    out = defaultdict(dict)
    for line in open(p):
        if not line.startswith('{"kind":"'):
            continue
        d = json.loads(line)
        if d['kind'] not in KINDS or 'script' not in d:
            continue
        out[(d['wave'], d['script'])][(d['kind'], d['tS'])] = d
    return out


tot_rows = eq_rows = rides_eq = rides = 0
early = []
firsts = []
for s in SEEDS:
    pa, pb = f'{sys.argv[1]}/big_s{s}.jsonl', f'{sys.argv[2]}/big_s{s}.jsonl'
    if not (os.path.exists(pa) and os.path.exists(pb)):
        continue
    A, B = rows(pa), rows(pb)
    for key in sorted(set(A) | set(B), key=str):
        a, b = A.get(key, {}), B.get(key, {})
        rides += 1
        pre_ok = True
        first = None
        for k in sorted(set(a) | set(b), key=lambda x: (x[1], x[0])):
            ra, rb = a.get(k), b.get(k)
            same = ra is not None and rb is not None and all(f in ra and ra[f] == v for f, v in rb.items())
            if k[1] < REL - 1e-9:
                if rb is not None:
                    tot_rows += 1
                    eq_rows += same
                if not same:
                    pre_ok = False
            if not same and first is None:
                first = k[1]
        rides_eq += pre_ok
        if not pre_ok:
            early.append(f'big:s{s}:w{key[0]}:{key[1]} first difference at tS {first}')
        if first is not None:
            firsts.append(first)
print(f'{sys.argv[1]} against {sys.argv[2]}: rows before REL {REL}: {eq_rows} of {tot_rows} equal on the reference\'s fields; '
      f'rides equal before REL: {rides_eq} of {rides}')
if firsts:
    print(f'  rides that differ at all: {len(firsts)}; the earliest first difference at tS {min(firsts)}; first differences before REL: {len(early)}')
for e in early[:20]:
    print('   ', e)
