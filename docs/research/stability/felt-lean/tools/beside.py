"""The felt-lean round: what the correction did inside the ride (REGISTRATION.md section 7, "read beside them"). Decides nothing.

1. The misreading: the body's lean rate less the one the command read, toward the lean, deg/s. The command reads the
   forecast `xh` with the weight times the miss on top (`fl`); the body's rate is the lean's change over the two steps around
   the same moment. A unit is a deep lean (0.1 s before to 0.4 s after the deck passes 30 deg) or a turn's first 1.5 s.
2. Does the command ring? The ankle's sent command from tick to tick, on the ticks where the form's weight is over 0 (for the
   control: where it would be), at 8 m/s or more.

usage: FL1=<session scratch>/fl1 python3 tools/beside.py <seeds: 1 | 1-5>
"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rides import deep_leans, load, median

D = 180 / math.pi
a, _, b = sys.argv[1].partition('-')
SEEDS = list(range(int(a), int(b or a) + 1))
FORMS = {'F1': (0, 20, 30, 1.0), 'F2': (2, 8, 16, 0.75)}       # state (0 the deck's roll, 2 the lean), from, to, most
mean = lambda v: sum(v) / len(v)


def body_rate(r, k):
    """The lean's rate after step k, deg/s, the rider's sign; NaN at an end."""
    return (r.at('bank', k + 1) - r.at('bank', k - 1)) * 30


def read_rate(r, k, carried=True):
    """The lean's rate the tick of step k + 1 read for the moment after step k, deg/s, the rider's sign."""
    q = r.lq.get(k + 1)
    if q is None:
        return float('nan')
    x = q['xh'][3]
    if carried and 'fl' in q:
        x += q['fl'][0] * q['fl'][4]
    return -x * D


def misses(r, side, steps, carried=True):
    v = [side * (body_rate(r, k) - read_rate(r, k, carried)) for k in steps if k <= r.end - 6]
    return [x for x in v if x == x]


def units(rides, what):
    for r in rides.values():
        if what == 'turn':
            k0 = r.press()
            if k0 is not None and r.has(k0 + 96):
                yield r, (1 if r.at('st', k0) > 0 else -1), range(k0, k0 + 91)
        else:
            for l in deep_leans(r):
                if l['z'] is not None and l['fell'] == (what == 'fell'):
                    yield r, l['side'], range(l['z'] - 6, l['z'] + 25)


print(f'Seeds {SEEDS[0]} to {SEEDS[-1]}. The miss of the lean\'s rate, deg/s, + the body leans in faster than the command read: the median of')
print('each unit\'s mean, then of its mean size; (units). "As forecast": the same rides without the part carried on top.')
print('| arm | drives | falls | come-backs | the turn\'s first 1.5 s |')
print('| --- | --- | --- | --- | --- |')
R = {arm: {kind: load(arm, kind, SEEDS, with_lq=True) for kind in ('T1', 'T2', 'C')} for arm in ('on', 'F1', 'F2')}
for arm in ('on', 'F1', 'F2'):
    for label, kinds in (('climbs', ('C',)), ('the 2 s turn', ('T2',)), ('both', ('T2', 'C')), ('the 1 s turn', ('T1',))):
        for carried in ((True, False) if arm != 'on' else (True,)):
            cells = []
            for what in ('fell', 'back', 'turn'):
                U = [misses(r, side, steps, carried) for kind in kinds for r, side, steps in units(R[arm][kind], what)]
                U = [u for u in U if u]
                cells.append(f'{median(mean(u) for u in U):+.1f}, {median(mean([abs(x) for x in u]) for u in U):.1f} ({len(U)})' if U else '-')
            print(f'| {arm}{"" if carried else ", as forecast"} | {label} | ' + ' | '.join(cells) + ' |')

print('\nThe ankle\'s sent command from tick to tick, on the ticks where the form acts (the control: where it would), 8 m/s or more:')
print('| form | rides | ticks | size of the change, mrad: median, 90th | the change turns round | at a limit | the weight, mean |')
print('| --- | --- | --- | --- | --- | --- | --- |')
for form, (state, lo, hi, most) in FORMS.items():
    for arm in ('on', form):
        steps, turns, limit, weight = [], 0, 0, []
        for kind in ('T1', 'T2', 'C'):
            for r in R[arm][kind].values():
                before = None
                for k in sorted(r.lq):
                    q = r.lq[k]
                    w = most * min(1, max(0, (abs(q['xh'][state]) * D - lo) / (hi - lo)))
                    if w <= 0 or not r.at('vW', k) >= 8 or k - 1 not in r.lq:
                        before = None
                        continue
                    d = q['sent'] - r.lq[k - 1]['sent']
                    steps.append(abs(d)); weight.append(q['fl'][0] if 'fl' in q else 0)
                    turns += before is not None and d * before < 0
                    limit += q['sent'] >= q['hi'] - 1e-6 or q['sent'] <= q['lo'] + 1e-6
                    before = d
        steps.sort()
        n = len(steps)
        if n:
            print(f'| {form} | {"control" if arm == "on" else arm} | {n} | {1000 * steps[n // 2]:.1f}, {1000 * steps[int(0.9 * n)]:.1f} | {100 * turns / n:.0f} % | {100 * limit / n:.0f} % | {mean(weight):.2f} |')
