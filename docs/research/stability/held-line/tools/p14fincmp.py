"""3.9q phase 14, V.5 control 2 (the fins' tap): a script's fin tap rows in a new run against a reference run, byte for byte.
usage: python3 -I p14fincmp.py <runs dir> <ref> <new> <seeds> <scripts>"""
import sys, os
root, ref, new = sys.argv[1], sys.argv[2], sys.argv[3]
seeds = [int(x) for x in sys.argv[4].split(',')]
ok = True
for s in seeds:
    for sc in sys.argv[5].split(','):
        tag = f'"script":"{sc}",'
        a = [l for l in open(os.path.join(root, ref, f'big_s{s}.fin.jsonl')) if tag in l]
        b = [l for l in open(os.path.join(root, new, f'big_s{s}.fin.jsonl')) if tag in l]
        d = sum(1 for x, y in zip(a, b) if x != y) + abs(len(a) - len(b))
        print(f'seed {s} {sc}: fin tap {ref} {len(a)} rows, {new} {len(b)}, differing {d}')
        ok = ok and d == 0
print('FINTAP EQUAL' if ok else 'FINTAP DIFFERENT')
