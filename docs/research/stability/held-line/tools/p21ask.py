"""3.9q phase 21, amendment AD.3 control 4 (the ask): on every ride standing at tS 0.5 s, the `o` row's `ask` there,
signed toward the face by the lean stick's side (the `bd` row's `ss`), against D. Read only.

usage: python3 -I p21ask.py <runs dir> <run> <script> <D> <seeds, comma-separated>
"""
import json
import os
import sys

root, run, sc, D, seeds = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4]), sys.argv[5].split(',')
n = ok = 0
miss = []
tag = f'"script":"{sc}",'
for seed in seeds:
    O, SS = {}, {}
    for line in open(os.path.join(root, run, f'big_s{seed}.jsonl')):
        if tag not in line or not (line.startswith('{"kind":"o",') or line.startswith('{"kind":"bd",')):
            continue
        r = json.loads(line)
        if r['kind'] == 'o' and round(r['tS'] * 60) == 30:
            O[r['wave']] = r
        elif r['kind'] == 'bd' and r.get('ss') is not None:
            SS.setdefault(r['wave'], r['ss'])
    for wave, o in sorted(O.items()):
        if o.get('ask') is None or wave not in SS:
            continue
        n += 1
        # The `o` row's angles are the game's, + to the board's left; toward the face is ss x the value (p19line.py).
        a = SS[wave] * o['ask']
        if abs(a - D) <= 1:
            ok += 1
        else:
            miss.append((seed, wave, round(a, 2)))
print(f'- `{run}` `{sc}`: the ask at tS 0.5 s within 1 deg of {D:g} on {ok} of {n} standing rides; misses {miss}')
