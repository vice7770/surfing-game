"""3.9q phase 11, amendment S.2: the checks that do not gate. A script's rows in a new run against a reference run on the
same seed, byte for byte, on the row kinds the reference wrote for that script.

usage: python3 -I p11control.py <runs dir> <ref, e.g. p9/A0> <new, e.g. p11x1/A0> <scripts, comma-separated> <seeds, e.g. 1,2,3>
"""
import json
import os
import sys

root, ref, new = sys.argv[1], sys.argv[2], sys.argv[3]
SCRIPTS = set(sys.argv[4].split(','))
SEEDS = [int(x) for x in sys.argv[5].split(',')]


def rows(path):
    out = {}
    if not os.path.exists(path):
        return None
    for line in open(path):
        line = line.rstrip('\n')
        if '"script":"' not in line:
            continue
        r = json.loads(line)
        if r.get('script') not in SCRIPTS:
            continue
        out.setdefault(r['kind'], []).append(line)
    return out


ok = True
for seed in SEEDS:
    a = rows(os.path.join(root, ref, f'big_s{seed}.jsonl'))
    b = rows(os.path.join(root, new, f'big_s{seed}.jsonl'))
    if a is None or b is None:
        print(f'seed {seed}: missing ({ref} {a is not None}, {new} {b is not None})')
        ok = False
        continue
    diff, n, first = 0, 0, None
    for kind, la in a.items():
        lb = b.get(kind, [])
        n += len(la)
        d = sum(1 for x, y in zip(la, lb) if x != y) + abs(len(la) - len(lb))
        if d and first is None:
            i = next((i for i, (x, y) in enumerate(zip(la, lb)) if x != y), min(len(la), len(lb)))
            first = (kind, la[i][:220] if i < len(la) else '-', lb[i][:220] if i < len(lb) else '-')
        diff += d
    extra = sorted(set(b) - set(a))
    print(f"seed {seed}: {ref} {n} rows over kinds {sorted(a)}, differing {diff}; kinds only in {new}: {extra}")
    if first:
        print('  first difference:', first[0], '|', first[1], '|', first[2])
    ok = ok and diff == 0
print('EQUAL' if ok else 'DIFFERENT')
