"""Coordinator's C4 check for 3.8k: each switch-off report's ride lines against the braced baseline's (d5331fba), on every
field the baseline stores. usage: python3 -I basecmp.py <baseline.json> <rides.jsonl> [<baseline.json> <rides.jsonl> ...]"""
import json, sys
def base(p):
    d = json.load(open(p))
    rs = d['rides'] if isinstance(d, dict) and 'rides' in d else d
    return {r['id']: r for r in rs} if isinstance(rs, list) else rs
for bp, rp in zip(sys.argv[1::2], sys.argv[2::2]):
    B = base(bp); R = {r['id']: r for r in map(json.loads, open(rp))}
    keys = sorted(set(B) | set(R)); same = 0; diff = []
    for k in keys:
        b, r = B.get(k), R.get(k)
        if b is None or r is None: diff.append((k, 'missing')); continue
        bad = [f for f in b if f in r and b[f] != r[f]]
        if bad: diff.append((k, bad[:4]))
        else: same += 1
    print(f'{rp.split("/")[-2]}: {same}/{len(keys)} identical on the baseline\'s fields ({len(next(iter(B.values())))} fields per ride); diffs {diff[:5]}')
