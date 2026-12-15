"""The felt-lean round: which changes in the counts are more than chance makes? Not registered; decides nothing.

Every arm's count is a difference of few rides, and one ride answers to anything. So, by the pair of the same ride: how many
are new in the arm, how many are gone, and how often an even coin gives a split at least this uneven (two-sided). The drives
of one wave share their sea and often their first second, so the same again with one vote a wave (its net change; ties left out).

usage: FL1=<session scratch>/fl1 python3 tools/chance.py <seeds: 1 | 1-5>
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rides import CLASSES, deep_leans, fall_class, load, run_away

a, _, b = sys.argv[1].partition('-')
SEEDS = list(range(int(a), int(b or a) + 1))
ARMS = ['F1', 'F2', 'P', 'E', 'P0']


def coin(x, y):
    n = x + y
    return 1.0 if n == 0 else min(1.0, 2 * sum(math.comb(n, i) for i in range(min(x, y) + 1)) / 2 ** n)


def away(r):
    w = run_away(r)
    return bool(w and w[2] >= 8)


leans = lambda r: [l for l in deep_leans(r) if l['z'] is not None]
WHAT = [
    ('run-aways at 8 m/s or more (line 1)', ('T2', 'C'), away),
    ('balance falls, all eight drives', ('T1', 'T2', 'C'), lambda r: fall_class(r) == 'balance'),
    ('falls before 2.0 s, all eight drives', ('T1', 'T2', 'C'), lambda r: fall_class(r) == 'take-off'),
    ('rides that last 8 s', ('T1', 'T2', 'C'), lambda r: fall_class(r) == 'lasting'),
    ('rides with a deep lean that comes back', ('T2', 'C'), lambda r: any(not l['fell'] for l in leans(r))),
]
R = {arm: {d: load(arm, d, SEEDS) for d in ('T1', 'T2', 'C')} for arm in ['on'] + ARMS}
print(f'Seeds {SEEDS[0]} to {SEEDS[-1]}. New and gone: rides of the arm against the same ride of the control; "coin": how often an even coin splits at least so unevenly')
for name, kinds, test in WHAT:
    n = sum(test(r) for d in kinds for r in R['on'][d].values())
    print(f'\n{name}; the control {n}\n| arm | count | new, gone | coin | waves up, down | coin |\n| --- | --- | --- | --- | --- | --- |')
    for arm in ARMS:
        new = gone = total = 0
        waves = {}
        for d in kinds:
            for key, c in R['on'][d].items():
                x, y = test(R[arm][d][key]), test(c)
                total += x
                new += x and not y
                gone += y and not x
                waves[key[0], key[2]] = waves.get((key[0], key[2]), 0) + x - y
        up, down = sum(v > 0 for v in waves.values()), sum(v < 0 for v in waves.values())
        print(f'| {arm} | {total} | {new}, {gone} | {coin(new, gone):.3f} | {up}, {down} | {coin(up, down):.3f} |')
