"""Every arm of a run on the same surfers: python3 -I arms2.py files…   (caught waves; up at 2.5/4/5/6/7/8/9.5 s, the nose 1 and 2 s after the stick is let go against `now`)"""
import json, sys, collections, statistics as st
exec(open('edge.py').read().split("R = []")[0].split('"""', 2)[2])
R = collections.defaultdict(dict); order = []
for f in sys.argv[1:]:
    for l in open(f):
        r = json.loads(l); p = r.get('plan')
        if r['kind'] != 'approach' or not p or r['end'] == 'cut off' or not caught(r): continue
        v = p.get('stance') or 'R2'
        if r['face'] not in order: order.append(r['face'])
        R[(v, r['face'])][(f.split('/')[-1].strip('.jsonl')[3:] if 'sq' in f else f, r['wave'], r['x'], p['dir'])] = r
def ang(r, i): return p180(r['plan']['dir'] * r['climb'][i][0]) if len(r['climb']) > i else None
def p180(a): return (a + 180) % 360 - 180
T = (2.5, 4, 5, 6, 7, 8, 9.5)
for v in ('R2', 'L2'):
    print(v)
    N = R[(v, 'now')]
    if not N: continue
    for a in order:
        Q = R[(v, a)]; K = [k for k in Q if k in N]
        def rel(r):   # when the stick was let go
            c = r['climb']; on = [i for i, q in enumerate(c) if q[7] != 0]; return (on[-1] + 1) if on else None
        d1, d2, ms = [], [], []
        for k in K:
            i = rel(N[k])
            if i is None: continue
            for D, t in ((d1, 10), (d2, 20)):
                x, y = ang(Q[k], i + t), ang(N[k], i + t)
                if x is not None and y is not None: D.append(x - y)
        g = [(min(Q[k]['up'], 9), min(N[k]['up'], 9)) for k in K]
        print(f"  {a:26s} {len(K):3d} turns: up " + ' / '.join(f"{sum(up(Q[k], t) for k in K):3d}" for t in T) + f"   mean time {st.mean(x for x, y in g):.2f} s   longer/shorter by over 0.3 s {sum(x > y + .3 for x, y in g)}/{sum(x < y - .3 for x, y in g)}   nose 1 s after {st.median(d1) if d1 else 0:+.1f}, 2 s after {st.median(d2) if d2 else 0:+.1f}")
