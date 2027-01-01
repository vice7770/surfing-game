"""ends.py <name or ride.json>…: what ends the rides, hand by hand: of those that end before the hands let go, the middle over the last second of the board's speed through the water, its place ahead of the crest and its nose's angle along the wave."""
import json, os, sys
S = os.path.dirname(os.path.abspath(__file__))
def mid(v): v = sorted(x for x in v if x is not None); return v[len(v) // 2] if v else float('nan')
for a in sys.argv[1:]:
    f = a if a.endswith('.json') else f'{S}/out/{a}.json'
    if not os.path.exists(f): print(a, 'not there'); continue
    d = json.load(open(f)); C = {k: i for i, k in enumerate(d['columns'])}; hands = {}
    for r in d['rides']:
        if r['stand'] is None: continue
        rows = [x for x in r['rows'] if x[0] >= r['stand']]; fell = r['fell']
        lost = next((x[0] for x in rows if x[C['ahead']] is not None and x[C['ahead']] < -2), None); end = min((x for x in (fell, lost) if x is not None), default=None)
        h = hands.setdefault(r['hand'], [0, [], [], []]); h[0] += 1
        if end is None: continue
        last = [x for x in rows if end - 1 <= x[0] <= end]
        if last: h[1].append(mid([x[C['through']] for x in last])); h[2].append(mid([x[C['ahead']] for x in last])); h[3].append(mid([abs(x[C['nose']]) for x in last]))
    print(a)
    for k, (n, v, p, nose) in hands.items(): print(f'  {k:13s} {n:3d} rides, {len(v):3d} ended | through the water {mid(v):4.1f} m/s | {mid(p):+5.1f} m ahead of the crest | nose {mid(nose):3.0f} degrees along')
