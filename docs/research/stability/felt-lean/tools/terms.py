"""The felt-lean round: what the ankle's command is made of through a deep lean, term by term. Not registered; decides nothing.

The ankle's command before its limits = the aim's part - the sum of gain x (the state read - the state aimed at) - the bias, from the
balance's own row. Every number is toward standing the body up (+) or letting it lean further (-), mrad; the ankle can give 250.
"The state read" is the forecast with the felt part on top (F1, F2). Medians over the deep leans on T2 and the climbs whose
crossing of 30 deg (z) was at 8 m/s or more, by how they ended. The arms' leans are not the same rides, so the differences between
two arms here say nothing about a cause: `takeback.py` has the same rides side by side.

usage: FL1=<session scratch>/fl1 python3 tools/terms.py <seeds: 1 | 1-5> [arm ...]
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rides import deep_leans, load, median

a, _, b = sys.argv[1].partition('-')
SEEDS = list(range(int(a), int(b or a) + 1))
ARMS = sys.argv[2:] or ['on', 'F1', 'F2']
D = 180 / math.pi
GROUPS = (('the lean', (2,)), ('its rate', (3,)), ('the deck\'s roll', (0,)), ('its rate', (1,)), ('slip, yaw, twist', (4, 5, 6, 7, 9)), ('the ankle\'s own rest', (8,)))


def terms(q, side):
    x = list(q['xh'])
    if 'fl' in q:
        for i in range(4):
            x[i] += q['fl'][0] * q['fl'][1 + i]
    out = [side * 1000 * -sum(q['k0'][i] * (x[i] - q['rx'][i]) for i in idx) for _, idx in GROUPS]
    felt = side * 1000 * -sum(q['k0'][i] * (x[i] - q['xh'][i]) for i in range(4))
    return out + [side * 1000 * q['ru'][0], side * 1000 * -q['b0'], side * 1000 * q['raw'], side * 1000 * q['sent'], felt], x


print(f'Seeds {SEEDS[0]} to {SEEDS[-1]}. Terms of the ankle\'s command, mrad, + stands the body up; (n) leans still riding then')
print('| arm, ended | s after z | lean (aim) deg | deck (aim) deg | ' + ' | '.join(g for g, _ in GROUPS) + ' | the aim\'s part | the bias | asked | sent | of it the felt part |')
print('| --- | --- | --- | --- |' + ' --- |' * (len(GROUPS) + 5))
for arm in ARMS:
    R = {d: load(arm, d, SEEDS, with_lq=True) for d in ('T2', 'C')}
    for fell in (True, False):
        for off in (0, 6, 12, 18, 24, 36):
            rows = []
            for d in R:
                for r in R[d].values():
                    for l in deep_leans(r):
                        if l['z'] is None or l['fell'] != fell or not r.at('vW', l['z']) >= 8:
                            continue
                        k = l['z'] + off
                        q = r.lq.get(k + 1)
                        if q is None or k > r.end - 6:
                            continue
                        t, x = terms(q, l['side'])
                        s = -l['side'] * D
                        rows.append([s * x[2], s * q['rx'][2], s * x[0], s * q['rx'][0]] + t)
            if rows:
                m = [median(c) for c in zip(*rows)]
                print(f'| {arm}, {"fell" if fell else "came back"} | {off / 60:+.1f} ({len(rows)}) | {m[0]:.0f} ({m[1]:.0f}) | {m[2]:.0f} ({m[3]:.0f}) | ' + ' | '.join(f'{v:+.0f}' for v in m[4:]) + ' |')
