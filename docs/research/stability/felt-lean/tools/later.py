"""The felt-lean round: how much later the control's run-aways of line 1 fall in each arm, and as what. Not registered; decides nothing.

usage: FL1=<session scratch>/fl1 python3 tools/later.py <seeds: 1 | 1-5>
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rides import fall_class, load, median, run_away

a, _, b = sys.argv[1].partition('-')
SEEDS = list(range(int(a), int(b or a) + 1))
R = {arm: {d: load(arm, d, SEEDS) for d in ('T2', 'C')} for arm in ('on', 'F1', 'F2', 'P', 'E', 'P0')}
aways = [(d, k) for d in ('T2', 'C') for k, r in R['on'][d].items() if (run_away(r) or (0, 0, 0))[2] >= 8]
print(f'Seeds {SEEDS[0]} to {SEEDS[-1]}: the control\'s {len(aways)} run-aways in each arm (a ride that lasts counts as 8 s)')
print('| arm | the fall later by, s: median (least, most) | 0.25 s or more later | 0.25 s or more sooner | how they end |')
print('| --- | --- | --- | --- | --- |')
for arm in ('F1', 'F2', 'P', 'E', 'P0'):
    g, ends = [], {}
    for d, k in aways:
        r, c = R[arm][d][k], R['on'][d][k]
        g.append((8 if r.fell is None else r.fell) - c.fell)
        ends[fall_class(r)] = ends.get(fall_class(r), 0) + 1
    print(f'| {arm} | {median(g):+.2f} ({min(g):+.2f}, {max(g):+.2f}) | {sum(x >= 0.25 - 1e-9 for x in g)} | {sum(x <= -0.25 + 1e-9 for x in g)} | ' + ', '.join(f'{n} {c}' for c, n in sorted(ends.items(), key=lambda x: -x[1])) + ' |')
