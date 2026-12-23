"""Arms on the same surfers: python3 -I stall.py <longest, s> files…   (R2 and L2 apart; every pair of the same surfer that every arm finished)"""
import json, sys, collections, statistics as st
exec(open('edge.py').read().split("R = []")[0].split('"""', 2)[2])
src = open('cyc.py').read(); exec(src[src.index('def kind(r):'):src.index("print(len(both)")])
top = float(sys.argv[1]); R = collections.defaultdict(dict); order = []
wrap = lambda a: (a + 180) % 360 - 180
for f in sys.argv[2:]:
    n = f.split('/')[-1][:-6]
    for l in open(f):
        r = json.loads(l); p = r.get('plan')
        if r['kind'] != 'approach' or not p or r['end'] == 'cut off' or not caught(r): continue
        st_ = 'L2' if (p.get('l2') or p.get('L2') or p.get('hold') == 'l2' or 'L2' in str(p.get('stance', ''))) else 'R2'
        if r['face'] not in order: order.append(r['face'])
        R[r['face']][(n, r['wave'], r['x'], p['dir'], p['deg'], p.get('t0'), p.get('name') or '', st_)] = r
both = set.intersection(*[set(R[a]) for a in order]); print(len(both), 'surfers on', len({k[:2] for k in both}), 'waves')
b = {k: min(R[order[0]][k]['up'], top) for k in both}
for a in order:
    L = {k: min(R[a][k]['up'], top) for k in both}; C = collections.Counter(kind(R[a][k]) for k in both if L[k] < top - .1)
    pos = lambda k, t: (lambda c, i: wrap(k[3] * c[i][0]) if i < len(c) else None)(R[a][k]['climb'], int(t * 10))
    n2 = [v - w for k in both for v, w in [(pos(k, 3), (lambda c: wrap(k[3] * c[30][0]) if 30 < len(c) else None)(R[order[0]][k]['climb']))] if v is not None and w is not None]
    print(f"{a:26s} up at 2.5/4/5/6/8/10 s " + ' / '.join(f"{sum(up(R[a][k], t) for k in both):3d}" for t in (2.5, 4, 5, 6, 8, 10)) + f"  mean {st.mean(L.values()):5.2f} s  +{sum(L[k] > b[k] + .3 for k in both)}/-{sum(L[k] < b[k] - .3 for k in both)}   nose at 3 s {st.median(n2) if n2 else 0:+5.1f}   " + ', '.join(f"{x} {y}" for x, y in C.most_common()))
