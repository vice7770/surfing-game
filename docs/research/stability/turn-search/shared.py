#!/usr/bin/env python3
"""3.6x Part 2 (README §0.14): each group's shared plan, the plan with the highest summed score (the earlier ride on a tie),
from the `ride` rows of its members' files in <scratch>/36x/p2/ (every member asks the same plans; checked); written to
<scratch>/36x/p2/plans.json as {script: values}, and the members' outcomes printed.

    python3 -I shared.py <scratch>
"""
import collections, glob, json, sys
S = sys.argv[1]
R = collections.defaultdict(dict)
for p in sorted(glob.glob(f'{S}/36x/p2/s*.jsonl')):
    me = p.split('/')[-1][:-6]
    for line in open(p):
        if line.startswith('{"kind":"ride"'):
            o = json.loads(line)
            if o.get('group'): R[o['group']].setdefault(o['n'], {})[me] = o
plans, out = {}, {}
for g, by in sorted(R.items()):
    same = all(len({json.dumps(o['x']) for o in m.values()}) == 1 for m in by.values())
    n, m = max(by.items(), key=lambda kv: (next(iter(kv[1].values()))['score'], -kv[0]))
    o = next(iter(m.values()))
    plans[o['script']] = o['values']
    out[g] = {'n': n, 'sum': o['score'], 'members': {k: {kk: v[kk] for kk in ('own', 'lasts', 'fellAt', 'h25', 'v25', 'lowest')} for k, v in m.items()}, 'sameAsks': same, 'rides': len(by)}
    print(g, o['script'], 'plan at ride', n, 'of', len(by), 'sum', round(o['score'], 2), 'members ask the same plans:', same)
    for k, v in m.items(): print('   ', k, {kk: v[kk] for kk in ('own', 'lasts', 'fellAt', 'h25', 'v25')})
json.dump(plans, open(f'{S}/36x/p2/plans.json', 'w'), indent=1)
json.dump(out, open(f'{S}/36x/p2/shared.json', 'w'), indent=1)
