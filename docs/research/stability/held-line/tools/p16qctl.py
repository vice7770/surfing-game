"""3.9q phase 16, amendment Y.7: the control. Every row of `hisway` and `hisway:band` (no hand) in `p16q` against
phase 9's run on the same seed, byte for byte; `hisway:hold`'s rows counted the same way (they should differ).

usage: python3 -I p16qctl.py <runs dir> <seed> [<seed> ...]      files <runs>/p16q/A0/big_s<seed>.jsonl, <runs>/p9/A0/...
"""
import os
import sys

root = sys.argv[1]


def rows(path, sc):
    tag = f'"script":"{sc}"'
    return [line.rstrip('\n') for line in open(path) if tag in line]


for seed in sys.argv[2:]:
    a = os.path.join(root, 'p9', 'A0', f'big_s{seed}.jsonl')
    b = os.path.join(root, 'p16q', 'A0', f'big_s{seed}.jsonl')
    cells = []
    for sc in ('hisway', 'hisway:band', 'hisway:hold'):
        ra, rb = rows(a, sc), rows(b, sc)
        diff = sum(1 for x, y in zip(ra, rb) if x != y) + abs(len(ra) - len(rb))
        first = next((i for i, (x, y) in enumerate(zip(ra, rb)) if x != y), None)
        cells.append(f'{sc}: p9 {len(ra)} rows, p16q {len(rb)}, differing {diff}' + (f' (first at row {first}: {ra[first][:60]})' if first is not None else ''))
    print(f'seed {seed}: ' + '; '.join(cells))
