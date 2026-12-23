"""On a board that has slowed to <v> m/s through the water: what tells the surfers who are up 2 s later from those who are not? python3 -I saved.py <v> <arm> files…"""
import json, sys, math, statistics as st
exec(open('edge.py').read().split("R = []")[0].split('"""', 2)[2]); D = math.radians; wrap = lambda a: (a + 180) % 360 - 180
def thru(c):
    vx, vz = c[2] * math.sin(D(c[1])), c[2] * math.cos(D(c[1])); return (vx - c[21]) * math.sin(D(c[0])) + (vz - c[22]) * math.cos(D(c[0]))
v, arm = float(sys.argv[1]), sys.argv[2]; up, down = [], []
for f in sys.argv[3:]:
    for l in open(f):
        r = json.loads(l); p = r.get('plan')
        if r['kind'] != 'approach' or not p or r['face'] != arm or not caught(r): continue
        c = r['climb']
        i = next((i for i in range(20, len(c)) if thru(c[i]) < v and c[i][19] < .5 and abs(c[i][4]) < 12), None)
        if i is None or len(c) < i + 1: continue
        later = r['up'] - i / 10 if r['end'] == 'fell' else 99
        if r['end'] != 'fell' and (len(c) - i) / 10 < 2: continue  # the test ended before two seconds were over
        if later < 99 and r['end'] == 'cut off': continue
        q = c[i]; h = c[max(0, i - 5)]
        if q[6] is None: continue
        closing = (h[6] - q[6]) / .5 if h[6] is not None else 0
        (up if later > 2 else down).append((q[6], closing, abs(wrap(q[0])), q[5], q[2], i / 10))
print(f"{arm}: {len(up)} up 2 s later, {len(down)} not")
for n, a in (('up', up), ('down', down)):
    if len(a) > 3: print(f"  {n:5s}" + '  '.join(f"{t} {st.median(x[j] for x in a):.1f} ({st.quantiles([x[j] for x in a], n=4)[0]:.1f} to {st.quantiles([x[j] for x in a], n=4)[2]:.1f})" for j, t in enumerate(('m ahead', 'closing m/s', 'nose', 'slope', 'm/s', 'at s'))))
rows = sorted([(x, 1) for x in up] + [(x, 0) for x in down]); n = len(rows)
for j, t in ((0, 'm ahead of the crest'), (1, 'closing'), (2, 'nose'), (3, 'slope'), (4, 'm/s over ground')):
    w = sorted((x[j], k) for x, k in rows); third = [w[:n // 3], w[n // 3:2 * n // 3], w[2 * n // 3:]]
    print(f"  by {t}: " + ' | '.join(f"{g[0][0]:.1f} to {g[-1][0]:.1f}: {100 * sum(k for _, k in g) / len(g):.0f} %" for g in third))
for lo, hi in ((0, 4), (4, 6), (6, 9), (9, 90)):
    a, b = sum(lo <= x[3] < hi for x in up), sum(lo <= x[3] < hi for x in down)
    print(f"  slope {lo} to {hi}: {a} of {a + b} up two seconds later")
