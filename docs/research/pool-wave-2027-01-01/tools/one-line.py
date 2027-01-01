"""one-line.py <name or face.json>… [skip=<s>]: one line for each sea: the settled waves' height and slopes near the white, how long they stay steep, the white's speed and angle, the bend and the lag beside the white."""
import json, sys, math, os
S = os.path.dirname(os.path.abspath(__file__))
def q(v, p=.5):
    v = sorted(x for x in v if x is not None and x == x)
    if not v: return float('nan')
    k = (len(v) - 1) * p; a = int(k); b = min(a + 1, len(v) - 1)
    return v[a] + (v[b] - v[a]) * (k - a)
deg = lambda s: float('nan') if s is None else math.degrees(math.atan(s))
skip = float(next((a.split('=')[1] for a in sys.argv if a.startswith('skip=')), 20))
print(f"{'':16s} waves  height 2m   6m  slope(mid) 2m  6m 10m | s over 14° at 6 m, metres | V   crest  angle | lead  lag")
for f in [a for a in sys.argv[1:] if not a.startswith('skip=')]:
    path = f if f.endswith('.json') else os.path.join(S, 'out', f + '.face.json')
    if not os.path.exists(path) and not f.endswith('.json'): path = os.path.join(S, 'out', f + '.json')
    if not os.path.exists(path): print(f"{f:16s} not there yet"); continue
    d = json.load(open(path)); sea = d['sea']; way = sea['way']; A = sea['ahead']; x0 = sea['start']['x']; xs = sea['xs']; col = {a: 3 + 5 * A.index(a) for a in (2, 6, 10)}
    H2, H6, M2, M6, M10, secs, metres, V, C, leads, lags = ([] for _ in range(11)); n = 0
    for w in d['waves']:
        if w['born'] - sea['first'] < skip: continue
        R = w['rows']; k = next((i for i, r in enumerate(R) if (r[1] - x0) * way >= 0), None)
        if k is None or len(R) - k < 60: continue
        n += 1; dt = R[1][0] - R[0][0]; good = [r for r in R[k:] if deg(r[col[6] + 2]) >= 14]
        # the run: as long as the face 6 m from the white keeps 14°, and at least its first 4 s
        secs.append(len(good) * dt); last = good[-1] if len(good) * dt > 1 else R[k]; metres.append(math.hypot(last[1] - R[k][1], last[2] - R[k][2]))
        run = [r for r in R[k:] if r[0] <= max(last[0], R[k][0] + 4)]
        H2 += [r[col[2]] for r in run]; H6 += [r[col[6]] for r in run]; M2 += [deg(r[col[2] + 2]) for r in run]; M6 += [deg(r[col[6] + 2]) for r in run]; M10 += [deg(r[col[10] + 2]) for r in run]
        for i in range(0, len(run) - 20, 5): V.append(math.hypot(run[i + 20][1] - run[i][1], run[i + 20][2] - run[i][2]) / (run[i + 20][0] - run[i][0]))
        C += [r[col[2] + 4] for r in run]
        edge = {round(r[0], 1): r[1] for r in run}; most = []
        for l in w.get('lines', []):
            x = edge.get(round(l[0], 1))
            if x is None: continue
            z = dict(zip(xs, l[1:])); mid3 = lambda at: q([z.get(at + o) for o in (-2, 0, 2)])
            here = [z.get(at) for at in xs if (at - x) * way >= 0 and z.get(at) is not None]
            far = [z[at] for at in xs if 40 <= (at - x) * way <= 50 and z.get(at) is not None]
            if here and far: lags.append(q(far) - here[0])
            for at in xs:
                if (at - x) * way < 25: continue
                # the crest's place less the straight line through 25 m on either side
                a, b, c = z.get(at), z.get(at - 24), z.get(at + 24)
                if None not in (a, b, c): most.append(a - (b + c) / 2)
        if most: leads.append(max(most))
    v, c = q(V), q(C)
    print(f"{f.split('/')[-1].replace('.face.json', ''):16s} {n:3d}    {q(H2):5.2f} {q(H6):5.2f}        {q(M2):4.0f} {q(M6):3.0f} {q(M10):3.0f} | {q(secs):6.1f} s {q(metres):6.0f} m          | {v:4.1f} {c:4.1f} {math.degrees(math.asin(min(1, c / v))) if v == v and v > 0 else float('nan'):5.0f}° | {q(leads):+.1f} {q(lags):+.1f}")
