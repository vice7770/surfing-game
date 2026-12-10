"""3.9q phase 8 (b), amendment P.2: the control. Every `hisway` row of the phase 8 run (and the `weights` row) against
p2's `sl/A0` run on the same seed, byte for byte, the new `pl` rows left out.

usage: python3 -I p8control.py <runs dir> <seed> [<seed> ...]      files <runs>/p8/A0/big_s<seed>.jsonl, <runs>/p2/sl/A0/...
"""
import json
import os
import sys

root = sys.argv[1]


def rows(path):
    out = []
    for line in open(path):
        line = line.rstrip('\n')
        if line.startswith('{"kind":"weights"'):
            out.append(line)
            continue
        if '"script":"hisway"' not in line:
            continue
        d = json.loads(line)
        if d.get('script') != 'hisway' or d['kind'] == 'pl':
            continue
        out.append(line)
    return out


ok = True
for seed in sys.argv[2:]:
    a = rows(os.path.join(root, 'p2', 'sl', 'A0', f'big_s{seed}.jsonl'))
    b = rows(os.path.join(root, 'p8', 'A0', f'big_s{seed}.jsonl'))
    diff = sum(1 for x, y in zip(a, b) if x != y) + abs(len(a) - len(b))
    first = next((i for i, (x, y) in enumerate(zip(a, b)) if x != y), None)
    kinds = {}
    for x in b:
        k = json.loads(x)['kind']
        kinds[k] = kinds.get(k, 0) + 1
    print(f'seed {seed}: p2 {len(a)} rows, p8 {len(b)} rows, differing {diff}; kinds {kinds}')
    if first is not None:
        print('  first difference:', a[first][:200], '|', b[first][:200])
    ok = ok and diff == 0 and len(a) > 0
print('CONTROL', 'PASSES' if ok else 'FAILS')
