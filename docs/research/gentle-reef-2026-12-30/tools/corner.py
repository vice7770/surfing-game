"""corner.py <today's tapes> <trial's tapes> [...more pairs] : the surfers `record.ts` puts down standing on the open face as each wave comes over the reef's corner (canyon-bend, section 3, `meetfair.py`), both floors side by side.
Only surfers with a partner on the other floor count: the same place, hand and gate, put down within 1.5 s of each other (the swells are numbered by that moment, since one floor may count a small swell that the other does not).
Left out: who was put on white water, and who fell within 0.3 s (the setting down threw them; counted). The share still up after 1, 2 and 3 s: mean over a wave's surfers, then over the waves. Pairs: the same place, moment, wave and hand on both floors, both set down well."""
import json, sys, collections
import numpy as np
ZONES = (('corner x 68-56', (68, 62, 56)), ('after x 50-38', (50, 44, 38)), ('even x 10, 0', (10, 0))); HANDS = ('own R2', 'line R2', 'own L2', 'line L2')
life = lambda q: q['fell'] - q['placed'] if q['fell'] else 99.
def share(Q):
    ok = [q for q in Q if life(q) > .3]; per = collections.defaultdict(list)
    for q in ok: per[q['sea'], q['wave']].append([life(q) > k for k in (1, 2, 3)])
    return len(Q), len(Q) - len(ok), (np.mean([np.mean(v, 0) for v in per.values()], 0) if per else np.full(3, np.nan)), len(per)
def show(Q): n, bad, m, w = share(Q); return f'{n:4d} {bad:3d} ' + ' '.join(f'{100 * v:4.0f}' for v in m) + f' ({w} waves)'
A = sys.argv[1:]; ALL = ([], [])
for pa, pb in list(zip(A[::2], A[1::2])) + [('all', 'all')]:
    if pa == 'all': S = ALL
    else:
        S = [[{**q, 'sea': pa.split('/')[-1].split('-')[-1]} for q in json.load(open(p + '/sea.json'))['surfers'] if q['from']['white'] < .5] for p in (pa, pb)]
        T = []  # the swells: moments at one gate and place more than 3 s apart
        for q in sorted(S[0] + S[1], key=lambda q: (q['from']['gate'], q['placed'])):
            if not T or T[-1][0] != q['from']['gate'] or q['placed'] - T[-1][1] > 3: T.append((q['from']['gate'], q['placed'], len(T)))
            q['wave'] = T[-1][2] - next(t[2] for t in T if t[0] == q['from']['gate'])
        name = lambda q: (q['from']['gate'], q['from']['x'], q['hand']); have = [{}, {}]
        for k in (0, 1):
            for q in S[k]: have[k].setdefault(name(q), []).append(q['placed'])
        S = [[q for q in S[k] if any(abs(q['placed'] - t) < 1.5 for t in have[1 - k].get(name(q), []))] for k in (0, 1)]; print('with a partner', len(S[0]), len(S[1]))
        for k in (0, 1): ALL[k].extend(S[k])
    print(f"\n{pa.split('/')[-1]}   put down, thrown by it | up after 1, 2, 3 s, of 100 | today || trial")
    for zone, xs in ZONES:
        for hand in (None,) + HANDS:
            Q = [[q for q in s if q['from']['x'] in xs and hand in (None, q['hand'])] for s in S]
            if hand is None: print(f"  {zone}, up after 3 s wave by wave: " + ', '.join((lambda a, b: f"{k[0]} {k[1]}: {100 * a:.0f} / {100 * b:.0f}")(*[np.mean([life(q) > 3 for q in s if (q['sea'], q['wave']) == k and life(q) > .3] or [np.nan]) for s in Q]) for k in sorted({(q['sea'], q['wave']) for q in Q[0]})))
            print(f"  {zone if hand is None else '':16}{hand or 'all four':9} {show(Q[0])} || {show(Q[1])}")
        key = lambda q: (q['sea'], q['wave'], q['from']['gate'], q['from']['x'], q['hand']); M = [{key(q): life(q) for q in s if q['from']['x'] in xs and life(q) > .3} for s in S]; both = [k for k in M[0] if k in M[1]]
        print(f"      pairs {len(both)}: up 3 s on both {sum(M[0][k] > 3 and M[1][k] > 3 for k in both)}, only today {sum(M[0][k] > 3 >= M[1][k] for k in both)}, only trial {sum(M[1][k] > 3 >= M[0][k] for k in both)}, on neither {sum(M[0][k] <= 3 and M[1][k] <= 3 for k in both)} | why after 0.3 s: " + ' || '.join(str(dict(collections.Counter(q['cause'] for q in s if q['from']['x'] in xs and .3 < life(q) < 9))) for s in S))
