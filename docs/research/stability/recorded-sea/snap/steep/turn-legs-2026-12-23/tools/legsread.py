"""Slower legs while the stick is out: python3 -I legsread.py files…   L2 from 0.2 s, stick from 1.0 to 2.0 s, R2 in spans; each arm against today, the same surfer."""
import json, sys, collections, statistics as st
A = collections.defaultdict(dict)
for f in sys.argv[1:]:
    for l in open(f):
        if '"approach"' not in l: continue
        try: r = json.loads(l)
        except Exception: continue
        p = r.get('plan')
        if not p or 'climb' not in r or r.get('end') == 'cut off' or r.get('up') is None: continue
        sp = p['presses']; name = 'pump' if len(sp) > 1 else (f"R2 {sp[0][0]} to {sp[0][1]}" if sp[0][1] < 50 else f"R2 from {sp[0][0]} on")
        A[(f.split('/')[-1], r['wave'], r['x'], p['dir'], name)][r['face']] = r
T = (1.5, 2.5, 4, 5)
caught = lambda v: len(v['now']['climb']) > 2 and v['now']['climb'][2][2] >= 7 and v['now']['climb'][2][6] >= 1
S = {k: v for k, v in A.items() if 'now' in v and caught(v)}
arms = ['now'] + sorted({a for v in S.values() for a in v} - {'now'})
at = lambda r, t, c: r['climb'][round(t * 10)][c] if len(r['climb']) > round(t * 10) else None
print(len({k[:3] for k in S}), 'surfers on', len({k[:2] for k in S}), 'waves')
for h in ['all'] + sorted({k[4] for k in S}):
    P = {k: v for k, v in S.items() if h in ('all', k[4])}
    print(f"{h}: n {len(P)}")
    for a in arms:
        Q = {k: v for k, v in P.items() if a in v}
        s = [k for k, v in Q.items() if v[a]['up'] >= 4 > v['now']['up']]; l = [k for k, v in Q.items() if v['now']['up'] >= 4 > v[a]['up']]
        turn = []
        for t in (1.5, 2.0, 2.5, 3.0):
            d = [abs(at(v[a], t, 0)) - abs(at(v['now'], t, 0)) for v in Q.values() if v[a]['up'] > t and v['now']['up'] > t and at(v[a], t, 0) is not None and at(v['now'], t, 0) is not None]
            turn.append(f"{st.median(d):+.1f}" if d else '-')
        print(f"   {a:8s} {len(Q):3d} up at 1.5/2.5/4/5 s " + '/'.join(str(sum(v[a]['up'] >= t for v in Q.values())) for t in T) + f" | at 4 s +{len(s)} on {len({k[:2] for k in s})}, -{len(l)} on {len({k[:2] for k in l})} | nose at 1.5/2/2.5/3 s " + '/'.join(turn))
