"""3.9q phase 2, the S-lines' control (REGISTRATION.md amendment G.3): phase 2's A0 (runs/p2/sl/A0, with the body rows in
runs/p2/body/sl/A0) against phase 1's A0 (runs/sl/A0; its body rows runs/body/b2/A0, amendment 2's run), row for row, every
key, zero tolerance. Left out: the variant's name and the process's variant list (`variant`, `variants`: they name the run)
and the wall-clock (the `done` row's `seconds`, the `control` row's `spinUp`).

usage: python3 -I p2ctl.py <runs dir> <seeds csv>
"""
import json
import os
import sys

runs, seeds = sys.argv[1], [int(x) for x in sys.argv[2].split(',')]
SKIP = {'variant', 'variants'}


def rows(path):
    out = []
    for line in open(path):
        if not line.strip():
            continue
        d = json.loads(line)
        for k in SKIP:
            d.pop(k, None)
        if d.get('kind') == 'done':
            d.pop('seconds', None)
        if d.get('kind') == 'control':
            d.pop('spinUp', None)
        out.append(d)
    return out


def compare(new, old, label):
    a, b = rows(new), rows(old)
    if len(a) != len(b):
        return len(a), f'{label}: rows {len(a)} vs {len(b)}'
    for i, (x, y) in enumerate(zip(a, b)):
        if x != y:
            keys = sorted(k for k in set(x) | set(y) if x.get(k) != y.get(k))
            return i, f'{label} row {i} ({x.get("kind")}, tS {x.get("tS")}): ' + ', '.join(f'{k} {x.get(k)!r} vs {y.get(k)!r}' for k in keys[:5])
    return len(a), None


bad = n_rows = n_files = 0
for s in seeds:
    pairs = [(f'{runs}/p2/sl/A0/big_s{s}.jsonl', f'{runs}/sl/A0/big_s{s}.jsonl', f'main s{s}')]
    bn, bo = f'{runs}/p2/body/sl/A0', f'{runs}/body/b2/A0'
    names = sorted(f for f in os.listdir(bo) if f.startswith(f'big_s{s}_')) if os.path.isdir(bo) else []
    new_names = sorted(f for f in os.listdir(bn) if f.startswith(f'big_s{s}_')) if os.path.isdir(bn) else []
    if names != new_names:
        print(f'body files differ on s{s}: phase 1 {names}, phase 2 {new_names}')
        bad += 1
    pairs += [(f'{bn}/{f}', f'{bo}/{f}', f'body {f}') for f in names if f in new_names]
    for new, old, label in pairs:
        if not (os.path.exists(new) and os.path.exists(old)):
            print(f'{label}: missing ({os.path.exists(new)}, {os.path.exists(old)})')
            bad += 1
            continue
        n, diff = compare(new, old, label)
        n_files += 1
        n_rows += n
        if diff:
            print('DIFF', diff)
            bad += 1
print(f"{'EQUAL' if not bad else 'NOT EQUAL'}: seeds {seeds}, {n_files} files, {n_rows} rows (variant, variants, done.seconds and control.spinUp left out)")
sys.exit(1 if bad else 0)
