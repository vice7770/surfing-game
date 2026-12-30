"""pairs.py <rides' folder> <tapes' folder> <sea wave,sea wave,…> : the same low turn and the same hand on both floors, one against the other (`turns.py` counts each floor by itself).
Low turns held on: up 3 and 5 s after the stand, wave by wave. Hands: the speed square to the wall, whole turns. Then the shoulders leading (L1) by that speed on each size of wave alone, identical rides once: since the slow meetings are mostly Medium's, only this tells the speed from the wave."""
import sys, os
import numpy as np
from math import comb
from meet import rides, turn
R, T, W = sys.argv[1], sys.argv[2], [w.split() for w in sys.argv[3].split(',')]; SIDES = ('today', 'trial'); tot = np.zeros(7, int)
print('LOW TURNS held on, the same place, begin and depth on both floors: up after 3 s today, trial | after 5 s today, trial (only today, only trial) | the fall, middle, s'); stood = {k: {} for k in SIDES}
for s, w in W:
    D = [{(j['arm'], j['name']): j['fell'] for j, _, _ in rides(f'{R}/{k}-{s}-{w}-low')} for k in SIDES]
    for k, d in zip(SIDES, D): stood[k][s, w] = len({a for a, _ in d})
    J = set(D[0]) & set(D[1]); up = lambda d, k, t: d[k] is None or d[k] > t; v = np.array([len(J), *(sum(up(d, k, 3) for k in J) for d in D), *(sum(up(d, k, 5) for k in J) for d in D), sum(up(D[0], k, 5) and not up(D[1], k, 5) for k in J), sum(up(D[1], k, 5) and not up(D[0], k, 5) for k in J)]); tot += v
    print(f'  {s} wave {w}: {v[0]:4d} | {v[1]:4d} {v[2]:4d} | {v[3]:3d} {v[4]:3d} ({v[5]}, {v[6]}) | ' + ' '.join(f'{np.median([d[k] or 9 for k in J]):.2f}' for d in D) + f" | places that stand up {stood['today'][s, w]} and {stood['trial'][s, w]}")
print(f'  all: {tot[0]} | {tot[1]} {tot[2]} | {tot[3]} {tot[4]} ({tot[5]}, {tot[6]}) | places that stand up {sum(stood["today"].values())} and {sum(stood["trial"].values())}')
H = {k: {} for k in SIDES}; ONE = {k: {} for k in SIDES}
for k in SIDES:
    for s, w in W:
        p = f'{R}/{k}-{s}-{w}-hand'
        if not os.path.exists(p + '.jsonl'): continue
        for j, x, c in rides(p):
            o = turn(f'{T}/{k}-{s}', j, x, c); _, b, st, form, q = j['name'].split('|'); o.update(low=(s, w, j['arm'], b, st), form=form); H[k][s, w, j['arm'], b, st, form, q] = o
            if not o['gone']: ONE[k].setdefault((s, w) + o['key'], o)
J = sorted(set(H['today']) & set(H['trial'])); A, B = ([H[k][n] for n in J] for k in SIDES); d = np.array([b['sq'] - a['sq'] for a, b in zip(A, B) if 'sq' in a and 'sq' in b])
print(f'HANDS, the same on both floors: {len(J)} | square at the foot, trial less today: middle {np.nanmedian(d):+.2f} m/s, slower in {np.sum(d < 0)} of {np.isfinite(d).sum()}')
for k in ('above', 'both'): print(f"  whole {'from above' if k == 'above' else 'in both views'}: on both floors {sum(a[k] and b[k] for a, b in zip(A, B))}, only today {sum(a[k] and not b[k] for a, b in zip(A, B))}, only the trial {sum(b[k] and not a[k] for a, b in zip(A, B))}")
def fisher(a, n, b, m):  # two-sided
    P = lambda i: comb(n, i) * comb(m, a + b - i) / comb(n + m, a + b); p0 = P(a); return sum(P(i) for i in range(max(0, a + b - m), min(n, a + b) + 1) if P(i) <= p0 * (1 + 1e-9))
print('L1 by the speed square to the wall, both floors together, identical rides once: presses (low turns) / whole from above / in both views')
for size, name in (('b', 'Big'), ('m', 'Medium')):
    V = [(k, o) for k in SIDES for o in ONE[k].values() if o['form'] == 'L1' and o['low'][0][0] == size and np.isfinite(o.get('sq', np.nan))]; f = lambda lo, hi: [(k, o) for k, o in V if lo <= o['sq'] < hi]; g = lambda Q: (len(Q), len({(k, o['low']) for k, o in Q}), sum(o['above'] for _, o in Q), sum(o['both'] for _, o in Q))
    print(f'  {name}: ' + ' | '.join(f"{n} {'%d (%d) / %d / %d' % g(f(lo, hi))}" for n, lo, hi in (('under 5', -99, 5), ('5 to 6', 5, 6), ('6 to 7', 6, 7), ('7 to 8', 7, 8), ('over 8', 8, 99))))
    a, b = g(f(-99, 6)), g(f(6, 99))
    if a[0] and b[0]: print(f'    under 6 against 6 and more: from above {a[2]} of {a[0]} and {b[2]} of {b[0]} (chance alone {fisher(a[2], a[0], b[2], b[0]):.4f}, as if every press stood for itself), in both views {a[3]} of {a[0]} and {b[3]} of {b[0]} ({fisher(a[3], a[0], b[3], b[0]):.4f})')
