"""3.9z phase 2, R1 (REGISTRATION-p2.md §7): a second reader of the split, written apart from split.py and tables.py.

It shares no code with them. Its own loader, its own fall list from the summary rows (registration §3 of phase 1: take-off
before 2 s, then the 2-8 s stall by the median vW over attached steps in [fall-0.6, fall-0.3] < 6 m/s, then cause
'balance'), and its own parts, rebuilt from the cp row's raw vectors (vB, vC, wB, rF, n), not from its x* fields.
For each fall: the five parts' means over [fall-1.5, fall-0.5) and [fall-0.5, fall), in the sign of cA at the last
standing step, over unfrozen steps; and the onset bin. Compared with split.py's falls.jsonl.

Usage: python3 -I r1p2.py <scratch> <falls.jsonl from split.py>
"""
import json
import os
import sys

root, other = sys.argv[1], sys.argv[2]
FILES = [('C', f'{root}/39z/p2/runs/C/on/big_s{s}.jsonl', s, {'hisway:climb', 'hisway:climb1'}) for s in range(1, 6)] + \
        [('T1', f'{root}/39z/p2/runs/T/on/T1/big_s{s}.jsonl', s, {'hisway:left', 'hisway:right', 'hisway:rev', 'hisway:revR'}) for s in range(1, 6)] + \
        [('T2', f'{root}/39z/p2/runs/T/on/T2/big_s{s}.jsonl', s, {'hisway:left', 'hisway:right'}) for s in range(1, 6)]


def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])


def across(u, n):
    d = u[0] * n[0] + u[1] * n[1] + u[2] * n[2]
    return u[0] - d * n[0]


def five(c):
    n, r, w = c['n'], c['rF'], c['wB']
    neg = lambda v: (-v[0], -v[1], -v[2])
    return {
        'xa': across(c['vB'], n),
        'xs': across(neg(c['vC']), n),
        'xy': across(neg(cross((0, w[1], 0), r)), n),
        'xr': across(neg(cross((0, 0, w[2]), r)), n),
        'xp': across(neg(cross((w[0], 0, 0), r)), n),
    }


mine = {}
worst_sum = 0.0
for setname, path, seed, scripts in FILES:
    if not os.path.exists(path):
        print(f'R1: missing {path}')
        continue
    rows = {}
    summ = {}
    with open(path) as fh:
        for line in fh:
            if '"script":"' not in line:
                continue
            d = json.loads(line)
            if d.get('script') not in scripts:
                continue
            key = (d['script'], d['wave'])
            if d['kind'] == 'summary':
                summ[key] = d
            elif d['kind'] in ('f', 'w', 'cp') and d.get('tS') is not None:
                rows.setdefault(key, {}).setdefault(round(d['tS'], 4), {})[d['kind']] = d
    for key, sm in summ.items():
        fa = sm.get('fellAfterStand')
        if sm.get('stand') is None or fa is None or fa < 2.0:
            continue
        R = rows.get(key, {})
        vs = sorted(R[t]['f']['vW'] for t in R if 'f' in R[t] and R[t]['f'].get('at') == 1 and fa - 0.6 - 1e-6 <= t <= fa - 0.3 + 1e-6)
        if fa <= 8.0 and vs:
            m = len(vs)
            medv = vs[m // 2] if m % 2 else (vs[m // 2 - 1] + vs[m // 2]) / 2
            if medv < 6:
                continue
        if sm.get('cause') != 'balance':
            continue
        st_ = [t for t in sorted(R) if 'f' in R[t] and R[t]['f'].get('ph') == 'standing' and R[t]['f'].get('at') == 1 and t < fa + 1e-9]
        if not st_ or 'w' not in R[st_[-1]]:
            continue
        sg = 1 if R[st_[-1]]['w']['cA'] >= 0 else -1
        out = {}
        for nm, a, b in (('r1a', fa - 1.5, fa - 0.5), ('r1b', fa - 0.5, fa)):
            acc = {x: [] for x in ('xa', 'xs', 'xy', 'xr', 'xp')}
            for t in st_:
                if a - 1e-9 <= t < b - 1e-9 and 'cp' in R[t] and R[t]['cp']['fz'] == 0:
                    p = five(R[t]['cp'])
                    worst_sum = max(worst_sum, abs(sum(p.values()) - R[t]['cp']['xS']))
                    for x in acc:
                        acc[x].append(sg * p[x])
            out[nm] = {x: (sum(v) / len(v) if v else None) for x, v in acc.items()}
        # The onset: 15 bins of 0.1 s from fall - 1.5; mean sigma*cA per bin over unfrozen cp steps.
        A = {}
        for t in st_:
            if fa - 1.5 - 1e-9 <= t < fa - 1e-9 and 'cp' in R[t] and R[t]['cp']['fz'] == 0 and 'w' in R[t]:
                k = int((t - (fa - 1.5)) / 0.1 + 1e-9)
                A.setdefault(k, []).append(sg * R[t]['w']['cA'])
        ks = sorted(A)
        mean = {k: sum(A[k]) / len(A[k]) for k in ks}
        on = ks[-1] if ks else None
        for i in range(len(ks) - 2, -1, -1):
            if mean[ks[i]] < mean[ks[i + 1]]:
                on = ks[i]
            else:
                break
        out['onset'] = on
        mine[(setname, seed, key[0], key[1])] = out

theirs = {}
for line in open(other):
    r = json.loads(line)
    theirs[(r['set'], r['seed'], r['script'], r['wave'])] = r
print(f'R1: falls by R1 {len(mine)}, by split.py {len(theirs)}; same set: {set(mine) == set(theirs)}')
if set(mine) != set(theirs):
    print('  only R1:', sorted(set(mine) - set(theirs)))
    print('  only split.py:', sorted(set(theirs) - set(mine)))
worst = 0.0
ons = 0
for k in set(mine) & set(theirs):
    for nm in ('r1a', 'r1b'):
        for x, v in mine[k][nm].items():
            u = theirs[k][nm][x]
            if v is None or u is None:
                if (v is None) != (u is None):
                    worst = float('inf')
                continue
            worst = max(worst, abs(v - u))
    ons += mine[k]['onset'] != theirs[k]['onset']
print(f'R1: largest difference of a part\'s window mean: {worst:.2e} m/s (pass < 1e-6); onset bins differing: {ons}')
print(f'R1: largest |sum of the parts rebuilt from the raw vectors - xS| over the windows\' unfrozen steps: {worst_sum:.2e} m/s')
by = {}
for k in mine:
    by[(k[0], k[2])] = by.get((k[0], k[2]), 0) + 1
print('R1 falls by set and drive:', dict(sorted(by.items())))
