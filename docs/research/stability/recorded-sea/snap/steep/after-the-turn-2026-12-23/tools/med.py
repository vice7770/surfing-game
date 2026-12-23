"""Any waves, any stance, arm against arm, caught by a speed of your own: python3 -I med.py <least speed> <longest> files…"""
import json, sys, collections, statistics as st
src = open('cyc.py').read(); exec(open('edge.py').read().split("R = []")[0].split('"""', 2)[2]); exec(src[src.index('def kind(r):'):src.index("print(len(both)")])
least, top = float(sys.argv[1]), float(sys.argv[2]); R = collections.defaultdict(dict); order = []; not_ = collections.Counter()
wrap = lambda a: (a + 180) % 360 - 180
for f in sys.argv[3:]:
    n = f.split('/')[-1][:-6]
    for l in open(f):
        r = json.loads(l); p = r.get('plan')
        if r['kind'] != 'approach' or not p or r['end'] == 'cut off': continue
        c = r['climb'][min(2, len(r['climb']) - 1)]
        if not (c[2] >= least and (c[6] or 0) >= 1 and c[19] < .5): not_[r['face']] += 1; continue
        if r['face'] not in order: order.append(r['face'])
        R[r['face']][(n, r['wave'], r['x'], p['dir'], p.get('name') or '', p.get('stance') or 'R2')] = r
both = set.intersection(*[set(R[a]) for a in order]); print(len(both), 'rides of caught waves on', len({k[:2] for k in both}), 'waves; not caught', dict(not_))
for g in sorted({(k[5], k[4]) for k in both}) + [('all', '')]:
    ks = [k for k in both if g[0] == 'all' or (k[5], k[4]) == g]; b = None
    for a in order:
        L = {k: min(R[a][k]['up'], top) for k in ks}; b = b or L; C = collections.Counter(kind(R[a][k]) for k in ks if L[k] < top - .1)
        def nose(t): 
            v = [wrap(k[3] * (R[a][k]['climb'][int(t * 10)][0])) for k in ks if len(R[a][k]['climb']) > t * 10 and len(R[order[0]][k]['climb']) > t * 10]
            return st.mean(v) if v else 0
        print(f"{g[0]:5s} {g[1]:14s} {a:14s} {len(ks):3d} rides  up at 2.5/4/5/6/8/10 s " + ' / '.join(f"{sum(up(R[a][k], t) for k in ks):3d}" for t in (2.5, 4, 5, 6, 8, 10)) + f"  mean {st.mean(L.values()):5.2f}  +{sum(L[k] > b[k] + .3 for k in ks)}/-{sum(L[k] < b[k] - .3 for k in ks)}  nose at 2 s {nose(2):4.0f}, 3 s {nose(3):4.0f}   " + ', '.join(f"{x} {y}" for x, y in C.most_common()))
