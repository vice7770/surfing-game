"""Two arms of one set on the same surfers, by stance and by wave: python3 -I pair2.py <longest s> <prefix> '<arm a>' '<arm b>' seeds…"""
import json, sys, os, collections, statistics as st, math
exec(open('edge.py').read().split("R = []")[0].split('"""', 2)[2]); src = open('cyc.py').read(); exec(src[src.index('def kind(r):'):src.index("print(len(both)")])
top, pre, a, b = float(sys.argv[1]), sys.argv[2], sys.argv[3], sys.argv[4]; R = {a: {}, b: {}}
for s in sys.argv[5:]:
    f = f'runs/{pre}{s}.jsonl'
    if not os.path.exists(f): continue
    for l in open(f):
        r = json.loads(l); p = r.get('plan')
        if r['kind'] != 'approach' or not p or r['end'] == 'cut off' or r['face'] not in R or not caught(r): continue
        R[r['face']][(s, r['wave'], r['x'], p['dir'], p.get('stance') or 'R2')] = r
both = [k for k in R[a] if k in R[b]]
for g in ('R2', 'L2', 'tall', 'all'):
    ks = [k for k in both if g == 'all' or k[4] == g]
    if not ks: continue
    A, B = [min(R[a][k]['up'], top) for k in ks], [min(R[b][k]['up'], top) for k in ks]; w = collections.defaultdict(list)
    for k, x, y in zip(ks, A, B): w[k[:2]].append(y - x)
    better, worse = sum(sum(v) > .3 for v in w.values()), sum(sum(v) < -.3 for v in w.values())
    U = lambda D: ' / '.join(f"{sum(up(D[k], t) for k in ks):3d}" for t in (2.5, 4, 5, 6, 8, 10))
    print(f"{g:4s} {len(ks)} rides, {len(w)} waves: {st.mean(A):.2f} -> {st.mean(B):.2f} s, longer {sum(y > x + .3 for x, y in zip(A, B))}, shorter {sum(y < x - .3 for x, y in zip(A, B))}; waves better {better}, worse {worse}\n     {a:16s} {U(R[a])}\n     {b:16s} {U(R[b])}")
