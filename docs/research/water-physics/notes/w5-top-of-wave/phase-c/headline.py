"""W5 phase C: the headline and what is reported beside it (../REGISTRATION.md §3.1), per arm, from phase A's step dumps.

Usage: python3 -I headline.py off=<dump> ref=<dump> half=<dump>
Each dump is phase A's `a2_budget.py <arm rows> hisway:climb,hisway:climb1 0.5 --dump <file>` (the same step filter:
standing and attached, dt <= 0.02, tS >= 0.5). HUD km/h each second (G.meas); aoc is metres ahead of the crest
(the wave frame's); psi the heading from the fall line (-grad eta), deg; theta the felt slope at the board, deg.
"""
import json
import math
import statistics
import sys

G = 9.81
KMH = 3.6
REF = [(0, 0.0), (0.25, 8.0), (0.5, 14.2), (1, 20.6), (1.5, 22.0), (2, 21.5), (3, 18.4), (4, 14.9), (6, 8.9)]


def ref_slope(a):
    if a <= 0:
        return 0.0
    for (x0, y0), (x1, y1) in zip(REF, REF[1:]):
        if a <= x1:
            return y0 + (y1 - y0) * (a - x0) / (x1 - x0)
    return REF[-1][1]


def load(path):
    steps = []
    for line in open(path):
        s = json.loads(line)
        s['ride'] = tuple(s['ride'])
        steps.append(s)
    return steps


def med(v):
    return statistics.median(v) if v else float('nan')


arms = [a.split('=', 1) for a in sys.argv[1:]]
data = {name: load(path) for name, path in arms}
names = [n for n, _ in arms]


def cell(g):
    if not g:
        return 'n 0'
    per = {}
    for s in g:
        per.setdefault(s['ride'], []).append(s['G']['meas'])
    rides = [med(v) for v in per.values()]
    return f'{med([s["G"]["meas"] for s in g]):+.1f} (n {len(g)}) / {med(rides):+.1f} (n {len(per)})'


print('## Headline: angled boards (psi >= 30 deg), median HUD rate, km/h each second: by steps (n steps) / by rides (n rides)')
print('| bin | ' + ' | '.join(names) + ' |')
print('|---|' + '---|' * len(names))
for lo, hi in ((0, 1), (1, 2)):
    print(f'| {lo}-{hi} m | ' + ' | '.join(cell([s for s in data[n] if s['psi'] >= 30 and lo <= s['aoc'] < hi]) for n in names) + ' |')

print('\n## Beside it: pointing-down boards (psi < 30 deg) at 0-1 and 1-2 m, same measure')
print('| bin | ' + ' | '.join(names) + ' |')
print('|---|' + '---|' * len(names))
for lo, hi in ((0, 1), (1, 2)):
    print(f'| {lo}-{hi} m | ' + ' | '.join(cell([s for s in data[n] if s['psi'] < 30 and lo <= s['aoc'] < hi]) for n in names) + ' |')

print('\n## The felt slope at the board (theta, deg, step median) and the drive (km/h each second), by bin and heading')
print('| bin | heading | ' + ' | '.join(names) + ' |')
print('|---|---|' + '---|' * len(names))
for lo, hi in ((0, 1), (1, 2), (2, 4)):
    for lab, test in (('psi < 30', lambda s: s['psi'] < 30), ('psi >= 30', lambda s: s['psi'] >= 30)):
        parts = []
        for n in names:
            g = [s for s in data[n] if test(s) and lo <= s['aoc'] < hi]
            parts.append(f'{med([s["theta"] for s in g]):.1f} deg, drive {med([s["G"]["drive"] for s in g]):+.1f}' if g else '-')
        print(f'| {lo}-{hi} m | {lab} | ' + ' | '.join(parts) + ' |')

print('\n## The static what-if on each arm\'s own rows: the drive of the reference top (phase A §4, the advisor\'s d 3.2 H 2.2 T 14 slopes)')
print('## in place of the measured drive, every other term as measured; step medians, km/h each second')
print('| bin | heading | ' + ' | '.join(f'{n} measured / what-if' for n in names) + ' |')
print('|---|---|' + '---|' * len(names))
for lo, hi in ((0, 1), (1, 2)):
    for lab, test in (('psi < 30', lambda s: s['psi'] < 30), ('psi >= 30', lambda s: s['psi'] >= 30)):
        parts = []
        for n in names:
            g = [s for s in data[n] if test(s) and lo <= s['aoc'] < hi]
            if not g:
                parts.append('-')
                continue
            new = [s['G']['meas'] - s['G']['drive'] + G * math.sin(math.radians(ref_slope(s['aoc']))) * s['cpsi'] * KMH for s in g]
            parts.append(f'{med([s["G"]["meas"] for s in g]):+.1f} / {med(new):+.1f} (n {len(g)})')
        print(f'| {lo}-{hi} m | {lab} | ' + ' | '.join(parts) + ' |')

print('\n## Rides that come back to the top: a standing step 0-2 m ahead of the crest after the turn (tS >= 2.0)')
for n in names:
    rides = {s['ride'] for s in data[n]}
    back = {s['ride'] for s in data[n] if 0 <= s['aoc'] < 2 and s['tS'] >= 2.0}
    angled = {s['ride'] for s in data[n] if 0 <= s['aoc'] < 2 and s['tS'] >= 2.0 and s['psi'] >= 30}
    print(f'   {n}: {len(back)} of {len(rides)} rides ({len(angled)} of them angled there); steps at 0-2 m after the turn: '
          f'{sum(1 for s in data[n] if 0 <= s["aoc"] < 2 and s["tS"] >= 2.0)}')

print('\n## The water on the rider (body + hands, of which legs), angled boards at 0-2 m, km/h each second (step means)')
for n in names:
    g = [s for s in data[n] if s['psi'] >= 30 and 0 <= s['aoc'] < 2]
    if g:
        print(f'   {n}: water {sum(s["G"]["water"] for s in g) / len(g):+.1f}, legs {sum(s["Gd"]["legs"] for s in g) / len(g):+.1f}, '
              f'hull {sum(s["G"]["hull"] for s in g) / len(g):+.1f}, rail {sum(s["G"]["rail"] for s in g) / len(g):+.1f} (n {len(g)})')
