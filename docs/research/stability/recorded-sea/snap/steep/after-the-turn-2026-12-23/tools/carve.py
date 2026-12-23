"""How long each way of steering lasts, on the same surfers: python3 -I carve.py <prefix> seeds…   (caught waves; the plans go by their names)"""
import json, os, sys, collections, statistics as st
exec(open('edge.py').read().split("R = []")[0].split('"""', 2)[2])
pre, seeds = sys.argv[1], sys.argv[2:]; R = collections.defaultdict(dict); order = []
for s in seeds:
    f = f'runs/{pre}{s}.jsonl'
    if not os.path.exists(f): continue
    for l in open(f):
        r = json.loads(l); p = r.get('plan')
        if r['kind'] != 'approach' or not p or r['end'] == 'cut off' or not caught(r): continue
        k = (p.get('stance') or 'R2', r['face'], p.get('name') or '')
        if k not in order: order.append(k)
        R[k][(s, r['wave'], r['x'], p['dir'])] = r
T = (1.5, 2.5, 4, 5, 6, 8, 10, 11.9)
for k in order:
    Q = R[k]; g = list(Q.values()); L = [min(r['up'], 12) for r in g]
    v = [q[2] for r in g for q in r['climb'][20:]]; dn = [abs(max((q[0] * r['plan']['dir'] for q in r['climb']), default=0)) for r in g]
    # one way over the ground: how often the nose passes 60 deg and then comes back under 40 while the surfer is still up
    backs = 0
    for r in g:
        hi = False
        for q in r['climb'][:-5]:
            a = q[0] * r['plan']['dir']
            if a > 60: hi = True
            elif hi and a < 40: backs += 1; hi = False
    print(f"{k[0]} {k[1]:10s} {k[2]:58s} {len(Q):3d} turns, {len({q[:2] for q in Q}):2d} waves: up " + ' / '.join(f"{sum(up(r, t) for r in g):3d}" for t in T) + f"  mean {st.mean(L):.2f} s  speed after 2 s {st.mean(v):.1f}  furthest nose {st.median(dn):.0f}  turned back down {backs}")
