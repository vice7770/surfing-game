"""What a small push of the stick on a slowed board gives: python3 -I slowly.py <least speed> files…   Pairs each rule with letting go, on the same surfer."""
import json, sys, collections, statistics as st
least = float(sys.argv[1]); D = {}
for f in sys.argv[2:]:
    for l in open(f):
        r = json.loads(l); p = r.get('plan')
        if r['kind'] == 'approach' and p and 'climb' in r and r['end'] != 'cut off': D[(f, r['wave'], r['x'], p['dir'], r['face'], p.get('name', 'let go'))] = r
rules = sorted({k[5] for k in D}); arms = sorted({k[4] for k in D})
ok = lambda r: (lambda c: c[2] >= least and (c[6] or 0) >= 1 and c[19] < .5)(r['climb'][min(2, len(r['climb']) - 1)])
for a in arms:
    base = {k[:4]: r for k, r in D.items() if k[4] == a and k[5] == 'let go' and ok(r)}
    for n in rules:
        R = {k[:4]: r for k, r in D.items() if k[4] == a and k[5] == n}; ks = [k for k in base if k in R]
        if not ks: continue
        u = lambda r: min(r['up'], 12); g = [(u(base[k]), u(R[k])) for k in ks]
        print(f"{a:18s} {n:16s} {len(ks):3d} rides {len({k[:2] for k in ks}):2d} waves  mean {st.mean(b for x, b in g):.2f}  longer {sum(b > x + .3 for x, b in g)} shorter {sum(b < x - .3 for x, b in g)}  up 5/8/10 s " + '/'.join(str(sum(b > t for x, b in g)) for t in (5, 8, 10)))
