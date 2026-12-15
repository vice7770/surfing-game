"""The felt-lean round: do the arms change what happens to a lean, or only which leans there are? Not registered; decides nothing.

Every deep lean on T2 and the climbs whose deck passed 30 deg (z) at 8 m/s or more: how fast the body was leaning in at z, and
whether it came back or fell first. If an arm's balance holds better, it falls less at the same rate.

usage: FL1=<session scratch>/fl1 python3 tools/rates.py <seeds: 1 | 1-5> [arm ...]
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rides import deep_leans, load, median

a, _, b = sys.argv[1].partition('-')
SEEDS = list(range(int(a), int(b or a) + 1))
ARMS = sys.argv[2:] or ['on', 'F1', 'F2', 'P', 'E', 'P0']
EDGES = [(-1e9, 30), (30, 40), (40, 50), (50, 1e9)]
names = ['under 30', '30 to 40', '40 to 50', '50 and more']
print(f'Seeds {SEEDS[0]} to {SEEDS[-1]}. Deep leans by the lean\'s rate at the crossing, deg/s: fell first of all; the median rate')
print('| arm | rides standing at the stick | deep leans | ' + ' | '.join(names) + ' | median rate: fell, came back | median speed at z, m/s |')
print('| --- | --- | --- |' + ' --- |' * (len(EDGES) + 2))
share = {}
for arm in ARMS:
    L, rides = [], 0
    for d in ('T2', 'C'):
        for r in load(arm, d, SEEDS).values():
            rides += r.press() is not None
            for l in deep_leans(r):
                z = l['z']
                if z is not None and r.at('vW', z) >= 8:
                    L.append((l['side'] * (r.at('bank', z + 1) - r.at('bank', z - 1)) * 30, l['fell'], r.at('vW', z)))
    cells = []
    for lo, hi in EDGES:
        v = [f for x, f, _ in L if lo <= x < hi]
        cells.append(f'{sum(v)} of {len(v)}' if v else '-')
        share[arm, lo] = (sum(v), len(v))
    print(f'| {arm} | {rides} | {sum(f for _, f, _ in L)} of {len(L)} | ' + ' | '.join(cells) + f' | {median(x for x, f, _ in L if f):.0f}, {median(x for x, f, _ in L if not f):.0f} | {median(v for *_, v in L):.1f} |')
base = {lo: share['on', lo] for lo, _ in EDGES} if 'on' in ARMS else {}
if base:
    print('\nHad each arm kept the control\'s share of falls at each rate, its falls would be:')
    for arm in ARMS:
        want = sum(share[arm, lo][1] * base[lo][0] / base[lo][1] for lo, _ in EDGES if base[lo][1])
        loose = sum(share[arm, lo][1] for lo, _ in EDGES if not base[lo][1])
        got = sum(share[arm, lo][0] for lo, _ in EDGES)
        print(f'  {arm}: {want:.1f} expected, {got} seen' + (f' ({loose} leans at a rate the control never has)' if loose else ''))
