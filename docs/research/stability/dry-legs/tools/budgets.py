"""3.8j: where the speed goes, per arm, on the same rides: 3.8h's level budget (budget.py) over braced's slow-end rides (S) and
over every turn up at the release, REL -> REL + 0.5 and the turn (tS 1.0 -> REL); means over the rides (m/s; the terms sum).

usage: REL=3.0 python3 -I budgets.py <bench dir>
"""
import os
import statistics as st
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import budget  # noqa: E402
import split  # noqa: E402

REL = float(os.environ.get('REL', 3.0))
ARMS = ('braced', 'on', 'dry')
bench = sys.argv[1]
per = {a: {r['key']: r for r in budget.per_ride(os.path.join(bench, a), REL)} for a in ARMS}
S = sorted(k for k, r in per['braced'].items() if split.group(r) == 'S' and r['side'] != 0)
turns = sorted(k for k, r in per['braced'].items() if r['side'] != 0)
for name, keys in (("braced's slow-end rides (S)", S), ('every turn up at the release', turns)):
    for w in ('turn', 'w05'):
        print(f'== {name}, window {w} (rides up at the release in all three arms)')
        common = [k for k in keys if all(k in per[a] and split.terms(per[a][k], w) for a in ARMS)]
        for a in ARMS:
            ts = [split.terms(per[a][k], w) for k in common]
            m = {k: st.mean(t[k] for t in ts) for k in ['du'] + split.SHOW + ['rest']}
            print(f'  {a:6s} n {len(ts):2d} du {m["du"]:+6.2f} = ' + ' '.join(f'{k} {m[k]:+5.2f}' for k in split.SHOW + ['rest']))
