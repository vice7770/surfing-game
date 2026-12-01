"""Coordinator's independent check of 3.8b findings 5 and 7, per ride (not pooled rows).
(a) bank and rail, deg, toward the steer (the ride's own ask sign), median over tS 1.75-2.25 per ride, rides up through
    2.25; then the median over rides per stance, and the paired deep-minus-tall on the same seed, wave and side.
(b) the aim's yaw-rate state (rYaw) and the predicted board's (pYaw), deg/s, median over tS 1.5-2.0 per ride, rides up
    through 2.0; median over rides. Rows: o rows of each run's big_s{1,2,3}.jsonl."""
import json, sys, collections, statistics as st
S = sys.argv[1]
RUNS = {'today': f'{S}/38a/runs/today36z', 'braced': f'{S}/38a/runs/fix-braced', 'pic': f'{S}/38b/runs/pic', 'half-est': f'{S}/38b/runs/half-est', 'half-gains': f'{S}/38b/runs/half-gains'}
def orows(path):
    F = collections.defaultdict(list)
    for l in open(path):
        if l.startswith('{"kind":"o"'):
            o = json.loads(l)
            if 'rid' not in o: F[(o['wave'], o['script'])].append(o)
    return F
def sgn(rs):
    x = [o['ask'] for o in rs if 1.0 <= o['tS'] < 2.0 and o['ask'] != 0]; return (1 if st.mean(x) > 0 else -1) if x else 0
for run, d in RUNS.items():
    A = {}; Y = {}
    for s in (1, 2, 3):
        F = orows(f'{d}/big_s{s}.jsonl')
        for (w, sc), rs in F.items():
            p = sc.split(':')
            if len(p) != 2 or p[1] not in ('left', 'right') or p[0] not in ('none', 'compress', 'crouch'): continue
            g = sgn(rs)
            if not g: continue
            last = max(o['tS'] for o in rs)
            win = [o for o in rs if 1.75 <= o['tS'] < 2.25]
            if last >= 2.25 and win:
                A[(s, w, p[0], p[1])] = (st.median(g * o['bank'] for o in win), st.median(g * o['rail'] for o in win))
            win2 = [o for o in rs if 1.5 <= o['tS'] < 2.0 and o.get('rYaw') is not None]
            if last >= 2.0 and win2:
                Y[(s, w, p[0], p[1])] = (st.median(g * o['rYaw'] for o in win2), st.median(g * o['pYaw'] for o in win2))
    out = []
    for stance in ('none', 'compress', 'crouch'):
        ks = [k for k in A if k[2] == stance]
        b = st.median(A[k][0] for k in ks) if ks else float('nan'); r = st.median(A[k][1] for k in ks) if ks else float('nan')
        pr = [(A[k][0] - A[(k[0], k[1], 'none', k[3])][0], A[k][1] - A[(k[0], k[1], 'none', k[3])][1]) for k in ks if stance != 'none' and (k[0], k[1], 'none', k[3]) in A]
        pt = f" | vs tall bank {st.median(x[0] for x in pr):+.1f} rail {st.median(x[1] for x in pr):+.1f} ({len(pr)})" if pr else ''
        ky = [k for k in Y if k[2] == stance]
        yy = f" | aim yaw {st.median(Y[k][0] for k in ky):.1f} board pred {st.median(Y[k][1] for k in ky):.1f} ({len(ky)})" if ky else ''
        out.append(f"{stance}: bank {b:.1f} rail {r:.1f} ({len(ks)}){pt}{yy}")
    print(f'== {run}\n   ' + '\n   '.join(out))
