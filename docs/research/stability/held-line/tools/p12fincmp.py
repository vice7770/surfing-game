"""3.9q phase 12 (T.2c control): the fins' tap rows of `hisway` and `hisway:band`, a new run against a reference, line by line.

usage: python3 -I p12fincmp.py <runs dir> <ref, e.g. p11x1/A0> <new, e.g. p12/A0> <seeds, e.g. 1,2,3,4>
"""
import sys, os
root, ref, new = sys.argv[1], sys.argv[2], sys.argv[3]
seeds = [int(x) for x in sys.argv[4].split(',')]
ok = True
for s in seeds:
    for sc in ('hisway', 'hisway:band'):
        tag = f'"script":"{sc}"'
        a = [l for l in open(os.path.join(root, ref, f'big_s{s}.fin.jsonl')) if tag in l]
        b = [l for l in open(os.path.join(root, new, f'big_s{s}.fin.jsonl')) if tag in l]
        d = sum(1 for x, y in zip(a, b) if x != y) + abs(len(a) - len(b))
        print(f'seed {s} {sc}: fin tap {ref} {len(a)} rows, {new} {len(b)}, differing {d}')
        ok = ok and d == 0
print('FINTAP EQUAL' if ok else 'FINTAP DIFFERENT')
