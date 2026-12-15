"""The felt-lean round: what becomes of the felt part's push, on the control's own run-aways. Not registered; decides nothing.

The control's run-aways of line 1 (a last crossing z at 8 m/s or more) and the same rides in the arm. Both are one ride up to the arm's
first action, so at z + t the difference of the ankle's command is what the arm did by then. It is split by the terms of the
balance's command: the felt part itself (gain x weight x miss), and the change of every other term, read from the forecast
without the felt part. Means, because means add up. + stands the body up; mrad. (F2 acts from the turn's first lean on, so by z its
ride is another one, and only 6 of the 18 still ride: it says nothing here.)

usage: FL1=<session scratch>/fl1 python3 tools/takeback.py <seeds: 1 | 1-5> [arm ...]
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rides import load, run_away

a, _, b = sys.argv[1].partition('-')
SEEDS = list(range(int(a), int(b or a) + 1))
ARMS = sys.argv[2:] or ['F1']
D = 180 / math.pi
TERMS = (('the lean', (2,)), ('its rate', (3,)), ('the deck\'s roll', (0,)), ('its rate', (1,)), ('slip, yaw, twist', (4, 5, 6, 7, 9)), ('the ankle\'s rest', (8,)))


def split(q, side):
    """[the felt part, each term from the forecast alone, the aim's part and the bias, the command before its limits]."""
    s = side * 1000
    felt = -s * sum(q['k0'][i] * q['fl'][0] * q['fl'][1 + i] for i in range(4)) if 'fl' in q else 0.0
    out = [felt] + [-s * sum(q['k0'][i] * (q['xh'][i] - q['rx'][i]) for i in idx) for _, idx in TERMS]
    return out + [s * (q['ru'][0] - q['b0']), s * q['raw']]


mean = lambda v: sum(v) / len(v)
print(f'Seeds {SEEDS[0]} to {SEEDS[-1]}. The arm less the control on the control\'s run-aways, at the control\'s z + t; means; mrad, + stands the body up')
print('| arm, t | rides | the felt part | ' + ' | '.join(n for n, _ in TERMS) + ' | aim and bias | **the command** | lean, deg | its rate, deg/s | deck, deg |')
print('| --- | --- | --- |' + ' --- |' * (len(TERMS) + 5))
on = {d: load('on', d, SEEDS, with_lq=True) for d in ('T2', 'C')}
aways = [(d, k, w) for d in on for k, r in on[d].items() for w in [run_away(r)] if w and w[2] >= 8]
for arm in ARMS:
    A = {d: load(arm, d, SEEDS, with_lq=True) for d in on}
    for off in (0, 6, 12, 18, 24):
        rows = []
        for d, key, (side, z, _) in aways:
            c, r, k = on[d][key], A[d][key], z + off
            p, q = c.lq.get(k + 1), r.lq.get(k + 1)
            if p is None or q is None or k > min(c.end, r.end) - 6:
                continue
            rate = lambda x: side * (x.at('bank', k + 1) - x.at('bank', k - 1)) * 30
            rows.append([y - x for x, y in zip(split(p, side), split(q, side))] + [side * (r.at('bank', k) - c.at('bank', k)), rate(r) - rate(c), side * (r.at('roll', k) - c.at('roll', k))])
        if rows:
            m = [mean(c) for c in zip(*rows)]
            n = 3 + len(TERMS)
            assert abs(sum(m[:n - 1]) - m[n - 1]) < 0.5, (sum(m[:n - 1]), m[n - 1])
            print(f'| {arm}, {off / 60:+.1f} s | {len(rows)} of {len(aways)} | ' + ' | '.join(f'{v:+.0f}' for v in m[:n - 1]) + f' | **{m[n - 1]:+.0f}** | {m[n]:+.1f} | {m[n + 1]:+.0f} | {m[n + 2]:+.1f} |')
