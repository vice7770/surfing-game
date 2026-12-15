"""The felt-lean round: the 2 s turn 1 s after the stick comes back: how far round, and how fast. Not registered; decides nothing.

The arm less the control on the same ride, standing in both then: the heading toward the stick since the press (line 3's
"1 s after the release"), and the speed through the water at the same step. Then one value a wave (the mean of its left and
right ride), because the two share their sea; "coin" as in chance.py.

usage: FL1=<session scratch>/fl1 python3 tools/after.py <seeds: 1 | 1-5>
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rides import load, median

a, _, b = sys.argv[1].partition('-')
SEEDS = list(range(int(a), int(b or a) + 1))


def coin(x, y):
    n = x + y
    return 1.0 if n == 0 else min(1.0, 2 * sum(math.comb(n, i) for i in range(min(x, y) + 1)) / 2 ** n)


def by_wave(d):
    waves = {}
    for (s, _, w), v in d.items():
        waves.setdefault((s, w), []).append(v)
    return [sum(v) / len(v) for v in waves.values()]


on = load('on', 'T2', SEEDS)
print(f'Seeds {SEEDS[0]} to {SEEDS[-1]}, T2, 1 s after the release; medians, the arm less the control; waves with more, with less')
print('| arm | rides | heading, deg | waves: more, less | coin | speed, m/s (the control\'s) | waves: more, less | coin |')
print('| --- | --- | --- | --- | --- | --- | --- | --- |')
for arm in ('F1', 'F2', 'P', 'E', 'P0'):
    A, turn, speed, base = load(arm, 'T2', SEEDS), {}, {}, []
    for key, c in on.items():
        r, k0, k1 = A[key], c.press(), c.release()
        if k0 is None or k1 is None or not (r.has(k1 + 60) and c.has(k1 + 60)):
            continue
        s = 1 if c.at('st', k0) > 0 else -1
        turn[key] = s * (r.heading(k1 + 60, k0) - c.heading(k1 + 60, k0))
        speed[key] = r.at('vW', k1 + 60) - c.at('vW', k1 + 60)
        base.append(c.at('vW', k1 + 60))
    cells = []
    for d, eps in ((turn, 0.05), (speed, 0.005)):
        w = by_wave(d)
        up, down = sum(v > eps for v in w), sum(v < -eps for v in w)
        cells.append((median(d.values()), f'{up}, {down}', coin(up, down)))
    print(f'| {arm} | {len(turn)} | {cells[0][0]:+.1f} | {cells[0][1]} | {cells[0][2]:.3f} | {cells[1][0]:+.2f} ({median(base):.1f}) | {cells[1][1]} | {cells[1][2]:.3f} |')
