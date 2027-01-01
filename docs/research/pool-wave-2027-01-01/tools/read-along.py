"""read-along.py <face.json>… [skip=<s>] [at=2,6,10]: the open face along the run, by the seconds since the white passed the place where the surfer waits: height (m), slope of the middle part, steepest metre, at so many metres along the crest from the white; the middle of all waves. Then how long it stays at 12, 14, 16 and 18 degrees."""
import json, sys, math
def q(v, p=.5):
    v = sorted(x for x in v if x is not None and x == x)
    if not v: return float('nan')
    k = (len(v) - 1) * p; a = int(k); b = min(a + 1, len(v) - 1)
    return v[a] + (v[b] - v[a]) * (k - a)
deg = lambda s: float('nan') if s is None else math.degrees(math.atan(s))
arg = lambda n, d: next((a.split('=')[1] for a in sys.argv if a.startswith(n + '=')), d)
skip, until, AT = float(arg('skip', 0)), float(arg('until', 1e9)), [int(a) for a in arg('at', '2,6,10').split(',')]
for f in [a for a in sys.argv[1:] if a.endswith('.json')]:
    d = json.load(open(f)); sea = d['sea']; way = sea['way']; A = sea['ahead']; x0 = sea['start']['x']; bins = {}; holds = {a: [] for a in AT}; n = 0
    for w in d['waves']:
        if not skip <= w['born'] - sea['first'] <= until: continue
        R = w['rows']; k = next((i for i, r in enumerate(R) if (r[1] - x0) * way >= 0), None)
        if k is None or len(R) - k < 15: continue
        n += 1; t0 = R[k][0]; stay = {a: {} for a in AT}
        for r in R[max(0, k - 20):]:
            b = math.floor((r[0] - t0) / 2); cell = bins.setdefault(b, {a: [[], [], []] for a in AT} | {'x': [], 'z': []})
            cell['x'].append((r[1] - x0) * way); cell['z'].append(r[2])
            for a in AT:
                i = 3 + 5 * A.index(a)
                for j, v in enumerate((r[i], deg(r[i + 2]), deg(r[i + 1]))): cell[a][j].append(v)
        for a in AT:
            i = 3 + 5 * A.index(a); out = {}
            for lim in (12, 14, 16, 18):
                good = [r for r in R[k:] if deg(r[i + 2]) >= lim]; out[lim] = len(good) * (R[1][0] - R[0][0])
            holds[a].append(out)
    if not n: print(f.split('/')[-1], 'no waves'); continue
    print(f"== {f.split('/')[-1]}: {n} waves; from the white at the start (x {x0}): metres along, then at " + ', '.join(f'{a} m' for a in AT) + ' from the white: height / middle / steepest')
    for b in sorted(bins):
        c = bins[b]
        if len(c['x']) < 5 * max(1, n // 2): continue
        print(f"  {2 * b:3d} to {2 * b + 2:2d} s  {q(c['x']):5.0f} m  z {q(c['z']):5.0f} | " + ' | '.join(f"{q(c[a][0]):.2f} m {q(c[a][1]):4.0f}° {q(c[a][2]):4.0f}°" for a in AT))
    for a in AT: print(f"  {a} m from the white, seconds with a middle slope of at least " + ', '.join(f"{lim}°: {q([h[lim] for h in holds[a]]):.1f}" for lim in (12, 14, 16, 18)))
