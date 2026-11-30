#!/usr/bin/env python3
"""3.6z: a quick report's rides against baseline-quick.json, field for field; and two runs' raw f rows against each other.

Usage: python3 -I quickcmp.py <baseline.json> <run dir> [<other run dir>]
With one run: every ride's every field equal to the baseline's. With two: also every f row equal between the runs, the
bar's own fields aside (res, lim, ps, fl, ft), and the rides' fields equal but for the reserve-derived ones.
"""
import glob, json, os, sys
BAR = {'res', 'lim', 'ps', 'fl', 'ft'}
RESERVE = {'lowest', 'red', 'warning', 'recovery', 'recoveryFell', 'recoveryCensored'}
b = {r['id']: r for r in json.load(open(sys.argv[1]))['rides']}
def rides(d):
    return {r['id']: r for r in (json.loads(l) for l in open(os.path.join(d, 'rides.jsonl')))}
runs = sys.argv[2:]
for d in runs:
    rr = rides(d)
    same = [i for i in b if i in rr and rr[i] == b[i]]
    phys = [i for i in b if i in rr and {k: v for k, v in rr[i].items() if k not in RESERVE} == {k: v for k, v in b[i].items() if k not in RESERVE}]
    print(f'{d}: {len(rr)} rides; identical to the baseline in every field {len(same)} of {len(b)}; in every field but the reserve-derived ones {len(phys)} of {len(b)}')
    for i in b:
        if i in rr and rr[i] != b[i]:
            dif = {k: (b[i].get(k), rr[i].get(k)) for k in set(b[i]) | set(rr[i]) if b[i].get(k) != rr[i].get(k)}
            print('  ', i, dif)
if len(runs) == 2:
    same = diff = 0
    for p in sorted(glob.glob(os.path.join(runs[0], '*.jsonl'))):
        if p.endswith('rides.jsonl'): continue
        q = os.path.join(runs[1], os.path.basename(p))
        fa = [{k: v for k, v in json.loads(l).items() if k not in BAR} for l in open(p) if '"kind":"f"' in l]
        fb = [{k: v for k, v in json.loads(l).items() if k not in BAR} for l in open(q) if '"kind":"f"' in l]
        if fa == fb: same += 1
        else: diff += 1; print('  rows differ:', os.path.basename(p), len(fa), len(fb))
    print(f'raw f rows equal between the runs (the bar fields aside): {same} of {same + diff} ride files')
