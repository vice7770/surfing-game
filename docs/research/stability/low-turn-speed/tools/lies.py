"""lies.py TAG WAVES [ARM]: how the board lies on the water at the four phases of the low turn that the clips were read at: nose-up against the water under it and against the level, deg, and (runs with the columns `wetFore` ...) how far from the tail
the bottom is wet, of the board's length: along the middle, along the rail on the wave's side, furthest anywhere. Phases: `going in`: from the stick on until the lean is 5 degrees short of its deepest; `deepest`: within 5 degrees of it, the first time;
`nose coming up`: from there until the nose points 20 degrees toward the wave from above; `leaving`: from there until 3 m from the crest or the nearest place. Only rides that come back to 6 m. Env BOOK_RUNS."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import book
md = np.nanmedian
def lie(q):
    qx, qy, qz, qw = [q[k] for k in ('qx', 'qy', 'qz', 'qw')]; n = len(qx)
    nose = np.stack([-2*(qx*qz+qw*qy), -2*(qy*qz-qw*qx), -(1-2*(qx*qx+qy*qy))], 1); up = np.stack([-q['slopeX'], np.ones(n), -q['slopeZ']], 1); up /= np.linalg.norm(up, axis=1)[:, None]
    return -np.degrees(np.arcsin(np.clip((nose*up).sum(1), -1, 1))), -np.degrees(np.arcsin(np.clip(nose[:, 1], -1, 1)))
def phases(q):
    m = q.marks()
    if m['on'] is None or m['far'] is None: return None
    near = np.where(q['ahead'][m['far']:] <= 6)[0]
    if not len(near): return None
    # The way in ends at 3 m from the crest, or at the nearest place reached.
    on, six = m['on'], m['far'] + int(near[0]); end = m['back'] if m['back'] is not None else m['far'] + int(np.nanargmin(q['ahead'][m['far']:]))
    lean = abs(q['bank']); s = lean[on:six+1]
    if len(s) < 20: return None
    top = s.max(); a = on + int(np.argmax(s >= top - 5)); b = a + int(np.argmax(np.append(s[a-on:] < top - 5, True)))
    c = min(end, b + int(np.argmax(np.append(q.nose[b:end+1] > 20, True))))
    return {'going in': (on, a), 'deepest': (a, b), 'nose coming up': (b, c), 'leaving': (c, end+1)}, top
if __name__ == '__main__':
    tag, waves = sys.argv[1], sys.argv[2].split(','); arms = sys.argv[3].split(',') if len(sys.argv) > 3 else ['today', 'new']
    for w in waves:
        R = book.Run(tag, w); wet = 'wetFore' in R.cols
        for arm in arms:
            V = {}
            for r, q in R.each(arm):
                if ' | ' in r['name'] and not r['name'].endswith('| none'): continue
                z = phases(q)
                if z is None: continue
                z, top = z; rel, lev = lie(q); key = round(float(q['t'][-1]), 3), round(float(top), 2)
                V[key] = {p: [b-a, md(rel[a:b]), md(lev[a:b]), md(q.water[a:b]), md(abs(q['bank'][a:b])), md(abs(q['rail'][a:b])), md(q['load'][a:b])] + ([md(q[k][a:b]) for k in ('wetMid', 'wetIn', 'wetFore', 'wetAft')] if wet else []) if b - a > 2 else None for p, (a, b) in z.items()}
            print(w, arm, 'different rides', len(V))
            for p in ('going in', 'deepest', 'nose coming up', 'leaving'):
                X = np.array([v[p] for v in V.values() if v[p] is not None], float)
                if len(X) < 2: continue
                q1, q3 = np.nanpercentile(X[:, 1], [25, 75])
                print('  %-15s n %3d | %.2f s | nose up on the water %4.0f (%.0f to %.0f), against the level %4.0f | %2.0f km/h through the water, lean %2.0f, rail %2.0f, load %.2f' % (p, len(X), md(X[:, 0])/60, md(X[:, 1]), q1, q3, md(X[:, 2]), md(X[:, 3]), md(X[:, 4]), md(X[:, 5]), md(X[:, 6]))
                      + (' | wet from the tail: middle %.2f, rail on the wave side %.2f, furthest %.2f, begins %.2f' % tuple(md(X[:, k]) for k in (7, 8, 9, 10)) if wet else ''))
