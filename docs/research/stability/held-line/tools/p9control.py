"""3.9q phase 9, amendment Q.2: the control. Every `hisway` row of the phase 9 run (its `pl` rows included) and the
`weights` row against phase 8's run on the same seed, byte for byte, zero tolerance.

usage: python3 -I p9control.py <runs dir> <seed> [<seed> ...]      files <runs>/p9/A0/big_s<seed>.jsonl, <runs>/p8/A0/...
Phase 10 (amendment R): RUN=p10 compares <runs>/p10/A0 against phase 8's the same way.
"""
import json
import os
import sys

root = sys.argv[1]
RUN = os.environ.get('RUN', 'p9')


def rows(path):
    out = []
    for line in open(path):
        line = line.rstrip('\n')
        if line.startswith('{"kind":"weights"'):
            out.append(line)
            continue
        if '"script":"hisway"' not in line:
            continue
        if json.loads(line).get('script') != 'hisway':
            continue
        out.append(line)
    return out


ok = True
for seed in sys.argv[2:]:
    a = rows(os.path.join(root, 'p8', 'A0', f'big_s{seed}.jsonl'))
    b = rows(os.path.join(root, RUN, 'A0', f'big_s{seed}.jsonl'))
    diff = sum(1 for x, y in zip(a, b) if x != y) + abs(len(a) - len(b))
    first = next((i for i, (x, y) in enumerate(zip(a, b)) if x != y), None)
    kinds = {}
    for x in b:
        k = json.loads(x)['kind']
        kinds[k] = kinds.get(k, 0) + 1
    print(f'seed {seed}: p8 {len(a)} rows, {RUN} {len(b)} rows, differing {diff}; kinds {kinds}')
    if first is not None:
        print('  first difference:', a[first][:200], '|', b[first][:200])
    ok = ok and diff == 0 and len(a) > 0
print('CONTROL', 'PASSES' if ok else 'FAILS')
