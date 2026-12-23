"""How long each way of steering lasts on the same surfers: python3 -I cyc.py <prefix> <longest, s> seeds…   (caught waves; only the surfers that every plan has)"""
import json, os, sys, collections, statistics as st
exec(open('edge.py').read().split("R = []")[0].split('"""', 2)[2])
pre, top, seeds = sys.argv[1], float(sys.argv[2]), sys.argv[3:]; R = collections.defaultdict(dict); order = []
for s in seeds:
    for q in pre.split(','):
        f = f'runs/{q}{s}.jsonl'
        if not os.path.exists(f): continue
        for l in open(f):
            r = json.loads(l); p = r.get('plan')
            if r['kind'] != 'approach' or not p or r['end'] == 'cut off' or not caught(r): continue
            k = (p.get('stance') or 'R2', r['face'], p.get('name') or '')
            if k not in order: order.append(k)
            R[k].setdefault((s, r['wave'], r['x'], p['dir']), r)
both = set.intersection(*[set(R[k]) for k in order]) if order else set()
T = (2.5, 4, 5, 6, 8, 10, 11.9)
def kind(r):
    c = r['climb']; n = len(c) - 1; foam = max(q[19] for q in c[max(0, n - 6):]) > .5; b = c[max(0, n - 6)]
    if r['end'] != 'fell': return 'up'
    if foam: return 'white water'
    if b[2] < 6.5: return 'slow'
    if r['up'] < 3.5: return 'first turn'
    d = r['plan']['dir']; return 'turning down' if d * c[max(0, n - 3)][4] < 0 else 'turning up'
print(len(both), 'surfers on', len({q[:2] for q in both}), 'waves')
base = None
for k in order:
    g = [R[k][q] for q in sorted(both)]; L = [min(r['up'], top) for r in g]; base = base or L
    v = [q[2] for r in g for q in r['climb'][20:]]; C = collections.Counter(kind(r) for r in g if r['up'] < top - .1)
    print(f"{k[0]} {k[1]:20s} {k[2]:50s} up " + ' / '.join(f"{sum(up(r, t) for r in g):3d}" for t in T) + f"  mean {st.mean(L):5.2f} s  +{sum(a > b + .5 for a, b in zip(L, base))}/-{sum(a < b - .5 for a, b in zip(L, base))}  speed after 2 s {st.mean(v):.1f}   " + ', '.join(f"{a} {b}" for a, b in C.most_common()))
