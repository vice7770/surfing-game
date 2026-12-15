"""The felt-lean round: is the miss of 0.1 s ago still the miss of now? Not registered; decides nothing. The control's rides only.

The miss of the lean's rate at a moment = the body's less the forecast the balance made for that moment. The felt lean adds the miss
whose sense has just arrived, 6 steps before the moment it is added to. With the whole weight what is left is (the miss now
- the miss 6 steps ago). "Left" is the size of that (root mean square) over the size of the miss itself: under 1 the
correction helps, over 1 it harms.

The check: the rides of F1 with its weight at nothing (process `Z`, seed 1; as text the control's) carry the balance's own
record of each miss (`fl`). The same table from that record, where no time has to be lined up by hand.

usage: FL1=<session scratch>/fl1 python3 tools/stale.py <seeds: 1 | 1-5>
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rides import deep_leans, load, median

a, _, b = sys.argv[1].partition('-')
SEEDS = list(range(int(a), int(b or a) + 1))
D = 180 / math.pi
LAG = 6


def miss(r, k):
    q = r.lq.get(k + 1)
    if q is None:
        return float('nan')
    return (r.at('bank', k + 1) - r.at('bank', k - 1)) * 30 + q['xh'][3] * D


def own_miss(r, k):
    """The same from the balance's own record: the miss of the moment after step k arrives on the tick of step k + 1 + LAG."""
    q = r.lq.get(k + 1 + LAG)
    return -q['fl'][4] * D if q and 'fl' in q else float('nan')


def left(r, steps, weight=1.0, miss=miss):
    v = [(miss(r, k), miss(r, k - LAG)) for k in steps if k <= r.end - 6]
    v = [(x, y) for x, y in v if x == x and y == y]
    if len(v) < 12:
        return None
    size = math.sqrt(sum(x * x for x, _ in v) / len(v))
    return size, math.sqrt(sum((x - weight * y) ** 2 for x, y in v) / len(v)) / size


def table(rides, miss):
    print('| window | windows | the miss | left with the whole weight | left with 0.75 | windows it would harm: whole, 0.75 |')
    print('| --- | --- | --- | --- | --- | --- |')
    W = {"the stick's first 0.6 s": [], '0.6 to 1.2 s after the stick': [], 'deep leans that fell, z to 0.5 s after': [], 'deep leans that came back, the same': []}
    for d in rides:
        for r in rides[d].values():
            k0 = r.press()
            if k0 is not None:
                W["the stick's first 0.6 s"].append((r, range(k0, k0 + 37)))
                W['0.6 to 1.2 s after the stick'].append((r, range(k0 + 36, k0 + 73)))
            for l in deep_leans(r) if d != 'T1' else []:
                if l['z'] is not None and r.at('vW', l['z']) >= 8:
                    W['deep leans that fell, z to 0.5 s after' if l['fell'] else 'deep leans that came back, the same'].append((r, range(l['z'], l['z'] + 31)))
    for name, units in W.items():
        whole = [x for x in (left(r, s, 1.0, miss) for r, s in units) if x]
        part = [x for x in (left(r, s, 0.75, miss) for r, s in units) if x]
        if whole:
            print(f'| {name} | {len(whole)} | {median(x for x, _ in whole):.0f} | {median(y for _, y in whole):.2f} | {median(y for _, y in part):.2f} | '
                  f'{sum(y > 1 for _, y in whole)}, {sum(y > 1 for _, y in part)} of {len(whole)} |')


def rides(arm, seeds, batch='A'):
    return {d: load(arm, d, seeds, folder=batch, with_lq=True) for d in ('T1', 'T2', 'C')}


print(f"Seeds {SEEDS[0]} to {SEEDS[-1]}, the control. The miss of the lean's rate, deg/s (rms), and what a late correction leaves of it; medians over the windows")
table(rides('on', SEEDS), miss)
print("\nThe check, seed 1: the control read as above, then F1 with its weight at nothing, read from the balance's own record of each miss")
table(rides('on', [1]), miss)
print()
table(rides('F1', [1], 'Z'), own_miss)
