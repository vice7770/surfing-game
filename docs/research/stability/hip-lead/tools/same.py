"""3.9l, K1 and K2: two probe files compared row for row on the rides both hold.

usage: python3 -I same.py <file a> <file b> [--scripts s1,s2] [--drop hl] [--until-onset]
Rows keyed by (kind, wave, script, tS, and the row's order within that key); kinds f, o, w, b, r, tw, stand, summary.
`--drop k` removes the field k from every row before comparing (E1's `hl` read-out, absent on A0). `--until-onset`
compares only rows with tS < 1.0 on the single steers and his way's steers (K2: E1 is today's up to the onset).
Prints the rows compared, equal, and the first differences."""
import json, sys, collections
a, b = sys.argv[1], sys.argv[2]
args = sys.argv[3:]
scripts = set(args[args.index('--scripts') + 1].split(',')) if '--scripts' in args else None
drop = args[args.index('--drop') + 1].split(',') if '--drop' in args else []
until = '--until-onset' in args
KINDS = {'f', 'o', 'w', 'b', 'r', 'tw', 'stand', 'summary'}
def load(p):
    rows = {}; n = collections.Counter()
    for l in open(p):
        d = json.loads(l)
        if d.get('kind') not in KINDS: continue
        sc = d.get('script')
        if scripts is not None and sc not in scripts: continue
        if until and d.get('tS') is not None and d['tS'] >= 1.0 - 1e-9: continue
        for k in drop: d.pop(k, None)
        key = (d['kind'], d.get('wave'), sc, d.get('tS'), d.get('t'))
        n[key] += 1
        rows[key + (n[key],)] = d
    return rows
A, B = load(a), load(b)
common = A.keys() & B.keys()
eq = sum(1 for k in common if A[k] == B[k])
print(f'rows: a {len(A)}, b {len(B)}, both {len(common)}, equal {eq}')
bad = [k for k in common if A[k] != B[k]]
for k in sorted(bad, key=str)[:5]:
    da, db = A[k], B[k]
    print('  differs', k, {f: (da.get(f), db.get(f)) for f in set(da) | set(db) if da.get(f) != db.get(f)} if len(str(da)) < 4000 else [f for f in set(da) | set(db) if da.get(f) != db.get(f)])
only_a = {(k[1], k[2]) for k in A.keys() - B.keys()}; only_b = {(k[1], k[2]) for k in B.keys() - A.keys()}
print(f'rides only in a: {sorted(only_a, key=str)[:10]} ({len(only_a)}); only in b: {sorted(only_b, key=str)[:10]} ({len(only_b)})')
