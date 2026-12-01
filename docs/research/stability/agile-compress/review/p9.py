"""Per ride, tS 1.75-2.25 medians toward the steer: the asked lean (ask), the aim's bank (rBank), the achieved bank,
the board's roll and rail, the scheduled rail (sRail), the achieved depth (yd), the ankle command (uA, rad->deg) and
the twist command (uT); rides up through 2.25. Then the median over rides per stance, and paired deep-minus-tall."""
import json, sys, collections, statistics as st, math
S = sys.argv[1]
RUNS = {'today': f'{S}/38a/runs/today36z', 'braced': f'{S}/38a/runs/fix-braced', 'pic': f'{S}/38b/runs/pic'}
K = ['ask', 'rBank', 'bank', 'roll', 'rail', 'sRail', 'yd', 'uA', 'uT', 'aRoom', 'aSat', 'cap']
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
    A = {}
    for s in (1, 2, 3):
        for (w, sc), rs in orows(f'{d}/big_s{s}.jsonl').items():
            p = sc.split(':')
            if len(p) != 2 or p[1] not in ('left', 'right') or p[0] not in ('none', 'compress', 'crouch'): continue
            g = sgn(rs); win = [o for o in rs if 1.75 <= o['tS'] < 2.25]
            if not g or max(o['tS'] for o in rs) < 2.25 or not win: continue
            row = {}
            for k in K:
                v = [o[k] for o in win if o.get(k) is not None]
                if not v: continue
                m = st.median(v)
                if k in ('yd', 'aRoom', 'aSat', 'cap'): row[k] = m
                elif k == 'uA': row[k] = g * m * 180 / math.pi
                else: row[k] = g * m
            A[(s, w, p[0], p[1])] = row
    print(f'== {run}')
    for stance in ('none', 'compress', 'crouch'):
        ks = [k for k in A if k[2] == stance]
        med = {k: st.median(A[x][k] for x in ks if k in A[x]) for k in K if any(k in A[x] for x in ks)}
        line = ' '.join(f'{k} {v:.2f}' if k in ('yd', 'aRoom', 'aSat') else f'{k} {v:.1f}' for k, v in med.items())
        if stance != 'none':
            pr = [x for x in ks if (x[0], x[1], 'none', x[3]) in A]
            dd = {k: st.median(A[x][k] - A[(x[0], x[1], 'none', x[3])][k] for x in pr if k in A[x] and k in A[(x[0], x[1], 'none', x[3])]) for k in ('rBank', 'bank', 'roll', 'rail', 'sRail', 'uA')}
            line += ' || vs tall: ' + ' '.join(f'{k} {v:+.1f}' for k, v in dd.items()) + f' ({len(pr)})'
        print(f'   {stance:8s} ({len(ks)}) {line}')
