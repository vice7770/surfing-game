"""The let-go of the stick at different angles, today and with the quick way up: python3 -I upgo.py seeds…   the furthest nose, where it is 1 and 2 s after the let-go, the speed 2 and 3 s after, who is still up"""
import json, os, sys, collections, statistics as st
exec(open('edge.py').read().split("R = []")[0].split('"""', 2)[2])
R = collections.defaultdict(dict)
for s in sys.argv[1:]:
    f = f'runs/upR2{s}.jsonl'
    if not os.path.exists(f): continue
    for l in open(f):
        r = json.loads(l); p = r.get('plan')
        if r['kind'] != 'approach' or not p or r['end'] == 'cut off' or not caught(r): continue
        R[(p['deg'], r['face'])][(s, r['wave'], r['x'], p['dir'])] = r
wrap = lambda a: (a + 180) % 360 - 180
med = lambda a: f"{st.median(a):5.1f}" if a else '    -'
for g in (45, 55, 65, 75):
    ks = set.intersection(*[set(R[(g, a)]) for a in ('now', 'up', 'up2')])
    for a in ('now', 'up2', 'up'):
        Q = [R[(g, a)][k] for k in ks]; rows = []
        for r in Q:
            c = r['climb']; on = [i for i, q in enumerate(c) if q[7] != 0]
            if not on or (r['end'] == 'fell' and on[-1] >= len(c) - 2): rows.append((r, None)); continue
            rows.append((r, on[-1] + 1))
        at = lambda r, i, k: r['climb'][i][k] if i is not None and i < len(r['climb']) else None
        n = lambda t: [wrap(r['plan']['dir'] * at(r, i + int(t * 10), 0)) for r, i in rows if i is not None and at(r, i + int(t * 10), 0) is not None]
        v = lambda t: [at(r, i + int(t * 10), 2) for r, i in rows if i is not None and at(r, i + int(t * 10), 2) is not None]
        top = [max(wrap(r['plan']['dir'] * q[0]) for q in r['climb'][i:i + 25]) for r, i in rows if i is not None and i + 15 < len(r['climb'])]
        print(f"{g} {a:4s} {len(Q):3d} turns  nose at the let-go {med(n(0))}  +0.5 s {med(n(.5))}  +1 s {med(n(1))}  +2 s {med(n(2))}  furthest {med(top)}   speed at +0 {med(v(0))} +1 {med(v(1))} +2 {med(v(2))} +3 {med(v(3))}   up at 2.5/4/5/6/8/10 s " + ' / '.join(f"{sum(up(r, t) for r, i in rows):3d}" for t in (2.5, 4, 5, 6, 8, 10)) + f"  mean {st.mean(min(r['up'], 12) for r, i in rows):.2f}" if Q else '')
