"""Weaving surfers, every arm on the same ones: python3 -I wv.py <prefix> <longest, s> seeds…"""
import json, os, sys, collections, statistics as st
exec(open('edge.py').read().split("R = []")[0].split('"""', 2)[2])
src = open('cyc.py').read(); exec(src[src.index('def kind(r):'):src.index("print(len(both)")])
pre, top, seeds = sys.argv[1], float(sys.argv[2]), sys.argv[3:]; R = collections.defaultdict(dict); order = []
for s in seeds:
    f = f'runs/{pre}{s}.jsonl'
    if not os.path.exists(f): continue
    for l in open(f):
        r = json.loads(l); p = r.get('plan')
        if r['kind'] != 'approach' or not p or r['end'] == 'cut off' or not caught(r): continue
        w = p.get('weave'); n = p.get('name') or (f"{w['low']}-{w['high']}" if w else 'let go')
        if r['face'] not in order: order.append(r['face'])
        R[r['face']][(s, r['wave'], r['x'], p['dir'], n)] = r
both = set.intersection(*[set(R[a]) for a in order]); base = None
for n in sorted({k[4] for k in both}) + ['all']:
    ks = sorted(k for k in both if n in ('all', k[4])); base = None
    for a in order:
        g = [R[a][k] for k in ks]; L = [min(r['up'], top) for r in g]; base = base or L; C = collections.Counter(kind(r) for r in g if r['up'] < top - .1)
        v = [q[2] for r in g for q in r['climb'][20:]]
        print(f"{n:12s} {a:22s} {len(g):3d} rides on {len({k[:2] for k in ks})} waves  up at 2.5/4/5/6/8/10/12 s " + ' / '.join(f"{sum(up(r, t) for r in g):3d}" for t in (2.5, 4, 5, 6, 8, 10, 11.9)) + f"  mean {st.mean(L):5.2f} s  +{sum(x > b + .5 for x, b in zip(L, base))}/-{sum(x < b - .5 for x, b in zip(L, base))}  speed {st.mean(v):.1f}  " + ', '.join(f"{x} {y}" for x, y in C.most_common()))
