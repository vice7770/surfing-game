"""3.9q phase 17, amendment Z.2 control 1: the control script's rows byte-equal to phase 16's, on every kind phase 16
wrote. Read only.

usage: python3 -I p17ctl.py <runs dir> <run a> <run b> <script> <seeds, comma-separated>
"""
import os
import sys

root, ra, rb, sc, seeds = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5].split(',')
tag = f'"script":"{sc}",'
for seed in seeds:
    for ext in ('.jsonl', '.fin.jsonl'):
        pa, pb = (os.path.join(root, r, f'big_s{seed}{ext}') for r in (ra, rb))
        if not (os.path.exists(pa) and os.path.exists(pb)):
            print(f'seed {seed} {ext}: missing ({os.path.exists(pa)}, {os.path.exists(pb)})')
            continue
        A = [l for l in open(pa) if tag in l]
        kinds = {l[9:l.index('"', 9)] for l in A}
        Bl = [l for l in open(pb) if tag in l and l[9:l.index('"', 9)] in kinds]
        diff = sum(1 for x, y in zip(A, Bl) if x != y) + abs(len(A) - len(Bl))
        first = next((i for i, (x, y) in enumerate(zip(A, Bl)) if x != y), None)
        print(f'seed {seed} {ext}: {len(A)} rows in {ra}, {len(Bl)} of those kinds in {rb}; differing {diff}; first at {first}; kinds {sorted(kinds)}')
