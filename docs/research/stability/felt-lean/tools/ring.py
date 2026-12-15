"""The felt-lean round: does the body rock in and out while it leans into the turn? Not registered; decides nothing.

A swing: the lean's rate goes from one turning point to the next by 40 deg/s or more. Counted from the stick to 1.2 s later or
the fall, on every ride of the eight drives that stands 0.4 s past the stick. One lean into a turn and its settling is 1 to 2
swings; a balance that rings makes more. The speed is the median of the first 0.4 s of the stick.

usage: FL1=<session scratch>/fl1 python3 tools/ring.py <seeds: 1 | 1-5> [arm ...]
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rides import fall_class, load, median

a, _, b = sys.argv[1].partition('-')
SEEDS = list(range(int(a), int(b or a) + 1))
ARMS = sys.argv[2:] or ['on', 'F1', 'F2', 'P', 'E', 'P0']
SWING = 40
SPEEDS = [(0, 9, 'under 9'), (9, 10.5, '9 to 10.5'), (10.5, 11.5, '10.5 to 11.5'), (11.5, 99, '11.5 and more')]


def swings(r, k0, n=72):
    """The turning points of the lean's rate (deg/s) that stand apart by SWING or more, and the time between them."""
    v = [((r.at('bank', k + 1) - r.at('bank', k - 1)) * 30, k) for k in range(k0, min(k0 + n, r.last - 1) + 1)]
    v = [(x, k) for x, k in v if x == x]
    if len(v) < 24:
        return None
    marks, low, high = [], v[0], v[0]
    way = 0
    for x in v:
        if x[0] > high[0]:
            high = x
        if x[0] < low[0]:
            low = x
        if way >= 0 and high[0] - x[0] >= SWING:
            marks.append(high); way, low = -1, x
            high = x
        elif way <= 0 and x[0] - low[0] >= SWING:
            marks.append(low); way, high = 1, x
            low = x
    return marks


print(f'Seeds {SEEDS[0]} to {SEEDS[-1]}. Swings of the lean\'s rate by {SWING} deg/s or more in the first 1.2 s of the stick: rides with 4 or more, of all; the mean number;')
print('the median time from one swing\'s turning point to the next but one (the rocking\'s period), s')
print('| arm | ' + ' | '.join(f'{n} m/s' for *_, n in SPEEDS) + ' | period |')
print('| --- |' + ' --- |' * (len(SPEEDS) + 1))
for arm in ARMS:
    cells, gaps = {n: [] for *_, n in SPEEDS}, []
    for d in ('T1', 'T2', 'C'):
        for key, r in load(arm, d, SEEDS).items():
            k0 = r.press()
            if k0 is None:
                continue
            m = swings(r, k0)
            if m is None:
                continue
            v = median(r.at('vW', k) for k in range(k0, k0 + 24))
            n = next(n for lo, hi, n in SPEEDS if lo <= v < hi)
            cells[n].append(len(m))
            if len(m) >= 4:
                gaps += [(m[i + 2][1] - m[i][1]) / 60 for i in range(len(m) - 2)]
    print(f'| {arm} | ' + ' | '.join(f'{sum(x >= 4 for x in v)} of {len(v)}; {sum(v) / len(v):.1f}' if v else '-' for v in cells.values()) + f' | {median(gaps):.2f} |')

# The take-off falls the control does not have, on the climbs: the drive whose stick comes soonest after the stand (seen first in F2).
print('\nFalls before 2.0 s that the control does not have, on the climbs, from the stick to the fall: the medians; "span" = the ankle\'s most less its least command')
print('| arm | such falls | waves | the stick, s | the fall, s | speed, m/s | the deck\'s deepest, deg | the command\'s span, mrad | the control\'s, the same steps |')
print('| --- | --- | --- | --- | --- | --- | --- | --- | --- |')
BASE = load('on', 'C', SEEDS, with_lq=True)
for arm in ('F1', 'F2'):
    if arm not in ARMS:
        continue
    rows = []
    for key, r in load(arm, 'C', SEEDS, with_lq=True).items():
        c, k0 = BASE[key], r.press()
        if k0 is None or fall_class(r) != 'take-off' or fall_class(c) == 'take-off':
            continue
        steps = [k for k in range(k0, r.last) if k in r.lq and k in c.lq]
        span = lambda x: (max(x.lq[k]['sent'] for k in steps) - min(x.lq[k]['sent'] for k in steps)) * 1000
        rows.append((k0 / 60, r.fell, median(r.at('vW', k) for k in steps), max(abs(r.at('roll', k)) for k in steps), span(r), span(c), (key[0], key[2])))
    if rows:
        m = [median(x[i] for x in rows) for i in range(6)]
        print(f'| {arm} | {len(rows)} | {len({x[6] for x in rows})} | {m[0]:.2f} | {m[1]:.2f} | {m[2]:.1f} | {m[3]:.0f} | {m[4]:.0f} | {m[5]:.0f} |')
    else:
        print(f'| {arm} | 0 | | | | | | | |')
