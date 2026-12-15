"""The felt-lean round: where an arm's extra deep leans come from, and how deep they are. Not registered; decides nothing.

A deep lean reaches 45 deg of body lean (`rides.py`), so a small change near that mark can make or unmake one. So beside the
count: on the rides where only the arm has the deep lean, the deepest lean of both rides in the same window (the arm's z to
0.8 s after it), the heading each gains in it, and how the two rides end.

usage: FL1=<session scratch>/fl1 python3 tools/deeper.py <seeds: 1 | 1-5> [arm ...]
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rides import deep_leans, fall_class, load, median

a, _, b = sys.argv[1].partition('-')
SEEDS = list(range(int(a), int(b or a) + 1))
ARMS = sys.argv[2:] or ['F1', 'F2', 'P', 'E', 'P0']
leans = lambda r: [l for l in deep_leans(r) if l['z'] is not None]
on = {d: load('on', d, SEEDS) for d in ('T2', 'C')}
n = [l['fell'] for d in on for r in on[d].values() for l in leans(r)]
print(f'Seeds {SEEDS[0]} to {SEEDS[-1]}, T2 and the climbs. The control: {len(n)} deep leans, {n.count(False)} come back, {n.count(True)} fall first')
print('| arm | deep leans: come back, fall first | rides with more than the control | of these extra ones: come back, fall first (under 8 m/s) | the deepest lean there, deg: control, arm | heading gained there, deg: control, arm | rides with fewer |')
print('| --- | --- | --- | --- | --- | --- | --- |')
for arm in ARMS:
    total, extra, fewer, peaks, turns = [], [], 0, [], []
    for d in on:
        A = load(arm, d, SEEDS)
        for key, c in on[d].items():
            x, y = leans(A[key]), leans(c)
            total += [l['fell'] for l in x]
            fewer += len(x) < len(y)
            # the leans with no partner: none of the control's crossings within 0.5 s, the same side
            alone = [l for l in x if not any(m['side'] == l['side'] and abs(m['z'] - l['z']) <= 30 for m in y)] if len(x) > len(y) else []
            for l in alone:
                r, z = A[key], l['z']
                extra.append((l['fell'], r.at('vW', z) < 8))
                if l['fell'] or c.end - 6 < z + 48:
                    continue
                w = range(z - 6, z + 49)
                peaks.append([max(l['side'] * q.at('bank', k) for k in w) for q in (c, r)])
                turns.append([l['side'] * q.heading(z + 48, z - 6) for q in (c, r)])
    cells = f'{total.count(False)}, {total.count(True)}'
    got = f'{sum(not f for f, _ in extra)}, {sum(f for f, _ in extra)} ({sum(f and s for f, s in extra)})'
    pair = lambda v: f'{median(x for x, _ in v):.0f}, {median(y for _, y in v):.0f} ({len(v)})' if v else '-'
    print(f'| {arm} | {cells} | {len(extra)} | {got} | {pair(peaks)} | {pair(turns)} | {fewer} |')

print('\nThe deepest lean toward the stick from the press to 2.5 s after it, T2, rides standing in both then; deg, the medians; the arm less the control, the median and how many are over it')
for arm in ARMS:
    A, v = load(arm, 'T2', SEEDS), []
    for key, c in on['T2'].items():
        r, k0 = A[key], c.press()
        if k0 is None or min(r.end, c.end) - 6 < k0 + 150:
            continue
        s = 1 if c.at('st', k0) > 0 else -1
        v.append([max(s * q.at('bank', k) for k in range(k0, k0 + 151)) for q in (c, r)])
    print(f'  {arm}: control {median(x for x, _ in v):.1f}, arm {median(y for _, y in v):.1f}; {median(y - x for x, y in v):+.1f}, {sum(y > x + .05 for x, y in v)} over and {sum(y < x - .05 for x, y in v)} under of {len(v)}')

# The control's own deep leans, one by one, in the arm: the lean on the same side whose crossing of 30 deg is within 0.5 s.
print('\nWhat becomes of the control\'s own deep leans in the arm (the same side, the crossing within 0.5 s; "none": the arm has no such deep lean)')
print('| arm | the ones that fell first: come back, fall, none | their rides fall later by, s: median | the ones that came back: come back, fall, none |')
print('| --- | --- | --- | --- |')
for arm in ARMS:
    got, later = {True: [0, 0, 0], False: [0, 0, 0]}, []
    for d in on:
        A = load(arm, d, SEEDS)
        for key, c in on[d].items():
            for l in leans(c):
                m = [x for x in leans(A[key]) if x['side'] == l['side'] and abs(x['z'] - l['z']) <= 30]
                got[l['fell']][2 if not m else 1 if m[0]['fell'] else 0] += 1
                if l['fell']:
                    later.append((A[key].fell or 8) - c.fell)
    print(f'| {arm} | ' + ', '.join(map(str, got[True])) + f' | {median(later):+.2f} | ' + ', '.join(map(str, got[False])) + ' |')
