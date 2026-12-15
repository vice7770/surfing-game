"""The coordinator's recount of 3.9z phase 2 (REVIEW.md), from the cp rows' raw vectors (vB, vC, wB, rF, n).

Own parts (REGISTRATION-p2 section 2), own bins, onset and sides. The fall list is phase 1's (39z/out/rides.jsonl);
only the climbs' phase rule is imported, from tools/tables.py. Adds the slip of the board and of the body against the
board's heading, atan2(v_x, v_z) in board axes: positive is toward the inside of the turn.
Usage: python3 -I p2rc.py <scratch>
"""
import importlib.util
import json
import math
import os
import statistics as st
import sys

root = sys.argv[1]
here = os.path.dirname(os.path.abspath(__file__))
sp = importlib.util.spec_from_file_location('tables', os.path.join(here, '..', 'tools', 'tables.py'))
tables = importlib.util.module_from_spec(sp)
sp.loader.exec_module(tables)
PAT = {'C': '39z/p2/runs/C/on/big_s{}.jsonl', 'T1': '39z/p2/runs/T/on/T1/big_s{}.jsonl', 'T2': '39z/p2/runs/T/on/T2/big_s{}.jsonl'}
SC = {'C': ('hisway:climb', 'hisway:climb1')}
KINDS = {'cp', 'w', 'f', 's', 'c', 'b'}
R = [json.loads(l) for l in open(os.path.join(root, '39z/out/rides.jsonl'))]
fall = {(r['set'], r['seed'], r['script'], r['wave']): r for r in R if r.get('fa') is not None}
want = [r for r in R if r['cls'].startswith('(iii)') and (r['set'] in ('T1', 'T2') or (r['set'] == 'C' and r['script'] in SC['C']))]


def P(u, n):
    return u[0] - (u[0] * n[0] + u[1] * n[1] + u[2] * n[2]) * n[0]


def parts(c):
    w, r, n = c['wB'], c['rF'], c['n']
    return {
        'a': P(c['vB'], n), 'b1': -P(c['vC'], n),
        'yaw': -P((w[1] * r[2], 0.0, -w[1] * r[0]), n),
        'roll': -P((-w[2] * r[1], w[2] * r[0], 0.0), n),
        'pitch': -P((0.0, -w[0] * r[2], w[0] * r[1]), n),
    }


def load(path):
    out = {}
    for line in open(path):
        if not line.startswith('{"kind":"'):
            continue
        k = line[9:line.find('"', 9)]
        if k not in KINDS:
            continue
        d = json.loads(line)
        if d.get('tS') is None:
            continue
        out.setdefault((d['script'], d['wave']), {}).setdefault(round(d['tS'], 4), {})[k] = d
    return out


def deg(x):
    return x * 180 / math.pi


res, nun, nfr = 0.0, 0, 0
recs, eps = [], []
for s in PAT:
    for seed in range(1, 6):
        rides = load(os.path.join(root, PAT[s].format(seed)))
        for key, bt in rides.items():
            for t, d in bt.items():
                c = d.get('cp')
                if not c:
                    continue
                p = parts(c)
                d['p'] = p
                if c.get('fz'):
                    nfr += 1
                else:
                    nun += 1
                    res = max(res, abs(c['xS'] - sum(p.values())))
        for r in want:
            if r['set'] != s or r['seed'] != seed:
                continue
            bt = rides[(r['script'], r['wave'])]
            fa = r['fa']
            ts = [t for t in sorted(bt) if fa - 1.5 - 1e-9 <= t < fa - 1e-9 and bt[t].get('p')]
            last = max(t for t in bt if t < fa - 1e-9 and bt[t].get('w') and bt[t]['w'].get('cA') is not None)
            sg = 1 if bt[last]['w']['cA'] >= 0 else -1
            tau = 1 if st.fmean(bt[t]['cp']['wB'][1] for t in ts) >= 0 else -1
            B = {}
            for t in ts:
                if bt[t]['cp'].get('fz'):
                    continue
                B.setdefault(min(14, int((t - (fa - 1.5)) / 0.1 + 1e-9)), []).append(t)
            K = sorted(B)
            m = lambda f: {k: st.fmean(f(bt[t]) for t in B[k]) for k in K}
            A = m(lambda d: sg * d['w']['cA'] if d.get('w') and d['w'].get('cA') is not None else float('nan'))
            on = 14
            for i in range(len(K) - 1, 0, -1):
                if A[K[i - 1]] < A[K[i]]:
                    on = K[i - 1]
                else:
                    break
            bp = {x: m(lambda d, x=x: sg * d['p'][x]) for x in ('a', 'b1', 'yaw', 'roll', 'pitch')}
            g = lambda ks: {x: bp[x][ks[-1]] - bp[x][ks[0]] for x in bp} if len(ks) > 1 else None
            rec = dict(r, sg=sg, tau=tau, into=sg == tau, on=on, full=g(K), half=g([k for k in K if k >= 10]), pre=g([k for k in K if k < on]))
            raw = {v: m(lambda d, v=v: sg * d['cp'][v][0]) for v in ('vB', 'vC')}
            leak = {v: m(lambda d, v=v: sg * (P(d['cp'][v], d['cp']['n']) - d['cp'][v][0])) for v in ('vB', 'vC')}
            rec['raw'], rec['leak'] = {}, {}
            for nm, ks in (('full', K), ('half', [k for k in K if k >= 10]), ('last quarter', [k for k in K if k >= 12])):
                if len(ks) > 1:
                    rec['raw'][nm] = tuple(raw[v][ks[-1]] - raw[v][ks[0]] for v in ('vB', 'vC'))
                    rec['leak'][nm] = tuple(leak[v][ks[-1]] - leak[v][ks[0]] for v in ('vB', 'vC'))
            rec['slip'] = {}
            for mk in (1.4, 1.0, 0.5, 0.25, 0.05):
                tt = [t for t in ts if fa - mk - 0.05 <= t < fa - mk + 0.05]
                if tt:
                    rec['slip'][mk] = tuple(deg(math.atan2(tau * st.fmean(bt[t]['cp'][v][0] for t in tt), st.fmean(bt[t]['cp'][v][2] for t in tt))) for v in ('vC', 'vB'))
            recs.append(rec)
        if s == 'C':
            for (sc, wv), bt in rides.items():
                if sc not in SC['C']:
                    continue
                ph = tables.phases_climb(sc, bt)
                last = max(ph) if ph else None
                fr = fall.get((s, seed, sc, wv))
                cut = None if fr is None else max(t for t in ph if t < fr['fa'] - 1e-9) - 1.5
                cur, E = None, []
                for t in sorted(ph):
                    if cur and ph[t] == 'up turn' and t - cur[-1] <= 0.05 + 1e-9:
                        cur.append(t)
                    else:
                        if cur:
                            E.append(cur)
                        cur = [t] if ph[t] == 'up turn' else None
                if cur:
                    E.append(cur)
                for e in E:
                    falling = fr is not None and fr['cls'].startswith('(iii)') and max(t for t in ph if t < fr['fa'] - 1e-9) in e
                    if not falling and cut is not None:
                        e = [t for t in e if t <= cut + 1e-9]
                    if not e:
                        continue
                    first = [t for t in e if t < e[0] + 1.5 and bt[t].get('cp')]
                    if not first:
                        continue
                    tau = 1 if st.fmean(bt[t]['cp']['wB'][1] for t in first) >= 0 else -1
                    row = {'f': falling}
                    for k in (4, 8, 10, 12, 14):
                        tt = [t for t in e if e[0] + 0.1 * k <= t < e[0] + 0.1 * (k + 1) and bt[t].get('cp')]
                        if tt:
                            row[k] = (deg(st.fmean(tau * bt[t]['cp']['wB'][1] for t in tt)), st.fmean(tau * (bt[t]['p']['a'] + bt[t]['p']['b1']) for t in tt),
                                      deg(math.atan2(tau * st.fmean(bt[t]['cp']['vC'][0] for t in tt), st.fmean(bt[t]['cp']['vC'][2] for t in tt))))
                    eps.append(row)

print(f'residual: largest |xS - sum of my parts| on {nun} unfrozen steps {res:.2e} m/s; frozen steps {nfr}')
G = {}
for r in recs:
    G.setdefault((r['set'], r['phase'] if r['set'] == 'C' else 'all'), []).append(r)
med = lambda xs: f'{st.median(xs):+.3f}' if xs else '-'
for g, rs in sorted(G.items()):
    print(f'\n{g}: n {len(rs)}; into the turn {sum(r["into"] for r in rs)}; onset median {1.5 - 0.1 * st.median(r["on"] for r in rs):.2f} s before')
    for nm in ('full', 'half', 'pre'):
        D = [r[nm] for r in rs if r[nm]]
        if not D:
            continue
        ap = [d['a'] + d['b1'] for d in D]
        five = {x: sum(max(d, key=lambda y: d[y]) == x for d in D) for x in ('a', 'b1', 'yaw', 'roll', 'pitch')}
        two = sum((d['a'] + d['b1']) > max(d['yaw'], d['roll'], d['pitch']) for d in D)
        print(f'  {nm} (n {len(D)}): a {med([d["a"] for d in D])} b1 {med([d["b1"] for d in D])} a\' {med(ap)} yaw {med([d["yaw"] for d in D])} roll {med([d["roll"] for d in D])} pitch {med([d["pitch"] for d in D])} | largest of five {five} | a\' largest vs swings {two}')
    for mk in (1.4, 1.0, 0.5, 0.25, 0.05):
        q = [r['slip'][mk] for r in rs if mk in r['slip']]
        if q:
            print(f'  slip at -{mk:.2f} s: board {med([a for a, b in q])} deg, body {med([b for a, b in q])} deg (n {len(q)})', end=';')
    print()
    for nm in ('full', 'half', 'last quarter'):
        q = [(r['raw'][nm], r['leak'][nm]) for r in rs if nm in r['raw']]
        if q:
            b = [x[0][0] for x in q]
            c = [-x[0][1] for x in q]
            print(f'  unprojected, {nm}: body toward the fall {med(b)}, board away from it {med(c)} m/s; body larger on {sum(i > j for i, j in zip(b, c))} of {len(q)}; projection leak body {med([x[1][0] for x in q])}, board {med([-x[1][1] for x in q])}')
print('\nup-turn episodes, falling / surviving (yaw deg/s, a\' m/s, board slip deg):')
for k in (4, 8, 10, 12, 14):
    f = [e[k] for e in eps if e['f'] and k in e]
    c = [e[k] for e in eps if not e['f'] and k in e]
    print(f'  +{0.1 * k:.1f} s: n {len(f)}/{len(c)}; yaw {med([x[0] for x in f])}/{med([x[0] for x in c])}; a\' {med([x[1] for x in f])}/{med([x[1] for x in c])}; slip {med([x[2] for x in f])}/{med([x[2] for x in c])}')
